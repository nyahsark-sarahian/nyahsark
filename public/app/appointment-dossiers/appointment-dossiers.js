import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

function setOwnerForms(canCoordinate) {
  for (const id of ['dossier-form', 'document-form', 'grant-form', 'set-form', 'finding-form', 'stage-form', 'transition-form']) {
    const form = document.getElementById(id);
    if (form) form.hidden = !canCoordinate;
  }
}

async function showDossier(dossierId) {
  const panel = document.getElementById('dossier-result');
  paintSurface(panel, 'loading', 'Loading dossier…');
  const {response, payload} = await authorizedJson(
    `/api/app/appointment-dossiers/dossier?dossier_id=${encodeURIComponent(dossierId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That dossier could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. Completeness is never suitability.`);
}

async function showFinding(findingId) {
  const panel = document.getElementById('finding-result');
  paintSurface(panel, 'loading', 'Loading finding…');
  const {response, payload} = await authorizedJson(
    `/api/app/appointment-dossiers/finding?finding_id=${encodeURIComponent(findingId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That finding could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.finding_status}. Completeness is never suitability.`);
}

async function showStage(stageId) {
  const panel = document.getElementById('stage-result');
  paintSurface(panel, 'loading', 'Loading review stage…');
  const {response, payload} = await authorizedJson(
    `/api/app/appointment-dossiers/stage?stage_id=${encodeURIComponent(stageId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That review stage could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. Substantive conclusions stay unexposed.`);
}

async function loadList(path, panelId, emptyCopy, readyCopy, firstId, show) {
  const panel = document.getElementById(panelId);
  paintSurface(panel, 'loading', 'Loading…');
  const listed = await authorizedJson(path);
  if (!requireSession(listed.response, listed.payload)) return listed;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'The list could not be loaded.');
    return listed;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', emptyCopy);
    return listed;
  }
  paintSurface(panel, 'ready', readyCopy(items));
  if (items[0]?.[firstId] && show) await show(items[0][firstId]);
  return listed;
}

async function loadAppointmentDossiers() {
  const home = await authorizedJson('/api/app/home');
  if (!requireSession(home.response, home.payload)) return;
  renderJourneyState(home.response, home.payload, {
    loading: 'Loading appointment dossiers…',
    empty: 'Sign in to organize authorized appointment files. Completeness is never suitability.',
    error: home.payload?.error || 'Appointment dossiers could not be loaded.'
  });
  if (!home.response.ok) return;
  const dossiers = await loadList(
    '/api/app/appointment-dossiers/dossiers',
    'dossier-list',
    'No appointment dossiers are listed. Completeness is never suitability.',
    (items) => items.map((item) => item.status).join('; ') + '. Completeness is never suitability.',
    'dossier_id',
    showDossier
  );
  if (dossiers?.payload) setOwnerForms(Boolean(dossiers.payload.can_coordinate));
  await loadList(
    '/api/app/appointment-dossiers/findings',
    'finding-list',
    'No requirement findings are listed. Completeness is never suitability.',
    (items) => items.map((item) => item.finding_status).join('; ') + '. Completeness is never suitability.',
    'finding_id',
    showFinding
  );
  await loadList(
    '/api/app/appointment-dossiers/queue',
    'queue-list',
    'No assigned review stages are listed. Substantive conclusions stay unexposed.',
    (items) => items.map((item) => item.stage_label).join('; ') + '. Substantive conclusions stay unexposed.',
    'stage_id',
    showStage
  );
}

async function postForm(form, path, body, resultId, loadingCopy, errorCopy, show, idKey) {
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById(resultId);
  button.disabled = true;
  paintSurface(panel, 'loading', loadingCopy);
  try {
    const {response, payload} = await authorizedJson(path, {method: 'POST', body: JSON.stringify(body)});
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || errorCopy);
      return;
    }
    await loadAppointmentDossiers();
    if (payload[idKey] && show) await show(payload[idKey]);
  } finally {
    button.disabled = false;
  }
}

