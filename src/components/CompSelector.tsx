import { useState } from 'react';
import { Check, Search, MapPin, Home, Maximize } from 'lucide-react';

interface Property {
    _id: string;
    title: string;
    price: number;
    bedrooms: number;
    bathrooms: number;
    area: number;
    district: string;
    town: string;
    status: string;
    _createdAt?: string;
}

interface CompSelectorProps {
    availableProperties: Property[];
    selectedProperties: Property[];
    onToggle: (property: Property) => void;
    maxSelections?: number;
    onSearch?: (query: string) => void;
}

export default function CompSelector({
    availableProperties,
    selectedProperties,
    onToggle,
    maxSelections = 3,
    onSearch
}: CompSelectorProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState<'price' | 'area' | 'similarity'>('similarity');

    const filteredProperties = availableProperties.filter(prop =>
        prop.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        prop.district?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        prop.town?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const sortedProperties = [...filteredProperties].sort((a, b) => {
        if (sortBy === 'price') return a.price - b.price;
        if (sortBy === 'area') return (a.area || 0) - (b.area || 0);
        return 0;
    });

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('en-GH', {
            style: 'currency',
            currency: 'GHS',
            maximumFractionDigits: 0
        }).format(price);
    };

    const isSelected = (propertyId: string) => {
        return selectedProperties.some(p => p._id === propertyId);
    };

    const canSelect = selectedProperties.length < maxSelections;

    return (
        <div className="space-y-4">
            <div className="flex gap-3">
                <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            onSearch?.(e.target.value);
                        }}
                        placeholder="Search properties..."
                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500"
                    />
                </div>
                <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 bg-white"
                >
                    <option value="similarity">Best Match</option>
                    <option value="price">Price (Low to High)</option>
                    <option value="area">Area (Small to Large)</option>
                </select>
            </div>

            <div className="flex items-center justify-between text-sm">
                <p className="text-gray-600">
                    {selectedProperties.length} of {maxSelections} comparables selected
                </p>
                {!canSelect && (
                    <p className="text-gold-600 font-medium">Maximum selections reached</p>
                )}
            </div>

            <div className="grid gap-3 max-h-96 overflow-y-auto pr-2">
                {sortedProperties.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                        No properties found
                    </div>
                ) : (
                    sortedProperties.map((property) => {
                        const selected = isSelected(property._id);
                        return (
                            <div
                                key={property._id}
                                onClick={() => {
                                    if (selected || canSelect) {
                                        onToggle(property);
                                    }
                                }}
                                className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${selected
                                        ? 'border-gold-500 bg-gold-50'
                                        : canSelect
                                            ? 'border-gray-200 hover:border-gold-300 hover:bg-gray-50'
                                            : 'border-gray-100 bg-gray-50 opacity-50 cursor-not-allowed'
                                    }`}
                            >
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-2">
                                            <h4 className="font-bold text-navy-900">{property.title}</h4>
                                            {selected && (
                                                <div className="w-6 h-6 rounded-full bg-gold-500 text-white flex items-center justify-center">
                                                    <Check className="w-4 h-4" />
                                                </div>
                                            )}
                                        </div>

                                        <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                                            <MapPin className="w-3 h-3" />
                                            <span>{property.town}, {property.district}</span>
                                        </div>

                                        <div className="grid grid-cols-3 gap-3 text-sm">
                                            <div className="flex items-center gap-1">
                                                <Home className="w-3 h-3 text-gray-400" />
                                                <span className="text-gray-700">{property.bedrooms} beds</span>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <Maximize className="w-3 h-3 text-gray-400" />
                                                <span className="text-gray-700">{property.area || 'N/A'} sqft</span>
                                            </div>
                                            <div className="font-bold text-gold-600">
                                                {formatPrice(property.price)}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}
