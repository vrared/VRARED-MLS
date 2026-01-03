/**
 * Mock Client Data for CRM Testing
 * Comprehensive dataset with all fields populated
 */

export const mockClients = [
    {
        _id: '1',
        name: 'Kwame Mensah',
        email: 'kwame.mensah@email.com',
        phone: '0241234567',
        whatsappNumber: '0241234567',
        status: 'Active',
        clientType: 'Buyer',
        source: 'Website',
        tags: ['Hot Lead', 'Pre-Approved', 'VIP'],
        timeline: 'ASAP',
        lastContact: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
        nextFollowUp: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(), // Tomorrow
        budget: { min: 400000, max: 600000 },
        preferences: {
            propertyTypes: ['House', 'Apartment'],
            districts: ['East Legon', 'Airport Residential'],
            bedrooms: { min: 3, max: 4 },
            bathrooms: { min: 2, max: 3 }
        },
        favoriteListings: [
            {
                _id: 'listing-1',
                title: '4BR House in East Legon',
                address: '15 Liberation Road, East Legon',
                favoritedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
            }
        ],
        savedSearches: [
            {
                _id: 'search-1',
                name: 'East Legon Houses',
                criteria: { district: 'East Legon', type: 'House' },
                emailAlerts: true
            }
        ],
        notes: [
            {
                _id: 'note-1',
                content: 'Very interested in East Legon area. Has cash ready.',
                timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
                author: 'Agent Smith'
            },
            {
                _id: 'note-2',
                content: 'Called to follow up. Scheduling showing for next week.',
                timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
                author: 'Agent Smith'
            }
        ],
        tasks: [
            {
                _id: 'task-1',
                description: 'Send property comparables',
                completed: true,
                createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
                completedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
            }
        ],
        showings: [
            {
                _id: 'showing-1',
                property: {
                    _id: 'listing-1',
                    address: '15 Liberation Road, East Legon'
                },
                scheduledDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
                notes: 'Client very excited about this one'
            }
        ],
        createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
        _id: '2',
        name: 'Abena Osei',
        email: 'abena.osei@gmail.com',
        phone: '0557654321',
        status: 'Qualified',
        clientType: 'Seller',
        source: 'Referral',
        tags: ['Urgent', 'High Value'],
        timeline: '1-3 Months',
        lastContact: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        nextFollowUp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // Overdue!
        preferences: {
            propertyTypes: ['House'],
            districts: ['Cantonments'],
            bedrooms: { min: 4, max: 5 }
        },
        notes: [
            {
                _id: 'note-3',
                content: 'Wants to sell current property to upgrade. Market appraisal done at GH¢850k.',
                timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
                author: 'Agent Jones'
            }
        ],
        favoriteListings: [],
        savedSearches: [],
        tasks: [],
        showings: [],
        createdAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
        _id: '3',
        name: 'Kofi Asante',
        email: 'kofi.invest@company.com',
        phone: '0202223334',
        whatsappNumber: '0202223334',
        status: 'New Lead',
        clientType: 'Both',
        source: 'Social Media',
        tags: ['Investor', 'Cash Buyer'],
        timeline: '6+ Months',
        lastContact: undefined, // Never contacted
        nextFollowUp: undefined,
        budget: { min: 1000000, max: 2000000 },
        preferences: {
            propertyTypes: ['Apartment', 'Commercial'],
            districts: ['Osu', 'Airport Residential', 'Ridge']
        },
        notes: [],
        favoriteListings: [],
        savedSearches: [],
        tasks: [],
        showings: [],
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString() // Yesterday
    },
    {
        _id: '4',
        name: 'Ama Adjei',
        email: 'ama.adjei@yahoo.com',
        phone: '0244445556',
        status: 'Under Contract',
        clientType: 'Buyer',
        source: 'Walk-in',
        tags: ['VIP', 'First-Time Buyer'],
        timeline: 'ASAP',
        lastContact: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        nextFollowUp: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        budget: { min: 300000, max: 450000 },
        preferences: {
            propertyTypes: ['Apartment'],
            districts: ['Tema', 'Spintex'],
            bedrooms: { min: 2, max: 3 }
        },
        notes: [
            {
                _id: 'note-4',
                content: 'Offer accepted on 2BR apartment in Spintex! Closing in 2 weeks.',
                timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
                author: 'Agent Brown'
            }
        ],
        favoriteListings: [
            {
                _id: 'listing-2',
                title: '2BR Apartment in Spintex',
                address: 'Community 18, Spintex',
                favoritedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString()
            }
        ],
        savedSearches: [],
        tasks: [
            {
                _id: 'task-2',
                description: 'Send contract to lawyer',
                completed: false,
                createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
            }
        ],
        showings: [],
        createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
        _id: '5',
        name: 'Yaw Boateng',
        email: 'yaw.b@hotmail.com',
        phone: '0266667778',
        status: 'Inactive',
        clientType: 'Buyer',
        source: 'Website',
        tags: [],
        timeline: '3-6 Months',
        lastContact: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(), // 45 days ago
        nextFollowUp: undefined,
        budget: { min: 200000, max: 350000 },
        preferences: {
            propertyTypes: ['House'],
            districts: ['Kasoa', 'Weija']
        },
        notes: [
            {
                _id: 'note-5',
                content: 'Not responding to emails. May have found property elsewhere.',
                timestamp: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
                author: 'Agent Wilson'
            }
        ],
        favoriteListings: [],
        savedSearches: [],
        tasks: [],
        showings: [],
        createdAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
        _id: '6',
        name: 'Efua Owusu',
        email: 'efua.owusu@business.com',
        phone: '0208889990',
        whatsappNumber: '0208889990',
        status: 'Contacted',
        clientType: 'Tenant',
        source: 'Referral',
        tags: ['Corporate', 'Hot Lead'],
        timeline: '1-3 Months',
        lastContact: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
        nextFollowUp: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
        budget: { min: 3000, max: 5000 }, // Monthly rent
        preferences: {
            propertyTypes: ['Apartment'],
            districts: ['Airport Residential', 'Labone'],
            bedrooms: { min: 2, max: 2 }
        },
        notes: [
            {
                _id: 'note-6',
                content: 'Relocating from UK. Needs furnished 2BR apartment.',
                timestamp: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
                author: 'Agent Davis'
            }
        ],
        favoriteListings: [],
        savedSearches: [
            {
                _id: 'search-2',
                name: 'Furnished Apartments Airport Area',
                criteria: { district: 'Airport Residential', furnished: true },
                emailAlerts: true
            }
        ],
        tasks: [],
        showings: [],
        createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
        _id: '7',
        name: 'Kwabena Sarpong',
        email: '', // No email
        phone: '0245556667',
        status: 'Closed',
        clientType: 'Buyer',
        source: 'Walk-in',
        tags: ['Referral Source'],
        timeline: 'ASAP',
        lastContact: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
        nextFollowUp: undefined,
        budget: { min: 500000, max: 700000 },
        preferences: {
            propertyTypes: ['House'],
            districts: ['East Legon']
        },
        notes: [
            {
                _id: 'note-7',
                content: 'Successfully closed on 4BR house in East Legon. Very happy!',
                timestamp: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
                author: 'Agent Smith'
            }
        ],
        favoriteListings: [],
        savedSearches: [],
        tasks: [],
        showings: [],
        createdAt: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
        _id: '8',
        name: 'Akosua Frimpong',
        email: 'akosua.f@email.com',
        phone: '0277778889',
        whatsappNumber: '0277778889',
        status: 'Active',
        clientType: 'Buyer',
        source: 'Open House',
        tags: ['Hot Lead', 'Follow-Up Needed'],
        timeline: '1-3 Months',
        lastContact: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(), // 2 weeks ago
        nextFollowUp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), // 1 week overdue
        budget: { min: 350000, max: 500000 },
        preferences: {
            propertyTypes: ['House', 'Townhouse'],
            districts: ['Adenta', 'Madina'],
            bedrooms: { min: 3, max: 4 }
        },
        notes: [
            {
                _id: 'note-8',
                content: 'Attended open house. Very interested but wants to see more options.',
                timestamp: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
                author: 'Agent Taylor'
            }
        ],
        favoriteListings: [],
        savedSearches: [],
        tasks: [],
        showings: [],
        createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString()
    }
];

export default mockClients;
