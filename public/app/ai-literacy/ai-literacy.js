import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

async function showCourse(courseId) {
  const panel = document.getElementById('course-result');
  paintSurface(panel, 'loading', 'Loading course…');
  const {response, payload} = await authorizedJson(
    `/api/app/ai-literacy/course?course_id=${encodeURIComponent(courseId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That course could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.title}. Synthetic data only.`);
}

async function showLesson(lessonId) {
  const panel = document.getElementById('lesson-result');
  paintSurface(panel, 'loading', 'Loading lesson…');
  const {response, payload} = await authorizedJson(
    `/api/app/ai-literacy/lesson?lesson_id=${encodeURIComponent(lessonId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That lesson could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.title}. Conformity scores are not stored.`);
}

async function showExercise(exerciseId) {
  const panel = document.getElementById('exercise-result');
  paintSurface(panel, 'loading', 'Loading exercise…');
  const {response, payload} = await authorizedJson(
    `/api/app/ai-literacy/exercise?exercise_id=${encodeURIComponent(exerciseId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That exercise could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.title}. Synthetic data only.`);
}

async function showAttempt(attemptId) {
  const panel = document.getElementById('attempt-result');
  paintSurface(panel, 'loading', 'Loading attempt…');
  const {response, payload} = await authorizedJson(
    `/api/app/ai-literacy/attempt?attempt_id=${encodeURIComponent(attemptId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That attempt could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. Conformity scores are not stored.`);
}

async function loadCourses() {
  const panel = document.getElementById('course-list');
  paintSurface(panel, 'loading', 'Loading courses…');
  const listed = await authorizedJson('/api/app/ai-literacy/courses');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Courses could not be loaded.');
    return;
  }
  const canPublish = Boolean(listed.payload.can_publish);
  for (const id of ['course-form', 'lesson-form', 'exercise-form']) {
    const form = document.getElementById(id);
    if (form) form.hidden = !canPublish;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No Catholic AI literacy courses are listed. Synthetic data only.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.title).join('; ') + '. Synthetic data only.');
  if (items[0]?.course_id) await showCourse(items[0].course_id);
}

async function loadLessons() {
  const panel = document.getElementById('lesson-list');
  paintSurface(panel, 'loading', 'Loading lessons…');
  const listed = await authorizedJson('/api/app/ai-literacy/lessons');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Lessons could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No lessons are listed. Conformity scores are not stored.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.title).join('; ') + '. Conformity scores are not stored.');
  if (items[0]?.lesson_id) await showLesson(items[0].lesson_id);
}

async function loadExercises() {
  const panel = document.getElementById('exercise-list');
  paintSurface(panel, 'loading', 'Loading exercises…');
  const listed = await authorizedJson('/api/app/ai-literacy/exercises');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Exercises could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No synthetic exercises are listed.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.title).join('; ') + '. Synthetic data only.');
  if (items[0]?.exercise_id) await showExercise(items[0].exercise_id);
}

async function loadAttempts() {
  const panel = document.getElementById('attempt-list');
  paintSurface(panel, 'loading', 'Loading attempts…');
  const listed = await authorizedJson('/api/app/ai-literacy/attempts');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Attempts could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No attempts are listed. Conformity scores are not stored.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.status).join('; ') + '. Conformity scores are not stored.');
  if (items[0]?.attempt_id) await showAttempt(items[0].attempt_id);
}

async function loadLiteracy() {
  const home = await authorizedJson('/api/app/home');
  if (!requireSession(home.response, home.payload)) return;
  renderJourneyState(home.response, home.payload, {
    loading: 'Loading Catholic AI literacy…',
    empty: 'Sign in to learn Catholic AI literacy. Synthetic data only.',
    error: home.payload?.error || 'Catholic AI literacy could not be loaded.'
  });
  if (!home.response.ok) return;
  await loadCourses();
  await loadLessons();
  await loadExercises();
  await loadAttempts();
}

