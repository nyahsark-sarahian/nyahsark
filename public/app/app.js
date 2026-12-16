import {authorizedJson} from './authorized-json.js';
import {createResponseLossCommand} from './response-loss-command.js';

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
const returnNotice = document.getElementById('return-notice');
const staticDirectory = document.querySelector('.workspace-directory');
const returnPath = safeWorkspacePath(new URLSearchParams(location.search).get('return_to'));
const signInCommand = createResponseLossCommand('member-signin');
const passwordCommand = createResponseLossCommand('member-pw');
const signOutCommand = createResponseLossCommand('member-signout');

function safeWorkspacePath(value) {
  if (typeof value !== 'string') return '';
  if (value === '/catholic/marketplace') return value;
  return /^\/app\/[a-z0-9]+(?:-[a-z0-9]+)*\/?$/.test(value) ? value : '';
}

function statePanel(kind, message) {
  for (const [name, node] of Object.entries(panels)) {
    if (node) node.hidden = name !== kind;
  }
  if (status) {
    status.dataset.state = kind;
    status.textContent = message;
  }
  return panels[kind] || null;
}

function appendCopy(node, headingCopy, bodyCopy) {
  const heading = document.createElement('h2');
  heading.textContent = headingCopy;
  const body = document.createElement('p');
  body.textContent = bodyCopy;
  node.append(heading, body);
}

export function renderAppState(kind, message, payload = {}, retry = null) {
  const target = statePanel(kind, message);
  if (!target || kind === 'loading') return;
  target.replaceChildren();
  if (kind === 'error') {
    const copy = document.createElement('p');
    copy.textContent = message;
    target.append(copy);
    if (typeof retry === 'function') {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'button light';
      button.textContent = 'Try again';
      button.addEventListener('click', retry, {once: true});
      target.append(button);
    }
    return;
  }

  const authenticated = payload?.authenticated === true;
  appendCopy(
    target,
    authenticated ? 'Signed-in workspace' : 'Sign in required',
    authenticated
      ? (payload.handle ? `Signed in as ${payload.handle}.` : 'Signed in.')
      : 'Sign in to see the workspace journeys supplied for your account.'
  );
  const roles = Array.isArray(payload?.roles) ? payload.roles : [];
  if (!roles.length) return;
  const roleHeading = document.createElement('h3');
  roleHeading.textContent = 'Account roles';
  const roleList = document.createElement('ul');
  roleList.className = 'role-list';
  for (const role of roles) {
    const item = document.createElement('li');
    item.textContent = role;
    roleList.append(item);
  }
  target.append(roleHeading, roleList);
}

function normalizedJourneys(journeys) {
  const found = new Map();
  for (const journey of Array.isArray(journeys) ? journeys : []) {
    const href = safeWorkspacePath(journey?.href);
    if (!href || found.has(href)) continue;
    const title = typeof journey.title === 'string' && journey.title.trim()
      ? journey.title.trim()
      : href;
    found.set(href, {href, title});
  }
  return [...found.values()];
}

function appendJourneys(node, journeys) {
  if (!node) return;
  node.querySelector('[data-journeys]')?.remove();
  const available = normalizedJourneys(journeys);
  if (!available.length) return;

  const wrap = document.createElement('section');
  wrap.dataset.journeys = 'true';
  wrap.className = 'journey-directory';
  wrap.setAttribute('aria-labelledby', 'workspace-tools-heading');
  const heading = document.createElement('h2');
  heading.id = 'workspace-tools-heading';
  heading.textContent = 'Workspace tools';
  const intro = document.createElement('p');
  intro.className = 'help';
  intro.textContent = 'These journeys were supplied by the signed-in workspace service. Each tool still checks access on the server.';
  const label = document.createElement('label');
  label.className = 'journey-filter';
  label.htmlFor = 'journey-search';
  label.textContent = 'Find a tool';
  const filter = document.createElement('input');
  filter.id = 'journey-search';
  filter.type = 'search';
  filter.autocomplete = 'off';
  filter.placeholder = 'Search workspace tools';
  label.append(filter);
  const count = document.createElement('p');
  count.className = 'journey-count';
  count.setAttribute('role', 'status');
  count.setAttribute('aria-live', 'polite');
  const list = document.createElement('ul');
  list.className = 'journey-list';
  const entries = [];
  for (const journey of available) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = journey.href;
    link.textContent = journey.title;
    item.append(link);
    list.append(item);
    entries.push({
      item,
      searchText: `${journey.title} ${journey.href}`.toLocaleLowerCase()
    });
  }
  const applyFilter = () => {
    const query = filter.value.trim().toLocaleLowerCase();
    let visible = 0;
    for (const entry of entries) {
      const matches = !query || entry.searchText.includes(query);
      entry.item.hidden = !matches;
      if (matches) visible += 1;
    }
    count.textContent = query
      ? `${visible} of ${entries.length} tools shown.`
      : `${entries.length} tools available.`;
  };
  filter.addEventListener('input', applyFilter);
  applyFilter();
  wrap.append(heading, intro, label, count, list);
  node.append(wrap);
}

