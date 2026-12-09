export function renderJourneyState(kind, message, builder) {
  const status = document.getElementById('app-status');
  const panels = {
    loading: document.getElementById('app-loading'),
    empty: document.getElementById('app-empty'),
    error: document.getElementById('app-error'),
    ready: document.getElementById('app-ready')
  };
  for (const [name, node] of Object.entries(panels)) {
    if (!node) continue;
    node.hidden = name !== kind;
  }
  if (status) {
    status.dataset.state = kind;
    status.textContent = message;
  }
  if (kind === 'error' && panels.error) panels.error.textContent = message;
  if ((kind === 'ready' || kind === 'empty') && typeof builder === 'function') {
    const target = panels[kind];
    if (target) {
      target.replaceChildren();
      builder(target);
    }
  }
}

export async function authorizedJson(path, options = {}) {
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

export function requestId(prefix) {
  return `${prefix}-${crypto.randomUUID().replaceAll('-', '').slice(0, 16)}`;
}

export function paintSurface(root, kind, message) {
  if (!root) return;
  root.hidden = false;
  root.dataset.state = kind;
  const copy = root.querySelector('[data-surface-copy]');
  if (copy && typeof message === 'string') copy.textContent = message;
}

export function requireSession(response, payload) {
  if (response.status === 401) {
    window.location.assign('/app');
    return false;
  }
  if (response.status === 403 && payload?.details?.code === 'PASSWORD_CHANGE_REQUIRED') {
    window.location.assign('/app');
    return false;
  }
  return true;
}
