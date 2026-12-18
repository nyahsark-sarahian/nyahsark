import {APP_NOTICE} from '../../shared/theme.mjs';
import {newRequestId} from '../../shared/ids.mjs';
import {SESSION_EXPIRED, isAuthFailure} from '../../shared/session-guard.mjs';
import {
  applyWebsiteSurfaceOpened,
  attachWebsiteSurfaceShell,
  createWebsiteSurfaceState,
  WEBSITE_SURFACE_EMPTY
} from '../../shared/website-surface-adapter.mjs';
import {
  applyNativeUxOpened,
  attachNativeUxShell,
  createNativeUxState,
  nativeUxView,
  NATIVE_UX_EMPTY,
  assertSettingsSaveClosed
} from '../../shared/native-ux-overlay.mjs';
import {
  TESTIMONY_AUDIENCES,
  createTestimonyDraftAdapter
} from './testimony-draft.mjs';
import {
  INTENTION_AUDIENCES,
  createIntentionDraftAdapter
} from './intention-draft.mjs';
import {
  WORKSPACE_KINDS,
  createWorkspaceAccessAdapter
} from './workspace-access.mjs';

export const PASTORAL_CATEGORIES = [
  'PRIEST_ASSISTANCE',
  'ANOINTING',
  'HOMEBOUND_COMMUNION',
  'HOSPITAL_VISIT',
  'NONEMERGENCY_APPOINTMENT'
];
export const WORK_CATEGORIES = ['', 'CORPORAL', 'SPIRITUAL'];
const PUBLIC_ROUTES = new Set(['welcome', 'sign-in', 'churches', 'church']);

