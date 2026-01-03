import { Link } from 'react-router-dom';
import { Calendar, DollarSign, User, ArrowRight } from 'lucide-react';

interface TransactionCardProps {
    transaction: {
        _id: string;
        listing: {
            title: string;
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
    };
}

export default function TransactionCard({ transaction }: TransactionCardProps) {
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

    return (
        <Link
            to={`/transactions/${transaction._id}`}
            className="block bg-white rounded-xl border border-gray-100 p-6 hover:shadow-lg transition-shadow group"
        >
            <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                    <h3 className="font-bold text-navy-900 text-lg mb-1 group-hover:text-gold-600 transition-colors">
                        {transaction.listing.title}
                    </h3>
                    <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(transaction.status)}`}>
                        {formatStatus(transaction.status)}
                    </span>
                </div>
                <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-gold-600 transition-colors" />
            </div>

            <div className="grid md:grid-cols-3 gap-4">
                <div className="flex items-center gap-2 text-sm">
                    <DollarSign className="w-4 h-4 text-gray-400" />
                    <div>
                        <p className="text-gray-500">Contract Price</p>
                        <p className="font-bold text-navy-900">{formatPrice(transaction.contractPrice)}</p>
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
                    <User className="w-4 h-4 text-gray-400" />
                    <div>
                        <p className="text-gray-500">Buyer Agent</p>
                        <p className="font-medium text-navy-900">
                            {transaction.buyerAgent?.name || 'Not Assigned'}
                        </p>
                    </div>
                </div>
            </div>
        </Link>
    );
}
