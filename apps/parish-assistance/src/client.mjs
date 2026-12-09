import {createJsonClient} from '../../shared/http-client.mjs';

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
    createRequest({requestId, categoryId, summary}) {
      return json('/api/parish-assistance/requests', {
        method: 'POST',
        body: JSON.stringify({request_id: requestId, category_id: categoryId, summary, for_self: true})
      });
    },
    listMine() {
      return json('/api/parish-assistance/mine');
    },
    ministerQueue() {
      return json('/api/parish-assistance/queue');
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
    getRequest(id) {
      return json(`/api/parish-assistance/requests/${encodeURIComponent(id)}`);
    }
  };
}
