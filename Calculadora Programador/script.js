// Data
let tasks = [];
let editingTaskId = null;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadTasks();
    renderTasks();
    updateUI();

    document.getElementById('addTaskBtn').addEventListener('click', openDialog);
    document.getElementById('toggleSummaryBtn').addEventListener('click', toggleView);
    document.getElementById('dialogOverlay').addEventListener('click', (e) => {
        if (e.target.id === 'dialogOverlay') closeDialog();
    });
});

// Load tasks from localStorage
function loadTasks() {
    const saved = localStorage.getItem('projectBudgetTasks');
    if (saved) {
        tasks = JSON.parse(saved);
    }
}

// Save tasks to localStorage
function saveTasks() {
    localStorage.setItem('projectBudgetTasks', JSON.stringify(tasks));
}

// Função auxiliar para calcular o custo total de uma tarefa com Urgência e Desconto
function calculateTaskTotal(task) {
    const basePrice = task.hours * task.hourlyRate;
    const withUrgency = basePrice * (task.urgency || 1);
    const discountAmount = withUrgency * ((task.discount || 0) / 100);
    return withUrgency - discountAmount;
}

// Open dialog
function openDialog(taskId = null) {
    const dialog = document.getElementById('dialogOverlay');
    const form = document.getElementById('taskForm');
    const title = document.getElementById('dialogTitle');
    const description = document.getElementById('dialogDescription');
    const saveBtn = document.getElementById('saveBtn');

    form.reset();
    editingTaskId = taskId;

    if (taskId) {
        const task = tasks.find(t => t.id === taskId);
        if (task) {
            document.getElementById('taskName').value = task.name;
            document.getElementById('taskHours').value = task.hours;
            document.getElementById('taskRate').value = task.hourlyRate;
            // Carrega novos campos na edição
            document.getElementById('taskDiscount').value = task.discount || 0;
            document.getElementById('taskUrgency').value = task.urgency || 1;

            title.textContent = 'Edit Task';
            description.textContent = 'Update the task details below';
            saveBtn.textContent = 'Update Task';
        }
    } else {
        // Reseta novos campos para nova tarefa
        document.getElementById('taskDiscount').value = 0;
        document.getElementById('taskUrgency').value = 1;

        title.textContent = 'Add New Task';
        description.textContent = 'Enter task details to add it to your project budget';
        saveBtn.textContent = 'Add Task';
    }

    dialog.classList.add('open');
}

// Close dialog
function closeDialog() {
    document.getElementById('dialogOverlay').classList.remove('open');
    editingTaskId = null;
}

// Save task
function saveTask(e) {
    e.preventDefault();

    const name = document.getElementById('taskName').value.trim();
    const hours = parseFloat(document.getElementById('taskHours').value);
    const hourlyRate = parseFloat(document.getElementById('taskRate').value);
    // Captura novos campos
    const discount = parseFloat(document.getElementById('taskDiscount').value) || 0;
    const urgency = parseFloat(document.getElementById('taskUrgency').value);

    if (editingTaskId) {
        const task = tasks.find(t => t.id === editingTaskId);
        if (task) {
            task.name = name;
            task.hours = hours;
            task.hourlyRate = hourlyRate;
            task.discount = discount; // Atualiza desconto
            task.urgency = urgency;   // Atualiza urgência
        }
    } else {
        const newTask = {
            id: Date.now().toString(),
            name,
            hours,
            hourlyRate,
            discount, // Salva desconto
            urgency,  // Salva urgência
            completed: false
        };
        tasks.push(newTask);
    }

    saveTasks();
    renderTasks();
    updateUI();
    closeDialog();
}

// Delete task
function deleteTask(id) {
    if (confirm('Are you sure you want to delete this task?')) {
        tasks = tasks.filter(t => t.id !== id);
        saveTasks();
        renderTasks();
        updateUI();
    }
}

// Toggle task completion
function toggleComplete(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
        updateUI();
    }
}

