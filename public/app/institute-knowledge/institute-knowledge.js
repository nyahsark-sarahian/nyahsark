import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

async function showInstitute(instituteId) {
  const panel = document.getElementById('institute-result');
  paintSurface(panel, 'loading', 'Loading institute…');
  const {response, payload} = await authorizedJson(
    `/api/app/institute-knowledge/institute?institute_id=${encodeURIComponent(instituteId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That institute could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.name}. Text metadata only.`);
}

async function showCollection(collectionId) {
  const panel = document.getElementById('collection-result');
  paintSurface(panel, 'loading', 'Loading collection…');
  const {response, payload} = await authorizedJson(
    `/api/app/institute-knowledge/collection?collection_id=${encodeURIComponent(collectionId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That collection could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.title}. Restricted records do not leak.`);
}

async function showRecord(recordId) {
  const panel = document.getElementById('record-result');
  paintSurface(panel, 'loading', 'Loading record…');
  const {response, payload} = await authorizedJson(
    `/api/app/institute-knowledge/record?record_id=${encodeURIComponent(recordId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That record could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.title}. Text metadata only.`);
}

async function showContribution(contributionId) {
  const panel = document.getElementById('contribution-result');
  paintSurface(panel, 'loading', 'Loading contribution…');
  const {response, payload} = await authorizedJson(
    `/api/app/institute-knowledge/contribution?contribution_id=${encodeURIComponent(contributionId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That contribution could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. Self-publication is not allowed.`);
}

async function showEvent(eventId) {
  const panel = document.getElementById('event-result');
  paintSurface(panel, 'loading', 'Loading preservation event…');
  const {response, payload} = await authorizedJson(
    `/api/app/institute-knowledge/event?event_id=${encodeURIComponent(eventId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That preservation event could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.result}. This is not vault storage.`);
}

async function loadInstitutes() {
  const panel = document.getElementById('institute-list');
  paintSurface(panel, 'loading', 'Loading institutes…');
  const listed = await authorizedJson('/api/app/institute-knowledge/institutes');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Institutes could not be loaded.');
    return;
  }
  const canPublish = Boolean(listed.payload.can_publish);
  for (const id of ['institute-form', 'collection-form', 'record-form', 'preservation-form']) {
    const form = document.getElementById(id);
    if (form) form.hidden = !canPublish;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No religious institutes are listed. Text metadata only.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.name).join('; ') + '. Text metadata only.');
  if (items[0]?.institute_id) await showInstitute(items[0].institute_id);
}

async function loadCollections() {
  const panel = document.getElementById('collection-list');
  paintSurface(panel, 'loading', 'Loading collections…');
  const listed = await authorizedJson('/api/app/institute-knowledge/collections');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Collections could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No collections are listed. Restricted records do not leak.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.title).join('; ') + '. Restricted records do not leak.');
  if (items[0]?.collection_id) await showCollection(items[0].collection_id);
}

async function loadRecords() {
  const panel = document.getElementById('record-list');
  paintSurface(panel, 'loading', 'Loading records…');
  const listed = await authorizedJson('/api/app/institute-knowledge/records');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Records could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No approved public records are listed. Restricted records do not leak.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.title).join('; ') + '. Restricted records do not leak.');
  if (items[0]?.record_id) await showRecord(items[0].record_id);
}

async function loadContributions() {
  const panel = document.getElementById('contribution-list');
  paintSurface(panel, 'loading', 'Loading contributions…');
  const listed = await authorizedJson('/api/app/institute-knowledge/contributions');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Contributions could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No contributions are listed. Self-publication is not allowed.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.status).join('; ') + '. Self-publication is not allowed.');
  if (items[0]?.contribution_id) await showContribution(items[0].contribution_id);
}

async function loadEvents() {
  const panel = document.getElementById('event-list');
  paintSurface(panel, 'loading', 'Loading preservation events…');
  const listed = await authorizedJson('/api/app/institute-knowledge/preservation');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Preservation events could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No preservation events are listed. This is not vault storage.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.result).join('; ') + '. This is not vault storage.');
  if (items[0]?.event_id) await showEvent(items[0].event_id);
}

async function loadInstituteKnowledge() {
  const home = await authorizedJson('/api/app/home');
  if (!requireSession(home.response, home.payload)) return;
  renderJourneyState(home.response, home.payload, {
    loading: 'Loading institute knowledge…',
    empty: 'Sign in to browse approved public congregational history. Restricted records do not leak.',
    error: home.payload?.error || 'Institute knowledge could not be loaded.'
  });
  if (!home.response.ok) return;
  await loadInstitutes();
  await loadCollections();
  await loadRecords();
  await loadContributions();
  await loadEvents();
}

