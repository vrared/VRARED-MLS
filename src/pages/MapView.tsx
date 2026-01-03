import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { client, writeClient } from '../lib/sanity';
import { useAuth } from '../context/AuthContext';
import PropertyMap3D from '../components/PropertyMap3D';
import type { PropertyListing } from '../types/index.js';
import { VOLTA_DISTRICTS, PROPERTY_TYPES, PROPERTY_STATUS } from '../types/index.js';
import {
    ArrowLeft,
    Filter,
    List,
    MapPin,
    X,
    Building2,
    Save
} from 'lucide-react';

export default function MapViewPage() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [listings, setListings] = useState<PropertyListing[]>([]);
    const [filteredListings, setFilteredListings] = useState<PropertyListing[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showFilters, setShowFilters] = useState(false);
    const [selectedListing, setSelectedListing] = useState<PropertyListing | null>(null);

    // Save Search State
    const [isSaveSearchOpen, setIsSaveSearchOpen] = useState(false);
    const [searchTitle, setSearchTitle] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    // Filters
    const [filterDistrict, setFilterDistrict] = useState('All');
    const [filterType, setFilterType] = useState('All');
    const [filterStatus, setFilterStatus] = useState('All');
    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');
    const [minBedrooms, setMinBedrooms] = useState('Any');

    useEffect(() => {
        document.title = 'Map View | VRARED MLS';
        fetchAllListings();
    }, []);

    useEffect(() => {
        applyFilters();
    }, [listings, filterDistrict, filterType, filterStatus, minPrice, maxPrice, minBedrooms]);

    const fetchAllListings = async () => {
        try {
            // Fetch all available listings with coordinates
            const query = `*[_type == "propertyListing" && status == "Available" && defined(coordinates)] | order(createdAt desc) {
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
                coordinates,
                size,
                sizeUnit,
                bedrooms,
                bathrooms,
                images,
                isFeatured,
                member->{
                    _id,
                    name
                }
            }`;

            const result = await client.fetch(query);
            setListings(result || []);
        } catch (error) {
            console.error('Error fetching listings:', error);
            setListings([]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSaveSearch = async () => {
        if (!user || !user.memberId) {
            alert('Please login to save searches');
            return;
        }

        if (!searchTitle.trim()) {
            alert('Please enter a name for this search');
            return;
        }

        setIsSaving(true);
        try {
            await writeClient.create({
                _type: 'savedSearch',
                title: searchTitle,
                member: {
                    _type: 'reference',
                    _ref: user.memberId
                },
                criteria: {
                    district: filterDistrict !== 'All' ? filterDistrict : undefined,
                    propertyType: filterType !== 'All' ? filterType : undefined,
                    status: filterStatus !== 'All' ? filterStatus : undefined,
                    minPrice: minPrice ? Number(minPrice) : undefined,
                    maxPrice: maxPrice ? Number(maxPrice) : undefined,
                    minBedrooms: minBedrooms !== 'Any' ? Number(minBedrooms) : undefined
                },
                alertsEnabled: true,
                createdAt: new Date().toISOString()
            });

            setIsSaveSearchOpen(false);
            setSearchTitle('');
            alert('Search saved successfully! You will be notified of new matches.');
        } catch (error) {
            console.error('Error saving search:', error);
            alert('Failed to save search. Please try again.');
        } finally {
            setIsSaving(false);
        }
    };

    const applyFilters = () => {
        let filtered = [...listings];

        if (filterDistrict !== 'All') {
            filtered = filtered.filter(l => l.district === filterDistrict);
        }

        if (filterType !== 'All') {
            filtered = filtered.filter(l => l.propertyType === filterType);
        }

        if (filterStatus !== 'All') {
            filtered = filtered.filter(l => l.status === filterStatus);
        }

        if (minPrice) {
            filtered = filtered.filter(l => l.price >= Number(minPrice));
        }

        if (maxPrice) {
            filtered = filtered.filter(l => l.price <= Number(maxPrice));
        }

        if (minBedrooms !== 'Any') {
            filtered = filtered.filter(l => (l.bedrooms || 0) >= Number(minBedrooms));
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

    const handlePropertyClick = (listing: PropertyListing) => {
        setSelectedListing(listing);
        // Navigate to listing detail page
        navigate(`/listings/${listing._id}`);
    };

    const clearFilters = () => {
        setFilterDistrict('All');
        setFilterType('All');
        setFilterStatus('All');
        setMinPrice('');
        setMaxPrice('');
        setMinBedrooms('Any');
    };

    const hasActiveFilters = filterDistrict !== 'All' || filterType !== 'All' || filterStatus !== 'All' || minPrice !== '' || maxPrice !== '' || minBedrooms !== 'Any';

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-gold-500 border-t-transparent"></div>
            </div>
        );
    }

    return (
        <div className="h-[calc(100vh-4rem)] flex flex-col">
            {/* Header */}
            <div className="bg-white border-b border-gray-100 px-4 lg:px-6 py-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => navigate(-1)}
                            className="p-2 text-gray-500 hover:text-navy-900 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                            <ArrowLeft className="w-5 h-5" />
                        </button>
                        <div>
                            <h1 className="text-xl font-serif font-bold text-navy-900">Property Map</h1>
                            <p className="text-sm text-gray-500">
                                {filteredListings.length} properties with GPS coordinates
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        {/* Filter Button */}
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors ${hasActiveFilters
                                ? 'border-gold-500 bg-gold-50 text-gold-700'
                                : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                                }`}
                        >
                            <Filter className="w-4 h-4" />
                            Filters
                            {hasActiveFilters && (
                                <span className="w-2 h-2 bg-gold-500 rounded-full"></span>
                            )}
                        </button>

                        {/* List View Toggle */}
                        <Link
                            to="/listings"
                            className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors"
                        >
                            <List className="w-4 h-4" />
                            List View
                        </Link>
                    </div>
                </div>

                {/* Filters Panel */}
                {showFilters && (
                    <div className="mt-4 pt-4 border-t border-gray-100 flex flex-wrap gap-4 items-center">
                        <select
                            value={filterDistrict}
                            onChange={(e) => setFilterDistrict(e.target.value)}
                            className="px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 bg-white text-sm"
                        >
                            <option value="All">All Districts</option>
                            {VOLTA_DISTRICTS.map(district => (
                                <option key={district} value={district}>{district}</option>
                            ))}
                        </select>

                        <select
                            value={filterType}
                            onChange={(e) => setFilterType(e.target.value)}
                            className="px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 bg-white text-sm"
                        >
                            <option value="All">All Types</option>
                            {PROPERTY_TYPES.map(type => (
                                <option key={type} value={type}>{type}</option>
                            ))}
                        </select>

                        <select
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            className="px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 bg-white text-sm"
                        >
                            <option value="All">All Status</option>
                            {PROPERTY_STATUS.map(status => (
                                <option key={status} value={status}>{status}</option>
                            ))}
                        </select>

                        <div className="flex items-center gap-2">
                            <input
                                type="number"
                                placeholder="Min Price"
                                value={minPrice}
                                onChange={(e) => setMinPrice(e.target.value)}
                                className="w-28 px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 bg-white text-sm"
                            />
                            <span className="text-gray-400">-</span>
                            <input
                                type="number"
                                placeholder="Max Price"
                                value={maxPrice}
                                onChange={(e) => setMaxPrice(e.target.value)}
                                className="w-28 px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 bg-white text-sm"
                            />
                        </div>

                        <select
                            value={minBedrooms}
                            onChange={(e) => setMinBedrooms(e.target.value)}
                            className="px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 bg-white text-sm"
                        >
                            <option value="Any">Any Beds</option>
                            <option value="1">1+ Beds</option>
                            <option value="2">2+ Beds</option>
                            <option value="3">3+ Beds</option>
                            <option value="4">4+ Beds</option>
                            <option value="5">5+ Beds</option>
                        </select>

                        {hasActiveFilters && (
                            <>
                                <button
                                    onClick={clearFilters}
                                    className="text-sm text-gold-600 hover:text-gold-700 font-medium"
                                >
                                    Clear all
                                </button>
                                <div className="h-4 w-px bg-gray-300 mx-2"></div>
                                <button
                                    onClick={() => setIsSaveSearchOpen(true)}
                                    className="flex items-center gap-1 text-sm text-navy-700 hover:text-navy-900 font-medium"
                                >
                                    <Save className="w-4 h-4" />
                                    Save Search
                                </button>
                            </>
                        )}
                    </div>
                )}
            </div>

            {/* Map Container */}
            <div className="flex-1 relative">
                <PropertyMap3D
                    listings={filteredListings}
                    onPropertyClick={handlePropertyClick}
                    selectedListingId={selectedListing?._id}
                />

                {/* Selected Property Sidebar */}
                {selectedListing && (
                    <div className="absolute right-4 top-4 bottom-4 w-80 bg-white rounded-xl shadow-xl overflow-hidden z-[1000]">
                        <div className="h-full flex flex-col">
                            {/* Header */}
                            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                                <h3 className="font-semibold text-navy-900">Property Details</h3>
                                <button
                                    onClick={() => setSelectedListing(null)}
                                    className="p-1 text-gray-400 hover:text-gray-600 rounded"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            {/* Content */}
                            <div className="flex-1 overflow-y-auto">
                                {/* Image */}
                                {selectedListing.images && selectedListing.images[0] ? (
                                    <img
                                        src={`https://cdn.sanity.io/images/z8id75xx/production/${selectedListing.images[0].asset._ref.replace('image-', '').replace('-jpg', '.jpg').replace('-png', '.png').replace('-webp', '.webp')}`}
                                        alt={selectedListing.title}
                                        className="w-full h-48 object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-48 bg-gray-100 flex items-center justify-center">
                                        <Building2 className="w-12 h-12 text-gray-300" />
                                    </div>
                                )}

                                <div className="p-4">
                                    {/* Badges */}
                                    <div className="flex items-center gap-2 mb-3">
                                        <span className="px-2 py-1 text-xs font-bold bg-navy-900 text-white rounded">
                                            {selectedListing.listingType}
                                        </span>
                                        <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-700 rounded">
                                            {selectedListing.status}
                                        </span>
                                    </div>

                                    {/* Title */}
                                    <h4 className="text-lg font-semibold text-navy-900 mb-2">
                                        {selectedListing.title}
                                    </h4>

                                    {/* Location */}
                                    <p className="text-sm text-gray-500 flex items-center gap-1 mb-3">
                                        <MapPin className="w-4 h-4" />
                                        {selectedListing.town ? `${selectedListing.town}, ` : ''}{selectedListing.district}
                                    </p>

                                    {/* Price */}
                                    <div className="bg-gold-50 rounded-lg p-3 mb-4">
                                        <p className="text-2xl font-bold text-gold-600">
                                            {formatPrice(selectedListing.price)}
                                            {selectedListing.listingType === 'For Rent' && (
                                                <span className="text-sm font-normal text-gray-500">/month</span>
                                            )}
                                        </p>
                                    </div>

                                    {/* Description */}
                                    {selectedListing.description && (
                                        <p className="text-sm text-gray-600 line-clamp-3 mb-4">
                                            {selectedListing.description}
                                        </p>
                                    )}

                                    {/* Coordinates */}
                                    {selectedListing.coordinates && (
                                        <div className="text-xs text-gray-400 mb-4">
                                            📍 {selectedListing.coordinates.lat.toFixed(6)}, {selectedListing.coordinates.lng.toFixed(6)}
                                        </div>
                                    )}

                                    {/* Actions */}
                                    <div className="space-y-2">
                                        <Link
                                            to={`/listings/${selectedListing._id}`}
                                            className="block w-full text-center py-2.5 bg-gold-500 text-navy-950 font-semibold rounded-lg hover:bg-gold-400 transition-colors"
                                        >
                                            View Full Details
                                        </Link>
                                        <a
                                            href={`https://www.google.com/maps/dir/?api=1&destination=${selectedListing.coordinates?.lat},${selectedListing.coordinates?.lng}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="block w-full text-center py-2.5 border border-navy-900 text-navy-900 font-medium rounded-lg hover:bg-navy-50 transition-colors"
                                        >
                                            Get Directions
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
            {/* Save Search Modal */}
            {isSaveSearchOpen && (
                <div className="fixed inset-0 bg-black/50 z-[2000] flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl max-w-md w-full p-6 animate-scale-in">
                        <h3 className="text-xl font-serif font-bold text-navy-900 mb-2">Save Search</h3>
                        <p className="text-gray-600 mb-4">
                            Save these filters to get email alerts when new properties match your criteria.
                        </p>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Search Name
                                </label>
                                <input
                                    type="text"
                                    placeholder="e.g. 3-Bed House in Ho"
                                    value={searchTitle}
                                    onChange={(e) => setSearchTitle(e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500"
                                    autoFocus
                                />
                            </div>

                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    onClick={() => setIsSaveSearchOpen(false)}
                                    className="px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-lg"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSaveSearch}
                                    disabled={isSaving}
                                    className="px-6 py-2 bg-gold-500 text-navy-950 font-semibold rounded-lg hover:bg-gold-400 transition-colors disabled:opacity-50"
                                >
                                    {isSaving ? 'Saving...' : 'Save Search'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
