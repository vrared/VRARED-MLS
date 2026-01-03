import { useState } from 'react';
import { X, Mail, Tag, UserCheck, Calendar, AlertTriangle } from 'lucide-react';

interface BulkEmailModalProps {
    isOpen: boolean;
    onClose: () => void;
    selectedClients: any[];
    onSend: (subject: string, message: string, bcc: boolean) => void;
}

export function BulkEmailModal({ isOpen, onClose, selectedClients, onSend }: BulkEmailModalProps) {
    const [subject, setSubject] = useState('');
    const [message, setMessage] = useState('');
    const [useBcc, setUseBcc] = useState(true);

    if (!isOpen) return null;

    const handleSend = () => {
        if (!subject || !message) {
            alert('Please fill in subject and message');
            return;
        }
        onSend(subject, message, useBcc);
        onClose();
    };

    const clientsWithEmail = selectedClients.filter(c => c.email);
    const clientsWithoutEmail = selectedClients.filter(c => !c.email);

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
                {/* Header */}
                <div className="p-6 border-b border-gray-200 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-100 rounded-lg">
                            <Mail className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                            <h2 className="text-xl font-serif font-bold text-navy-900">Send Bulk Email</h2>
                            <p className="text-sm text-gray-600">{clientsWithEmail.length} recipients</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                    {clientsWithoutEmail.length > 0 && (
                        <div className="flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm">
                            <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5" />
                            <div>
                                <p className="font-medium text-amber-900">
                                    {clientsWithoutEmail.length} client(s) have no email address
                                </p>
                                <p className="text-amber-700 text-xs mt-1">
                                    They will be skipped
                                </p>
                            </div>
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Subject *
                        </label>
                        <input
                            type="text"
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent"
                            placeholder="Enter email subject"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Message *
                        </label>
                        <textarea
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            rows={8}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent"
                            placeholder="Enter your message here..."
                        />
                    </div>

                    <div>
                        <label className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                checked={useBcc}
                                onChange={(e) => setUseBcc(e.target.checked)}
                                className="w-4 h-4 text-gold-500 rounded focus:ring-gold-500"
                            />
                            <span className="text-sm text-gray-700">
                                Use BCC (recipients won't see each other's emails)
                            </span>
                        </label>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-gray-200 bg-gray-50 flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSend}
                        className="px-6 py-2 bg-gold-500 text-navy-950 rounded-lg hover:bg-gold-600 font-semibold"
                    >
                        Send to {clientsWithEmail.length} Clients
                    </button>
                </div>
            </div>
        </div>
    );
}

interface BulkTagModalProps {
    isOpen: boolean;
    onClose: () => void;
    selectedClients: any[];
    onApply: (action: 'add' | 'remove', tags: string[]) => void;
}

