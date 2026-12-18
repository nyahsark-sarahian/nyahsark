import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

async function showCase(caseId) {
  const panel = document.getElementById('case-result');
  paintSurface(panel, 'loading', 'Loading tribunal case…');
  const {response, payload} = await authorizedJson(
    `/api/app/tribunal/case?case_id=${encodeURIComponent(caseId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That tribunal case could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.disclosure_label} · ${payload.procedural_status}. Canonical outcome is not implied.`
  );
}

async function showDocument(documentId) {
  const panel = document.getElementById('document-result');
  paintSurface(panel, 'loading', 'Loading tribunal filing…');
  const {response, payload} = await authorizedJson(
    `/api/app/tribunal/document?document_id=${encodeURIComponent(documentId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That tribunal filing could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.status} · ${payload.scan_status}. Filings stay private.`
  );
}

async function showEvent(eventId) {
  const panel = document.getElementById('event-result');
  paintSurface(panel, 'loading', 'Loading procedural notice…');
  const {response, payload} = await authorizedJson(
    `/api/app/tribunal/event?event_id=${encodeURIComponent(eventId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That procedural notice could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.disclosure_label} · ${payload.notification_status}. Live email is off.`
  );
}

async function loadCases() {
  const panel = document.getElementById('case-list');
  paintSurface(panel, 'loading', 'Loading tribunal cases…');
  const listed = await authorizedJson('/api/app/tribunal/cases');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Tribunal cases could not be loaded.');
    return;
  }
  const openForm = document.getElementById('open-case-form');
  const grantForm = document.getElementById('grant-form');
  const eventForm = document.getElementById('event-form');
  if (openForm) openForm.hidden = !listed.payload.can_publish;
  if (grantForm) grantForm.hidden = !listed.payload.can_publish;
  if (eventForm) eventForm.hidden = !listed.payload.can_publish;
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No tribunal cases are listed. Canonical outcome is not implied.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => `${item.public_ref} · ${item.procedural_status}`).join('; ')
      + '. Canonical outcome is not implied.'
  );
  if (items[0]?.case_id) await showCase(items[0].case_id);
}

async function loadDocuments() {
  const panel = document.getElementById('document-list');
  paintSurface(panel, 'loading', 'Loading tribunal filings…');
  const listed = await authorizedJson('/api/app/tribunal/documents');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Tribunal filings could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No tribunal filings are listed. Filings stay private.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => `${item.document_type} · ${item.status}`).join('; ')
      + '. Filings stay private.'
  );
  if (items[0]?.document_id) await showDocument(items[0].document_id);
}

async function loadEvents() {
  const panel = document.getElementById('event-list');
  paintSurface(panel, 'loading', 'Loading procedural notices…');
  const listed = await authorizedJson('/api/app/tribunal/events');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Procedural notices could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No procedural notices are listed. Live email is off.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => `${item.disclosure_label} · ${item.notification_status}`).join('; ')
      + '. Live email is off.'
  );
  if (items[0]?.event_id) await showEvent(items[0].event_id);
}

async function loadTribunal() {
  renderJourneyState('loading', 'Loading tribunal tracker…');
  const listed = await authorizedJson('/api/app/tribunal/cases');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    renderJourneyState('error', listed.payload?.error || 'Tribunal tracker could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  renderJourneyState(
    kind,
    kind === 'empty'
      ? 'No granted cases yet. Canonical outcome is not implied. Live email is off.'
      : 'Tribunal tracker loaded. Canonical outcome is not implied. Live email is off.'
  );
  await loadCases();
  await loadDocuments();
  await loadEvents();
  const query = new URLSearchParams(location.search);
  if (query.get('case_id')) await showCase(query.get('case_id'));
  if (query.get('document_id')) await showDocument(query.get('document_id'));
  if (query.get('event_id')) await showEvent(query.get('event_id'));
}

