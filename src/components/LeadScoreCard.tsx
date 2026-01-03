import { TrendingUp, AlertCircle, CheckCircle2, Zap } from 'lucide-react';
import { calculateLeadScore, getLeadTier, getRecommendedActions } from '../utils/leadScoring';

interface LeadScoreCardProps {
    clientData: {
        status: string;
        clientType: string;
        source?: string;
        tags?: string[];
        lastContact?: string;
        nextFollowUp?: string;
        favoriteListings?: any[];
        savedSearches?: any[];
        notes?: any[];
        tasks?: any[];
        createdAt: string;
        preferences?: any;
        email?: string;
        phone?: string;
    };
}

export default function LeadScoreCard({ clientData }: LeadScoreCardProps) {
    const completedTasks = clientData.tasks?.filter(t => t.completed).length || 0;
    const daysSinceCreated = Math.floor(
        (Date.now() - new Date(clientData.createdAt).getTime()) / (1000 * 60 * 60 * 24)
    );

    const score = calculateLeadScore({
        status: clientData.status,
        clientType: clientData.clientType,
        source: clientData.source || 'Other',
        tags: clientData.tags,
        lastContact: clientData.lastContact,
        nextFollowUp: clientData.nextFollowUp,
        favoriteListingsCount: clientData.favoriteListings?.length || 0,
        savedSearchesCount: clientData.savedSearches?.length || 0,
        notesCount: clientData.notes?.length || 0,
        tasksCount: clientData.tasks?.length || 0,
        completedTasksCount: completedTasks,
        daysSinceCreated,
        hasPreferences: !!clientData.preferences,
        hasEmail: !!clientData.email,
        hasPhone: !!clientData.phone,
        timeline: clientData.preferences?.timeline
    });

    const tier = getLeadTier(score);
    const actions = getRecommendedActions(score, {
        status: clientData.status,
        clientType: clientData.clientType,
        source: clientData.source || 'Other',
        tags: clientData.tags,
        lastContact: clientData.lastContact,
        hasEmail: !!clientData.email,
        hasPhone: !!clientData.phone,
        hasPreferences: !!clientData.preferences
    });

    const tierColors = {
        hot: {
            gradient: 'from-red-500 to-orange-500',
            bg: 'bg-red-50',
            text: 'text-red-700',
            icon: 'text-red-500'
        },
        warm: {
            gradient: 'from-yellow-500 to-orange-500',
            bg: 'bg-yellow-50',
            text: 'text-yellow-700',
            icon: 'text-yellow-500'
        },
        cold: {
            gradient: 'from-blue-500 to-cyan-500',
            bg: 'bg-blue-50',
            text: 'text-blue-700',
            icon: 'text-blue-500'
        }
    };

    const colors = tierColors[tier];

    return (
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            {/* Header with Score */}
            <div className={`bg-gradient-to-r ${colors.gradient} p-6 text-white`}>
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-sm opacity-90 mb-1 flex items-center gap-2">
                            <TrendingUp className="w-4 h-4" />
                            Lead Score
                        </p>
                        <p className="text-5xl font-bold">{score}</p>
                        <p className="text-sm opacity-75 mt-1">out of 100</p>
                    </div>
                    <div className="text-right">
                        <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur rounded-full px-4 py-2">
                            {tier === 'hot' && <Zap className="w-5 h-5" />}
                            {tier === 'warm' && <AlertCircle className="w-5 h-5" />}
                            {tier === 'cold' && <CheckCircle2 className="w-5 h-5" />}
                            <span className="font-bold capitalize">{tier} Lead</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Score Breakdown */}
            <div className="p-6">
                <h3 className="font-bold text-navy-900 mb-4">Score Breakdown</h3>

                <div className="space-y-3 mb-6">
                    {/* Status */}
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Lead Status</span>
                        <span className="font-medium text-navy-900">{clientData.status}</span>
                    </div>

                    {/* Engagement */}
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Engagement</span>
                        <span className="font-medium text-navy-900">
                            {(clientData.favoriteListings?.length || 0) + (clientData.savedSearches?.length || 0)} interactions
                        </span>
                    </div>

                    {/* Data Completeness */}
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Profile Completeness</span>
                        <span className="font-medium text-navy-900">
                            {[clientData.email, clientData.phone, clientData.preferences].filter(Boolean).length}/3
                        </span>
                    </div>

                    {/* Timeline */}
                    {clientData.preferences?.timeline && (
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-600">Timeline</span>
                            <span className="font-medium text-navy-900">{clientData.preferences.timeline}</span>
                        </div>
                    )}
                </div>

                {/* Progress Bar */}
                <div className="mb-6">
                    <div className="flex items-center justify-between text-xs mb-2">
                        <span className="text-gray-500">Score Progress</span>
                        <span className="font-medium text-gray-700">{score}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                        <div
                            className={`h-full bg-gradient-to-r ${colors.gradient} transition-all duration-500`}
                            style={{ width: `${score}%` }}
                        />
                    </div>
                </div>

                {/* Recommended Actions */}
                <div className={`${colors.bg} rounded-lg p-4`}>
                    <h4 className={`font-bold ${colors.text} mb-3 flex items-center gap-2`}>
                        <AlertCircle className="w-4 h-4" />
                        Recommended Actions
                    </h4>
                    <ul className="space-y-2">
                        {actions.map((action, idx) => (
                            <li key={idx} className="flex items-start gap-2 text-sm">
                                <span className={`${colors.text} mt-0.5`}>•</span>
                                <span className="text-gray-700">{action}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Score Factors Info */}
                <div className="mt-4 pt-4 border-t border-gray-100">
                    <details className="group">
                        <summary className="cursor-pointer text-sm text-gray-600 hover:text-navy-900 flex items-center gap-2">
                            <span>How is this score calculated?</span>
                            <svg
                                className="w-4 h-4 transition-transform group-open:rotate-180"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                        </summary>
                        <div className="mt-3 text-xs text-gray-600 space-y-1 pl-4">
                            <p>• Status & engagement (up to 30 points)</p>
                            <p>• Client type & source quality (up to 20 points)</p>
                            <p>• Engagement metrics (up to 20 points)</p>
                            <p>• Contact recency (up to 10 points)</p>
                            <p>• Timeline urgency (up to 5 points)</p>
                            <p>• Profile completeness (up to 5 points)</p>
                            <p>• Premium tags & bonuses (up to 15 points)</p>
                        </div>
                    </details>
                </div>
            </div>
        </div>
    );
}
