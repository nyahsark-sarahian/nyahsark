import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

function setForms(canReview, canAsk) {
  for (const id of ['resource-form', 'packet-form', 'publish-form', 'contact-form']) {
    const form = document.getElementById(id);
    if (form) form.hidden = !canReview;
  }
  for (const id of ['question-form', 'referral-form']) {
    const form = document.getElementById(id);
    if (form) form.hidden = !canAsk;
  }
}

async function showOne(path, panelId, errorCopy, readyCopy) {
  const panel = document.getElementById(panelId);
  paintSurface(panel, 'loading', 'Loading…');
  const {response, payload} = await authorizedJson(path);
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || errorCopy);
    return;
  }
  paintSurface(panel, 'ready', readyCopy(payload));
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

async function loadEvangelization() {
  const home = await authorizedJson('/api/app/home');
  if (!requireSession(home.response, home.payload)) return;
  renderJourneyState(home.response, home.payload, {
    loading: 'Loading evangelization…',
    empty: 'Sign in to browse unranked formation resources. Ranking is never inferred.',
    error: home.payload?.error || 'Evangelization could not be loaded.'
  });
  if (!home.response.ok) return;
  const resources = await loadList(
    '/api/app/evangelization/resources',
    'resource-list',
    'No approved formation resources are listed. Ranking is never inferred.',
    (items) => items.map((item) => item.title).join('; ') + '. Ranking is never inferred.',
    'resource_id',
    (id) => showOne(`/api/app/evangelization/resource?resource_id=${encodeURIComponent(id)}`, 'resource-result', 'That resource could not be loaded.', (p) => `${p.status}. Ranking is never inferred.`)
  );
  setForms(Boolean(resources?.payload?.can_review), true);
  await loadList(
    '/api/app/evangelization/questions',
    'question-list',
    'No research questions are listed. Answers are never fabricated.',
    (items) => items.map((item) => item.public_slug).join('; ') + '. Answers are never fabricated.',
    'question_id',
    (id) => showOne(`/api/app/evangelization/question?question_id=${encodeURIComponent(id)}`, 'question-result', 'That question could not be loaded.', (p) => `${p.status}. Answers are never fabricated.`)
  );
  await loadList(
    '/api/app/evangelization/packets',
    'packet-list',
    'No research packets are listed.',
    (items) => items.map((item) => item.status).join('; ') + '. Answers are never fabricated.',
    'packet_id',
    (id) => showOne(`/api/app/evangelization/packet?packet_id=${encodeURIComponent(id)}`, 'packet-result', 'That packet could not be loaded.', (p) => `${p.status}. Answers are never fabricated.`)
  );
  await loadList(
    '/api/app/evangelization/contacts',
    'contact-list',
    'No verified pastoral contacts are listed. This is not emergency dispatch.',
    (items) => items.map((item) => item.display_name).join('; ') + '. This is not emergency dispatch.',
    'contact_id',
    (id) => showOne(`/api/app/evangelization/contact?contact_id=${encodeURIComponent(id)}`, 'contact-result', 'That contact could not be loaded.', (p) => `${p.status}. This is not emergency dispatch.`)
  );
  await loadList(
    '/api/app/evangelization/referrals',
    'referral-list',
    'No consented referrals are listed. Giving and purchases are irrelevant.',
    (items) => items.map((item) => item.status).join('; ') + '. Giving and purchases are irrelevant.',
    'referral_id',
    (id) => showOne(`/api/app/evangelization/referral?referral_id=${encodeURIComponent(id)}`, 'referral-result', 'That referral could not be loaded.', (p) => `${p.status}. This is not emergency dispatch.`)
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
    await loadEvangelization();
    if (payload[idKey] && show) await show(payload[idKey]);
  } finally {
    button.disabled = false;
  }
}