document.getElementById('tribunal-case-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('tribunal-case-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/tribunal/cases/open?status=OPEN');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const types = ['NULLITY', 'DISPENSATION', 'ADMINISTRATIVE', 'OTHER'];
    const steps = ['INTAKE', 'PENDING', 'IN_PROGRESS', 'AWAITING_PARTY', 'DECIDED', 'CLOSED', 'WITHDRAWN'];
    const safe = items?.every((item) => item?.status === 'OPEN' && types.includes(item?.case_type) && steps.includes(item?.procedural_status) && item?.canonical_outcome === false && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible cases keep the public reference hidden.'
        : (payload?.error || 'Visible cases could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('tribunal-case-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/tribunal/cases/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('case-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored tribunal case read. The case, tribunal, public reference, and disclosure label stay hidden. A canonical outcome is not implied. No file is uploaded.'
        : (payload?.error || 'The stored tribunal case could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('case-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/tribunal/cases/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('case-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Case command read. The case, tribunal, public reference, and disclosure label stay hidden. This open case is not a canonical outcome. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The case command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('open-case-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('case-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Opening tribunal case…');
  try {
    const {response, payload} = await authorizedJson('/api/app/tribunal/cases', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('tri-case'),
        tribunal_id: form.elements.tribunal_id.value,
        public_ref: form.elements.public_ref.value,
        case_type: form.elements.case_type.value,
        disclosure_label: form.elements.disclosure_label.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The tribunal case could not be opened.');
      return;
    }
    await loadCases();
    if (payload.case_id) await showCase(payload.case_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('tribunal-grant-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('tribunal-grant-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/tribunal/grants/open?status=ACTIVE');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'ACTIVE' && ['PARTY', 'REPRESENTATIVE', 'TRIBUNAL_STAFF', 'OBSERVER'].includes(item?.role) && item?.canonical_outcome === false && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible grants keep the case hidden.'
        : (payload?.error || 'Visible grants could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('tribunal-grant-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/tribunal/grants/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('grant-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored tribunal grant read. The grant, case, and grantee stay hidden. A canonical outcome is not implied. No file is uploaded.'
        : (payload?.error || 'The stored tribunal grant could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('grant-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/tribunal/grants/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('grant-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Grant command read. The grant, case, and grantee stay hidden. This active grant is not a canonical outcome. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The grant command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('grant-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('case-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Granting tribunal access…');
  try {
    const {response, payload} = await authorizedJson('/api/app/tribunal/grants', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('tri-grant'),
        case_id: form.elements.case_id.value,
        grantee_subject: form.elements.grantee_subject.value,
        role: form.elements.role.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The tribunal grant could not be recorded.');
      return;
    }
    await loadCases();
  } finally {
    button.disabled = false;
  }
});

document.getElementById('tribunal-document-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('tribunal-document-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/tribunal/documents/open?status=RECEIVED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'RECEIVED' && ['PETITION', 'MANDATE', 'EVIDENCE', 'DECREE', 'CORRESPONDENCE', 'OTHER'].includes(item?.document_type) && item?.scan_status === 'QUEUED' && item?.disclosure_state === 'PRIVATE' && item?.receipt_issued === true && item?.canonical_outcome === false && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible documents keep the file name hidden.'
        : (payload?.error || 'Visible documents could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('tribunal-document-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/tribunal/documents/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('document-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored tribunal filing read. The filing, case, file name, and checksum stay hidden. No file was uploaded. A canonical outcome is not implied.'
        : (payload?.error || 'The stored tribunal filing could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('document-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/tribunal/documents/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('document-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Filing command read. The filing, case, file name, and checksum stay hidden. No file was uploaded. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The filing command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('document-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('document-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Submitting filing metadata…');
  try {
    const {response, payload} = await authorizedJson('/api/app/tribunal/documents', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('tri-doc'),
        case_id: form.elements.case_id.value,
        document_type: form.elements.document_type.value,
        file_name: form.elements.file_name.value,
        content_checksum: form.elements.content_checksum.value,
        version_label: form.elements.version_label.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The tribunal filing could not be submitted.');
      return;
    }
    await loadDocuments();
    if (payload.document_id) await showDocument(payload.document_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('event-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/tribunal/events/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('event-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored status event read. The case and the disclosure label stay hidden. The notice stays queued and no email was sent.'
        : (payload?.error || 'The stored status event could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('event-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/tribunal/events/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('event-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Status command read. The notice, case, and disclosure label stay hidden. No email was sent. Faith was not inferred.'
        : (payload?.error || 'The status command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('event-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('event-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Recording procedural notice…');
  try {
    const {response, payload} = await authorizedJson('/api/app/tribunal/events', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('tri-evt'),
        case_id: form.elements.case_id.value,
        procedural_status: form.elements.procedural_status.value,
        disclosure_label: form.elements.disclosure_label.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The procedural notice could not be recorded.');
      return;
    }
    await loadEvents();
    if (payload.event_id) await showEvent(payload.event_id);
  } finally {
    button.disabled = false;
  }
});

loadTribunal();
