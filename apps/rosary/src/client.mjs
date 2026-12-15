import {createJsonClient} from '../../shared/http-client.mjs';
import {attachWebsiteSurfaceAdapter} from '../../shared/website-surface-adapter.mjs';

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
    getAccount(accountId) {
      return json(`/api/rosary/accounts/${encodeURIComponent(accountId)}`);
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
    getPrayer(sessionId) {
      return json(`/api/rosary/prayer-sessions/${encodeURIComponent(sessionId)}`);
    },
    reconcilePrayer({requestId, sessionId}) {
      return json(`/api/rosary/prayer-sessions/${encodeURIComponent(sessionId)}/reconcile`, {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          hardware: false,
          illuminated: false,
          live_email: false
        })
      });
    },
    getReminders() {
      return json('/api/rosary/reminders');
    },
    getReminder(preferenceId) {
      return json(`/api/rosary/reminders/${encodeURIComponent(preferenceId)}`);
    },
    saveReminders({requestId, localHour, timezone, channel, cadence, quietHoursStart, quietHoursEnd}) {
      const body = {
        request_id: requestId,
        local_hour: localHour,
        timezone,
        channel
      };
      if (cadence) body.cadence = cadence;
      if (quietHoursStart != null) body.quiet_hours_start = quietHoursStart;
      if (quietHoursEnd != null) body.quiet_hours_end = quietHoursEnd;
      return json('/api/rosary/reminders', {
        method: 'POST',
        body: JSON.stringify(body)
      });
    },
    listGroups() {
      return json('/api/rosary/groups');
    },
    createGroup({requestId, publicSlug, displayName, groupKind}) {
      const body = {
        request_id: requestId,
        public_slug: publicSlug,
        display_name: displayName
      };
      if (groupKind) body.group_kind = groupKind;
      return json('/api/rosary/groups', {
        method: 'POST',
        body: JSON.stringify(body)
      });
    },
    listOpenGroups() {
      return json('/api/rosary/groups/open');
    },
    getGroup(groupId) {
      return json(`/api/rosary/groups/${encodeURIComponent(groupId)}`);
    },
    joinGroup({requestId, groupId}) {
      return json(`/api/rosary/groups/${encodeURIComponent(groupId)}/join`, {
        method: 'POST',
        body: JSON.stringify({request_id: requestId})
      });
    },
    leaveGroup({requestId, groupId}) {
      return json(`/api/rosary/groups/${encodeURIComponent(groupId)}/leave`, {
        method: 'POST',
        body: JSON.stringify({request_id: requestId})
      });
    },
    listGroupInvites(groupId) {
      return json(`/api/rosary/groups/${encodeURIComponent(groupId)}/invites`);
    },
    createGroupInvite({requestId, groupId, invitedLabel}) {
      return json(`/api/rosary/groups/${encodeURIComponent(groupId)}/invites`, {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          invited_label: invitedLabel
        })
      });
    },
    acceptGroupInvite({requestId, groupId, inviteId}) {
      return json(`/api/rosary/groups/${encodeURIComponent(groupId)}/invites/${encodeURIComponent(inviteId)}/accept`, {
        method: 'POST',
        body: JSON.stringify({request_id: requestId})
      });
    },
    declineGroupInvite({requestId, groupId, inviteId}) {
      return json(`/api/rosary/groups/${encodeURIComponent(groupId)}/invites/${encodeURIComponent(inviteId)}/decline`, {
        method: 'POST',
        body: JSON.stringify({request_id: requestId})
      });
    },
    listCapabilities() {
      return json('/api/rosary/capabilities');
    },
    getCapability(capabilityId) {
      return json(`/api/rosary/capabilities/${encodeURIComponent(capabilityId)}`);
    },
    listDevices() {
      return json('/api/rosary/devices');
    },
    getDevice(deviceId) {
      return json(`/api/rosary/devices/${encodeURIComponent(deviceId)}`);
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
    disconnectDevice({requestId, deviceId}) {
      return json(`/api/rosary/devices/${encodeURIComponent(deviceId)}/disconnect`, {
        method: 'POST',
        body: JSON.stringify({request_id: requestId})
      });
    },
    requestLighting({requestId, deviceId}) {
      return json(`/api/rosary/devices/${encodeURIComponent(deviceId)}/lighting`, {
        method: 'POST',
        body: JSON.stringify({request_id: requestId})
      });
    },
    refuseClaimProof({requestId, deviceId}) {
      return json(`/api/rosary/devices/${encodeURIComponent(deviceId)}/claim-proof`, {
        method: 'POST',
        body: JSON.stringify({request_id: requestId})
      });
    },
    queueDeviceNotice({requestId, deviceId}) {
      return json(`/api/rosary/devices/${encodeURIComponent(deviceId)}/notices`, {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          channel: 'IN_APP_QUEUED',
          live_email: false
        })
      });
    },
    listLiveSessions() {
      return json('/api/rosary/live-sessions');
    },
    getLiveSession(sessionId) {
      return json(`/api/rosary/live-sessions/${encodeURIComponent(sessionId)}`);
    },
    joinLiveSession({requestId, sessionId}) {
      return json(`/api/rosary/live-sessions/${encodeURIComponent(sessionId)}/join`, {
        method: 'POST',
        body: JSON.stringify({request_id: requestId})
      });
    },
    createLiveSession({requestId, title, mysterySet, startsAt}) {
      return json('/api/rosary/live-sessions', {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          title,
          mystery_set: mysterySet,
          starts_at: startsAt
        })
      });
    },
    leaveLiveSession({requestId, sessionId}) {
      return json(`/api/rosary/live-sessions/${encodeURIComponent(sessionId)}/leave`, {
        method: 'POST',
        body: JSON.stringify({request_id: requestId})
      });
    },
    listMemorials() {
      return json('/api/rosary/memorial-intents');
    },
    getMemorial(memorialId) {
      return json(`/api/rosary/memorial-intents/${encodeURIComponent(memorialId)}`);
    },
    createMemorial({requestId, amountCents = 100}) {
      return json('/api/rosary/memorial-intents', {
        method: 'POST',
        body: JSON.stringify({request_id: requestId, amount_cents: amountCents})
      });
    },
    refuseMemorialCheckout({requestId}) {
      return json('/api/rosary/memorial/checkout', {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          charge_for_prayer: true
        })
      });
    },
    refuseOrganizationFinance() {
      return json('/api/rosary/organizations/finance-summary');
    },
    getRosaryAdmin() {
      return json('/api/rosary/admin');
    },
    refuseRosaryAdmin({requestId}) {
      return json('/api/rosary/admin', {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          module_admin_grant: true
        })
      });
    },
    getSettings() {
      return json('/api/rosary/settings');
    },
    saveSettings({requestId, localHour = 8, timezone = 'America/New_York', largeText = false, highContrast = false, reduceMotion = false}) {
      return json('/api/rosary/settings', {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          local_hour: localHour,
          timezone,
          channel: 'NONE',
          preferred_language: 'en',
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
    ...attachWebsiteSurfaceAdapter(json)
  };
}
