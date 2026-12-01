import { filterTasks, progressLabel, progressOf } from './board.js';

const list = document.querySelector('#task-list');
const status = document.querySelector('#progress');
const bar = document.querySelector('#progress-bar');
const error = document.querySelector('#error');
const filterControls = document.querySelector('#filters');

let tasks = [];
let filter = 'all';

function showError(message) {
  error.textContent = message;
  error.hidden = false;
}

function clearError() {
  error.textContent = '';
  error.hidden = true;
}

function renderTask(task) {
  const item = document.createElement('li');
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.id = `task-${task.id}`;
  input.checked = task.done;
  input.dataset.id = task.id;

  const label = document.createElement('label');
  label.htmlFor = input.id;
  label.textContent = task.title;

  item.className = task.done ? 'done' : '';
  item.append(input, label);
  return item;
}

function render(focusId) {
  const visible = filterTasks(tasks, filter);
  list.replaceChildren(...(visible.length
    ? visible.map(renderTask)
    : [Object.assign(document.createElement('li'), { className: 'empty', textContent: 'No tasks to show.' })]));

  const progress = progressOf(tasks);
  status.textContent = progressLabel(progress);
  bar.max = progress.total;
  bar.value = progress.done;
  bar.hidden = false;

  if (focusId) {
    (document.getElementById(`task-${focusId}`) ?? filterControls.querySelector(':checked'))?.focus();
  }
}

async function setDone(id, done) {
  const response = await fetch(`/api/tasks/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ done }),
  });
  if (!response.ok) {
    throw new Error(`Update failed with ${response.status}`);
  }
  return response.json();
}

list.addEventListener('change', async (event) => {
  const input = event.target;
  if (!(input instanceof HTMLInputElement) || !input.dataset.id) {
    return;
  }
  input.disabled = true;
  clearError();
  try {
    const updated = await setDone(input.dataset.id, input.checked);
    tasks = tasks.map((task) => task.id === updated.id ? updated : task);
    render(updated.id);
  } catch {
    input.checked = !input.checked;
    input.disabled = false;
    input.focus();
    showError('Could not save that change. Please try again.');
  }
});

filterControls.addEventListener('change', (event) => {
  filter = event.target.value;
  render();
});

async function load() {
  try {
    const response = await fetch('/api/tasks');
    if (!response.ok) {
      throw new Error(`Load failed with ${response.status}`);
    }
    ({ tasks } = await response.json());
    filterControls.disabled = false;
    render();
  } catch {
    status.textContent = 'Tasks are unavailable.';
    showError('Could not load tasks. Refresh the page to try again.');
  }
}

load();
