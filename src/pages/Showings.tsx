import { useState, useEffect } from 'react';
import { client, writeClient, urlFor } from '../lib/sanity';
import { useAuth } from '../context/AuthContext';
import {
    CalendarDays,
    Clock,
    User,
    Phone,
    MapPin
} from 'lucide-react';

interface ShowingRequest {
    _id: string;
    listing: {
        title: string;
        images?: any[];
        town?: string;
        district?: string;
        member?: { _ref: string };
    };
    requestedBy: {
        name: string;
        phoneNumbers?: string[];
        email?: string;
        logo?: any;
    };
    preferredTimes: string[];
    status: 'Pending' | 'Approved' | 'Declined' | 'Completed' | 'Cancelled';
    notes?: string;
    createdAt: string;
}

export default function ShowingsPage() {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState<'incoming' | 'outgoing'>('incoming');
    const [incomingRequests, setIncomingRequests] = useState<ShowingRequest[]>([]);
    const [outgoingRequests, setOutgoingRequests] = useState<ShowingRequest[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (user?.memberId) {
            fetchShowings();
        }
    }, [user, activeTab]);

    const fetchShowings = async () => {
        setIsLoading(true);
        try {
            if (activeTab === 'incoming') {
                // Fetch requests for my listings
                const query = `*[_type == "showingRequest" && listing->member._ref == $memberId] | order(createdAt desc) {
                    _id,
                    listing->{
                        title,
                        images,
                        town,
                        district,
                        member
                    },
                    requestedBy->{
                        name,
                        phoneNumbers,
                        email,
                        logo
                    },
                    preferredTimes,
                    status,
                    notes,
                    createdAt
                }`;
                const result = await client.fetch(query, { memberId: user?.memberId });
                setIncomingRequests(result);
            } else {
                // Fetch requests I made
                const query = `*[_type == "showingRequest" && requestedBy._ref == $memberId] | order(createdAt desc) {
                    _id,
                    listing->{
                        title,
                        images,
                        town,
                        district
                    },
                    requestedBy->{
                        name
                    },
                    preferredTimes,
                    status,
                    notes,
                    createdAt
                }`;
                const result = await client.fetch(query, { memberId: user?.memberId });
                setOutgoingRequests(result);
            }
        } catch (error) {
            console.error('Error fetching showings:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleUpdateStatus = async (requestId: string, newStatus: string) => {
        try {
            await writeClient.patch(requestId).set({ status: newStatus }).commit();

            // Refresh local state
            setIncomingRequests(prev =>
                prev.map(req => req._id === requestId ? { ...req, status: newStatus as any } : req)
            );
        } catch (error) {
            console.error('Error updating status:', error);
            alert('Failed to update status');
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Approved': return 'bg-green-100 text-green-700';
            case 'Declined': return 'bg-red-100 text-red-700';
            case 'Pending': return 'bg-gold-100 text-gold-800';
            case 'Completed': return 'bg-gray-100 text-gray-700';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleString('en-GH', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: 'numeric'
        });
    };

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-serif font-bold text-navy-900">Showings</h1>
                    <p className="text-gray-500 mt-1">Manage your property viewings and appointments</p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-gray-200 mb-6">
                <button
                    onClick={() => setActiveTab('incoming')}
                    className={`px-6 py-3 font-medium text-sm transition-colors border-b-2 ${activeTab === 'incoming'
                        ? 'border-gold-500 text-navy-900'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                        }`}
                >
                    Received Requests
                    {incomingRequests.filter(r => r.status === 'Pending').length > 0 && (
                        <span className="ml-2 px-2 py-0.5 bg-red-100 text-red-600 rounded-full text-xs">
                            {incomingRequests.filter(r => r.status === 'Pending').length}
                        </span>
                    )}
                </button>
                <button
                    onClick={() => setActiveTab('outgoing')}
                    className={`px-6 py-3 font-medium text-sm transition-colors border-b-2 ${activeTab === 'outgoing'
                        ? 'border-gold-500 text-navy-900'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                        }`}
                >
                    Sent Requests
                </button>
            </div>

            {/* Content */}
            {isLoading ? (
                <div className="flex justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gold-500"></div>
                </div>
            ) : (activeTab === 'incoming' ? incomingRequests : outgoingRequests).length === 0 ? (
                <div className="text-center py-12 bg-white rounded-xl border border-gray-100">
                    <CalendarDays className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <h3 className="text-lg font-medium text-navy-900">No showings found</h3>
                    <p className="text-gray-500">You don't have any {activeTab} showing requests yet.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {(activeTab === 'incoming' ? incomingRequests : outgoingRequests).map((request) => (
                        <div key={request._id} className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition-shadow">
                            <div className="flex flex-col lg:flex-row gap-6">
                                {/* Property Image */}
                                <div className="w-full lg:w-48 h-32 flex-shrink-0 bg-gray-100 rounded-lg overflow-hidden">
                                    {request.listing.images && request.listing.images[0] ? (
                                        <img
                                            src={`${urlFor(request.listing.images[0])}?w=400&h=300&fit=crop`}
                                            alt={request.listing.title}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                                            <CalendarDays className="w-8 h-8" />
                                        </div>
                                    )}
                                </div>

                                {/* Details */}
                                <div className="flex-1">
                                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-4">
                                        <div>
                                            <div className="flex items-center gap-2 mb-2">
                                                <span className={`px-2.5 py-0.5 rounded text-xs font-medium ${getStatusColor(request.status)}`}>
                                                    {request.status}
                                                </span>
                                                <span className="text-gray-400 text-xs flex items-center gap-1">
                                                    <Clock className="w-3 h-3" />
                                                    Requested {new Date(request.createdAt).toLocaleDateString()}
                                                </span>
                                            </div>
                                            <h3 className="font-serif font-bold text-lg text-navy-900 mb-1">
                                                {request.listing.title}
                                            </h3>
                                            <p className="text-gray-500 text-sm flex items-center gap-1">
                                                <MapPin className="w-3 h-3" />
                                                {request.listing.town}, {request.listing.district}
                                            </p>
                                        </div>

                                        {/* Actions for Incoming */}
                                        {activeTab === 'incoming' && (
                                            <div className="flex gap-2">
                                                {request.status === 'Pending' && (
                                                    <>
                                                        <button
                                                            onClick={() => handleUpdateStatus(request._id, 'Declined')}
                                                            className="px-4 py-2 border border-gray-200 text-gray-600 rounded-lg hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors text-sm font-medium"
                                                        >
                                                            Decline
                                                        </button>
                                                        <button
                                                            onClick={() => handleUpdateStatus(request._id, 'Approved')}
                                                            className="px-4 py-2 bg-gold-500 text-navy-950 rounded-lg hover:bg-gold-400 transition-colors text-sm font-medium"
                                                        >
                                                            Approve Showing
                                                        </button>
                                                    </>
                                                )}
                                                {request.status === 'Approved' && (
                                                    <button
                                                        onClick={async () => {
                                                            const message = prompt("Enter message for feedback request (sent via Email/SMS):", "Please provide feedback on your showing for " + request.listing.title);
                                                            if (message) {
                                                                try {
                                                                    // Send Notification to Backend
                                                                    await fetch('/api/notify', {
                                                                        method: 'POST',
                                                                        headers: { 'Content-Type': 'application/json' },
                                                                        body: JSON.stringify({
                                                                            type: 'feedback_request',
                                                                            recipient: request.requestedBy.email || 'agent@example.com',
                                                                            subject: `Feedback Request: ${request.listing.title}`,
                                                                            message: message
                                                                        })
                                                                    });
                                                                    alert("Feedback request sent successfully via Notification System!");
                                                                } catch (err) {
                                                                    console.error("Failed to send notification:", err);
                                                                    alert("Could not send notification, but marking as complete.");
                                                                }
                                                                handleUpdateStatus(request._id, 'Completed');
                                                            }
                                                        }}
                                                        className="px-4 py-2 bg-navy-900 text-white rounded-lg hover:bg-navy-800 transition-colors text-sm font-medium"
                                                    >
                                                        Mark Complete & Request Feedback
                                                    </button>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    <div className="grid md:grid-cols-2 gap-6 p-4 bg-gray-50 rounded-lg">
                                        <div>
                                            <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
                                                Requested Time(s)
                                            </h4>
                                            <div className="space-y-2">
                                                {request.preferredTimes.map((time, idx) => (
                                                    <div key={idx} className="flex items-center gap-2 text-sm text-navy-900 font-medium">
                                                        <div className="w-1.5 h-1.5 rounded-full bg-navy-900"></div>
                                                        {formatDate(time)}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        <div>
                                            <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
                                                {activeTab === 'incoming' ? 'Requesting Agent' : 'Listing Agent'}
                                            </h4>
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center overflow-hidden">
                                                    {request.requestedBy.logo ? (
                                                        <img src={urlFor(request.requestedBy.logo).toString()} alt="" className="w-full h-full object-cover" />
                                                    ) : (
                                                        <User className="w-5 h-5 text-gray-400" />
                                                    )}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold text-navy-900">{request.requestedBy.name}</p>
                                                    {activeTab === 'incoming' && request.requestedBy.phoneNumbers && (
                                                        <div className="flex items-center gap-1 text-xs text-gray-500">
                                                            <Phone className="w-3 h-3" />
                                                            {request.requestedBy.phoneNumbers[0]}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {request.notes && (
                                        <div className="mt-4 text-sm text-gray-600 italic">
                                            "{request.notes}"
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
