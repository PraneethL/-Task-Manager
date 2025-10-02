class TaskManager {
    constructor() {
        this.tasks = this.loadTasks();
        this.currentView = 'grid';
        this.theme = this.loadTheme();
        this.init();
    }

    init() {
        this.initializeSampleData();
        this.applyTheme();
        this.bindEvents();
        this.renderTasks();
        this.updateProgress();
        this.updateAssigneeFilter();
        this.updateDashboard();
        this.updateAnalytics();
        this.setMinDate();
    }

    initializeSampleData() {
        // Add sample data if no tasks exist
        if (this.tasks.length === 0) {
            const sampleTasks = [
                {
                    id: "1696234567890",
                    assigneeName: "John Smith",
                    description: "Complete project documentation and submit for review",
                    deadline: "2024-12-05",
                    priority: "high",
                    category: "Work",
                    completed: false,
                    createdAt: "2024-10-02T10:30:00.000Z",
                    notes: "Include all technical specifications and user guide"
                },
                {
                    id: "1696234567891",
                    assigneeName: "Sarah Johnson",
                    description: "Design mockups for the new homepage layout",
                    deadline: "2024-11-03",
                    priority: "medium",
                    category: "Design",
                    completed: true,
                    createdAt: "2024-10-01T14:15:00.000Z",
                    completedAt: "2024-10-02T09:20:00.000Z",
                    notes: "Focus on mobile-first approach"
                },
                {
                    id: "1696234567892",
                    assigneeName: "Mike Davis",
                    description: "Update database schema and migrate existing data",
                    deadline: "2024-11-07",
                    priority: "high",
                    category: "Development",
                    completed: false,
                    createdAt: "2024-10-02T08:00:00.000Z",
                    notes: "Backup database before migration"
                }
            ];
            
            this.tasks = sampleTasks;
            this.saveTasks();
        }
    }

    bindEvents() {
        // Form submission
        document.getElementById('taskForm').addEventListener('submit', (e) => this.addTask(e));
        
        // Filters
        document.getElementById('assigneeFilter').addEventListener('change', () => this.renderTasks());
        document.getElementById('statusFilter').addEventListener('change', () => this.renderTasks());
        document.getElementById('priorityFilter').addEventListener('change', () => this.renderTasks());
        document.getElementById('categoryFilter').addEventListener('change', () => this.renderTasks());
        document.getElementById('taskSearch').addEventListener('input', () => this.renderTasks());
        document.getElementById('assigneeSearch').addEventListener('input', () => this.renderAssigneeList());
        
        // Theme toggle
        document.getElementById('themeToggle').addEventListener('click', () => this.toggleTheme());
        
        // View toggle
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.toggleView(e.target.dataset.view));
        });
        
        // Collapse toggle
        document.getElementById('collapseAddTask').addEventListener('click', () => this.toggleAddTaskSection());

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboardShortcuts(e));
    }

    handleKeyboardShortcuts(e) {
        // Ctrl/Cmd + N: Focus on new task form
        if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
            e.preventDefault();
            document.getElementById('assigneeName').focus();
        }
        
        // Ctrl/Cmd + F: Focus on search
        if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
            e.preventDefault();
            document.getElementById('taskSearch').focus();
        }
        
        // Escape: Close modal
        if (e.key === 'Escape') {
            this.closeTaskModal();
        }
    }

    toggleTheme() {
        this.theme = this.theme === 'light' ? 'dark' : 'light';
        this.applyTheme();
        this.saveTheme();
        
        // Update icon
        const icon = document.querySelector('#themeToggle i');
        icon.className = this.theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }

    applyTheme() {
        document.documentElement.setAttribute('data-theme', this.theme);
        const icon = document.querySelector('#themeToggle i');
        icon.className = this.theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }

    toggleView(view) {
        this.currentView = view;
        document.querySelectorAll('.view-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-view="${view}"]`).classList.add('active');
        
        const container = document.getElementById('tasksContainer');
        container.className = `tasks-container ${view}-view`;
    }

    toggleAddTaskSection() {
        const section = document.querySelector('.add-task-section .task-form');
        const icon = document.querySelector('#collapseAddTask i');
        
        if (section.style.display === 'none') {
            section.style.display = 'flex';
            icon.className = 'fas fa-chevron-up';
        } else {
            section.style.display = 'none';
            icon.className = 'fas fa-chevron-down';
        }
    }

    setMinDate() {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('taskDeadline').setAttribute('min', today);
    }

    addTask(e) {
        e.preventDefault();
        
        const task = {
            id: Date.now().toString(),
            assigneeName: document.getElementById('assigneeName').value.trim(),
            description: document.getElementById('taskDescription').value.trim(),
            deadline: document.getElementById('taskDeadline').value,
            priority: document.getElementById('taskPriority').value,
            category: document.getElementById('taskCategory').value,
            notes: document.getElementById('taskNotes').value.trim(),
            completed: false,
            createdAt: new Date().toISOString()
        };

        // Add animation class
        const submitBtn = e.target.querySelector('.submit-btn');
        submitBtn.classList.add('loading');
        
        setTimeout(() => {
            this.tasks.push(task);
            this.saveTasks();
            this.renderTasks();
            this.updateProgress();
            this.updateAssigneeFilter();
            this.updateDashboard();
            this.updateAnalytics();
            e.target.reset();
            
            submitBtn.classList.remove('loading');
            this.showNotification('Task added successfully!', 'success');
        }, 300);
    }

    completeTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (!task) return;

        task.completed = !task.completed;
        task.completedAt = task.completed ? new Date().toISOString() : null;

        this.saveTasks();
        this.renderTasks();
        this.updateProgress();
        this.updateDashboard();
        this.updateAnalytics();
        
        const message = task.completed ? 'Task marked as completed!' : 'Task marked as pending!';
        this.showNotification(message, task.completed ? 'success' : 'info');
    }

    deleteTask(id) {
        if (!confirm('Are you sure you want to delete this task?')) return;

        this.tasks = this.tasks.filter(t => t.id !== id);
        this.saveTasks();
        this.renderTasks();
        this.updateProgress();
        this.updateAssigneeFilter();
        this.updateDashboard();
        this.updateAnalytics();
        
        this.showNotification('Task deleted successfully!', 'error');
    }

    editTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (!task) return;

        // Populate form with existing data
        document.getElementById('assigneeName').value = task.assigneeName;
        document.getElementById('taskDescription').value = task.description;
        document.getElementById('taskDeadline').value = task.deadline;
        document.getElementById('taskPriority').value = task.priority;
        document.getElementById('taskCategory').value = task.category;
        document.getElementById('taskNotes').value = task.notes || '';

        // Delete the task (it will be re-added when form is submitted)
        this.deleteTask(id);
        
        // Focus on form
        document.getElementById('assigneeName').focus();
        
        // Show notification
        this.showNotification('Task loaded for editing', 'info');
    }

    viewTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (!task) return;

        const modalBody = document.getElementById('taskModalBody');
        const statusClass = task.completed ? 'completed' : (this.isOverdue(task) ? 'overdue' : 'pending');
        
        modalBody.innerHTML = `
            <div class="task-detail">
                <div class="task-detail-header">
                    <div class="task-badges">
                        <span class="priority-badge ${task.priority}">${task.priority.toUpperCase()}</span>
                        <span class="category-badge">${task.category}</span>
                        <span class="status-badge ${statusClass}">${task.completed ? 'Completed' : (this.isOverdue(task) ? 'Overdue' : 'Pending')}</span>
                    </div>
                </div>
                
                <div class="detail-section">
                    <h4><i class="fas fa-user"></i> Assignee</h4>
                    <p>${task.assigneeName}</p>
                </div>
                
                <div class="detail-section">
                    <h4><i class="fas fa-align-left"></i> Description</h4>
                    <p>${task.description}</p>
                </div>
                
                ${task.notes ? `
                <div class="detail-section">
                    <h4><i class="fas fa-sticky-note"></i> Notes</h4>
                    <p>${task.notes}</p>
                </div>
                ` : ''}
                
                <div class="detail-section">
                    <h4><i class="fas fa-calendar"></i> Timeline</h4>
                    <div class="timeline-item">
                        <strong>Created:</strong> ${this.formatDateTime(task.createdAt)}
                    </div>
                    <div class="timeline-item">
                        <strong>Due:</strong> ${this.formatDeadline(task.deadline)} - ${this.getDeadlineStatus(task)}
                    </div>
                    ${task.completedAt ? `
                    <div class="timeline-item">
                        <strong>Completed:</strong> ${this.formatDateTime(task.completedAt)}
                    </div>
                    ` : ''}
                </div>
                
                <div class="task-detail-actions">
                    <button class="btn ${task.completed ? 'btn-pending' : 'btn-complete'}" onclick="taskManager.completeTask('${task.id}'); taskManager.closeTaskModal();">
                        <i class="fas ${task.completed ? 'fa-undo' : 'fa-check'}"></i>
                        ${task.completed ? 'Mark Pending' : 'Complete'}
                    </button>
                    <button class="btn btn-edit" onclick="taskManager.editTask('${task.id}'); taskManager.closeTaskModal();">
                        <i class="fas fa-edit"></i>
                        Edit
                    </button>
                    <button class="btn btn-delete" onclick="taskManager.deleteTask('${task.id}'); taskManager.closeTaskModal();">
                        <i class="fas fa-trash"></i>
                        Delete
                    </button>
                </div>
            </div>
        `;

        document.getElementById('taskModal').classList.remove('hidden');
    }

    closeTaskModal() {
        document.getElementById('taskModal').classList.add('hidden');
    }

    renderTasks() {
        const container = document.getElementById('tasksContainer');
        const assigneeFilter = document.getElementById('assigneeFilter').value;
        const statusFilter = document.getElementById('statusFilter').value;
        const priorityFilter = document.getElementById('priorityFilter').value;
        const categoryFilter = document.getElementById('categoryFilter').value;
        const searchQuery = document.getElementById('taskSearch').value.toLowerCase();

        let filteredTasks = this.tasks;

        // Apply filters
        if (assigneeFilter !== 'all') {
            filteredTasks = filteredTasks.filter(t => t.assigneeName === assigneeFilter);
        }
        
        if (statusFilter !== 'all') {
            filteredTasks = filteredTasks.filter(task => {
                switch (statusFilter) {
                    case 'completed': return task.completed;
                    case 'pending': return !task.completed && !this.isOverdue(task);
                    case 'overdue': return !task.completed && this.isOverdue(task);
                }
            });
        }
        
        if (priorityFilter !== 'all') {
            filteredTasks = filteredTasks.filter(t => t.priority === priorityFilter);
        }
        
        if (categoryFilter !== 'all') {
            filteredTasks = filteredTasks.filter(t => t.category === categoryFilter);
        }

        if (searchQuery) {
            filteredTasks = filteredTasks.filter(t =>
                t.description.toLowerCase().includes(searchQuery) || 
                t.assigneeName.toLowerCase().includes(searchQuery) ||
                t.notes?.toLowerCase().includes(searchQuery)
            );
        }

        // Sort tasks: overdue first, then by deadline
        filteredTasks.sort((a, b) => {
            const aOverdue = this.isOverdue(a);
            const bOverdue = this.isOverdue(b);
            
            if (aOverdue && !bOverdue) return -1;
            if (!aOverdue && bOverdue) return 1;
            
            return new Date(a.deadline) - new Date(b.deadline);
        });

        if (filteredTasks.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-inbox"></i>
                    <h3>No tasks found</h3>
                    <p>Try adjusting your filters or create a new task.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = filteredTasks.map(task => this.createTaskCard(task)).join('');
    }

    createTaskCard(task) {
        const isOverdue = this.isOverdue(task);
        const isDueSoon = this.isDueSoon(task);

        let cardClasses = ['task-card'];
        
        if (task.completed) cardClasses.push('completed');
        else if (isOverdue) cardClasses.push('overdue');
        else if (isDueSoon) cardClasses.push('due-soon');
        
        cardClasses.push(`priority-${task.priority}`);

        const deadlineText = this.formatDeadline(task.deadline);
        const deadlineStatus = this.getDeadlineStatus(task);
        
        return `
            <div class="${cardClasses.join(' ')}" onclick="taskManager.viewTask('${task.id}')">
                <div class="task-header">
                    <div class="assignee-name">${task.assigneeName}</div>
                    <div class="task-badges">
                        <span class="priority-badge ${task.priority}">${task.priority.toUpperCase()}</span>
                        <span class="category-badge">${task.category}</span>
                    </div>
                </div>
                
                <div class="task-description ${task.completed ? 'completed' : ''}">
                    ${task.description}
                </div>
                
                ${task.notes ? `
                <div class="task-notes">
                    <i class="fas fa-sticky-note"></i>
                    ${task.notes.length > 50 ? task.notes.substring(0, 50) + '...' : task.notes}
                </div>
                ` : ''}
                
                <div class="task-meta">
                    <div class="task-deadline ${isOverdue ? 'overdue' : isDueSoon ? 'due-soon' : ''}">
                        <i class="fas fa-calendar-alt"></i>
                        <span>${deadlineText} - ${deadlineStatus}</span>
                    </div>
                </div>
                
                <div class="task-actions" onclick="event.stopPropagation()">
                    <button class="btn ${task.completed ? 'btn-pending' : 'btn-complete'}" 
                            onclick="taskManager.completeTask('${task.id}')" 
                            title="${task.completed ? 'Mark as pending' : 'Mark as completed'}">
                        <i class="fas ${task.completed ? 'fa-undo' : 'fa-check'}"></i>
                    </button>
                    <button class="btn btn-edit" 
                            onclick="taskManager.editTask('${task.id}')"
                            title="Edit task">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-delete" 
                            onclick="taskManager.deleteTask('${task.id}')"
                            title="Delete task">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    }

    updateProgress() {
        const totalTasks = this.tasks.length;
        const completedTasks = this.tasks.filter(t => t.completed).length;
        const progress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

        const progressBar = document.getElementById('overallProgress');
        const progressText = document.getElementById('progressText');

        progressBar.style.width = `${progress}%`;
        progressText.textContent = `${Math.round(progress)}% Complete (${completedTasks}/${totalTasks})`;
    }

    updateAssigneeFilter() {
        const select = document.getElementById('assigneeFilter');
        const assignees = [...new Set(this.tasks.map(t => t.assigneeName))];
        const currentValue = select.value;

        select.innerHTML = '<option value="all">All Assignees</option>';
        assignees.forEach(name => {
            select.innerHTML += `<option value="${name}">${name}</option>`;
        });

        if (assignees.includes(currentValue)) {
            select.value = currentValue;
        }
    }

    updateDashboard() {
        const totalAssignees = new Set(this.tasks.map(t => t.assigneeName)).size;
        const totalTasks = this.tasks.length;
        const completedTasks = this.tasks.filter(t => t.completed).length;
        const overdueTasks = this.tasks.filter(t => !t.completed && this.isOverdue(t)).length;

        document.getElementById('totalAssignees').textContent = totalAssignees;
        document.getElementById('totalTasks').textContent = totalTasks;
        document.getElementById('completedTasks').textContent = completedTasks;
        document.getElementById('overdueTasks').textContent = overdueTasks;

        this.renderAssigneeList();
    }

    updateAnalytics() {
        // Calculate completion trend (mock calculation)
        const recentTasks = this.tasks.filter(t => {
            const taskDate = new Date(t.createdAt);
            const weekAgo = new Date();
            weekAgo.setDate(weekAgo.getDate() - 7);
            return taskDate >= weekAgo;
        });
        
        const completionRate = recentTasks.length > 0 ? 
            (recentTasks.filter(t => t.completed).length / recentTasks.length) * 100 : 0;
        
        document.getElementById('completionTrend').textContent = `↗ ${Math.round(completionRate)}%`;
        
        // Average completion time
        const completedTasks = this.tasks.filter(t => t.completed && t.completedAt);
        if (completedTasks.length > 0) {
            const avgTime = completedTasks.reduce((sum, task) => {
                const created = new Date(task.createdAt);
                const completed = new Date(task.completedAt);
                const days = (completed - created) / (1000 * 60 * 60 * 24);
                return sum + days;
            }, 0) / completedTasks.length;
            
            document.getElementById('avgCompletionTime').textContent = `${avgTime.toFixed(1)} days`;
        }
        
        // Top performer
        const assigneeStats = this.getAssigneeStats();
        if (assigneeStats.length > 0) {
            document.getElementById('topPerformer').textContent = assigneeStats[0].name;
        }
        
        // Priority breakdown
        const priorityBreakdown = document.getElementById('priorityBreakdown');
        const priorities = ['high', 'medium', 'low'];
        const priorityCounts = priorities.map(priority => {
            const count = this.tasks.filter(t => t.priority === priority).length;
            return { priority, count };
        });
        
        priorityBreakdown.innerHTML = priorityCounts.map(item => `
            <div class="priority-item">
                <span class="priority-badge ${item.priority}">${item.priority.toUpperCase()}</span>
                <span class="priority-count">${item.count}</span>
            </div>
        `).join('');
    }

    renderAssigneeList() {
        const list = document.getElementById('assigneeList');
        const searchQuery = document.getElementById('assigneeSearch').value.toLowerCase();

        let assigneeStats = this.getAssigneeStats();

        if (searchQuery) {
            assigneeStats = assigneeStats.filter(a => 
                a.name.toLowerCase().includes(searchQuery)
            );
        }

        if (assigneeStats.length === 0) {
            list.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-users"></i>
                    <h3>No assignees found</h3>
                    <p>No assignee data available matching your search.</p>
                </div>
            `;
            return;
        }

        list.innerHTML = assigneeStats.map(assignee => `
            <div class="assignee-card">
                <div class="assignee-header">
                    <div class="assignee-name-title">${assignee.name}</div>
                    <div class="completion-rate">${Math.round(assignee.completionRate)}%</div>
                </div>
                <div class="assignee-progress">
                    <div class="assignee-progress-bar">
                        <div class="assignee-progress-fill" style="width: ${assignee.completionRate}%"></div>
                    </div>
                </div>
                <div class="assignee-stats">
                    <div class="assignee-stat">
                        <span class="number">${assignee.totalTasks}</span>
                        <span class="label">Total</span>
                    </div>
                    <div class="assignee-stat">
                        <span class="number">${assignee.completedTasks}</span>
                        <span class="label">Completed</span>
                    </div>
                    <div class="assignee-stat">
                        <span class="number">${assignee.overdueTasks}</span>
                        <span class="label">Overdue</span>
                    </div>
                </div>
            </div>
        `).join('');
    }

    getAssigneeStats() {
        const assignees = [...new Set(this.tasks.map(t => t.assigneeName))];

        return assignees.map(name => {
            const tasks = this.tasks.filter(t => t.assigneeName === name);
            const completedTasks = tasks.filter(t => t.completed).length;
            const overdueTasks = tasks.filter(t => !t.completed && this.isOverdue(t)).length;

            return {
                name,
                totalTasks: tasks.length,
                completedTasks,
                overdueTasks,
                completionRate: tasks.length > 0 ? (completedTasks / tasks.length) * 100 : 0
            };
        }).sort((a, b) => b.completionRate - a.completionRate);
    }

    isOverdue(task) {
        if (task.completed) return false;
        const today = new Date();
        const deadline = new Date(task.deadline);
        today.setHours(0, 0, 0, 0);
        deadline.setHours(0, 0, 0, 0);
        return deadline < today;
    }

    isDueSoon(task) {
        if (task.completed) return false;
        const today = new Date();
        const deadline = new Date(task.deadline);
        const twoDaysFromNow = new Date(today);
        twoDaysFromNow.setDate(today.getDate() + 2);

        today.setHours(0, 0, 0, 0);
        deadline.setHours(0, 0, 0, 0);
        twoDaysFromNow.setHours(0, 0, 0, 0);

        return deadline >= today && deadline <= twoDaysFromNow;
    }

    formatDeadline(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric', 
            year: 'numeric' 
        });
    }

    formatDateTime(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric', 
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    getDeadlineStatus(task) {
        if (task.completed) return 'Completed';
        
        const today = new Date();
        const deadline = new Date(task.deadline);
        today.setHours(0, 0, 0, 0);
        deadline.setHours(0, 0, 0, 0);

        const diffTime = deadline - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays < 0) return `${Math.abs(diffDays)} days overdue`;
        else if (diffDays === 0) return 'Due today';
        else if (diffDays === 1) return 'Due tomorrow';
        else return `${diffDays} days remaining`;
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas ${this.getNotificationIcon(type)}"></i>
                <span>${message}</span>
            </div>
        `;

        // Add to body
        document.body.appendChild(notification);

        // Animate in
        setTimeout(() => notification.classList.add('show'), 100);

        // Remove after delay
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => document.body.removeChild(notification), 300);
        }, 3000);
    }

    getNotificationIcon(type) {
        switch (type) {
            case 'success': return 'fa-check-circle';
            case 'error': return 'fa-exclamation-circle';
            case 'warning': return 'fa-exclamation-triangle';
            default: return 'fa-info-circle';
        }
    }

    loadTasks() {
        const stored = localStorage.getItem('taskManager');
        return stored ? JSON.parse(stored) : [];
    }

    saveTasks() {
        localStorage.setItem('taskManager', JSON.stringify(this.tasks));
    }

    loadTheme() {
        return localStorage.getItem('taskManager_theme') || 'light';
    }

    saveTheme() {
        localStorage.setItem('taskManager_theme', this.theme);
    }

    exportData() {
        const dataStr = JSON.stringify(this.tasks, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `taskflow_export_${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        
        URL.revokeObjectURL(url);
        this.showNotification('Data exported successfully!', 'success');
    }
}

