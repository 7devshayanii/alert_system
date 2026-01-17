// Initialize deadlines from localStorage
let deadlines = JSON.parse(localStorage.getItem('deadlines')) || [];

// Set minimum date to today
document.getElementById('deadlineDate').min = new Date().toISOString().split('T')[0];

// Add new deadline
function addDeadline() {
    const title = document.getElementById('deadlineTitle').value.trim();
    const date = document.getElementById('deadlineDate').value;

    if (!title || !date) {
        alert('Please fill in both title and date');
        return;
    }

    const deadline = {
        id: Date.now(),
        title: title,
        date: date
    };

    deadlines.push(deadline);
    saveDeadlines();
    renderDeadlines();

    // Clear form
    document.getElementById('deadlineTitle').value = '';
    document.getElementById('deadlineDate').value = '';
}

// Calculate days remaining
function calculateDaysRemaining(deadlineDate) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const deadline = new Date(deadlineDate);
    deadline.setHours(0, 0, 0, 0);

    const timeDiff = deadline - today;
    const daysRemaining = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));

    return daysRemaining;
}

// Get priority based on days remaining
function getPriority(days) {
    if (days < 0) return 'expired';
    if (days <= 3) return 'urgent';
    if (days <= 7) return 'upcoming';
    return 'normal';
}

// Get priority label text
function getPriorityLabel(priority) {
    const labels = {
        expired: 'Expired',
        urgent: 'Urgent',
        upcoming: 'Upcoming',
        normal: 'Normal'
    };
    return labels[priority];
}

// Delete deadline
function deleteDeadline(id) {
    deadlines = deadlines.filter(d => d.id !== id);
    saveDeadlines();
    renderDeadlines();
}

// Save to localStorage
function saveDeadlines() {
    localStorage.setItem('deadlines', JSON.stringify(deadlines));
}

// Render all deadlines
function renderDeadlines() {
    const container = document.getElementById('deadlinesList');

    if (deadlines.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <svg fill="#999" viewBox="0 0 24 24">
                    <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z"/>
                </svg>
                <p>No deadlines yet. Add your first deadline above!</p>
            </div>
        `;
        return;
    }

    // Sort by date (earliest first)
    const sortedDeadlines = [...deadlines].sort((a, b) =>
        new Date(a.date) - new Date(b.date)
    );

    container.innerHTML = sortedDeadlines.map(deadline => {
        const days = calculateDaysRemaining(deadline.date);
        const priority = getPriority(days);
        const priorityLabel = getPriorityLabel(priority);

        let daysText;
        if (days < 0) {
            daysText = `Expired ${Math.abs(days)} day${Math.abs(days) !== 1 ? 's' : ''} ago`;
        } else if (days === 0) {
            daysText = 'Today!';
        } else if (days === 1) {
            daysText = 'Tomorrow!';
        } else {
            daysText = `${days} days remaining`;
        }

        const formattedDate = new Date(deadline.date).toLocaleDateString('en-US', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });

        return `
            <div class="deadline-item">
                <div class="deadline-info">
                    <div class="deadline-title">${deadline.title}</div>
                    <div class="deadline-date">📅 ${formattedDate}</div>
                    <div class="deadline-days">⏰ ${daysText}</div>
                    <span class="priority-badge ${priority}">${priorityLabel}</span>
                </div>
                <button class="delete-btn" onclick="deleteDeadline(${deadline.id})">Delete</button>
            </div>
        `;
    }).join('');
}

// Initial render
renderDeadlines();