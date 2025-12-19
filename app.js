// Todo App JavaScript
// Main application state and functionality
let todos = [];
let currentFilter = 'all';
const FILTER_STORAGE_KEY = 'todo-filter'; // localStorage key for filter preference

// Load todos from localStorage on page load
function loadTodos() {
    try {
        const stored = localStorage.getItem('todos');
        if (stored) {
            todos = JSON.parse(stored);
            displayTodos();
        }
    } catch (error) {
        console.error('Error loading todos:', error);
        todos = [];
    }
}

// Save todos to localStorage
function saveTodos() {
    try {
        localStorage.setItem('todos', JSON.stringify(todos));
    } catch (error) {
        console.error('Error saving todos:', error);
    }
}

// DOM element references
const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const todoCount = document.getElementById('todo-count');
const completedCount = document.getElementById('completed-count');
const emptyState = document.getElementById('empty-state');
const filterButtons = document.querySelectorAll('.filter-button');

// Add a new todo item to the list
function addTodo(text) {
    const todo = {
        id: Date.now(), // Use timestamp as unique ID
        text: text,
        completed: false
    };
    todos.push(todo);
    return todo;
}

// Remove a todo item by ID
function deleteTodo(id) {
    todos = todos.filter(todo => todo.id !== id);
    saveTodos();
    displayTodos();
}

// Toggle the completed status of a todo
function toggleComplete(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        saveTodos();
        displayTodos();
    }
}

// Filter todos by status (all, active, completed)
function filterTodos(filter) {
    currentFilter = filter;
    localStorage.setItem(FILTER_STORAGE_KEY, currentFilter);
    setActiveFilterButton();
    displayTodos();
}

// Update the visual state of filter buttons
function setActiveFilterButton() {
    filterButtons.forEach(button => {
        const isActive = button.dataset.filter === currentFilter;
        button.classList.toggle('active', isActive);
        button.setAttribute('aria-pressed', isActive);
    });
}

// Get todos based on current filter setting
function getFilteredTodos() {
    if (currentFilter === 'active') {
        return todos.filter(todo => !todo.completed);
    } else if (currentFilter === 'completed') {
        return todos.filter(todo => todo.completed);
    }
    return todos;
}

// Enable inline editing of a todo item
function editTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;
    
    const li = event.target.closest('li');
    const span = li.querySelector('span');
    const currentText = span.textContent;
    
    const input = document.createElement('input');
    input.type = 'text';
    input.value = currentText;
    input.className = 'edit-input';
    
    span.replaceWith(input);
    input.focus();
    
    // Save edited text or revert if empty
    const saveEdit = () => {
        const newText = input.value.trim();
        if (newText) {
            todo.text = newText;
            saveTodos();
            displayTodos();
        } else {
            displayTodos();
        }
    };
    
    input.addEventListener('blur', saveEdit);
    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            saveEdit();
        }
        if (e.key === 'Escape') {
            displayTodos(); // Cancel edit on Escape
        }
    });
}

// Update the displayed todo count statistics
function updateTodoCount() {
    const activeCount = todos.filter(t => !t.completed).length;
    const totalCount = todos.length;
    todoCount.textContent = totalCount === 0 ? 'No todos' : `${activeCount} of ${totalCount} todos`;
    const completedTotal = totalCount - activeCount;
    completedCount.textContent = `Completed: ${completedTotal}`;
}

// Render todos to the DOM based on current filter
function displayTodos() {
    todoList.innerHTML = '';
    const filtered = getFilteredTodos();
    filtered.forEach(todo => {
        const li = document.createElement('li');
        li.className = todo.completed ? 'completed' : '';
        li.innerHTML = `
            <input type="checkbox" ${todo.completed ? 'checked' : ''} onchange="toggleComplete(${todo.id})">
            <span ondblclick="editTodo(${todo.id})">${todo.text}</span>
            <button onclick="deleteTodo(${todo.id})">Delete</button>
        `;
        todoList.appendChild(li);
    });
    updateTodoCount();
    emptyState.hidden = filtered.length !== 0;
}

// Handle form submission to add new todos
todoForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = todoInput.value.trim();
    if (text) {
        addTodo(text);
        todoInput.value = '';
        saveTodos();
        displayTodos();
    }
});

// Keyboard shortcuts - Ctrl/Cmd+K to focus input
document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey) {
        if (e.key === 'k') {
            e.preventDefault();
            todoInput.focus();
        }
    }
});

// Remove all completed todos from the list
function clearCompleted() {
    todos = todos.filter(todo => !todo.completed);
    saveTodos();
    displayTodos();
}

// Remove all todos after user confirmation
function clearAllTodos() {
    if (todos.length === 0) {
        return;
    }
    const confirmed = confirm('Clear all todos?');
    if (!confirmed) {
        return;
    }
    todos = [];
    saveTodos();
    displayTodos();
}

// Initialize app: load saved filter and todos on page load
const storedFilter = localStorage.getItem(FILTER_STORAGE_KEY);
if (storedFilter) {
    currentFilter = storedFilter;
}
setActiveFilterButton();
loadTodos();
todoInput.focus();

