import { useState } from 'react';
import { client } from '../lib/sanity';
import {
    Search,
    Calculator,
    Check,
    X,
    ArrowRight
} from 'lucide-react';

interface Property {
    _id: string;
    title: string;
    price: number;
    bedrooms: number;
    bathrooms: number;
    area: number;
    district: string;
    town: string;
    mainImage?: any;
    status: string;
}

interface CMAGeneratorProps {
    subjectProperty?: Property;
    onClose?: () => void;
}

export default function CMAGenerator({ subjectProperty, onClose }: CMAGeneratorProps) {
    const [step, setStep] = useState(1);
    const [searchResults, setSearchResults] = useState<Property[]>([]);
    const [selectedComps, setSelectedComps] = useState<Property[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    const [subjectDetails, setSubjectDetails] = useState<Partial<Property>>(
        subjectProperty || {
            title: '',
            price: 0,
            bedrooms: 0,
            bathrooms: 0,
            area: 0,
            district: '',
            town: ''
        }
    );

    const searchComps = async () => {
        setIsLoading(true);
        try {
            const districtFilter = subjectDetails.district
                ? `&& district == "${subjectDetails.district}"`
                : '';

            const query = `*[_type == "propertyListing" && status == "Sold" ${districtFilter}] {
                _id,
                title,
                price,
                bedrooms,
                bathrooms,
                area,
                district,
                town,
                mainImage,
                status
            }[0...10]`;

            const results = await client.fetch(query);
            setSearchResults(results);
        } catch (error) {
            console.error('Error searching comps:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const toggleComp = (property: Property) => {
        if (selectedComps.find(c => c._id === property._id)) {
            setSelectedComps(selectedComps.filter(c => c._id !== property._id));
        } else {
            if (selectedComps.length >= 3) {
                alert('You can select up to 3 comparables');
                return;
            }
            setSelectedComps([...selectedComps, property]);
        }
    };

    const calculateSuggestedPrice = () => {
        if (selectedComps.length === 0) return 0;

        let totalAdjustedPrice = 0;

        selectedComps.forEach(comp => {
            let price = comp.price;
            const bedDiff = (subjectDetails.bedrooms || 0) - comp.bedrooms;
            const bathDiff = (subjectDetails.bathrooms || 0) - comp.bathrooms;
            const areaDiff = (subjectDetails.area || 0) - comp.area;

            price += bedDiff * 50000;
            price += bathDiff * 25000;
            price += areaDiff * 100;

            totalAdjustedPrice += price;
        });

        return Math.round(totalAdjustedPrice / selectedComps.length);
    };

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('en-GH', {
            style: 'currency',
            currency: 'GHS',
            maximumFractionDigits: 0
        }).format(price);
    };

    return (
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden flex flex-col h-[600px]">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-navy-900 text-white">
                <div className="flex items-center gap-2">
                    <Calculator className="w-5 h-5 text-gold-500" />
                    <h2 className="font-serif font-bold">CMA Generator</h2>
                </div>
                {onClose && (
                    <button onClick={onClose} className="p-1 hover:bg-white/10 rounded">
                        <X className="w-5 h-5" />
                    </button>
                )}
            </div>

            <div className="flex border-b border-gray-100">
                {[1, 2, 3].map((s) => (
                    <div
                        key={s}
                        className={`flex-1 py-3 text-center text-sm font-medium border-b-2 ${step >= s ? 'border-gold-500 text-navy-900' : 'border-transparent text-gray-400'
                            }`}
                    >
                        Step {s}: {s === 1 ? 'Subject Property' : s === 2 ? 'Select Comps' : 'Analysis'}
                    </div>
                ))}
            </div>

            {step === 1 && (
                <div className="flex-1 p-6 overflow-y-auto">
                    <h3 className="font-bold text-navy-900 mb-4">Subject Property Details</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                            <input
                                type="text"
                                value={subjectDetails.title}
                                onChange={e => setSubjectDetails({ ...subjectDetails, title: e.target.value })}
                                className="w-full px-3 py-2 border rounded-lg"
                                placeholder="Enter property title"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">District</label>
                            <input
                                type="text"
                                value={subjectDetails.district}
                                onChange={e => setSubjectDetails({ ...subjectDetails, district: e.target.value })}
                                className="w-full px-3 py-2 border rounded-lg"
                                placeholder="District"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Bedrooms</label>
                            <input
                                type="number"
                                value={subjectDetails.bedrooms}
                                onChange={e => setSubjectDetails({ ...subjectDetails, bedrooms: Number(e.target.value) })}
                                className="w-full px-3 py-2 border rounded-lg"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Bathrooms</label>
                            <input
                                type="number"
                                value={subjectDetails.bathrooms}
                                onChange={e => setSubjectDetails({ ...subjectDetails, bathrooms: Number(e.target.value) })}
                                className="w-full px-3 py-2 border rounded-lg"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Area (sqft)</label>
                            <input
                                type="number"
                                value={subjectDetails.area}
                                onChange={e => setSubjectDetails({ ...subjectDetails, area: Number(e.target.value) })}
                                className="w-full px-3 py-2 border rounded-lg"
                            />
                        </div>
                    </div>
                </div>
            )}

            {step === 2 && (
                <div className="flex-1 flex flex-col overflow-hidden">
                    <div className="p-4 border-b border-gray-100 flex gap-2">
                        <button
                            onClick={searchComps}
                            className="bg-navy-900 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2"
                        >
                            <Search className="w-4 h-4" />
                            Find Comparables
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-3">
                        {isLoading ? (
                            <div className="text-center py-8">Loading...</div>
                        ) : searchResults.length === 0 ? (
                            <div className="text-center py-8 text-gray-500">
                                Click Find Comparables to search for sold properties
                            </div>
                        ) : (
                            searchResults.map(comp => {
                                const isSelected = selectedComps.some(c => c._id === comp._id);
                                return (
                                    <div
                                        key={comp._id}
                                        onClick={() => toggleComp(comp)}
                                        className={`p-3 border rounded-lg cursor-pointer transition-colors flex items-center justify-between ${isSelected ? 'border-gold-500 bg-gold-50' : 'border-gray-200 hover:bg-gray-50'
                                            }`}
                                    >
                                        <div>
                                            <p className="font-bold text-navy-900">{comp.title}</p>
                                            <p className="text-sm text-gray-500">{comp.town}, {comp.district}</p>
                                            <div className="flex gap-3 text-xs text-gray-600 mt-1">
                                                <span>{formatPrice(comp.price)}</span>
                                                <span>•</span>
                                                <span>{comp.bedrooms} bds</span>
                                                <span>•</span>
                                                <span>{comp.area} sqft</span>
                                            </div>
                                        </div>
                                        <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${isSelected ? 'bg-gold-500 border-gold-500 text-white' : 'border-gray-300'
                                            }`}>
                                            {isSelected && <Check className="w-3 h-3" />}
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>

                    <div className="p-4 border-t bg-gray-50">
                        <p className="text-sm font-medium text-navy-900">
                            Selected: {selectedComps.length} / 3
                        </p>
                    </div>
                </div>
            )}

            {step === 3 && (
                <div className="flex-1 p-6 overflow-y-auto">
                    <div className="text-center mb-8">
                        <p className="text-gray-500 mb-1">Suggested List Price</p>
                        <p className="text-4xl font-bold text-gold-600">
                            {formatPrice(calculateSuggestedPrice())}
                        </p>
                    </div>

                    <h4 className="font-bold text-navy-900 mb-3">Comparables Used</h4>
                    <div className="space-y-3">
                        {selectedComps.map(comp => (
                            <div key={comp._id} className="p-3 bg-gray-50 rounded-lg flex justify-between items-center">
                                <div>
                                    <p className="font-medium text-navy-900">{comp.title}</p>
                                    <p className="text-sm text-gray-500">{formatPrice(comp.price)} (Sold)</p>
                                </div>
                                <div className="text-right text-xs text-gray-500">
                                    <p>{comp.bedrooms} bds</p>
                                    <p>{comp.area} sqft</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className="p-4 border-t border-gray-100 flex justify-between">
                <button
                    onClick={() => setStep(Math.max(1, step - 1))}
                    disabled={step === 1}
                    className="px-4 py-2 text-gray-600 disabled:opacity-50"
                >
                    Back
                </button>

                {step < 3 ? (
                    <button
                        onClick={() => setStep(step + 1)}
                        className="px-4 py-2 bg-navy-900 text-white rounded-lg flex items-center gap-2 hover:bg-navy-800"
                    >
                        Next <ArrowRight className="w-4 h-4" />
                    </button>
                ) : (
                    <button
                        onClick={onClose}
                        className="px-4 py-2 bg-gold-500 text-navy-950 rounded-lg font-semibold hover:bg-gold-400"
                    >
                        Finish
                    </button>
                )}
            </div>
        </div>
    );
}