function showSignedOut(message = 'Sign in to load your authorized workspace.') {
  signInPanel.hidden = false;
  passwordPanel.hidden = true;
  signOut.hidden = true;
  if (staticDirectory) staticDirectory.hidden = false;
  renderAppState('empty', message);
}

function continueToRequestedTool() {
  if (!returnPath) return false;
  location.replace(returnPath);
  return true;
}

async function loadHome({continueAfterLoad = false} = {}) {
  statePanel('loading', 'Loading your workspace…');
  let result;
  try {
    result = await authorizedJson('/api/app/home');
  } catch {
    renderAppState(
      'error',
      'The workspace could not be reached. Check your connection and try again.',
      {},
      () => loadHome({continueAfterLoad})
    );
    return false;
  }
  const {response, payload} = result;
  if (response.status === 401) {
    showSignedOut();
    return false;
  }
  if (response.status === 403 && payload?.details?.code === 'PASSWORD_CHANGE_REQUIRED') {
    signInPanel.hidden = true;
    passwordPanel.hidden = false;
    signOut.hidden = false;
    if (staticDirectory) staticDirectory.hidden = true;
    renderAppState('error', 'Choose a new password before opening the workspace.');
    return false;
  }
  if (!response.ok) {
    renderAppState(
      'error',
      'The workspace could not be loaded.',
      {},
      () => loadHome({continueAfterLoad})
    );
    return false;
  }
  if (!payload || (payload.state !== 'empty' && payload.state !== 'ready')) {
    renderAppState(
      'error',
      'The workspace returned an unexpected response.',
      {},
      () => loadHome({continueAfterLoad})
    );
    return false;
  }

  signInPanel.hidden = true;
  passwordPanel.hidden = true;
  signOut.hidden = false;
  if (staticDirectory) staticDirectory.hidden = true;
  const kind = payload.state === 'empty' ? 'empty' : 'ready';
  renderAppState(kind, 'Workspace loaded.', {...payload, authenticated: true});
  appendJourneys(panels[kind], payload.journeys);
  if (continueAfterLoad) continueToRequestedTool();
  return true;
}

document.getElementById('sign-in-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  form.setAttribute('aria-busy', 'true');
  statePanel('loading', 'Signing in…');
  try {
    const attempt = signInCommand.begin({
      handle: form.elements.handle.value,
      password: form.elements.password.value
    });
    const {response} = await authorizedJson('/api/app/session', {
      method: 'POST',
      body: attempt.body
    });
    signInCommand.confirm(attempt);
    form.elements.password.value = '';
    if (!response.ok) {
      renderAppState('error', 'Sign-in unavailable. Check your handle and password.');
      return;
    }
    await loadHome({continueAfterLoad: true});
  } catch {
    renderAppState('error', 'Sign-in unavailable. Check your connection and try again.');
  } finally {
    button.disabled = false;
    form.removeAttribute('aria-busy');
  }
});

document.getElementById('password-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  form.setAttribute('aria-busy', 'true');
  statePanel('loading', 'Saving your password…');
  try {
    const attempt = passwordCommand.begin({
      current_password: form.elements.current_password.value,
      next_password: form.elements.next_password.value
    });
    const {response} = await authorizedJson('/api/app/password-change', {
      method: 'POST',
      body: attempt.body
    });
    passwordCommand.confirm(attempt);
    form.reset();
    if (!response.ok) {
      renderAppState('error', 'Password change failed. Check the entered passwords and try again.');
      return;
    }
    await loadHome({continueAfterLoad: true});
  } catch {
    renderAppState('error', 'Password change failed. Check your connection and try again.');
  } finally {
    button.disabled = false;
    form.removeAttribute('aria-busy');
  }
});

signOut?.addEventListener('click', async () => {
  signOut.disabled = true;
  statePanel('loading', 'Signing out…');
  try {
    const attempt = signOutCommand.begin({});
    const {response} = await authorizedJson('/api/app/session', {
      method: 'DELETE',
      body: attempt.body
    });
    if (!response.ok && response.status !== 401) {
      renderAppState(
        'error',
        'Sign-out could not be confirmed. Your session may still be active.'
      );
      return;
    }
    signOutCommand.confirm(attempt);
    showSignedOut('Signed out.');
    document.querySelector('#sign-in-form input[name="handle"]')?.focus();
  } catch {
    renderAppState('error', 'Sign-out could not be confirmed. Your session may still be active.');
  } finally {
    signOut.disabled = false;
  }
});

document.getElementById('auth-readiness-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload} = await authorizedJson(form.dataset.api);
    if (response.status === 401) {
      statePanel('empty', 'Sign in to check managed sign-in.');
      return;
    }
    statePanel(
      response.ok ? 'ready' : 'error',
      response.ok
        ? (payload.state === 'disabled'
          ? 'Managed sign-in is not configured. Local session stays in use. No password was changed.'
          : 'Managed sign-in status opened. No password was changed.')
        : (payload?.error || 'Managed sign-in status could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

if (returnPath && returnNotice) {
  returnNotice.hidden = false;
  returnNotice.textContent = 'After sign-in, you will return to the requested workspace tool.';
}

loadHome({continueAfterLoad: true});
