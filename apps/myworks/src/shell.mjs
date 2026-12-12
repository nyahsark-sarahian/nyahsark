import {APP_NOTICE} from '../../shared/theme.mjs';
import {newRequestId} from '../../shared/ids.mjs';
import {SESSION_EXPIRED, isAuthFailure} from '../../shared/session-guard.mjs';

export const PASTORAL_CATEGORIES = [
  'PRIEST_ASSISTANCE',
  'ANOINTING',
  'HOMEBOUND_COMMUNION',
  'HOSPITAL_VISIT',
  'NONEMERGENCY_APPOINTMENT'
];
export const WORK_CATEGORIES = ['', 'CORPORAL', 'SPIRITUAL'];

export function createMyWorksShell({session, client} = {}) {
  if (!session || !client) throw new Error('MyWorks session and client are required');
  let route = session.getSession() ? 'home' : 'sign-in';
  let phase = 'empty';
  let displayName = session.getSession()?.display_name || '';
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
  let charityIntents = [];
  let selectedCharity = null;
  let questionText = '';
  let questions = [];
  let selectedQuestion = null;
  let error = null;
  let status = APP_NOTICE;

  function emptyLabel() {
    switch (route) {
      case 'sign-in': return 'Create a lay profile to continue.';
      case 'home': return 'Lay Catholic profile. Priest routing stays human.';
      case 'profile': return 'Create a lay profile first.';
      case 'churches': return 'No verified participating church is listed yet.';
      case 'church': return 'Choose a church first.';
      case 'testimonies': return 'No published testimony matches this search.';
      case 'request': return 'Describe the request before submitting.';
      case 'requests': return 'No pastoral request yet.';
      case 'priest-queue': return 'No request is waiting for human priest review.';
      case 'priest-review': return 'Choose a queue item first.';
      case 'request-detail': return 'Choose a request first.';
      case 'intentions': return 'No private prayer intention yet.';
      case 'intention': return 'Choose a prayer intention first.';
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
      default: return 'Nothing to show yet.';
    }
  }

  function clearPrivateState() {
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
    charityIntents = [];
    selectedCharity = null;
    questionText = '';
    questions = [];
    selectedQuestion = null;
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
    if (route !== 'sign-in' && !session.getSession()) expireToSignIn();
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
      charityIntents,
      selectedCharity,
      questionText,
      questions,
      selectedQuestion,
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
    setIntentionText(value) {
      intentionText = value;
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
    setWorkCategory(value) {
      if (value && !WORK_CATEGORIES.includes(value)) throw new Error('Work category is not available.');
      workCategory = value || '';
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
      });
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
      });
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
        const created = await client.createRequest({
          requestId: newRequestId('myw'),
          category,
          summary: text
        });
        if (created.dispatch || created.immediate_availability_promised) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        notes = '';
        const listed = await client.listRequests();
        requests = Array.isArray(listed.items) ? listed.items : [created];
        selectedRequest = await client.getRequest(created.request_id);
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
        phase = 'success';
        status = category === 'ANOINTING'
          ? (created.emergency_guidance || 'Anointing of the Sick submitted for human clergy. Call 911 for an emergency. Not dispatched.')
          : created.emergency_guidance || 'Submitted for human priest routing. Not dispatched.';
      });
    },
    async submitOnBehalf() {
      return run(async () => {
        const text = String(notes || '').trim();
        if (!text) throw new Error('Describe the request before submitting.');
        const created = await client.createRequest({
          requestId: newRequestId('myw'),
          category: 'HOMEBOUND_COMMUNION',
          summary: text,
          forSelf: false,
          authorityNote: 'Requesting for a household member with their consent. No dispatch.'
        });
        if (created.dispatch || created.immediate_availability_promised || created.for_self) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        notes = '';
        const listed = await client.listRequests();
        requests = Array.isArray(listed.items) ? listed.items : [created];
        selectedRequest = await client.getRequest(created.request_id);
        if (selectedRequest.dispatch || selectedRequest.immediate_availability_promised || selectedRequest.for_self) {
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
        await client.cancelRequest({
          requestId: newRequestId('myw'),
          assistanceRequestId: value
        });
        const listed = await client.listRequests();
        requests = Array.isArray(listed.items) ? listed.items : [];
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
        phase = 'success';
        status = 'Request cancelled. Human routing. No priest is promised.';
      });
    },
    async openPriestQueue() {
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
        const created = await client.createIntention({
          requestId: newRequestId('myw'),
          intentionText: text
        });
        if (created.dispatch) throw new Error('MyWorks app refused a dispatch promise.');
        intentionText = '';
        const payload = await client.listIntentions();
        intentions = Array.isArray(payload.items) ? payload.items : [];
        selectedIntention = await client.getIntention(created.intention_id);
        if (selectedIntention.dispatch) throw new Error('MyWorks app refused a dispatch promise.');
        if (selectedIntention.privacy_scope && selectedIntention.privacy_scope !== 'PRIVATE') {
          throw new Error('MyWorks app refused a public prayer intention.');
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
        opportunities = Array.isArray(payload.items) ? payload.items : [];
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
        if (created.dispatch) throw new Error('MyWorks app refused a dispatch promise.');
        const payload = await client.listOpportunities({workCategory});
        opportunities = Array.isArray(payload.items) ? payload.items : [];
        selectedOpportunity = await client.getOpportunity(opportunityId);
        if (selectedOpportunity.dispatch) throw new Error('MyWorks app refused a dispatch promise.');
        selectedSignup = created.signup_id ? await client.getSignup(created.signup_id) : created;
        if (selectedSignup.dispatch) throw new Error('MyWorks app refused a dispatch promise.');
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
        if (selectedSignup.dispatch) throw new Error('MyWorks app refused a dispatch promise.');
        phase = selectedSignup?.signup_id ? 'success' : 'empty';
        status = selectedSignup?.signup_id
          ? 'Volunteer signup requested. A human still reviews it.'
          : 'Request volunteer signup first.';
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
          ? 'Published lay testimony. Not dispatched.'
          : 'Choose a published testimony first.';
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
    async openSettings() {
      return run(async () => {
        route = 'settings';
        settings = await client.getSettings();
        profile = settings;
        if (settings.dispatch || settings.live_email || settings.hebrew_yiddish_approved) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (settings.privacy_level && settings.privacy_level !== 'PRIVATE') {
          throw new Error('MyWorks app refused a public lay profile.');
        }
        route = 'settings';
        phase = settings?.profile_id ? 'success' : 'empty';
        status = settings?.profile_id
          ? `Language ${settings.preferred_language || 'en'}. Profile stays PRIVATE. Hebrew and Yiddish stay unapproved.`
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
        const created = await client.createCharityIntent({requestId: newRequestId('myw')});
        if (created.charged || created.live_email || created.dispatch) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        const listed = await client.listCharityIntents();
        charityIntents = Array.isArray(listed.items) ? listed.items : [];
        selectedCharity = await client.getCharityIntent(created.charity_id || created.intent_id);
        if (selectedCharity.charged || selectedCharity.live_email || selectedCharity.dispatch) {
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
        if (created.autonomous_answer || created.dispatch || !created.human_review) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        questionText = '';
        const listed = await client.listQuestions();
        questions = Array.isArray(listed.items) ? listed.items : [];
        selectedQuestion = await client.getQuestion(created.question_id || created.intention_id);
        if (selectedQuestion.autonomous_answer || selectedQuestion.dispatch) {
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
        status = selectedQuestion?.question_id || selectedQuestion?.intention_id
          ? 'Theological question. Human review. No autonomous answer.'
          : 'Submit a safeguarded theological question first.';
      });
    },
    async refreshProfile() {
      return run(async () => {
        profile = await client.me();
        if (profile.storefront_inferred || profile.dispatch) {
          throw new Error('MyWorks app refused a dispatch promise.');
        }
        if (profile.privacy_level && profile.privacy_level !== 'PRIVATE') {
          throw new Error('MyWorks app refused a public lay profile.');
        }
        route = 'home';
        phase = 'success';
        status = 'Lay Catholic profile reloaded. Priest routing stays human.';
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
        route = 'profile';
        phase = profile?.profile_id ? 'success' : 'empty';
        status = profile?.profile_id
          ? 'Lay Catholic profile. Priest routing stays human. No dispatch.'
          : 'Create a lay profile first.';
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
        const listed = await client.listRequests();
        requests = Array.isArray(listed.items) ? listed.items : [];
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
