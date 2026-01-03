import { useState, useEffect } from 'react';
import { client, urlFor } from '../lib/sanity';
import { useAuth } from '../context/AuthContext';
import {
    Trophy,
    TrendingDown,
    Home,
    DollarSign,
    Clock,
    Eye,
    Target,
    User
} from 'lucide-react';

interface AgentMetrics {
    activeListings: number;
    totalListings: number;
    soldListings: number;
    totalSalesVolume: number;
    avgDaysOnMarket: number;
    totalViews: number;
    totalInquiries: number;
    avgResponseTime: number;
}

interface LeaderboardEntry {
    memberId: string;
    name: string;
    logo?: any;
    category: string;
    metric: number;
    rank: number;
}

export default function AgentPerformance() {
    const { user } = useAuth();
    const [myMetrics, setMyMetrics] = useState<AgentMetrics | null>(null);
    const [leaderboard, setLeaderboard] = useState<{
        byVolume: LeaderboardEntry[];
        byListings: LeaderboardEntry[];
        bySpeed: LeaderboardEntry[];
    }>({ byVolume: [], byListings: [], bySpeed: [] });
    const [isLoading, setIsLoading] = useState(true);
    const [activeLeaderboard, setActiveLeaderboard] = useState<'volume' | 'listings' | 'speed'>('volume');

    useEffect(() => {
        if (user?.memberId) {
            fetchPerformanceData();
        }
    }, [user]);

    const fetchPerformanceData = async () => {
        setIsLoading(true);
        try {
            // Fetch my listings
            const myListingsQuery = `*[_type == "propertyListing" && member._ref == $memberId] {
                _id,
                price,
                status,
                views,
                _createdAt,
                createdAt
            }`;
            const myListings = await client.fetch(myListingsQuery, { memberId: user?.memberId });

            // Calculate my metrics
            const active = myListings.filter((l: any) => l.status === 'Available');
            const sold = myListings.filter((l: any) => l.status === 'Sold');
            const totalVolume = sold.reduce((sum: number, l: any) => sum + (l.price || 0), 0);
            const totalViews = myListings.reduce((sum: number, l: any) => sum + (l.views || 0), 0);

            // Days on market for sold properties
            const soldDOM = sold.map((l: any) => {
                const created = new Date(l._createdAt || l.createdAt);
                return Math.floor((Date.now() - created.getTime()) / (1000 * 60 * 60 * 24));
            });
            const avgDOM = soldDOM.length > 0
                ? Math.round(soldDOM.reduce((a: number, b: number) => a + b, 0) / soldDOM.length)
                : 0;

            setMyMetrics({
                activeListings: active.length,
                totalListings: myListings.length,
                soldListings: sold.length,
                totalSalesVolume: totalVolume,
                avgDaysOnMarket: avgDOM,
                totalViews,
                totalInquiries: Math.floor(totalViews * 0.1), // Mock - would need inquiry tracking
                avgResponseTime: 2.5 // Mock - would need response time tracking
            });

            // Fetch leaderboard data - all members with their listings
            const allMembersQuery = `*[_type == "member" && status == "Active"] {
                _id,
                name,
                logo,
                category,
                "listings": *[_type == "propertyListing" && member._ref == ^._id] {
                    price,
                    status,
                    views,
                    _createdAt
                }
            }`;
            const allMembers = await client.fetch(allMembersQuery);

            // Calculate leaderboard metrics
            const memberStats = allMembers.map((m: any) => {
                const soldListings = m.listings?.filter((l: any) => l.status === 'Sold') || [];
                const volume = soldListings.reduce((sum: number, l: any) => sum + (l.price || 0), 0);
                const dom = soldListings.length > 0
                    ? soldListings.reduce((sum: number, l: any) => {
                        const created = new Date(l._createdAt);
                        return sum + Math.floor((Date.now() - created.getTime()) / (1000 * 60 * 60 * 24));
                    }, 0) / soldListings.length
                    : 999;

                return {
                    memberId: m._id,
                    name: m.name,
                    logo: m.logo,
                    category: m.category,
                    totalListings: m.listings?.length || 0,
                    soldCount: soldListings.length,
                    volume,
                    avgDOM: Math.round(dom)
                };
            });

            // Sort for different leaderboards
            const byVolume = [...memberStats]
                .filter(m => m.volume > 0)
                .sort((a, b) => b.volume - a.volume)
                .slice(0, 10)
                .map((m, idx) => ({
                    ...m,
                    metric: m.volume,
                    rank: idx + 1
                }));

            const byListings = [...memberStats]
                .filter(m => m.totalListings > 0)
                .sort((a, b) => b.totalListings - a.totalListings)
                .slice(0, 10)
                .map((m, idx) => ({
                    ...m,
                    metric: m.totalListings,
                    rank: idx + 1
                }));

            const bySpeed = [...memberStats]
                .filter(m => m.soldCount > 0 && m.avgDOM < 999)
                .sort((a, b) => a.avgDOM - b.avgDOM)
                .slice(0, 10)
                .map((m, idx) => ({
                    ...m,
                    metric: m.avgDOM,
                    rank: idx + 1
                }));

            setLeaderboard({ byVolume, byListings, bySpeed });
        } catch (error) {
            console.error('Error fetching performance data:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const formatPrice = (price: number) => {
        if (price >= 1000000) {
            return `₵${(price / 1000000).toFixed(1)}M`;
        } else if (price >= 1000) {
            return `₵${(price / 1000).toFixed(0)}K`;
        }
        return `₵${price}`;
    };

    const getCurrentLeaderboard = () => {
        switch (activeLeaderboard) {
            case 'volume': return leaderboard.byVolume;
            case 'listings': return leaderboard.byListings;
            case 'speed': return leaderboard.bySpeed;
        }
    };

    const getMetricLabel = () => {
        switch (activeLeaderboard) {
            case 'volume': return 'Sales Volume';
            case 'listings': return 'Total Listings';
            case 'speed': return 'Avg. Days';
        }
    };

    if (isLoading) {
        return (
            <div className="p-6 flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold-500"></div>
            </div>
        );
    }

    return (
        <div className="p-6 max-w-7xl mx-auto">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-serif font-bold text-navy-900">Agent Performance</h1>
                <p className="text-gray-500 mt-1">Track your metrics and see how you rank</p>
            </div>

            {/* My Performance Cards */}
            <div className="mb-8">
                <h2 className="text-lg font-semibold text-navy-900 mb-4 flex items-center gap-2">
                    <Target className="w-5 h-5 text-gold-500" />
                    My Performance
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-gradient-to-br from-navy-900 to-navy-800 rounded-xl p-6 text-white">
                        <div className="flex items-center gap-2 mb-3">
                            <Home className="w-5 h-5 text-gold-400" />
                            <span className="text-navy-200 text-sm">Active Listings</span>
                        </div>
                        <p className="text-3xl font-bold">{myMetrics?.activeListings || 0}</p>
                        <p className="text-navy-300 text-sm mt-1">{myMetrics?.totalListings} total</p>
                    </div>

                    <div className="bg-white rounded-xl p-6 border border-gray-100">
                        <div className="flex items-center gap-2 mb-3">
                            <DollarSign className="w-5 h-5 text-green-500" />
                            <span className="text-gray-500 text-sm">Sales Volume</span>
                        </div>
                        <p className="text-2xl font-bold text-navy-900">{formatPrice(myMetrics?.totalSalesVolume || 0)}</p>
                        <p className="text-sm text-gray-500 mt-1">{myMetrics?.soldListings} properties sold</p>
                    </div>

                    <div className="bg-white rounded-xl p-6 border border-gray-100">
                        <div className="flex items-center gap-2 mb-3">
                            <Clock className="w-5 h-5 text-purple-500" />
                            <span className="text-gray-500 text-sm">Avg. Days on Market</span>
                        </div>
                        <p className="text-2xl font-bold text-navy-900">{myMetrics?.avgDaysOnMarket || 0}</p>
                        <p className="text-sm text-green-600 mt-1 flex items-center gap-1">
                            <TrendingDown className="w-3 h-3" />
                            Faster than avg
                        </p>
                    </div>

                    <div className="bg-white rounded-xl p-6 border border-gray-100">
                        <div className="flex items-center gap-2 mb-3">
                            <Eye className="w-5 h-5 text-blue-500" />
                            <span className="text-gray-500 text-sm">Total Views</span>
                        </div>
                        <p className="text-2xl font-bold text-navy-900">{myMetrics?.totalViews || 0}</p>
                        <p className="text-sm text-gray-500 mt-1">{myMetrics?.totalInquiries} inquiries</p>
                    </div>
                </div>
            </div>

            {/* Leaderboard */}
            <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-navy-900 flex items-center gap-2">
                            <Trophy className="w-5 h-5 text-gold-500" />
                            Agent Leaderboard
                        </h2>
                        <div className="flex gap-2">
                            <button
                                onClick={() => setActiveLeaderboard('volume')}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeLeaderboard === 'volume'
                                    ? 'bg-gold-500 text-navy-950'
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                    }`}
                            >
                                Sales Volume
                            </button>
                            <button
                                onClick={() => setActiveLeaderboard('listings')}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeLeaderboard === 'listings'
                                    ? 'bg-gold-500 text-navy-950'
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                    }`}
                            >
                                Total Listings
                            </button>
                            <button
                                onClick={() => setActiveLeaderboard('speed')}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeLeaderboard === 'speed'
                                    ? 'bg-gold-500 text-navy-950'
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                    }`}
                            >
                                Fastest Sales
                            </button>
                        </div>
                    </div>
                </div>

                <div className="divide-y divide-gray-100">
                    {getCurrentLeaderboard().length === 0 ? (
                        <div className="p-8 text-center text-gray-500">
                            <Trophy className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                            <p>No data available yet</p>
                        </div>
                    ) : (
                        getCurrentLeaderboard().map((entry) => {
                            const isMe = entry.memberId === user?.memberId;
                            return (
                                <div
                                    key={entry.memberId}
                                    className={`flex items-center gap-4 p-4 ${isMe ? 'bg-gold-50' : ''}`}
                                >
                                    {/* Rank */}
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${entry.rank === 1 ? 'bg-gold-500 text-navy-950' :
                                        entry.rank === 2 ? 'bg-gray-300 text-gray-700' :
                                            entry.rank === 3 ? 'bg-amber-600 text-white' :
                                                'bg-gray-100 text-gray-600'
                                        }`}>
                                        {entry.rank === 1 ? <Trophy className="w-5 h-5" /> : entry.rank}
                                    </div>

                                    {/* Agent Info */}
                                    <div className="flex items-center gap-3 flex-1">
                                        <div className="w-10 h-10 rounded-full bg-navy-100 flex items-center justify-center overflow-hidden">
                                            {entry.logo ? (
                                                <img
                                                    src={urlFor(entry.logo).toString()}
                                                    alt=""
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <User className="w-5 h-5 text-navy-600" />
                                            )}
                                        </div>
                                        <div>
                                            <p className={`font-medium ${isMe ? 'text-gold-700' : 'text-navy-900'}`}>
                                                {entry.name} {isMe && <span className="text-xs">(You)</span>}
                                            </p>
                                            <p className="text-xs text-gray-500">{entry.category}</p>
                                        </div>
                                    </div>

                                    {/* Metric */}
                                    <div className="text-right">
                                        <p className="font-bold text-navy-900">
                                            {activeLeaderboard === 'volume'
                                                ? formatPrice(entry.metric)
                                                : activeLeaderboard === 'speed'
                                                    ? `${entry.metric} days`
                                                    : entry.metric
                                            }
                                        </p>
                                        <p className="text-xs text-gray-500">{getMetricLabel()}</p>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </div>
    );
}
