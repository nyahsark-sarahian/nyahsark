import {createJsonClient} from '../../shared/http-client.mjs';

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
    listChurches() {
      return json('/api/myworks/churches');
    },
    createRequest({requestId, category, summary}) {
      return json('/api/myworks/requests', {
        method: 'POST',
        body: JSON.stringify({request_id: requestId, category, summary, for_self: true})
      });
    },
    listRequests() {
      return json('/api/myworks/requests');
    },
    getRequest(id) {
      return json(`/api/myworks/requests/${encodeURIComponent(id)}`);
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
    listOpportunities() {
      return json('/api/myworks/opportunities');
    },
    signupOpportunity({requestId, opportunityId}) {
      return json(`/api/myworks/opportunities/${encodeURIComponent(opportunityId)}/signup`, {
        method: 'POST',
        body: JSON.stringify({request_id: requestId})
      });
    },
    listLearn() {
      return json('/api/myworks/learn');
    }
  };
}
