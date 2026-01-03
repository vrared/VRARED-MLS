import { useState } from 'react';
import { client, writeClient } from '../lib/sanity';
import { useAuth } from '../context/AuthContext';
import {
    Search,
    Calculator,
    X,
    ArrowRight,
    Download,
    Share2,
    Save
} from 'lucide-react';
import CompSelector from './CompSelector';
import AdjustmentCalculator from './AdjustmentCalculator';
import { exportCMAToPDF } from '../utils/exportCMA';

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
    _createdAt?: string;
}

interface CMAGeneratorProps {
    subjectProperty?: Property;
    onClose?: () => void;
}

export default function CMAGeneratorEnhanced({ subjectProperty, onClose }: CMAGeneratorProps) {
    const { user } = useAuth();
    const [step, setStep] = useState(1);
    const [searchResults, setSearchResults] = useState<Property[]>([]);
    const [selectedComps, setSelectedComps] = useState<Property[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [adjustedPrices, setAdjustedPrices] = useState<Record<string, number>>({});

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
                status,
                _createdAt
            }[0...20]`;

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
        if (selectedComps.length === 0) return { low: 0, mid: 0, high: 0 };

        const prices = selectedComps.map(comp => adjustedPrices[comp._id] || comp.price);
        const avgPrice = prices.reduce((a, b) => a + b, 0) / prices.length;

        return {
            low: Math.round(avgPrice * 0.95),
            mid: Math.round(avgPrice),
            high: Math.round(avgPrice * 1.05)
        };
    };

    const handleAdjustedPriceChange = (compId: string, adjustedPrice: number) => {
        setAdjustedPrices(prev => ({ ...prev, [compId]: adjustedPrice }));
    };

    const handleExportPDF = () => {
        const suggested = calculateSuggestedPrice();
        const cmaData = {
            subjectProperty: subjectDetails as Property,
            comparables: selectedComps.map(comp => ({
                property: comp,
                adjustedPrice: adjustedPrices[comp._id] || comp.price,
                adjustments: []
            })),
            suggestedPrice: suggested,
            generatedDate: new Date(),
            agentName: user?.memberName || 'Agent'
        };

        exportCMAToPDF(cmaData);
    };

    const handleSaveCMA = async () => {
        setIsSaving(true);
        try {
            await writeClient.create({
                _type: 'cmaReport',
                subjectProperty: subjectDetails.title,
                district: subjectDetails.district,
                comparables: selectedComps.map(c => ({ _type: 'reference', _ref: c._id })),
                suggestedPrice: calculateSuggestedPrice().mid,
                generatedBy: { _type: 'reference', _ref: user?.memberId },
                createdAt: new Date().toISOString()
            });
            alert('CMA Report saved successfully!');
        } catch (error) {
            console.error('Error saving CMA:', error);
            alert('Failed to save CMA report');
        } finally {
            setIsSaving(false);
        }
    };

    const handleShareCMA = async () => {
        const suggested = calculateSuggestedPrice();
        const shareText = `CMA Report: ${subjectDetails.title}\nSuggested Price: ₵${suggested.mid.toLocaleString()}\nBased on ${selectedComps.length} comparables`;

        if (navigator.share) {
            try {
                await navigator.share({
                    title: 'CMA Report',
                    text: shareText
                });
            } catch (error) {
                console.log('Share cancelled');
            }
        } else {
            navigator.clipboard.writeText(shareText);
            alert('CMA summary copied to clipboard!');
        }
    };

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('en-GH', {
            style: 'currency',
            currency: 'GHS',
            maximumFractionDigits: 0
        }).format(price);
    };

    const suggestedPrice = calculateSuggestedPrice();

    return (
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden flex flex-col h-[700px]">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-navy-900 text-white">
                <div className="flex items-center gap-2">
                    <Calculator className="w-5 h-5 text-gold-500" />
                    <h2 className="font-serif font-bold">CMA Generator</h2>
                </div>
                <div className="flex items-center gap-2">
                    {step === 3 && (
                        <>
                            <button
                                onClick={handleSaveCMA}
                                disabled={isSaving}
                                className="p-2 hover:bg-white/10 rounded"
                                title="Save CMA"
                            >
                                <Save className="w-5 h-5" />
                            </button>
                            <button
                                onClick={handleShareCMA}
                                className="p-2 hover:bg-white/10 rounded"
                                title="Share CMA"
                            >
                                <Share2 className="w-5 h-5" />
                            </button>
                            <button
                                onClick={handleExportPDF}
                                className="p-2 hover:bg-white/10 rounded"
                                title="Export PDF"
                            >
                                <Download className="w-5 h-5" />
                            </button>
                        </>
                    )}
                    {onClose && (
                        <button onClick={onClose} className="p-1 hover:bg-white/10 rounded">
                            <X className="w-5 h-5" />
                        </button>
                    )}
                </div>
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
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Town</label>
                            <input
                                type="text"
                                value={subjectDetails.town}
                                onChange={e => setSubjectDetails({ ...subjectDetails, town: e.target.value })}
                                className="w-full px-3 py-2 border rounded-lg"
                                placeholder="Town"
                            />
                        </div>
                    </div>
                </div>
            )}

            {step === 2 && (
                <div className="flex-1 flex flex-col overflow-hidden">
                    <div className="p-4 border-b border-gray-100">
                        <button
                            onClick={searchComps}
                            disabled={isLoading}
                            className="bg-navy-900 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 hover:bg-navy-800 disabled:opacity-50"
                        >
                            <Search className="w-4 h-4" />
                            {isLoading ? 'Searching...' : 'Find Comparables'}
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4">
                        {isLoading ? (
                            <div className="text-center py-8">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gold-500 mx-auto"></div>
                            </div>
                        ) : (
                            <CompSelector
                                availableProperties={searchResults}
                                selectedProperties={selectedComps}
                                onToggle={toggleComp}
                                maxSelections={3}
                            />
                        )}
                    </div>
                </div>
            )}

            {step === 3 && (
                <div className="flex-1 p-6 overflow-y-auto">
                    <div className="text-center mb-6 p-6 bg-gradient-to-r from-navy-50 to-gold-50 rounded-xl">
                        <p className="text-gray-600 mb-1">Suggested List Price</p>
                        <p className="text-4xl font-bold text-gold-600 mb-2">
                            {formatPrice(suggestedPrice.mid)}
                        </p>
                        <div className="flex justify-center gap-8 text-sm">
                            <div>
                                <p className="text-gray-500">Low</p>
                                <p className="font-bold text-navy-900">{formatPrice(suggestedPrice.low)}</p>
                            </div>
                            <div>
                                <p className="text-gray-500">High</p>
                                <p className="font-bold text-navy-900">{formatPrice(suggestedPrice.high)}</p>
                            </div>
                        </div>
                    </div>

                    <h4 className="font-bold text-navy-900 mb-4">Comparable Analysis</h4>
                    <div className="space-y-4">
                        {selectedComps.map(comp => (
                            <AdjustmentCalculator
                                key={comp._id}
                                subjectProperty={subjectDetails}
                                comparable={comp}
                                onAdjustedPriceChange={(price) => handleAdjustedPriceChange(comp._id, price)}
                            />
                        ))}
                    </div>
                </div>
            )}

            <div className="p-4 border-t border-gray-100 flex justify-between bg-gray-50">
                <button
                    onClick={() => setStep(Math.max(1, step - 1))}
                    disabled={step === 1}
                    className="px-4 py-2 text-gray-600 disabled:opacity-50 hover:text-gray-900"
                >
                    Back
                </button>

                {step < 3 ? (
                    <button
                        onClick={() => setStep(step + 1)}
                        disabled={step === 2 && selectedComps.length === 0}
                        className="px-4 py-2 bg-navy-900 text-white rounded-lg flex items-center gap-2 hover:bg-navy-800 disabled:opacity-50"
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
