import {createJsonClient} from '../../shared/http-client.mjs';
import {attachWebsiteSurfaceAdapter} from '../../shared/website-surface-adapter.mjs';

export function createMyWorksApi({baseUrl, fetchImpl = fetch, getSubject} = {}) {
  const inner = createJsonClient({baseUrl, fetchImpl});
  function json(path, init = {}) {
    const subject = getSubject?.();
    return inner.json(path, init, subject ? {'X-Nyahsark-App-Subject': subject} : {});
  }
  return {
    createProfile({requestId, displayName}) {
      return json('/api/myworks/profiles', {
        method: 'POST',
        body: JSON.stringify({request_id: requestId, display_name: displayName})
      });
    },
    me() {
      return json('/api/myworks/profiles/me');
    },
    getProfile(profileId) {
      return json(`/api/myworks/profiles/${encodeURIComponent(profileId)}`);
    },
    listChurches({city = '', region = '', country = ''} = {}) {
      const params = new URLSearchParams();
      const cityValue = String(city || '').trim();
      const regionValue = String(region || '').trim();
      const countryValue = String(country || '').trim().toUpperCase();
      if (cityValue) params.set('city', cityValue);
      if (regionValue) params.set('region', regionValue);
      if (countryValue) params.set('country', countryValue);
      const suffix = params.toString() ? `?${params}` : '';
      return json(`/api/myworks/churches${suffix}`);
    },
    getChurch(slug) {
      return json(`/api/myworks/churches/${encodeURIComponent(slug)}`);
    },
    searchTestimonies(query = 'mercy') {
      return json(`/api/myworks/testimonies?q=${encodeURIComponent(query)}`);
    },
    createRequest({requestId, category, summary, forSelf = true, authorityNote}) {
      const body = {
        request_id: requestId,
        category,
        summary,
        for_self: forSelf !== false
      };
      if (forSelf === false && authorityNote) body.authority_note = authorityNote;
      return json('/api/myworks/requests', {
        method: 'POST',
        body: JSON.stringify(body)
      });
    },
    listRequests() {
      return json('/api/myworks/requests');
    },
    getRequest(id) {
      return json(`/api/myworks/requests/${encodeURIComponent(id)}`);
    },
    cancelRequest({requestId, assistanceRequestId}) {
      return json(`/api/myworks/requests/${encodeURIComponent(assistanceRequestId)}/cancel`, {
        method: 'POST',
        body: JSON.stringify({request_id: requestId})
      });
    },
    priestQueue() {
      return json('/api/myworks/priest-queue');
    },
    listIntentions() {
      return json('/api/myworks/intentions');
    },
    createIntention({requestId, intentionText}) {
      return json('/api/myworks/intentions', {
        method: 'POST',
        body: JSON.stringify({request_id: requestId, intention_text: intentionText})
      });
    },
    getIntention(intentionId) {
      return json(`/api/myworks/intentions/${encodeURIComponent(intentionId)}`);
    },
    refuseWebsiteOpportunities() {
      return json('/api/app/myworks/opportunities');
    },
    getMyworksAdmin() {
      return json('/api/myworks/admin');
    },
    refuseMyworksAdmin({requestId}) {
      return json('/api/myworks/admin', {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          module_admin_grant: true,
          dispatch: true
        })
      });
    },
    listOpportunities({workCategory = ''} = {}) {
      const value = String(workCategory || '').trim();
      const suffix = value ? `?work_category=${encodeURIComponent(value)}` : '';
      return json(`/api/myworks/opportunities${suffix}`);
    },
    getOpportunity(opportunityId) {
      return json(`/api/myworks/opportunities/${encodeURIComponent(opportunityId)}`);
    },
    signupOpportunity({requestId, opportunityId}) {
      return json(`/api/myworks/opportunities/${encodeURIComponent(opportunityId)}/signup`, {
        method: 'POST',
        body: JSON.stringify({request_id: requestId})
      });
    },
    getSignup(signupId) {
      return json(`/api/myworks/volunteer-signups/${encodeURIComponent(signupId)}`);
    },
    cancelSignup({requestId, signupId}) {
      return json(`/api/myworks/volunteer-signups/${encodeURIComponent(signupId)}/cancel`, {
        method: 'POST',
        body: JSON.stringify({request_id: requestId})
      });
    },
    confirmSignup({requestId, signupId}) {
      return json(`/api/myworks/volunteer-signups/${encodeURIComponent(signupId)}/confirm`, {
        method: 'POST',
        body: JSON.stringify({request_id: requestId})
      });
    },
    listLearn() {
      return json('/api/myworks/learn');
    },
    getLearn(resourceId) {
      return json(`/api/myworks/learn/${encodeURIComponent(resourceId)}`);
    },
    getTestimony(testimonyId) {
      return json(`/api/myworks/testimonies/${encodeURIComponent(testimonyId)}`);
    },
    withdrawTestimony({requestId, testimonyId}) {
      return json(`/api/myworks/testimonies/${encodeURIComponent(testimonyId)}/withdraw`, {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          published: false,
          dispatch: false,
          live_email: false
        })
      });
    },
    archiveTestimony({requestId, testimonyId}) {
      return json(`/api/myworks/testimonies/${encodeURIComponent(testimonyId)}/archive`, {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          consented_archive: true,
          published: false,
          dispatch: false,
          live_email: false
        })
      });
    },
    listArchives() {
      return json('/api/myworks/archives');
    },
    getArchive(archiveId) {
      return json(`/api/myworks/archives/${encodeURIComponent(archiveId)}`);
    },
    listEvents() {
      return json('/api/myworks/events');
    },
    getEvent(eventId) {
      return json(`/api/myworks/events/${encodeURIComponent(eventId)}`);
    },
    subscribeEvent({requestId, eventId}) {
      return json(`/api/myworks/events/${encodeURIComponent(eventId)}/subscribe`, {
        method: 'POST',
        body: JSON.stringify({request_id: requestId})
      });
    },
    unsubscribeEvent({requestId, eventId}) {
      return json(`/api/myworks/events/${encodeURIComponent(eventId)}/unsubscribe`, {
        method: 'POST',
        body: JSON.stringify({request_id: requestId})
      });
    },
    getSettings() {
      return json('/api/myworks/settings');
    },
    saveSettings({
      requestId,
      preferredLanguage = 'en',
      privacyLevel = 'PRIVATE',
      largeText = false,
      highContrast = false,
      reduceMotion = false
    }) {
      return json('/api/myworks/settings', {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          preferred_language: preferredLanguage,
          privacy_level: privacyLevel,
          large_text: largeText,
          high_contrast: highContrast,
          reduce_motion: reduceMotion,
          hebrew_yiddish_approved: false,
          skip_selector: false,
          dual_entry_skipped: false,
          live_wcag_claimed: false
        })
      });
    },
    listCharityIntents() {
      return json('/api/myworks/charity-intents');
    },
    getCharityIntent(charityId) {
      return json(`/api/myworks/charity-intents/${encodeURIComponent(charityId)}`);
    },
    createCharityIntent({requestId, amountCents = 100}) {
      return json('/api/myworks/charity-intents', {
        method: 'POST',
        body: JSON.stringify({request_id: requestId, amount_cents: amountCents})
      });
    },
    listQuestions() {
      return json('/api/myworks/questions');
    },
    getQuestion(questionId) {
      return json(`/api/myworks/questions/${encodeURIComponent(questionId)}`);
    },
    createQuestion({requestId, questionText}) {
      return json('/api/myworks/questions', {
        method: 'POST',
        body: JSON.stringify({request_id: requestId, question_text: questionText})
      });
    },
    reviewQuestion({requestId, questionId}) {
      return json(`/api/myworks/questions/${encodeURIComponent(questionId)}/review`, {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          autonomous_answer: false,
          dispatch: false,
          live_email: false
        })
      });
    },
    refuseClergyProfile({requestId}) {
      return json('/api/myworks/clergy-profiles', {
        method: 'POST',
        body: JSON.stringify({request_id: requestId})
      });
    },
    listInterviews() {
      return json('/api/myworks/interviews');
    },
    getInterview(interviewId) {
      return json(`/api/myworks/interviews/${encodeURIComponent(interviewId)}`);
    },
    createInterview({requestId}) {
      return json('/api/myworks/interviews', {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          consent_recorded: true,
          published: false,
          dispatch: false,
          live_email: false
        })
      });
    },
    ...attachWebsiteSurfaceAdapter(json)
  };
}