// Tab functionality
function showTab(tabName) {
    // Remove active class from all tabs and buttons
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    // Add active class to selected tab and button
    document.getElementById(tabName + 'Tab').classList.add('active');
    event.target.classList.add('active');

    // Update content based on tab
    if (tabName === 'dashboard') {
        taskManager.updateDashboard();
    } else if (tabName === 'analytics') {
        taskManager.updateAnalytics();
    }
}

// Modal functionality
function closeTaskModal() {
    taskManager.closeTaskModal();
}

// Initialize the application
const taskManager = new TaskManager();

// Add notification styles to the document
const notificationStyles = `
<style>
.notification {
    position: fixed;
    top: 20px;
    right: 20px;
    z-index: 10000;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-base);
    padding: var(--space-12) var(--space-16);
    box-shadow: var(--shadow-floating);
    transform: translateX(400px);
    transition: transform 0.3s ease;
    max-width: 300px;
}

.notification.show {
    transform: translateX(0);
}

.notification.success {
    border-left: 4px solid var(--color-success);
}

.notification.error {
    border-left: 4px solid var(--color-error);
}

.notification.warning {
    border-left: 4px solid var(--color-warning);
}

.notification.info {
    border-left: 4px solid var(--color-info);
}

.notification-content {
    display: flex;
    align-items: center;
    gap: var(--space-8);
    color: var(--color-text);
    font-size: var(--font-size-sm);
}

.empty-state {
    text-align: center;
    padding: var(--space-32);
    color: var(--color-text-secondary);
}

.empty-state i {
    font-size: var(--font-size-4xl);
    margin-bottom: var(--space-16);
    opacity: 0.5;
}

.empty-state h3 {
    margin-bottom: var(--space-8);
    color: var(--color-text);
}

.task-notes {
    display: flex;
    align-items: flex-start;
    gap: var(--space-6);
    font-size: var(--font-size-sm);
    color: var(--color-text-secondary);
    margin-bottom: var(--space-12);
    background: var(--color-bg-2);
    padding: var(--space-8);
    border-radius: var(--radius-sm);
}

.task-detail {
    padding: 0;
}

.task-detail-header {
    margin-bottom: var(--space-20);
}

.detail-section {
    margin-bottom: var(--space-20);
}

.detail-section h4 {
    display: flex;
    align-items: center;
    gap: var(--space-8);
    margin-bottom: var(--space-8);
    color: var(--color-text);
    font-size: var(--font-size-base);
}

.detail-section h4 i {
    color: var(--color-primary);
}

.detail-section p {
    color: var(--color-text-secondary);
    line-height: 1.6;
}

.timeline-item {
    margin-bottom: var(--space-6);
    font-size: var(--font-size-sm);
    color: var(--color-text-secondary);
}

.timeline-item strong {
    color: var(--color-text);
}

.task-detail-actions {
    display: flex;
    gap: var(--space-8);
    padding-top: var(--space-16);
    border-top: 1px solid var(--color-border);
    flex-wrap: wrap;
}

.status-badge {
    padding: var(--space-4) var(--space-8);
    border-radius: var(--radius-sm);
    font-size: var(--font-size-xs);
    font-weight: var(--font-weight-semibold);
    text-transform: uppercase;
}

.status-badge.completed {
    background: var(--priority-low-bg);
    color: var(--priority-low);
}

.status-badge.overdue {
    background: var(--priority-high-bg);
    color: var(--priority-high);
}

.status-badge.pending {
    background: var(--color-bg-1);
    color: var(--color-text-secondary);
}
</style>
`;

document.head.insertAdjacentHTML('beforeend', notificationStyles);