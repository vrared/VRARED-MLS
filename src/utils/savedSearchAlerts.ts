/**
 * Saved Search Alerts System
 * Monitors for new listings matching client search criteria and sends alerts
 */

import { client } from '../lib/sanity';
import { sendEmail, generateSavedSearchAlertEmail } from './emailService';

interface SavedSearch {
    name: string;
    criteria: any;
    alertEnabled: boolean;
    createdAt: string;
}

interface ClientWithSearches {
    _id: string;
    name: string;
    email: string;
    savedSearches: SavedSearch[];
    assignedAgent: {
        name: string;
        email: string;
    };
}

interface PropertyListing {
    _id: string;
    title: string;
    price: number;
    district: string;
    propertyType: string;
    bedrooms?: number;
    bathrooms?: number;
    publishedAt: string;
}

/**
 * Check for new listings matching saved searches
 * This should be run periodically (e.g., daily via cron job)
 */
export async function checkSavedSearchAlerts(hoursAgo: number = 24): Promise<void> {
    try {
        // Get all clients with saved searches that have alerts enabled
        const clientsQuery = `*[_type == "client" && defined(email) && count(savedSearches[alertEnabled == true]) > 0] {
            _id,
            name,
            email,
            savedSearches,
            assignedAgent->{name, email}
        }`;

        const clients: ClientWithSearches[] = await client.fetch(clientsQuery);

        // Get new listings from the last X hours
        const cutoffDate = new Date(Date.now() - hoursAgo * 60 * 60 * 1000).toISOString();
        const newListingsQuery = `*[_type == "propertyListing" && publishedAt > $cutoffDate && status == "active"] {
            _id,
            title,
            price,
            district,
            propertyType,
            bedrooms,
            bathrooms,
            publishedAt
        }`;

        const newListings: PropertyListing[] = await client.fetch(newListingsQuery, { cutoffDate });

        // For each client, check if any new listings match their saved searches
        for (const clientData of clients) {
            const alertSearches = clientData.savedSearches.filter(s => s.alertEnabled);

            for (const search of alertSearches) {
                const matchingListings = findMatchingListings(newListings, search.criteria);

                if (matchingListings.length > 0) {
                    // Send alert email
                    await sendSearchAlert(clientData, search, matchingListings);
                }
            }
        }

        console.log(`Processed saved search alerts for ${clients.length} clients`);
    } catch (error) {
        console.error('Error checking saved search alerts:', error);
        throw error;
    }
}

/**
 * Find listings matching search criteria
 */
function findMatchingListings(listings: PropertyListing[], criteria: any): PropertyListing[] {
    try {
        const parsedCriteria = typeof criteria === 'string' ? JSON.parse(criteria) : criteria;

        return listings.filter(listing => {
            // Property type filter
            if (parsedCriteria.propertyTypes && parsedCriteria.propertyTypes.length > 0) {
                if (!parsedCriteria.propertyTypes.includes(listing.propertyType)) {
                    return false;
                }
            }

            // District filter
            if (parsedCriteria.districts && parsedCriteria.districts.length > 0) {
                if (!parsedCriteria.districts.includes(listing.district)) {
                    return false;
                }
            }

            // Price range filter
            if (parsedCriteria.minPrice && listing.price < parsedCriteria.minPrice) {
                return false;
            }
            if (parsedCriteria.maxPrice && listing.price > parsedCriteria.maxPrice) {
                return false;
            }

            // Bedrooms filter
            if (parsedCriteria.minBedrooms && listing.bedrooms && listing.bedrooms < parsedCriteria.minBedrooms) {
                return false;
            }

            // Bathrooms filter
            if (parsedCriteria.minBathrooms && listing.bathrooms && listing.bathrooms < parsedCriteria.minBathrooms) {
                return false;
            }

            return true;
        });
    } catch (error) {
        console.error('Error parsing search criteria:', error);
        return [];
    }
}

/**
 * Send search alert email to client
 */
async function sendSearchAlert(
    clientData: ClientWithSearches,
    search: SavedSearch,
    matchingListings: PropertyListing[]
): Promise<void> {
    const baseUrl = window.location.origin || 'https://vrared-mls.vercel.app';

    const formattedListings = matchingListings.map(listing => ({
        title: listing.title,
        price: listing.price.toLocaleString(),
        district: listing.district,
        url: `${baseUrl}/listings/${listing._id}`
    }));

    const emailOptions = generateSavedSearchAlertEmail(
        clientData.name,
        clientData.email,
        search.name,
        formattedListings,
        clientData.assignedAgent.name,
        clientData.assignedAgent.email
    );

    sendEmail(emailOptions);

    // Log the alert (could save to database for tracking)
    console.log(`Sent saved search alert to ${clientData.email} for "${search.name}" - ${matchingListings.length} matches`);
}

/**
 * Create or update a saved search for a client
 */
export async function saveClientSearch(
    clientId: string,
    searchName: string,
    criteria: {
        propertyTypes?: string[];
        districts?: string[];
        minPrice?: number;
        maxPrice?: number;
        minBedrooms?: number;
        minBathrooms?: number;
    },
    alertEnabled: boolean = true
): Promise<void> {
    try {
        const searchObj = {
            name: searchName,
            criteria: JSON.stringify(criteria),
            alertEnabled,
            createdAt: new Date().toISOString()
        };

        await client
            .patch(clientId)
            .setIfMissing({ savedSearches: [] })
            .append('savedSearches', [searchObj])
            .commit();

        console.log(`Saved search "${searchName}" for client ${clientId}`);
    } catch (error) {
        console.error('Error saving client search:', error);
        throw error;
    }
}

/**
 * Toggle alert status for a saved search
 */
export async function toggleSearchAlert(
    clientId: string,
    searchIndex: number,
    enabled: boolean
): Promise<void> {
    try {
        // Fetch current searches
        const clientQuery = `*[_type == "client" && _id == $clientId][0]{savedSearches}`;
        const result = await client.fetch(clientQuery, { clientId });

        if (!result || !result.savedSearches || !result.savedSearches[searchIndex]) {
            throw new Error('Saved search not found');
        }

        // Update the specific search
        const updatedSearches = [...result.savedSearches];
        updatedSearches[searchIndex].alertEnabled = enabled;

        await client
            .patch(clientId)
            .set({ savedSearches: updatedSearches })
            .commit();

        console.log(`Toggled alert for search ${searchIndex} to ${enabled}`);
    } catch (error) {
        console.error('Error toggling search alert:', error);
        throw error;
    }
}

/**
 * Delete a saved search
 */
export async function deleteClientSearch(
    clientId: string,
    searchIndex: number
): Promise<void> {
    try {
        // Fetch current searches
        const clientQuery = `*[_type == "client" && _id == $clientId][0]{savedSearches}`;
        const result = await client.fetch(clientQuery, { clientId });

        if (!result || !result.savedSearches) {
            throw new Error('No saved searches found');
        }

        // Remove the search at the specified index
        const updatedSearches = result.savedSearches.filter((_: any, idx: number) => idx !== searchIndex);

        await client
            .patch(clientId)
            .set({ savedSearches: updatedSearches })
            .commit();

        console.log(`Deleted search ${searchIndex} for client ${clientId}`);
    } catch (error) {
        console.error('Error deleting client search:', error);
        throw error;
    }
}
