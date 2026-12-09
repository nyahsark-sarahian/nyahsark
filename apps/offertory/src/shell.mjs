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
  let phase = 'empty';
  let displayName = session.getSession()?.display_name || '';
  let query = '';
  let country = '';
  let parishes = [];
  let selectedParish = null;
  let funds = [];
  let selectedFundId = '';
  let amountText = '25.00';
  let schedule = null;
  let posts = [];
  let confirmation = null;
  let error = null;
  let status = APP_NOTICE;

  function view() {
    return {
      app: 'offertory',
      route,
      phase,
      displayName,
      query,
      country,
      parishes,
      selectedParish,
      funds,
      selectedFundId,
      amountText,
      schedule,
      posts,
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

  async function run(work) {
    phase = 'loading';
    error = null;
    try {
      await work();
      return view();
    } catch (caught) {
      phase = 'error';
      error = caught.message;
      return view();
    }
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
      phase = 'empty';
      status = 'Local session stub only. Website identity is not used.';
      return view();
    },
    signOut() {
      session.signOut();
      route = 'sign-in';
      phase = 'empty';
      parishes = [];
      selectedParish = null;
      funds = [];
      selectedFundId = '';
      schedule = null;
      posts = [];
      confirmation = null;
      error = null;
      status = APP_NOTICE;
      return view();
    },
    async searchParishes() {
      return run(async () => {
        route = 'directory';
        const payload = await client.listParishes({query, country});
        parishes = Array.isArray(payload.items) ? payload.items : [];
        phase = parishes.length ? 'success' : 'empty';
        status = parishes.length
          ? `Showing ${parishes.length} Catholic parish${parishes.length === 1 ? '' : 'es'}. Giving eligibility is labeled per record.`
          : 'No verified Catholic parish matches this search yet.';
      });
    },
    async openParish(slug) {
      return run(async () => {
        selectedParish = await client.getParish(slug);
        funds = [];
        selectedFundId = '';
        confirmation = null;
        schedule = null;
        posts = [];
        if (selectedParish.giving_eligible) {
          const payload = await client.listFunds(slug);
          funds = Array.isArray(payload.items) ? payload.items : [];
          selectedFundId = funds[0]?.fund_id || '';
          route = 'give';
          status = 'Uncharged give-intent only. No payment is attempted.';
        } else {
          route = 'parish';
          status = 'This parish is in the directory and is not giving-eligible.';
        }
        phase = 'success';
      });
    },
    async openSchedule() {
      if (!selectedParish?.public_slug) throw new Error('Choose a parish first.');
      return run(async () => {
        route = 'schedule';
        schedule = await client.getSchedule(selectedParish.public_slug);
        phase = schedule.items?.length ? 'success' : 'empty';
        status = schedule.notice || 'Times are owner-entered and not parish-confirmed.';
      });
    },
    async openPosts() {
      if (!selectedParish?.public_slug) throw new Error('Choose a parish first.');
      return run(async () => {
        route = 'posts';
        const payload = await client.getPosts(selectedParish.public_slug);
        posts = Array.isArray(payload.items) ? payload.items : [];
        phase = posts.length ? 'success' : 'empty';
        status = 'Published announcements only. No live email.';
      });
    },
    backToDirectory() {
      route = 'directory';
      phase = parishes.length ? 'success' : 'empty';
      error = null;
      confirmation = null;
      return view();
    },
    async submitGiveIntent() {
      if (!session.getSession()) throw new Error('Sign in to record a local give-intent.');
      if (!selectedFundId) throw new Error('Choose a parish fund.');
      const amountCents = parseAmountToCents(amountText);
      if (amountCents == null) throw new Error('Enter an amount of at least $1.00.');
      return run(async () => {
        route = 'confirmation';
        confirmation = rejectCharged(await client.createDonationIntent({
          requestId: newRequestId('ofr'),
          fundId: selectedFundId,
          amountCents
        }));
        phase = 'success';
        status = confirmation.notice || 'In-app Offertory record only. No email was sent. No payment was attempted.';
      });
    }
  };
}
