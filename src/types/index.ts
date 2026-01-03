// Volta Region Districts
export const VOLTA_DISTRICTS = [
    'Adaklu',
    'Afadjato South',
    'Agortime-Ziope',
    'Akatsi North',
    'Akatsi South',
    'Anloga',
    'Central Tongu',
    'Ho Municipal',
    'Ho West',
    'Hohoe Municipal',
    'Keta Municipal',
    'Ketu North',
    'Ketu South',
    'Kpando Municipal',
    'North Dayi',
    'North Tongu',
    'South Dayi',
    'South Tongu'
] as const;

export type VoltaDistrict = typeof VOLTA_DISTRICTS[number];

// Property Types
export const PROPERTY_TYPES = [
    'Land',
    'Residential',
    'Commercial',
    'Industrial',
    'Mixed-Use',
    'Agricultural'
] as const;

export type PropertyType = typeof PROPERTY_TYPES[number];

// Listing Types
export const LISTING_TYPES = [
    'For Sale',
    'For Rent',
    'Lease'
] as const;

export type ListingType = typeof LISTING_TYPES[number];

// Property Status - Updated with new statuses
export const PROPERTY_STATUS = [
    'Coming Soon',
    'Available',
    'Under Offer',
    'Contingent',
    'Pending',
    'Withdrawn',
    'Expired',
    'Sold',
    'Rented',
    'Off Market'
] as const;

export type PropertyStatus = typeof PROPERTY_STATUS[number];

// Status categories for filtering
export const ACTIVE_STATUSES: PropertyStatus[] = ['Coming Soon', 'Available'];
export const UNDER_CONTRACT_STATUSES: PropertyStatus[] = ['Under Offer', 'Contingent', 'Pending'];
export const CLOSED_STATUSES: PropertyStatus[] = ['Sold', 'Rented'];
export const INACTIVE_STATUSES: PropertyStatus[] = ['Withdrawn', 'Expired', 'Off Market'];

// Member Categories
export const MEMBER_CATEGORIES = [
    'Developer',
    'Broker',
    'Agent',
    'Developer-Broker',
    'MLS Admin'
] as const;

export type MemberCategory = typeof MEMBER_CATEGORIES[number];

// Property Features
export const PROPERTY_FEATURES = [
    'Swimming Pool',
    'Garden',
    'Garage',
    'Security',
    'Furnished',
    'Air Conditioning',
    'Solar Power',
    'Borehole',
    'Fence/Wall',
    'Tiled',
    'Store Room',
    'Boys Quarters',
    'Gym',
    'Rooftop',
    'Balcony',
    'Parking',
    'CCTV',
    'Generator'
] as const;

export type PropertyFeature = typeof PROPERTY_FEATURES[number];

// Price Change Reasons
export const PRICE_CHANGE_REASONS = [
    'Market Adjustment',
    'Seller Request',
    'No Interest',
    'Comparable Sales',
    'Appraisal',
    'Price Correction',
    'Other'
] as const;

export type PriceChangeReason = typeof PRICE_CHANGE_REASONS[number];

// Member type (from Sanity)
export type Member = {
    _id: string;
    name: string;
    category: MemberCategory;
    status: 'Verified' | 'Pending';
    district: string;
    description?: string;
    contact?: string;
    email?: string;
    website?: string;
    phoneNumbers?: string[];
    whatsapp?: string;
    logo?: any;
}

// Helper function to check if member can list properties publicly
export function canListProperties(category: MemberCategory): boolean {
    return category === 'Broker' || category === 'Agent' || category === 'Developer-Broker';
}

// Helper function to check if member can create projects
export function canCreateProjects(category: MemberCategory): boolean {
    return category === 'Developer' || category === 'Developer-Broker';
}

// MLS Member Credentials
export type MLSCredentials = {
    _id: string;
    _type: 'mlsCredentials';
    member: {
        _ref: string;
        _type: 'reference';
    };
    email: string;
    passwordHash: string;
    isActive: boolean;
    createdAt: string;
    lastLogin?: string;
}

// Property Listing - Updated with Phase 1 fields
export type PropertyListing = {
    _id?: string;
    _type: 'propertyListing';
    title: string;
    slug?: {
        _type: 'slug';
        current: string;
    };
    description: string;
    propertyType: PropertyType;
    listingType: ListingType;
    status: PropertyStatus;

    // Pricing & Commission
    price: number;
    originalPrice?: number;
    priceNegotiable?: boolean;
    soldPrice?: number;
    soldDate?: string;
    commissionRate?: number;

    // Location
    district: VoltaDistrict;
    town?: string;
    address?: string;
    landmark?: string;
    coordinates?: {
        lat: number;
        lng: number;
    };

    // Property Details
    size?: number;
    sizeUnit?: 'sqft' | 'sqm' | 'acres' | 'plots';
    bedrooms?: number;
    bathrooms?: number;
    yearBuilt?: number;
    features?: string[];

    // Media
    images?: {
        _type: 'image';
        asset: {
            _ref: string;
            _type: 'reference';
        };
        caption?: string;
    }[];
    floorPlans?: {
        _type: 'image' | 'file';
        asset: {
            _ref: string;
            _type: 'reference';
        };
        label?: string;
    }[];
    videoUrl?: string;
    virtualTourUrl?: string;

    // Agent Info (MLS only)
    privateRemarks?: string;
    showingInstructions?: string;
    lockboxInfo?: string;

    // Documentation
    hasTitle?: boolean;
    hasSurvey?: boolean;
    hasIndenture?: boolean;

    // Member/Owner
    member: {
        _ref: string;
        _type: 'reference';
    };

    // Project reference
    project?: {
        _ref: string;
        _type: 'reference';
    };

    // Metadata
    isFeatured?: boolean;
    views?: number;
    inquiries?: number;
    expirationDate?: string;
    createdAt: string;
    updatedAt?: string;
    publishedAt?: string;
}

