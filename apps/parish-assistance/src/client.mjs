import {createJsonClient} from '../../shared/http-client.mjs';
import {attachWebsiteSurfaceAdapter} from '../../shared/website-surface-adapter.mjs';

export function createParishAssistanceApi({baseUrl, fetchImpl = fetch, getSubject} = {}) {
  const inner = createJsonClient({baseUrl, fetchImpl});
  function json(path, init = {}) {
    const subject = getSubject?.();
    return inner.json(path, init, subject ? {'X-Nyahsark-App-Subject': subject} : {});
  }
  return {
    listCategories() {
      return json('/api/parish-assistance/categories');
    },
    getCategory(categoryId) {
      return json(`/api/parish-assistance/categories/${encodeURIComponent(categoryId)}`);
    },
    createRequest({requestId, categoryId, summary, forSelf = true, authorityNote}) {
      const body = {
        request_id: requestId,
        category_id: categoryId,
        summary,
        for_self: forSelf !== false
      };
      if (forSelf === false && authorityNote) body.authority_note = authorityNote;
      return json('/api/parish-assistance/requests', {
        method: 'POST',
        body: JSON.stringify(body)
      });
    },
    listMine() {
      return json('/api/parish-assistance/mine');
    },
    getPreferences() {
      return json('/api/parish-assistance/preferences');
    },
    getAdminConfig() {
      return json('/api/parish-assistance/admin-config');
    },
    refuseAdminConfig({requestId}) {
      return json('/api/parish-assistance/admin-config', {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          module_admin_grant: true,
          production_active: true
        })
      });
    },
    getAdminSchedule() {
      return json('/api/parish-assistance/admin-schedule');
    },
    refuseScheduleBook({requestId}) {
      return json('/api/parish-assistance/admin-schedule', {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          book: true,
          full_notes: true,
          live_email: false
        })
      });
    },
    savePreferences({requestId, language = 'en', largeText = false, highContrast = false, reduceMotion = false} = {}) {
      return json('/api/parish-assistance/preferences', {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          language,
          large_text: largeText,
          high_contrast: highContrast,
          reduce_motion: reduceMotion,
          notification_channel: 'IN_APP_QUEUED',
          live_email: false,
          emergency: false,
          aid_promised: false,
          hebrew_yiddish_approved: false,
          skip_selector: false,
          dual_entry_skipped: false,
          live_wcag_claimed: false
        })
      });
    },
    ministerQueue() {
      return json('/api/parish-assistance/queue');
    },
    routingQueue() {
      return json('/api/parish-assistance/routing/queue');
    },
    refuseAdminRouting() {
      return json('/api/admin/parish-assistance/routing/queue');
    },
    assign({requestId, assistanceRequestId, reason}) {
      return json('/api/parish-assistance/assign', {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          assistance_request_id: assistanceRequestId,
          reason
        })
      });
    },
    decide({requestId, assignmentId, decision}) {
      return json(`/api/parish-assistance/assignments/${encodeURIComponent(assignmentId)}/decide`, {
        method: 'POST',
        body: JSON.stringify({request_id: requestId, decision})
      });
    },
    getAssignment(assignmentId) {
      return json(`/api/parish-assistance/assignments/${encodeURIComponent(assignmentId)}`);
    },
    activateAssignment({requestId, assignmentId}) {
      return json(`/api/parish-assistance/assignments/${encodeURIComponent(assignmentId)}/activate`, {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          in_service: false,
          full_notes: false,
          live_email: false
        })
      });
    },
    getStatusEvent(eventId) {
      return json(`/api/parish-assistance/status-events/${encodeURIComponent(eventId)}`);
    },
    proposeAppointment({requestId, assistanceRequestId, assignmentId, startsAt, endsAt, contactMode}) {
      return json('/api/parish-assistance/appointments', {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          assistance_request_id: assistanceRequestId,
          assignment_id: assignmentId,
          starts_at: startsAt,
          ends_at: endsAt,
          contact_mode: contactMode
        })
      });
    },
    confirmAppointment({requestId, appointmentId}) {
      return json(`/api/parish-assistance/appointments/${encodeURIComponent(appointmentId)}/confirm`, {
        method: 'POST',
        body: JSON.stringify({request_id: requestId})
      });
    },
    cancelAppointment({requestId, appointmentId}) {
      return json(`/api/parish-assistance/appointments/${encodeURIComponent(appointmentId)}/cancel`, {
        method: 'POST',
        body: JSON.stringify({request_id: requestId})
      });
    },
    getRequest(id) {
      return json(`/api/parish-assistance/requests/${encodeURIComponent(id)}`);
    },
    correctContact({requestId, assistanceRequestId}) {
      return json(`/api/parish-assistance/requests/${encodeURIComponent(assistanceRequestId)}/contact`, {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          preferred_contact: 'IN_APP',
          live_email: false
        })
      });
    },
    listAccessibility(parishId) {
      const suffix = parishId ? `?parish_id=${encodeURIComponent(parishId)}` : '';
      return json(`/api/parish-assistance/accessibility${suffix}`);
    },
    getAccessibilityFact(factId) {
      return json(`/api/parish-assistance/accessibility/${encodeURIComponent(factId)}`);
    },
    getNotice(deliveryId) {
      return json(`/api/parish-assistance/notices/${encodeURIComponent(deliveryId)}`);
    },
    failNotice({requestId, deliveryId}) {
      return json(`/api/parish-assistance/notices/${encodeURIComponent(deliveryId)}/fail`, {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          live_email: false,
          delivery_state: 'FAILED',
          sensitive_payload: false
        })
      });
    },
    submitAccommodation({requestId, parishId, needSummary, preferredContact}) {
      return json('/api/parish-assistance/accommodation', {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          parish_id: parishId,
          need_summary: needSummary,
          preferred_contact: preferredContact,
          consent_version: 'local-v1'
        })
      });
    },
    getAccommodation(accommodationId) {
      return json(`/api/parish-assistance/accommodation/${encodeURIComponent(accommodationId)}`);
    },
    getTriage(triageRequestId) {
      return json(`/api/parish-assistance/triage/${encodeURIComponent(triageRequestId)}`);
    },
    submitTriage({requestId, parishId, needSummary, safeContactPreference}) {
      return json('/api/parish-assistance/triage', {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          parish_id: parishId,
          need_summary: needSummary,
          safe_contact_preference: safeContactPreference
        })
      });
    },
    decideTriage({requestId, triageRequestId, rationale}) {
      return json('/api/parish-assistance/triage/decide', {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          triage_request_id: triageRequestId,
          rationale
        })
      });
    },
    getAppointment(id) {
      return json(`/api/parish-assistance/appointments/${encodeURIComponent(id)}`);
    },
    createReferral({requestId, triageRequestId, sharedFields}) {
      return json('/api/parish-assistance/referrals', {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          triage_request_id: triageRequestId,
          shared_fields: sharedFields
        })
      });
    },
    decideReferral({requestId, referralId, decision}) {
      return json(`/api/parish-assistance/referrals/${encodeURIComponent(referralId)}/decide`, {
        method: 'POST',
        body: JSON.stringify({request_id: requestId, decision})
      });
    },
    getReferral(referralId) {
      return json(`/api/parish-assistance/referrals/${encodeURIComponent(referralId)}`);
    },
    getAccessibleMedia(mediaPublicId) {
      return json(`/api/parish-assistance/accessible-media/${encodeURIComponent(mediaPublicId)}`);
    },
    recordStatus({requestId, assistanceRequestId, toStatus, note}) {
      return json('/api/parish-assistance/status', {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          assistance_request_id: assistanceRequestId,
          to_status: toStatus,
          note
        })
      });
    },
    ...attachWebsiteSurfaceAdapter(json)
  };
}
