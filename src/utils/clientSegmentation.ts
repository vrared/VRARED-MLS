/**
 * Client Segmentation Utility
 * Advanced filtering, presets, and export functionality for CRM
 */

import { calculateLeadScore, getLeadTier } from './leadScoring';

interface Client {
    _id: string;
    name: string;
    email?: string;
    phone?: string;
    status: string;
    clientType: string;
    source: string;
    tags?: string[];
    timeline?: string;
    lastContact?: string;
    nextFollowUp?: string;
    favoriteListings?: any[];
    savedSearches?: any[];
    notes?: any[];
    tasks?: any[];
    preferences?: any;
    createdAt?: string;
}

export interface FilterCriteria {
    leadTiers?: ('hot' | 'warm' | 'cold')[];
    statuses?: string[];
    clientTypes?: string[];
    sources?: string[];
    tags?: string[];
    timelines?: string[];
    hasEmail?: boolean;
    hasPhone?: boolean;
    hasPreferences?: boolean;
    minScore?: number;
    maxScore?: number;
    contactedInDays?: number;
    notContactedInDays?: number;
    hasUpcomingFollowUp?: boolean;
    hasOverdueFollowUp?: boolean;
}

export interface FilterPreset {
    id: string;
    name: string;
    description: string;
    criteria: FilterCriteria;
    icon?: string;
}

/**
 * Built-in filter presets
 */
export const FILTER_PRESETS: FilterPreset[] = [
    {
        id: 'hot-leads',
        name: 'Hot Leads',
        description: 'High-priority leads requiring immediate attention',
        criteria: {
            leadTiers: ['hot'],
            statuses: ['New Lead', 'Contacted', 'Qualified', 'Active']
        },
        icon: '🔥'
    },
    {
        id: 'needs-follow-up',
        name: 'Needs Follow-Up',
        description: 'Clients not contacted in 7+ days',
        criteria: {
            notContactedInDays: 7,
            statuses: ['New Lead', 'Contacted', 'Qualified', 'Active']
        },
        icon: '⏰'
    },
    {
        id: 'overdue-follow-ups',
        name: 'Overdue Follow-Ups',
        description: 'Clients with past-due follow-up dates',
        criteria: {
            hasOverdueFollowUp: true
        },
        icon: '🚨'
    },
    {
        id: 'active-buyers',
        name: 'Active Buyers',
        description: 'Engaged buyers actively searching',
        criteria: {
            clientTypes: ['Buyer', 'Both'],
            statuses: ['Active', 'Qualified'],
            leadTiers: ['hot', 'warm']
        },
        icon: '🏠'
    },
    {
        id: 'vip-clients',
        name: 'VIP Clients',
        description: 'Premium clients with VIP or Hot Lead tags',
        criteria: {
            tags: ['VIP', 'Hot Lead', 'Pre-Approved', 'Cash Buyer']
        },
        icon: '⭐'
    },
    {
        id: 'referral-sources',
        name: 'Referral Sources',
        description: 'Clients who came from referrals',
        criteria: {
            sources: ['Referral'],
            statuses: ['Active', 'Qualified', 'Under Contract', 'Closed']
        },
        icon: '🤝'
    },
    {
        id: 'incomplete-profiles',
        name: 'Incomplete Profiles',
        description: 'Clients missing contact info or preferences',
        criteria: {
            hasEmail: false
        },
        icon: '⚠️'
    },
    {
        id: 'cold-leads',
        name: 'Cold Leads',
        description: 'Low-engagement leads for nurture campaigns',
        criteria: {
            leadTiers: ['cold'],
            statuses: ['New Lead', 'Contacted', 'Inactive']
        },
        icon: '❄️'
    }
];

/**
 * Apply filters to client list
 */
