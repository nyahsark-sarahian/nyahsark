import {authorizedJson, requireSession} from '../app/journey.js';

document.getElementById('parish-assignment-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const note = document.getElementById('parish-assignment-open-status');
  button.disabled = true;
  try {
    const assignmentStatus = form.elements.status.value;
    const query = assignmentStatus ? `?status=${encodeURIComponent(assignmentStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/parish-assistance/assignments/open${query}`);
    if (!requireSession(response, payload)) return;
    if (note) {
      note.textContent = response.ok
        ? 'Stored parish assignments listed. The reason stays hidden.'
        : (payload?.error || 'Stored parish assignments could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('parish-appointment-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const note = document.getElementById('parish-appointment-open-status');
  button.disabled = true;
  try {
    const appointmentStatus = form.elements.status.value;
    const query = appointmentStatus ? `?status=${encodeURIComponent(appointmentStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/parish-assistance/appointments/open${query}`);
    if (!requireSession(response, payload)) return;
    if (note) {
      note.textContent = response.ok
        ? 'Stored parish appointments listed. The time and contact mode stay hidden.'
        : (payload?.error || 'Stored parish appointments could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('taxonomy-category-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('taxonomy-category-open-status');
  button.disabled = true;
  try {
    const categoryStatus = form.elements.status.value;
    const query = categoryStatus ? `?status=${encodeURIComponent(categoryStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/parish-assistance/taxonomy/categories/open${query}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Stored taxonomy categories listed. The names stay hidden.'
        : (payload?.error || 'Stored taxonomy categories could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('taxonomy-version-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('taxonomy-version-open-status');
  button.disabled = true;
  try {
    const versionStatus = form.elements.status.value;
    const query = versionStatus ? `?status=${encodeURIComponent(versionStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/parish-assistance/taxonomy/open${query}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Stored taxonomy versions listed. The version label stays hidden.'
        : (payload?.error || 'Stored taxonomy versions could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('category-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('category-open-status');
  button.disabled = true;
  try {
    const categoryStatus = form.elements.status.value;
    const query = categoryStatus ? `?status=${encodeURIComponent(categoryStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/parish-assistance/categories/open${query}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Stored service categories listed. The name and the code stay hidden.'
        : (payload?.error || 'Stored service categories could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('verified-responder-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const responderStatus = document.getElementById('verified-responder-open-status');
  button.disabled = true;
  try {
    const selected = form.elements.status.value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/parish-assistance/verified-responders/open${query}`);
    if (!requireSession(response, payload)) return;
    if (responderStatus) {
      responderStatus.textContent = response.ok
        ? 'Stored verified responders listed. The role and the organization stay hidden. Automatic assignment stays off.'
        : (payload?.error || 'Stored verified responders could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('routing-proposal-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const proposalStatus = document.getElementById('routing-proposal-open-status');
  button.disabled = true;
  try {
    const selected = form.elements.status.value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/parish-assistance/routing-proposals/open${query}`);
    if (!requireSession(response, payload)) return;
    if (proposalStatus) {
      proposalStatus.textContent = response.ok
        ? 'Stored routing proposals listed. The basis stays hidden. Automatic assignment stays off.'
        : (payload?.error || 'Stored routing proposals could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('disposition-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const dispositionStatus = document.getElementById('disposition-open-status');
  button.disabled = true;
  try {
    const selected = form.elements.status.value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/parish-assistance/dispositions/open${query}`);
    if (!requireSession(response, payload)) return;
    if (dispositionStatus) {
      dispositionStatus.textContent = response.ok
        ? 'Stored dispositions listed. The note stays hidden. Automatic assignment stays off.'
        : (payload?.error || 'Stored dispositions could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('credential-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const credentialStatus = document.getElementById('credential-open-status');
  button.disabled = true;
  try {
    const selected = form.elements.status.value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/parish-assistance/credentials/open${query}`);
    if (!requireSession(response, payload)) return;
    if (credentialStatus) {
      credentialStatus.textContent = response.ok
        ? 'Stored responder credentials listed. The role and the parish stay hidden. Automatic assignment stays off.'
        : (payload?.error || 'Stored responder credentials could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('notification-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const noticeStatus = document.getElementById('notification-open-status');
  button.disabled = true;
  try {
    const selected = form.elements.status.value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/parish-assistance/notifications/open${query}`);
    if (!requireSession(response, payload)) return;
    if (noticeStatus) {
      noticeStatus.textContent = response.ok
        ? 'Stored parish notices listed. The notice text stays hidden. Live email stays off.'
        : (payload?.error || 'Stored parish notices could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('delegation-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const delegationStatus = document.getElementById('delegation-open-status');
  button.disabled = true;
  try {
    const selected = form.elements.status.value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/parish-assistance/delegations/open${query}`);
    if (!requireSession(response, payload)) return;
    if (delegationStatus) {
      delegationStatus.textContent = response.ok
        ? 'Stored assistance delegations listed. The people and the subject stay hidden. Live routing stays off.'
        : (payload?.error || 'Stored assistance delegations could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('delegation-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('delegation-recorded-status');
  button.disabled = true;
  try {
    const request = form.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/parish-assistance/delegations/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Recorded delegation read. The people and the subject stay hidden. Live routing stays off.'
        : (payload?.error || 'The assistance delegation could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});
