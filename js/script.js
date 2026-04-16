const API_BASE_URL = 'https://sample-todo-app-backend.vercel.app';

// Fetch all todos
async function fetchTodos() {
    try {
        const response = await fetch(`${API_BASE_URL}/todos`);
        if (!response.ok) throw new Error('Failed to fetch todos');
        const data = await response.json();
        return data.data;
    } catch (error) {
        console.error('Error fetching todos:', error);
        showMessage('Failed to load todos. Please make sure the backend server is running.', 'error');
        return [];
    }
}

// Create new todo
async function createTodo(title, description) {
    try {
        const response = await fetch(`${API_BASE_URL}/todos`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ title, description })
        });
        
        if (!response.ok) throw new Error('Failed to create todo');
        const data = await response.json();
        showMessage('Todo created successfully!', 'success');
        return data.data;
    } catch (error) {
        console.error('Error creating todo:', error);
        showMessage('Failed to create todo', 'error');
        return null;
    }
}

// Update todo
async function updateTodo(id, title, description, completed) {
    try {
        const response = await fetch(`${API_BASE_URL}/todos/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ title, description, completed })
        });
        
        if (!response.ok) throw new Error('Failed to update todo');
        const data = await response.json();
        showMessage('Todo updated successfully!', 'success');
        return data.data;
    } catch (error) {
        console.error('Error updating todo:', error);
        showMessage('Failed to update todo', 'error');
        return null;
    }
}

// Delete todo
async function deleteTodo(id) {
    if (!confirm('Are you sure you want to delete this todo?')) return false;
    
    try {
        const response = await fetch(`${API_BASE_URL}/todos/${id}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) throw new Error('Failed to delete todo');
        showMessage('Todo deleted successfully!', 'success');
        return true;
    } catch (error) {
        console.error('Error deleting todo:', error);
        showMessage('Failed to delete todo', 'error');
        return false;
    }
}

// Toggle todo completion status
async function toggleTodoStatus(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/todos/${id}/toggle`, {
            method: 'PATCH'
        });
        
        if (!response.ok) throw new Error('Failed to toggle todo status');
        const data = await response.json();
        return data.data;
    } catch (error) {
        console.error('Error toggling todo status:', error);
        showMessage('Failed to update todo status', 'error');
        return null;
    }
}

// Display todos
async function displayTodos() {
    const todosContainer = document.getElementById('todosContainer');
    todosContainer.innerHTML = '<div class="loading">Loading todos...</div>';
    
    const todos = await fetchTodos();
    
    if (todos.length === 0) {
        todosContainer.innerHTML = '<div class="loading">No todos yet. Create your first todo!</div>';
        updateStats([]);
        return;
    }
    
    updateStats(todos);
    
    todosContainer.innerHTML = todos.map(todo => `
        <div class="todo-card ${todo.completed ? 'completed' : ''}" data-id="${todo._id}">
            <div class="todo-title ${todo.completed ? 'completed' : ''}">
                <input type="checkbox" ${todo.completed ? 'checked' : ''} onchange="toggleTodo('${todo._id}')">
                <span>${escapeHtml(todo.title)}</span>
            </div>
            ${todo.description ? `<div class="todo-description">${escapeHtml(todo.description)}</div>` : ''}
            <div class="todo-meta">
                Created: ${new Date(todo.createdAt).toLocaleString()}<br>
                Last updated: ${new Date(todo.updatedAt).toLocaleString()}
            </div>
            <div class="todo-actions">
                <button class="btn btn-warning" onclick="showEditForm('${todo._id}')">✏️ Edit</button>
                <button class="btn btn-danger" onclick="deleteTodoAndRefresh('${todo._id}')">🗑️ Delete</button>
            </div>
            <div id="edit-form-${todo._id}" class="edit-form" style="display: none;">
                <input type="text" id="edit-title-${todo._id}" value="${escapeHtml(todo.title)}" placeholder="Title">
                <textarea id="edit-description-${todo._id}" placeholder="Description">${escapeHtml(todo.description || '')}</textarea>
                <button class="btn btn-primary" onclick="saveEdit('${todo._id}')">Save Changes</button>
                <button class="btn btn-warning" onclick="cancelEdit('${todo._id}')">Cancel</button>
            </div>
        </div>
    `).join('');
}

// Update statistics
function updateStats(todos) {
    const statsDiv = document.getElementById('stats');
    const total = todos.length;
    const completed = todos.filter(t => t.completed).length;
    const pending = total - completed;
    
    document.getElementById('totalTodos').textContent = total;
    document.getElementById('completedTodos').textContent = completed;
    document.getElementById('pendingTodos').textContent = pending;
    statsDiv.style.display = 'flex';
}

// Show edit form
function showEditForm(id) {
    const form = document.getElementById(`edit-form-${id}`);
    form.style.display = form.style.display === 'none' ? 'block' : 'none';
}

// Save edit
async function saveEdit(id) {
    const title = document.getElementById(`edit-title-${id}`).value;
    const description = document.getElementById(`edit-description-${id}`).value;
    
    if (!title.trim()) {
        showMessage('Title is required!', 'error');
        return;
    }
    
    const todo = await updateTodo(id, title, description, false);
    if (todo) {
        document.getElementById(`edit-form-${id}`).style.display = 'none';
        await displayTodos();
    }
}

// Cancel edit
function cancelEdit(id) {
    document.getElementById(`edit-form-${id}`).style.display = 'none';
}

// Toggle todo completion
async function toggleTodo(id) {
    const todo = await toggleTodoStatus(id);
    if (todo) {
        await displayTodos();
    }
}

// Delete todo and refresh
async function deleteTodoAndRefresh(id) {
    const success = await deleteTodo(id);
    if (success) {
        await displayTodos();
    }
}

// Show message
function showMessage(msg, type) {
    const messageDiv = document.getElementById('message');
    messageDiv.innerHTML = `<div class="${type}">${msg}</div>`;
    setTimeout(() => {
        messageDiv.innerHTML = '';
    }, 3000);
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Handle add todo form submission
document.getElementById('addTodoForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const title = document.getElementById('title').value;
    const description = document.getElementById('description').value;
    
    if (!title.trim()) {
        showMessage('Please enter a title!', 'error');
        return;
    }
    
    const todo = await createTodo(title, description);
    if (todo) {
        document.getElementById('addTodoForm').reset();
        await displayTodos();
    }
});

// Initial load
displayTodos();