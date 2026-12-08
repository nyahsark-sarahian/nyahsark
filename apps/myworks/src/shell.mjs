import {APP_NOTICE} from '../../shared/theme.mjs';
import {newRequestId} from '../../shared/ids.mjs';

export function createMyWorksShell({session} = {}) {
  if (!session) throw new Error('MyWorks session is required');
  let route = session.getSession() ? 'home' : 'sign-in';
  let displayName = session.getSession()?.display_name || '';
  let category = 'pastoral';
  let notes = '';
  let drafts = [];
  let error = null;
  let status = APP_NOTICE;

  function view() {
    return {
      app: 'myworks',
      route,
      displayName,
      category,
      notes,
      drafts,
      churches: [],
      error,
      status,
      session: session.getSession(),
      charged: false,
      live_email: false,
      dispatch: false,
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
    setCategory(value) {
      category = value;
      return view();
    },
    setNotes(value) {
      notes = value;
      return view();
    },
    signIn() {
      error = null;
      session.signIn({displayName});
      route = 'home';
      status = 'Local session stub only. Owner-only Worker APIs are not called.';
      return view();
    },
    signOut() {
      session.signOut();
      route = 'sign-in';
      drafts = [];
      notes = '';
      error = null;
      status = APP_NOTICE;
      return view();
    },
    openChurches() {
      route = 'churches';
      status = 'Participating churches stay on the existing Worker schema. This native shell does not call /api/admin.';
      return view();
    },
    openRequest() {
      route = 'request';
      status = 'Pastoral requests are local drafts. This is not emergency dispatch and not a live email.';
      return view();
    },
    saveDraft() {
      if (!session.getSession()) throw new Error('Sign in to save a local draft.');
      const text = String(notes || '').trim();
      if (!text) throw new Error('Describe the request before saving a local draft.');
      drafts = [{
        draft_id: newRequestId('myw'),
        category,
        notes: text,
        status: 'LOCAL_DRAFT',
        dispatched: false,
        emailed: false
      }, ...drafts];
      notes = '';
      status = 'Draft saved on this device only.';
      route = 'home';
      return view();
    },
    openHome() {
      route = 'home';
      return view();
    }
  };
}
