import type { CMAReportData } from '../types/cma';
import { generateCMAPdf } from '../utils/pdfGenerator';
import {
    Download,
    Printer,
    Home,
    TrendingUp,
    CheckCircle,
    Info
} from 'lucide-react';

interface Props {
    report: CMAReportData;
}

export default function CMAReportView({ report }: Props) {
    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('en-GH', {
            style: 'currency',
            currency: 'GHS',
            minimumFractionDigits: 0
        }).format(price);
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            {/* Report Header */}
            <div className="bg-navy-900 text-white p-8">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                    <div>
                        <h1 className="text-3xl font-serif font-bold mb-2">{report.title}</h1>
                        <p className="text-navy-200">Prepared for: <span className="font-semibold text-white">{report.clientName}</span></p>
                        <p className="text-navy-200 text-sm mt-1">{new Date(report.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="flex gap-3">
                        <button
                            onClick={() => window.print()}
                            className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg backdrop-blur-sm transition-colors"
                        >
                            <Printer className="w-4 h-4" /> Print
                        </button>
                        <button
                            onClick={() => generateCMAPdf(report)}
                            className="flex items-center gap-2 px-4 py-2 bg-gold-500 hover:bg-gold-400 text-navy-950 font-semibold rounded-lg transition-colors"
                        >
                            <Download className="w-4 h-4" /> Download PDF
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Subject Property Mini-Card */}
                    <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm flex gap-4 items-center">
                        <div className="w-24 h-24 rounded-lg bg-gray-200 overflow-hidden flex-shrink-0">
                            {report.subjectProperty.image ? (
                                <img src={report.subjectProperty.image} alt="Subject" className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center bg-gray-300">
                                    <Home className="w-8 h-8 text-gray-500" />
                                </div>
                            )}
                        </div>
                        <div>
                            <p className="text-xs text-gold-400 uppercase tracking-wider font-semibold mb-1">Subject Property</p>
                            <h3 className="font-bold text-lg leading-tight mb-1">{report.subjectProperty.address}</h3>
                            <p className="text-sm text-gray-300">
                                {report.subjectProperty.bedrooms} Bed • {report.subjectProperty.bathrooms} Bath • {report.subjectProperty.size} {report.subjectProperty.sizeUnit}
                            </p>
                        </div>
                    </div>

                    {/* Valuation Summary */}
                    <div className="bg-gold-500 text-navy-950 rounded-lg p-4 flex flex-col justify-center">
                        <p className="text-xs uppercase tracking-wider font-bold mb-1 opacity-80">Recommended List Price</p>
                        <h2 className="text-3xl font-bold mb-1">{formatPrice(report.valuation.suggestedListPrice)}</h2>
                        <p className="text-sm font-medium opacity-80">
                            Range: {formatPrice(report.valuation.lowRange)} - {formatPrice(report.valuation.highRange)}
                        </p>
                    </div>
                </div>
            </div>

            <div className="p-8 space-y-8">
                {/* Comparables Table */}
                <section>
                    <h3 className="text-xl font-bold text-navy-900 mb-4 flex items-center gap-2">
                        <Home className="w-5 h-5 text-gold-500" />
                        Comparable Properties
                    </h3>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[800px] border-collapse">
                            <thead>
                                <tr className="bg-gray-50 text-left text-sm text-gray-500">
                                    <th className="p-3 rounded-tl-lg">Property</th>
                                    <th className="p-3">Status</th>
                                    <th className="p-3">Details</th>
                                    <th className="p-3 text-right">Sold Price</th>
                                    <th className="p-3 text-right">Adjustments</th>
                                    <th className="p-3 rounded-tr-lg text-right">Adjusted Value</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {report.comparables.map((comp) => (
                                    <tr key={comp.id} className="hover:bg-gray-50/50">
                                        <td className="p-3">
                                            <div className="flex items-center gap-3">
                                                <div className="w-12 h-12 rounded bg-gray-200 overflow-hidden flex-shrink-0">
                                                    <img src={comp.image} alt="" className="w-full h-full object-cover" />
                                                </div>
                                                <div>
                                                    <p className="font-medium text-navy-900">{comp.address}</p>
                                                    <p className="text-xs text-gray-500">{comp.distance}km away</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-3">
                                            <span className={`px-2 py-1 text-xs font-bold rounded-full ${comp.status === 'Sold' ? 'bg-green-100 text-green-700' :
                                                    comp.status === 'Active' ? 'bg-blue-100 text-blue-700' :
                                                        'bg-yellow-100 text-yellow-700'
                                                }`}>
                                                {comp.status}
                                            </span>
                                        </td>
                                        <td className="p-3 text-sm text-gray-600">
                                            {comp.bedrooms}bd {comp.bathrooms}ba • {comp.size} {comp.sizeUnit}
                                        </td>
                                        <td className="p-3 text-right font-medium text-navy-900">
                                            {formatPrice(comp.price)}
                                        </td>
                                        <td className="p-3 text-right">
                                            <div className="flex flex-col items-end">
                                                {comp.adjustments.map(adj => (
                                                    <span key={adj.id} className={`text-xs ${adj.amount > 0 ? 'text-green-600' : 'text-red-500'}`}>
                                                        {adj.amount > 0 ? '+' : ''}{formatPrice(adj.amount)} ({adj.category})
                                                    </span>
                                                ))}
                                                {comp.netAdjustment !== 0 && (
                                                    <span className={`text-xs font-bold mt-1 border-t border-gray-200 pt-1 ${comp.netAdjustment > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                        Net: {comp.netAdjustment > 0 ? '+' : ''}{formatPrice(comp.netAdjustment)}
                                                    </span>
                                                )}
                                                {comp.adjustments.length === 0 && <span className="text-xs text-gray-400">No adj.</span>}
                                            </div>
                                        </td>
                                        <td className="p-3 text-right font-bold text-navy-900 bg-gray-50/30">
                                            {formatPrice(comp.adjustedPrice)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>

                <div className="grid md:grid-cols-2 gap-8">
                    {/* Market Analysis Stats */}
                    <section>
                        <h3 className="text-xl font-bold text-navy-900 mb-4 flex items-center gap-2">
                            <TrendingUp className="w-5 h-5 text-gold-500" />
                            Market Analysis
                        </h3>
                        <div className="bg-gray-50 rounded-xl p-6">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-sm text-gray-500 mb-1">Avg. Adjusted Price</p>
                                    <p className="text-lg font-bold text-navy-900">{formatPrice(report.marketAnalysis.averagePrice)}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 mb-1">Avg. Price / SqFt</p>
                                    <p className="text-lg font-bold text-navy-900">GHS {report.marketAnalysis.averagePricePerSqFt}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 mb-1">Lowest Comp</p>
                                    <p className="text-lg font-bold text-green-700">{formatPrice(report.marketAnalysis.lowestPrice)}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 mb-1">Highest Comp</p>
                                    <p className="text-lg font-bold text-navy-900">{formatPrice(report.marketAnalysis.highestPrice)}</p>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Agent Recommendation */}
                    <section>
                        <h3 className="text-xl font-bold text-navy-900 mb-4 flex items-center gap-2">
                            <CheckCircle className="w-5 h-5 text-gold-500" />
                            Our Recommendation
                        </h3>
                        <div className="bg-navy-50 rounded-xl p-6 border border-navy-100">
                            <p className="text-gray-700 mb-4 leading-relaxed">
                                {report.valuation.reasoning}
                            </p>

                            <div className="flex items-center gap-2 mb-2">
                                <span className="text-sm font-semibold text-navy-900">Confidence Score:</span>
                                <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden max-w-[150px]">
                                    <div
                                        className="h-full bg-green-500 rounded-full"
                                        style={{ width: `${report.valuation.confidenceScore}%` }}
                                    ></div>
                                </div>
                                <span className="text-sm font-bold text-green-600">{report.valuation.confidenceScore}%</span>
                            </div>
                        </div>
                    </section>
                </div>

                {/* Disclaimer */}
                <div className="text-xs text-gray-400 mt-8 pt-4 border-t border-gray-100 flex items-start gap-2">
                    <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <p>
                        This Comparative Market Analysis is an estimate of value based on current market conditions and comparable property sales.
                        It is not an official appraisal. All measurements are approximate.
                        Prepared by {report.createdBy.name}, {report.createdBy.company}.
                    </p>
                </div>
            </div>
        </div>
    );
}
