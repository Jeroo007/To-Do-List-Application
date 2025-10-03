const apiBase = '/api/todos';

async function fetchTodos() {
  const res = await fetch(apiBase);
  return await res.json();
}

async function createTodo(title, description) {
  const res = await fetch(apiBase, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, description })
  });
  return await res.json();
}

async function patchTodo(id, patch) {
  const res = await fetch(`${apiBase}/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(patch)
  });
  return await res.json();
}

async function deleteTodo(id) {
  await fetch(`${apiBase}/${id}`, { method: 'DELETE' });
}

function el(q) { return document.querySelector(q); }

function renderTodos(todos) {
  const ul = el('#todoList');
  ul.innerHTML = '';
  const total = todos.length;
  const remaining = todos.filter(t => !t.completed).length;
  el('#stats').textContent = `${remaining} remaining · ${total} total`;

  todos.slice().reverse().forEach(todo => {
    const li = document.createElement('li');
    li.className = 'todo-item' + (todo.completed ? ' completed' : '');
    li.dataset.id = todo.id;

    const left = document.createElement('div');
    left.className = 'left';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = !!todo.completed;
    checkbox.addEventListener('change', async () => {
      await patchTodo(todo.id, { completed: checkbox.checked });
      refresh();
    });

    const textWrap = document.createElement('div');
    textWrap.style.flex = '1';

    const title = document.createElement('div');
    title.className = 'title';
    title.textContent = todo.title;
    title.title = 'Double-click to toggle complete. Click edit to change.';

    // double-click toggle
    title.addEventListener('dblclick', async () => {
      await patchTodo(todo.id, { completed: !todo.completed });
      refresh();
    });

    const desc = document.createElement('div');
    desc.className = 'description';
    desc.textContent = todo.description || '';

    textWrap.appendChild(title);
    if (todo.description) textWrap.appendChild(desc);

    left.appendChild(checkbox);
    left.appendChild(textWrap);

    const actions = document.createElement('div');
    actions.className = 'actions';

    const editBtn = document.createElement('button');
    editBtn.className = 'btn';
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', async () => {
      const newTitle = prompt('Edit title', todo.title);
      if (newTitle === null) return;
      const newDesc = prompt('Edit description (leave blank to clear)', todo.description || '') ;
      await patchTodo(todo.id, { title: newTitle.trim(), description: (newDesc||'').trim() });
      refresh();
    });

    const delBtn = document.createElement('button');
    delBtn.className = 'btn danger';
    delBtn.textContent = 'Delete';
    delBtn.addEventListener('click', async () => {
      if (!confirm('Delete this todo?')) return;
      await deleteTodo(todo.id);
      refresh();
    });

    actions.appendChild(editBtn);
    actions.appendChild(delBtn);

    li.appendChild(left);
    li.appendChild(actions);
    ul.appendChild(li);
  });
}

async function refresh() {
  try {
    const todos = await fetchTodos();
    renderTodos(todos);
  } catch (e) {
    console.error('Failed to fetch todos', e);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const form = el('#addForm');
  const titleInput = el('#titleInput');
  const descInput = el('#descInput');

  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const title = titleInput.value.trim();
    if (!title) return alert('Please enter a title');
    await createTodo(title, descInput.value.trim());
    titleInput.value = '';
    descInput.value = '';
    titleInput.focus();
    refresh();
  });

  refresh();
});
