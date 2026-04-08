document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const form = document.getElementById('todo-form');
    const input = document.getElementById('todo-input');
    const todoList = document.getElementById('todo-list');
    const emptyState = document.getElementById('empty-state');
    const tasksTotal = document.getElementById('tasks-total');
    const tasksCompleted = document.getElementById('tasks-completed');

    // State
    let todos = JSON.parse(localStorage.getItem('flow_todos')) || [];

    // Initialize App
    function init() {
        renderTodos();
        updateStats();
    }

    // Save to Local Storage
    function saveTodos() {
        localStorage.setItem('flow_todos', JSON.stringify(todos));
        updateStats();
    }

    // Update Statistics & UI states
    function updateStats() {
        const total = todos.length;
        const completed = todos.filter(t => t.completed).length;
        
        tasksTotal.textContent = total;
        tasksCompleted.textContent = completed;

        if (total === 0) {
            emptyState.classList.add('active');
            todoList.style.display = 'none';
        } else {
            emptyState.classList.remove('active');
            todoList.style.display = 'flex';
        }
    }

    // Add New Task
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const taskText = input.value.trim();
        if (!taskText) return;

        const newTodo = {
            id: Date.now().toString(),
            text: taskText,
            completed: false,
            createdAt: new Date().toISOString()
        };

        todos.unshift(newTodo);
        saveTodos();
        
        // Render single new item for better performance/animation
        const li = createTodoElement(newTodo);
        if (todoList.children.length === 0 || todoList.style.display === 'none') {
            todoList.style.display = 'flex';
            emptyState.classList.remove('active');
            todoList.appendChild(li);
        } else {
            todoList.insertBefore(li, todoList.firstChild);
        }

        input.value = '';
    });

    // Create DOM element for a task
    function createTodoElement(todo) {
        const li = document.createElement('li');
        li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        li.dataset.id = todo.id;

        // XSS Prevention using textContent rather than innerHTML for user input
        const checkboxLabel = document.createElement('label');
        checkboxLabel.className = 'checkbox-container';
        
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = todo.completed;
        checkbox.addEventListener('change', () => toggleTodo(todo.id));
        
        const checkmark = document.createElement('span');
        checkmark.className = 'checkmark';

        checkboxLabel.appendChild(checkbox);
        checkboxLabel.appendChild(checkmark);

        const textSpan = document.createElement('span');
        textSpan.className = 'todo-text';
        textSpan.textContent = todo.text; // Text content prevents XSS

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"></path><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>';
        deleteBtn.setAttribute('aria-label', 'Delete task');
        
        deleteBtn.addEventListener('click', () => deleteTodo(todo.id, li));

        li.appendChild(checkboxLabel);
        li.appendChild(textSpan);
        li.appendChild(deleteBtn);

        return li;
    }

    // Render all tasks (initial load)
    function renderTodos() {
        todoList.innerHTML = '';
        todos.forEach(todo => {
            todoList.appendChild(createTodoElement(todo));
        });
    }

    // Toggle Task Completion
    function toggleTodo(id) {
        todos = todos.map(todo => {
            if (todo.id === id) {
                return { ...todo, completed: !todo.completed };
            }
            return todo;
        });
        
        const item = document.querySelector(`[data-id="${id}"]`);
        if (item) {
            item.classList.toggle('completed');
        }
        
        saveTodos();
    }

    // Delete Task
    function deleteTodo(id, element) {
        element.classList.add('removing');
        
        // Wait for animation to finish before removing from DOM and state
        element.addEventListener('animationend', () => {
            todos = todos.filter(todo => todo.id !== id);
            saveTodos();
            element.remove();
            
            // Check if it was the last item to show empty state immediately
            if (todos.length === 0) {
                updateStats();
            }
        });
    }

    init();
});
