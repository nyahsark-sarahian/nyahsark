import {authorizedJson, requireSession} from '../../app/journey.js';

document.getElementById('mercy-opportunity-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('mercy-opportunity-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/myworks/mercy-opportunities/open?work_category=CORPORAL');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'OPEN' && item.work_category === 'CORPORAL' && item.faith_scope === 'CATHOLIC' && item.signup_count >= 0);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false
        ? 'Open mercy opportunities stay off the public list.'
        : (payload?.error || 'Open mercy opportunities could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('mercy-opportunity-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('mercy-opportunity-recorded-status');
  button.disabled = true;
  try {
    const request = form.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/myworks/mercy-opportunities/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok && payload?.status === 'OPEN' && payload.work_category === 'CORPORAL' && payload.capacity === 4 && payload.signup_count === 0 && payload.published === false && payload.payment_executed === false
        ? 'Recorded mercy opportunity is open.'
        : (payload?.error || 'The mercy opportunity could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('charity-gift-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const giftStatus = document.getElementById('charity-gift-open-status');
  button.disabled = true;
  try {
    const selected = form.elements.status.value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/myworks/charity-gifts/open${query}`);
    if (!requireSession(response, payload)) return;
    if (giftStatus) {
      giftStatus.textContent = response.ok
        ? 'Stored gift previews listed. The amount, the donor, and the opportunity stay hidden. Nothing is paid.'
        : (payload?.error || 'Stored gift previews could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('volunteer-review-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const reviewStatus = document.getElementById('volunteer-review-open-status');
  button.disabled = true;
  try {
    const selected = form.elements.status.value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/myworks/volunteer-reviews/open${query}`);
    if (!requireSession(response, payload)) return;
    if (reviewStatus) {
      reviewStatus.textContent = response.ok
        ? 'Stored volunteer reviews listed. The person and the note stay hidden. Interest is not an assignment.'
        : (payload?.error || 'Stored volunteer reviews could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('volunteer-review-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('volunteer-review-recorded-status');
  button.disabled = true;
  try {
    const request = form.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/myworks/volunteer-reviews/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Recorded review read. The person and the note stay hidden. Interest is not an assignment.'
        : (payload?.error || 'The volunteer review could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('volunteer-signup-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('volunteer-signup-open-status');
  button.disabled = true;
  try {
    const signupStatus = form.elements.status.value;
    const query = signupStatus ? `?status=${encodeURIComponent(signupStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/myworks/volunteer-signups/open${query}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Stored volunteer signups listed. The accommodation note stays hidden.'
        : (payload?.error || 'Stored volunteer signups could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('volunteer-signup-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('volunteer-signup-command-status');
  button.disabled = true;
  try {
    const request = form.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/myworks/volunteer-signups/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Volunteer signup command read. The signup stays hidden. Interest is not an assignment.'
        : (payload?.error || 'The volunteer signup command could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('volunteer-cancel-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('volunteer-cancel-command-status');
  button.disabled = true;
  try {
    const request = form.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/myworks/volunteer-signup/cancel/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Volunteer withdrawal command read. The signup stays hidden. Interest is not an assignment.'
        : (payload?.error || 'The volunteer withdrawal command could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});
