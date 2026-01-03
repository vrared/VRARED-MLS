import { createClient } from '@sanity/client';
import type { VercelRequest, VercelResponse } from '@vercel/node';

const client = createClient({
    projectId: 'z8id75xx',
    dataset: 'production',
    useCdn: true,
    apiVersion: '2024-01-01',
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        const { id } = req.query;

        if (!id || typeof id !== 'string') {
            return res.status(400).json({ error: 'Member ID is required' });
        }

        const query = `*[_type == "member" && _id == $id][0]{
            _id,
            name,
            category,
            status,
            district,
            logo,
            description,
            contact,
            email,
            website,
            phoneNumbers,
            whatsapp,
            facebook,
            linkedin,
            twitter,
            instagram,
            "listings": *[_type == "propertyListing" && member._ref == ^._id && status == "Available"]{
                _id,
                title,
                price,
                propertyType,
                district,
                bedrooms,
                images
            }
        }`;

        const member = await client.fetch(query, { id });

        if (!member) {
            return res.status(404).json({ error: 'Member not found' });
        }

        res.status(200).json({
            success: true,
            data: member
        });
    } catch (error: any) {
        console.error('API Error:', error);
        res.status(500).json({ error: 'Internal server error', message: error.message });
    }
}
