/**
 * Property History Types
 * Track price changes, status changes, and days on market
 */

export interface PriceHistory {
    _id: string;
    price: number;
    changeDate: string;
    changeType: 'Initial' | 'Increase' | 'Reduction' | 'Restored';
    previousPrice?: number;
    percentageChange?: number;
    reason?: string;
    changedBy?: {
        _id: string;
        name: string;
    };
}

export interface StatusHistory {
    _id: string;
    status: string;
    changeDate: string;
    previousStatus?: string;
    reason?: string;
    changedBy?: {
        _id: string;
        name: string;
    };
}

export interface PropertyHistory {
    priceHistory: PriceHistory[];
    statusHistory: StatusHistory[];
    daysOnMarket: number;
    firstListedDate: string;
    lastPriceChange?: string;
    totalPriceChanges: number;
    viewCount?: number;
    inquiryCount?: number;
}

export interface PropertyMetrics {
    currentPrice: number;
    originalPrice: number;
    lowestPrice: number;
    highestPrice: number;
    averagePrice: number;
    totalDaysListed: number;
    daysAtCurrentPrice: number;
    pricePerSqFt?: number;
    priceChangePercentage: number;
}
