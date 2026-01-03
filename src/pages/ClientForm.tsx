import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { client, writeClient } from '../lib/sanity';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, Save } from 'lucide-react';
import { VOLTA_DISTRICTS } from '../types';

export default function ClientForm() {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        accessCode: '',
        clientType: 'Buyer',
        status: 'New Lead',
        source: '',
        tags: [] as string[],
        preferences: {
            propertyTypes: [] as string[],
            districts: [] as string[],
            minPrice: '',
            maxPrice: '',
            minBedrooms: '',
            minBathrooms: '',
            timeline: ''
        },
        nextFollowUp: ''
    });

    useEffect(() => {
        if (id) {
            fetchClient();
        }
    }, [id]);

    const fetchClient = async () => {
        if (!id) return;

        setIsLoading(true);
        try {
            const query = `*[_type == "client" && _id == $id][0] {
                name, email, phone, accessCode, clientType, status, source, tags,
                preferences, nextFollowUp
            }`;

            const result = await client.fetch(query, { id });
            if (result) {
                setFormData({
                    ...formData,
                    ...result,
                    preferences: {
                        ...formData.preferences,
                        ...(result.preferences || {})
                    },
                    tags: result.tags || [],
                    nextFollowUp: result.nextFollowUp ? new Date(result.nextFollowUp).toISOString().slice(0, 16) : ''
                });
            }
        } catch (error) {
            console.error('Error fetching client:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user?.memberId) return;

        setIsSaving(true);
        try {
            const clientData = {
                _type: 'client',
                name: formData.name,
                email: formData.email || undefined,
                phone: formData.phone || undefined,
                accessCode: formData.accessCode || undefined,
                clientType: formData.clientType,
                status: formData.status,
                source: formData.source || undefined,
                tags: formData.tags.length > 0 ? formData.tags : undefined,
                preferences: {
                    propertyTypes: formData.preferences.propertyTypes.length > 0 ? formData.preferences.propertyTypes : undefined,
                    districts: formData.preferences.districts.length > 0 ? formData.preferences.districts : undefined,
                    minPrice: formData.preferences.minPrice ? Number(formData.preferences.minPrice) : undefined,
                    maxPrice: formData.preferences.maxPrice ? Number(formData.preferences.maxPrice) : undefined,
                    minBedrooms: formData.preferences.minBedrooms ? Number(formData.preferences.minBedrooms) : undefined,
                    minBathrooms: formData.preferences.minBathrooms ? Number(formData.preferences.minBathrooms) : undefined,
                    timeline: formData.preferences.timeline || undefined
                },
                assignedAgent: { _type: 'reference', _ref: user.memberId },
                nextFollowUp: formData.nextFollowUp ? new Date(formData.nextFollowUp).toISOString() : undefined,
                ...(id ? {} : { createdAt: new Date().toISOString() })
            };

            if (id) {
                await writeClient.patch(id).set(clientData).commit();
            } else {
                await writeClient.create(clientData);
            }

            navigate('/clients');
        } catch (error) {
            console.error('Error saving client:', error);
            alert('Failed to save client');
        } finally {
            setIsSaving(false);
        }
    };

    const propertyTypes = ['Land', 'Residential', 'Commercial', 'Industrial', 'Mixed-Use', 'Agricultural'];
    const availableTags = ['Hot Lead', 'First-Time Buyer', 'Investor', 'Cash Buyer', 'Pre-Approved', 'Relocation', 'VIP', 'Referral'];
    const leadSources = ['Website Inquiry', 'Showing Request', 'Referral', 'Walk-in', 'Social Media', 'Email Campaign', 'Open House', 'Phone Call', 'Other'];

    return (
        <div className="p-6">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="mb-6">
                    <Link to="/clients" className="flex items-center gap-2 text-gray-600 hover:text-navy-900 mb-4">
                        <ArrowLeft className="w-4 h-4" />
                        Back to Clients
                    </Link>
                    <h1 className="text-3xl font-serif font-bold text-navy-900">
                        {id ? 'Edit Client' : 'Add New Client'}
                    </h1>
                </div>

                {isLoading ? (
                    <div className="text-center py-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold-500 mx-auto"></div>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Basic Information */}
                        <div className="bg-white rounded-xl border border-gray-100 p-6">
                            <h2 className="font-bold text-navy-900 mb-4">Basic Information</h2>
                            <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Full Name <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                                    <input
                                        type="email"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                                    <input
                                        type="tel"
                                        value={formData.phone}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Portal Access Code (min 6 chars)
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.accessCode}
                                        onChange={(e) => setFormData({ ...formData, accessCode: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg"
                                        placeholder="e.g. SECRET123"
                                        minLength={6}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Client Type</label>
                                    <select
                                        value={formData.clientType}
                                        onChange={(e) => setFormData({ ...formData, clientType: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg"
                                    >
                                        <option value="Buyer">Buyer</option>
                                        <option value="Seller">Seller</option>
                                        <option value="Both">Both</option>
                                        <option value="Tenant">Tenant</option>
                                        <option value="Landlord">Landlord</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Lead Status</label>
                                    <select
                                        value={formData.status}
                                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg"
                                    >
                                        <option value="New Lead">New Lead</option>
                                        <option value="Contacted">Contacted</option>
                                        <option value="Qualified">Qualified</option>
                                        <option value="Active">Active</option>
                                        <option value="Under Contract">Under Contract</option>
                                        <option value="Closed">Closed</option>
                                        <option value="Lost">Lost</option>
                                        <option value="Inactive">Inactive</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Lead Source</label>
                                    <select
                                        value={formData.source}
                                        onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg"
                                    >
                                        <option value="">Select source...</option>
                                        {leadSources.map(source => (
                                            <option key={source} value={source}>{source}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Property Preferences */}
                        <div className="bg-white rounded-xl border border-gray-100 p-6">
                            <h2 className="font-bold text-navy-900 mb-4">Property Preferences</h2>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Property Types</label>
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                                        {propertyTypes.map(type => (
                                            <label key={type} className="flex items-center gap-2 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={formData.preferences.propertyTypes.includes(type)}
                                                    onChange={(e) => {
                                                        const types = e.target.checked
                                                            ? [...formData.preferences.propertyTypes, type]
                                                            : formData.preferences.propertyTypes.filter(t => t !== type);
                                                        setFormData({
                                                            ...formData,
                                                            preferences: { ...formData.preferences, propertyTypes: types }
                                                        });
                                                    }}
                                                    className="rounded border-gray-300"
                                                />
                                                <span className="text-sm">{type}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Districts</label>
                                    <select
                                        multiple
                                        value={formData.preferences.districts}
                                        onChange={(e) => {
                                            const selected = Array.from(e.target.selectedOptions, option => option.value);
                                            setFormData({
                                                ...formData,
                                                preferences: { ...formData.preferences, districts: selected }
                                            });
                                        }}
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg"
                                        size={5}
                                    >
                                        {VOLTA_DISTRICTS.map(district => (
                                            <option key={district} value={district}>{district}</option>
                                        ))}
                                    </select>
                                    <p className="text-xs text-gray-500 mt-1">Hold Ctrl/Cmd to select multiple</p>
                                </div>

                                <div className="grid md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Min Budget (GHS)</label>
                                        <input
                                            type="number"
                                            value={formData.preferences.minPrice}
                                            onChange={(e) => setFormData({
                                                ...formData,
                                                preferences: { ...formData.preferences, minPrice: e.target.value }
                                            })}
                                            className="w-full px-4 py-2 border border-gray-200 rounded-lg"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Max Budget (GHS)</label>
                                        <input
                                            type="number"
                                            value={formData.preferences.maxPrice}
                                            onChange={(e) => setFormData({
                                                ...formData,
                                                preferences: { ...formData.preferences, maxPrice: e.target.value }
                                            })}
                                            className="w-full px-4 py-2 border border-gray-200 rounded-lg"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Min Bedrooms</label>
                                        <input
                                            type="number"
                                            value={formData.preferences.minBedrooms}
                                            onChange={(e) => setFormData({
                                                ...formData,
                                                preferences: { ...formData.preferences, minBedrooms: e.target.value }
                                            })}
                                            className="w-full px-4 py-2 border border-gray-200 rounded-lg"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Min Bathrooms</label>
                                        <input
                                            type="number"
                                            value={formData.preferences.minBathrooms}
                                            onChange={(e) => setFormData({
                                                ...formData,
                                                preferences: { ...formData.preferences, minBathrooms: e.target.value }
                                            })}
                                            className="w-full px-4 py-2 border border-gray-200 rounded-lg"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Purchase Timeline</label>
                                    <select
                                        value={formData.preferences.timeline}
                                        onChange={(e) => setFormData({
                                            ...formData,
                                            preferences: { ...formData.preferences, timeline: e.target.value }
                                        })}
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg"
                                    >
                                        <option value="">Select timeline...</option>
                                        <option value="Immediate (0-30 days)">Immediate (0-30 days)</option>
                                        <option value="Short-term (1-3 months)">Short-term (1-3 months)</option>
                                        <option value="Medium-term (3-6 months)">Medium-term (3-6 months)</option>
                                        <option value="Long-term (6+ months)">Long-term (6+ months)</option>
                                        <option value="Just browsing">Just browsing</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Tags & Follow-up */}
                        <div className="bg-white rounded-xl border border-gray-100 p-6">
                            <h2 className="font-bold text-navy-900 mb-4">Tags & Follow-up</h2>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Tags</label>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                                        {availableTags.map(tag => (
                                            <label key={tag} className="flex items-center gap-2 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={formData.tags.includes(tag)}
                                                    onChange={(e) => {
                                                        const tags = e.target.checked
                                                            ? [...formData.tags, tag]
                                                            : formData.tags.filter(t => t !== tag);
                                                        setFormData({ ...formData, tags });
                                                    }}
                                                    className="rounded border-gray-300"
                                                />
                                                <span className="text-sm">{tag}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Next Follow-Up Date</label>
                                    <input
                                        type="datetime-local"
                                        value={formData.nextFollowUp}
                                        onChange={(e) => setFormData({ ...formData, nextFollowUp: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-4">
                            <button
                                type="submit"
                                disabled={isSaving}
                                className="flex items-center gap-2 px-6 py-3 bg-navy-900 text-white rounded-lg hover:bg-navy-800 disabled:opacity-50"
                            >
                                <Save className="w-4 h-4" />
                                {isSaving ? 'Saving...' : id ? 'Update Client' : 'Create Client'}
                            </button>
                            <Link
                                to="/clients"
                                className="px-6 py-3 border border-gray-200 rounded-lg hover:bg-gray-50"
                            >
                                Cancel
                            </Link>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}
