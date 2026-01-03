import { useState } from 'react';
import { Code, Copy, Check, Book, Zap, Shield, Globe } from 'lucide-react';

export default function APIDocumentation() {
    const [copiedEndpoint, setCopiedEndpoint] = useState<string>('');

    const copyToClipboard = (text: string, id: string) => {
        navigator.clipboard.writeText(text);
        setCopiedEndpoint(id);
        setTimeout(() => setCopiedEndpoint(''), 2000);
    };

    const endpoints = [
        {
            id: 'search-listings',
            method: 'GET',
            path: '/api/listings',
            description: 'Search and filter property listings',
            auth: 'Public',
            params: [
                { name: 'district', type: 'string', description: 'Filter by district' },
                { name: 'propertyType', type: 'string', description: 'Filter by property type' },
                { name: 'minPrice', type: 'number', description: 'Minimum price' },
                { name: 'maxPrice', type: 'number', description: 'Maximum price' },
                { name: 'bedrooms', type: 'number', description: 'Number of bedrooms' },
                { name: 'page', type: 'number', description: 'Page number (default: 1)' },
                { name: 'limit', type: 'number', description: 'Results per page (default: 20)' }
            ],
            example: `fetch('https://mls.vrared.com/api/listings?district=Ho%20Municipal&minPrice=50000&maxPrice=500000')
  .then(res => res.json())
  .then(data => console.log(data));`
        },
        {
            id: 'get-listing',
            method: 'GET',
            path: '/api/listings/:id',
            description: 'Get details of a specific listing',
            auth: 'Public',
            params: [
                { name: 'id', type: 'string', description: 'Listing ID', required: true }
            ],
            example: `fetch('https://mls.vrared.com/api/listings/abc123')
  .then(res => res.json())
  .then(data => console.log(data));`
        },
        {
            id: 'get-agent',
            method: 'GET',
            path: '/api/members/:id',
            description: 'Get agent/member profile information',
            auth: 'Public',
            params: [
                { name: 'id', type: 'string', description: 'Member ID', required: true }
            ],
            example: `fetch('https://mls.vrared.com/api/members/xyz789')
  .then(res => res.json())
  .then(data => console.log(data));`
        },
        {
            id: 'idx-feed-json',
            method: 'GET',
            path: '/api/idx/feed.json',
            description: 'Get IDX feed in JSON format',
            auth: 'API Key',
            params: [],
            example: `fetch('https://mls.vrared.com/api/idx/feed.json', {
  headers: {
    'X-API-Key': 'your-api-key-here'
  }
})
  .then(res => res.json())
  .then(data => console.log(data));`
        },
        {
            id: 'idx-feed-xml',
            method: 'GET',
            path: '/api/idx/feed.xml',
            description: 'Get IDX feed in RESO-compliant XML format',
            auth: 'API Key',
            params: [],
            example: `fetch('https://mls.vrared.com/api/idx/feed.xml', {
  headers: {
    'X-API-Key': 'your-api-key-here'
  }
})
  .then(res => res.text())
  .then(xml => console.log(xml));`
        },
        {
            id: 'create-listing',
            method: 'POST',
            path: '/api/listings',
            description: 'Create a new property listing',
            auth: 'Member Token',
            params: [
                { name: 'title', type: 'string', description: 'Listing title', required: true },
                { name: 'price', type: 'number', description: 'Listing price', required: true },
                { name: 'propertyType', type: 'string', description: 'Property type', required: true },
                { name: 'district', type: 'string', description: 'District', required: true }
            ],
            example: `fetch('https://mls.vrared.com/api/listings', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer your-member-token'
  },
  body: JSON.stringify({
    title: '3 Bedroom House',
    price: 150000,
    propertyType: 'Residential',
    district: 'Ho Municipal'
  })
})
  .then(res => res.json())
  .then(data => console.log(data));`
        },
        {
            id: 'get-projects',
            method: 'GET',
            path: '/api/projects',
            description: 'Get all development projects',
            auth: 'Public',
            params: [],
            example: `fetch('https://mls.vrared.com/api/projects')
  .then(res => res.json())
  .then(data => console.log(data));`
        }
    ];

    const errorCodes = [
        { code: 400, message: 'Bad Request', description: 'Invalid parameters or missing required fields' },
        { code: 401, message: 'Unauthorized', description: 'Invalid or missing API key/token' },
        { code: 403, message: 'Forbidden', description: 'You do not have permission to access this resource' },
        { code: 404, message: 'Not Found', description: 'The requested resource does not exist' },
        { code: 429, message: 'Too Many Requests', description: 'Rate limit exceeded' },
        { code: 500, message: 'Internal Server Error', description: 'Something went wrong on our end' }
    ];

    const webhookEvents = [
        'listing.created', 'listing.updated', 'listing.status_changed',
        'inquiry.received', 'showing.requested', 'transaction.created',
        'offer.received', 'offer.accepted', 'offer.rejected'
    ];

    return (
        <div className="p-6 max-w-7xl mx-auto">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-serif font-bold text-navy-900 mb-2">API Documentation</h1>
                <p className="text-gray-600">
                    Access VRARED MLS data programmatically with our REST API
                </p>
            </div>

            {/* Quick Start */}
            <div className="bg-gradient-to-r from-navy-900 to-navy-800 rounded-xl p-8 mb-8 text-white">
                <h2 className="text-2xl font-bold mb-4">Quick Start</h2>
                <div className="grid md:grid-cols-3 gap-6">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <Shield className="w-5 h-5 text-gold-400" />
                            <h3 className="font-semibold">1. Get API Key</h3>
                        </div>
                        <p className="text-sm text-navy-200">
                            Request an API key from your account settings
                        </p>
                    </div>
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <Code className="w-5 h-5 text-gold-400" />
                            <h3 className="font-semibold">2. Make Request</h3>
                        </div>
                        <p className="text-sm text-navy-200">
                            Use your preferred HTTP client to call endpoints
                        </p>
                    </div>
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <Zap className="w-5 h-5 text-gold-400" />
                            <h3 className="font-semibold">3. Process Data</h3>
                        </div>
                        <p className="text-sm text-navy-200">
                            Receive JSON/XML responses with property data
                        </p>
                    </div>
                </div>
            </div>

            {/* Base URL */}
            <div className="bg-white rounded-xl border border-gray-100 p-6 mb-8">
                <h3 className="font-bold text-navy-900 mb-3">Base URL</h3>
                <div className="flex items-center gap-2 bg-gray-50 p-3 rounded-lg font-mono text-sm">
                    <Globe className="w-4 h-4 text-gray-400" />
                    <code>https://mls.vrared.com/api</code>
                    <button
                        onClick={() => copyToClipboard('https://mls.vrared.com/api', 'base-url')}
                        className="ml-auto p-1 hover:bg-gray-200 rounded"
                    >
                        {copiedEndpoint === 'base-url' ? (
                            <Check className="w-4 h-4 text-green-600" />
                        ) : (
                            <Copy className="w-4 h-4 text-gray-500" />
                        )}
                    </button>
                </div>
            </div>

            {/* Endpoints */}
            <div className="mb-8">
                <h2 className="text-2xl font-bold text-navy-900 mb-4">Endpoints</h2>
                <div className="space-y-6">
                    {endpoints.map((endpoint) => (
                        <div key={endpoint.id} className="bg-white rounded-xl border border-gray-100 p-6">
                            {/* Method & Path */}
                            <div className="flex items-center gap-3 mb-3">
                                <span className={`px-3 py-1 rounded text-xs font-bold ${endpoint.method === 'GET' ? 'bg-blue-100 text-blue-700' :
                                    endpoint.method === 'POST' ? 'bg-green-100 text-green-700' :
                                        endpoint.method === 'PUT' ? 'bg-yellow-100 text-yellow-700' :
                                            'bg-red-100 text-red-700'
                                    }`}>
                                    {endpoint.method}
                                </span>
                                <code className="text-sm font-mono text-navy-900">{endpoint.path}</code>
                                <span className={`ml-auto px-2 py-1 rounded text-xs ${endpoint.auth === 'Public' ? 'bg-green-50 text-green-700' :
                                    endpoint.auth === 'API Key' ? 'bg-yellow-50 text-yellow-700' :
                                        'bg-orange-50 text-orange-700'
                                    }`}>
                                    {endpoint.auth}
                                </span>
                            </div>

                            {/* Description */}
                            <p className="text-gray-600 mb-4">{endpoint.description}</p>

                            {/* Parameters */}
                            {endpoint.params.length > 0 && (
                                <div className="mb-4">
                                    <h4 className="font-semibold text-sm text-navy-900 mb-2">Parameters</h4>
                                    <div className="bg-gray-50 rounded-lg p-3 space-y-2">
                                        {endpoint.params.map((param, idx) => (
                                            <div key={idx} className="flex items-start gap-3 text-sm">
                                                <code className="text-blue-600 font-mono">{param.name}</code>
                                                <span className="text-gray-400">•</span>
                                                <span className="text-gray-500">{param.type}</span>
                                                <span className="text-gray-400">•</span>
                                                <span className="text-gray-600 flex-1">{param.description}</span>
                                                {(param as any).required && (
                                                    <span className="text-red-500 text-xs">required</span>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Example */}
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <h4 className="font-semibold text-sm text-navy-900">Example</h4>
                                    <button
                                        onClick={() => copyToClipboard(endpoint.example, endpoint.id)}
                                        className="flex items-center gap-1 px-2 py-1 text-xs text-gray-600 hover:bg-gray-100 rounded"
                                    >
                                        {copiedEndpoint === endpoint.id ? (
                                            <>
                                                <Check className="w-3 h-3" />
                                                Copied!
                                            </>
                                        ) : (
                                            <>
                                                <Copy className="w-3 h-3" />
                                                Copy
                                            </>
                                        )}
                                    </button>
                                </div>
                                <pre className="bg-navy-950 text-green-400 p-4 rounded-lg overflow-x-auto text-sm">
                                    <code>{endpoint.example}</code>
                                </pre>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Webhooks */}
            <div className="bg-white rounded-xl border border-gray-100 p-6 mb-8">
                <div className="flex items-center gap-2 mb-4">
                    <Zap className="w-5 h-5 text-gold-600" />
                    <h2 className="text-2xl font-bold text-navy-900">Webhooks</h2>
                </div>
                <p className="text-gray-600 mb-4">
                    Subscribe to real-time events and receive HTTP POST notifications when events occur
                </p>

                <h3 className="font-semibold text-navy-900 mb-3">Available Events</h3>
                <div className="grid md:grid-cols-3 gap-2">
                    {webhookEvents.map((event) => (
                        <div key={event} className="bg-gray-50 px-3 py-2 rounded text-sm font-mono text-gray-700">
                            {event}
                        </div>
                    ))}
                </div>

                <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-900">
                        <strong>Note:</strong> Webhook subscriptions can be managed in your account settings.
                        Each webhook payload is signed with HMAC-SHA256 for security.
                    </p>
                </div>
            </div>

            {/* Rate Limits */}
            <div className="bg-white rounded-xl border border-gray-100 p-6">
                <h2 className="text-2xl font-bold text-navy-900 mb-4">Rate Limits</h2>
                <div className="grid md:grid-cols-3 gap-4">
                    <div className="bg-gray-50 p-4 rounded-lg">
                        <p className="text-sm text-gray-500 mb-1">Public Endpoints</p>
                        <p className="text-2xl font-bold text-navy-900">100/hour</p>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg">
                        <p className="text-sm text-gray-500 mb-1">Authenticated</p>
                        <p className="text-2xl font-bold text-navy-900">1,000/hour</p>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg">
                        <p className="text-sm text-gray-500 mb-1">IDX Feed</p>
                        <p className="text-2xl font-bold text-navy-900">10/hour</p>
                    </div>
                </div>
            </div>

            {/* Error Codes */}
            <div className="bg-white rounded-xl border border-gray-100 p-6 mb-8">
                <h2 className="text-2xl font-bold text-navy-900 mb-4">Error Codes</h2>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-100">
                                <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Code</th>
                                <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Message</th>
                                <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Description</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {errorCodes.map((error) => (
                                <tr key={error.code}>
                                    <td className="px-4 py-3 font-mono text-red-600 font-bold">{error.code}</td>
                                    <td className="px-4 py-3 text-navy-900 font-medium">{error.message}</td>
                                    <td className="px-4 py-3 text-gray-600 text-sm">{error.description}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Support */}
            <div className="mt-8 bg-gradient-to-r from-gold-50 to-gold-100 border border-gold-200 rounded-xl p-6">
                <div className="flex items-start gap-3">
                    <Book className="w-6 h-6 text-gold-700 flex-shrink-0 mt-1" />
                    <div>
                        <h3 className="font-bold text-gold-900 mb-2">Need Help?</h3>
                        <p className="text-gold-800 text-sm">
                            Contact our API support team at <a href="mailto:api@vrared.com" className="underline">api@vrared.com</a> or
                            visit our <a href="#" className="underline">developer portal</a> for more resources.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
