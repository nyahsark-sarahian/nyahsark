import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

function setOwnerForms(canModerate) {
  for (const id of [
    'consultation-form', 'grant-form', 'response-form', 'withdraw-form',
    'material-form', 'progress-form', 'synthesis-form', 'approve-form'
  ]) {
    const form = document.getElementById(id);
    if (form) form.hidden = !canModerate;
  }
}

async function showConsultation(consultationId) {
  const panel = document.getElementById('consultation-result');
  paintSurface(panel, 'loading', 'Loading consultation…');
  const {response, payload} = await authorizedJson(
    `/api/app/synodal-consultation/consultation?consultation_id=${encodeURIComponent(consultationId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That consultation could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. Faith is never inferred.`);
}

async function showResponse(responseId) {
  const panel = document.getElementById('response-result');
  paintSurface(panel, 'loading', 'Loading response…');
  const {response, payload} = await authorizedJson(
    `/api/app/synodal-consultation/response?response_id=${encodeURIComponent(responseId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That response could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. Faith is never inferred.`);
}

async function showMaterial(materialId) {
  const panel = document.getElementById('material-result');
  paintSurface(panel, 'loading', 'Loading material…');
  const {response, payload} = await authorizedJson(
    `/api/app/synodal-consultation/material?material_id=${encodeURIComponent(materialId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That material could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. Drafts do not leak.`);
}

