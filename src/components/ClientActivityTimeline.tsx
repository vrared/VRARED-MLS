import { Mail, Phone, Calendar, Star, Home, MessageSquare, Clock, CheckCircle2 } from 'lucide-react';

// Simple date formatting helper (replaces date-fns)
function formatDistanceToNow(date: Date): string {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffWeeks = Math.floor(diffDays / 7);
    const diffMonths = Math.floor(diffDays / 30);
    const diffYears = Math.floor(diffDays / 365);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins} ${diffMins === 1 ? 'minute' : 'minutes'} ago`;
    if (diffHours < 24) return `${diffHours} ${diffHours === 1 ? 'hour' : 'hours'} ago`;
    if (diffDays < 7) return `${diffDays} ${diffDays === 1 ? 'day' : 'days'} ago`;
    if (diffWeeks < 4) return `${diffWeeks} ${diffWeeks === 1 ? 'week' : 'weeks'} ago`;
    if (diffMonths < 12) return `${diffMonths} ${diffMonths === 1 ? 'month' : 'months'} ago`;
    return `${diffYears} ${diffYears === 1 ? 'year' : 'years'} ago`;
}

interface TimelineEvent {
    id: string;
    type: 'email' | 'call' | 'note' | 'showing' | 'favorite' | 'task' | 'status_change';
    title: string;
    description?: string;
    timestamp: string;
    metadata?: {
        propertyAddress?: string;
        oldStatus?: string;
        newStatus?: string;
        emailSubject?: string;
    };
}

interface ClientActivityTimelineProps {
    events: TimelineEvent[];
    compact?: boolean;
}

export default function ClientActivityTimeline({ events, compact = false }: ClientActivityTimelineProps) {
    const sortedEvents = [...events].sort((a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    const getEventIcon = (type: string) => {
        switch (type) {
            case 'email':
                return <Mail className="w-4 h-4" />;
            case 'call':
                return <Phone className="w-4 h-4" />;
            case 'showing':
                return <Calendar className="w-4 h-4" />;
            case 'favorite':
                return <Star className="w-4 h-4" />;
            case 'note':
                return <MessageSquare className="w-4 h-4" />;
            case 'task':
                return <CheckCircle2 className="w-4 h-4" />;
            case 'status_change':
                return <Clock className="w-4 h-4" />;
            default:
                return <Home className="w-4 h-4" />;
        }
    };

    const getEventColor = (type: string) => {
        switch (type) {
            case 'email':
                return 'bg-blue-500';
            case 'call':
                return 'bg-green-500';
            case 'showing':
                return 'bg-purple-500';
            case 'favorite':
                return 'bg-gold-500';
            case 'note':
                return 'bg-gray-500';
            case 'task':
                return 'bg-teal-500';
            case 'status_change':
                return 'bg-orange-500';
            default:
                return 'bg-navy-500';
        }
    };

    if (sortedEvents.length === 0) {
        return (
            <div className="text-center py-12">
                <Clock className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-500">No activity recorded yet</p>
                <p className="text-sm text-gray-400 mt-1">Interactions will appear here</p>
            </div>
        );
    }

    return (
        <div className={`space-y-${compact ? '3' : '4'}`}>
            {sortedEvents.map((event, index) => (
                <div key={event.id} className="relative pl-8">
                    {/* Timeline Line */}
                    {index < sortedEvents.length - 1 && (
                        <div className="absolute left-[11px] top-9 bottom-0 w-0.5 bg-gray-200" />
                    )}

                    {/* Event */}
                    <div className="flex items-start gap-3">
                        {/* Icon */}
                        <div className={`absolute left-0 ${getEventColor(event.type)} text-white p-2 rounded-full shrink-0`}>
                            {getEventIcon(event.type)}
                        </div>

                        {/* Content */}
                        <div className={`flex-1 ${compact ? 'pt-1' : 'pt-0.5'}`}>
                            <div className="flex items-start justify-between gap-2">
                                <div>
                                    <h4 className={`font-semibold text-gray-900 ${compact ? 'text-sm' : 'text-base'}`}>
                                        {event.title}
                                    </h4>
                                    {event.description && (
                                        <p className={`text-gray-600 mt-1 ${compact ? 'text-xs' : 'text-sm'}`}>
                                            {event.description}
                                        </p>
                                    )}

                                    {/* Metadata */}
                                    {event.metadata && (
                                        <div className="mt-2 space-y-1">
                                            {event.metadata.propertyAddress && (
                                                <div className="flex items-center gap-2 text-xs text-gray-500">
                                                    <Home className="w-3 h-3" />
                                                    {event.metadata.propertyAddress}
                                                </div>
                                            )}
                                            {event.metadata.emailSubject && (
                                                <div className="text-xs text-gray-500">
                                                    Subject: {event.metadata.emailSubject}
                                                </div>
                                            )}
                                            {event.metadata.oldStatus && event.metadata.newStatus && (
                                                <div className="text-xs text-gray-500">
                                                    <span className="line-through">{event.metadata.oldStatus}</span>
                                                    {' → '}
                                                    <span className="font-semibold text-green-600">
                                                        {event.metadata.newStatus}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {/* Timestamp */}
                                <div className={`text-gray-400 shrink-0 ${compact ? 'text-xs' : 'text-sm'}`}>
                                    {formatDistanceToNow(new Date(event.timestamp))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}

/**
 * Helper function to create timeline events from client data
 */
export function generateTimelineEvents(client: any): TimelineEvent[] {
    const events: TimelineEvent[] = [];

    // Notes
    if (client.notes) {
        client.notes.forEach((note: any) => {
            events.push({
                id: `note-${note._id || note.timestamp}`,
                type: 'note',
                title: 'Note added',
                description: note.content,
                timestamp: note.timestamp || note.createdAt
            });
        });
    }

    // Tasks
    if (client.tasks) {
        client.tasks.forEach((task: any) => {
            events.push({
                id: `task-${task._id}`,
                type: 'task',
                title: task.completed ? 'Task completed' : 'Task created',
                description: task.description,
                timestamp: task.completedAt || task.createdAt
            });
        });
    }

    // Favorite listings
    if (client.favoriteListings) {
        client.favoriteListings.forEach((listing: any) => {
            events.push({
                id: `favorite-${listing._id}`,
                type: 'favorite',
                title: 'Added to favorites',
                description: listing.title,
                timestamp: listing.favoritedAt || listing.createdAt,
                metadata: {
                    propertyAddress: listing.address || listing.location?.address
                }
            });
        });
    }

    // Showings
    if (client.showings) {
        client.showings.forEach((showing: any) => {
            events.push({
                id: `showing-${showing._id}`,
                type: 'showing',
                title: 'Property showing scheduled',
                description: showing.notes,
                timestamp: showing.scheduledDate,
                metadata: {
                    propertyAddress: showing.property?.address
                }
            });
        });
    }

    // Last contact
    if (client.lastContact) {
        events.push({
            id: `contact-${client.lastContact}`,
            type: 'call',
            title: 'Last contacted',
            timestamp: client.lastContact
        });
    }

    // Status changes (if you track them)
    if (client.statusHistory) {
        client.statusHistory.forEach((change: any) => {
            events.push({
                id: `status-${change.timestamp}`,
                type: 'status_change',
                title: 'Status changed',
                timestamp: change.timestamp,
                metadata: {
                    oldStatus: change.oldStatus,
                    newStatus: change.newStatus
                }
            });
        });
    }

    return events;
}
