// DOM Elements
const modal = document.getElementById('modal');
const addNewBtn = document.getElementById('addNewBtn');
const closeModal = document.getElementById('closeModal');
const cancelBtn = document.getElementById('cancelBtn');
const taskForm = document.getElementById('taskForm');
const taskGrid = document.getElementById('taskGrid');
const emptyState = document.getElementById('emptyState');
const searchInput = document.getElementById('searchInput');
const tabs = document.querySelectorAll('.tab');
const currentDateEl = document.getElementById('currentDate');

// State
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentTab = 'active';
let colorIndex = 0;
const colors = ['blue', 'purple', 'yellow', 'pink', 'green'];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    setCurrentDate();
    renderTasks();
});

// Set current date
function setCurrentDate() {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const date = new Date();
    const day = date.getDate();
    const month = months[date.getMonth()];
    const year = date.getFullYear();

    // Get ordinal suffix
    const suffix = (day) => {
        if (day > 3 && day < 21) return 'th';
        switch (day % 10) {
            case 1: return 'st';
            case 2: return 'nd';
            case 3: return 'rd';
            default: return 'th';
        }
    };

    currentDateEl.textContent = `${day}${suffix(day)} ${month}, ${year}`;
}

// Modal Controls
addNewBtn.addEventListener('click', openModal);
closeModal.addEventListener('click', closeModalHandler);
cancelBtn.addEventListener('click', closeModalHandler);

modal.addEventListener('click', (e) => {
    if (e.target === modal) {
        closeModalHandler();
    }
});

function openModal() {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModalHandler() {
    modal.classList.remove('active');
    document.body.style.overflow = 'auto';
    taskForm.reset();
}

// Form Submission
taskForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const taskName = document.getElementById('taskName').value.trim();
    const taskDescription = document.getElementById('taskDescription').value.trim();
    const dueDate = document.getElementById('dueDate').value;
    const dueTime = document.getElementById('dueTime').value;

    if (!taskName) return;

    // Create task object
    const task = {
        id: Date.now(),
        title: taskName,
        description: taskDescription,
        date: dueDate,
        time: dueTime,
        color: colors[colorIndex],
        completed: false,
        createdAt: new Date().toISOString()
    };

    // Cycle through colors
    colorIndex = (colorIndex + 1) % colors.length;

    // Add task
    tasks.push(task);
    saveTasks();
    renderTasks();
    closeModalHandler();
});

// Tab Switching
tabs.forEach(tab => {
    tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        currentTab = tab.dataset.tab;
        renderTasks();
    });
});

// Search
searchInput.addEventListener('input', (e) => {
    renderTasks(e.target.value.toLowerCase());
});

// Render Tasks
function renderTasks(searchQuery = '') {
    taskGrid.innerHTML = '';

    // Filter tasks based on tab and search
    let filteredTasks = tasks.filter(task => {
        const matchesTab = currentTab === 'active' ? !task.completed : task.completed;
        const matchesSearch = searchQuery === '' ||
            task.title.toLowerCase().includes(searchQuery) ||
            (task.description && task.description.toLowerCase().includes(searchQuery));

        return matchesTab && matchesSearch;
    });

    // Show/hide empty state
    if (filteredTasks.length === 0) {
        emptyState.classList.add('visible');
        return;
    } else {
        emptyState.classList.remove('visible');
    }

    // Render task cards
    filteredTasks.forEach(task => {
        const card = createTaskCard(task);
        taskGrid.appendChild(card);
    });
}

// Create Task Card
function createTaskCard(task) {
    const card = document.createElement('div');
    card.className = `task-card color-${task.color} ${task.completed ? 'completed' : ''}`;
    card.dataset.id = task.id;

    // Format time display
    const timeDisplay = formatTime(task.time, task.date);

    card.innerHTML = `
        <div class="task-header">
            <div class="checkbox-wrapper">
                <div class="checkbox" onclick="toggleTask(${task.id})"></div>
                <div>
                    <div class="task-title">${escapeHtml(task.title)}</div>
                    ${task.description ? `<div class="task-description">${escapeHtml(task.description)}</div>` : ''}
                </div>
            </div>
            <button class="menu-btn" onclick="deleteTask(${task.id})" title="Delete">×</button>
        </div>
        ${timeDisplay ? `<div class="task-time">${timeDisplay}</div>` : ''}
    `;

    return card;
}

// Format Time
function formatTime(time, date) {
    if (!time) return '';

    // Convert 24h to 12h format
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;

    return `${hour12}:${minutes} ${ampm} - ${hour12 + (hour >= 12 ? 0 : 0) + 2}:${minutes} ${ampm}`;
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Toggle Task Completion
function toggleTask(id) {
    tasks = tasks.map(task =>
        task.id === id ? { ...task, completed: !task.completed } : task
    );
    saveTasks();
    renderTasks(searchInput.value.toLowerCase());
}

// Delete Task
function deleteTask(id) {
    if (confirm('Are you sure you want to delete this task?')) {
        tasks = tasks.filter(task => task.id !== id);
        saveTasks();
        renderTasks(searchInput.value.toLowerCase());
    }
}

// Save to localStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // ESC to close modal
    if (e.key === 'Escape' && modal.classList.contains('active')) {
        closeModalHandler();
    }

    // Ctrl/Cmd + K to open modal
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        openModal();
    }
});
