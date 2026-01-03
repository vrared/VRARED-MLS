import { createClient } from '@sanity/client';
import type { VercelRequest, VercelResponse } from '@vercel/node';

const client = createClient({
    projectId: 'z8id75xx',
    dataset: 'production',
    useCdn: true,
    apiVersion: '2024-01-01',
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
    // Set CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-API-Key');

    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        const { district, propertyType, minPrice, maxPrice, bedrooms, page = 1, limit = 20 } = req.query;

        // Build GROQ query
        let filters: string[] = ['status == "Available"'];

        if (district) filters.push(`district == "${district}"`);
        if (propertyType) filters.push(`propertyType == "${propertyType}"`);
        if (minPrice) filters.push(`price >= ${minPrice}`);
        if (maxPrice) filters.push(`price <= ${maxPrice}`);
        if (bedrooms) filters.push(`bedrooms == ${bedrooms}`);

        const filterString = filters.join(' && ');
        const offset = (Number(page) - 1) * Number(limit);

        const query = `{
            "listings": *[_type == "propertyListing" && ${filterString}] | order(_createdAt desc) [${offset}...${offset + Number(limit)}] {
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
                "member": member->{_id, name, contact, email}
            },
            "total": count(*[_type == "propertyListing" && ${filterString}])
        }`;

        const result = await client.fetch(query);

        res.status(200).json({
            success: true,
            data: result.listings,
            pagination: {
                page: Number(page),
                limit: Number(limit),
                total: result.total,
                pages: Math.ceil(result.total / Number(limit))
            }
        });
    } catch (error: any) {
        console.error('API Error:', error);
        res.status(500).json({ error: 'Internal server error', message: error.message });
    }
}
