import { createClient } from '@sanity/client';

// Sanity client for read operations
export const client = createClient({
    projectId: 'z8id75xx',
    dataset: 'production',
    useCdn: true,
    apiVersion: '2024-01-01',
});

// Sanity client for write operations (requires token)
export const writeClient = createClient({
    projectId: 'z8id75xx',
    dataset: 'production',
    useCdn: false,
    apiVersion: '2024-01-01',
    token: import.meta.env.VITE_SANITY_TOKEN, // Will be set in .env
});

// Image URL builder
export function urlFor(source: any) {
    if (!source) return '';
    const baseUrl = 'https://cdn.sanity.io/images/z8id75xx/production/';
    const ref = source.asset?._ref || source._ref;
    if (!ref) return '';

    // Convert reference to URL
    const [, id, dimensions, format] = ref.split('-');
    return `${baseUrl}${id}-${dimensions}.${format}`;
}
