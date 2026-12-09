import {APP_NOTICE} from '../../shared/theme.mjs';
import {newRequestId} from '../../shared/ids.mjs';

export function createParishAssistanceShell({session, client} = {}) {
  if (!session || !client) throw new Error('Parish assistance session and client are required');
  let route = session.getSession() ? 'home' : 'sign-in';
  let phase = 'empty';
  let displayName = session.getSession()?.display_name || '';
  let categories = [];
  let categoryId = '';
  let notes = '';
  let requests = [];
  let queue = {open_requests: [], proposed_assignments: []};
  let selected = null;
  let error = null;
  let status = APP_NOTICE;

  function view() {
    return {
      app: 'parish-assistance',
      route,
      phase,
      displayName,
      categories,
      categoryId,
      notes,
      requests,
      queue,
      selected,
      error,
      status,
      session: session.getSession(),
      charged: false,
      live_email: false,
      emergency: false,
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
    setCategoryId(value) {
      categoryId = value;
      return view();
    },
    setNotes(value) {
      notes = value;
      return view();
    },
    async signIn() {
      return run(async () => {
        session.signIn({displayName});
        const payload = await client.listCategories();
        categories = Array.isArray(payload.items) ? payload.items : [];
        categoryId = categories[0]?.category_id || '';
        route = 'home';
        phase = categories.length ? 'success' : 'empty';
        status = 'Local session stub. This is not 911. Notices stay queued.';
      });
    },
    signOut() {
      session.signOut();
      route = 'sign-in';
      phase = 'empty';
      categories = [];
      categoryId = '';
      notes = '';
      requests = [];
      queue = {open_requests: [], proposed_assignments: []};
      selected = null;
      error = null;
      status = APP_NOTICE;
      return view();
    },
    openRequest() {
      route = 'request';
      phase = categories.length ? 'success' : 'empty';
      status = 'Local intake on existing parish-assistance tables. No live email.';
      return view();
    },
    async submitRequest() {
      const text = String(notes || '').trim();
      if (!text) throw new Error('Describe the request before submitting.');
      if (!categoryId) throw new Error('Choose a category.');
      return run(async () => {
        const created = await client.createRequest({
          requestId: newRequestId('pas'),
          categoryId,
          summary: text
        });
        notes = '';
        requests = [created, ...requests];
        route = 'home';
        phase = 'success';
        status = 'Submitted for a human minister. Not emergency dispatch.';
      });
    },
    async openMinisterQueue() {
      return run(async () => {
        queue = await client.ministerQueue();
        const openCount = queue.open_requests?.length || 0;
        route = 'queue';
        phase = openCount || queue.proposed_assignments?.length ? 'success' : 'empty';
        status = 'Minister queue. Assignment is human. Email stays EMAIL_QUEUED.';
      });
    },
    async assignOpen(assistanceRequestId) {
      return run(async () => {
        await client.assign({
          requestId: newRequestId('pas'),
          assistanceRequestId,
          reason: 'Human coordinator assigned a verified priest. No availability promise.'
        });
        queue = await client.ministerQueue();
        route = 'queue';
        phase = 'success';
        status = 'Assigned. In-app notice recorded. Email queued, not sent.';
      });
    },
    async acceptAssignment(assignmentId) {
      return run(async () => {
        await client.decide({
          requestId: newRequestId('pas'),
          assignmentId,
          decision: 'ACCEPTED'
        });
        queue = await client.ministerQueue();
        route = 'queue';
        phase = 'success';
        status = 'Minister accepted. Still not a live email.';
      });
    },
    async openNotices(requestId) {
      return run(async () => {
        selected = await client.getRequest(requestId);
        route = 'notices';
        const notices = selected.notices || [];
        phase = notices.length ? 'success' : 'empty';
        status = notices.some((item) => item.channel === 'EMAIL_QUEUED')
          ? 'Notices include EMAIL_QUEUED. No live email was sent.'
          : 'No queued notices yet.';
      });
    },
    openHome() {
      route = 'home';
      phase = categories.length ? 'success' : 'empty';
      return view();
    }
  };
}
