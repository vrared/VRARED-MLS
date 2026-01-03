/**
 * Smart Reminders Utility
 * Automatically generates follow-up reminders based on client activity
 */

interface Client {
    _id: string;
    name: string;
    lastContact?: string;
    nextFollowUp?: string;
    status: string;
    timeline?: string;
}

export interface Reminder {
    id: string;
    clientId: string;
    clientName: string;
    type: 'overdue' | 'due_soon' | 'suggested';
    priority: 'high' | 'medium' | 'low';
    message: string;
    dueDate?: string;
    daysSince?: number;
    action: string;
}

/**
 * Generate reminders for all clients
 */
export function generateReminders(clients: Client[]): Reminder[] {
    const reminders: Reminder[] = [];
    const now = new Date();

    clients.forEach(client => {
        // Skip inactive or closed clients
        if (client.status === 'Inactive' || client.status === 'Closed' || client.status === 'Lost') {
            return;
        }

        // Check for overdue follow-ups
        if (client.nextFollowUp) {
            const followUpDate = new Date(client.nextFollowUp);
            const daysOverdue = Math.floor((now.getTime() - followUpDate.getTime()) / (1000 * 60 * 60 * 24));

            if (daysOverdue > 0) {
                reminders.push({
                    id: `overdue-${client._id}`,
                    clientId: client._id,
                    clientName: client.name,
                    type: 'overdue',
                    priority: daysOverdue > 7 ? 'high' : daysOverdue > 3 ? 'medium' : 'low',
                    message: `Follow-up was due ${daysOverdue} day${daysOverdue > 1 ? 's' : ''} ago`,
                    dueDate: client.nextFollowUp,
                    daysSince: daysOverdue,
                    action: 'Contact immediately'
                });
            } else if (daysOverdue > -3) {
                // Due within 3 days
                reminders.push({
                    id: `due-soon-${client._id}`,
                    clientId: client._id,
                    clientName: client.name,
                    type: 'due_soon',
                    priority: 'medium',
                    message: `Follow-up due ${Math.abs(daysOverdue) === 0 ? 'today' : `in ${Math.abs(daysOverdue)} day${Math.abs(daysOverdue) > 1 ? 's' : ''}`}`,
                    dueDate: client.nextFollowUp,
                    action: 'Prepare for follow-up'
                });
            }
        }

        // Auto-suggest follow-ups based on last contact
        if (client.lastContact) {
            const daysSinceContact = Math.floor(
                (now.getTime() - new Date(client.lastContact).getTime()) / (1000 * 60 * 60 * 24)
            );

            // Different thresholds based on status and timeline
            let threshold = 14; // Default 2 weeks

            if (client.status === 'Active' || client.status === 'Under Contract') {
                threshold = 3; // 3 days for active clients
            } else if (client.status === 'Qualified') {
                threshold = 7; // 1 week for qualified
            } else if (client.timeline === 'ASAP' || client.timeline === '1-3 Months') {
                threshold = 5; // 5 days for urgent timelines
            }

            if (daysSinceContact >= threshold && !client.nextFollowUp) {
                reminders.push({
                    id: `suggested-${client._id}`,
                    clientId: client._id,
                    clientName: client.name,
                    type: 'suggested',
                    priority: daysSinceContact > threshold * 2 ? 'high' : 'medium',
                    message: `No contact in ${daysSinceContact} days`,
                    daysSince: daysSinceContact,
                    action: 'Schedule follow-up'
                });
            }
        } else if (client.status === 'New Lead') {
            // New leads never contacted
            reminders.push({
                id: `new-${client._id}`,
                clientId: client._id,
                clientName: client.name,
                type: 'suggested',
                priority: 'high',
                message: 'New lead - not yet contacted',
                action: 'Make first contact'
            });
        }
    });

    // Sort by priority and date
    return reminders.sort((a, b) => {
        const priorityOrder = { high: 0, medium: 1, low: 2 };
        if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
            return priorityOrder[a.priority] - priorityOrder[b.priority];
        }
        // Then by days overdue/since contact
        return (b.daysSince || 0) - (a.daysSince || 0);
    });
}

/**
 * Get reminder counts by priority
 */
export function getReminderCounts(reminders: Reminder[]) {
    return {
        total: reminders.length,
        overdue: reminders.filter(r => r.type === 'overdue').length,
        dueSoon: reminders.filter(r => r.type === 'due_soon').length,
        suggested: reminders.filter(r => r.type === 'suggested').length,
        high: reminders.filter(r => r.priority === 'high').length,
        medium: reminders.filter(r => r.priority === 'medium').length,
        low: reminders.filter(r => r.priority === 'low').length
    };
}

/**
 * Snooze a reminder
 */
export function snoozeReminder(clientId: string, days: number): string {
    const snoozeUntil = new Date();
    snoozeUntil.setDate(snoozeUntil.getDate() + days);

    // Store in localStorage
    const snoozed = JSON.parse(localStorage.getItem('snoozed-reminders') || '{}');
    snoozed[clientId] = snoozeUntil.toISOString();
    localStorage.setItem('snoozed-reminders', JSON.stringify(snoozed));

    return snoozeUntil.toISOString();
}

/**
 * Check if a reminder is snoozed
 */
export function isReminderSnoozed(clientId: string): boolean {
    const snoozed = JSON.parse(localStorage.getItem('snoozed-reminders') || '{}');
    const snoozeUntil = snoozed[clientId];

    if (!snoozeUntil) return false;

    return new Date(snoozeUntil) > new Date();
}

/**
 * Filter out snoozed reminders
 */
export function filterSnoozedReminders(reminders: Reminder[]): Reminder[] {
    return reminders.filter(r => !isReminderSnoozed(r.clientId));
}
