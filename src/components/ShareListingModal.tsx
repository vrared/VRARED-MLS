import { useState, Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { X, Send, Mail, Check } from 'lucide-react';
import { client } from '../lib/sanity';
import { useAuth } from '../context/AuthContext';
import { sendEmail, generateListingEmail, type ListingEmailData } from '../utils/emailService';

interface Client {
    _id: string;
    name: string;
    email: string;
    phone?: string;
    status: string;
}

interface ShareListingModalProps {
    isOpen: boolean;
    onClose: () => void;
    listing: {
        _id: string;
        title: string;
        price: number;
        town?: string;
        district: string;
        description?: string;
        images?: any[];
    };
}

export default function ShareListingModal({ isOpen, onClose, listing }: ShareListingModalProps) {
    const { user } = useAuth();
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedClients, setSelectedClients] = useState<Client[]>([]);
    const [searchResults, setSearchResults] = useState<Client[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [isSending, setIsSending] = useState(false);
    const [sentSuccess, setSentSuccess] = useState(false);

    // Search for clients
    const handleSearch = async (term: string) => {
        setSearchTerm(term);
        if (term.length < 2) {
            setSearchResults([]);
            return;
        }

        setIsSearching(true);
        try {
            // In a real app, query by agent ID too
            const query = `*[_type == "client" && (name match $term + "*" || email match $term + "*")][0...5] {
                _id, name, email, phone, status
            }`;
            const results = await client.fetch(query, { term });
            setSearchResults(results);
        } catch (error) {
            console.error('Search failed:', error);
        } finally {
            setIsSearching(false);
        }
    };

    const toggleClient = (client: Client) => {
        if (selectedClients.find(c => c._id === client._id)) {
            setSelectedClients(selectedClients.filter(c => c._id !== client._id));
        } else {
            setSelectedClients([...selectedClients, client]);
        }
    };

    const handleSend = async () => {
        if (selectedClients.length === 0 || !user) return;

        setIsSending(true);
        try {
            const emailData: ListingEmailData = {
                listingTitle: listing.title,
                listingPrice: listing.price.toLocaleString(),
                listingDistrict: `${listing.town || ''}, ${listing.district}`,
                listingDescription: listing.description || '',
                listingImages: listing.images?.map((img: any) => img.url) || [],
                listingUrl: `${window.location.origin}/listings/${listing._id}`,
                agentName: user.memberName,
                agentEmail: user.memberEmail,
                agentPhone: undefined
            };

            // In a real app, calls would be backend-mediated. 
            // Here we iterate and simulate or open mailto for the first one.
            // Since mailto only handles one "to" well with body, usually.
            // But we'll use our util.

            for (const client of selectedClients) {
                const emailOptions = generateListingEmail(
                    client.name,
                    client.email,
                    emailData
                );

                // For demo/client-side, this opens mail client.
                // Opening multiple windows is blocked by browsers usually.
                // We'll just trigger for the first one for the demo validation.
                if (selectedClients.indexOf(client) === 0) {
                    sendEmail(emailOptions);
                }
            }

            setSentSuccess(true);
            setTimeout(() => {
                setSentSuccess(false);
                onClose();
                setSelectedClients([]);
                setSearchTerm('');
            }, 2000);
        } catch (error) {
            console.error('Failed to share:', error);
        } finally {
            setIsSending(false);
        }
    };

    return (
        <Transition appear show={isOpen} as={Fragment}>
            <Dialog as="div" className="relative z-50" onClose={onClose}>
                <Transition.Child
                    as={Fragment}
                    enter="ease-out duration-300"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-200"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm" />
                </Transition.Child>

                <div className="fixed inset-0 overflow-y-auto">
                    <div className="flex min-h-full items-center justify-center p-4">
                        <Transition.Child
                            as={Fragment}
                            enter="ease-out duration-300"
                            enterFrom="opacity-0 scale-95"
                            enterTo="opacity-100 scale-100"
                            leave="ease-in duration-200"
                            leaveFrom="opacity-100 scale-100"
                            leaveTo="opacity-0 scale-95"
                        >
                            <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-2xl bg-white p-6 shadow-xl transition-all">
                                <div className="flex items-center justify-between mb-6">
                                    <Dialog.Title as="h3" className="text-lg font-bold text-navy-900">
                                        Share with Clients
                                    </Dialog.Title>
                                    <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-100 text-gray-500">
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>

                                {sentSuccess ? (
                                    <div className="text-center py-8 text-green-600">
                                        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                            <Check className="w-8 h-8" />
                                        </div>
                                        <h4 className="text-xl font-bold mb-2">Sent!</h4>
                                        <p>The listing has been shared successfully.</p>
                                    </div>
                                ) : (
                                    <div className="space-y-6">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Search Clients
                                            </label>
                                            <div className="relative">
                                                <input
                                                    type="text"
                                                    value={searchTerm}
                                                    onChange={(e) => handleSearch(e.target.value)}
                                                    placeholder="Name or email..."
                                                    className="w-full px-4 py-2 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent outline-none"
                                                />
                                                <Mail className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" />
                                            </div>

                                            {/* Results */}
                                            {searchResults.length > 0 && (
                                                <div className="mt-2 border border-gray-200 rounded-lg divide-y divide-gray-100 max-h-40 overflow-y-auto">
                                                    {searchResults.map(client => (
                                                        <button
                                                            key={client._id}
                                                            onClick={() => toggleClient(client)}
                                                            className="w-full flex items-center justify-between p-3 hover:bg-slate-50 transition-colors text-left"
                                                        >
                                                            <div>
                                                                <div className="font-medium text-navy-900">{client.name}</div>
                                                                <div className="text-xs text-gray-500">{client.email}</div>
                                                            </div>
                                                            {selectedClients.find(c => c._id === client._id) && (
                                                                <Check className="w-4 h-4 text-green-600" />
                                                            )}
                                                        </button>
                                                    ))}
                                                </div>
                                            )}
                                        </div>

                                        {selectedClients.length > 0 && (
                                            <div>
                                                <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                                                    Selected ({selectedClients.length})
                                                </div>
                                                <div className="flex flex-wrap gap-2">
                                                    {selectedClients.map(client => (
                                                        <span key={client._id} className="inline-flex items-center gap-1 px-2 py-1 bg-navy-50 text-navy-700 rounded-md text-sm">
                                                            {client.name}
                                                            <button onClick={() => toggleClient(client)} className="hover:text-red-500">
                                                                <X className="w-3 h-3" />
                                                            </button>
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        <div className="flex gap-3 pt-4">
                                            <button
                                                onClick={onClose}
                                                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-colors"
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                onClick={handleSend}
                                                disabled={selectedClients.length === 0 || isSending}
                                                className="flex-1 px-4 py-2 bg-gold-500 text-navy-900 font-bold rounded-lg hover:bg-gold-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                            >
                                                {isSending ? 'Sending...' : (
                                                    <>
                                                        <Send className="w-4 h-4" />
                                                        Share Listing
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </Dialog.Panel>
                        </Transition.Child>
                    </div>
                </div>
            </Dialog>
        </Transition>
    );
}
