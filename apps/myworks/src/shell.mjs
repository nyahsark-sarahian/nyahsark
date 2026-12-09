import {APP_NOTICE} from '../../shared/theme.mjs';
import {newRequestId} from '../../shared/ids.mjs';

export const PASTORAL_CATEGORIES = [
  'PRIEST_ASSISTANCE',
  'HOMEBOUND_COMMUNION',
  'HOSPITAL_VISIT',
  'NONEMERGENCY_APPOINTMENT'
];

export function createMyWorksShell({session, client} = {}) {
  if (!session || !client) throw new Error('MyWorks session and client are required');
  let route = session.getSession() ? 'home' : 'sign-in';
  let phase = 'empty';
  let displayName = session.getSession()?.display_name || '';
  let profile = null;
  let category = 'PRIEST_ASSISTANCE';
  let notes = '';
  let churches = [];
  let requests = [];
  let priestQueue = [];
  let error = null;
  let status = APP_NOTICE;

  function view() {
    return {
      app: 'myworks',
      route,
      phase,
      displayName,
      profile,
      category,
      categories: PASTORAL_CATEGORIES,
      notes,
      churches,
      requests,
      priestQueue,
      error,
      status,
      session: session.getSession(),
      charged: false,
      live_email: false,
      dispatch: false,
      routing: 'HUMAN',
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
    setCategory(value) {
      category = value;
      return view();
    },
    setNotes(value) {
      notes = value;
      return view();
    },
    async signIn() {
      return run(async () => {
        session.signIn({displayName});
        profile = await client.createProfile({
          requestId: newRequestId('myw'),
          displayName
        });
        route = 'home';
        phase = 'success';
        status = 'Lay Catholic profile. Priest routing stays human. No dispatch.';
      });
    },
    signOut() {
      session.signOut();
      route = 'sign-in';
      phase = 'empty';
      profile = null;
      churches = [];
      requests = [];
      priestQueue = [];
      notes = '';
      error = null;
      status = APP_NOTICE;
      return view();
    },
    async openChurches() {
      return run(async () => {
        const payload = await client.listChurches();
        churches = Array.isArray(payload.items) ? payload.items : [];
        route = 'churches';
        phase = churches.length ? 'success' : 'empty';
        status = churches.length
          ? 'Directory-verified Catholic churches only.'
          : 'No verified participating church is listed yet.';
      });
    },
    openRequest() {
      route = 'request';
      phase = 'empty';
      status = 'Human priest routing. Not 911. No immediate availability.';
      return view();
    },
    async submitRequest() {
      const text = String(notes || '').trim();
      if (!text) throw new Error('Describe the request before submitting.');
      return run(async () => {
        const created = await client.createRequest({
          requestId: newRequestId('myw'),
          category,
          summary: text
        });
        if (created.dispatch || created.immediate_availability_promised) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        notes = '';
        requests = [created, ...requests];
        route = 'home';
        phase = 'success';
        status = created.emergency_guidance || 'Submitted for human priest routing. Not dispatched.';
      });
    },
    async openPriestQueue() {
      return run(async () => {
        const payload = await client.priestQueue();
        priestQueue = Array.isArray(payload.items) ? payload.items : [];
        route = 'priest-queue';
        phase = priestQueue.length ? 'success' : 'empty';
        status = 'Human review queue. MyWorks never promises a priest will be available.';
      });
    },
    openHome() {
      route = 'home';
      phase = profile ? 'success' : 'empty';
      return view();
    }
  };
}
