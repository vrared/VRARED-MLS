import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { client, urlFor } from '../lib/sanity';
import { PROPERTY_TYPES, PROPERTY_STATUS } from '../types/index.js';
import type { PropertyListing } from '../types/index.js';
import {
    Plus,
    Search,
    Filter,
    Eye,
    Edit,
    MapPin,
    Bed,
    Bath,
    Maximize,
    Building2,
    Grid3X3,
    List
} from 'lucide-react';

export default function ListingsPage() {
    const { user } = useAuth();
    const [listings, setListings] = useState<PropertyListing[]>([]);
    const [filteredListings, setFilteredListings] = useState<PropertyListing[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('All');
    const [filterType, setFilterType] = useState('All');
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [showFilters, setShowFilters] = useState(false);

    useEffect(() => {
        document.title = 'My Listings | VRARED MLS';
        fetchListings();
    }, [user]);

    useEffect(() => {
        filterListings();
    }, [listings, searchTerm, filterStatus, filterType]);

    const fetchListings = async () => {
        if (!user) {
            return;
        }

        try {
            const query = `*[_type == "propertyListing" && member._ref == $memberId] | order(createdAt desc) {
                _id,
                title,
                slug,
                description,
                propertyType,
                listingType,
                status,
                price,
                district,
                town,
                size,
                sizeUnit,
                bedrooms,
                bathrooms,
                images,
                views,
                createdAt,
                "inquiryCount": count(*[_type == "propertyInquiry" && property._ref == ^._id])
            }`;

            const result = await client.fetch(query, { memberId: user.memberId });
            if (!result || result.length === 0) {
                setListings([]);
            } else {
                setListings(result);
            }
        } catch (error) {
            console.error('Error fetching listings:', error);
            setListings([]);
        } finally {
            setIsLoading(false);
        }
    };

    const filterListings = () => {
        let filtered = [...listings];

        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            filtered = filtered.filter(l =>
                l.title.toLowerCase().includes(term) ||
                l.district?.toLowerCase().includes(term) ||
                l.town?.toLowerCase().includes(term)
            );
        }

        if (filterStatus !== 'All') {
            filtered = filtered.filter(l => l.status === filterStatus);
        }

        if (filterType !== 'All') {
            filtered = filtered.filter(l => l.propertyType === filterType);
        }

        setFilteredListings(filtered);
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
            case 'Available': return 'bg-green-100 text-green-700 border-green-200';
            case 'Under Offer': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
            case 'Sold': return 'bg-red-100 text-red-700 border-red-200';
            case 'Rented': return 'bg-blue-100 text-blue-700 border-blue-200';
            default: return 'bg-gray-100 text-gray-700 border-gray-200';
        }
    };

    const getListingTypeColor = (type: string) => {
        switch (type) {
            case 'For Sale': return 'bg-navy-900 text-white';
            case 'For Rent': return 'bg-gold-500 text-navy-950';
            case 'Lease': return 'bg-purple-600 text-white';
            default: return 'bg-gray-600 text-white';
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
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl lg:text-3xl font-serif font-bold text-navy-900">My Listings</h1>
                    <p className="text-gray-600 mt-1">
                        Manage your {listings.length} property listing{listings.length !== 1 ? 's' : ''}
                    </p>
                </div>
                <Link
                    to="/listings/new"
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-gold-500 text-navy-950 font-semibold rounded-lg hover:bg-gold-400 transition-colors shadow-lg shadow-gold-500/20"
                >
                    <Plus className="w-5 h-5" />
                    Add New Listing
                </Link>
            </div>

            {/* Filters Bar */}
            <div className="bg-white rounded-xl border border-gray-100 p-4 mb-6 shadow-sm">
                <div className="flex flex-col lg:flex-row gap-4">
                    {/* Search */}
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search listings..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500"
                        />
                    </div>

                    {/* Filter Toggle (Mobile) */}
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className="lg:hidden flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50"
                    >
                        <Filter className="w-5 h-5" />
                        Filters
                    </button>

                    {/* Desktop Filters */}
                    <div className={`flex flex-col lg:flex-row gap-3 ${showFilters ? 'block' : 'hidden lg:flex'}`}>
                        <select
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            className="px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 bg-white"
                        >
                            <option value="All">All Status</option>
                            {PROPERTY_STATUS.map(status => (
                                <option key={status} value={status}>{status}</option>
                            ))}
                        </select>

                        <select
                            value={filterType}
                            onChange={(e) => setFilterType(e.target.value)}
                            className="px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 bg-white"
                        >
                            <option value="All">All Types</option>
                            {PROPERTY_TYPES.map(type => (
                                <option key={type} value={type}>{type}</option>
                            ))}
                        </select>

                        {/* View Mode Toggle */}
                        <div className="flex border border-gray-200 rounded-lg overflow-hidden">
                            <button
                                onClick={() => setViewMode('grid')}
                                className={`p-2.5 ${viewMode === 'grid' ? 'bg-navy-900 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
                            >
                                <Grid3X3 className="w-5 h-5" />
                            </button>
                            <button
                                onClick={() => setViewMode('list')}
                                className={`p-2.5 ${viewMode === 'list' ? 'bg-navy-900 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
                            >
                                <List className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Listings */}
            {filteredListings.length > 0 ? (
                viewMode === 'grid' ? (
                    <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
                        {filteredListings.map((listing) => (
                            <div
                                key={listing._id}
                                className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 group"
                            >
                                {/* Image */}
                                <div className="relative h-48 bg-gray-100">
                                    {listing.images && listing.images[0] ? (
                                        <img
                                            src={urlFor(listing.images[0])}
                                            alt={listing.title}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-gray-100">
                                            <Building2 className="w-12 h-12 text-gray-300" />
                                        </div>
                                    )}
                                    {/* Badges */}
                                    <div className="absolute top-3 left-3 flex gap-2">
                                        <span className={`px-2 py-1 text-xs font-bold rounded ${getListingTypeColor(listing.listingType)}`}>
                                            {listing.listingType}
                                        </span>
                                    </div>
                                    <div className="absolute top-3 right-3">
                                        <span className={`px-2 py-1 text-xs font-medium rounded border ${getStatusColor(listing.status)}`}>
                                            {listing.status}
                                        </span>
                                    </div>
                                </div>

                                {/* Content */}
                                <div className="p-4">
                                    <div className="flex items-start justify-between mb-2">
                                        <h3 className="font-semibold text-navy-900 line-clamp-1 flex-1">
                                            {listing.title}
                                        </h3>
                                    </div>

                                    <div className="flex items-center gap-1 text-sm text-gray-500 mb-3">
                                        <MapPin className="w-4 h-4" />
                                        <span>{listing.town ? `${listing.town}, ` : ''}{listing.district}</span>
                                    </div>

                                    {/* Property Details */}
                                    <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
                                        {listing.bedrooms && (
                                            <span className="flex items-center gap-1">
                                                <Bed className="w-4 h-4" />
                                                {listing.bedrooms}
                                            </span>
                                        )}
                                        {listing.bathrooms && (
                                            <span className="flex items-center gap-1">
                                                <Bath className="w-4 h-4" />
                                                {listing.bathrooms}
                                            </span>
                                        )}
                                        {listing.size && (
                                            <span className="flex items-center gap-1">
                                                <Maximize className="w-4 h-4" />
                                                {listing.size} {listing.sizeUnit}
                                            </span>
                                        )}
                                    </div>

                                    {/* Price & Stats */}
                                    <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                                        <p className="text-lg font-bold text-gold-600">
                                            {formatPrice(listing.price)}
                                            {listing.listingType === 'For Rent' && <span className="text-sm font-normal text-gray-500">/mo</span>}
                                        </p>
                                        <div className="flex items-center gap-3 text-sm text-gray-400">
                                            <span className="flex items-center gap-1">
                                                <Eye className="w-4 h-4" />
                                                {(listing as any).views || 0}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex gap-2 mt-4">
                                        <Link
                                            to={`/listings/${listing._id}`}
                                            className="flex-1 py-2 text-center text-sm font-medium text-navy-900 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                                        >
                                            View Details
                                        </Link>
                                        <Link
                                            to={`/listings/${listing._id}/edit`}
                                            className="px-3 py-2 text-gold-600 bg-gold-50 rounded-lg hover:bg-gold-100 transition-colors"
                                        >
                                            <Edit className="w-4 h-4" />
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    /* List View */
                    <div className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b border-gray-100">
                                <tr>
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Property</th>
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600 hidden md:table-cell">Location</th>
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600 hidden lg:table-cell">Type</th>
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Price</th>
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Status</th>
                                    <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {filteredListings.map((listing) => (
                                    <tr key={listing._id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-4 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-12 h-12 rounded-lg bg-gray-100 overflow-hidden shrink-0">
                                                    {listing.images && listing.images[0] ? (
                                                        <img
                                                            src={urlFor(listing.images[0])}
                                                            alt={listing.title}
                                                            className="w-full h-full object-cover"
                                                        />
                                                    ) : (
                                                        <div className="w-full h-full flex items-center justify-center">
                                                            <Building2 className="w-5 h-5 text-gray-300" />
                                                        </div>
                                                    )}
                                                </div>
                                                <div>
                                                    <p className="font-medium text-navy-900 line-clamp-1">{listing.title}</p>
                                                    <p className="text-xs text-gray-500">{formatDate(listing.createdAt)}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-4 text-sm text-gray-600 hidden md:table-cell">
                                            {listing.district}
                                        </td>
                                        <td className="px-4 py-4 hidden lg:table-cell">
                                            <span className={`px-2 py-1 text-xs font-medium rounded ${getListingTypeColor(listing.listingType)}`}>
                                                {listing.listingType}
                                            </span>
                                        </td>
                                        <td className="px-4 py-4 font-semibold text-gold-600">
                                            {formatPrice(listing.price)}
                                        </td>
                                        <td className="px-4 py-4">
                                            <span className={`px-2 py-1 text-xs font-medium rounded border ${getStatusColor(listing.status)}`}>
                                                {listing.status}
                                            </span>
                                        </td>
                                        <td className="px-4 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <Link
                                                    to={`/listings/${listing._id}`}
                                                    className="p-2 text-gray-500 hover:text-navy-900 hover:bg-gray-100 rounded-lg transition-colors"
                                                >
                                                    <Eye className="w-4 h-4" />
                                                </Link>
                                                <Link
                                                    to={`/listings/${listing._id}/edit`}
                                                    className="p-2 text-gray-500 hover:text-gold-600 hover:bg-gold-50 rounded-lg transition-colors"
                                                >
                                                    <Edit className="w-4 h-4" />
                                                </Link>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )
            ) : (
                <div className="text-center py-16 bg-white rounded-xl border border-gray-100">
                    <Building2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-700 mb-2">No listings found</h3>
                    <p className="text-gray-500 mb-6">
                        {listings.length === 0
                            ? "You haven't created any listings yet."
                            : "No listings match your current filters."}
                    </p>
                    {listings.length === 0 ? (
                        <Link
                            to="/listings/new"
                            className="inline-flex items-center gap-2 px-6 py-3 bg-gold-500 text-navy-950 font-semibold rounded-lg hover:bg-gold-400 transition-colors"
                        >
                            <Plus className="w-5 h-5" />
                            Create Your First Listing
                        </Link>
                    ) : (
                        <button
                            onClick={() => {
                                setSearchTerm('');
                                setFilterStatus('All');
                                setFilterType('All');
                            }}
                            className="text-gold-600 font-medium hover:underline"
                        >
                            Clear all filters
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}
