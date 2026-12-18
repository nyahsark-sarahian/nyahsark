import {authorizedJson, requestId, requireSession} from '../../app/journey.js';
import {mountListShellPage} from '../../list-shell-client.js';

const path = '/api/storefronts/catholic-christian/list-shell';

if (typeof document !== 'undefined') {
  mountListShellPage({path, label: 'Catholic/Christian'});
  document.getElementById('list-shell-form')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const submit = form.querySelector('button[type="submit"]');
    const publishStatus = document.getElementById('list-shell-publish-status');
    submit.disabled = true;
    try {
      const note = form.elements.namedItem('locale_note').value;
      const {response, payload: result} = await authorizedJson('/api/app/catalog/list-shell', {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId('list-shell'),
          storefront_key: 'CATHOLIC_CHRISTIAN',
          ...(note ? {locale_note: note} : {})
        })
      });
      if (!requireSession(response, result)) return;
      if (publishStatus) {
        publishStatus.textContent = response.ok
          ? 'Catholic list shell published. Carts stay separate and no payment was taken.'
          : (result?.error || 'List shell could not be published.');
      }
    } finally {
      submit.disabled = false;
    }
  });
  document.getElementById('list-shell-withdraw-form')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const submit = form.querySelector('button[type="submit"]');
    const withdrawStatus = document.getElementById('list-shell-withdraw-status');
    submit.disabled = true;
    try {
      const {response, payload: result} = await authorizedJson('/api/app/catalog/list-shell/withdraw', {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId('list-shell-withdraw'),
          storefront_key: 'CATHOLIC_CHRISTIAN'
        })
      });
      if (!requireSession(response, result)) return;
      if (withdrawStatus) {
        withdrawStatus.textContent = response.ok
          ? 'Catholic list shell withdrawn. Carts stay separate and no payment was taken.'
          : (result?.error || 'List shell could not be withdrawn.');
      }
    } finally {
      submit.disabled = false;
    }
  });
  document.getElementById('list-shell-command-read-form')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const submit = form.querySelector('button[type="submit"]');
    const readStatus = document.getElementById('list-shell-command-read-status');
    submit.disabled = true;
    try {
      const request = form.elements.namedItem('request_id').value.trim();
      const {response, payload: result} = await authorizedJson(`/api/app/catalog/list-shell/command?request_id=${encodeURIComponent(request)}`);
      if (!requireSession(response, result)) return;
      if (readStatus) {
        readStatus.textContent = response.ok
          ? 'Published shell read. The note stays hidden. Carts stay separate and no payment was taken.'
          : (result?.error || 'The published shell could not be opened.');
      }
    } finally {
      submit.disabled = false;
    }
  });
  document.getElementById('list-shell-withdraw-read-form')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const submit = form.querySelector('button[type="submit"]');
    const readStatus = document.getElementById('list-shell-withdraw-read-status');
    submit.disabled = true;
    try {
      const request = form.elements.namedItem('request_id').value.trim();
      const {response, payload: result} = await authorizedJson(`/api/app/catalog/list-shell/withdraw?request_id=${encodeURIComponent(request)}`);
      if (!requireSession(response, result)) return;
      if (readStatus) {
        readStatus.textContent = response.ok
          ? 'Withdrawal read. The shell stays unpublished. Carts stay separate and no payment was taken.'
          : (result?.error || 'The withdrawal could not be opened.');
      }
    } finally {
      submit.disabled = false;
    }
  });
  document.getElementById('upload-session-open-read-form')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const uploadForm = event.currentTarget;
    const button = uploadForm.querySelector('button[type="submit"]');
    const uploadStatus = document.getElementById('upload-session-open-status');
    button.disabled = true;
    try {
      const selected = uploadForm.elements.status.value;
      const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
      const {response, payload} = await authorizedJson(`/api/app/catalog/uploads/open${query}`);
      if (!requireSession(response, payload)) return;
      if (uploadStatus) {
        uploadStatus.textContent = response.ok
          ? 'Stored uploads listed. The photo stays hidden.'
          : (payload?.error || 'Stored uploads could not be listed.');
      }
    } finally {
      button.disabled = false;
    }
  });
  document.getElementById('review-decision-open-read-form')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const reviewForm = event.currentTarget;
    const button = reviewForm.querySelector('button[type="submit"]');
    const reviewStatus = document.getElementById('review-decision-open-status');
    button.disabled = true;
    try {
      const selected = reviewForm.elements.status.value;
      const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
      const {response, payload} = await authorizedJson(`/api/app/catalog/review-decisions/open${query}`);
      if (!requireSession(response, payload)) return;
      if (reviewStatus) {
        reviewStatus.textContent = response.ok
          ? 'Stored review decisions listed. The note stays hidden.'
          : (payload?.error || 'Stored review decisions could not be listed.');
      }
    } finally {
      button.disabled = false;
    }
  });
  document.getElementById('compliance-assessment-open-read-form')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const assessmentForm = event.currentTarget;
    const button = assessmentForm.querySelector('button[type="submit"]');
    const assessmentStatus = document.getElementById('compliance-assessment-open-status');
    button.disabled = true;
    try {
      const selected = assessmentForm.elements.status.value;
      const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
      const {response, payload} = await authorizedJson(`/api/app/catalog/compliance-assessments/open${query}`);
      if (!requireSession(response, payload)) return;
      if (assessmentStatus) {
        assessmentStatus.textContent = response.ok
          ? 'Stored assessments listed. The artwork and the reasons stay hidden.'
          : (payload?.error || 'Stored assessments could not be listed.');
      }
    } finally {
      button.disabled = false;
    }
  });
  document.getElementById('ai-suggestion-open-read-form')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const suggestionForm = event.currentTarget;
    const button = suggestionForm.querySelector('button[type="submit"]');
    const suggestionStatus = document.getElementById('ai-suggestion-open-status');
    button.disabled = true;
    try {
      const selected = suggestionForm.elements.status.value;
      const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
      const {response, payload} = await authorizedJson(`/api/app/catalog/suggestions/open${query}`);
      if (!requireSession(response, payload)) return;
      if (suggestionStatus) {
        suggestionStatus.textContent = response.ok
          ? 'Stored suggestions listed. The artwork and the suggestion stay hidden.'
          : (payload?.error || 'Stored suggestions could not be listed.');
      }
    } finally {
      button.disabled = false;
    }
  });
  document.getElementById('asset-observation-open-read-form')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const observationForm = event.currentTarget;
    const button = observationForm.querySelector('button[type="submit"]');
    const observationStatus = document.getElementById('asset-observation-open-status');
    button.disabled = true;
    try {
      const selected = observationForm.elements.status.value;
      const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
      const {response, payload} = await authorizedJson(`/api/app/catalog/observations/open${query}`);
      if (!requireSession(response, payload)) return;
      if (observationStatus) {
        observationStatus.textContent = response.ok
          ? 'Stored observations listed. The asset and the note stay hidden.'
          : (payload?.error || 'Stored observations could not be listed.');
      }
    } finally {
      button.disabled = false;
    }
  });
}
