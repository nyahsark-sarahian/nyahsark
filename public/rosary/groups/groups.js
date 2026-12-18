import {authorizedJson, requireSession} from '../../app/journey.js';

document.getElementById('memorial-campaign-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const campaignStatus = document.getElementById('memorial-campaign-open-status');
  button.disabled = true;
  try {
    const selected = form.elements.status.value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/rosary/memorial-campaigns/open${query}`);
    if (!requireSession(response, payload)) return;
    if (campaignStatus) {
      campaignStatus.textContent = response.ok
        ? 'Stored memorial campaigns listed. The title stays hidden.'
        : (payload?.error || 'Stored memorial campaigns could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('rosary-membership-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const membershipStatus = document.getElementById('rosary-membership-open-status');
  button.disabled = true;
  try {
    const selected = form.elements.status.value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/rosary/groups/memberships/open${query}`);
    if (!requireSession(response, payload)) return;
    if (membershipStatus) {
      membershipStatus.textContent = response.ok
        ? 'Stored memberships listed. The group stays hidden.'
        : (payload?.error || 'Stored memberships could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('rosary-role-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const roleStatus = document.getElementById('rosary-role-open-status');
  button.disabled = true;
  try {
    const selected = form.elements.status.value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/rosary/organizations/grants/open${query}`);
    if (!requireSession(response, payload)) return;
    if (roleStatus) {
      roleStatus.textContent = response.ok
        ? 'Stored organization roles listed. The account and the organization stay hidden. Finance stays off the list.'
        : (payload?.error || 'Stored organization roles could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('rosary-role-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('rosary-role-recorded-status');
  button.disabled = true;
  try {
    const request = form.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/rosary/organizations/grants/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Recorded role read. The account and the organization stay hidden. Payments stay off.'
        : (payload?.error || 'The organization role could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});
