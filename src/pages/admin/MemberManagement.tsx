import { useState, useEffect } from 'react';
import { client, writeClient } from '../../lib/sanity';
import {
    Users, CheckCircle, XCircle, Clock, Search, Mail, Phone, MapPin
} from 'lucide-react';

interface Member {
    _id: string;
    name: string;
    email?: string;
    phone?: string;
    category: string;
    status: string;
    district?: string;
    _createdAt: string;
}

export default function MemberManagement() {
    const [members, setMembers] = useState<Member[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [filter, setFilter] = useState<string>('all');
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        fetchMembers();
    }, []);

    const fetchMembers = async () => {
        setIsLoading(true);
        try {
            const query = `*[_type == "member"] | order(_createdAt desc) {
                _id,
                name,
                email,
                phone,
                category,
                status,
                district,
                _createdAt
            }`;

            const result = await client.fetch(query);
            setMembers(result);
        } catch (error) {
            console.error('Error fetching members:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const updateMemberStatus = async (memberId: string, newStatus: string) => {
        try {
            await writeClient
                .patch(memberId)
                .set({ status: newStatus })
                .commit();

            await fetchMembers();
            alert(`Member ${newStatus.toLowerCase()} successfully!`);
        } catch (error) {
            console.error('Error updating member:', error);
            alert('Failed to update member status');
        }
    };

    const filteredMembers = members.filter(member => {
        const matchesSearch =
            member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            member.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            member.category.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesFilter =
            filter === 'all' ||
            member.status === filter ||
            (filter === 'admin' && member.category === 'MLS Admin');

        return matchesSearch && matchesFilter;
    });

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Verified': return 'bg-green-100 text-green-700';
            case 'Pending': return 'bg-yellow-100 text-yellow-700';
            case 'Suspended': return 'bg-red-100 text-red-700';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

    const getCategoryColor = (category: string) => {
        switch (category) {
            case 'MLS Admin': return 'bg-purple-100 text-purple-700';
            case 'Developer': return 'bg-blue-100 text-blue-700';
            case 'Broker': return 'bg-green-100 text-green-700';
            case 'Agent': return 'bg-orange-100 text-orange-700';
            case 'Developer-Broker': return 'bg-indigo-100 text-indigo-700';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

    return (
        <div className="p-6 max-w-7xl mx-auto">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-3xl font-serif font-bold text-navy-900">Member Management</h1>
                <p className="text-gray-500 mt-1">Manage MLS member accounts and permissions</p>
            </div>

            {/* Filters */}
            <div className="mb-6 flex gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search members..."
                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg"
                    />
                </div>
                <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    className="px-4 py-2 border border-gray-200 rounded-lg bg-white"
                >
                    <option value="all">All Members</option>
                    <option value="Verified">Verified</option>
                    <option value="Pending">Pending</option>
                    <option value="admin">Admins Only</option>
                </select>
            </div>

            {/* Stats */}
            <div className="grid md:grid-cols-3 gap-4 mb-6">
                <div className="bg-white rounded-lg border border-gray-100 p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">Total Members</p>
                            <p className="text-2xl font-bold text-navy-900">{members.length}</p>
                        </div>
                        <Users className="w-8 h-8 text-blue-500" />
                    </div>
                </div>
                <div className="bg-white rounded-lg border border-gray-100 p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">Verified</p>
                            <p className="text-2xl font-bold text-green-600">
                                {members.filter(m => m.status === 'Verified').length}
                            </p>
                        </div>
                        <CheckCircle className="w-8 h-8 text-green-500" />
                    </div>
                </div>
                <div className="bg-white rounded-lg border border-gray-100 p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">Pending</p>
                            <p className="text-2xl font-bold text-yellow-600">
                                {members.filter(m => m.status === 'Pending').length}
                            </p>
                        </div>
                        <Clock className="w-8 h-8 text-yellow-500" />
                    </div>
                </div>
            </div>

            {/* Members List */}
            {isLoading ? (
                <div className="text-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold-500 mx-auto"></div>
                </div>
            ) : filteredMembers.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-xl border border-gray-100">
                    <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p className="text-gray-500">No members found</p>
                </div>
            ) : (
                <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-100">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Member</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Contact</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {filteredMembers.map((member) => (
                                <tr key={member._id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4">
                                        <div>
                                            <p className="font-medium text-navy-900">{member.name}</p>
                                            <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                                                <MapPin className="w-3 h-3" />
                                                {member.district || 'Not specified'}
                                            </p>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex px-2 py-1 rounded text-xs font-semibold ${getCategoryColor(member.category)}`}>
                                            {member.category}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="text-sm space-y-1">
                                            {member.email && (
                                                <p className="flex items-center gap-1 text-gray-600">
                                                    <Mail className="w-3 h-3" />
                                                    {member.email}
                                                </p>
                                            )}
                                            {member.phone && (
                                                <p className="flex items-center gap-1 text-gray-600">
                                                    <Phone className="w-3 h-3" />
                                                    {member.phone}
                                                </p>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex px-2 py-1 rounded text-xs font-semibold ${getStatusColor(member.status)}`}>
                                            {member.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex gap-2">
                                            {member.status === 'Pending' && (
                                                <button
                                                    onClick={() => updateMemberStatus(member._id, 'Verified')}
                                                    className="p-1 text-green-600 hover:bg-green-50 rounded"
                                                    title="Verify"
                                                >
                                                    <CheckCircle className="w-5 h-5" />
                                                </button>
                                            )}
                                            {member.status === 'Verified' && (
                                                <button
                                                    onClick={() => updateMemberStatus(member._id, 'Pending')}
                                                    className="p-1 text-yellow-600 hover:bg-yellow-50 rounded"
                                                    title="Set to Pending"
                                                >
                                                    <Clock className="w-5 h-5" />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
