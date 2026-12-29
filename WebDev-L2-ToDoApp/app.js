const find = selector => document.querySelector(selector);
const lists = document.querySelectorAll('ul');
const key = 'daybook.tasks.v1';
const warning = find('[role=alert]');
const statusLine = find('[role=status]');
const stamp = new Intl.DateTimeFormat(undefined, {
  month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'
});
let tasks = [];
let editing = null;
let draft = '';

function warn() {
  warning.hidden = false;
  warning.textContent = 'Browser storage unavailable. Changes may be lost after refresh.';
}
try {
  const saved = JSON.parse(localStorage.getItem(key) || '[]');
  if (!Array.isArray(saved)) throw new Error('Invalid list');
  tasks = saved.filter(t => t && typeof t.title === 'string' && Number.isFinite(t.created) &&
    (t.done === null || Number.isFinite(t.done)));
} catch { warn(); }

function save(message, highlight) {
  try { localStorage.setItem(key, JSON.stringify(tasks)); }
  catch { warn(); }
  render(highlight);
  statusLine.textContent = message;
}

function read(input) {
  const text = input.value.trim();
  input.setCustomValidity(text ? '' : 'Enter a task first.');
  input.reportValidity();
  return text;
}
document.addEventListener('input', event => event.target.setCustomValidity(''));

find('#add').onsubmit = event => {
  event.preventDefault();
  const input = find('#add input');
  const title = read(input);
  if (!title) return;
  const task = { title, created: Date.now(), done: null };
  tasks.unshift(task);
  save('Task added', task);
  input.value = '';
  input.focus();
};

function editor(task, row) {
  const form = document.createElement('form');
  form.innerHTML = '<input aria-label="Edit task" maxlength="240" required><button class="primary">Save</button><button type="button">Cancel</button>';
  const input = form.querySelector('input');
  input.value = draft;
  input.oninput = () => { draft = input.value; };
  const cancel = () => {
    editing = null;
    render();
    taskRow(task).querySelector('.edit').focus();
  };
  form.lastElementChild.onclick = cancel;
  form.onkeydown = event => { if (event.key === 'Escape') cancel(); };
  form.onsubmit = event => {
    event.preventDefault();
    const title = read(input);
    if (!title) return;
    task.title = title;
    editing = null;
    save('Task updated', task);
    taskRow(task).querySelector('.edit').focus();
  };
  row.replaceChildren(form);
}

const taskRow = task => document.getElementById('row-' + tasks.indexOf(task));

function render(highlight) {
  lists.forEach(list => list.replaceChildren());
  tasks.forEach((task, index) => {
    const row = find('template').content.firstElementChild.cloneNode(true);
    row.id = 'row-' + index;
    const completed = task.done !== null;
    const check = row.querySelector('input');
    check.checked = completed;
    check.setAttribute('aria-label', (completed ? 'Reopen ' : 'Complete ') + task.title);
    check.onchange = () => {
      task.done = check.checked ? Date.now() : null;
      save(check.checked ? 'Task completed' : 'Task reopened', task);
      taskRow(task).querySelector('input').focus();
    };
    row.querySelector('.title').textContent = task.title;
    row.querySelector('small').textContent = (completed ? 'Completed ' : 'Added ') +
      stamp.format(task.done ?? task.created);
    const edit = row.querySelector('.edit');
    edit.setAttribute('aria-label', 'Edit ' + task.title);
    edit.onclick = () => {
      editing = task;
      draft = task.title;
      render();
      taskRow(task).querySelector('input').select();
    };
    const remove = row.querySelector('.delete');
    remove.setAttribute('aria-label', 'Delete ' + task.title);
    remove.onclick = () => {
      tasks.splice(index, 1);
      save('Task deleted');
      find('#add input').focus({ preventScroll: true });
    };
    if (editing === task) editor(task, row);
    if (highlight === task) row.classList.add('new');
    lists[Number(completed)].append(row);
  });
  const count = lists[1].children.length;
  find('#pending').textContent = (tasks.length - count) + ' pending';
  find('#completed').textContent = count + ' completed';
  find('#progress').textContent = count + ' of ' + tasks.length + ' done';
  find('progress').max = tasks.length || 1;
  find('progress').value = count;
}
find('#date').textContent = new Date().toLocaleDateString(undefined, {
  weekday: 'short', month: 'short', day: 'numeric'
});
render();
