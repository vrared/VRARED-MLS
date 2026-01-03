import type { VercelRequest, VercelResponse } from '@vercel/node';

/**
 * API Endpoint to handle notifications (Email/SMS)
 * 
 * In a real production environment, you would integrate with providers like:
 * - Resend or SendGrid for Emails
 * - Twilio or Termii for SMS
 * 
 * For now, this acts as a robust logger/simulation of the sending process.
 */
export default async function handler(
    req: VercelRequest,
    res: VercelResponse
) {
    // 1. CORS Setup
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Origin', '*'); // Adjust for production
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
    res.setHeader(
        'Access-Control-Allow-Headers',
        'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
    );

    // Handle OPTIONS request for CORS preflight
    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }

    // 2. Method Validation
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method Not Allowed' });
    }

    // 3. Payload Validation
    const { type, recipient, subject, message } = req.body;

    if (!type || !recipient || !message) {
        return res.status(400).json({ error: 'Missing required fields: type, recipient, message' });
    }

    try {
        // 4. Send Logic (Simulated)
        console.log(`[Processing Notification] Type: ${type}`);
        console.log(`To: ${recipient}`);
        console.log(`Subject: ${subject || 'No Subject'}`);
        console.log(`Message: ${message}`);

        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 500));

        // 5. Success Response
        return res.status(200).json({
            success: true,
            message: `${type} notification sent successfully to ${recipient}`,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Notification Error:', error);
        return res.status(500).json({ error: 'Internal Server Error sending notification' });
    }
}
