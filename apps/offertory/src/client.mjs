import {createJsonClient} from '../../shared/http-client.mjs';

const ALLOWED_INTENT_FIELDS = ['request_id', 'fund_id', 'amount_cents'];

export function createOffertoryApi({baseUrl, fetchImpl = fetch} = {}) {
  const {json} = createJsonClient({baseUrl, fetchImpl});

  return {
    async listParishes({query = '', country = ''} = {}) {
      const params = new URLSearchParams();
      const q = String(query || '').trim();
      const countryCode = String(country || '').trim().toUpperCase();
      if (q) params.set('q', q);
      if (countryCode) params.set('country', countryCode);
      const suffix = params.toString() ? `?${params}` : '';
      return json(`/api/offertory/parishes${suffix}`);
    },
    getParish(slug) {
      return json(`/api/offertory/parishes/${encodeURIComponent(slug)}`);
    },
    listFunds(slug) {
      return json(`/api/offertory/parishes/${encodeURIComponent(slug)}/funds`);
    },
    getSchedule(slug) {
      return json(`/api/offertory/parishes/${encodeURIComponent(slug)}/schedule`);
    },
    getPosts(slug) {
      return json(`/api/offertory/parishes/${encodeURIComponent(slug)}/posts`);
    },
    createDonationIntent({requestId, fundId, amountCents}) {
      const body = {
        request_id: requestId,
        fund_id: fundId,
        amount_cents: amountCents
      };
      if (Object.keys(body).some((key) => !ALLOWED_INTENT_FIELDS.includes(key))) {
        throw new Error('Donation intent field is not allowed');
      }
      return json('/api/offertory/donation-intents', {
        method: 'POST',
        body: JSON.stringify(body)
      });
    },
    getConfirmation(reference) {
      return json(`/api/offertory/confirmations/${encodeURIComponent(reference)}`);
    }
  };
}
