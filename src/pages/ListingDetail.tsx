import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { client, urlFor, writeClient } from '../lib/sanity';
import PropertyHistoryTimeline from '../components/PropertyHistoryTimeline';
import mockPropertyHistoryData from '../data/mockPropertyHistory';
import {
    ArrowLeft,
    MapPin,
    Bed,
    Bath,
    Maximize,
    Calendar,
    Eye,
    Share2,
    Heart,
    Phone,
    Mail,
    MessageSquare,
    Building2,
    Edit,
    ChevronLeft,
    ChevronRight,
    FileText,
    Clock,
    TrendingUp,
    History,
    Lock,
    Key,
    ChevronDown,
    ChevronUp,
    DollarSign,
    Activity,
    X
} from 'lucide-react';

interface ListingData {
    _id: string;
    title: string;
    description: string;
    propertyType: string;
    listingType: string;
    status: string;
    price: number;
    originalPrice?: number;
    soldPrice?: number;
    soldDate?: string;
    commissionRate?: number;
    district: string;
    town?: string;
    address?: string;
    coordinates?: { lat: number; lng: number };
    size?: number;
    sizeUnit?: string;
    bedrooms?: number;
    bathrooms?: number;
    yearBuilt?: number;
    images?: any[];
    features?: string[];
    floorPlans?: any[];
    virtualTourUrl?: string;
    // Agent-only fields (Phase 1)
    privateRemarks?: string;
    showingInstructions?: string;
    lockboxInfo?: string;
    views?: number;
    createdAt: string;
    updatedAt?: string;
    member?: {
        _id: string;
        name: string;
        logo?: any;
        phoneNumbers?: string[];
        email?: string;
        whatsapp?: string;
    };
}

// Price History type
interface PriceHistoryRecord {
    _id: string;
    previousPrice: number;
    newPrice: number;
    changeAmount?: number;
    changePercentage?: number;
    changeDate: string;
    changedBy?: {
        name: string;
    };
    reason?: string;
    notes?: string;
}

// Status History type
interface StatusHistoryRecord {
    _id: string;
    previousStatus?: string;
    newStatus: string;
    changeDate: string;
    changedBy?: {
        name: string;
    };
    daysInPreviousStatus?: number;
    notes?: string;
}

