import type { ComparableProperty, SubjectProperty, CMAReportData } from '../types/cma';

/**
 * Calculates adjustments and final valuation for a CMA report
 */

export const calculateAdjustments = (
    subject: SubjectProperty,
    comp: ComparableProperty
): ComparableProperty => {
    const adjustments = comp.adjustments || [];
    // let netCheck = 0; // Removed unused variable


    // Auto-calculate base adjustments if they don't exist
    // 1. Bedroom Adjustment (e.g., GHS 15,000 per bedroom)
    const bedDiff = subject.bedrooms - comp.bedrooms;
    if (bedDiff !== 0 && !adjustments.some(a => a.category === 'Size' && a.description.includes('Bedroom'))) {
        const amount = bedDiff * 15000;
        adjustments.push({
            id: `adj-bed-${comp.id}`,
            category: 'Size',
            description: `${bedDiff > 0 ? '+' : ''}${bedDiff} Bedroom(s)`,
            amount: amount
        });
    }

    // 2. Bathroom Adjustment (e.g., GHS 10,000 per bathroom)
    const bathDiff = subject.bathrooms - comp.bathrooms;
    if (bathDiff !== 0 && !adjustments.some(a => a.category === 'Size' && a.description.includes('Bathroom'))) {
        const amount = bathDiff * 10000;
        adjustments.push({
            id: `adj-bath-${comp.id}`,
            category: 'Size',
            description: `${bathDiff > 0 ? '+' : ''}${bathDiff} Bathroom(s)`,
            amount: amount
        });
    }

    // Calculate Net Adjustment
    const netAdjustment = adjustments.reduce((sum, adj) => sum + adj.amount, 0);
    const adjustedPrice = comp.price + netAdjustment;

    return {
        ...comp,
        adjustments,
        netAdjustment,
        adjustedPrice
    };
};

export const generateCMAReport = (
    clientName: string,
    agent: { name: string; company: string; email: string; phone: string },
    subject: SubjectProperty,
    selectedComparables: ComparableProperty[]
): CMAReportData => {

    // 1. Calculate adjustments for all comps
    const processedComps = selectedComparables.map(comp => calculateAdjustments(subject, comp));

    // 2. Market Analysis Stats
    const totalComps = processedComps.length;
    const prices = processedComps.map(c => c.price);
    const adjustedPrices = processedComps.map(c => c.adjustedPrice);

    const lowestPrice = Math.min(...adjustedPrices);
    const highestPrice = Math.max(...adjustedPrices);

    const sumPrice = prices.reduce((a, b) => a + b, 0);
    const sumAdjustedPrice = adjustedPrices.reduce((a, b) => a + b, 0);

    const averagePrice = Math.round(sumPrice / totalComps);
    const averageAdjustedPrice = Math.round(sumAdjustedPrice / totalComps);

    // Calculate average SqFt price
    const sumSqFtPrice = processedComps.reduce((a, b) => a + (b.price / b.size), 0);
    const averagePricePerSqFt = Math.round(sumSqFtPrice / totalComps);

    // 3. Valuation Recommendation
    // Simple algorithm: Weighted average favoring adjusted prices
    const suggestedPrice = Math.round(averageAdjustedPrice / 1000) * 1000; // Round to nearest 1000

    // Range is +/- 5% of suggested
    const lowRange = Math.round((suggestedPrice * 0.95) / 1000) * 1000;
    const highRange = Math.round((suggestedPrice * 1.05) / 1000) * 1000;

    return {
        id: `cma-${Date.now()}`,
        title: `CMA Report for ${subject.address}`,
        createdAt: new Date().toISOString(),
        createdBy: agent,
        clientName,
        subjectProperty: subject,
        comparables: processedComps,
        marketAnalysis: {
            averagePrice,
            averagePricePerSqFt,
            averageDaysOnMarket: 45, // Mock data for now
            lowestPrice,
            highestPrice,
            totalComparables: totalComps
        },
        valuation: {
            suggestedListPrice: suggestedPrice,
            lowRange,
            highRange,
            confidenceScore: 85, // Mock score
            reasoning: `Based on ${totalComps} comparable properties in the area, specifically analyzing adjusted values for recent sales.`
        }
    };
};

/**
 * Smart CMA Algorithm
 * Finds the best comparable properties from a list of listings
 * matching the subject property based on location, size, and features.
 */
export const findComparables = (
    subject: SubjectProperty,
    allListings: ComparableProperty[],
    maxResults: number = 4
): ComparableProperty[] => {

    // Helper to calculate similarity score (0-100)
    const calculateScore = (listing: ComparableProperty): number => {
        let score = 100;

        // 1. Location (Mock Distance check)
        // Ideally we use lat/lng, but here we penalize if towns don't match
        // In a real app, distance < 2km is ideal.
        if (listing.address !== subject.address && !listing.address.includes(subject.address.split(',')[0])) {
            score -= 30;
        }

        // 2. Bedrooms (Heavy penalty for big difference)
        const bedDiff = Math.abs(listing.bedrooms - subject.bedrooms);
        if (bedDiff === 1) score -= 10;
        else if (bedDiff > 1) score -= 25;

        // 3. Bathrooms
        const bathDiff = Math.abs(listing.bathrooms - subject.bathrooms);
        if (bathDiff >= 1) score -= 5 * bathDiff;

        // 4. Size (SqFt/Sqm) - +/- 20% is ideal
        if (listing.size && subject.size) {
            const sizeRatio = listing.size / subject.size;
            if (sizeRatio < 0.8 || sizeRatio > 1.2) score -= 15;
            else if (sizeRatio < 0.9 || sizeRatio > 1.1) score -= 5;
        }

        // 6. Status Recency (Sold recently is better)
        if (listing.status === 'Sold') score += 5;

        return Math.max(0, score);
    };

    // Calculate scores and sort
    const scoredListings = allListings.map(listing => ({
        listing,
        score: calculateScore(listing)
    }));

    // Filter out low scores (e.g., < 50) matches
    const bestMatches = scoredListings
        .filter(item => item.score > 50)
        .sort((a, b) => b.score - a.score)
        .slice(0, maxResults)
        .map(item => item.listing);

    return bestMatches;
};
