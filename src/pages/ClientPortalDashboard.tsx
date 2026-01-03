import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { client, urlFor } from '../lib/sanity';
import {
    Heart, Search, Bell, User, LogOut, Settings, MapPin, DollarSign, Home, Calendar, Mail, Phone
} from 'lucide-react';

interface ClientSession {
    _id: string;
    name: string;
    email: string;
    phone?: string;
    clientType: string;
}

interface PropertyListing {
    _id: string;
    title: string;
    price: number;
    district: string;
    propertyType: string;
    bedrooms?: number;
    bathrooms?: number;
    images: any[];
}

export default function ClientPortalDashboard() {
    const navigate = useNavigate();
    const [clientData, setClientData] = useState<ClientSession | null>(null);
    const [favoriteListings, setFavoriteListings] = useState<PropertyListing[]>([]);
    const [savedSearches, setSavedSearches] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'favorites' | 'searches' | 'profile'>('favorites');

    useEffect(() => {
        // Check if user is logged in
        const session = localStorage.getItem('clientPortalSession');
        if (!session) {
            navigate('/client-portal/login');
            return;
        }

        const parsedSession = JSON.parse(session);
        setClientData(parsedSession);
        fetchClientData(parsedSession._id);
    }, [navigate]);

    const fetchClientData = async (clientId: string) => {
        setIsLoading(true);
        try {
            const query = `*[_type == "client" && _id == $clientId][0] {
                _id,
                name,
                email,
                phone,
                clientType,
                status,
                preferences,
                favoriteListings[]->{
                    _id,
                    title,
                    price,
                    district,
                    propertyType,
                    bedrooms,
                    bathrooms,
                    images
                },
                savedSearches,
                assignedAgent->{
                    name,
                    email,
                    phone
                }
            }`;

            const result = await client.fetch(query, { clientId });
            if (result) {
                setFavoriteListings(result.favoriteListings || []);
                setSavedSearches(result.savedSearches || []);
            }
        } catch (error) {
            console.error('Error fetching client data:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('clientPortalSession');
        navigate('/client-portal/login');
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold-500"></div>
            </div>
        );
    }

    if (!clientData) {
        return null;
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-gradient-to-r from-navy-900 to-navy-800 text-white">
                <div className="max-w-7xl mx-auto px-4 py-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-serif font-bold">Welcome back, {clientData.name}!</h1>
                            <p className="text-gray-300 mt-1">Your personalized property portal</p>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
                        >
                            <LogOut className="w-4 h-4" />
                            Sign Out
                        </button>
                    </div>
                </div>
            </header>

            {/* Navigation Tabs */}
            <div className="bg-white border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4">
                    <nav className="flex gap-8">
                        <button
                            onClick={() => setActiveTab('favorites')}
                            className={`py-4 border-b-2 font-medium transition-colors flex items-center gap-2 ${activeTab === 'favorites'
                                ? 'border-gold-500 text-gold-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            <Heart className="w-4 h-4" />
                            Favorite Listings ({favoriteListings.length})
                        </button>
                        <button
                            onClick={() => setActiveTab('searches')}
                            className={`py-4 border-b-2 font-medium transition-colors flex items-center gap-2 ${activeTab === 'searches'
                                ? 'border-gold-500 text-gold-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            <Search className="w-4 h-4" />
                            Saved Searches ({savedSearches.length})
                        </button>
                        <button
                            onClick={() => setActiveTab('profile')}
                            className={`py-4 border-b-2 font-medium transition-colors flex items-center gap-2 ${activeTab === 'profile'
                                ? 'border-gold-500 text-gold-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            <User className="w-4 h-4" />
                            My Profile
                        </button>
                    </nav>
                </div>
            </div>

            {/* Content */}
            <div className="max-w-7xl mx-auto px-4 py-8">
                {/* Favorites Tab */}
                {activeTab === 'favorites' && (
                    <div>
                        <h2 className="text-2xl font-bold text-navy-900 mb-6">Your Favorite Properties</h2>
                        {favoriteListings.length === 0 ? (
                            <div className="text-center py-12 bg-white rounded-xl border border-gray-100">
                                <Heart className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                                <p className="text-gray-500">No favorite properties yet</p>
                                <p className="text-sm text-gray-400 mt-1">
                                    Start browsing and save properties you like
                                </p>
                            </div>
                        ) : (
                            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {favoriteListings.map((listing) => (
                                    <div key={listing._id} className="bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-lg transition-shadow">
                                        {listing.images?.[0] && (
                                            <img
                                                src={(urlFor(listing.images[0]) as any).width(400).url()}
                                                alt={listing.title}
                                                className="w-full h-48 object-cover"
                                            />
                                        )}
                                        <div className="p-4">
                                            <h3 className="font-bold text-navy-900 mb-2">{listing.title}</h3>
                                            <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                                                <MapPin className="w-4 h-4" />
                                                {listing.district}
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <p className="text-2xl font-bold text-gold-600">
                                                    GHS {listing.price.toLocaleString()}
                                                </p>
                                                {listing.bedrooms && (
                                                    <p className="text-sm text-gray-500">
                                                        {listing.bedrooms} beds
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* Saved Searches Tab */}
                {activeTab === 'searches' && (
                    <div>
                        <h2 className="text-2xl font-bold text-navy-900 mb-6">Your Saved Searches</h2>
                        {savedSearches.length === 0 ? (
                            <div className="text-center py-12 bg-white rounded-xl border border-gray-100">
                                <Search className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                                <p className="text-gray-500">No saved searches yet</p>
                                <p className="text-sm text-gray-400 mt-1">
                                    Contact your agent to set up search alerts
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {savedSearches.map((search, idx) => {
                                    const criteria = JSON.parse(search.criteria || '{}');
                                    return (
                                        <div key={idx} className="bg-white rounded-xl border border-gray-100 p-6">
                                            <div className="flex items-start justify-between mb-3">
                                                <div>
                                                    <h3 className="font-bold text-navy-900 mb-1">{search.name}</h3>
                                                    <p className="text-sm text-gray-500">
                                                        Created {new Date(search.createdAt).toLocaleDateString()}
                                                    </p>
                                                </div>
                                                {search.alertEnabled && (
                                                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
                                                        <Bell className="w-4 h-4" />
                                                        Alerts ON
                                                    </div>
                                                )}
                                            </div>
                                            <div className="flex flex-wrap gap-2">
                                                {criteria.propertyTypes?.map((type: string) => (
                                                    <span key={type} className="px-3 py-1 bg-blue-100 text-blue-700 text-sm rounded-full">
                                                        {type}
                                                    </span>
                                                ))}
                                                {criteria.minPrice && (
                                                    <span className="px-3 py-1 bg-green-100 text-green-700 text-sm rounded-full">
                                                        GHS {criteria.minPrice.toLocaleString()}+
                                                    </span>
                                                )}
                                                {criteria.minBedrooms && (
                                                    <span className="px-3 py-1 bg-orange-100 text-orange-700 text-sm rounded-full">
                                                        {criteria.minBedrooms}+ beds
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}

                {/* Profile Tab */}
                {activeTab === 'profile' && (
                    <div>
                        <h2 className="text-2xl font-bold text-navy-900 mb-6">Your Profile</h2>
                        <div className="bg-white rounded-xl border border-gray-100 p-6">
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-500 mb-1">Full Name</label>
                                    <p className="text-lg font-medium text-navy-900">{clientData.name}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-500 mb-1">Email</label>
                                    <p className="text-lg font-medium text-navy-900 flex items-center gap-2">
                                        <Mail className="w-4 h-4 text-gray-400" />
                                        {clientData.email}
                                    </p>
                                </div>
                                {clientData.phone && (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-500 mb-1">Phone</label>
                                        <p className="text-lg font-medium text-navy-900 flex items-center gap-2">
                                            <Phone className="w-4 h-4 text-gray-400" />
                                            {clientData.phone}
                                        </p>
                                    </div>
                                )}
                                <div>
                                    <label className="block text-sm font-medium text-gray-500 mb-1">Client Type</label>
                                    <p className="text-lg font-medium text-navy-900">{clientData.clientType}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
