import { MessageCircle, Send } from 'lucide-react';
import { shareListingViaWhatsApp, sendWhatsAppToClient, sendQuickMessage, hasWhatsApp, getWhatsAppStatus } from '../utils/whatsappSharing';

interface WhatsAppShareButtonProps {
    listing: any;
    client?: any;
    compact?: boolean;
    className?: string;
}

export default function WhatsAppShareButton({ listing, client, compact = false, className = '' }: WhatsAppShareButtonProps) {
    const handleShare = () => {
        shareListingViaWhatsApp(listing, client?.phone || client?.whatsappNumber);
    };

    if (compact) {
        return (
            <button
                onClick={handleShare}
                className={`p-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors ${className}`}
                title="Share on WhatsApp"
            >
                <MessageCircle className="w-4 h-4" />
            </button>
        );
    }

    return (
        <button
            onClick={handleShare}
            className={`flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-medium ${className}`}
        >
            <MessageCircle className="w-4 h-4" />
            Share on WhatsApp
        </button>
    );
}

interface WhatsAppQuickActionsProps {
    client: any;
    className?: string;
}

export function WhatsAppQuickActions({ client, className = '' }: WhatsAppQuickActionsProps) {
    if (!hasWhatsApp(client)) {
        return (
            <div className={`p-4 bg-gray-50 border border-gray-200 rounded-lg text-center ${className}`}>
                <MessageCircle className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600">No WhatsApp number available</p>
                <p className="text-xs text-gray-500 mt-1">Add a phone number to enable WhatsApp</p>
            </div>
        );
    }

    const templates = [
        { type: 'greeting' as const, label: '👋 Say Hello', color: 'blue' },
        { type: 'follow-up' as const, label: '📞 Follow Up', color: 'purple' },
        { type: 'showing' as const, label: '🏠 Schedule Showing', color: 'indigo' },
        { type: 'offer' as const, label: '✨ Share Offers', color: 'gold' }
    ];

    return (
        <div className={`space-y-3 ${className}`}>
            <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-gray-700">WhatsApp Quick Actions</h3>
                <span className="text-xs text-green-600 flex items-center gap-1">
                    <div className="w-2 h-2 bg-green-500 rounded-full" />
                    {getWhatsAppStatus(client)}
                </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
                {templates.map((template) => (
                    <button
                        key={template.type}
                        onClick={() => sendQuickMessage(client, template.type)}
                        className="px-3 py-2 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 transition-colors text-sm font-medium text-green-700 text-left"
                    >
                        {template.label}
                    </button>
                ))}
            </div>

            <button
                onClick={() => sendWhatsAppToClient(client, '')}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-medium"
            >
                <Send className="w-4 h-4" />
                Send Custom Message
            </button>
        </div>
    );
}

interface WhatsAppContactButtonProps {
    phone?: string;
    whatsappNumber?: string;
    name?: string;
    message?: string;
    compact?: boolean;
    className?: string;
}

export function WhatsAppContactButton({
    phone,
    whatsappNumber,
    name = 'Contact',
    message,
    compact = false,
    className = ''
}: WhatsAppContactButtonProps) {
    const contactNumber = whatsappNumber || phone;

    if (!contactNumber) return null;

    const handleClick = () => {
        const client = { name, phone: contactNumber };
        if (message) {
            sendWhatsAppToClient(client, message);
        } else {
            sendWhatsAppToClient(client, `Hello ${name}!`);
        }
    };

    if (compact) {
        return (
            <button
                onClick={handleClick}
                className={`p-2 bg-green-50 text-green-600 border border-green-200 rounded-lg hover:bg-green-100 transition-colors ${className}`}
                title="Contact on WhatsApp"
            >
                <MessageCircle className="w-4 h-4" />
            </button>
        );
    }

    return (
        <button
            onClick={handleClick}
            className={`flex items-center gap-2 px-4 py-2 bg-green-50 text-green-600 border border-green-200 rounded-lg hover:bg-green-100 transition-colors font-medium ${className}`}
        >
            <MessageCircle className="w-4 h-4" />
            WhatsApp
        </button>
    );
}

interface ShareMultipleListingsButtonProps {
    listings: any[];
    client?: any;
    className?: string;
}

export function ShareMultipleListingsButton({ listings, client, className = '' }: ShareMultipleListingsButtonProps) {
    const { shareMultipleListings } = require('../utils/whatsappSharing');

    if (listings.length === 0) return null;

    return (
        <button
            onClick={() => shareMultipleListings(listings, client)}
            className={`flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-medium ${className}`}
        >
            <MessageCircle className="w-4 h-4" />
            Share {listings.length} {listings.length === 1 ? 'Listing' : 'Listings'} via WhatsApp
        </button>
    );
}
