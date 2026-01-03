/**
 * Lead Scoring Calculator
 * Automatically calculates lead scores based on various engagement metrics
 */

interface LeadScoreFactors {
    status: string;
    clientType: string;
    source: string;
    tags?: string[];
    lastContact?: string;
    nextFollowUp?: string;
    favoriteListingsCount?: number;
    savedSearchesCount?: number;
    notesCount?: number;
    tasksCount?: number;
    completedTasksCount?: number;
    daysSinceCreated?: number;
    hasPreferences?: boolean;
    hasEmail?: boolean;
    hasPhone?: boolean;
    timeline?: string;
}

export function calculateLeadScore(factors: LeadScoreFactors): number {
    let score = 0;

    // Base Status Score (0-30 points)
    const statusScores: Record<string, number> = {
        'New Lead': 10,
        'Contacted': 15,
        'Qualified': 20,
        'Active': 25,
        'Under Contract': 30,
        'Closed': 5,
        'Lost': 0,
        'Inactive': 5
    };
    score += statusScores[factors.status] || 0;

    // Client Type Score (0-10 points)
    const clientTypeScores: Record<string, number> = {
        'Buyer': 10,
        'Seller': 8,
        'Both': 10,
        'Tenant': 5,
        'Landlord': 6
    };
    score += clientTypeScores[factors.clientType] || 0;

    // Lead Source Quality (0-10 points)
    const sourceScores: Record<string, number> = {
        'Referral': 10,
        'Website Inquiry': 8,
        'Showing Request': 9,
        'Open House': 7,
        'Email Campaign': 6,
        'Social Media': 6,
        'Phone Call': 7,
        'Walk-in': 5,
        'Other': 4
    };
    score += sourceScores[factors.source] || 0;

    // Premium Tags (0-15 points)
    if (factors.tags && factors.tags.length > 0) {
        const premiumTags: Record<string, number> = {
            'Hot Lead': 5,
            'VIP': 4,
            'Pre-Approved': 4,
            'Cash Buyer': 4,
            'Investor': 3,
            'First-Time Buyer': 2,
            'Relocation': 2,
            'Referral': 3
        };
        factors.tags.forEach(tag => {
            score += premiumTags[tag] || 0;
        });
        // Cap tag bonus at 15
        score = Math.min(score, score - Math.max(0, factors.tags.reduce((sum, tag) => sum + (premiumTags[tag] || 0), 0) - 15));
    }

    // Engagement Score (0-20 points)
    const favoritePoints = Math.min((factors.favoriteListingsCount || 0) * 2, 8);
    const searchPoints = Math.min((factors.savedSearchesCount || 0) * 2, 6);
    const notesPoints = Math.min((factors.notesCount || 0), 3);
    const tasksPoints = Math.min((factors.tasksCount || 0), 3);
    score += favoritePoints + searchPoints + notesPoints + tasksPoints;

    // Recency Score (0-10 points)
    if (factors.lastContact) {
        const daysSinceContact = Math.floor(
            (Date.now() - new Date(factors.lastContact).getTime()) / (1000 * 60 * 60 * 24)
        );
        if (daysSinceContact <= 7) score += 10;
        else if (daysSinceContact <= 14) score += 7;
        else if (daysSinceContact <= 30) score += 4;
        else if (daysSinceContact <= 60) score += 2;
    }

    // Timeline/Urgency Score (0-5 points)
    const timelineScores: Record<string, number> = {
        'Immediate (0-30 days)': 5,
        'Short-term (1-3 months)': 4,
        'Medium-term (3-6 months)': 3,
        'Long-term (6+ months)': 2,
        'Just browsing': 1
    };
    score += factors.timeline ? (timelineScores[factors.timeline] || 0) : 0;

    // Data Completeness Bonus (0-5 points)
    let completeness = 0;
    if (factors.hasEmail) completeness += 1;
    if (factors.hasPhone) completeness += 1;
    if (factors.hasPreferences) completeness += 2;
    if (factors.favoriteListingsCount && factors.favoriteListingsCount > 0) completeness += 1;
    score += completeness;

    // Ensure score is between 0 and 100
    return Math.min(Math.max(Math.round(score), 0), 100);
}

/**
 * Get lead quality tier based on score
 */
export function getLeadTier(score: number): 'hot' | 'warm' | 'cold' {
    if (score >= 70) return 'hot';
    if (score >= 40) return 'warm';
    return 'cold';
}

/**
 * Get recommended actions based on lead score
 */
export function getRecommendedActions(score: number, factors: LeadScoreFactors): string[] {
    const actions: string[] = [];

    if (score >= 70) {
        actions.push('🔥 Priority follow-up required');
        actions.push('Schedule property showing');
        actions.push('Prepare personalized property recommendations');
    } else if (score >= 40) {
        actions.push('Regular check-in recommended');
        actions.push('Share relevant listings');
        actions.push('Nurture with email campaigns');
    } else {
        actions.push('Add to low-priority nurture campaign');
        actions.push('Gather more information about preferences');
    }

    // Specific recommendations based on missing data
    if (!factors.hasEmail) actions.push('⚠️ Collect email address');
    if (!factors.hasPhone) actions.push('⚠️ Collect phone number');
    if (!factors.hasPreferences) actions.push('⚠️ Update property preferences');

    if (factors.lastContact) {
        const daysSinceContact = Math.floor(
            (Date.now() - new Date(factors.lastContact).getTime()) / (1000 * 60 * 60 * 24)
        );
        if (daysSinceContact > 14) {
            actions.push(`⏰ No contact in ${daysSinceContact} days - follow up needed`);
        }
    }

    return actions;
}