export function filterClients(clients: Client[], criteria: FilterCriteria): Client[] {
    return clients.filter(client => {
        // Calculate lead score and tier
        const score = calculateLeadScore({
            status: client.status,
            clientType: client.clientType,
            source: client.source || 'Other',
            tags: client.tags,
            lastContact: client.lastContact,
            nextFollowUp: client.nextFollowUp,
            favoriteListingsCount: client.favoriteListings?.length || 0,
            savedSearchesCount: client.savedSearches?.length || 0,
            notesCount: client.notes?.length || 0,
            tasksCount: client.tasks?.length || 0,
            hasPreferences: !!client.preferences,
            hasEmail: !!client.email,
            hasPhone: !!client.phone,
            timeline: client.timeline
        });
        const tier = getLeadTier(score);

        // Lead tier filter
        if (criteria.leadTiers && criteria.leadTiers.length > 0) {
            if (!criteria.leadTiers.includes(tier)) return false;
        }

        // Score range filter
        if (criteria.minScore !== undefined && score < criteria.minScore) return false;
        if (criteria.maxScore !== undefined && score > criteria.maxScore) return false;

        // Status filter
        if (criteria.statuses && criteria.statuses.length > 0) {
            if (!criteria.statuses.includes(client.status)) return false;
        }

        // Client type filter
        if (criteria.clientTypes && criteria.clientTypes.length > 0) {
            if (!criteria.clientTypes.includes(client.clientType)) return false;
        }

        // Source filter
        if (criteria.sources && criteria.sources.length > 0) {
            if (!client.source || !criteria.sources.includes(client.source)) return false;
        }

        // Tags filter (client must have at least one of the specified tags)
        if (criteria.tags && criteria.tags.length > 0) {
            if (!client.tags || !client.tags.some(tag => criteria.tags!.includes(tag))) {
                return false;
            }
        }

        // Timeline filter
        if (criteria.timelines && criteria.timelines.length > 0) {
            if (!client.timeline || !criteria.timelines.includes(client.timeline)) return false;
        }

        // Contact info filters
        if (criteria.hasEmail !== undefined) {
            if (criteria.hasEmail && !client.email) return false;
            if (!criteria.hasEmail && client.email) return false;
        }

        if (criteria.hasPhone !== undefined) {
            if (criteria.hasPhone && !client.phone) return false;
            if (!criteria.hasPhone && client.phone) return false;
        }

        if (criteria.hasPreferences !== undefined) {
            if (criteria.hasPreferences && !client.preferences) return false;
            if (!criteria.hasPreferences && client.preferences) return false;
        }

        // Last contact filters
        if (criteria.contactedInDays !== undefined && client.lastContact) {
            const daysSince = Math.floor(
                (Date.now() - new Date(client.lastContact).getTime()) / (1000 * 60 * 60 * 24)
            );
            if (daysSince > criteria.contactedInDays) return false;
        }

        if (criteria.notContactedInDays !== undefined) {
            if (!client.lastContact) return true; // Never contacted
            const daysSince = Math.floor(
                (Date.now() - new Date(client.lastContact).getTime()) / (1000 * 60 * 60 * 24)
            );
            if (daysSince < criteria.notContactedInDays) return false;
        }

        // Follow-up filters
        if (criteria.hasUpcomingFollowUp !== undefined) {
            const hasUpcoming = client.nextFollowUp && new Date(client.nextFollowUp) > new Date();
            if (criteria.hasUpcomingFollowUp && !hasUpcoming) return false;
            if (!criteria.hasUpcomingFollowUp && hasUpcoming) return false;
        }

        if (criteria.hasOverdueFollowUp !== undefined) {
            const isOverdue = client.nextFollowUp && new Date(client.nextFollowUp) < new Date();
            if (criteria.hasOverdueFollowUp && !isOverdue) return false;
            if (!criteria.hasOverdueFollowUp && isOverdue) return false;
        }

        return true;
    });
}

/**
 * Get statistics for filtered clients
 */
export function getSegmentStatistics(clients: Client[]) {
    const total = clients.length;

    const tierCounts = {
        hot: 0,
        warm: 0,
        cold: 0
    };

    const statusCounts: Record<string, number> = {};
    const typeCounts: Record<string, number> = {};

    let totalScore = 0;
    let withEmail = 0;
    let withPhone = 0;
    let withPreferences = 0;
    let overdueFollowUps = 0;

    clients.forEach(client => {
        // Calculate tier
        const score = calculateLeadScore({
            status: client.status,
            clientType: client.clientType,
            source: client.source || 'Other',
            tags: client.tags,
            lastContact: client.lastContact,
            favoriteListingsCount: client.favoriteListings?.length || 0,
            hasEmail: !!client.email,
            hasPhone: !!client.phone
        });
        const tier = getLeadTier(score);
        tierCounts[tier]++;
        totalScore += score;

        // Count by status
        statusCounts[client.status] = (statusCounts[client.status] || 0) + 1;

        // Count by type
        typeCounts[client.clientType] = (typeCounts[client.clientType] || 0) + 1;

        // Contact info
        if (client.email) withEmail++;
        if (client.phone) withPhone++;
        if (client.preferences) withPreferences++;

        // Overdue follow-ups
        if (client.nextFollowUp && new Date(client.nextFollowUp) < new Date()) {
            overdueFollowUps++;
        }
    });

    return {
        total,
        averageScore: total > 0 ? Math.round(totalScore / total) : 0,
        tierDistribution: tierCounts,
        statusDistribution: statusCounts,
        typeDistribution: typeCounts,
        contactInfo: {
            withEmail,
            withPhone,
            withPreferences,
            percentWithEmail: total > 0 ? Math.round((withEmail / total) * 100) : 0,
            percentWithPhone: total > 0 ? Math.round((withPhone / total) * 100) : 0
        },
        followUps: {
            overdue: overdueFollowUps
        }
    };
}

/**
 * Export clients to CSV
 */
export function exportToCSV(clients: Client[], filename: string = 'clients-export.csv') {
    const headers = [
        'Name',
        'Email',
        'Phone',
        'Status',
        'Client Type',
        'Source',
        'Tags',
        'Timeline',
        'Last Contact',
        'Next Follow-Up',
        'Lead Score',
        'Lead Tier'
    ];

    const rows = clients.map(client => {
        const score = calculateLeadScore({
            status: client.status,
            clientType: client.clientType,
            source: client.source || 'Other',
            tags: client.tags,
            lastContact: client.lastContact,
            favoriteListingsCount: client.favoriteListings?.length || 0,
            hasEmail: !!client.email,
            hasPhone: !!client.phone
        });
        const tier = getLeadTier(score);

        return [
            client.name,
            client.email || '',
            client.phone || '',
            client.status,
            client.clientType,
            client.source || '',
            client.tags?.join('; ') || '',
            client.timeline || '',
            client.lastContact || '',
            client.nextFollowUp || '',
            score.toString(),
            tier.toUpperCase()
        ];
    });

    const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    // Create download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
}
