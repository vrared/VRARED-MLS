import { client } from '../lib/sanity';

/**
 * IDX (Internet Data Exchange) Feed Generator
 * Generates RESO-compliant property feed for syndication
 */

export interface IDXListing {
    ListingId: string;
    MLSNumber: string;
    ListPrice: number;
    PropertyType: string;
    PropertySubType: string;
    PublicRemarks: string;

    // Location
    UnparsedAddress: string;
    City: string;
    StateOrProvince: string;
    PostalCode?: string;
    Country: string;

    // Property Details
    BedroomsTotal?: number;
    BathroomsTotalInteger?: number;
    LivingArea?: number;
    LivingAreaUnits: string;
    LotSizeArea?: number;
    LotSizeUnits?: string;
    YearBuilt?: number;

    // Status
    StandardStatus: string;
    ListingContractDate: string;
    ModificationTimestamp: string;

    // Media
    Media: Array<{
        MediaURL: string;
        MediaCategory: string;
        Order: number;
    }>;

    // Listing Office/Agent
    ListingAgentKey: string;
    ListingAgentFirstName?: string;
    ListingAgentLastName?: string;
    ListOfficeKey: string;
    ListOfficeName?: string;

    // Additional
    VirtualTourURLUnbranded?: string;
    Latitude?: number;
    Longitude?: number;
}

export async function generateIDXFeed(): Promise<IDXListing[]> {
    const query = `*[_type == "propertyListing" 
        && approvalStatus == "Approved" 
        && status in ["Available", "Coming Soon", "Under Offer"]
        && syndication.syndicateToIDX == true
    ] {
        _id,
        _updatedAt,
        title,
        description,
        price,
        propertyType,
        listingType,
        status,
        bedrooms,
        bathrooms,
        size,
        sizeUnit,
        yearBuilt,
        district,
        town,
        address,
        coordinates,
        images,
        virtualTourUrl,
        member->{
       _id,
            name,
            email
        },
        _createdAt,
        syndication
    }`;

    const listings = await client.fetch(query);

    return listings.map((listing: any, index: number) => {
        // Map to RESO-compliant format
        const idxListing: IDXListing = {
            ListingId: listing._id,
            MLSNumber: listing._id.slice(-8).toUpperCase(),
            ListPrice: listing.price,
            PropertyType: mapPropertyType(listing.propertyType),
            PropertySubType: listing.propertyType,
            PublicRemarks: listing.description || '',

            // Location
            UnparsedAddress: listing.address || `${listing.town}, ${listing.district}`,
            City: listing.town || listing.district,
            StateOrProvince: listing.district,
            Country: 'Ghana',

            // Property Details
            BedroomsTotal: listing.bedrooms,
            BathroomsTotalInteger: listing.bathrooms,
            LivingArea: listing.size,
            LivingAreaUnits: mapSizeUnit(listing.sizeUnit),
            YearBuilt: listing.yearBuilt,

            // Status
            StandardStatus: mapStatus(listing.status),
            ListingContractDate: listing._createdAt,
            ModificationTimestamp: listing._updatedAt,

            // Media
            Media: (listing.images || []).map((img: any, i: number) => ({
                MediaURL: getImageUrl(img),
                MediaCategory: 'Photo',
                Order: i + 1
            })),

            // Listing Office/Agent
            ListingAgentKey: listing.member?._id || '',
            ListingAgentFirstName: listing.member?.name?.split(' ')[0] || '',
            ListingAgentLastName: listing.member?.name?.split(' ').slice(1).join(' ') || '',
            ListOfficeKey: listing.member?._id || '',
            ListOfficeName: listing.member?.name || '',

            // Additional
            VirtualTourURLUnbranded: listing.virtualTourUrl,
            Latitude: listing.coordinates?.lat,
            Longitude: listing.coordinates?.lng
        };

        return idxListing;
    });
}

/**
 * Generate IDX feed in XML format (RETS-compliant)
 */
export async function generateIDXFeedXML(): Promise<string> {
    const listings = await generateIDXFeed();

    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
    xml += '<RESODataDictionary xmlns="http://reso.org/standards" version="1.7">\n';
    xml += '  <Listings>\n';

    listings.forEach(listing => {
        xml += '    <Listing>\n';
        Object.entries(listing).forEach(([key, value]) => {
            if (Array.isArray(value)) {
                xml += `      <${key}>\n`;
                value.forEach(item => {
                    xml += '        <Item>\n';
                    Object.entries(item).forEach(([k, v]) => {
                        xml += `          <${k}>${escapeXml(String(v))}</${k}>\n`;
                    });
                    xml += '        </Item>\n';
                });
                xml += `      </${key}>\n`;
            } else if (value !== null && value !== undefined) {
                xml += `      <${key}>${escapeXml(String(value))}</${key}>\n`;
            }
        });
        xml += '    </Listing>\n';
    });

    xml += '  </Listings>\n';
    xml += '</RESODataDictionary>';

    return xml;
}

/**
 * Generate IDX feed in JSON format
 */
export async function generateIDXFeedJSON(): Promise<string> {
    const listings = await generateIDXFeed();
    return JSON.stringify({
        version: '1.0',
        timestamp: new Date().toISOString(),
        count: listings.length,
        listings
    }, null, 2);
}

// Helper functions
function mapPropertyType(type: string): string {
    const mapping: Record<string, string> = {
        'Residential': 'Residential',
        'Land': 'Lots and Land',
        'Commercial': 'Commercial Sale',
        'Industrial': 'Business Opportunity',
        'Mixed-Use': 'Commercial Sale',
        'Agricultural': 'Farm'
    };
    return mapping[type] || 'Residential';
}

function mapStatus(status: string): string {
    const mapping: Record<string, string> = {
        'Available': 'Active',
        'Coming Soon': 'Coming Soon',
        'Under Offer': 'Pending',
        'Contingent': 'Pending',
        'Pending': 'Pending',
        'Sold': 'Closed',
        'Rented': 'Closed',
        'Withdrawn': 'Withdrawn',
        'Expired': 'Expired',
        'Off Market': 'Canceled'
    };
    return mapping[status] || 'Active';
}

function mapSizeUnit(unit: string): string {
    const mapping: Record<string, string> = {
        'sqft': 'Square Feet',
        'sqm': 'Square Meters',
        'acres': 'Acres',
        'plots': 'Square Meters' // Convert plots to sqm
    };
    return mapping[unit] || 'Square Feet';
}

function getImageUrl(image: any): string {
    if (!image?.asset?._ref) return '';
    const ref = image.asset._ref;
    const [, id, dimensions, format] = ref.split('-');
    return `https://cdn.sanity.io/images/z8id75xx/production/${id}-${dimensions}.${format}`;
}

function escapeXml(str: string): string {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
}
