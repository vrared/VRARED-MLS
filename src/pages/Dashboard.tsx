import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { client } from '../lib/sanity';
import type { PropertyListing, PropertyInquiry } from '../types/index.js';
// mockClients unused
// import mockClients from '../data/mockClients';
import {
    Building2,
    // Eye unused
    MessageSquare,
    Plus,
    ArrowRight,
    Clock,
    CheckCircle,
    Users,
    FileText,
    Calculator,
    Wallet,
    Map as MapIcon,
    Home
} from 'lucide-react';

export default function Dashboard() {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        totalListings: 0,
        activeListings: 0,
        totalViews: 0,
        totalInquiries: 0,

        // CRM Stats
        activeClients: 0,
        newLeads: 0,
        underContract: 0,
        closedDeals: 0
    });
    const [recentListings, setRecentListings] = useState<PropertyListing[]>([]);
    const [recentInquiries, setRecentInquiries] = useState<PropertyInquiry[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        document.title = 'Dashboard | VRARED MLS';
        fetchDashboardData();
    }, [user]);

    const fetchDashboardData = async () => {
        if (!user) {
            return;
        }

        try {
            // Fetch listings stats
            const listingsQuery = `*[_type == "propertyListing" && member._ref == $memberId]{
                _id,
                title,
                status,
                views,
                propertyType,
                listingType,
                price,
                district,
                createdAt,
                "inquiryCount": count(*[_type == "propertyInquiry" && property._ref == ^._id])
            } | order(createdAt desc)`;

            const listings = await client.fetch(listingsQuery, { memberId: user.memberId });

            const activeCount = listings.filter((l: PropertyListing) => l.status === 'Available').length;
            const totalViews = listings.reduce((sum: number, l: any) => sum + (l.views || 0), 0);
            const totalInquiries = listings.reduce((sum: number, l: any) => sum + (l.inquiryCount || 0), 0);

            // TODO: Fetch Real Client Data here when API is ready
            // For now, we will merge mock CRM stats with real listing stats if needed, 
            // but since we are strictly largely dev mode, we'll likely hit loadMockData.

            setStats({
                totalListings: listings.length,
                activeListings: activeCount,
                totalViews,
                totalInquiries,
                // Placeholders for real CRM data
                activeClients: 0,
                newLeads: 0,
                underContract: 0,
                closedDeals: 0
            });

            setRecentListings(listings.slice(0, 5));

            // Fetch recent inquiries
            const inquiriesQuery = `*[_type == "propertyInquiry" && property->member._ref == $memberId] | order(createdAt desc) [0...5]{
                _id,
                name,
                email,
                phone,
                message,
                createdAt,
                isRead,
                "propertyTitle": property->title
            }`;

            const inquiries = await client.fetch(inquiriesQuery, { memberId: user.memberId });
            setRecentInquiries(inquiries);

        } catch (error) {
            console.error('Error fetching dashboard data:', error);
            // Reset to empty state on error
            setStats({
                totalListings: 0,
                activeListings: 0,
                totalViews: 0,
                totalInquiries: 0,
                activeClients: 0,
                newLeads: 0,
                underContract: 0,
                closedDeals: 0
            });
            setRecentListings([]);
            setRecentInquiries([]);
        } finally {
            setIsLoading(false);
        }
    };

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('en-GH', {
            style: 'currency',
            currency: 'GHS',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(price);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Available': return 'bg-green-100 text-green-700';
            case 'Under Offer': return 'bg-yellow-100 text-yellow-700';
            case 'Sold': return 'bg-red-100 text-red-700';
            case 'Rented': return 'bg-blue-100 text-blue-700';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-gold-500 border-t-transparent"></div>
            </div>
        );
    }

    return (
        <div className="p-4 lg:p-8 space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-2xl lg:text-3xl font-serif font-bold text-navy-900 mb-2">
                    Welcome back, {user?.memberName?.split(' ')[0]}!
                </h1>
                <p className="text-gray-600">
                    Your command center for properties, clients, and transactions.
                </p>
            </div>

            {/* Quick Actions Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Link to="/listings/new" className="bg-navy-900 text-white p-4 rounded-xl shadow-lg shadow-navy-900/20 hover:bg-navy-800 transition-colors group">
                    <Plus className="w-6 h-6 mb-2 text-gold-500 group-hover:scale-110 transition-transform" />
                    <h3 className="font-semibold">Add Listing</h3>
                    <p className="text-xs text-gray-400 mt-1">List a new property</p>
                </Link>
                <Link to="/clients/new" className="bg-white p-4 rounded-xl border border-gray-200 hover:border-gold-500 hover:shadow-md transition-all group">
                    <Users className="w-6 h-6 mb-2 text-navy-600 group-hover:text-gold-600 transition-colors" />
                    <h3 className="font-semibold text-navy-900">New Client</h3>
                    <p className="text-xs text-gray-500 mt-1">Add lead or buyer</p>
                </Link>
                <Link to="/cma" className="bg-white p-4 rounded-xl border border-gray-200 hover:border-gold-500 hover:shadow-md transition-all group">
                    <FileText className="w-6 h-6 mb-2 text-navy-600 group-hover:text-gold-600 transition-colors" />
                    <h3 className="font-semibold text-navy-900">Create CMA</h3>
                    <p className="text-xs text-gray-500 mt-1">Market analysis</p>
                </Link>
                <Link to="/calculators" className="bg-white p-4 rounded-xl border border-gray-200 hover:border-gold-500 hover:shadow-md transition-all group">
                    <Calculator className="w-6 h-6 mb-2 text-navy-600 group-hover:text-gold-600 transition-colors" />
                    <h3 className="font-semibold text-navy-900">Calculators</h3>
                    <p className="text-xs text-gray-500 mt-1">Mortgage & ROI</p>
                </Link>
            </div>

            {/* Main Stats Grid */}
            <div className="grid lg:grid-cols-3 gap-6">

                {/* Available Properties Stats */}
                <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="font-bold text-navy-900 flex items-center gap-2">
                            <Building2 className="w-5 h-5 text-gray-400" />
                            Properties
                        </h2>
                        <Link to="/listings" className="text-xs text-gold-600 hover:text-gold-700 font-medium">View All</Link>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="p-3 bg-gray-50 rounded-lg">
                            <p className="text-xs text-gray-500 mb-1">Active Listings</p>
                            <p className="text-2xl font-bold text-navy-900">{stats.activeListings}</p>
                        </div>
                        <div className="p-3 bg-gray-50 rounded-lg">
                            <p className="text-xs text-gray-500 mb-1">Total Views</p>
                            <p className="text-2xl font-bold text-navy-900">{stats.totalViews}</p>
                        </div>
                        <div className="col-span-2 p-3 bg-yellow-50 rounded-lg flex items-center justify-between">
                            <div>
                                <p className="text-xs text-yellow-700 mb-1">Pending Inquiries</p>
                                <p className="text-xl font-bold text-yellow-800">{stats.totalInquiries}</p>
                            </div>
                            <Link to="/inquiries" className="bg-white px-3 py-1.5 rounded text-xs font-semibold text-yellow-700 shadow-sm hover:bg-yellow-50">
                                View
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Client Pipeline Stats */}
                <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="font-bold text-navy-900 flex items-center gap-2">
                            <Wallet className="w-5 h-5 text-gray-400" />
                            Client Pipeline
                        </h2>
                        <Link to="/clients" className="text-xs text-gold-600 hover:text-gold-700 font-medium">CRM</Link>
                    </div>
                    <div className="space-y-4">
                        <div className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg transition-colors">
                            <div className="flex items-center gap-3">
                                <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                                <span className="text-sm font-medium text-gray-700">New Leads</span>
                            </div>
                            <span className="font-bold text-navy-900">{stats.newLeads}</span>
                        </div>
                        <div className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg transition-colors">
                            <div className="flex items-center gap-3">
                                <span className="w-2 h-2 rounded-full bg-green-500"></span>
                                <span className="text-sm font-medium text-gray-700">Active Clients</span>
                            </div>
                            <span className="font-bold text-navy-900">{stats.activeClients}</span>
                        </div>
                        <div className="flex items-center justify-between p-2 bg-gold-50 rounded-lg transition-colors border border-gold-100">
                            <div className="flex items-center gap-3">
                                <span className="w-2 h-2 rounded-full bg-gold-500"></span>
                                <span className="text-sm font-medium text-navy-900">Under Contract</span>
                            </div>
                            <span className="font-bold text-navy-900">{stats.underContract}</span>
                        </div>
                        <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                            <span className="text-xs text-gray-500">Closed Deals (YTD)</span>
                            <span className="text-sm font-bold text-green-600">{stats.closedDeals}</span>
                        </div>
                    </div>
                </div>

                {/* Tools & Projects */}
                <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
                    <h2 className="font-bold text-navy-900 mb-6 flex items-center gap-2">
                        <MapIcon className="w-5 h-5 text-gray-400" />
                        Explore & Tools
                    </h2>
                    <div className="grid grid-cols-2 gap-3">
                        <Link to="/map" className="p-3 rounded-lg border border-gray-200 hover:border-gold-500 hover:bg-gold-50/30 transition-all text-center group">
                            <MapIcon className="w-6 h-6 mx-auto mb-2 text-navy-600 group-hover:scale-110 transition-transform" />
                            <span className="text-sm font-medium text-gray-700">Map View</span>
                        </Link>
                        <Link to="/projects" className="p-3 rounded-lg border border-gray-200 hover:border-gold-500 hover:bg-gold-50/30 transition-all text-center group">
                            <Building2 className="w-6 h-6 mx-auto mb-2 text-navy-600 group-hover:scale-110 transition-transform" />
                            <span className="text-sm font-medium text-gray-700">Projects</span>
                        </Link>
                        <Link to="/available-projects" className="p-3 rounded-lg border border-gray-200 hover:border-gold-500 hover:bg-gold-50/30 transition-all text-center group">
                            <Home className="w-6 h-6 mx-auto mb-2 text-navy-600 group-hover:scale-110 transition-transform" />
                            <span className="text-sm font-medium text-gray-700">Inventory</span>
                        </Link>
                        <Link to="/api-docs" className="p-3 rounded-lg border border-gray-200 hover:border-gold-500 hover:bg-gold-50/30 transition-all text-center group">
                            <CheckCircle className="w-6 h-6 mx-auto mb-2 text-navy-600 group-hover:scale-110 transition-transform" />
                            <span className="text-sm font-medium text-gray-700">API Docs</span>
                        </Link>
                    </div>
                </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-6 lg:gap-8">
                {/* Recent Listings */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100">
                    <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-navy-900">Recent Listings</h2>
                        <Link
                            to="/listings"
                            className="text-sm text-gold-600 hover:text-gold-700 font-medium flex items-center gap-1"
                        >
                            View All <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                    <div className="divide-y divide-gray-100">
                        {recentListings.length > 0 ? (
                            recentListings.map((listing) => (
                                <Link
                                    key={listing._id}
                                    to={`/listings/${listing._id}`}
                                    className="block p-4 hover:bg-gray-50 transition-colors"
                                >
                                    <div className="flex items-center justify-between mb-2">
                                        <h3 className="font-medium text-navy-900 truncate flex-1 mr-4">
                                            {listing.title}
                                        </h3>
                                        <span className={`px-2 py-1 text-xs font-medium rounded ${getStatusColor(listing.status)}`}>
                                            {listing.status}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between text-sm text-gray-500">
                                        <span>{listing.propertyType} • {listing.district}</span>
                                        <span className="font-semibold text-navy-700">
                                            {formatPrice(listing.price)}
                                        </span>
                                    </div>
                                </Link>
                            ))
                        ) : (
                            <div className="p-8 text-center">
                                <Building2 className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                                <p className="text-gray-500 mb-4">No listings yet</p>
                                <Link
                                    to="/listings/new"
                                    className="inline-flex items-center gap-2 px-4 py-2 bg-gold-500 text-navy-950 font-semibold rounded-lg hover:bg-gold-400 transition-colors"
                                >
                                    <Plus className="w-4 h-4" />
                                    Add Your First Listing
                                </Link>
                            </div>
                        )}
                    </div>
                </div>

                {/* Recent Inquiries */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100">
                    <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-navy-900">Recent Inquiries</h2>
                        <Link
                            to="/inquiries"
                            className="text-sm text-gold-600 hover:text-gold-700 font-medium flex items-center gap-1"
                        >
                            View All <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                    <div className="divide-y divide-gray-100">
                        {recentInquiries.length > 0 ? (
                            recentInquiries.map((inquiry: any) => (
                                <div
                                    key={inquiry._id}
                                    className="p-4 hover:bg-gray-50 transition-colors"
                                >
                                    <div className="flex items-start gap-3">
                                        <div className={`w-2 h-2 rounded-full mt-2 ${inquiry.isRead ? 'bg-gray-300' : 'bg-gold-500'}`} />
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between mb-1">
                                                <p className="font-medium text-navy-900">{inquiry.name}</p>
                                                <span className="text-xs text-gray-400 flex items-center gap-1">
                                                    <Clock className="w-3 h-3" />
                                                    {formatDate(inquiry.createdAt)}
                                                </span>
                                            </div>
                                            <p className="text-sm text-gray-600 truncate mb-1">
                                                Re: {inquiry.propertyTitle}
                                            </p>
                                            <p className="text-sm text-gray-500 line-clamp-2">
                                                {inquiry.message}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="p-8 text-center">
                                <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                                <p className="text-gray-500">No inquiries yet</p>
                                <p className="text-sm text-gray-400 mt-2">
                                    Inquiries from interested buyers will appear here
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
