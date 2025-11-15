class TodoList {
    constructor() {
        this.tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        this.currentFilter = 'all';
        this.loadTheme();
        this.init();
    }

    init() {
        this.bindEvents();
        this.render();
    }

    bindEvents() {
        document.getElementById('addBtn').addEventListener('click', () => this.addTask());
        document.getElementById('taskInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTask();
        });

        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.setFilter(e.target.dataset.filter));
        });

        document.getElementById('clearCompleted').addEventListener('click', () => this.clearCompleted());
        document.getElementById('themeToggle').addEventListener('click', () => this.toggleTheme());
    }

    addTask() {
        const input = document.getElementById('taskInput');
        const text = input.value.trim();

        if (text) {
            this.tasks.push({
                id: Date.now(),
                text,
                completed: false
            });
            input.value = '';
            this.save();
            this.render();
        }
    }

    deleteTask(id) {
        this.tasks = this.tasks.filter(task => task.id !== id);
        this.save();
        this.render();
    }

    toggleTask(id) {
        this.tasks = this.tasks.map(task =>
            task.id === id ? { ...task, completed: !task.completed } : task
        );
        this.save();
        this.render();
    }

    setFilter(filter) {
        this.currentFilter = filter;
        document.querySelectorAll('.filter-btn').forEach(btn =>
            btn.classList.toggle('active', btn.dataset.filter === filter)
        );
        this.render();
    }

    clearCompleted() {
        this.tasks = this.tasks.filter(task => !task.completed);
        this.save();
        this.render();
    }

    getFilteredTasks() {
        switch (this.currentFilter) {
            case 'active': return this.tasks.filter(t => !t.completed);
            case 'completed': return this.tasks.filter(t => t.completed);
            default: return this.tasks;
        }
    }

    enableEditing(span, id) {
        const currentText = span.textContent;
        const input = document.createElement("input");
        input.value = currentText;
        input.className = "task-edit";
        span.replaceWith(input);
        input.focus();

        input.addEventListener("keypress", (e) => {
            if (e.key === "Enter") this.finishEdit(input, id);
        });

        input.addEventListener("blur", () => this.finishEdit(input, id));
    }

    finishEdit(input, id) {
        const updatedText = input.value.trim();
        this.tasks = this.tasks.map(task =>
            task.id === id ? { ...task, text: updatedText || task.text } : task
        );
        this.save();
        this.render();
    }

    /* Drag & Drop */
    addDragEvents(li, id) {
        li.draggable = true;
        li.addEventListener("dragstart", () => {
            li.classList.add("dragging");
            this.draggingId = id;
        });
        li.addEventListener("dragend", () => {
            li.classList.remove("dragging");
            this.draggingId = null;
            this.save();
        });
    }

    reorderTasks(targetId) {
        const dragged = this.tasks.find(t => t.id === this.draggingId);
        const target = this.tasks.find(t => t.id === targetId);

        const draggedIndex = this.tasks.indexOf(dragged);
        const targetIndex = this.tasks.indexOf(target);

        this.tasks.splice(draggedIndex, 1);
        this.tasks.splice(targetIndex, 0, dragged);

        this.save();
        this.render();
    }

    /* Theme Handling */
    loadTheme() {
        const saved = localStorage.getItem("theme");
        if (saved === "dark") document.body.classList.add("dark");
    }

    toggleTheme() {
        document.body.classList.toggle("dark");
        localStorage.setItem("theme", document.body.classList.contains("dark") ? "dark" : "light");
    }

    save() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
    }

    render() {
        const taskList = document.getElementById('taskList');
        const emptyState = document.getElementById('emptyState');
        const taskCount = document.getElementById('taskCount');
        const filtered = this.getFilteredTasks();

        taskList.innerHTML = "";
        emptyState.style.display = this.tasks.length === 0 ? "block" : "none";

        filtered.forEach(task => {
            const li = document.createElement("li");
            li.className = `task-item ${task.completed ? "completed" : ""}`;

            li.innerHTML = `
                <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
                <span class="task-text">${task.text}</span>
                <button class="delete-btn">Delete</button>
            `;

            /* Event Listeners */
            li.querySelector(".task-checkbox").addEventListener("change", () => this.toggleTask(task.id));
            li.querySelector(".delete-btn").addEventListener("click", () => this.deleteTask(task.id));

            /* Enable editing */
            li.querySelector(".task-text").addEventListener("dblclick", (e) => {
                this.enableEditing(e.target, task.id);
            });

            /* Drag & Drop */
            this.addDragEvents(li, task.id);
            li.addEventListener("dragover", (e) => {
                e.preventDefault();
                this.reorderTasks(task.id);
            });

            taskList.appendChild(li);
        });

        const active = this.tasks.filter(t => !t.completed).length;
        taskCount.textContent = `${active} ${active === 1 ? "task" : "tasks"} left`;
    }
}

const todoList = new TodoList();
