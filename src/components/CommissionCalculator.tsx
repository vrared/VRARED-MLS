import { useState, useEffect } from 'react';
import { DollarSign, Percent, Users } from 'lucide-react';

interface CommissionCalculatorProps {
    salePrice: number;
    listingAgentId?: string;
    buyerAgentId?: string;
}

export default function CommissionCalculator({
    salePrice,
    listingAgentId,
    buyerAgentId
}: CommissionCalculatorProps) {
    const [totalCommissionRate, setTotalCommissionRate] = useState(6);
    const [split, setSplit] = useState(50); // Percentage to listing agent
    const [brokerageFee, setBrokerageFee] = useState(20); // Brokerage fee percentage

    const totalCommission = salePrice * (totalCommissionRate / 100);
    const listingAgentGross = totalCommission * (split / 100);
    const buyerAgentGross = totalCommission * ((100 - split) / 100);

    const listingAgentBrokerageFee = listingAgentGross * (brokerageFee / 100);
    const buyerAgentBrokerageFee = buyerAgentGross * (brokerageFee / 100);

    const listingAgentNet = listingAgentGross - listingAgentBrokerageFee;
    const buyerAgentNet = buyerAgentGross - buyerAgentBrokerageFee;

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-GH', {
            style: 'currency',
            currency: 'GHS',
            maximumFractionDigits: 0
        }).format(amount);
    };

    return (
        <div className="bg-white rounded-xl border border-gray-100 p-6">
            <div className="flex items-center gap-2 mb-4">
                <DollarSign className="w-5 h-5 text-gold-500" />
                <h2 className="font-bold text-navy-900">Commission Calculator</h2>
            </div>

            {/* Configuration */}
            <div className="grid md:grid-cols-3 gap-4 mb-6">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Total Commission %
                    </label>
                    <div className="flex items-center gap-2">
                        <input
                            type="number"
                            value={totalCommissionRate}
                            onChange={(e) => setTotalCommissionRate(Number(e.target.value))}
                            min="0"
                            max="100"
                            step="0.5"
                            className="w-full px-3 py-2 border rounded-lg"
                        />
                        <Percent className="w-4 h-4 text-gray-400" />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Split (Listing Agent %)
                    </label>
                    <div className="flex items-center gap-2">
                        <input
                            type="number"
                            value={split}
                            onChange={(e) => setSplit(Number(e.target.value))}
                            min="0"
                            max="100"
                            step="5"
                            className="w-full px-3 py-2 border rounded-lg"
                        />
                        <Percent className="w-4 h-4 text-gray-400" />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Brokerage Fee %
                    </label>
                    <div className="flex items-center gap-2">
                        <input
                            type="number"
                            value={brokerageFee}
                            onChange={(e) => setBrokerageFee(Number(e.target.value))}
                            min="0"
                            max="100"
                            step="5"
                            className="w-full px-3 py-2 border rounded-lg"
                        />
                        <Percent className="w-4 h-4 text-gray-400" />
                    </div>
                </div>
            </div>

            {/* Total Commission */}
            <div className="mb-6 p-4 bg-gradient-to-r from-navy-50 to-gold-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Total Commission</p>
                <p className="text-3xl font-bold text-navy-900">{formatCurrency(totalCommission)}</p>
                <p className="text-sm text-gray-500 mt-1">
                    {totalCommissionRate}% of {formatCurrency(salePrice)}
                </p>
            </div>

            {/* Agent Breakdown */}
            <div className="grid md:grid-cols-2 gap-4">
                {/* Listing Agent */}
                <div className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-3">
                        <Users className="w-4 h-4 text-blue-600" />
                        <h3 className="font-bold text-navy-900">Listing Agent</h3>
                    </div>

                    <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Gross Commission</span>
                            <span className="font-bold text-navy-900">{formatCurrency(listingAgentGross)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Brokerage Fee ({brokerageFee}%)</span>
                            <span className="text-red-600">-{formatCurrency(listingAgentBrokerageFee)}</span>
                        </div>
                        <div className="h-px bg-gray-200 my-2"></div>
                        <div className="flex justify-between">
                            <span className="font-bold text-gray-700">Net Commission</span>
                            <span className="font-bold text-green-600 text-lg">{formatCurrency(listingAgentNet)}</span>
                        </div>
                    </div>
                </div>

                {/* Buyer Agent */}
                {buyerAgentId && (
                    <div className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center gap-2 mb-3">
                            <Users className="w-4 h-4 text-purple-600" />
                            <h3 className="font-bold text-navy-900">Buyer Agent</h3>
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Gross Commission</span>
                                <span className="font-bold text-navy-900">{formatCurrency(buyerAgentGross)}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Brokerage Fee ({brokerageFee}%)</span>
                                <span className="text-red-600">-{formatCurrency(buyerAgentBrokerageFee)}</span>
                            </div>
                            <div className="h-px bg-gray-200 my-2"></div>
                            <div className="flex justify-between">
                                <span className="font-bold text-gray-700">Net Commission</span>
                                <span className="font-bold text-green-600 text-lg">{formatCurrency(buyerAgentNet)}</span>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Summary */}
            <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                    <div className="flex justify-between">
                        <span className="text-gray-600">Total to Agents:</span>
                        <span className="font-bold">
                            {formatCurrency(buyerAgentId ? listingAgentNet + buyerAgentNet : listingAgentNet)}
                        </span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-600">Total to Brokerage:</span>
                        <span className="font-bold">
                            {formatCurrency(buyerAgentId ? listingAgentBrokerageFee + buyerAgentBrokerageFee : listingAgentBrokerageFee)}
                        </span>
                    </div>
                </div>
            </div>

            {/* Note */}
            <div className="mt-4 text-xs text-gray-500 italic">
                * Commission rates and splits are adjustable. Default values shown. Actual amounts may vary based on agreement.
            </div>
        </div>
    );
}
