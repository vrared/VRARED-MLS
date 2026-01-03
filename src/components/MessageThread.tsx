import { useState, useEffect, useRef } from 'react';
import { client, writeClient, urlFor } from '../lib/sanity';
import { useAuth } from '../context/AuthContext';
import {
    Send,
    User,
    ArrowLeft,
    Building2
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
    sentAt: string;
    threadId: string;
}

interface MessageThreadProps {
    threadId: string;
    otherParty: {
        _id: string;
        name: string;
        logo?: any;
    };
    listing?: {
        _id: string;
        title: string;
    };
    onBack: () => void;
}

export default function MessageThread({
    threadId,
    otherParty,
    listing,
    onBack
}: MessageThreadProps) {
    const { user } = useAuth();
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isSending, setIsSending] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        fetchThread();
    }, [threadId]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const fetchThread = async () => {
        setIsLoading(true);
        try {
            const query = `*[_type == "agentMessage" && threadId == $threadId] | order(sentAt asc) {
                _id,
                from->{_id, name, logo},
                to->{_id, name, logo},
                listing->{_id, title},
                subject,
                message,
                sentAt,
                threadId
            }`;

            const result = await client.fetch(query, { threadId });
            setMessages(result);

            // Mark messages as read
            const unreadMessages = result.filter(
                (m: Message) => m.to._id === user?.memberId
            );
            for (const msg of unreadMessages) {
                await writeClient.patch(msg._id).set({ isRead: true }).commit();
            }
        } catch (error) {
            console.error('Error fetching thread:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSendReply = async () => {
        if (!newMessage.trim()) return;

        setIsSending(true);
        try {
            const latestMessage = messages[messages.length - 1];

            await writeClient.create({
                _type: 'agentMessage',
                from: {
                    _type: 'reference',
                    _ref: user?.memberId
                },
                to: {
                    _type: 'reference',
                    _ref: otherParty._id
                },
                listing: listing ? {
                    _type: 'reference',
                    _ref: listing._id
                } : undefined,
                subject: latestMessage?.subject || 'Re: Message',
                message: newMessage,
                isRead: false,
                threadId: threadId,
                sentAt: new Date().toISOString()
            });

            setNewMessage('');
            fetchThread(); // Refresh messages
        } catch (error) {
            console.error('Error sending reply:', error);
            alert('Failed to send message');
        } finally {
            setIsSending(false);
        }
    };

    const formatTime = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));

        if (diffDays === 0) {
            return date.toLocaleTimeString('en-GH', { hour: 'numeric', minute: '2-digit' });
        } else if (diffDays === 1) {
            return 'Yesterday ' + date.toLocaleTimeString('en-GH', { hour: 'numeric', minute: '2-digit' });
        } else {
            return date.toLocaleDateString('en-GH', {
                month: 'short',
                day: 'numeric',
                hour: 'numeric',
                minute: '2-digit'
            });
        }
    };

    return (
        <div className="flex flex-col h-full bg-gray-50">
            {/* Header */}
            <div className="bg-white border-b border-gray-100 p-4 flex items-center gap-4">
                <button
                    onClick={onBack}
                    className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                >
                    <ArrowLeft className="w-5 h-5" />
                </button>

                <div className="flex items-center gap-3 flex-1">
                    <div className="w-10 h-10 rounded-full bg-navy-100 flex items-center justify-center overflow-hidden">
                        {otherParty.logo ? (
                            <img
                                src={urlFor(otherParty.logo).toString()}
                                alt=""
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <User className="w-5 h-5 text-navy-600" />
                        )}
                    </div>
                    <div>
                        <p className="font-semibold text-navy-900">{otherParty.name}</p>
                        {listing && (
                            <p className="text-xs text-gray-500 flex items-center gap-1">
                                <Building2 className="w-3 h-3" />
                                {listing.title}
                            </p>
                        )}
                    </div>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {isLoading ? (
                    <div className="flex justify-center py-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gold-500"></div>
                    </div>
                ) : messages.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                        <p>No messages in this conversation yet</p>
                    </div>
                ) : (
                    messages.map((msg, index) => {
                        const isFromMe = msg.from._id === user?.memberId;
                        const showAvatar = index === 0 ||
                            messages[index - 1].from._id !== msg.from._id;

                        return (
                            <div
                                key={msg._id}
                                className={`flex ${isFromMe ? 'justify-end' : 'justify-start'}`}
                            >
                                <div className={`flex gap-2 max-w-[80%] ${isFromMe ? 'flex-row-reverse' : ''}`}>
                                    {/* Avatar */}
                                    {!isFromMe && showAvatar && (
                                        <div className="w-8 h-8 rounded-full bg-navy-100 flex items-center justify-center flex-shrink-0 overflow-hidden">
                                            {msg.from.logo ? (
                                                <img
                                                    src={urlFor(msg.from.logo).toString()}
                                                    alt=""
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <User className="w-4 h-4 text-navy-600" />
                                            )}
                                        </div>
                                    )}
                                    {!isFromMe && !showAvatar && <div className="w-8"></div>}

                                    {/* Message Bubble */}
                                    <div className={`rounded-2xl px-4 py-2 ${isFromMe
                                            ? 'bg-navy-900 text-white rounded-br-md'
                                            : 'bg-white shadow-sm rounded-bl-md'
                                        }`}>
                                        <p className={`text-sm ${isFromMe ? 'text-white' : 'text-gray-800'}`}>
                                            {msg.message}
                                        </p>
                                        <p className={`text-xs mt-1 ${isFromMe ? 'text-navy-300' : 'text-gray-400'}`}>
                                            {formatTime(msg.sentAt)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Compose */}
            <div className="bg-white border-t border-gray-100 p-4">
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSendReply()}
                        placeholder="Type a message..."
                        className="flex-1 px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500"
                    />
                    <button
                        onClick={handleSendReply}
                        disabled={isSending || !newMessage.trim()}
                        className="px-4 py-2 bg-gold-500 text-navy-950 rounded-lg hover:bg-gold-400 transition-colors disabled:opacity-50"
                    >
                        <Send className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </div>
    );
}