function rejectCharityHandoff(row) {
  if (row?.charged || row?.payment_attempted || row?.commerce_checkout || row?.live_email || row?.dispatch) {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.faith_scope && row.faith_scope !== 'CATHOLIC') {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.faith_scope === '') {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.visibility && row.visibility !== 'NAMED') {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.visibility === '') {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.cadence && row.cadence !== 'ONE_TIME') {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.cadence === '') {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.status && row.status !== 'INTENT_RECORDED') {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.status === '') {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.currency_code && row.currency_code !== 'USD') {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.currency_code === '') {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.charity_handoff === false) {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.charity_handoff === '') {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  return row;
}

function rejectCancelledSignup(row) {
  if (row?.status && row.status !== 'CANCELLED') {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.status === '') {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.human_confirmed === true) {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.human_confirmed === '') {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.faith_scope && row.faith_scope !== 'CATHOLIC') {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.faith_scope === '') {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  return row;
}

function rejectConfirmedSignup(row) {
  if (row?.status && row.status !== 'CONFIRMED') {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.status === '') {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.human_confirmed === false) {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.human_confirmed === '') {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.faith_scope && row.faith_scope !== 'CATHOLIC') {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.faith_scope === '') {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  return row;
}

function rejectLaySettings(row) {
  if (row?.preferred_language && row.preferred_language !== 'en') {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.preferred_language === '') {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.faith_scope && row.faith_scope !== 'CATHOLIC') {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.faith_scope === '') {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.status && row.status !== 'ACTIVE') {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.status === '') {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.large_text === false || row?.high_contrast === false || row?.reduce_motion === false) {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.large_text === '') {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.high_contrast === '') {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.reduce_motion === '') {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  return row;
}

function rejectQuestionShape(row, expected = {}) {
  if (row?.faith_scope && row.faith_scope !== 'CATHOLIC') {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.faith_scope === '') {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.theological_question === false || row?.safety_review === false) {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.theological_question === '') {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.safety_review === '') {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.privacy_scope && row.privacy_scope !== 'PARISH_MODERATED') {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.privacy_scope === '') {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.moderation_state && row.moderation_state !== 'PENDING_REVIEW') {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.moderation_state === '') {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (expected.review && row?.review_state && row.review_state !== expected.review) {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.review_state === '') {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.consent_recorded === false) {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.consent_recorded === '') {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (expected.delivered === false && row?.delivered === true) {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (expected.delivered === true && row?.delivered === false) {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.delivered === '') {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  return row;
}

function rejectIntentionClosed(row) {
  if (row?.dispatch || row?.live_email) throw new Error('MyWorks app refused a dispatch promise.');
  if (row?.privacy_scope && row.privacy_scope !== 'PRIVATE') {
    throw new Error('MyWorks app refused a public prayer intention.');
  }
  if (row?.faith_scope && row.faith_scope !== 'CATHOLIC') {
    throw new Error('MyWorks app refused a public prayer intention.');
  }
  if (row?.moderation_state && row.moderation_state !== 'PRIVATE_ONLY') {
    throw new Error('MyWorks app refused a public prayer intention.');
  }
  if (row?.consent_recorded === false) {
    throw new Error('MyWorks app refused a public prayer intention.');
  }
  if (row?.consent_recorded === '') {
    throw new Error('MyWorks app refused a public prayer intention.');
  }
  return row;
}

function rejectPastoralWrite(row, expected = {}) {
  if (row?.dispatch || row?.live_email || row?.immediate_availability_promised) {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.faith_scope && row.faith_scope !== 'CATHOLIC') {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.faith_scope === '') {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if ((row?.status && expected.status && row.status !== expected.status) || (row?.routing && row.routing !== 'HUMAN')) {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.status === '') {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (row?.routing === '') {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (expected.forSelf === true && row?.for_self === false) {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  if (expected.forSelf === false && row?.for_self) {
    throw new Error('MyWorks app refused a dispatch promise.');
  }
  return row;
}

export function createMyWorksShell({
  session,
  client,
  testimonyDraft = createTestimonyDraftAdapter(),
  intentionDraft = createIntentionDraftAdapter(),
  workspaceAccess = createWorkspaceAccessAdapter()
} = {}) {
  if (!session || !client) throw new Error('MyWorks session and client are required');
  if (!testimonyDraft?.getState) throw new Error('MyWorks testimony draft adapter is required');
  if (!intentionDraft?.getState) throw new Error('MyWorks intention draft adapter is required');
  if (!workspaceAccess?.getState) throw new Error('MyWorks workspace access adapter is required');
  const initialSession = session.getSession();
  let route = initialSession ? 'home' : 'welcome';
  let phase = 'empty';
  let displayName = initialSession?.display_name || '';
  let profile = null;
  let category = 'PRIEST_ASSISTANCE';
  let notes = '';
  let intentionText = '';
  let city = '';
  let region = '';
  let country = '';
  let testimonyQuery = 'mercy';
  let workCategory = '';
  let churches = [];
  let selectedChurch = null;
  let testimonies = [];
  let requests = [];
  let selectedRequest = null;
  let priestQueue = [];
  let intentions = [];
  let selectedIntention = null;
  let opportunities = [];
  let selectedOpportunity = null;
  let selectedSignup = null;
  let learn = [];
  let selectedLearn = null;
  let selectedTestimony = null;
  let events = [];
  let selectedEvent = null;
  let settings = null;
  let adminMyworks = null;
  let selectedAdminVerification = null;
  let selectedAdminDuty = null;
  let selectedAdminRouting = null;
  let selectedAdminReview = null;
  let charityIntents = [];
  let selectedCharity = null;
  let questionText = '';
  let questions = [];
  let selectedQuestion = null;
  let interviews = [];
  let selectedInterview = null;
  let archives = [];
  let selectedArchive = null;
  let testimonyDraftState = testimonyDraft.getState();
  let intentionDraftState = intentionDraft.getState();
  let workspaceState = workspaceAccess.startSession({subject: initialSession?.subject});
  let privateStateGeneration = 0;
  let websiteSurfaces = createWebsiteSurfaceState();
  let nativeUx = createNativeUxState();
  let error = null;
  let status = APP_NOTICE;

  function emptyLabel() {
    switch (route) {
      case 'welcome': return 'Continue with a local lay profile fixture or browse the public church directory.';
      case 'sign-in': return 'Create a lay profile to continue.';
      case 'home': return 'Lay Catholic profile. Priest routing stays human.';
      case 'account': return 'Manage this local account fixture and its authorized workspaces.';
      case 'workspaces': return 'Only current, subject-bound workspace grants are shown.';
      case 'workspace': return 'Protected assignments are not loaded in this synthetic role preview.';
      case 'access-revoked': return 'Protected information is hidden. Choose an authorized workspace.';
      case 'profile': return 'Create a lay profile first.';
      case 'churches': return 'No verified participating church is listed yet.';
      case 'church': return 'Choose a church first.';
      case 'testimonies': return 'No published testimony matches this search.';
      case 'testimony-create': return 'Start a private testimony draft. Nothing leaves this app session.';
      case 'testimony-review': return 'Review the draft, audience, rights and consent before any future submission.';
      case 'request': return 'Describe the request before submitting.';
      case 'requests': return 'No pastoral request yet.';
      case 'priest-queue': return 'No request is waiting for human priest review.';
      case 'priest-review': return 'Choose a queue item first.';
      case 'request-detail': return 'Choose a request first.';
      case 'intentions': return 'No private prayer intention yet.';
      case 'intention': return 'Choose a prayer intention first.';
      case 'intention-drafts': return 'No private session intention yet.';
      case 'intention-compose': return 'Write a private intention. Nothing leaves this app session.';
      case 'intention-visibility': return 'Choose an intended audience. Effective visibility remains private.';
      case 'intention-review-local': return 'Review wording and audience before saving this temporary session copy.';
      case 'intention-saved-local': return 'Intention saved only for this app session.';
      case 'intention-detail-local': return 'Choose a private session intention first.';
      case 'opportunities': return 'No open mercy opportunity yet.';
      case 'opportunity': return 'Choose a mercy opportunity first.';
      case 'signup': return 'Request volunteer signup first.';
      case 'learn': return 'No published resource yet.';
      case 'learn-detail': return 'Choose a published resource first.';
      case 'testimony': return 'Choose a published testimony first.';
      case 'events': return 'No published parish activity or ministry announcement yet.';
      case 'event': return 'Choose a published parish activity first.';
      case 'settings': return 'Create a lay profile first.';
      case 'donate': return 'No uncharged Offertory charity handoff is recorded yet.';
      case 'donation': return 'Record an uncharged charity handoff first.';
      case 'question': return 'Submit a safeguarded theological question first.';
      case 'interviews': return 'No consented interview draft yet.';
      case 'interview': return 'Consent to a private interview draft first.';
      case 'archives': return 'No consented archive copy yet.';
      case 'archive': return 'Archive a published testimony first.';
      case 'admin-myworks': return 'MyWorks admin requires a separate grant. Verification, duty, and routing stay human.';
      case 'admin-verification': return 'Choose a verification row first. Dispatch stays refused.';
      case 'admin-duty': return 'Choose a duty row first. Dispatch stays refused.';
      case 'admin-myworks-routing': return 'Choose an admin routing row first. Dispatch stays refused.';
      case 'admin-review': return 'Choose a review row first. Dispatch stays refused.';
      default: return WEBSITE_SURFACE_EMPTY[route] || NATIVE_UX_EMPTY[route] || 'Nothing to show yet.';
    }
  }

  function clearPrivateState({resetWorkspace = true} = {}) {
    privateStateGeneration += 1;
    displayName = '';
    profile = null;
    churches = [];
    selectedChurch = null;
    testimonies = [];
    city = '';
    region = '';
    country = '';
    testimonyQuery = 'mercy';
    workCategory = '';
    category = 'PRIEST_ASSISTANCE';
    requests = [];
    selectedRequest = null;
    priestQueue = [];
    intentions = [];
    selectedIntention = null;
    opportunities = [];
    selectedOpportunity = null;
    selectedSignup = null;
    learn = [];
    selectedLearn = null;
    selectedTestimony = null;
    events = [];
    selectedEvent = null;
    settings = null;
    adminMyworks = null;
    selectedAdminVerification = null;
    selectedAdminDuty = null;
    selectedAdminRouting = null;
    selectedAdminReview = null;
    charityIntents = [];
    selectedCharity = null;
    questionText = '';
    questions = [];
    selectedQuestion = null;
    interviews = [];
    selectedInterview = null;
    archives = [];
    selectedArchive = null;
    websiteSurfaces = createWebsiteSurfaceState();
    nativeUx = createNativeUxState();
    testimonyDraftState = testimonyDraft.reset();
    intentionDraftState = intentionDraft.reset();
    if (resetWorkspace) workspaceState = workspaceAccess.reset();
    notes = '';
    intentionText = '';
  }

  function expireToSignIn(message = SESSION_EXPIRED) {
    session.signOut();
    clearPrivateState();
    route = 'sign-in';
    phase = 'error';
    error = message;
    status = SESSION_EXPIRED;
  }

  function view() {
    if (!PUBLIC_ROUTES.has(route) && !session.getSession()) expireToSignIn();
    return {
      app: 'myworks',
      route,
      phase,
      displayName,
      profile,
      category,
      categories: PASTORAL_CATEGORIES,
      notes,
      intentionText,
      city,
      region,
      country,
      testimonyQuery,
      workCategory,
      workCategories: WORK_CATEGORIES,
      churches,
      selectedChurch,
      testimonies,
      requests,
      selectedRequest,
      priestQueue,
      intentions,
      selectedIntention,
      opportunities,
      selectedOpportunity,
      selectedSignup,
      learn,
      selectedLearn,
      selectedTestimony,
      events,
      selectedEvent,
      settings,
      adminMyworks,
      selectedAdminVerification,
      selectedAdminDuty,
      selectedAdminRouting,
      selectedAdminReview,
      charityIntents,
      selectedCharity,
      questionText,
      questions,
      selectedQuestion,
      interviews,
      selectedInterview,
      archives,
      selectedArchive,
      ...websiteSurfaces,
      ...nativeUxView(nativeUx),
      testimonyDraft: testimonyDraftState,
      testimonyAudiences: TESTIMONY_AUDIENCES,
      intentionDraft: intentionDraftState,
      intentionAudiences: INTENTION_AUDIENCES,
      workspace: workspaceState.activeWorkspace,
      workspaces: workspaceState.workspaces,
      workspaceAccess: workspaceState,
      emptyLabel: emptyLabel(),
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

  async function run(work, {allowUnsigned = false} = {}) {
    phase = 'loading';
    error = null;
    try {
      if (!allowUnsigned && !session.getSession()) {
        expireToSignIn();
        return view();
      }
      await work();
      if (!allowUnsigned && !session.getSession()) {
        expireToSignIn();
        return view();
      }
      return view();
    } catch (caught) {
      if (isAuthFailure(caught)) {
        expireToSignIn(SESSION_EXPIRED);
        return view();
      }
      phase = 'error';
      error = caught.message;
      return view();
    }
  }

  function requireProtectedCapability(capability) {
    const current = session.getSession();
    if (!current) {
      expireToSignIn();
      return false;
    }
    const checked = workspaceAccess.requireCapability(capability);
    if (checked.phase !== 'denied') {
      workspaceState = checked;
      return true;
    }
    clearPrivateState({resetWorkspace: false});
    displayName = current.display_name || '';
    workspaceState = checked;
    route = 'access-revoked';
    phase = 'denied';
    error = null;
    status = checked.message;
    return false;
  }

  async function inspectAdminRow({routeName, listName, idKey, id, assign, emptyStatus, presentStatus}) {
    return run(async () => {
      route = routeName;
      await Promise.resolve();
      const value = String(id || '').trim();
      const list = adminMyworks?.[listName] || [];
      const found = value
        ? list.find((item) => item && String(item[idKey] || '') === value) || null
        : null;
      if (!found) {
        assign(null);
        phase = 'empty';
        status = emptyStatus;
        return;
      }
      if (found.dispatch || found.live_email || found.module_admin_grant) {
        assign(null);
        throw new Error('MyWorks app refused a module-administrator grant.');
      }
      assign({...found, dispatch: false, live_email: false, module_admin_grant: false});
      phase = 'success';
      status = presentStatus;
    });
  }

  return {
    getView: view,
    openWelcome() {
      const current = session.getSession();
      if (current) {
        workspaceState = workspaceAccess.select({workspaceId: 'personal', tenantId: null, subject: current.subject});
      }
      route = current ? 'home' : 'welcome';
      phase = current ? 'success' : 'empty';
      error = null;
      status = current
        ? 'Personal workspace. Protected ministry authority remains disabled.'
        : 'Browse the public directory or continue with the local account fixture.';
      return view();
    },
    openSignIn() {
      if (session.getSession()) {
        route = 'account';
        phase = 'success';
        status = 'Local session already active. No password is stored by this frontend fixture.';
        return view();
      }
      route = 'sign-in';
      phase = 'empty';
      error = null;
      status = 'Local identity fixture only. No password or live credential is accepted.';
      return view();
    },
    openAccount() {
      if (!session.getSession()) {
        expireToSignIn();
        return view();
      }
      route = 'account';
      phase = 'success';
      error = null;
      status = 'Manage this local account fixture and choose only currently authorized workspaces.';
      return view();
    },
    openWorkspaces() {
      const current = session.getSession();
      if (!current) {
        expireToSignIn();
        return view();
      }
      workspaceState = workspaceAccess.list({subject: current.subject});
      route = workspaceState.phase === 'denied' ? 'access-revoked' : 'workspaces';
      phase = workspaceState.phase;
      error = null;
      status = workspaceState.message;
      return view();
    },
    selectWorkspace(workspaceId, tenantId) {
      const current = session.getSession();
      if (!current) {
        expireToSignIn();
        return view();
      }
      const nextWorkspaceState = workspaceAccess.select({
        workspaceId,
        tenantId,
        subject: current.subject
      });
      clearPrivateState({resetWorkspace: false});
      displayName = current.display_name || '';
      workspaceState = nextWorkspaceState;
      error = null;
      status = workspaceState.message;
      if (workspaceState.phase === 'denied' || !workspaceState.activeWorkspace) {
        route = 'access-revoked';
        phase = 'denied';
        return view();
      }
      route = workspaceState.activeWorkspace.kind === WORKSPACE_KINDS.PERSONAL ? 'home' : 'workspace';
      phase = 'success';
      return view();
    },
    openWorkspaceHome() {
      const current = session.getSession();
      if (!current) {
        route = 'welcome';
        phase = 'empty';
        error = null;
        status = 'Browse the public directory or continue with the local account fixture.';
        return view();
      }
      if (!workspaceState.activeWorkspace) {
        workspaceState = workspaceAccess.select({workspaceId: 'personal', tenantId: null, subject: current.subject});
      }
      route = workspaceState.activeWorkspace?.kind === WORKSPACE_KINDS.PERSONAL ? 'home' : 'workspace';
      phase = 'success';
      error = null;
      status = workspaceState.message;
      return view();
    },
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
    setIntentionText(value) {
      intentionText = value;
      return view();
    },
    openIntentionDrafts() {
      route = 'intention-drafts';
      intentionDraftState = intentionDraft.openList();
      phase = intentionDraftState.phase;
      error = null;
      status = intentionDraftState.message;
      return view();
    },
    startLocalIntention(localId = null) {
      route = 'intention-compose';
      intentionDraftState = intentionDraft.start(localId);
      phase = intentionDraftState.phase;
      error = null;
      status = intentionDraftState.message;
      return view();
    },
    setLocalIntentionText(value) {
      intentionDraftState = intentionDraft.setText(value);
      phase = intentionDraftState.phase;
      error = null;
      status = intentionDraftState.message;
      return view();
    },
    openLocalIntentionVisibility() {
      intentionDraftState = intentionDraft.openVisibility();
      route = intentionDraftState.phase === 'error' ? 'intention-compose' : 'intention-visibility';
      phase = intentionDraftState.phase;
      error = intentionDraftState.phase === 'error' ? intentionDraftState.message : null;
      status = intentionDraftState.message;
      return view();
    },
    setLocalIntentionAudience(value) {
      intentionDraftState = intentionDraft.setAudience(value);
      phase = intentionDraftState.phase;
      error = null;
      status = intentionDraftState.message;
      return view();
    },
    setLocalIntentionDisplayNameRequested(value) {
      intentionDraftState = intentionDraft.setDisplayNameRequested(value);
      phase = intentionDraftState.phase;
      error = null;
      status = intentionDraftState.message;
      return view();
    },
    setLocalIntentionAudienceUnderstood(value) {
      intentionDraftState = intentionDraft.setAudienceUnderstood(value);
      phase = intentionDraftState.phase;
      error = null;
      status = intentionDraftState.message;
      return view();
    },
    async reviewLocalIntention() {
      const current = session.getSession();
      if (!current) {
        expireToSignIn();
        return view();
      }
      const reviewGeneration = privateStateGeneration;
      const reviewSubject = current.subject;
      route = 'intention-review-local';
      phase = 'loading';
      error = null;
      status = 'Preparing a private local review.';
      try {
        const reviewed = await intentionDraft.review();
        if (
          privateStateGeneration !== reviewGeneration
          || session.getSession()?.subject !== reviewSubject
        ) {
          return view();
        }
        intentionDraftState = reviewed;
        phase = intentionDraftState.phase;
        error = phase === 'error' ? intentionDraftState.message : null;
        status = intentionDraftState.message;
        return view();
      } catch (caught) {
        if (
          privateStateGeneration !== reviewGeneration
          || session.getSession()?.subject !== reviewSubject
        ) {
          return view();
        }
        phase = 'error';
        error = caught.message;
        status = 'The private local review could not be prepared.';
        return view();
      }
    },
    editLocalIntention() {
      route = 'intention-compose';
      intentionDraftState = intentionDraft.edit();
      phase = intentionDraftState.phase;
      error = null;
      status = intentionDraftState.message;
      return view();
    },
    saveLocalIntention(operationId = newRequestId('myw-intention')) {
      route = 'intention-saved-local';
      intentionDraftState = intentionDraft.save(operationId);
      phase = intentionDraftState.phase;
      error = null;
      status = intentionDraftState.message;
      return view();
    },
    openLocalIntention(localId) {
      route = 'intention-detail-local';
      intentionDraftState = intentionDraft.open(localId);
      phase = intentionDraftState.phase;
      error = null;
      status = intentionDraftState.message;
      return view();
    },
    requestLocalIntentionWithdrawal(localId) {
      route = 'intention-detail-local';
      intentionDraftState = intentionDraft.requestWithdrawal(localId);
      phase = intentionDraftState.phase;
      error = null;
      status = intentionDraftState.message;
      return view();
    },
    cancelLocalIntentionWithdrawal() {
      route = 'intention-detail-local';
      intentionDraftState = intentionDraft.cancelWithdrawal();
      phase = intentionDraftState.phase;
      error = null;
      status = intentionDraftState.message;
      return view();
    },
    confirmLocalIntentionWithdrawal() {
      intentionDraftState = intentionDraft.confirmWithdrawal();
      route = 'intention-drafts';
      phase = intentionDraftState.items.length ? 'success' : 'empty';
      error = null;
      status = intentionDraftState.message;
      return view();
    },
    setQuestionText(value) {
      questionText = value;
      return view();
    },
    setCity(value) {
      city = value;
      return view();
    },
    setRegion(value) {
      region = value;
      return view();
    },
    setCountry(value) {
      country = value;
      return view();
    },
    setTestimonyQuery(value) {
      testimonyQuery = value;
      return view();
    },
    openTestimonyDraft() {
      route = 'testimony-create';
      testimonyDraftState = testimonyDraft.getState();
      phase = testimonyDraftState.phase === 'success' ? 'success' : 'empty';
      error = null;
      status = testimonyDraftState.message;
      return view();
    },
    setTestimonyTitle(value) {
      testimonyDraftState = testimonyDraft.setTitle(value);
      phase = testimonyDraftState.phase;
      error = null;
      status = testimonyDraftState.message;
      return view();
    },
    setTestimonyTranscript(value) {
      testimonyDraftState = testimonyDraft.setTranscript(value);
      phase = testimonyDraftState.phase;
      error = null;
      status = testimonyDraftState.message;
      return view();
    },
    setTestimonyAudience(value) {
      testimonyDraftState = testimonyDraft.setAudience(value);
      phase = testimonyDraftState.phase;
      error = null;
      status = testimonyDraftState.message;
      return view();
    },
    setTestimonyConsent(name, value) {
      testimonyDraftState = testimonyDraft.setConsent(name, value);
      phase = testimonyDraftState.phase;
      error = null;
      status = testimonyDraftState.message;
      return view();
    },
    async reviewTestimonyDraft() {
      return run(async () => {
        route = 'testimony-review';
        testimonyDraftState = await testimonyDraft.review();
        phase = testimonyDraftState.phase;
        error = phase === 'error' ? testimonyDraftState.message : null;
        status = testimonyDraftState.message;
      });
    },
    editTestimonyDraft() {
      route = 'testimony-create';
      testimonyDraftState = testimonyDraft.edit();
      phase = testimonyDraftState.phase;
      error = null;
      status = testimonyDraftState.message;
      return view();
    },
    requestTestimonyWithdrawal() {
      route = 'testimony-review';
      testimonyDraftState = testimonyDraft.requestWithdrawal();
      phase = testimonyDraftState.phase;
      error = null;
      status = testimonyDraftState.message;
      return view();
    },
    cancelTestimonyWithdrawal() {
      route = 'testimony-review';
      testimonyDraftState = testimonyDraft.cancelWithdrawal();
      phase = testimonyDraftState.phase;
      error = null;
      status = testimonyDraftState.message;
      return view();
    },
    confirmTestimonyWithdrawal() {
      route = 'testimony-create';
      testimonyDraftState = testimonyDraft.confirmWithdrawal();
      phase = testimonyDraftState.phase;
      error = null;
      status = testimonyDraftState.message;
      return view();
    },
    setWorkCategory(value) {
      if (value && !WORK_CATEGORIES.includes(value)) throw new Error('Work category is not available.');
      workCategory = value || '';
      return view();
    },
    async continueLocalSession() {
      return run(async () => {
        session.signIn({displayName});
        profile = null;
        workspaceState = workspaceAccess.startSession({subject: session.getSession()?.subject});
        route = 'home';
        phase = 'success';
        status = 'Local personal workspace selected. Creating a Catholic profile remains optional.';
      }, {allowUnsigned: true});
    },
    async signIn() {
      return run(async () => {
        session.signIn({displayName});
        const created = await client.createProfile({
          requestId: newRequestId('myw'),
          displayName
        });
        if (created.dispatch || created.live_email || created.storefront_inferred) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.privacy_level && created.privacy_level !== 'PRIVATE') {
          throw new Error('MyWorks app refused a public lay profile.');
        }
        if (created.privacy_level === '') {
          throw new Error('MyWorks app refused a public lay profile.');
        }
        if ((created.status && created.status !== 'ACTIVE') || (created.faith_scope && created.faith_scope !== 'CATHOLIC') || (created.preferred_language && created.preferred_language !== 'en')) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.status === '') {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.faith_scope === '') {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.preferred_language === '') {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        const sentName = String(displayName || '').trim().replace(/\s+/g, ' ');
        if (sentName && created.display_name && created.display_name !== sentName) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.content_version != null && Number(created.content_version) !== 1) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        profile = created.profile_id ? await client.getProfile(created.profile_id) : created;
        if (profile.storefront_inferred || profile.dispatch || profile.live_email) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (profile.privacy_level && profile.privacy_level !== 'PRIVATE') {
          throw new Error('MyWorks app refused a public lay profile.');
        }
        if (profile.privacy_level === '') {
          throw new Error('MyWorks app refused a public lay profile.');
        }
        if ((profile.status && profile.status !== 'ACTIVE') || (profile.faith_scope && profile.faith_scope !== 'CATHOLIC') || (profile.preferred_language && profile.preferred_language !== 'en')) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (profile.status === '') {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (profile.faith_scope === '') {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (profile.preferred_language === '') {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (sentName && profile.display_name && profile.display_name !== sentName) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (profile.content_version != null && Number(profile.content_version) !== 1) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.profile_id && profile?.profile_id && profile.profile_id !== created.profile_id) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.account_subject && profile?.account_subject && profile.account_subject !== created.account_subject) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        workspaceState = workspaceAccess.startSession({subject: session.getSession()?.subject});
        route = profile.profile_id ? 'profile' : 'home';
        phase = 'success';
        status = 'Personal workspace selected. Ministry roles require a current subject- and tenant-bound grant.';
      }, {allowUnsigned: true});
    },
    signOut() {
      session.signOut();
      clearPrivateState();
      route = 'welcome';
      phase = 'empty';
      error = null;
      status = APP_NOTICE;
      return view();
    },
    async openChurches() {
      return run(async () => {
        route = 'churches';
        const payload = await client.listChurches({city, region, country});
        churches = Array.isArray(payload.items) ? payload.items : [];
        route = 'churches';
        phase = churches.length ? 'success' : 'empty';
        status = churches.length
          ? 'Directory-verified Catholic churches only.'
          : 'No verified participating church is listed yet.';
      }, {allowUnsigned: true});
    },
    async openChurch(slug) {
      return run(async () => {
        route = 'church';
        const value = slug == null
          ? String(selectedChurch?.public_slug || '').trim()
          : String(slug || '').trim();
        if (!value) {
          selectedChurch = null;
          phase = 'empty';
          status = 'Choose a church first.';
          return;
        }
        selectedChurch = await client.getChurch(value);
        if (selectedChurch.dispatch) throw new Error('MyWorks app refused a dispatch promise.');
        route = 'church';
        phase = selectedChurch?.public_slug || selectedChurch?.church_id ? 'success' : 'empty';
        status = selectedChurch?.public_slug || selectedChurch?.church_id
          ? (selectedChurch.source_label || 'Directory-verified Catholic church.')
          : 'Choose a church first.';
      }, {allowUnsigned: true});
    },
    async openTestimonies() {
      return run(async () => {
        route = 'testimonies';
        const query = String(testimonyQuery || '').trim() || 'mercy';
        const payload = await client.searchTestimonies(query);
        testimonies = Array.isArray(payload.items) ? payload.items : [];
        route = 'testimonies';
        phase = testimonies.length ? 'success' : 'empty';
        status = testimonies.length
          ? 'Published lay testimonies. Not dispatched.'
          : 'No published testimony matches this search.';
      });
    },
    openRequest() {
      route = 'request';
      phase = 'empty';
      status = 'Human priest routing. Not 911. No immediate availability.';
      return view();
    },
    async submitRequest() {
      return run(async () => {
        const text = String(notes || '').trim();
        if (!text) throw new Error('Describe the request before submitting.');
        if (category === 'URGENT_DISPATCH') {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        const sentSummary = text.normalize('NFKC').replace(/\s+/g, ' ');
        const sentCategory = category;
        const created = rejectPastoralWrite(await client.createRequest({
          requestId: newRequestId('myw'),
          category: sentCategory,
          summary: text
        }), {status: 'SUBMITTED', forSelf: true});
        if (created.summary && created.summary !== sentSummary) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.category && created.category !== sentCategory) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        notes = '';
        const listed = rejectPastoralWrite(await client.listRequests(), {status: 'SUBMITTED'});
        requests = Array.isArray(listed.items) ? listed.items : [created];
        requests.forEach((item) => rejectPastoralWrite(item, {status: 'SUBMITTED'}));
        const matched = requests.find((item) => item?.request_id === created.request_id);
        rejectPastoralWrite(matched, {status: 'SUBMITTED', forSelf: true});
        if (matched?.summary && matched.summary !== sentSummary) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (matched?.category && matched.category !== sentCategory) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.emergency_guidance && matched?.emergency_guidance && matched.emergency_guidance !== created.emergency_guidance) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.requester_subject && matched?.requester_subject && matched.requester_subject !== created.requester_subject) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.content_hash && matched?.content_hash && matched.content_hash !== created.content_hash) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.content_version != null && matched?.content_version != null && Number(matched.content_version) !== Number(created.content_version)) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.urgency && matched?.urgency && matched.urgency !== created.urgency) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.emergency_guidance_shown != null && matched?.emergency_guidance_shown != null && matched.emergency_guidance_shown !== created.emergency_guidance_shown) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.authority_note != null && matched?.authority_note != null && matched.authority_note !== created.authority_note) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        selectedRequest = rejectPastoralWrite(await client.getRequest(created.request_id), {status: 'SUBMITTED', forSelf: true});
        if (created.request_id && selectedRequest?.request_id && selectedRequest.request_id !== created.request_id) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.requester_subject && selectedRequest?.requester_subject && selectedRequest.requester_subject !== created.requester_subject) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.content_hash && selectedRequest?.content_hash && selectedRequest.content_hash !== created.content_hash) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.content_version != null && selectedRequest?.content_version != null && Number(selectedRequest.content_version) !== Number(created.content_version)) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.urgency && selectedRequest?.urgency && selectedRequest.urgency !== created.urgency) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.emergency_guidance_shown != null && selectedRequest?.emergency_guidance_shown != null && selectedRequest.emergency_guidance_shown !== created.emergency_guidance_shown) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.emergency_guidance && selectedRequest?.emergency_guidance && selectedRequest.emergency_guidance !== created.emergency_guidance) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.authority_note != null && selectedRequest?.authority_note != null && selectedRequest.authority_note !== created.authority_note) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (selectedRequest?.summary && selectedRequest.summary !== sentSummary) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (selectedRequest?.category && selectedRequest.category !== sentCategory) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        selectedRequest = {
          ...selectedRequest,
          dispatch: false,
          routing: 'HUMAN',
          immediate_availability_promised: false
        };
        route = 'request-detail';
        phase = 'success';
        status = sentCategory === 'ANOINTING'
          ? (created.emergency_guidance || 'Anointing of the Sick submitted for human clergy. Call 911 for an emergency. Not dispatched.')
          : created.emergency_guidance || 'Submitted for human priest routing. Not dispatched.';
      });
    },
    async submitOnBehalf() {
      return run(async () => {
        const text = String(notes || '').trim();
        if (!text) throw new Error('Describe the request before submitting.');
        const sentSummary = text.normalize('NFKC').replace(/\s+/g, ' ');
        const sentAuthority = 'Requesting for a household member with their consent. No dispatch.';
        const created = rejectPastoralWrite(await client.createRequest({
          requestId: newRequestId('myw'),
          category: 'HOMEBOUND_COMMUNION',
          summary: text,
          forSelf: false,
          authorityNote: sentAuthority
        }), {status: 'SUBMITTED', forSelf: false});
        if (created.summary && created.summary !== sentSummary) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.category && created.category !== 'HOMEBOUND_COMMUNION') {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.category === '') {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.authority_note && created.authority_note !== sentAuthority) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        notes = '';
        const listed = rejectPastoralWrite(await client.listRequests(), {status: 'SUBMITTED'});
        requests = Array.isArray(listed.items) ? listed.items : [created];
        requests.forEach((item) => rejectPastoralWrite(item, {status: 'SUBMITTED'}));
        const matched = requests.find((item) => item?.request_id === created.request_id);
        rejectPastoralWrite(matched, {status: 'SUBMITTED', forSelf: false});
        if (matched?.summary && matched.summary !== sentSummary) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (matched?.category && matched.category !== 'HOMEBOUND_COMMUNION') {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (matched?.category === '') {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (matched?.authority_note && matched.authority_note !== sentAuthority) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.emergency_guidance && matched?.emergency_guidance && matched.emergency_guidance !== created.emergency_guidance) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.requester_subject && matched?.requester_subject && matched.requester_subject !== created.requester_subject) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.content_hash && matched?.content_hash && matched.content_hash !== created.content_hash) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.content_version != null && matched?.content_version != null && Number(matched.content_version) !== Number(created.content_version)) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.urgency && matched?.urgency && matched.urgency !== created.urgency) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.emergency_guidance_shown != null && matched?.emergency_guidance_shown != null && matched.emergency_guidance_shown !== created.emergency_guidance_shown) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        selectedRequest = rejectPastoralWrite(await client.getRequest(created.request_id), {status: 'SUBMITTED', forSelf: false});
        if (created.request_id && selectedRequest?.request_id && selectedRequest.request_id !== created.request_id) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.requester_subject && selectedRequest?.requester_subject && selectedRequest.requester_subject !== created.requester_subject) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.content_hash && selectedRequest?.content_hash && selectedRequest.content_hash !== created.content_hash) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.content_version != null && selectedRequest?.content_version != null && Number(selectedRequest.content_version) !== Number(created.content_version)) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.urgency && selectedRequest?.urgency && selectedRequest.urgency !== created.urgency) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.emergency_guidance_shown != null && selectedRequest?.emergency_guidance_shown != null && selectedRequest.emergency_guidance_shown !== created.emergency_guidance_shown) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.emergency_guidance && selectedRequest?.emergency_guidance && selectedRequest.emergency_guidance !== created.emergency_guidance) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (selectedRequest?.summary && selectedRequest.summary !== sentSummary) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (selectedRequest?.category && selectedRequest.category !== 'HOMEBOUND_COMMUNION') {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (selectedRequest?.category === '') {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (selectedRequest?.authority_note && selectedRequest.authority_note !== sentAuthority) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        selectedRequest = {
          ...selectedRequest,
          dispatch: false,
          routing: 'HUMAN',
          immediate_availability_promised: false
        };
        route = 'request-detail';
        phase = 'success';
        status = 'Submitted on behalf of another person for human priest routing. Not dispatched.';
      });
    },
    openRequestFromChurch() {
      if (!selectedChurch) throw new Error('Choose a church first.');
      route = 'request';
      phase = 'empty';
      status = `Human priest routing for ${selectedChurch.display_name}. Not 911. No immediate availability.`;
      return view();
    },
    async refuseUrgentDispatch() {
      return run(async () => {
        await client.createRequest({
          requestId: newRequestId('myw'),
          category: 'URGENT_DISPATCH',
          summary: 'This phone app refuses urgent dispatch categories.'
        });
        throw new Error('MyWorks app refused a dispatch promise.');
      });
    },
    async openMyRequests() {
      return run(async () => {
        route = 'requests';
        const listed = await client.listRequests();
        requests = Array.isArray(listed.items) ? listed.items : [];
        route = 'requests';
        phase = requests.length ? 'success' : 'empty';
        status = requests.length
          ? 'Your requests stay SUBMITTED until a human priest reviews them.'
          : 'No pastoral request yet.';
      });
    },
    async openRequestDetail(id) {
      return run(async () => {
        route = 'request-detail';
        const value = id == null
          ? String(selectedRequest?.request_id || '').trim()
          : String(id || '').trim();
        if (!value) {
          selectedRequest = null;
          phase = 'empty';
          status = 'Choose a request first.';
          return;
        }
        selectedRequest = await client.getRequest(value);
        if (selectedRequest.dispatch || selectedRequest.immediate_availability_promised) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        selectedRequest = {
          ...selectedRequest,
          dispatch: false,
          routing: 'HUMAN',
          immediate_availability_promised: false
        };
        route = 'request-detail';
        phase = selectedRequest?.request_id ? 'success' : 'empty';
        status = selectedRequest.status === 'CANCELLED'
          ? 'Request cancelled. Human routing. No priest is promised.'
          : selectedRequest?.request_id
            ? 'Human routing. No priest is promised.'
            : 'Choose a request first.';
      });
    },
    async cancelRequest(assistanceRequestId) {
      return run(async () => {
        const value = assistanceRequestId == null
          ? String(selectedRequest?.request_id || '').trim()
          : String(assistanceRequestId || '').trim();
        if (!value) throw new Error('Choose a pastoral request first.');
        const cancelled = rejectPastoralWrite(await client.cancelRequest({
          requestId: newRequestId('myw'),
          assistanceRequestId: value
        }), {status: 'CANCELLED'});
        if (cancelled?.request_id && cancelled.request_id !== value) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        const listed = rejectPastoralWrite(await client.listRequests(), {});
        requests = Array.isArray(listed.items) ? listed.items : [];
        const stillOpen = requests.find((item) => item?.request_id === value);
        rejectPastoralWrite(stillOpen, {status: 'CANCELLED'});
        if (cancelled.created_at != null && stillOpen?.created_at != null && Number(stillOpen.created_at) !== Number(cancelled.created_at)) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (cancelled.content_version != null && stillOpen?.content_version != null && Number(stillOpen.content_version) !== Number(cancelled.content_version)) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (cancelled.content_hash && stillOpen?.content_hash && stillOpen.content_hash !== cancelled.content_hash) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (cancelled.requester_subject != null && stillOpen?.requester_subject != null && stillOpen.requester_subject !== cancelled.requester_subject) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (cancelled.category != null && stillOpen?.category != null && stillOpen.category !== cancelled.category) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (cancelled.urgency != null && stillOpen?.urgency != null && stillOpen.urgency !== cancelled.urgency) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (cancelled.summary != null && stillOpen?.summary != null && stillOpen.summary !== cancelled.summary) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (cancelled.for_self != null && stillOpen?.for_self != null && stillOpen.for_self !== cancelled.for_self) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (cancelled.authority_note && stillOpen?.authority_note && stillOpen.authority_note !== cancelled.authority_note) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (cancelled.emergency_guidance_shown != null && stillOpen?.emergency_guidance_shown != null && stillOpen.emergency_guidance_shown !== cancelled.emergency_guidance_shown) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (cancelled.emergency_guidance != null && stillOpen?.emergency_guidance != null && stillOpen.emergency_guidance !== cancelled.emergency_guidance) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        selectedRequest = rejectPastoralWrite(await client.getRequest(value), {status: 'CANCELLED'});
        if (selectedRequest?.request_id && selectedRequest.request_id !== value) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (cancelled.content_version != null && selectedRequest?.content_version != null && Number(selectedRequest.content_version) !== Number(cancelled.content_version)) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (cancelled.created_at != null && selectedRequest?.created_at != null && Number(selectedRequest.created_at) !== Number(cancelled.created_at)) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (cancelled.content_hash && selectedRequest?.content_hash && selectedRequest.content_hash !== cancelled.content_hash) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (cancelled.requester_subject != null && selectedRequest?.requester_subject != null && selectedRequest.requester_subject !== cancelled.requester_subject) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (cancelled.category != null && selectedRequest?.category != null && selectedRequest.category !== cancelled.category) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (cancelled.urgency != null && selectedRequest?.urgency != null && selectedRequest.urgency !== cancelled.urgency) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (cancelled.summary != null && selectedRequest?.summary != null && selectedRequest.summary !== cancelled.summary) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (cancelled.for_self != null && selectedRequest?.for_self != null && selectedRequest.for_self !== cancelled.for_self) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (cancelled.authority_note && selectedRequest?.authority_note && selectedRequest.authority_note !== cancelled.authority_note) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (cancelled.emergency_guidance_shown != null && selectedRequest?.emergency_guidance_shown != null && selectedRequest.emergency_guidance_shown !== cancelled.emergency_guidance_shown) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (cancelled.emergency_guidance != null && selectedRequest?.emergency_guidance != null && selectedRequest.emergency_guidance !== cancelled.emergency_guidance) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        selectedRequest = {
          ...selectedRequest,
          dispatch: false,
          routing: 'HUMAN',
          immediate_availability_promised: false
        };
        route = 'request-detail';
        phase = 'success';
        status = 'Request cancelled. Human routing. No priest is promised.';
      });
    },
    async openPriestQueue() {
      if (!requireProtectedCapability('PRIEST_QUEUE')) return view();
      return run(async () => {
        route = 'priest-queue';
        const payload = await client.priestQueue();
        priestQueue = Array.isArray(payload.items) ? payload.items : [];
        route = 'priest-queue';
        phase = priestQueue.length ? 'success' : 'empty';
        status = 'Human priest queue. Call 911 for an emergency. Nothing is dispatched.';
      });
    },
    async openPriestReview(id) {
      if (!requireProtectedCapability('PRIEST_QUEUE')) return view();
      return run(async () => {
        route = 'priest-review';
        const value = id == null
          ? String(selectedRequest?.request_id || '').trim()
          : String(id || '').trim();
        if (!value) {
          selectedRequest = null;
          phase = 'empty';
          status = 'Choose a queue item first.';
          return;
        }
        selectedRequest = await client.getRequest(value);
        if (selectedRequest.dispatch || selectedRequest.immediate_availability_promised) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        selectedRequest = {
          ...selectedRequest,
          dispatch: false,
          routing: 'HUMAN',
          immediate_availability_promised: false
        };
        route = 'priest-review';
        phase = selectedRequest?.request_id ? 'success' : 'empty';
        status = selectedRequest?.request_id
          ? (selectedRequest.emergency_guidance
            || 'Human priest review. Call 911 for an emergency. No priest is promised.')
          : 'Choose a queue item first.';
      });
    },
    async openIntentions() {
      return run(async () => {
        route = 'intentions';
        selectedIntention = null;
        const payload = await client.listIntentions();
        intentions = Array.isArray(payload.items) ? payload.items : [];
        if (intentions.some((item) => item.privacy_scope && item.privacy_scope !== 'PRIVATE')) {
          throw new Error('MyWorks app refused a public prayer intention.');
        }
        if (intentions.some((item) => item.privacy_scope === '')) {
          throw new Error('MyWorks app refused a public prayer intention.');
        }
        route = 'intentions';
        phase = intentions.length ? 'success' : 'empty';
        status = 'Private prayer intentions. Consent is recorded. No live email.';
      });
    },
    async openIntention(intentionId) {
      return run(async () => {
        route = 'intention';
        const value = String(intentionId || '').trim();
        if (!value) {
          selectedIntention = null;
          phase = 'empty';
          status = 'Choose a prayer intention first.';
          return;
        }
        selectedIntention = await client.getIntention(value);
        if (selectedIntention.dispatch) throw new Error('MyWorks app refused a dispatch promise.');
        if (selectedIntention.privacy_scope && selectedIntention.privacy_scope !== 'PRIVATE') {
          throw new Error('MyWorks app refused a public prayer intention.');
        }
        if (selectedIntention.privacy_scope === '') {
          throw new Error('MyWorks app refused a public prayer intention.');
        }
        phase = selectedIntention?.intention_id ? 'success' : 'empty';
        status = selectedIntention?.intention_id
          ? 'Private prayer intention. Not dispatched.'
          : 'Choose a prayer intention first.';
      });
    },
    async submitIntention() {
      return run(async () => {
        const text = String(intentionText || '').trim();
        if (!text) throw new Error('Write an intention before saving.');
        const created = rejectIntentionClosed(await client.createIntention({
          requestId: newRequestId('myw'),
          intentionText: text
        }));
        if (created.intention_text && created.intention_text !== text) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        intentionText = '';
        const payload = rejectIntentionClosed(await client.listIntentions());
        intentions = Array.isArray(payload.items) ? payload.items : [];
        intentions.forEach((item) => rejectIntentionClosed(item));
        const listedIntention = intentions.find((item) => item?.intention_id === created.intention_id);
        if (listedIntention?.intention_text && listedIntention.intention_text !== text) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.owner_subject && listedIntention?.owner_subject && listedIntention.owner_subject !== created.owner_subject) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.privacy_scope != null && listedIntention?.privacy_scope != null && listedIntention.privacy_scope !== created.privacy_scope) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.faith_scope != null && listedIntention?.faith_scope != null && listedIntention.faith_scope !== created.faith_scope) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.moderation_state != null && listedIntention?.moderation_state != null && listedIntention.moderation_state !== created.moderation_state) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        selectedIntention = rejectIntentionClosed(await client.getIntention(created.intention_id));
        if (created.intention_id && selectedIntention?.intention_id && selectedIntention.intention_id !== created.intention_id) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.owner_subject && selectedIntention?.owner_subject && selectedIntention.owner_subject !== created.owner_subject) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.privacy_scope != null && selectedIntention?.privacy_scope != null && selectedIntention.privacy_scope !== created.privacy_scope) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.faith_scope != null && selectedIntention?.faith_scope != null && selectedIntention.faith_scope !== created.faith_scope) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.moderation_state != null && selectedIntention?.moderation_state != null && selectedIntention.moderation_state !== created.moderation_state) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (selectedIntention?.intention_text && selectedIntention.intention_text !== text) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        route = 'intention';
        phase = 'success';
        status = 'Private intention saved. Not dispatched.';
      });
    },
    async openOpportunities() {
      return run(async () => {
        route = 'opportunities';
        const payload = await client.listOpportunities({workCategory});
        if (payload.volunteer_subjects_exposed || payload.accommodation_notes_exposed || payload.live_payment_executed || payload.ai_eligibility) {
          throw new Error('MyWorks app refused a public opportunity leak.');
        }
        opportunities = Array.isArray(payload.items) ? payload.items : [];
        if (opportunities.some((item) => item.volunteer_subjects_exposed || item.live_payment_executed)) {
          throw new Error('MyWorks app refused a public opportunity leak.');
        }
        route = 'opportunities';
        phase = opportunities.length ? 'success' : 'empty';
        status = opportunities.length
          ? 'Mercy opportunities. Signup is requested, not dispatched.'
          : 'No open mercy opportunity yet.';
      });
    },
    async openOpportunity(opportunityId) {
      return run(async () => {
        route = 'opportunity';
        const value = opportunityId == null
          ? String(selectedOpportunity?.opportunity_id || '').trim()
          : String(opportunityId || '').trim();
        if (!value) {
          selectedOpportunity = null;
          phase = 'empty';
          status = 'Choose a mercy opportunity first.';
          return;
        }
        selectedOpportunity = await client.getOpportunity(value);
        if (selectedOpportunity.dispatch) throw new Error('MyWorks app refused a dispatch promise.');
        if (selectedOpportunity.volunteer_subjects_exposed || selectedOpportunity.live_payment_executed || selectedOpportunity.ai_eligibility) {
          throw new Error('MyWorks app refused a public opportunity leak.');
        }
        route = 'opportunity';
        phase = selectedOpportunity?.opportunity_id ? 'success' : 'empty';
        status = selectedOpportunity?.opportunity_id
          ? 'Mercy opportunity. Signup is requested, not dispatched.'
          : 'Choose a mercy opportunity first.';
      });
    },
    async signupOpportunity(opportunityId) {
      return run(async () => {
        const created = await client.signupOpportunity({
          requestId: newRequestId('myw'),
          opportunityId
        });
        if (created.dispatch || created.live_email || created.served || created.human_confirmed) throw new Error('MyWorks app refused a dispatch promise.');
        if ((created.status && created.status !== 'REQUESTED') || (created.faith_scope && created.faith_scope !== 'CATHOLIC')) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.status === '') {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.faith_scope === '') {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (opportunityId && created.opportunity_id != null && created.opportunity_id !== opportunityId) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        const payload = await client.listOpportunities({workCategory});
        if (payload.dispatch || payload.live_email || payload.served || payload.human_confirmed) throw new Error('MyWorks app refused a dispatch promise.');
        if (payload.volunteer_subjects_exposed || payload.accommodation_notes_exposed || payload.live_payment_executed || payload.ai_eligibility) {
          throw new Error('MyWorks app refused a public opportunity leak.');
        }
        opportunities = Array.isArray(payload.items) ? payload.items : [];
        if (opportunities.some((item) => item?.dispatch || item?.live_email || item?.served || item?.human_confirmed)) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (opportunities.some((item) => item?.volunteer_subjects_exposed || item?.live_payment_executed)) {
          throw new Error('MyWorks app refused a public opportunity leak.');
        }
        selectedOpportunity = await client.getOpportunity(opportunityId);
        if (selectedOpportunity.dispatch || selectedOpportunity.live_email) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (opportunityId && selectedOpportunity?.opportunity_id && selectedOpportunity.opportunity_id !== opportunityId) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        selectedSignup = created.signup_id ? await client.getSignup(created.signup_id) : created;
        if (selectedSignup.dispatch || selectedSignup.live_email || selectedSignup.served || selectedSignup.human_confirmed) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if ((selectedSignup.status && selectedSignup.status !== 'REQUESTED') || (selectedSignup.faith_scope && selectedSignup.faith_scope !== 'CATHOLIC')) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (selectedSignup.status === '') {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (selectedSignup.faith_scope === '') {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.signup_id && selectedSignup?.signup_id && selectedSignup.signup_id !== created.signup_id) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (opportunityId && selectedSignup?.opportunity_id && selectedSignup.opportunity_id !== opportunityId) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.accommodation_note && selectedSignup?.accommodation_note && selectedSignup.accommodation_note !== created.accommodation_note) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.content_hash && selectedSignup?.content_hash && selectedSignup.content_hash !== created.content_hash) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.volunteer_subject && selectedSignup?.volunteer_subject && selectedSignup.volunteer_subject !== created.volunteer_subject) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.created_at != null && selectedSignup?.created_at != null && Number(selectedSignup.created_at) !== Number(created.created_at)) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.public_slug != null && selectedSignup?.public_slug != null && selectedSignup.public_slug !== created.public_slug) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.title != null && selectedSignup?.title != null && selectedSignup.title !== created.title) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.work_category != null && selectedSignup?.work_category != null && selectedSignup.work_category !== created.work_category) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.self != null && selectedSignup?.self != null && selectedSignup.self !== created.self) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.privacy_visibility != null && selectedSignup?.privacy_visibility != null && selectedSignup.privacy_visibility !== created.privacy_visibility) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.interest_only != null && selectedSignup?.interest_only != null && selectedSignup.interest_only !== created.interest_only) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.human_review_required != null && selectedSignup?.human_review_required != null && selectedSignup.human_review_required !== created.human_review_required) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.automatic_assignment != null && selectedSignup?.automatic_assignment != null && selectedSignup.automatic_assignment !== created.automatic_assignment) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.assignment_promised != null && selectedSignup?.assignment_promised != null && selectedSignup.assignment_promised !== created.assignment_promised) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.eligibility_decision_exposed != null && selectedSignup?.eligibility_decision_exposed != null && selectedSignup.eligibility_decision_exposed !== created.eligibility_decision_exposed) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.ai_eligibility_determination != null && selectedSignup?.ai_eligibility_determination != null && selectedSignup.ai_eligibility_determination !== created.ai_eligibility_determination) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.external_contact_sent != null && selectedSignup?.external_contact_sent != null && selectedSignup.external_contact_sent !== created.external_contact_sent) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.notification_sent != null && selectedSignup?.notification_sent != null && selectedSignup.notification_sent !== created.notification_sent) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.payment_required != null && selectedSignup?.payment_required != null && selectedSignup.payment_required !== created.payment_required) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.live_payment_executed != null && selectedSignup?.live_payment_executed != null && selectedSignup.live_payment_executed !== created.live_payment_executed) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.admin_authority != null && selectedSignup?.admin_authority != null && selectedSignup.admin_authority !== created.admin_authority) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.storefront_inferred != null && selectedSignup?.storefront_inferred != null && selectedSignup.storefront_inferred !== created.storefront_inferred) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        route = 'signup';
        phase = 'success';
        status = 'Volunteer signup requested. A human still reviews it.';
      });
    },
    async openSignup(signupId) {
      return run(async () => {
        route = 'signup';
        const value = signupId == null
          ? String(selectedSignup?.signup_id || '').trim()
          : String(signupId || '').trim();
        if (!value) {
          selectedSignup = null;
          phase = 'empty';
          status = 'Request volunteer signup first.';
          return;
        }
        selectedSignup = await client.getSignup(value);
        if (selectedSignup.dispatch || selectedSignup.served) throw new Error('MyWorks app refused a dispatch promise.');
        phase = selectedSignup?.signup_id ? 'success' : 'empty';
        status = selectedSignup?.status === 'CONFIRMED'
          ? 'Volunteer signup confirmed by a human. Not served. Not dispatched.'
          : selectedSignup?.status === 'CANCELLED'
            ? 'Volunteer signup cancelled. Not dispatched.'
            : selectedSignup?.signup_id
              ? 'Volunteer signup requested. A human still reviews it.'
              : 'Request volunteer signup first.';
      });
    },
    async confirmSignup(signupId) {
      return run(async () => {
        route = 'signup';
        const value = signupId == null
          ? String(selectedSignup?.signup_id || '').trim()
          : String(signupId || '').trim();
        if (!value) throw new Error('Request volunteer signup first.');
        const expectedOpportunityId = selectedSignup?.signup_id === value
          ? String(selectedSignup.opportunity_id || '').trim()
          : '';
        const confirmed = await client.confirmSignup({
          requestId: newRequestId('myw'),
          signupId: value
        });
        if (confirmed.dispatch || confirmed.live_email || confirmed.served) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        rejectConfirmedSignup(confirmed);
        if (confirmed.signup_id && confirmed.signup_id !== value) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (expectedOpportunityId && confirmed.opportunity_id && confirmed.opportunity_id !== expectedOpportunityId) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        selectedSignup = await client.getSignup(value);
        if (selectedSignup.dispatch || selectedSignup.live_email || selectedSignup.served) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        rejectConfirmedSignup(selectedSignup);
        if (selectedSignup?.signup_id && selectedSignup.signup_id !== value) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (expectedOpportunityId && selectedSignup?.opportunity_id && selectedSignup.opportunity_id !== expectedOpportunityId) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (confirmed.accommodation_note && selectedSignup?.accommodation_note && selectedSignup.accommodation_note !== confirmed.accommodation_note) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (confirmed.content_hash && selectedSignup?.content_hash && selectedSignup.content_hash !== confirmed.content_hash) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (confirmed.volunteer_subject && selectedSignup?.volunteer_subject && selectedSignup.volunteer_subject !== confirmed.volunteer_subject) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (confirmed.opportunity_id && selectedSignup?.opportunity_id && selectedSignup.opportunity_id !== confirmed.opportunity_id) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        route = 'signup';
        phase = 'success';
        status = selectedSignup.status === 'CONFIRMED'
          ? 'Volunteer signup confirmed by a human. Not served. Not dispatched.'
          : 'Volunteer signup requested. A human still reviews it.';
      });
    },
    async cancelSignup(signupId) {
      return run(async () => {
        route = 'signup';
        const value = signupId == null
          ? String(selectedSignup?.signup_id || '').trim()
          : String(signupId || '').trim();
        if (!value) throw new Error('Request volunteer signup first.');
        const expectedOpportunityId = selectedSignup?.signup_id === value
          ? String(selectedSignup.opportunity_id || '').trim()
          : '';
        const cancelled = await client.cancelSignup({
          requestId: newRequestId('myw'),
          signupId: value
        });
        if (cancelled.dispatch || cancelled.live_email || cancelled.served) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        rejectCancelledSignup(cancelled);
        if (cancelled.signup_id && cancelled.signup_id !== value) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (expectedOpportunityId && cancelled.opportunity_id && cancelled.opportunity_id !== expectedOpportunityId) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        selectedSignup = await client.getSignup(value);
        if (selectedSignup.dispatch || selectedSignup.live_email || selectedSignup.served) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        rejectCancelledSignup(selectedSignup);
        if (selectedSignup?.signup_id && selectedSignup.signup_id !== value) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (expectedOpportunityId && selectedSignup?.opportunity_id && selectedSignup.opportunity_id !== expectedOpportunityId) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (cancelled.accommodation_note && selectedSignup?.accommodation_note && selectedSignup.accommodation_note !== cancelled.accommodation_note) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (cancelled.content_hash && selectedSignup?.content_hash && selectedSignup.content_hash !== cancelled.content_hash) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (cancelled.volunteer_subject && selectedSignup?.volunteer_subject && selectedSignup.volunteer_subject !== cancelled.volunteer_subject) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (cancelled.opportunity_id && selectedSignup?.opportunity_id && selectedSignup.opportunity_id !== cancelled.opportunity_id) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        route = 'signup';
        phase = 'success';
        status = selectedSignup.status === 'CANCELLED'
          ? 'Volunteer signup cancelled. Not dispatched.'
          : 'Volunteer signup requested. A human still reviews it.';
      });
    },
    async openLearn() {
      return run(async () => {
        route = 'learn';
        const payload = await client.listLearn();
        learn = Array.isArray(payload.items) ? payload.items : [];
        const asked = await client.listQuestions();
        questions = Array.isArray(asked.items) ? asked.items : [];
        if (asked.autonomous_answer || asked.dispatch) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        route = 'learn';
        phase = learn.length || questions.length || questionText.trim() ? 'success' : 'empty';
        status = learn.length || questions.length
          ? 'Published educational resources. Theological questions stay under human review. No autonomous answer.'
          : 'No published resource yet. You can still submit a safeguarded question.';
      });
    },
    async openLearnDetail(resourceId) {
      return run(async () => {
        route = 'learn-detail';
        const value = resourceId == null
          ? String(selectedLearn?.resource_id || '').trim()
          : String(resourceId || '').trim();
        if (!value) {
          selectedLearn = null;
          phase = 'empty';
          status = 'Choose a published resource first.';
          return;
        }
        selectedLearn = await client.getLearn(value);
        if (selectedLearn.dispatch) throw new Error('MyWorks app refused a dispatch promise.');
        route = 'learn-detail';
        phase = selectedLearn?.resource_id ? 'success' : 'empty';
        status = selectedLearn?.resource_id
          ? 'Published educational resource. Not dispatched.'
          : 'Choose a published resource first.';
      });
    },
    async openTestimony(testimonyId) {
      return run(async () => {
        route = 'testimony';
        const value = testimonyId == null
          ? String(selectedTestimony?.testimony_id || '').trim()
          : String(testimonyId || '').trim();
        if (!value) {
          selectedTestimony = null;
          phase = 'empty';
          status = 'Choose a published testimony first.';
          return;
        }
        selectedTestimony = await client.getTestimony(value);
        if (selectedTestimony.dispatch) throw new Error('MyWorks app refused a dispatch promise.');
        route = 'testimony';
        phase = selectedTestimony?.testimony_id ? 'success' : 'empty';
        status = selectedTestimony?.testimony_id
          ? (selectedTestimony.withdrawn
            ? 'Testimony withdrawn for this account. Not dispatched.'
            : 'Published lay testimony. Not dispatched.')
          : 'Choose a published testimony first.';
      });
    },
    async withdrawTestimony(testimonyId) {
      return run(async () => {
        route = 'testimony';
        const value = testimonyId == null
          ? String(selectedTestimony?.testimony_id || '').trim()
          : String(testimonyId || '').trim();
        if (!value) throw new Error('Choose a published testimony first.');
        const withdrawn = await client.withdrawTestimony({
          requestId: newRequestId('myw'),
          testimonyId: value
        });
        if (withdrawn.dispatch || withdrawn.live_email || withdrawn.published || withdrawn.withdrawn !== true) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (withdrawn.testimony_id && withdrawn.testimony_id !== value) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        selectedTestimony = await client.getTestimony(value);
        if (selectedTestimony.dispatch || selectedTestimony.live_email || selectedTestimony.published || selectedTestimony.withdrawn !== true) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (selectedTestimony?.testimony_id && selectedTestimony.testimony_id !== value) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (withdrawn.public_slug && selectedTestimony?.public_slug && selectedTestimony.public_slug !== withdrawn.public_slug) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (withdrawn.title && selectedTestimony?.title && selectedTestimony.title !== withdrawn.title) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (withdrawn.speaker_role && selectedTestimony?.speaker_role && selectedTestimony.speaker_role !== withdrawn.speaker_role) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (withdrawn.media_ref && selectedTestimony?.media_ref && selectedTestimony.media_ref !== withdrawn.media_ref) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (withdrawn.subject_tags != null && selectedTestimony?.subject_tags != null && JSON.stringify(selectedTestimony.subject_tags) !== JSON.stringify(withdrawn.subject_tags)) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        const payload = await client.searchTestimonies(String(testimonyQuery || '').trim() || 'mercy');
        if (payload.dispatch || payload.live_email) throw new Error('MyWorks app refused a dispatch promise.');
        testimonies = Array.isArray(payload.items) ? payload.items : [];
        if (testimonies.some((item) => item?.dispatch || item?.live_email)) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        const listedTestimony = testimonies.find((item) => item?.testimony_id === value);
        if (listedTestimony?.withdrawn != null && listedTestimony.withdrawn !== true) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (listedTestimony?.published === true) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (listedTestimony?.published === '') {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (withdrawn.public_slug && listedTestimony?.public_slug && listedTestimony.public_slug !== withdrawn.public_slug) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (withdrawn.title && listedTestimony?.title && listedTestimony.title !== withdrawn.title) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (withdrawn.speaker_role && listedTestimony?.speaker_role && listedTestimony.speaker_role !== withdrawn.speaker_role) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (withdrawn.media_ref && listedTestimony?.media_ref && listedTestimony.media_ref !== withdrawn.media_ref) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        route = 'testimony';
        phase = 'success';
        status = 'Testimony withdrawn for this account. Not dispatched.';
      });
    },
    async archiveTestimony(testimonyId) {
      return run(async () => {
        route = 'archive';
        const value = testimonyId == null
          ? String(selectedTestimony?.testimony_id || '').trim()
          : String(testimonyId || '').trim();
        if (!value) throw new Error('Choose a published testimony first.');
        const archived = await client.archiveTestimony({
          requestId: newRequestId('myw'),
          testimonyId: value
        });
        if (archived.dispatch || archived.live_email || archived.published || archived.preserve_for_future === false) {
          throw new Error('MyWorks app refused a published archive.');
        }
        if (archived.preserve_for_future === '') {
          throw new Error('MyWorks app refused a published archive.');
        }
        if (archived.consented_archive !== true) {
          throw new Error('MyWorks app refused an archive without consent.');
        }
        if (archived.testimony_id && archived.testimony_id !== value) {
          throw new Error('MyWorks app refused a published archive.');
        }
        selectedTestimony = await client.getTestimony(value);
        if (selectedTestimony.dispatch || selectedTestimony.live_email || selectedTestimony.preserve_for_future === false) {
          throw new Error('MyWorks app refused a published archive.');
        }
        if (selectedTestimony.preserve_for_future === '') {
          throw new Error('MyWorks app refused a published archive.');
        }
        if (selectedTestimony.consented_archive !== true || selectedTestimony.archived !== true) {
          throw new Error('MyWorks app refused an archive without consent.');
        }
        if (selectedTestimony?.testimony_id && selectedTestimony.testimony_id !== value) {
          throw new Error('MyWorks app refused a published archive.');
        }
        const listed = await client.listArchives();
        if (listed.dispatch || listed.live_email || listed.published || listed.preserve_for_future === false) {
          throw new Error('MyWorks app refused a published archive.');
        }
        if (listed.preserve_for_future === '') {
          throw new Error('MyWorks app refused a published archive.');
        }
        if (listed.consented_archive !== true) {
          throw new Error('MyWorks app refused an archive without consent.');
        }
        archives = Array.isArray(listed.items) ? listed.items : [];
        if (archives.some((item) => item?.dispatch || item?.live_email || item?.published || item?.preserve_for_future === false)) {
          throw new Error('MyWorks app refused a published archive.');
        }
        if (archives.some((item) => item?.preserve_for_future === '')) {
          throw new Error('MyWorks app refused a published archive.');
        }
        if (archives.some((item) => item?.consented_archive !== true)) {
          throw new Error('MyWorks app refused an archive without consent.');
        }
        const listedArchive = archives.find((item) => item?.archive_id === archived.archive_id);
        if (value && listedArchive?.testimony_id && listedArchive.testimony_id !== value) {
          throw new Error('MyWorks app refused a published archive.');
        }
        if (archived.public_slug && listedArchive?.public_slug && listedArchive.public_slug !== archived.public_slug) {
          throw new Error('MyWorks app refused a published archive.');
        }
        if (archived.title && listedArchive?.title && listedArchive.title !== archived.title) {
          throw new Error('MyWorks app refused a published archive.');
        }
        if (archived.speaker_role && listedArchive?.speaker_role && listedArchive.speaker_role !== archived.speaker_role) {
          throw new Error('MyWorks app refused a published archive.');
        }
        if (archived.media_ref && listedArchive?.media_ref && listedArchive.media_ref !== archived.media_ref) {
          throw new Error('MyWorks app refused a published archive.');
        }
        if (archived.subject_tags != null && listedArchive?.subject_tags != null && JSON.stringify(listedArchive.subject_tags) !== JSON.stringify(archived.subject_tags)) {
          throw new Error('MyWorks app refused a published archive.');
        }
        selectedArchive = await client.getArchive(archived.archive_id);
        if (selectedArchive.dispatch || selectedArchive.live_email || selectedArchive.published || selectedArchive.preserve_for_future === false) {
          throw new Error('MyWorks app refused a published archive.');
        }
        if (selectedArchive.preserve_for_future === '') {
          throw new Error('MyWorks app refused a published archive.');
        }
        if (selectedArchive.consented_archive !== true) {
          throw new Error('MyWorks app refused an archive without consent.');
        }
        if (archived.archive_id && selectedArchive?.archive_id && selectedArchive.archive_id !== archived.archive_id) {
          throw new Error('MyWorks app refused a published archive.');
        }
        if (archived.public_slug && selectedArchive?.public_slug && selectedArchive.public_slug !== archived.public_slug) {
          throw new Error('MyWorks app refused a published archive.');
        }
        if (archived.title && selectedArchive?.title && selectedArchive.title !== archived.title) {
          throw new Error('MyWorks app refused a published archive.');
        }
        if (archived.speaker_role && selectedArchive?.speaker_role && selectedArchive.speaker_role !== archived.speaker_role) {
          throw new Error('MyWorks app refused a published archive.');
        }
        if (archived.media_ref && selectedArchive?.media_ref && selectedArchive.media_ref !== archived.media_ref) {
          throw new Error('MyWorks app refused a published archive.');
        }
        if (archived.subject_tags != null && selectedArchive?.subject_tags != null && JSON.stringify(selectedArchive.subject_tags) !== JSON.stringify(archived.subject_tags)) {
          throw new Error('MyWorks app refused a published archive.');
        }
        if (value && selectedArchive?.testimony_id && selectedArchive.testimony_id !== value) {
          throw new Error('MyWorks app refused a published archive.');
        }
        route = 'archive';
        phase = 'success';
        status = 'Consented archive copy. Preserve for future generations. Not dispatched.';
      });
    },
    async openArchives() {
      return run(async () => {
        route = 'archives';
        const listed = await client.listArchives();
        archives = Array.isArray(listed.items) ? listed.items : [];
        if (listed.dispatch || listed.live_email || listed.published) {
          throw new Error('MyWorks app refused a published archive.');
        }
        phase = archives.length ? 'success' : 'empty';
        status = archives.length
          ? 'Consented archive copies. Preserve for future generations. Not dispatched.'
          : 'No consented archive copy yet.';
      });
    },
    async openArchive(archiveId) {
      return run(async () => {
        route = 'archive';
        const value = archiveId == null
          ? String(selectedArchive?.archive_id || '').trim()
          : String(archiveId || '').trim();
        if (!value) {
          selectedArchive = null;
          phase = 'empty';
          status = 'Archive a published testimony first.';
          return;
        }
        selectedArchive = await client.getArchive(value);
        if (selectedArchive.dispatch || selectedArchive.published) {
          throw new Error('MyWorks app refused a published archive.');
        }
        route = 'archive';
        phase = selectedArchive?.archive_id ? 'success' : 'empty';
        status = selectedArchive?.archive_id
          ? 'Consented archive copy. Preserve for future generations. Not dispatched.'
          : 'Archive a published testimony first.';
      });
    },
    async openEvents() {
      return run(async () => {
        route = 'events';
        const listed = await client.listEvents();
        events = Array.isArray(listed.items) ? listed.items : [];
        if (listed.dispatch || listed.live_email) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        phase = events.length ? 'success' : 'empty';
        status = events.length
          ? 'Published parish activities and ministry announcements. Not dispatched.'
          : 'No published parish activity or ministry announcement yet.';
      });
    },
    async openEvent(eventId) {
      return run(async () => {
        route = 'event';
        const value = eventId == null
          ? String(selectedEvent?.event_id || '').trim()
          : String(eventId || '').trim();
        if (!value) {
          selectedEvent = null;
          phase = 'empty';
          status = 'Choose a published parish activity first.';
          return;
        }
        selectedEvent = await client.getEvent(value);
        if (selectedEvent.dispatch || selectedEvent.live_email) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        route = 'event';
        phase = selectedEvent?.event_id ? 'success' : 'empty';
        status = selectedEvent?.event_id
          ? 'Published parish activity. Not dispatched. No live email.'
          : 'Choose a published parish activity first.';
      });
    },
    async subscribeEvent(eventId) {
      return run(async () => {
        route = 'event';
        const value = eventId == null
          ? String(selectedEvent?.event_id || '').trim()
          : String(eventId || '').trim();
        if (!value) throw new Error('Choose a published parish activity first.');
        const subscribed = await client.subscribeEvent({
          requestId: newRequestId('myw'),
          eventId: value
        });
        if (subscribed.dispatch || subscribed.live_email || subscribed.subscribed === false) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (subscribed.subscribed === '') {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (subscribed.post_type && subscribed.post_type !== 'EVENT' && subscribed.post_type !== 'ANNOUNCEMENT') {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (subscribed.post_type === '') {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (subscribed.event_id && subscribed.event_id !== value) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (subscribed.post_id && subscribed.post_id !== value) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        selectedEvent = await client.getEvent(value);
        if (selectedEvent.dispatch || selectedEvent.live_email || selectedEvent.subscribed === false) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (selectedEvent.subscribed === '') {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (selectedEvent.post_type && selectedEvent.post_type !== 'EVENT' && selectedEvent.post_type !== 'ANNOUNCEMENT') {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (selectedEvent.post_type === '') {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (selectedEvent?.event_id && selectedEvent.event_id !== value) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (selectedEvent?.post_id && selectedEvent.post_id !== value) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (subscribed.title && selectedEvent?.title && selectedEvent.title !== subscribed.title) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (subscribed.body && selectedEvent?.body && selectedEvent.body !== subscribed.body) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (subscribed.event_date && selectedEvent?.event_date && selectedEvent.event_date !== subscribed.event_date) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (subscribed.start_minute != null && selectedEvent?.start_minute != null && Number(selectedEvent.start_minute) !== Number(subscribed.start_minute)) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (subscribed.post_type && selectedEvent?.post_type && selectedEvent.post_type !== subscribed.post_type) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        route = 'event';
        phase = 'success';
        status = selectedEvent.subscribed
          ? 'Subscribed in-app. No live email. Not dispatched.'
          : 'Published parish activity. Not dispatched. No live email.';
      });
    },
    async unsubscribeEvent(eventId) {
      return run(async () => {
        route = 'event';
        const value = eventId == null
          ? String(selectedEvent?.event_id || '').trim()
          : String(eventId || '').trim();
        if (!value) throw new Error('Choose a published parish activity first.');
        const unsubscribed = await client.unsubscribeEvent({
          requestId: newRequestId('myw'),
          eventId: value
        });
        if (unsubscribed.dispatch || unsubscribed.live_email || unsubscribed.subscribed === true) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (unsubscribed.subscribed === '') {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (unsubscribed.post_type && unsubscribed.post_type !== 'EVENT' && unsubscribed.post_type !== 'ANNOUNCEMENT') {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (unsubscribed.post_type === '') {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (unsubscribed.event_id && unsubscribed.event_id !== value) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (unsubscribed.post_id && unsubscribed.post_id !== value) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        selectedEvent = await client.getEvent(value);
        if (selectedEvent.dispatch || selectedEvent.live_email || selectedEvent.subscribed === true) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (selectedEvent.subscribed === '') {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (selectedEvent.post_type && selectedEvent.post_type !== 'EVENT' && selectedEvent.post_type !== 'ANNOUNCEMENT') {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (selectedEvent.post_type === '') {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (selectedEvent?.event_id && selectedEvent.event_id !== value) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (selectedEvent?.post_id && selectedEvent.post_id !== value) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (unsubscribed.title && selectedEvent?.title && selectedEvent.title !== unsubscribed.title) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (unsubscribed.body && selectedEvent?.body && selectedEvent.body !== unsubscribed.body) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (unsubscribed.event_date && selectedEvent?.event_date && selectedEvent.event_date !== unsubscribed.event_date) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (unsubscribed.start_minute != null && selectedEvent?.start_minute != null && Number(selectedEvent.start_minute) !== Number(unsubscribed.start_minute)) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (unsubscribed.post_type && selectedEvent?.post_type && selectedEvent.post_type !== unsubscribed.post_type) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        route = 'event';
        phase = 'success';
        status = 'Unsubscribed in-app. No live email. Not dispatched.';
      });
    },
    async openSettings() {
      return run(async () => {
        route = 'settings';
        settings = await client.getSettings();
        profile = settings;
        if (settings.dispatch || settings.live_email || settings.hebrew_yiddish_approved || settings.clergy_profile_inferred || settings.shopping_grant) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (settings.privacy_level && settings.privacy_level !== 'PRIVATE') {
          throw new Error('MyWorks app refused a public lay profile.');
        }
        if (settings.privacy_level === '') {
          throw new Error('MyWorks app refused a public lay profile.');
        }
        route = 'settings';
        phase = settings?.profile_id ? 'success' : 'empty';
        status = settings?.profile_id
          ? `Language ${settings.preferred_language || 'en'}. Profile stays PRIVATE. Hebrew and Yiddish stay unapproved. Clergy grant is separate.`
          : 'Create a lay profile first.';
      });
    },
    async saveSettings() {
      return run(async () => {
        route = 'settings';
        const saved = await client.saveSettings({
          requestId: newRequestId('myw'),
          preferredLanguage: 'en',
          privacyLevel: 'PRIVATE',
          largeText: true,
          highContrast: true,
          reduceMotion: true
        });
        if (saved.live_email || saved.dispatch || saved.hebrew_yiddish_approved || saved.pwa_installed || saved.clergy_profile_inferred || saved.shopping_grant || saved.privacy_level !== 'PRIVATE') {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        rejectLaySettings(saved);
        assertSettingsSaveClosed(saved);
        settings = await client.getSettings();
        profile = settings;
        if (settings.dispatch || settings.live_email || settings.hebrew_yiddish_approved || settings.pwa_installed || settings.clergy_profile_inferred || settings.shopping_grant) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (settings.privacy_level && settings.privacy_level !== 'PRIVATE') {
          throw new Error('MyWorks app refused a public lay profile.');
        }
        if (settings.privacy_level === '') {
          throw new Error('MyWorks app refused a public lay profile.');
        }
        rejectLaySettings(settings);
        assertSettingsSaveClosed(settings);
        if (saved.profile_id && settings?.profile_id && settings.profile_id !== saved.profile_id) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (saved.account_subject && settings?.account_subject && settings.account_subject !== saved.account_subject) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (saved.display_name && settings?.display_name && settings.display_name !== saved.display_name) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (saved.content_version != null && settings?.content_version != null && Number(settings.content_version) !== Number(saved.content_version)) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (saved.created_at != null && settings?.created_at != null && Number(settings.created_at) !== Number(saved.created_at)) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (saved.updated_at != null && settings?.updated_at != null && Number(settings.updated_at) !== Number(saved.updated_at)) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (saved.storefront_inferred != null && settings?.storefront_inferred != null && settings.storefront_inferred !== saved.storefront_inferred) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        route = 'settings';
        const kept = Boolean(settings?.profile_id);
        phase = kept ? 'success' : 'empty';
        status = kept
          ? `Language ${settings.preferred_language || 'en'} saved. Profile stays PRIVATE. Large text on. High contrast on. Reduce motion on. Dual entry is never skipped. No live WCAG. No live email.`
          : 'Create a lay profile first.';
      });
    },
    async openDonate() {
      return run(async () => {
        route = 'donate';
        const listed = await client.listCharityIntents();
        charityIntents = Array.isArray(listed.items) ? listed.items : [];
        if (listed.charged || listed.live_email || listed.dispatch) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        phase = charityIntents.length ? 'success' : 'empty';
        status = charityIntents.length
          ? 'Uncharged Offertory charity handoff. No payment instrument is stored here.'
          : 'No uncharged Offertory charity handoff is recorded yet.';
      });
    },
    async submitCharityIntent() {
      return run(async () => {
        route = 'donation';
        const sentAmount = 100;
        const created = rejectCharityHandoff(await client.createCharityIntent({requestId: newRequestId('myw')}));
        if (created.amount_cents != null && Number(created.amount_cents) !== sentAmount) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        const listed = rejectCharityHandoff(await client.listCharityIntents());
        charityIntents = Array.isArray(listed.items) ? listed.items : [];
        charityIntents.forEach((item) => rejectCharityHandoff(item));
        const charityId = created.charity_id || created.intent_id;
        const listedCharity = charityIntents.find((item) => (item?.charity_id || item?.intent_id) === charityId);
        if (listedCharity?.amount_cents != null && Number(listedCharity.amount_cents) !== sentAmount) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.parish_id && listedCharity?.parish_id && listedCharity.parish_id !== created.parish_id) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.fund_id && listedCharity?.fund_id && listedCharity.fund_id !== created.fund_id) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.donor_reference && listedCharity?.donor_reference && listedCharity.donor_reference !== created.donor_reference) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        selectedCharity = rejectCharityHandoff(await client.getCharityIntent(charityId));
        const loadedCharityId = selectedCharity?.charity_id || selectedCharity?.intent_id;
        if (charityId && loadedCharityId && loadedCharityId !== charityId) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.charity_id && selectedCharity?.charity_id && selectedCharity.charity_id !== created.charity_id) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.intent_id && selectedCharity?.intent_id && selectedCharity.intent_id !== created.intent_id) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.parish_id && selectedCharity?.parish_id && selectedCharity.parish_id !== created.parish_id) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.fund_id && selectedCharity?.fund_id && selectedCharity.fund_id !== created.fund_id) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.donor_reference && selectedCharity?.donor_reference && selectedCharity.donor_reference !== created.donor_reference) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (selectedCharity?.amount_cents != null && Number(selectedCharity.amount_cents) !== sentAmount) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        route = 'donation';
        phase = 'success';
        status = 'Uncharged Offertory charity handoff recorded. No payment instrument is stored here.';
      });
    },
    async openCharityIntent(charityId) {
      return run(async () => {
        route = 'donation';
        const value = charityId == null
          ? String(selectedCharity?.charity_id || selectedCharity?.intent_id || '').trim()
          : String(charityId || '').trim();
        if (!value) {
          selectedCharity = null;
          phase = 'empty';
          status = 'Record an uncharged charity handoff first.';
          return;
        }
        selectedCharity = await client.getCharityIntent(value);
        if (selectedCharity.charged || selectedCharity.live_email || selectedCharity.dispatch) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        route = 'donation';
        phase = selectedCharity?.charity_id || selectedCharity?.intent_id ? 'success' : 'empty';
        status = selectedCharity?.charity_id || selectedCharity?.intent_id
          ? 'Uncharged Offertory charity handoff. No payment instrument is stored here.'
          : 'Record an uncharged charity handoff first.';
      });
    },
    async submitQuestion() {
      return run(async () => {
        const text = String(questionText || '').trim();
        if (!text) throw new Error('Write a question before submitting.');
        route = 'question';
        const created = await client.createQuestion({
          requestId: newRequestId('myw'),
          questionText: text
        });
        if (created.autonomous_answer || created.dispatch || created.live_email || !created.human_review) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        rejectQuestionShape(created, {review: 'SUBMITTED', delivered: false});
        if (created.question_text && created.question_text !== text) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        questionText = '';
        const listed = await client.listQuestions();
        if (listed.autonomous_answer || listed.dispatch || listed.live_email || !listed.human_review) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        rejectQuestionShape(listed);
        questions = Array.isArray(listed.items) ? listed.items : [];
        if (questions.some((item) => item?.autonomous_answer || item?.dispatch || item?.live_email || !item?.human_review)) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        const createdId = created.question_id || created.intention_id;
        questions.forEach((item) => {
          const matches = item?.question_id === createdId || item?.intention_id === createdId;
          rejectQuestionShape(item, matches ? {review: 'SUBMITTED', delivered: false} : {});
        });
        const listedQuestion = questions.find((item) => item?.question_id === createdId || item?.intention_id === createdId);
        if (listedQuestion?.question_text && listedQuestion.question_text !== text) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.created_at != null && listedQuestion?.created_at != null && Number(listedQuestion.created_at) !== Number(created.created_at)) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        selectedQuestion = await client.getQuestion(createdId);
        if (selectedQuestion.autonomous_answer || selectedQuestion.dispatch || selectedQuestion.live_email || !selectedQuestion.human_review) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        rejectQuestionShape(selectedQuestion, {review: 'SUBMITTED', delivered: false});
        const loadedQuestionId = selectedQuestion?.question_id || selectedQuestion?.intention_id;
        if (createdId && loadedQuestionId && loadedQuestionId !== createdId) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.question_id && selectedQuestion?.question_id && selectedQuestion.question_id !== created.question_id) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (created.intention_id && selectedQuestion?.intention_id && selectedQuestion.intention_id !== created.intention_id) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (selectedQuestion?.question_text && selectedQuestion.question_text !== text) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        route = 'question';
        phase = 'success';
        status = 'Theological question queued for human review. No autonomous answer.';
      });
    },
    async openQuestion(questionId) {
      return run(async () => {
        route = 'question';
        const value = questionId == null
          ? String(selectedQuestion?.question_id || selectedQuestion?.intention_id || '').trim()
          : String(questionId || '').trim();
        if (!value) {
          selectedQuestion = null;
          phase = 'empty';
          status = 'Submit a safeguarded theological question first.';
          return;
        }
        selectedQuestion = await client.getQuestion(value);
        if (selectedQuestion.autonomous_answer || selectedQuestion.dispatch) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        route = 'question';
        phase = selectedQuestion?.question_id || selectedQuestion?.intention_id ? 'success' : 'empty';
        status = selectedQuestion?.review_state === 'DELIVERED'
          ? 'Human safety review delivered. No autonomous answer.'
          : selectedQuestion?.question_id || selectedQuestion?.intention_id
            ? 'Theological question queued for human review. No autonomous answer.'
            : 'Submit a safeguarded theological question first.';
      });
    },
    async reviewQuestion(questionId) {
      return run(async () => {
        route = 'question';
        const value = questionId == null
          ? String(selectedQuestion?.question_id || selectedQuestion?.intention_id || '').trim()
          : String(questionId || '').trim();
        if (!value) throw new Error('Submit a safeguarded theological question first.');
        const priorText = selectedQuestion?.question_id === value || selectedQuestion?.intention_id === value
          ? selectedQuestion?.question_text
          : undefined;
        const reviewed = await client.reviewQuestion({
          requestId: newRequestId('myw'),
          questionId: value
        });
        if (reviewed.autonomous_answer || reviewed.dispatch || reviewed.live_email || !reviewed.human_review) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        rejectQuestionShape(reviewed, {review: 'DELIVERED', delivered: true});
        if (reviewed.question_id && reviewed.question_id !== value) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (reviewed.intention_id && reviewed.intention_id !== value) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (priorText && reviewed.question_text && reviewed.question_text !== priorText) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        selectedQuestion = await client.getQuestion(value);
        if (selectedQuestion.autonomous_answer || selectedQuestion.dispatch || selectedQuestion.live_email || !selectedQuestion.human_review) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        rejectQuestionShape(selectedQuestion, {review: 'DELIVERED', delivered: true});
        if (selectedQuestion?.question_id && selectedQuestion.question_id !== value) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (selectedQuestion?.intention_id && selectedQuestion.intention_id !== value) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (priorText && selectedQuestion?.question_text && selectedQuestion.question_text !== priorText) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (reviewed.question_text && selectedQuestion?.question_text && selectedQuestion.question_text !== reviewed.question_text) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (reviewed.created_at != null && selectedQuestion?.created_at != null && Number(selectedQuestion.created_at) !== Number(reviewed.created_at)) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        route = 'question';
        phase = 'success';
        status = 'Human safety review delivered. No autonomous answer.';
      });
    },
    async refuseClergyProfile() {
      return run(async () => {
        route = 'settings';
        await client.refuseClergyProfile({requestId: newRequestId('myw')});
      });
    },
    async refuseWebsiteOpportunities() {
      return run(async () => {
        route = 'opportunities';
        await client.refuseWebsiteOpportunities();
      });
    },
    async openMyworksAdmin() {
      return run(async () => {
        route = 'admin-myworks';
        adminMyworks = await client.getMyworksAdmin();
        if (adminMyworks.module_admin_grant || adminMyworks.dispatch || adminMyworks.live_email) {
          throw new Error('MyWorks app refused a module-administrator grant.');
        }
        adminMyworks = {
          ...adminMyworks,
          verification: Array.isArray(adminMyworks.verification) ? adminMyworks.verification : [],
          duty: Array.isArray(adminMyworks.duty) ? adminMyworks.duty : [],
          routing: Array.isArray(adminMyworks.routing) ? adminMyworks.routing : [],
          review: Array.isArray(adminMyworks.review) ? adminMyworks.review : [],
          module_admin_grant: false,
          dispatch: false,
          live_email: false
        };
        const poisoned = ['verification', 'duty', 'routing', 'review'].some((key) => (
          adminMyworks[key].some((item) => item?.dispatch || item?.live_email || item?.module_admin_grant)
        ));
        if (poisoned) throw new Error('MyWorks app refused a module-administrator grant.');
        const hasWork = adminMyworks.verification.length
          || adminMyworks.duty.length
          || adminMyworks.routing.length
          || adminMyworks.review.length;
        phase = hasWork ? 'success' : 'empty';
        status = 'MyWorks admin overlay. Verification, duty, and routing stay human. Dispatch stays refused.';
      });
    },
    async openAdminVerification(rowId) {
      return inspectAdminRow({
        routeName: 'admin-verification',
        listName: 'verification',
        idKey: 'verification_id',
        id: rowId,
        assign(value) { selectedAdminVerification = value; },
        emptyStatus: 'Choose a verification row first. Dispatch stays refused.',
        presentStatus: 'Verification row. Dispatch stays refused. Live email stays off.'
      });
    },
    async openAdminDuty(rowId) {
      return inspectAdminRow({
        routeName: 'admin-duty',
        listName: 'duty',
        idKey: 'duty_id',
        id: rowId,
        assign(value) { selectedAdminDuty = value; },
        emptyStatus: 'Choose a duty row first. Dispatch stays refused.',
        presentStatus: 'Duty row. Dispatch stays refused. Live email stays off.'
      });
    },
    async openAdminMyworksRouting(rowId) {
      return inspectAdminRow({
        routeName: 'admin-myworks-routing',
        listName: 'routing',
        idKey: 'routing_id',
        id: rowId,
        assign(value) { selectedAdminRouting = value; },
        emptyStatus: 'Choose an admin routing row first. Dispatch stays refused.',
        presentStatus: 'Admin routing row. Dispatch stays refused. Live email stays off.'
      });
    },
    async openAdminReview(rowId) {
      return inspectAdminRow({
        routeName: 'admin-review',
        listName: 'review',
        idKey: 'review_id',
        id: rowId,
        assign(value) { selectedAdminReview = value; },
        emptyStatus: 'Choose a review row first. Dispatch stays refused.',
        presentStatus: 'Review row. Dispatch stays refused. Live email stays off.'
      });
    },
    async refuseMyworksAdmin() {
      return run(async () => {
        route = 'admin-myworks';
        await client.refuseMyworksAdmin({requestId: newRequestId('myw')});
      });
    },
    ...attachWebsiteSurfaceShell({
      run,
      client,
      apply(opened) {
        route = opened.route;
        const next = applyWebsiteSurfaceOpened(opened, websiteSurfaces);
        if (next) {
          phase = next.phase;
          status = next.status;
        }
      }
    }),
    ...attachNativeUxShell({
      run,
      client,
      apply(opened) {
        route = opened.route;
        const next = applyNativeUxOpened(opened, nativeUx);
        if (next) {
          phase = next.phase;
          status = next.status;
        }
      }
    }),
    async refreshProfile() {
      return run(async () => {
        const loaded = await client.me();
        if (loaded.storefront_inferred || loaded.dispatch) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (loaded.privacy_level && loaded.privacy_level !== 'PRIVATE') {
          throw new Error('MyWorks app refused a public lay profile.');
        }
        if (loaded.privacy_level === '') {
          throw new Error('MyWorks app refused a public lay profile.');
        }
        if (loaded.profile_id && typeof client.getProfile === 'function') {
          profile = await client.getProfile(loaded.profile_id);
          if (profile.storefront_inferred || profile.dispatch) {
            throw new Error('MyWorks app refused a dispatch promise.');
          }
          if (profile.privacy_level && profile.privacy_level !== 'PRIVATE') {
            throw new Error('MyWorks app refused a public lay profile.');
          }
          if (profile.privacy_level === '') {
            throw new Error('MyWorks app refused a public lay profile.');
          }
        } else {
          profile = loaded;
        }
        route = profile.profile_id ? 'profile' : 'home';
        phase = profile.profile_id ? 'success' : 'empty';
        status = profile.profile_id
          ? 'Lay Catholic profile. Priest routing stays human. No dispatch.'
          : 'Lay Catholic profile reloaded. Priest routing stays human.';
      });
    },
    async openProfile(profileId) {
      return run(async () => {
        route = 'profile';
        const value = profileId == null
          ? String(profile?.profile_id || '').trim()
          : String(profileId || '').trim();
        if (!value) {
          profile = null;
          phase = 'empty';
          status = 'Create a lay profile first.';
          return;
        }
        profile = await client.getProfile(value);
        if (profile.storefront_inferred || profile.dispatch) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (profile.privacy_level && profile.privacy_level !== 'PRIVATE') {
          throw new Error('MyWorks app refused a public lay profile.');
        }
        if (profile.privacy_level === '') {
          throw new Error('MyWorks app refused a public lay profile.');
        }
        route = 'profile';
        phase = profile?.profile_id ? 'success' : 'empty';
        status = profile?.profile_id
          ? 'Lay Catholic profile. Priest routing stays human. No dispatch.'
          : 'Create a lay profile first.';
      });
    },
    async openInterviews() {
      return run(async () => {
        route = 'interviews';
        const listed = await client.listInterviews();
        interviews = Array.isArray(listed.items) ? listed.items : [];
        if (listed.dispatch || listed.live_email || listed.published) {
          throw new Error('MyWorks app refused a published interview.');
        }
        phase = interviews.length ? 'success' : 'empty';
        status = interviews.length
          ? 'Consented biographical interview drafts. Unpublished. Not dispatched.'
          : 'No consented interview draft yet.';
      });
    },
    async submitInterview() {
      return run(async () => {
        route = 'interview';
        const created = await client.createInterview({
          requestId: newRequestId('myw')
        });
        if (created.dispatch || created.live_email || created.published || created.contributor_approved || created.draft === false) {
          throw new Error('MyWorks app refused a published interview.');
        }
        if (created.draft === '') {
          throw new Error('MyWorks app refused a published interview.');
        }
        if (created.consent_recorded !== true) {
          throw new Error('MyWorks app refused an interview without consent.');
        }
        if (created.biographical === false || (created.status && created.status !== 'DRAFT')) {
          throw new Error('MyWorks app refused a published interview.');
        }
        if (created.status === '') {
          throw new Error('MyWorks app refused a published interview.');
        }
        if (created.biographical === '') {
          throw new Error('MyWorks app refused a published interview.');
        }
        const listed = await client.listInterviews();
        if (listed.dispatch || listed.live_email || listed.published || listed.contributor_approved || listed.draft === false || listed.consent_recorded === false) {
          throw new Error(listed.consent_recorded === false
            ? 'MyWorks app refused an interview without consent.'
            : 'MyWorks app refused a published interview.');
        }
        if (listed.draft === '') {
          throw new Error('MyWorks app refused a published interview.');
        }
        if (listed.consent_recorded === '') {
          throw new Error('MyWorks app refused an interview without consent.');
        }
        interviews = Array.isArray(listed.items) ? listed.items : [];
        if (interviews.some((item) => item?.dispatch || item?.live_email || item?.published || item?.contributor_approved || item?.draft === false)) {
          throw new Error('MyWorks app refused a published interview.');
        }
        if (interviews.some((item) => item?.draft === '')) {
          throw new Error('MyWorks app refused a published interview.');
        }
        if (interviews.some((item) => item?.consent_recorded !== true)) {
          throw new Error('MyWorks app refused an interview without consent.');
        }
        if (interviews.some((item) => item?.biographical === false || (item?.status && item.status !== 'DRAFT'))) {
          throw new Error('MyWorks app refused a published interview.');
        }
        if (interviews.some((item) => item?.status === '')) {
          throw new Error('MyWorks app refused a published interview.');
        }
        if (interviews.some((item) => item?.biographical === '')) {
          throw new Error('MyWorks app refused a published interview.');
        }
        const listedInterview = interviews.find((item) => item?.interview_id === created.interview_id);
        if (created.created_at != null && listedInterview?.created_at != null && Number(listedInterview.created_at) !== Number(created.created_at)) {
          throw new Error('MyWorks app refused a published interview.');
        }
        selectedInterview = await client.getInterview(created.interview_id);
        if (selectedInterview.dispatch || selectedInterview.live_email || selectedInterview.published || selectedInterview.contributor_approved || selectedInterview.draft === false) {
          throw new Error('MyWorks app refused a published interview.');
        }
        if (selectedInterview.draft === '') {
          throw new Error('MyWorks app refused a published interview.');
        }
        if (selectedInterview.consent_recorded !== true) {
          throw new Error('MyWorks app refused an interview without consent.');
        }
        if (selectedInterview.biographical === false || (selectedInterview.status && selectedInterview.status !== 'DRAFT')) {
          throw new Error('MyWorks app refused a published interview.');
        }
        if (selectedInterview.status === '') {
          throw new Error('MyWorks app refused a published interview.');
        }
        if (selectedInterview.biographical === '') {
          throw new Error('MyWorks app refused a published interview.');
        }
        if (created.interview_id && selectedInterview?.interview_id && selectedInterview.interview_id !== created.interview_id) {
          throw new Error('MyWorks app refused a published interview.');
        }
        if (created.created_at != null && selectedInterview?.created_at != null && Number(selectedInterview.created_at) !== Number(created.created_at)) {
          throw new Error('MyWorks app refused a published interview.');
        }
        route = 'interview';
        phase = 'success';
        status = 'Consented biographical interview draft. Unpublished. Not dispatched.';
      });
    },
    async openInterview(interviewId) {
      return run(async () => {
        route = 'interview';
        const value = interviewId == null
          ? String(selectedInterview?.interview_id || '').trim()
          : String(interviewId || '').trim();
        if (!value) {
          selectedInterview = null;
          phase = 'empty';
          status = 'Consent to a private interview draft first.';
          return;
        }
        selectedInterview = await client.getInterview(value);
        if (selectedInterview.dispatch || selectedInterview.published) {
          throw new Error('MyWorks app refused a published interview.');
        }
        route = 'interview';
        phase = selectedInterview?.interview_id ? 'success' : 'empty';
        status = selectedInterview?.interview_id
          ? 'Consented biographical interview draft. Unpublished. Not dispatched.'
          : 'Consent to a private interview draft first.';
      });
    },
    async refreshHome() {
      return run(async () => {
        route = 'home';
        profile = await client.me();
        if (profile.storefront_inferred || profile.dispatch) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (profile.privacy_level && profile.privacy_level !== 'PRIVATE') {
          throw new Error('MyWorks app refused a public lay profile.');
        }
        if (profile.privacy_level === '') {
          throw new Error('MyWorks app refused a public lay profile.');
        }
        const listed = await client.listRequests();
        requests = Array.isArray(listed.items) ? listed.items : [];
        if (typeof client.listOpportunities === 'function') {
          const payload = await client.listOpportunities({workCategory: ''});
          if (payload.volunteer_subjects_exposed || payload.accommodation_notes_exposed || payload.live_payment_executed || payload.ai_eligibility || payload.dispatch) {
            throw new Error('MyWorks app refused a public opportunity leak.');
          }
          opportunities = Array.isArray(payload.items) ? payload.items : [];
          if (opportunities.some((item) => item.volunteer_subjects_exposed || item.live_payment_executed || item.dispatch)) {
            throw new Error('MyWorks app refused a public opportunity leak.');
          }
        }
        if (typeof client.listLearn === 'function') {
          const payload = await client.listLearn();
          if (payload.dispatch || payload.autonomous_answer) {
            throw new Error('MyWorks app refused a dispatch promise.');
          }
          learn = Array.isArray(payload.items) ? payload.items : [];
          if (learn.some((item) => item.dispatch)) throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (typeof client.listEvents === 'function') {
          const payload = await client.listEvents();
          if (payload.dispatch || payload.live_email) {
            throw new Error('MyWorks app refused a dispatch promise.');
          }
          events = Array.isArray(payload.items) ? payload.items : [];
          if (events.some((item) => item.dispatch || item.live_email)) {
            throw new Error('MyWorks app refused a dispatch promise.');
          }
        }
        if (typeof client.listChurches === 'function') {
          const payload = await client.listChurches({city, region, country});
          if (payload.dispatch || payload.live_email) {
            throw new Error('MyWorks app refused a dispatch promise.');
          }
          churches = Array.isArray(payload.items) ? payload.items : [];
          if (churches.some((item) => item.dispatch || item.live_email)) {
            throw new Error('MyWorks app refused a dispatch promise.');
          }
        }
        if (typeof client.searchTestimonies === 'function') {
          const query = String(testimonyQuery || '').trim() || 'mercy';
          const payload = await client.searchTestimonies(query);
          if (payload.dispatch || payload.live_email) {
            throw new Error('MyWorks app refused a dispatch promise.');
          }
          testimonies = Array.isArray(payload.items) ? payload.items : [];
          if (testimonies.some((item) => item.dispatch || item.live_email)) {
            throw new Error('MyWorks app refused a dispatch promise.');
          }
        }
        route = 'home';
        phase = 'success';
        status = 'Lay Catholic profile. Priest routing stays human. No dispatch.';
      });
    },
    openHome() {
      route = 'home';
      phase = profile ? 'success' : 'empty';
      return view();
    }
  };
}
