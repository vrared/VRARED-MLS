import { useState } from 'react';
import { Globe, ExternalLink, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface Portal {
    id: string;
    name: string;
    logo: string;
    enabled: boolean;
    status: 'Active' | 'Pending' | 'Error';
    listingsCount: number;
    clicks: number;
    leads: number;
}

const MOCK_PORTALS: Portal[] = [];

export default function SyndicationDashboard() {
    const { user } = useAuth();
    const [portals, setPortals] = useState<Portal[]>(MOCK_PORTALS);
    const [isLoading, setIsLoading] = useState(false);

    const togglePortal = (id: string) => {
        setIsLoading(true);
        // Simulate API call to toggle specific portal
        setTimeout(() => {
            setPortals(prev => prev.map(p => {
                if (p.id === id) {
                    return { ...p, enabled: !p.enabled, status: !p.enabled ? 'Active' : 'Pending' };
                }
                return p;
            }));
            setIsLoading(false);
        }, 800);
    };

    const handleSync = async () => {
        setIsLoading(true);
        if (!user?.memberId) {
            alert("Session error: Member ID not found.");
            setIsLoading(false);
            return;
        }

        try {
            const response = await fetch('/api/syndicate/sync', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ memberId: user.memberId })
            });
            const data = await response.json();

            if (data.success && data.stats) {
                // Update local state with new stats
                setPortals(prev => prev.map(p => {
                    if (p.enabled) {
                        return {
                            ...p,
                            listingsCount: data.stats.listingsCount,
                            clicks: p.clicks + Math.floor(data.stats.clicks / 2), // Distribute simulated stats
                            leads: p.leads + Math.floor(data.stats.leads / 2)
                        };
                    }
                    return p;
                }));
                alert(data.message);
            }
        } catch (error) {
            console.error("Sync failed", error);
            alert("Failed to sync with external portals.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-serif font-bold text-navy-900">Syndication</h1>
                    <p className="text-gray-500 mt-1">Manage where your listings are published automatically</p>
                </div>
                <button
                    onClick={handleSync}
                    disabled={isLoading}
                    className="flex items-center gap-2 px-4 py-2 border border-blue-200 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors disabled:opacity-50"
                >
                    <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                    Sync Status
                </button>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {portals.map(portal => (
                    <div key={portal.id} className={`bg-white rounded-xl border p-6 transition-all ${portal.enabled ? 'border-green-200 shadow-sm' : 'border-gray-200 opacity-80'}`}>
                        <div className="flex justify-between items-start mb-6">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-lg bg-gray-50 flex items-center justify-center border border-gray-100 p-2">
                                    {portal.logo ? (
                                        <img src={portal.logo} alt={portal.name} className="w-full h-full object-contain" />
                                    ) : (
                                        <Globe className="w-6 h-6 text-gray-400" />
                                    )}
                                </div>
                                <div>
                                    <h3 className="font-bold text-navy-900">{portal.name}</h3>
                                    <div className="flex items-center gap-1.5 mt-1">
                                        <span className={`w-2 h-2 rounded-full ${portal.enabled ? 'bg-green-500' : 'bg-gray-300'}`}></span>
                                        <span className="text-xs text-gray-500">{portal.enabled ? 'Connected' : 'Disconnected'}</span>
                                    </div>
                                </div>
                            </div>

                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    className="sr-only peer"
                                    checked={portal.enabled}
                                    onChange={() => togglePortal(portal.id)}
                                    disabled={isLoading}
                                />
                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                            </label>
                        </div>

                        {portal.enabled && (
                            <div className="grid grid-cols-3 gap-2 py-4 border-t border-gray-100">
                                <div className="text-center">
                                    <p className="text-xs text-gray-500 mb-1">Listings</p>
                                    <p className="font-bold text-navy-900">{portal.listingsCount}</p>
                                </div>
                                <div className="text-center border-l border-gray-100">
                                    <p className="text-xs text-gray-500 mb-1">Clicks</p>
                                    <p className="font-bold text-navy-900">{portal.clicks}</p>
                                </div>
                                <div className="text-center border-l border-gray-100">
                                    <p className="text-xs text-gray-500 mb-1">Leads</p>
                                    <p className="font-bold text-navy-900">{portal.leads}</p>
                                </div>
                            </div>
                        )}

                        <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
                            <span className="text-xs text-gray-400">Last sync: 2 mins ago</span>
                            <button className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1">
                                View Report <ExternalLink className="w-3 h-3" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-8 bg-blue-50 border border-blue-100 rounded-xl p-6 flex gap-4">
                <div className="bg-blue-100 p-3 rounded-full h-fit">
                    <Globe className="w-6 h-6 text-blue-700" />
                </div>
                <div>
                    <h3 className="font-bold text-navy-900 mb-2">Why Syndication?</h3>
                    <p className="text-sm text-blue-800 leading-relaxed max-w-2xl">
                        Syndication allows you to automatically push your listings to third-party real estate portals, maximizing exposure.
                        Each portal has its own requirements, and some may require a separate subscription. VRARED simplifies the technical feed management.
                    </p>
                </div>
            </div>
        </div>
    );
}
