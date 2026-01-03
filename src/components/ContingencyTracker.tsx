import { useState, useEffect } from 'react';
import { client, writeClient } from '../lib/sanity';
import { CheckCircle, Clock, AlertCircle, Plus, X } from 'lucide-react';

interface Contingency {
    _key: string;
    type: string;
    deadline: string;
    status: 'pending' | 'completed' | 'waived' | 'failed';
    notes?: string;
}

interface ContingencyTrackerProps {
    transactionId: string;
}

export default function ContingencyTracker({ transactionId }: ContingencyTrackerProps) {
    const [contingencies, setContingencies] = useState<Contingency[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showAddForm, setShowAddForm] = useState(false);
    const [newContingency, setNewContingency] = useState({
        type: '',
        deadline: '',
        notes: ''
    });

    useEffect(() => {
        fetchContingencies();
    }, [transactionId]);

    const fetchContingencies = async () => {
        setIsLoading(true);
        try {
            const query = `*[_type == "transaction" && _id == $id][0].contingencies`;
            const result = await client.fetch(query, { id: transactionId });
            setContingencies(result || []);
        } catch (error) {
            console.error('Error fetching contingencies:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const addContingency = async () => {
        if (!newContingency.type || !newContingency.deadline) {
            alert('Please fill in type and deadline');
            return;
        }

        try {
            const contingency = {
                _key: `contingency-${Date.now()}`,
                type: newContingency.type,
                deadline: newContingency.deadline,
                status: 'pending' as const,
                notes: newContingency.notes
            };

            await writeClient
                .patch(transactionId)
                .setIfMissing({ contingencies: [] })
                .append('contingencies', [contingency])
                .commit();

            await fetchContingencies();
            setNewContingency({ type: '', deadline: '', notes: '' });
            setShowAddForm(false);
        } catch (error) {
            console.error('Error adding contingency:', error);
            alert('Failed to add contingency');
        }
    };

    const updateContingencyStatus = async (key: string, status: Contingency['status']) => {
        try {
            const updated = contingencies.map(c =>
                c._key === key ? { ...c, status } : c
            );

            await writeClient
                .patch(transactionId)
                .set({ contingencies: updated })
                .commit();

            setContingencies(updated);
        } catch (error) {
            console.error('Error updating contingency:', error);
            alert('Failed to update contingency');
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'completed':
                return <CheckCircle className="w-5 h-5 text-green-600" />;
            case 'pending':
                return <Clock className="w-5 h-5 text-blue-600" />;
            case 'waived':
                return <CheckCircle className="w-5 h-5 text-gray-400" />;
            case 'failed':
                return <AlertCircle className="w-5 h-5 text-red-600" />;
            default:
                return <Clock className="w-5 h-5 text-gray-400" />;
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'completed': return 'bg-green-100 text-green-700';
            case 'pending': return 'bg-blue-100 text-blue-700';
            case 'waived': return 'bg-gray-100 text-gray-700';
            case 'failed': return 'bg-red-100 text-red-700';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

    const isOverdue = (deadline: string) => {
        return new Date(deadline) < new Date() && contingencies.find(c => c.deadline === deadline)?.status === 'pending';
    };

    return (
        <div className="bg-white rounded-xl border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-navy-900">Contingencies & Deadlines</h2>
                <button
                    onClick={() => setShowAddForm(!showAddForm)}
                    className="flex items-center gap-2 px-3 py-1 bg-navy-900 text-white rounded-lg hover:bg-navy-800 text-sm"
                >
                    <Plus className="w-4 h-4" />
                    Add Contingency
                </button>
            </div>

            {/* Add Form */}
            {showAddForm && (
                <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                    <div className="grid gap-3">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                            <select
                                value={newContingency.type}
                                onChange={(e) => setNewContingency({ ...newContingency, type: e.target.value })}
                                className="w-full px-3 py-2 border rounded-lg"
                            >
                                <option value="">Select type...</option>
                                <option value="Inspection">Home Inspection</option>
                                <option value="Financing">Financing Approval</option>
                                <option value="Appraisal">Appraisal</option>
                                <option value="Title">Title Search</option>
                                <option value="Sale">Sale of Buyer's Property</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Deadline</label>
                            <input
                                type="date"
                                value={newContingency.deadline}
                                onChange={(e) => setNewContingency({ ...newContingency, deadline: e.target.value })}
                                className="w-full px-3 py-2 border rounded-lg"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Notes (Optional)</label>
                            <textarea
                                value={newContingency.notes}
                                onChange={(e) => setNewContingency({ ...newContingency, notes: e.target.value })}
                                className="w-full px-3 py-2 border rounded-lg resize-none"
                                rows={2}
                            />
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={addContingency}
                                className="px-4 py-2 bg-gold-500 text-navy-950 rounded-lg hover:bg-gold-400"
                            >
                                Add
                            </button>
                            <button
                                onClick={() => setShowAddForm(false)}
                                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Contingencies List */}
            {isLoading ? (
                <div className="text-center py-4">Loading...</div>
            ) : contingencies.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                    <Clock className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                    <p>No contingencies added yet</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {contingencies.map((contingency) => (
                        <div
                            key={contingency._key}
                            className={`p-4 border rounded-lg ${isOverdue(contingency.deadline) ? 'border-red-300 bg-red-50' : 'border-gray-200'
                                }`}
                        >
                            <div className="flex items-start justify-between">
                                <div className="flex items-start gap-3 flex-1">
                                    {getStatusIcon(contingency.status)}
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                            <h4 className="font-bold text-navy-900">{contingency.type}</h4>
                                            <span className={`px-2 py-0.5 rounded text-xs font-semibold ${getStatusColor(contingency.status)}`}>
                                                {contingency.status}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-600 mb-1">
                                            Deadline: {new Date(contingency.deadline).toLocaleDateString()}
                                            {isOverdue(contingency.deadline) && (
                                                <span className="text-red-600 ml-2 font-semibold">OVERDUE</span>
                                            )}
                                        </p>
                                        {contingency.notes && (
                                            <p className="text-sm text-gray-500">{contingency.notes}</p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Status Update Buttons */}
                            {contingency.status === 'pending' && (
                                <div className="mt-3 flex gap-2">
                                    <button
                                        onClick={() => updateContingencyStatus(contingency._key, 'completed')}
                                        className="px-3 py-1 bg-green-100 text-green-700 rounded text-sm hover:bg-green-200"
                                    >
                                        Complete
                                    </button>
                                    <button
                                        onClick={() => updateContingencyStatus(contingency._key, 'waived')}
                                        className="px-3 py-1 bg-gray-100 text-gray-700 rounded text-sm hover:bg-gray-200"
                                    >
                                        Waive
                                    </button>
                                    <button
                                        onClick={() => updateContingencyStatus(contingency._key, 'failed')}
                                        className="px-3 py-1 bg-red-100 text-red-700 rounded text-sm hover:bg-red-200"
                                    >
                                        Failed
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
