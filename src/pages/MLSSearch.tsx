import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, Bed, Bath, Square, Building2, Loader2 } from 'lucide-react';
import { VOLTA_DISTRICTS, PROPERTY_TYPES, LISTING_TYPES } from '../types/index.js';
import { client } from '../lib/sanity';

export default function MLSSearch() {
    const [listings, setListings] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filterType, setFilterType] = useState('All');
    const [filterListingType, setFilterListingType] = useState('All');
    const [filterDistrict, setFilterDistrict] = useState('All');
    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');

    useEffect(() => {
        const fetchListings = async () => {
            // In production, you might want to paginate this
            const query = `*[_type == "propertyListing" && status == "Available"] | order(createdAt desc) {
                _id,
                title,
                price,
                propertyType,
                listingType,
                district,
                town,
                bedrooms,
                bathrooms,
                size,
                sizeUnit,
                description,
                status,
                images,
                member->{
                    _id,
                    name,
                    category
                }
            }`;

            try {
                const result = await client.fetch(query);
                setListings(result);
            } catch (error) {
                console.error("Error fetching MLS listings:", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchListings();
    }, []);

    const formatPrice = (price: number, listingType: string) => {
        const formatted = new Intl.NumberFormat('en-GH', {
            style: 'currency',
            currency: 'GHS',
            minimumFractionDigits: 0
        }).format(price);

        return listingType === 'For Rent' ? `${formatted}/month` : formatted;
    };

    const filteredListings = listings.filter(listing => {
        const matchesSearch = listing.title.toLowerCase().includes(search.toLowerCase()) ||
            listing.town?.toLowerCase().includes(search.toLowerCase()) ||
            listing.listedBy.name.toLowerCase().includes(search.toLowerCase());

        const matchesType = filterType === 'All' || listing.propertyType === filterType;
        const matchesListingType = filterListingType === 'All' || listing.listingType === filterListingType;
        const matchesDistrict = filterDistrict === 'All' || listing.district === filterDistrict;

        const price = listing.price;
        const matchesMinPrice = !minPrice || price >= Number(minPrice);
        const matchesMaxPrice = !maxPrice || price <= Number(maxPrice);

        return matchesSearch && matchesType && matchesListingType && matchesDistrict && matchesMinPrice && matchesMaxPrice;
    });

    return (
        <div className="min-h-screen bg-slate-50 p-6">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-3xl font-serif font-bold text-navy-900">MLS Property Search</h1>
                <p className="text-gray-600 mt-1">Browse all available properties from VRARED members</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-white rounded-xl p-4 border border-gray-200">
                    <div className="text-2xl font-bold text-navy-900">{filteredListings.length}</div>
                    <div className="text-sm text-gray-600">Total Properties</div>
                </div>
                <div className="bg-white rounded-xl p-4 border border-gray-200">
                    <div className="text-2xl font-bold text-green-600">
                        {filteredListings.filter(l => l.listingType === 'For Sale').length}
                    </div>
                    <div className="text-sm text-gray-600">For Sale</div>
                </div>
                <div className="bg-white rounded-xl p-4 border border-gray-200">
                    <div className="text-2xl font-bold text-blue-600">
                        {filteredListings.filter(l => l.listingType === 'For Rent').length}
                    </div>
                    <div className="text-sm text-gray-600">For Rent</div>
                </div>
                <div className="bg-white rounded-xl p-4 border border-gray-200">
                    <div className="text-2xl font-bold text-gold-600">
                        {new Set(listings.map(l => l.listedBy._id)).size}
                    </div>
                    <div className="text-sm text-gray-600">Active Members</div>
                </div>
            </div>

            {/* Search and Filters */}
            <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    {/* Search */}
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search by title, location, or member..."
                                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent"
                            />
                        </div>
                    </div>

                    {/* Property Type */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Property Type</label>
                        <select
                            value={filterType}
                            onChange={(e) => setFilterType(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent bg-white"
                        >
                            <option value="All">All Types</option>
                            {PROPERTY_TYPES.map(type => (
                                <option key={type} value={type}>{type}</option>
                            ))}
                        </select>
                    </div>

                    {/* Listing Type */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Listing Type</label>
                        <select
                            value={filterListingType}
                            onChange={(e) => setFilterListingType(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent bg-white"
                        >
                            <option value="All">All</option>
                            {LISTING_TYPES.map(type => (
                                <option key={type} value={type}>{type}</option>
                            ))}
                        </select>
                    </div>

                    {/* District */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">District</label>
                        <select
                            value={filterDistrict}
                            onChange={(e) => setFilterDistrict(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent bg-white"
                        >
                            <option value="All">All Districts</option>
                            {VOLTA_DISTRICTS.map(district => (
                                <option key={district} value={district}>{district}</option>
                            ))}
                        </select>
                    </div>

                    {/* Price Range (New) */}
                    <div className="md:col-span-1">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Min Price</label>
                        <input
                            type="number"
                            value={minPrice}
                            onChange={(e) => setMinPrice(e.target.value)}
                            placeholder="Min GHS"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent"
                        />
                    </div>
                    <div className="md:col-span-1">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Max Price</label>
                        <input
                            type="number"
                            value={maxPrice}
                            onChange={(e) => setMaxPrice(e.target.value)}
                            placeholder="Max GHS"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent"
                        />
                    </div>
                </div>
            </div>

            {/* Loading State */}
            {isLoading && (
                <div className="flex justify-center items-center py-20">
                    <Loader2 className="w-8 h-8 animate-spin text-gold-500" />
                </div>
            )}

            {/* Results Grid - Only show if not loading */}
            {!isLoading && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredListings.map((listing) => (
                        <div key={listing._id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow border border-gray-100">
                            {/* Placeholder Image */}
                            <div className="h-48 bg-gradient-to-br from-navy-800 to-navy-950 flex items-center justify-center">
                                <Building2 className="w-16 h-16 text-gray-400" />
                            </div>

                            <div className="p-5">
                                {/* Badges */}
                                <div className="flex items-center gap-2 mb-3">
                                    <span className={`px-2 py-1 text-xs font-bold rounded-full ${listing.listingType === 'For Sale'
                                        ? 'bg-green-100 text-green-700'
                                        : 'bg-blue-100 text-blue-700'
                                        }`}>
                                        {listing.listingType}
                                    </span>
                                    <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-700 rounded-full">
                                        {listing.propertyType}
                                    </span>
                                </div>

                                {/* Title */}
                                <h3 className="text-lg font-semibold text-navy-900 mb-2">
                                    {listing.title}
                                </h3>

                                {/* Price */}
                                <div className="text-2xl font-bold text-gold-600 mb-3">
                                    {formatPrice(listing.price, listing.listingType)}
                                </div>

                                {/* Location */}
                                <div className="flex items-center gap-1 text-sm text-gray-600 mb-3">
                                    <MapPin className="w-4 h-4" />
                                    {listing.town}, {listing.district}
                                </div>

                                {/* Specs */}
                                {listing.bedrooms && (
                                    <div className="flex items-center gap-4 mb-4 text-sm text-gray-600">
                                        <div className="flex items-center gap-1">
                                            <Bed className="w-4 h-4" />
                                            {listing.bedrooms}
                                        </div>
                                        {listing.bathrooms && (
                                            <div className="flex items-center gap-1">
                                                <Bath className="w-4 h-4" />
                                                {listing.bathrooms}
                                            </div>
                                        )}
                                        <div className="flex items-center gap-1">
                                            <Square className="w-4 h-4" />
                                            {listing.size} {listing.sizeUnit}
                                        </div>
                                    </div>
                                )}

                                {/* Listed By */}
                                <div className="border-t border-gray-100 pt-3 mb-4">
                                    <div className="text-xs text-gray-500">Listed by</div>
                                    <div className="font-semibold text-navy-900">{listing.listedBy.name}</div>
                                    <div className="text-xs text-gray-600">{listing.listedBy.category}</div>
                                </div>

                                {/* Actions */}
                                <Link
                                    to={`/listings/${listing._id}`}
                                    className="block w-full text-center py-2.5 bg-navy-900 text-white rounded-lg hover:bg-navy-800 font-semibold transition-colors"
                                >
                                    View Details
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* No Results */}
            {!isLoading && filteredListings.length === 0 && (
                <div className="text-center py-12">
                    <Building2 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500 text-lg">No properties found matching your criteria</p>
                    <button
                        onClick={() => {
                            setSearch('');
                            setFilterType('All');
                            setFilterListingType('All');
                            setFilterDistrict('All');
                        }}
                        className="mt-4 text-gold-600 hover:text-gold-700 font-medium"
                    >
                        Clear all filters
                    </button>
                </div>
            )}
        </div>
    );
}
