import { useState } from 'react';
import { Calculator } from 'lucide-react';

interface Adjustment {
    id: string;
    field: string;
    difference: number;
    valuePerUnit: number;
    amount: number;
    reason: string;
}

interface AdjustmentCalculatorProps {
    subjectProperty: {
        bedrooms?: number;
        bathrooms?: number;
        area?: number;
        [key: string]: any;
    };
    comparable: {
        _id: string;
        title: string;
        price: number;
        bedrooms: number;
        bathrooms: number;
        area: number;
    };
    onAdjustedPriceChange?: (adjustedPrice: number) => void;
}

export default function AdjustmentCalculator({
    subjectProperty,
    comparable,
    onAdjustedPriceChange
}: AdjustmentCalculatorProps) {
    const [adjustments, setAdjustments] = useState<Adjustment[]>(() => {
        const initial: Adjustment[] = [];

        // Bedroom adjustment
        const bedDiff = (subjectProperty.bedrooms || 0) - comparable.bedrooms;
        if (bedDiff !== 0) {
            initial.push({
                id: 'bedrooms',
                field: 'Bedrooms',
                difference: bedDiff,
                valuePerUnit: 50000,
                amount: bedDiff * 50000,
                reason: `${Math.abs(bedDiff)} ${bedDiff > 0 ? 'more' : 'fewer'} bedroom(s)`
            });
        }

        // Bathroom adjustment
        const bathDiff = (subjectProperty.bathrooms || 0) - comparable.bathrooms;
        if (bathDiff !== 0) {
            initial.push({
                id: 'bathrooms',
                field: 'Bathrooms',
                difference: bathDiff,
                valuePerUnit: 25000,
                amount: bathDiff * 25000,
                reason: `${Math.abs(bathDiff)} ${bathDiff > 0 ? 'more' : 'fewer'} bathroom(s)`
            });
        }

        // Area adjustment
        const areaDiff = (subjectProperty.area || 0) - comparable.area;
        if (areaDiff !== 0) {
            initial.push({
                id: 'area',
                field: 'Square Footage',
                difference: areaDiff,
                valuePerUnit: 100,
                amount: areaDiff * 100,
                reason: `${Math.abs(areaDiff)} sqft ${areaDiff > 0 ? 'larger' : 'smaller'}`
            });
        }

        return initial;
    });

    const totalAdjustment = adjustments.reduce((sum, adj) => sum + adj.amount, 0);

    const adjustedPrice = comparable.price + totalAdjustment;

    // Notify parent component of price changes
    if (onAdjustedPriceChange) {
        onAdjustedPriceChange(adjustedPrice);
    }

    const updateAdjustment = (id: string, newValuePerUnit: number) => {
        setAdjustments(prev => prev.map(adj =>
            adj.id === id
                ? { ...adj, valuePerUnit: newValuePerUnit, amount: adj.difference * newValuePerUnit }
                : adj
        ));
    };

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('en-GH', {
            style: 'currency',
            currency: 'GHS',
            maximumFractionDigits: 0
        }).format(price);
    };

    return (
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <div className="bg-navy-900 text-white p-4 flex items-center gap-2">
                <Calculator className="w-5 h-5 text-gold-500" />
                <h3 className="font-bold">Price Adjustments</h3>
            </div>

            <div className="p-6 space-y-4">
                {/* Comparable Base Price */}
                <div className="flex justify-between items-center pb-4 border-b border-gray-100">
                    <span className="text-gray-600">Comparable Sale Price</span>
                    <span className="font-bold text-navy-900">{formatPrice(comparable.price)}</span>
                </div>

                {/* Adjustments List */}
                <div className="space-y-3">
                    {adjustments.map((adjustment) => (
                        <div key={adjustment.id} className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                                <p className="font-medium text-navy-900">{adjustment.field}</p>
                                <p className="text-sm text-gray-500">{adjustment.reason}</p>
                            </div>
                            <div className="text-right">
                                <div className="flex items-center gap-2 mb-1">
                                    <input
                                        type="number"
                                        value={adjustment.valuePerUnit}
                                        onChange={(e) => updateAdjustment(adjustment.id, Number(e.target.value))}
                                        className="w-24 px-2 py-1 text-sm border rounded"
                                    />
                                    <span className="text-xs text-gray-500">per unit</span>
                                </div>
                                <p className={`font-bold ${adjustment.amount >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                    {adjustment.amount >= 0 ? '+' : ''}{formatPrice(adjustment.amount)}
                                </p>
                            </div>
                        </div>
                    ))}

                    {adjustments.length === 0 && (
                        <p className="text-center text-gray-500 py-4">No automatic adjustments needed</p>
                    )}
                </div>

                {/* Total Adjustment */}
                <div className="flex justify-between items-center pt-4 border-t-2 border-gray-200">
                    <span className="font-bold text-navy-900">Total Adjustments</span>
                    <span className={`font-bold text-lg ${totalAdjustment >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {totalAdjustment >= 0 ? '+' : ''}{formatPrice(totalAdjustment)}
                    </span>
                </div>

                {/* Adjusted Price */}
                <div className="flex justify-between items-center p-4 bg-gold-50 rounded-lg">
                    <span className="font-bold text-navy-900">Adjusted Comp Price</span>
                    <span className="font-bold text-2xl text-gold-600">{formatPrice(adjustedPrice)}</span>
                </div>

                {/* Info Note */}
                <div className="text-xs text-gray-500 bg-gray-50 p-3 rounded">
                    <p className="font-medium mb-1">Adjustment Guide:</p>
                    <ul className="list-disc list-inside space-y-1">
                        <li>Positive adjustments mean the subject property is superior</li>
                        <li>Negative adjustments mean the comparable is superior</li>
                        <li>Values per unit can be customized based on market data</li>
                    </ul>
                </div>
            </div>
        </div>
    );
}
