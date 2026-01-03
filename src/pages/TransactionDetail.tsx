import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { client, writeClient } from '../lib/sanity';
import { useAuth } from '../context/AuthContext';
import {
    ArrowLeft,
    Calendar,
    DollarSign,
    FileText,
    User,
    Home,
    CheckCircle,
    Clock,
    AlertCircle,
    Upload,
    Plus
} from 'lucide-react';
import ContingencyTracker from '../components/ContingencyTracker';
import DocumentUploader from '../components/DocumentUploader';
import CommissionCalculator from '../components/CommissionCalculator';

interface Transaction {
    _id: string;
    listing: {
        _id: string;
        title: string;
        mainImage?: any;
    };
    buyerAgent?: {
        _id: string;
        name: string;
        email: string;
    };
    listingAgent: {
        _id: string;
        name: string;
        email: string;
    };
    status: string;
    contractPrice: number;
    earnestMoney?: number;
    closingDate: string;
    documents?: any[];
    notes?: Array<{
        timestamp: string;
        note: string;
        author: {
            name: string;
        };
    }>;
}

export default function TransactionDetail() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [transaction, setTransaction] = useState<Transaction | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [newNote, setNewNote] = useState('');
    const [isAddingNote, setIsAddingNote] = useState(false);

    useEffect(() => {
        if (id) {
            fetchTransaction();
        }
    }, [id]);

    const fetchTransaction = async () => {
        setIsLoading(true);
        try {
            const query = `*[_type == "transaction" && _id == $id][0] {
                _id,
                listing->{_id, title, mainImage},
                buyerAgent->{_id, name, email},
                listingAgent->{_id, name, email},
                status,
                contractPrice,
                earnestMoney,
                closingDate,
                documents,
                notes[]{
                    timestamp,
                    note,
                    author->{name}
                }
            }`;

            const result = await client.fetch(query, { id });
            setTransaction(result);
        } catch (error) {
            console.error('Error fetching transaction:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const updateStatus = async (newStatus: string) => {
        if (!transaction) return;

        try {
            await writeClient.patch(transaction._id).set({ status: newStatus }).commit();
            setTransaction({ ...transaction, status: newStatus });
        } catch (error) {
            console.error('Error updating status:', error);
            alert('Failed to update status');
        }
    };

    const addNote = async () => {
        if (!transaction || !newNote.trim()) return;

        setIsAddingNote(true);
        try {
            const note = {
                timestamp: new Date().toISOString(),
                note: newNote,
                author: { _type: 'reference', _ref: user?.memberId }
            };

            await writeClient
                .patch(transaction._id)
                .setIfMissing({ notes: [] })
                .append('notes', [note])
                .commit();

            await fetchTransaction();
            setNewNote('');
        } catch (error) {
            console.error('Error adding note:', error);
            alert('Failed to add note');
        } finally {
            setIsAddingNote(false);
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

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold-500"></div>
            </div>
        );
    }

    if (!transaction) {
        return (
            <div className="p-6 max-w-7xl mx-auto">
                <div className="text-center py-12">
                    <AlertCircle className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p className="text-gray-500">Transaction not found</p>
                    <button
                        onClick={() => navigate('/transactions')}
                        className="mt-4 text-gold-600 hover:text-gold-700"
                    >
                        Back to Transactions
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 max-w-7xl mx-auto">
            {/* Header */}
            <div className="mb-6">
                <button
                    onClick={() => navigate('/transactions')}
                    className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Transactions
                </button>

                <div className="flex items-start justify-between">
                    <div>
                        <h1 className="text-3xl font-serif font-bold text-navy-900">
                            {transaction.listing.title}
                        </h1>
                        <p className="text-gray-500 mt-1">Transaction ID: {transaction._id.slice(-8)}</p>
                    </div>
                    <span className={`px-4 py-2 rounded-full text-sm font-semibold ${getStatusColor(transaction.status)}`}>
                        {formatStatus(transaction.status)}
                    </span>
                </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                {/* Left Column - Main Details */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Key Details Card */}
                    <div className="bg-white rounded-xl border border-gray-100 p-6">
                        <h2 className="font-bold text-navy-900 mb-4">Transaction Details</h2>
                        <div className="grid md:grid-cols-2 gap-4">
                            <div className="flex items-center gap-3">
                                <DollarSign className="w-5 h-5 text-gray-400" />
                                <div>
                                    <p className="text-sm text-gray-500">Contract Price</p>
                                    <p className="font-bold text-navy-900">{formatPrice(transaction.contractPrice)}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <Calendar className="w-5 h-5 text-gray-400" />
                                <div>
                                    <p className="text-sm text-gray-500">Closing Date</p>
                                    <p className="font-bold text-navy-900">
                                        {new Date(transaction.closingDate).toLocaleDateString()}
                                    </p>
                                </div>
                            </div>
                            {transaction.earnestMoney && (
                                <div className="flex items-center gap-3">
                                    <FileText className="w-5 h-5 text-gray-400" />
                                    <div>
                                        <p className="text-sm text-gray-500">Earnest Money</p>
                                        <p className="font-bold text-navy-900">{formatPrice(transaction.earnestMoney)}</p>
                                    </div>
                                </div>
                            )}
                            <div className="flex items-center gap-3">
                                <User className="w-5 h-5 text-gray-400" />
                                <div>
                                    <p className="text-sm text-gray-500">Buyer Agent</p>
                                    <p className="font-bold text-navy-900">
                                        {transaction.buyerAgent?.name || 'Not Assigned'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Status Workflow */}
                    <div className="bg-white rounded-xl border border-gray-100 p-6">
                        <h2 className="font-bold text-navy-900 mb-4">Update Status</h2>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                            {[
                                'offer_pending',
                                'under_contract',
                                'inspection',
                                'financing',
                                'clear_to_close',
                                'closed'
                            ].map((status) => (
                                <button
                                    key={status}
                                    onClick={() => updateStatus(status)}
                                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${transaction.status === status
                                            ? 'bg-gold-500 text-white'
                                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                        }`}
                                >
                                    {formatStatus(status)}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Commission Calculator */}
                    <CommissionCalculator
                        salePrice={transaction.contractPrice}
                        listingAgentId={transaction.listingAgent._id}
                        buyerAgentId={transaction.buyerAgent?._id}
                    />

                    {/* Contingency Tracker */}
                    <ContingencyTracker transactionId={transaction._id} />

                    {/* Document Uploader */}
                    <DocumentUploader
                        transactionId={transaction._id}
                        onDocumentsUpdate={fetchTransaction}
                    />

                    {/* Notes Timeline */}
                    <div className="bg-white rounded-xl border border-gray-100 p-6">
                        <h2 className="font-bold text-navy-900 mb-4">Notes & Timeline</h2>

                        {/* Add Note */}
                        <div className="mb-6">
                            <textarea
                                value={newNote}
                                onChange={(e) => setNewNote(e.target.value)}
                                placeholder="Add a note..."
                                className="w-full px-3 py-2 border rounded-lg resize-none focus:outline-none focus:border-gold-500"
                                rows={3}
                            />
                            <button
                                onClick={addNote}
                                disabled={isAddingNote || !newNote.trim()}
                                className="mt-2 px-4 py-2 bg-navy-900 text-white rounded-lg hover:bg-navy-800 disabled:opacity-50 flex items-center gap-2"
                            >
                                <Plus className="w-4 h-4" />
                                Add Note
                            </button>
                        </div>

                        {/* Notes List */}
                        <div className="space-y-4">
                            {transaction.notes && transaction.notes.length > 0 ? (
                                transaction.notes.map((note, index) => (
                                    <div key={index} className="border-l-2 border-gold-500 pl-4 py-2">
                                        <div className="flex items-center justify-between mb-1">
                                            <p className="font-medium text-navy-900">{note.author?.name || 'Unknown'}</p>
                                            <p className="text-xs text-gray-500">
                                                {new Date(note.timestamp).toLocaleString()}
                                            </p>
                                        </div>
                                        <p className="text-gray-700">{note.note}</p>
                                    </div>
                                ))
                            ) : (
                                <p className="text-center text-gray-500 py-4">No notes yet</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Column - Quick Info */}
                <div className="space-y-6">
                    {/* Property Card */}
                    <div className="bg-white rounded-xl border border-gray-100 p-6">
                        <h3 className="font-bold text-navy-900 mb-3">Property</h3>
                        <div className="flex items-center gap-3">
                            <Home className="w-5 h-5 text-gray-400" />
                            <div>
                                <p className="font-medium text-navy-900">{transaction.listing.title}</p>
                                <button
                                    onClick={() => navigate(`/listings/${transaction.listing._id}`)}
                                    className="text-sm text-gold-600 hover:text-gold-700"
                                >
                                    View Listing →
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Agents Card */}
                    <div className="bg-white rounded-xl border border-gray-100 p-6">
                        <h3 className="font-bold text-navy-900 mb-3">Agents</h3>
                        <div className="space-y-3">
                            <div>
                                <p className="text-sm text-gray-500">Listing Agent</p>
                                <p className="font-medium text-navy-900">{transaction.listingAgent.name}</p>
                                <p className="text-sm text-gray-600">{transaction.listingAgent.email}</p>
                            </div>
                            {transaction.buyerAgent && (
                                <div>
                                    <p className="text-sm text-gray-500">Buyer Agent</p>
                                    <p className="font-medium text-navy-900">{transaction.buyerAgent.name}</p>
                                    <p className="text-sm text-gray-600">{transaction.buyerAgent.email}</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Progress Indicator */}
                    <div className="bg-white rounded-xl border border-gray-100 p-6">
                        <h3 className="font-bold text-navy-900 mb-3">Progress</h3>
                        <div className="space-y-2">
                            {[
                                { key: 'offer_pending', label: 'Offer' },
                                { key: 'under_contract', label: 'Contract' },
                                { key: 'inspection', label: 'Inspection' },
                                { key: 'financing', label: 'Financing' },
                                { key: 'clear_to_close', label: 'Clear to Close' },
                                { key: 'closed', label: 'Closed' }
                            ].map((stage, index) => {
                                const statuses = [
                                    'offer_pending',
                                    'under_contract',
                                    'inspection',
                                    'financing',
                                    'clear_to_close',
                                    'closed'
                                ];
                                const currentIndex = statuses.indexOf(transaction.status);
                                const isComplete = index <= currentIndex;
                                const isCurrent = index === currentIndex;

                                return (
                                    <div key={stage.key} className="flex items-center gap-2">
                                        {isComplete ? (
                                            <CheckCircle className="w-5 h-5 text-green-600" />
                                        ) : isCurrent ? (
                                            <Clock className="w-5 h-5 text-blue-600" />
                                        ) : (
                                            <div className="w-5 h-5 rounded-full border-2 border-gray-300" />
                                        )}
                                        <span className={`text-sm ${isComplete ? 'text-navy-900 font-medium' : 'text-gray-500'}`}>
                                            {stage.label}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
