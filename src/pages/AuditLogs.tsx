import { useState, useEffect } from 'react';
import { client } from '../lib/sanity';

import {
    History,
    Search,
    User,
    Tag,
    Activity,
    Plus,
    Trash2,
    Edit3
} from 'lucide-react';

interface AuditLogEntry {
    _id: string;
    entityType: string;
    entityId: string;
    entityTitle?: string;
    action: string;
    performedBy?: {
        name: string;
        _id: string;
    };
    performedByName?: string;
    performedAt: string;
    details?: string;
    metadata?: any;
    oldValue?: any;
    newValue?: any;
}

export default function AuditLogsPage() {
    // const { user } = useAuth();
    const [logs, setLogs] = useState<AuditLogEntry[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState('all'); // propertyListing, project, member
    const [filterAction, setFilterAction] = useState('all'); // create, update, delete

    useEffect(() => {
        document.title = 'Audit Logs | VRARED MLS';
        fetchLogs();
    }, [filterType, filterAction]);

    const fetchLogs = async () => {
        setIsLoading(true);
        try {
            let typeFilter = '';
            if (filterType !== 'all') {
                typeFilter = ` && entityType == "${filterType}"`;
            }

            let actionFilter = '';
            if (filterAction !== 'all') {
                actionFilter = ` && action == "${filterAction}"`;
            }

            const query = `*[_type == "auditLog"${typeFilter}${actionFilter}] | order(performedAt desc)[0...100] {
                _id,
                entityType,
                entityId,
                entityTitle,
                action,
                performedBy->{
                    name,
                    _id
                },
                performedByName,
                performedAt,
                details,
                metadata
            }`;

            const result = await client.fetch(query);
            setLogs(result);
        } catch (error) {
            console.error('Error fetching audit logs:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const getActionIcon = (action: string) => {
        switch (action) {
            case 'create': return <Plus className="w-4 h-4 text-green-600" />;
            case 'update': return <Edit3 className="w-4 h-4 text-blue-600" />;
            case 'delete': return <Trash2 className="w-4 h-4 text-red-600" />;
            case 'status_change': return <Activity className="w-4 h-4 text-purple-600" />;
            case 'price_change': return <Tag className="w-4 h-4 text-gold-600" />;
            default: return <Activity className="w-4 h-4 text-gray-600" />;
        }
    };

    const getActionColor = (action: string) => {
        switch (action) {
            case 'create': return 'bg-green-50 text-green-700 border-green-200';
            case 'update': return 'bg-blue-50 text-blue-700 border-blue-200';
            case 'delete': return 'bg-red-50 text-red-700 border-red-200';
            case 'status_change': return 'bg-purple-50 text-purple-700 border-purple-200';
            case 'price_change': return 'bg-amber-50 text-amber-700 border-amber-200';
            default: return 'bg-gray-50 text-gray-700 border-gray-200';
        }
    };

    const filteredLogs = logs.filter(log => {
        if (!searchTerm) return true;
        const searchLower = searchTerm.toLowerCase();
        return (
            log.entityTitle?.toLowerCase().includes(searchLower) ||
            log.performedByName?.toLowerCase().includes(searchLower) ||
            log.entityType.toLowerCase().includes(searchLower) ||
            log.action.toLowerCase().includes(searchLower)
        );
    });

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-serif font-bold text-navy-900">Audit Logs</h1>
                    <p className="text-gray-600">Track and monitor all system activities</p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => {
                            const headers = ['Time', 'Action', 'Entity Type', 'Entity ID', 'User', 'Details'];
                            const csvContent = "data:text/csv;charset=utf-8,"
                                + headers.join(",") + "\n"
                                + logs.map(log => {
                                    return [
                                        new Date(log.performedAt).toISOString(),
                                        log.action,
                                        log.entityType,
                                        log.entityId,
                                        log.performedBy?.name || log.performedByName || 'System',
                                        `"${(log.details || '').replace(/"/g, '""')}"`
                                    ].join(",");
                                }).join("\n");
                            const encodedUri = encodeURI(csvContent);
                            const link = document.createElement("a");
                            link.setAttribute("href", encodedUri);
                            link.setAttribute("download", "audit_logs.csv");
                            document.body.appendChild(link);
                            link.click();
                            document.body.removeChild(link);
                        }}
                        className="px-4 py-2 text-sm font-medium text-navy-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 flex items-center gap-2"
                    >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                        Export CSV
                    </button>
                    <button
                        onClick={() => fetchLogs()}
                        className="px-4 py-2 text-sm font-medium text-navy-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
                    >
                        Refresh
                    </button>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm space-y-4 md:space-y-0 md:flex md:items-center md:gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search logs..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500/20 focus:border-gold-500"
                    />
                </div>

                <div className="flex gap-4">
                    <select
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value)}
                        className="px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500/20 focus:border-gold-500 bg-white"
                    >
                        <option value="all">All Entity Types</option>
                        <option value="propertyListing">Properties</option>
                        <option value="project">Projects</option>
                        <option value="member">Members</option>
                        <option value="propertyInquiry">Inquiries</option>
                    </select>

                    <select
                        value={filterAction}
                        onChange={(e) => setFilterAction(e.target.value)}
                        className="px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500/20 focus:border-gold-500 bg-white"
                    >
                        <option value="all">All Actions</option>
                        <option value="create">Created</option>
                        <option value="update">Updated</option>
                        <option value="delete">Deleted</option>
                        <option value="status_change">Status Change</option>
                        <option value="price_change">Price Change</option>
                        <option value="login">Login</option>
                    </select>
                </div>
            </div>

            {/* Logs Table */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-100">
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Time</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Action</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Entity</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">User</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Details</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {isLoading ? (
                                Array.from({ length: 5 }).map((_, idx) => (
                                    <tr key={idx} className="animate-pulse">
                                        <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-24"></div></td>
                                        <td className="px-6 py-4"><div className="h-6 bg-gray-200 rounded-full w-20"></div></td>
                                        <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-32"></div></td>
                                        <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-24"></div></td>
                                        <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-40"></div></td>
                                    </tr>
                                ))
                            ) : filteredLogs.length > 0 ? (
                                filteredLogs.map((log) => (
                                    <tr key={log._id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex flex-col">
                                                <span className="text-sm font-medium text-navy-900">
                                                    {new Date(log.performedAt).toLocaleDateString()}
                                                </span>
                                                <span className="text-xs text-gray-500">
                                                    {new Date(log.performedAt).toLocaleTimeString()}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${getActionColor(log.action)}`}>
                                                {getActionIcon(log.action)}
                                                {log.action.replace('_', ' ').toUpperCase()}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="text-sm font-medium text-navy-900 truncate max-w-[200px]" title={log.entityTitle}>
                                                    {log.entityTitle || log.entityId}
                                                </span>
                                                <span className="text-xs text-gray-500 capitalize">
                                                    {log.entityType.replace(/([A-Z])/g, ' $1').trim()}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center gap-2">
                                                <div className="w-6 h-6 bg-navy-100 rounded-full flex items-center justify-center">
                                                    <User className="w-3 h-3 text-navy-700" />
                                                </div>
                                                <span className="text-sm text-gray-700">
                                                    {log.performedBy?.name || log.performedByName || 'System'}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-sm text-gray-600 truncate max-w-[300px] block" title={log.details}>
                                                {log.details || '-'}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                                        <div className="flex flex-col items-center justify-center">
                                            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                                                <History className="w-6 h-6 text-gray-400" />
                                            </div>
                                            <p className="font-medium">No audit logs found</p>
                                            <p className="text-sm">Try adjusting your filters</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
