const todoInput = document.getElementById('todo-input');
const addBtn = document.getElementById('add-btn');
const todoList = document.getElementById('todo-list');
const filterBtns = document.querySelectorAll('.filter-btn');
const taskCount = document.getElementById('task-count');
const clearCompletedBtn = document.getElementById('clear-completed');

let todos = JSON.parse(localStorage.getItem('todos')) || [];
let currentFilter = 'all';

function saveToLocalStorage() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

function addTodo() {
    const text = todoInput.value.trim();
    
    if (text === '') {
        showNotification('Silakan masukkan tugas!', 'error');
        return;
    }
    
    const newTodo = {
        id: Date.now(),
        text: text,
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    todos.push(newTodo);
    saveToLocalStorage();
    renderTodos();
    todoInput.value = '';
    todoInput.focus();
    
    showNotification('Tugas berhasil ditambahkan!', 'success');
}

function deleteTodo(id) {
    const todoItem = document.querySelector(`[data-id="${id}"]`);
    if (todoItem) {
        todoItem.classList.add('removing');
        setTimeout(() => {
            todos = todos.filter(todo => todo.id !== id);
            saveToLocalStorage();
            renderTodos();
            showNotification('Tugas berhasil dihapus!', 'success');
        }, 300);
    }
}

function toggleComplete(id) {
    todos = todos.map(todo => {
        if (todo.id === id) {
            const updatedTodo = { ...todo, completed: !todo.completed };
            if (updatedTodo.completed) {
                showNotification('Tugas diselesaikan! 🎉', 'success');
            }
            return updatedTodo;
        }
        return todo;
    });
    
    saveToLocalStorage();
    renderTodos();
}

function renderTodos() {
    let filteredTodos = todos;
    if (currentFilter === 'active') {
        filteredTodos = todos.filter(todo => !todo.completed);
    } else if (currentFilter === 'completed') {
        filteredTodos = todos.filter(todo => todo.completed);
    }
    
    todoList.innerHTML = '';
    
    if (filteredTodos.length === 0) {
        const emptyMessage = document.createElement('div');
        emptyMessage.className = 'empty-message';
        
        if (currentFilter === 'all') {
            emptyMessage.textContent = 'Tidak ada tugas. Tambahkan tugas baru!';
        } else if (currentFilter === 'active') {
            emptyMessage.textContent = 'Tidak ada tugas aktif. Selamat! 🎉';
        } else if (currentFilter === 'completed') {
            emptyMessage.textContent = 'Tidak ada tugas yang selesai.';
        }
        
        todoList.appendChild(emptyMessage);
    } else {
        filteredTodos.forEach(todo => {
            const todoItem = document.createElement('li');
            todoItem.className = 'todo-item';
            todoItem.setAttribute('data-id', todo.id);
            
            if (todo.completed) {
                todoItem.classList.add('completed');
            }
            
            todoItem.innerHTML = `
                <input type="checkbox" class="checkbox" ${todo.completed ? 'checked' : ''}>
                <span class="todo-text">${todo.text}</span>
                <button class="delete-btn" title="Hapus tugas">×</button>
            `;
            
            const checkbox = todoItem.querySelector('.checkbox');
            checkbox.addEventListener('change', () => toggleComplete(todo.id));
            
            const deleteBtn = todoItem.querySelector('.delete-btn');
            deleteBtn.addEventListener('click', () => deleteTodo(todo.id));
            
            todoList.appendChild(todoItem);
        });
    }
    
    updateStats();
}

function updateStats() {
    const activeTodos = todos.filter(todo => !todo.completed).length;
    const totalTodos = todos.length;
    
    if (totalTodos === 0) {
        taskCount.textContent = 'Tidak ada tugas';
    } else {
        taskCount.textContent = `${activeTodos} dari ${totalTodos} tugas tersisa`;
    }
    
    const completedTodos = todos.filter(todo => todo.completed).length;
    clearCompletedBtn.style.display = completedTodos > 0 ? 'block' : 'none';
}

function clearCompletedTodos() {
    const completedCount = todos.filter(todo => todo.completed).length;
    
    if (completedCount === 0) {
        showNotification('Tidak ada tugas yang selesai!', 'info');
        return;
    }
    
    if (confirm(`Apakah Anda yakin ingin menghapus ${completedCount} tugas yang sudah selesai?`)) {
        todos = todos.filter(todo => !todo.completed);
        saveToLocalStorage();
        renderTodos();
        showNotification(`${completedCount} tugas selesai dihapus!`, 'success');
    }
}

function showNotification(message, type) {
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    

    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 1000;
        transform: translateX(100%);
        transition: transform 0.3s ease;
        max-width: 300px;
    `;
    
    if (type === 'success') {
        notification.style.background = 'linear-gradient(135deg, #28a745, #20c997)';
    } else if (type === 'error') {
        notification.style.background = 'linear-gradient(135deg, #dc3545, #e83e8c)';
    } else {
        notification.style.background = 'linear-gradient(135deg, #6c757d, #868e96)';
    }
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 300);
    }, 3000);
}

addBtn.addEventListener('click', addTodo);

todoInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addTodo();
    }
});

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        
        btn.classList.add('active');
        
        currentFilter = btn.getAttribute('data-filter');
        
        renderTodos();
    });
});

clearCompletedBtn.addEventListener('click', clearCompletedTodos);

document.addEventListener('DOMContentLoaded', () => {
    renderTodos();
    todoInput.focus();
});