const status = document.getElementById('app-status');
const panels = {
  loading: document.getElementById('app-loading'),
  empty: document.getElementById('app-empty'),
  error: document.getElementById('app-error'),
  ready: document.getElementById('app-ready')
};
const signInPanel = document.getElementById('sign-in-panel');
const passwordPanel = document.getElementById('password-panel');
const signOut = document.getElementById('sign-out');

export function renderAppState(kind, message, items = []) {
  for (const [name, node] of Object.entries(panels)) {
    if (!node) continue;
    node.hidden = name !== kind;
  }
  if (status) {
    status.dataset.state = kind;
    status.textContent = message;
  }
  if (kind === 'error' && panels.error) panels.error.textContent = message;
  if (kind === 'ready' && panels.ready) {
    const roles = items[0]?.roles || [];
    panels.ready.replaceChildren();
    const heading = document.createElement('h2');
    heading.textContent = items[0]?.title || 'Signed-in workspace';
    const handle = document.createElement('p');
    handle.textContent = items[0]?.handle ? `Signed in as ${items[0].handle}` : 'Signed in';
    const list = document.createElement('ul');
    list.className = 'role-list';
    for (const role of roles) {
      const item = document.createElement('li');
      item.textContent = role;
      list.append(item);
    }
    panels.ready.append(heading, handle, list);
  }
}

function appendJourneys(node, journeys) {
  if (!node) return;
  node.querySelector('[data-journeys]')?.remove();
  if (!Array.isArray(journeys) || !journeys.length) return;
  const wrap = document.createElement('div');
  wrap.dataset.journeys = 'true';
  const heading = document.createElement('h2');
  heading.textContent = 'Website journeys';
  const list = document.createElement('ul');
  list.className = 'journey-list';
  for (const journey of journeys) {
    if (!journey?.href) continue;
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = journey.href;
    link.textContent = journey.title || journey.href;
    item.append(link);
    list.append(item);
  }
  if (list.children.length) {
    wrap.append(heading, list);
    node.append(wrap);
  }
}

async function authorizedJson(path, options = {}) {
  const headers = new Headers(options.headers || {});
  if (options.body !== undefined) headers.set('Content-Type', 'application/json');
  const response = await fetch(path, {
    ...options,
    headers,
    credentials: 'same-origin',
    cache: 'no-store',
    redirect: 'error'
  });
  let payload = null;
  try { payload = await response.json(); } catch { payload = null; }
  return {response, payload};
}

function requestId(prefix) {
  return `${prefix}-${crypto.randomUUID().replaceAll('-', '').slice(0, 16)}`;
}

async function loadHome() {
  renderAppState('loading', 'Loading your workspace…');
  const {response, payload} = await authorizedJson('/api/app/home');
  if (response.status === 401) {
    signInPanel.hidden = false;
    passwordPanel.hidden = true;
    signOut.hidden = true;
    renderAppState('empty', 'Sign in to load your authorized workspace.');
    return;
  }
  if (response.status === 403 && payload?.details?.code === 'PASSWORD_CHANGE_REQUIRED') {
    signInPanel.hidden = true;
    passwordPanel.hidden = false;
    signOut.hidden = false;
    renderAppState('error', 'Choose a new password before opening the workspace.');
    return;
  }
  if (!response.ok) {
    renderAppState('error', payload?.error || 'The workspace could not be loaded.');
    return;
  }
  signInPanel.hidden = true;
  passwordPanel.hidden = true;
  signOut.hidden = false;
  if (payload.state === 'empty') {
    renderAppState('empty', 'No assigned work.');
    appendJourneys(panels.empty, payload.journeys);
    return;
  }
  renderAppState('ready', 'Workspace loaded.', payload.items || []);
  appendJourneys(panels.ready, payload.journeys);
}

document.getElementById('sign-in-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  renderAppState('loading', 'Signing in…');
  try {
    const {response, payload} = await authorizedJson('/api/app/session', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('member-signin'),
        handle: form.elements.handle.value,
        password: form.elements.password.value
      })
    });
    form.elements.password.value = '';
    if (!response.ok) {
      renderAppState('error', payload?.error || 'Sign-in unavailable.');
      return;
    }
    await loadHome();
  } catch {
    renderAppState('error', 'Sign-in unavailable.');
  } finally {
    button.disabled = false;
  }
});

document.getElementById('password-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  renderAppState('loading', 'Saving your password…');
  try {
    const {response, payload} = await authorizedJson('/api/app/password-change', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('member-pw'),
        current_password: form.elements.current_password.value,
        next_password: form.elements.next_password.value
      })
    });
    form.reset();
    if (!response.ok) {
      renderAppState('error', payload?.error || 'Password change failed.');
      return;
    }
    await loadHome();
  } catch {
    renderAppState('error', 'Password change failed.');
  } finally {
    button.disabled = false;
  }
});

signOut?.addEventListener('click', async () => {
  await authorizedJson('/api/app/session', {
    method: 'DELETE',
    body: JSON.stringify({request_id: requestId('member-signout')})
  }).catch(() => {});
  signInPanel.hidden = false;
  passwordPanel.hidden = true;
  signOut.hidden = true;
  renderAppState('empty', 'Signed out.');
});

document.getElementById('auth-readiness-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload} = await authorizedJson(form.dataset.api);
    if (response.status === 401) {
      renderAppState('empty', 'Sign in to check managed sign-in.');
      return;
    }
    renderAppState(
      response.ok ? 'ready' : 'error',
      response.ok
        ? (payload?.state === 'disabled'
          ? 'Managed sign-in is not configured. Local session stays in use. No password was changed.'
          : 'Managed sign-in status opened. No password was changed.')
        : (payload?.error || 'Managed sign-in status could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

loadHome();
