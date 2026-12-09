const params = new URLSearchParams(location.search);
const parish = (params.get('parish') || '').trim();
const status = document.querySelector('#give-status');
const form = document.querySelector('#give-form');
const fundSelect = form.fund_id;
if (!parish) {
  status.textContent = 'Choose a giving-eligible Catholic parish from the directory first.';
} else {
  try {
    const response = await fetch(`/api/offertory/parishes/${encodeURIComponent(parish)}/funds`, {headers: {Accept: 'application/json'}});
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || 'Funds unavailable');
    const items = Array.isArray(payload.items) ? payload.items : [];
    fundSelect.replaceChildren();
    if (!items.length) {
      status.textContent = 'This parish has no active Offertory funds yet.';
    } else {
      for (const fund of items) {
        const option = document.createElement('option');
        option.value = fund.fund_id;
        option.textContent = fund.display_name || fund.public_code;
        fundSelect.append(option);
      }
      form.hidden = false;
      status.textContent = `Record an uncharged intent for ${payload.parish_name || parish}.`;
    }
  } catch {
    status.textContent = 'Parish funds could not be loaded right now.';
  }
}
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const dollars = Number(form.amount.value);
  const amountCents = Number.isFinite(dollars) ? Math.round(dollars * 100) : NaN;
  if (!Number.isSafeInteger(amountCents) || amountCents < 100) {
    status.textContent = 'Enter a gift of at least $1.00.';
    return;
  }
  status.textContent = 'Recording anonymous intent…';
  try {
    const response = await fetch('/api/offertory/donation-intents', {
      method: 'POST',
      headers: {'Content-Type': 'application/json', Accept: 'application/json'},
      body: JSON.stringify({
        request_id: `off-anon-${crypto.randomUUID()}`,
        fund_id: form.fund_id.value,
        amount_cents: amountCents
      })
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || 'Intent refused');
    location.assign(`/offertory/confirmation/?ref=${encodeURIComponent(payload.donor_reference)}`);
  } catch {
    status.textContent = 'The Offertory intent could not be recorded. No payment was attempted.';
  }
});
