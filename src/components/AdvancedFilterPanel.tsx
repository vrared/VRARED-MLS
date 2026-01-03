import { useState } from 'react';
import { X, Filter, Download, Save, Trash2 } from 'lucide-react';
import type { FilterCriteria, FilterPreset } from '../utils/clientSegmentation';
import { FILTER_PRESETS } from '../utils/clientSegmentation';

interface AdvancedFilterPanelProps {
    onApplyFilter: (criteria: FilterCriteria) => void;
    onExport: () => void;
    currentCriteria: FilterCriteria;
}

export default function AdvancedFilterPanel({ onApplyFilter, onExport, currentCriteria }: AdvancedFilterPanelProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [criteria, setCriteria] = useState<FilterCriteria>(currentCriteria);
    const [activePreset, setActivePreset] = useState<string | null>(null);

    const handlePresetClick = (preset: FilterPreset) => {
        setCriteria(preset.criteria);
        setActivePreset(preset.id);
    };

    const handleApply = () => {
        onApplyFilter(criteria);
        setIsOpen(false);
    };

    const handleClear = () => {
        setCriteria({});
        setActivePreset(null);
        onApplyFilter({});
    };

    const toggleArrayValue = (array: any[] | undefined, value: any): any[] => {
        if (!array) return [value];
        if (array.includes(value)) {
            return array.filter(v => v !== value);
        }
        return [...array, value];
    };

    const hasActiveFilters = Object.keys(criteria).length > 0;

    return (
        <>
            {/* Filter Button */}
            <button
                onClick={() => setIsOpen(true)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${hasActiveFilters
                        ? 'bg-gold-500 text-navy-950 hover:bg-gold-600'
                        : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
            >
                <Filter className="w-4 h-4" />
                Advanced Filters
                {hasActiveFilters && (
                    <span className="bg-navy-950 text-white text-xs px-2 py-0.5 rounded-full">
                        {Object.keys(criteria).length}
                    </span>
                )}
            </button>

            {/* Filter Panel Modal */}
            {isOpen && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
                        {/* Header */}
                        <div className="p-6 border-b border-gray-200 flex items-center justify-between">
                            <div>
                                <h2 className="text-2xl font-serif font-bold text-navy-900">Advanced Filters</h2>
                                <p className="text-sm text-gray-600 mt-1">Filter and segment your client list</p>
                            </div>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="text-gray-400 hover:text-gray-600 transition-colors"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        {/* Presets */}
                        <div className="p-6 border-b border-gray-200 bg-gray-50">
                            <h3 className="text-sm font-semibold text-gray-700 mb-3">Quick Filters</h3>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                                {FILTER_PRESETS.map(preset => (
                                    <button
                                        key={preset.id}
                                        onClick={() => handlePresetClick(preset)}
                                        className={`p-3 rounded-lg border-2 transition-all text-left ${activePreset === preset.id
                                                ? 'border-gold-500 bg-gold-50'
                                                : 'border-gray-200 bg-white hover:border-gray-300'
                                            }`}
                                    >
                                        <div className="text-2xl mb-1">{preset.icon}</div>
                                        <div className="text-sm font-semibold text-gray-900">{preset.name}</div>
                                        <div className="text-xs text-gray-500 mt-1">{preset.description}</div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Filter Options */}
                        <div className="flex-1 overflow-y-auto p-6">
                            <div className="space-y-6">
                                {/* Lead Tier */}
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Lead Tier
                                    </label>
                                    <div className="flex gap-2">
                                        {(['hot', 'warm', 'cold'] as const).map(tier => (
                                            <button
                                                key={tier}
                                                onClick={() => setCriteria({
                                                    ...criteria,
                                                    leadTiers: toggleArrayValue(criteria.leadTiers, tier)
                                                })}
                                                className={`px-4 py-2 rounded-lg border-2 font-medium transition-colors ${criteria.leadTiers?.includes(tier)
                                                        ? 'border-gold-500 bg-gold-50 text-gold-700'
                                                        : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                                                    }`}
                                            >
                                                {tier === 'hot' && '🔥'} {tier === 'warm' && '⚡'} {tier === 'cold' && '❄️'}
                                                {' '}{tier.charAt(0).toUpperCase() + tier.slice(1)}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Status */}
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Status
                                    </label>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                                        {['New Lead', 'Contacted', 'Qualified', 'Active', 'Under Contract', 'Closed', 'Lost', 'Inactive'].map(status => (
                                            <button
                                                key={status}
                                                onClick={() => setCriteria({
                                                    ...criteria,
                                                    statuses: toggleArrayValue(criteria.statuses, status)
                                                })}
                                                className={`px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${criteria.statuses?.includes(status)
                                                        ? 'border-gold-500 bg-gold-50 text-gold-700'
                                                        : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                                                    }`}
                                            >
                                                {status}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Client Type */}
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Client Type
                                    </label>
                                    <div className="flex gap-2">
                                        {['Buyer', 'Seller', 'Both', 'Tenant', 'Landlord'].map(type => (
                                            <button
                                                key={type}
                                                onClick={() => setCriteria({
                                                    ...criteria,
                                                    clientTypes: toggleArrayValue(criteria.clientTypes, type)
                                                })}
                                                className={`px-4 py-2 rounded-lg border font-medium transition-colors ${criteria.clientTypes?.includes(type)
                                                        ? 'border-gold-500 bg-gold-50 text-gold-700'
                                                        : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                                                    }`}
                                            >
                                                {type}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Contact Recency */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Contacted in Last (days)
                                        </label>
                                        <input
                                            type="number"
                                            value={criteria.contactedInDays || ''}
                                            onChange={(e) => setCriteria({
                                                ...criteria,
                                                contactedInDays: e.target.value ? parseInt(e.target.value) : undefined
                                            })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent"
                                            placeholder="e.g., 7"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Not Contacted in (days)
                                        </label>
                                        <input
                                            type="number"
                                            value={criteria.notContactedInDays || ''}
                                            onChange={(e) => setCriteria({
                                                ...criteria,
                                                notContactedInDays: e.target.value ? parseInt(e.target.value) : undefined
                                            })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent"
                                            placeholder="e.g., 14"
                                        />
                                    </div>
                                </div>

                                {/* Follow-up Filters */}
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Follow-up Status
                                    </label>
                                    <div className="space-y-2">
                                        <label className="flex items-center gap-2">
                                            <input
                                                type="checkbox"
                                                checked={criteria.hasOverdueFollowUp || false}
                                                onChange={(e) => setCriteria({
                                                    ...criteria,
                                                    hasOverdueFollowUp: e.target.checked ? true : undefined
                                                })}
                                                className="w-4 h-4 text-gold-500 rounded focus:ring-gold-500"
                                            />
                                            <span className="text-sm text-gray-700">Has overdue follow-up</span>
                                        </label>
                                        <label className="flex items-center gap-2">
                                            <input
                                                type="checkbox"
                                                checked={criteria.hasUpcomingFollowUp || false}
                                                onChange={(e) => setCriteria({
                                                    ...criteria,
                                                    hasUpcomingFollowUp: e.target.checked ? true : undefined
                                                })}
                                                className="w-4 h-4 text-gold-500 rounded focus:ring-gold-500"
                                            />
                                            <span className="text-sm text-gray-700">Has upcoming follow-up</span>
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Footer Actions */}
                        <div className="p-6 border-t border-gray-200 bg-gray-50 flex items-center justify-between">
                            <button
                                onClick={handleClear}
                                className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-gray-900 font-medium transition-colors"
                            >
                                <Trash2 className="w-4 h-4" />
                                Clear All
                            </button>
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={onExport}
                                    className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium transition-colors"
                                >
                                    <Download className="w-4 h-4" />
                                    Export CSV
                                </button>
                                <button
                                    onClick={handleApply}
                                    className="flex items-center gap-2 px-6 py-2 bg-gold-500 text-navy-950 rounded-lg hover:bg-gold-600 font-semibold transition-colors"
                                >
                                    <Filter className="w-4 h-4" />
                                    Apply Filters
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
