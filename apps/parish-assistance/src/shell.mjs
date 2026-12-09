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
  let accessibilityFacts = [];
  let accommodation = null;
  let triage = null;
  let appointment = null;
  let referral = null;
  let accessibleMedia = null;
  let error = null;
  let status = APP_NOTICE;

  function emptyLabel() {
    switch (route) {
      case 'sign-in': return 'Sign in to request help or open the minister queue.';
      case 'home': return 'No assistance request yet.';
      case 'request': return 'Describe the request before submitting.';
      case 'queue': return 'No open requests or proposed assignments.';
      case 'notices': return 'No queued notices yet.';
      case 'accessibility': return 'No accessibility fact is published yet.';
      case 'triage': return 'Submit a need for human triage. No aid promised.';
      default: return 'Nothing to show yet.';
    }
  }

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
      accessibilityFacts,
      accommodation,
      triage,
      appointment,
      referral,
      accessibleMedia,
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
      accessibilityFacts = [];
      accommodation = null;
      triage = null;
      appointment = null;
      referral = null;
      accessibleMedia = null;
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
      return run(async () => {
        const text = String(notes || '').trim();
        if (!text) throw new Error('Describe the request before submitting.');
        if (!categoryId) throw new Error('Choose a category.');
        await client.createRequest({
          requestId: newRequestId('pas'),
          categoryId,
          summary: text
        });
        notes = '';
        const mine = await client.listMine();
        requests = Array.isArray(mine.items) ? mine.items : [];
        route = 'home';
        phase = 'success';
        status = 'Submitted for a human minister. Not emergency dispatch.';
      });
    },
    async submitOnBehalf() {
      return run(async () => {
        const text = String(notes || '').trim();
        if (!text) throw new Error('Describe the request before submitting.');
        if (!categoryId) throw new Error('Choose a category.');
        await client.createRequest({
          requestId: newRequestId('pas'),
          categoryId,
          summary: text,
          forSelf: false,
          authorityNote: 'Requesting for a household member with their consent. No live email.'
        });
        notes = '';
        const mine = await client.listMine();
        requests = Array.isArray(mine.items) ? mine.items : [];
        route = 'home';
        phase = 'success';
        status = 'Submitted on behalf of another person. Notices stay queued.';
      });
    },
    async cancelRequest(assistanceRequestId) {
      return run(async () => {
        await client.recordStatus({
          requestId: newRequestId('pas'),
          assistanceRequestId,
          toStatus: 'CANCELLED',
          note: 'Requester cancelled before assignment. No availability promise.'
        });
        const mine = await client.listMine();
        requests = Array.isArray(mine.items) ? mine.items : [];
        selected = await client.getRequest(assistanceRequestId);
        route = 'notices';
        phase = 'success';
        status = 'Request cancelled. Notices stay queued. No live email.';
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
        queue = await client.ministerQueue();
        const openCount = queue.open_requests?.length || 0;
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
    async rejectAssignment(assignmentId) {
      return run(async () => {
        await client.decide({
          requestId: newRequestId('pas'),
          assignmentId,
          decision: 'REJECTED'
        });
        queue = await client.ministerQueue();
        route = 'queue';
        phase = queue.open_requests?.length || queue.proposed_assignments?.length ? 'success' : 'empty';
        status = 'Minister declined. The request stays in human routing.';
      });
    },
    async proposeAppointment(assistanceRequestId, assignmentId, contactMode = 'IN_PERSON', startsAt = 1_900_000_000, endsAt = 1_900_003_600) {
      return run(async () => {
        await client.proposeAppointment({
          requestId: newRequestId('pas'),
          assistanceRequestId,
          assignmentId,
          startsAt,
          endsAt,
          contactMode
        });
        selected = await client.getRequest(assistanceRequestId);
        route = 'notices';
        phase = 'success';
        status = contactMode === 'VIDEO'
          ? 'Video appointment proposed. No live email.'
          : contactMode === 'PHONE'
            ? 'Phone appointment proposed. No live email.'
            : 'Appointment proposed. No live email.';
      });
    },
    async confirmAppointment(appointmentId, assistanceRequestId) {
      return run(async () => {
        await client.confirmAppointment({
          requestId: newRequestId('pas'),
          appointmentId
        });
        selected = await client.getRequest(assistanceRequestId);
        appointment = await client.getAppointment(appointmentId);
        route = 'notices';
        phase = 'success';
        status = 'Appointment confirmed in-app. No live email.';
      });
    },
    async openAccessibility(parishId) {
      return run(async () => {
        route = 'accessibility';
        const payload = await client.listAccessibility(parishId);
        accessibilityFacts = Array.isArray(payload.items) ? payload.items : [];
        route = 'accessibility';
        phase = accessibilityFacts.length ? 'success' : 'empty';
        status = accessibilityFacts.length
          ? 'Published accessibility facts. Fixture data is not a live survey.'
          : 'No accessibility fact is published yet.';
      });
    },
    async submitAccommodation() {
      return run(async () => {
        const text = String(notes || '').trim();
        if (!text) throw new Error('Describe the accommodation need.');
        accommodation = await client.submitAccommodation({
          requestId: newRequestId('pas'),
          needSummary: text,
          preferredContact: 'in-app'
        });
        if (accommodation.availability_promised || accommodation.live_email) {
          throw new Error('Parish assistance app refused an availability promise.');
        }
        notes = '';
        route = 'accessibility';
        phase = 'success';
        status = 'Accommodation request submitted. Availability is not promised.';
      });
    },
    async submitTriage() {
      return run(async () => {
        const text = String(notes || '').trim();
        if (!text) throw new Error('Describe the need before triage.');
        triage = await client.submitTriage({
          requestId: newRequestId('pas'),
          needSummary: text,
          safeContactPreference: 'in-app'
        });
        if (triage.aid_promised || triage.emergency) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        notes = '';
        route = 'triage';
        phase = 'success';
        status = 'Triage submitted for a human coordinator. No aid promised.';
      });
    },
    async decideTriage() {
      return run(async () => {
        if (!triage?.triage_request_id) throw new Error('Submit triage first.');
        triage = {
          ...triage,
          decision: await client.decideTriage({
            requestId: newRequestId('pas'),
            triageRequestId: triage.triage_request_id,
            rationale: 'Human coordinator recorded a triage decision. No aid promised.'
          })
        };
        route = 'triage';
        phase = 'success';
        status = 'Human triage recorded. Autonomous finalization is refused.';
      });
    },
    async createReferral() {
      return run(async () => {
        if (!triage?.triage_request_id) throw new Error('Submit triage first.');
        referral = await client.createReferral({
          requestId: newRequestId('pas'),
          triageRequestId: triage.triage_request_id,
          sharedFields: ['need_summary', 'safe_contact_preference']
        });
        if (referral.aid_promised || referral.emergency || referral.live_email) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        route = 'triage';
        phase = 'success';
        status = 'Human referral pending consent. No aid promised.';
      });
    },
    async approveReferral() {
      return run(async () => {
        if (!referral?.referral_id) throw new Error('Create a referral first.');
        referral = await client.decideReferral({
          requestId: newRequestId('pas'),
          referralId: referral.referral_id,
          decision: 'APPROVED'
        });
        if (referral.aid_promised || referral.emergency) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        route = 'triage';
        phase = 'success';
        status = 'Referral approved by the requester. No aid promised.';
      });
    },
    async declineReferral() {
      return run(async () => {
        if (!referral?.referral_id) throw new Error('Create a referral first.');
        referral = await client.decideReferral({
          requestId: newRequestId('pas'),
          referralId: referral.referral_id,
          decision: 'DECLINED'
        });
        if (referral.aid_promised || referral.emergency) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        route = 'triage';
        phase = 'success';
        status = 'Referral declined. No aid promised.';
      });
    },
    async withdrawReferral() {
      return run(async () => {
        if (!referral?.referral_id) throw new Error('Create a referral first.');
        referral = await client.decideReferral({
          requestId: newRequestId('pas'),
          referralId: referral.referral_id,
          decision: 'WITHDRAWN'
        });
        if (referral.aid_promised || referral.emergency) {
          throw new Error('Parish assistance app refused automated aid.');
        }
        route = 'triage';
        phase = 'success';
        status = 'Referral withdrawn. No aid promised.';
      });
    },
    async openAccessibleMedia(mediaPublicId = 'acc-pub-media-0001') {
      return run(async () => {
        accessibleMedia = await client.getAccessibleMedia(mediaPublicId);
        route = 'accessibility';
        phase = 'success';
        status = 'Published captions. This is not a live parish recording.';
      });
    },
    async openNotices(requestId) {
      return run(async () => {
        route = 'notices';
        selected = await client.getRequest(requestId);
        const notices = selected.notices || [];
        phase = notices.length || selected.appointments?.length || selected.status_events?.length ? 'success' : 'empty';
        status = notices.some((item) => item.channel === 'EMAIL_QUEUED')
          ? 'Notices include EMAIL_QUEUED. No live email was sent.'
          : 'No queued notices yet.';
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
      route = 'home';
      phase = categories.length ? 'success' : 'empty';
      return view();
    }
  };
}
