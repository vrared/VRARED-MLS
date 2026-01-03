import { VercelRequest, VercelResponse } from '@vercel/node';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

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
        const { type, data } = req.body;

        if (type === 'membership_approved') {
            // Send welcome email to new member with login credentials
            const { email, name, businessName, username, temporaryPassword } = data;

            const { data: emailData, error } = await resend.emails.send({
                from: 'VRARED Membership <membership@vrared.com>',
                to: [email],
                subject: '🎉 Welcome to VRARED - Your Membership is Approved!',
                html: `
                    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                        <div style="text-align: center; margin-bottom: 30px;">
                            <h1 style="color: #1e3a8a; font-size: 32px; margin-bottom: 10px;">VRARED</h1>
                            <p style="color: #ca8a04; font-size: 14px;">Volta Region Association of Real Estate Developers</p>
                        </div>

                        <h2 style="color: #1e3a8a; margin-bottom: 20px;">Congratulations, ${name}!</h2>
                        
                        <p style="color: #374151; line-height: 1.6;">
                            Your application for VRARED membership has been approved. Welcome to ${businessName || 'the VRARED family'}!
                        </p>

                        <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 30px 0;">
                            <h3 style="color: #1e3a8a; margin-top: 0;">Your New Login Credentials</h3>
                            <p style="margin: 10px 0;"><strong>Username/Email:</strong> ${username}</p>
                            <p style="margin: 10px 0;"><strong>Temporary Password:</strong> <code style="background: white; padding: 4px 8px; border-radius: 4px;">${temporaryPassword}</code></p>
                            <p style="color: #dc2626; font-size: 14px; margin-top: 15px;">
                                ⚠️ <strong>Important:</strong> Your old LMS student login no longer works. Use these credentials instead.
                            </p>
                        </div>

                        <div style="margin: 30px 0;">
                            <a href="https://vrared-mls.vercel.app" 
                               style="display: inline-block; background-color: #ca8a04; color: #1e3a8a; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold;">
                                Login to MLS Portal
                            </a>
                        </div>

                        <div style="background-color: #eff6ff; padding: 20px; border-radius: 8px; margin: 30px 0;">
                            <h4 style="color: #1e3a8a; margin-top: 0;">What You Can Do Now:</h4>
                            <ul style="color: #374151; line-height: 1.8;">
                                <li>Access the MLS portal to list properties</li>
                                <li>Manage your clients and showings</li>
                                <li>Continue your LMS courses (same account!)</li>
                                <li>View all your previous certificates and progress</li>
                                <li>Collaborate with other VRARED members</li>
                            </ul>
                        </div>

                        <p style="color: #374151; line-height: 1.6;">
                            Please change your password after your first login for security.
                        </p>

                        <p style="color: #374151; line-height: 1.6; margin-top: 30px;">
                            If you have any questions, please contact us at <a href="mailto:support@vrared.com" style="color: #ca8a04;">support@vrared.com</a>.
                        </p>

                        <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e7eb; text-align: center;">
                            <p style="color: #6b7280; font-size: 12px;">
                                This is an automated message from VRARED. Please do not reply to this email.
                            </p>
                        </div>
                    </div>
                `,
            });

            if (error) {
                console.error('Resend Error:', error);
                return res.status(400).json({ error: error.message });
            }

            return res.status(200).json({ success: true, data: emailData });
        }

        if (type === 'membership_pending') {
            // Send confirmation email to applicant
            const { email, name } = data;

            await resend.emails.send({
                from: 'VRARED Membership <membership@vrared.com>',
                to: [email],
                subject: 'Application Received - VRARED Membership',
                html: `
                    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                        <h2 style="color: #1e3a8a;">Application Received</h2>
                        <p>Hi ${name},</p>
                        <p>Thank you for applying for VRARED membership. Your application is currently under review.</p>
                        <p>We'll notify you via email once your application has been reviewed (usually within 24-48 hours).</p>
                        <p style="margin-top: 30px; color: #6b7280; font-size: 12px;">
                            VRARED - Volta Region Association of Real Estate Developers
                        </p>
                    </div>
                `,
            });

            return res.status(200).json({ success: true });
        }

        return res.status(400).json({ error: 'Invalid notification type' });

    } catch (error: any) {
        console.error('Server Error:', error);
        return res.status(500).json({ error: error.message });
    }
}
