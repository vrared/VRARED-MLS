import { useState, useEffect } from 'react';
import { client } from '../../lib/sanity';
import { useNavigate } from 'react-router-dom';
import {
    Users,
    Home,
    CheckCircle,
    Clock,
    XCircle,
    AlertTriangle,
    TrendingUp,
    FileText
} from 'lucide-react';

interface DashboardStats {
    totalMembers: number;
    activeMembers: number;
    pendingMembers: number;
    totalListings: number;
    pendingApproval: number;
    approvedListings: number;
    rejectedListings: number;
    avgQualityScore: number;
}

export default function AdminDashboard() {
    const navigate = useNavigate();
    const [stats, setStats] = useState<DashboardStats>({
        totalMembers: 0,
        activeMembers: 0,
        pendingMembers: 0,
        totalListings: 0,
        pendingApproval: 0,
        approvedListings: 0,
        rejectedListings: 0,
        avgQualityScore: 0
    });
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchDashboardStats();
    }, []);

    const fetchDashboardStats = async () => {
        setIsLoading(true);
        try {
            // Fetch all stats in parallel
            const [
                totalMembers,
                activeMembers,
                pendingMembers,
                totalListings,
                pendingApproval,
                approvedListings,
                rejectedListings,
                listingsWithQuality
            ] = await Promise.all([
                client.fetch(`count(*[_type == "member"])`),
                client.fetch(`count(*[_type == "member" && status == "Verified"])`),
                client.fetch(`count(*[_type == "member" && status == "Pending"])`),
                client.fetch(`count(*[_type == "propertyListing"])`),
                client.fetch(`count(*[_type == "propertyListing" && approvalStatus == "Pending Review"])`),
                client.fetch(`count(*[_type == "propertyListing" && approvalStatus == "Approved"])`),
                client.fetch(`count(*[_type == "propertyListing" && approvalStatus == "Rejected"])`),
                client.fetch(`*[_type == "propertyListing" && defined(qualityScore)]{qualityScore}`)
            ]);

            // Calculate average quality score
            const avgQuality = listingsWithQuality.length > 0
                ? listingsWithQuality.reduce((sum: number, l: any) => sum + (l.qualityScore || 0), 0) / listingsWithQuality.length
                : 0;

            setStats({
                totalMembers,
                activeMembers,
                pendingMembers,
                totalListings,
                pendingApproval,
                approvedListings,
                rejectedListings,
                avgQualityScore: Math.round(avgQuality)
            });
        } catch (error) {
            console.error('Error fetching dashboard stats:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const statCards = [
        {
            title: 'Total Members',
            value: stats.totalMembers,
            icon: Users,
            color: 'bg-blue-500',
            textColor: 'text-blue-700',
            bgColor: 'bg-blue-50'
        },
        {
            title: 'Active Members',
            value: stats.activeMembers,
            icon: CheckCircle,
            color: 'bg-green-500',
            textColor: 'text-green-700',
            bgColor: 'bg-green-50'
        },
        {
            title: 'Pending Members',
            value: stats.pendingMembers,
            icon: Clock,
            color: 'bg-yellow-500',
            textColor: 'text-yellow-700',
            bgColor: 'bg-yellow-50',
            action: () => navigate('/admin/members')
        },
        {
            title: 'Total Listings',
            value: stats.totalListings,
            icon: Home,
            color: 'bg-purple-500',
            textColor: 'text-purple-700',
            bgColor: 'bg-purple-50'
        },
        {
            title: 'Pending Approval',
            value: stats.pendingApproval,
            icon: AlertTriangle,
            color: 'bg-orange-500',
            textColor: 'text-orange-700',
            bgColor: 'bg-orange-50',
            action: () => navigate('/admin/pending-listings')
        },
        {
            title: 'Approved Listings',
            value: stats.approvedListings,
            icon: CheckCircle,
            color: 'bg-green-500',
            textColor: 'text-green-700',
            bgColor: 'bg-green-50'
        },
        {
            title: 'Rejected Listings',
            value: stats.rejectedListings,
            icon: XCircle,
            color: 'bg-red-500',
            textColor: 'text-red-700',
            bgColor: 'bg-red-50'
        },
        {
            title: 'Avg Quality Score',
            value: `${stats.avgQualityScore}%`,
            icon: TrendingUp,
            color: 'bg-gold-500',
            textColor: 'text-gold-700',
            bgColor: 'bg-gold-50'
        }
    ];

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold-500"></div>
            </div>
        );
    }

    return (
        <div className="p-6 max-w-7xl mx-auto">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-3xl font-serif font-bold text-navy-900">Admin Dashboard</h1>
                <p className="text-gray-500 mt-1">MLS System Overview & Management</p>
            </div>

            {/* Stats Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {statCards.map((card, index) => {
                    const Icon = card.icon;
                    return (
                        <div
                            key={index}
                            onClick={card.action}
                            className={`bg-white rounded-xl border border-gray-100 p-6 ${card.action ? 'cursor-pointer hover:shadow-lg transition-shadow' : ''
                                }`}
                        >
                            <div className="flex items-center justify-between mb-3">
                                <div className={`p-3 rounded-lg ${card.bgColor}`}>
                                    <Icon className={`w-6 h-6 ${card.textColor}`} />
                                </div>
                            </div>
                            <h3 className="text-2xl font-bold text-navy-900 mb-1">{card.value}</h3>
                            <p className="text-sm text-gray-500">{card.title}</p>
                        </div>
                    );
                })}
            </div>

            {/* Quick Actions */}
            <div className="grid md:grid-cols-3 gap-6">
                <button
                    onClick={() => navigate('/admin/pending-listings')}
                    className="bg-white rounded-xl border-2 border-orange-200 p-6 hover:border-orange-500 hover:shadow-lg transition-all group"
                >
                    <div className="flex items-center gap-4">
                        <div className="p-4 bg-orange-50 rounded-lg group-hover:bg-orange-100 transition-colors">
                            <AlertTriangle className="w-8 h-8 text-orange-600" />
                        </div>
                        <div className="text-left">
                            <h3 className="font-bold text-navy-900 text-lg mb-1">Review Listings</h3>
                            <p className="text-sm text-gray-600">{stats.pendingApproval} pending approval</p>
                        </div>
                    </div>
                </button>

                <button
                    onClick={() => navigate('/admin/members')}
                    className="bg-white rounded-xl border-2 border-blue-200 p-6 hover:border-blue-500 hover:shadow-lg transition-all group"
                >
                    <div className="flex items-center gap-4">
                        <div className="p-4 bg-blue-50 rounded-lg group-hover:bg-blue-100 transition-colors">
                            <Users className="w-8 h-8 text-blue-600" />
                        </div>
                        <div className="text-left">
                            <h3 className="font-bold text-navy-900 text-lg mb-1">Manage Members</h3>
                            <p className="text-sm text-gray-600">{stats.pendingMembers} pending verification</p>
                        </div>
                    </div>
                </button>

                <button
                    onClick={() => navigate('/admin/compliance')}
                    className="bg-white rounded-xl border-2 border-green-200 p-6 hover:border-green-500 hover:shadow-lg transition-all group"
                >
                    <div className="flex items-center gap-4">
                        <div className="p-4 bg-green-50 rounded-lg group-hover:bg-green-100 transition-colors">
                            <FileText className="w-8 h-8 text-green-600" />
                        </div>
                        <div className="text-left">
                            <h3 className="font-bold text-navy-900 text-lg mb-1">Compliance Reports</h3>
                            <p className="text-sm text-gray-600">Data quality & checks</p>
                        </div>
                    </div>
                </button>
            </div>

            {/* Alert Section */}
            {stats.pendingApproval > 0 && (
                <div className="mt-8 bg-orange-50 border border-orange-200 rounded-xl p-4">
                    <div className="flex items-center gap-3">
                        <AlertTriangle className="w-5 h-5 text-orange-600" />
                        <div>
                            <p className="font-medium text-orange-900">
                                {stats.pendingApproval} listing{stats.pendingApproval !== 1 ? 's' : ''} awaiting review
                            </p>
                            <p className="text-sm text-orange-700">
                                Review and approve listings to maintain data quality
                            </p>
                        </div>
                        <button
                            onClick={() => navigate('/admin/pending-listings')}
                            className="ml-auto px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 text-sm font-medium"
                        >
                            Review Now
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
