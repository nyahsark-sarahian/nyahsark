import {createJsonClient} from '../../shared/http-client.mjs';

export function createRosaryApi({baseUrl, fetchImpl = fetch, getSubject} = {}) {
  const inner = createJsonClient({baseUrl, fetchImpl});
  function json(path, init = {}) {
    const subject = getSubject?.();
    return inner.json(path, init, subject ? {'X-Nyahsark-App-Subject': subject} : {});
  }
  return {
    createAccount({requestId, displayName}) {
      return json('/api/rosary/accounts', {
        method: 'POST',
        body: JSON.stringify({request_id: requestId, display_name: displayName})
      });
    },
    me() {
      return json('/api/rosary/accounts/me');
    },
    startPrayer({requestId, mysterySet}) {
      return json('/api/rosary/prayer-sessions', {
        method: 'POST',
        body: JSON.stringify({request_id: requestId, mystery_set: mysterySet})
      });
    },
    advancePrayer({requestId, sessionId}) {
      return json(`/api/rosary/prayer-sessions/${encodeURIComponent(sessionId)}/advance`, {
        method: 'POST',
        body: JSON.stringify({request_id: requestId})
      });
    },
    completePrayer({requestId, sessionId}) {
      return json(`/api/rosary/prayer-sessions/${encodeURIComponent(sessionId)}/complete`, {
        method: 'POST',
        body: JSON.stringify({request_id: requestId})
      });
    },
    getReminders() {
      return json('/api/rosary/reminders');
    },
    saveReminders({requestId, localHour, timezone, channel}) {
      return json('/api/rosary/reminders', {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          local_hour: localHour,
          timezone,
          channel
        })
      });
    },
    listGroups() {
      return json('/api/rosary/groups');
    },
    createGroup({requestId, publicSlug, displayName}) {
      return json('/api/rosary/groups', {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          public_slug: publicSlug,
          display_name: displayName
        })
      });
    },
    listOpenGroups() {
      return json('/api/rosary/groups/open');
    },
    joinGroup({requestId, groupId}) {
      return json(`/api/rosary/groups/${encodeURIComponent(groupId)}/join`, {
        method: 'POST',
        body: JSON.stringify({request_id: requestId})
      });
    },
    listCapabilities() {
      return json('/api/rosary/capabilities');
    },
    listDevices() {
      return json('/api/rosary/devices');
    },
    registerDevice({requestId, capabilityId, publicLabel, serialToken}) {
      return json('/api/rosary/devices', {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          capability_id: capabilityId,
          public_label: publicLabel,
          serial_token: serialToken
        })
      });
    },
    listLiveSessions() {
      return json('/api/rosary/live-sessions');
    },
    joinLiveSession({requestId, sessionId}) {
      return json(`/api/rosary/live-sessions/${encodeURIComponent(sessionId)}/join`, {
        method: 'POST',
        body: JSON.stringify({request_id: requestId})
      });
    }
  };
}
