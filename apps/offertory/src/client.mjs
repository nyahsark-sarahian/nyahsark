const ALLOWED_INTENT_FIELDS = ['request_id', 'fund_id', 'amount_cents'];

async function readJson(response) {
  try {
    return await response.json();
  } catch {
    return {};
  }
}

export function createOffertoryApi({baseUrl, fetchImpl = fetch} = {}) {
  const root = String(baseUrl || '').replace(/\/$/, '');
  if (!root) throw new Error('Offertory API base URL is required');

  async function json(path, init = {}) {
    const response = await fetchImpl(`${root}${path}`, {
      ...init,
      headers: {
        Accept: 'application/json',
        ...(init.body ? {'Content-Type': 'application/json'} : {}),
        ...init.headers
      }
    });
    const payload = await readJson(response);
    if (!response.ok) {
      const error = new Error(payload.error || `Offertory request failed (${response.status})`);
      error.status = response.status;
      error.payload = payload;
      throw error;
    }
    return payload;
  }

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
