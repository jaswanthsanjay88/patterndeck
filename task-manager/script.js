const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskForm = document.getElementById('taskForm');
const taskList = document.getElementById('taskList');
const itemCount = document.getElementById('itemCount');
const clearCompletedBtn = document.getElementById('clearCompleted');
const filterBtns = document.querySelectorAll('.filter-btn');
const progressFill = document.getElementById('progressFill');
const progressLabel = document.getElementById('progressLabel');
const progressPct = document.getElementById('progressPct');
const todayLabel = document.getElementById('todayLabel');

const STORAGE_KEY = 'tasks';

let tasks = [];
let currentFilter = 'all';

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return;
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) return;
    tasks = parsed
      .filter((t) => t && typeof t.text === 'string')
      .map((t) => ({
        id: typeof t.id === 'number' ? t.id : Date.now() + Math.random(),
        text: t.text,
        completed: Boolean(t.completed),
        createdAt: t.createdAt || new Date().toISOString(),
      }));
  } catch (e) {
    tasks = [];
  }
}

function sortedTasks(list) {
  return [...list].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    return new Date(b.createdAt) - new Date(a.createdAt);
  });
}

function filteredTasks() {
  const filtered = tasks.filter((task) => {
    if (currentFilter === 'active') return !task.completed;
    if (currentFilter === 'completed') return task.completed;
    return true;
  });
  return sortedTasks(filtered);
}

const DELETE_ICON = `
  <svg class="delete-icon" aria-hidden="true" focusable="false" width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M3 6h18M19 6v14c0 1 0 1.5-.55 2H4.55A1 1 0 0 1 4 20V6c0-1 0-1 .55-2zM14 2V4c0 1 0 1-.55 2H9.55A1 1 0 0 1 9 4V2c0-1 0-1 .55-1zM8 7V6c0-1 0-1 .55-1H9.55c.55 0 .55 0 .55 1V7zM15 7V6c0-1 0-1 .55-1H15.55c.55 0 .55 0 .55 1V7z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
  </svg>
`;

function emptyStateMarkup() {
  if (tasks.length === 0) {
    return `
      <li class="empty-state">
        <svg class="empty-mark" aria-hidden="true" focusable="false" width="56" height="56" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M9 11l3 3L22 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        <p>Nothing on the list yet.</p>
        <p class="empty-sub">Add your first task above.</p>
      </li>`;
  }
  if (currentFilter === 'active') {
    return `
      <li class="empty-state">
        <svg class="empty-mark" aria-hidden="true" focusable="false" width="56" height="56" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M20 6L9 17l-5-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          <circle cx="12" cy="8" r="7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        <p>All clear.</p>
        <p class="empty-sub">Nothing active — everything’s done.</p>
      </li>`;
  }
  if (currentFilter === 'completed') {
    return `
      <li class="empty-state">
        <svg class="empty-mark" aria-hidden="true" focusable="false" width="56" height="56" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M9 11l3 3L22 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        <p>Nothing completed yet.</p>
        <p class="empty-sub">Finished tasks will appear here.</p>
      </li>`;
  }
  return '<li class="empty-state"><p>No tasks found.</p></li>';
}

function render() {
  taskList.innerHTML = '';

  const visible = filteredTasks();

  if (visible.length === 0) {
    taskList.innerHTML = emptyStateMarkup();
  } else {
    visible.forEach((task) => {
      const li = document.createElement('li');
      li.className = `task-item ${task.completed ? 'completed' : ''}`;

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'task-checkbox';
      checkbox.checked = task.completed;
      checkbox.setAttribute('aria-label', `Mark "${task.text}" as ${task.completed ? 'active' : 'completed'}`);
      checkbox.addEventListener('change', () => toggleTask(task.id));

      const text = document.createElement('span');
      text.className = 'task-text';
      text.textContent = task.text;
      text.title = 'Double-click to edit';
      text.addEventListener('dblclick', () => startEdit(li, task));

      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'delete-btn';
      deleteBtn.innerHTML = DELETE_ICON;
      deleteBtn.setAttribute('aria-label', `Delete "${task.text}"`);
      deleteBtn.addEventListener('click', () => deleteTask(task.id));

      li.append(checkbox, text, deleteBtn);
      taskList.appendChild(li);
    });
  }

  updateMeta();
}

function updateMeta() {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const active = total - completed;
  const pct = total === 0 ? 0 : Math.round((completed / total) * 100);

  itemCount.textContent = `${active} ${active === 1 ? 'task' : 'tasks'} left`;

  if (progressFill) progressFill.style.width = `${pct}%`;
  if (progressPct) progressPct.textContent = total === 0 ? '' : `${pct}%`;
  if (progressLabel) {
    if (total === 0) {
      progressLabel.textContent = 'Nothing here yet';
    } else if (completed === 0) {
      progressLabel.textContent = `${total} ${total === 1 ? 'task' : 'tasks'} on the list`;
    } else if (active === 0) {
      progressLabel.textContent = 'List clear — all done';
    } else {
      progressLabel.textContent = `${completed} of ${total} done`;
    }
  }

  document.querySelectorAll('.filter-count').forEach((el) => {
    const key = el.dataset.count;
    if (key === 'all') el.textContent = total;
    else if (key === 'active') el.textContent = active;
    else if (key === 'completed') el.textContent = completed;
  });

  filterBtns.forEach((btn) => {
    const isActive = btn.dataset.filter === currentFilter;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-selected', String(isActive));
  });

  clearCompletedBtn.hidden = completed === 0;
}

function startEdit(li, task) {
  if (li.querySelector('.task-edit-input')) return;

  const textEl = li.querySelector('.task-text');
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'task-edit-input';
  input.value = task.text;
  input.maxLength = 200;
  input.setAttribute('aria-label', 'Edit task');

  li.replaceChild(input, textEl);
  input.focus();
  input.select();

  let finished = false;
  const finish = (save) => {
    if (finished) return;
    finished = true;
    const value = input.value.trim();
    if (save && value) {
      tasks = tasks.map((t) => (t.id === task.id ? { ...t, text: value } : t));
      saveTasks();
    }
    render();
  };

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') finish(true);
    else if (e.key === 'Escape') finish(false);
  });
  input.addEventListener('blur', () => finish(true));
}

function addTask() {
  const text = taskInput.value.trim();
  if (!text) {
    taskInput.focus();
    return;
  }

  const newTask = {
    id: Date.now(),
    text,
    completed: false,
    createdAt: new Date().toISOString(),
  };

  tasks.push(newTask);
  saveTasks();
  taskInput.value = '';
  render();
  taskInput.focus();
}

function toggleTask(id) {
  tasks = tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t));
  saveTasks();
  render();
}

function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  saveTasks();
  render();
}

function clearCompleted() {
  tasks = tasks.filter((t) => !t.completed);
  saveTasks();
  render();
}

function initDateLabel() {
  if (!todayLabel) return;
  const now = new Date();
  todayLabel.textContent = now.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
  todayLabel.setAttribute('datetime', now.toISOString().split('T')[0]);
}

if (taskForm) {
  taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    addTask();
  });
} else {
  addBtn.addEventListener('click', addTask);
  taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
  });
}

clearCompletedBtn.addEventListener('click', clearCompleted);

filterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    currentFilter = btn.dataset.filter;
    render();
  });
});

initDateLabel();
loadTasks();
render();
