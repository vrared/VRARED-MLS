/**
 * Email Service
 * Handles sending emails from the application
 */

export interface EmailOptions {
    to: string | string[];
    subject: string;
    body: string;
    cc?: string[];
    bcc?: string[];
    attachments?: Array<{
        filename: string;
        content: string;
        encoding?: string;
    }>;
}

export interface ListingEmailData {
    listingTitle: string;
    listingPrice: string;
    listingDistrict: string;
    listingDescription: string;
    listingImages: string[];
    listingUrl: string;
    agentName: string;
    agentEmail: string;
    agentPhone?: string;
}

/**
 * Send email using mailto protocol (client-side)
 * For production, this should be replaced with a backend email service
 */
export function sendEmail(options: EmailOptions): void {
    const { to, subject, body, cc, bcc } = options;

    const recipients = Array.isArray(to) ? to.join(',') : to;
    const ccRecipients = cc ? cc.join(',') : '';
    const bccRecipients = bcc ? bcc.join(',') : '';

    let mailtoLink = `mailto:${recipients}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    if (ccRecipients) {
        mailtoLink += `&cc=${encodeURIComponent(ccRecipients)}`;
    }

    if (bccRecipients) {
        mailtoLink += `&bcc=${encodeURIComponent(bccRecipients)}`;
    }

    window.location.href = mailtoLink;
}

/**
 * Generate email for sharing a listing with a client
 */
export function generateListingEmail(
    clientName: string,
    clientEmail: string,
    listing: ListingEmailData
): EmailOptions {
    const subject = `Property Recommendation: ${listing.listingTitle}`;

    const body = `Hi ${clientName},

I thought you might be interested in this property that matches your preferences:

${listing.listingTitle}
${listing.listingDistrict}
Price: GHS ${listing.listingPrice}

${listing.listingDescription}

You can view more details and photos here:
${listing.listingUrl}

This property offers:
${listing.listingImages.length} photos available
Located in ${listing.listingDistrict}

Feel free to reach out if you'd like to schedule a viewing or have any questions!

Best regards,
${listing.agentName}
${listing.agentEmail}
${listing.agentPhone ? `Phone: ${listing.agentPhone}` : ''}

---
Powered by VRARED MLS Portal
`;

    return {
        to: clientEmail,
        subject,
        body
    };
}

/**
 * Generate email for saved search alerts
 */
export function generateSavedSearchAlertEmail(
    clientName: string,
    clientEmail: string,
    searchName: string,
    matchingListings: Array<{
        title: string;
        price: string;
        district: string;
        url: string;
    }>,
    agentName: string,
    agentEmail: string
): EmailOptions {
    const subject = `New Properties Match Your Search: "${searchName}"`;

    const listingsText = matchingListings.map((listing, idx) => `
${idx + 1}. ${listing.title}
   ${listing.district} - GHS ${listing.price}
   View: ${listing.url}
`).join('\n');

    const body = `Hi ${clientName},

Great news! We found ${matchingListings.length} new ${matchingListings.length === 1 ? 'property' : 'properties'} that match your saved search "${searchName}".

${listingsText}

To manage your saved searches or update your preferences, please log in to your client portal.

If you'd like to schedule a viewing for any of these properties, just reply to this email or give me a call.

Best regards,
${agentName}
${agentEmail}

---
This is an automated alert from your saved search criteria.
To unsubscribe from this search alert, please log in to your client portal and update your search preferences.
`;

    return {
        to: clientEmail,
        subject,
        body
    };
}

/**
 * Generate welcome email for new clients
 */
export function generateWelcomeEmail(
    clientName: string,
    clientEmail: string,
    agentName: string,
    agentEmail: string,
    agentPhone?: string,
    portalUrl?: string
): EmailOptions {
    const subject = `Welcome to VRARED - Your Real Estate Journey Starts Here!`;

    const body = `Hi ${clientName},

Thank you for choosing to work with us! I'm excited to help you find your perfect property.

As your dedicated agent, I'm here to:
✓ Help you find properties that match your needs
✓ Schedule viewings at your convenience
✓ Answer any questions about the buying/selling process
✓ Keep you updated on new listings that match your criteria

${portalUrl ? `
I've set up a client portal for you where you can:
- View your favorite properties
- Manage your saved searches
- Track our communication history
- Update your preferences anytime

Access your portal here: ${portalUrl}
` : ''}

To get started, I'd love to learn more about what you're looking for. Could you share some details about your ideal property?

Feel free to reach out anytime!

Best regards,
${agentName}
${agentEmail}
${agentPhone ? `Phone: ${agentPhone}` : ''}

---
Powered by VRARED MLS Portal
`;

    return {
        to: clientEmail,
        subject,
        body
    };
}

/**
 * Generate follow-up email
 */
export function generateFollowUpEmail(
    clientName: string,
    clientEmail: string,
    context: string,
    agentName: string,
    agentEmail: string
): EmailOptions {
    const subject = `Following Up - ${context}`;

    const body = `Hi ${clientName},

I wanted to follow up with you regarding ${context}.

Do you have any questions or would you like to discuss next steps?

I'm here to help make your property search/sale as smooth as possible.

Best regards,
${agentName}
${agentEmail}

---
Powered by VRARED MLS Portal
`;

    return {
        to: clientEmail,
        subject,
        body
    };
}
