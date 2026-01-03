/**
 * Mock Messages Data for MLS Testing
 * Comprehensive inbox and sent messages with various scenarios
 */

export const mockMessages = [
    // Inbox Messages
    {
        _id: 'msg-1',
        from: {
            _id: 'member-adaze',
            name: 'Adaze Properties',
            logo: null
        },
        to: {
            _id: 'current-user',
            name: 'Your Company',
            logo: null
        },
        listing: {
            _id: 'listing-1',
            title: '4BR House in East Legon'
        },
        subject: 'Inquiry about 4BR House',
        message: 'Hello! I have a client interested in this property. Would it be possible to arrange a showing this weekend? My client is pre-approved and ready to make an offer if the property meets their needs.\n\nPlease let me know your availability.\n\nThank you!',
        isRead: false,
        sentAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
        threadId: 'thread-1'
    },
    {
        _id: 'msg-2',
        from: {
            _id: 'member-volta',
            name: 'Volta Estates',
            logo: null
        },
        to: {
            _id: 'current-user',
            name: 'Your Company',
            logo: null
        },
        subject: 'Co-listing opportunity',
        message: 'Hi there,\n\nI noticed you have several properties in the Ho Municipal area. I have a potential buyer looking for a 3-bedroom house in that region with a budget of GHS 300k-400k.\n\nWould you be interested in collaborating on this? I can bring the buyer if you have suitable listings.\n\nLet me know!',
        isRead: false,
        sentAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(), // 5 hours ago
        threadId: 'thread-2'
    },
    {
        _id: 'msg-3',
        from: {
            _id: 'member-coastal',
            name: 'Coastal Developers',
            logo: null
        },
        to: {
            _id: 'current-user',
            name: 'Your Company',
            logo: null
        },
        listing: {
            _id: 'listing-3',
            title: 'Beachfront Villa - Keta'
        },
        subject: 'Price reduction on Keta property',
        message: 'Good day,\n\nI wanted to inform you that we have reduced the price on the Beachfront Villa in Keta from GHS 950,000 to GHS 890,000.\n\nThis is a limited-time offer valid for the next 30 days. If you have any interested clients, now would be a great time to present this opportunity.\n\nFull commission structure remains unchanged at 6%.\n\nBest regards',
        isRead: true,
        sentAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
        threadId: 'thread-3'
    },
    {
        _id: 'msg-4',
        from: {
            _id: 'member-tongu',
            name: 'Tongu Homes',
            logo: null
        },
        to: {
            _id: 'current-user',
            name: 'Your Company',
            logo: null
        },
        subject: 'Showing feedback request',
        message: 'Hello,\n\nThank you for showing my listing yesterday. I wanted to follow up and see if your clients had any feedback on the property?\n\nPlease let me know if they are interested in making an offer or if they have any concerns I should address.\n\nLooking forward to hearing from you.',
        isRead: true,
        sentAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
        threadId: 'thread-4'
    },
    {
        _id: 'msg-5',
        from: {
            _id: 'member-premium',
            name: 'Premium Estates',
            logo: null
        },
        to: {
            _id: 'current-user',
            name: 'Your Company',
            logo: null
        },
        subject: 'New development project announcement',
        message: 'Dear Colleague,\n\nWe are excited to announce our new residential development project in Aflao - "Premium Heights".\n\nProject Details:\n- 25 units (2BR and 3BR apartments)\n- Starting from GHS 180,000\n- Ready for occupancy in 90 days\n- 7% commission for agents\n- Open assignment (all agents welcome)\n\nWould you be interested in previewing the show unit? We have a broker event planned for next Thursday.\n\nPlease confirm your attendance.',
        isRead: true,
        sentAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days ago
        threadId: 'thread-5'
    },
    {
        _id: 'msg-6',
        from: {
            _id: 'member-kpando',
            name: 'Kpando Farms',
            logo: null
        },
        to: {
            _id: 'current-user',
            name: 'Your Company',
            logo: null
        },
        subject: 'Agricultural land inquiry',
        message: 'Hello,\n\nI am looking for an agent to help market my 50-acre agricultural land in Kpando. The land is fully titled and has access to water.\n\nI am offering 5% commission. Would you be interested in listing this property?\n\nPlease let me know if you work with agricultural/farm properties.\n\nThank you',
        isRead: false,
        sentAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(), // 6 hours ago
        threadId: 'thread-6'
    }
];

export const mockSentMessages = [
    {
        _id: 'msg-sent-1',
        from: {
            _id: 'current-user',
            name: 'Your Company',
            logo: null
        },
        to: {
            _id: 'member-adaze',
            name: 'Adaze Properties',
            logo: null
        },
        listing: {
            _id: 'listing-2',
            title: 'Commercial Plot Near Airport'
        },
        subject: 'Question about commercial plot',
        message: 'Hi,\n\nI have a client interested in your commercial plot near the airport. Can you provide more details about:\n\n1. Zoning permissions\n2. Current land use restrictions\n3. Availability of utilities (water, electricity)\n4. Timeline for title transfer\n\nMy client is ready to proceed quickly if the property meets their requirements.\n\nThanks!',
        isRead: true,
        sentAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(), // 12 hours ago
        threadId: 'thread-7'
    },
    {
        _id: 'msg-sent-2',
        from: {
            _id: 'current-user',
            name: 'Your Company',
            logo: null
        },
        to: {
            _id: 'member-volta',
            name: 'Volta Estates',
            logo: null
        },
        subject: 'Thank you for the referral',
        message: 'Hi,\n\nI wanted to thank you for referring the Johnson family to me. We successfully closed on the property last week!\n\nI have sent your referral fee via mobile money as agreed.\n\nLooking forward to more collaboration opportunities in the future.\n\nBest regards',
        isRead: true,
        sentAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
        threadId: 'thread-8'
    },
    {
        _id: 'msg-sent-3',
        from: {
            _id: 'current-user',
            name: 'Your Company',
            logo: null
        },
        to: {
            _id: 'member-coastal',
            name: 'Coastal Developers',
            logo: null
        },
        subject: 'Showing request for next week',
        message: 'Good day,\n\nI would like to schedule a showing for your Beachfront Villa in Keta. My clients are available next Tuesday or Wednesday afternoon.\n\nPreferred time: 2:00 PM - 4:00 PM\n\nPlease confirm which day works best for you.\n\nThank you!',
        isRead: false,
        sentAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), // 1 hour ago
        threadId: 'thread-9'
    },
    {
        _id: 'msg-sent-4',
        from: {
            _id: 'current-user',
            name: 'Your Company',
            logo: null
        },
        to: {
            _id: 'member-premium',
            name: 'Premium Estates',
            logo: null
        },
        subject: 'Interested in Premium Heights project',
        message: 'Dear Premium Estates,\n\nThank you for the invitation to preview Premium Heights. I would love to attend the broker event next Thursday.\n\nI have 3 potential buyers who might be interested in the 3BR units. Could you send me:\n\n1. Detailed floor plans\n2. Payment plans available\n3. Expected completion date\n4. Any early bird incentives\n\nLooking forward to the event!\n\nBest regards',
        isRead: true,
        sentAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(), // 4 days ago
        threadId: 'thread-10'
    }
];

// Combined messages for easy testing
export const allMockMessages = [...mockMessages, ...mockSentMessages];

export default {
    inbox: mockMessages,
    sent: mockSentMessages,
    all: allMockMessages
};
