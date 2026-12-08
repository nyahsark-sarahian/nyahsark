import {APP_NOTICE} from '../../shared/theme.mjs';
import {newRequestId, parseAmountToCents} from '../../shared/ids.mjs';

function rejectCharged(payload) {
  if (payload?.charged || payload?.payment_attempted || payload?.live_email || payload?.email_sent) {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  return payload;
}

export function createOffertoryShell({client, session} = {}) {
  if (!client || !session) throw new Error('Offertory client and session are required');
  let route = session.getSession() ? 'directory' : 'sign-in';
  let displayName = session.getSession()?.display_name || '';
  let query = '';
  let country = '';
  let parishes = [];
  let selectedParish = null;
  let funds = [];
  let selectedFundId = '';
  let amountText = '25.00';
  let confirmation = null;
  let error = null;
  let status = APP_NOTICE;

  function view() {
    return {
      app: 'offertory',
      route,
      displayName,
      query,
      country,
      parishes,
      selectedParish,
      funds,
      selectedFundId,
      amountText,
      confirmation,
      error,
      status,
      session: session.getSession(),
      charged: false,
      live_email: false,
      app_store_submit: false,
      website_listed: false
    };
  }

  return {
    getView: view,
    setDisplayName(value) {
      displayName = value;
      return view();
    },
    setQuery(value) {
      query = value;
      return view();
    },
    setCountry(value) {
      country = value;
      return view();
    },
    setAmountText(value) {
      amountText = value;
      return view();
    },
    selectFund(fundId) {
      selectedFundId = fundId;
      return view();
    },
    signIn() {
      error = null;
      session.signIn({displayName});
      route = 'directory';
      status = 'Local session stub only. Website identity is not used.';
      return view();
    },
    signOut() {
      session.signOut();
      route = 'sign-in';
      parishes = [];
      selectedParish = null;
      funds = [];
      selectedFundId = '';
      confirmation = null;
      error = null;
      status = APP_NOTICE;
      return view();
    },
    async searchParishes() {
      error = null;
      const payload = await client.listParishes({query, country});
      parishes = Array.isArray(payload.items) ? payload.items : [];
      route = 'directory';
      status = parishes.length
        ? `Showing ${parishes.length} Catholic parish${parishes.length === 1 ? '' : 'es'}. Giving eligibility is labeled per record.`
        : 'No verified Catholic parish matches this search yet.';
      return view();
    },
    async openParish(slug) {
      error = null;
      selectedParish = await client.getParish(slug);
      funds = [];
      selectedFundId = '';
      confirmation = null;
      if (selectedParish.giving_eligible) {
        try {
          const payload = await client.listFunds(slug);
          funds = Array.isArray(payload.items) ? payload.items : [];
          selectedFundId = funds[0]?.fund_id || '';
          route = 'give';
          status = 'Uncharged give-intent only. No payment is attempted.';
        } catch (caught) {
          route = 'parish';
          status = caught.message || 'This parish is listed but not giving-eligible.';
        }
      } else {
        route = 'parish';
        status = 'This parish is in the directory and is not giving-eligible.';
      }
      return view();
    },
    backToDirectory() {
      route = 'directory';
      error = null;
      confirmation = null;
      return view();
    },
    async submitGiveIntent() {
      error = null;
      if (!session.getSession()) throw new Error('Sign in to record a local give-intent.');
      if (!selectedFundId) throw new Error('Choose a parish fund.');
      const amountCents = parseAmountToCents(amountText);
      if (amountCents == null) throw new Error('Enter an amount of at least $1.00.');
      const payload = rejectCharged(await client.createDonationIntent({
        requestId: newRequestId('ofr'),
        fundId: selectedFundId,
        amountCents
      }));
      confirmation = payload;
      route = 'confirmation';
      status = payload.notice || 'In-app Offertory record only. No email was sent. No payment was attempted.';
      return view();
    }
  };
}
