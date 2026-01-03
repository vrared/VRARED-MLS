# CRM Phase 8 Enhancements - Feature Documentation

## Overview

This document outlines the major enhancements made to the MLS Portal's Client Relationship Management (CRM) system in Phase 8. These features significantly improve lead management, client communication, and overall agent productivity.

---

## 🎯 New Features

### 1. **Automated Lead Scoring Calculator**

**File:** `src/utils/leadScoring.ts`

The automated lead scoring system evaluates clients based on multiple factors and assigns them a score from 0-100.

#### Scoring Factors:
- **Status & Engagement (30 points):** Based on current lead status (New Lead, Contacted, Qualified, Active, etc.)
- **Client Type (10 points):** Buyer, Seller, Both, Tenant, or Landlord
- **Lead Source Quality (10 points):** Referral, Website Inquiry, Open House, etc.
- **Premium Tags (15 points):** Hot Lead, VIP, Pre-Approved, Cash Buyer, etc.
- **Engagement Metrics (20 points):** Favorite listings, saved searches, notes, tasks
- **Contact Recency (10 points):** How recently the client was contacted
- **Timeline/Urgency (5 points):** Purchase timeline (immediate to browsing)
- **Profile Completeness (5 points):** Email, phone, preferences filled out

#### Lead Tiers:
- **Hot Lead (70-100):** Priority follow-up, schedule showings, prepare recommendations
- **Warm Lead (40-69):** Regular check-ins, share listings, nurture campaigns
- **Cold Lead (0-39):** Low-priority nurture, gather more information

#### Usage:
```typescript
import { calculateLeadScore, getLeadTier, getRecommendedActions } from '../utils/leadScoring';

const score = calculateLeadScore({
    status: 'Active',
    clientType: 'Buyer',
    source: 'Referral',
    favoriteListingsCount: 5,
    // ... other factors
});

const tier = getLeadTier(score); // 'hot', 'warm', or 'cold'
const actions = getRecommendedActions(score, factors); // Array of recommended actions
```

**Component:** `src/components/LeadScoreCard.tsx`
- Visual display of lead score with gradient colors
- Breakdown of score factors
- Progress bar
- Recommended actions based on score
- Expandable explanation of scoring methodology

---

### 2. **Email Integration**

**File:** `src/utils/emailService.ts`

Send emails directly from the application with pre-built templates.

#### Available Email Templates:

1. **Share Listing Email**
   - Share property details with clients
   - Includes listing info, price, location, images
   - Personalized message option
   - Agent contact information

2. **Saved Search Alert Email**
   - Automated alerts when new properties match criteria
   - Lists all matching properties
   - Links to view details
   - Unsubscribe management

3. **Welcome Email**
   - Onboarding new clients
   - Explains services and next steps
   - Portal access information (if applicable)

4. **Follow-Up Email**
   - Generic follow-up template
   - Customizable context

#### Usage:
```typescript
import { sendEmail, generateWelcomeEmail } from '../utils/emailService';

const emailOptions = generateWelcomeEmail(
    clientName,
    clientEmail,
    agentName,
    agentEmail,
    agentPhone,
    portalUrl
);

sendEmail(emailOptions);
```

**Note:** Current implementation uses `mailto:` protocol (opens default email client). For production, integrate with backend email service (SendGrid, AWS SES, etc.).

---

### 3. **Share Listing with Client**

**Component:** `src/components/ShareListingModal.tsx`

A comprehensive modal that allows agents to share property listings with clients via email.

#### Features:
- Select from existing clients (with email addresses)
- Enter custom email addresses
- Add personal notes to listing emails
- Send to multiple recipients (BCC support)
- Preview listing details before sending
- Success confirmation

#### Usage:
```tsx
import ShareListingModal from '../components/ShareListingModal';

<ShareListingModal
    isOpen={isModalOpen}
    onClose={() => setIsModalOpen(false)}
    listing={{
        _id: listing._id,
        title: listing.title,
        price: listing.price,
        district: listing.district,
        description: listing.description,
        images: listing.images
    }}
/>
```

#### Integration Points:
- Add "Share with Client" button to listing detail pages
- Quick share from listing cards
- Bulk share from listings table

---

### 4. **Saved Search Email Alerts**

**File:** `src/utils/savedSearchAlerts.ts`  
**Component:** `src/components/SavedSearchManager.tsx`

Automatically monitor new listings and send email alerts when properties match client search criteria.

#### Features:

**For Agents:**
- Create saved searches for clients
- Set search criteria (property type, district, price range, bedrooms, etc.)
- Toggle email alerts on/off per search
- Delete saved searches
- View search criteria summary

**For Clients:**
- Receive automatic emails when matching properties are listed
- Manage alert preferences
- View saved searches in client portal

#### Search Criteria:
- Property Types (Land, Residential, Commercial, etc.)
- Districts/Locations
- Price Range (min/max)
- Bedrooms (minimum)
- Bathrooms (minimum)

#### Automation:
```typescript
import { checkSavedSearchAlerts } from '../utils/savedSearchAlerts';

// Run periodically (e.g., daily cron job)
await checkSavedSearchAlerts(24); // Check last 24 hours
```

#### Manual Search Management:
```typescript
import { saveClientSearch, toggleSearchAlert, deleteClientSearch } from '../utils/savedSearchAlerts';

// Create new search
await saveClientSearch(clientId, 'Dream Home Search', {
    propertyTypes: ['Residential'],
    districts: ['Accra'],
    minPrice: 100000,
    maxPrice: 500000,
    minBedrooms: 3
}, true); // alertEnabled

// Toggle alert
await toggleSearchAlert(clientId, searchIndex, false);

// Delete search
await deleteClientSearch(clientId, searchIndex);
```

