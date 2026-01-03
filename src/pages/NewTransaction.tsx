import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { client, writeClient } from '../lib/sanity';
import { useAuth } from '../context/AuthContext';
import {
    ArrowLeft,
    Save,
    Search,
    X
} from 'lucide-react';

interface Property {
    _id: string;
    title: string;
    price: number;
    member: {
        _id: string;
        name: string;
    };
}

interface Agent {
    _id: string;
    name: string;
    email: string;
}

export default function NewTransaction() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    // Search states
    const [propertySearch, setPropertySearch] = useState('');
    const [properties, setProperties] = useState<Property[]>([]);
    const [showPropertyResults, setShowPropertyResults] = useState(false);

    const [agentSearch, setAgentSearch] = useState('');
    const [agents, setAgents] = useState<Agent[]>([]);
    const [showAgentResults, setShowAgentResults] = useState(false);

    // Form state
    const [formData, setFormData] = useState({
        listing: '',
        listingTitle: '',
        buyerAgent: '',
        buyerAgentName: '',
        contractPrice: 0,
        earnestMoney: 0,
        closingDate: '',
        status: 'offer_pending'
    });

    // Search for properties
    const searchProperties = async (query: string) => {
        if (query.length < 2) {
            setProperties([]);
            return;
        }

        setIsLoading(true);
        try {
            const searchQuery = `*[_type == "propertyListing" && (
                title match "*${query}*" || 
                district match "*${query}*"
            )] {
                _id,
                title,
                price,
                member->{_id, name}
            }[0...10]`;

            const results = await client.fetch(searchQuery);
            setProperties(results);
            setShowPropertyResults(true);
        } catch (error) {
            console.error('Error searching properties:', error);
        } finally {
            setIsLoading(false);
        }
    };

    // Search for agents
    const searchAgents = async (query: string) => {
        if (query.length < 2) {
            setAgents([]);
            return;
        }

        setIsLoading(true);
        try {
            const searchQuery = `*[_type == "member" && status == "Verified" && (
                name match "*${query}*" || 
                email match "*${query}*"
            ) && category in ["Agent", "Broker", "Developer-Broker"]] {
                _id,
                name,
                email
            }[0...10]`;

            const results = await client.fetch(searchQuery);
            setAgents(results);
            setShowAgentResults(true);
        } catch (error) {
            console.error('Error searching agents:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const selectProperty = (property: Property) => {
        setFormData({
            ...formData,
            listing: property._id,
            listingTitle: property.title,
            contractPrice: property.price
        });
        setPropertySearch(property.title);
        setShowPropertyResults(false);
    };

    const selectBuyerAgent = (agent: Agent) => {
        setFormData({
            ...formData,
            buyerAgent: agent._id,
            buyerAgentName: agent.name
        });
        setAgentSearch(agent.name);
        setShowAgentResults(false);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.listing || !formData.contractPrice || !formData.closingDate) {
            alert('Please fill in all required fields');
            return;
        }

        setIsSaving(true);
        try {
            const transaction = await writeClient.create({
                _type: 'transaction',
                listing: { _type: 'reference', _ref: formData.listing },
                buyerAgent: formData.buyerAgent
                    ? { _type: 'reference', _ref: formData.buyerAgent }
                    : undefined,
                listingAgent: { _type: 'reference', _ref: user?.memberId },
                status: formData.status,
                contractPrice: formData.contractPrice,
                earnestMoney: formData.earnestMoney || undefined,
                closingDate: formData.closingDate,
                notes: []
            });

            alert('Transaction created successfully!');
            navigate(`/transactions/${transaction._id}`);
        } catch (error) {
            console.error('Error creating transaction:', error);
            alert('Failed to create transaction');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="p-6 max-w-4xl mx-auto">
            {/* Header */}
            <div className="mb-6">
                <button
                    onClick={() => navigate('/transactions')}
                    className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Transactions
                </button>

                <h1 className="text-3xl font-serif font-bold text-navy-900">New Transaction</h1>
                <p className="text-gray-500 mt-1">Create a new transaction to track a deal from contract to closing</p>
            </div>

            <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-100 p-6">
                <div className="space-y-6">
                    {/* Property Selection */}
                    <div className="relative">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Property Listing *
                        </label>
                        <div className="relative">
                            <input
                                type="text"
                                value={propertySearch}
                                onChange={(e) => {
                                    setPropertySearch(e.target.value);
                                    searchProperties(e.target.value);
                                }}
                                placeholder="Search by title or district..."
                                className="w-full px-3 py-2 border rounded-lg pr-10"
                                required
                            />
                            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        </div>

                        {showPropertyResults && properties.length > 0 && (
                            <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                {properties.map((property) => (
                                    <button
                                        key={property._id}
                                        type="button"
                                        onClick={() => selectProperty(property)}
                                        className="w-full text-left px-4 py-3 hover:bg-gray-50 border-b border-gray-100 last:border-0"
                                    >
                                        <p className="font-medium text-navy-900">{property.title}</p>
                                        <p className="text-sm text-gray-500">
                                            Listed by {property.member.name} • GHS {property.price.toLocaleString()}
                                        </p>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Buyer Agent Selection */}
                    <div className="relative">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Buyer Agent (Optional)
                        </label>
                        <div className="relative">
                            <input
                                type="text"
                                value={agentSearch}
                                onChange={(e) => {
                                    setAgentSearch(e.target.value);
                                    searchAgents(e.target.value);
                                }}
                                placeholder="Search by name or email..."
                                className="w-full px-3 py-2 border rounded-lg pr-10"
                            />
                            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        </div>

                        {showAgentResults && agents.length > 0 && (
                            <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                {agents.map((agent) => (
                                    <button
                                        key={agent._id}
                                        type="button"
                                        onClick={() => selectBuyerAgent(agent)}
                                        className="w-full text-left px-4 py-3 hover:bg-gray-50 border-b border-gray-100 last:border-0"
                                    >
                                        <p className="font-medium text-navy-900">{agent.name}</p>
                                        <p className="text-sm text-gray-500">{agent.email}</p>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Contract Price */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Contract Price (GHS) *
                        </label>
                        <input
                            type="number"
                            value={formData.contractPrice}
                            onChange={(e) => setFormData({ ...formData, contractPrice: Number(e.target.value) })}
                            min="0"
                            step="1000"
                            className="w-full px-3 py-2 border rounded-lg"
                            required
                        />
                    </div>

                    {/* Earnest Money */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Earnest Money Deposit (GHS)
                        </label>
                        <input
                            type="number"
                            value={formData.earnestMoney}
                            onChange={(e) => setFormData({ ...formData, earnestMoney: Number(e.target.value) })}
                            min="0"
                            step="1000"
                            className="w-full px-3 py-2 border rounded-lg"
                        />
                    </div>

                    {/* Closing Date */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Target Closing Date *
                        </label>
                        <input
                            type="date"
                            value={formData.closingDate}
                            onChange={(e) => setFormData({ ...formData, closingDate: e.target.value })}
                            className="w-full px-3 py-2 border rounded-lg"
                            required
                        />
                    </div>

                    {/* Initial Status */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Initial Status
                        </label>
                        <select
                            value={formData.status}
                            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                            className="w-full px-3 py-2 border rounded-lg"
                        >
                            <option value="offer_pending">Offer Pending</option>
                            <option value="under_contract">Under Contract</option>
                            <option value="inspection">Inspection</option>
                        </select>
                    </div>

                    {/* Submit Buttons */}
                    <div className="flex gap-3 pt-4 border-t">
                        <button
                            type="submit"
                            disabled={isSaving}
                            className="flex items-center gap-2 px-6 py-3 bg-navy-900 text-white rounded-lg hover:bg-navy-800 disabled:opacity-50 font-medium"
                        >
                            <Save className="w-4 h-4" />
                            {isSaving ? 'Creating...' : 'Create Transaction'}
                        </button>
                        <button
                            type="button"
                            onClick={() => navigate('/transactions')}
                            className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
}
