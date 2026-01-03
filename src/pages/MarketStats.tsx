import { useState, useEffect } from 'react';
import { client } from '../lib/sanity';
import {
    TrendingUp,
    Home,
    MapPin,
    Clock,
    Eye,
    DollarSign,
    BarChart2,
    Activity,
    Calendar,
    Building2
} from 'lucide-react';

interface MarketMetrics {
    totalListings: number;
    activeListings: number;
    soldListings: number;
    averagePrice: number;
    medianPrice: number;
    avgDaysOnMarket: number;
    newListingsThisWeek: number;
    totalViews: number;
    priceChange30Day: number;
    inventoryByType: { type: string; count: number }[];
    priceByDistrict: { district: string; avgPrice: number; count: number }[];
    recentActivity: {
        date: string;
        newListings: number;
        sold: number;
    }[];
}

export default function MarketStats() {
    const [metrics, setMetrics] = useState<MarketMetrics | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedDistrict, setSelectedDistrict] = useState('All');
    const [districts, setDistricts] = useState<string[]>([]);

    useEffect(() => {
        fetchMarketData();
    }, [selectedDistrict]);

    const fetchMarketData = async () => {
        setIsLoading(true);
        try {
            // Fetch all property listings
            const districtFilter = selectedDistrict !== 'All'
                ? `&& district == "${selectedDistrict}"`
                : '';

            const listingsQuery = `*[_type == "propertyListing" ${districtFilter}] {
                _id,
                price,
                status,
                propertyType,
                district,
                views,
                createdAt,
                _createdAt
            }`;

            const listings = await client.fetch(listingsQuery);

            // Calculate metrics
            const active = listings.filter((l: any) => l.status === 'Available');
            const sold = listings.filter((l: any) => l.status === 'Sold');
            const prices = listings.map((l: any) => l.price).filter((p: number) => p > 0);

            // Sort prices for median
            const sortedPrices = [...prices].sort((a, b) => a - b);
            const medianPrice = sortedPrices.length > 0
                ? sortedPrices[Math.floor(sortedPrices.length / 2)]
                : 0;

            // Average price
            const avgPrice = prices.length > 0
                ? prices.reduce((a: number, b: number) => a + b, 0) / prices.length
                : 0;

            // Days on market calculation
            const daysOnMarket = listings.map((l: any) => {
                const created = new Date(l._createdAt || l.createdAt);
                return Math.floor((Date.now() - created.getTime()) / (1000 * 60 * 60 * 24));
            });
            const avgDOM = daysOnMarket.length > 0
                ? Math.round(daysOnMarket.reduce((a: number, b: number) => a + b, 0) / daysOnMarket.length)
                : 0;

            // New listings this week
            const oneWeekAgo = new Date();
            oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
            const newThisWeek = listings.filter((l: any) =>
                new Date(l._createdAt || l.createdAt) > oneWeekAgo
            ).length;

            // Total views
            const totalViews = listings.reduce((sum: number, l: any) => sum + (l.views || 0), 0);

            // Inventory by type
            const typeCount: Record<string, number> = {};
            listings.forEach((l: any) => {
                typeCount[l.propertyType || 'Other'] = (typeCount[l.propertyType || 'Other'] || 0) + 1;
            });
            const inventoryByType = Object.entries(typeCount)
                .map(([type, count]) => ({ type, count }))
                .sort((a, b) => b.count - a.count);

            // Price by district
            const districtData: Record<string, { total: number; count: number }> = {};
            listings.forEach((l: any) => {
                const d = l.district || 'Unknown';
                if (!districtData[d]) districtData[d] = { total: 0, count: 0 };
                districtData[d].total += l.price || 0;
                districtData[d].count += 1;
            });
            const priceByDistrict = Object.entries(districtData)
                .map(([district, data]) => ({
                    district,
                    avgPrice: Math.round(data.total / data.count),
                    count: data.count
                }))
                .sort((a, b) => b.count - a.count)
                .slice(0, 8);

            // Get unique districts for filter
            const uniqueDistricts = [...new Set(listings.map((l: any) => l.district).filter(Boolean))];
            setDistricts(uniqueDistricts as string[]);

            setMetrics({
                totalListings: listings.length,
                activeListings: active.length,
                soldListings: sold.length,
                averagePrice: Math.round(avgPrice),
                medianPrice: Math.round(medianPrice),
                avgDaysOnMarket: avgDOM,
                newListingsThisWeek: newThisWeek,
                totalViews,
                priceChange30Day: 2.3, // Mock for now - would need historical data
                inventoryByType,
                priceByDistrict,
                recentActivity: [] // Would need time-series data
            });
        } catch (error) {
            console.error('Error fetching market data:', error);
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

    const formatNumber = (num: number) => {
        return num.toLocaleString();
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
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-serif font-bold text-navy-900">Market Analytics</h1>
                    <p className="text-gray-500 mt-1">Real-time market insights and trends</p>
                </div>

                {/* District Filter */}
                <select
                    value={selectedDistrict}
                    onChange={(e) => setSelectedDistrict(e.target.value)}
                    className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 bg-white min-w-[200px]"
                >
                    <option value="All">All Districts</option>
                    {districts.map(d => (
                        <option key={d} value={d}>{d}</option>
                    ))}
                </select>
            </div>

            {/* Key Metrics Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-white rounded-xl p-6 border border-gray-100">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 bg-blue-100 rounded-lg">
                            <Home className="w-5 h-5 text-blue-600" />
                        </div>
                        <span className="text-sm text-gray-500">Total Listings</span>
                    </div>
                    <p className="text-2xl font-bold text-navy-900">{formatNumber(metrics?.totalListings || 0)}</p>
                    <p className="text-sm text-green-600 mt-1 flex items-center gap-1">
                        <TrendingUp className="w-3 h-3" />
                        +{metrics?.newListingsThisWeek} this week
                    </p>
                </div>

                <div className="bg-white rounded-xl p-6 border border-gray-100">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 bg-green-100 rounded-lg">
                            <Activity className="w-5 h-5 text-green-600" />
                        </div>
                        <span className="text-sm text-gray-500">Active Listings</span>
                    </div>
                    <p className="text-2xl font-bold text-navy-900">{formatNumber(metrics?.activeListings || 0)}</p>
                    <p className="text-sm text-gray-500 mt-1">
                        {metrics?.soldListings} sold
                    </p>
                </div>

                <div className="bg-white rounded-xl p-6 border border-gray-100">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 bg-gold-100 rounded-lg">
                            <DollarSign className="w-5 h-5 text-gold-600" />
                        </div>
                        <span className="text-sm text-gray-500">Avg. Price</span>
                    </div>
                    <p className="text-2xl font-bold text-navy-900">{formatPrice(metrics?.averagePrice || 0)}</p>
                    <p className="text-sm text-green-600 mt-1 flex items-center gap-1">
                        <TrendingUp className="w-3 h-3" />
                        +{metrics?.priceChange30Day}% (30d)
                    </p>
                </div>

                <div className="bg-white rounded-xl p-6 border border-gray-100">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 bg-purple-100 rounded-lg">
                            <Clock className="w-5 h-5 text-purple-600" />
                        </div>
                        <span className="text-sm text-gray-500">Avg. Days on Market</span>
                    </div>
                    <p className="text-2xl font-bold text-navy-900">{metrics?.avgDaysOnMarket || 0}</p>
                    <p className="text-sm text-gray-500 mt-1">days average</p>
                </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-6 mb-8">
                {/* Inventory by Property Type */}
                <div className="bg-white rounded-xl p-6 border border-gray-100">
                    <h3 className="font-semibold text-navy-900 mb-4 flex items-center gap-2">
                        <Building2 className="w-5 h-5 text-gray-400" />
                        Inventory by Type
                    </h3>
                    <div className="space-y-3">
                        {metrics?.inventoryByType.map((item) => {
                            const percentage = metrics?.totalListings
                                ? Math.round((item.count / metrics.totalListings) * 100)
                                : 0;
                            return (
                                <div key={item.type}>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-gray-700">{item.type}</span>
                                        <span className="text-gray-500">{item.count} ({percentage}%)</span>
                                    </div>
                                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-to-r from-navy-600 to-navy-400 rounded-full transition-all"
                                            style={{ width: `${percentage}%` }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Price by District */}
                <div className="lg:col-span-2 bg-white rounded-xl p-6 border border-gray-100">
                    <h3 className="font-semibold text-navy-900 mb-4 flex items-center gap-2">
                        <MapPin className="w-5 h-5 text-gray-400" />
                        Average Price by District
                    </h3>
                    <div className="grid md:grid-cols-2 gap-3">
                        {metrics?.priceByDistrict.map((item) => (
                            <div
                                key={item.district}
                                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                            >
                                <div>
                                    <p className="font-medium text-navy-900">{item.district}</p>
                                    <p className="text-xs text-gray-500">{item.count} listings</p>
                                </div>
                                <p className="font-bold text-gold-600">{formatPrice(item.avgPrice)}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Additional Metrics Row */}
            <div className="grid md:grid-cols-3 gap-6">
                {/* Total Views */}
                <div className="bg-gradient-to-br from-navy-900 to-navy-800 rounded-xl p-6 text-white">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 bg-white/10 rounded-lg">
                            <Eye className="w-5 h-5" />
                        </div>
                        <span className="text-navy-200">Total Property Views</span>
                    </div>
                    <p className="text-4xl font-bold">{formatNumber(metrics?.totalViews || 0)}</p>
                    <p className="text-navy-300 text-sm mt-2">across all listings</p>
                </div>

                {/* Median Price */}
                <div className="bg-white rounded-xl p-6 border border-gray-100">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 bg-gold-100 rounded-lg">
                            <BarChart2 className="w-5 h-5 text-gold-600" />
                        </div>
                        <span className="text-gray-500">Median Price</span>
                    </div>
                    <p className="text-3xl font-bold text-navy-900">{formatPrice(metrics?.medianPrice || 0)}</p>
                    <p className="text-sm text-gray-500 mt-2">
                        Middle value of all listings
                    </p>
                </div>

                {/* Market Activity */}
                <div className="bg-white rounded-xl p-6 border border-gray-100">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 bg-green-100 rounded-lg">
                            <Calendar className="w-5 h-5 text-green-600" />
                        </div>
                        <span className="text-gray-500">This Week</span>
                    </div>
                    <div className="flex items-end gap-4">
                        <div>
                            <p className="text-3xl font-bold text-navy-900">{metrics?.newListingsThisWeek}</p>
                            <p className="text-sm text-green-600">new listings</p>
                        </div>
                        <div className="pb-1">
                            <TrendingUp className="w-8 h-8 text-green-400" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
