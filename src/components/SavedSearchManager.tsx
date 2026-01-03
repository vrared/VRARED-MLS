import { useState } from 'react';
import { X, Save, Bell, BellOff, Trash2, Plus } from 'lucide-react';
import { saveClientSearch, toggleSearchAlert, deleteClientSearch } from '../utils/savedSearchAlerts';

interface SavedSearchManagerProps {
    clientId: string;
    savedSearches?: Array<{
        name: string;
        criteria: string;
        alertEnabled: boolean;
        createdAt: string;
    }>;
    onUpdate: () => void;
}

export default function SavedSearchManager({ clientId, savedSearches = [], onUpdate }: SavedSearchManagerProps) {
    const [isAddingNew, setIsAddingNew] = useState(false);
    const [newSearchName, setNewSearchName] = useState('');
    const [criteria, setCriteria] = useState({
        propertyTypes: [] as string[],
        districts: [] as string[],
        minPrice: '',
        maxPrice: '',
        minBedrooms: '',
        minBathrooms: ''
    });

    const handleSaveSearch = async () => {
        if (!newSearchName.trim()) {
            alert('Please enter a search name');
            return;
        }

        try {
            const searchCriteria: any = {};

            if (criteria.propertyTypes.length > 0) searchCriteria.propertyTypes = criteria.propertyTypes;
            if (criteria.districts.length > 0) searchCriteria.districts = criteria.districts;
            if (criteria.minPrice) searchCriteria.minPrice = parseInt(criteria.minPrice);
            if (criteria.maxPrice) searchCriteria.maxPrice = parseInt(criteria.maxPrice);
            if (criteria.minBedrooms) searchCriteria.minBedrooms = parseInt(criteria.minBedrooms);
            if (criteria.minBathrooms) searchCriteria.minBathrooms = parseInt(criteria.minBathrooms);

            await saveClientSearch(clientId, newSearchName, searchCriteria, true);

            // Reset form
            setNewSearchName('');
            setCriteria({
                propertyTypes: [],
                districts: [],
                minPrice: '',
                maxPrice: '',
                minBedrooms: '',
                minBathrooms: ''
            });
            setIsAddingNew(false);
            onUpdate();
        } catch (error) {
            console.error('Error saving search:', error);
            alert('Failed to save search. Please try again.');
        }
    };

    const handleToggleAlert = async (searchIndex: number, currentStatus: boolean) => {
        try {
            await toggleSearchAlert(clientId, searchIndex, !currentStatus);
            onUpdate();
        } catch (error) {
            console.error('Error toggling alert:', error);
            alert('Failed to update alert. Please try again.');
        }
    };

    const handleDeleteSearch = async (searchIndex: number) => {
        if (!confirm('Are you sure you want to delete this saved search?')) return;

        try {
            await deleteClientSearch(clientId, searchIndex);
            onUpdate();
        } catch (error) {
            console.error('Error deleting search:', error);
            alert('Failed to delete search. Please try again.');
        }
    };

    const parseCriteria = (criteriaString: string) => {
        try {
            return JSON.parse(criteriaString);
        } catch {
            return {};
        }
    };

    const propertyTypeOptions = ['Land', 'Residential', 'Commercial', 'Industrial', 'Mixed-Use', 'Agricultural'];
    const districtOptions = ['Accra', 'Tema', 'Kumasi', 'Takoradi', 'Cape Coast', 'Tamale'];

    return (
        <div className="bg-white rounded-xl border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-navy-900 flex items-center gap-2">
                    <Bell className="w-5 h-5 text-gold-500" />
                    Saved Searches & Alerts
                </h2>
                <button
                    onClick={() => setIsAddingNew(!isAddingNew)}
                    className="flex items-center gap-2 px-3 py-2 bg-navy-900 text-white rounded-lg hover:bg-navy-800 text-sm"
                >
                    {isAddingNew ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    {isAddingNew ? 'Cancel' : 'New Search'}
                </button>
            </div>

            {/* Add New Search Form */}
            {isAddingNew && (
                <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <h3 className="font-medium text-navy-900 mb-4">Create Saved Search</h3>

                    {/* Search Name */}
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Search Name *
                        </label>
                        <input
                            type="text"
                            value={newSearchName}
                            onChange={(e) => setNewSearchName(e.target.value)}
                            placeholder="e.g., 3BR in Accra under 500k"
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg"
                        />
                    </div>

                    <div className="grid md:grid-cols-2 gap-4 mb-4">
                        {/* Property Types */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Property Types
                            </label>
                            <div className="space-y-2">
                                {propertyTypeOptions.map(type => (
                                    <label key={type} className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            checked={criteria.propertyTypes.includes(type)}
                                            onChange={(e) => {
                                                if (e.target.checked) {
                                                    setCriteria({
                                                        ...criteria,
                                                        propertyTypes: [...criteria.propertyTypes, type]
                                                    });
                                                } else {
                                                    setCriteria({
                                                        ...criteria,
                                                        propertyTypes: criteria.propertyTypes.filter(t => t !== type)
                                                    });
                                                }
                                            }}
                                            className="rounded"
                                        />
                                        <span className="text-sm text-gray-700">{type}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Districts */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Districts
                            </label>
                            <div className="space-y-2">
                                {districtOptions.map(district => (
                                    <label key={district} className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            checked={criteria.districts.includes(district)}
                                            onChange={(e) => {
                                                if (e.target.checked) {
                                                    setCriteria({
                                                        ...criteria,
                                                        districts: [...criteria.districts, district]
                                                    });
                                                } else {
                                                    setCriteria({
                                                        ...criteria,
                                                        districts: criteria.districts.filter(d => d !== district)
                                                    });
                                                }
                                            }}
                                            className="rounded"
                                        />
                                        <span className="text-sm text-gray-700">{district}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4 mb-4">
                        {/* Price Range */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Min Price (GHS)
                            </label>
                            <input
                                type="number"
                                value={criteria.minPrice}
                                onChange={(e) => setCriteria({ ...criteria, minPrice: e.target.value })}
                                placeholder="100000"
                                className="w-full px-3 py-2 border border-gray-200 rounded-lg"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Max Price (GHS)
                            </label>
                            <input
                                type="number"
                                value={criteria.maxPrice}
                                onChange={(e) => setCriteria({ ...criteria, maxPrice: e.target.value })}
                                placeholder="500000"
                                className="w-full px-3 py-2 border border-gray-200 rounded-lg"
                            />
                        </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4 mb-4">
                        {/* Bedrooms */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Min Bedrooms
                            </label>
                            <input
                                type="number"
                                value={criteria.minBedrooms}
                                onChange={(e) => setCriteria({ ...criteria, minBedrooms: e.target.value })}
                                placeholder="3"
                                className="w-full px-3 py-2 border border-gray-200 rounded-lg"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Min Bathrooms
                            </label>
                            <input
                                type="number"
                                value={criteria.minBathrooms}
                                onChange={(e) => setCriteria({ ...criteria, minBathrooms: e.target.value })}
                                placeholder="2"
                                className="w-full px-3 py-2 border border-gray-200 rounded-lg"
                            />
                        </div>
                    </div>

                    <button
                        onClick={handleSaveSearch}
                        className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gold-500 text-white rounded-lg hover:bg-gold-600"
                    >
                        <Save className="w-4 h-4" />
                        Save Search
                    </button>
                </div>
            )}

            {/* Saved Searches List */}
            <div className="space-y-3">
                {savedSearches.length === 0 ? (
                    <p className="text-gray-400 text-center py-8">
                        No saved searches yet. Create one to get automatic email alerts!
                    </p>
                ) : (
                    savedSearches.map((search, idx) => {
                        const parsedCriteria = parseCriteria(search.criteria);
                        return (
                            <div key={idx} className="border border-gray-200 rounded-lg p-4">
                                <div className="flex items-start justify-between mb-3">
                                    <div className="flex-1">
                                        <h3 className="font-bold text-navy-900 mb-1">{search.name}</h3>
                                        <p className="text-xs text-gray-500">
                                            Created {new Date(search.createdAt).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => handleToggleAlert(idx, search.alertEnabled)}
                                            className={`p-2 rounded-lg ${search.alertEnabled
                                                ? 'bg-green-100 text-green-600 hover:bg-green-200'
                                                : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                                                }`}
                                            title={search.alertEnabled ? 'Alerts ON' : 'Alerts OFF'}
                                        >
                                            {search.alertEnabled ? (
                                                <Bell className="w-4 h-4" />
                                            ) : (
                                                <BellOff className="w-4 h-4" />
                                            )}
                                        </button>
                                        <button
                                            onClick={() => handleDeleteSearch(idx)}
                                            className="p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200"
                                            title="Delete search"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>

                                {/* Criteria Summary */}
                                <div className="flex flex-wrap gap-2">
                                    {parsedCriteria.propertyTypes?.map((type: string) => (
                                        <span key={type} className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
                                            {type}
                                        </span>
                                    ))}
                                    {parsedCriteria.districts?.map((district: string) => (
                                        <span key={district} className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded">
                                            {district}
                                        </span>
                                    ))}
                                    {parsedCriteria.minPrice && (
                                        <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded">
                                            ≥ GHS {parsedCriteria.minPrice.toLocaleString()}
                                        </span>
                                    )}
                                    {parsedCriteria.maxPrice && (
                                        <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded">
                                            ≤ GHS {parsedCriteria.maxPrice.toLocaleString()}
                                        </span>
                                    )}
                                    {parsedCriteria.minBedrooms && (
                                        <span className="px-2 py-1 bg-orange-100 text-orange-700 text-xs rounded">
                                            {parsedCriteria.minBedrooms}+ beds
                                        </span>
                                    )}
                                </div>

                                {search.alertEnabled && (
                                    <p className="text-xs text-green-600 mt-2 flex items-center gap-1">
                                        <Bell className="w-3 h-3" />
                                        You'll receive email alerts when new properties match this search
                                    </p>
                                )}
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}
