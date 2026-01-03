import { useState, useEffect } from 'react';
import {
    BarChart3, TrendingUp, Users, Home, DollarSign, Target,
    Download, MapPin, PieChart, Activity,
    FileText, Trophy, Loader2
} from 'lucide-react';
import StatCard, { BarChart, LineChart, PieChart as PieChartComponent, FunnelChart } from '../components/Charts';
import { client } from '../lib/sanity';
import { useAuth } from '../context/AuthContext';
import AgentPerformance from './AgentPerformance';
import ReportsView from '../components/ReportsView';

export default function Analytics() {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState<'market' | 'performance' | 'reports'>('market');
    const [timeRange, setTimeRange] = useState('6months');
    const [isLoading, setIsLoading] = useState(true);
    const [stats, setStats] = useState({
        totalListings: 0,
        activeListings: 0,
        soldListings: 0,
        averagePrice: 0,
        medianPrice: 0,
        averageDaysOnMarket: 0,
        totalValue: 0,
        clientCount: 0,
        salesFunnel: [] as any[],
        districtStats: [] as any[],
        propertyTypeStats: [] as any[]
    });

    useEffect(() => {
        const fetchStats = async () => {
            if (!user?.memberId) return;

            try {
                // Fetch listings
                const listingsQuery = `*[_type == "propertyListing" && member._ref == $memberId] {
                    price,
                    status,
                    district,
                    propertyType,
                    createdAt
                }`;

                // Fetch clients count
                const clientsQuery = `count(*[_type == "client" && member._ref == $memberId])`;

                const [listings, clientCount] = await Promise.all([
                    client.fetch(listingsQuery, { memberId: user.memberId }),
                    client.fetch(clientsQuery, { memberId: user.memberId })
                ]);

                // Calculate stats from listings
                const totalListings = listings.length;
                const activeListings = listings.filter((l: any) => l.status === 'Active').length;
                const soldListings = listings.filter((l: any) => l.status === 'Sold').length;
                const prices = listings.map((l: any) => l.price || 0);
                const totalValue = prices.reduce((a: number, b: number) => a + b, 0);
                const averagePrice = totalListings > 0 ? totalValue / totalListings : 0;

                // District stats
                const districts: Record<string, number> = {};
                listings.forEach((l: any) => {
                    if (l.district) districts[l.district] = (districts[l.district] || 0) + 1;
                });
                const districtStats = Object.entries(districts)
                    .map(([label, value]) => ({ label, value }))
                    .sort((a, b) => b.value - a.value)
                    .slice(0, 5);

                // Property Type stats
                const types: Record<string, number> = {};
                listings.forEach((l: any) => {
                    if (l.propertyType) types[l.propertyType] = (types[l.propertyType] || 0) + 1;
                });
                const propertyTypeStats = Object.entries(types)
                    .map(([label, count]: [string, any], index) => ({
                        label,
                        value: count,
                        color: ['#EAB308', '#3B82F6', '#10B981', '#8B5CF6', '#F59E0B'][index % 5]
                    }));

                setStats({
                    totalListings,
                    activeListings,
                    soldListings,
                    averagePrice,
                    medianPrice: 0, // Simplified
                    averageDaysOnMarket: 0, // Simplified
                    totalValue,
                    clientCount,
                    salesFunnel: [], // Needs more complex logic/data
                    districtStats,
                    propertyTypeStats
                });

            } catch (error) {
                console.error("Error fetching analytics:", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchStats();
    }, [user?.memberId]);

    // Use stats object instead of calculated vars
    const marketStats = {
        totalListings: stats.totalListings,
        activeListings: stats.activeListings,
        soldListings: stats.soldListings,
        averagePrice: stats.averagePrice,
        medianPrice: stats.medianPrice,
        averageDaysOnMarket: stats.averageDaysOnMarket,
        totalValue: stats.totalValue
    };

    // Derived for UI
    const districtChartData = stats.districtStats;
    const propertyTypeChartData = stats.propertyTypeStats;
    const salesFunnel = stats.salesFunnel;

    // Mock for now until we implement real trend
    const monthlyTrendData: any[] = [];


    const handleExport = () => {
        // Generate CSV export
        const csvData = [
            ['Metric', 'Value'],
            ['Total Listings', marketStats.totalListings],
            ['Active Listings', marketStats.activeListings],
            ['Sold Listings', marketStats.soldListings],
            ['Average Price', marketStats.averagePrice],
            ['Total Clients', stats.clientCount],
            ['Active Clients', 0] // Placeholder until we have detailed client stats
        ];

        const csv = csvData.map(row => row.join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'analytics-report.csv';
        link.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="min-h-screen bg-slate-50 p-6">
            {/* Header */}
            <div className="mb-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                    <div>
                        <h1 className="text-3xl font-serif font-bold text-navy-900 flex items-center gap-3">
                            <BarChart3 className="w-8 h-8 text-gold-500" />
                            Analytics & Reporting
                        </h1>
                        <p className="text-gray-600 mt-1">Track performance, market insights, and generate reports</p>
                    </div>

                    <div className="flex bg-white p-1 rounded-xl border border-gray-200 shadow-sm">
                        <button
                            onClick={() => setActiveTab('market')}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'market'
                                ? 'bg-navy-900 text-white shadow-md'
                                : 'text-gray-600 hover:bg-gray-50'
                                }`}
                        >
                            <BarChart3 className="w-4 h-4" />
                            Market Overview
                        </button>
                        <button
                            onClick={() => setActiveTab('performance')}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'performance'
                                ? 'bg-navy-900 text-white shadow-md'
                                : 'text-gray-600 hover:bg-gray-50'
                                }`}
                        >
                            <Trophy className="w-4 h-4" />
                            Agent Performance
                        </button>
                        <button
                            onClick={() => setActiveTab('reports')}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'reports'
                                ? 'bg-navy-900 text-white shadow-md'
                                : 'text-gray-600 hover:bg-gray-50'
                                }`}
                        >
                            <FileText className="w-4 h-4" />
                            Reports
                        </button>
                    </div>
                </div>
            </div>

            {/* Content Content - Market Overview */}
            {activeTab === 'market' && (
                <div className="animate-fade-in">
                    {/* Loading State */}
                    {isLoading && (
                        <div className="flex justify-center items-center py-20">
                            <Loader2 className="w-8 h-8 animate-spin text-gold-500" />
                        </div>
                    )}

                    {!isLoading && (
                        <>
                            {/* Controls */}
                            <div className="flex justify-end mb-6">
                                <div className="flex items-center gap-3">
                                    <select
                                        value={timeRange}
                                        onChange={(e) => setTimeRange(e.target.value)}
                                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent"
                                    >
                                        <option value="1month">Last Month</option>
                                        <option value="3months">Last 3 Months</option>
                                        <option value="6months">Last 6 Months</option>
                                        <option value="1year">Last Year</option>
                                        <option value="all">All Time</option>
                                    </select>

                                    <button
                                        onClick={handleExport}
                                        className="flex items-center gap-2 px-4 py-2 bg-navy-900 text-white rounded-lg hover:bg-navy-800 transition-colors"
                                    >
                                        <Download className="w-4 h-4" />
                                        Export Quick Stats
                                    </button>
                                </div>
                            </div>

                            {/* Key Metrics */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                                <StatCard
                                    label="Total Listings"
                                    value={marketStats.totalListings}
                                    change={0}
                                    trend="neutral"
                                    color="blue"
                                    icon={<Home className="w-6 h-6 text-blue-600" />}
                                />
                                <StatCard
                                    label="Active Listings"
                                    value={marketStats.activeListings}
                                    change={0}
                                    trend="neutral"
                                    color="green"
                                    icon={<Activity className="w-6 h-6 text-green-600" />}
                                />
                                <StatCard
                                    label="Average Price"
                                    value={marketStats.averagePrice}
                                    change={0}
                                    trend="neutral"
                                    color="gold"
                                    format="currency"
                                    icon={<DollarSign className="w-6 h-6 text-gold-600" />}
                                />
                                <StatCard
                                    label="Total Clients"
                                    value={stats.clientCount}
                                    change={0}
                                    trend="neutral"
                                    color="purple"
                                    icon={<Users className="w-6 h-6 text-purple-600" />}
                                />
                            </div>
                        </>
                    )}

                    {/* Charts Row 1 */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                        {/* Sales Funnel */}
                        <div className="bg-white rounded-xl shadow-lg p-6">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl font-serif font-bold text-navy-900 flex items-center gap-2">
                                    <Target className="w-5 h-5 text-gold-500" />
                                    Sales Funnel
                                </h2>
                                <span className="text-sm text-gray-500">Current Pipeline</span>
                            </div>
                            <FunnelChart data={salesFunnel} />
                        </div>

                        {/* Monthly Trend */}
                        <div className="bg-white rounded-xl shadow-lg p-6">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl font-serif font-bold text-navy-900 flex items-center gap-2">
                                    <TrendingUp className="w-5 h5 text-gold-500" />
                                    New Clients Trend
                                </h2>
                                <span className="text-sm text-gray-500">Last 6 Months</span>
                            </div>
                            <LineChart data={monthlyTrendData} />
                        </div>
                    </div>

                    {/* Charts Row 2 */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                        {/* Top Districts */}
                        <div className="bg-white rounded-xl shadow-lg p-6">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl font-serif font-bold text-navy-900 flex items-center gap-2">
                                    <MapPin className="w-5 h-5 text-gold-500" />
                                    Top Districts
                                </h2>
                                <span className="text-sm text-gray-500">By Listings</span>
                            </div>
                            <BarChart data={districtChartData} />
                        </div>

                        {/* Property Type Distribution */}
                        <div className="bg-white rounded-xl shadow-lg p-6">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl font-serif font-bold text-navy-900 flex items-center gap-2">
                                    <PieChart className="w-5 h-5 text-gold-500" />
                                    Property Types
                                </h2>
                                <span className="text-sm text-gray-500">Distribution</span>
                            </div>
                            <PieChartComponent data={propertyTypeChartData} />
                        </div>
                    </div>

                    {/* Detailed Stats Table */}
                    <div className="bg-white rounded-xl shadow-lg p-6">
                        <h2 className="text-xl font-serif font-bold text-navy-900 mb-6">Market Overview</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            <div className="p-4 bg-gray-50 rounded-lg">
                                <p className="text-sm text-gray-600 mb-1">Total Listings</p>
                                <p className="text-2xl font-bold text-navy-900">{marketStats.totalListings}</p>
                            </div>
                            <div className="p-4 bg-gray-50 rounded-lg">
                                <p className="text-sm text-gray-600 mb-1">Sold This Period</p>
                                <p className="text-2xl font-bold text-green-600">{marketStats.soldListings}</p>
                            </div>
                            <div className="p-4 bg-gray-50 rounded-lg">
                                <p className="text-sm text-gray-600 mb-1">Average Price</p>
                                <p className="text-2xl font-bold text-gold-600">
                                    GH¢{marketStats.averagePrice.toLocaleString()}
                                </p>
                            </div>
                            <div className="p-4 bg-gray-50 rounded-lg">
                                <p className="text-sm text-gray-600 mb-1">Median Price</p>
                                <p className="text-2xl font-bold text-blue-600">
                                    GH¢{marketStats.medianPrice.toLocaleString()}
                                </p>
                            </div>
                            <div className="p-4 bg-gray-50 rounded-lg">
                                <p className="text-sm text-gray-600 mb-1">Avg. Days on Market</p>
                                <p className="text-2xl font-bold text-purple-600">{marketStats.averageDaysOnMarket} days</p>
                            </div>
                            <div className="p-4 bg-gray-50 rounded-lg">
                                <p className="text-sm text-gray-600 mb-1">Total Portfolio Value</p>
                                <p className="text-2xl font-bold text-navy-900">
                                    GH¢{(marketStats.totalValue / 1000000).toFixed(1)}M
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Performance Tab */}
            {activeTab === 'performance' && (
                <div className="animate-fade-in">
                    <AgentPerformance />
                </div>
            )}

            {/* Reports Tab */}
            {activeTab === 'reports' && (
                <div className="animate-fade-in">
                    <ReportsView />
                </div>
            )}
        </div>
    );
}