document.getElementById('literacy-course-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('literacy-course-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/ai-literacy/courses/open?status=PUBLISHED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'PUBLISHED' && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible courses keep the title hidden.'
        : (payload?.error || 'Visible courses could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('literacy-course-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/ai-literacy/courses/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('course-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored literacy course read. The course, slug, and title stay hidden. The course does not grade itself.'
        : (payload?.error || 'The stored literacy course could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('course-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/ai-literacy/courses/command?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('course-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Course command read. The course, slug, title, objectives, and sources stay hidden.'
        : (payload?.error || 'The course command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('course-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('course-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Publishing course…');
  try {
    const {response, payload} = await authorizedJson('/api/app/ai-literacy/courses', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('ail-crs'),
        public_slug: form.elements.public_slug.value,
        title: form.elements.title.value,
        objectives_summary: form.elements.objectives_summary.value,
        sources_summary: form.elements.sources_summary.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The course could not be published.');
      return;
    }
    await loadCourses();
    if (payload.course_id) await showCourse(payload.course_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('literacy-lesson-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('literacy-lesson-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/ai-literacy/lessons/open?status=PUBLISHED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'PUBLISHED' && item?.lesson_order === 1 && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible lessons keep the title hidden.'
        : (payload?.error || 'Visible lessons could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('literacy-lesson-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/ai-literacy/lessons/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('lesson-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored literacy lesson read. The lesson and title stay hidden. The lesson does not grade itself.'
        : (payload?.error || 'The stored literacy lesson could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('lesson-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/ai-literacy/lessons/command?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('lesson-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Lesson command read. The lesson, course, title, content, and ethical limits stay hidden.'
        : (payload?.error || 'The lesson command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('lesson-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('lesson-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Publishing lesson…');
  try {
    const {response, payload} = await authorizedJson('/api/app/ai-literacy/lessons', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('ail-lsn'),
        course_id: form.elements.course_id.value,
        lesson_order: Number(form.elements.lesson_order.value),
        title: form.elements.title.value,
        content_summary: form.elements.content_summary.value,
        ethical_limits_summary: form.elements.ethical_limits_summary.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The lesson could not be published.');
      return;
    }
    await loadLessons();
    if (payload.lesson_id) await showLesson(payload.lesson_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('literacy-exercise-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('literacy-exercise-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/ai-literacy/exercises/open?status=PUBLISHED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'PUBLISHED' && item?.synthetic_only === true && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible exercises keep the title hidden.'
        : (payload?.error || 'Visible exercises could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('literacy-exercise-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/ai-literacy/exercises/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('exercise-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored literacy exercise read. The exercise and scenario stay hidden. The exercise stays synthetic. It does not grade itself.'
        : (payload?.error || 'The stored literacy exercise could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('exercise-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/ai-literacy/exercises/command?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('exercise-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Exercise command read. The exercise, lesson, title, and scenario stay hidden. Synthetic practice stayed on.'
        : (payload?.error || 'The exercise command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('exercise-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('exercise-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Publishing exercise…');
  try {
    const {response, payload} = await authorizedJson('/api/app/ai-literacy/exercises', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('ail-ex'),
        lesson_id: form.elements.lesson_id.value,
        title: form.elements.title.value,
        scenario_summary: form.elements.scenario_summary.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The exercise could not be published.');
      return;
    }
    await loadExercises();
    if (payload.exercise_id) await showExercise(payload.exercise_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('literacy-attempt-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('literacy-attempt-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/ai-literacy/attempts/open?status=SUBMITTED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'SUBMITTED' && item?.recognized_fabricated_citation === true && item?.private === true && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible attempts keep the critique hidden.'
        : (payload?.error || 'Visible attempts could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('literacy-attempt-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/ai-literacy/attempts/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('attempt-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored literacy attempt read. The critique stays hidden. The attempt stays private. A fabricated citation was recognized.'
        : (payload?.error || 'The stored literacy attempt could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('attempt-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/ai-literacy/attempts/command?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('attempt-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Attempt command read. The attempt, exercise, critique, and uncertainty note stay hidden. The score stayed empty.'
        : (payload?.error || 'The attempt command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('attempt-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('attempt-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Submitting attempt…');
  try {
    const {response, payload} = await authorizedJson('/api/app/ai-literacy/attempts', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('ail-att'),
        exercise_id: form.elements.exercise_id.value,
        critique_summary: form.elements.critique_summary.value,
        uncertainty_note: form.elements.uncertainty_note.value,
        recognized_fabricated_citation: form.elements.recognized_fabricated_citation.checked,
        autonomous: false
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The attempt could not be submitted.');
      return;
    }
    await loadAttempts();
    if (payload.attempt_id) await showAttempt(payload.attempt_id);
  } finally {
    button.disabled = false;
  }
});

loadLiteracy();
