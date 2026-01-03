import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createClient } from '@sanity/client';

// Sanity Client setup for Serverless Function
const client = createClient({
    projectId: process.env.SANITY_PROJECT_ID || process.env.VITE_SANITY_PROJECT_ID || 'z8id75xx',
    dataset: process.env.SANITY_DATASET || process.env.VITE_SANITY_DATASET || 'production',
    useCdn: false, // Always fetch fresh data for syndication
    apiVersion: '2024-01-01',
    token: process.env.VITE_SANITY_TOKEN || process.env.SANITY_API_TOKEN, // Use generic env var if VITE specific not avail in serverless context standardly, but Vercel passes them if configured.
});

export default async function handler(
    req: VercelRequest,
    res: VercelResponse
) {
    // CORS Setup
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader(
        'Access-Control-Allow-Headers',
        'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
    );

    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }

    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method Not Allowed' });
    }

    const { memberId, platform } = req.body;

    if (!memberId) {
        return res.status(400).json({ error: 'Member ID is required' });
    }

    try {
        console.log(`[Syndication] Sync started for Member: ${memberId} to Platform: ${platform || 'ALL'}`);

        // 1. Fetch Listings eligible for syndication
        // In a real scenario, you'd filter by 'published' and maybe a 'syndicationEnabled' flag
        const query = `*[_type == "propertyListing" && member._ref == $memberId && status == "Available"]{
            _id,
            title,
            price,
            location,
            "images": images[0].asset->url
        }`;

        const listings = await client.fetch(query, { memberId });
        console.log(`[Syndication] Found ${listings.length} listings to sync.`);

        // 2. Simulate Push to External API
        // if (platform === 'meqasa') { await pushToMeqasa(listings); }
        // For now, we simulate processing time
        await new Promise(resolve => setTimeout(resolve, 800));

        // 3. Return updated "stats" (mocked but dynamic based on fetch)
        const newStats = {
            listingsCount: listings.length,
            clicks: Math.floor(Math.random() * 50) + 10, // Simulated interaction increase
            leads: Math.floor(Math.random() * 5),
            lastSync: new Date().toISOString()
        };

        return res.status(200).json({
            success: true,
            message: `Successfully synced ${listings.length} listings to external portals.`,
            stats: newStats
        });

    } catch (error) {
        console.error('Syndication Error:', error);
        return res.status(500).json({ error: 'Internal Server Error during syndication' });
    }
}