// Render tasks
function renderTasks() {
    const taskList = document.getElementById('taskList');
    const emptyState = document.getElementById('emptyState');
    const runningTotal = document.getElementById('runningTotal');

    if (tasks.length === 0) {
        emptyState.style.display = 'block';
        taskList.style.display = 'none';
        runningTotal.style.display = 'none';
        return;
    }

    emptyState.style.display = 'none';
    taskList.style.display = 'flex';
    runningTotal.style.display = 'flex';

    taskList.innerHTML = tasks.map(task => {
        // Usa a função de cálculo atualizada
        const totalCost = calculateTaskTotal(task).toFixed(2);
        return `
            <div class="task-card">
                <input type="checkbox" class="task-checkbox" 
                    ${task.completed ? 'checked' : ''} 
                    onchange="toggleComplete('${task.id}')">
                
                <div class="task-content">
                    <div class="task-name ${task.completed ? 'completed' : ''}">
                        ${task.name}
                    </div>
                    <div class="task-meta">
                        <div class="task-meta-item muted">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <circle cx="12" cy="12" r="10"></circle>
                                <polyline points="12 6 12 12 16 14"></polyline>
                            </svg>
                            <span>${task.hours}h</span>
                        </div>
                        <div class="task-meta-item muted">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <line x1="12" y1="1" x2="12" y2="23"></line>
                                <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
                            </svg>
                            <span>$${task.hourlyRate}/hr</span>
                        </div>
                        <div class="task-meta-item success">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <line x1="12" y1="1" x2="12" y2="23"></line>
                                <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
                            </svg>
                            <span>$${totalCost}</span>
                        </div>
                    </div>
                </div>

                <div class="task-actions">
                    <button class="btn btn-ghost" onclick="openDialog('${task.id}')">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                    </button>
                    <button class="btn btn-ghost delete" onclick="deleteTask('${task.id}')">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

// Update UI
function updateUI() {
    // Usa a função de cálculo atualizada no reduce
    const totalCost = tasks.reduce((sum, task) => sum + calculateTaskTotal(task), 0);
    const totalHours = tasks.reduce((sum, task) => sum + task.hours, 0);

    document.getElementById('taskCount').textContent = 
        `${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'}`;
    document.getElementById('runningTotalAmount').textContent = 
        `$${totalCost.toFixed(2)}`;

    renderSummaryTable();
}

// Render summary table
function renderSummaryTable() {
    const tbody = document.getElementById('summaryTableBody');
    const totalCost = tasks.reduce((sum, task) => sum + calculateTaskTotal(task), 0);
    const totalHours = tasks.reduce((sum, task) => sum + task.hours, 0);

    if (tasks.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="empty-table">No tasks added yet</td></tr>';
    } else {
        tbody.innerHTML = tasks.map(task => `
            <tr>
                <td>
                    ${task.name}
                    ${task.completed ? '<span class="status-badge">Done</span>' : ''}
                </td>
                <td class="text-right">${task.hours}</td>
                <td class="text-right">$${task.hourlyRate}</td>
                <td class="text-right"><strong>$${calculateTaskTotal(task).toFixed(2)}</strong></td>
            </tr>
        `).join('');
    }

    document.getElementById('totalProjectCost').textContent = `$${totalCost.toFixed(2)}`;
    document.getElementById('totalProjectHours').textContent = `${totalHours.toFixed(1)}h`;
}

// Toggle view
function toggleView() {
    const taskView = document.getElementById('taskListView');
    const summaryView = document.getElementById('summaryView');
    const btn = document.getElementById('toggleSummaryBtn');

    if (summaryView.style.display === 'none') {
        showSummary();
    } else {
        taskView.style.display = 'block';
        summaryView.style.display = 'none';
        btn.innerHTML = `
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
            </svg>
            Ver Resumo
        `;
    }
}

// Show summary
function showSummary() {
    const taskView = document.getElementById('taskListView');
    const summaryView = document.getElementById('summaryView');
    const btn = document.getElementById('toggleSummaryBtn');

    taskView.style.display = 'none';
    summaryView.style.display = 'block';
    btn.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
            <polyline points="14 2 14 8 20 8"></polyline>
        </svg>
        Esconder Resumo
    `;
    renderSummaryTable();
}