import { useEffect, useState } from 'react';
import { client } from '../lib/sanity';
import { TrendingUp, Eye, Home, Users, DollarSign, Calendar } from 'lucide-react';

interface ProjectAnalyticsProps {
    projectId: string;
    isDeveloper: boolean;
}

interface AnalyticsData {
    totalViews: number;
    totalListings: number;
    agentsInvolved: number;
    totalValue: number;
    recentActivity: {
        date: string;
        action: string;
        agent?: string;
    }[];
    listingsByStatus: {
        available: number;
        sold: number;
        reserved: number;
    };
}

export default function ProjectAnalytics({ projectId, isDeveloper }: ProjectAnalyticsProps) {
    const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [timeframe, setTimeframe] = useState<'7d' | '30d' | 'all'>('30d');

    useEffect(() => {
        fetchAnalytics();
    }, [projectId, timeframe]);

    const fetchAnalytics = async () => {
        try {
            // Get all listings for this project
            const listingsQuery = `*[_type == "propertyListing" && project._ref == $projectId] {
                _id,
                price,
                status,
                member->{_id, name},
                createdAt,
                views
            }`;

            const listings = await client.fetch(listingsQuery, { projectId });

            // Calculate analytics
            const totalListings = listings.length;
            const uniqueAgents = new Set(listings.map((l: any) => l.member?._id).filter(Boolean));
            const agentsInvolved = uniqueAgents.size;
            const totalValue = listings.reduce((sum: number, l: any) => sum + (l.price || 0), 0);
            const totalViews = listings.reduce((sum: number, l: any) => sum + (l.views || 0), 0);

            // Group by status
            const listingsByStatus = {
                available: listings.filter((l: any) => l.status === 'Available').length,
                sold: listings.filter((l: any) => l.status === 'Sold').length,
                reserved: listings.filter((l: any) => l.status === 'Reserved').length
            };

            // Recent activity (last 10 listings created)
            const recentActivity = listings
                .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                .slice(0, 10)
                .map((l: any) => ({
                    date: l.createdAt,
                    action: 'New listing created',
                    agent: l.member?.name
                }));

            setAnalytics({
                totalViews,
                totalListings,
                agentsInvolved,
                totalValue,
                recentActivity,
                listingsByStatus
            });
        } catch (error) {
            console.error('Error fetching analytics:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-GH', {
            style: 'currency',
            currency: 'GHS',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    if (!isDeveloper) {
        return null; // Only developers should see analytics
    }

    if (isLoading) {
        return (
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <div className="animate-pulse space-y-4">
                    <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                    <div className="h-20 bg-gray-200 rounded"></div>
                </div>
            </div>
        );
    }

    if (!analytics) {
        return null;
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-navy-900 flex items-center gap-2">
                    <TrendingUp className="w-6 h-6 text-gold-500" />
                    Project Analytics
                </h2>
                <select
                    value={timeframe}
                    onChange={(e) => setTimeframe(e.target.value as any)}
                    className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-gold-500"
                >
                    <option value="7d">Last 7 Days</option>
                    <option value="30d">Last 30 Days</option>
                    <option value="all">All Time</option>
                </select>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Total Listings */}
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-xl border border-blue-200">
                    <div className="flex items-center justify-between mb-2">
                        <Home className="w-8 h-8 text-blue-600" />
                    </div>
                    <p className="text-3xl font-bold text-blue-900">{analytics.totalListings}</p>
                    <p className="text-sm text-blue-700">Total Listings</p>
                </div>

                {/* Agents Involved */}
                <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-xl border border-purple-200">
                    <div className="flex items-center justify-between mb-2">
                        <Users className="w-8 h-8 text-purple-600" />
                    </div>
                    <p className="text-3xl font-bold text-purple-900">{analytics.agentsInvolved}</p>
                    <p className="text-sm text-purple-700">Active Agents</p>
                </div>

                {/* Total Views */}
                <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-xl border border-green-200">
                    <div className="flex items-center justify-between mb-2">
                        <Eye className="w-8 h-8 text-green-600" />
                    </div>
                    <p className="text-3xl font-bold text-green-900">{analytics.totalViews}</p>
                    <p className="text-sm text-green-700">Total Views</p>
                </div>

                {/* Total Value */}
                <div className="bg-gradient-to-br from-gold-50 to-gold-100 p-6 rounded-xl border border-gold-200">
                    <div className="flex items-center justify-between mb-2">
                        <DollarSign className="w-8 h-8 text-gold-600" />
                    </div>
                    <p className="text-2xl font-bold text-gold-900">{formatCurrency(analytics.totalValue)}</p>
                    <p className="text-sm text-gold-700">Total Value</p>
                </div>
            </div>

            {/* Listings by Status */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h3 className="text-lg font-bold text-navy-900 mb-4">Listings by Status</h3>
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-3 h-3 rounded-full bg-green-500"></div>
                            <span className="text-gray-700">Available</span>
                        </div>
                        <span className="font-bold text-navy-900">{analytics.listingsByStatus.available}</span>
                    </div>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                            <span className="text-gray-700">Reserved</span>
                        </div>
                        <span className="font-bold text-navy-900">{analytics.listingsByStatus.reserved}</span>
                    </div>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-3 h-3 rounded-full bg-gray-500"></div>
                            <span className="text-gray-700">Sold</span>
                        </div>
                        <span className="font-bold text-navy-900">{analytics.listingsByStatus.sold}</span>
                    </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-4 h-2 bg-gray-200 rounded-full overflow-hidden flex">
                    {analytics.listingsByStatus.sold > 0 && (
                        <div
                            className="bg-gray-500"
                            style={{ width: `${(analytics.listingsByStatus.sold / analytics.totalListings) * 100}%` }}
                        ></div>
                    )}
                    {analytics.listingsByStatus.reserved > 0 && (
                        <div
                            className="bg-yellow-500"
                            style={{ width: `${(analytics.listingsByStatus.reserved / analytics.totalListings) * 100}%` }}
                        ></div>
                    )}
                    {analytics.listingsByStatus.available > 0 && (
                        <div
                            className="bg-green-500"
                            style={{ width: `${(analytics.listingsByStatus.available / analytics.totalListings) * 100}%` }}
                        ></div>
                    )}
                </div>
            </div>

            {/* Recent Activity */}
            {analytics.recentActivity.length > 0 && (
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                    <h3 className="text-lg font-bold text-navy-900 mb-4 flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-gold-500" />
                        Recent Activity
                    </h3>
                    <div className="space-y-3">
                        {analytics.recentActivity.map((activity, index) => (
                            <div key={index} className="flex items-start gap-3 pb-3 border-b border-gray-100 last:border-0">
                                <div className="w-2 h-2 bg-gold-500 rounded-full mt-2"></div>
                                <div className="flex-1">
                                    <p className="text-sm text-gray-900">{activity.action}</p>
                                    {activity.agent && (
                                        <p className="text-xs text-gray-500">by {activity.agent}</p>
                                    )}
                                </div>
                                <span className="text-xs text-gray-400">{formatDate(activity.date)}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
