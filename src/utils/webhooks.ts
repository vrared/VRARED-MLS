/**
 * Webhook System for MLS Events
 * Allows external systems to receive notifications about MLS events
 */

export interface WebhookEvent {
    event: string;
    timestamp: string;
    data: any;
}

export interface WebhookSubscription {
    id: string;
    url: string;
    events: string[];
    secret?: string;
    active: boolean;
}

// Supported webhook events
export const WEBHOOK_EVENTS = {
    // Listing events
    LISTING_CREATED: 'listing.created',
    LISTING_UPDATED: 'listing.updated',
    LISTING_STATUS_CHANGED: 'listing.status_changed',
    LISTING_APPROVED: 'listing.approved',
    LISTING_REJECTED: 'listing.rejected',

    // Inquiry events
    INQUIRY_RECEIVED: 'inquiry.received',

    // Showing events
    SHOWING_REQUESTED: 'showing.requested',
    SHOWING_CONFIRMED: 'showing.confirmed',
    SHOWING_COMPLETED: 'showing.completed',

    // Transaction events
    TRANSACTION_CREATED: 'transaction.created',
    TRANSACTION_STATUS_CHANGED: 'transaction.status_changed',
    TRANSACTION_CLOSED: 'transaction.closed',

    // Offer events
    OFFER_RECEIVED: 'offer.received',
    OFFER_ACCEPTED: 'offer.accepted',
    OFFER_REJECTED: 'offer.rejected',
    OFFER_COUNTERED: 'offer.countered',

    // Member events
    MEMBER_VERIFIED: 'member.verified',
    MEMBER_SUSPENDED: 'member.suspended'
} as const;

/**
 * Send webhook notification to subscribed endpoints
 */
export async function triggerWebhook(event: string, data: any): Promise<void> {
    // In a production environment, you would:
    // 1. Fetch webhook subscriptions from database
    // 2. Filter by event type
    // 3. Send HTTP POST to each subscribed URL
    // 4. Handle retries and failures
    // 5. Log webhook deliveries

    console.log(`[Webhook] Event: ${event}`, data);

    // Example implementation (would be in a serverless function/API route):
    /*
    const subscriptions = await getActiveWebhookSubscriptions();
    const relevantSubs = subscriptions.filter(sub => sub.events.includes(event));
    
    await Promise.all(relevantSubs.map(async (subscription) => {
        try {
            const payload: WebhookEvent = {
                event,
                timestamp: new Date().toISOString(),
                data
            };
            
            const signature = generateHMACSignature(JSON.stringify(payload), subscription.secret);
            
            await fetch(subscription.url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-MLS-Signature': signature,
                    'X-MLS-Event': event
                },
                body: JSON.stringify(payload)
            });
            
            await logWebhookDelivery(subscription.id, event, 'success');
        } catch (error) {
            await logWebhookDelivery(subscription.id, event, 'failed', error);
            // Queue for retry
        }
    }));
    */
}

/**
 * Generate HMAC signature for webhook security
 */
function generateHMACSignature(payload: string, secret?: string): string {
    if (!secret) return '';

    // In production, use Web Crypto API or a proper HMAC library
    // This is a placeholder for webhook signature generation
    const combined = payload + secret;
    return `sha256=${btoa(combined).substring(0, 64)}`;
}

/**
 * Webhook helper functions for common events
 */
export const webhooks = {
    onListingCreated: (listing: any) => {
        triggerWebhook(WEBHOOK_EVENTS.LISTING_CREATED, {
            listingId: listing._id,
            title: listing.title,
            price: listing.price,
            status: listing.status,
            member: listing.member
        });
    },

    onListingUpdated: (listing: any, changes: any) => {
        triggerWebhook(WEBHOOK_EVENTS.LISTING_UPDATED, {
            listingId: listing._id,
            changes
        });
    },

    onListingStatusChanged: (listing: any, oldStatus: string, newStatus: string) => {
        triggerWebhook(WEBHOOK_EVENTS.LISTING_STATUS_CHANGED, {
            listingId: listing._id,
            oldStatus,
            newStatus,
            title: listing.title
        });
    },

    onInquiryReceived: (inquiry: any) => {
        triggerWebhook(WEBHOOK_EVENTS.INQUIRY_RECEIVED, {
            inquiryId: inquiry._id,
            listingId: inquiry.listing._id,
            name: inquiry.name,
            email: inquiry.email,
            phone: inquiry.phone
        });
    },

    onShowingRequested: (showing: any) => {
        triggerWebhook(WEBHOOK_EVENTS.SHOWING_REQUESTED, {
            showingId: showing._id,
            listingId: showing.listing._id,
            requestedDate: showing.scheduledTime,
            agent: showing.requestingAgent
        });
    },

    onTransactionCreated: (transaction: any) => {
        triggerWebhook(WEBHOOK_EVENTS.TRANSACTION_CREATED, {
            transactionId: transaction._id,
            listingId: transaction.listing._id,
            contractPrice: transaction.contractPrice,
            closingDate: transaction.closingDate
        });
    },

    onOfferReceived: (offer: any) => {
        triggerWebhook(WEBHOOK_EVENTS.OFFER_RECEIVED, {
            offerId: offer._id,
            listingId: offer.listing._id,
            offerPrice: offer.offerPrice,
            buyer: offer.buyerName
        });
    }
};

/**
 * Webhook subscription management
 * (Would be stored in Sanity or separate database)
 */
export interface WebhookConfig {
    subscriptions: WebhookSubscription[];
}

// Example usage in your code:
/*
import { webhooks } from './webhooks';

// When creating a listing
const newListing = await createListing(data);
webhooks.onListingCreated(newListing);

// When receiving an inquiry
const newInquiry = await createInquiry(inquiryData);
webhooks.onInquiryReceived(newInquiry);

// When transaction status changes
const updated = await updateTransactionStatus(id, newStatus);
webhooks.onTransactionCreated(updated);
*/
