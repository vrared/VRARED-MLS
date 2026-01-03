import { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { Building2 } from 'lucide-react';
import type { PropertyListing } from '../types';

// VRARED Mapbox Token
mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN || '';

interface PropertyMap3DProps {
    listings: PropertyListing[];
    onPropertyClick?: (listing: PropertyListing) => void;
    selectedListingId?: string;
}

export default function PropertyMap3D({ listings, onPropertyClick, selectedListingId }: PropertyMap3DProps) {
    const map = useRef<mapboxgl.Map | null>(null);
    const markersRef = useRef<mapboxgl.Marker[]>([]);
    const [mapLoaded, setMapLoaded] = useState(false);
    const [containerReady, setContainerReady] = useState(false);
    const mapContainerRef = useRef<HTMLDivElement | null>(null);

    // Callback ref to know when the div is mounted
    const setMapContainer = (element: HTMLDivElement | null) => {
        mapContainerRef.current = element;
        if (element) {
            console.log('✅ Map container mounted');
            setContainerReady(true);
        }
    };

    // Default center: Volta Region, Ghana
    const defaultCenter: [number, number] = [0.25, 6.5]; // [lng, lat]
    const defaultZoom = 8;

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
            case 'Available': return '#22c55e';
            case 'Under Offer': return '#eab308';
            case 'Sold': return '#ef4444';
            case 'Rented': return '#3b82f6';
            default: return '#6b7280';
        }
    };

    useEffect(() => {
        if (map.current) return; // Don't reinitialize if map already exists

        if (!containerReady || !mapContainerRef.current) {
            console.log('⚠️ Map container ref not ready yet');
            return;
        }

        const token: string = import.meta.env.VITE_MAPBOX_TOKEN || '';
        console.log('🗺️ Initializing Mapbox with token:', token.substring(0, 20) + '...');

        try {
            // Initialize map
            map.current = new mapboxgl.Map({
                container: mapContainerRef.current,
                style: 'mapbox://styles/mapbox/satellite-streets-v12',
                center: defaultCenter,
                zoom: defaultZoom,
                pitch: 60, // Tilt for 3D effect
                bearing: -17, // Rotation angle
                antialias: true
            });

            console.log('✅ Mapbox instance created');

            map.current.on('load', () => {
                if (!map.current) return;

                console.log('✅ Mapbox map loaded successfully');

                // Add 3D terrain
                map.current.addSource('mapbox-dem', {
                    type: 'raster-dem',
                    url: 'mapbox://mapbox.mapbox-terrain-dem-v1',
                    tileSize: 512,
                    maxzoom: 14
                });

                map.current.setTerrain({ source: 'mapbox-dem', exaggeration: 1.5 });

                // Add sky layer for atmosphere
                map.current.addLayer({
                    id: 'sky',
                    type: 'sky',
                    paint: {
                        'sky-type': 'atmosphere',
                        'sky-atmosphere-sun': [0.0, 90.0],
                        'sky-atmosphere-sun-intensity': 15
                    }
                });

                // Add 3D buildings
                const layers = map.current.getStyle().layers;
                const labelLayerId = layers?.find(
                    (layer) => layer.type === 'symbol' && layer.layout?.['text-field']
                )?.id;

                if (labelLayerId) {
                    map.current.addLayer(
                        {
                            id: '3d-buildings',
                            source: 'composite',
                            'source-layer': 'building',
                            filter: ['==', 'extrude', 'true'],
                            type: 'fill-extrusion',
                            minzoom: 15,
                            paint: {
                                'fill-extrusion-color': '#aaa',
                                'fill-extrusion-height': [
                                    'interpolate',
                                    ['linear'],
                                    ['zoom'],
                                    15,
                                    0,
                                    15.05,
                                    ['get', 'height']
                                ],
                                'fill-extrusion-base': [
                                    'interpolate',
                                    ['linear'],
                                    ['zoom'],
                                    15,
                                    0,
                                    15.05,
                                    ['get', 'min_height']
                                ],
                                'fill-extrusion-opacity': 0.6
                            }
                        },
                        labelLayerId
                    );
                }

                setMapLoaded(true);
            });

            map.current.on('error', (e) => {
                console.error('❌ Mapbox error:', e);
            });

            // Add navigation controls
            map.current.addControl(new mapboxgl.NavigationControl({
                visualizePitch: true
            }), 'top-right');

            // Add fullscreen control
            map.current.addControl(new mapboxgl.FullscreenControl(), 'top-right');

            // Add scale
            map.current.addControl(new mapboxgl.ScaleControl(), 'bottom-left');
        } catch (error) {
            console.error('❌ Failed to initialize Mapbox:', error);
        }

        return () => {
            if (map.current) {
                console.log('🗺️ Cleaning up map');
                map.current.remove();
                map.current = null;
            }
        };
    }, [containerReady]);

    // Add markers when listings change
    useEffect(() => {
        if (!map.current || !mapLoaded) return;

        // Clear existing markers
        markersRef.current.forEach(marker => marker.remove());
        markersRef.current = [];

        const validListings = listings.filter(l => l.coordinates?.lat && l.coordinates?.lng);

        if (validListings.length === 0) return;

        // Add markers
        validListings.forEach(listing => {
            // Create custom marker element
            const el = document.createElement('div');
            el.className = 'property-marker-3d';
            el.innerHTML = `
                <div style="
                    width: 40px;
                    height: 40px;
                    background: linear-gradient(135deg, ${listing.isFeatured ? '#eab308' : '#1e3a5f'}, ${listing.isFeatured ? '#d69e06' : '#0a1929'});
                    border-radius: 50% 50% 50% 0;
                    transform: rotate(-45deg);
                    border: 3px solid white;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.4);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    transition: transform 0.2s;
                ">
                    <span style="
                        transform: rotate(45deg);
                        font-size: 16px;
                    ">${listing.propertyType === 'Land' ? '🌍' : '🏠'}</span>
                </div>
            `;

            el.addEventListener('mouseenter', () => {
                el.style.transform = 'scale(1.2)';
            });
            el.addEventListener('mouseleave', () => {
                el.style.transform = 'scale(1)';
            });

            // Create popup
            const popup = new mapboxgl.Popup({
                offset: 25,
                closeButton: true,
                closeOnClick: false,
                maxWidth: '300px'
            }).setHTML(`
                <div style="padding: 8px; font-family: 'Inter', sans-serif;">
                    <div style="
                        display: inline-block;
                        padding: 4px 8px;
                        background: ${getStatusColor(listing.status)};
                        color: white;
                        font-size: 11px;
                        font-weight: bold;
                        border-radius: 4px;
                        margin-bottom: 8px;
                    ">${listing.status}</div>
                    
                    <h3 style="
                        margin: 0 0 4px 0;
                        font-size: 14px;
                        font-weight: 600;
                        color: #102a43;
                    ">${listing.title}</h3>
                    
                    <p style="
                        margin: 0 0 8px 0;
                        font-size: 12px;
                        color: #627d98;
                    ">📍 ${listing.town || ''} ${listing.district}</p>
                    
                    <div style="
                        font-size: 12px;
                        color: #627d98;
                        margin-bottom: 8px;
                    ">
                        ${listing.bedrooms ? `🛏️ ${listing.bedrooms} bed` : ''}
                        ${listing.bathrooms ? ` • 🚿 ${listing.bathrooms} bath` : ''}
                        ${listing.size ? ` • 📐 ${listing.size} ${listing.sizeUnit}` : ''}
                    </div>
                    
                    <div style="
                        display: flex;
                        align-items: center;
                        justify-content: space-between;
                        padding-top: 8px;
                        border-top: 1px solid #e5e7eb;
                    ">
                        <span style="
                            font-size: 16px;
                            font-weight: bold;
                            color: #eab308;
                        ">${formatPrice(listing.price)}</span>
                        <button 
                            onclick="window.dispatchEvent(new CustomEvent('viewProperty', {detail: '${listing._id}'}))"
                            style="
                                padding: 6px 12px;
                                background: #1e3a5f;
                                color: white;
                                border: none;
                                border-radius: 6px;
                                font-size: 12px;
                                font-weight: 600;
                                cursor: pointer;
                            "
                        >View Details →</button>
                    </div>
                </div>
            `);

            const marker = new mapboxgl.Marker(el)
                .setLngLat([listing.coordinates!.lng, listing.coordinates!.lat])
                .setPopup(popup)
                .addTo(map.current!);

            el.addEventListener('click', () => {
                onPropertyClick?.(listing);
            });

            markersRef.current.push(marker);
        });

        // Fit bounds to show all markers
        if (validListings.length > 0) {
            const bounds = new mapboxgl.LngLatBounds();
            validListings.forEach(listing => {
                bounds.extend([listing.coordinates!.lng, listing.coordinates!.lat]);
            });
            map.current.fitBounds(bounds, {
                padding: { top: 50, bottom: 50, left: 50, right: 50 },
                maxZoom: 12
            });
        }

        // Listen for view property events
        const handleViewProperty = (e: CustomEvent) => {
            const listing = listings.find(l => l._id === e.detail);
            if (listing) {
                onPropertyClick?.(listing);
            }
        };

        window.addEventListener('viewProperty', handleViewProperty as EventListener);

        return () => {
            window.removeEventListener('viewProperty', handleViewProperty as EventListener);
        };
    }, [listings, mapLoaded, onPropertyClick]);

    // Handle selected listing
    useEffect(() => {
        if (!map.current || !selectedListingId) return;

        const listing = listings.find(l => l._id === selectedListingId);
        if (listing?.coordinates) {
            map.current.flyTo({
                center: [listing.coordinates.lng, listing.coordinates.lat],
                zoom: 14,
                pitch: 60,
                bearing: 0,
                duration: 2000,
                essential: true
            });
        }
    }, [selectedListingId, listings]);

    const validListings = listings.filter(l => l.coordinates?.lat && l.coordinates?.lng);

    if (validListings.length === 0) {
        return (
            <div className="h-full flex flex-col items-center justify-center bg-gray-100 rounded-xl">
                <Building2 className="w-16 h-16 text-gray-300 mb-4" />
                <h3 className="text-xl font-semibold text-gray-700 mb-2">No Locations Available</h3>
                <p className="text-gray-500 text-center max-w-md">
                    Properties without GPS coordinates won't appear on the map.
                    Add coordinates when creating listings to see them here.
                </p>
            </div>
        );
    }

    return (
        <div className="relative h-full w-full rounded-xl overflow-hidden">
            <div ref={setMapContainer} className="h-full w-full" />

            {/* 3D Map Controls Hint */}
            <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm rounded-lg px-4 py-2 shadow-lg">
                <p className="text-xs text-gray-600">
                    <span className="font-semibold">🗺️ 3D Map</span>
                    <span className="mx-2">•</span>
                    Hold right-click + drag to rotate
                    <span className="mx-2">•</span>
                    Scroll to zoom
                </p>
            </div>

            {/* Property Count */}
            <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm rounded-lg px-4 py-2 shadow-lg">
                <p className="text-sm font-semibold text-navy-900">
                    {validListings.length} Properties
                </p>
            </div>
        </div>
    );
}
