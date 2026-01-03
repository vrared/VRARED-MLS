import { GoogleGenAI } from '@google/genai';

// Initialize the new Google Gen AI SDK
const genAI = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY || '' });

interface PropertyDetails {
    title: string;
    propertyType: string;
    listingType: string;
    price: number;
    district: string;
    town?: string;
    size?: number;
    sizeUnit?: string;
    bedrooms?: number;
    bathrooms?: number;
    features?: string[];
    hasTitle?: boolean;
    hasSurvey?: boolean;
    hasIndenture?: boolean;
}

export async function generatePropertyDescription(property: PropertyDetails): Promise<string> {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

    if (!apiKey) {
        throw new Error('Gemini API key not configured. Please add VITE_GEMINI_API_KEY to your .env file.');
    }

    // Build a detailed prompt
    const prompt = buildPropertyPrompt(property);

    try {
        // Use gemini-2.0-flash which is the current stable model
        const response = await genAI.models.generateContent({
            model: 'gemini-2.0-flash',
            contents: prompt
        });

        // Extract text from response
        const text = response.text || '';
        return text.trim();
    } catch (error: any) {
        console.error('AI Generation Error:', error);
        if (error.message?.includes('API key')) {
            throw new Error('Invalid Gemini API key. Please check your configuration.');
        }
        if (error.message?.includes('not found')) {
            throw new Error('Model not available. Please try again later.');
        }
        throw new Error('Failed to generate description. Please try again.');
    }
}

function buildPropertyPrompt(property: PropertyDetails): string {
    const featuresText = property.features?.length
        ? `Features include: ${property.features.join(', ')}.`
        : '';

    const documentationText = [];
    if (property.hasTitle) documentationText.push('Land Title Certificate');
    if (property.hasSurvey) documentationText.push('Survey Plan');
    if (property.hasIndenture) documentationText.push('Indenture');
    const docsText = documentationText.length
        ? `All documentation available: ${documentationText.join(', ')}.`
        : '';

    const sizeText = property.size
        ? `The property spans ${property.size} ${property.sizeUnit || 'plots'}.`
        : '';

    const roomsText = [];
    if (property.bedrooms) roomsText.push(`${property.bedrooms} bedroom${property.bedrooms > 1 ? 's' : ''}`);
    if (property.bathrooms) roomsText.push(`${property.bathrooms} bathroom${property.bathrooms > 1 ? 's' : ''}`);
    const roomsDescription = roomsText.length ? `This property features ${roomsText.join(' and ')}.` : '';

    const locationText = property.town
        ? `${property.town}, ${property.district}`
        : property.district;

    const prompt = `You are a professional real estate copywriter in Ghana's Volta Region. Write a compelling, SEO-friendly property listing description.

PROPERTY DETAILS:
- Title: ${property.title}
- Type: ${property.propertyType}
- Listing: ${property.listingType}
- Price: GH₵${property.price.toLocaleString()}
- Location: ${locationText}
${sizeText}
${roomsDescription}
${featuresText}
${docsText}

REQUIREMENTS:
1. Write 2-3 paragraphs (150-200 words total)
2. Be enthusiastic but professional
3. Highlight the location (Volta Region) as a key selling point
4. Mention any documentation (land title, survey, indenture) as it builds trust
5. Use sensory language and paint a picture for potential buyers
6. End with a call-to-action
7. Do NOT include the price in the description (it's shown separately)
8. Do NOT use placeholder text like [Agent Name] or [Phone Number]
9. Write in a warm, inviting tone suitable for Ghanaian buyers

Write the description now:`;

    return prompt;
}

// Additional AI features for future use
export async function suggestPropertyTitle(details: {
    propertyType: string;
    bedrooms?: number;
    district: string;
    town?: string;
}): Promise<string[]> {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey) return [];

    const prompt = `Generate 5 catchy, professional property listing titles for:
- Type: ${details.propertyType}${details.bedrooms ? ` (${details.bedrooms} bedroom)` : ''}
- Location: ${details.town ? `${details.town}, ` : ''}${details.district}, Volta Region, Ghana

Requirements:
- Each title should be 6-10 words
- Be descriptive and appealing
- Include location reference
- No quotes or numbering

Return only the 5 titles, one per line.`;

    try {
        const response = await genAI.models.generateContent({
            model: 'gemini-2.0-flash',
            contents: prompt
        });
        const text = response.text || '';
        return text.split('\n').filter(line => line.trim()).slice(0, 5);
    } catch (error) {
        console.error('Title suggestion error:', error);
        return [];
    }
}
