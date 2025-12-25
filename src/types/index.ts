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

// Property Status
export const PROPERTY_STATUS = [
    'Available',
    'Under Offer',
    'Sold',
    'Rented',
    'Off Market'
] as const;

export type PropertyStatus = typeof PROPERTY_STATUS[number];

// Member interface (from Sanity)
export interface Member {
    _id: string;
    name: string;
    category: 'Developer' | 'Broker' | 'Agent';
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

// MLS Member Credentials
export interface MLSCredentials {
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

// Property Listing
export interface PropertyListing {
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
    price: number;
    priceNegotiable?: boolean;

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
    videoUrl?: string;

    // Documentation
    hasTitle?: boolean;
    hasSurvey?: boolean;
    hasIndenture?: boolean;

    // Member/Owner
    member: {
        _ref: string;
        _type: 'reference';
    };

    // Metadata
    isFeatured?: boolean;
    views?: number;
    inquiries?: number;
    createdAt: string;
    updatedAt?: string;
    publishedAt?: string;
}

// Property Inquiry
export interface PropertyInquiry {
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
export interface DashboardStats {
    totalListings: number;
    activeListings: number;
    totalViews: number;
    totalInquiries: number;
    recentInquiries: PropertyInquiry[];
}

// Auth Context Types
export interface AuthUser {
    memberId: string;
    memberName: string;
    memberEmail: string;
    memberLogo?: string;
    memberCategory: string;
}

export interface AuthContextType {
    user: AuthUser | null;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<boolean>;
    logout: () => void;
    isAuthenticated: boolean;
}
