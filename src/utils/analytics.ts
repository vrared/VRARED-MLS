/**
 * Analytics Data Utilities
 * Calculate statistics and metrics for the MLS portal
 */

interface Client {
    _id: string;
    status: string;
    clientType: string;
    createdAt: string;
    lastContact?: string;
    source?: string;
}

interface Listing {
    _id: string;
    status: string;
    price?: number;
    createdAt: string;
    views?: number;
    district?: string;
    propertyType?: string;
}

export interface MarketStats {
    totalListings: number;
    activeListings: number;
    soldListings: number;
    averagePrice: number;
    medianPrice: number;
    totalValue: number;
    averageDaysOnMarket: number;
    pricePerSqm: number;
    monthOverMonthGrowth: number;
}

export interface AgentPerformance {
    agentId: string;
    agentName: string;
    totalClients: number;
    activeClients: number;
    closedDeals: number;
    totalRevenue: number;
    conversionRate: number;
    averageDealSize: number;
    responseTime: number;
    clientSatisfaction: number;
}

export interface SalesFunnelData {
    stage: string;
    count: number;
    percentage: number;
    value: number;
}

export interface TimeSeriesData {
    date: string;
    value: number;
    label?: string;
}

/**
 * Calculate market statistics
 */
export function calculateMarketStats(listings: Listing[]): MarketStats {
    const totalListings = listings.length;
    const activeListings = listings.filter(l => l.status === 'Active').length;
    const soldListings = listings.filter(l => l.status === 'Sold').length;

    const prices = listings.filter(l => l.price).map(l => l.price!);
    const averagePrice = prices.length > 0
        ? Math.round(prices.reduce((a, b) => a + b, 0) / prices.length)
        : 0;

    const sortedPrices = [...prices].sort((a, b) => a - b);
    const medianPrice = sortedPrices.length > 0
        ? sortedPrices[Math.floor(sortedPrices.length / 2)]
        : 0;

    const totalValue = prices.reduce((a, b) => a + b, 0);

    // Calculate days on market for sold properties
    const soldWithDates = listings.filter(l => l.status === 'Sold' && l.createdAt);
    const averageDaysOnMarket = soldWithDates.length > 0
        ? Math.round(soldWithDates.reduce((sum, listing) => {
            const days = Math.floor((Date.now() - new Date(listing.createdAt).getTime()) / (1000 * 60 * 60 * 24));
            return sum + days;
        }, 0) / soldWithDates.length)
        : 0;

    // Mock some derived metrics
    const pricePerSqm = 3500; // Mock average
    const monthOverMonthGrowth = 12.5; // Mock growth %

    return {
        totalListings,
        activeListings,
        soldListings,
        averagePrice,
        medianPrice,
        totalValue,
        averageDaysOnMarket,
        pricePerSqm,
        monthOverMonthGrowth
    };
}

/**
 * Calculate agent performance metrics
 */
export function calculateAgentPerformance(
    agentId: string,
    agentName: string,
    clients: Client[],
    deals: any[]
): AgentPerformance {
    const totalClients = clients.length;
    const activeClients = clients.filter(c => c.status === 'Active' || c.status === 'Qualified').length;
    const closedDeals = deals.filter(d => d.status === 'Closed').length;

    const totalRevenue = deals
        .filter(d => d.status === 'Closed')
        .reduce((sum, d) => sum + (d.commission || 0), 0);

    const conversionRate = totalClients > 0
        ? Math.round((closedDeals / totalClients) * 100)
        : 0;

    const averageDealSize = closedDeals > 0
        ? Math.round(totalRevenue / closedDeals)
        : 0;

    // Mock metrics
    const responseTime = 2.5; // hours
    const clientSatisfaction = 4.7; // out of 5

    return {
        agentId,
        agentName,
        totalClients,
        activeClients,
        closedDeals,
        totalRevenue,
        conversionRate,
        averageDealSize,
        responseTime,
        clientSatisfaction
    };
}

/**
 * Generate sales funnel data
 */
