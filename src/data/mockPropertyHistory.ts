import type { PropertyHistory, PropertyMetrics } from '../types/propertyHistory';

/**
 * Mock Property History Data
 * Realistic price changes and market behavior
 */

export const mockPropertyHistory: PropertyHistory = {
    priceHistory: [
        {
            _id: 'ph-1',
            price: 450000,
            changeDate: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000).toISOString(), // 120 days ago
            changeType: 'Initial',
            changedBy: {
                _id: 'agent-1',
                name: 'Adaze Properties'
            }
        },
        {
            _id: 'ph-2',
            price: 420000,
            previousPrice: 450000,
            percentageChange: -6.67,
            changeDate: new Date(Date.now() - 75 * 24 * 60 * 60 * 1000).toISOString(), // 75 days ago
            changeType: 'Reduction',
            reason: 'Market adjustment after 45 days with no offers',
            changedBy: {
                _id: 'agent-1',
                name: 'Adaze Properties'
            }
        },
        {
            _id: 'ph-3',
            price: 390000,
            previousPrice: 420000,
            percentageChange: -7.14,
            changeDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days ago
            changeType: 'Reduction',
            reason: 'Motivated seller - needs quick sale for relocation',
            changedBy: {
                _id: 'agent-1',
                name: 'Adaze Properties'
            }
        }
    ],
    statusHistory: [
        {
            _id: 'sh-1',
            status: 'Active',
            changeDate: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000).toISOString(),
            changedBy: {
                _id: 'agent-1',
                name: 'Adaze Properties'
            }
        },
        {
            _id: 'sh-2',
            status: 'Price Reduced',
            previousStatus: 'Active',
            changeDate: new Date(Date.now() - 75 * 24 * 60 * 60 * 1000).toISOString(),
            reason: 'First price reduction',
            changedBy: {
                _id: 'agent-1',
                name: 'Adaze Properties'
            }
        },
        {
            _id: 'sh-3',
            status: 'Hot Deal',
            previousStatus: 'Price Reduced',
            changeDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
            reason: 'Second price reduction - below market value',
            changedBy: {
                _id: 'agent-1',
                name: 'Adaze Properties'
            }
        }
    ],
    daysOnMarket: 120,
    firstListedDate: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000).toISOString(),
    lastPriceChange: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    totalPriceChanges: 2,
    viewCount: 347,
    inquiryCount: 23
};

export const mockPropertyMetrics: PropertyMetrics = {
    currentPrice: 390000,
    originalPrice: 450000,
    lowestPrice: 390000,
    highestPrice: 450000,
    averagePrice: 420000,
    totalDaysListed: 120,
    daysAtCurrentPrice: 30,
    pricePerSqFt: 260, // GHS per sqft
    priceChangePercentage: -13.33 // Total change from original
};

// Additional examples for different scenarios
export const mockPropertyHistory2: PropertyHistory = {
    priceHistory: [
        {
            _id: 'ph2-1',
            price: 650000,
            changeDate: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
            changeType: 'Initial',
            changedBy: { _id: 'agent-2', name: 'Volta Estates' }
        },
        {
            _id: 'ph2-2',
            price: 680000,
            previousPrice: 650000,
            percentageChange: 4.62,
            changeDate: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
            changeType: 'Increase',
            reason: 'Property improvements completed - new kitchen and bathrooms',
            changedBy: { _id: 'agent-2', name: 'Volta Estates' }
        }
    ],
    statusHistory: [
        {
            _id: 'sh2-1',
            status: 'Active',
            changeDate: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
            changedBy: { _id: 'agent-2', name: 'Volta Estates' }
        },
        {
            _id: 'sh2-2',
            status: 'Price Increased',
            previousStatus: 'Active',
            changeDate: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
            reason: 'Renovations increased property value',
            changedBy: { _id: 'agent-2', name: 'Volta Estates' }
        }
    ],
    daysOnMarket: 90,
    firstListedDate: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
    lastPriceChange: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
    totalPriceChanges: 1,
    viewCount: 562,
    inquiryCount: 41
};

export const mockPropertyMetrics2: PropertyMetrics = {
    currentPrice: 680000,
    originalPrice: 650000,
    lowestPrice: 650000,
    highestPrice: 680000,
    averagePrice: 665000,
    totalDaysListed: 90,
    daysAtCurrentPrice: 45,
    pricePerSqFt: 340,
    priceChangePercentage: 4.62
};

// Stable listing - no price changes
export const mockPropertyHistory3: PropertyHistory = {
    priceHistory: [
        {
            _id: 'ph3-1',
            price: 280000,
            changeDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
            changeType: 'Initial',
            changedBy: { _id: 'agent-3', name: 'Coastal Developers' }
        }
    ],
    statusHistory: [
        {
            _id: 'sh3-1',
            status: 'Active',
            changeDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
            changedBy: { _id: 'agent-3', name: 'Coastal Developers' }
        }
    ],
    daysOnMarket: 15,
    firstListedDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    lastPriceChange: undefined,
    totalPriceChanges: 0,
    viewCount: 124,
    inquiryCount: 8
};

export const mockPropertyMetrics3: PropertyMetrics = {
    currentPrice: 280000,
    originalPrice: 280000,
    lowestPrice: 280000,
    highestPrice: 280000,
    averagePrice: 280000,
    totalDaysListed: 15,
    daysAtCurrentPrice: 15,
    pricePerSqFt: 186,
    priceChangePercentage: 0
};

export default {
    example1: { history: mockPropertyHistory, metrics: mockPropertyMetrics },
    example2: { history: mockPropertyHistory2, metrics: mockPropertyMetrics2 },
    example3: { history: mockPropertyHistory3, metrics: mockPropertyMetrics3 }
};
