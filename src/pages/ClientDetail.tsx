import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
    ArrowLeft, Mail, Phone, MapPin, Calendar, Tag, Star,
    MessageSquare, CheckCircle2, AlertCircle
} from 'lucide-react';
import mockClients from '../data/mockClients';
import LeadScoreCard from '../components/LeadScoreCard';
import ClientActivityTimeline, { generateTimelineEvents } from '../components/ClientActivityTimeline';
import { WhatsAppQuickActions } from '../components/WhatsAppComponents';

export default function ClientDetail() {
    const { id } = useParams();
    const client = mockClients.find(c => c._id === id);
    const [activeTab, setActiveTab] = useState('overview');

    if (!client) {
        return (
            <div className="min-h-screen bg-slate-50 p-6 flex items-center justify-center">
                <div className="text-center">
                    <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-gray-700">Client Not Found</h2>
                    <Link to="/clients" className="text-gold-600 hover:text-gold-700 mt-4 inline-block">
                        ← Back to Clients
                    </Link>
                </div>
            </div>
        );
    }

    const timeline = generateTimelineEvents(client);

    const tabs = [
        { id: 'overview', label: 'Overview' },
        { id: 'activity', label: 'Activity Timeline' },
        { id: 'preferences', label: 'Preferences' },
        { id: 'favorites', label: 'Favorites' }
    ];

    return (
        <div className="min-h-screen bg-slate-50 p-6">
            {/* Header */}
            <div className="mb-6">
                <Link
                    to="/clients"
                    className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Clients
                </Link>

                <div className="bg-white rounded-xl shadow-lg p-6">
                    <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                            <div className="w-16 h-16 bg-gradient-to-br from-gold-400 to-gold-600 rounded-full flex items-center justify-center">
                                <span className="text-2xl font-bold text-navy-950">
                                    {client.name.charAt(0)}
                                </span>
                            </div>
                            <div>
                                <h1 className="text-3xl font-serif font-bold text-navy-900">{client.name}</h1>
                                <div className="flex items-center gap-3 mt-2">
                                    <span className={`px-3 py-1 rounded-full text-sm font-semibold ${client.status === 'Active' ? 'bg-green-100 text-green-700' :
                                        client.status === 'New Lead' ? 'bg-purple-100 text-purple-700' :
                                            client.status === 'Under Contract' ? 'bg-gold-100 text-gold-700' :
                                                'bg-gray-100 text-gray-700'
                                        }`}>
                                        {client.status}
                                    </span>
                                    <span className="text-gray-600">{client.clientType}</span>
                                    {client.timeline && (
                                        <span className="text-sm text-gray-500">Timeline: {client.timeline}</span>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-2">
                            <button className="px-4 py-2 bg-navy-900 text-white rounded-lg hover:bg-navy-800">
                                Edit Client
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="bg-white rounded-xl shadow-lg mb-6">
                <div className="border-b border-gray-200">
                    <div className="flex gap-1 p-1">
                        {tabs.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`px-6 py-3 rounded-lg font-medium transition-colors ${activeTab === tab.id
                                    ? 'bg-navy-900 text-white'
                                    : 'text-gray-600 hover:bg-gray-50'
                                    }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="p-6">
                    {activeTab === 'overview' && (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {/* Left Column - Contact & Lead Score */}
                            <div className="space-y-6">
                                {/* Contact Info */}
                                <div className="bg-gray-50 rounded-xl p-6">
                                    <h3 className="text-lg font-semibold text-navy-900 mb-4">Contact Information</h3>
                                    <div className="space-y-3">
                                        {client.email && (
                                            <div className="flex items-center gap-3">
                                                <Mail className="w-5 h-5 text-gray-400" />
                                                <div>
                                                    <div className="text-sm text-gray-600">Email</div>
                                                    <a href={`mailto:${client.email}`} className="text-navy-900 hover:text-gold-600">
                                                        {client.email}
                                                    </a>
                                                </div>
                                            </div>
                                        )}
                                        {client.phone && (
                                            <div className="flex items-center gap-3">
                                                <Phone className="w-5 h-5 text-gray-400" />
                                                <div>
                                                    <div className="text-sm text-gray-600">Phone</div>
                                                    <a href={`tel:${client.phone}`} className="text-navy-900">
                                                        {client.phone}
                                                    </a>
                                                </div>
                                            </div>
                                        )}
                                        {client.lastContact && (
                                            <div className="flex items-center gap-3">
                                                <Calendar className="w-5 h-5 text-gray-400" />
                                                <div>
                                                    <div className="text-sm text-gray-600">Last Contact</div>
                                                    <div className="text-navy-900">
                                                        {new Date(client.lastContact).toLocaleDateString()}
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                        {client.nextFollowUp && (
                                            <div className="flex items-center gap-3">
                                                <Calendar className="w-5 h-5 text-gold-500" />
                                                <div>
                                                    <div className="text-sm text-gray-600">Next Follow-Up</div>
                                                    <div className="text-navy-900 font-semibold">
                                                        {new Date(client.nextFollowUp).toLocaleDateString()}
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Lead Score */}
                                <LeadScoreCard clientData={client} />

                                {/* Tags */}
                                {client.tags && client.tags.length > 0 && (
                                    <div className="bg-gray-50 rounded-xl p-6">
                                        <h3 className="text-lg font-semibold text-navy-900 mb-4">Tags</h3>
                                        <div className="flex flex-wrap gap-2">
                                            {client.tags.map(tag => (
                                                <span
                                                    key={tag}
                                                    className="flex items-center gap-1 px-3 py-1 bg-white border border-gray-200 rounded-full text-sm"
                                                >
                                                    <Tag className="w-3 h-3" />
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* WhatsApp Quick Actions */}
                                <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 border border-green-100">
                                    <WhatsAppQuickActions client={client} />
                                </div>
                            </div>

                            {/* Middle & Right Columns - Notes, Tasks, etc */}
                            <div className="lg:col-span-2 space-y-6">
                                {/* Notes */}
                                {client.notes && client.notes.length > 0 && (
                                    <div className="bg-gray-50 rounded-xl p-6">
                                        <div className="flex items-center justify-between mb-4">
                                            <h3 className="text-lg font-semibold text-navy-900">Notes</h3>
                                            <button className="text-gold-600 hover:text-gold-700 text-sm font-medium">
                                                + Add Note
                                            </button>
                                        </div>
                                        <div className="space-y-3">
                                            {client.notes.map(note => (
                                                <div key={note._id} className="bg-white rounded-lg p-4 border border-gray-200">
                                                    <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
                                                        <MessageSquare className="w-3 h-3" />
                                                        {note.author} • {new Date(note.timestamp).toLocaleString()}
                                                    </div>
                                                    <p className="text-gray-700">{note.content}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Tasks */}
                                {client.tasks && client.tasks.length > 0 && (
                                    <div className="bg-gray-50 rounded-xl p-6">
                                        <div className="flex items-center justify-between mb-4">
                                            <h3 className="text-lg font-semibold text-navy-900">Tasks</h3>
                                            <button className="text-gold-600 hover:text-gold-700 text-sm font-medium">
                                                + Add Task
                                            </button>
                                        </div>
                                        <div className="space-y-2">
                                            {client.tasks.map(task => (
                                                <div
                                                    key={task._id}
                                                    className={`flex items-center gap-3 p-3 rounded-lg ${task.completed ? 'bg-green-50 border border-green-200' : 'bg-white border border-gray-200'
                                                        }`}
                                                >
                                                    <CheckCircle2 className={`w-5 h-5 ${task.completed ? 'text-green-600' : 'text-gray-400'}`} />
                                                    <div className="flex-1">
                                                        <p className={task.completed ? 'text-gray-500 line-through' : 'text-gray-900'}>
                                                            {task.description}
                                                        </p>
                                                        <p className="text-xs text-gray-500 mt-1">
                                                            {task.completed ? `Completed ${new Date((task as any).completedAt || '').toLocaleDateString()}` : `Created ${new Date(task.createdAt).toLocaleDateString()}`}
                                                        </p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Favorites */}
                                {client.favoriteListings && client.favoriteListings.length > 0 && (
                                    <div className="bg-gray-50 rounded-xl p-6">
                                        <h3 className="text-lg font-semibold text-navy-900 mb-4">Favorite Listings</h3>
                                        <div className="space-y-3">
                                            {client.favoriteListings.map(listing => (
                                                <div key={listing._id} className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200">
                                                    <Star className="w-5 h-5 text-gold-500 fill-current" />
                                                    <div className="flex-1">
                                                        <p className="font-semibold text-navy-900">{listing.title}</p>
                                                        <p className="text-sm text-gray-600">{listing.address}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {activeTab === 'activity' && (
                        <div>
                            <h2 className="text-2xl font-serif font-bold text-navy-900 mb-6">Activity Timeline</h2>
                            <ClientActivityTimeline events={timeline} />
                        </div>
                    )}

                    {activeTab === 'preferences' && (
                        <div className="bg-gray-50 rounded-xl p-6">
                            <h2 className="text-2xl font-serif font-bold text-navy-900 mb-6">Client Preferences</h2>
                            {client.preferences ? (
                                <div className="grid grid-cols-2 gap-6">
                                    {client.preferences.propertyTypes && (
                                        <div>
                                            <label className="text-sm font-semibold text-gray-700 mb-2 block">Property Types</label>
                                            <div className="flex flex-wrap gap-2">
                                                {client.preferences.propertyTypes.map(type => (
                                                    <span key={type} className="px-3 py-1 bg-white border border-gray-200 rounded-full text-sm">
                                                        {type}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                    {client.preferences.districts && (
                                        <div>
                                            <label className="text-sm font-semibold text-gray-700 mb-2 block">Preferred Locations</label>
                                            <div className="flex flex-wrap gap-2">
                                                {client.preferences.districts.map(district => (
                                                    <span key={district} className="px-3 py-1 bg-white border border-gray-200 rounded-full text-sm flex items-center gap-1">
                                                        <MapPin className="w-3 h-3" />
                                                        {district}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                    {client.budget && (
                                        <div>
                                            <label className="text-sm font-semibold text-gray-700 mb-2 block">Budget Range</label>
                                            <p className="text-lg font-semibold text-navy-900">
                                                GH¢{client.budget.min.toLocaleString()} - GH¢{client.budget.max.toLocaleString()}
                                            </p>
                                        </div>
                                    )}
                                    {client.preferences.bedrooms && (
                                        <div>
                                            <label className="text-sm font-semibold text-gray-700 mb-2 block">Bedrooms</label>
                                            <p className="text-lg font-semibold text-navy-900">
                                                {client.preferences.bedrooms.min} - {client.preferences.bedrooms.max}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <p className="text-gray-500">No preferences set</p>
                            )}
                        </div>
                    )}

                    {activeTab === 'favorites' && (
                        <div>
                            <h2 className="text-2xl font-serif font-bold text-navy-900 mb-6">Favorite Listings</h2>
                            {client.favoriteListings && client.favoriteListings.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {client.favoriteListings.map(listing => (
                                        <div key={listing._id} className="bg-white rounded-xl p-6 border border-gray-200">
                                            <div className="flex items-start gap-3">
                                                <Star className="w-6 h-6 text-gold-500 fill-current mt-1" />
                                                <div className="flex-1">
                                                    <h3 className="font-semibold text-navy-900 text-lg">{listing.title}</h3>
                                                    <p className="text-gray-600 mt-1 flex items-center gap-1">
                                                        <MapPin className="w-4 h-4" />
                                                        {listing.address}
                                                    </p>
                                                    <p className="text-xs text-gray-500 mt-2">
                                                        Added {new Date(listing.favoritedAt).toLocaleDateString()}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-12">
                                    <Star className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                                    <p className="text-gray-500">No favorite listings yet</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
