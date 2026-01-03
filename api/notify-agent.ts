import { VercelRequest, VercelResponse } from '@vercel/node';
import { Resend } from 'resend';
import axios from 'axios';

// Initialize Resend with API Key from environment variables
const resend = new Resend(process.env.RESEND_API_KEY);

// Hubtel SMS Configuration
const HUBTEL_CLIENT_ID = process.env.HUBTEL_CLIENT_ID;
const HUBTEL_CLIENT_SECRET = process.env.HUBTEL_CLIENT_SECRET;
const HUBTEL_SENDER_ID = process.env.HUBTEL_SENDER_ID || 'VRARED';

export default async function handler(req: VercelRequest, res: VercelResponse) {
    // CORS Headers
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
    res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }

    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        const {
            agentEmail,
            agentName,
            agentPhone,
            listingTitle,
            listingId,
            requesterName,
            requesterPhone,
            requestedDate,
            notes
        } = req.body;

        if (!agentEmail || !listingTitle) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const results: any = {};

        // 1. Send Email Notification
        try {
            const { data, error } = await resend.emails.send({
                from: 'VRARED MLS <onboarding@resend.dev>', // Using Resend test domain
                to: [agentEmail],
                subject: `🏡 New Showing Request: ${listingTitle}`,
                html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #1e3a8a;">New Showing Request</h2>
            <p>Hi ${agentName || 'Agent'},</p>
            <p>You have received a new showing request for <strong>${listingTitle}</strong>.</p>
            
            <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <p><strong>Requester:</strong> ${requesterName}</p>
              <p><strong>Phone:</strong> ${requesterPhone || 'N/A'}</p>
              <p><strong>Requested Date:</strong> ${new Date(requestedDate).toLocaleString()}</p>
              <p><strong>Notes:</strong> ${notes || 'None'}</p>
            </div>

            <a href="https://vrared-mls.vercel.app/listings/${listingId}" style="display: inline-block; background-color: #ca8a04; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">View Listing</a>
            
            <p style="margin-top: 30px; font-size: 12px; color: #6b7280;">
              This is an automated message from the VRARED MLS system.
            </p>
          </div>
        `,
            });

            if (error) {
                console.error('Resend Error:', error);
                results.emailError = error.message;
            } else {
                results.emailSent = true;
                results.emailData = data;
            }
        } catch (emailError: any) {
            console.error('Email sending failed:', emailError);
            results.emailError = emailError.message;
        }

        // 2. Send SMS Notification via Hubtel (if configured)
        if (HUBTEL_CLIENT_ID && HUBTEL_CLIENT_SECRET && agentPhone) {
            try {
                // Format phone number for Ghana
                let formattedPhone = agentPhone.replace(/\D/g, '');

                // If phone starts with 0, keep it (Hubtel accepts both formats)
                // Otherwise ensure it's in valid format
                if (!formattedPhone.startsWith('0') && !formattedPhone.startsWith('233')) {
                    formattedPhone = '0' + formattedPhone;
                }

                // SMS message (max 160 chars for single SMS)
                const smsMessage = `VRARED MLS: New showing request for ${listingTitle} from ${requesterName}. Check email for details.`;

                // Hubtel SMS API v1 endpoint
                const hubtelResponse = await axios.post(
                    'https://smsc.hubtel.com/v1/messages/send',
                    {
                        From: HUBTEL_SENDER_ID,
                        To: formattedPhone,
                        Content: smsMessage,
                        RegisteredDelivery: true
                    },
                    {
                        auth: {
                            username: HUBTEL_CLIENT_ID,
                            password: HUBTEL_CLIENT_SECRET
                        },
                        headers: {
                            'Content-Type': 'application/json'
                        }
                    }
                );

                results.smsSent = true;
                results.smsData = {
                    messageId: hubtelResponse.data.MessageId,
                    status: hubtelResponse.data.Status,
                    rate: hubtelResponse.data.Rate
                };
            } catch (smsError: any) {
                console.error('Hubtel SMS sending failed:', smsError.response?.data || smsError.message);
                results.smsError = smsError.response?.data?.message || smsError.message;
            }
        } else {
            results.smsSkipped = 'Hubtel not configured or phone number missing';
        }

        return res.status(200).json({
            success: true,
            results
        });

    } catch (error: any) {
        console.error('Server Error:', error);
        return res.status(500).json({ error: error.message });
    }
}
