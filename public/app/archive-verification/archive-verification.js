import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

async function showArchive(archiveId) {
  const panel = document.getElementById('archive-result');
  paintSurface(panel, 'loading', 'Loading archive…');
  const {response, payload} = await authorizedJson(
    `/api/app/archive-verification/archive?archive_id=${encodeURIComponent(archiveId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That archive could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.title}. Restricted records do not leak.`);
}

async function showDocument(documentId) {
  const panel = document.getElementById('document-result');
  paintSurface(panel, 'loading', 'Loading document…');
  const {response, payload} = await authorizedJson(
    `/api/app/archive-verification/document?document_id=${encodeURIComponent(documentId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That document could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.title}. No file is uploaded.`);
}

async function showSegment(segmentId) {
  const panel = document.getElementById('segment-result');
  paintSurface(panel, 'loading', 'Loading transcription…');
  const {response, payload} = await authorizedJson(
    `/api/app/archive-verification/segment?segment_id=${encodeURIComponent(segmentId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That transcription could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.region_label}. OCR drafts cannot publish.`);
}

async function showReview(reviewId) {
  const panel = document.getElementById('review-result');
  paintSurface(panel, 'loading', 'Loading review…');
  const {response, payload} = await authorizedJson(
    `/api/app/archive-verification/review?review_id=${encodeURIComponent(reviewId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That review could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.decision}. Only a human-verified version may publish.`);
}

async function showInconsistency(inconsistencyId) {
  const panel = document.getElementById('inconsistency-result');
  paintSurface(panel, 'loading', 'Loading inconsistency…');
  const {response, payload} = await authorizedJson(
    `/api/app/archive-verification/inconsistency?inconsistency_id=${encodeURIComponent(inconsistencyId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That inconsistency could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. They are never presented as fact before review.`);
}

function setOwnerForms(canVerify) {
  for (const id of ['archive-form', 'document-form', 'segment-form', 'verify-form', 'inconsistency-form', 'classify-form']) {
    const form = document.getElementById(id);
    if (form) form.hidden = !canVerify;
  }
}

async function loadArchives() {
  const panel = document.getElementById('archive-list');
  paintSurface(panel, 'loading', 'Loading archives…');
  const listed = await authorizedJson('/api/app/archive-verification/archives');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Archives could not be loaded.');
    return;
  }
  setOwnerForms(Boolean(listed.payload.can_verify));
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No ecclesiastical archives are listed. Restricted records do not leak.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.title).join('; ') + '. Restricted records do not leak.');
  if (items[0]?.archive_id) await showArchive(items[0].archive_id);
}

async function loadDocuments() {
  const panel = document.getElementById('document-list');
  paintSurface(panel, 'loading', 'Loading documents…');
  const listed = await authorizedJson('/api/app/archive-verification/documents');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Documents could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No verified public documents are listed. Restricted records do not leak.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.title).join('; ') + '. No file is uploaded.');
  if (items[0]?.document_id) await showDocument(items[0].document_id);
}

async function loadSegments() {
  const panel = document.getElementById('segment-list');
  paintSurface(panel, 'loading', 'Loading transcriptions…');
  const listed = await authorizedJson('/api/app/archive-verification/segments');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Transcriptions could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No verified transcriptions are listed. OCR drafts cannot publish.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.region_label).join('; ') + '. OCR drafts cannot publish.');
  if (items[0]?.segment_id) await showSegment(items[0].segment_id);
}

async function loadInconsistencies() {
  const panel = document.getElementById('inconsistency-list');
  paintSurface(panel, 'loading', 'Loading inconsistencies…');
  const listed = await authorizedJson('/api/app/archive-verification/inconsistencies');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Inconsistencies could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No inconsistency candidates are listed. They are never presented as fact before review.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.status).join('; ') + '. They are never presented as fact before review.');
  if (items[0]?.inconsistency_id) await showInconsistency(items[0].inconsistency_id);
}

async function loadArchiveVerification() {
  const home = await authorizedJson('/api/app/home');
  if (!requireSession(home.response, home.payload)) return;
  renderJourneyState(home.response, home.payload, {
    loading: 'Loading archive verification…',
    empty: 'Sign in to search ecclesiastical archives. Restricted records do not leak.',
    error: home.payload?.error || 'Archive verification could not be loaded.'
  });
  if (!home.response.ok) return;
  await loadArchives();
  await loadDocuments();
  await loadSegments();
  await loadInconsistencies();
}

