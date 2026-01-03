import type { SubjectProperty, ComparableProperty } from '../types/cma';

export const mockSubjectProperty: SubjectProperty = {
    id: 'subject-1',
    address: '15 Independence Avenue, Ho',
    bedrooms: 4,
    bathrooms: 3,
    size: 2500,
    sizeUnit: 'sqft',
    propertyType: 'Single Family',
    condition: 'Good',
    location: {
        lat: 6.6008,
        lng: -0.4683
    },
    image: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'
};

export const mockComparables: ComparableProperty[] = [
    {
        id: 'comp-1',
        listingId: 'mlsa-1',
        address: '12 Freedom Street, Ho',
        price: 450000,
        status: 'Sold',
        soldDate: '2025-12-15',
        bedrooms: 4,
        bathrooms: 3,
        size: 2600,
        sizeUnit: 'sqft',
        pricePerSqFt: 173,
        distance: 0.5,
        image: 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        adjustments: [],
        netAdjustment: 0,
        adjustedPrice: 450000
    },
    {
        id: 'comp-2',
        listingId: 'mlsa-2',
        address: '8 Volta View, Ho',
        price: 420000,
        status: 'Sold',
        soldDate: '2025-11-20',
        bedrooms: 3,
        bathrooms: 2,
        size: 2200,
        sizeUnit: 'sqft',
        pricePerSqFt: 190,
        distance: 1.2,
        image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        adjustments: [], // Will be auto-calculated
        netAdjustment: 0,
        adjustedPrice: 420000
    },
    {
        id: 'comp-3',
        listingId: 'mlsa-3',
        address: '22 Hillside Drive, Ho',
        price: 480000,
        status: 'Active',
        bedrooms: 4,
        bathrooms: 4,
        size: 2800,
        sizeUnit: 'sqft',
        pricePerSqFt: 171,
        distance: 0.8,
        image: 'https://images.unsplash.com/photo-1600596542815-22b4899975d6?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        adjustments: [],
        netAdjustment: 0,
        adjustedPrice: 480000
    },
    {
        id: 'comp-4',
        listingId: 'mlsa-4',
        address: '5 Garden Road, Ho',
        price: 395000,
        status: 'Sold',
        soldDate: '2025-10-05',
        bedrooms: 3,
        bathrooms: 3,
        size: 2100,
        sizeUnit: 'sqft',
        pricePerSqFt: 188,
        distance: 2.5,
        image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        adjustments: [],
        netAdjustment: 0,
        adjustedPrice: 395000
    }
];
