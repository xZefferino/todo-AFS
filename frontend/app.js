// API Configuration
const API_BASE_URL = '/api';

// Current user state
let currentUser = null;
let currentToken = null;

// Initialize app
window.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('token');
    if (token) {
        currentToken = token;
        showTodoSection();
        loadTodos();
    } else {
        showAuthSection();
    }
});

// Toggle between login and register forms
function toggleForms() {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    loginForm.classList.toggle('active');
    registerForm.classList.toggle('active');
}

// Handle login
async function handleLogin(event) {
    event.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const errorDiv = document.getElementById('authError');

    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password })
        });

        const text = await response.text();
        let data;
        try {
            data = JSON.parse(text);
        } catch (e) {
            console.error('Invalid JSON response:', text);
            throw new Error('Server returned invalid response: ' + text.substring(0, 100));
        }

        if (!response.ok) {
            throw new Error(data.error || 'Login failed');
        }

        currentToken = data.token;
        currentUser = data.user;
        localStorage.setItem('token', currentToken);
        localStorage.setItem('user', JSON.stringify(currentUser));

        errorDiv.style.display = 'none';
        showTodoSection();
        loadTodos();
    } catch (error) {
        errorDiv.textContent = error.message;
        errorDiv.style.display = 'block';
    }
}

// Handle registration
async function handleRegister(event) {
    event.preventDefault();
    const username = document.getElementById('registerUsername').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    const errorDiv = document.getElementById('authError');

    try {
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, email, password })
        });

        const text = await response.text();
        let data;
        try {
            data = JSON.parse(text);
        } catch (e) {
            console.error('Invalid JSON response:', text);
            throw new Error('Server returned invalid response: ' + text.substring(0, 100));
        }

        if (!response.ok) {
            throw new Error(data.error || 'Registration failed');
        }

        currentToken = data.token;
        currentUser = data.user;
        localStorage.setItem('token', currentToken);
        localStorage.setItem('user', JSON.stringify(currentUser));

        errorDiv.style.display = 'none';
        showTodoSection();
        loadTodos();
    } catch (error) {
        errorDiv.textContent = error.message;
        errorDiv.style.display = 'block';
    }
}

// Show todo section
function showTodoSection() {
    document.getElementById('authSection').style.display = 'none';
    document.getElementById('todoSection').style.display = 'block';
}

// Show auth section
function showAuthSection() {
    document.getElementById('authSection').style.display = 'block';
    document.getElementById('todoSection').style.display = 'none';
}

// Load todos
async function loadTodos() {
    const todosList = document.getElementById('todosList');
    const errorDiv = document.getElementById('todoError');

    try {
        const response = await fetch(`${API_BASE_URL}/todos`, {
            headers: {
                'Authorization': `Bearer ${currentToken}`
            }
        });

        if (!response.ok) {
            throw new Error('Failed to load todos');
        }

        const todos = await response.json() || [];

        errorDiv.style.display = 'none';
        renderTodos(todos);
    } catch (error) {
        errorDiv.textContent = error.message;
        errorDiv.style.display = 'block';
    }
}

// Render todos
function renderTodos(todos) {
    const todosList = document.getElementById('todosList');

    if (!todos || todos.length === 0) {
        todosList.innerHTML = '<div class="empty-state"><div class="empty-state-icon">📭</div><p>No tasks yet. Create one to get started!</p></div>';
        return;
    }

    todosList.innerHTML = todos.map(todo => `
        <div class="todo-item ${todo.completed ? 'completed' : ''}">
            <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''} onchange="toggleTodo(${todo.id}, this.checked)">
            <div class="todo-content">
                <div class="todo-title">${escapeHtml(todo.title)}</div>
                ${todo.description ? `<div class="todo-description">${escapeHtml(todo.description)}</div>` : ''}
                <div class="todo-meta">${new Date(todo.created_at).toLocaleDateString()}</div>
            </div>
            <div class="todo-actions">
                <button class="btn btn-danger" onclick="deleteTodo(${todo.id})">Delete</button>
            </div>
        </div>
    `).join('');
}

// Add todo
async function handleAddTodo(event) {
    event.preventDefault();
    const title = document.getElementById('todoTitle').value;
    const description = document.getElementById('todoDescription').value;
    const errorDiv = document.getElementById('todoError');

    if (!title.trim()) {
        errorDiv.textContent = 'Task title is required';
        errorDiv.style.display = 'block';
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/todos`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${currentToken}`
            },
            body: JSON.stringify({ title: title.trim(), description: description.trim(), completed: false })
        });

        if (!response.ok) {
            throw new Error('Failed to create todo');
        }

        errorDiv.style.display = 'none';
        document.getElementById('addTodoForm').reset();
        loadTodos();
    } catch (error) {
        errorDiv.textContent = error.message;
        errorDiv.style.display = 'block';
    }
}

// Toggle todo completion
async function toggleTodo(id, completed) {
    const errorDiv = document.getElementById('todoError');

    try {
        // First get the todo to get its current data
        const getResponse = await fetch(`${API_BASE_URL}/todos/${id}`, {
            headers: {
                'Authorization': `Bearer ${currentToken}`
            }
        });

        if (!getResponse.ok) {
            throw new Error('Failed to fetch todo');
        }

        const todo = await getResponse.json();

        const response = await fetch(`${API_BASE_URL}/todos/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${currentToken}`
            },
            body: JSON.stringify({
                title: todo.title,
                description: todo.description,
                completed: completed
            })
        });

        if (!response.ok) {
            throw new Error('Failed to update todo');
        }

        errorDiv.style.display = 'none';
        loadTodos();
    } catch (error) {
        errorDiv.textContent = error.message;
        errorDiv.style.display = 'block';
        loadTodos();
    }
}

// Delete todo
async function deleteTodo(id) {
    if (!confirm('Are you sure you want to delete this task?')) {
        return;
    }

    const errorDiv = document.getElementById('todoError');

    try {
        const response = await fetch(`${API_BASE_URL}/todos/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${currentToken}`
            }
        });

        if (!response.ok) {
            throw new Error('Failed to delete todo');
        }

        errorDiv.style.display = 'none';
        loadTodos();
    } catch (error) {
        errorDiv.textContent = error.message;
        errorDiv.style.display = 'block';
    }
}

// Logout
function logout() {
    currentToken = null;
    currentUser = null;
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    document.getElementById('loginFormElement').reset();
    document.getElementById('registerFormElement').reset();
    document.getElementById('loginForm').classList.add('active');
    document.getElementById('registerForm').classList.remove('active');
    showAuthSection();
}

// Helper function to escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
