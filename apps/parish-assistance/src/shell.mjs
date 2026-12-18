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
  DELEGATION_AUTHORITY_BASES,
  DELEGATION_RELATIONSHIPS
} from './delegation-policy.mjs';

export function createParishAssistanceShell({session, client} = {}) {
  if (!session || !client) throw new Error('Parish assistance session and client are required');
  let route = session.getSession() ? 'home' : 'sign-in';
  let phase = 'empty';
  let displayName = session.getSession()?.display_name || '';
  let categories = [];
  let categoryId = '';
  let selectedCategory = null;
  let notes = '';
  let requests = [];
  let queue = {open_requests: [], proposed_assignments: [], accepted_assignments: []};
  let routing = {items: [], automatic_assignment: false, live_routing_enabled: false};
  let returnRoute = 'home';
  let appointmentMode = 'IN_PERSON';
  let selected = null;
  let accessibilityFacts = [];
  let selectedFact = null;
  let accommodation = null;
  let triage = null;
  let appointment = null;
  let referral = null;
  let accessibleMedia = null;
  let selectedNotice = null;
  let selectedStatusEvent = null;
  let selectedAssignment = null;
  let preferences = null;
  let adminSchedule = null;
  let adminConfig = null;
  let selectedRoutingItem = null;
  let selectedScheduleSlot = null;
  let selectedScheduleConflict = null;
  let selectedScheduleBooking = null;
  let selectedCategoryVersion = null;
  let selectedRoleEligibility = null;
  let delegationRelationship = 'FAMILY';
  let delegationAuthority = 'DIRECT_PERMISSION';
  let websiteSurfaces = createWebsiteSurfaceState();
  let nativeUx = createNativeUxState();
  let error = null;
  let status = APP_NOTICE;

  function queueHasWork(value = queue) {
    return Boolean(
      value?.open_requests?.length
      || value?.proposed_assignments?.length
      || value?.accepted_assignments?.length
    );
  }

  function assertQueueClosed(queuePayload) {
    if (queuePayload?.live_email || queuePayload?.emergency || queuePayload?.aid_promised || queuePayload?.in_service) {
      throw new Error('Parish assistance app refused live email.');
    }
    const rows = [
      ...(Array.isArray(queuePayload?.open_requests) ? queuePayload.open_requests : []),
      ...(Array.isArray(queuePayload?.proposed_assignments) ? queuePayload.proposed_assignments : []),
      ...(Array.isArray(queuePayload?.accepted_assignments) ? queuePayload.accepted_assignments : [])
    ];
    if (rows.some((item) => item?.live_email || item?.emergency || item?.in_service || item?.full_notes || item?.aid_promised || item?.restricted_notes === false || item?.notes_redacted === false)) {
      throw new Error('Parish assistance app refused live email.');
    }
    if (rows.some((item) => item?.restricted_notes === '')) {
      throw new Error('Parish assistance app refused live email.');
    }
    if (rows.some((item) => item?.notes_redacted === '')) {
      throw new Error('Parish assistance app refused live email.');
    }
    return queuePayload;
  }

  function assertAppointmentClosed(row) {
    if (row?.live_email || row?.aid_promised || row?.emergency) {
      throw new Error('Parish assistance app refused live email.');
    }
    return row;
  }

  function rejectAssignmentShape(row, expected = {}) {
    if (row?.faith_scope && row.faith_scope !== 'CATHOLIC') {
      throw new Error('Parish assistance app refused live email.');
    }
    if (expected.state && row?.state && row.state !== expected.state) {
      throw new Error('Parish assistance app refused live email.');
    }
    if (expected.phase && row?.assignment_phase && row.assignment_phase !== expected.phase) {
      throw new Error('Parish assistance app refused live email.');
    }
    if (expected.scheduler === false && row?.scheduler_active === true) {
      throw new Error('Parish assistance app refused live email.');
    }
    if (expected.scheduler === true && row?.scheduler_active === false) {
      throw new Error('Parish assistance app refused live email.');
    }
    if (row?.scheduler_active === '') {
      throw new Error('Parish assistance app refused live email.');
    }
    return row;
  }

  function rejectAppointmentState(row, expected, contactMode) {
    if (row?.state && row.state !== expected) {
      throw new Error('Parish assistance app refused live email.');
    }
    if (row?.faith_scope && row.faith_scope !== 'CATHOLIC') {
      throw new Error('Parish assistance app refused live email.');
    }
    if (row?.timezone && row.timezone !== 'America/New_York') {
      throw new Error('Parish assistance app refused live email.');
    }
    if (contactMode && row?.contact_mode && row.contact_mode !== contactMode) {
      throw new Error('Parish assistance app refused live email.');
    }
    return row;
  }

  function rejectRecordedStatus(row, expected) {
    if ((row?.status && row.status !== expected) || row?.autonomous === true || (row?.faith_scope && row.faith_scope !== 'CATHOLIC')) {
      throw new Error('Parish assistance app refused automated aid.');
    }
    if (row?.autonomous === '') {
      throw new Error('Parish assistance app refused automated aid.');
    }
    return row;
  }

  function rejectReferralConsent(row) {
    if (row?.consent_version && row.consent_version !== 'local-v1') {
      throw new Error('Parish assistance app refused automated aid.');
    }
    return row;
  }

  function rejectAccommodationWrite(row) {
    if (row?.availability_promised || row?.live_email || (row?.status && row.status !== 'SUBMITTED') || (row?.preferred_contact && row.preferred_contact !== 'in-app') || (row?.faith_scope && row.faith_scope !== 'CATHOLIC')) {
      throw new Error('Parish assistance app refused an availability promise.');
    }
    if (row?.consent_version && row.consent_version !== 'local-v1') {
      throw new Error('Parish assistance app refused an availability promise.');
    }
    return row;
  }

  function rejectParishPreferences(row) {
    if (row?.language && row.language !== 'en') {
      throw new Error('Parish assistance app refused live email.');
    }
    if (row?.other_parish) {
      throw new Error('Parish assistance app refused live email.');
    }
    if (row?.large_text === false || row?.high_contrast === false || row?.reduce_motion === false) {
      throw new Error('Parish assistance app refused live email.');
    }
    if (row?.large_text === '') {
      throw new Error('Parish assistance app refused live email.');
    }
    if (row?.high_contrast === '') {
      throw new Error('Parish assistance app refused live email.');
    }
    if (row?.reduce_motion === '') {
      throw new Error('Parish assistance app refused live email.');
    }
    return row;
  }

  function rejectTriageSubmit(row) {
    if (row?.aid_promised || row?.emergency || row?.live_email || (row?.status && row.status !== 'SUBMITTED') || (row?.safe_contact_preference && row.safe_contact_preference !== 'in-app') || (row?.risk_screen && row.risk_screen !== 'CLEAR') || (row?.faith_scope && row.faith_scope !== 'CATHOLIC')) {
      throw new Error('Parish assistance app refused automated aid.');
    }
    return row;
  }

  function assertRequestListClosed(mine) {
    if (mine?.live_email || mine?.emergency || mine?.aid_promised) {
      throw new Error('Parish assistance app refused live email.');
    }
    const items = Array.isArray(mine?.items) ? mine.items : [];
    if (items.some((item) => item?.live_email || item?.emergency || item?.aid_promised || item?.status === 'IN_SERVICE')) {
      throw new Error('Parish assistance app refused live email.');
    }
    return mine;
  }

  function assertRequestClosed(record) {
    if (record?.live_email || record?.emergency || record?.aid_promised) {
      throw new Error('Parish assistance app refused live email.');
    }
    if (record?.status === 'IN_SERVICE') {
      throw new Error('Parish assistance app refused IN_SERVICE.');
    }
    if (record?.public_directory) {
      throw new Error('Parish assistance app refused a public directory.');
    }
    const notices = record?.notices || [];
    if (notices.some((item) => item.live_email || item.delivery_state === 'SENT')) {
      throw new Error('Parish assistance app refused live email.');
    }
  }

  function assertAdminScheduleClosed(record) {
    if (record?.book || record?.full_notes || record?.live_email || record?.emergency || record?.module_admin_grant) {
      throw new Error('Parish assistance app refused live scheduler notes.');
    }
  }

  function assertAdminConfigClosed(record) {
    if (record?.production_active || record?.module_admin_grant || record?.live_email || record?.emergency) {
      throw new Error('Parish assistance app refused a module-administrator grant.');
    }
  }

  function emptyLabel() {
    switch (route) {
      case 'sign-in': return 'Sign in to request help or open the minister queue.';
      case 'home': return 'No assistance request yet.';
      case 'request': return 'Describe the request before submitting.';
      case 'category': return 'Choose an assistance category first.';
      case 'queue': return 'No open requests, proposed assignments, or accepted work.';
      case 'routing': return 'No fail-closed routing proposals yet.';
      case 'routing-item': return 'Choose a routing proposal first.';
      case 'schedule-slot': return 'Choose a scheduler slot first. Full notes stay hidden.';
      case 'schedule-conflict': return 'Choose a scheduler conflict first. Full notes stay hidden.';
      case 'schedule-booking': return 'Choose a scheduler booking first. Live booking stays refused.';
      case 'category-version': return 'Choose a category version first. Production stays inactive.';
      case 'role-eligibility': return 'Choose a role eligibility row first. Module admin stays ungranted.';
      case 'notices': return selected?.request_id ? 'No queued notices yet.' : 'Choose a request first.';
      case 'appointment': return 'Choose an appointment first.';
      case 'accessibility': return 'No accessibility fact is published yet.';
      case 'accessibility-fact': return 'Choose an accessibility fact first.';
      case 'media': return 'Choose published captioned media first.';
      case 'notice': return 'Choose a queued notice first.';
      case 'status-event': return 'Choose a status event first.';
      case 'assignment': return 'Choose an assignment first.';
      case 'accommodation': return 'Submit an accommodation request first.';
      case 'triage': return 'Submit a need for human triage. No aid promised.';
      case 'referral': return 'Create a human referral first.';
      case 'settings': return 'Sign in to load notification preferences. Email stays queued.';
      case 'request-detail': return selected?.request_id ? 'No public directory for this request.' : 'Choose a request first.';
      case 'admin-schedule': return 'No scheduler availability is published. Full notes stay hidden.';
      case 'admin-config': return 'No production category version is active. Module admin stays ungranted.';
      default: return WEBSITE_SURFACE_EMPTY[route] || NATIVE_UX_EMPTY[route] || 'Nothing to show yet.';
    }
  }

  function clearPrivateState() {
    displayName = '';
    categories = [];
    categoryId = '';
    notes = '';
    requests = [];
    queue = {open_requests: [], proposed_assignments: [], accepted_assignments: []};
    routing = {items: [], automatic_assignment: false, live_routing_enabled: false};
    returnRoute = 'home';
    appointmentMode = 'IN_PERSON';
    selected = null;
    accessibilityFacts = [];
    selectedFact = null;
    accommodation = null;
    triage = null;
    appointment = null;
    referral = null;
    accessibleMedia = null;
    selectedNotice = null;
    selectedStatusEvent = null;
    selectedAssignment = null;
    selectedCategory = null;
    preferences = null;
    adminSchedule = null;
    adminConfig = null;
    selectedRoutingItem = null;
    selectedScheduleSlot = null;
    selectedScheduleConflict = null;
    selectedScheduleBooking = null;
    selectedCategoryVersion = null;
    selectedRoleEligibility = null;
    delegationRelationship = 'FAMILY';
    delegationAuthority = 'DIRECT_PERMISSION';
    websiteSurfaces = createWebsiteSurfaceState();
    nativeUx = createNativeUxState();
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
    if (route !== 'sign-in' && !session.getSession()) expireToSignIn();
    return {
      app: 'parish-assistance',
      route,
      phase,
      displayName,
      categories,
      categoryId,
      selectedCategory,
      notes,
      requests,
      queue,
      routing,
      returnRoute,
      appointmentMode,
      contactModes: ['IN_PERSON', 'PHONE', 'VIDEO'],
      selected,
      accessibilityFacts,
      selectedFact,
      accommodation,
      triage,
      appointment,
      referral,
      accessibleMedia,
      selectedNotice,
      selectedStatusEvent,
      selectedAssignment,
      preferences,
      adminSchedule,
      adminConfig,
      selectedRoutingItem,
      selectedScheduleSlot,
      selectedScheduleConflict,
      selectedScheduleBooking,
      selectedCategoryVersion,
      selectedRoleEligibility,
      public_directory: false,
      delegationRelationship,
      delegationAuthority,
      delegationRelationships: DELEGATION_RELATIONSHIPS,
      delegationAuthorityBases: DELEGATION_AUTHORITY_BASES,
      ...websiteSurfaces,
      ...nativeUxView(nativeUx),
      emptyLabel: emptyLabel(),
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

  async function inspectLoaded({routeName, list, id, idKeys, assign, assertClosed, present, presentStatus, emptyStatus}) {
    return run(async () => {
      route = routeName;
      await Promise.resolve();
      const value = String(id || '').trim();
      const keys = Array.isArray(idKeys) ? idKeys : [idKeys];
      const found = value
        ? (list || []).find((item) => keys.some((key) => item && String(item[key] || '') === value)) || null
        : null;
      if (!found) {
        assign(null);
        phase = 'empty';
        status = emptyStatus;
        return;
      }
      assertClosed(found);
      assign(present(found));
      phase = 'success';
      status = presentStatus;
    });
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
    setDelegationRelationship(value) {
      if (!DELEGATION_RELATIONSHIPS.some((item) => item.value === value)) {
        throw new Error('Delegation relationship is not available.');
      }
      delegationRelationship = value;
      return view();
    },
    setDelegationAuthority(value) {
      if (!DELEGATION_AUTHORITY_BASES.some((item) => item.value === value)) {
        throw new Error('Delegation authority is not available.');
      }
      delegationAuthority = value;
      return view();
    },
    setAppointmentMode(value) {
      if (value !== 'IN_PERSON' && value !== 'PHONE' && value !== 'VIDEO') {
        throw new Error('Contact mode is invalid.');
      }
      appointmentMode = value;
      return view();
    },
    async signIn() {
      return run(async () => {
        session.signIn({displayName});
        const payload = await client.listCategories();
        categories = Array.isArray(payload.items) ? payload.items : [];
        categoryId = categories[0]?.category_id || '';
        if (typeof client.listMine === 'function') {
          const mine = await client.listMine();
          requests = Array.isArray(mine.items) ? mine.items : [];
        }
        if (typeof client.listAccessibility === 'function') {
          const facts = await client.listAccessibility();
          if (facts?.availability_promised || facts?.aid_promised) {
            throw new Error('Parish assistance app refused an availability promise.');
          }
          accessibilityFacts = Array.isArray(facts?.items) ? facts.items : [];
          if (accessibilityFacts.some((item) => item?.availability_promised || item?.aid_promised)) {
            throw new Error('Parish assistance app refused an availability promise.');
          }
        }
        route = 'home';
        phase = categories.length || requests.length || accessibilityFacts.length ? 'success' : 'empty';
        status = 'Local session stub. This is not 911. Notices stay queued.';
      }, {allowUnsigned: true});
    },
    signOut() {
      session.signOut();
      clearPrivateState();
      route = 'sign-in';
      phase = 'empty';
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
    async openCategory(categoryIdValue) {
      return run(async () => {
        route = 'category';
        const value = categoryIdValue == null
          ? String(selectedCategory?.category_id || categoryId || '').trim()
          : String(categoryIdValue || '').trim();
        if (!value) {
          selectedCategory = null;
          phase = 'empty';
          status = 'Choose an assistance category first.';
          return;
        }
        selectedCategory = await client.getCategory(value);
        if (selectedCategory.emergency || selectedCategory.aid_promised) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        categoryId = selectedCategory.category_id || categoryId;
        route = 'category';
        phase = selectedCategory?.category_id ? 'success' : 'empty';
        status = selectedCategory?.category_id
          ? 'Assistance category. Human intake only. Not 911.'
          : 'Choose an assistance category first.';
      });
    },
    async submitRequest() {
      return run(async () => {
        const text = String(notes || '').trim();
        if (!text) throw new Error('Describe the request before submitting.');
        if (!categoryId) throw new Error('Choose a category.');
        const created = await client.createRequest({
          requestId: newRequestId('pas'),
          categoryId,
          summary: text
        });
        if (created.live_email || created.emergency || created.aid_promised || (created.status && created.status !== 'SUBMITTED') || created.for_self === false) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.status === '') {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.category_id && created.category_id !== categoryId) {
          throw new Error('Parish assistance app refused live email.');
        }
        const sentSummary = text.normalize('NFKC').replace(/\s+/g, ' ');
        if (created.summary && created.summary !== sentSummary) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.faith_scope && created.faith_scope !== 'CATHOLIC') {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.faith_scope === '') {
          throw new Error('Parish assistance app refused live email.');
        }
        notes = '';
        const mine = assertRequestListClosed(await client.listMine());
        requests = Array.isArray(mine.items) ? mine.items : [];
        const listed = requests.find((item) => item.request_id === created.request_id);
        if (listed?.status && listed.status !== 'SUBMITTED') {
          throw new Error('Parish assistance app refused live email.');
        }
        if (listed?.status === '') {
          throw new Error('Parish assistance app refused live email.');
        }
        if (listed?.category_id && listed.category_id !== categoryId) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (listed?.summary && listed.summary !== sentSummary) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.requester_subject && listed?.requester_subject && listed.requester_subject !== created.requester_subject) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.for_self != null && listed?.for_self != null && listed.for_self !== created.for_self) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (listed?.faith_scope && listed.faith_scope !== 'CATHOLIC') {
          throw new Error('Parish assistance app refused live email.');
        }
        if (listed?.faith_scope === '') {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.authority_note && listed?.authority_note && listed.authority_note !== created.authority_note) {
          throw new Error('Parish assistance app refused live email.');
        }
        returnRoute = 'home';
        route = 'request-detail';
        selected = await client.getRequest(created.request_id || requests[0]?.request_id);
        assertRequestClosed(selected);
        if ((selected?.status && selected.status !== 'SUBMITTED') || selected?.for_self === false) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (selected?.status === '') {
          throw new Error('Parish assistance app refused live email.');
        }
        if (selected?.category_id && selected.category_id !== categoryId) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (selected?.summary && selected.summary !== sentSummary) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (selected?.faith_scope && selected.faith_scope !== 'CATHOLIC') {
          throw new Error('Parish assistance app refused live email.');
        }
        if (selected?.faith_scope === '') {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.request_id && selected?.request_id && selected.request_id !== created.request_id) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.requester_subject && selected?.requester_subject && selected.requester_subject !== created.requester_subject) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.authority_note && selected?.authority_note && selected.authority_note !== created.authority_note) {
          throw new Error('Parish assistance app refused live email.');
        }
        selected = {...selected, public_directory: false, live_email: false};
        phase = selected?.request_id ? 'success' : 'empty';
        status = 'Submitted for a human minister. Track this request here. Not emergency dispatch.';
      });
    },
    async submitOnBehalf() {
      return run(async () => {
        const text = String(notes || '').trim();
        if (!text) throw new Error('Describe the request before submitting.');
        if (!categoryId) throw new Error('Choose a category.');
        const created = await client.createRequest({
          requestId: newRequestId('pas'),
          categoryId,
          summary: text,
          forSelf: false,
          authorityNote: `${delegationRelationship} with ${delegationAuthority}. Requesting for another person with their consent. No live email. Not dispatched.`
        });
        if (created.live_email || created.emergency || created.aid_promised || (created.status && created.status !== 'SUBMITTED') || created.for_self === true) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.status === '') {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.category_id && created.category_id !== categoryId) {
          throw new Error('Parish assistance app refused live email.');
        }
        const sentSummary = text.normalize('NFKC').replace(/\s+/g, ' ');
        if (created.summary && created.summary !== sentSummary) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.faith_scope && created.faith_scope !== 'CATHOLIC') {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.faith_scope === '') {
          throw new Error('Parish assistance app refused live email.');
        }
        const sentAuthority = `${delegationRelationship} with ${delegationAuthority}. Requesting for another person with their consent. No live email. Not dispatched.`;
        if (created.authority_note && created.authority_note !== sentAuthority) {
          throw new Error('Parish assistance app refused live email.');
        }
        notes = '';
        const mine = assertRequestListClosed(await client.listMine());
        requests = Array.isArray(mine.items) ? mine.items : [];
        const listed = requests.find((item) => item.request_id === created.request_id);
        if (listed?.status && listed.status !== 'SUBMITTED') {
          throw new Error('Parish assistance app refused live email.');
        }
        if (listed?.status === '') {
          throw new Error('Parish assistance app refused live email.');
        }
        if (listed?.category_id && listed.category_id !== categoryId) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (listed?.summary && listed.summary !== sentSummary) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (listed?.faith_scope && listed.faith_scope !== 'CATHOLIC') {
          throw new Error('Parish assistance app refused live email.');
        }
        if (listed?.faith_scope === '') {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.requester_subject && listed?.requester_subject && listed.requester_subject !== created.requester_subject) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.for_self != null && listed?.for_self != null && listed.for_self !== created.for_self) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (listed?.authority_note && listed.authority_note !== sentAuthority) {
          throw new Error('Parish assistance app refused live email.');
        }
        returnRoute = 'home';
        route = 'request-detail';
        selected = await client.getRequest(created.request_id || requests[0]?.request_id);
        assertRequestClosed(selected);
        if ((selected?.status && selected.status !== 'SUBMITTED') || selected?.for_self === true) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (selected?.status === '') {
          throw new Error('Parish assistance app refused live email.');
        }
        if (selected?.category_id && selected.category_id !== categoryId) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (selected?.summary && selected.summary !== sentSummary) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (selected?.faith_scope && selected.faith_scope !== 'CATHOLIC') {
          throw new Error('Parish assistance app refused live email.');
        }
        if (selected?.faith_scope === '') {
          throw new Error('Parish assistance app refused live email.');
        }
        if (selected?.authority_note && selected.authority_note !== sentAuthority) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.request_id && selected?.request_id && selected.request_id !== created.request_id) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.requester_subject && selected?.requester_subject && selected.requester_subject !== created.requester_subject) {
          throw new Error('Parish assistance app refused live email.');
        }
        selected = {...selected, public_directory: false, live_email: false};
        phase = selected?.request_id ? 'success' : 'empty';
        status = 'Submitted on behalf of another person. Track this request here. Notices stay queued.';
      });
    },
    async cancelRequest(assistanceRequestId) {
      return run(async () => {
        const recorded = await client.recordStatus({
          requestId: newRequestId('pas'),
          assistanceRequestId,
          toStatus: 'CANCELLED',
          note: 'Requester cancelled before assignment. No availability promise.'
        });
        if (recorded.live_email || recorded.emergency || recorded.aid_promised || (recorded.to_status && recorded.to_status !== 'CANCELLED')) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (recorded.to_status === '') {
          throw new Error('Parish assistance app refused live email.');
        }
        if (recorded.faith_scope && recorded.faith_scope !== 'CATHOLIC') {
          throw new Error('Parish assistance app refused live email.');
        }
        if (recorded.faith_scope === '') {
          throw new Error('Parish assistance app refused live email.');
        }
        if (recorded.from_status && !['SUBMITTED', 'ASSIGNED', 'SCHEDULED'].includes(recorded.from_status)) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (recorded.from_status === '') {
          throw new Error('Parish assistance app refused live email.');
        }
        if (recorded.request_id && recorded.request_id !== assistanceRequestId) {
          throw new Error('Parish assistance app refused live email.');
        }
        const sentCancelNote = 'Requester cancelled before assignment. No availability promise.';
        if (recorded.note && recorded.note !== sentCancelNote) {
          throw new Error('Parish assistance app refused live email.');
        }
        const mine = assertRequestListClosed(await client.listMine());
        requests = Array.isArray(mine.items) ? mine.items : [];
        const listed = requests.find((item) => item?.request_id === assistanceRequestId);
        if (recorded.created_at != null && listed?.created_at != null && Number(listed.created_at) !== Number(recorded.created_at)) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (recorded.category_id != null && listed?.category_id != null && listed.category_id !== recorded.category_id) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (recorded.requester_subject != null && listed?.requester_subject != null && listed.requester_subject !== recorded.requester_subject) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (recorded.for_self != null && listed?.for_self != null && listed.for_self !== recorded.for_self) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (recorded.summary != null && listed?.summary != null && listed.summary !== recorded.summary) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (recorded.authority_note && listed?.authority_note && listed.authority_note !== recorded.authority_note) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (recorded.privacy_level != null && listed?.privacy_level != null && listed.privacy_level !== recorded.privacy_level) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (recorded.status != null && listed?.status != null && listed.status !== recorded.status) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (recorded.faith_scope && listed?.faith_scope && listed.faith_scope !== recorded.faith_scope) {
          throw new Error('Parish assistance app refused live email.');
        }
        selected = await client.getRequest(assistanceRequestId);
        assertRequestClosed(selected);
        if (selected?.request_id && selected.request_id !== assistanceRequestId) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (recorded.created_at != null && selected?.created_at != null && Number(selected.created_at) !== Number(recorded.created_at)) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (recorded.category_id != null && selected?.category_id != null && selected.category_id !== recorded.category_id) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (recorded.requester_subject != null && selected?.requester_subject != null && selected.requester_subject !== recorded.requester_subject) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (recorded.for_self != null && selected?.for_self != null && selected.for_self !== recorded.for_self) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (recorded.summary != null && selected?.summary != null && selected.summary !== recorded.summary) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (recorded.authority_note && selected?.authority_note && selected.authority_note !== recorded.authority_note) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (recorded.privacy_level != null && selected?.privacy_level != null && selected.privacy_level !== recorded.privacy_level) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (recorded.status != null && selected?.status != null && selected.status !== recorded.status) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (recorded.faith_scope && selected?.faith_scope && selected.faith_scope !== recorded.faith_scope) {
          throw new Error('Parish assistance app refused live email.');
        }
        selected = {...selected, public_directory: false, live_email: false};
        const cancelledEvent = [...(selected.status_events || [])].reverse().find((item) => item.to_status === 'CANCELLED');
        if (recorded.event_id && cancelledEvent?.event_id && cancelledEvent.event_id !== recorded.event_id) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        if (recorded.note && cancelledEvent?.note && cancelledEvent.note !== recorded.note) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        if (recorded.actor_subject && cancelledEvent?.actor_subject && cancelledEvent.actor_subject !== recorded.actor_subject) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        if (recorded.from_status && cancelledEvent?.from_status && cancelledEvent.from_status !== recorded.from_status) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        const eventId = String(recorded.event_id || cancelledEvent?.event_id || '').trim();
        if (eventId && typeof client.getStatusEvent === 'function') {
          selectedStatusEvent = await client.getStatusEvent(eventId);
          if (selectedStatusEvent.live_email || selectedStatusEvent.emergency || selectedStatusEvent.aid_promised || (selectedStatusEvent.to_status && selectedStatusEvent.to_status !== 'CANCELLED')) {
            throw new Error('Parish assistance app refused automated aid.');
          }
          if (selectedStatusEvent.to_status === '') {
            throw new Error('Parish assistance app refused automated aid.');
          }
          if (selectedStatusEvent.faith_scope && selectedStatusEvent.faith_scope !== 'CATHOLIC') {
            throw new Error('Parish assistance app refused automated aid.');
          }
          if (selectedStatusEvent.faith_scope === '') {
            throw new Error('Parish assistance app refused automated aid.');
          }
          if (selectedStatusEvent.from_status && !['SUBMITTED', 'ASSIGNED', 'SCHEDULED'].includes(selectedStatusEvent.from_status)) {
            throw new Error('Parish assistance app refused automated aid.');
          }
          if (selectedStatusEvent.from_status === '') {
            throw new Error('Parish assistance app refused automated aid.');
          }
          if (selectedStatusEvent.request_id && selectedStatusEvent.request_id !== assistanceRequestId) {
            throw new Error('Parish assistance app refused automated aid.');
          }
          if (selectedStatusEvent.note && selectedStatusEvent.note !== sentCancelNote) {
            throw new Error('Parish assistance app refused automated aid.');
          }
          if (recorded.event_id && selectedStatusEvent.event_id && selectedStatusEvent.event_id !== recorded.event_id) {
            throw new Error('Parish assistance app refused automated aid.');
          }
          if (recorded.actor_subject && selectedStatusEvent?.actor_subject && selectedStatusEvent.actor_subject !== recorded.actor_subject) {
            throw new Error('Parish assistance app refused automated aid.');
          }
          if (recorded.from_status && selectedStatusEvent?.from_status && selectedStatusEvent.from_status !== recorded.from_status) {
            throw new Error('Parish assistance app refused automated aid.');
          }
          route = 'status-event';
        } else {
          route = 'request-detail';
        }
        phase = selected?.request_id ? 'success' : 'empty';
        status = 'Request cancelled. Notices stay queued. No live email.';
      });
    },
    async correctContact(assistanceRequestId) {
      return run(async () => {
        const value = assistanceRequestId == null
          ? String(selected?.request_id || '').trim()
          : String(assistanceRequestId || '').trim();
        if (!value) throw new Error('Open a request first.');
        const corrected = await client.correctContact({
          requestId: newRequestId('pas'),
          assistanceRequestId: value
        });
        if (corrected.live_email || corrected.aid_promised || corrected.emergency || (corrected.preferred_contact && corrected.preferred_contact !== 'IN_APP') || corrected.contact_corrected === false) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (corrected.contact_corrected === '') {
          throw new Error('Parish assistance app refused live email.');
        }
        if (corrected.request_id && corrected.request_id !== value) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (corrected.faith_scope && corrected.faith_scope !== 'CATHOLIC') {
          throw new Error('Parish assistance app refused live email.');
        }
        selected = await client.getRequest(value);
        assertRequestClosed(selected);
        if ((selected?.preferred_contact && selected.preferred_contact !== 'IN_APP') || selected?.contact_corrected === false) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (selected?.contact_corrected === '') {
          throw new Error('Parish assistance app refused live email.');
        }
        if (selected?.request_id && selected.request_id !== value) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (selected?.faith_scope && selected.faith_scope !== 'CATHOLIC') {
          throw new Error('Parish assistance app refused live email.');
        }
        if (corrected.summary && selected?.summary && selected.summary !== corrected.summary) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (corrected.category_id && selected?.category_id && selected.category_id !== corrected.category_id) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (corrected.requester_subject && selected?.requester_subject && selected.requester_subject !== corrected.requester_subject) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (corrected.authority_note && selected?.authority_note && selected.authority_note !== corrected.authority_note) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (corrected.for_self != null && selected?.for_self != null && selected.for_self !== corrected.for_self) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (corrected.created_at != null && selected?.created_at != null && Number(selected.created_at) !== Number(corrected.created_at)) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (corrected.updated_at != null && selected?.updated_at != null && Number(selected.updated_at) !== Number(corrected.updated_at)) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (corrected.status && selected?.status && selected.status !== corrected.status) {
          throw new Error('Parish assistance app refused live email.');
        }
        selected = {...selected, public_directory: false, live_email: false};
        route = 'request-detail';
        phase = selected?.request_id ? 'success' : 'empty';
        status = 'Contact corrected in-app. No live email.';
      });
    },
    async openMine() {
      return run(async () => {
        const mine = await client.listMine();
        requests = Array.isArray(mine.items) ? mine.items : [];
        route = 'home';
        phase = requests.length ? 'success' : 'empty';
        status = requests.length
          ? 'Your assistance requests. Notices stay queued.'
          : 'No assistance request yet.';
      });
    },
    async openMinisterQueue() {
      return run(async () => {
        route = 'queue';
        returnRoute = 'queue';
        queue = await client.ministerQueue();
        if (!Array.isArray(queue.accepted_assignments)) queue.accepted_assignments = [];
        phase = queueHasWork() ? 'success' : 'empty';
        status = 'Minister queue. Assignment is human. Email stays EMAIL_QUEUED.';
      });
    },
    async openRoutingQueue() {
      return run(async () => {
        route = 'routing';
        routing = await client.routingQueue();
        if (routing.automatic_assignment || routing.live_routing_enabled || routing.sensitive_narrative_exposed || routing.live_email) {
          throw new Error('Parish assistance app refused live routing.');
        }
        if (!Array.isArray(routing.items)) routing.items = [];
        if (routing.items.some((item) => item?.automatic_assignment || item?.live_routing_enabled || item?.sensitive_narrative_exposed || item?.live_email)) {
          throw new Error('Parish assistance app refused live routing.');
        }
        phase = routing.items.length ? 'success' : 'empty';
        status = 'Fail-closed routing queue. Automatic assignment stays off. Sensitive narrative stays hidden.';
      });
    },
    async openRoutingItem(assignmentId) {
      return inspectLoaded({
        routeName: 'routing-item',
        list: routing.items,
        id: assignmentId,
        idKeys: ['assignment_id', 'intake_request_id'],
        assign(value) { selectedRoutingItem = value; },
        assertClosed(item) {
          if (item.automatic_assignment || item.live_routing_enabled || item.sensitive_narrative_exposed || item.live_email) {
            throw new Error('Parish assistance app refused live routing.');
          }
        },
        present(item) {
          return {...item, automatic_assignment: false, sensitive_narrative_exposed: false, live_email: false};
        },
        presentStatus: 'Routing proposal. Automatic assignment stays off. Sensitive narrative stays hidden.',
        emptyStatus: 'Choose a routing proposal first.'
      });
    },
    async openScheduleSlot(slotId) {
      return inspectLoaded({
        routeName: 'schedule-slot',
        list: adminSchedule?.availability,
        id: slotId,
        idKeys: ['slot_id'],
        assign(value) { selectedScheduleSlot = value; },
        assertClosed(item) {
          if (item.book || item.full_notes || item.live_email || item.module_admin_grant) {
            throw new Error('Parish assistance app refused live scheduler notes.');
          }
        },
        present(item) {
          return {...item, book: false, full_notes: false, live_email: false};
        },
        presentStatus: 'Scheduler slot. Full notes stay hidden. Live booking stays refused.',
        emptyStatus: 'Choose a scheduler slot first. Full notes stay hidden.'
      });
    },
    async openScheduleConflict(conflictId) {
      return inspectLoaded({
        routeName: 'schedule-conflict',
        list: adminSchedule?.conflicts,
        id: conflictId,
        idKeys: ['conflict_id'],
        assign(value) { selectedScheduleConflict = value; },
        assertClosed(item) {
          if (item.book || item.full_notes || item.live_email || item.module_admin_grant) {
            throw new Error('Parish assistance app refused live scheduler notes.');
          }
        },
        present(item) {
          return {...item, book: false, full_notes: false, live_email: false};
        },
        presentStatus: 'Scheduler conflict. Full notes stay hidden. Live booking stays refused.',
        emptyStatus: 'Choose a scheduler conflict first. Full notes stay hidden.'
      });
    },
    async openScheduleBooking(bookingId) {
      return inspectLoaded({
        routeName: 'schedule-booking',
        list: adminSchedule?.bookings,
        id: bookingId,
        idKeys: ['booking_id'],
        assign(value) { selectedScheduleBooking = value; },
        assertClosed(item) {
          if (item.book || item.full_notes || item.live_email || item.module_admin_grant) {
            throw new Error('Parish assistance app refused live scheduler notes.');
          }
        },
        present(item) {
          return {...item, book: false, full_notes: false, live_email: false};
        },
        presentStatus: 'Scheduler booking inspect. Live booking stays refused. Full notes stay hidden.',
        emptyStatus: 'Choose a scheduler booking first. Live booking stays refused.'
      });
    },
    async openCategoryVersion(versionId) {
      return inspectLoaded({
        routeName: 'category-version',
        list: adminConfig?.category_versions,
        id: versionId,
        idKeys: ['version_id'],
        assign(value) { selectedCategoryVersion = value; },
        assertClosed(item) {
          if (item.production_active || item.module_admin_grant || item.live_email) {
            throw new Error('Parish assistance app refused a module-administrator grant.');
          }
        },
        present(item) {
          return {...item, production_active: false, module_admin_grant: false, live_email: false};
        },
        presentStatus: 'Category version. Production stays inactive. Module admin stays ungranted.',
        emptyStatus: 'Choose a category version first. Production stays inactive.'
      });
    },
    async openRoleEligibility(eligibilityId) {
      return inspectLoaded({
        routeName: 'role-eligibility',
        list: adminConfig?.role_eligibility,
        id: eligibilityId,
        idKeys: ['eligibility_id'],
        assign(value) { selectedRoleEligibility = value; },
        assertClosed(item) {
          if (item.production_active || item.module_admin_grant || item.live_email) {
            throw new Error('Parish assistance app refused a module-administrator grant.');
          }
        },
        present(item) {
          return {...item, production_active: false, module_admin_grant: false, live_email: false};
        },
        presentStatus: 'Role eligibility. Module admin stays ungranted. Production stays inactive.',
        emptyStatus: 'Choose a role eligibility row first. Module admin stays ungranted.'
      });
    },
    async refuseAdminRouting() {
      return run(async () => {
        route = 'routing';
        await client.refuseAdminRouting();
      });
    },
    async openRequestDetail(requestId) {
      return run(async () => {
        route = 'request-detail';
        const value = requestId == null
          ? String(selected?.request_id || '').trim()
          : String(requestId || '').trim();
        if (!value) {
          selected = null;
          phase = 'empty';
          status = 'Choose a request first.';
          return;
        }
        selected = await client.getRequest(value);
        assertRequestClosed(selected);
        selected = {
          ...selected,
          public_directory: false,
          live_email: false
        };
        route = 'request-detail';
        phase = selected?.request_id ? 'success' : 'empty';
        status = selected?.request_id
          ? 'Confirmation is private. No public directory. Notices stay queued.'
          : 'Choose a request first.';
      });
    },
    async openAdminSchedule() {
      return run(async () => {
        route = 'admin-schedule';
        adminSchedule = await client.getAdminSchedule();
        assertAdminScheduleClosed(adminSchedule);
        adminSchedule = {
          ...adminSchedule,
          availability: Array.isArray(adminSchedule.availability) ? adminSchedule.availability : [],
          conflicts: Array.isArray(adminSchedule.conflicts) ? adminSchedule.conflicts : [],
          bookings: Array.isArray(adminSchedule.bookings) ? adminSchedule.bookings : [],
          full_notes: false,
          book: false,
          live_email: false,
          module_admin_grant: false
        };
        const poisonedSlot = [...adminSchedule.availability, ...adminSchedule.conflicts, ...adminSchedule.bookings]
          .some((item) => item?.book || item?.full_notes || item?.live_email || item?.module_admin_grant);
        if (poisonedSlot) throw new Error('Parish assistance app refused live scheduler notes.');
        const hasSlots = adminSchedule.availability.length || adminSchedule.conflicts.length || adminSchedule.bookings.length;
        phase = hasSlots ? 'success' : 'empty';
        status = 'Scheduler overlay. Full notes stay hidden. Live booking stays refused.';
      });
    },
    async refuseScheduleBook() {
      return run(async () => {
        route = 'admin-schedule';
        await client.refuseScheduleBook({requestId: newRequestId('pas')});
      });
    },
    async openAdminConfig() {
      return run(async () => {
        route = 'admin-config';
        adminConfig = await client.getAdminConfig();
        assertAdminConfigClosed(adminConfig);
        adminConfig = {
          ...adminConfig,
          category_versions: Array.isArray(adminConfig.category_versions) ? adminConfig.category_versions : [],
          role_eligibility: Array.isArray(adminConfig.role_eligibility) ? adminConfig.role_eligibility : [],
          production_active: false,
          rollback_reference: adminConfig.rollback_reference || null,
          module_admin_grant: false,
          live_email: false
        };
        const poisonedVersion = [...adminConfig.category_versions, ...adminConfig.role_eligibility]
          .some((item) => item?.production_active || item?.module_admin_grant || item?.live_email);
        if (poisonedVersion) throw new Error('Parish assistance app refused a module-administrator grant.');
        const hasVersions = adminConfig.category_versions.length || adminConfig.role_eligibility.length;
        phase = hasVersions ? 'success' : 'empty';
        status = 'Category policy overlay. Production versions stay inactive. Module admin stays ungranted.';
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
    async assignOpen(assistanceRequestId) {
      return run(async () => {
        const created = await client.assign({
          requestId: newRequestId('pas'),
          assistanceRequestId,
          reason: 'Human coordinator assigned a verified priest. No availability promise.'
        });
        if (created.live_email || created.emergency || created.in_service || created.full_notes || created.restricted_notes === false || created.notes_redacted === false) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.restricted_notes === '') {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.notes_redacted === '') {
          throw new Error('Parish assistance app refused live email.');
        }
        rejectAssignmentShape(created, {state: 'PROPOSED', phase: 'PROPOSED', scheduler: false});
        if (created.request_id && created.request_id !== assistanceRequestId) {
          throw new Error('Parish assistance app refused live email.');
        }
        const sentAssignReason = 'Human coordinator assigned a verified priest. No availability promise.';
        if (created.reason && created.reason !== sentAssignReason) {
          throw new Error('Parish assistance app refused live email.');
        }
        queue = assertQueueClosed(await client.ministerQueue());
        if (!Array.isArray(queue.accepted_assignments)) queue.accepted_assignments = [];
        const listedAssignment = (queue.proposed_assignments || []).find((item) => item?.assignment_id === created.assignment_id);
        if (created.responder_subject && listedAssignment?.responder_subject && listedAssignment.responder_subject !== created.responder_subject) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.responder_role && listedAssignment?.responder_role && listedAssignment.responder_role !== created.responder_role) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.request_id && listedAssignment?.request_id && listedAssignment.request_id !== created.request_id) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.state && listedAssignment?.state && listedAssignment.state !== created.state) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.reason && listedAssignment?.reason && listedAssignment.reason !== created.reason) {
          throw new Error('Parish assistance app refused live email.');
        }
        selectedAssignment = await client.getAssignment(created.assignment_id);
        if (selectedAssignment.live_email || selectedAssignment.emergency || selectedAssignment.in_service || selectedAssignment.full_notes || selectedAssignment.restricted_notes === false || selectedAssignment.notes_redacted === false) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (selectedAssignment.restricted_notes === '') {
          throw new Error('Parish assistance app refused live email.');
        }
        if (selectedAssignment.notes_redacted === '') {
          throw new Error('Parish assistance app refused live email.');
        }
        rejectAssignmentShape(selectedAssignment, {state: 'PROPOSED', phase: 'PROPOSED', scheduler: false});
        if (selectedAssignment?.request_id && selectedAssignment.request_id !== assistanceRequestId) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (selectedAssignment?.reason && selectedAssignment.reason !== sentAssignReason) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.assignment_id && selectedAssignment?.assignment_id && selectedAssignment.assignment_id !== created.assignment_id) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.responder_subject && selectedAssignment?.responder_subject && selectedAssignment.responder_subject !== created.responder_subject) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.responder_role && selectedAssignment?.responder_role && selectedAssignment.responder_role !== created.responder_role) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.responder_id != null && selectedAssignment?.responder_id != null && selectedAssignment.responder_id !== created.responder_id) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.verification_snapshot_hash != null && selectedAssignment?.verification_snapshot_hash != null && selectedAssignment.verification_snapshot_hash !== created.verification_snapshot_hash) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.content_hash != null && selectedAssignment?.content_hash != null && selectedAssignment.content_hash !== created.content_hash) {
          throw new Error('Parish assistance app refused live email.');
        }
        returnRoute = 'queue';
        route = 'assignment';
        phase = queueHasWork() ? 'success' : 'empty';
        status = 'Assigned. In-app notice recorded. Email queued, not sent.';
      });
    },
    async acceptAssignment(assignmentId) {
      return run(async () => {
        const expectedReason = selectedAssignment?.assignment_id === assignmentId
          ? String(selectedAssignment.reason || '')
          : '';
        const decided = await client.decide({
          requestId: newRequestId('pas'),
          assignmentId,
          decision: 'ACCEPTED'
        });
        if (decided.live_email || decided.emergency || decided.in_service || decided.full_notes || decided.restricted_notes === false || decided.notes_redacted === false) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (decided.restricted_notes === '') {
          throw new Error('Parish assistance app refused live email.');
        }
        if (decided.notes_redacted === '') {
          throw new Error('Parish assistance app refused live email.');
        }
        rejectAssignmentShape(decided, {state: 'ACCEPTED', phase: 'ACTIVE', scheduler: true});
        if (decided.assignment_id && decided.assignment_id !== assignmentId) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (expectedReason && decided.reason && decided.reason !== expectedReason) {
          throw new Error('Parish assistance app refused live email.');
        }
        queue = assertQueueClosed(await client.ministerQueue());
        if (!Array.isArray(queue.accepted_assignments)) queue.accepted_assignments = [];
        const listedAccepted = (queue.accepted_assignments || []).find((item) => item?.assignment_id === decided.assignment_id);
        if (decided.request_id && listedAccepted?.request_id && listedAccepted.request_id !== decided.request_id) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (decided.state && listedAccepted?.state && listedAccepted.state !== decided.state) {
          throw new Error('Parish assistance app refused live email.');
        }
        selectedAssignment = await client.getAssignment(assignmentId);
        if (selectedAssignment.live_email || selectedAssignment.emergency || selectedAssignment.in_service || selectedAssignment.full_notes || selectedAssignment.restricted_notes === false || selectedAssignment.notes_redacted === false) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (selectedAssignment.restricted_notes === '') {
          throw new Error('Parish assistance app refused live email.');
        }
        if (selectedAssignment.notes_redacted === '') {
          throw new Error('Parish assistance app refused live email.');
        }
        rejectAssignmentShape(selectedAssignment, {state: 'ACCEPTED', phase: 'ACTIVE', scheduler: true});
        if (selectedAssignment?.assignment_id && selectedAssignment.assignment_id !== assignmentId) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (decided.request_id && selectedAssignment?.request_id && selectedAssignment.request_id !== decided.request_id) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (expectedReason && selectedAssignment?.reason && selectedAssignment.reason !== expectedReason) {
          throw new Error('Parish assistance app refused live email.');
        }
        returnRoute = 'queue';
        route = 'assignment';
        phase = selectedAssignment?.assignment_id ? 'success' : 'empty';
        status = 'Minister accepted. Open accepted work to propose an appointment. Email stays queued.';
      });
    },
    async openAssignment(assignmentId) {
      return run(async () => {
        route = 'assignment';
        const value = assignmentId == null
          ? String(selectedAssignment?.assignment_id || '').trim()
          : String(assignmentId || '').trim();
        if (!value) {
          selectedAssignment = null;
          phase = 'empty';
          status = 'Choose an assignment first.';
          return;
        }
        selectedAssignment = await client.getAssignment(value);
        if (selectedAssignment.live_email || selectedAssignment.emergency || selectedAssignment.in_service || selectedAssignment.full_notes) {
          throw new Error('Parish assistance app refused live email.');
        }
        route = 'assignment';
        phase = selectedAssignment?.assignment_id ? 'success' : 'empty';
        status = selectedAssignment?.assignment_id
          ? selectedAssignment.assignment_phase === 'ACTIVE'
            ? 'Scheduler-active assignment. Restricted notes only. IN_SERVICE is not recorded.'
            : 'Human assignment. Email stays queued. Not 911.'
          : 'Choose an assignment first.';
      });
    },
    async activateAssignment(assignmentId) {
      return run(async () => {
        route = 'assignment';
        const value = assignmentId == null
          ? String(selectedAssignment?.assignment_id || '').trim()
          : String(assignmentId || '').trim();
        if (!value) throw new Error('Choose an assignment first.');
        const expectedReason = selectedAssignment?.assignment_id === value
          ? String(selectedAssignment.reason || '')
          : '';
        const activated = await client.activateAssignment({
          requestId: newRequestId('pas'),
          assignmentId: value
        });
        if (activated.in_service || activated.full_notes || activated.live_email || activated.emergency || activated.restricted_notes === false || activated.notes_redacted === false) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (activated.restricted_notes === '') {
          throw new Error('Parish assistance app refused live email.');
        }
        if (activated.notes_redacted === '') {
          throw new Error('Parish assistance app refused live email.');
        }
        rejectAssignmentShape(activated, {state: 'ACCEPTED', phase: 'ACTIVE', scheduler: true});
        if (activated.assignment_id && activated.assignment_id !== value) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (expectedReason && activated.reason && activated.reason !== expectedReason) {
          throw new Error('Parish assistance app refused live email.');
        }
        selectedAssignment = await client.getAssignment(value);
        if (selectedAssignment.in_service || selectedAssignment.full_notes || selectedAssignment.live_email || selectedAssignment.emergency || selectedAssignment.restricted_notes === false || selectedAssignment.notes_redacted === false) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (selectedAssignment.restricted_notes === '') {
          throw new Error('Parish assistance app refused live email.');
        }
        if (selectedAssignment.notes_redacted === '') {
          throw new Error('Parish assistance app refused live email.');
        }
        rejectAssignmentShape(selectedAssignment, {state: 'ACCEPTED', phase: 'ACTIVE', scheduler: true});
        if (selectedAssignment?.assignment_id && selectedAssignment.assignment_id !== value) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (activated.request_id && selectedAssignment?.request_id && selectedAssignment.request_id !== activated.request_id) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (activated.reason && selectedAssignment?.reason && selectedAssignment.reason !== activated.reason) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (activated.created_at != null && selectedAssignment?.created_at != null && Number(selectedAssignment.created_at) !== Number(activated.created_at)) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (activated.responder_subject && selectedAssignment?.responder_subject && selectedAssignment.responder_subject !== activated.responder_subject) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (activated.responder_role && selectedAssignment?.responder_role && selectedAssignment.responder_role !== activated.responder_role) {
          throw new Error('Parish assistance app refused live email.');
        }
        queue = assertQueueClosed(await client.ministerQueue());
        if (!Array.isArray(queue.accepted_assignments)) queue.accepted_assignments = [];
        const listedActivated = (queue.accepted_assignments || []).find((item) => item?.assignment_id === activated.assignment_id);
        if (activated.request_id && listedActivated?.request_id && listedActivated.request_id !== activated.request_id) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (activated.state && listedActivated?.state && listedActivated.state !== activated.state) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (activated.reason && listedActivated?.reason && listedActivated.reason !== activated.reason) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (activated.responder_subject && listedActivated?.responder_subject && listedActivated.responder_subject !== activated.responder_subject) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (activated.responder_role && listedActivated?.responder_role && listedActivated.responder_role !== activated.responder_role) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (activated.created_at != null && listedActivated?.created_at != null && Number(listedActivated.created_at) !== Number(activated.created_at)) {
          throw new Error('Parish assistance app refused live email.');
        }
        route = 'assignment';
        phase = 'success';
        status = 'Scheduler-active assignment. Restricted notes only. IN_SERVICE is not recorded.';
      });
    },
    async acceptAndOpen(assignmentId) {
      return run(async () => {
        const listed = [...(queue.proposed_assignments || []), ...(queue.accepted_assignments || [])];
        const current = listed.find((item) => item.assignment_id === assignmentId);
        await client.decide({
          requestId: newRequestId('pas'),
          assignmentId,
          decision: 'ACCEPTED'
        });
        queue = await client.ministerQueue();
        if (!Array.isArray(queue.accepted_assignments)) queue.accepted_assignments = [];
        selectedAssignment = await client.getAssignment(assignmentId);
        const requestId = current?.request_id
          || selectedAssignment?.request_id
          || queue.accepted_assignments.find((item) => item.assignment_id === assignmentId)?.request_id;
        if (!requestId) throw new Error('Accepted assignment is missing a request.');
        returnRoute = 'queue';
        route = 'notices';
        selected = await client.getRequest(requestId);
        const notices = selected.notices || [];
        phase = notices.length || selected.appointments?.length || selected.status_events?.length ? 'success' : 'empty';
        status = 'Minister accepted. Propose an appointment from this request. Email stays queued.';
      });
    },
    async rejectAssignment(assignmentId) {
      return run(async () => {
        const expectedReason = selectedAssignment?.assignment_id === assignmentId
          ? String(selectedAssignment.reason || '')
          : '';
        const decided = await client.decide({
          requestId: newRequestId('pas'),
          assignmentId,
          decision: 'REJECTED'
        });
        if (decided.live_email || decided.emergency || decided.in_service || decided.full_notes || decided.restricted_notes === false || decided.notes_redacted === false) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (decided.restricted_notes === '') {
          throw new Error('Parish assistance app refused live email.');
        }
        if (decided.notes_redacted === '') {
          throw new Error('Parish assistance app refused live email.');
        }
        rejectAssignmentShape(decided, {state: 'REJECTED', phase: 'REJECTED', scheduler: false});
        if (decided.assignment_id && decided.assignment_id !== assignmentId) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (expectedReason && decided.reason && decided.reason !== expectedReason) {
          throw new Error('Parish assistance app refused live email.');
        }
        queue = assertQueueClosed(await client.ministerQueue());
        if (!Array.isArray(queue.accepted_assignments)) queue.accepted_assignments = [];
        selectedAssignment = await client.getAssignment(assignmentId);
        if (selectedAssignment.live_email || selectedAssignment.emergency || selectedAssignment.in_service || selectedAssignment.full_notes || selectedAssignment.restricted_notes === false || selectedAssignment.notes_redacted === false) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (selectedAssignment.restricted_notes === '') {
          throw new Error('Parish assistance app refused live email.');
        }
        if (selectedAssignment.notes_redacted === '') {
          throw new Error('Parish assistance app refused live email.');
        }
        rejectAssignmentShape(selectedAssignment, {state: 'REJECTED', phase: 'REJECTED', scheduler: false});
        if (selectedAssignment?.assignment_id && selectedAssignment.assignment_id !== assignmentId) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (decided.request_id && selectedAssignment?.request_id && selectedAssignment.request_id !== decided.request_id) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (expectedReason && selectedAssignment?.reason && selectedAssignment.reason !== expectedReason) {
          throw new Error('Parish assistance app refused live email.');
        }
        returnRoute = 'queue';
        route = 'assignment';
        phase = queueHasWork() ? 'success' : 'empty';
        status = 'Minister declined. The request stays in human routing.';
      });
    },
    async proposeAppointment(assistanceRequestId, assignmentId, contactMode, startsAt = 1_900_000_000, endsAt = 1_900_003_600) {
      return run(async () => {
        const mode = contactMode || appointmentMode || 'IN_PERSON';
        const created = await client.proposeAppointment({
          requestId: newRequestId('pas'),
          assistanceRequestId,
          assignmentId,
          startsAt,
          endsAt,
          contactMode: mode
        });
        rejectAppointmentState(assertAppointmentClosed(created), 'PROPOSED', mode);
        if (created.request_id && created.request_id !== assistanceRequestId) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.assignment_id && created.assignment_id !== assignmentId) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.starts_at != null && Number(created.starts_at) !== startsAt) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.ends_at != null && Number(created.ends_at) !== endsAt) {
          throw new Error('Parish assistance app refused live email.');
        }
        selected = await client.getRequest(assistanceRequestId);
        assertRequestClosed(selected);
        if (selected?.request_id && selected.request_id !== assistanceRequestId) {
          throw new Error('Parish assistance app refused live email.');
        }
        const listedAppointment = [...(selected.appointments || [])].find((item) => item?.appointment_id === created.appointment_id);
        if (created.timezone && listedAppointment?.timezone && listedAppointment.timezone !== created.timezone) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.contact_mode && listedAppointment?.contact_mode && listedAppointment.contact_mode !== created.contact_mode) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.state && listedAppointment?.state && listedAppointment.state !== created.state) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.version != null && listedAppointment?.version != null && Number(listedAppointment.version) !== Number(created.version)) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.assignment_id && listedAppointment?.assignment_id && listedAppointment.assignment_id !== created.assignment_id) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.starts_at != null && listedAppointment?.starts_at != null && Number(listedAppointment.starts_at) !== Number(created.starts_at)) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.ends_at != null && listedAppointment?.ends_at != null && Number(listedAppointment.ends_at) !== Number(created.ends_at)) {
          throw new Error('Parish assistance app refused live email.');
        }
        appointment = rejectAppointmentState(assertAppointmentClosed(await client.getAppointment(created.appointment_id)), 'PROPOSED', mode);
        if (appointment?.request_id && appointment.request_id !== assistanceRequestId) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (appointment?.assignment_id && appointment.assignment_id !== assignmentId) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (appointment?.starts_at != null && Number(appointment.starts_at) !== startsAt) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (appointment?.ends_at != null && Number(appointment.ends_at) !== endsAt) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.appointment_id && appointment?.appointment_id && appointment.appointment_id !== created.appointment_id) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.version != null && appointment?.version != null && Number(appointment.version) !== Number(created.version)) {
          throw new Error('Parish assistance app refused live email.');
        }
        route = 'appointment';
        phase = 'success';
        status = mode === 'VIDEO'
          ? 'Video appointment proposed. No live email.'
          : mode === 'PHONE'
            ? 'Phone appointment proposed. No live email.'
            : 'Appointment proposed. No live email.';
      });
    },
    async openAppointment(appointmentId) {
      return run(async () => {
        route = 'appointment';
        const value = appointmentId == null
          ? String(appointment?.appointment_id || '').trim()
          : String(appointmentId || '').trim();
        if (!value) {
          appointment = null;
          phase = 'empty';
          status = 'Choose an appointment first.';
          return;
        }
        appointment = await client.getAppointment(value);
        if (appointment.live_email) throw new Error('Parish assistance app refused live email.');
        route = 'appointment';
        phase = appointment?.appointment_id ? 'success' : 'empty';
        status = appointment?.appointment_id
          ? `${appointment.contact_mode} appointment is ${appointment.state}. No live email.`
          : 'Choose an appointment first.';
      });
    },
    async rescheduleAppointment() {
      return run(async () => {
        route = 'appointment';
        const assistanceRequestId = String(appointment?.request_id || selected?.request_id || '').trim();
        const assignmentId = String(appointment?.assignment_id || '').trim();
        if (!assistanceRequestId || !assignmentId) throw new Error('Choose an appointment first.');
        const startsAt = Number(appointment?.starts_at || 1_900_000_000) + 86_400;
        const endsAt = startsAt + 3_600;
        const created = await client.proposeAppointment({
          requestId: newRequestId('pas'),
          assistanceRequestId,
          assignmentId,
          startsAt,
          endsAt,
          contactMode: appointmentMode || appointment?.contact_mode || 'IN_PERSON'
        });
        const mode = appointmentMode || appointment?.contact_mode || 'IN_PERSON';
        rejectAppointmentState(assertAppointmentClosed(created), 'PROPOSED', mode);
        if (created.request_id && created.request_id !== assistanceRequestId) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.assignment_id && created.assignment_id !== assignmentId) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.starts_at != null && Number(created.starts_at) !== startsAt) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.ends_at != null && Number(created.ends_at) !== endsAt) {
          throw new Error('Parish assistance app refused live email.');
        }
        selected = await client.getRequest(assistanceRequestId);
        assertRequestClosed(selected);
        if (selected?.request_id && selected.request_id !== assistanceRequestId) {
          throw new Error('Parish assistance app refused live email.');
        }
        const listedReschedule = [...(selected.appointments || [])].find((item) => item?.appointment_id === created.appointment_id);
        if (created.timezone && listedReschedule?.timezone && listedReschedule.timezone !== created.timezone) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.contact_mode && listedReschedule?.contact_mode && listedReschedule.contact_mode !== created.contact_mode) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.state && listedReschedule?.state && listedReschedule.state !== created.state) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.version != null && listedReschedule?.version != null && Number(listedReschedule.version) !== Number(created.version)) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.assignment_id && listedReschedule?.assignment_id && listedReschedule.assignment_id !== created.assignment_id) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.starts_at != null && listedReschedule?.starts_at != null && Number(listedReschedule.starts_at) !== Number(created.starts_at)) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.ends_at != null && listedReschedule?.ends_at != null && Number(listedReschedule.ends_at) !== Number(created.ends_at)) {
          throw new Error('Parish assistance app refused live email.');
        }
        appointment = rejectAppointmentState(assertAppointmentClosed(await client.getAppointment(created.appointment_id)), 'PROPOSED', mode);
        if (appointment?.request_id && appointment.request_id !== assistanceRequestId) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (appointment?.assignment_id && appointment.assignment_id !== assignmentId) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (appointment?.starts_at != null && Number(appointment.starts_at) !== startsAt) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (appointment?.ends_at != null && Number(appointment.ends_at) !== endsAt) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.appointment_id && appointment?.appointment_id && appointment.appointment_id !== created.appointment_id) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (created.version != null && appointment?.version != null && Number(appointment.version) !== Number(created.version)) {
          throw new Error('Parish assistance app refused live email.');
        }
        route = 'appointment';
        phase = 'success';
        status = `${appointment.contact_mode} appointment rescheduled as ${appointment.state}. No live email.`;
      });
    },
    async completeRequest() {
      return run(async () => {
        if (!selected?.request_id) throw new Error('Open a request first.');
        const recorded = await client.recordStatus({
          requestId: newRequestId('pas'),
          assistanceRequestId: selected.request_id,
          toStatus: 'COMPLETED',
          note: 'Human minister recorded completion. No availability promise.'
        });
        if (recorded.live_email || recorded.emergency || recorded.aid_promised || (recorded.to_status && recorded.to_status !== 'COMPLETED')) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (recorded.to_status === '') {
          throw new Error('Parish assistance app refused live email.');
        }
        if (recorded.faith_scope && recorded.faith_scope !== 'CATHOLIC') {
          throw new Error('Parish assistance app refused live email.');
        }
        if (recorded.faith_scope === '') {
          throw new Error('Parish assistance app refused live email.');
        }
        if (recorded.from_status && recorded.from_status !== 'ASSIGNED' && recorded.from_status !== 'SCHEDULED') {
          throw new Error('Parish assistance app refused live email.');
        }
        if (recorded.from_status === '') {
          throw new Error('Parish assistance app refused live email.');
        }
        const assistanceRequestId = selected.request_id;
        if (recorded.request_id && recorded.request_id !== assistanceRequestId) {
          throw new Error('Parish assistance app refused live email.');
        }
        const sentCompleteNote = 'Human minister recorded completion. No availability promise.';
        if (recorded.note && recorded.note !== sentCompleteNote) {
          throw new Error('Parish assistance app refused live email.');
        }
        selected = await client.getRequest(assistanceRequestId);
        assertRequestClosed(selected);
        if (selected?.request_id && selected.request_id !== assistanceRequestId) {
          throw new Error('Parish assistance app refused live email.');
        }
        const mine = assertRequestListClosed(await client.listMine());
        requests = Array.isArray(mine.items) ? mine.items : [];
        const completedEvent = [...(selected.status_events || [])].reverse().find((item) => item.to_status === 'COMPLETED');
        if (recorded.event_id && completedEvent?.event_id && completedEvent.event_id !== recorded.event_id) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        if (recorded.note && completedEvent?.note && completedEvent.note !== recorded.note) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        if (recorded.actor_subject && completedEvent?.actor_subject && completedEvent.actor_subject !== recorded.actor_subject) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        if (recorded.from_status && completedEvent?.from_status && completedEvent.from_status !== recorded.from_status) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        const eventId = String(recorded.event_id || completedEvent?.event_id || '').trim();
        if (eventId && typeof client.getStatusEvent === 'function') {
          selectedStatusEvent = await client.getStatusEvent(eventId);
          if (selectedStatusEvent.live_email || selectedStatusEvent.emergency || selectedStatusEvent.aid_promised || (selectedStatusEvent.to_status && selectedStatusEvent.to_status !== 'COMPLETED')) {
            throw new Error('Parish assistance app refused automated aid.');
          }
          if (selectedStatusEvent.to_status === '') {
            throw new Error('Parish assistance app refused automated aid.');
          }
          if (selectedStatusEvent.faith_scope && selectedStatusEvent.faith_scope !== 'CATHOLIC') {
            throw new Error('Parish assistance app refused automated aid.');
          }
          if (selectedStatusEvent.faith_scope === '') {
            throw new Error('Parish assistance app refused automated aid.');
          }
          if (selectedStatusEvent.from_status && selectedStatusEvent.from_status !== 'ASSIGNED' && selectedStatusEvent.from_status !== 'SCHEDULED') {
            throw new Error('Parish assistance app refused automated aid.');
          }
          if (selectedStatusEvent.from_status === '') {
            throw new Error('Parish assistance app refused automated aid.');
          }
          if (selectedStatusEvent.request_id && selectedStatusEvent.request_id !== assistanceRequestId) {
            throw new Error('Parish assistance app refused automated aid.');
          }
          if (selectedStatusEvent.note && selectedStatusEvent.note !== sentCompleteNote) {
            throw new Error('Parish assistance app refused automated aid.');
          }
          if (recorded.event_id && selectedStatusEvent.event_id && selectedStatusEvent.event_id !== recorded.event_id) {
            throw new Error('Parish assistance app refused automated aid.');
          }
          if (recorded.actor_subject && selectedStatusEvent?.actor_subject && selectedStatusEvent.actor_subject !== recorded.actor_subject) {
            throw new Error('Parish assistance app refused automated aid.');
          }
          if (recorded.from_status && selectedStatusEvent?.from_status && selectedStatusEvent.from_status !== recorded.from_status) {
            throw new Error('Parish assistance app refused automated aid.');
          }
          route = 'status-event';
        } else {
          route = 'notices';
        }
        phase = 'success';
        status = 'Request completed. Email stays queued. No aid was promised.';
      });
    },
    async confirmAppointment(appointmentId, assistanceRequestId) {
      return run(async () => {
        const expectedAssignmentId = String(appointment?.assignment_id || '').trim();
        const expectedStartsAt = appointment?.starts_at;
        const expectedEndsAt = appointment?.ends_at;
        const expectedContactMode = appointment?.appointment_id === appointmentId
          ? String(appointment.contact_mode || '').trim()
          : '';
        const confirmed = await client.confirmAppointment({
          requestId: newRequestId('pas'),
          appointmentId
        });
        rejectAppointmentState(assertAppointmentClosed(confirmed), 'CONFIRMED');
        if (confirmed.appointment_id && confirmed.appointment_id !== appointmentId) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (confirmed.request_id && confirmed.request_id !== assistanceRequestId) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (expectedAssignmentId && confirmed.assignment_id && confirmed.assignment_id !== expectedAssignmentId) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (expectedStartsAt != null && confirmed.starts_at != null && Number(confirmed.starts_at) !== Number(expectedStartsAt)) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (expectedEndsAt != null && confirmed.ends_at != null && Number(confirmed.ends_at) !== Number(expectedEndsAt)) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (expectedContactMode && confirmed.contact_mode && confirmed.contact_mode !== expectedContactMode) {
          throw new Error('Parish assistance app refused live email.');
        }
        selected = await client.getRequest(assistanceRequestId);
        assertRequestClosed(selected);
        if (selected?.request_id && selected.request_id !== assistanceRequestId) {
          throw new Error('Parish assistance app refused live email.');
        }
        const listedConfirmation = [...(selected.appointments || [])].find((item) => item?.appointment_id === confirmed.appointment_id);
        if (confirmed.assignment_id && listedConfirmation?.assignment_id && listedConfirmation.assignment_id !== confirmed.assignment_id) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (confirmed.state && listedConfirmation?.state && listedConfirmation.state !== confirmed.state) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (confirmed.version != null && listedConfirmation?.version != null && Number(listedConfirmation.version) !== Number(confirmed.version)) {
          throw new Error('Parish assistance app refused live email.');
        }
        appointment = rejectAppointmentState(assertAppointmentClosed(await client.getAppointment(appointmentId)), 'CONFIRMED');
        if (appointment?.appointment_id && appointment.appointment_id !== appointmentId) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (appointment?.request_id && appointment.request_id !== assistanceRequestId) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (expectedAssignmentId && appointment?.assignment_id && appointment.assignment_id !== expectedAssignmentId) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (expectedStartsAt != null && appointment?.starts_at != null && Number(appointment.starts_at) !== Number(expectedStartsAt)) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (expectedEndsAt != null && appointment?.ends_at != null && Number(appointment.ends_at) !== Number(expectedEndsAt)) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (expectedContactMode && appointment?.contact_mode && appointment.contact_mode !== expectedContactMode) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (confirmed.version != null && appointment?.version != null && Number(appointment.version) !== Number(confirmed.version)) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (confirmed.assignment_id && appointment?.assignment_id && appointment.assignment_id !== confirmed.assignment_id) {
          throw new Error('Parish assistance app refused live email.');
        }
        route = 'appointment';
        phase = 'success';
        status = 'Appointment confirmed in-app. No live email.';
      });
    },
    async cancelAppointment() {
      return run(async () => {
        route = 'appointment';
        const appointmentId = String(appointment?.appointment_id || '').trim();
        const assistanceRequestId = String(appointment?.request_id || selected?.request_id || '').trim();
        const assignmentId = String(appointment?.assignment_id || '').trim();
        const startsAt = appointment?.starts_at;
        const endsAt = appointment?.ends_at;
        const expectedContactMode = String(appointment?.contact_mode || '').trim();
        if (!appointmentId) throw new Error('Choose an appointment first.');
        const cancelled = await client.cancelAppointment({
          requestId: newRequestId('pas'),
          appointmentId
        });
        rejectAppointmentState(assertAppointmentClosed(cancelled), 'CANCELLED');
        if (cancelled.appointment_id && cancelled.appointment_id !== appointmentId) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (assistanceRequestId && cancelled.request_id && cancelled.request_id !== assistanceRequestId) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (assignmentId && cancelled.assignment_id && cancelled.assignment_id !== assignmentId) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (startsAt != null && cancelled.starts_at != null && Number(cancelled.starts_at) !== Number(startsAt)) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (endsAt != null && cancelled.ends_at != null && Number(cancelled.ends_at) !== Number(endsAt)) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (expectedContactMode && cancelled.contact_mode && cancelled.contact_mode !== expectedContactMode) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (assistanceRequestId) {
          selected = await client.getRequest(assistanceRequestId);
          assertRequestClosed(selected);
          if (selected?.request_id && selected.request_id !== assistanceRequestId) {
            throw new Error('Parish assistance app refused live email.');
          }
          const listedCancellation = [...(selected.appointments || [])].find((item) => item?.appointment_id === cancelled.appointment_id);
          if (cancelled.assignment_id && listedCancellation?.assignment_id && listedCancellation.assignment_id !== cancelled.assignment_id) {
            throw new Error('Parish assistance app refused live email.');
          }
          if (cancelled.state && listedCancellation?.state && listedCancellation.state !== cancelled.state) {
            throw new Error('Parish assistance app refused live email.');
          }
          if (cancelled.version != null && listedCancellation?.version != null && Number(listedCancellation.version) !== Number(cancelled.version)) {
            throw new Error('Parish assistance app refused live email.');
          }
          if (cancelled.timezone && listedCancellation?.timezone && listedCancellation.timezone !== cancelled.timezone) {
            throw new Error('Parish assistance app refused live email.');
          }
          if (cancelled.contact_mode && listedCancellation?.contact_mode && listedCancellation.contact_mode !== cancelled.contact_mode) {
            throw new Error('Parish assistance app refused live email.');
          }
          if (cancelled.starts_at != null && listedCancellation?.starts_at != null && Number(listedCancellation.starts_at) !== Number(cancelled.starts_at)) {
            throw new Error('Parish assistance app refused live email.');
          }
          if (cancelled.ends_at != null && listedCancellation?.ends_at != null && Number(listedCancellation.ends_at) !== Number(cancelled.ends_at)) {
            throw new Error('Parish assistance app refused live email.');
          }
        }
        appointment = rejectAppointmentState(assertAppointmentClosed(await client.getAppointment(appointmentId)), 'CANCELLED');
        if (appointment?.appointment_id && appointment.appointment_id !== appointmentId) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (assistanceRequestId && appointment?.request_id && appointment.request_id !== assistanceRequestId) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (assignmentId && appointment?.assignment_id && appointment.assignment_id !== assignmentId) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (startsAt != null && appointment?.starts_at != null && Number(appointment.starts_at) !== Number(startsAt)) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (endsAt != null && appointment?.ends_at != null && Number(appointment.ends_at) !== Number(endsAt)) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (expectedContactMode && appointment?.contact_mode && appointment.contact_mode !== expectedContactMode) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (cancelled.version != null && appointment?.version != null && Number(appointment.version) !== Number(cancelled.version)) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (cancelled.assignment_id && appointment?.assignment_id && appointment.assignment_id !== cancelled.assignment_id) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (cancelled.contact_mode && appointment?.contact_mode && appointment.contact_mode !== cancelled.contact_mode) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (cancelled.starts_at != null && appointment?.starts_at != null && Number(appointment.starts_at) !== Number(cancelled.starts_at)) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (cancelled.ends_at != null && appointment?.ends_at != null && Number(appointment.ends_at) !== Number(cancelled.ends_at)) {
          throw new Error('Parish assistance app refused live email.');
        }
        route = 'appointment';
        phase = 'success';
        status = `${appointment.contact_mode} appointment is ${appointment.state}. No live email.`;
      });
    },
    async openAccessibility(parishId) {
      return run(async () => {
        route = 'accessibility';
        selectedFact = null;
        const payload = await client.listAccessibility(parishId);
        accessibilityFacts = Array.isArray(payload.items) ? payload.items : [];
        route = 'accessibility';
        phase = accessibilityFacts.length ? 'success' : 'empty';
        status = accessibilityFacts.length
          ? 'Published accessibility facts. Fixture data is not a live survey.'
          : 'No accessibility fact is published yet.';
      });
    },
    async openAccessibilityFact(factId) {
      return run(async () => {
        route = 'accessibility-fact';
        const value = factId == null
          ? String(selectedFact?.fact_id || '').trim()
          : String(factId || '').trim();
        if (!value) {
          selectedFact = null;
          phase = 'empty';
          status = 'Choose an accessibility fact first.';
          return;
        }
        selectedFact = await client.getAccessibilityFact(value);
        if (selectedFact.availability_promised) {
          throw new Error('Parish assistance app refused an availability promise.');
        }
        route = 'accessibility-fact';
        phase = selectedFact?.fact_id ? 'success' : 'empty';
        status = selectedFact?.fact_id
          ? 'Published accessibility fact. Availability is not promised.'
          : 'Choose an accessibility fact first.';
      });
    },
    async submitAccommodation() {
      return run(async () => {
        const text = String(notes || '').trim();
        if (!text) throw new Error('Describe the accommodation need.');
        route = 'accommodation';
        const sentNeed = text.normalize('NFKC').replace(/\s+/g, ' ');
        const created = rejectAccommodationWrite(await client.submitAccommodation({
          requestId: newRequestId('pas'),
          needSummary: text,
          preferredContact: 'in-app'
        }));
        if (created.need_summary && created.need_summary !== sentNeed) {
          throw new Error('Parish assistance app refused an availability promise.');
        }
        notes = '';
        accommodation = rejectAccommodationWrite(await client.getAccommodation(created.accommodation_id));
        if (accommodation?.need_summary && accommodation.need_summary !== sentNeed) {
          throw new Error('Parish assistance app refused an availability promise.');
        }
        if (created.accommodation_id && accommodation?.accommodation_id && accommodation.accommodation_id !== created.accommodation_id) {
          throw new Error('Parish assistance app refused an availability promise.');
        }
        if (created.parish_public_id && accommodation?.parish_public_id && accommodation.parish_public_id !== created.parish_public_id) {
          throw new Error('Parish assistance app refused an availability promise.');
        }
        if (created.requester_subject && accommodation?.requester_subject && accommodation.requester_subject !== created.requester_subject) {
          throw new Error('Parish assistance app refused an availability promise.');
        }
        if (created.content_hash && accommodation?.content_hash && accommodation.content_hash !== created.content_hash) {
          throw new Error('Parish assistance app refused an availability promise.');
        }
        route = 'accommodation';
        phase = 'success';
        status = 'Accommodation request submitted. Availability is not promised.';
      });
    },
    async openAccommodation(accommodationId) {
      return run(async () => {
        route = 'accommodation';
        const value = accommodationId == null
          ? String(accommodation?.accommodation_id || '').trim()
          : String(accommodationId || '').trim();
        if (!value) {
          accommodation = null;
          phase = 'empty';
          status = 'Submit an accommodation request first.';
          return;
        }
        accommodation = await client.getAccommodation(value);
        if (accommodation.availability_promised || accommodation.live_email) {
          throw new Error('Parish assistance app refused an availability promise.');
        }
        route = 'accommodation';
        phase = accommodation?.accommodation_id ? 'success' : 'empty';
        status = accommodation?.accommodation_id
          ? 'Accommodation request submitted. Availability is not promised.'
          : 'Submit an accommodation request first.';
      });
    },
    async submitTriage() {
      return run(async () => {
        const text = String(notes || '').trim();
        if (!text) throw new Error('Describe the need before triage.');
        route = 'triage';
        const sentNeed = text.normalize('NFKC').replace(/\s+/g, ' ');
        const created = rejectTriageSubmit(await client.submitTriage({
          requestId: newRequestId('pas'),
          needSummary: text,
          safeContactPreference: 'in-app'
        }));
        if (created.need_summary && created.need_summary !== sentNeed) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        notes = '';
        triage = rejectTriageSubmit(await client.getTriage(created.triage_request_id));
        if (triage?.need_summary && triage.need_summary !== sentNeed) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        if (created.triage_request_id && triage?.triage_request_id && triage.triage_request_id !== created.triage_request_id) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        if (created.parish_id && triage?.parish_id && triage.parish_id !== created.parish_id) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        if (created.requester_subject && triage?.requester_subject && triage.requester_subject !== created.requester_subject) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        if (created.content_hash && triage?.content_hash && triage.content_hash !== created.content_hash) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        route = 'triage';
        phase = 'success';
        status = 'Triage submitted for a human coordinator. No aid promised.';
      });
    },
    async reloadTriage(triageRequestId) {
      return run(async () => {
        route = 'triage';
        const value = triageRequestId == null
          ? String(triage?.triage_request_id || '').trim()
          : String(triageRequestId || '').trim();
        if (!value) {
          triage = null;
          phase = 'empty';
          status = 'Submit a need for human triage. No aid promised.';
          return;
        }
        const decision = triage?.decision || null;
        triage = await client.getTriage(value);
        if (triage.aid_promised || triage.emergency) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        if (decision) triage = {...triage, decision};
        route = 'triage';
        phase = triage?.triage_request_id ? 'success' : 'empty';
        status = triage?.triage_request_id
          ? 'Triage submitted for a human coordinator. No aid promised.'
          : 'Submit a need for human triage. No aid promised.';
      });
    },
    async decideTriage() {
      return run(async () => {
        if (!triage?.triage_request_id) throw new Error('Submit triage first.');
        route = 'triage';
        const sentRationale = 'Human coordinator recorded a triage decision. No aid promised.';
        const decision = rejectRecordedStatus(await client.decideTriage({
          requestId: newRequestId('pas'),
          triageRequestId: triage.triage_request_id,
          rationale: sentRationale
        }), 'RECORDED');
        if (decision.aid_promised || decision.emergency || decision.live_email) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        if (decision.rationale && decision.rationale !== sentRationale) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        if (decision.triage_request_id && decision.triage_request_id !== triage.triage_request_id) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        const loaded = await client.getTriage(triage.triage_request_id);
        if (loaded?.faith_scope && loaded.faith_scope !== 'CATHOLIC') {
          throw new Error('Parish assistance app refused automated aid.');
        }
        if (loaded?.rationale && loaded.rationale !== sentRationale) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        if (loaded?.decision?.rationale && loaded.decision.rationale !== sentRationale) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        if (loaded?.triage_request_id && loaded.triage_request_id !== triage.triage_request_id) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        triage = {
          ...loaded,
          decision
        };
        if (triage.aid_promised || triage.emergency || triage.live_email) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        route = 'triage';
        phase = 'success';
        status = 'Human triage recorded. Autonomous finalization is refused.';
      });
    },
    async createReferral() {
      return run(async () => {
        if (!triage?.triage_request_id) throw new Error('Submit triage first.');
        const sentShared = ['need_summary', 'safe_contact_preference'];
        function rejectSharedFields(row) {
          if (row?.shared_fields == null) return;
          const fields = row.shared_fields;
          const keys = Array.isArray(fields)
            ? fields
            : (fields && typeof fields === 'object' ? Object.keys(fields) : null);
          const sameKeys = keys
            && keys.length === sentShared.length
            && sentShared.every((field) => keys.includes(field));
          if (!sameKeys) throw new Error('Parish assistance app refused automated aid.');
          if (Array.isArray(fields)) return;
          if (fields.need_summary != null && triage?.need_summary && fields.need_summary !== triage.need_summary) {
            throw new Error('Parish assistance app refused automated aid.');
          }
          if (fields.safe_contact_preference != null && fields.safe_contact_preference !== 'in-app') {
            throw new Error('Parish assistance app refused automated aid.');
          }
        }
        const created = rejectRecordedStatus(await client.createReferral({
          requestId: newRequestId('pas'),
          triageRequestId: triage.triage_request_id,
          sharedFields: sentShared
        }), 'PENDING_CONSENT');
        if (created.aid_promised || created.emergency || created.live_email) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        rejectReferralConsent(created);
        if (created.triage_request_id && created.triage_request_id !== triage.triage_request_id) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        rejectSharedFields(created);
        referral = rejectRecordedStatus(await client.getReferral(created.referral_id), 'PENDING_CONSENT');
        if (referral.aid_promised || referral.emergency || referral.live_email) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        rejectReferralConsent(referral);
        if (referral?.triage_request_id && referral.triage_request_id !== triage.triage_request_id) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        if (created.referral_id && referral?.referral_id && referral.referral_id !== created.referral_id) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        if (created.ministry_id && referral?.ministry_id && referral.ministry_id !== created.ministry_id) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        if (created.content_hash && referral?.content_hash && referral.content_hash !== created.content_hash) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        rejectSharedFields(referral);
        if (created.shared_fields != null && referral?.shared_fields != null && JSON.stringify(referral.shared_fields) !== JSON.stringify(created.shared_fields)) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        route = 'referral';
        phase = 'success';
        status = 'Human referral pending consent. No aid promised.';
      });
    },
    async openReferral(referralId) {
      return run(async () => {
        route = 'referral';
        await Promise.resolve();
        const value = referralId == null
          ? String(referral?.referral_id || '').trim()
          : String(referralId || '').trim();
        if (!value) {
          referral = null;
          phase = 'empty';
          status = 'Create a human referral first.';
          return;
        }
        referral = await client.getReferral(value);
        if (referral.aid_promised || referral.emergency || referral.live_email) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        phase = 'success';
        status = referral.status === 'PENDING_CONSENT'
          ? 'Human referral pending consent. No aid promised.'
          : `Referral ${String(referral.status).toLowerCase()}. No aid promised.`;
      });
    },
    async approveReferral() {
      return run(async () => {
        if (!referral?.referral_id) throw new Error('Create a referral first.');
        const expectedReferralId = referral.referral_id;
        const decided = rejectRecordedStatus(await client.decideReferral({
          requestId: newRequestId('pas'),
          referralId: expectedReferralId,
          decision: 'APPROVED'
        }), 'APPROVED');
        if (decided.aid_promised || decided.emergency || decided.live_email) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        if (decided.referral_id && decided.referral_id !== expectedReferralId) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        referral = rejectRecordedStatus(await client.getReferral(expectedReferralId), 'APPROVED');
        if (referral.aid_promised || referral.emergency || referral.live_email) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        rejectReferralConsent(referral);
        if (referral?.referral_id && referral.referral_id !== expectedReferralId) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        if (decided.ministry_id && referral?.ministry_id && referral.ministry_id !== decided.ministry_id) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        if (decided.content_hash && referral?.content_hash && referral.content_hash !== decided.content_hash) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        if (decided.triage_request_id && referral?.triage_request_id && referral.triage_request_id !== decided.triage_request_id) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        if (decided.shared_fields != null && referral?.shared_fields != null && JSON.stringify(referral.shared_fields) !== JSON.stringify(decided.shared_fields)) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        route = 'referral';
        phase = 'success';
        status = 'Referral approved by the requester. No aid promised.';
      });
    },
    async declineReferral() {
      return run(async () => {
        if (!referral?.referral_id) throw new Error('Create a referral first.');
        const expectedReferralId = referral.referral_id;
        const decided = rejectRecordedStatus(await client.decideReferral({
          requestId: newRequestId('pas'),
          referralId: expectedReferralId,
          decision: 'DECLINED'
        }), 'DECLINED');
        if (decided.aid_promised || decided.emergency || decided.live_email) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        if (decided.referral_id && decided.referral_id !== expectedReferralId) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        referral = rejectRecordedStatus(await client.getReferral(expectedReferralId), 'DECLINED');
        if (referral.aid_promised || referral.emergency || referral.live_email) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        rejectReferralConsent(referral);
        if (referral?.referral_id && referral.referral_id !== expectedReferralId) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        if (decided.ministry_id && referral?.ministry_id && referral.ministry_id !== decided.ministry_id) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        if (decided.content_hash && referral?.content_hash && referral.content_hash !== decided.content_hash) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        if (decided.triage_request_id && referral?.triage_request_id && referral.triage_request_id !== decided.triage_request_id) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        if (decided.shared_fields != null && referral?.shared_fields != null && JSON.stringify(referral.shared_fields) !== JSON.stringify(decided.shared_fields)) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        route = 'referral';
        phase = 'success';
        status = 'Referral declined. No aid promised.';
      });
    },
    async withdrawReferral() {
      return run(async () => {
        if (!referral?.referral_id) throw new Error('Create a referral first.');
        const expectedReferralId = referral.referral_id;
        const decided = rejectRecordedStatus(await client.decideReferral({
          requestId: newRequestId('pas'),
          referralId: expectedReferralId,
          decision: 'WITHDRAWN'
        }), 'WITHDRAWN');
        if (decided.aid_promised || decided.emergency || decided.live_email) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        if (decided.referral_id && decided.referral_id !== expectedReferralId) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        referral = rejectRecordedStatus(await client.getReferral(expectedReferralId), 'WITHDRAWN');
        if (referral.aid_promised || referral.emergency || referral.live_email) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        rejectReferralConsent(referral);
        if (referral?.referral_id && referral.referral_id !== expectedReferralId) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        if (decided.ministry_id && referral?.ministry_id && referral.ministry_id !== decided.ministry_id) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        if (decided.content_hash && referral?.content_hash && referral.content_hash !== decided.content_hash) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        if (decided.triage_request_id && referral?.triage_request_id && referral.triage_request_id !== decided.triage_request_id) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        if (decided.shared_fields != null && referral?.shared_fields != null && JSON.stringify(referral.shared_fields) !== JSON.stringify(decided.shared_fields)) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        route = 'referral';
        phase = 'success';
        status = 'Referral withdrawn. No aid promised.';
      });
    },
    async openAccessibleMedia(mediaPublicId) {
      return run(async () => {
        route = 'media';
        const value = mediaPublicId == null
          ? String(accessibleMedia?.media_public_id || 'acc-pub-media-0001').trim()
          : String(mediaPublicId || '').trim();
        if (!value) {
          accessibleMedia = null;
          phase = 'empty';
          status = 'Choose published captioned media first.';
          return;
        }
        accessibleMedia = await client.getAccessibleMedia(value);
        if (accessibleMedia.live_email || accessibleMedia.aid_promised || accessibleMedia.live_recording || accessibleMedia.live_stream) {
          throw new Error('Parish assistance app refused live email.');
        }
        route = 'media';
        phase = accessibleMedia?.media_public_id || accessibleMedia?.title ? 'success' : 'empty';
        status = accessibleMedia?.media_public_id || accessibleMedia?.title
          ? 'Published captions. This is not a live parish recording.'
          : 'Choose published captioned media first.';
      });
    },
    async openNotice(deliveryId) {
      return run(async () => {
        route = 'notice';
        const value = deliveryId == null
          ? String(selectedNotice?.delivery_id || '').trim()
          : String(deliveryId || '').trim();
        if (!value) {
          selectedNotice = null;
          phase = 'empty';
          status = 'Choose a queued notice first.';
          return;
        }
        selectedNotice = await client.getNotice(value);
        if (selectedNotice.live_email || selectedNotice.sensitive_payload) {
          throw new Error('Parish assistance app refused live email.');
        }
        route = 'notice';
        phase = selectedNotice?.delivery_id ? 'success' : 'empty';
        status = selectedNotice?.delivery_state === 'FAILED'
          ? 'Notice delivery failed. Safe copy only. No live email was sent.'
          : selectedNotice?.delivery_id
            ? 'Queued notice. Safe copy only. No sensitive payload. No live email was sent.'
            : 'Choose a queued notice first.';
      });
    },
    async markNoticeFailed(deliveryId) {
      return run(async () => {
        route = 'notice';
        const value = deliveryId == null
          ? String(selectedNotice?.delivery_id || '').trim()
          : String(deliveryId || '').trim();
        if (!value) throw new Error('Choose a queued notice first.');
        const expectedRequestId = selectedNotice?.delivery_id === value
          ? String(selectedNotice.request_id || '')
          : '';
        const expectedTemplate = selectedNotice?.delivery_id === value
          ? String(selectedNotice.template_code || '')
          : '';
        const expectedSafeCopy = selectedNotice?.delivery_id === value
          ? String(selectedNotice.safe_copy || '')
          : '';
        const expectedChannel = selectedNotice?.delivery_id === value
          ? String(selectedNotice.channel || '')
          : '';
        const expectedCreatedAt = selectedNotice?.delivery_id === value && selectedNotice.created_at != null
          ? Number(selectedNotice.created_at)
          : null;
        const failed = await client.failNotice({
          requestId: newRequestId('pas'),
          deliveryId: value
        });
        if (failed.live_email || failed.sensitive_payload || (failed.delivery_state && failed.delivery_state !== 'FAILED')) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (failed.channel && failed.channel !== 'IN_APP' && failed.channel !== 'EMAIL_QUEUED') {
          throw new Error('Parish assistance app refused live email.');
        }
        if (failed.delivery_id && failed.delivery_id !== value) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (expectedRequestId && failed.request_id && failed.request_id !== expectedRequestId) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (expectedTemplate && failed.template_code && failed.template_code !== expectedTemplate) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (expectedSafeCopy && failed.safe_copy && failed.safe_copy !== expectedSafeCopy) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (expectedChannel && failed.channel && failed.channel !== expectedChannel) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (expectedCreatedAt != null && failed.created_at != null && Number(failed.created_at) !== expectedCreatedAt) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (failed.faith_scope && failed.faith_scope !== 'CATHOLIC') {
          throw new Error('Parish assistance app refused live email.');
        }
        selectedNotice = await client.getNotice(value);
        if (selectedNotice.live_email || selectedNotice.sensitive_payload || (selectedNotice.delivery_state && selectedNotice.delivery_state !== 'FAILED')) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (selectedNotice.channel && selectedNotice.channel !== 'IN_APP' && selectedNotice.channel !== 'EMAIL_QUEUED') {
          throw new Error('Parish assistance app refused live email.');
        }
        if (selectedNotice.delivery_id && selectedNotice.delivery_id !== value) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (expectedRequestId && selectedNotice?.request_id && selectedNotice.request_id !== expectedRequestId) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (expectedTemplate && selectedNotice?.template_code && selectedNotice.template_code !== expectedTemplate) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (expectedSafeCopy && selectedNotice?.safe_copy && selectedNotice.safe_copy !== expectedSafeCopy) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (expectedChannel && selectedNotice?.channel && selectedNotice.channel !== expectedChannel) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (expectedCreatedAt != null && selectedNotice?.created_at != null && Number(selectedNotice.created_at) !== expectedCreatedAt) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (selectedNotice?.faith_scope && selectedNotice.faith_scope !== 'CATHOLIC') {
          throw new Error('Parish assistance app refused live email.');
        }
        if (failed.request_id && selectedNotice?.request_id && selectedNotice.request_id !== failed.request_id) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (failed.template_code && selectedNotice?.template_code && selectedNotice.template_code !== failed.template_code) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (failed.safe_copy && selectedNotice?.safe_copy && selectedNotice.safe_copy !== failed.safe_copy) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (failed.channel && selectedNotice?.channel && selectedNotice.channel !== failed.channel) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (failed.created_at != null && selectedNotice?.created_at != null && Number(selectedNotice.created_at) !== Number(failed.created_at)) {
          throw new Error('Parish assistance app refused live email.');
        }
        route = 'notice';
        phase = 'success';
        status = 'Notice delivery failed. Safe copy only. No live email was sent.';
      });
    },
    async openStatusEvent(eventId) {
      return run(async () => {
        route = 'status-event';
        const value = eventId == null
          ? String(selectedStatusEvent?.event_id || '').trim()
          : String(eventId || '').trim();
        if (!value) {
          selectedStatusEvent = null;
          phase = 'empty';
          status = 'Choose a status event first.';
          return;
        }
        selectedStatusEvent = await client.getStatusEvent(value);
        if (selectedStatusEvent.live_email || selectedStatusEvent.emergency || selectedStatusEvent.aid_promised) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        route = 'status-event';
        phase = selectedStatusEvent?.event_id ? 'success' : 'empty';
        status = selectedStatusEvent?.event_id
          ? 'Recorded status. No aid promised. No live email.'
          : 'Choose a status event first.';
      });
    },
    async openNotices(requestId, {fromQueue} = {}) {
      return run(async () => {
        returnRoute = fromQueue ? 'queue' : 'home';
        route = 'notices';
        const value = requestId == null
          ? String(selected?.request_id || '').trim()
          : String(requestId || '').trim();
        if (!value) {
          selected = null;
          phase = 'empty';
          status = 'Choose a request first.';
          return;
        }
        selected = await client.getRequest(value);
        assertRequestClosed(selected);
        selected = {...selected, public_directory: false, live_email: false};
        const notices = selected.notices || [];
        phase = notices.length || selected.appointments?.length || selected.status_events?.length ? 'success' : 'empty';
        status = notices.some((item) => item.channel === 'EMAIL_QUEUED')
          ? 'Notices include EMAIL_QUEUED. No live email was sent.'
          : 'No queued notices yet.';
      });
    },
    async openQueueRequest(requestId) {
      return run(async () => {
        returnRoute = 'queue';
        route = 'notices';
        const value = requestId == null
          ? String(selected?.request_id || '').trim()
          : String(requestId || '').trim();
        if (!value) {
          selected = null;
          phase = 'empty';
          status = 'Choose a request first.';
          return;
        }
        selected = await client.getRequest(value);
        assertRequestClosed(selected);
        selected = {...selected, public_directory: false, live_email: false};
        const notices = selected.notices || [];
        phase = notices.length || selected.appointments?.length || selected.status_events?.length ? 'success' : 'empty';
        status = notices.some((item) => item.channel === 'EMAIL_QUEUED')
          ? 'Notices include EMAIL_QUEUED. No live email was sent.'
          : 'Open request. Assign from the queue. Email stays queued.';
      });
    },
    async openSettings() {
      return run(async () => {
        route = 'settings';
        preferences = await client.getPreferences();
        if (preferences.live_email || preferences.emergency || preferences.aid_promised) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (preferences.module_admin_grant || preferences.other_parish) {
          throw new Error('Parish assistance app refused a module-administrator grant.');
        }
        if (preferences.notification_channel && preferences.notification_channel !== 'IN_APP_QUEUED') {
          throw new Error('Parish assistance app refused live email.');
        }
        const mine = await client.listMine();
        requests = Array.isArray(mine.items) ? mine.items : [];
        phase = preferences?.account_subject ? 'success' : 'empty';
        status = preferences?.notification_channel === 'IN_APP_QUEUED'
          ? 'Notification channel is IN_APP_QUEUED. No live email. Not 911.'
          : 'Privacy and notification preferences. Email stays queued.';
      });
    },
    async saveSettings() {
      return run(async () => {
        route = 'settings';
        const saved = await client.savePreferences({requestId: newRequestId('pas'), language: 'en', largeText: true, highContrast: true, reduceMotion: true});
        if (saved.live_email || saved.emergency || saved.aid_promised || saved.notification_channel !== 'IN_APP_QUEUED' || saved.hebrew_yiddish_approved || saved.module_admin_grant) {
          throw new Error('Parish assistance app refused live email.');
        }
        rejectParishPreferences(saved);
        assertSettingsSaveClosed(saved);
        preferences = await client.getPreferences();
        if (preferences.live_email || preferences.emergency || preferences.aid_promised || preferences.notification_channel !== 'IN_APP_QUEUED' || preferences.hebrew_yiddish_approved || preferences.module_admin_grant) {
          throw new Error('Parish assistance app refused live email.');
        }
        rejectParishPreferences(preferences);
        assertSettingsSaveClosed(preferences);
        if (saved?.account_subject && preferences?.account_subject && preferences.account_subject !== saved.account_subject) {
          throw new Error('Parish assistance app refused live email.');
        }
        if (saved?.request_count != null && preferences?.request_count != null && Number(preferences.request_count) !== Number(saved.request_count)) {
          throw new Error('Parish assistance app refused live email.');
        }
        route = 'settings';
        const kept = Boolean(preferences?.account_subject);
        phase = kept ? 'success' : 'empty';
        status = kept
          ? 'Notification channel is IN_APP_QUEUED. Language stays English. Large text on. High contrast on. Reduce motion on. Dual entry is never skipped. No live WCAG. No live email. Not 911.'
          : 'Sign in to load notification preferences. Email stays queued.';
      });
    },
    async refuseAdminConfig() {
      return run(async () => {
        route = 'admin-config';
        await client.refuseAdminConfig({requestId: newRequestId('pas')});
      });
    },
    openTriage() {
      route = 'triage';
      phase = triage ? 'success' : 'empty';
      error = null;
      status = 'Human triage. No aid is promised. This is not 911.';
      return view();
    },
    openHome() {
      returnRoute = 'home';
      route = 'home';
      phase = categories.length ? 'success' : 'empty';
      return view();
    }
  };
}
