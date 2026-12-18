import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

async function showProgram(programId) {
  const panel = document.getElementById('program-result');
  paintSurface(panel, 'loading', 'Loading program…');
  const {response, payload} = await authorizedJson(
    `/api/app/seminary-formation/program?program_id=${encodeURIComponent(programId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That program could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.title}. Confession, spiritual-direction, and vocation-score content is not collected.`);
}

async function showEnrollment(enrollmentId) {
  const panel = document.getElementById('enrollment-result');
  paintSurface(panel, 'loading', 'Loading enrollment…');
  const {response, payload} = await authorizedJson(
    `/api/app/seminary-formation/enrollment?enrollment_id=${encodeURIComponent(enrollmentId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That enrollment could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. Hidden vocation scores are not allowed.`);
}

async function showModule(moduleId) {
  const panel = document.getElementById('module-result');
  paintSurface(panel, 'loading', 'Loading module…');
  const {response, payload} = await authorizedJson(
    `/api/app/seminary-formation/module?module_id=${encodeURIComponent(moduleId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That module could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.title}. This is not autonomous theology.`);
}

async function showAssignment(assignmentId) {
  const panel = document.getElementById('assignment-result');
  paintSurface(panel, 'loading', 'Loading assignment…');
  const {response, payload} = await authorizedJson(
    `/api/app/seminary-formation/assignment?assignment_id=${encodeURIComponent(assignmentId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That assignment could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.title}. AI cannot complete formation evaluation.`);
}

async function showSubmission(submissionId) {
  const panel = document.getElementById('submission-result');
  paintSurface(panel, 'loading', 'Loading submission…');
  const {response, payload} = await authorizedJson(
    `/api/app/seminary-formation/submission?submission_id=${encodeURIComponent(submissionId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That submission could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. This is not live email.`);
}

async function showReview(reviewId) {
  const panel = document.getElementById('review-result');
  paintSurface(panel, 'loading', 'Loading review…');
  const {response, payload} = await authorizedJson(
    `/api/app/seminary-formation/review?review_id=${encodeURIComponent(reviewId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That review could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. AI cannot complete formation evaluation.`);
}

async function showResource(resourceId) {
  const panel = document.getElementById('resource-result');
  paintSurface(panel, 'loading', 'Loading resource…');
  const {response, payload} = await authorizedJson(
    `/api/app/seminary-formation/resource?resource_id=${encodeURIComponent(resourceId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That resource could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.title}. Restricted research does not leak.`);
}

function setOwnerForms(canForm) {
  for (const id of ['program-form', 'enroll-form', 'module-form', 'assign-form', 'review-form', 'resource-form']) {
    const form = document.getElementById(id);
    if (form) form.hidden = !canForm;
  }
}

async function loadPrograms() {
  const panel = document.getElementById('program-list');
  paintSurface(panel, 'loading', 'Loading programs…');
  const listed = await authorizedJson('/api/app/seminary-formation/programs');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Programs could not be loaded.');
    return;
  }
  setOwnerForms(Boolean(listed.payload.can_form));
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No seminary programs are listed. Confession content is not collected.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.title).join('; ') + '. Confession content is not collected.');
  if (items[0]?.program_id) await showProgram(items[0].program_id);
}

async function loadEnrollments() {
  const panel = document.getElementById('enrollment-list');
  paintSurface(panel, 'loading', 'Loading enrollments…');
  const listed = await authorizedJson('/api/app/seminary-formation/enrollments');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Enrollments could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No enrollments are listed.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.status).join('; ') + '. Hidden vocation scores are not allowed.');
  if (items[0]?.enrollment_id) await showEnrollment(items[0].enrollment_id);
}

async function loadModules() {
  const panel = document.getElementById('module-list');
  paintSurface(panel, 'loading', 'Loading modules…');
  const listed = await authorizedJson('/api/app/seminary-formation/modules');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Modules could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No study modules are listed.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.title).join('; ') + '. This is not autonomous theology.');
  if (items[0]?.module_id) await showModule(items[0].module_id);
}

async function loadAssignments() {
  const panel = document.getElementById('assignment-list');
  paintSurface(panel, 'loading', 'Loading assignments…');
  const listed = await authorizedJson('/api/app/seminary-formation/assignments');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Assignments could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No formation assignments are listed.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.title).join('; ') + '. AI cannot complete formation evaluation.');
  if (items[0]?.assignment_id) await showAssignment(items[0].assignment_id);
}

async function loadSubmissions() {
  const panel = document.getElementById('submission-list');
  paintSurface(panel, 'loading', 'Loading submissions…');
  const listed = await authorizedJson('/api/app/seminary-formation/submissions');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Submissions could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No submissions are listed.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.status).join('; ') + '. This is not live email.');
  if (items[0]?.submission_id) await showSubmission(items[0].submission_id);
}

