import { useState, useEffect } from 'react';
import { client, writeClient } from '../lib/sanity';
import { useAuth } from '../context/AuthContext';
import {
    DollarSign,
    Calendar,
    User,
    FileText,
    CheckCircle,
    XCircle,
    Clock,
    RotateCcw,
    AlertCircle
} from 'lucide-react';

interface Offer {
    _id: string;
    listing: {
        _id: string;
        title: string;
        price: number;
    };
    buyerAgent: {
        _id: string;
        name: string;
    };
    buyerName: string;
    offerPrice: number;
    offerDate: string;
    expirationDate?: string;
    status: string;
    terms?: string;
}

export default function Offers() {
    const { user } = useAuth();
    const [offers, setOffers] = useState<Offer[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('new');

    useEffect(() => {
        if (user?.memberId) {
            fetchOffers();
        }
    }, [user, statusFilter]);

    const fetchOffers = async () => {
        setIsLoading(true);
        try {
            const statusCondition = statusFilter !== 'all'
                ? `&& status == "${statusFilter}"`
                : '';

            const query = `*[_type == "offer" && listing->member._ref == $memberId ${statusCondition}] | order(offerDate desc) {
                _id,
                listing->{_id, title, price},
                buyerAgent->{_id, name},
                buyerName,
                offerPrice,
                offerDate,
                expirationDate,
                status,
                terms
            }`;

            const results = await client.fetch(query, { memberId: user?.memberId });
            setOffers(results);
        } catch (error) {
            console.error('Error fetching offers:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const updateOfferStatus = async (offerId: string, newStatus: string) => {
        try {
            await writeClient.patch(offerId).set({ status: newStatus }).commit();
            fetchOffers();
        } catch (error) {
            console.error('Error updating offer:', error);
            alert('Failed to update offer status');
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'new': return 'bg-blue-100 text-blue-700';
            case 'countered': return 'bg-purple-100 text-purple-700';
            case 'accepted': return 'bg-green-100 text-green-700';
            case 'rejected': return 'bg-red-100 text-red-700';
            case 'withdrawn': return 'bg-gray-100 text-gray-700';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('en-GH', {
            style: 'currency',
            currency: 'GHS',
            maximumFractionDigits: 0
        }).format(price);
    };

    const calculateDifference = (offerPrice: number, listPrice: number) => {
        const diff = offerPrice - listPrice;
        const percentage = ((diff / listPrice) * 100).toFixed(1);
        return { diff, percentage };
    };

    return (
        <div className="p-6 max-w-7xl mx-auto">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-serif font-bold text-navy-900">Purchase Offers</h1>
                <p className="text-gray-500 mt-1">Manage incoming offers on your listings</p>
            </div>

            {/* Filters */}
            <div className="mb-6 flex items-center gap-3">
                <div className="flex gap-2">
                    {['all', 'new', 'countered', 'accepted', 'rejected'].map((status) => (
                        <button
                            key={status}
                            onClick={() => setStatusFilter(status)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${statusFilter === status
                                ? 'bg-navy-900 text-white'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }`}
                        >
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                        </button>
                    ))}
                </div>
            </div>

            {/* Offers List */}
            {isLoading ? (
                <div className="flex items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold-500"></div>
                </div>
            ) : offers.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-xl border border-gray-100">
                    <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p className="text-gray-500">No offers found</p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {offers.map((offer) => {
                        const { diff, percentage } = calculateDifference(
                            offer.offerPrice,
                            offer.listing.price
                        );
                        const isExpired = offer.expirationDate
                            ? new Date(offer.expirationDate) < new Date()
                            : false;

                        return (
                            <div
                                key={offer._id}
                                className="bg-white rounded-xl border border-gray-100 p-6"
                            >
                                <div className="flex items-start justify-between mb-4">
                                    <div>
                                        <h3 className="font-bold text-navy-900 text-lg mb-1">
                                            {offer.listing.title}
                                        </h3>
                                        <p className="text-sm text-gray-500">
                                            List Price: {formatPrice(offer.listing.price)}
                                        </p>
                                    </div>
                                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(offer.status)}`}>
                                        {offer.status.toUpperCase()}
                                    </span>
                                </div>

                                <div className="grid md:grid-cols-4 gap-4 mb-4">
                                    <div className="flex items-center gap-2">
                                        <DollarSign className="w-4 h-4 text-gray-400" />
                                        <div>
                                            <p className="text-xs text-gray-500">Offer Price</p>
                                            <p className="font-bold text-navy-900">
                                                {formatPrice(offer.offerPrice)}
                                            </p>
                                            <p className={`text-xs ${diff >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                {diff >= 0 ? '+' : ''}{formatPrice(diff)} ({percentage}%)
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <User className="w-4 h-4 text-gray-400" />
                                        <div>
                                            <p className="text-xs text-gray-500">Buyer</p>
                                            <p className="font-medium text-navy-900">{offer.buyerName}</p>
                                            <p className="text-xs text-gray-500">{offer.buyerAgent.name}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <Calendar className="w-4 h-4 text-gray-400" />
                                        <div>
                                            <p className="text-xs text-gray-500">Offer Date</p>
                                            <p className="font-medium text-navy-900">
                                                {new Date(offer.offerDate).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <Clock className="w-4 h-4 text-gray-400" />
                                        <div>
                                            <p className="text-xs text-gray-500">Expires</p>
                                            <p className={`font-medium ${isExpired ? 'text-red-600' : 'text-navy-900'}`}>
                                                {offer.expirationDate
                                                    ? new Date(offer.expirationDate).toLocaleDateString()
                                                    : 'No expiration'
                                                }
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {offer.terms && (
                                    <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                                        <p className="text-xs text-gray-500 mb-1">Terms & Conditions</p>
                                        <p className="text-sm text-gray-700">{offer.terms}</p>
                                    </div>
                                )}

                                {offer.status === 'new' && !isExpired && (
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => updateOfferStatus(offer._id, 'accepted')}
                                            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-medium"
                                        >
                                            <CheckCircle className="w-4 h-4" />
                                            Accept
                                        </button>
                                        <button
                                            onClick={() => updateOfferStatus(offer._id, 'countered')}
                                            className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm font-medium"
                                        >
                                            <RotateCcw className="w-4 h-4" />
                                            Counter
                                        </button>
                                        <button
                                            onClick={() => updateOfferStatus(offer._id, 'rejected')}
                                            className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm font-medium"
                                        >
                                            <XCircle className="w-4 h-4" />
                                            Reject
                                        </button>
                                    </div>
                                )}

                                {isExpired && offer.status === 'new' && (
                                    <div className="flex items-center gap-2 text-red-600 text-sm">
                                        <AlertCircle className="w-4 h-4" />
                                        This offer has expired
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