// Price History
export type PriceHistory = {
    _id: string;
    _type: 'priceHistory';
    listing: {
        _ref: string;
        _type: 'reference';
    };
    previousPrice: number;
    newPrice: number;
    changeAmount?: number;
    changePercentage?: number;
    changeDate: string;
    changedBy?: {
        _ref: string;
        _type: 'reference';
    };
    reason?: PriceChangeReason;
    notes?: string;
}

// Status History
export type StatusHistory = {
    _id: string;
    _type: 'statusHistory';
    listing: {
        _ref: string;
        _type: 'reference';
    };
    previousStatus?: PropertyStatus;
    newStatus: PropertyStatus;
    changeDate: string;
    changedBy?: {
        _ref: string;
        _type: 'reference';
    };
    daysInPreviousStatus?: number;
    notes?: string;
}

// Audit Log
export type AuditLogAction = 'create' | 'update' | 'delete' | 'view' | 'login' | 'logout' | 'status_change' | 'price_change' | 'publish' | 'unpublish';

export type AuditLog = {
    _id: string;
    _type: 'auditLog';
    entityType: 'propertyListing' | 'project' | 'member' | 'propertyInquiry';
    entityId: string;
    entityTitle?: string;
    action: AuditLogAction;
    field?: string;
    oldValue?: string;
    newValue?: string;
    performedBy?: {
        _ref: string;
        _type: 'reference';
    };
    performedByName?: string;
    performedAt: string;
    ipAddress?: string;
    userAgent?: string;
    metadata?: {
        sessionId?: string;
        source?: string;
        notes?: string;
    };
}

// Property Inquiry
export type PropertyInquiry = {
    _id: string;
    _type: 'propertyInquiry';
    property: {
        _ref: string;
        _type: 'reference';
    };
    name: string;
    email: string;
    phone: string;
    message: string;
    createdAt: string;
    isRead: boolean;
}

// Dashboard Stats
export type DashboardStats = {
    totalListings: number;
    activeListings: number;
    totalViews: number;
    totalInquiries: number;
    recentInquiries: PropertyInquiry[];
}

// Project Types
export const PROJECT_TYPES = [
    'Residential Estate',
    'Commercial Complex',
    'Mixed-Use Development',
    'Industrial Park',
    'Land Subdivision',
    'Apartment Building'
] as const;

export type ProjectType = typeof PROJECT_TYPES[number];

export const PROJECT_STATUS = [
    'Planning',
    'Under Construction',
    'Ready for Sale',
    'Sold Out'
] as const;

export type ProjectStatus = typeof PROJECT_STATUS[number];

// Project Type (using type instead of interface for better module resolution)
export type Project = {
    _id: string;
    _type: 'project';
    title: string;
    slug?: {
        _type: 'slug';
        current: string;
    };
    developer: {
        _ref: string;
        _type: 'reference';
    } | {
        _id: string;
        name: string;
        logo?: any;
    };
    description?: string;
    projectType: ProjectType;
    status: ProjectStatus;
    district: VoltaDistrict;
    town?: string;
    address?: string;
    totalUnits?: number;
    availableUnits?: number;
    priceRange?: {
        min: number;
        max: number;
    };
    images?: any[];
    brochure?: any;
    features?: string[];
    coordinates?: {
        lat: number;
        lng: number;
    };
    assignmentType: 'exclusive' | 'open';
    assignedAgents?: {
        _ref: string;
        _type: 'reference';
    }[];
    commissionRate?: number;
    createdAt: string;
}

// Auth Context Types
export type AuthUser = {
    memberId: string;
    memberName: string;
    memberEmail: string;
    memberLogo?: string;
    memberCategory: MemberCategory;
}

export type AuthContextType = {
    user: AuthUser | null;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<boolean>;
    logout: () => void;
    debugLogin?: (role: string) => boolean;
    isAuthenticated: boolean;
}

// Utility function to calculate Days on Market
export function calculateDaysOnMarket(createdAt: string): number {
    const created = new Date(createdAt);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - created.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
}

// Utility function to get status badge color
export function getStatusColor(status: PropertyStatus): string {
    switch (status) {
        case 'Coming Soon':
            return 'bg-purple-100 text-purple-800';
        case 'Available':
            return 'bg-green-100 text-green-800';
        case 'Under Offer':
            return 'bg-yellow-100 text-yellow-800';
        case 'Contingent':
            return 'bg-orange-100 text-orange-800';
        case 'Pending':
            return 'bg-blue-100 text-blue-800';
        case 'Withdrawn':
            return 'bg-gray-100 text-gray-800';
        case 'Expired':
            return 'bg-red-100 text-red-800';
        case 'Sold':
            return 'bg-emerald-100 text-emerald-800';
        case 'Rented':
            return 'bg-teal-100 text-teal-800';
        case 'Off Market':
            return 'bg-slate-100 text-slate-800';
        default:
            return 'bg-gray-100 text-gray-800';
    }
}

// Check if listing is active (can receive offers)
export function isListingActive(status: PropertyStatus): boolean {
    return ACTIVE_STATUSES.includes(status);
}

// Check if listing is under contract
export function isListingUnderContract(status: PropertyStatus): boolean {
    return UNDER_CONTRACT_STATUSES.includes(status);
}

// Check if listing is closed
export function isListingClosed(status: PropertyStatus): boolean {
    return CLOSED_STATUSES.includes(status);
}
