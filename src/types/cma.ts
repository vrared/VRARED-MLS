export interface Adjustment {
    id: string;
    description: string;
    amount: number; // Positive or negative value
    category: 'Location' | 'Size' | 'Condition' | 'Amenities' | 'Other';
}

export interface ComparableProperty {
    id: string;
    listingId: string;
    address: string;
    price: number;
    soldDate?: string; // If sold
    status: 'Active' | 'Sold' | 'Pending';
    bedrooms: number;
    bathrooms: number;
    size: number;
    sizeUnit: string;
    pricePerSqFt: number;
    distance: number; // Distance from subject property in km/miles
    image: string;
    adjustments: Adjustment[];
    netAdjustment: number;
    adjustedPrice: number;
}

export interface SubjectProperty {
    id: string; // Listing ID or new ID
    address: string;
    bedrooms: number;
    bathrooms: number;
    size: number;
    sizeUnit: string;
    propertyType: string;
    condition: 'Excellent' | 'Good' | 'Fair' | 'Poor';
    image?: string;
    location: {
        lat: number;
        lng: number;
    };
}

export interface CMAReportData {
    id: string;
    title: string;
    createdAt: string;
    createdBy: {
        name: string;
        company: string;
        email: string;
        phone: string;
    };
    clientName: string;
    subjectProperty: SubjectProperty;
    comparables: ComparableProperty[];

    // Analysis
    marketAnalysis: {
        averagePrice: number;
        averagePricePerSqFt: number;
        averageDaysOnMarket: number;
        lowestPrice: number;
        highestPrice: number;
        totalComparables: number;
    };

    // Recommendation
    valuation: {
        suggestedListPrice: number;
        lowRange: number;
        highRange: number;
        confidenceScore: number; // 1-100
        reasoning: string;
    };
}
