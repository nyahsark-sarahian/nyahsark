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
}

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
  const assessmentForm = document.getElementById('assessment-form');
  const instructionForm = document.getElementById('instruction-form');
  const assessmentSubmitForm = document.getElementById('assessment-submit-form');
  const instructionPublishForm = document.getElementById('instruction-publish-form');
  const profileForm = document.getElementById('profile-form');
  if (timeForm) timeForm.hidden = true;
  if (helpForm) helpForm.hidden = true;
  if (scheduleForm) scheduleForm.hidden = true;
  if (assessmentForm) assessmentForm.hidden = true;
  if (instructionForm) instructionForm.hidden = true;
  if (assessmentSubmitForm) assessmentSubmitForm.hidden = true;
  if (instructionPublishForm) instructionPublishForm.hidden = true;
  if (profileForm) profileForm.hidden = true;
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
    await loadSubmissionList();
    await loadHelpList();
    await loadScheduleList();
    await loadAssessmentList();
    await loadInstructionList();
    return;
  }
  fillTimeForm(payload.assignments);
  fillHelpForm(payload.assignments);
  fillScheduleForm();
  fillAssessmentForm();
  fillInstructionForm(payload.assignments);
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
  await loadSubmissionList();
  await loadHelpList();
  await loadScheduleList();
  await loadAssessmentList();
  await loadInstructionList();
  const params = new URLSearchParams(location.search);
  if (params.get('assignment_id')) await openAssignment(params.get('assignment_id'));
  if (params.get('time_entry_id')) await openTimeEntry(params.get('time_entry_id'));
  if (params.get('submission_id')) await openSubmission(params.get('submission_id'));
  if (params.get('help_id')) await openHelp(params.get('help_id'));
  if (params.get('schedule_id')) await openSchedule(params.get('schedule_id'));
  if (params.get('assessment_id')) await openAssessment(params.get('assessment_id'));
  if (params.get('pack_id')) await openInstruction(params.get('pack_id'));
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

loadWorkspace();
