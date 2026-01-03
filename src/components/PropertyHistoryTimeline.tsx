import { TrendingUp, TrendingDown, Clock, Calendar, Activity, DollarSign } from 'lucide-react';
import type { PropertyHistory, PropertyMetrics } from '../types/propertyHistory';

interface Props {
    history: PropertyHistory;
    metrics: PropertyMetrics;
}

export default function PropertyHistoryTimeline({ history, metrics }: Props) {
    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('en-GH', {
            style: 'currency',
            currency: 'GHS',
            minimumFractionDigits: 0
        }).format(price);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-GH', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const getChangeIcon = (changeType: string) => {
        switch (changeType) {
            case 'Reduction':
                return <TrendingDown className="w-4 h-4 text-green-600" />;
            case 'Increase':
                return <TrendingUp className="w-4 h-4 text-red-600" />;
            default:
                return <Activity className="w-4 h-4 text-gray-600" />;
        }
    };

    const getChangeColor = (changeType: string) => {
        switch (changeType) {
            case 'Reduction':
                return 'text-green-600 bg-green-50 border-green-200';
            case 'Increase':
                return 'text-red-600 bg-red-50 border-red-200';
            default:
                return 'text-gray-600 bg-gray-50 border-gray-200';
        }
    };

    return (
        <div className="space-y-6">
            {/* Metrics Overview */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white rounded-lg p-4 border border-gray-200">
                    <div className="flex items-center gap-2 text-gray-500 mb-1">
                        <Clock className="w-4 h-4" />
                        <span className="text-xs font-medium">Days on Market</span>
                    </div>
                    <p className="text-2xl font-bold text-navy-900">{history.daysOnMarket}</p>
                </div>

                <div className="bg-white rounded-lg p-4 border border-gray-200">
                    <div className="flex items-center gap-2 text-gray-500 mb-1">
                        <DollarSign className="w-4 h-4" />
                        <span className="text-xs font-medium">Price Changes</span>
                    </div>
                    <p className="text-2xl font-bold text-navy-900">{history.totalPriceChanges}</p>
                </div>

                <div className="bg-white rounded-lg p-4 border border-gray-200">
                    <div className="flex items-center gap-2 text-gray-500 mb-1">
                        <TrendingDown className="w-4 h-4" />
                        <span className="text-xs font-medium">Price Change</span>
                    </div>
                    <p className={`text-2xl font-bold ${metrics.priceChangePercentage < 0 ? 'text-green-600' : metrics.priceChangePercentage > 0 ? 'text-red-600' : 'text-gray-600'}`}>
                        {metrics.priceChangePercentage > 0 ? '+' : ''}{metrics.priceChangePercentage.toFixed(1)}%
                    </p>
                </div>

                <div className="bg-white rounded-lg p-4 border border-gray-200">
                    <div className="flex items-center gap-2 text-gray-500 mb-1">
                        <Activity className="w-4 h-4" />
                        <span className="text-xs font-medium">Interest</span>
                    </div>
                    <p className="text-2xl font-bold text-navy-900">
                        {history.viewCount || 0} views
                    </p>
                </div>
            </div>

            {/* Price Range Summary */}
            <div className="bg-gradient-to-br from-navy-50 to-slate-50 rounded-xl p-6 border border-gray-200">
                <h3 className="text-lg font-semibold text-navy-900 mb-4">Price Range Summary</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                        <p className="text-xs text-gray-600 mb-1">Original Price</p>
                        <p className="text-lg font-bold text-navy-900">{formatPrice(metrics.originalPrice)}</p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-600 mb-1">Current Price</p>
                        <p className="text-lg font-bold text-gold-600">{formatPrice(metrics.currentPrice)}</p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-600 mb-1">Lowest Price</p>
                        <p className="text-lg font-bold text-green-600">{formatPrice(metrics.lowestPrice)}</p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-600 mb-1">Highest Price</p>
                        <p className="text-lg font-bold text-red-600">{formatPrice(metrics.highestPrice)}</p>
                    </div>
                </div>
            </div>

            {/* Price History Timeline */}
            <div className="bg-white rounded-xl p-6 border border-gray-200">
                <h3 className="text-lg font-semibold text-navy-900 mb-4">Price History</h3>
                {history.priceHistory.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">No price changes recorded</p>
                ) : (
                    <div className="space-y-3">
                        {history.priceHistory.map((change, index) => (
                            <div
                                key={change._id}
                                className={`relative flex items-start gap-4 p-4 rounded-lg border ${getChangeColor(change.changeType)}`}
                            >
                                {/* Timeline connector */}
                                {index < history.priceHistory.length - 1 && (
                                    <div className="absolute left-6 top-12 bottom-0 w-0.5 bg-gray-200 -mb-3"></div>
                                )}

                                {/* Icon */}
                                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-white flex items-center justify-center border-2 border-current z-10">
                                    {getChangeIcon(change.changeType)}
                                </div>

                                {/* Content */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-start justify-between gap-2 mb-1">
                                        <div>
                                            <p className="font-semibold text-navy-900">
                                                {change.changeType === 'Initial' && 'Initial Listing'}
                                                {change.changeType === 'Reduction' && 'Price Reduced'}
                                                {change.changeType === 'Increase' && 'Price Increased'}
                                                {change.changeType === 'Restored' && 'Price Restored'}
                                            </p>
                                            <p className="text-sm text-gray-600">
                                                {formatDate(change.changeDate)}
                                                {change.changedBy && ` • by ${change.changedBy.name}`}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-xl font-bold text-navy-900">{formatPrice(change.price)}</p>
                                            {change.previousPrice && change.percentageChange && (
                                                <p className={`text-sm font-medium ${change.percentageChange < 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                    {change.percentageChange > 0 ? '+' : ''}{change.percentageChange.toFixed(1)}%
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                    {change.previousPrice && (
                                        <p className="text-sm text-gray-600">
                                            Previous: {formatPrice(change.previousPrice)}
                                        </p>
                                    )}
                                    {change.reason && (
                                        <p className="text-sm text-gray-700 mt-2 italic">"{change.reason}"</p>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Status History */}
            {history.statusHistory && history.statusHistory.length > 0 && (
                <div className="bg-white rounded-xl p-6 border border-gray-200">
                    <h3 className="text-lg font-semibold text-navy-900 mb-4">Status History</h3>
                    <div className="space-y-2">
                        {history.statusHistory.map((status, index) => (
                            <div
                                key={status._id}
                                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200"
                            >
                                <div className="flex items-center gap-3">
                                    <Calendar className="w-4 h-4 text-gray-400" />
                                    <div>
                                        <p className="font-medium text-navy-900">{status.status}</p>
                                        <p className="text-sm text-gray-600">
                                            {formatDate(status.changeDate)}
                                            {status.previousStatus && ` (was: ${status.previousStatus})`}
                                        </p>
                                    </div>
                                </div>
                                {status.reason && (
                                    <p className="text-sm text-gray-600 italic">"{status.reason}"</p>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Listing Timeline */}
            <div className="bg-white rounded-xl p-6 border border-gray-200">
                <h3 className="text-lg font-semibold text-navy-900 mb-4">Listing Timeline</h3>
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <span className="text-gray-600">First Listed</span>
                        <span className="font-medium text-navy-900">{formatDate(history.firstListedDate)}</span>
                    </div>
                    {history.lastPriceChange && (
                        <div className="flex items-center justify-between">
                            <span className="text-gray-600">Last Price Change</span>
                            <span className="font-medium text-navy-900">{formatDate(history.lastPriceChange)}</span>
                        </div>
                    )}
                    <div className="flex items-center justify-between">
                        <span className="text-gray-600">Days at Current Price</span>
                        <span className="font-medium text-navy-900">{metrics.daysAtCurrentPrice} days</span>
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="text-gray-600">Total Days Listed</span>
                        <span className="font-medium text-navy-900">{metrics.totalDaysListed} days</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
