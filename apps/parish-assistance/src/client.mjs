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
    getRequest(id) {
      return json(`/api/parish-assistance/requests/${encodeURIComponent(id)}`);
    }
  };
}
