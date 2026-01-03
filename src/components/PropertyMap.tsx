import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { Icon, LatLngBounds } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useMemo } from 'react';
import { MapPin, Bed, Bath, Maximize } from 'lucide-react';
import type { PropertyListing } from '../types';

// Fix for default marker icon in webpack/vite
const defaultIcon = new Icon({
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

// Custom gold marker for featured listings
const featuredIcon = new Icon({
    iconUrl: 'data:image/svg+xml;base64,' + btoa(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 36" width="24" height="36">
            <path fill="#EAB308" stroke="#1e3a5f" stroke-width="1" d="M12 0C5.4 0 0 5.4 0 12c0 9 12 24 12 24s12-15 12-24c0-6.6-5.4-12-12-12z"/>
            <circle cx="12" cy="12" r="5" fill="#1e3a5f"/>
        </svg>
    `),
    iconSize: [24, 36],
    iconAnchor: [12, 36],
    popupAnchor: [0, -36]
});

interface PropertyMapProps {
    listings: PropertyListing[];
    onPropertyClick?: (listing: PropertyListing) => void;
    selectedListingId?: string;
}

// Component to handle map bounds
function MapBoundsHandler({ listings }: { listings: PropertyListing[] }) {
    const map = useMap();

    useEffect(() => {
        const validListings = listings.filter(l => l.coordinates?.lat && l.coordinates?.lng);
        if (validListings.length > 0) {
            const bounds = new LatLngBounds(
                validListings.map(l => [l.coordinates!.lat, l.coordinates!.lng] as [number, number])
            );
            map.fitBounds(bounds, { padding: [50, 50], maxZoom: 14 });
        }
    }, [listings, map]);

    return null;
}

export default function PropertyMap({ listings, onPropertyClick, selectedListingId }: PropertyMapProps) {
    // Default center: Ho, Volta Region, Ghana
    const defaultCenter: [number, number] = [6.6000, 0.4700];

    const listingsWithCoords = useMemo(() =>
        listings.filter(l => l.coordinates?.lat && l.coordinates?.lng),
        [listings]
    );

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('en-GH', {
            style: 'currency',
            currency: 'GHS',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(price);
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Available': return 'bg-green-500';
            case 'Under Offer': return 'bg-yellow-500';
            case 'Sold': return 'bg-red-500';
            case 'Rented': return 'bg-blue-500';
            default: return 'bg-gray-500';
        }
    };

    if (listingsWithCoords.length === 0) {
        return (
            <div className="h-full flex flex-col items-center justify-center bg-gray-100 rounded-xl">
                <MapPin className="w-16 h-16 text-gray-300 mb-4" />
                <h3 className="text-xl font-semibold text-gray-700 mb-2">No Locations Available</h3>
                <p className="text-gray-500 text-center max-w-md">
                    Properties without GPS coordinates won't appear on the map.
                    Add coordinates when creating listings to see them here.
                </p>
            </div>
        );
    }

    return (
        <MapContainer
            center={defaultCenter}
            zoom={10}
            className="h-full w-full rounded-xl z-0"
            style={{ minHeight: '500px' }}
        >
            <TileLayer
                attribution='Imagery &copy; <a href="https://www.esri.com/">Esri</a>'
                url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            />
            {/* Labels overlay for place names */}
            <TileLayer
                url="https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}"
            />

            <MapBoundsHandler listings={listingsWithCoords} />

            {listingsWithCoords.map((listing) => (
                <Marker
                    key={listing._id}
                    position={[listing.coordinates!.lat, listing.coordinates!.lng]}
                    icon={listing.isFeatured ? featuredIcon : defaultIcon}
                    eventHandlers={{
                        click: () => onPropertyClick?.(listing)
                    }}
                >
                    <Popup className="property-popup" maxWidth={300}>
                        <div className="p-2">
                            {/* Property Image */}
                            {listing.images && listing.images[0] && (
                                <div className="w-full h-32 rounded-lg overflow-hidden mb-3 -mt-2 -mx-2" style={{ width: 'calc(100% + 16px)' }}>
                                    <img
                                        src={`https://cdn.sanity.io/images/z8id75xx/production/${listing.images[0].asset._ref.replace('image-', '').replace('-jpg', '.jpg').replace('-png', '.png').replace('-webp', '.webp')}`}
                                        alt={listing.title}
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                            )}

                            {/* Status Badge */}
                            <div className="flex items-center justify-between mb-2">
                                <span className={`px-2 py-0.5 text-xs font-bold text-white rounded ${getStatusColor(listing.status)}`}>
                                    {listing.status}
                                </span>
                                <span className="text-xs text-gray-500">
                                    {listing.listingType}
                                </span>
                            </div>

                            {/* Title */}
                            <h3 className="font-semibold text-navy-900 text-sm mb-1 line-clamp-2">
                                {listing.title}
                            </h3>

                            {/* Location */}
                            <p className="text-xs text-gray-500 mb-2 flex items-center gap-1">
                                <MapPin className="w-3 h-3" />
                                {listing.town ? `${listing.town}, ` : ''}{listing.district}
                            </p>

                            {/* Property Details */}
                            <div className="flex items-center gap-3 text-xs text-gray-600 mb-2">
                                {listing.bedrooms && (
                                    <span className="flex items-center gap-1">
                                        <Bed className="w-3 h-3" /> {listing.bedrooms} bed
                                    </span>
                                )}
                                {listing.bathrooms && (
                                    <span className="flex items-center gap-1">
                                        <Bath className="w-3 h-3" /> {listing.bathrooms} bath
                                    </span>
                                )}
                                {listing.size && (
                                    <span className="flex items-center gap-1">
                                        <Maximize className="w-3 h-3" /> {listing.size} {listing.sizeUnit}
                                    </span>
                                )}
                            </div>

                            {/* Price */}
                            <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                                <span className="font-bold text-gold-600">
                                    {formatPrice(listing.price)}
                                    {listing.listingType === 'For Rent' && <span className="text-xs font-normal">/mo</span>}
                                </span>
                                <button
                                    onClick={() => onPropertyClick?.(listing)}
                                    className="text-xs text-navy-600 hover:text-navy-800 font-medium"
                                >
                                    View Details →
                                </button>
                            </div>
                        </div>
                    </Popup>
                </Marker>
            ))}
        </MapContainer>
    );
}