async function loadReviews() {
  const panel = document.getElementById('review-list');
  paintSurface(panel, 'loading', 'Loading reviews…');
  const listed = await authorizedJson('/api/app/seminary-formation/reviews');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Reviews could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No reviews are listed. AI cannot complete formation evaluation.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.status).join('; ') + '. AI cannot complete formation evaluation.');
  if (items[0]?.review_id) await showReview(items[0].review_id);
}

async function loadResources() {
  const panel = document.getElementById('resource-list');
  paintSurface(panel, 'loading', 'Loading research…');
  const listed = await authorizedJson('/api/app/seminary-formation/resources');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Research could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No public research citations are listed. Restricted research does not leak.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.title).join('; ') + '. Restricted research does not leak.');
  if (items[0]?.resource_id) await showResource(items[0].resource_id);
}

async function loadSeminaryFormation() {
  const home = await authorizedJson('/api/app/home');
  if (!requireSession(home.response, home.payload)) return;
  renderJourneyState(home.response, home.payload, {
    loading: 'Loading seminary formation…',
    empty: 'Sign in to review seminary programs. Confession content is not collected.',
    error: home.payload?.error || 'Seminary formation could not be loaded.'
  });
  if (!home.response.ok) return;
  await loadPrograms();
  await loadEnrollments();
  await loadModules();
  await loadAssignments();
  await loadSubmissions();
  await loadReviews();
  await loadResources();
}

