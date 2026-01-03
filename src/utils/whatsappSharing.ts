/**
 * WhatsApp Integration Utility
 * Share listings, send messages, and communicate with clients via WhatsApp
 */

interface Listing {
    title: string;
    slug: string;
    price?: number;
    location?: {
        address?: string;
        district?: string;
    };
    bedrooms?: number;
    bathrooms?: number;
    size?: number;
    propertyType?: string;
    images?: any[];
}

interface Client {
    name: string;
    phone?: string;
    whatsappNumber?: string;
}

/**
 * Format phone number for WhatsApp (remove non-digits, ensure country code)
 */
function formatPhoneNumber(phone: string, defaultCountryCode: string = '233'): string {
    // Remove all non-digit characters
    let cleaned = phone.replace(/\D/g, '');

    // If starts with 0, remove it (Ghana local format)
    if (cleaned.startsWith('0')) {
        cleaned = cleaned.substring(1);
    }

    // Add country code if not present
    if (!cleaned.startsWith(defaultCountryCode)) {
        cleaned = defaultCountryCode + cleaned;
    }

    return cleaned;
}

/**
 * Share a property listing via WhatsApp
 */
export function shareListingViaWhatsApp(listing: Listing, phoneNumber?: string): void {
    const baseUrl = window.location.origin;
    const listingUrl = `${baseUrl}/listings/${listing.slug}`;

    // Format the message
    const message = `
🏠 *${listing.title}*

📍 *Location:* ${listing.location?.address || listing.location?.district || 'Available on request'}
💰 *Price:* ${listing.price ? `GH¢${listing.price.toLocaleString()}` : 'Contact for price'}
${listing.bedrooms ? `🛏️ *Bedrooms:* ${listing.bedrooms}` : ''}
${listing.bathrooms ? `🚿 *Bathrooms:* ${listing.bathrooms}` : ''}
${listing.size ? `📏 *Size:* ${listing.size.toLocaleString()} sqm` : ''}
${listing.propertyType ? `🏗️ *Type:* ${listing.propertyType}` : ''}

🔗 *View Full Details:*
${listingUrl}

_Shared from VRARED MLS_
    `.trim();

    openWhatsApp(message, phoneNumber);
}

/**
 * Send a custom WhatsApp message to a client
 */
export function sendWhatsAppToClient(client: Client, message: string): void {
    const phone = client.whatsappNumber || client.phone;

    if (!phone) {
        alert(`${client.name} has no phone number on file`);
        return;
    }

    openWhatsApp(message, phone);
}

/**
 * Send a quick message template
 */
export function sendQuickMessage(client: Client, templateType: 'greeting' | 'follow-up' | 'showing' | 'offer'): void {
    const templates = {
        greeting: `Hello ${client.name}! 👋\n\nThank you for your interest in our properties. How can I assist you today?`,

        'follow-up': `Hi ${client.name},\n\nJust following up on our previous conversation. Have you had a chance to review the properties I shared with you?\n\nLet me know if you'd like to schedule a viewing! 🏠`,

        showing: `Hi ${client.name},\n\nI'd love to schedule a property viewing for you. When would be a convenient time this week?\n\nLooking forward to showing you some great options! 🗓️`,

        offer: `Hello ${client.name},\n\nI have some exciting new properties that match your preferences! Would you like me to send you the details?\n\nLet me know and I'll share them right away! ✨`
    };

    const message = templates[templateType];
    sendWhatsAppToClient(client, message);
}

/**
 * Share multiple listings with a client
 */
export function shareMultipleListings(listings: Listing[], client?: Client): void {
    if (listings.length === 0) return;

    const baseUrl = window.location.origin;

    let message = `🏘️ *Property Recommendations*\n\n`;
    message += `I've curated ${listings.length} properties that might interest you:\n\n`;

    listings.forEach((listing, index) => {
        message += `${index + 1}. *${listing.title}*\n`;
        message += `   💰 GH¢${listing.price?.toLocaleString() || 'TBA'}\n`;
        message += `   📍 ${listing.location?.district || 'Contact for location'}\n`;
        if (listing.bedrooms) message += `   🛏️ ${listing.bedrooms} beds\n`;
        message += `   🔗 ${baseUrl}/listings/${listing.slug}\n\n`;
    });

    message += `\n_Which one would you like to know more about?_`;

    if (client) {
        sendWhatsAppToClient(client, message);
    } else {
        openWhatsApp(message);
    }
}

/**
 * Share saved search results
 */
export function shareSavedSearchResults(searchName: string, properties: Listing[], client: Client): void {
    const message = `
🔔 *New Properties Matching "${searchName}"*

Hi ${client.name}! I found ${properties.length} new ${properties.length === 1 ? 'property' : 'properties'} that match your saved search criteria.

${properties.slice(0, 5).map((p, i) => `
${i + 1}. *${p.title}*
   💰 GH¢${p.price?.toLocaleString() || 'TBA'} | 🛏️ ${p.bedrooms} beds
   📍 ${p.location?.district}
   🔗 ${window.location.origin}/listings/${p.slug}
`).join('\n')}

${properties.length > 5 ? `\n_...and ${properties.length - 5} more! Visit the portal to see all._` : ''}

Would you like to schedule viewings for any of these?
    `.trim();

    sendWhatsAppToClient(client, message);
}

/**
 * Send showing confirmation
 */
export function sendShowingConfirmation(client: Client, listing: Listing, date: string, time: string): void {
    const message = `
✅ *Property Showing Confirmed*

Hi ${client.name}!

Your property viewing is confirmed:

🏠 *Property:* ${listing.title}
📍 *Location:* ${listing.location?.address || listing.location?.district}
📅 *Date:* ${new Date(date).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
🕐 *Time:* ${time}

I'll meet you at the property. Please let me know if you need to reschedule.

See you soon! 👋
    `.trim();

    sendWhatsAppToClient(client, message);
}

/**
 * Core function to open WhatsApp
 */
function openWhatsApp(message: string, phoneNumber?: string): void {
    const encodedMessage = encodeURIComponent(message);

    let whatsappUrl: string;

    if (phoneNumber) {
        const formattedPhone = formatPhoneNumber(phoneNumber);
        whatsappUrl = `https://wa.me/${formattedPhone}?text=${encodedMessage}`;
    } else {
        // Open WhatsApp without specific number (user can choose recipient)
        whatsappUrl = `https://wa.me/?text=${encodedMessage}`;
    }

    // Open in new window
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
}

/**
 * Check if client has WhatsApp
 */
export function hasWhatsApp(client: Client): boolean {
    return !!(client.whatsappNumber || client.phone);
}

/**
 * Get WhatsApp status message
 */
export function getWhatsAppStatus(client: Client): string {
    if (client.whatsappNumber) return 'WhatsApp available';
    if (client.phone) return 'Phone available (WhatsApp unknown)';
    return 'No contact number';
}
