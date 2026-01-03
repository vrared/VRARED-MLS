import { Mail, Tag, UserCheck, Calendar, Download, Trash2, X, CheckCircle2 } from 'lucide-react';

interface BulkActionsToolbarProps {
    selectedClients: any[];
    onAction: (action: string) => void;
    onClear: () => void;
}

export default function BulkActionsToolbar({ selectedClients, onAction, onClear }: BulkActionsToolbarProps) {
    if (selectedClients.length === 0) return null;

    return (
        <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50 animate-slide-up">
            <div className="bg-navy-900 text-white rounded-xl shadow-2xl p-4 flex items-center gap-3 border border-gold-500/20">
                {/* Selection Count */}
                <div className="flex items-center gap-2 px-3 py-2 bg-white/10 rounded-lg">
                    <CheckCircle2 className="w-4 h-4 text-gold-400" />
                    <span className="font-semibold text-gold-400">{selectedClients.length}</span>
                    <span className="text-sm text-gray-300">selected</span>
                </div>

                <div className="h-8 w-px bg-white/20" />

                {/* Actions */}
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => onAction('email')}
                        className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors font-medium"
                        title="Send bulk email"
                    >
                        <Mail className="w-4 h-4" />
                        <span className="hidden sm:inline">Email</span>
                    </button>

                    <button
                        onClick={() => onAction('tag')}
                        className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors font-medium"
                        title="Add/remove tags"
                    >
                        <Tag className="w-4 h-4" />
                        <span className="hidden sm:inline">Tag</span>
                    </button>

                    <button
                        onClick={() => onAction('status')}
                        className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors font-medium"
                        title="Update status"
                    >
                        <UserCheck className="w-4 h-4" />
                        <span className="hidden sm:inline">Status</span>
                    </button>

                    <button
                        onClick={() => onAction('follow-up')}
                        className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors font-medium"
                        title="Schedule follow-ups"
                    >
                        <Calendar className="w-4 h-4" />
                        <span className="hidden sm:inline">Follow-up</span>
                    </button>
                </div>

                <div className="h-8 w-px bg-white/20" />

                {/* Secondary Actions */}
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => onAction('export')}
                        className="flex items-center gap-2 px-3 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
                        title="Export selected"
                    >
                        <Download className="w-4 h-4" />
                    </button>

                    <button
                        onClick={() => onAction('delete')}
                        className="flex items-center gap-2 px-3 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-colors"
                        title="Delete selected"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                </div>

                <div className="h-8 w-px bg-white/20" />

                {/* Clear Selection */}
                <button
                    onClick={onClear}
                    className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                    title="Clear selection"
                >
                    <X className="w-5 h-5" />
                </button>
            </div>
        </div>
    );
}
