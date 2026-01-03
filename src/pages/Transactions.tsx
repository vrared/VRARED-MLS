import { useState, useEffect } from 'react';
import { client } from '../lib/sanity';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import {
    FileText,
    Calendar,
    DollarSign,
    CheckCircle,
    Clock,
    AlertCircle,
    Plus,
    Filter
} from 'lucide-react';

interface Transaction {
    _id: string;
    listing: {
        _id: string;
        title: string;
        mainImage?: any;
    };
    buyerAgent?: {
        name: string;
    };
    listingAgent: {
        name: string;
    };
    status: string;
    contractPrice: number;
    closingDate: string;
    earnestMoney?: number;
}

export default function Transactions() {
    const { user } = useAuth();
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('all');

    useEffect(() => {
        if (user?.memberId) {
            fetchTransactions();
        }
    }, [user, statusFilter]);

    const fetchTransactions = async () => {
        setIsLoading(true);
        try {
            const statusCondition = statusFilter !== 'all'
                ? `&& status == "${statusFilter}"`
                : '';

            const query = `*[_type == "transaction" && (
                buyerAgent._ref == $memberId || 
                listingAgent._ref == $memberId
            ) ${statusCondition}] | order(_createdAt desc) {
                _id,
                listing->{_id, title, mainImage},
                buyerAgent->{name},
                listingAgent->{name},
                status,
                contractPrice,
                closingDate,
                earnestMoney
            }`;

            const results = await client.fetch(query, { memberId: user?.memberId });
            setTransactions(results);
        } catch (error) {
            console.error('Error fetching transactions:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'offer_pending': return 'bg-yellow-100 text-yellow-700';
            case 'under_contract': return 'bg-blue-100 text-blue-700';
            case 'inspection': return 'bg-purple-100 text-purple-700';
            case 'financing': return 'bg-orange-100 text-orange-700';
            case 'clear_to_close': return 'bg-green-100 text-green-700';
            case 'closed': return 'bg-gray-100 text-gray-700';
            case 'fell_through': return 'bg-red-100 text-red-700';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'closed': return <CheckCircle className="w-5 h-5 text-green-600" />;
            case 'fell_through': return <AlertCircle className="w-5 h-5 text-red-600" />;
            default: return <Clock className="w-5 h-5 text-blue-600" />;
        }
    };

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('en-GH', {
            style: 'currency',
            currency: 'GHS',
            maximumFractionDigits: 0
        }).format(price);
    };

    const formatStatus = (status: string) => {
        return status.replace(/_/g, ' ').toUpperCase();
    };

    return (
        <div className="p-6 max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-serif font-bold text-navy-900">Transactions</h1>
                    <p className="text-gray-500 mt-1">Track your deals from offer to closing</p>
                </div>

                <button className="flex items-center gap-2 px-4 py-2 bg-navy-900 text-white rounded-lg hover:bg-navy-800">
                    <Plus className="w-4 h-4" />
                    New Transaction
                </button>
            </div>

            {/* Filters */}
            <div className="mb-6 flex items-center gap-3">
                <Filter className="w-5 h-5 text-gray-400" />
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 bg-white"
                >
                    <option value="all">All Statuses</option>
                    <option value="offer_pending">Offer Pending</option>
                    <option value="under_contract">Under Contract</option>
                    <option value="inspection">Inspection</option>
                    <option value="financing">Financing</option>
                    <option value="clear_to_close">Clear to Close</option>
                    <option value="closed">Closed</option>
                    <option value="fell_through">Fell Through</option>
                </select>
            </div>

            {/* Transactions List */}
            {isLoading ? (
                <div className="flex items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold-500"></div>
                </div>
            ) : transactions.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-xl border border-gray-100">
                    <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p className="text-gray-500">No transactions found</p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {transactions.map((transaction) => (
                        <Link
                            key={transaction._id}
                            to={`/transactions/${transaction._id}`}
                            className="bg-white rounded-xl border border-gray-100 p-6 hover:shadow-lg transition-shadow"
                        >
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-3">
                                        {getStatusIcon(transaction.status)}
                                        <h3 className="font-bold text-navy-900 text-lg">
                                            {transaction.listing?.title || 'Unknown Property'}
                                        </h3>
                                    </div>

                                    <div className="grid md:grid-cols-3 gap-4 mb-4">
                                        <div className="flex items-center gap-2 text-sm">
                                            <DollarSign className="w-4 h-4 text-gray-400" />
                                            <div>
                                                <p className="text-gray-500">Contract Price</p>
                                                <p className="font-bold text-navy-900">
                                                    {formatPrice(transaction.contractPrice)}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2 text-sm">
                                            <Calendar className="w-4 h-4 text-gray-400" />
                                            <div>
                                                <p className="text-gray-500">Closing Date</p>
                                                <p className="font-medium text-navy-900">
                                                    {new Date(transaction.closingDate).toLocaleDateString()}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2 text-sm">
                                            <FileText className="w-4 h-4 text-gray-400" />
                                            <div>
                                                <p className="text-gray-500">Buyer Agent</p>
                                                <p className="font-medium text-navy-900">
                                                    {transaction.buyerAgent?.name || 'Not Assigned'}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(transaction.status)}`}>
                                        {formatStatus(transaction.status)}
                                    </span>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