document.getElementById('dossier-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const status = form.elements.namedItem('status').value;
    const {response, payload} = await authorizedJson(`/api/app/appointment-dossiers/dossiers/open?status=${encodeURIComponent(status)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('dossier-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Visible dossiers read. The reference, purpose, and labels stay hidden. Suitability is not scored.'
        : (payload?.error || 'The visible dossiers could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('appointment-dossier-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/appointment-dossiers/dossiers/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('dossier-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored dossier read. The reference, purpose, and labels stay hidden. No suitability score is recorded.'
        : (payload?.error || 'The stored dossier could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('dossier-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const dossierRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/appointment-dossiers/dossiers/command?request_id=${encodeURIComponent(dossierRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('dossier-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Dossier command read. The opaque reference and the purpose stay hidden. The draft command stays draft. Suitability is not scored.'
        : (payload?.error || 'The dossier command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('dossier-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/appointment-dossiers/dossiers', {
    request_id: requestId('dos-doss'),
    opaque_reference: form.elements.opaque_reference.value,
    purpose_summary: form.elements.purpose_summary.value,
    process_type_label: form.elements.process_type_label.value,
    classification_label: form.elements.classification_label.value,
    competent_authority_label: form.elements.competent_authority_label.value
  }, 'dossier-result', 'Opening dossier…', 'The dossier could not be opened.', showDossier, 'dossier_id');
});

document.getElementById('dossier-document-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('dossier-document-open-status');
  button.disabled = true;
  try {
    const documentStatus = form.elements.status.value;
    const query = documentStatus ? `?status=${encodeURIComponent(documentStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/appointment-dossiers/documents/open${query}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Stored dossier documents listed. The provenance stays hidden.'
        : (payload?.error || 'Stored dossier documents could not be listed.');
    }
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
    const documentRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/appointment-dossiers/documents/command?request_id=${encodeURIComponent(documentRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('dossier-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Document command read. The provenance and the object key stay hidden. The draft dossier command stays draft. No file is uploaded.'
        : (payload?.error || 'The document command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('document-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/appointment-dossiers/documents', {
    request_id: requestId('dos-doc'),
    dossier_id: form.elements.dossier_id.value,
    document_class: form.elements.document_class.value,
    provenance_summary: form.elements.provenance_summary.value
  }, 'dossier-result', 'Recording document…', 'The document could not be recorded.', showDossier, 'dossier_id');
});

document.getElementById('grant-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const status = form.elements.namedItem('status').value;
    const {response, payload} = await authorizedJson(`/api/app/appointment-dossiers/grants/open?status=${encodeURIComponent(status)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('dossier-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Visible grants read. The grantee and the dossier stay hidden. Suitability is not scored.'
        : (payload?.error || 'The visible grants could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('appointment-grant-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/appointment-dossiers/grants/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('dossier-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored grant read. The grantee stays hidden. The dossier stays draft.'
        : (payload?.error || 'The stored grant could not be read.')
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
    const grantRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/appointment-dossiers/grants/command?request_id=${encodeURIComponent(grantRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('dossier-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Grant command read. The grantee stays hidden. The received document command stays received. The draft dossier command stays draft.'
        : (payload?.error || 'The grant command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('grant-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/appointment-dossiers/grants', {
    request_id: requestId('dos-grn'),
    dossier_id: form.elements.dossier_id.value,
    grantee_subject: form.elements.grantee_subject.value,
    grant_scope: form.elements.grant_scope.value
  }, 'dossier-result', 'Recording grant…', 'The grant could not be recorded.', showDossier, 'dossier_id');
});

document.getElementById('appointment-set-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('appointment-set-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/appointment-dossiers/requirement-sets/open?status=APPROVED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'APPROVED' && item?.human_approved === true && item?.suitability_inferred === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible requirement sets keep the title hidden.'
        : (payload?.error || 'Visible requirement sets could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('appointment-set-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/appointment-dossiers/requirement-sets/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('finding-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored requirement set read. The slug, title, and process stay hidden. Human approval stays recorded.'
        : (payload?.error || 'The stored requirement set could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('set-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const setRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/appointment-dossiers/requirement-sets/command?request_id=${encodeURIComponent(setRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('finding-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Requirement set command read. The title and the process stay hidden. The stored human approval stays true. The active grant command stays active.'
        : (payload?.error || 'The requirement set command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('set-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/appointment-dossiers/requirement-sets', {
    request_id: requestId('dos-req'),
    public_slug: form.elements.public_slug.value,
    title: form.elements.title.value,
    process_type_label: form.elements.process_type_label.value,
    human_approved: form.elements.human_approved.checked
  }, 'finding-result', 'Approving set…', 'The requirement set could not be approved.', null, 'requirement_set_id');
});

document.getElementById('finding-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('finding-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/appointment-dossiers/findings/open?status=RECORDED');
    if (!requireSession(response, payload)) return;
    const findings = new Set(['PRESENT', 'MISSING', 'INVALID', 'EXPIRED', 'WAIVED', 'NOT_APPLICABLE']);
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'RECORDED' && findings.has(item?.finding_status) && item?.suitability_inferred === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible appointment findings keep the evidence hidden.'
        : (payload?.error || 'Visible appointment findings could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('finding-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const findingRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/appointment-dossiers/findings/command?request_id=${encodeURIComponent(findingRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('finding-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Finding command read. The evidence stays hidden. Suitability is not inferred. The approved set command stays approved.'
        : (payload?.error || 'The finding command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('finding-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/appointment-dossiers/findings', {
    request_id: requestId('dos-fnd'),
    dossier_id: form.elements.dossier_id.value,
    requirement_set_id: form.elements.requirement_set_id.value,
    document_class: form.elements.document_class.value,
    finding_status: form.elements.finding_status.value,
    evidence_summary: form.elements.evidence_summary.value
  }, 'finding-result', 'Recording finding…', 'The finding could not be recorded.', showFinding, 'finding_id');
});

document.getElementById('stage-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('stage-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/appointment-dossiers/stages/open?status=ASSIGNED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'ASSIGNED' && item?.conclusion_exposed === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible review stages keep the label hidden.'
        : (payload?.error || 'Visible review stages could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('stage-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const stageRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/appointment-dossiers/stages/command?request_id=${encodeURIComponent(stageRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('stage-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stage command read. The label, the due label, and the assignee stay hidden. The stored conclusion stays closed. The recorded finding command stays recorded.'
        : (payload?.error || 'The stage command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('stage-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/appointment-dossiers/stages', {
    request_id: requestId('dos-stg'),
    dossier_id: form.elements.dossier_id.value,
    stage_label: form.elements.stage_label.value,
    due_at_label: form.elements.due_at_label.value,
    assignee_subject: form.elements.assignee_subject.value
  }, 'stage-result', 'Opening stage…', 'The review stage could not be opened.', showStage, 'stage_id');
});

document.getElementById('transition-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const transitionRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/appointment-dossiers/transitions/command?request_id=${encodeURIComponent(transitionRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('stage-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Transition command read. The actor and the reason stay hidden. The stored conclusion stays closed. The assigned stage command stays assigned.'
        : (payload?.error || 'The transition command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('transition-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/appointment-dossiers/transitions', {
    request_id: requestId('dos-trn'),
    stage_id: form.elements.stage_id.value,
    to_status: form.elements.to_status.value,
    reason_summary: form.elements.reason_summary.value
  }, 'stage-result', 'Recording transition…', 'The stage could not be transitioned.', showStage, 'stage_id');
});

loadAppointmentDossiers();