document.getElementById('archive-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('archive-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/archive-verification/archives/open?status=ACTIVE');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'ACTIVE' && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible archives keep the title hidden.'
        : (payload?.error || 'Visible archives could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('archive-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/archive-verification/archives/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('archive-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored ecclesiastical archive read. The slug, title, and holding summary stay hidden.'
        : (payload?.error || 'The stored ecclesiastical archive could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('archive-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const archiveRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/archive-verification/archives/command?request_id=${encodeURIComponent(archiveRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('archive-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Archive command read. The archive, public slug, title, and holding summary stay hidden. A later document does not change this command.'
        : (payload?.error || 'The archive command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('archive-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('archive-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Registering archive…');
  try {
    const {response, payload} = await authorizedJson('/api/app/archive-verification/archives', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('eav-arc'),
        public_slug: form.elements.public_slug.value,
        title: form.elements.title.value,
        holding_summary: form.elements.holding_summary.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The archive could not be registered.');
      return;
    }
    await loadArchives();
    if (payload.archive_id) await showArchive(payload.archive_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('archive-document-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('archive-document-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/archive-verification/documents/open?status=RESTRICTED');
    if (!requireSession(response, payload)) return;
    const access = new Set(['PUBLIC', 'AUTHORIZED', 'RESTRICTED']);
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'RESTRICTED' && access.has(item?.access_class) && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible documents keep the title hidden.'
        : (payload?.error || 'Visible documents could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('archive-document-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/archive-verification/documents/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('document-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored archive document read. The title, provenance, reference, and image checksum stay hidden. Access stays authorized.'
        : (payload?.error || 'The stored archive document could not be read.')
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
    const documentRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/archive-verification/documents/command?request_id=${encodeURIComponent(documentRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('document-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Document command read. The document, archive, title, and provenance stay hidden. A later segment does not change this command.'
        : (payload?.error || 'The document command could not be opened.')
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
  paintSurface(panel, 'loading', 'Publishing document…');
  try {
    const {response, payload} = await authorizedJson('/api/app/archive-verification/documents', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('eav-doc'),
        archive_id: form.elements.archive_id.value,
        public_reference: form.elements.public_reference.value,
        title: form.elements.title.value,
        provenance_summary: form.elements.provenance_summary.value,
        access_class: form.elements.access_class.value,
        source_image_hash: form.elements.source_image_hash.value,
        verified: form.elements.verified.value === 'true'
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The document could not be published.');
      return;
    }
    await loadDocuments();
    if (payload.document_id) await showDocument(payload.document_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('archive-segment-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('archive-segment-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/archive-verification/segments/open?status=DRAFT');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const methods = new Set(['OCR', 'HUMAN', 'OCR_THEN_HUMAN']);
    const safe = items?.every((item) => item?.status === 'DRAFT' && methods.has(item?.method_label) && item?.publishable === false && item?.ocr_verified === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible segments keep the region hidden.'
        : (payload?.error || 'Visible segments could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('archive-segment-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/archive-verification/segments/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('segment-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored transcription segment read. The region, text, uncertainty note, and image checksum stay hidden. The segment stays unpublished.'
        : (payload?.error || 'The stored transcription segment could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('segment-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const segmentRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/archive-verification/segments/command?request_id=${encodeURIComponent(segmentRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('segment-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Segment command read. The segment, document, text, and uncertainty note stay hidden. A later human verification does not change this command.'
        : (payload?.error || 'The segment command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('segment-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('segment-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Creating draft…');
  try {
    const {response, payload} = await authorizedJson('/api/app/archive-verification/segments', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('eav-seg'),
        document_id: form.elements.document_id.value,
        region_label: form.elements.region_label.value,
        method_label: form.elements.method_label.value,
        text_summary: form.elements.text_summary.value,
        uncertainty_note: form.elements.uncertainty_note.value,
        source_image_hash: form.elements.source_image_hash.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The transcription could not be created.');
      return;
    }
    await loadSegments();
    if (payload.segment_id) await showSegment(payload.segment_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('archive-review-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('archive-review-open-status');
  button.disabled = true;
  try {
    const reviewStatus = form.elements.status.value;
    const query = reviewStatus ? `?status=${encodeURIComponent(reviewStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/archive-verification/reviews/open${query}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Stored verification reviews listed. The rationale stays hidden.'
        : (payload?.error || 'Stored verification reviews could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('verify-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const verifyRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/archive-verification/verify/command?request_id=${encodeURIComponent(verifyRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('review-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Verification command read. The review, segment, reviewer, and rationale stay hidden. The draft segment command stays a draft.'
        : (payload?.error || 'The verification command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('verify-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('review-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Verifying transcription…');
  try {
    const {response, payload} = await authorizedJson('/api/app/archive-verification/verify', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('eav-rev'),
        segment_id: form.elements.segment_id.value,
        rationale: form.elements.rationale.value,
        human_verified: true
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The transcription could not be verified.');
      return;
    }
    await loadSegments();
    if (payload.review_id) await showReview(payload.review_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('inconsistency-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('inconsistency-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/archive-verification/inconsistencies/open?status=CANDIDATE');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'CANDIDATE' && item?.presented_as_fact === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible candidates keep the note hidden.'
        : (payload?.error || 'Visible candidates could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('inconsistency-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const inconsistencyRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/archive-verification/inconsistencies/command?request_id=${encodeURIComponent(inconsistencyRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('inconsistency-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Inconsistency command read. The inconsistency, document, assertions, and uncertainty note stay hidden. A later classification does not change this command.'
        : (payload?.error || 'The inconsistency command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('inconsistency-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('inconsistency-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Recording candidate…');
  try {
    const {response, payload} = await authorizedJson('/api/app/archive-verification/inconsistencies', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('eav-inc'),
        document_id: form.elements.document_id.value,
        left_assertion_summary: form.elements.left_assertion_summary.value,
        right_assertion_summary: form.elements.right_assertion_summary.value,
        uncertainty_note: form.elements.uncertainty_note.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The candidate could not be recorded.');
      return;
    }
    await loadInconsistencies();
    if (payload.inconsistency_id) await showInconsistency(payload.inconsistency_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('classify-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const classifyRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/archive-verification/classify/command?request_id=${encodeURIComponent(classifyRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('inconsistency-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Classification command read. The review, inconsistency, reviewer, and rationale stay hidden. The candidate command stays a candidate.'
        : (payload?.error || 'The classification command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('classify-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('review-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Classifying inconsistency…');
  try {
    const {response, payload} = await authorizedJson('/api/app/archive-verification/classify', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('eav-cls'),
        inconsistency_id: form.elements.inconsistency_id.value,
        decision: form.elements.decision.value,
        rationale: form.elements.rationale.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The inconsistency could not be classified.');
      return;
    }
    await loadInconsistencies();
    if (payload.review_id) await showReview(payload.review_id);
  } finally {
    button.disabled = false;
  }
});

loadArchiveVerification();