async function showSynthesis(synthesisRunId) {
  const panel = document.getElementById('synthesis-result');
  paintSurface(panel, 'loading', 'Loading synthesis…');
  const {response, payload} = await authorizedJson(
    `/api/app/synodal-consultation/synthesis-run?synthesis_run_id=${encodeURIComponent(synthesisRunId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That synthesis run could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. AI cannot author a final consultation conclusion.`);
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

async function loadSynodalConsultation() {
  const home = await authorizedJson('/api/app/home');
  if (!requireSession(home.response, home.payload)) return;
  renderJourneyState(home.response, home.payload, {
    loading: 'Loading synodal consultation…',
    empty: 'Sign in to submit Catholic consultation responses. Faith is never inferred.',
    error: home.payload?.error || 'Synodal consultation could not be loaded.'
  });
  if (!home.response.ok) return;
  const consultations = await loadList(
    '/api/app/synodal-consultation/consultations',
    'consultation-list',
    'No synodal consultations are listed. Faith is never inferred.',
    (items) => items.map((item) => item.title).join('; ') + '. Faith is never inferred.',
    'consultation_id',
    showConsultation
  );
  if (consultations?.payload) setOwnerForms(Boolean(consultations.payload.can_moderate));
  await loadList(
    '/api/app/synodal-consultation/materials',
    'material-list',
    'No approved discussion materials are listed. Drafts do not leak.',
    (items) => items.map((item) => item.title).join('; ') + '. Drafts do not leak.',
    'material_id',
    showMaterial
  );
  await loadList(
    '/api/app/synodal-consultation/synthesis',
    'synthesis-list',
    'No synthesis drafts are listed. AI cannot author a final consultation conclusion.',
    (items) => items.map((item) => item.status).join('; ') + '. AI cannot author a final consultation conclusion.',
    'synthesis_run_id',
    showSynthesis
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
    await loadSynodalConsultation();
    if (payload[idKey] && show) await show(payload[idKey]);
  } finally {
    button.disabled = false;
  }
}

document.getElementById('synod-consultation-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('synod-consultation-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/synodal-consultation/consultations/open?status=OPEN');
    if (!requireSession(response, payload)) return;
    const modes = new Set(['PUBLIC', 'INVITED', 'ANONYMOUS', 'PSEUDONYMOUS', 'IDENTIFIED']);
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'OPEN' && modes.has(item?.participation_mode) && item?.ai_final_conclusion === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible synod consultations keep the title hidden.'
        : (payload?.error || 'Visible synod consultations could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('synod-consultation-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/synodal-consultation/consultations/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('consultation-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored consultation read. The slug, title, and purpose stay hidden. Faith is not inferred.'
        : (payload?.error || 'The stored consultation could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('consultation-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const consultationRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/synodal-consultation/consultations/command?request_id=${encodeURIComponent(consultationRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('consultation-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Consultation command read. The title and the purpose stay hidden. Faith is not inferred. A replay does not change this command.'
        : (payload?.error || 'The consultation command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('consultation-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/synodal-consultation/consultations', {
    request_id: requestId('syn-con'),
    public_slug: form.elements.public_slug.value,
    title: form.elements.title.value,
    purpose_summary: form.elements.purpose_summary.value,
    participation_mode: form.elements.participation_mode.value
  }, 'consultation-result', 'Opening consultation…', 'The consultation could not be opened.', showConsultation, 'consultation_id');
});

document.getElementById('synod-grant-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('synod-grant-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/synodal-consultation/grants/open?status=ACTIVE');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'ACTIVE' && item?.ai_final_conclusion === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible synod grants keep the participant hidden.'
        : (payload?.error || 'Visible synod grants could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('synod-grant-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/synodal-consultation/grants/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('consultation-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored grant read. The participant stays hidden. The consultation stays open.'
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
    const {response, payload} = await authorizedJson(`/api/app/synodal-consultation/grants/command?request_id=${encodeURIComponent(grantRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('consultation-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Grant command read. The participant stays hidden. Faith is not inferred. The open consultation command stays open.'
        : (payload?.error || 'The grant command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('grant-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/synodal-consultation/grants', {
    request_id: requestId('syn-grn'),
    consultation_id: form.elements.consultation_id.value,
    participant_subject: form.elements.participant_subject.value
  }, 'consultation-result', 'Recording grant…', 'The grant could not be recorded.', showConsultation, 'consultation_id');
});

document.getElementById('synod-response-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('synod-response-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/synodal-consultation/responses/open?status=SUBMITTED');
    if (!requireSession(response, payload)) return;
    const choices = new Set(['IDENTIFIED', 'PSEUDONYMOUS', 'ANONYMOUS']);
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'SUBMITTED' && choices.has(item?.privacy_choice) && item?.ai_final_conclusion === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible synod responses keep the answer hidden.'
        : (payload?.error || 'Visible synod responses could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('synod-response-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/synodal-consultation/responses/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('response-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored response read. The participant, the answer, and the acknowledgment stay hidden. The consultation stays open.'
        : (payload?.error || 'The stored response could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('response-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const responseRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/synodal-consultation/responses/command?request_id=${encodeURIComponent(responseRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('response-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Response command read. The participant and the acknowledgment stay hidden. The answer stays on the response detail. Faith is not inferred. A later withdrawal does not change this command.'
        : (payload?.error || 'The response command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('response-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/synodal-consultation/responses', {
    request_id: requestId('syn-rsp'),
    consultation_id: form.elements.consultation_id.value,
    participant_subject: form.elements.participant_subject.value,
    answer_summary: form.elements.answer_summary.value,
    privacy_choice: form.elements.privacy_choice.value
  }, 'response-result', 'Submitting response…', 'The response could not be submitted.', showResponse, 'response_id');
});

document.getElementById('withdraw-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const withdrawalRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/synodal-consultation/withdraw/command?request_id=${encodeURIComponent(withdrawalRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('response-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Withdrawal command read. The response stays hidden. Faith is not inferred. The submitted response command stays submitted.'
        : (payload?.error || 'The withdrawal command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('withdraw-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/synodal-consultation/withdraw', {
    request_id: requestId('syn-wdr'),
    response_id: form.elements.response_id.value
  }, 'response-result', 'Withdrawing response…', 'The response could not be withdrawn.', showResponse, 'response_id');
});

document.getElementById('synod-material-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('synod-material-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/synodal-consultation/materials/open?status=APPROVED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'APPROVED' && Number.isInteger(item?.version_number) && item?.version_number >= 1 && item?.ai_final_conclusion === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible synod materials keep the title hidden.'
        : (payload?.error || 'Visible synod materials could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('synod-material-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/synodal-consultation/materials/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('material-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored material read. The slug, title, source, and body stay hidden. The consultation stays open.'
        : (payload?.error || 'The stored material could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('material-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const materialRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/synodal-consultation/materials/command?request_id=${encodeURIComponent(materialRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('material-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Material command read. The title and the source stay hidden. The body stays on the material detail. Faith is not inferred. A later progress record does not change this command.'
        : (payload?.error || 'The material command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('material-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/synodal-consultation/materials', {
    request_id: requestId('syn-mat'),
    consultation_id: form.elements.consultation_id.value,
    public_slug: form.elements.public_slug.value,
    title: form.elements.title.value,
    source_label: form.elements.source_label.value,
    language_tag: 'en',
    body_summary: form.elements.body_summary.value
  }, 'material-result', 'Publishing material…', 'The material could not be published.', showMaterial, 'material_id');
});

document.getElementById('progress-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('progress-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/synodal-consultation/progress/open?status=RECORDED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'RECORDED' && Number.isInteger(item?.progress_percent) && item?.progress_percent >= 0 && item?.progress_percent <= 100 && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible material progress keeps the participant hidden.'
        : (payload?.error || 'Visible material progress could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('progress-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const progressRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/synodal-consultation/progress/command?request_id=${encodeURIComponent(progressRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('material-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Progress command read. The participant stays hidden. Faith is not inferred. A later synthesis does not change this command.'
        : (payload?.error || 'The progress command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('progress-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/synodal-consultation/progress', {
    request_id: requestId('syn-prg'),
    material_id: form.elements.material_id.value,
    participant_subject: form.elements.participant_subject.value,
    progress_percent: Number(form.elements.progress_percent.value)
  }, 'material-result', 'Recording progress…', 'Progress could not be recorded.', showMaterial, 'material_id');
});

document.getElementById('synthesis-theme-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const note = document.getElementById('synthesis-theme-open-status');
  button.disabled = true;
  try {
    const themeStatus = form.elements.status.value;
    const query = themeStatus ? `?status=${encodeURIComponent(themeStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/synodal-consultation/themes/open${query}`);
    if (!requireSession(response, payload)) return;
    if (note) {
      note.textContent = response.ok
        ? 'Stored synthesis themes listed. The label stays hidden.'
        : (payload?.error || 'Stored synthesis themes could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('synthesis-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('synthesis-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/synodal-consultation/synthesis/open?status=DRAFT');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'DRAFT' && item?.human_approved === false && item?.ai_final_conclusion === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible synthesis runs keep the theme hidden.'
        : (payload?.error || 'Visible synthesis runs could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('synthesis-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const synthesisRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/synodal-consultation/synthesis/command?request_id=${encodeURIComponent(synthesisRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('synthesis-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Synthesis command read. The narrative summaries stay hidden. The method stays on the synthesis detail. Faith is not inferred. A later approval does not change this command.'
        : (payload?.error || 'The synthesis command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('synthesis-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/synodal-consultation/synthesis', {
    request_id: requestId('syn-syn'),
    consultation_id: form.elements.consultation_id.value,
    method_summary: form.elements.method_summary.value,
    coverage_summary: form.elements.coverage_summary.value,
    minority_themes_summary: form.elements.minority_themes_summary.value,
    theme_label: form.elements.theme_label.value
  }, 'synthesis-result', 'Creating synthesis…', 'The synthesis could not be created.', showSynthesis, 'synthesis_run_id');
});

document.getElementById('approve-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const approvalRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/synodal-consultation/approve/command?request_id=${encodeURIComponent(approvalRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('synthesis-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Approval command read. The synthesis stays hidden. An AI conclusion stays false. The draft command stays a draft.'
        : (payload?.error || 'The approval command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('approve-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/synodal-consultation/approve', {
    request_id: requestId('syn-apr'),
    synthesis_run_id: form.elements.synthesis_run_id.value,
    human_approved: form.elements.human_approved.checked
  }, 'synthesis-result', 'Approving synthesis…', 'The synthesis could not be approved.', showSynthesis, 'synthesis_run_id');
});

loadSynodalConsultation();