document.getElementById('evangel-resource-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('evangel-resource-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/evangelization/resources/open?status=APPROVED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'APPROVED' && item?.ranking_inferred === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible formation resources keep the title hidden.'
        : (payload?.error || 'Visible formation resources could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('evangel-resource-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/evangelization/resources/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('resource-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored resource read. The title stays hidden. Ranking is not inferred.'
        : (payload?.error || 'The stored resource could not be read.')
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
    const {response, payload} = await authorizedJson(`/api/app/evangelization/resources/command?request_id=${encodeURIComponent(resourceRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('resource-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Resource command read. The dated label stays hidden. This approval is not a catalog approval.'
        : (payload?.error || 'The resource command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('resource-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/evangelization/resources', {
    request_id: requestId('eva-res'),
    public_slug: form.elements.public_slug.value,
    title: form.elements.title.value,
    audience_label: form.elements.audience_label.value,
    language_label: form.elements.language_label.value,
    accessibility_label: form.elements.accessibility_label.value,
    source_label: form.elements.source_label.value,
    dated_label: form.elements.dated_label.value
  }, 'resource-result', 'Publishing resource…', 'The resource could not be published.',
  (id) => showOne(`/api/app/evangelization/resource?resource_id=${encodeURIComponent(id)}`, 'resource-result', 'That resource could not be loaded.', (p) => `${p.status}. Ranking is never inferred.`),
  'resource_id');
});

document.getElementById('evangelization-question-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('evangelization-question-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/evangelization/questions/open?status=OPEN');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'OPEN' && item?.ranking_inferred === false && item?.fabricated_answer === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible research questions keep the question hidden.'
        : (payload?.error || 'Visible research questions could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('evangelization-question-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/evangelization/questions/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('question-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored question read. The slug and the question stay hidden. No ranking is inferred and no answer is fabricated.'
        : (payload?.error || 'The stored question could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('question-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const questionRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/evangelization/questions/command?request_id=${encodeURIComponent(questionRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('question-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Question command read. The question text stays hidden. A later packet does not change this command.'
        : (payload?.error || 'The question command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('question-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/evangelization/questions', {
    request_id: requestId('eva-qst'),
    public_slug: form.elements.public_slug.value,
    question_text: form.elements.question_text.value
  }, 'question-result', 'Opening question…', 'The question could not be opened.',
  (id) => showOne(`/api/app/evangelization/question?question_id=${encodeURIComponent(id)}`, 'question-result', 'That question could not be loaded.', (p) => `${p.status}. Answers are never fabricated.`),
  'question_id');
});

document.getElementById('evangel-packet-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('evangel-packet-open-status');
  button.disabled = true;
  try {
    const packetStatus = form.elements.status.value;
    const query = packetStatus ? `?status=${encodeURIComponent(packetStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/evangelization/packets/open${query}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Stored research packets listed. The source and the qualifications stay hidden.'
        : (payload?.error || 'Stored research packets could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('packet-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const packetRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/evangelization/packets/command?request_id=${encodeURIComponent(packetRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('packet-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Packet command read. The competing qualification stays hidden. A later publish does not change this command.'
        : (payload?.error || 'The packet command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('packet-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/evangelization/packets', {
    request_id: requestId('eva-pkt'),
    question_id: form.elements.question_id.value,
    cited_source_label: form.elements.cited_source_label.value,
    competing_qualification: form.elements.competing_qualification.value,
    contextual_qualification: form.elements.contextual_qualification.value
  }, 'packet-result', 'Creating packet…', 'The packet could not be created.',
  (id) => showOne(`/api/app/evangelization/packet?packet_id=${encodeURIComponent(id)}`, 'packet-result', 'That packet could not be loaded.', (p) => `${p.status}. Answers are never fabricated.`),
  'packet_id');
});

document.getElementById('publish-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const publishRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/evangelization/publish/command?request_id=${encodeURIComponent(publishRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('packet-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Publish command read. The competing qualification stays hidden. The review-ready packet command stays unreviewed.'
        : (payload?.error || 'The publish command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('publish-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/evangelization/publish', {
    request_id: requestId('eva-pub'),
    packet_id: form.elements.packet_id.value,
    human_reviewed: true
  }, 'packet-result', 'Publishing packet…', 'The packet could not be published.',
  (id) => showOne(`/api/app/evangelization/packet?packet_id=${encodeURIComponent(id)}`, 'packet-result', 'That packet could not be loaded.', (p) => `${p.status}. Answers are never fabricated.`),
  'packet_id');
});

document.getElementById('contact-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const status = form.elements.namedItem('status').value;
    const {response, payload} = await authorizedJson(`/api/app/evangelization/contacts/open?status=${encodeURIComponent(status)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('contact-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Visible pastoral contacts read. The name, the channel, and the warning stay hidden. Emergency services are not dispatched.'
        : (payload?.error || 'The visible pastoral contacts could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('evangelization-contact-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/evangelization/contacts/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('contact-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored pastoral contact read. The name, the channel, and the warning stay hidden. Emergency services are not dispatched.'
        : (payload?.error || 'The stored pastoral contact could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('contact-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const contactRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/evangelization/contacts/command?request_id=${encodeURIComponent(contactRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('contact-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Contact command read. The nonemergency warning stays hidden. The contact channel stays hidden.'
        : (payload?.error || 'The contact command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('contact-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/evangelization/contacts', {
    request_id: requestId('eva-ctc'),
    public_slug: form.elements.public_slug.value,
    display_name: form.elements.display_name.value,
    contact_channel: form.elements.contact_channel.value,
    verified: true,
    nonemergency_warning: form.elements.nonemergency_warning.value
  }, 'contact-result', 'Registering contact…', 'The contact could not be registered.',
  (id) => showOne(`/api/app/evangelization/contact?contact_id=${encodeURIComponent(id)}`, 'contact-result', 'That contact could not be loaded.', (p) => `${p.status}. This is not emergency dispatch.`),
  'contact_id');
});

document.getElementById('referral-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const status = form.elements.namedItem('status').value;
    const {response, payload} = await authorizedJson(`/api/app/evangelization/referrals/open?status=${encodeURIComponent(status)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('referral-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Visible assistance referrals read. The summary stays hidden. Emergency services are not dispatched.'
        : (payload?.error || 'The visible assistance referrals could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('evangelization-referral-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/evangelization/referrals/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('referral-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored assistance referral read. The summary stays hidden. Emergency services are not dispatched. Giving and purchases stay off.'
        : (payload?.error || 'The stored assistance referral could not be read.')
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
    const referralRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/evangelization/referrals/command?request_id=${encodeURIComponent(referralRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('referral-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Referral command read. The consented summary stays hidden. The verified contact command stays a contact.'
        : (payload?.error || 'The referral command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('referral-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/evangelization/referrals', {
    request_id: requestId('eva-ref'),
    contact_id: form.elements.contact_id.value,
    consented_summary: form.elements.consented_summary.value,
    consent_given: true
  }, 'referral-result', 'Submitting referral…', 'The referral could not be submitted.',
  (id) => showOne(`/api/app/evangelization/referral?referral_id=${encodeURIComponent(id)}`, 'referral-result', 'That referral could not be loaded.', (p) => `${p.status}. This is not emergency dispatch.`),
  'referral_id');
});

loadEvangelization();
