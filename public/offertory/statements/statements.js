const form = document.querySelector('#statement-form');
const status = document.querySelector('#statement-status');
const result = document.querySelector('#statement-result');
const params = new URLSearchParams(location.search);
form.ref.value = params.get('ref') || '';
form.year.value = params.get('year') || String(new Date().getUTCFullYear());
async function load() {
  const reference = form.ref.value.trim();
  const year = form.year.value.trim();
  if (!reference || !year) {
    status.textContent = 'Enter your unique donor reference and year.';
    result.hidden = true;
    return;
  }
  status.textContent = 'Loading statement…';
  try {
    const response = await fetch(`/api/offertory/statements/${encodeURIComponent(reference)}?year=${encodeURIComponent(year)}`, {headers: {Accept: 'application/json'}});
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || 'Statement unavailable');
    result.textContent = [
      payload.disclaimer,
      `Year: ${payload.statement_year}`,
      `Payment receipt: ${payload.is_payment_receipt ? 'yes' : 'no'}`,
      `Tax substantiation: ${payload.is_tax_substantiation ? 'yes' : 'no'}`,
      `Recorded amount: $${((payload.recorded_amount_cents || 0) / 100).toFixed(2)} USD`,
      `Intents: ${payload.intent_count}`,
      '',
      JSON.stringify(payload.items || [], null, 2)
    ].join('\n');
    result.hidden = false;
    status.textContent = 'Statement loaded. This is not a payment receipt and not tax substantiation.';
  } catch {
    result.hidden = true;
    status.textContent = 'That statement could not be loaded. No payment was attempted.';
  }
}
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const next = new URL(location.href);
  next.searchParams.set('ref', form.ref.value.trim());
  next.searchParams.set('year', form.year.value.trim());
  history.replaceState(null, '', next);
  load();
});
if (form.ref.value.trim()) load();
