import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { client } from '../lib/sanity';
import {
    Users, Plus, Search, Bell, MessageCircle, Mail, Phone, Tag, Clock, Loader2
} from 'lucide-react';
import BulkActionsToolbar from '../components/BulkActionsToolbar';
import {
    BulkEmailModal,
    BulkTagModal,
    BulkStatusModal,
    BulkFollowUpModal
} from '../components/BulkActionModals';
import AdvancedFilterPanel from '../components/AdvancedFilterPanel';
import { WhatsAppContactButton } from '../components/WhatsAppComponents';
import { filterClients, exportToCSV, getSegmentStatistics } from '../utils/clientSegmentation';
import { generateReminders, filterSnoozedReminders, getReminderCounts } from '../utils/smartReminders';
import { calculateLeadScore, getLeadTier } from '../utils/leadScoring';
import type { FilterCriteria } from '../utils/clientSegmentation';

export default function Clients() {
    const { user } = useAuth();
    const [clients, setClients] = useState<any[]>([]);
    const [filteredClients, setFilteredClients] = useState<any[]>([]);
    const [selectedClients, setSelectedClients] = useState<any[]>([]);
    const [search, setSearch] = useState('');
    const [activeModal, setActiveModal] = useState<string | null>(null);
    const [filterCriteria, setFilterCriteria] = useState<FilterCriteria>({});
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchClients = async () => {
            if (!user?.memberId) return;

            try {
                const query = `* [_type == "client" && member._ref == $memberId] | order(_createdAt desc)`;
                const result = await client.fetch(query, { memberId: user.memberId });
                setClients(result || []);
                setFilteredClients(result || []);
            } catch (error) {
                console.error("Error fetching clients:", error);
                setClients([]);
                setFilteredClients([]);
            } finally {
                setIsLoading(false);
            }
        };

        fetchClients();
    }, [user?.memberId]);

    // Generate reminders
    const allReminders = generateReminders(clients);
    const reminders = filterSnoozedReminders(allReminders);
    const reminderCounts = getReminderCounts(reminders);

    // Get statistics
    const stats = getSegmentStatistics(filteredClients);

    // Handle search
    const handleSearch = (value: string) => {
        setSearch(value);
        if (!value) {
            setFilteredClients(filterClients(clients, filterCriteria));
            return;
        }

        const filtered = filterClients(clients, filterCriteria).filter(c =>
            c.name.toLowerCase().includes(value.toLowerCase()) ||
            c.email?.toLowerCase().includes(value.toLowerCase()) ||
            c.phone?.includes(value)
        );
        setFilteredClients(filtered);
    };

    // Handle filter apply
    const handleApplyFilter = (criteria: FilterCriteria) => {
        setFilterCriteria(criteria);
        const filtered = filterClients(clients, criteria);
        setFilteredClients(filtered);
        if (search) {
            handleSearch(search);
        }
    };

    // Handle bulk actions
    const handleBulkAction = (action: string) => {
        switch (action) {
            case 'email':
                setActiveModal('email');
                break;
            case 'tag':
                setActiveModal('tag');
                break;
            case 'status':
                setActiveModal('status');
                break;
            case 'follow-up':
                setActiveModal('follow-up');
                break;
            case 'export':
                exportToCSV(selectedClients, 'selected-clients.csv');
                alert(`Exported ${selectedClients.length} clients!`);
                break;
            case 'delete':
                if (confirm(`Delete ${selectedClients.length} clients ? This cannot be undone.`)) {
                    setClients(prev => prev.filter(c => !selectedClients.some(sc => sc._id === c._id)));
                    setFilteredClients(prev => prev.filter(c => !selectedClients.some(sc => sc._id === c._id)));
                    setSelectedClients([]);
                    alert('Clients deleted!');
                }
                break;
        }
    };

    // Bulk email handler
    const handleBulkEmail = (subject: string, message: string, useBcc: boolean) => {
        const recipients = selectedClients.filter(c => c.email).map(c => c.email);

        if (useBcc) {
            const mailtoLink = `mailto:?bcc=${recipients.join(',')}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
            window.location.href = mailtoLink;
        } else {
            recipients.forEach(email => {
                window.open(`mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`, '_blank');
            });
        }

        setSelectedClients([]);
        setActiveModal(null);
        alert(`Email sent to ${recipients.length} clients!`);
    };

    // Bulk tag handler
    const handleBulkTagUpdate = (action: 'add' | 'remove', tags: string[]) => {
        setClients(prev => prev.map(c => {
            if (!selectedClients.some(sc => sc._id === c._id)) return c;

            const newTags = action === 'add'
                ? [...new Set([...(c.tags || []), ...tags])]
                : (c.tags || []).filter((t: string) => !tags.includes(t));

            return { ...c, tags: newTags };
        }));

        setSelectedClients([]);
        setActiveModal(null);
        alert(`Tags ${action === 'add' ? 'added to' : 'removed from '} ${selectedClients.length} clients!`);
    };

    // Bulk status handler
    const handleBulkStatusUpdate = (newStatus: string) => {
        setClients(prev => prev.map(c =>
            selectedClients.some(sc => sc._id === c._id) ? { ...c, status: newStatus } : c
        ));

        setSelectedClients([]);
        setActiveModal(null);
        alert(`Status updated for ${selectedClients.length} clients!`);
    };

    // Bulk follow-up handler
    const handleBulkFollowUpSchedule = (date: string, _note: string) => {
        setClients(prev => prev.map(c =>
            selectedClients.some(sc => sc._id === c._id) ? { ...c, nextFollowUp: date } : c
        ));

        setSelectedClients([]);
        setActiveModal(null);
        alert(`Follow - up scheduled for ${selectedClients.length} clients!`);
    };

    // Toggle client selection
    const toggleClientSelection = (client: any) => {
        if (selectedClients.some(c => c._id === client._id)) {
            setSelectedClients(prev => prev.filter(c => c._id !== client._id));
        } else {
            setSelectedClients(prev => [...prev, client]);
        }
    };

    // Get lead tier styling
    const getTierBadge = (client: any) => {
        const score = calculateLeadScore({
            status: client.status,
            clientType: client.clientType,
            source: client.source || 'Other',
            tags: client.tags,
            lastContact: client.lastContact,
            favoriteListingsCount: client.favoriteListings?.length || 0,
            hasEmail: !!client.email,
            hasPhone: !!client.phone
        });
        const tier = getLeadTier(score);

        const colors = {
            hot: 'bg-red-100 text-red-700 border-red-200',
            warm: 'bg-orange-100 text-orange-700 border-orange-200',
            cold: 'bg-blue-100 text-blue-700 border-blue-200'
        };

        const icons = {
            hot: '🔥',
            warm: '⚡',
            cold: '❄️'
        };

        return (
            <span className={`px - 2 py - 1 text - xs font - semibold border rounded - full ${colors[tier]} `}>
                {icons[tier]} {tier.toUpperCase()}
            </span>
        );
    };

    // Get status badge
    const getStatusBadge = (status: string) => {
        const colors: Record<string, string> = {
            'New Lead': 'bg-purple-100 text-purple-700',
            'Contacted': 'bg-blue-100 text-blue-700',
            'Qualified': 'bg-cyan-100 text-cyan-700',
            'Active': 'bg-green-100 text-green-700',
            'Under Contract': 'bg-gold-100 text-gold-700',
            'Closed': 'bg-emerald-100 text-emerald-700',
            'Lost': 'bg-gray-100 text-gray-700',
            'Inactive': 'bg-slate-100 text-slate-700'
        };

        return (
            <span className={`px - 2 py - 1 text - xs font - semibold rounded - full ${colors[status] || 'bg-gray-100 text-gray-700'} `}>
                {status}
            </span>
        );
    };

    return (
        <div className="min-h-screen bg-slate-50 p-6">
            {/* Header */}
            <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h1 className="text-3xl font-serif font-bold text-navy-900">Clients & Leads</h1>
                        <p className="text-gray-600 mt-1">Manage your client relationships</p>
                    </div>
                    <Link
                        to="/clients/new"
                        className="flex items-center gap-2 px-6 py-3 bg-gold-500 text-navy-950 rounded-lg hover:bg-gold-600 font-semibold transition-colors"
                    >
                        <Plus className="w-5 h-5" />
                        Add Client
                    </Link>
                </div>

                {/* Reminders Alert */}
                {reminders.length > 0 && (
                    <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-lg mb-4">
                        <div className="flex items-start gap-3">
                            <Bell className="w-5 h-5 text-amber-600 mt-0.5" />
                            <div className="flex-1">
                                <h3 className="font-semibold text-amber-900">
                                    {reminderCounts.total} Reminders Need Attention
                                </h3>
                                <p className="text-sm text-amber-700 mt-1">
                                    {reminderCounts.overdue} overdue • {reminderCounts.dueSoon} due soon • {reminderCounts.suggested} suggested
                                </p>
                                <div className="flex gap-2 mt-3">
                                    {reminders.slice(0, 3).map(r => (
                                        <Link
                                            key={r.id}
                                            to={`/ clients / ${r.clientId} `}
                                            className="text-sm text-amber-800 underline hover:text-amber-900"
                                        >
                                            {r.clientName}
                                        </Link>
                                    ))}
                                    {reminders.length > 3 && (
                                        <span className="text-sm text-amber-600">+{reminders.length - 3} more</span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Stats and Filters */}
                <div className="flex items-center justify-between gap-4 flex-wrap">
                    {/* Stats */}
                    <div className="flex gap-3">
                        <div className="px-4 py-2 bg-white  rounded-lg border border-gray-200">
                            <div className="text-2xl font-bold text-navy-900">{stats.total}</div>
                            <div className="text-xs text-gray-600">Total Clients</div>
                        </div>
                        <div className="px-4 py-2 bg-red-50 rounded-lg border border-red-200">
                            <div className="text-2xl font-bold text-red-700">🔥 {stats.tierDistribution.hot}</div>
                            <div className="text-xs text-red-600">Hot Leads</div>
                        </div>
                        <div className="px-4 py-2 bg-orange-50 rounded-lg border border-orange-200">
                            <div className="text-2xl font-bold text-orange-700">⚡ {stats.tierDistribution.warm}</div>
                            <div className="text-xs text-orange-600">Warm</div>
                        </div>
                        <div className="px-4 py-2 bg-blue-50 rounded-lg border border-blue-200">
                            <div className="text-2xl font-bold text-blue-700">❄️ {stats.tierDistribution.cold}</div>
                            <div className="text-xs text-blue-600">Cold</div>
                        </div>
                    </div>

                    {/* Search and Filter */}
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => handleSearch(e.target.value)}
                                placeholder="Search clients..."
                                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent w-64"
                            />
                        </div>

                        <AdvancedFilterPanel
                            currentCriteria={filterCriteria}
                            onApplyFilter={handleApplyFilter}
                            onExport={() => exportToCSV(filteredClients, 'clients-export.csv')}
                        />
                    </div>
                </div>

                {/* Select All */}
                <div className="mt-4">
                    <label className="flex items-center gap-2 text-sm text-gray-700">
                        <input
                            type="checkbox"
                            checked={selectedClients.length === filteredClients.length && filteredClients.length > 0}
                            onChange={(e) => {
                                if (e.target.checked) {
                                    setSelectedClients(filteredClients);
                                } else {
                                    setSelectedClients([]);
                                }
                            }}
                            className="w-4 h-4 text-gold-500 rounded focus:ring-gold-500"
                        />
                        Select All ({filteredClients.length} clients)
                    </label>
                </div>
            </div>


            {/* Loading State */}
            {
                isLoading && (
                    <div className="flex justify-center items-center py-20">
                        <Loader2 className="w-8 h-8 animate-spin text-gold-500" />
                    </div>
                )
            }

            {/* Client Table */}
            {
                !isLoading && (
                    <>
                        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                            <table className="w-full">
                                <thead className="bg-navy-900 text-white">
                                    <tr>
                                        <th className="p-4 text-left w-12"></th>
                                        <th className="p-4 text-left">Name</th>
                                        <th className="p-4 text-left">Contact</th>
                                        <th className="p-4 text-left">Type</th>
                                        <th className="p-4 text-left">Status</th>
                                        <th className="p-4 text-left">Lead Tier</th>
                                        <th className="p-4 text-left">Tags</th>
                                        <th className="p-4 text-left">Last Contact</th>
                                        <th className="p-4 text-left">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredClients.map((client, index) => (
                                        <tr
                                            key={client._id}
                                            className={`border - b border - gray - 100 hover: bg - gray - 50 transition - colors ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'
                                                } `}
                                        >
                                            <td className="p-4">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedClients.some(c => c._id === client._id)}
                                                    onChange={() => toggleClientSelection(client)}
                                                    className="w-4 h-4 text-gold-500 rounded focus:ring-gold-500"
                                                />
                                            </td>
                                            <td className="p-4">
                                                <Link
                                                    to={`/ clients / ${client._id} `}
                                                    className="font-semibold text-navy-900 hover:text-gold-600 transition-colors"
                                                >
                                                    {client.name}
                                                </Link>
                                            </td>
                                            <td className="p-4">
                                                <div className="space-y-1 text-sm">
                                                    {client.email && (
                                                        <div className="flex items-center gap-2 text-gray-600">
                                                            <Mail className="w-3 h-3" />
                                                            {client.email}
                                                        </div>
                                                    )}
                                                    {client.phone && (
                                                        <div className="flex items-center gap-2 text-gray-600">
                                                            <Phone className="w-3 h-3" />
                                                            {client.phone}
                                                            {client.whatsappNumber && (
                                                                <MessageCircle className="w-3 h-3 text-green-600" />
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <span className="text-sm text-gray-700">{client.clientType}</span>
                                            </td>
                                            <td className="p-4">
                                                {getStatusBadge(client.status)}
                                            </td>
                                            <td className="p-4">
                                                {getTierBadge(client)}
                                            </td>
                                            <td className="p-4">
                                                <div className="flex flex-wrap gap-1">
                                                    {client.tags?.slice(0, 2).map((tag: string) => (
                                                        <span
                                                            key={tag}
                                                            className="flex items-center gap-1 px-2 py-1 text-xs bg-gray-100 rounded-full text-gray-700"
                                                        >
                                                            <Tag className="w-3 h-3" />
                                                            {tag}
                                                        </span>
                                                    ))}
                                                    {(client.tags?.length || 0) > 2 && (
                                                        <span className="px-2 py-1 text-xs text-gray-500">
                                                            +{(client.tags?.length || 0) - 2}
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                {client.lastContact ? (
                                                    <div className="flex items-center gap-1 text-sm text-gray-600">
                                                        <Clock className="w-3 h-3" />
                                                        {new Date(client.lastContact).toLocaleDateString()}
                                                    </div>
                                                ) : (
                                                    <span className="text-sm text-gray-400">Never</span>
                                                )}
                                            </td>
                                            <td className="p-4">
                                                <div className="flex items-center gap-2">
                                                    <Link
                                                        to={`/ clients / ${client._id} `}
                                                        className="px-3 py-1 text-sm bg-navy-900 text-white rounded-lg hover:bg-navy-800 transition-colors"
                                                    >
                                                        View
                                                    </Link>
                                                    {client.whatsappNumber && (
                                                        <WhatsAppContactButton
                                                            phone={client.whatsappNumber}
                                                            name={client.name}
                                                            compact
                                                        />
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            {filteredClients.length === 0 && (
                                <div className="text-center py-12">
                                    <Users className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                                    <p className="text-gray-500">No clients found</p>
                                    <p className="text-sm text-gray-400 mt-1">
                                        {search || Object.keys(filterCriteria).length > 0
                                            ? 'Try adjusting your filters'
                                            : 'Add your first client to get started'}
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Bulk Actions Toolbar */}
                        <BulkActionsToolbar
                            selectedClients={selectedClients}
                            onAction={handleBulkAction}
                            onClear={() => setSelectedClients([])}
                        />

                        {/* Modals */}
                        <BulkEmailModal
                            isOpen={activeModal === 'email'}
                            onClose={() => setActiveModal(null)}
                            selectedClients={selectedClients}
                            onSend={handleBulkEmail}
                        />

                        <BulkTagModal
                            isOpen={activeModal === 'tag'}
                            onClose={() => setActiveModal(null)}
                            selectedClients={selectedClients}
                            onApply={handleBulkTagUpdate}
                        />

                        <BulkStatusModal
                            isOpen={activeModal === 'status'}
                            onClose={() => setActiveModal(null)}
                            selectedClients={selectedClients}
                            onUpdate={handleBulkStatusUpdate}
                        />

                        <BulkFollowUpModal
                            isOpen={activeModal === 'follow-up'}
                            onClose={() => setActiveModal(null)}
                            selectedClients={selectedClients}
                            onSchedule={handleBulkFollowUpSchedule}
                        />
                    </>
                )
            }
        </div >
    );
}