export default function ListingDetailPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [listing, setListing] = useState<ListingData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);

    // History tracking states (Phase 1)
    const [priceHistory, setPriceHistory] = useState<PriceHistoryRecord[]>([]);
    const [statusHistory, setStatusHistory] = useState<StatusHistoryRecord[]>([]);
    const [showPriceHistory, setShowPriceHistory] = useState(false);
    const [showStatusHistory, setShowStatusHistory] = useState(false);
    const [showAgentInfo, setShowAgentInfo] = useState(false);

    // Showing Request State (Phase 3)
    const [isShowingModalOpen, setIsShowingModalOpen] = useState(false);
    const [requestedDate, setRequestedDate] = useState('');
    const [requestedTime, setRequestedTime] = useState('');
    const [showingNote, setShowingNote] = useState('');
    const [isSubmittingShowing, setIsSubmittingShowing] = useState(false);

    // Calculate Days on Market
    const calculateDaysOnMarket = (createdAt: string): number => {
        const created = new Date(createdAt);
        const now = new Date();
        const diffTime = Math.abs(now.getTime() - created.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    };

    // Format price change
    const formatPriceChange = (changeAmount: number, changePercentage: number): string => {
        const sign = changeAmount >= 0 ? '+' : '';
        return `${sign}₵${Math.abs(changeAmount).toLocaleString()} (${sign}${changePercentage?.toFixed(1)}%)`;
    };

    const handleRequestShowing = () => {
        if (!user) {
            alert('Please log in to request a showing.');
            return;
        }
        setIsShowingModalOpen(true);
    };

    const submitShowingRequest = async () => {
        if (!requestedDate || !requestedTime) {
            alert('Please select a preferred date and time.');
            return;
        }

        setIsSubmittingShowing(true);
        try {
            // Combine date and time
            const dateTime = new Date(`${requestedDate}T${requestedTime}`).toISOString();

            // Create the showing request in Sanity
            await writeClient.create({
                _type: 'showingRequest',
                listing: {
                    _type: 'reference',
                    _ref: listing?._id
                },
                requestedBy: {
                    _type: 'reference',
                    _ref: user?.memberId
                },
                status: 'Pending',
                preferredTimes: [dateTime],
                notes: showingNote,
                createdAt: new Date().toISOString()
            });

            // Send notification to the listing agent
            try {
                await fetch('/api/notify-agent', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        agentEmail: listing?.member?.email,
                        agentName: listing?.member?.name,
                        agentPhone: listing?.member?.phoneNumbers?.[0], // For future SMS
                        listingTitle: listing?.title,
                        listingId: listing?._id,
                        requesterName: user?.memberName || 'Agent',
                        requesterPhone: '', // user object doesn't have phone currently
                        requestedDate: dateTime,
                        notes: showingNote
                    })
                });
                // Note: We don't throw if notification fails - the request is still saved
            } catch (notifyError) {
                console.warn('Failed to send notification, but request was saved:', notifyError);
            }

            alert('Showing request sent successfully!');
            setIsShowingModalOpen(false);
            setRequestedDate('');
            setRequestedTime('');
            setShowingNote('');
        } catch (error) {
            console.error('Error submitting showing request:', error);
            alert('Failed to send request. Please try again.');
        } finally {
            setIsSubmittingShowing(false);
        }
    };

    // Mock listing data for local development (Merged with MLS Search Mocks)
    const mockListings: Record<string, ListingData> = {
        // --- Existing Mocks ---
        'mock-1': {
            _id: 'mock-1',
            title: 'Prime Land at Ho Municipal',
            description: 'Beautiful plot of land in a prime location in Ho, perfect for residential development. This property offers excellent access to major roads, schools, hospitals, and shopping centers. The land is fully documented with clear title and ready for immediate development.',
            propertyType: 'Land',
            listingType: 'For Sale',
            status: 'Available',
            price: 150000,
            district: 'Ho Municipal',
            town: 'Ho',
            address: 'Near Ho Polytechnic, Ho',
            coordinates: { lat: 6.6008, lng: -0.4683 },
            size: 2,
            sizeUnit: 'acres',
            features: ['Fenced', 'Road Access', 'Electricity Available', 'Water Available', 'Title Documents'],
            views: 234,
            createdAt: '2024-12-20',
            member: {
                _id: 'demo-1',
                name: 'Adaze Properties Ltd',
                phoneNumbers: ['+233 24 123 4567'],
                email: 'info@adazeproperties.com',
                whatsapp: '+233241234567'
            }
        },
        'mock-2': {
            _id: 'mock-2',
            title: 'Residential Plot in Hohoe',
            description: '3-acre residential plot in the heart of Hohoe with easy access to amenities. Perfect for building your dream home or a small residential estate. The area is peaceful and family-friendly.',
            propertyType: 'Land',
            listingType: 'For Sale',
            status: 'Available',
            price: 85000,
            district: 'Hohoe Municipal',
            town: 'Hohoe',
            coordinates: { lat: 7.1519, lng: 0.4738 },
            size: 3,
            sizeUnit: 'acres',
            features: ['Corner Plot', 'Near School', 'Quiet Neighborhood'],
            views: 156,
            createdAt: '2024-12-18',
            member: {
                _id: 'demo-2',
                name: 'Volta Estates',
                phoneNumbers: ['+233 20 987 6543'],
                email: 'sales@voltaestates.com'
            }
        },
        'mock-3': {
            _id: 'mock-3',
            title: 'Beachfront Property Keta',
            description: 'Stunning beachfront property with ocean views, ideal for resort development. This rare opportunity offers direct beach access and panoramic views of the Atlantic Ocean.',
            propertyType: 'Land',
            listingType: 'For Sale',
            status: 'Available',
            price: 350000,
            district: 'Keta Municipal',
            town: 'Keta',
            coordinates: { lat: 5.9180, lng: 0.9892 },
            size: 5,
            sizeUnit: 'acres',
            features: ['Beachfront', 'Ocean View', 'Tourism Zone', 'Development Ready'],
            views: 512,
            createdAt: '2024-12-15',
            member: {
                _id: 'demo-3',
                name: 'Coastal Developers',
                phoneNumbers: ['+233 55 111 2222'],
                email: 'info@coastaldevelopers.com'
            }
        },
        'mock-5': {
            _id: 'mock-5',
            title: '3-Bedroom House Sogakope',
            description: 'Modern 3-bedroom house with garden, near the Volta River. Features include a spacious living area, modern kitchen, and beautiful outdoor space perfect for family living.',
            propertyType: 'Residential',
            listingType: 'For Sale',
            status: 'Available',
            price: 180000,
            district: 'South Tongu',
            town: 'Sogakope',
            coordinates: { lat: 6.0008, lng: 0.5972 },
            size: 0.5,
            sizeUnit: 'acres',
            bedrooms: 3,
            bathrooms: 2,
            features: ['Garden', 'Garage', 'Security', 'Modern Kitchen', 'River View'],
            views: 324,
            createdAt: '2024-12-10',
            member: {
                _id: 'demo-5',
                name: 'Tongu Homes',
                phoneNumbers: ['+233 24 555 6666'],
                email: 'sales@tonguhomes.com'
            }
        },
        // --- MLS Search Mocks ---
        'listing-1': {
            _id: 'listing-1',
            title: '4BR Luxury House in East Legon',
            price: 650000,
            propertyType: 'House',
            listingType: 'For Sale',
            district: 'Ho Municipal',
            town: 'Ho',
            bedrooms: 4,
            bathrooms: 3,
            size: 0.5,
            sizeUnit: 'acres',
            description: 'Beautiful modern house with all amenities in a secure neighborhood.',
            status: 'Available',
            createdAt: '2024-12-15',
            coordinates: { lat: 6.6008, lng: -0.4683 },
            member: { _id: 'member-1', name: 'Adaze Properties', email: 'adaze@example.com' }
        },
        'listing-2': {
            _id: 'listing-2',
            title: 'Commercial Plot Near Airport',
            price: 450000,
            propertyType: 'Commercial',
            listingType: 'For Sale',
            district: 'Hohoe Municipal',
            town: 'Hohoe',
            size: 2,
            sizeUnit: 'acres',
            description: 'Prime commercial land with development potential near the new airport.',
            status: 'Available',
            createdAt: '2024-12-10',
            coordinates: { lat: 7.1519, lng: 0.4738 },
            member: { _id: 'member-2', name: 'Volta Estates', email: 'volta@example.com' }
        },
        'listing-3': {
            _id: 'listing-3',
            title: 'Beachfront Villa - Keta',
            price: 890000,
            propertyType: 'House',
            listingType: 'For Sale',
            district: 'Keta Municipal',
            town: 'Keta',
            bedrooms: 5,
            bathrooms: 4,
            size: 1.2,
            sizeUnit: 'acres',
            description: 'Stunning ocean-view villa with private beach access.',
            status: 'Available',
            createdAt: '2024-12-05',
            coordinates: { lat: 5.9180, lng: 0.9892 },
            member: { _id: 'member-3', name: 'Coastal Developers', email: 'coastal@example.com' }
        },
        'listing-4': {
            _id: 'listing-4',
            title: '3BR Apartment - Modern Complex',
            price: 320000,
            propertyType: 'Apartment',
            listingType: 'For Sale',
            district: 'South Tongu',
            town: 'Sogakope',
            bedrooms: 3,
            bathrooms: 2,
            size: 1500,
            sizeUnit: 'sqft',
            description: 'Newly built apartment in gated community with swimming pool.',
            status: 'Available',
            createdAt: '2024-12-25',
            coordinates: { lat: 6.0008, lng: 0.5972 },
            member: { _id: 'member-4', name: 'Tongu Homes', email: 'tongu@example.com' }
        },
        'listing-5': {
            _id: 'listing-5',
            title: 'Agricultural Land - Kpando',
            price: 75000,
            propertyType: 'Land',
            listingType: 'For Sale',
            district: 'Kpando Municipal',
            town: 'Kpando',
            size: 15,
            sizeUnit: 'acres',
            description: 'Fertile farmland with water access, perfect for agriculture.',
            status: 'Available',
            createdAt: '2024-11-20',
            coordinates: { lat: 6.9947, lng: 0.2906 },
            member: { _id: 'member-5', name: 'Kpando Farms', email: 'kpando@example.com' }
        },
        'listing-6': {
            _id: 'listing-6',
            title: '2BR Furnished Apartment for Rent',
            price: 2500,
            propertyType: 'Apartment',
            listingType: 'For Rent',
            district: 'Akatsi South',
            town: 'Akatsi',
            bedrooms: 2,
            bathrooms: 1,
            size: 1000,
            sizeUnit: 'sqft',
            description: 'Fully furnished apartment, utilities included.',
            status: 'Available',
            createdAt: '2025-01-01',
            coordinates: { lat: 6.1280, lng: 0.8005 },
            member: { _id: 'member-6', name: 'Premium Estates', email: 'premium@example.com' }
        }
    };

    useEffect(() => {
        document.title = 'Property Details | VRARED MLS';
        fetchListing();
    }, [id]);

    const fetchListing = async () => {
        if (!id) return;

        // For local development, use mock data
        if (window.location.hostname === 'localhost') {
            const mockListing = mockListings[id];

            // Set history data if it's listing-1
            if (id === 'listing-1') {
                // We'll rely on the hardcoded component props for now or can set state here if needed
                // But primarily we just need the listing data to verify the page loads
            }

            if (mockListing) {
                setListing(mockListing);
            } else {
                setListing({
                    _id: id,
                    title: 'Property Not Found (Mock)',
                    description: 'Could not find details for this mock ID.',
                    propertyType: 'Unknown',
                    listingType: 'Unknown',
                    status: 'Unknown',
                    price: 0,
                    district: 'Unknown',
                    createdAt: new Date().toISOString()
                });
            }
            setIsLoading(false);
            return;
        }

        try {
            const query = `*[_type == "propertyListing" && _id == $id][0]{
                _id,
                title,
                description,
                propertyType,
                listingType,
                status,
                price,
                originalPrice,
                soldPrice,
                soldDate,
                commissionRate,
                district,
                town,
                address,
                coordinates,
                size,
                sizeUnit,
                bedrooms,
                bathrooms,
                yearBuilt,
                images,
                features,
                virtualTourUrl,
                privateRemarks,
                showingInstructions,
                lockboxInfo,
                floorPlans[]{
                    ...,
                    asset->{
                        url,
                        mimeType,
                        originalFilename
                    }
                },
                views,
                createdAt,
                updatedAt,
                member->{
                    _id,
                    name,
                    logo,
                    phoneNumbers,
                    email,
                    whatsapp
                }
            }`;

            const result = await client.fetch(query, { id });
            setListing(result);

            // Fetch Price History
            const priceHistoryQuery = `*[_type == "priceHistory" && listing._ref == $id] | order(changeDate desc) {
                _id,
                previousPrice,
                newPrice,
                changeAmount,
                changePercentage,
                changeDate,
                changedBy->{name},
                reason,
                notes
            }`;
            const priceHistoryResult = await client.fetch(priceHistoryQuery, { id });
            setPriceHistory(priceHistoryResult || []);

            // Fetch Status History
            const statusHistoryQuery = `*[_type == "statusHistory" && listing._ref == $id] | order(changeDate desc) {
                _id,
                previousStatus,
                newStatus,
                changeDate,
                changedBy->{name},
                daysInPreviousStatus,
                notes
            }`;
            const statusHistoryResult = await client.fetch(statusHistoryQuery, { id });
            setStatusHistory(statusHistoryResult || []);

        } catch (error) {
            console.error('Error fetching listing:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('en-GH', {
            style: 'currency',
            currency: 'GHS',
            minimumFractionDigits: 0
        }).format(price);
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Available': return 'bg-green-500';
            case 'Under Offer': return 'bg-yellow-500';
            case 'Sold': return 'bg-red-500';
            case 'Pending': return 'bg-orange-500';
            default: return 'bg-gray-500';
        }
    };

    const nextImage = () => {
        if (listing?.images) {
            setCurrentImageIndex((prev) => (prev + 1) % listing.images!.length);
        }
    };

    const prevImage = () => {
        if (listing?.images) {
            setCurrentImageIndex((prev) => (prev - 1 + listing.images!.length) % listing.images!.length);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-gold-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading property details...</p>
                </div>
            </div>
        );
    }

    if (!listing) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="text-center">
                    <Building2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-navy-900 mb-2">Property Not Found</h2>
                    <p className="text-gray-600 mb-6">The property you're looking for doesn't exist or has been removed.</p>
                    <Link to="/listings" className="text-gold-600 hover:text-gold-700">
                        ← Back to Listings
                    </Link>
                </div>
            </div>
        );
    }

    const isOwner = user?.memberId === listing.member?._id;

    // Get mock history data based on listing ID for demo purposes ONLY on localhost
    let historyData: any = { history: { priceHistory: [], statusHistory: [] }, metrics: {} };

    if (window.location.hostname === 'localhost') {
        historyData = mockPropertyHistoryData.example1;
        if (listing._id.includes('2') || listing._id.includes('5') || listing._id.includes('Price Increase')) {
            historyData = mockPropertyHistoryData.example2;
        } else if (listing._id.includes('3') || listing._id.includes('4') || listing._id.includes('Stable')) {
            historyData = mockPropertyHistoryData.example3;
        }
    }

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Header */}
            <div className="bg-white border-b border-gray-200 sticky top-0 z-40">
                <div className="container mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        <button
                            onClick={() => navigate(-1)}
                            className="flex items-center gap-2 text-gray-600 hover:text-navy-900"
                        >
                            <ArrowLeft className="w-5 h-5" />
                            <span>Back</span>
                        </button>

                        <div className="flex items-center gap-3">
                            <button className="p-2 hover:bg-gray-100 rounded-lg" title="Share">
                                <Share2 className="w-5 h-5 text-gray-600" />
                            </button>
                            <button className="p-2 hover:bg-gray-100 rounded-lg" title="Save">
                                <Heart className="w-5 h-5 text-gray-600" />
                            </button>
                            {isOwner && (
                                <Link
                                    to={`/listings/${listing._id}/edit`}
                                    className="flex items-center gap-2 px-4 py-2 bg-gold-500 text-navy-950 font-semibold rounded-lg hover:bg-gold-400"
                                >
                                    <Edit className="w-4 h-4" />
                                    Edit
                                </Link>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-6 py-8">
                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Image Gallery */}
                        <div className="bg-gradient-to-br from-navy-900 to-navy-800 rounded-2xl overflow-hidden aspect-video relative">
                            {listing.images && listing.images.length > 0 ? (
                                <>
                                    <img
                                        src={`${urlFor(listing.images[currentImageIndex])}?w=1200`}
                                        alt={listing.title}
                                        className="w-full h-full object-cover"
                                    />
                                    {listing.images.length > 1 && (
                                        <>
                                            <button
                                                onClick={prevImage}
                                                className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-black/50 hover:bg-black/70 rounded-full text-white"
                                            >
                                                <ChevronLeft className="w-6 h-6" />
                                            </button>
                                            <button
                                                onClick={nextImage}
                                                className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-black/50 hover:bg-black/70 rounded-full text-white"
                                            >
                                                <ChevronRight className="w-6 h-6" />
                                            </button>
                                            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                                                {listing.images.map((_, idx) => (
                                                    <button
                                                        key={idx}
                                                        onClick={() => setCurrentImageIndex(idx)}
                                                        className={`w-2 h-2 rounded-full ${idx === currentImageIndex ? 'bg-white' : 'bg-white/50'}`}
                                                    />
                                                ))}
                                            </div>
                                        </>
                                    )}
                                </>
                            ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                    <Building2 className="w-24 h-24 text-gray-400" />
                                </div>
                            )}

                            {/* Status Badge */}
                            <div className="absolute top-4 left-4">
                                <span className={`px-3 py-1 text-sm font-bold text-white rounded-full ${getStatusColor(listing.status)}`}>
                                    {listing.status}
                                </span>
                            </div>
                        </div>

                        {/* Property Info */}
                        <div className="bg-white rounded-2xl p-6 border border-gray-100">
                            <div className="flex items-start justify-between mb-4">
                                <div>
                                    <h1 className="font-serif text-2xl font-bold text-navy-900 mb-2">
                                        {listing.title}
                                    </h1>
                                    <p className="flex items-center gap-2 text-gray-600">
                                        <MapPin className="w-4 h-4" />
                                        {listing.address || `${listing.town || ''} ${listing.district}`}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <div className="text-2xl font-bold text-gold-600">
                                        {formatPrice(listing.price)}
                                    </div>
                                    {listing.listingType === 'For Rent' && (
                                        <span className="text-sm text-gray-500">/month</span>
                                    )}
                                </div>
                            </div>

                            {/* Quick Stats */}
                            <div className="flex flex-wrap gap-4 py-4 border-y border-gray-100">
                                <div className="flex items-center gap-2 text-gray-600">
                                    <Building2 className="w-5 h-5" />
                                    <span>{listing.propertyType}</span>
                                </div>
                                {listing.bedrooms && (
                                    <div className="flex items-center gap-2 text-gray-600">
                                        <Bed className="w-5 h-5" />
                                        <span>{listing.bedrooms} Bedrooms</span>
                                    </div>
                                )}
                                {listing.bathrooms && (
                                    <div className="flex items-center gap-2 text-gray-600">
                                        <Bath className="w-5 h-5" />
                                        <span>{listing.bathrooms} Bathrooms</span>
                                    </div>
                                )}
                                {listing.size && (
                                    <div className="flex items-center gap-2 text-gray-600">
                                        <Maximize className="w-5 h-5" />
                                        <span>{listing.size} {listing.sizeUnit}</span>
                                    </div>
                                )}
                                <div className="flex items-center gap-2 text-gray-600">
                                    <Eye className="w-5 h-5" />
                                    <span>{listing.views || 0} views</span>
                                </div>
                            </div>

                            {/* Description */}
                            <div className="mt-6">
                                <h2 className="font-semibold text-navy-900 mb-3">Description</h2>
                                <p className="text-gray-600 leading-relaxed whitespace-pre-line">
                                    {listing.description}
                                </p>
                            </div>

                            {/* Features */}
                            {listing.features && listing.features.length > 0 && (
                                <div className="mt-6">
                                    <h2 className="font-semibold text-navy-900 mb-3">Features & Amenities</h2>
                                    <div className="flex flex-wrap gap-2">
                                        {listing.features.map((feature, idx) => (
                                            <span
                                                key={idx}
                                                className="px-3 py-1 bg-gold-50 text-gold-700 rounded-full text-sm"
                                            >
                                                {feature}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Days on Market & Key Metrics Card */}
                        <div className="bg-gradient-to-r from-navy-900 to-navy-800 rounded-2xl p-6 text-white">
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <div className="text-center">
                                    <div className="flex items-center justify-center w-12 h-12 mx-auto mb-2 bg-white/10 rounded-xl">
                                        <Clock className="w-6 h-6 text-gold-400" />
                                    </div>
                                    <div className="text-2xl font-bold text-gold-400">
                                        {calculateDaysOnMarket(listing.createdAt)}
                                    </div>
                                    <div className="text-xs text-gray-300">Days on Market</div>
                                </div>
                                <div className="text-center">
                                    <div className="flex items-center justify-center w-12 h-12 mx-auto mb-2 bg-white/10 rounded-xl">
                                        <Eye className="w-6 h-6 text-gold-400" />
                                    </div>
                                    <div className="text-2xl font-bold text-gold-400">
                                        {listing.views || 0}
                                    </div>
                                    <div className="text-xs text-gray-300">Total Views</div>
                                </div>
                                <div className="text-center">
                                    <div className="flex items-center justify-center w-12 h-12 mx-auto mb-2 bg-white/10 rounded-xl">
                                        <DollarSign className="w-6 h-6 text-gold-400" />
                                    </div>
                                    <div className="text-2xl font-bold text-gold-400">
                                        {listing.originalPrice && listing.originalPrice !== listing.price
                                            ? `${((listing.price - listing.originalPrice) / listing.originalPrice * 100).toFixed(0)}%`
                                            : '0%'
                                        }
                                    </div>
                                    <div className="text-xs text-gray-300">Price Change</div>
                                </div>
                                <div className="text-center">
                                    <div className="flex items-center justify-center w-12 h-12 mx-auto mb-2 bg-white/10 rounded-xl">
                                        <Activity className="w-6 h-6 text-gold-400" />
                                    </div>
                                    <div className="text-2xl font-bold text-gold-400">
                                        {priceHistory.length + statusHistory.length}
                                    </div>
                                    <div className="text-xs text-gray-300">History Events</div>
                                </div>
                            </div>
                        </div>

                        {/* Price History Section */}
                        {(priceHistory.length > 0 || (listing.originalPrice && listing.originalPrice !== listing.price)) && (
                            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                                <button
                                    onClick={() => setShowPriceHistory(!showPriceHistory)}
                                    className="w-full flex items-center justify-between p-6 hover:bg-gray-50 transition-colors"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                                            <TrendingUp className="w-5 h-5 text-green-600" />
                                        </div>
                                        <div className="text-left">
                                            <h2 className="font-semibold text-navy-900">Price History</h2>
                                            <p className="text-sm text-gray-500">
                                                {priceHistory.length} price change{priceHistory.length !== 1 ? 's' : ''} recorded
                                            </p>
                                        </div>
                                    </div>
                                    {showPriceHistory ? (
                                        <ChevronUp className="w-5 h-5 text-gray-400" />
                                    ) : (
                                        <ChevronDown className="w-5 h-5 text-gray-400" />
                                    )}
                                </button>

                                {showPriceHistory && (
                                    <div className="px-6 pb-6 border-t border-gray-100">
                                        <div className="mt-4 space-y-4">
                                            {/* Current Price */}
                                            <div className="flex items-start gap-4">
                                                <div className="w-3 h-3 mt-2 bg-green-500 rounded-full ring-4 ring-green-100" />
                                                <div className="flex-1">
                                                    <div className="flex items-center justify-between">
                                                        <span className="font-semibold text-navy-900">Current Price</span>
                                                        <span className="font-bold text-green-600">{formatPrice(listing.price)}</span>
                                                    </div>
                                                    <p className="text-sm text-gray-500">Now</p>
                                                </div>
                                            </div>

                                            {/* Price History Items */}
                                            {priceHistory.map((record) => (
                                                <div key={record._id} className="flex items-start gap-4">
                                                    <div className={`w-3 h-3 mt-2 rounded-full ring-4 ${(record.changeAmount || 0) < 0
                                                        ? 'bg-red-500 ring-red-100'
                                                        : 'bg-blue-500 ring-blue-100'
                                                        }`} />
                                                    <div className="flex-1">
                                                        <div className="flex items-center justify-between">
                                                            <span className="font-medium text-navy-900">
                                                                {record.previousPrice ? formatPrice(record.previousPrice) : 'Unknown'} → {formatPrice(record.newPrice)}
                                                            </span>
                                                            <span className={`text-sm font-semibold ${(record.changeAmount || 0) < 0 ? 'text-red-600' : 'text-blue-600'
                                                                }`}>
                                                                {formatPriceChange(record.changeAmount || 0, record.changePercentage || 0)}
                                                            </span>
                                                        </div>
                                                        <div className="flex items-center gap-2 text-sm text-gray-500">
                                                            <span>{new Date(record.changeDate).toLocaleDateString()}</span>
                                                            {record.reason && (
                                                                <>
                                                                    <span>•</span>
                                                                    <span>{record.reason}</span>
                                                                </>
                                                            )}
                                                            {record.changedBy?.name && (
                                                                <>
                                                                    <span>•</span>
                                                                    <span>by {record.changedBy.name}</span>
                                                                </>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}

                                            {/* Original Listing */}
                                            {listing.originalPrice && (
                                                <div className="flex items-start gap-4">
                                                    <div className="w-3 h-3 mt-2 bg-gray-400 rounded-full ring-4 ring-gray-100" />
                                                    <div className="flex-1">
                                                        <div className="flex items-center justify-between">
                                                            <span className="font-medium text-gray-600">Original Listing Price</span>
                                                            <span className="font-semibold text-gray-600">{formatPrice(listing.originalPrice)}</span>
                                                        </div>
                                                        <p className="text-sm text-gray-500">
                                                            {new Date(listing.createdAt).toLocaleDateString()}
                                                        </p>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Status History Section */}
                        {statusHistory.length > 0 && (
                            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                                <button
                                    onClick={() => setShowStatusHistory(!showStatusHistory)}
                                    className="w-full flex items-center justify-between p-6 hover:bg-gray-50 transition-colors"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                                            <History className="w-5 h-5 text-purple-600" />
                                        </div>
                                        <div className="text-left">
                                            <h2 className="font-semibold text-navy-900">Status History</h2>
                                            <p className="text-sm text-gray-500">
                                                {statusHistory.length} status change{statusHistory.length !== 1 ? 's' : ''} recorded
                                            </p>
                                        </div>
                                    </div>
                                    {showStatusHistory ? (
                                        <ChevronUp className="w-5 h-5 text-gray-400" />
                                    ) : (
                                        <ChevronDown className="w-5 h-5 text-gray-400" />
                                    )}
                                </button>

                                {showStatusHistory && (
                                    <div className="px-6 pb-6 border-t border-gray-100">
                                        <div className="mt-4 space-y-4">
                                            {/* Current Status */}
                                            <div className="flex items-start gap-4">
                                                <div className={`w-3 h-3 mt-2 rounded-full ring-4 ${getStatusColor(listing.status)} ring-opacity-30`}
                                                    style={{ boxShadow: '0 0 0 4px rgba(0,0,0,0.1)' }} />
                                                <div className="flex-1">
                                                    <div className="flex items-center justify-between">
                                                        <span className="font-semibold text-navy-900">Current Status</span>
                                                        <span className={`px-2 py-1 text-xs font-bold rounded-full text-white ${getStatusColor(listing.status)}`}>
                                                            {listing.status}
                                                        </span>
                                                    </div>
                                                    <p className="text-sm text-gray-500">Now</p>
                                                </div>
                                            </div>

                                            {/* Status History Items */}
                                            {statusHistory.map((record) => (
                                                <div key={record._id} className="flex items-start gap-4">
                                                    <div className="w-3 h-3 mt-2 bg-gray-300 rounded-full ring-4 ring-gray-100" />
                                                    <div className="flex-1">
                                                        <div className="flex items-center justify-between">
                                                            <span className="font-medium text-navy-900">
                                                                {record.previousStatus || 'Created'} → {record.newStatus}
                                                            </span>
                                                            {record.daysInPreviousStatus && (
                                                                <span className="text-xs text-gray-500">
                                                                    {record.daysInPreviousStatus} days
                                                                </span>
                                                            )}
                                                        </div>
                                                        <div className="flex items-center gap-2 text-sm text-gray-500">
                                                            <span>{new Date(record.changeDate).toLocaleDateString()}</span>
                                                            {record.changedBy?.name && (
                                                                <>
                                                                    <span>•</span>
                                                                    <span>by {record.changedBy.name}</span>
                                                                </>
                                                            )}
                                                        </div>
                                                        {record.notes && (
                                                            <p className="text-sm text-gray-600 mt-1 italic">"{record.notes}"</p>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Complete Property History & Market Analysis */}
                        <div className="bg-white rounded-2xl border border-gray-100 p-6">
                            <div className="mb-6">
                                <h2 className="text-xl font-semibold text-navy-900 mb-2">
                                    Complete Property History & Market Analysis
                                </h2>
                                <p className="text-gray-600 text-sm">
                                    Detailed price history, market metrics, and listing timeline
                                </p>
                            </div>
                            <PropertyHistoryTimeline
                                history={historyData.history as any}
                                metrics={historyData.metrics as any}
                            />
                        </div>

                        {/* Agent-Only Information */}
                        {(listing.privateRemarks || listing.showingInstructions || listing.lockboxInfo || listing.commissionRate) && (
                            <div className="bg-amber-50 rounded-2xl border border-amber-200 overflow-hidden">
                                <button
                                    onClick={() => setShowAgentInfo(!showAgentInfo)}
                                    className="w-full flex items-center justify-between p-6 hover:bg-amber-100/50 transition-colors"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-amber-200 rounded-xl flex items-center justify-center">
                                            <Lock className="w-5 h-5 text-amber-700" />
                                        </div>
                                        <div className="text-left">
                                            <h2 className="font-semibold text-amber-900">Agent-Only Information</h2>
                                            <p className="text-sm text-amber-700">
                                                Private remarks, showing instructions & more
                                            </p>
                                        </div>
                                    </div>
                                    {showAgentInfo ? (
                                        <ChevronUp className="w-5 h-5 text-amber-600" />
                                    ) : (
                                        <ChevronDown className="w-5 h-5 text-amber-600" />
                                    )}
                                </button>

                                {showAgentInfo && (
                                    <div className="px-6 pb-6 border-t border-amber-200">
                                        <div className="mt-4 space-y-4">
                                            {listing.commissionRate && (
                                                <div className="p-4 bg-white rounded-xl border border-amber-200">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <DollarSign className="w-4 h-4 text-amber-600" />
                                                        <span className="font-semibold text-amber-900">Commission Rate</span>
                                                    </div>
                                                    <p className="text-lg font-bold text-amber-700">{listing.commissionRate}%</p>
                                                </div>
                                            )}

                                            {listing.privateRemarks && (
                                                <div className="p-4 bg-white rounded-xl border border-amber-200">
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <MessageSquare className="w-4 h-4 text-amber-600" />
                                                        <span className="font-semibold text-amber-900">Private Remarks</span>
                                                    </div>
                                                    <p className="text-gray-700 whitespace-pre-line">{listing.privateRemarks}</p>
                                                </div>
                                            )}

                                            {listing.showingInstructions && (
                                                <div className="p-4 bg-white rounded-xl border border-amber-200">
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <Calendar className="w-4 h-4 text-amber-600" />
                                                        <span className="font-semibold text-amber-900">Showing Instructions</span>
                                                    </div>
                                                    <p className="text-gray-700 whitespace-pre-line">{listing.showingInstructions}</p>
                                                </div>
                                            )}

                                            {listing.lockboxInfo && (
                                                <div className="p-4 bg-white rounded-xl border border-amber-200">
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <Key className="w-4 h-4 text-amber-600" />
                                                        <span className="font-semibold text-amber-900">Lockbox Information</span>
                                                    </div>
                                                    <p className="text-gray-700">{listing.lockboxInfo}</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Floor Plans */}
                        {listing.floorPlans && listing.floorPlans.length > 0 && (
                            <div className="bg-white rounded-2xl p-6 border border-gray-100">
                                <h2 className="font-semibold text-navy-900 mb-4">Floor Plans</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {listing.floorPlans.map((plan, idx) => {
                                        const isPdf = plan.asset?.mimeType === 'application/pdf';
                                        return (
                                            <a
                                                key={idx}
                                                href={plan.asset?.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="block border border-gray-200 rounded-xl overflow-hidden hover:border-gold-400 transition-colors group"
                                            >
                                                <div className="h-48 bg-gray-50 flex items-center justify-center p-4">
                                                    {isPdf ? (
                                                        <FileText className="w-16 h-16 text-gray-400 group-hover:text-gold-500 transition-colors" />
                                                    ) : (
                                                        <img
                                                            src={plan.asset?.url}
                                                            alt={`Floor plan ${idx + 1}`}
                                                            className="h-full w-full object-contain"
                                                        />
                                                    )}
                                                </div>
                                                <div className="p-3 bg-gray-50 border-t border-gray-100">
                                                    <div className="flex items-center gap-2">
                                                        <FileText className="w-4 h-4 text-gray-500" />
                                                        <span className="text-sm font-medium text-gray-700 truncate">
                                                            {plan.asset?.originalFilename || `Floor Plan ${idx + 1}`}
                                                        </span>
                                                    </div>
                                                </div>
                                            </a>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* Map Location */}
                        {listing.coordinates && (
                            <div className="bg-white rounded-2xl p-6 border border-gray-100">
                                <h2 className="font-semibold text-navy-900 mb-4">Location</h2>
                                <div className="h-64 bg-gray-100 rounded-xl flex items-center justify-center">
                                    <div className="text-center">
                                        <MapPin className="w-12 h-12 text-gold-500 mx-auto mb-2" />
                                        <p className="text-gray-600">
                                            {listing.coordinates.lat.toFixed(4)}, {listing.coordinates.lng.toFixed(4)}
                                        </p>
                                        <a
                                            href={`https://www.google.com/maps?q=${listing.coordinates.lat},${listing.coordinates.lng}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-gold-600 hover:text-gold-700 text-sm mt-2 inline-block"
                                        >
                                            Open in Google Maps →
                                        </a>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Agent/Broker Card */}
                        <div className="bg-white rounded-2xl p-6 border border-gray-100 sticky top-24">
                            <h3 className="font-semibold text-navy-900 mb-4">Listed By</h3>

                            <div className="flex items-center gap-4 mb-6">
                                <div className="w-16 h-16 bg-gradient-to-br from-navy-900 to-navy-800 rounded-xl flex items-center justify-center">
                                    {listing.member?.logo ? (
                                        <img
                                            src={`${urlFor(listing.member.logo)}?w=64`}
                                            alt={listing.member.name}
                                            className="w-full h-full object-cover rounded-xl"
                                        />
                                    ) : (
                                        <Building2 className="w-8 h-8 text-gold-500" />
                                    )}
                                </div>
                                <div>
                                    <h4 className="font-semibold text-navy-900">
                                        {listing.member?.name || 'VRARED Member'}
                                    </h4>
                                    <p className="text-sm text-gray-500">Verified Member</p>
                                </div>
                            </div>

                            {/* Contact Buttons */}
                            <div className="space-y-3">
                                <button
                                    onClick={handleRequestShowing}
                                    className="flex items-center justify-center gap-2 w-full py-3 bg-navy-900 text-white font-semibold rounded-lg hover:bg-navy-800 transition-colors"
                                >
                                    <Calendar className="w-5 h-5" />
                                    Request Showing
                                </button>
                                {listing.member?.phoneNumbers?.[0] && (
                                    <a
                                        href={`tel:${listing.member.phoneNumbers[0]}`}
                                        className="flex items-center justify-center gap-2 w-full py-3 bg-gold-500 text-navy-950 font-semibold rounded-lg hover:bg-gold-400 transition-colors"
                                    >
                                        <Phone className="w-5 h-5" />
                                        Call Now
                                    </a>
                                )}

                                {listing.member?.whatsapp && (
                                    <a
                                        href={`https://wa.me/${listing.member.whatsapp.replace(/\D/g, '')}?text=Hi, I'm interested in your listing: ${listing.title}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center justify-center gap-2 w-full py-3 bg-green-500 text-white font-semibold rounded-lg hover:bg-green-600 transition-colors"
                                    >
                                        <MessageSquare className="w-5 h-5" />
                                        WhatsApp
                                    </a>
                                )}

                                {listing.member?.email && (
                                    <a
                                        href={`mailto:${listing.member.email}?subject=Inquiry: ${listing.title}`}
                                        className="flex items-center justify-center gap-2 w-full py-3 border-2 border-navy-900 text-navy-900 font-semibold rounded-lg hover:bg-navy-50 transition-colors"
                                    >
                                        <Mail className="w-5 h-5" />
                                        Send Email
                                    </a>
                                )}
                            </div>

                            {/* Listing Info */}
                            <div className="mt-6 pt-6 border-t border-gray-100 text-sm text-gray-500 space-y-2">
                                <div className="flex items-center gap-2">
                                    <Calendar className="w-4 h-4" />
                                    <span>Listed on {new Date(listing.createdAt).toLocaleDateString()}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Eye className="w-4 h-4" />
                                    <span>{listing.views || 0} people viewed this</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            {/* Request Showing Modal */}
            {isShowingModalOpen && (
                <div className="fixed inset-0 bg-black/50 z-[2000] flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl max-w-md w-full p-6 animate-scale-in">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-xl font-serif font-bold text-navy-900">Request Showing</h3>
                            <button
                                onClick={() => setIsShowingModalOpen(false)}
                                className="p-1 text-gray-400 hover:text-gray-600 rounded"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Date
                                    </label>
                                    <input
                                        type="date"
                                        value={requestedDate}
                                        onChange={(e) => setRequestedDate(e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500"
                                        min={new Date().toISOString().split('T')[0]}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Time
                                    </label>
                                    <input
                                        type="time"
                                        value={requestedTime}
                                        onChange={(e) => setRequestedTime(e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Notes (Optional)
                                </label>
                                <textarea
                                    value={showingNote}
                                    onChange={(e) => setShowingNote(e.target.value)}
                                    placeholder="Any client requirements or questions?"
                                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 h-24 resize-none"
                                />
                            </div>

                            <button
                                onClick={submitShowingRequest}
                                disabled={isSubmittingShowing}
                                className="w-full py-3 bg-gold-500 text-navy-950 font-semibold rounded-lg hover:bg-gold-400 transition-colors disabled:opacity-50"
                            >
                                {isSubmittingShowing ? 'Sending Request...' : 'Send Request'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
