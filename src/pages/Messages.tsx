import { useState, useEffect } from 'react';
import { client, writeClient, urlFor } from '../lib/sanity';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import {
    Mail,
    Send,
    Inbox,
    Plus,
    X,
    User,
    Clock,
    Building2,
    Search,
    ChevronRight,
    Loader2
} from 'lucide-react';

interface Message {
    _id: string;
    from: {
        _id: string;
        name: string;
        logo?: any;
    };
    to: {
        _id: string;
        name: string;
        logo?: any;
    };
    listing?: {
        _id: string;
        title: string;
    };
    subject: string;
    message: string;
    isRead: boolean;
    sentAt: string;
    threadId?: string;
}

interface Member {
    _id: string;
    name: string;
    logo?: any;
    category?: string;
}

export default function MessagesPage() {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState<'inbox' | 'sent'>('inbox');
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);

    // Compose state
    const [isComposeOpen, setIsComposeOpen] = useState(false);
    const [members, setMembers] = useState<Member[]>([]);
    const [memberSearch, setMemberSearch] = useState('');
    const [selectedRecipient, setSelectedRecipient] = useState<Member | null>(null);
    const [composeSubject, setComposeSubject] = useState('');
    const [composeMessage, setComposeMessage] = useState('');
    const [isSending, setIsSending] = useState(false);

    useEffect(() => {
        if (user?.memberId) {
            fetchMessages();
        }
    }, [user, activeTab]);

    const fetchMessages = async () => {
        setIsLoading(true);
        try {
            let query: string;
            if (activeTab === 'inbox') {
                query = `*[_type == "agentMessage" && to._ref == $memberId] | order(sentAt desc) {
                    _id,
                    from->{_id, name, logo},
                    to->{_id, name, logo},
                    listing->{_id, title},
                    subject,
                    message,
                    isRead,
                    sentAt,
                    threadId
                }`;
            } else {
                query = `*[_type == "agentMessage" && from._ref == $memberId] | order(sentAt desc) {
                    _id,
                    from->{_id, name, logo},
                    to->{_id, name, logo},
                    listing->{_id, title},
                    subject,
                    message,
                    isRead,
                    sentAt,
                    threadId
                }`;
            }
            const result = await client.fetch(query, { memberId: user?.memberId });

            setMessages(result || []);
        } catch (error) {
            console.error('Error fetching messages:', error);
            setMessages([]);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchMembers = async (search: string) => {
        if (search.length < 2) {
            setMembers([]);
            return;
        }
        try {
            const query = `*[_type == "member" && name match $search + "*" && _id != $memberId][0...10] {
                _id,
                name,
                logo,
                category
            }`;
            const result = await client.fetch(query, { search, memberId: user?.memberId });
            setMembers(result);
        } catch (error) {
            console.error('Error searching members:', error);
        }
    };

    const handleSendMessage = async () => {
        if (!selectedRecipient || !composeSubject.trim() || !composeMessage.trim()) {
            alert('Please fill in all fields');
            return;
        }

        setIsSending(true);
        try {
            await writeClient.create({
                _type: 'agentMessage',
                from: {
                    _type: 'reference',
                    _ref: user?.memberId
                },
                to: {
                    _type: 'reference',
                    _ref: selectedRecipient._id
                },
                subject: composeSubject,
                message: composeMessage,
                isRead: false,
                sentAt: new Date().toISOString()
            });

            alert('Message sent successfully!');
            resetComposeForm();
            if (activeTab === 'sent') {
                fetchMessages();
            }
        } catch (error) {
            console.error('Error sending message:', error);
            alert('Failed to send message');
        } finally {
            setIsSending(false);
        }
    };

    const markAsRead = async (messageId: string) => {
        try {
            await writeClient.patch(messageId).set({ isRead: true }).commit();
            setMessages(prev =>
                prev.map(msg => msg._id === messageId ? { ...msg, isRead: true } : msg)
            );
        } catch (error) {
            console.error('Error marking message as read:', error);
        }
    };

    const resetComposeForm = () => {
        setIsComposeOpen(false);
        setSelectedRecipient(null);
        setComposeSubject('');
        setComposeMessage('');
        setMemberSearch('');
        setMembers([]);
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffHours = diffMs / (1000 * 60 * 60);

        if (diffHours < 24) {
            return date.toLocaleTimeString('en-GH', { hour: 'numeric', minute: '2-digit' });
        } else if (diffHours < 48) {
            return 'Yesterday';
        } else {
            return date.toLocaleDateString('en-GH', { month: 'short', day: 'numeric' });
        }
    };

    const unreadCount = messages.filter(m => !m.isRead && activeTab === 'inbox').length;

    return (
        <div className="h-[calc(100vh-4rem)] flex flex-col">
            {/* Header */}
            <div className="bg-white border-b border-gray-100 px-6 py-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-serif font-bold text-navy-900">Messages</h1>
                        <p className="text-gray-500 text-sm mt-1">
                            Communicate with other agents securely
                        </p>
                    </div>
                    <button
                        onClick={() => setIsComposeOpen(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-gold-500 text-navy-950 font-semibold rounded-lg hover:bg-gold-400 transition-colors"
                    >
                        <Plus className="w-4 h-4" />
                        Compose
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex gap-6 mt-4">
                    <button
                        onClick={() => setActiveTab('inbox')}
                        className={`flex items-center gap-2 pb-2 border-b-2 transition-colors ${activeTab === 'inbox'
                            ? 'border-gold-500 text-navy-900'
                            : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        <Inbox className="w-4 h-4" />
                        Inbox
                        {unreadCount > 0 && (
                            <span className="px-2 py-0.5 bg-red-100 text-red-600 rounded-full text-xs font-medium">
                                {unreadCount}
                            </span>
                        )}
                    </button>
                    <button
                        onClick={() => setActiveTab('sent')}
                        className={`flex items-center gap-2 pb-2 border-b-2 transition-colors ${activeTab === 'sent'
                            ? 'border-gold-500 text-navy-900'
                            : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        <Send className="w-4 h-4" />
                        Sent
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 flex overflow-hidden">
                {/* Message List */}
                <div className={`${selectedMessage ? 'hidden md:block md:w-1/3' : 'w-full'} border-r border-gray-100 overflow-y-auto bg-white`}>
                    {isLoading ? (
                        <div className="flex justify-center py-12">
                            <Loader2 className="w-8 h-8 animate-spin text-gold-500" />
                        </div>
                    ) : messages.length === 0 ? (
                        <div className="text-center py-12 px-6">
                            <Mail className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                            <h3 className="font-medium text-navy-900">No messages</h3>
                            <p className="text-gray-500 text-sm">
                                {activeTab === 'inbox' ? 'Your inbox is empty' : 'You haven\'t sent any messages yet'}
                            </p>
                        </div>
                    ) : (
                        <div className="divide-y divide-gray-100">
                            {messages.map((msg) => (
                                <div
                                    key={msg._id}
                                    onClick={() => {
                                        setSelectedMessage(msg);
                                        if (!msg.isRead && activeTab === 'inbox') {
                                            markAsRead(msg._id);
                                        }
                                    }}
                                    className={`p-4 cursor-pointer hover:bg-gray-50 transition-colors ${!msg.isRead && activeTab === 'inbox' ? 'bg-gold-50' : ''
                                        } ${selectedMessage?._id === msg._id ? 'bg-gray-100' : ''}`}
                                >
                                    <div className="flex items-start gap-3">
                                        <div className="w-10 h-10 rounded-full bg-navy-100 flex items-center justify-center flex-shrink-0 overflow-hidden">
                                            {(activeTab === 'inbox' ? msg.from : msg.to)?.logo ? (
                                                <img
                                                    src={urlFor((activeTab === 'inbox' ? msg.from : msg.to).logo).toString()}
                                                    alt=""
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <User className="w-5 h-5 text-navy-600" />
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between gap-2">
                                                <p className={`text-sm truncate ${!msg.isRead && activeTab === 'inbox' ? 'font-bold text-navy-900' : 'font-medium text-navy-800'}`}>
                                                    {activeTab === 'inbox' ? msg.from?.name : msg.to?.name}
                                                </p>
                                                <span className="text-xs text-gray-400 flex-shrink-0">
                                                    {formatDate(msg.sentAt)}
                                                </span>
                                            </div>
                                            <p className={`text-sm truncate ${!msg.isRead && activeTab === 'inbox' ? 'font-semibold text-navy-900' : 'text-gray-700'}`}>
                                                {msg.subject}
                                            </p>
                                            <p className="text-xs text-gray-500 truncate mt-1">
                                                {msg.message}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Message Detail */}
                {selectedMessage ? (
                    <div className="flex-1 flex flex-col bg-gray-50">
                        {/* Detail Header */}
                        <div className="bg-white border-b border-gray-100 p-4 flex items-center justify-between">
                            <button
                                onClick={() => setSelectedMessage(null)}
                                className="md:hidden p-2 text-gray-500 hover:text-gray-700"
                            >
                                <ChevronRight className="w-5 h-5 rotate-180" />
                            </button>
                            <h2 className="font-semibold text-navy-900 truncate flex-1 md:flex-none">
                                {selectedMessage.subject}
                            </h2>
                            <button
                                onClick={() => setSelectedMessage(null)}
                                className="hidden md:block p-2 text-gray-400 hover:text-gray-600"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Message Content */}
                        <div className="flex-1 overflow-y-auto p-6">
                            <div className="bg-white rounded-xl p-6 shadow-sm">
                                <div className="flex items-start gap-4 mb-6">
                                    <div className="w-12 h-12 rounded-full bg-navy-100 flex items-center justify-center overflow-hidden">
                                        {selectedMessage.from?.logo ? (
                                            <img
                                                src={urlFor(selectedMessage.from.logo).toString()}
                                                alt=""
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <User className="w-6 h-6 text-navy-600" />
                                        )}
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center justify-between">
                                            <p className="font-bold text-navy-900">{selectedMessage.from?.name}</p>
                                            <span className="text-sm text-gray-500 flex items-center gap-1">
                                                <Clock className="w-3 h-3" />
                                                {new Date(selectedMessage.sentAt).toLocaleString('en-GH')}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-500">
                                            To: {selectedMessage.to?.name}
                                        </p>
                                    </div>
                                </div>

                                {selectedMessage.listing && (
                                    <Link
                                        to={`/listings/${selectedMessage.listing._id}`}
                                        className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-lg text-sm text-navy-700 hover:bg-gray-100 transition-colors mb-4"
                                    >
                                        <Building2 className="w-4 h-4" />
                                        Re: {selectedMessage.listing.title}
                                    </Link>
                                )}

                                <div className="prose prose-sm max-w-none">
                                    <p className="whitespace-pre-wrap text-gray-700">
                                        {selectedMessage.message}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Reply Button */}
                        {activeTab === 'inbox' && (
                            <div className="bg-white border-t border-gray-100 p-4">
                                <button
                                    onClick={() => {
                                        setSelectedRecipient({
                                            _id: selectedMessage.from._id,
                                            name: selectedMessage.from.name,
                                            logo: selectedMessage.from.logo
                                        });
                                        setComposeSubject(`Re: ${selectedMessage.subject}`);
                                        setIsComposeOpen(true);
                                    }}
                                    className="w-full py-2 bg-navy-900 text-white font-medium rounded-lg hover:bg-navy-800 transition-colors"
                                >
                                    Reply
                                </button>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="hidden md:flex flex-1 items-center justify-center bg-gray-50">
                        <div className="text-center">
                            <Mail className="w-16 h-16 text-gray-300 mx-auto mb-3" />
                            <p className="text-gray-500">Select a message to read</p>
                        </div>
                    </div>
                )}
            </div>

            {/* Compose Modal */}
            {isComposeOpen && (
                <div className="fixed inset-0 bg-black/50 z-[2000] flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl max-w-lg w-full max-h-[90vh] flex flex-col">
                        <div className="flex items-center justify-between p-4 border-b border-gray-100">
                            <h3 className="text-lg font-serif font-bold text-navy-900">New Message</h3>
                            <button
                                onClick={resetComposeForm}
                                className="p-1 text-gray-400 hover:text-gray-600 rounded"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4 space-y-4">
                            {/* Recipient */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">To</label>
                                {selectedRecipient ? (
                                    <div className="flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-lg bg-gray-50">
                                        <div className="w-8 h-8 rounded-full bg-navy-100 flex items-center justify-center overflow-hidden">
                                            {selectedRecipient.logo ? (
                                                <img src={urlFor(selectedRecipient.logo).toString()} alt="" className="w-full h-full object-cover" />
                                            ) : (
                                                <User className="w-4 h-4 text-navy-600" />
                                            )}
                                        </div>
                                        <span className="font-medium text-navy-900">{selectedRecipient.name}</span>
                                        <button
                                            onClick={() => setSelectedRecipient(null)}
                                            className="ml-auto p-1 text-gray-400 hover:text-gray-600"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>
                                ) : (
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                        <input
                                            type="text"
                                            placeholder="Search for an agent..."
                                            value={memberSearch}
                                            onChange={(e) => {
                                                setMemberSearch(e.target.value);
                                                fetchMembers(e.target.value);
                                            }}
                                            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500"
                                        />
                                        {members.length > 0 && (
                                            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10 max-h-48 overflow-y-auto">
                                                {members.map(member => (
                                                    <button
                                                        key={member._id}
                                                        onClick={() => {
                                                            setSelectedRecipient(member);
                                                            setMembers([]);
                                                            setMemberSearch('');
                                                        }}
                                                        className="w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-50 text-left"
                                                    >
                                                        <div className="w-8 h-8 rounded-full bg-navy-100 flex items-center justify-center overflow-hidden">
                                                            {member.logo ? (
                                                                <img src={urlFor(member.logo).toString()} alt="" className="w-full h-full object-cover" />
                                                            ) : (
                                                                <User className="w-4 h-4 text-navy-600" />
                                                            )}
                                                        </div>
                                                        <div>
                                                            <p className="font-medium text-navy-900">{member.name}</p>
                                                            <p className="text-xs text-gray-500">{member.category}</p>
                                                        </div>
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Subject */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                                <input
                                    type="text"
                                    placeholder="Message subject"
                                    value={composeSubject}
                                    onChange={(e) => setComposeSubject(e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500"
                                />
                            </div>

                            {/* Message */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                                <textarea
                                    placeholder="Type your message..."
                                    value={composeMessage}
                                    onChange={(e) => setComposeMessage(e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500 h-40 resize-none"
                                />
                            </div>
                        </div>

                        <div className="p-4 border-t border-gray-100">
                            <button
                                onClick={handleSendMessage}
                                disabled={isSending || !selectedRecipient || !composeSubject.trim() || !composeMessage.trim()}
                                className="w-full flex items-center justify-center gap-2 py-2.5 bg-gold-500 text-navy-950 font-semibold rounded-lg hover:bg-gold-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <Send className="w-4 h-4" />
                                {isSending ? 'Sending...' : 'Send Message'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
