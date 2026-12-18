import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

async function respond(assignmentId, action) {
  const {response, payload} = await authorizedJson('/api/app/artisan/assignments/respond', {
    method: 'POST',
    body: JSON.stringify({
      request_id: requestId('artisan-respond'),
      assignment_id: assignmentId,
      action
    })
  });
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    renderJourneyState('error', payload?.error || 'The assignment could not be updated.');
    return;
  }
  await loadWorkspace();
  if (payload.assignment_id) await openAssignment(payload.assignment_id);
}

function assignmentActions(item) {
  const row = document.createElement('div');
  row.className = 'action-row';
  const offered = item.status === 'OFFERED';
  const actions = offered
    ? [['ACCEPT', 'Accept'], ['DECLINE', 'Decline'], ['REQUEST_HELP', 'Request help']]
    : [['REQUEST_HELP', 'Request help']];
  for (const [action, label] of actions) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'button light';
    button.textContent = label;
    button.addEventListener('click', async () => {
      button.disabled = true;
      try {
        await respond(item.assignment_id, action);
      } finally {
        button.disabled = false;
      }
    });
    row.append(button);
  }
  return row;
}

async function openAssignment(assignmentId) {
  const panel = document.getElementById('assignment-history');
  paintSurface(panel, 'loading', 'Loading assignment…');
  const detail = await authorizedJson(
    `/api/app/artisan/assignment?assignment_id=${encodeURIComponent(assignmentId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Assignment could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${detail.payload.title} (${detail.payload.status}${detail.payload.support_needed ? ', help requested' : ''}). Identity verification stays disabled.`
  );
}

