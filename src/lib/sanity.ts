import { createClient } from '@sanity/client';

// Sanity client for read operations
export const client = createClient({
    projectId: import.meta.env.VITE_SANITY_PROJECT_ID || 'z8id75xx',
    dataset: import.meta.env.VITE_SANITY_DATASET || 'production',
    useCdn: true,
    apiVersion: '2024-01-01',
});

// Sanity client for write operations (requires token)
export const writeClient = createClient({
    projectId: import.meta.env.VITE_SANITY_PROJECT_ID || 'z8id75xx',
    dataset: import.meta.env.VITE_SANITY_DATASET || 'production',
    useCdn: false,
    apiVersion: '2024-01-01',
    token: import.meta.env.VITE_SANITY_TOKEN, // Will be set in .env
});

// Image URL builder
export function urlFor(source: any) {
    if (!source) return '';
    const projectId = import.meta.env.VITE_SANITY_PROJECT_ID || 'z8id75xx';
    const dataset = import.meta.env.VITE_SANITY_DATASET || 'production';
    const baseUrl = `https://cdn.sanity.io/images/${projectId}/${dataset}/`;
    const ref = source.asset?._ref || source._ref;
    if (!ref) return '';

    // Convert reference to URL
    const [, id, dimensions, format] = ref.split('-');
    return `${baseUrl}${id}-${dimensions}.${format}`;
}
