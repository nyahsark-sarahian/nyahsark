const status = document.querySelector('#apply-status');
const form = document.querySelector('#artisan-apply-form');
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const values = new FormData(form);
  if (!values.get('consent')) {
    status.textContent = 'Consent is required before the inquiry can be sent.';
    return;
  }
  const interests = String(values.get('interests') || '').split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const requestId = crypto.randomUUID().replace(/[^A-Za-z0-9]/g, '').slice(0, 32).padEnd(8, '0');
  status.textContent = 'Sending your inquiry…';
  try {
    const response = await fetch('/api/artisans/applications', {
      method: 'POST',
      credentials: 'same-origin',
      redirect: 'error',
      headers: {Accept: 'application/json', 'Content-Type': 'application/json'},
      body: JSON.stringify({
        request_id: `artisan-${requestId}`,
        contact: String(values.get('contact') || '').trim(),
        preferred_language: String(values.get('preferred_language') || 'en').trim(),
        communication_preference: String(values.get('communication_preference') || ''),
        interests,
        accommodations_note: String(values.get('accommodations_note') || '').trim(),
        consent_version: 'artisan-inquiry-consent-v1',
        website: String(values.get('website') || '').trim()
      })
    });
    const payload = await response.json().catch(() => null);
    if (!response.ok) throw new Error(payload?.error || 'The inquiry could not be sent.');
    status.textContent = payload?.idempotent
      ? 'This inquiry was already received. No duplicate was created.'
      : 'Inquiry received. A staff member will review it privately.';
    form.reset();
  } catch (error) {
    status.textContent = error.message || 'The inquiry could not be sent.';
  }
});
