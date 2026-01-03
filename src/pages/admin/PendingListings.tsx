import { useState, useEffect } from 'react';
import { client, writeClient } from '../../lib/sanity';
import { useAuth } from '../../context/AuthContext';
import {
    Check, X, Eye, AlertCircle, Filter, Search
} from 'lucide-react';

interface PendingListing {
    _id: string;
    title: string;
    price: number;
    district: string;
    propertyType: string;
    approvalStatus: string;
    qualityScore?: number;
    images?: any[];
    member: {
        _id: string;
        name: string;
    };
    _createdAt: string;
}

export default function PendingListings() {
    const { user } = useAuth();
    const [listings, setListings] = useState<PendingListing[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [filter, setFilter] = useState<string>('Pending Review');
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        fetchListings();
    }, [filter]);

    const fetchListings = async () => {
        setIsLoading(true);
        try {
            const query = `*[_type == "propertyListing" && approvalStatus == $status] | order(_createdAt desc) {
                _id,
                title,
                price,
                district,
                propertyType,
                approvalStatus,
                qualityScore,
                images,
                member->{_id, name},
                _createdAt
            }`;

            const result = await client.fetch(query, { status: filter });
            setListings(result);
        } catch (error) {
            console.error('Error fetching listings:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const approveListing = async (listingId: string) => {
        try {
            await writeClient
                .patch(listingId)
                .set({
                    approvalStatus: 'Approved',
                    approvedBy: { _type: 'reference', _ref: user?.memberId },
                    approvalDate: new Date().toISOString()
                })
                .commit();

            await fetchListings();
            alert('Listing approved successfully!');
        } catch (error) {
            console.error('Error approving listing:', error);
            alert('Failed to approve listing');
        }
    };

    const rejectListing = async (listingId: string) => {
        const reason = prompt('Please provide a rejection reason:');
        if (!reason) return;

        try {
            await writeClient
                .patch(listingId)
                .set({
                    approvalStatus: 'Rejected',
                    rejectionReason: reason
                })
                .commit();

            await fetchListings();
            alert('Listing rejected');
        } catch (error) {
            console.error('Error rejecting listing:', error);
            alert('Failed to reject listing');
        }
    };

    const getQualityColor = (score?: number) => {
        if (!score) return 'text-gray-400';
        if (score >= 80) return 'text-green-600';
        if (score >= 60) return 'text-yellow-600';
        return 'text-red-600';
    };

    const filteredListings = listings.filter(listing =>
        listing.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        listing.district.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="p-6 max-w-7xl mx-auto">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-3xl font-serif font-bold text-navy-900">Listing Review Queue</h1>
                <p className="text-gray-500 mt-1">Review and approve property listings</p>
            </div>

            {/* Filters */}
            <div className="mb-6 flex gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search listings..."
                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg"
                    />
                </div>
                <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    className="px-4 py-2 border border-gray-200 rounded-lg bg-white"
                >
                    <option value="Pending Review">Pending Review</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                    <option value="Draft">Draft</option>
                </select>
            </div>

            {/* Listings */}
            {isLoading ? (
                <div className="text-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold-500 mx-auto"></div>
                </div>
            ) : filteredListings.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-xl border border-gray-100">
                    <AlertCircle className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p className="text-gray-500">No listings found</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {filteredListings.map((listing) => (
                        <div
                            key={listing._id}
                            className="bg-white rounded-xl border border-gray-100 p-6"
                        >
                            <div className="flex gap-6">
                                {/* Thumbnail */}
                                <div className="w-32 h-32 bg-gray-100 rounded-lg flex-shrink-0 overflow-hidden">
                                    {listing.images?.[0] ? (
                                        <img
                                            src={`${listing.images[0].asset?._ref ? `https://cdn.sanity.io/images/your-project-id/production/${listing.images[0].asset._ref.replace('image-', '').replace(/-(\w+)$/, '.$1')}` : '/placeholder.jpg'}`}
                                            alt={listing.title}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                                            No image
                                        </div>
                                    )}
                                </div>

                                {/* Details */}
                                <div className="flex-1">
                                    <div className="flex items-start justify-between mb-2">
                                        <div>
                                            <h3 className="font-bold text-navy-900 text-lg">{listing.title}</h3>
                                            <p className="text-sm text-gray-500">
                                                {listing.district} • {listing.propertyType} • Listed by {listing.member.name}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-bold text-gold-600 text-lg">
                                                GHS {listing.price.toLocaleString()}
                                            </p>
                                            {listing.qualityScore !== undefined && (
                                                <p className={`text-sm font-medium ${getQualityColor(listing.qualityScore)}`}>
                                                    Quality: {listing.qualityScore}%
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <p className="text-sm text-gray-500 mb-4">
                                        Submitted {new Date(listing._createdAt).toLocaleDateString()}
                                    </p>

                                    {/* Actions */}
                                    {listing.approvalStatus === 'Pending Review' && (
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => window.open(`/listings/${listing._id}`, '_blank')}
                                                className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
                                            >
                                                <Eye className="w-4 h-4" />
                                                View Details
                                            </button>
                                            <button
                                                onClick={() => approveListing(listing._id)}
                                                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                                            >
                                                <Check className="w-4 h-4" />
                                                Approve
                                            </button>
                                            <button
                                                onClick={() => rejectListing(listing._id)}
                                                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                                            >
                                                <X className="w-4 h-4" />
                                                Reject
                                            </button>
                                        </div>
                                    )}

                                    {listing.approvalStatus === 'Approved' && (
                                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
                                            <Check className="w-4 h-4" />
                                            Approved
                                        </div>
                                    )}

                                    {listing.approvalStatus === 'Rejected' && (
                                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm">
                                            <X className="w-4 h-4" />
                                            Rejected
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
