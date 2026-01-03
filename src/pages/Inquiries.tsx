import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { client, writeClient } from '../lib/sanity';
import type { PropertyInquiry } from '../types/index.js';
import {
    MessageSquare,
    Mail,
    Phone,
    Clock,
    CheckCircle,
    Circle,
    ExternalLink,
    Search
} from 'lucide-react';

interface InquiryWithProperty extends PropertyInquiry {
    propertyTitle?: string;
    propertyId?: string;
}

export default function InquiriesPage() {
    const { user } = useAuth();
    const [inquiries, setInquiries] = useState<InquiryWithProperty[]>([]);
    const [filteredInquiries, setFilteredInquiries] = useState<InquiryWithProperty[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState<'all' | 'unread' | 'read'>('all');
    const [selectedInquiry, setSelectedInquiry] = useState<InquiryWithProperty | null>(null);

    useEffect(() => {
        document.title = 'Inquiries | VRARED MLS';
        fetchInquiries();
    }, [user]);

    useEffect(() => {
        filterInquiries();
    }, [inquiries, searchTerm, filterStatus]);

    const fetchInquiries = async () => {
        if (!user) return;

        try {
            const query = `*[_type == "propertyInquiry" && property->member._ref == $memberId] | order(createdAt desc) {
                _id,
                name,
                email,
                phone,
                message,
                createdAt,
                isRead,
                "propertyTitle": property->title,
                "propertyId": property->_id
            }`;

            const result = await client.fetch(query, { memberId: user.memberId });
            setInquiries(result);
        } catch (error) {
            console.error('Error fetching inquiries:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const filterInquiries = () => {
        let filtered = [...inquiries];

        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            filtered = filtered.filter(i =>
                i.name.toLowerCase().includes(term) ||
                i.email.toLowerCase().includes(term) ||
                i.propertyTitle?.toLowerCase().includes(term)
            );
        }

        if (filterStatus === 'unread') {
            filtered = filtered.filter(i => !i.isRead);
        } else if (filterStatus === 'read') {
            filtered = filtered.filter(i => i.isRead);
        }

        setFilteredInquiries(filtered);
    };

    const markAsRead = async (inquiryId: string) => {
        try {
            await writeClient.patch(inquiryId).set({ isRead: true }).commit();
            setInquiries(prev =>
                prev.map(i => i._id === inquiryId ? { ...i, isRead: true } : i)
            );
        } catch (error) {
            console.error('Error marking as read:', error);
        }
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now.getTime() - date.getTime());
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 0) {
            return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        } else if (diffDays === 1) {
            return 'Yesterday';
        } else if (diffDays < 7) {
            return date.toLocaleDateString('en-US', { weekday: 'short' });
        } else {
            return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
        }
    };

    const unreadCount = inquiries.filter(i => !i.isRead).length;

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-gold-500 border-t-transparent"></div>
            </div>
        );
    }

    return (
        <div className="p-4 lg:p-8">
            {/* Header */}
            <div className="mb-6">
                <div className="flex items-center gap-3 mb-2">
                    <h1 className="text-2xl lg:text-3xl font-serif font-bold text-navy-900">Inquiries</h1>
                    {unreadCount > 0 && (
                        <span className="px-2.5 py-1 bg-gold-500 text-navy-950 text-sm font-bold rounded-full">
                            {unreadCount} new
                        </span>
                    )}
                </div>
                <p className="text-gray-600">
                    Manage inquiries from potential buyers and renters
                </p>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-xl border border-gray-100 p-4 mb-6 shadow-sm">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search inquiries..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500"
                        />
                    </div>

                    <div className="flex gap-2">
                        {(['all', 'unread', 'read'] as const).map(status => (
                            <button
                                key={status}
                                onClick={() => setFilterStatus(status)}
                                className={`px-4 py-2 rounded-lg font-medium text-sm capitalize transition-colors ${filterStatus === status
                                    ? 'bg-navy-900 text-white'
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                    }`}
                            >
                                {status}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Inquiries List */}
            <div className="grid lg:grid-cols-2 gap-6">
                {/* Inbox */}
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="p-4 border-b border-gray-100">
                        <h2 className="font-semibold text-navy-900">Inbox</h2>
                    </div>

                    <div className="divide-y divide-gray-100 max-h-[600px] overflow-y-auto">
                        {filteredInquiries.length > 0 ? (
                            filteredInquiries.map((inquiry) => (
                                <button
                                    key={inquiry._id}
                                    onClick={() => {
                                        setSelectedInquiry(inquiry);
                                        if (!inquiry.isRead) {
                                            markAsRead(inquiry._id);
                                        }
                                    }}
                                    className={`w-full p-4 text-left hover:bg-gray-50 transition-colors ${selectedInquiry?._id === inquiry._id ? 'bg-gold-50' : ''
                                        } ${!inquiry.isRead ? 'bg-blue-50/50' : ''}`}
                                >
                                    <div className="flex items-start gap-3">
                                        <div className="mt-1">
                                            {inquiry.isRead ? (
                                                <Circle className="w-3 h-3 text-gray-300" />
                                            ) : (
                                                <Circle className="w-3 h-3 fill-gold-500 text-gold-500" />
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between gap-2 mb-1">
                                                <p className={`font-medium truncate ${!inquiry.isRead ? 'text-navy-900' : 'text-gray-700'}`}>
                                                    {inquiry.name}
                                                </p>
                                                <span className="text-xs text-gray-400 whitespace-nowrap">
                                                    {formatDate(inquiry.createdAt)}
                                                </span>
                                            </div>
                                            <p className="text-sm text-gold-600 truncate mb-1">
                                                Re: {inquiry.propertyTitle}
                                            </p>
                                            <p className="text-sm text-gray-500 line-clamp-2">
                                                {inquiry.message}
                                            </p>
                                        </div>
                                    </div>
                                </button>
                            ))
                        ) : (
                            <div className="p-8 text-center">
                                <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                                <p className="text-gray-500">No inquiries found</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Selected Inquiry Detail */}
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
                    {selectedInquiry ? (
                        <div className="h-full flex flex-col">
                            <div className="p-6 border-b border-gray-100">
                                <div className="flex items-start justify-between mb-4">
                                    <div>
                                        <h3 className="text-lg font-semibold text-navy-900 mb-1">
                                            {selectedInquiry.name}
                                        </h3>
                                        <p className="text-sm text-gray-500 flex items-center gap-1">
                                            <Clock className="w-4 h-4" />
                                            {new Date(selectedInquiry.createdAt).toLocaleString()}
                                        </p>
                                    </div>
                                    {selectedInquiry.isRead && (
                                        <span className="flex items-center gap-1 text-xs text-green-600 bg-green-50 px-2 py-1 rounded">
                                            <CheckCircle className="w-3 h-3" />
                                            Read
                                        </span>
                                    )}
                                </div>

                                {/* Contact Info */}
                                <div className="flex flex-wrap gap-4">
                                    <a
                                        href={`mailto:${selectedInquiry.email}`}
                                        className="flex items-center gap-2 text-sm text-navy-700 hover:text-gold-600 transition-colors"
                                    >
                                        <Mail className="w-4 h-4" />
                                        {selectedInquiry.email}
                                    </a>
                                    {selectedInquiry.phone && (
                                        <a
                                            href={`tel:${selectedInquiry.phone}`}
                                            className="flex items-center gap-2 text-sm text-navy-700 hover:text-gold-600 transition-colors"
                                        >
                                            <Phone className="w-4 h-4" />
                                            {selectedInquiry.phone}
                                        </a>
                                    )}
                                </div>
                            </div>

                            {/* Property Reference */}
                            <div className="px-6 py-4 bg-gray-50 border-b border-gray-100">
                                <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Regarding Property</p>
                                <Link
                                    to={`/listings/${selectedInquiry.propertyId}`}
                                    className="inline-flex items-center gap-2 text-gold-600 hover:text-gold-700 font-medium"
                                >
                                    {selectedInquiry.propertyTitle}
                                    <ExternalLink className="w-4 h-4" />
                                </Link>
                            </div>

                            {/* Message */}
                            <div className="p-6 flex-1">
                                <p className="text-xs text-gray-500 uppercase tracking-wide mb-3">Message</p>
                                <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                                    {selectedInquiry.message}
                                </p>
                            </div>

                            {/* Actions */}
                            <div className="p-6 border-t border-gray-100 flex gap-3">
                                <a
                                    href={`mailto:${selectedInquiry.email}?subject=Re: ${selectedInquiry.propertyTitle}`}
                                    className="flex-1 py-2.5 bg-gold-500 text-navy-950 font-semibold rounded-lg hover:bg-gold-400 transition-colors text-center"
                                >
                                    Reply via Email
                                </a>
                                {selectedInquiry.phone && (
                                    <a
                                        href={`https://wa.me/${selectedInquiry.phone.replace(/\D/g, '')}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="px-6 py-2.5 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-500 transition-colors"
                                    >
                                        WhatsApp
                                    </a>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="h-full flex items-center justify-center p-8 text-center">
                            <div>
                                <MessageSquare className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                                <p className="text-gray-500">Select an inquiry to view details</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
