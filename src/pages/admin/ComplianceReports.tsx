import { useState, useEffect } from 'react';
import { client } from '../../lib/sanity';
import {
    AlertTriangle, CheckCircle, FileText, Image, MapPin, DollarSign
} from 'lucide-react';

interface QualityIssue {
    listingId: string;
    title: string;
    issues: string[];
    severity: 'high' | 'medium' | 'low';
}

interface ComplianceStats {
    totalListings: number;
    withoutPhotos: number;
    shortDescriptions: number;
    missingLocation: number;
    noCommission: number;
    overallCompliance: number;
}

export default function ComplianceReports() {
    const [stats, setStats] = useState<ComplianceStats>({
        totalListings: 0,
        withoutPhotos: 0,
        shortDescriptions: 0,
        missingLocation: 0,
        noCommission: 0,
        overallCompliance: 100
    });
    const [issues, setIssues] = useState<QualityIssue[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        analyzeCompliance();
    }, []);

    const analyzeCompliance = async () => {
        setIsLoading(true);
        try {
            // Fetch all listings with necessary fields
            const listings = await client.fetch(`*[_type == "propertyListing" && approvalStatus == "Approved"] {
                _id,
                title,
                description,
                images,
                district,
                town,
                commissionRate,
                price
            }`);

            const totalListings = listings.length;
            let withoutPhotos = 0;
            let shortDescriptions = 0;
            let missingLocation = 0;
            let noCommission = 0;
            const foundIssues: QualityIssue[] = [];

            listings.forEach((listing: any) => {
                const listingIssues: string[] = [];
                let severity: 'high' | 'medium' | 'low' = 'low';

                // Check photos
                if (!listing.images || listing.images.length < 3) {
                    withoutPhotos++;
                    listingIssues.push('Less than 3 photos');
                    severity = 'high';
                }

                // Check description
                if (!listing.description || listing.description.length < 100) {
                    shortDescriptions++;
                    listingIssues.push('Description too short (<100 characters)');
                    if (severity !== 'high') severity = 'medium';
                }

                // Check location
                if (!listing.district || !listing.town) {
                    missingLocation++;
                    listingIssues.push('Missing district or town information');
                    severity = 'high';
                }

                // Check commission
                if (!listing.commissionRate || listing.commissionRate <= 0) {
                    noCommission++;
                    listingIssues.push('No commission rate specified');
                    if (severity === 'low') severity = 'medium';
                }

                if (listingIssues.length > 0) {
                    foundIssues.push({
                        listingId: listing._id,
                        title: listing.title,
                        issues: listingIssues,
                        severity
                    });
                }
            });

            // Calculate overall compliance
            const totalIssues = withoutPhotos + shortDescriptions + missingLocation + noCommission;
            const maxPossibleIssues = totalListings * 4; // 4 checks per listing
            const compliance = maxPossibleIssues > 0
                ? Math.round(((maxPossibleIssues - totalIssues) / maxPossibleIssues) * 100)
                : 100;

            setStats({
                totalListings,
                withoutPhotos,
                shortDescriptions,
                missingLocation,
                noCommission,
                overallCompliance: compliance
            });

            setIssues(foundIssues.sort((a, b) => {
                const severityOrder = { high: 3, medium: 2, low: 1 };
                return severityOrder[b.severity] - severityOrder[a.severity];
            }));

        } catch (error) {
            console.error('Error analyzing compliance:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const getSeverityColor = (severity: string) => {
        switch (severity) {
            case 'high': return 'bg-red-100 text-red-700';
            case 'medium': return 'bg-yellow-100 text-yellow-700';
            case 'low': return 'bg-blue-100 text-blue-700';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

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
                <h1 className="text-3xl font-serif font-bold text-navy-900">Compliance Reports</h1>
                <p className="text-gray-500 mt-1">Data quality analysis and compliance monitoring</p>
            </div>

            {/* Overall Compliance Score */}
            <div className="bg-gradient-to-r from-navy-900 to-navy-800 rounded-xl p-8 mb-6 text-white">
                <div className="text-center">
                    <p className="text-gold-400 mb-2">Overall Data Quality Score</p>
                    <p className="text-6xl font-bold mb-2">{stats.overallCompliance}%</p>
                    <p className="text-navy-300">Based on {stats.totalListings} approved listings</p>
                </div>
            </div>

            {/* Issue Summary Cards */}
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div className="bg-white rounded-lg border border-gray-100 p-4">
                    <div className="flex items-center justify-between mb-2">
                        <Image className="w-5 h-5 text-red-500" />
                        <span className={`px-2 py-1 rounded text-xs font-semibold ${stats.withoutPhotos > 0 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                            {stats.withoutPhotos > 0 ? 'Issues' : 'Good'}
                        </span>
                    </div>
                    <p className="text-2xl font-bold text-navy-900">{stats.withoutPhotos}</p>
                    <p className="text-sm text-gray-500">Insufficient Photos</p>
                </div>

                <div className="bg-white rounded-lg border border-gray-100 p-4">
                    <div className="flex items-center justify-between mb-2">
                        <FileText className="w-5 h-5 text-yellow-500" />
                        <span className={`px-2 py-1 rounded text-xs font-semibold ${stats.shortDescriptions > 0 ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>
                            {stats.shortDescriptions > 0 ? 'Issues' : 'Good'}
                        </span>
                    </div>
                    <p className="text-2xl font-bold text-navy-900">{stats.shortDescriptions}</p>
                    <p className="text-sm text-gray-500">Short Descriptions</p>
                </div>

                <div className="bg-white rounded-lg border border-gray-100 p-4">
                    <div className="flex items-center justify-between mb-2">
                        <MapPin className="w-5 h-5 text-orange-500" />
                        <span className={`px-2 py-1 rounded text-xs font-semibold ${stats.missingLocation > 0 ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'}`}>
                            {stats.missingLocation > 0 ? 'Issues' : 'Good'}
                        </span>
                    </div>
                    <p className="text-2xl font-bold text-navy-900">{stats.missingLocation}</p>
                    <p className="text-sm text-gray-500">Missing Location</p>
                </div>

                <div className="bg-white rounded-lg border border-gray-100 p-4">
                    <div className="flex items-center justify-between mb-2">
                        <DollarSign className="w-5 h-5 text-blue-500" />
                        <span className={`px-2 py-1 rounded text-xs font-semibold ${stats.noCommission > 0 ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>
                            {stats.noCommission > 0 ? 'Issues' : 'Good'}
                        </span>
                    </div>
                    <p className="text-2xl font-bold text-navy-900">{stats.noCommission}</p>
                    <p className="text-sm text-gray-500">No Commission Rate</p>
                </div>
            </div>

            {/* Detailed Issues */}
            <div className="bg-white rounded-xl border border-gray-100 p-6">
                <h2 className="font-bold text-navy-900 mb-4">Listings with Quality Issues</h2>

                {issues.length === 0 ? (
                    <div className="text-center py-12">
                        <CheckCircle className="w-12 h-12 mx-auto mb-3 text-green-500" />
                        <p className="text-gray-500">All listings meet quality standards!</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {issues.map((issue, index) => (
                            <div
                                key={index}
                                className="border border-gray-200 rounded-lg p-4"
                            >
                                <div className="flex items-start justify-between mb-2">
                                    <div className="flex-1">
                                        <h4 className="font-medium text-navy-900">{issue.title}</h4>
                                        <p className="text-xs text-gray-500 mt-1">ID: {issue.listingId.slice(-8)}</p>
                                    </div>
                                    <span className={`px-2 py-1 rounded text-xs font-semibold ${getSeverityColor(issue.severity)}`}>
                                        {issue.severity.toUpperCase()}
                                    </span>
                                </div>
                                <ul className="space-y-1 mt-3">
                                    {issue.issues.map((item, idx) => (
                                        <li key={idx} className="text-sm text-gray-600 flex items-center gap-2">
                                            <AlertTriangle className="w-3 h-3 text-orange-500" />
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
