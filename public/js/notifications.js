// ==================== NOTIFICATION CLASS ====================

class Notification {
    constructor(id, title, message, type, priority, subject, date, time, read = false) {
        this.id = id;
        this.title = title;
        this.message = message;
        this.type = type;
        this.priority = priority;
        this.subject = subject;
        this.date = date;
        this.time = time;
        this.read = read;
    }

    markAsRead() {
        this.read = true;
    }

    getIconClass() {
        const icons = {
            deadline: 'ph ph-alarm',
            exam: 'ph ph-graduation-cap',
            reminder: 'ph ph-bell-ringing'
        };
        return icons[this.type] || 'ph ph-info';
    }

    getFormattedDate() {
        return new Date(this.date).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    }

    getTimeLeft() {
        const now = new Date();
        const target = new Date(this.date);
        const diff = Math.ceil((target - now) / (1000 * 60 * 60 * 24));

        if (diff < 0) return 'Overdue';
        if (diff === 0) return 'Today';
        if (diff === 1) return 'Tomorrow';
        return `${diff} days left`;
    }

    renderHTML() {
        return `
            <div class="notification-card ${this.read ? 'read' : 'unread'}">
                <div class="notification-icon">
                    <i class="${this.getIconClass()}"></i>
                </div>

                <div class="notification-content">
                    <h3>${this.title}</h3>
                    <p>${this.message}</p>

                    <div class="notification-meta">
                        <span><i class="ph ph-book"></i> ${this.subject}</span>
                        <span><i class="ph ph-calendar"></i> ${this.getFormattedDate()} • ${this.time}</span>
                        <span><i class="ph ph-clock"></i> ${this.getTimeLeft()}</span>
                    </div>
                </div>

                <div class="notification-actions">
                    ${!this.read ? `
                        <button onclick="notificationManager.markNotificationAsRead(${this.id})">
                            <i class="ph ph-check"></i>
                        </button>
                    ` : ''}

                    <button onclick="notificationManager.deleteNotification(${this.id})">
                        <i class="ph ph-trash"></i>
                    </button>
                </div>
            </div>
        `;
    }
}

// ==================== MANAGER ====================

class NotificationManager {
    constructor() {
        this.notifications = [];
        this.container = document.getElementById('notificationsContainer');
    }

    async loadNotifications() {
        const saved = localStorage.getItem('deadlineBuddyNotifications');

        if (saved) {
            this.notifications = JSON.parse(saved).map(n =>
                new Notification(
                    n.id, n.title, n.message, n.type,
                    n.priority, n.subject, n.date, n.time, n.read
                )
            );
        } else {
            this.notifications = [];
            localStorage.setItem('deadlineBuddyNotifications', JSON.stringify([]));
        }

        this.render();
    }

    save() {
        localStorage.setItem(
            'deadlineBuddyNotifications',
            JSON.stringify(this.notifications)
        );
    }

    render() {
        if (!this.notifications.length) {
            this.container.innerHTML =
                `<p class="no-notifications">No notifications available</p>`;
            return;
        }

        this.container.innerHTML =
            this.notifications.map(n => n.renderHTML()).join('');
    }

    markNotificationAsRead(id) {
        const notif = this.notifications.find(n => n.id === id);
        if (notif) {
            notif.markAsRead();
            this.save();
            this.render();
        }
    }

    deleteNotification(id) {
        if (!confirm('Delete this notification?')) return;
        this.notifications = this.notifications.filter(n => n.id !== id);
        this.save();
        this.render();
    }

    clearAll() {
        if (!confirm('Clear all notifications?')) return;
        this.notifications = [];
        this.save();
        this.render();
    }
}

// ==================== INIT ====================

const notificationManager = new NotificationManager();

document.addEventListener('DOMContentLoaded', () => {
    notificationManager.loadNotifications();

    // Clear All
    document.getElementById('clearAll')?.addEventListener('click', () => {
        notificationManager.clearAll();
    });

    // Enable / Disable Notifications Toggle
    const toggle = document.getElementById('notificationToggle');
    const container = document.getElementById('notificationsContainer');

    const enabled = JSON.parse(localStorage.getItem('notificationsEnabled'));
    if (enabled === false) {
        toggle.checked = false;
        container.classList.add('disabled');
    }

    toggle.addEventListener('change', () => {
        localStorage.setItem('notificationsEnabled', toggle.checked);
        container.classList.toggle('disabled', !toggle.checked);
    });
});
