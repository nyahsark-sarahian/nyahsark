import {APP_NOTICE} from '../../shared/theme.mjs';
import {newRequestId} from '../../shared/ids.mjs';

export const LOCAL_CATEGORIES = [
  {id: 'pastoral-visit', label: 'Pastoral visit'},
  {id: 'sacramental', label: 'Sacramental assistance'},
  {id: 'homebound', label: 'Homebound Communion request'},
  {id: 'other', label: 'Other Catholic parish assistance'}
];

export function createParishAssistanceShell({session} = {}) {
  if (!session) throw new Error('Parish assistance session is required');
  let route = session.getSession() ? 'home' : 'sign-in';
  let displayName = session.getSession()?.display_name || '';
  let categoryId = LOCAL_CATEGORIES[0].id;
  let notes = '';
  let drafts = [];
  let error = null;
  let status = APP_NOTICE;

  function view() {
    return {
      app: 'parish-assistance',
      route,
      displayName,
      categoryId,
      categories: LOCAL_CATEGORIES,
      notes,
      drafts,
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

  return {
    getView: view,
    setDisplayName(value) {
      displayName = value;
      return view();
    },
    setCategoryId(value) {
      if (!LOCAL_CATEGORIES.some((item) => item.id === value)) throw new Error('Category is not available.');
      categoryId = value;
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
      status = 'Local session stub only. This is not 911 and not a live routing queue.';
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
    openRequest() {
      route = 'request';
      status = 'Local intake draft. Existing parish-assistance tables are not duplicated. No live email.';
      return view();
    },
    saveDraft() {
      if (!session.getSession()) throw new Error('Sign in to save a local draft.');
      const text = String(notes || '').trim();
      if (!text) throw new Error('Describe the request before saving a local draft.');
      drafts = [{
        draft_id: newRequestId('pas'),
        category_id: categoryId,
        notes: text,
        status: 'LOCAL_DRAFT',
        routed: false,
        emailed: false
      }, ...drafts];
      notes = '';
      status = 'Draft saved on this device only. A minister has not been assigned.';
      route = 'home';
      return view();
    },
    openHome() {
      route = 'home';
      return view();
    }
  };
}
