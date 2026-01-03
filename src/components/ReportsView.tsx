import { useState } from 'react';
import { FileText, Download, Calendar, Filter, CheckSquare, Printer } from 'lucide-react';

export default function ReportsView() {
    const [reportType, setReportType] = useState('market');
    const [dateRange, setDateRange] = useState('month');
    const [format, setFormat] = useState('pdf');
    const [isGenerating, setIsGenerating] = useState(false);

    const reportTypes = [
        { id: 'market', label: 'Market Analysis', description: 'Comprehensive overview of market trends, pricing, and inventory.' },
        { id: 'agent', label: 'Agent Performance', description: 'Detailed metrics on agent sales, listings, and client satisfaction.' },
        { id: 'finance', label: 'Financial Report', description: 'Revenue, commissions, and transaction volume analysis.' },
        { id: 'inventory', label: 'Inventory Status', description: 'Current active listings, average days on market, and turnover rates.' },
        { id: 'leads', label: 'Lead Generation', description: 'Source analysis, conversion rates, and pipeline health.' }
    ];

    const handleGenerate = () => {
        setIsGenerating(true);
        // Simulate generation delay
        setTimeout(() => {
            setIsGenerating(false);
            alert(`Report generated: ${reportType}_${dateRange}.${format}`);
        }, 1500);
    };

    return (
        <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-3 bg-navy-50 rounded-lg">
                        <FileText className="w-6 h-6 text-navy-900" />
                    </div>
                    <div>
                        <h2 className="text-xl font-serif font-bold text-navy-900">Custom Report Builder</h2>
                        <p className="text-gray-600">Generate detailed reports for your stakeholders</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Report Type Selection */}
                    <div className="space-y-4">
                        <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                            <CheckSquare className="w-4 h-4 text-gold-500" />
                            Select Report Type
                        </h3>
                        <div className="space-y-3">
                            {reportTypes.map((type) => (
                                <label
                                    key={type.id}
                                    className={`flex items-start gap-3 p-4 rounded-lg border cursor-pointer transition-all ${reportType === type.id
                                            ? 'border-gold-500 bg-gold-50/50 ring-1 ring-gold-500'
                                            : 'border-gray-200 hover:border-gold-300 hover:bg-gray-50'
                                        }`}
                                >
                                    <input
                                        type="radio"
                                        name="reportType"
                                        value={type.id}
                                        checked={reportType === type.id}
                                        onChange={(e) => setReportType(e.target.value)}
                                        className="mt-1 w-4 h-4 text-gold-600 border-gray-300 focus:ring-gold-500"
                                    />
                                    <div>
                                        <div className="font-medium text-navy-900">{type.label}</div>
                                        <div className="text-sm text-gray-500 mt-1">{type.description}</div>
                                    </div>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Configuration Options */}
                    <div className="space-y-6">
                        {/* Time Period */}
                        <div className="space-y-3">
                            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                                <Calendar className="w-4 h-4 text-gold-500" />
                                Time Period
                            </h3>
                            <select
                                value={dateRange}
                                onChange={(e) => setDateRange(e.target.value)}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent"
                            >
                                <option value="week">Last 7 Days</option>
                                <option value="month">Last 30 Days</option>
                                <option value="quarter">Last Quarter</option>
                                <option value="year">Last Year</option>
                                <option value="custom">Custom Range...</option>
                            </select>
                        </div>

                        {/* Format */}
                        <div className="space-y-3">
                            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                                <Download className="w-4 h-4 text-gold-500" />
                                Export Format
                            </h3>
                            <div className="flex gap-4">
                                {['PDF', 'Excel', 'CSV'].map((fmt) => (
                                    <button
                                        key={fmt}
                                        type="button"
                                        onClick={() => setFormat(fmt.toLowerCase())}
                                        className={`flex-1 py-3 px-4 rounded-lg border font-medium transition-all ${format === fmt.toLowerCase()
                                                ? 'bg-navy-900 text-white border-navy-900'
                                                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                                            }`}
                                    >
                                        {fmt}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Filters (Mock) */}
                        <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                            <h4 className="font-medium text-sm text-gray-900 mb-3 flex items-center gap-2">
                                <Filter className="w-3 h-3" />
                                Additional Filters
                            </h4>
                            <div className="space-y-2">
                                <label className="flex items-center gap-2 text-sm text-gray-600">
                                    <input type="checkbox" className="rounded text-gold-600 focus:ring-gold-500" defaultChecked />
                                    Include Comparison with Previous Period
                                </label>
                                <label className="flex items-center gap-2 text-sm text-gray-600">
                                    <input type="checkbox" className="rounded text-gold-600 focus:ring-gold-500" defaultChecked />
                                    Include Charts & Visualizations
                                </label>
                                <label className="flex items-center gap-2 text-sm text-gray-600">
                                    <input type="checkbox" className="rounded text-gold-600 focus:ring-gold-500" />
                                    Detailed Transaction Logs
                                </label>
                            </div>
                        </div>

                        {/* Generate Button */}
                        <button
                            onClick={handleGenerate}
                            disabled={isGenerating}
                            className={`w-full py-4 rounded-lg font-bold text-lg shadow-lg transition-all flex items-center justify-center gap-2 ${isGenerating
                                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                    : 'bg-gold-500 text-navy-950 hover:bg-gold-600 hover:shadow-xl transform hover:-translate-y-0.5'
                                }`}
                        >
                            {isGenerating ? (
                                <>Generatng...</>
                            ) : (
                                <>
                                    <Printer className="w-5 h-5" />
                                    Generate Report
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* Recent Reports */}
            <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="font-serif font-bold text-lg text-navy-900 mb-4">Recent Reports</h3>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 text-xs uppercase text-gray-500 font-semibold">
                            <tr>
                                <th className="px-4 py-3 text-left">Report Name</th>
                                <th className="px-4 py-3 text-left">Type</th>
                                <th className="px-4 py-3 text-left">Date Generated</th>
                                <th className="px-4 py-3 text-left">Generated By</th>
                                <th className="px-4 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {[1, 2, 3].map((i) => (
                                <tr key={i} className="hover:bg-gray-50 text-sm">
                                    <td className="px-4 py-3 font-medium text-navy-900">
                                        Market_Analysis_Q{4 - i}_2024.pdf
                                    </td>
                                    <td className="px-4 py-3 text-gray-600">Market Analysis</td>
                                    <td className="px-4 py-3 text-gray-600">
                                        {new Date(Date.now() - i * 86400000 * 5).toLocaleDateString()}
                                    </td>
                                    <td className="px-4 py-3 text-gray-600">Richard (Admin)</td>
                                    <td className="px-4 py-3 text-right">
                                        <button className="text-blue-600 hover:text-blue-800 font-medium">Download</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
