import {setAuth} from '../session.js';
import {normalizeAdminEmail} from './email-only-login.js';

const status = document.getElementById('auth-message');
const form = document.getElementById('sign-in');
const signInPanel = document.getElementById('sign-in-panel');
const passwordChangePanel = document.getElementById('password-change-panel');
const passwordChangeForm = document.getElementById('password-change');
const cancelPasswordChange = document.getElementById('cancel-password-change');
let client = null;
let access = '';

function configuration() {
  const config = window.NYAH_PUBLIC_CONFIG;
  const expectedOrigin = config?.adminOrigin || 'https://thearkadmin.nyahsark.com';
  const subjects = Array.isArray(config?.subjects) ? config.subjects.map(value => String(value).toLowerCase()) : [];
  if (location.origin !== expectedOrigin || !/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(config?.url || '') ||
      !/^sb_publishable_[A-Za-z0-9_-]+$/.test(config?.publishableKey || '') || subjects.length < 1 || subjects.length > 8 ||
      subjects.some(value => !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(value)) ||
      new Set(subjects).size !== subjects.length) {
    throw new Error('Invalid administrator configuration.');
  }
  return {...config, subjects};
}

function clear() {
  access = '';
  setAuth(null);
}

function showSignIn(message) {
  passwordChangeForm?.reset();
  passwordChangePanel.hidden = true;
  signInPanel.hidden = false;
  status.textContent = message;
  form?.elements.email?.focus();
}

function showPasswordChange() {
  passwordChangeForm.reset();
  signInPanel.hidden = true;
  passwordChangePanel.hidden = false;
  status.textContent = 'Choose a new password to continue. Administrator data remains locked until it is changed.';
  passwordChangeForm.elements.password.focus();
}

async function signOutProvider() {
  try { await client?.auth?.signOut({scope: 'local'}); } catch {}
}

function authorizedFetch(path, init = {}) {
  if (!path.startsWith('/api/admin/') || path.startsWith('//') || !access) throw new Error('Administrator sign-in required.');
  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${access}`);
  return fetch(path, {...init, headers, credentials: 'same-origin', redirect: 'error', cache: init.cache || 'no-store'});
}

function authorizedUpload(path, file, contentType, onProgress) {
  if (!path.startsWith('/api/admin/uploads/') || !access) throw new Error('Administrator sign-in required.');
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open('PUT', path);
    request.setRequestHeader('Authorization', `Bearer ${access}`);
    request.setRequestHeader('Content-Type', contentType);
    request.responseType = 'json';
    request.upload.onprogress = event => {
      if (event.lengthComputable && onProgress) onProgress(Math.round(event.loaded * 100 / event.total));
    };
    request.onerror = () => reject(new Error('Upload interrupted. The previous saved photo remains unchanged.'));
    request.onload = () => {
      const data = request.response || {};
      if (request.status >= 200 && request.status < 300) resolve(data);
      else reject(new Error(data.error || `Upload failed (${request.status}). The previous saved photo remains unchanged.`));
    };
    request.send(file);
  });
}

window.addEventListener('pagehide', clear);

form?.addEventListener('submit', async event => {
  event.preventDefault();
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  clear();
  status.textContent = 'Signing in…';
  try {
    const config = configuration();
    client ||= supabase.createClient(config.url, config.publishableKey, {auth: {persistSession: false, autoRefreshToken: false, detectSessionInUrl: false}});
    const email = normalizeAdminEmail(form.elements.email.value);
    if (!email) throw new Error();
    const {data, error} = await client.auth.signInWithPassword({email, password: form.elements.password.value});
    if (error || !config.subjects.includes(String(data?.user?.id || '').toLowerCase()) || !data?.session?.access_token) throw new Error();
    access = data.session.access_token;
    const gateResponse = await authorizedFetch('/api/admin/auth/password-change/status');
    const gate = await gateResponse.json().catch(() => null);
    if (!gateResponse.ok || typeof gate?.password_change_required !== 'boolean') throw new Error();
    if (gate.password_change_required) {
      showPasswordChange();
      return;
    }
    const response = await authorizedFetch('/api/admin/artworks?page=1&status=all');
    if (!response.ok) throw new Error();
    setAuth({authorizedFetch, authorizedUpload, async signOut() { clear(); await signOutProvider(); }});
    document.getElementById('auth-panel').hidden = true;
    document.getElementById('admin-shell').hidden = false;
    await import('../admin.js');
  } catch {
    await signOutProvider();
    clear();
    status.textContent = 'Sign-in unavailable. Check the approved account and password.';
  } finally {
    form.elements.password.value = '';
    button.disabled = false;
  }
});

passwordChangeForm?.addEventListener('submit', async event => {
  event.preventDefault();
  const password = passwordChangeForm.elements.password.value;
  const confirmation = passwordChangeForm.elements.confirmation.value;
  if (password !== confirmation) {
    status.textContent = 'The passwords do not match.';
    return;
  }
  const passwordBytes = new TextEncoder().encode(password).byteLength;
  if (password.length < 12 || passwordBytes > 72) {
    status.textContent = 'Use at least 12 characters and no more than 72 bytes.';
    return;
  }
  const button = passwordChangeForm.querySelector('button[type="submit"]');
  button.disabled = true;
  status.textContent = 'Changing password…';
  try {
    const {error} = await client.auth.updateUser({password});
    if (error) throw error;
    const completedResponse = await authorizedFetch('/api/admin/auth/password-change/complete', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: '{}'
    });
    const completed = await completedResponse.json().catch(() => null);
    if (!completedResponse.ok || completed?.complete !== true) throw new Error('Password change completion failed');
    await signOutProvider();
    clear();
    showSignIn('Password changed. Sign in again with your new password.');
  } catch {
    passwordChangeForm.reset();
    status.textContent = 'The password could not be changed. Try a different password.';
    passwordChangeForm.elements.password.focus();
  } finally {
    button.disabled = false;
  }
});

cancelPasswordChange?.addEventListener('click', async () => {
  await signOutProvider();
  clear();
  showSignIn('Signed out.');
});
