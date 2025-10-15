const todoForm = document.querySelector('.todo-form');
const todoInput = document.querySelector('.todo-input');
const dateInput = document.querySelector('.todo-date');
const todoList = document.querySelector('.todo-list');
const filterContainer = document.querySelector('.filter-options');
const searchInput = document.getElementById('search-input');

const totalTasksEl = document.getElementById('total-tasks');
const completedTasksEl = document.getElementById('completed-tasks');
const pendingTasksEl = document.getElementById('pending-tasks');
const progressBarEl = document.getElementById('progress-bar');
const progressPercentEl = document.getElementById('progress-percent');

const themeToggleBtn = document.querySelector('.theme-toggle-btn');
const themePanel = document.querySelector('.theme-panel');
const themeList = document.querySelector('.theme-list');

document.addEventListener('DOMContentLoaded', () => {
    loadTheme();
    renderInitialTodos(); 
});
todoForm.addEventListener('submit', addTodo);
todoList.addEventListener('click', handleTodoClick);
filterContainer.addEventListener('click', handleFilterClick);
searchInput.addEventListener('input', applyFilters);
themeToggleBtn.addEventListener('click', () => themePanel.classList.toggle('active'));
themeList.addEventListener('click', handleThemeChange);


function addTodo(event) {
    event.preventDefault();
    if (todoInput.value.trim() === '') {
        alert("Please enter a task!");
        return;
    }

    const task = {
        text: todoInput.value.trim(),
        date: dateInput.value,
        completed: false,
        id: new Date().getTime()
    };

    const todos = checkLocalStorage();
    todos.push(task);
    localStorage.setItem('todos', JSON.stringify(todos));
    
    const emptyMessage = todoList.querySelector('.empty-list-message');
    if (emptyMessage) {
        emptyMessage.remove();
    }

    createTodoElement(task);

    updateStats();

    todoInput.value = '';
    dateInput.value = '';
}

function handleTodoClick(event) {
    const item = event.target;
    const todoElement = item.closest('.todo');
    if (!todoElement) return;

    const todoId = Number(todoElement.dataset.id);

    if (item.closest('.delete-btn')) {
        removeLocalTodos(todoId);
        todoElement.classList.add('fall');
        setTimeout(() => {
            todoElement.remove();
            updateStats();
            if (checkLocalStorage().length === 0) {
                showEmptyMessage();
            }
        }, 500);
    }

    if (item.closest('.complete-btn')) {
        updateLocalTodoStatus(todoId);

        todoElement.classList.toggle('completed');
        
        updateTodoStatusElement(todoElement);
        
        updateStats();
        
        applyFilters();
    }
}

function handleFilterClick(event) {
    const clickedBtn = event.target.closest('.filter-btn');
    if (!clickedBtn) return;
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    clickedBtn.classList.add('active');
    applyFilters();
}

function applyFilters() {
    const allTodoElements = todoList.querySelectorAll('.todo');
    const searchTerm = searchInput.value.toLowerCase();
    const activeFilter = document.querySelector('.filter-btn.active').dataset.filter;

    allTodoElements.forEach(todo => {
        const taskText = todo.querySelector('.todo-item-text').innerText.toLowerCase();
        const isCompleted = todo.classList.contains('completed');
        const searchMatch = taskText.includes(searchTerm);
        let filterMatch = false;

        if (activeFilter === 'completed') filterMatch = isCompleted;
        else if (activeFilter === 'pending') filterMatch = !isCompleted;
        else filterMatch = true;

        todo.style.display = (searchMatch && filterMatch) ? 'grid' : 'none';
    });
}

function renderInitialTodos() {
    let todos = checkLocalStorage();

    if (todos.length === 0) {
        const defaultTask = {
            text: "Jangan Lupa Ngaji",
            date: '',
            completed: false,
            id: new Date().getTime()
        };
        localStorage.setItem('todos', JSON.stringify([defaultTask]));
        todos = checkLocalStorage();
    }

    todoList.innerHTML = '';
    todos.forEach(task => createTodoElement(task));
    
    updateStats();
    applyFilters();
}

function createTodoElement(task) {
    const todoDiv = document.createElement('div');
    todoDiv.classList.add('todo');
    if (task.completed) todoDiv.classList.add('completed');
    todoDiv.dataset.id = task.id;

    const formattedDate = task.date ? new Date(task.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'No due date';

    todoDiv.innerHTML = `
        <div class="todo-item-text">${task.text}</div>
        <div class="todo-item-date">${formattedDate}</div>
        <div class="todo-status"></div>
        <div class="todo-buttons">
            <button class="complete-btn" aria-label="Complete Task"><i class="fas fa-check-circle"></i></button>
            <button class="delete-btn" aria-label="Delete Task"><i class="fas fa-trash-alt"></i></button>
        </div>
    `;

    updateTodoStatusElement(todoDiv);
    todoList.appendChild(todoDiv);
}

function updateTodoStatusElement(todoElement) {
    const statusDiv = todoElement.querySelector('.todo-status');
    statusDiv.innerHTML = todoElement.classList.contains('completed')
        ? `<span class="status-completed">Completed</span>`
        : `<span class="status-pending">Pending</span>`;
}

function showEmptyMessage() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    
    let messageHTML = '';

    if (currentTheme === 'whyareyougay') {
        messageHTML = `
            <div class="empty-list-message">
                <p style="font-size: 1.5rem; font-weight: 500; color: var(--text-secondary);">
                    why are you gay?
                </p>
            </div>
        `;
    } else {
        messageHTML = `
            <div class="empty-list-message">
                <i class="fas fa-clipboard-check"></i>
                <p>You're all caught up!</p>
                <span>Add a new task to get started.</span>
            </div>
        `;
    }

    todoList.innerHTML = messageHTML;
}

function updateStats() {
    const todos = checkLocalStorage();
    const total = todos.length;
    const completed = todos.filter(t => t.completed).length;
    const pending = total - completed;
    const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

    totalTasksEl.innerText = total;
    completedTasksEl.innerText = completed;
    pendingTasksEl.innerText = pending;
    progressBarEl.style.width = `${progress}%`;
    progressPercentEl.innerText = `${progress}%`;
}

function handleThemeChange(event) {
    const theme = event.target.dataset.theme;
    if (!theme) return;
    
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);

    document.querySelectorAll('.theme-list li').forEach(li => li.classList.remove('active'));
    event.target.classList.add('active');

    if (checkLocalStorage().length === 0) {
        showEmptyMessage();
    }
}

function loadTheme() {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    document.querySelector(`.theme-list li[data-theme="${savedTheme}"]`)?.classList.add('active');
}

function checkLocalStorage() {
    return JSON.parse(localStorage.getItem('todos')) || [];
}

function removeLocalTodos(id) {
    let todos = checkLocalStorage();
    todos = todos.filter(todo => todo.id !== id);
    localStorage.setItem('todos', JSON.stringify(todos));
}

function updateLocalTodoStatus(id) {
    let todos = checkLocalStorage();
    todos.forEach(todo => {
        if (todo.id === id) {
            todo.completed = !todo.completed;
        }
    });
    localStorage.setItem('todos', JSON.stringify(todos));
}