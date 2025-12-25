import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { client } from '../lib/sanity';
import type { PropertyListing, PropertyInquiry } from '../types';
import {
    Building2,
    Eye,
    MessageSquare,
    Plus,
    ArrowRight,
    Clock,
    CheckCircle
} from 'lucide-react';

export default function Dashboard() {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        totalListings: 0,
        activeListings: 0,
        totalViews: 0,
        totalInquiries: 0
    });
    const [recentListings, setRecentListings] = useState<PropertyListing[]>([]);
    const [recentInquiries, setRecentInquiries] = useState<PropertyInquiry[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        document.title = 'Dashboard | VRARED MLS';
        fetchDashboardData();
    }, [user]);

    const fetchDashboardData = async () => {
        if (!user) return;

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

            setStats({
                totalListings: listings.length,
                activeListings: activeCount,
                totalViews,
                totalInquiries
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
        <div className="p-4 lg:p-8">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-2xl lg:text-3xl font-serif font-bold text-navy-900 mb-2">
                    Welcome back, {user?.memberName?.split(' ')[0]}!
                </h1>
                <p className="text-gray-600">
                    Here's an overview of your property listings and activity.
                </p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 mb-8">
                <div className="bg-white rounded-xl p-4 lg:p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 bg-navy-100 rounded-lg flex items-center justify-center">
                            <Building2 className="w-6 h-6 text-navy-600" />
                        </div>
                        <span className="text-xs text-gray-500">Total</span>
                    </div>
                    <p className="text-2xl lg:text-3xl font-bold text-navy-900">{stats.totalListings}</p>
                    <p className="text-sm text-gray-500">Listings</p>
                </div>

                <div className="bg-white rounded-xl p-4 lg:p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                            <CheckCircle className="w-6 h-6 text-green-600" />
                        </div>
                        <span className="text-xs text-gray-500">Active</span>
                    </div>
                    <p className="text-2xl lg:text-3xl font-bold text-navy-900">{stats.activeListings}</p>
                    <p className="text-sm text-gray-500">Available</p>
                </div>

                <div className="bg-white rounded-xl p-4 lg:p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 bg-gold-100 rounded-lg flex items-center justify-center">
                            <Eye className="w-6 h-6 text-gold-600" />
                        </div>
                        <span className="text-xs text-gray-500">Monthly</span>
                    </div>
                    <p className="text-2xl lg:text-3xl font-bold text-navy-900">{stats.totalViews}</p>
                    <p className="text-sm text-gray-500">Total Views</p>
                </div>

                <div className="bg-white rounded-xl p-4 lg:p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                            <MessageSquare className="w-6 h-6 text-purple-600" />
                        </div>
                        <span className="text-xs text-gray-500">Total</span>
                    </div>
                    <p className="text-2xl lg:text-3xl font-bold text-navy-900">{stats.totalInquiries}</p>
                    <p className="text-sm text-gray-500">Inquiries</p>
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

            {/* Quick Actions */}
            <div className="mt-8 bg-gradient-to-r from-navy-900 to-navy-800 rounded-xl p-6 lg:p-8">
                <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
                    <div>
                        <h3 className="text-xl font-semibold text-white mb-2">
                            Ready to list a new property?
                        </h3>
                        <p className="text-gray-400">
                            Add your property to the VRARED MLS and reach more potential buyers.
                        </p>
                    </div>
                    <Link
                        to="/listings/new"
                        className="inline-flex items-center gap-2 px-6 py-3 bg-gold-500 text-navy-950 font-semibold rounded-lg hover:bg-gold-400 transition-colors shadow-lg shadow-gold-500/30 whitespace-nowrap"
                    >
                        <Plus className="w-5 h-5" />
                        Add New Listing
                    </Link>
                </div>
            </div>
        </div>
    );
}
