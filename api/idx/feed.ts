import { createClient } from '@sanity/client';
import type { VercelRequest, VercelResponse } from '@vercel/node';

const client = createClient({
    projectId: 'z8id75xx',
    dataset: 'production',
    useCdn: true,
    apiVersion: '2024-01-01',
});

/**
 * Validate API Key
 * Checks if provided API key exists in member records
 */
async function validateApiKey(apiKey: string): Promise<boolean> {
    if (!apiKey) return false;

    try {
        const query = `count(*[_type == "member" && apiKey == $apiKey && status == "Verified"]) > 0`;
        const isValid = await client.fetch(query, { apiKey });
        return isValid;
    } catch (error) {
        console.error('API Key validation error:', error);
        return false;
    }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-API-Key');

    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    // Check API key
    const apiKey = req.headers['x-api-key'] as string;
    if (!apiKey) {
        return res.status(401).json({ error: 'API key required', message: 'Include X-API-Key header' });
    }

    const isValid = await validateApiKey(apiKey);
    if (!isValid) {
        return res.status(403).json({ error: 'Invalid API key' });
    }

    try {
        const query = `*[_type == "propertyListing" && status == "Available"] | order(_createdAt desc) {
            _id,
            title,
            price,
            propertyType,
            district,
            bedrooms,
            bathrooms,
            size,
            description,
            features,
            images,
            status,
            _createdAt,
            _updatedAt,
            "member": member->{
                _id,
                name,
                contact,
                email,
                whatsapp
            }
        }`;

        const listings = await client.fetch(query);

        // Format as IDX-compatible JSON
        const idxData = {
            version: '1.0',
            timestamp: new Date().toISOString(),
            provider: 'VRARED MLS',
            totalResults: listings.length,
            listings: listings.map((listing: any) => ({
                id: listing._id,
                listingKey: listing._id,
                standardStatus: listing.status,
                listPrice: listing.price,
                propertyType: listing.propertyType,
                propertySubType: listing.propertyType,
                city: listing.district,
                bedroomsTotal: listing.bedrooms,
                bathroomsTotalInteger: listing.bathrooms,
                livingArea: listing.size,
                publicRemarks: listing.description,
                media: listing.images?.map((img: any, index: number) => ({
                    mediaKey: `${listing._id}-${index}`,
                    mediaURL: img,
                    mediaType: 'Image'
                })) || [],
                listAgentKey: listing.member?._id,
                listAgentFullName: listing.member?.name,
                listAgentEmail: listing.member?.email,
                listAgentDirectPhone: listing.member?.contact,
                modificationTimestamp: listing._updatedAt,
                onMarketDate: listing._createdAt
            }))
        };

        res.status(200).json(idxData);
    } catch (error: any) {
        console.error('API Error:', error);
        res.status(500).json({ error: 'Internal server error', message: error.message });
    }
}