async function openTimeEntry(timeEntryId) {
  const panel = document.getElementById('time-history');
  paintSurface(panel, 'loading', 'Loading time entry…');
  const detail = await authorizedJson(
    `/api/app/artisan/time?time_entry_id=${encodeURIComponent(timeEntryId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Time entry could not be loaded.');
    return;
  }
  const ended = detail.payload.ended_at ? new Date(detail.payload.ended_at * 1000).toLocaleString() : 'open';
  const note = detail.payload.note ? `: ${detail.payload.note}` : '';
  paintSurface(
    panel,
    'ready',
    `${detail.payload.status} · ${new Date(detail.payload.started_at * 1000).toLocaleString()} → ${ended}${note}. Identity verification stays disabled.`
  );
}

function unixFromLocal(value) {
  const ms = Date.parse(value);
  if (!Number.isFinite(ms)) return null;
  return Math.floor(ms / 1000);
}

function fillAssignmentSelect(form, assignments) {
  if (!form) return;
  const select = form.elements.namedItem('assignment_id');
  while (select.options.length > 1) select.remove(1);
  for (const item of assignments || []) {
    const option = document.createElement('option');
    option.value = item.assignment_id;
    option.textContent = `${item.title} (${item.status})`;
    select.append(option);
  }
  form.hidden = false;
}

function fillTimeForm(assignments) {
  fillAssignmentSelect(document.getElementById('time-form'), assignments);
}

function fillProgressForm(assignments) {
  fillAssignmentSelect(document.getElementById('progress-form'), assignments);
}

function fillHelpForm(assignments) {
  fillAssignmentSelect(document.getElementById('help-form'), assignments);
}

function fillScheduleForm() {
  const form = document.getElementById('schedule-form');
  if (form) form.hidden = false;
}

function fillAssessmentForm() {
  const form = document.getElementById('assessment-form');
  if (form) form.hidden = false;
}

function fillInstructionForm(assignments) {
  fillAssignmentSelect(document.getElementById('instruction-form'), assignments);
}

function fillAbilityForm(assignments, assessments) {
  fillAssignmentSelect(document.getElementById('ability-form'), assignments);
  const form = document.getElementById('ability-form');
  if (!form) return;
  const select = form.elements.namedItem('assessment_id');
  while (select.options.length > 1) select.remove(1);
  for (const item of assessments || []) {
    if (item.status !== 'SUBMITTED' && item.status !== 'REVIEWED') continue;
    const option = document.createElement('option');
    option.value = item.assessment_id;
    option.textContent = `${item.motor_level}/${item.attention_level}/${item.communication_level} (${item.status})`;
    select.append(option);
  }
  form.hidden = !assignments?.length || select.options.length < 2;
}

function fillSkillsProgramForm() {
  const form = document.getElementById('skills-program-form');
  if (form) form.hidden = false;
}

function fillSkillsEnrollForm(programs) {
  const form = document.getElementById('skills-enroll-form');
  if (!form) return;
  const select = form.elements.namedItem('program_id');
  while (select.options.length > 1) select.remove(1);
  for (const item of programs || []) {
    const option = document.createElement('option');
    option.value = item.program_id;
    option.textContent = item.title;
    select.append(option);
  }
  form.hidden = select.options.length < 2;
}

function fillSkillsModuleForm(programs) {
  const form = document.getElementById('skills-module-form');
  if (!form) return;
  const select = form.elements.namedItem('program_id');
  while (select.options.length > 1) select.remove(1);
  for (const item of programs || []) {
    const option = document.createElement('option');
    option.value = item.program_id;
    option.textContent = item.title;
    select.append(option);
  }
  form.hidden = select.options.length < 2;
}

function fillSkillsProgressForm(enrollments, modules) {
  const form = document.getElementById('skills-progress-form');
  if (!form) return;
  const enrollmentSelect = form.elements.namedItem('enrollment_id');
  const moduleSelect = form.elements.namedItem('module_id');
  while (enrollmentSelect.options.length > 1) enrollmentSelect.remove(1);
  while (moduleSelect.options.length > 1) moduleSelect.remove(1);
  for (const item of enrollments || []) {
    const option = document.createElement('option');
    option.value = item.enrollment_id;
    option.textContent = item.status;
    enrollmentSelect.append(option);
  }
  for (const item of modules || []) {
    const option = document.createElement('option');
    option.value = item.module_id;
    option.textContent = `${item.title} (${item.step_order})`;
    moduleSelect.append(option);
  }
  form.hidden = enrollmentSelect.options.length < 2 || moduleSelect.options.length < 2;
}

async function loadProfile() {
  const panel = document.getElementById('profile-history');
  paintSurface(panel, 'loading', 'Loading private profile…');
  const detail = await authorizedJson('/api/app/artisan/profile');
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Profile could not be loaded.');
    return;
  }
  if (detail.payload.state === 'empty') {
    paintSurface(panel, 'empty', 'No private artisan profile is linked yet. Identity verification stays disabled.');
    return;
  }
  const name = detail.payload.participant?.display_name || 'Private profile';
  paintSurface(
    panel,
    'ready',
    `${name}. Privacy ${detail.payload.participant?.privacy_level || 'PRIVATE'}. Identity verification stays disabled. Faith is never inferred.`
  );
}

document.getElementById('artisan-workspace-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('artisan-workspace-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/artisan/workspace/open?privacy_level=PRIVATE');
    if (!requireSession(response, payload)) return;
    const safe = payload?.state === 'ready'
      && payload.privacy_level === 'PRIVATE'
      && payload.identity_verification?.enabled === false
      && payload.faith_inferred === false;
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false
        ? 'The visible workspace keeps the display name hidden.'
        : (payload?.error || 'The visible workspace could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('artisan-profile-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/profile/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('profile-history'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Recorded profile read. The participant and display name stay hidden. Identity verification stays disabled. Faith was not inferred and no payment ran.'
        : (payload?.error || 'The artisan profile could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('artisan-profile-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('artisan-profile-open-status');
  button.disabled = true;
  try {
    const profileStatus = form.elements.status.value;
    const query = profileStatus ? `?status=${encodeURIComponent(profileStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/artisan/profile/open${query}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Stored artisan profiles listed. The display name stays hidden.'
        : (payload?.error || 'Stored artisan profiles could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('artisan-profile-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/profile?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('profile-history'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Profile command read. The participant and display name stay hidden. Identity verification stays disabled. Faith was not inferred and no payment ran.'
        : (payload?.error || 'The artisan profile could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('instruction-step-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/instructions/steps/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('instruction-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored instruction step read. The step text stays hidden.'
        : (payload?.error || 'The stored instruction step could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('instruction-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/instructions/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('instruction-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored instruction pack read. The pack, title, and steps stay hidden.'
        : (payload?.error || 'The stored instruction pack could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('instruction-step-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const note = document.getElementById('instruction-step-open-status');
  button.disabled = true;
  try {
    const stepStatus = form.elements.status.value;
    const query = stepStatus ? `?status=${encodeURIComponent(stepStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/artisan/instructions/steps/open${query}`);
    if (!requireSession(response, payload)) return;
    if (note) {
      note.textContent = response.ok
        ? 'Stored instruction steps listed. The step text stays hidden.'
        : (payload?.error || 'Stored instruction steps could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('instruction-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('instruction-open-status');
  button.disabled = true;
  try {
    const packStatus = form.elements.status.value;
    const query = packStatus ? `?status=${encodeURIComponent(packStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/artisan/instructions/open${query}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Stored instruction packs listed. The title and steps stay hidden.'
        : (payload?.error || 'Stored instruction packs could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('instruction-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/instructions?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('instruction-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Instruction pack command read. The pack, title, and steps stay hidden. The catalog stays unpublished. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The instruction pack could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

async function loadInstructionList() {
  const panel = document.getElementById('instruction-list');
  paintSurface(panel, 'loading', 'Loading instruction packs…');
  const listed = await authorizedJson('/api/app/artisan/instructions');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Instruction packs could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  const notes = (listed.payload.items || []).map((item) => `${item.title} (${item.format})`).join(', ');
  paintSurface(
    panel,
    kind,
    kind === 'empty'
      ? 'No instruction packs yet. Identity verification stays disabled.'
      : `${notes}. Identity verification stays disabled.`
  );
}

async function openInstruction(packId) {
  const panel = document.getElementById('instruction-history');
  paintSurface(panel, 'loading', 'Loading instruction pack…');
  const detail = await authorizedJson(
    `/api/app/artisan/instruction?pack_id=${encodeURIComponent(packId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Instruction pack could not be loaded.');
    return;
  }
  const steps = (detail.payload.steps || []).map((step) => `Step ${step.step_number}: ${step.body}`).join(' ');
  paintSurface(
    panel,
    'ready',
    `${detail.payload.title} (${detail.payload.format}, ${detail.payload.status}). ${steps} Identity verification stays disabled.`
  );
  const publishForm = document.getElementById('instruction-publish-form');
  if (publishForm) {
    publishForm.hidden = detail.payload.status !== 'DRAFT';
    const packField = publishForm.elements.namedItem('pack_id');
    if (packField) packField.value = packId;
  }
}

document.getElementById('assessment-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('assessment-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/artisan/assessments/open?status=DRAFT');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const levels = ['UNKNOWN', 'SUPPORT', 'GUIDED', 'INDEPENDENT'];
    const safe = items?.every((item) => item?.status === 'DRAFT' && levels.includes(item?.motor_level) && levels.includes(item?.attention_level) && levels.includes(item?.communication_level) && item?.auto_assigned === false && item?.public === false && item?.file_uploaded === false && item?.kyc_live === false && item?.emergency_dispatch === false && item?.live_email === false && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Visible skill assessments keep the notes hidden.'
        : (payload?.error || 'Visible skill assessments could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('assessment-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/assessments/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('assessment-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored skill assessment read. The assessment, notes, and accommodations stay hidden. This is not a medical diagnosis.'
        : (payload?.error || 'The stored skill assessment could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('assessment-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/assessments?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('assessment-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Skill assessment command read. The assessment, notes, and accommodations stay hidden. This is not a medical diagnosis. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The skill assessment could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

async function loadAssessmentList() {
  const panel = document.getElementById('assessment-list');
  paintSurface(panel, 'loading', 'Loading skill assessments…');
  const listed = await authorizedJson('/api/app/artisan/assessments');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Skill assessments could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  const notes = (listed.payload.items || []).map((item) => `${item.status} motor ${item.motor_level}`).join(', ');
  paintSurface(
    panel,
    kind,
    kind === 'empty'
      ? 'No skill assessments yet. Identity verification stays disabled. This is not a medical diagnosis.'
      : `${notes}. Identity verification stays disabled. This is not a medical diagnosis.`
  );
}

async function openAssessment(assessmentId) {
  const panel = document.getElementById('assessment-history');
  paintSurface(panel, 'loading', 'Loading skill assessment…');
  const detail = await authorizedJson(
    `/api/app/artisan/assessment?assessment_id=${encodeURIComponent(assessmentId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Skill assessment could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${detail.payload.status} motor ${detail.payload.motor_level}. Identity verification stays disabled. This is not a medical diagnosis. Work is not auto-assigned.`
  );
  const submitForm = document.getElementById('assessment-submit-form');
  if (submitForm) {
    submitForm.hidden = detail.payload.status !== 'DRAFT';
    const assessmentField = submitForm.elements.namedItem('assessment_id');
    if (assessmentField) assessmentField.value = assessmentId;
  }
}

document.getElementById('schedule-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('schedule-open-status');
  const categories = new Set(['WORK', 'BREAK', 'COACHING', 'TRAINING', 'OTHER']);
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/artisan/schedules/open?status=SCHEDULED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'SCHEDULED' && categories.has(item?.category) && item?.faith_scope === 'CATHOLIC' && item?.public === false && item?.file_uploaded === false && item?.kyc_live === false && item?.emergency_dispatch === false && item?.live_email === false && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Visible schedules keep the note hidden.'
        : (payload?.error || 'Visible schedules could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('schedule-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/schedules/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('schedule-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored schedule read. The schedule, participant, hours, and note stay hidden.'
        : (payload?.error || 'The stored schedule could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('schedule-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/schedules?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('schedule-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Schedule command read. The schedule, participant, hours, and note stay hidden. There is no emergency dispatch. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The schedule could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

async function loadScheduleList() {
  const panel = document.getElementById('schedule-list');
  paintSurface(panel, 'loading', 'Loading schedule…');
  const listed = await authorizedJson('/api/app/artisan/schedules');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Schedule could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  const notes = (listed.payload.items || []).map((item) => `${item.category} (${item.status})`).join(', ');
  paintSurface(
    panel,
    kind,
    kind === 'empty'
      ? 'No schedule entries yet. Identity verification stays disabled.'
      : `${notes}. Identity verification stays disabled.`
  );
}

async function openSchedule(scheduleId) {
  const panel = document.getElementById('schedule-history');
  paintSurface(panel, 'loading', 'Loading schedule…');
  const detail = await authorizedJson(
    `/api/app/artisan/schedule?schedule_id=${encodeURIComponent(scheduleId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Schedule could not be loaded.');
    return;
  }
  const starts = new Date(detail.payload.starts_at * 1000).toLocaleString();
  const ends = new Date(detail.payload.ends_at * 1000).toLocaleString();
  const note = detail.payload.note ? `: ${detail.payload.note}` : '';
  paintSurface(
    panel,
    'ready',
    `${detail.payload.category} (${detail.payload.status}) · ${detail.payload.timezone} · ${starts} → ${ends}${note}. Identity verification stays disabled.`
  );
  const changeForm = document.getElementById('schedule-change-form');
  if (changeForm) {
    changeForm.hidden = detail.payload.status !== 'SCHEDULED';
    const scheduleField = changeForm.elements.namedItem('schedule_id');
    if (scheduleField) scheduleField.value = scheduleId;
  }
}

async function loadScheduleChangeList() {
  const panel = document.getElementById('schedule-change-list');
  paintSurface(panel, 'loading', 'Loading schedule changes…');
  const listed = await authorizedJson('/api/app/artisan/schedules/changes');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Schedule changes could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  const notes = (listed.payload.items || []).map((item) => item.status).join(', ');
  paintSurface(
    panel,
    kind,
    kind === 'empty'
      ? 'No schedule change requests yet. Identity verification stays disabled.'
      : `${notes}. Identity verification stays disabled.`
  );
}

async function openScheduleChange(changeId) {
  const panel = document.getElementById('schedule-change-history');
  paintSurface(panel, 'loading', 'Loading schedule change…');
  const detail = await authorizedJson(
    `/api/app/artisan/schedules/change?change_id=${encodeURIComponent(changeId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Schedule change could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${detail.payload.status}: ${detail.payload.reason}. Identity verification stays disabled.`
  );
}

document.getElementById('ability-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('ability-open-status');
  const levels = new Set(['UNKNOWN', 'SUPPORT', 'GUIDED', 'INDEPENDENT']);
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/artisan/abilities/open?motor_requirement=SUPPORT');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.motor_requirement === 'SUPPORT' && levels.has(item?.attention_requirement) && levels.has(item?.communication_requirement) && item?.auto_assigned === false && item?.faith_scope === 'CATHOLIC' && item?.public === false && item?.file_uploaded === false && item?.kyc_live === false && item?.emergency_dispatch === false && item?.live_email === false && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Visible ability links keep the rationale hidden.'
        : (payload?.error || 'Visible ability links could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('ability-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/abilities/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('ability-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored ability link read. The assignment, assessment, and rationale stay hidden. Work is not auto-assigned.'
        : (payload?.error || 'The stored ability link could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('ability-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/abilities?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('ability-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Ability link command read. The assignment, assessment, participant, and rationale stay hidden. Work is not auto-assigned. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The ability link could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

async function loadAbilityList() {
  const panel = document.getElementById('ability-list');
  paintSurface(panel, 'loading', 'Loading ability links…');
  const listed = await authorizedJson('/api/app/artisan/abilities');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Ability links could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  paintSurface(
    panel,
    kind,
    kind === 'empty'
      ? 'No assignment ability links yet. Identity verification stays disabled. Work is not auto-assigned.'
      : `${listed.payload.items.length} ability links. Identity verification stays disabled. Work is not auto-assigned.`
  );
}

async function openAbility(assignmentId) {
  const panel = document.getElementById('ability-history');
  paintSurface(panel, 'loading', 'Loading ability link…');
  const detail = await authorizedJson(
    `/api/app/artisan/ability?assignment_id=${encodeURIComponent(assignmentId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Ability link could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `Motor ${detail.payload.motor_requirement}, attention ${detail.payload.attention_requirement}, communication ${detail.payload.communication_requirement}. Identity verification stays disabled. Work is not auto-assigned. This is not a medical diagnosis.`
  );
}

document.getElementById('skills-program-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('skills-program-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/artisan/skills/programs/open?status=PUBLISHED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'PUBLISHED' && item?.punitive_grading === false && item?.faith_scope === 'CATHOLIC' && item?.public === false && item?.file_uploaded === false && item?.kyc_live === false && item?.emergency_dispatch === false && item?.live_email === false && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Visible skills programs keep the title hidden.'
        : (payload?.error || 'Visible skills programs could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('skills-program-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/skills/programs/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('skills-program-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored skills program read. The program, title, summary, and notes stay hidden. Grading stays off.'
        : (payload?.error || 'The stored skills program could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('skills-program-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/skills/programs?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('skills-program-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Skills program command read. The program, title, summary, and notes stay hidden. The catalog stays unpublished. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The skills program could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

async function loadSkillsProgramList() {
  const panel = document.getElementById('skills-program-list');
  paintSurface(panel, 'loading', 'Loading skills programs…');
  const listed = await authorizedJson('/api/app/artisan/skills/programs');
  if (!requireSession(listed.response, listed.payload)) return listed.payload;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Skills programs could not be loaded.');
    return listed.payload;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  const notes = (listed.payload.items || []).map((item) => item.title).join(', ');
  paintSurface(
    panel,
    kind,
    kind === 'empty'
      ? 'No skills programs yet. Identity verification stays disabled. Punitive grading stays off.'
      : `${notes}. Identity verification stays disabled. Punitive grading stays off.`
  );
  fillSkillsEnrollForm(listed.payload.items);
  fillSkillsModuleForm(listed.payload.items);
  return listed.payload;
}

async function openSkillsProgram(programId) {
  const panel = document.getElementById('skills-program-history');
  paintSurface(panel, 'loading', 'Loading skills program…');
  const detail = await authorizedJson(
    `/api/app/artisan/skills/program?program_id=${encodeURIComponent(programId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Skills program could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${detail.payload.title} (${detail.payload.status}). Punitive grading stays off. Faith is never inferred. Identity verification stays disabled.`
  );
}

document.getElementById('skills-enrollment-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('skills-enrollment-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/artisan/skills/enrollments/open?status=ENROLLED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'ENROLLED' && item?.faith_scope === 'CATHOLIC' && item?.public === false && item?.file_uploaded === false && item?.kyc_live === false && item?.emergency_dispatch === false && item?.live_email === false && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Visible skills enrollments keep the program hidden.'
        : (payload?.error || 'Visible skills enrollments could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('skills-enrollment-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/skills/enrollments/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('skills-enrollment-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored skills enrollment read. The enrollment, program, and participant stay hidden.'
        : (payload?.error || 'The stored skills enrollment could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('skills-enrollment-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/skills/enrollments?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('skills-enrollment-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Skills enrollment command read. The enrollment, program, and participant stay hidden. The catalog stays unpublished. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The skills enrollment could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

async function loadSkillsEnrollmentList() {
  const panel = document.getElementById('skills-enrollment-list');
  paintSurface(panel, 'loading', 'Loading skills enrollments…');
  const listed = await authorizedJson('/api/app/artisan/skills/enrollments');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Skills enrollments could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  paintSurface(
    panel,
    kind,
    kind === 'empty'
      ? 'No skills enrollments yet. Identity verification stays disabled. Punitive grading stays off.'
      : `${listed.payload.items.length} enrollments. Identity verification stays disabled. Punitive grading stays off.`
  );
}

document.getElementById('skills-module-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('skills-module-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/artisan/skills/modules/open?status=PUBLISHED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'PUBLISHED' && Number.isInteger(item?.step_order) && typeof item?.milestone_present === 'boolean' && item?.punitive_grading === false && item?.faith_scope === 'CATHOLIC' && item?.public === false && item?.file_uploaded === false && item?.kyc_live === false && item?.emergency_dispatch === false && item?.live_email === false && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Visible skills modules keep the title hidden.'
        : (payload?.error || 'Visible skills modules could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('skills-module-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/skills/modules/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('skills-module-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored skills module read. The module, title, body, and milestone stay hidden.'
        : (payload?.error || 'The stored skills module could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('skills-module-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/skills/modules?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('skills-module-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Skills module command read. The module, title, body, and milestone stay hidden. The catalog stays unpublished. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The skills module could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

async function loadSkillsModuleList() {
  const panel = document.getElementById('skills-module-list');
  paintSurface(panel, 'loading', 'Loading skills modules…');
  const listed = await authorizedJson('/api/app/artisan/skills/modules');
  if (!requireSession(listed.response, listed.payload)) return listed.payload;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Skills modules could not be loaded.');
    return listed.payload;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  const notes = (listed.payload.items || []).map((item) => item.title).join(', ');
  paintSurface(
    panel,
    kind,
    kind === 'empty'
      ? 'No skills modules yet. Identity verification stays disabled. Punitive grading stays off.'
      : `${notes}. Identity verification stays disabled. Punitive grading stays off.`
  );
  return listed.payload;
}

async function openSkillsModule(moduleId) {
  const panel = document.getElementById('skills-module-history');
  paintSurface(panel, 'loading', 'Loading skills module…');
  const detail = await authorizedJson(
    `/api/app/artisan/skills/module?module_id=${encodeURIComponent(moduleId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Skills module could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${detail.payload.title} step ${detail.payload.step_order}. Punitive grading stays off. Faith is never inferred. Identity verification stays disabled.`
  );
}

async function loadBenefitsList() {
  const panel = document.getElementById('benefits-list');
  paintSurface(panel, 'loading', 'Loading benefits resources…');
  const listed = await authorizedJson('/api/app/artisan/benefits');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Benefits resources could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  paintSurface(
    panel,
    kind,
    kind === 'empty'
      ? 'No benefits resource is listed. This is dated public information, not eligibility advice. Certainty claims stay off. Live email stays off.'
      : `${listed.payload.items.map((item) => item.title).join(', ')}. Certainty claims stay off. Live email stays off.`
  );
}

async function openBenefit(resourceId) {
  const panel = document.getElementById('benefits-history');
  paintSurface(panel, 'loading', 'Loading benefits resource…');
  const detail = await authorizedJson(
    `/api/app/artisan/benefit?resource_id=${encodeURIComponent(resourceId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Benefits resource could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${detail.payload.title}. ${detail.payload.counselor_referral_label}. Certainty claims stay off. Live email stays off.`
  );
}

async function loadReferralList() {
  const panel = document.getElementById('referral-list');
  paintSurface(panel, 'loading', 'Loading counselor referrals…');
  const listed = await authorizedJson('/api/app/artisan/benefits/referrals');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Counselor referrals could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  paintSurface(
    panel,
    kind,
    kind === 'empty'
      ? 'No counselor referral is queued. Eligibility is not decided. Live email stays off.'
      : `${listed.payload.items.map((item) => item.status).join(', ')}. Eligibility is not decided. Live email stays off.`
  );
  const form = document.getElementById('referral-form');
  if (form) form.hidden = false;
}

async function openReferral(referralId) {
  const panel = document.getElementById('referral-history');
  paintSurface(panel, 'loading', 'Loading counselor referral…');
  const detail = await authorizedJson(
    `/api/app/artisan/benefits/referral?referral_id=${encodeURIComponent(referralId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Counselor referral could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${detail.payload.status}. ${detail.payload.counselor_label}. Eligibility is not decided. Live email stays off.`
  );
}

document.getElementById('video-grant-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const grantStatus = document.getElementById('video-grant-open-status');
  button.disabled = true;
  try {
    const selected = form.elements.namedItem('status').value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/artisan/videos/grants/open${query}`);
    if (!requireSession(response, payload)) return;
    if (grantStatus) {
      grantStatus.textContent = response.ok
        ? 'Stored video access grants listed. The person stays hidden. Download stays unauthorized.'
        : (payload?.error || 'Stored video access grants could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('video-grant-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('video-grant-recorded-status');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/videos/grants/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Recorded grant read. The person stays hidden. Download stays authorized.'
        : (payload?.error || 'The video access grant could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('participant-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const profileStatus = document.getElementById('participant-open-status');
  button.disabled = true;
  try {
    const selected = form.elements.namedItem('status').value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/artisan/participants/open${query}`);
    if (!requireSession(response, payload)) return;
    if (profileStatus) {
      profileStatus.textContent = response.ok
        ? 'Stored artisan profiles listed. The name and the person stay hidden. The profile stays private.'
        : (payload?.error || 'Stored artisan profiles could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('video-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const videoStatus = document.getElementById('video-open-status');
  button.disabled = true;
  try {
    const selected = form.elements.namedItem('status').value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/artisan/videos/open${query}`);
    if (!requireSession(response, payload)) return;
    if (videoStatus) {
      videoStatus.textContent = response.ok
        ? 'Stored instructional videos listed. The title and the object key stay hidden. The object stays private.'
        : (payload?.error || 'Stored instructional videos could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('video-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('video-recorded-status');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/videos/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Recorded video read. The title and the object key stay hidden. The object stays private.'
        : (payload?.error || 'The instructional video could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('benefits-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('benefits-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/artisan/benefits/open?status=PUBLISHED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'PUBLISHED' && item?.certainty_claim === false && item?.catalog_published === false && item?.faith_scope === 'CATHOLIC' && item?.public === false && item?.file_uploaded === false && item?.kyc_live === false && item?.emergency_dispatch === false && item?.live_email === false && item?.live_payment === false && typeof item?.source_date_utc === 'string');
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Visible benefits keep the title hidden.'
        : (payload?.error || 'Visible benefits could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('benefits-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/benefits/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('benefits-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored benefits resource read. The title and the summary stay hidden. Certainty claims stay off. Payments stay off.'
        : (payload?.error || 'The stored benefits resource could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('benefits-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/benefits?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('benefits-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Benefits command read. The resource, title, and summary stay hidden. This is not a catalog publication. Certainty stays off. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The benefits resource could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('referral-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('referral-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/artisan/benefits/referrals/open?status=QUEUED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'QUEUED' && item?.eligibility_decided === false && item?.live_email === false && item?.faith_scope === 'CATHOLIC' && item?.public === false && item?.file_uploaded === false && item?.kyc_live === false && item?.emergency_dispatch === false && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.eligibility_decided === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Visible referrals keep the counselor hidden.'
        : (payload?.error || 'Visible referrals could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('referral-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/benefits/referrals/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('referral-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored counselor referral read. The referral, participant, and counselor stay hidden. Eligibility was not decided.'
        : (payload?.error || 'The stored counselor referral could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('referral-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/benefits/referrals?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('referral-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Referral command read. The referral, participant, resource, and counselor stay hidden. Eligibility was not decided. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The counselor referral could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('referral-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const resourceId = form.elements.namedItem('resource_id').value;
    const {response, payload: result} = await authorizedJson('/api/app/artisan/benefits/referrals', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('artisan-referral'),
        resource_id: resourceId || undefined,
        counselor_label: form.elements.namedItem('counselor_label').value
      })
    });
    if (!requireSession(response, result)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('referral-history'), 'error', result?.error || 'Counselor referral could not be queued.');
      return;
    }
    await loadReferralList();
    if (result.referral_id) await openReferral(result.referral_id);
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('support-grant-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('support-grant-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/artisan/support-grants/open?status=ACTIVE');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'ACTIVE' && item?.faith_scope === 'CATHOLIC' && item?.public === false && item?.file_uploaded === false && item?.kyc_live === false && item?.emergency_dispatch === false && item?.live_email === false && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Visible grants keep the subject hidden.'
        : (payload?.error || 'Visible grants could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('support-grant-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/support-grants/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('support-grant-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored support grant read. The grant, participant, and support subject stay hidden.'
        : (payload?.error || 'The stored support grant could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('support-grant-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/support-grants?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('support-grant-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Support grant command read. The grant, participant, and subject stay hidden. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The support grant could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

async function loadSupportGrantList() {
  const panel = document.getElementById('support-grant-list');
  paintSurface(panel, 'loading', 'Loading support grants…');
  const listed = await authorizedJson('/api/app/artisan/support-grants');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Support grants could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  paintSurface(
    panel,
    kind,
    kind === 'empty'
      ? 'No support grant is listed. Live email stays off. Identity verification stays disabled.'
      : `${listed.payload.items.length} grant(s). Live email stays off.`
  );
  const form = document.getElementById('support-revoke-form');
  if (form) {
    form.hidden = false;
    const select = form.elements.namedItem('grant_id');
    while (select.options.length > 1) select.remove(1);
    for (const item of listed.payload.items || []) {
      if (item.status !== 'ACTIVE' && item.status !== 'INVITED') continue;
      const option = document.createElement('option');
      option.value = item.grant_id;
      option.textContent = item.status;
      select.append(option);
    }
  }
}

async function openSupportGrant(grantId) {
  const panel = document.getElementById('support-grant-history');
  paintSurface(panel, 'loading', 'Loading support grant…');
  const detail = await authorizedJson(
    `/api/app/artisan/support-grant?grant_id=${encodeURIComponent(grantId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Support grant could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `Grant ${detail.payload.status}. Live email stays off. Identity verification stays disabled.`
  );
}

document.getElementById('support-revoke-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/support-grants/revoke/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('support-grant-history'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Support revoke command read. The subject stays hidden. The grant command stays active. The message command stays queued. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The support revoke could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('support-revoke-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/artisan/support-grants/revoke', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('artisan-sgr-revoke'),
        grant_id: form.elements.namedItem('grant_id').value
      })
    });
    if (!requireSession(response, result)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('support-grant-history'), 'error', result?.error || 'Support access could not be revoked.');
      return;
    }
    await loadSupportGrantList();
    if (result.grant_id) await openSupportGrant(result.grant_id);
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('support-message-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('support-message-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/artisan/support-messages/open?status=QUEUED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.notification_status === 'QUEUED' && item?.faith_scope === 'CATHOLIC' && item?.public === false && item?.file_uploaded === false && item?.kyc_live === false && item?.emergency_dispatch === false && item?.live_email === false && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Visible messages keep the body hidden.'
        : (payload?.error || 'Visible messages could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('support-message-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/support-messages/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('support-message-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored support message read. The message, grant, participant, and body stay hidden. No email is sent.'
        : (payload?.error || 'The stored support message could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('support-message-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/support-messages?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('support-message-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Support message command read. The message, grant, participant, and body stay hidden. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The support message could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('arrangement-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const arrangementStatus = document.getElementById('arrangement-open-status');
  button.disabled = true;
  try {
    const selected = form.elements.status.value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/artisan/independent-arrangements/open${query}`);
    if (!requireSession(response, payload)) return;
    if (arrangementStatus) {
      arrangementStatus.textContent = response.ok
        ? 'Stored independent arrangements listed. The label stays hidden. Live payment stays off.'
        : (payload?.error || 'Stored independent arrangements could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('privacy-incident-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const incidentStatus = document.getElementById('privacy-incident-open-status');
  button.disabled = true;
  try {
    const selected = form.elements.status.value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/artisan/privacy-incidents/open${query}`);
    if (!requireSession(response, payload)) return;
    if (incidentStatus) {
      incidentStatus.textContent = response.ok
        ? 'Stored privacy incidents listed. The summary stays hidden. Live email stays off.'
        : (payload?.error || 'Stored privacy incidents could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('sandbox-order-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const orderStatus = document.getElementById('sandbox-order-open-status');
  button.disabled = true;
  try {
    const selected = form.elements.namedItem('status').value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/artisan/artifacts/sandbox-orders/open${query}`);
    if (!requireSession(response, payload)) return;
    if (orderStatus) {
      orderStatus.textContent = response.ok
        ? 'Stored sandbox orders listed. The amount and the publication stay hidden. Live charge stays off.'
        : (payload?.error || 'Stored sandbox orders could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('publication-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const publicationStatus = document.getElementById('publication-open-status');
  button.disabled = true;
  try {
    const selected = form.elements.namedItem('status').value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/artisan/artifacts/publications/open${query}`);
    if (!requireSession(response, payload)) return;
    if (publicationStatus) {
      publicationStatus.textContent = response.ok
        ? 'Stored catalog drafts listed. The title and the artifact stay hidden. Nothing is published.'
        : (payload?.error || 'Stored catalog drafts could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('artifact-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const artifactStatus = document.getElementById('artifact-open-status');
  button.disabled = true;
  try {
    const selected = form.elements.namedItem('status').value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/artisan/artifacts/open${query}`);
    if (!requireSession(response, payload)) return;
    if (artifactStatus) {
      artifactStatus.textContent = response.ok
        ? 'Stored artifacts listed. The title, the submission, and the person stay hidden. The catalog stays unpublished.'
        : (payload?.error || 'Stored artifacts could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('agreement-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const agreementStatus = document.getElementById('agreement-open-status');
  button.disabled = true;
  try {
    const selected = form.elements.namedItem('status').value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/artisan/agreements/open${query}`);
    if (!requireSession(response, payload)) return;
    if (agreementStatus) {
      agreementStatus.textContent = response.ok
        ? 'Stored agreements listed. The label, the person, and the rate stay hidden. Payroll stays off.'
        : (payload?.error || 'Stored agreements could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('agreement-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/agreements/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('agreement-command-read'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored agreement read. The agreement, participant, label, and rate stay hidden. Payroll stays off.'
        : (payload?.error || 'The stored agreement could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('agreement-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/agreements?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('agreement-command-read'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Employment agreement command read. The agreement, participant, label, and rate stay hidden. Live payroll stays off. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The employment agreement could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

async function loadSupportMessageList() {
  const panel = document.getElementById('support-message-list');
  paintSurface(panel, 'loading', 'Loading support messages…');
  const listed = await authorizedJson('/api/app/artisan/support-messages');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Support messages could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  paintSurface(
    panel,
    kind,
    kind === 'empty'
      ? 'No support message is listed. Messages stay queued. Live email stays off.'
      : `${listed.payload.items.map((item) => item.notification_status).join(', ')}. Live email stays off.`
  );
}

async function openSupportMessage(messageId) {
  const panel = document.getElementById('support-message-history');
  paintSurface(panel, 'loading', 'Loading support message…');
  const detail = await authorizedJson(
    `/api/app/artisan/support-message?message_id=${encodeURIComponent(messageId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Support message could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${detail.payload.notification_status}: ${detail.payload.body_summary}. Live email stays off.`
  );
}

document.getElementById('earnings-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('earnings-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/artisan/earnings/open?status=PENDING');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'PENDING' && item?.verified_paid === false && item?.live_payroll_executed === false && item?.live_payment === false && item?.faith_scope === 'CATHOLIC' && item?.public === false && item?.file_uploaded === false && item?.kyc_live === false && item?.emergency_dispatch === false && item?.live_email === false && typeof item?.currency === 'string');
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.verified_paid === false && payload.live_payroll_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Visible earnings keep the amount hidden.'
        : (payload?.error || 'Visible earnings could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('earnings-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/earnings/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('earnings-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored earnings entry read. The entry, participant, agreement, source, and amount stay hidden. Nothing is marked paid.'
        : (payload?.error || 'The stored earnings entry could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('earnings-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/earnings?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('earnings-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Earnings command read. The entry, participant, agreement, source, and amount stay hidden. Nothing was marked paid. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The earnings entry could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

async function loadEarningsList() {
  const panel = document.getElementById('earnings-list');
  paintSurface(panel, 'loading', 'Loading earnings…');
  const listed = await authorizedJson('/api/app/artisan/earnings');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Earnings could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  paintSurface(
    panel,
    kind,
    kind === 'empty'
      ? 'No earnings in this period. Unconfirmed amounts are never marked paid. Live payroll stays off.'
      : `${listed.payload.plain_status} Estimated ${listed.payload.estimated_minor}, approved ${listed.payload.approved_gross_minor}, paid ${listed.payload.verified_paid_minor}. Live payroll stays off.`
  );
}

async function openEarnings(earningsId) {
  const panel = document.getElementById('earnings-history');
  paintSurface(panel, 'loading', 'Loading earnings entry…');
  const detail = await authorizedJson(
    `/api/app/artisan/earnings/item?earnings_id=${encodeURIComponent(earningsId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Earnings entry could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${detail.payload.status} ${detail.payload.amount_cents} ${detail.payload.currency}. ${detail.payload.plain_status} Live payroll stays off.`
  );
}

document.getElementById('earnings-ledger-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const participantId = form.elements.namedItem('participant_id').value;
    const listed = await authorizedJson(
      `/api/app/artisan/earnings/ledger?participant_id=${encodeURIComponent(participantId)}`
    );
    if (!requireSession(listed.response, listed.payload)) return;
    const panel = document.getElementById('earnings-list');
    if (!listed.response.ok) {
      paintSurface(panel, 'error', listed.payload?.error || 'The earnings ledger could not be loaded.');
      return;
    }
    paintSurface(
      panel,
      listed.payload.state === 'empty' ? 'empty' : 'ready',
      listed.payload.state === 'empty'
        ? 'No earnings are on this ledger. Amounts stay hidden and nothing is marked paid.'
        : `${listed.payload.items.length} ledger entries. Amounts stay hidden and nothing is marked paid.`
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('earnings-approval-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/earnings/approve?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('earnings-history'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Earnings approval command read. The entry, participant, and amount stay hidden. Nothing was marked paid. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The earnings approval could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('earnings-approve-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const earningsId = form.elements.namedItem('earnings_id').value;
    const {response, payload: result} = await authorizedJson('/api/app/artisan/earnings/approve', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('earnings-approve'),
        earnings_id: earningsId
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('earnings-history'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Earnings approved. The amount stays hidden. It is not paid. Live payroll stays off.'
        : (result?.error || 'Earnings could not be approved.')
    );
    if (response.ok) {
      await loadEarningsList();
      await openEarnings(earningsId);
    }
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('template-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('template-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/artisan/templates/open?status=APPROVED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'APPROVED' && (item?.content_classification === 'NEUTRAL' || item?.content_classification === 'CATHOLIC') && item?.faith_scope === 'CATHOLIC' && item?.public === false && item?.file_uploaded === false && item?.kyc_live === false && item?.emergency_dispatch === false && item?.live_email === false && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Visible templates keep the title hidden.'
        : (payload?.error || 'Visible templates could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('template-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/templates/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('template-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored assignment template read. The template, title, steps, kit, and accommodations stay hidden.'
        : (payload?.error || 'The stored assignment template could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('template-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/templates?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('template-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Assignment template command read. The template and title stay hidden. The catalog stays unpublished and nothing was marked paid. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The assignment template could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('material-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('material-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/artisan/materials/open?status=RESERVED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'RESERVED' && typeof item?.quantity === 'number' && item.quantity >= 1 && item?.faith_scope === 'CATHOLIC' && item?.public === false && item?.file_uploaded === false && item?.kyc_live === false && item?.emergency_dispatch === false && item?.live_email === false && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Visible materials keep the SKU hidden.'
        : (payload?.error || 'Visible materials could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('material-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/materials/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('material-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored material reservation read. The reservation, template, and SKU stay hidden. No assignment is attached.'
        : (payload?.error || 'The stored material reservation could not be read.')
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
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/materials?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('material-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Material reservation command read. The reservation, template, and SKU stay hidden. The catalog stays unpublished and nothing was marked paid. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The material reservation could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

async function loadTemplateList() {
  const panel = document.getElementById('template-list');
  paintSurface(panel, 'loading', 'Loading assignment templates…');
  const listed = await authorizedJson('/api/app/artisan/templates');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Assignment templates could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  paintSurface(
    panel,
    kind,
    kind === 'empty'
      ? 'No assignment template is listed. Hebrew/Jewish kits are not invented. Live email stays off.'
      : `${listed.payload.items.map((item) => item.title).join(', ')}. Live email stays off.`
  );
}

async function openTemplate(templateId) {
  const panel = document.getElementById('template-history');
  paintSurface(panel, 'loading', 'Loading assignment template…');
  const detail = await authorizedJson(
    `/api/app/artisan/template?template_id=${encodeURIComponent(templateId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Assignment template could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${detail.payload.title}. ${detail.payload.accommodations_summary}. Live email stays off.`
  );
}

async function loadMaterialList() {
  const panel = document.getElementById('material-list');
  paintSurface(panel, 'loading', 'Loading material reservations…');
  const listed = await authorizedJson('/api/app/artisan/materials');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Material reservations could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  paintSurface(
    panel,
    kind,
    kind === 'empty'
      ? 'No material reservation is listed. Owner records kit reservations. Live email stays off.'
      : `${listed.payload.items.length} reservation(s). Live email stays off.`
  );
}

async function openMaterial(reservationId) {
  const panel = document.getElementById('material-history');
  paintSurface(panel, 'loading', 'Loading material reservation…');
  const detail = await authorizedJson(
    `/api/app/artisan/material?reservation_id=${encodeURIComponent(reservationId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Material reservation could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${detail.payload.sku_label} ${detail.payload.status}. Live email stays off.`
  );
}

document.getElementById('incident-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('incident-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/artisan/incidents/open?status=ROUTED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'ROUTED' && item?.human_appeal_available === true && item?.faith_scope === 'CATHOLIC' && item?.public === false && item?.file_uploaded === false && item?.kyc_live === false && item?.emergency_dispatch === false && item?.live_email === false && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Visible incidents keep the summary hidden.'
        : (payload?.error || 'Visible incidents could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('incident-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/incidents/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('incident-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored privacy incident read. The incident and summary stay hidden. No participant is attached. Human appeal stays available.'
        : (payload?.error || 'The stored privacy incident could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('incident-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/incidents?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('incident-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Privacy incident command read. The incident, participant, and summary stay hidden. Human appeal stays available. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The privacy incident could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

async function loadIncidentList() {
  const panel = document.getElementById('incident-list');
  paintSurface(panel, 'loading', 'Loading privacy incidents…');
  const listed = await authorizedJson('/api/app/artisan/incidents');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Privacy incidents could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  paintSurface(
    panel,
    kind,
    kind === 'empty'
      ? 'No privacy incident is listed. Human appeal stays available. Live email stays off.'
      : `${listed.payload.items.map((item) => item.status).join(', ')}. Human appeal stays available.`
  );
}

async function openIncident(incidentId) {
  const panel = document.getElementById('incident-history');
  paintSurface(panel, 'loading', 'Loading privacy incident…');
  const detail = await authorizedJson(
    `/api/app/artisan/incident?incident_id=${encodeURIComponent(incidentId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Privacy incident could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${detail.payload.status}. Human appeal stays available. Live email stays off.`
  );
}

document.getElementById('settlement-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('settlement-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/artisan/settlements/open?status=RECONCILED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'RECONCILED' && item?.live_payment_executed === false && item?.live_payment === false && item?.faith_scope === 'CATHOLIC' && item?.public === false && item?.file_uploaded === false && item?.kyc_live === false && item?.emergency_dispatch === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Visible settlements keep the cents hidden.'
        : (payload?.error || 'Visible settlements could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('settlement-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/settlements/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('settlement-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored settlement reconciliation read. The reconciliation, participant, agreement, period, and amounts stay hidden. Nothing is marked paid.'
        : (payload?.error || 'The stored settlement reconciliation could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('settlement-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/settlements?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('settlement-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Settlement reconciliation read. The reconciliation, participant, agreement, period, and amounts stay hidden. Nothing was marked paid and no email was sent.'
        : (payload?.error || 'The settlement reconciliation could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

async function loadSettlementList() {
  const panel = document.getElementById('settlement-list');
  paintSurface(panel, 'loading', 'Loading sandbox settlements…');
  const listed = await authorizedJson('/api/app/artisan/settlements');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Sandbox settlements could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  paintSurface(
    panel,
    kind,
    kind === 'empty'
      ? 'No settlement is listed. Sandbox recon only. Live payment stays off.'
      : `${listed.payload.items.map((item) => item.period_label).join(', ')}. Live payment stays off.`
  );
  const form = document.getElementById('settlement-form');
  if (form) form.hidden = false;
}

async function openSettlement(reconciliationId) {
  const panel = document.getElementById('settlement-history');
  paintSurface(panel, 'loading', 'Loading sandbox settlement…');
  const detail = await authorizedJson(
    `/api/app/artisan/settlement?reconciliation_id=${encodeURIComponent(reconciliationId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Sandbox settlement could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${detail.payload.period_label} ${detail.payload.status}. Live payment stays off.`
  );
}

document.getElementById('application-review-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/applications?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('application-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Application review read. Contact stays encrypted. The application and the note stay hidden. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The application review could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

async function loadApplicationList() {
  const panel = document.getElementById('application-list');
  paintSurface(panel, 'loading', 'Loading program inquiries…');
  const listed = await authorizedJson('/api/app/artisan/applications');
  if (!requireSession(listed.response, listed.payload)) return;
  if (listed.response.status === 403) {
    paintSurface(panel, 'empty', 'Owner review only. Contact stays encrypted. Live email stays off.');
    const form = document.getElementById('application-review-form');
    if (form) form.hidden = true;
    return;
  }
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Program inquiries could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  paintSurface(
    panel,
    kind,
    kind === 'empty'
      ? 'No inquiry is listed. Owner review only. Contact stays encrypted. Live email stays off.'
      : `${listed.payload.items.map((item) => item.status).join(', ')}. Contact stays encrypted.`
  );
  const form = document.getElementById('application-review-form');
  if (form) {
    form.hidden = false;
    const select = form.elements.namedItem('application_id');
    while (select.options.length > 1) select.remove(1);
    for (const item of listed.payload.items || []) {
      const option = document.createElement('option');
      option.value = item.application_id;
      option.textContent = item.status;
      select.append(option);
    }
  }
}

async function openApplication(applicationId) {
  const panel = document.getElementById('application-history');
  paintSurface(panel, 'loading', 'Loading program inquiry…');
  const detail = await authorizedJson(
    `/api/app/artisan/application?application_id=${encodeURIComponent(applicationId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Program inquiry could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${detail.payload.status}. Contact stays encrypted. Live email stays off.`
  );
}

async function loadPortfolioList() {
  const panel = document.getElementById('portfolio-list');
  paintSurface(panel, 'loading', 'Loading portfolio…');
  const listed = await authorizedJson('/api/app/artisan/portfolio');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Portfolio could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  paintSurface(
    panel,
    kind,
    kind === 'empty'
      ? 'No portfolio item is listed. Files stay off. Public share needs consent. Hebrew/Jewish goods are not invented.'
      : `${listed.payload.items.map((item) => item.title).join(', ')}. Files stay off. Public share needs consent.`
  );
  const form = document.getElementById('portfolio-consent-form');
  if (form) {
    const select = form.elements.namedItem('item_id');
    while (select.options.length > 1) select.remove(1);
    for (const item of listed.payload.items || []) {
      const option = document.createElement('option');
      option.value = item.item_id;
      option.textContent = `${item.title} (${item.visibility})`;
      select.append(option);
    }
    form.hidden = select.options.length < 2;
  }
}

async function openPortfolio(itemId) {
  const panel = document.getElementById('portfolio-history');
  paintSurface(panel, 'loading', 'Loading portfolio item…');
  const detail = await authorizedJson(
    `/api/app/artisan/portfolio/item?item_id=${encodeURIComponent(itemId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Portfolio item could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${detail.payload.title} · ${detail.payload.visibility}. Files stay off. Public consent ${detail.payload.public_consent ? 'allowed' : 'private'}. Live storage stays off.`
  );
}

async function loadRecognitionList() {
  const panel = document.getElementById('recognition-list');
  paintSurface(panel, 'loading', 'Loading recognition…');
  const listed = await authorizedJson('/api/app/artisan/recognitions');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Recognition could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  paintSurface(
    panel,
    kind,
    kind === 'empty'
      ? 'No recognition is listed. Ranking stays off. Public share needs consent. Live email stays off.'
      : `${listed.payload.items.map((item) => item.title).join(', ')}. Ranking stays off. Public share needs consent.`
  );
  const form = document.getElementById('recognition-consent-form');
  if (form) {
    const select = form.elements.namedItem('recognition_id');
    while (select.options.length > 1) select.remove(1);
    for (const item of listed.payload.items || []) {
      const option = document.createElement('option');
      option.value = item.recognition_id;
      option.textContent = `${item.title} (${item.status})`;
      select.append(option);
    }
    form.hidden = select.options.length < 2;
  }
}

async function openRecognition(recognitionId) {
  const panel = document.getElementById('recognition-history');
  paintSurface(panel, 'loading', 'Loading recognition…');
  const detail = await authorizedJson(
    `/api/app/artisan/recognition?recognition_id=${encodeURIComponent(recognitionId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Recognition could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${detail.payload.title} · ${detail.payload.status}. Ranking stays off. Public share ${detail.payload.public_share_consent ? 'allowed' : 'private'}. Live email stays off.`
  );
}

async function loadIndependentList() {
  const panel = document.getElementById('independent-list');
  paintSurface(panel, 'loading', 'Loading independent selling arrangements…');
  const listed = await authorizedJson('/api/app/artisan/independent-agreements');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Independent selling arrangements could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  paintSurface(
    panel,
    kind,
    kind === 'empty'
      ? 'No independent selling arrangement is listed. Separate from employment. No live payment. Hebrew/Jewish goods are not invented.'
      : `${listed.payload.items.map((item) => item.label).join(', ')}. Separate from employment. No live payment.`
  );
  const form = document.getElementById('independent-catalog-form');
  if (form) {
    const select = form.elements.namedItem('arrangement_id');
    while (select.options.length > 1) select.remove(1);
    for (const item of listed.payload.items || []) {
      const option = document.createElement('option');
      option.value = item.arrangement_id;
      option.textContent = item.label;
      select.append(option);
    }
    form.hidden = select.options.length < 2;
  }
}

async function openIndependent(arrangementId) {
  const panel = document.getElementById('independent-history');
  paintSurface(panel, 'loading', 'Loading independent selling arrangement…');
  const detail = await authorizedJson(
    `/api/app/artisan/independent-agreement?arrangement_id=${encodeURIComponent(arrangementId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Independent selling arrangement could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${detail.payload.label} · ${detail.payload.classification} · ${detail.payload.storefront_key}. Catalog assignment does not change classification. Live payment stays off.`
  );
}

document.getElementById('skills-progress-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('skills-progress-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/artisan/skills/progress/open?status=STARTED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'STARTED' && item?.reviewed_by_staff === false && item?.punitive_grading === false && item?.faith_scope === 'CATHOLIC' && item?.public === false && item?.file_uploaded === false && item?.kyc_live === false && item?.emergency_dispatch === false && item?.live_email === false && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Visible skills progress keeps the module hidden.'
        : (payload?.error || 'Visible skills progress could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('skills-progress-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/skills/progress/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('skills-progress-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored skills progress read. The progress, enrollment, module, and any grade stay hidden. Punitive grading stays off.'
        : (payload?.error || 'The stored skills progress could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('skills-progress-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/skills/progress?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('skills-progress-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Skills progress command read. The progress, enrollment, module, and any grade stay hidden. Punitive grading stays off. The catalog stays unpublished. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The skills progress could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

async function loadSkillsProgressList() {
  const panel = document.getElementById('skills-progress-list');
  paintSurface(panel, 'loading', 'Loading skills progress…');
  const listed = await authorizedJson('/api/app/artisan/skills/progress');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Skills progress could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  paintSurface(
    panel,
    kind,
    kind === 'empty'
      ? 'No skills progress yet. Identity verification stays disabled. Punitive grading stays off.'
      : `${listed.payload.items.length} progress rows. Identity verification stays disabled. Punitive grading stays off.`
  );
}

async function openSkillsProgress(progressId) {
  const panel = document.getElementById('skills-progress-history');
  paintSurface(panel, 'loading', 'Loading skills progress…');
  const detail = await authorizedJson(
    `/api/app/artisan/skills/progress/item?progress_id=${encodeURIComponent(progressId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Skills progress could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${detail.payload.status}. Punitive grading stays off. Faith is never inferred. Identity verification stays disabled.`
  );
}

async function openSkillsEnrollment(enrollmentId) {
  const panel = document.getElementById('skills-enrollment-history');
  paintSurface(panel, 'loading', 'Loading skills enrollment…');
  const detail = await authorizedJson(
    `/api/app/artisan/skills/enrollment?enrollment_id=${encodeURIComponent(enrollmentId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Skills enrollment could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${detail.payload.status}. Punitive grading stays off. Faith is never inferred. Identity verification stays disabled.`
  );
}

document.getElementById('assignment-help-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/assignments/help/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('assignment-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Assignment help request read. The assignment, participant, and title stay hidden. Identity verification stays disabled. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The assignment help request could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('assignment-decline-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/assignments/decline/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('assignment-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Assignment decline read. The assignment, participant, and title stay hidden. Identity verification stays disabled. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The assignment decline could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('assignment-accept-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/assignments/respond?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('assignment-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Assignment acceptance read. The assignment, participant, and title stay hidden. Identity verification stays disabled. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The assignment acceptance could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('assignment-owner-help-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/assignments/owner-help/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('assignment-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Owner assignment help request read. The assignment, participant, and title stay hidden. Identity verification stays disabled. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The owner assignment help request could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('assignment-owner-decline-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/assignments/owner-decline/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('assignment-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Owner assignment decline read. The assignment, participant, and title stay hidden. Identity verification stays disabled. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The owner assignment decline could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('assignment-decision-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/assignments/owner-decision?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('assignment-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Assignment decision read. The assignment, participant, and title stay hidden. The catalog stays unpublished. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The assignment decision could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('assignment-offered-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('assignment-offered-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/artisan/assignments/open?status=OFFERED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'OFFERED' && typeof item?.support_needed === 'boolean' && item?.faith_scope === 'CATHOLIC' && item?.public === false && item?.file_uploaded === false && item?.kyc_live === false && item?.emergency_dispatch === false && item?.live_email === false && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Offered assignments keep the title hidden.'
        : (payload?.error || 'Offered assignments could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('assignment-offer-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('assignment-offer-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/artisan/assignments/open?status=OFFERED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'OFFERED' && item.support_needed === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible assignment offers keep the title hidden.'
        : (payload?.error || 'Visible assignment offers could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('assignment-offer-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/assignments/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('assignment-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored assignment offer read. The assignment, participant, and title stay hidden. Nothing was marked paid.'
        : (payload?.error || 'The stored assignment offer could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('assignment-offer-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/assignments?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('assignment-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Assignment offer read. The assignment, participant, and title stay hidden. The catalog stays unpublished. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The assignment offer could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

async function loadAssignmentList() {
  const panel = document.getElementById('assignment-list');
  paintSurface(panel, 'loading', 'Loading assignments…');
  const listed = await authorizedJson('/api/app/artisan/assignments');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Assignments could not be loaded.');
    return;
  }
  const titles = (listed.payload.items || []).map((item) => `${item.title} (${item.status})`).join(', ');
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  paintSurface(
    panel,
    kind,
    kind === 'empty'
      ? 'No assignments yet. Identity verification stays disabled.'
      : `${titles}. Identity verification stays disabled.`
  );
}

document.getElementById('help-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('help-open-status');
  const channels = new Set(['IN_APP', 'PHONE', 'EMAIL', 'ASSISTED']);
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/artisan/helps/open?status=REQUESTED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'REQUESTED' && channels.has(item?.channel) && item?.emergency_guarantee === false && item?.emergency_dispatch === false && item?.faith_scope === 'CATHOLIC' && item?.public === false && item?.file_uploaded === false && item?.kyc_live === false && item?.live_email === false && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Visible help requests keep the summary hidden.'
        : (payload?.error || 'Visible help requests could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('help-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/helps/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('help-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored help request read. The help request, participant, and summary stay hidden. There is no emergency guarantee.'
        : (payload?.error || 'The stored help request could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('help-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/helps?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('help-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Help request command read. The help request, participant, assignment, and summary stay hidden. There is no emergency guarantee. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The help request could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

async function loadHelpList() {
  const panel = document.getElementById('help-list');
  paintSurface(panel, 'loading', 'Loading help requests…');
  const listed = await authorizedJson('/api/app/artisan/helps');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Help requests could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  const notes = (listed.payload.items || []).map((item) => item.status).join(', ');
  paintSurface(
    panel,
    kind,
    kind === 'empty'
      ? 'No coach help requests yet. Identity verification stays disabled. No emergency guarantee.'
      : `${notes}. Identity verification stays disabled. No emergency guarantee.`
  );
}

async function openHelp(helpId) {
  const panel = document.getElementById('help-history');
  paintSurface(panel, 'loading', 'Loading help request…');
  const detail = await authorizedJson(
    `/api/app/artisan/help?help_id=${encodeURIComponent(helpId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Help request could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${detail.payload.status} · ${detail.payload.channel}${detail.payload.summary ? `: ${detail.payload.summary}` : ''}. Identity verification stays disabled. No emergency guarantee.`
  );
}

document.getElementById('time-draft-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('time-draft-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/artisan/times/open?status=DRAFT');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'DRAFT' && Number.isInteger(item?.break_seconds) && item.break_seconds >= 0 && item?.faith_scope === 'CATHOLIC' && item?.public === false && item?.file_uploaded === false && item?.kyc_live === false && item?.emergency_dispatch === false && item?.live_email === false && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Draft time entries keep the note hidden.'
        : (payload?.error || 'Draft time entries could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('time-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('time-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/artisan/times/open?status=DRAFT');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'DRAFT');
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible time entries keep the note hidden.'
        : (payload?.error || 'Visible time entries could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('time-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/times/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('time-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored time entry read. The time entry, participant, and note stay hidden. Nothing was marked paid.'
        : (payload?.error || 'The stored time entry could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('time-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/times?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('time-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Time entry command read. The time entry, participant, assignment, and note stay hidden. Identity verification stays disabled. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The time entry could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

async function loadTimeList() {
  const panel = document.getElementById('time-list');
  paintSurface(panel, 'loading', 'Loading time entries…');
  const listed = await authorizedJson('/api/app/artisan/times');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Time entries could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  paintSurface(
    panel,
    kind,
    kind === 'empty'
      ? 'No time entries yet. Identity verification stays disabled.'
      : `${listed.payload.items.length} time entries. Identity verification stays disabled.`
  );
}

document.getElementById('work-progress-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('work-progress-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/artisan/progress/open?status=IN_PROGRESS');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'IN_PROGRESS' && item?.public_ranking === false && item?.file_uploaded === false && item?.faith_scope === 'CATHOLIC' && item?.public === false && item?.kyc_live === false && item?.emergency_dispatch === false && item?.live_email === false && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Visible work progress keeps the percent hidden.'
        : (payload?.error || 'Visible work progress could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('work-progress-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/progress/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('progress-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored work progress read. The progress, assignment, participant, note, and percent stay hidden. Public ranking stays off.'
        : (payload?.error || 'The stored work progress could not be read.')
    );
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
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/progress?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('progress-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Work progress command read. The progress, assignment, participant, note, and percent stay hidden. Public ranking stays off. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The work progress could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

async function loadProgressList() {
  const panel = document.getElementById('progress-list');
  paintSurface(panel, 'loading', 'Loading work progress…');
  const listed = await authorizedJson('/api/app/artisan/progress');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Work progress could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  paintSurface(
    panel,
    kind,
    kind === 'empty'
      ? 'No work progress is listed. Public ranking stays off. Files stay off.'
      : `${listed.payload.items.map((item) => item.status).join(', ')}. Public ranking stays off.`
  );
}

async function openProgress(progressId) {
  const panel = document.getElementById('progress-history');
  paintSurface(panel, 'loading', 'Loading work progress…');
  const detail = await authorizedJson(
    `/api/app/artisan/progress/item?progress_id=${encodeURIComponent(progressId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Work progress could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${detail.payload.progress_percent}% ${detail.payload.status}. Public ranking stays off. Files stay off.`
  );
}

document.getElementById('submission-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/submissions?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('submission-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Submission read. The submission, assignment, participant, and note stay hidden. The catalog stays unpublished. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The submission could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

async function loadSubmissionList() {
  const panel = document.getElementById('submission-list');
  paintSurface(panel, 'loading', 'Loading sandbox submissions…');
  const listed = await authorizedJson('/api/app/artisan/submissions');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Sandbox submissions could not be loaded.');
    return;
  }
  const notes = (listed.payload.items || []).map((item) => `${item.status} v${item.version}`).join(', ');
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  paintSurface(
    panel,
    kind,
    kind === 'empty'
      ? 'No sandbox submissions yet. Identity verification stays disabled.'
      : `${notes}. Identity verification stays disabled.`
  );
}

async function openSubmission(submissionId) {
  const panel = document.getElementById('submission-history');
  paintSurface(panel, 'loading', 'Loading sandbox submission…');
  const detail = await authorizedJson(
    `/api/app/artisan/submission?submission_id=${encodeURIComponent(submissionId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Submission could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${detail.payload.status} v${detail.payload.version}${detail.payload.note ? `: ${detail.payload.note}` : ''}. Identity verification stays disabled.`
  );
}

document.getElementById('review-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('review-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/artisan/reviews/open?status=CHANGES_REQUIRED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'CHANGES_REQUIRED' && item?.decision === 'CHANGES_REQUIRED');
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible reviews keep the feedback hidden.'
        : (payload?.error || 'Visible reviews could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('review-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/reviews/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('review-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Recorded QC review read. The submission, review, and feedback stay hidden. The catalog stays unpublished. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The recorded QC review could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('review-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/reviews?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('review-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'QC review read. The submission, review, and feedback stay hidden. The catalog stays unpublished. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The QC review could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

async function loadReviewList() {
  const panel = document.getElementById('review-list');
  paintSurface(panel, 'loading', 'Loading QC feedback…');
  const listed = await authorizedJson('/api/app/artisan/reviews');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'QC feedback could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  paintSurface(
    panel,
    kind,
    kind === 'empty'
      ? 'No QC feedback is listed. Photos stay off. Feedback stays private.'
      : `${listed.payload.items.map((item) => item.decision).join(', ')}. Photos stay off.`
  );
  const form = document.getElementById('review-form');
  if (form) form.hidden = false;
}

async function openReview(reviewId) {
  const panel = document.getElementById('review-history');
  paintSurface(panel, 'loading', 'Loading QC feedback…');
  const detail = await authorizedJson(
    `/api/app/artisan/review?review_id=${encodeURIComponent(reviewId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'QC feedback could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${detail.payload.decision}. Photos stay off. Feedback stays private.`
  );
}

document.getElementById('submission-queue-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const status = form.elements.namedItem('status').value;
    const listed = await authorizedJson(
      `/api/app/artisan/submissions/queue?status=${encodeURIComponent(status)}`
    );
    if (!requireSession(listed.response, listed.payload)) return;
    const panel = document.getElementById('submission-list');
    if (!listed.response.ok) {
      paintSurface(panel, 'error', listed.payload?.error || 'The submission queue could not be loaded.');
      return;
    }
    paintSurface(
      panel,
      listed.payload.state === 'empty' ? 'empty' : 'ready',
      listed.payload.state === 'empty'
        ? 'No submissions are in this queue. Photos stay off.'
        : `${listed.payload.items.length} submissions in this queue. Photos stay off.`
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('review-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/artisan/reviews', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('artisan-qc'),
        submission_id: form.elements.namedItem('submission_id').value,
        decision: form.elements.namedItem('decision').value,
        feedback: form.elements.namedItem('feedback').value
      })
    });
    if (!requireSession(response, result)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('review-history'), 'error', result?.error || 'QC feedback could not be saved.');
      return;
    }
    await loadReviewList();
    if (result.review_id) await openReview(result.review_id);
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('submission-received-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('submission-received-open-status');
  const scans = new Set(['PENDING', 'CLEAN', 'BLOCKED', 'UNAVAILABLE']);
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/artisan/submissions/open?status=RECEIVED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'RECEIVED' && typeof item?.assisted === 'boolean' && scans.has(item?.media_scan_state) && item?.faith_scope === 'CATHOLIC' && item?.public === false && item?.file_uploaded === false && item?.kyc_live === false && item?.emergency_dispatch === false && item?.live_email === false && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Received submissions keep the note hidden.'
        : (payload?.error || 'Received submissions could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('submission-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('submission-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/artisan/submissions/open?status=APPROVED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'APPROVED' && item?.assisted === false && item?.media_scan_state === 'UNAVAILABLE');
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible submissions keep the note hidden.'
        : (payload?.error || 'Visible submissions could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('artifact-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/artifacts/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('review-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored artifact read. The artifact, submission, and title stay hidden. The catalog stays unpublished.'
        : (payload?.error || 'The stored artifact could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('artifact-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/artifacts?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('review-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Artifact read. The artifact, submission, and title stay hidden. The catalog stays unpublished. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The artifact could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('artifact-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/artisan/artifacts', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('artisan-artifact'),
        submission_id: form.elements.namedItem('submission_id').value,
        title: form.elements.namedItem('title').value
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('review-history'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Private artifact saved. It stays off the public catalog. No payment was taken.'
        : (result?.error || 'Artifact could not be saved.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('rights-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/artifacts/rights-clear/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('review-history'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Rights command read. The artifact command stays pending. The artifact stays hidden. The catalog stays unpublished. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The rights command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('rights-clear-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/artisan/artifacts/rights-clear', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('artisan-rights'),
        artifact_id: form.elements.namedItem('artifact_id').value
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('review-history'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Artifact rights cleared. The artifact stays off the public catalog. No payment was taken.'
        : (result?.error || 'Artifact rights could not be cleared.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('publication-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/artifacts/publications?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('review-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Catalog draft read. The publication, artifact, and public title stay hidden. The catalog stays unpublished. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The catalog draft could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('publication-draft-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const title = form.elements.namedItem('public_title').value.trim();
    const {response, payload: result} = await authorizedJson('/api/app/artisan/artifacts/publications', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('artisan-draft'),
        artifact_id: form.elements.namedItem('artifact_id').value,
        content_classification: form.elements.namedItem('content_classification').value,
        ...(title ? {public_title: title} : {})
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('review-history'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Catalog draft saved. It stays unpublished. No payment was taken.'
        : (result?.error || 'Catalog draft could not be saved.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('content-review-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/artifacts/publications/content-review?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('review-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Content review read. The publication, artifact, and public title stay hidden. The catalog stays unpublished. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The content review could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('content-review-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/artisan/artifacts/publications/content-review', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('artisan-review'),
        publication_id: form.elements.namedItem('publication_id').value
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('review-history'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Draft sent to content review. It stays unpublished. No payment was taken.'
        : (result?.error || 'Draft could not move to content review.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('publication-approval-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/artifacts/publications/approve?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('review-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Content approval read. The publication, artifact, and public title stay hidden. The catalog stays unpublished. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The content approval could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('publication-approve-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/artisan/artifacts/publications/approve', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('artisan-approve'),
        publication_id: form.elements.namedItem('publication_id').value
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('review-history'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Content approved. It stays unpublished. No payment was taken.'
        : (result?.error || 'Content could not be approved.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('catalog-approval-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/artifacts/publications/catalog-approve?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('review-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Catalog approval read. The publication, artifact, and public title stay hidden. The catalog stays unpublished. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The catalog approval could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('catalog-approve-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/artisan/artifacts/publications/catalog-approve', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('artisan-catalog'),
        publication_id: form.elements.namedItem('publication_id').value
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('review-history'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Catalog approval recorded. It stays unpublished. No payment was taken.'
        : (result?.error || 'Catalog approval could not be recorded.')
    );
  } finally {
    submit.disabled = false;
  }
});

async function loadWorkspace() {
  renderJourneyState('loading', 'Loading artisan workspace…');
  const {response, payload} = await authorizedJson('/api/app/artisan/workspace');
  if (!requireSession(response, payload)) return;
  if (response.status === 403) {
    renderJourneyState('error', payload?.error || 'Maker permission required for this workspace.');
    return;
  }
  if (!response.ok) {
    renderJourneyState('error', payload?.error || 'The artisan workspace could not be loaded.');
    return;
  }
  const idv = payload.identity_verification?.enabled ? 'enabled' : 'disabled';
  const timeForm = document.getElementById('time-form');
  const helpForm = document.getElementById('help-form');
  const scheduleForm = document.getElementById('schedule-form');
  const scheduleChangeForm = document.getElementById('schedule-change-form');
  const assessmentForm = document.getElementById('assessment-form');
  const instructionForm = document.getElementById('instruction-form');
  const assessmentSubmitForm = document.getElementById('assessment-submit-form');
  const instructionPublishForm = document.getElementById('instruction-publish-form');
  const abilityForm = document.getElementById('ability-form');
  const skillsProgramForm = document.getElementById('skills-program-form');
  const skillsEnrollForm = document.getElementById('skills-enroll-form');
  const skillsModuleForm = document.getElementById('skills-module-form');
  const skillsProgressForm = document.getElementById('skills-progress-form');
  const profileForm = document.getElementById('profile-form');
  const independentForm = document.getElementById('independent-form');
  const independentCatalogForm = document.getElementById('independent-catalog-form');
  const recognitionConsentForm = document.getElementById('recognition-consent-form');
  const portfolioConsentForm = document.getElementById('portfolio-consent-form');
  if (timeForm) timeForm.hidden = true;
  if (helpForm) helpForm.hidden = true;
  if (scheduleForm) scheduleForm.hidden = true;
  if (scheduleChangeForm) scheduleChangeForm.hidden = true;
  if (assessmentForm) assessmentForm.hidden = true;
  if (instructionForm) instructionForm.hidden = true;
  if (assessmentSubmitForm) assessmentSubmitForm.hidden = true;
  if (instructionPublishForm) instructionPublishForm.hidden = true;
  if (abilityForm) abilityForm.hidden = true;
  if (skillsProgramForm) skillsProgramForm.hidden = true;
  if (skillsEnrollForm) skillsEnrollForm.hidden = true;
  if (skillsModuleForm) skillsModuleForm.hidden = true;
  if (skillsProgressForm) skillsProgressForm.hidden = true;
  if (profileForm) profileForm.hidden = true;
  if (independentForm) independentForm.hidden = true;
  if (independentCatalogForm) independentCatalogForm.hidden = true;
  if (recognitionConsentForm) recognitionConsentForm.hidden = true;
  if (portfolioConsentForm) portfolioConsentForm.hidden = true;
  if (payload.state === 'empty') {
    if (profileForm) profileForm.hidden = false;
    renderJourneyState('empty', 'No private artisan profile is linked yet.', (node) => {
      const heading = document.createElement('h2');
      heading.textContent = 'Private workspace is empty';
      const copy = document.createElement('p');
      copy.textContent = `Identity verification is ${idv}. No public roster is shown.`;
      node.append(heading, copy);
    });
    await loadProfile();
    await loadAssignmentList();
    await loadTimeList();
    await loadProgressList();
    await loadSubmissionList();
    await loadReviewList();
    await loadHelpList();
    await loadScheduleList();
    await loadScheduleChangeList();
    await loadAssessmentList();
    await loadAbilityList();
    await loadInstructionList();
    await loadSkillsProgramList();
    await loadSkillsEnrollmentList();
    await loadSkillsModuleList();
    await loadSkillsProgressList();
    await loadIndependentList();
    await loadBenefitsList();
    await loadReferralList();
    await loadSupportGrantList();
    await loadSupportMessageList();
    await loadEarningsList();
    await loadTemplateList();
    await loadMaterialList();
    await loadIncidentList();
    await loadApplicationList();
    await loadSettlementList();
    await loadRecognitionList();
    await loadPortfolioList();
    return;
  }
  fillTimeForm(payload.assignments);
  fillProgressForm(payload.assignments);
  fillHelpForm(payload.assignments);
  fillScheduleForm();
  fillAssessmentForm();
  fillInstructionForm(payload.assignments);
  fillSkillsProgramForm();
  if (independentForm) independentForm.hidden = false;
  renderJourneyState('ready', 'Private artisan workspace loaded.', (node) => {
    const heading = document.createElement('h2');
    heading.textContent = payload.participant?.display_name || 'Private workspace';
    const copy = document.createElement('p');
    copy.textContent = `Privacy ${payload.participant?.privacy_level || 'PRIVATE'}. Identity verification is ${idv}.`;
    const assignmentHeading = document.createElement('h3');
    assignmentHeading.textContent = 'Assignments';
    const list = document.createElement('ul');
    for (const item of payload.assignments || []) {
      const row = document.createElement('li');
      const title = document.createElement('p');
      title.textContent = `${item.title} (${item.status}${item.support_needed ? ', help requested' : ''})`;
      const open = document.createElement('button');
      open.type = 'button';
      open.className = 'button light';
      open.textContent = 'Open assignment';
      open.addEventListener('click', () => openAssignment(item.assignment_id));
      row.append(title, open, assignmentActions(item));
      list.append(row);
    }
    if (!list.children.length) {
      const row = document.createElement('li');
      row.textContent = 'No assignments yet.';
      list.append(row);
    }
    const submissionHeading = document.createElement('h3');
    submissionHeading.textContent = 'Submissions';
    const submissions = document.createElement('ul');
    for (const item of payload.submissions || []) {
      const row = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'button light';
      button.textContent = `${item.status} v${item.version}${item.note ? `: ${item.note}` : ''}`;
      button.addEventListener('click', () => openSubmission(item.submission_id));
      row.append(button);
      submissions.append(row);
    }
    if (!submissions.children.length) {
      const row = document.createElement('li');
      row.textContent = 'No submissions yet.';
      submissions.append(row);
    }
    const timeHeading = document.createElement('h3');
    timeHeading.textContent = 'Time entries';
    const times = document.createElement('ul');
    for (const item of payload.time_entries || []) {
      const row = document.createElement('li');
      const ended = item.ended_at ? new Date(item.ended_at * 1000).toLocaleString() : 'open';
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'button light';
      button.textContent = `${item.status} · ${new Date(item.started_at * 1000).toLocaleString()} → ${ended}`;
      button.addEventListener('click', () => openTimeEntry(item.time_entry_id));
      row.append(button);
      times.append(row);
    }
    if (!times.children.length) {
      const row = document.createElement('li');
      row.textContent = 'No time entries yet.';
      times.append(row);
    }
    const openAssignment = (payload.assignments || []).find((item) => item.status === 'ACCEPTED' || item.status === 'IN_PROGRESS');
    if (openAssignment) {
      const form = document.createElement('form');
      form.className = 'panel';
      const label = document.createElement('label');
      label.textContent = 'Submission note';
      const input = document.createElement('input');
      input.name = 'note';
      input.required = true;
      input.minLength = 1;
      input.maxLength = 2000;
      label.append(input);
      const submit = document.createElement('button');
      submit.className = 'button';
      submit.type = 'submit';
      submit.textContent = 'Record sandbox submission';
      form.append(label, submit);
      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        submit.disabled = true;
        try {
          const {response, payload: result} = await authorizedJson('/api/app/artisan/submissions', {
            method: 'POST',
            body: JSON.stringify({
              request_id: requestId('artisan-sub'),
              assignment_id: openAssignment.assignment_id,
              note: input.value
            })
          });
          if (!requireSession(response, result)) return;
          if (!response.ok) {
            paintSurface(document.getElementById('submission-history'), 'error', result?.error || 'The submission could not be saved.');
            return;
          }
          await loadWorkspace();
          if (result.submission_id) await openSubmission(result.submission_id);
        } finally {
          submit.disabled = false;
        }
      });
      node.append(heading, copy, assignmentHeading, list, submissionHeading, submissions, timeHeading, times, form);
      return;
    }
    node.append(heading, copy, assignmentHeading, list, submissionHeading, submissions, timeHeading, times);
  });
  await loadProfile();
  await loadAssignmentList();
  await loadTimeList();
  await loadProgressList();
  await loadSubmissionList();
  await loadReviewList();
  await loadHelpList();
  await loadScheduleList();
  await loadScheduleChangeList();
  await loadAssessmentList();
  const assessments = await authorizedJson('/api/app/artisan/assessments');
  if (assessments.response.ok) {
    fillAbilityForm(payload.assignments, assessments.payload.items);
  }
  await loadAbilityList();
  await loadInstructionList();
  await loadSkillsProgramList();
  const enrollments = await authorizedJson('/api/app/artisan/skills/enrollments');
  await loadSkillsEnrollmentList();
  const modules = await loadSkillsModuleList();
  if (enrollments.response.ok) {
    fillSkillsProgressForm(enrollments.payload.items, modules?.items);
  }
  await loadSkillsProgressList();
  await loadIndependentList();
  await loadBenefitsList();
  await loadReferralList();
  await loadSupportGrantList();
  await loadSupportMessageList();
  await loadEarningsList();
  await loadTemplateList();
  await loadMaterialList();
  await loadIncidentList();
  await loadApplicationList();
  await loadSettlementList();
  await loadRecognitionList();
  await loadPortfolioList();
  const params = new URLSearchParams(location.search);
  if (params.get('assignment_id')) await openAssignment(params.get('assignment_id'));
  if (params.get('time_entry_id')) await openTimeEntry(params.get('time_entry_id'));
  if (params.get('progress_id')) await openProgress(params.get('progress_id'));
  if (params.get('submission_id')) await openSubmission(params.get('submission_id'));
  if (params.get('review_id')) await openReview(params.get('review_id'));
  if (params.get('help_id')) await openHelp(params.get('help_id'));
  if (params.get('schedule_id')) await openSchedule(params.get('schedule_id'));
  if (params.get('change_id')) await openScheduleChange(params.get('change_id'));
  if (params.get('assessment_id')) await openAssessment(params.get('assessment_id'));
  if (params.get('pack_id')) await openInstruction(params.get('pack_id'));
  if (params.get('program_id')) await openSkillsProgram(params.get('program_id'));
  if (params.get('enrollment_id')) await openSkillsEnrollment(params.get('enrollment_id'));
  if (params.get('module_id')) await openSkillsModule(params.get('module_id'));
  if (params.get('progress_id')) await openSkillsProgress(params.get('progress_id'));
  if (params.get('arrangement_id')) await openIndependent(params.get('arrangement_id'));
  if (params.get('recognition_id')) await openRecognition(params.get('recognition_id'));
  if (params.get('item_id')) await openPortfolio(params.get('item_id'));
  if (params.get('resource_id')) await openBenefit(params.get('resource_id'));
  if (params.get('referral_id')) await openReferral(params.get('referral_id'));
  if (params.get('grant_id')) await openSupportGrant(params.get('grant_id'));
  if (params.get('message_id')) await openSupportMessage(params.get('message_id'));
  if (params.get('earnings_id')) await openEarnings(params.get('earnings_id'));
  if (params.get('template_id')) await openTemplate(params.get('template_id'));
  if (params.get('reservation_id')) await openMaterial(params.get('reservation_id'));
  if (params.get('incident_id')) await openIncident(params.get('incident_id'));
  if (params.get('application_id')) await openApplication(params.get('application_id'));
  if (params.get('reconciliation_id')) await openSettlement(params.get('reconciliation_id'));
}

document.getElementById('profile-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/artisan/profile', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('artisan-profile'),
        display_name: form.elements.namedItem('display_name').value,
        preferred_language: form.elements.namedItem('preferred_language').value,
        communication_preference: form.elements.namedItem('communication_preference').value
      })
    });
    if (!requireSession(response, result)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('profile-history'), 'error', result?.error || 'The profile could not be saved.');
      return;
    }
    await loadWorkspace();
    await loadProfile();
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('assessment-submit-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/assessments/submit/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('assessment-history'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Assessment submit command read. The notes stay hidden. The draft command stays a draft. Work is not auto-assigned. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The assessment submit could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('assessment-submit-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/artisan/assessments/submit', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('artisan-assess-submit'),
        assessment_id: form.elements.namedItem('assessment_id').value
      })
    });
    if (!requireSession(response, result)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('assessment-history'), 'error', result?.error || 'The skill assessment could not be submitted.');
      return;
    }
    await loadWorkspace();
    if (result.assessment_id) await openAssessment(result.assessment_id);
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('instruction-publish-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/instructions/publish/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('instruction-history'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Instruction publish command read. The title and step text stay hidden. The draft command stays a draft. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The instruction publish could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('instruction-publish-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/artisan/instructions/publish', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('artisan-ipack-publish'),
        pack_id: form.elements.namedItem('pack_id').value
      })
    });
    if (!requireSession(response, result)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('instruction-history'), 'error', result?.error || 'The instruction pack could not be published.');
      return;
    }
    await loadWorkspace();
    if (result.pack_id) await openInstruction(result.pack_id);
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('instruction-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/artisan/instructions', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('artisan-ipack'),
        assignment_id: form.elements.namedItem('assignment_id').value,
        format: form.elements.namedItem('format').value,
        title: form.elements.namedItem('title').value,
        steps: [{
          body: form.elements.namedItem('step_body').value,
          visual_hint: form.elements.namedItem('visual_hint').value
        }]
      })
    });
    if (!requireSession(response, result)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('instruction-history'), 'error', result?.error || 'The instruction pack could not be saved.');
      return;
    }
    await loadWorkspace();
    if (result.pack_id) await openInstruction(result.pack_id);
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('assessment-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/artisan/assessments', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('artisan-assess'),
        motor_level: form.elements.namedItem('motor_level').value,
        attention_level: form.elements.namedItem('attention_level').value,
        communication_level: form.elements.namedItem('communication_level').value,
        fine_motor_notes: form.elements.namedItem('fine_motor_notes').value
      })
    });
    if (!requireSession(response, result)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('assessment-history'), 'error', result?.error || 'The skill assessment could not be saved.');
      return;
    }
    await loadWorkspace();
    if (result.assessment_id) await openAssessment(result.assessment_id);
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('schedule-change-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/schedules/changes/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('schedule-change-history'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Recorded schedule change read. The reason, schedule, and maker stay hidden. The catalog stays unpublished. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The recorded schedule change could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('artisan-change-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('artisan-change-open-status');
  button.disabled = true;
  try {
    const changeStatus = form.elements.status.value;
    const query = changeStatus ? `?status=${encodeURIComponent(changeStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/artisan/schedules/changes/open${query}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Stored schedule changes listed. The reason and the times stay hidden.'
        : (payload?.error || 'Stored schedule changes could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('schedule-change-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/schedules/changes/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('schedule-change-history'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Schedule change command read. The reason and proposed times stay hidden. The schedule command stays scheduled. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The schedule change could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('schedule-change-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  const proposedStarts = unixFromLocal(form.elements.namedItem('proposed_starts_at').value);
  const proposedEnds = unixFromLocal(form.elements.namedItem('proposed_ends_at').value);
  submit.disabled = true;
  try {
    const body = {
      request_id: requestId('artisan-schg'),
      schedule_id: form.elements.namedItem('schedule_id').value,
      reason: form.elements.namedItem('reason').value
    };
    if (proposedStarts != null) body.proposed_starts_at = proposedStarts;
    if (proposedEnds != null) body.proposed_ends_at = proposedEnds;
    const {response, payload: result} = await authorizedJson('/api/app/artisan/schedules/changes', {
      method: 'POST',
      body: JSON.stringify(body)
    });
    if (!requireSession(response, result)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('schedule-change-history'), 'error', result?.error || 'The schedule change could not be saved.');
      return;
    }
    await loadWorkspace();
    if (result.change_id) await openScheduleChange(result.change_id);
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('ability-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/artisan/abilities', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('artisan-ability'),
        assignment_id: form.elements.namedItem('assignment_id').value,
        assessment_id: form.elements.namedItem('assessment_id').value,
        motor_requirement: form.elements.namedItem('motor_requirement').value,
        attention_requirement: form.elements.namedItem('attention_requirement').value,
        communication_requirement: form.elements.namedItem('communication_requirement').value,
        selection_rationale: form.elements.namedItem('selection_rationale').value
      })
    });
    if (!requireSession(response, result)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('ability-history'), 'error', result?.error || 'The ability link could not be saved.');
      return;
    }
    await loadWorkspace();
    if (result.assignment_id) await openAbility(result.assignment_id);
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('skills-program-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/artisan/skills/programs', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('artisan-skp'),
        title: form.elements.namedItem('title').value,
        summary: form.elements.namedItem('summary').value,
        accessibility_notes: form.elements.namedItem('accessibility_notes').value
      })
    });
    if (!requireSession(response, result)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('skills-program-history'), 'error', result?.error || 'The skills program could not be saved.');
      return;
    }
    await loadWorkspace();
    if (result.program_id) await openSkillsProgram(result.program_id);
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('skills-module-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const body = {
      request_id: requestId('artisan-skm'),
      program_id: form.elements.namedItem('program_id').value,
      step_order: Number(form.elements.namedItem('step_order').value),
      title: form.elements.namedItem('title').value,
      body_summary: form.elements.namedItem('body_summary').value
    };
    const milestone = form.elements.namedItem('optional_milestone_label').value;
    if (milestone) body.optional_milestone_label = milestone;
    const {response, payload: result} = await authorizedJson('/api/app/artisan/skills/modules', {
      method: 'POST',
      body: JSON.stringify(body)
    });
    if (!requireSession(response, result)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('skills-module-history'), 'error', result?.error || 'The skills module could not be saved.');
      return;
    }
    await loadWorkspace();
    if (result.module_id) await openSkillsModule(result.module_id);
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('independent-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('independent-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/artisan/independent-agreements/open?status=DRAFT');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'DRAFT' && item?.classification === 'INDEPENDENT' && item?.live_payment_executed === false);
    if (status) {
      status.textContent = response.ok && safe && payload.live_payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible arrangements keep the label hidden.'
        : (payload?.error || 'Visible arrangements could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('independent-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/independent-agreements/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('independent-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored independent arrangement read. The arrangement, participant, and label stay hidden. The catalog stays unassigned.'
        : (payload?.error || 'The stored independent arrangement could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('independent-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/independent-agreements?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('independent-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Arrangement command read. The arrangement, participant, and label stay hidden. Faith was not inferred and no payment ran.'
        : (payload?.error || 'The independent arrangement could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('independent-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/artisan/independent-agreements', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('artisan-ind'),
        label: form.elements.namedItem('label').value
      })
    });
    if (!requireSession(response, result)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('independent-history'), 'error', result?.error || 'The independent arrangement could not be saved.');
      return;
    }
    form.elements.namedItem('label').value = '';
    await loadWorkspace();
    if (result.arrangement_id) await openIndependent(result.arrangement_id);
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('portfolio-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('portfolio-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/artisan/portfolio/open?visibility=PRIVATE');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => (item?.visibility === 'PRIVATE' || item?.visibility === 'CONSENT_REQUIRED') && typeof item?.public_consent === 'boolean' && item?.file_uploaded === false && item?.live_storage === false && item?.faith_scope === 'CATHOLIC' && item?.public === false && item?.kyc_live === false && item?.emergency_dispatch === false && item?.live_email === false && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.file_uploaded === false && payload.live_storage === false && payload.identity_verification?.enabled === false
        ? 'Visible portfolio items keep the title hidden.'
        : (payload?.error || 'Visible portfolio items could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('portfolio-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/portfolio/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('portfolio-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored portfolio item read. The item, participant, title, and file key stay hidden. No file was uploaded.'
        : (payload?.error || 'The stored portfolio item could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('portfolio-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/portfolio?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('portfolio-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Portfolio command read. The item, participant, title, and file key stay hidden. No file was uploaded. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The portfolio item could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('portfolio-consent-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/portfolio/consent?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('portfolio-history'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Portfolio consent read. The item stays hidden. No file was uploaded. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The portfolio consent could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('portfolio-consent-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const publicConsent = form.elements.namedItem('public_consent').value === 'true';
    const {response, payload: result} = await authorizedJson('/api/app/artisan/portfolio/consent', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('artisan-pfo'),
        item_id: form.elements.namedItem('item_id').value,
        public_consent: publicConsent,
        storefront_target: publicConsent ? 'CATHOLIC_CHRISTIAN' : null
      })
    });
    if (!requireSession(response, result)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('portfolio-history'), 'error', result?.error || 'Portfolio consent could not be saved.');
      return;
    }
    await loadWorkspace();
    if (result.item_id) await openPortfolio(result.item_id);
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('recognition-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('recognition-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/artisan/recognitions/open?status=OFFERED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => (item?.status === 'OFFERED' || item?.status === 'ACCEPTED' || item?.status === 'DECLINED_PUBLIC') && typeof item?.public_share_consent === 'boolean' && item?.punitive_comparison === false && item?.faith_scope === 'CATHOLIC' && item?.public === false && item?.file_uploaded === false && item?.kyc_live === false && item?.emergency_dispatch === false && item?.live_email === false && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.punitive_comparison === false && payload.identity_verification?.enabled === false
        ? 'Visible recognitions keep the title hidden.'
        : (payload?.error || 'Visible recognitions could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('recognition-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/recognitions/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('recognition-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored recognition read. The recognition, participant, and title stay hidden. Ranking stays off.'
        : (payload?.error || 'The stored recognition could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('recognition-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/recognitions?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('recognition-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Recognition offer read. The recognition, participant, and title stay hidden. Ranking stays off. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The recognition offer could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('recognition-consent-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/recognitions/consent?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('recognition-history'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Consent command read. The recognition stays hidden. Ranking stays off. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The recognition consent could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('recognition-consent-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/artisan/recognitions/consent', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('artisan-rec'),
        recognition_id: form.elements.namedItem('recognition_id').value,
        public_share_consent: form.elements.namedItem('public_share_consent').value === 'true'
      })
    });
    if (!requireSession(response, result)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('recognition-history'), 'error', result?.error || 'Recognition consent could not be saved.');
      return;
    }
    await loadWorkspace();
    if (result.recognition_id) await openRecognition(result.recognition_id);
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('independent-catalog-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/independent-agreements/catalog?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('independent-history'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Catalog command read. The arrangement, participant, and label stay hidden. The assignment stays unpublished. Faith was not inferred and no payment ran.'
        : (payload?.error || 'The catalog assignment could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('independent-catalog-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/artisan/independent-agreements/catalog', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('artisan-indc'),
        arrangement_id: form.elements.namedItem('arrangement_id').value,
        storefront_key: 'CATHOLIC_CHRISTIAN'
      })
    });
    if (!requireSession(response, result)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('independent-history'), 'error', result?.error || 'The Catholic catalog could not be assigned.');
      return;
    }
    await loadWorkspace();
    if (result.arrangement_id) await openIndependent(result.arrangement_id);
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('skills-progress-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/artisan/skills/progress', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('artisan-skg'),
        enrollment_id: form.elements.namedItem('enrollment_id').value,
        module_id: form.elements.namedItem('module_id').value,
        status: form.elements.namedItem('status').value
      })
    });
    if (!requireSession(response, result)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('skills-progress-history'), 'error', result?.error || 'The skills progress could not be saved.');
      return;
    }
    await loadWorkspace();
    if (result.progress_id) await openSkillsProgress(result.progress_id);
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('skills-enroll-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/artisan/skills/enrollments', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('artisan-ske'),
        program_id: form.elements.namedItem('program_id').value
      })
    });
    if (!requireSession(response, result)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('skills-enrollment-history'), 'error', result?.error || 'The skills enrollment could not be saved.');
      return;
    }
    await loadWorkspace();
    if (result.enrollment_id) await openSkillsEnrollment(result.enrollment_id);
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('schedule-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  const startsAt = unixFromLocal(form.elements.namedItem('starts_at').value);
  const endsAt = unixFromLocal(form.elements.namedItem('ends_at').value);
  if (startsAt == null || endsAt == null) {
    paintSurface(document.getElementById('schedule-history'), 'error', 'Start and end times are required.');
    return;
  }
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/artisan/schedules', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('artisan-sched'),
        timezone: form.elements.namedItem('timezone').value,
        starts_at: startsAt,
        ends_at: endsAt,
        category: form.elements.namedItem('category').value,
        note: form.elements.namedItem('note').value
      })
    });
    if (!requireSession(response, result)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('schedule-history'), 'error', result?.error || 'The schedule could not be saved.');
      return;
    }
    await loadWorkspace();
    if (result.schedule_id) await openSchedule(result.schedule_id);
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('assignment-offer-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/artisan/assignments', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('assignment-offer'),
        participant_id: form.elements.namedItem('participant_id').value,
        title: form.elements.namedItem('title').value
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('assignment-history'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? `${result.title} offered in the app. No email was sent and no payment was taken.`
        : (result?.error || 'The assignment could not be offered.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('assignment-decision-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/artisan/assignments/owner-decision', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('assignment-decision'),
        assignment_id: form.elements.namedItem('assignment_id').value,
        action: form.elements.namedItem('action').value
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('assignment-history'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Assignment decision recorded. No email was sent and no payment was taken.'
        : (result?.error || 'The assignment decision could not be recorded.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('help-acknowledge-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/helps/acknowledge/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('help-history'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Help acknowledgment command read. The summary stays hidden. The help command stays requested. No email, text message, or emergency dispatch was sent.'
        : (payload?.error || 'The help acknowledgment could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('help-acknowledge-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/artisan/helps/acknowledge', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('help-ack'),
        help_id: form.elements.namedItem('help_id').value
      })
    });
    if (!requireSession(response, result)) return;
    paintSurface(
      document.getElementById('help-history'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Help request acknowledged in the app. No email, text message, or emergency dispatch was sent.'
        : (result?.error || 'The help request could not be acknowledged.')
    );
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('help-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const body = {
      request_id: requestId('artisan-help'),
      summary: form.elements.namedItem('summary').value
    };
    const assignmentId = form.elements.namedItem('assignment_id').value;
    if (assignmentId) body.assignment_id = assignmentId;
    const {response, payload: result} = await authorizedJson('/api/app/artisan/helps', {
      method: 'POST',
      body: JSON.stringify(body)
    });
    if (!requireSession(response, result)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('help-history'), 'error', result?.error || 'The help request could not be saved.');
      return;
    }
    await loadWorkspace();
    if (result.help_id) await openHelp(result.help_id);
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('progress-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/artisan/progress', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('artisan-prg'),
        assignment_id: form.elements.namedItem('assignment_id').value,
        progress_percent: Number(form.elements.namedItem('progress_percent').value),
        note_summary: form.elements.namedItem('note_summary').value
      })
    });
    if (!requireSession(response, result)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('progress-history'), 'error', result?.error || 'Work progress could not be saved.');
      return;
    }
    await loadProgressList();
    if (result.progress_id) await openProgress(result.progress_id);
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('time-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  const startedAt = unixFromLocal(form.elements.namedItem('started_at').value);
  const endedAt = unixFromLocal(form.elements.namedItem('ended_at').value);
  if (startedAt == null || endedAt == null) {
    paintSurface(document.getElementById('time-history'), 'error', 'Start and end times are required.');
    return;
  }
  submit.disabled = true;
  try {
    const body = {
      request_id: requestId('artisan-time'),
      started_at: startedAt,
      ended_at: endedAt,
      note: form.elements.namedItem('note').value
    };
    const assignmentId = form.elements.namedItem('assignment_id').value;
    if (assignmentId) body.assignment_id = assignmentId;
    const {response, payload: result} = await authorizedJson('/api/app/artisan/times', {
      method: 'POST',
      body: JSON.stringify(body)
    });
    if (!requireSession(response, result)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('time-history'), 'error', result?.error || 'The time entry could not be saved.');
      return;
    }
    await loadWorkspace();
    if (result.time_entry_id) await openTimeEntry(result.time_entry_id);
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('settlement-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/artisan/settlements', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('artisan-set'),
        participant_id: form.elements.namedItem('participant_id').value,
        agreement_id: form.elements.namedItem('agreement_id').value,
        period_label: form.elements.namedItem('period_label').value,
        gross_cents: Number(form.elements.namedItem('gross_cents').value),
        adjustment_cents: Number(form.elements.namedItem('adjustment_cents').value || 0),
        export_duplicate_guard: form.elements.namedItem('export_duplicate_guard').value
      })
    });
    if (!requireSession(response, result)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('settlement-history'), 'error', result?.error || 'The sandbox settlement could not be saved.');
      return;
    }
    await loadSettlementList();
    if (result.reconciliation_id) await openSettlement(result.reconciliation_id);
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('application-inquiry-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/artisan/inquiry?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('application-history'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Program inquiry read. Contact stays encrypted. The application stays hidden. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The program inquiry could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('application-inquiry-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/artisan/inquiry', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('artisan-inquiry'),
        contact: form.elements.namedItem('contact').value,
        preferred_language: form.elements.namedItem('preferred_language').value,
        communication_preference: form.elements.namedItem('communication_preference').value,
        interests: [],
        consent_version: 'artisan-inquiry-consent-v1'
      })
    });
    if (!requireSession(response, result)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('application-history'), 'error', result?.error || 'The inquiry could not be sent.');
      return;
    }
    await loadApplicationList();
    if (result.application_id) await openApplication(result.application_id);
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('application-review-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/artisan/applications', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('artisan-app-review'),
        application_id: form.elements.namedItem('application_id').value,
        status: form.elements.namedItem('status').value,
        note: form.elements.namedItem('note').value
      })
    });
    if (!requireSession(response, result)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('application-history'), 'error', result?.error || 'The inquiry review could not be saved.');
      return;
    }
    await loadApplicationList();
    if (result.application_id) await openApplication(result.application_id);
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('incident-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/artisan/incidents', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('artisan-prv'),
        summary: form.elements.namedItem('summary').value
      })
    });
    if (!requireSession(response, result)) return;
    if (!response.ok) {
      paintSurface(document.getElementById('incident-history'), 'error', result?.error || 'The privacy incident could not be saved.');
      return;
    }
    await loadIncidentList();
    if (result.incident_id) await openIncident(result.incident_id);
  } finally {
    submit.disabled = false;
  }
});

loadWorkspace();
