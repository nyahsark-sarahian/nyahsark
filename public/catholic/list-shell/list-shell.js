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
}