export function generateSalesFunnel(clients: Client[]): SalesFunnelData[] {
    const stages = [
        { stage: 'New Lead', statuses: ['New Lead'] },
        { stage: 'Contacted', statuses: ['Contacted'] },
        { stage: 'Qualified', statuses: ['Qualified'] },
        { stage: 'Active', statuses: ['Active'] },
        { stage: 'Under Contract', statuses: ['Under Contract'] },
        { stage: 'Closed', statuses: ['Closed'] }
    ];

    const total = clients.length;
    const funnel: SalesFunnelData[] = [];

    stages.forEach(({ stage, statuses }) => {
        const count = clients.filter(c => statuses.includes(c.status)).length;
        const percentage = total > 0 ? Math.round((count / total) * 100) : 0;

        // Mock value calculation
        const avgDealValue = 15000; // Mock average commission
        const value = count * avgDealValue;

        funnel.push({
            stage,
            count,
            percentage,
            value
        });
    });

    return funnel;
}

/**
 * Generate time series data for charts
 */
export function generateTimeSeries(
    data: any[],
    dateField: string,
    valueField: string,
    period: 'day' | 'week' | 'month' = 'month',
    months: number = 6
): TimeSeriesData[] {
    const now = new Date();
    const series: TimeSeriesData[] = [];

    // Generate last N months
    for (let i = months - 1; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
        const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);

        const monthData = data.filter(item => {
            const itemDate = new Date(item[dateField]);
            return itemDate >= monthStart && itemDate <= monthEnd;
        });

        const value = monthData.length; // Can be customized based on valueField

        series.push({
            date: date.toISOString().substring(0, 7), // YYYY-MM format
            value,
            label: date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
        });
    }

    return series;
}

/**
 * Calculate district statistics
 */
export function calculateDistrictStats(listings: Listing[]): Record<string, any> {
    const districtStats: Record<string, any> = {};

    listings.forEach(listing => {
        const district = listing.district || 'Unknown';

        if (!districtStats[district]) {
            districtStats[district] = {
                count: 0,
                totalValue: 0,
                averagePrice: 0,
                listings: []
            };
        }

        districtStats[district].count++;
        if (listing.price) {
            districtStats[district].totalValue += listing.price;
            districtStats[district].listings.push(listing);
        }
    });

    // Calculate averages
    Object.keys(districtStats).forEach(district => {
        const stats = districtStats[district];
        stats.averagePrice = stats.count > 0
            ? Math.round(stats.totalValue / stats.count)
            : 0;
    });

    return districtStats;
}

/**
 * Calculate property type distribution
 */
export function calculatePropertyTypeDistribution(listings: Listing[]): Record<string, number> {
    const distribution: Record<string, number> = {};

    listings.forEach(listing => {
        const type = listing.propertyType || 'Unknown';
        distribution[type] = (distribution[type] || 0) + 1;
    });

    return distribution;
}

/**
 * Calculate conversion rates by source
 */
export function calculateSourceConversion(clients: Client[]): Record<string, any> {
    const sourceStats: Record<string, any> = {};

    clients.forEach(client => {
        const source = client.source || 'Unknown';

        if (!sourceStats[source]) {
            sourceStats[source] = {
                total: 0,
                converted: 0,
                conversionRate: 0
            };
        }

        sourceStats[source].total++;
        if (client.status === 'Closed') {
            sourceStats[source].converted++;
        }
    });

    // Calculate conversion rates
    Object.keys(sourceStats).forEach(source => {
        const stats = sourceStats[source];
        stats.conversionRate = stats.total > 0
            ? Math.round((stats.converted / stats.total) * 100)
            : 0;
    });

    return sourceStats;
}

/**
 * Export data to CSV format
 */
export function exportToCSV(data: any[], filename: string, headers: string[]): void {
    const csvRows = [headers.join(',')];

    data.forEach(row => {
        const values = headers.map(header => {
            const value = row[header] || '';
            return `"${value}"`;
        });
        csvRows.push(values.join(','));
    });

    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
}

/**
 * Format currency
 */
export function formatCurrency(amount: number): string {
    return `GH¢${amount.toLocaleString()}`;
}

/**
 * Format percentage
 */
export function formatPercentage(value: number): string {
    return `${value.toFixed(1)}%`;
}

/**
 * Format large numbers
 */
export function formatNumber(num: number): string {
    if (num >= 1000000) {
        return `${(num / 1000000).toFixed(1)}M`;
    }
    if (num >= 1000) {
        return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toString();
}
