import {authorizedJson, requireSession} from './journey.js';

document.getElementById('sign-out-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const commandForm = event.currentTarget;
  const button = commandForm.querySelector('button[type="submit"]');
  const commandStatus = document.getElementById('sign-out-command-status');
  button.disabled = true;
  try {
    const request = commandForm.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/session/sign-out/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (commandStatus) {
      commandStatus.textContent = response.ok
        ? 'Sign-out command read. The session stays hidden.'
        : (payload?.error || 'The sign-out command could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('sign-out-audit-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const commandForm = event.currentTarget;
  const button = commandForm.querySelector('button[type="submit"]');
  const commandStatus = document.getElementById('sign-out-audit-command-status');
  button.disabled = true;
  try {
    const request = commandForm.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/session/sign-out/audit?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (commandStatus) {
      commandStatus.textContent = response.ok
        ? 'Sign-out audit read. The session stays hidden.'
        : (payload?.error || 'The sign-out audit could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('password-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const commandForm = event.currentTarget;
  const button = commandForm.querySelector('button[type="submit"]');
  const commandStatus = document.getElementById('password-command-status');
  button.disabled = true;
  try {
    const request = commandForm.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/password-change/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (commandStatus) {
      commandStatus.textContent = response.ok
        ? 'Password command read. The account and the password stay hidden.'
        : (payload?.error || 'The password command could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('password-audit-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const commandForm = event.currentTarget;
  const button = commandForm.querySelector('button[type="submit"]');
  const commandStatus = document.getElementById('password-audit-command-status');
  button.disabled = true;
  try {
    const request = commandForm.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/password-change/audit?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (commandStatus) {
      commandStatus.textContent = response.ok
        ? 'Password change audit read. The account and the password stay hidden.'
        : (payload?.error || 'The password change audit could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('bootstrap-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const commandForm = event.currentTarget;
  const button = commandForm.querySelector('button[type="submit"]');
  const commandStatus = document.getElementById('bootstrap-command-status');
  button.disabled = true;
  try {
    const request = commandForm.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/bootstrap/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (commandStatus) {
      commandStatus.textContent = response.ok
        ? 'Bootstrap command read. The handle and the password stay hidden.'
        : (payload?.error || 'The bootstrap command could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('bootstrap-audit-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const commandForm = event.currentTarget;
  const button = commandForm.querySelector('button[type="submit"]');
  const commandStatus = document.getElementById('bootstrap-audit-command-status');
  button.disabled = true;
  try {
    const request = commandForm.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/bootstrap/audit?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (commandStatus) {
      commandStatus.textContent = response.ok
        ? 'Bootstrap audit read. The handle and the password stay hidden.'
        : (payload?.error || 'The bootstrap audit could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('sign-in-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const commandForm = event.currentTarget;
  const button = commandForm.querySelector('button[type="submit"]');
  const commandStatus = document.getElementById('sign-in-command-status');
  button.disabled = true;
  try {
    const request = commandForm.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/session/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (commandStatus) {
      commandStatus.textContent = response.ok
        ? 'Sign-in command read. The handle and the session stay hidden.'
        : (payload?.error || 'The sign-in command could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('cart-open-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const commandForm = event.currentTarget;
  const button = commandForm.querySelector('button[type="submit"]');
  const commandStatus = document.getElementById('cart-open-command-status');
  button.disabled = true;
  try {
    const key = commandForm.elements.idempotency_key.value.trim();
    const capability = commandForm.elements.cart_capability.value.trim();
    const response = await fetch(`/api/app/cart/open/command?idempotency_key=${encodeURIComponent(key)}`, {
      headers: {
        Accept: 'application/json',
        'X-Nyahsark-Cart-Capability': capability
      },
      credentials: 'same-origin',
      cache: 'no-store'
    });
    const payload = await response.json().catch(() => null);
    if (!requireSession(response, payload)) return;
    if (commandStatus) {
      commandStatus.textContent = response.ok
        ? 'Guest cart open command read. The cart stays hidden.'
        : (payload?.error || 'The guest cart open command could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('cart-line-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const commandForm = event.currentTarget;
  const button = commandForm.querySelector('button[type="submit"]');
  const commandStatus = document.getElementById('cart-line-command-status');
  button.disabled = true;
  try {
    const key = commandForm.elements.idempotency_key.value.trim();
    const capability = commandForm.elements.cart_capability.value.trim();
    const response = await fetch(`/api/app/cart/lines/add/command?idempotency_key=${encodeURIComponent(key)}`, {
      headers: {
        Accept: 'application/json',
        'X-Nyahsark-Cart-Capability': capability
      },
      credentials: 'same-origin',
      cache: 'no-store'
    });
    const payload = await response.json().catch(() => null);
    if (!requireSession(response, payload)) return;
    if (commandStatus) {
      commandStatus.textContent = response.ok
        ? 'Guest cart line command read. The cart and the listing stay hidden.'
        : (payload?.error || 'The guest cart line command could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('guest-cart-quantity-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const commandForm = event.currentTarget;
  const button = commandForm.querySelector('button[type="submit"]');
  const commandStatus = document.getElementById('guest-cart-quantity-command-status');
  button.disabled = true;
  try {
    const key = commandForm.elements.idempotency_key.value.trim();
    const capability = commandForm.elements.cart_capability.value.trim();
    const response = await fetch(`/api/app/cart/lines/set-quantity/command?idempotency_key=${encodeURIComponent(key)}`, {
      headers: {
        Accept: 'application/json',
        'X-Nyahsark-Cart-Capability': capability
      },
      credentials: 'same-origin',
      cache: 'no-store'
    });
    const payload = await response.json().catch(() => null);
    if (!requireSession(response, payload)) return;
    if (commandStatus) {
      commandStatus.textContent = response.ok
        ? 'Guest cart quantity command read. The cart and the line stay hidden.'
        : (payload?.error || 'The guest cart quantity command could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('guest-cart-remove-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const commandForm = event.currentTarget;
  const button = commandForm.querySelector('button[type="submit"]');
  const commandStatus = document.getElementById('guest-cart-remove-command-status');
  button.disabled = true;
  try {
    const key = commandForm.elements.idempotency_key.value.trim();
    const capability = commandForm.elements.cart_capability.value.trim();
    const response = await fetch(`/api/app/cart/lines/remove/command?idempotency_key=${encodeURIComponent(key)}`, {
      headers: {
        Accept: 'application/json',
        'X-Nyahsark-Cart-Capability': capability
      },
      credentials: 'same-origin',
      cache: 'no-store'
    });
    const payload = await response.json().catch(() => null);
    if (!requireSession(response, payload)) return;
    if (commandStatus) {
      commandStatus.textContent = response.ok
        ? 'Guest cart removal command read. The cart and the line stay hidden.'
        : (payload?.error || 'The guest cart removal command could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('sandbox-cart-line-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const commandForm = event.currentTarget;
  const button = commandForm.querySelector('button[type="submit"]');
  const commandStatus = document.getElementById('sandbox-cart-line-command-status');
  button.disabled = true;
  try {
    const request = commandForm.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/cart/lines/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (commandStatus) {
      commandStatus.textContent = response.ok
        ? 'Sandbox cart line read. The title, the line, and the cart stay hidden.'
        : (payload?.error || 'The sandbox cart line could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('denied-sign-in-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const commandForm = event.currentTarget;
  const button = commandForm.querySelector('button[type="submit"]');
  const commandStatus = document.getElementById('denied-sign-in-command-status');
  button.disabled = true;
  try {
    const request = commandForm.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/session/denied/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (commandStatus) {
      commandStatus.textContent = response.ok
        ? 'Denied sign-in command read. The handle and the password stay hidden.'
        : (payload?.error || 'The denied sign-in command could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('sign-in-audit-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const commandForm = event.currentTarget;
  const button = commandForm.querySelector('button[type="submit"]');
  const commandStatus = document.getElementById('sign-in-audit-command-status');
  button.disabled = true;
  try {
    const request = commandForm.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/session/sign-in/audit?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (commandStatus) {
      commandStatus.textContent = response.ok
        ? 'Sign-in audit read. The handle, the session, and the password stay hidden.'
        : (payload?.error || 'The sign-in audit could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('member-create-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const commandForm = event.currentTarget;
  const button = commandForm.querySelector('button[type="submit"]');
  const commandStatus = document.getElementById('member-create-command-status');
  button.disabled = true;
  try {
    const request = commandForm.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/members/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (commandStatus) {
      commandStatus.textContent = response.ok
        ? 'Member command read. The handle and the password stay hidden.'
        : (payload?.error || 'The member command could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('member-audit-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const commandForm = event.currentTarget;
  const button = commandForm.querySelector('button[type="submit"]');
  const commandStatus = document.getElementById('member-audit-command-status');
  button.disabled = true;
  try {
    const request = commandForm.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/members/audit?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (commandStatus) {
      commandStatus.textContent = response.ok
        ? 'Member audit read. The handle and the password stay hidden.'
        : (payload?.error || 'The member audit could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});