document.getElementById('religious-institute-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('religious-institute-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/institute-knowledge/institutes/open?status=ACTIVE');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'ACTIVE' && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible institutes keep the name hidden.'
        : (payload?.error || 'Visible institutes could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('religious-institute-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/institute-knowledge/institutes/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('institute-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored religious institute read. The institute, slug, and name stay hidden. The institute does not publish itself.'
        : (payload?.error || 'The stored religious institute could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('institute-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/institute-knowledge/institutes/command?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('institute-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Institute command read. The institute, slug, name, and community label stay hidden. No file was uploaded.'
        : (payload?.error || 'The institute command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('institute-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('institute-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Registering institute…');
  try {
    const {response, payload} = await authorizedJson('/api/app/institute-knowledge/institutes', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('rik-ins'),
        public_slug: form.elements.public_slug.value,
        name: form.elements.name.value,
        community_label: form.elements.community_label.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The institute could not be registered.');
      return;
    }
    await loadInstitutes();
    if (payload.institute_id) await showInstitute(payload.institute_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('archive-collection-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('archive-collection-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/institute-knowledge/collections/open?status=ACTIVE');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'ACTIVE' && item?.access_class === 'MEMBER' && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible collections keep the title hidden.'
        : (payload?.error || 'Visible collections could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('archive-collection-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/institute-knowledge/collections/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('collection-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored archive collection read. The collection and title stay hidden. Access stays member. The collection does not publish itself.'
        : (payload?.error || 'The stored archive collection could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('collection-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/institute-knowledge/collections/command?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('collection-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Collection command read. The collection, institute, title, and scope note stay hidden. Member access stayed on.'
        : (payload?.error || 'The collection command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('collection-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('collection-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Creating collection…');
  try {
    const {response, payload} = await authorizedJson('/api/app/institute-knowledge/collections', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('rik-col'),
        institute_id: form.elements.institute_id.value,
        title: form.elements.title.value,
        scope_note: form.elements.scope_note.value,
        access_class: form.elements.access_class.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The collection could not be created.');
      return;
    }
    await loadCollections();
    if (payload.collection_id) await showCollection(payload.collection_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('restricted-record-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/institute-knowledge/records/restricted/command?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('record-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Restricted record command read. The record, collection, institute, title, public identifier, and provenance stay hidden.'
        : (payload?.error || 'The restricted record command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('archive-record-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('archive-record-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/institute-knowledge/records/open?status=APPROVED_PUBLIC');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'APPROVED_PUBLIC' && item?.access_class === 'PUBLIC' && item?.version === 1 && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible records keep the title hidden.'
        : (payload?.error || 'Visible records could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('archive-record-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/institute-knowledge/records/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('record-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored archive record read. The record, title, public identifier, and provenance stay hidden. Access stays public. No file was uploaded.'
        : (payload?.error || 'The stored archive record could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('record-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/institute-knowledge/records/command?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('record-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Record command read. The record, collection, institute, title, public identifier, and provenance stay hidden.'
        : (payload?.error || 'The record command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('record-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('record-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Creating record…');
  try {
    const {response, payload} = await authorizedJson('/api/app/institute-knowledge/records', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('rik-rec'),
        institute_id: form.elements.institute_id.value,
        collection_id: form.elements.collection_id.value,
        public_identifier: form.elements.public_identifier.value,
        title: form.elements.title.value,
        provenance_summary: form.elements.provenance_summary.value,
        access_class: form.elements.access_class.value,
        approved: form.elements.approved.checked
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The record could not be created.');
      return;
    }
    await loadRecords();
    if (payload.record_id) await showRecord(payload.record_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('knowledge-contribution-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('knowledge-contribution-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/institute-knowledge/contributions/open?status=QUARANTINED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'QUARANTINED' && item?.self_published === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible contributions keep the title hidden.'
        : (payload?.error || 'Visible contributions could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('knowledge-contribution-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/institute-knowledge/contributions/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('contribution-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored knowledge contribution read. The contribution, title, and summary stay hidden. It stays quarantined. It does not publish itself.'
        : (payload?.error || 'The stored knowledge contribution could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('contribution-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/institute-knowledge/contributions/command?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('contribution-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Contribution command read. The contribution, institute, contributor, title, and summary stay hidden. It stayed quarantined.'
        : (payload?.error || 'The contribution command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('contribution-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('contribution-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Submitting contribution…');
  try {
    const {response, payload} = await authorizedJson('/api/app/institute-knowledge/contributions', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('rik-dep'),
        institute_id: form.elements.institute_id.value,
        title: form.elements.title.value,
        summary: form.elements.summary.value,
        consent_version: form.elements.consent_version.value,
        self_publish: false
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The contribution could not be submitted.');
      return;
    }
    await loadContributions();
    if (payload.contribution_id) await showContribution(payload.contribution_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('preservation-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/institute-knowledge/preservation/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('event-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored preservation event read. The contribution and the checksums stay hidden. No file was uploaded and no email was sent.'
        : (payload?.error || 'The stored preservation event could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('preservation-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/institute-knowledge/preservation/command?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('event-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Preservation command read. The event, contribution, and checksums stay hidden.'
        : (payload?.error || 'The preservation command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('preservation-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('event-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Recording preservation…');
  try {
    const {response, payload} = await authorizedJson('/api/app/institute-knowledge/preservation', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('rik-pre'),
        contribution_id: form.elements.contribution_id.value,
        event_type: form.elements.event_type.value,
        before_checksum: form.elements.before_checksum.value,
        after_checksum: form.elements.after_checksum.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The preservation event could not be recorded.');
      return;
    }
    await loadEvents();
    if (payload.event_id) await showEvent(payload.event_id);
  } finally {
    button.disabled = false;
  }
});

loadInstituteKnowledge();