document.getElementById('seminary-program-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('seminary-program-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/seminary-formation/programs/open?status=ACTIVE');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'ACTIVE' && item?.vocation_score === null && item?.confession_content === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible programs keep the title hidden.'
        : (payload?.error || 'Visible programs could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('seminary-program-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/seminary-formation/programs/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('program-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored seminary program read. The title and the curriculum stay hidden. No vocation score is recorded.'
        : (payload?.error || 'The stored seminary program could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('program-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const programRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/seminary-formation/programs/command?request_id=${encodeURIComponent(programRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('program-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Program command read. The program, slug, title, and curriculum stay hidden. The vocation score stays unset.'
        : (payload?.error || 'The program command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('program-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('program-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Publishing program…');
  try {
    const {response, payload} = await authorizedJson('/api/app/seminary-formation/programs', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('sfc-prg'),
        public_slug: form.elements.public_slug.value,
        title: form.elements.title.value,
        curriculum_summary: form.elements.curriculum_summary.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The program could not be published.');
      return;
    }
    await loadPrograms();
    if (payload.program_id) await showProgram(payload.program_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('seminary-enrollment-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('seminary-enrollment-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/seminary-formation/enrollments/open?status=ACTIVE');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'ACTIVE' && item?.vocation_score === null && item?.confession_content === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible enrollments keep the learner hidden.'
        : (payload?.error || 'Visible enrollments could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('seminary-enrollment-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/seminary-formation/enrollments/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('enrollment-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored seminary enrollment read. The learner stays hidden. No vocation score is recorded.'
        : (payload?.error || 'The stored seminary enrollment could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('enrollment-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const enrollmentRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/seminary-formation/enrollments/command?request_id=${encodeURIComponent(enrollmentRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('enrollment-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Enrollment command read. The enrollment, program, and learner stay hidden. The vocation score stays unset.'
        : (payload?.error || 'The enrollment command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('enroll-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('enrollment-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Enrolling learner…');
  try {
    const {response, payload} = await authorizedJson('/api/app/seminary-formation/enrollments', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('sfc-enr'),
        program_id: form.elements.program_id.value,
        learner_subject: form.elements.learner_subject.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The learner could not be enrolled.');
      return;
    }
    await loadEnrollments();
    if (payload.enrollment_id) await showEnrollment(payload.enrollment_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('seminary-module-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('seminary-module-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/seminary-formation/modules/open?status=PUBLISHED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'PUBLISHED' && Number.isInteger(item?.module_order) && item?.confession_content === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible modules keep the title hidden.'
        : (payload?.error || 'Visible modules could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('seminary-module-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/seminary-formation/modules/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('module-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored seminary module read. The title and the readings stay hidden. The due time stays unset.'
        : (payload?.error || 'The stored seminary module could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('module-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const moduleRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/seminary-formation/modules/command?request_id=${encodeURIComponent(moduleRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('module-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Module command read. The module, program, title, and readings stay hidden. The due time stays unset.'
        : (payload?.error || 'The module command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('module-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('module-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Publishing module…');
  try {
    const {response, payload} = await authorizedJson('/api/app/seminary-formation/modules', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('sfc-mod'),
        program_id: form.elements.program_id.value,
        module_order: Number(form.elements.module_order.value),
        title: form.elements.title.value,
        readings_summary: form.elements.readings_summary.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The module could not be published.');
      return;
    }
    await loadModules();
    if (payload.module_id) await showModule(payload.module_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('seminary-assignment-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('seminary-assignment-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/seminary-formation/assignments/open?status=ASSIGNED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'ASSIGNED' && item?.confession_content === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible assignments keep the title hidden.'
        : (payload?.error || 'Visible assignments could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('seminary-assignment-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/seminary-formation/assignments/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('assignment-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored seminary assignment read. The formator, title, and instructions stay hidden.'
        : (payload?.error || 'The stored seminary assignment could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('assignment-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const assignmentRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/seminary-formation/assignments/command?request_id=${encodeURIComponent(assignmentRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('assignment-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Assignment command read. The assignment, enrollment, formator, title, and instructions stay hidden. A later submission does not change this command.'
        : (payload?.error || 'The assignment command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('assign-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('assignment-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Assigning work…');
  try {
    const {response, payload} = await authorizedJson('/api/app/seminary-formation/assignments', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('sfc-asg'),
        enrollment_id: form.elements.enrollment_id.value,
        title: form.elements.title.value,
        instructions_summary: form.elements.instructions_summary.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The assignment could not be created.');
      return;
    }
    await loadAssignments();
    if (payload.assignment_id) await showAssignment(payload.assignment_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('seminary-submission-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('seminary-submission-open-status');
  button.disabled = true;
  try {
    const submissionStatus = form.elements.status.value;
    const query = submissionStatus ? `?status=${encodeURIComponent(submissionStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/seminary-formation/submissions/open${query}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Stored formation submissions listed. The evidence stays hidden.'
        : (payload?.error || 'Stored formation submissions could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('submission-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const submissionRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/seminary-formation/submissions/command?request_id=${encodeURIComponent(submissionRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('submission-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Submission command read. The submission, assignment, learner, and evidence stay hidden. A later review does not change this command.'
        : (payload?.error || 'The submission command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('submit-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('submission-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Submitting work…');
  try {
    const {response, payload} = await authorizedJson('/api/app/seminary-formation/submissions', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('sfc-sub'),
        assignment_id: form.elements.assignment_id.value,
        evidence_summary: form.elements.evidence_summary.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The work could not be submitted.');
      return;
    }
    await loadSubmissions();
    await loadAssignments();
    if (payload.submission_id) await showSubmission(payload.submission_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('seminary-review-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('seminary-review-open-status');
  button.disabled = true;
  try {
    const reviewStatus = form.elements.status.value;
    const query = reviewStatus ? `?status=${encodeURIComponent(reviewStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/seminary-formation/reviews/open${query}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Stored formation reviews listed. The feedback, the assignment, and the reviewer stay hidden.'
        : (payload?.error || 'Stored formation reviews could not be listed.');
    }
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
    const reviewRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/seminary-formation/reviews/command?request_id=${encodeURIComponent(reviewRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('review-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Review command read. The review, assignment, reviewer, and feedback stay hidden. A later research citation does not change this command.'
        : (payload?.error || 'The review command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('review-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('review-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Recording review…');
  try {
    const {response, payload} = await authorizedJson('/api/app/seminary-formation/reviews', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('sfc-rev'),
        assignment_id: form.elements.assignment_id.value,
        feedback_summary: form.elements.feedback_summary.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The review could not be recorded.');
      return;
    }
    await loadReviews();
    await loadAssignments();
    if (payload.review_id) await showReview(payload.review_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('seminary-resource-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('seminary-resource-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/seminary-formation/resources/open?status=PUBLISHED');
    if (!requireSession(response, payload)) return;
    const licenses = new Set(['ACTIVE', 'EXPIRED', 'RESTRICTED']);
    const access = new Set(['PUBLIC', 'AUTHORIZED', 'RESTRICTED']);
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'PUBLISHED' && licenses.has(item?.license_status) && access.has(item?.access_class) && item?.confession_content === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible resources keep the title hidden.'
        : (payload?.error || 'Visible resources could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('seminary-resource-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/seminary-formation/resources/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('resource-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored seminary resource read. The slug, title, and citation stay hidden. The license stays active. Access stays authorized.'
        : (payload?.error || 'The stored seminary resource could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('resource-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const resourceRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/seminary-formation/resources/command?request_id=${encodeURIComponent(resourceRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('resource-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Resource command read. The resource, public slug, title, and citation stay hidden. The license stays a license. A recorded review stays recorded.'
        : (payload?.error || 'The resource command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('resource-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('resource-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Publishing resource…');
  try {
    const {response, payload} = await authorizedJson('/api/app/seminary-formation/resources', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('sfc-res'),
        public_slug: form.elements.public_slug.value,
        title: form.elements.title.value,
        citation: form.elements.citation.value,
        license_status: form.elements.license_status.value,
        access_class: form.elements.access_class.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The resource could not be published.');
      return;
    }
    await loadResources();
    if (payload.resource_id) await showResource(payload.resource_id);
  } finally {
    button.disabled = false;
  }
});

loadSeminaryFormation();