export function BulkTagModal({ isOpen, onClose, selectedClients, onApply }: BulkTagModalProps) {
    const [action, setAction] = useState<'add' | 'remove'>('add');
    const [selectedTags, setSelectedTags] = useState<string[]>([]);
    const [customTag, setCustomTag] = useState('');

    const availableTags = [
        'Hot Lead', 'VIP', 'Pre-Approved', 'Cash Buyer', 'First-Time Buyer',
        'Investor', 'Relocating', 'Urgent', 'Follow-Up Needed', 'High Value'
    ];

    if (!isOpen) return null;

    const toggleTag = (tag: string) => {
        setSelectedTags(prev =>
            prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
        );
    };

    const addCustomTag = () => {
        if (customTag && !selectedTags.includes(customTag)) {
            setSelectedTags([...selectedTags, customTag]);
            setCustomTag('');
        }
    };

    const handleApply = () => {
        if (selectedTags.length === 0) {
            alert('Please select at least one tag');
            return;
        }
        onApply(action, selectedTags);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full">
                <div className="p-6 border-b border-gray-200 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-purple-100 rounded-lg">
                            <Tag className="w-5 h-5 text-purple-600" />
                        </div>
                        <div>
                            <h2 className="text-xl font-serif font-bold text-navy-900">Bulk Tag Management</h2>
                            <p className="text-sm text-gray-600">{selectedClients.length} clients selected</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <div className="p-6 space-y-4">
                    {/* Action Type */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Action</label>
                        <div className="flex gap-2">
                            <button
                                onClick={() => setAction('add')}
                                className={`flex-1 px-4 py-2 rounded-lg border-2 font-medium transition-colors ${action === 'add'
                                        ? 'border-gold-500 bg-gold-50 text-gold-700'
                                        : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                                    }`}
                            >
                                Add Tags
                            </button>
                            <button
                                onClick={() => setAction('remove')}
                                className={`flex-1 px-4 py-2 rounded-lg border-2 font-medium transition-colors ${action === 'remove'
                                        ? 'border-gold-500 bg-gold-50 text-gold-700'
                                        : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                                    }`}
                            >
                                Remove Tags
                            </button>
                        </div>
                    </div>

                    {/* Available Tags */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Select Tags</label>
                        <div className="grid grid-cols-2 gap-2">
                            {availableTags.map(tag => (
                                <button
                                    key={tag}
                                    onClick={() => toggleTag(tag)}
                                    className={`px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${selectedTags.includes(tag)
                                            ? 'border-gold-500 bg-gold-50 text-gold-700'
                                            : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                                        }`}
                                >
                                    {tag}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Custom Tag */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Custom Tag</label>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={customTag}
                                onChange={(e) => setCustomTag(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && addCustomTag()}
                                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent"
                                placeholder="Enter custom tag"
                            />
                            <button
                                onClick={addCustomTag}
                                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium"
                            >
                                Add
                            </button>
                        </div>
                    </div>

                    {/* Selected Tags */}
                    {selectedTags.length > 0 && (
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Selected Tags ({selectedTags.length})
                            </label>
                            <div className="flex flex-wrap gap-2">
                                {selectedTags.map(tag => (
                                    <span
                                        key={tag}
                                        className="px-3 py-1 bg-gold-100 text-gold-700 rounded-full text-sm font-medium flex items-center gap-2"
                                    >
                                        {tag}
                                        <button
                                            onClick={() => toggleTag(tag)}
                                            className="hover:text-gold-900"
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <div className="p-6 border-t border-gray-200 bg-gray-50 flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleApply}
                        className="px-6 py-2 bg-gold-500 text-navy-950 rounded-lg hover:bg-gold-600 font-semibold"
                    >
                        {action === 'add' ? 'Add' : 'Remove'} Tags
                    </button>
                </div>
            </div>
        </div>
    );
}

interface BulkStatusModalProps {
    isOpen: boolean;
    onClose: () => void;
    selectedClients: any[];
    onUpdate: (newStatus: string) => void;
}

export function BulkStatusModal({ isOpen, onClose, selectedClients, onUpdate }: BulkStatusModalProps) {
    const [selectedStatus, setSelectedStatus] = useState('');

    const statuses = [
        'New Lead', 'Contacted', 'Qualified', 'Active',
        'Under Contract', 'Closed', 'Lost', 'Inactive'
    ];

    if (!isOpen) return null;

    const handleUpdate = () => {
        if (!selectedStatus) {
            alert('Please select a status');
            return;
        }
        onUpdate(selectedStatus);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
                <div className="p-6 border-b border-gray-200 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-green-100 rounded-lg">
                            <UserCheck className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                            <h2 className="text-xl font-serif font-bold text-navy-900">Update Status</h2>
                            <p className="text-sm text-gray-600">{selectedClients.length} clients</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <div className="p-6">
                    <label className="block text-sm font-semibold text-gray-700 mb-3">Select New Status</label>
                    <div className="space-y-2">
                        {statuses.map(status => (
                            <button
                                key={status}
                                onClick={() => setSelectedStatus(status)}
                                className={`w-full px-4 py-3 rounded-lg border-2 font-medium text-left transition-colors ${selectedStatus === status
                                        ? 'border-gold-500 bg-gold-50 text-gold-700'
                                        : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                                    }`}
                            >
                                {status}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="p-6 border-t border-gray-200 bg-gray-50 flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleUpdate}
                        className="px-6 py-2 bg-gold-500 text-navy-950 rounded-lg hover:bg-gold-600 font-semibold"
                    >
                        Update Status
                    </button>
                </div>
            </div>
        </div>
    );
}

interface BulkFollowUpModalProps {
    isOpen: boolean;
    onClose: () => void;
    selectedClients: any[];
    onSchedule: (date: string, note: string) => void;
}

export function BulkFollowUpModal({ isOpen, onClose, selectedClients, onSchedule }: BulkFollowUpModalProps) {
    const [date, setDate] = useState('');
    const [note, setNote] = useState('');

    if (!isOpen) return null;

    const handleSchedule = () => {
        if (!date) {
            alert('Please select a date');
            return;
        }
        onSchedule(date, note);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
                <div className="p-6 border-b border-gray-200 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-indigo-100 rounded-lg">
                            <Calendar className="w-5 h-5 text-indigo-600" />
                        </div>
                        <div>
                            <h2 className="text-xl font-serif font-bold text-navy-900">Schedule Follow-Up</h2>
                            <p className="text-sm text-gray-600">{selectedClients.length} clients</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <div className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Follow-Up Date *
                        </label>
                        <input
                            type="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            min={new Date().toISOString().split('T')[0]}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Note (Optional)
                        </label>
                        <textarea
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            rows={3}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent"
                            placeholder="Add a note about this follow-up..."
                        />
                    </div>
                </div>

                <div className="p-6 border-t border-gray-200 bg-gray-50 flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSchedule}
                        className="px-6 py-2 bg-gold-500 text-navy-950 rounded-lg hover:bg-gold-600 font-semibold"
                    >
                        Schedule Follow-Up
                    </button>
                </div>
            </div>
        </div>
    );
}
