const reference = (new URLSearchParams(location.search).get('ref') || '').trim();
const status = document.querySelector('#confirm-status');
const result = document.querySelector('#confirm-result');
if (!reference) {
  status.textContent = 'Add your unique donor reference to see the in-app confirmation.';
} else {
  try {
    const response = await fetch(`/api/offertory/confirmations/${encodeURIComponent(reference)}`, {headers: {Accept: 'application/json'}});
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || 'Confirmation unavailable');
    const rows = [
      ['Donor reference', payload.donor_reference],
      ['Status', payload.status],
      ['Channel', payload.channel],
      ['Email sent', payload.email_sent ? 'Yes' : 'No'],
      ['Charged', payload.charged ? 'Yes' : 'No'],
      ['Amount', payload.amount_cents != null ? `$${(Number(payload.amount_cents) / 100).toFixed(2)} USD` : '—']
    ];
    result.replaceChildren();
    for (const [label, value] of rows) {
      const wrap = document.createElement('div');
      const dt = document.createElement('dt');
      const dd = document.createElement('dd');
      dt.textContent = label;
      dd.textContent = value;
      wrap.append(dt, dd);
      result.append(wrap);
    }
    result.hidden = false;
    status.textContent = payload.notice || 'In-app confirmation loaded. No email was sent.';
  } catch {
    status.textContent = 'That confirmation could not be loaded. No payment was attempted.';
  }
}
