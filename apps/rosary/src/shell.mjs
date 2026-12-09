import {APP_NOTICE} from '../../shared/theme.mjs';
import {newRequestId} from '../../shared/ids.mjs';

export const MYSTERIES = ['Joyful', 'Sorrowful', 'Glorious', 'Luminous'];
const MYSTERY_SET = {
  Joyful: 'JOYFUL',
  Sorrowful: 'SORROWFUL',
  Glorious: 'GLORIOUS',
  Luminous: 'LUMINOUS'
};
export const TOTAL_BEADS = 59;

function slugFromName(value) {
  const slug = String(value || '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return slug.length >= 2 ? slug : 'local-prayer-circle';
}

export function createRosaryShell({session, client} = {}) {
  if (!session || !client) throw new Error('Rosary session and client are required');
  let route = session.getSession() ? 'home' : 'sign-in';
  let phase = 'empty';
  let displayName = session.getSession()?.display_name || '';
  let account = null;
  let mystery = 'Joyful';
  let prayer = null;
  let reminders = null;
  let groups = [];
  let openGroups = [];
  let liveSessions = [];
  let devices = [];
  let groupName = 'Local prayer circle';
  let error = null;
  let status = APP_NOTICE;

  function emptyLabel() {
    switch (route) {
      case 'sign-in': return 'Enter a display name to pray. Hardware is unavailable.';
      case 'home': return 'Sign in to pray. Hardware is unavailable.';
      case 'pray': return 'Start a prayer session first.';
      case 'groups': return 'No prayer group yet.';
      case 'reminders': return 'Reminder delivery stays off.';
      case 'live': return 'No coordinated prayer session is listed yet.';
      case 'devices': return 'No supported hardware matrix is recorded.';
      default: return 'Nothing to show yet.';
    }
  }

  function view() {
    return {
      app: 'rosary',
      route,
      phase,
      displayName,
      account,
      mystery,
      mysteries: MYSTERIES,
      prayer,
      bead: prayer?.bead_index ?? 0,
      totalBeads: TOTAL_BEADS,
      reminders,
      groups,
      openGroups,
      liveSessions,
      devices,
      groupName,
      emptyLabel: emptyLabel(),
      hardware: {
        available: false,
        lighting: false,
        crucifix_counts: false,
        illuminated: false,
        reason: 'No supported hardware matrix is recorded. This app never claims illuminated beads.'
      },
      error,
      status,
      session: session.getSession(),
      charged: false,
      live_email: false,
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
    setGroupName(value) {
      groupName = value;
      return view();
    },
    async signIn() {
      return run(async () => {
        session.signIn({displayName});
        account = await client.createAccount({
          requestId: newRequestId('ros'),
          displayName
        });
        route = 'home';
        phase = 'success';
        status = 'Member prayer account is local to this app. Hardware pairing is unavailable.';
      });
    },
    signOut() {
      session.signOut();
      route = 'sign-in';
      phase = 'empty';
      account = null;
      prayer = null;
      reminders = null;
      groups = [];
      openGroups = [];
      liveSessions = [];
      devices = [];
      error = null;
      status = APP_NOTICE;
      return view();
    },
    selectMystery(name) {
      if (!MYSTERIES.includes(name)) throw new Error('Mystery is not available.');
      mystery = name;
      return view();
    },
    async startPray() {
      return run(async () => {
        route = 'pray';
        prayer = await client.startPrayer({
          requestId: newRequestId('ros'),
          mysterySet: MYSTERY_SET[mystery]
        });
        if (prayer.illuminated) throw new Error('Rosary app refused a hardware lighting claim.');
        route = 'pray';
        phase = 'success';
        status = `${mystery} mysteries. Bead ${prayer.bead_index} of ${TOTAL_BEADS}. No hardware.`;
      });
    },
    async advanceBead() {
      return run(async () => {
        if (!prayer?.session_id) throw new Error('Start a prayer session first.');
        prayer = await client.advancePrayer({
          requestId: newRequestId('ros'),
          sessionId: prayer.session_id
        });
        route = 'pray';
        phase = 'success';
        status = prayer.bead_index >= TOTAL_BEADS
          ? `${mystery} complete. You may finish this session.`
          : `${mystery} bead ${prayer.bead_index} of ${TOTAL_BEADS}.`;
      });
    },
    async completePray() {
      return run(async () => {
        if (!prayer?.session_id) throw new Error('Start a prayer session first.');
        prayer = await client.completePrayer({
          requestId: newRequestId('ros'),
          sessionId: prayer.session_id
        });
        route = 'pray';
        phase = prayer.status === 'COMPLETED' ? 'success' : 'error';
        status = 'Prayer session completed on the Worker. Nothing was emailed.';
      });
    },
    async openReminders() {
      return run(async () => {
        route = 'reminders';
        reminders = await client.getReminders();
        phase = 'success';
        status = 'Reminder delivery stays off. No live email or push.';
      });
    },
    async saveRemindersOff() {
      return run(async () => {
        reminders = await client.saveReminders({
          requestId: newRequestId('ros'),
          localHour: 8,
          timezone: 'America/New_York',
          channel: 'NONE'
        });
        if (reminders.live_email || reminders.enabled || reminders.channel !== 'NONE') {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        route = 'reminders';
        phase = 'success';
        status = 'Preferences saved with delivery off.';
      });
    },
    async saveQuietHours() {
      return run(async () => {
        reminders = await client.saveReminders({
          requestId: newRequestId('ros'),
          localHour: 8,
          timezone: 'America/New_York',
          channel: 'NONE',
          quietHoursStart: 22,
          quietHoursEnd: 6
        });
        if (reminders.live_email || reminders.enabled || reminders.channel !== 'NONE') {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        route = 'reminders';
        phase = 'success';
        status = 'Quiet hours saved with delivery off.';
      });
    },
    async refuseEmailReminder() {
      return run(async () => {
        await client.saveReminders({
          requestId: newRequestId('ros'),
          localHour: 8,
          timezone: 'America/New_York',
          channel: 'EMAIL'
        });
        throw new Error('Rosary app refused a live reminder channel.');
      });
    },
    async refusePushReminder() {
      return run(async () => {
        await client.saveReminders({
          requestId: newRequestId('ros'),
          localHour: 8,
          timezone: 'America/New_York',
          channel: 'PUSH'
        });
        throw new Error('Rosary app refused a live reminder channel.');
      });
    },
    async openGroups() {
      return run(async () => {
        route = 'groups';
        const payload = await client.listGroups();
        const open = await client.listOpenGroups();
        groups = Array.isArray(payload.items) ? payload.items : [];
        openGroups = Array.isArray(open.items) ? open.items : [];
        route = 'groups';
        phase = groups.length || openGroups.length ? 'success' : 'empty';
        status = groups.length || openGroups.length
          ? 'Prayer groups. No hardware pairing.'
          : 'No prayer group yet.';
      });
    },
    async createGroup() {
      return run(async () => {
        const name = String(groupName || '').trim();
        if (!name) throw new Error('Enter a group name.');
        await client.createGroup({
          requestId: newRequestId('ros'),
          publicSlug: slugFromName(name),
          displayName: name
        });
        const payload = await client.listGroups();
        groups = Array.isArray(payload.items) ? payload.items : [];
        route = 'groups';
        phase = groups.length ? 'success' : 'empty';
        status = 'Private group created. Hardware stays unavailable.';
      });
    },
    async createOrganizationGroup() {
      return run(async () => {
        const name = String(groupName || '').trim() || 'Local organization circle';
        await client.createGroup({
          requestId: newRequestId('ros'),
          publicSlug: `${slugFromName(name)}-org`,
          displayName: `${name} org`,
          groupKind: 'ORGANIZATION'
        });
        const payload = await client.listGroups();
        groups = Array.isArray(payload.items) ? payload.items : [];
        route = 'groups';
        phase = groups.length ? 'success' : 'empty';
        status = 'Organization group created. Hardware stays unavailable.';
      });
    },
    async joinOpenGroup(groupId) {
      return run(async () => {
        await client.joinGroup({
          requestId: newRequestId('ros'),
          groupId
        });
        const payload = await client.listGroups();
        groups = Array.isArray(payload.items) ? payload.items : [];
        route = 'groups';
        phase = groups.length ? 'success' : 'empty';
        status = 'Joined a parish prayer group. Hardware stays unavailable.';
      });
    },
    async openLiveSessions() {
      return run(async () => {
        route = 'live';
        const payload = await client.listLiveSessions();
        liveSessions = Array.isArray(payload.items) ? payload.items : [];
        phase = liveSessions.length ? 'success' : 'empty';
        status = payload.individual_enumeration
          ? 'Refused individual enumeration.'
          : 'Coordinated prayer. Counts only. No hardware.';
        if (payload.individual_enumeration) throw new Error('Rosary app refused individual enumeration.');
      });
    },
    async joinLiveSession(sessionId) {
      return run(async () => {
        const joined = await client.joinLiveSession({
          requestId: newRequestId('ros'),
          sessionId
        });
        if (joined.individual_enumeration || joined.hardware) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        const payload = await client.listLiveSessions();
        liveSessions = Array.isArray(payload.items) ? payload.items : [];
        route = 'live';
        phase = 'success';
        status = 'Joined coordinated prayer. Participant counts only.';
      });
    },
    async openDevices() {
      return run(async () => {
        route = 'devices';
        const payload = await client.listDevices();
        devices = Array.isArray(payload.items) ? payload.items : [];
        phase = devices.length ? 'success' : 'empty';
        status = 'No supported hardware matrix is recorded. Lighting and crucifix counts stay unavailable.';
        if (payload.hardware || payload.lighting || payload.illuminated) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
      });
    },
    async refreshAccount() {
      return run(async () => {
        account = await client.me();
        if (account.storefront_inferred) throw new Error('Rosary app refused a storefront inference.');
        route = 'home';
        phase = 'success';
        status = 'Member prayer account reloaded. Hardware pairing is unavailable.';
      });
    },
    async pairDevice() {
      return run(async () => {
        const caps = await client.listCapabilities();
        const cap = (caps.items || []).find((item) => item.pairing_supported && !item.lighting_supported);
        if (!cap) throw new Error('No lighting-off capability is recorded.');
        const registered = await client.registerDevice({
          requestId: newRequestId('ros'),
          capabilityId: cap.capability_id,
          publicLabel: 'Local sandbox bead (not live)',
          serialToken: 'sandbox-bead-serial1'
        });
        if (registered.hardware_claim_verified || registered.lighting || registered.illuminated) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        const payload = await client.listDevices();
        devices = Array.isArray(payload.items) ? payload.items : [];
        route = 'devices';
        phase = devices.length ? 'success' : 'empty';
        status = 'Device recorded. Lighting and crucifix counts stay unavailable.';
        if (payload.hardware || payload.lighting || payload.illuminated) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
      });
    },
    async refuseLightingPair() {
      return run(async () => {
        const caps = await client.listCapabilities();
        const cap = (caps.items || []).find((item) => item.pairing_supported && item.lighting_supported);
        if (!cap) throw new Error('No lighting-supported capability is recorded.');
        throw new Error('Rosary app refused a hardware lighting claim.');
      });
    },
    openHome() {
      route = 'home';
      phase = account ? 'success' : 'empty';
      return view();
    }
  };
}
