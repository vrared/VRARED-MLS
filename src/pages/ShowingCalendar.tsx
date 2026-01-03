import { useState, useEffect } from 'react';
import { client } from '../lib/sanity';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import {
    ChevronLeft,
    ChevronRight,
    Clock,
    MapPin,
    User
} from 'lucide-react';

interface ShowingEvent {
    _id: string;
    listing: {
        _id: string;
        title: string;
        town?: string;
        district?: string;
    };
    requestedBy: {
        _id: string;
        name: string;
    };
    preferredTimes: string[];
    confirmedTime?: string;
    status: string;
    isIncoming: boolean;
}

export default function ShowingCalendar() {
    const { user } = useAuth();
    const [currentDate, setCurrentDate] = useState(new Date());
    const [showings, setShowings] = useState<ShowingEvent[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);

    useEffect(() => {
        if (user?.memberId) {
            fetchShowings();
        }
    }, [user, currentDate]);

    const fetchShowings = async () => {
        setIsLoading(true);
        try {
            // Get start and end of current month
            const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
            const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);

            // Fetch incoming showings (on my listings)
            const incomingQuery = `*[_type == "showingRequest" && listing->member._ref == $memberId && (
                preferredTimes[0] >= $start && preferredTimes[0] <= $end
            )] {
                _id,
                listing->{_id, title, town, district},
                requestedBy->{_id, name},
                preferredTimes,
                confirmedTime,
                status
            }`;

            // Fetch outgoing showings (my requests)
            const outgoingQuery = `*[_type == "showingRequest" && requestedBy._ref == $memberId && (
                preferredTimes[0] >= $start && preferredTimes[0] <= $end
            )] {
                _id,
                listing->{_id, title, town, district},
                requestedBy->{_id, name},
                preferredTimes,
                confirmedTime,
                status
            }`;

            const [incoming, outgoing] = await Promise.all([
                client.fetch(incomingQuery, {
                    memberId: user?.memberId,
                    start: startOfMonth.toISOString(),
                    end: endOfMonth.toISOString()
                }),
                client.fetch(outgoingQuery, {
                    memberId: user?.memberId,
                    start: startOfMonth.toISOString(),
                    end: endOfMonth.toISOString()
                })
            ]);

            const incomingWithFlag = incoming.map((s: any) => ({ ...s, isIncoming: true }));
            const outgoingWithFlag = outgoing.map((s: any) => ({ ...s, isIncoming: false }));

            setShowings([...incomingWithFlag, ...outgoingWithFlag]);
        } catch (error) {
            console.error('Error fetching showings:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const getDaysInMonth = (date: Date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const daysInMonth = lastDay.getDate();
        const startingDay = firstDay.getDay();

        return { daysInMonth, startingDay };
    };

    const getShowingsForDate = (day: number) => {
        return showings.filter(showing => {
            const showingDate = new Date(showing.confirmedTime || showing.preferredTimes[0]);
            return showingDate.getDate() === day &&
                showingDate.getMonth() === currentDate.getMonth() &&
                showingDate.getFullYear() === currentDate.getFullYear();
        });
    };

    const navigateMonth = (direction: 'prev' | 'next') => {
        setCurrentDate(prev => {
            const newDate = new Date(prev);
            if (direction === 'prev') {
                newDate.setMonth(newDate.getMonth() - 1);
            } else {
                newDate.setMonth(newDate.getMonth() + 1);
            }
            return newDate;
        });
    };

    const { daysInMonth, startingDay } = getDaysInMonth(currentDate);
    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
    const emptyDays = Array.from({ length: startingDay }, (_, i) => i);

    const monthNames = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];

    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Approved': return 'bg-green-500';
            case 'Pending': return 'bg-gold-500';
            case 'Declined': return 'bg-red-500';
            case 'Completed': return 'bg-gray-500';
            default: return 'bg-gray-400';
        }
    };

    const selectedDateShowings = selectedDate
        ? getShowingsForDate(selectedDate.getDate())
        : [];

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <div className="mb-6">
                <h1 className="text-3xl font-serif font-bold text-navy-900">Showing Calendar</h1>
                <p className="text-gray-500 mt-1">View all your scheduled property viewings</p>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                {/* Calendar */}
                <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 p-6">
                    {/* Header */}
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-bold text-navy-900">
                            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
                        </h2>
                        <div className="flex gap-2">
                            <button
                                onClick={() => navigateMonth('prev')}
                                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            >
                                <ChevronLeft className="w-5 h-5 text-gray-600" />
                            </button>
                            <button
                                onClick={() => setCurrentDate(new Date())}
                                className="px-3 py-1 text-sm font-medium text-gold-600 hover:bg-gold-50 rounded-lg transition-colors"
                            >
                                Today
                            </button>
                            <button
                                onClick={() => navigateMonth('next')}
                                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            >
                                <ChevronRight className="w-5 h-5 text-gray-600" />
                            </button>
                        </div>
                    </div>

                    {/* Day Headers */}
                    <div className="grid grid-cols-7 gap-1 mb-2">
                        {dayNames.map(day => (
                            <div key={day} className="text-center text-sm font-medium text-gray-500 py-2">
                                {day}
                            </div>
                        ))}
                    </div>

                    {/* Calendar Grid */}
                    {isLoading ? (
                        <div className="flex justify-center py-12">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gold-500"></div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-7 gap-1">
                            {/* Empty cells for days before month starts */}
                            {emptyDays.map(i => (
                                <div key={`empty-${i}`} className="h-24 bg-gray-50 rounded-lg"></div>
                            ))}

                            {/* Days of month */}
                            {days.map(day => {
                                const dayShowings = getShowingsForDate(day);
                                const isToday =
                                    day === new Date().getDate() &&
                                    currentDate.getMonth() === new Date().getMonth() &&
                                    currentDate.getFullYear() === new Date().getFullYear();
                                const isSelected = selectedDate?.getDate() === day &&
                                    selectedDate?.getMonth() === currentDate.getMonth();

                                return (
                                    <button
                                        key={day}
                                        onClick={() => setSelectedDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), day))}
                                        className={`h-24 p-2 rounded-lg border transition-all text-left ${isSelected
                                            ? 'border-gold-500 bg-gold-50'
                                            : isToday
                                                ? 'border-navy-200 bg-navy-50'
                                                : 'border-transparent hover:bg-gray-50'
                                            }`}
                                    >
                                        <span className={`text-sm font-medium ${isToday ? 'text-navy-900' : 'text-gray-700'
                                            }`}>
                                            {day}
                                        </span>

                                        {/* Showing indicators */}
                                        <div className="mt-1 space-y-1">
                                            {dayShowings.slice(0, 2).map(showing => (
                                                <div
                                                    key={showing._id}
                                                    className={`text-xs px-1.5 py-0.5 rounded truncate ${showing.isIncoming
                                                        ? 'bg-blue-100 text-blue-700'
                                                        : 'bg-purple-100 text-purple-700'
                                                        }`}
                                                >
                                                    {new Date(showing.confirmedTime || showing.preferredTimes[0]).toLocaleTimeString('en-GH', { hour: 'numeric', minute: '2-digit' })}
                                                </div>
                                            ))}
                                            {dayShowings.length > 2 && (
                                                <div className="text-xs text-gray-500 px-1">
                                                    +{dayShowings.length - 2} more
                                                </div>
                                            )}
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    )}

                    {/* Legend */}
                    <div className="flex gap-6 mt-4 pt-4 border-t border-gray-100">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                            <div className="w-3 h-3 rounded bg-blue-100"></div>
                            Incoming (on my listings)
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                            <div className="w-3 h-3 rounded bg-purple-100"></div>
                            Outgoing (my requests)
                        </div>
                    </div>
                </div>

                {/* Selected Date Details */}
                <div className="bg-white rounded-xl border border-gray-100 p-6">
                    <h3 className="font-semibold text-navy-900 mb-4">
                        {selectedDate
                            ? selectedDate.toLocaleDateString('en-GH', { weekday: 'long', month: 'long', day: 'numeric' })
                            : 'Select a date'
                        }
                    </h3>

                    {selectedDate ? (
                        selectedDateShowings.length > 0 ? (
                            <div className="space-y-4">
                                {selectedDateShowings.map(showing => (
                                    <div key={showing._id} className="p-4 bg-gray-50 rounded-lg">
                                        <div className="flex items-start justify-between mb-2">
                                            <span className={`px-2 py-0.5 rounded text-xs font-medium ${showing.isIncoming
                                                ? 'bg-blue-100 text-blue-700'
                                                : 'bg-purple-100 text-purple-700'
                                                }`}>
                                                {showing.isIncoming ? 'Incoming' : 'Outgoing'}
                                            </span>
                                            <span className={`w-2 h-2 rounded-full ${getStatusColor(showing.status)}`}></span>
                                        </div>

                                        <h4 className="font-medium text-navy-900 mb-1 line-clamp-1">
                                            {showing.listing.title}
                                        </h4>

                                        <div className="text-sm text-gray-500 space-y-1">
                                            <div className="flex items-center gap-1">
                                                <Clock className="w-3 h-3" />
                                                {new Date(showing.confirmedTime || showing.preferredTimes[0]).toLocaleTimeString('en-GH', {
                                                    hour: 'numeric',
                                                    minute: '2-digit'
                                                })}
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <MapPin className="w-3 h-3" />
                                                {showing.listing.town}, {showing.listing.district}
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <User className="w-3 h-3" />
                                                {showing.requestedBy.name}
                                            </div>
                                        </div>

                                        <div className="mt-3 pt-3 border-t border-gray-200">
                                            <Link
                                                to={`/listings/${showing.listing._id}`}
                                                className="text-sm text-gold-600 hover:text-gold-700 font-medium"
                                            >
                                                View Listing →
                                            </Link>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8 text-gray-500">
                                <Clock className="w-10 h-10 mx-auto mb-2 text-gray-300" />
                                <p>No showings scheduled</p>
                            </div>
                        )
                    ) : (
                        <div className="text-center py-8 text-gray-500">
                            <p>Click on a date to see scheduled showings</p>
                        </div>
                    )}

                    <div className="mt-6 pt-4 border-t border-gray-100">
                        <Link
                            to="/showings"
                            className="block text-center py-2 text-sm font-medium text-navy-700 hover:text-navy-900"
                        >
                            View All Showings →
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