---

### 5. **Client Portal (Buyer Login)**

**Pages:**
- `src/pages/ClientPortalLogin.tsx`
- `src/pages/ClientPortalDashboard.tsx`

A dedicated portal where buyers can access their personalized property information.

#### Routes:
- `/client-portal/login` - Login page
- `/client-portal/dashboard` - Client dashboard

#### Client Portal Features:

**Login Page:**
- Email-based authentication
- Clean, professional design
- Mobile-friendly interface
- Link to contact agent for access

**Dashboard Tabs:**

1. **Favorite Listings**
   - View all saved/favorited properties
   - Property images, prices, locations
   - Quick access to full details

2. **Saved Searches**
   - View all active saved searches
   - See search criteria
   - Alert status indicators
   - When searches were created

3. **My Profile**
   - View personal information
   - Contact details
   - Client type

#### Authentication:
Current implementation uses localStorage for demo purposes:
```typescript
// Login
localStorage.setItem('clientPortalSession', JSON.stringify(clientData));

// Check authentication
const session = localStorage.getItem('clientPortalSession');

// Logout
localStorage.removeItem('clientPortalSession');
```

**Production Recommendation:** Implement proper JWT/session-based authentication with backend API.

---

## 📁 File Structure

```
vrared-mls/src/
├── components/
│   ├── LeadScoreCard.tsx              # Automated lead score display
│   ├── SavedSearchManager.tsx         # Manage client saved searches
│   └── ShareListingModal.tsx          # Share listings via email
│
├── pages/
│   ├── ClientDetail.tsx               # Enhanced with new features
│   ├── ClientPortalLogin.tsx          # Client portal login
│   └── ClientPortalDashboard.tsx      # Client portal dashboard
│
├── utils/
│   ├── leadScoring.ts                 # Lead scoring calculator
│   ├── emailService.ts                # Email templates  and sender
│   └── savedSearchAlerts.ts           # Saved search automation
│
└── App.tsx                            # Added portal routes
```

---

## 🔧 Integration Guide

### Adding Features to Existing Pages

#### 1. Client Detail Page

The `ClientDetail.tsx` page has been updated with:
- **LeadScoreCard** in the sidebar (replaces basic score display)
- **SavedSearchManager** section for email alerts
- **Quick Actions** card with email buttons

#### 2. Listing Detail Page

To add "Share with Client" functionality:

```tsx
import { useState } from 'react';
import ShareListingModal from '../components/ShareListingModal';

function ListingDetail() {
    const [showShareModal, setShowShareModal] = useState(false);

    return (
        <>
            <button onClick={() => setShowShareModal(true)}>
                Share with Client
            </button>

            <ShareListingModal
                isOpen={showShareModal}
                onClose={() => setShowShareModal(false)}
                listing={listingData}
            />
        </>
    );
}
```

---

## 🚀 Deployment Notes

### Required Environment Setup:

1. **Email Service** (Production):
   - Replace `mailto:` with backend API calls
   - Integrate with SendGrid, AWS SES, or similar
   - Example implementation:
   ```typescript
   export async function sendEmail(options: EmailOptions): Promise<void> {
       await fetch('/api/send-email', {
           method: 'POST',
           headers: { 'Content-Type': 'application/json' },
           body: JSON.stringify(options)
       });
   }
   ```

2. **Cron Job for Saved Search Alerts**:
   - Set up daily/hourly cron job on server
   - Calls `checkSavedSearchAlerts()`
   - Example (Node.js):
   ```typescript
   import cron from 'node-cron';
   import { checkSavedSearchAlerts } from './utils/savedSearchAlerts';

   // Run daily at 9 AM
   cron.schedule('0 9 * * *', async () => {
       await checkSavedSearchAlerts(24);
   });
   ```

3. **Client Portal Authentication**:
   - Implement proper backend authentication
   - JWT tokens or session management
   - Password reset flow
   - Email verification

---

## 🎨 Design Consistency

All new components follow the existing design system:
- **Colors:** Navy-900 for primary text, Gold-500 for accents
- **Typography:** Font-serif for headings, default for body
- **Components:** Rounded corners (rounded-lg, rounded-xl)
- **Spacing:** Consistent padding and margins
- **Icons:** Lucide React icon set
- **Responsive:** Mobile-first design with Tailwind breakpoints

---

## 📈 Future Enhancements

Potential additions for future phases:

1. **Advanced Lead Scoring**:
   - Machine learning models
   - Behavioral tracking
   - Custom scoring weights per agent

2. **Email Campaigns**:
   - Drip campaigns
   - Template builder
   - A/B testing
   - Analytics dashboard

3. **Client Portal Expansion**:
   - Document uploads
   - Messaging with agent
   - Appointment scheduling
   - Offer submission

4. **Mobile App**:
   - Native iOS/Android apps
   - Push notifications for alerts
   - Location-based property suggestions

5. **WhatsApp Integration**:
   - Share listings via WhatsApp
   - WhatsApp notification option

---

## 🐛 Known Limitations

1. **Email Service**: Uses `mailto:` protocol (client-side email). Needs backend integration for production.

2. **Client Portal Auth**: Demo authentication using localStorage. Requires proper authentication system.

3. **Saved Search Automation**: Requires server-side cron job. Not automated in current implementation.

4. **Image Generation**: `urlFor()` helper needs proper Sanity image URL configuration.

---

## 📞 Support

For questions or issues with these features:
- Check component prop types for usage
- Review utility function JSDoc comments
- Refer to existing implementations in `ClientDetail.tsx`

---

**Last Updated:** January 2026  
**Version:** Phase 8.0  
**Author:** VRARED Development Team
