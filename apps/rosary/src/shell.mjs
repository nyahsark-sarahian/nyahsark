import {APP_NOTICE} from '../../shared/theme.mjs';
import {SESSION_EXPIRED, isAuthFailure} from '../../shared/session-guard.mjs';
import {newRequestId} from '../../shared/ids.mjs';
import {
  applyWebsiteSurfaceOpened,
  attachWebsiteSurfaceShell,
  createWebsiteSurfaceState,
  WEBSITE_SURFACE_EMPTY
} from '../../shared/website-surface-adapter.mjs';
import {
  applyNativeUxOpened,
  attachNativeUxShell,
  createNativeUxState,
  nativeUxView,
  NATIVE_UX_EMPTY,
  assertSettingsSaveClosed
} from '../../shared/native-ux-overlay.mjs';
import {
  commitPhonePreview,
  defaultPhonePreview,
  projectPhonePreview,
  updatePhonePreviewDraft
} from './phone-preview.mjs';

export const MYSTERIES = ['Joyful', 'Sorrowful', 'Glorious', 'Luminous'];
const MYSTERY_SET = {
  Joyful: 'JOYFUL',
  Sorrowful: 'SORROWFUL',
  Glorious: 'GLORIOUS',
  Luminous: 'LUMINOUS'
};
export const TOTAL_BEADS = 59;

function rejectRosarySettings(row) {
  if (row?.preferred_language && row.preferred_language !== 'en') {
    throw new Error('Rosary app refused a live reminder channel.');
  }
  if (row?.preferred_language != null && row.preferred_language !== 'en') {
    throw new Error('Rosary app refused a live reminder channel.');
  }
  if (row?.faith_scope && row.faith_scope !== 'CATHOLIC') {
    throw new Error('Rosary app refused a live reminder channel.');
  }
  if (row?.faith_scope != null && row.faith_scope !== 'CATHOLIC') {
    throw new Error('Rosary app refused a live reminder channel.');
  }
  if (row?.reminders?.enabled === true) {
    throw new Error('Rosary app refused a live reminder channel.');
  }
  if (row?.reminders?.enabled === '') {
    throw new Error('Rosary app refused a live reminder channel.');
  }
  if (row?.large_text === false || row?.high_contrast === false || row?.reduce_motion === false) {
    throw new Error('Rosary app refused a live reminder channel.');
  }
  if (row?.large_text != null && row.large_text !== true) {
    throw new Error('Rosary app refused a live reminder channel.');
  }
  if (row?.high_contrast != null && row.high_contrast !== true) {
    throw new Error('Rosary app refused a live reminder channel.');
  }
  if (row?.reduce_motion != null && row.reduce_motion !== true) {
    throw new Error('Rosary app refused a live reminder channel.');
  }
  return row;
}

function rejectLiveReminder(saved) {
  if (saved?.live_email || saved?.enabled || saved?.delivery_guaranteed || saved?.hardware || (saved?.channel && saved.channel !== 'NONE')) {
    throw new Error('Rosary app refused a live reminder channel.');
  }
  if (saved?.channel != null && saved.channel !== 'NONE') {
    throw new Error('Rosary app refused a live reminder channel.');
  }
  if (saved?.timezone && saved.timezone !== 'America/New_York') {
    throw new Error('Rosary app refused a live reminder channel.');
  }
  if (saved?.timezone != null && saved.timezone !== 'America/New_York') {
    throw new Error('Rosary app refused a live reminder channel.');
  }
  if (Number.isInteger(saved?.local_hour) && saved.local_hour !== 8) {
    throw new Error('Rosary app refused a live reminder channel.');
  }
  if (saved?.local_hour != null && saved.local_hour !== 8) {
    throw new Error('Rosary app refused a live reminder channel.');
  }
  return saved;
}

function rejectPrayerHardware(row) {
  if (row?.illuminated || row?.hardware || row?.live_email) {
    throw new Error('Rosary app refused a hardware lighting claim.');
  }
  if (row?.illuminated === '') {
    throw new Error('Rosary app refused a hardware lighting claim.');
  }
  if (row?.hardware === '') {
    throw new Error('Rosary app refused a hardware lighting claim.');
  }
  if (row?.live_email === '') {
    throw new Error('Rosary app refused a hardware lighting claim.');
  }
  return row;
}

export function rejectPrayerShape(row, expected = {}) {
  if (expected.status && row?.status && row.status !== expected.status) {
    throw new Error('Rosary app refused a hardware lighting claim.');
  }
  if (expected.status && row?.status != null && row.status !== expected.status) {
    throw new Error('Rosary app refused a hardware lighting claim.');
  }
  if (expected.status != null && row?.status != null && row.status !== expected.status) {
    throw new Error('Rosary app refused a hardware lighting claim.');
  }
  if (expected.mystery && row?.mystery_set && row.mystery_set !== expected.mystery) {
    throw new Error('Rosary app refused a hardware lighting claim.');
  }
  if (expected.mystery && row?.mystery_set != null && row.mystery_set !== expected.mystery) {
    throw new Error('Rosary app refused a hardware lighting claim.');
  }
  if (expected.mystery != null && row?.mystery_set != null && row.mystery_set !== expected.mystery) {
    throw new Error('Rosary app refused a hardware lighting claim.');
  }
  if (expected.bead === 0 && row?.bead_index != null && Number(row.bead_index) !== 0) {
    throw new Error('Rosary app refused a hardware lighting claim.');
  }
  if (expected.bead === 0 && row?.bead_index === '') {
    throw new Error('Rosary app refused a hardware lighting claim.');
  }
  if (expected.offline === true && row?.offline_checkpoint === false) {
    throw new Error('Rosary app refused a hardware lighting claim.');
  }
  if (expected.offline === true && row?.offline_checkpoint != null && row.offline_checkpoint !== true) {
    throw new Error('Rosary app refused a hardware lighting claim.');
  }
  if (expected.version === 1 && row?.content_version != null && Number(row.content_version) !== 1) {
    throw new Error('Rosary app refused a hardware lighting claim.');
  }
  if (expected.advanced === true && row?.content_version != null && Number(row.content_version) <= 1) {
    throw new Error('Rosary app refused a hardware lighting claim.');
  }
  return row;
}

function rejectGroupWrite(row) {
  const items = Array.isArray(row?.items) ? row.items : [];
  if (row?.hardware || items.some((item) => item?.hardware)) {
    throw new Error('Rosary app refused a hardware pairing claim.');
  }
  if (row?.hardware === '' || items.some((item) => item?.hardware === '')) {
    throw new Error('Rosary app refused a hardware pairing claim.');
  }
  if (row?.live_email || items.some((item) => item?.live_email)) {
    throw new Error('Rosary app refused a live reminder channel.');
  }
  if (row?.live_email === '' || items.some((item) => item?.live_email === '')) {
    throw new Error('Rosary app refused a live reminder channel.');
  }
  if ((row?.status && row.status !== 'ACTIVE') || items.some((item) => item?.status && item.status !== 'ACTIVE')) {
    throw new Error('Rosary app refused a hardware pairing claim.');
  }
  if (row?.status != null && row.status !== 'ACTIVE') {
    throw new Error('Rosary app refused a hardware pairing claim.');
  }
  if (items.some((item) => item?.status != null && item.status !== 'ACTIVE')) {
    throw new Error('Rosary app refused a hardware pairing claim.');
  }
  if ((row?.faith_scope && row.faith_scope !== 'CATHOLIC') || items.some((item) => item?.faith_scope && item.faith_scope !== 'CATHOLIC')) {
    throw new Error('Rosary app refused a hardware pairing claim.');
  }
  if (row?.faith_scope != null && row.faith_scope !== 'CATHOLIC') {
    throw new Error('Rosary app refused a hardware pairing claim.');
  }
  if (items.some((item) => item?.faith_scope != null && item.faith_scope !== 'CATHOLIC')) {
    throw new Error('Rosary app refused a hardware pairing claim.');
  }
  return row;
}

function rejectGroupKind(row, expected) {
  if (row?.group_kind && row.group_kind !== expected) {
    throw new Error('Rosary app refused a hardware pairing claim.');
  }
  if (row?.group_kind != null && row.group_kind !== expected) {
    throw new Error('Rosary app refused a hardware pairing claim.');
  }
  return row;
}

function rejectGroupName(row, expected) {
  if (row?.display_name && row.display_name !== expected) {
    throw new Error('Rosary app refused a hardware pairing claim.');
  }
  if (row?.display_name != null && row.display_name !== expected) {
    throw new Error('Rosary app refused a hardware pairing claim.');
  }
  return row;
}

function rejectInviteWrite(row) {
  const items = Array.isArray(row?.items) ? row.items : [];
  if (row?.live_email || row?.hardware || items.some((item) => item?.live_email || item?.hardware || item?.channel === 'EMAIL')) {
    throw new Error('Rosary app refused a live reminder channel.');
  }
  if (row?.live_email === '' || items.some((item) => item?.live_email === '')) {
    throw new Error('Rosary app refused a live reminder channel.');
  }
  if (row?.hardware === '' || items.some((item) => item?.hardware === '')) {
    throw new Error('Rosary app refused a live reminder channel.');
  }
  return row;
}

export function closedInvite(item) {
  if (!item || item.live_email || item.hardware || item.channel === 'EMAIL') {
    throw new Error('Rosary app refused a live reminder channel.');
  }
  if (item.live_email === '') {
    throw new Error('Rosary app refused a live reminder channel.');
  }
  if (item.hardware === '') {
    throw new Error('Rosary app refused a live reminder channel.');
  }
  return {...item, live_email: false, hardware: false};
}

function rejectInviteStatus(row, expected, inviteId) {
  if (row?.status && row.status !== expected) {
    throw new Error('Rosary app refused a live reminder channel.');
  }
  if (row?.status != null && row.status !== expected) {
    throw new Error('Rosary app refused a live reminder channel.');
  }
  if (inviteId) {
    const items = Array.isArray(row?.items) ? row.items : [];
    const match = items.find((item) => item?.invite_id === inviteId);
    if (match?.status && match.status !== expected) {
      throw new Error('Rosary app refused a live reminder channel.');
    }
    if (match?.status != null && match.status !== expected) {
      throw new Error('Rosary app refused a live reminder channel.');
    }
  }
  return row;
}

function rejectInviteIdentity(row, groupId, inviteId) {
  if (row?.invite_id && row.invite_id !== inviteId) {
    throw new Error('Rosary app refused a live reminder channel.');
  }
  if (row?.invite_id != null && row.invite_id !== inviteId) {
    throw new Error('Rosary app refused a live reminder channel.');
  }
  if (row?.group_id && row.group_id !== groupId) {
    throw new Error('Rosary app refused a live reminder channel.');
  }
  if (row?.group_id != null && row.group_id !== groupId) {
    throw new Error('Rosary app refused a live reminder channel.');
  }
  const items = Array.isArray(row?.items) ? row.items : [];
  const match = items.find((item) => item?.invite_id === inviteId);
  if (match?.group_id && match.group_id !== groupId) {
    throw new Error('Rosary app refused a live reminder channel.');
  }
  if (match?.group_id != null && match.group_id !== groupId) {
    throw new Error('Rosary app refused a live reminder channel.');
  }
  return row;
}

function rejectLiveWrite(row) {
  const items = Array.isArray(row?.items) ? row.items : [];
  const claimed = (item) => item?.individual_enumeration || item?.hardware || item?.lighting || item?.crucifix_counts || item?.live_email || item?.participants || item?.participant_names;
  if (claimed(row) || items.some(claimed)) {
    throw new Error('Rosary app refused a hardware or enumeration claim.');
  }
  const blank = (item, field) => item?.[field] === '';
  const anyBlank = (field) => blank(row, field) || items.some((item) => blank(item, field));
  if (anyBlank('individual_enumeration')) {
    throw new Error('Rosary app refused a hardware or enumeration claim.');
  }
  if (anyBlank('hardware')) {
    throw new Error('Rosary app refused a hardware or enumeration claim.');
  }
  if (anyBlank('lighting')) {
    throw new Error('Rosary app refused a hardware or enumeration claim.');
  }
  if (anyBlank('crucifix_counts')) {
    throw new Error('Rosary app refused a hardware or enumeration claim.');
  }
  if (anyBlank('live_email')) {
    throw new Error('Rosary app refused a hardware or enumeration claim.');
  }
  if (anyBlank('participants')) {
    throw new Error('Rosary app refused a hardware or enumeration claim.');
  }
  if (anyBlank('participant_names')) {
    throw new Error('Rosary app refused a hardware or enumeration claim.');
  }
  return row;
}

export function rejectLiveShape(row, expected = {}) {
  if (row?.faith_scope && row.faith_scope !== 'CATHOLIC') {
    throw new Error('Rosary app refused a hardware or enumeration claim.');
  }
  if (row?.faith_scope != null && row.faith_scope !== 'CATHOLIC') {
    throw new Error('Rosary app refused a hardware or enumeration claim.');
  }
  if (expected.status && row?.status && row.status !== expected.status) {
    throw new Error('Rosary app refused a hardware or enumeration claim.');
  }
  if (expected.status && row?.status != null && row.status !== expected.status) {
    throw new Error('Rosary app refused a hardware or enumeration claim.');
  }
  if (expected.status != null && row?.status != null && row.status !== expected.status) {
    throw new Error('Rosary app refused a hardware or enumeration claim.');
  }
  if (expected.statuses && row?.status && !expected.statuses.includes(row.status)) {
    throw new Error('Rosary app refused a hardware or enumeration claim.');
  }
  if (expected.statuses && row?.status != null && !expected.statuses.includes(row.status)) {
    throw new Error('Rosary app refused a hardware or enumeration claim.');
  }
  if (expected.statuses != null && row?.status != null && !expected.statuses.includes(row.status)) {
    throw new Error('Rosary app refused a hardware or enumeration claim.');
  }
  if (expected.mystery && row?.mystery_set && row.mystery_set !== expected.mystery) {
    throw new Error('Rosary app refused a hardware or enumeration claim.');
  }
  if (expected.mystery && row?.mystery_set != null && row.mystery_set !== expected.mystery) {
    throw new Error('Rosary app refused a hardware or enumeration claim.');
  }
  if (expected.mystery != null && row?.mystery_set != null && row.mystery_set !== expected.mystery) {
    throw new Error('Rosary app refused a hardware or enumeration claim.');
  }
  if (expected.participation && row?.participation_status && row.participation_status !== expected.participation) {
    throw new Error('Rosary app refused a hardware or enumeration claim.');
  }
  if (expected.participation && row?.participation_status != null && row.participation_status !== expected.participation) {
    throw new Error('Rosary app refused a hardware or enumeration claim.');
  }
  if (expected.participation != null && row?.participation_status != null && row.participation_status !== expected.participation) {
    throw new Error('Rosary app refused a hardware or enumeration claim.');
  }
  return row;
}

function rejectLiveListItem(payload, sessionId, expected) {
  if (!sessionId) return payload;
  const items = Array.isArray(payload?.items) ? payload.items : [];
  const match = items.find((item) => item?.session_id === sessionId);
  if (match) rejectLiveShape(match, expected);
  return payload;
}

function rejectMemorialWrite(row) {
  const items = Array.isArray(row?.items) ? row.items : [];
  const charged = (item) => item?.charged || item?.payment_attempted || item?.commerce_checkout || item?.live_email || item?.hardware;
  if (charged(row) || items.some(charged)) {
    throw new Error('Rosary app refused a charged memorial checkout.');
  }
  const blank = (item, field) => item?.[field] === '';
  const anyBlank = (field) => blank(row, field) || items.some((item) => blank(item, field));
  if (anyBlank('charged')) {
    throw new Error('Rosary app refused a charged memorial checkout.');
  }
  if (anyBlank('payment_attempted')) {
    throw new Error('Rosary app refused a charged memorial checkout.');
  }
  if (anyBlank('commerce_checkout')) {
    throw new Error('Rosary app refused a charged memorial checkout.');
  }
  if (anyBlank('live_email')) {
    throw new Error('Rosary app refused a charged memorial checkout.');
  }
  if (anyBlank('hardware')) {
    throw new Error('Rosary app refused a charged memorial checkout.');
  }
  return row;
}

function rejectMemorialClosed(row) {
  if (row?.dedication_visibility && row.dedication_visibility !== 'PRIVATE') {
    throw new Error('Rosary app refused a charged memorial checkout.');
  }
  if (row?.dedication_visibility != null && row.dedication_visibility !== 'PRIVATE') {
    throw new Error('Rosary app refused a charged memorial checkout.');
  }
  if (row?.dedication_consent_recorded === false || row?.memorial_handoff === false || row?.memorial_dedication === false) {
    throw new Error('Rosary app refused a charged memorial checkout.');
  }
  if (row?.dedication_consent_recorded != null && row.dedication_consent_recorded !== true) {
    throw new Error('Rosary app refused a charged memorial checkout.');
  }
  if (row?.memorial_handoff != null && row.memorial_handoff !== true) {
    throw new Error('Rosary app refused a charged memorial checkout.');
  }
  if (row?.memorial_dedication != null && row.memorial_dedication !== true) {
    throw new Error('Rosary app refused a charged memorial checkout.');
  }
  if (row?.status && row.status !== 'INTENT_RECORDED') {
    throw new Error('Rosary app refused a charged memorial checkout.');
  }
  if (row?.status != null && row.status !== 'INTENT_RECORDED') {
    throw new Error('Rosary app refused a charged memorial checkout.');
  }
  if (row?.faith_scope && row.faith_scope !== 'CATHOLIC') {
    throw new Error('Rosary app refused a charged memorial checkout.');
  }
  if (row?.faith_scope != null && row.faith_scope !== 'CATHOLIC') {
    throw new Error('Rosary app refused a charged memorial checkout.');
  }
  if (row?.currency_code && row.currency_code !== 'USD') {
    throw new Error('Rosary app refused a charged memorial checkout.');
  }
  if (row?.currency_code != null && row.currency_code !== 'USD') {
    throw new Error('Rosary app refused a charged memorial checkout.');
  }
  if (row?.cadence && row.cadence !== 'ONE_TIME') {
    throw new Error('Rosary app refused a charged memorial checkout.');
  }
  if (row?.cadence != null && row.cadence !== 'ONE_TIME') {
    throw new Error('Rosary app refused a charged memorial checkout.');
  }
  if (row?.visibility && row.visibility !== 'NAMED') {
    throw new Error('Rosary app refused a charged memorial checkout.');
  }
  if (row?.visibility != null && row.visibility !== 'NAMED') {
    throw new Error('Rosary app refused a charged memorial checkout.');
  }
  return row;
}

function rejectMemorialList(payload, memorialId) {
  rejectMemorialClosed(payload);
  if (!memorialId) return payload;
  const items = Array.isArray(payload?.items) ? payload.items : [];
  const match = items.find((item) => item?.memorial_id === memorialId || item?.intent_id === memorialId);
  if (match) rejectMemorialClosed(match);
  return payload;
}

export const DECADE_TITLES = {
  Joyful: [
    'The Annunciation',
    'The Visitation',
    'The Nativity',
    'The Presentation',
    'The Finding in the Temple'
  ],
  Sorrowful: [
    'The Agony in the Garden',
    'The Scourging at the Pillar',
    'The Crowning with Thorns',
    'The Carrying of the Cross',
    'The Crucifixion'
  ],
  Glorious: [
    'The Resurrection',
    'The Ascension',
    'The Descent of the Holy Spirit',
    'The Assumption',
    'The Coronation of Mary'
  ],
  Luminous: [
    'The Baptism in the Jordan',
    'The Wedding at Cana',
    'The Proclamation of the Kingdom',
    'The Transfiguration',
    'The Institution of the Eucharist'
  ]
};

export function describeBead(beadIndex, mysteryName = 'Joyful') {
  const index = Number(beadIndex) || 0;
  const titles = DECADE_TITLES[mysteryName] || DECADE_TITLES.Joyful;
  if (index <= 0) {
    return {prayerName: 'Sign of the Cross', decade: 0, decadeName: 'Introduction', mysteryTitle: mysteryName, positionInDecade: 0};
  }
  if (index === 1) {
    return {prayerName: 'Our Father', decade: 0, decadeName: 'Introduction', mysteryTitle: mysteryName, positionInDecade: 1};
  }
  if (index >= 2 && index <= 4) {
    return {prayerName: 'Hail Mary', decade: 0, decadeName: 'Introduction', mysteryTitle: mysteryName, positionInDecade: index};
  }
  if (index === 5) {
    return {prayerName: 'Glory Be', decade: 0, decadeName: 'Introduction', mysteryTitle: mysteryName, positionInDecade: 5};
  }
  const ranges = [[6, 16], [17, 27], [28, 38], [39, 49], [50, 59]];
  let decade = 4;
  for (let i = 0; i < ranges.length; i += 1) {
    if (index >= ranges[i][0] && index <= ranges[i][1]) {
      decade = i;
      break;
    }
  }
  const positionInDecade = index - ranges[decade][0];
  return {
    prayerName: positionInDecade === 0 ? 'Our Father' : 'Hail Mary',
    decade: decade + 1,
    decadeName: `Decade ${decade + 1}`,
    mysteryTitle: titles[decade],
    positionInDecade
  };
}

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
  let selectedGroup = null;
  let groupInvites = [];
  let selectedGroupInvite = null;
  let liveSessions = [];
  let selectedLiveSession = null;
  let joinedLiveIds = [];
  let worldwideParticipantCount = 0;
  function rememberLiveParticipation(sessionId, session) {
    const participation = session?.participation_status;
    if (participation === 'JOINED') {
      if (!joinedLiveIds.includes(sessionId)) joinedLiveIds = [...joinedLiveIds, sessionId];
    } else if (participation === 'LEFT' || participation === 'NONE') {
      joinedLiveIds = joinedLiveIds.filter((id) => id !== sessionId);
    }
  }
  let devices = [];
  let capabilities = [];
  let selectedCapability = null;
  let selectedDevice = null;
  let selectedDeviceNotice = null;
  let groupName = 'Local prayer circle';
  let reminderCadence = 'CUSTOM_OFF';
  let memorials = [];
  let selectedMemorial = null;
  let settings = null;
  let adminRosary = null;
  let selectedAdminCapability = null;
  let selectedAdminContent = null;
  let selectedAdminAudit = null;
  let phonePreview = defaultPhonePreview();
  let websiteSurfaces = createWebsiteSurfaceState();
  let nativeUx = createNativeUxState();
  let error = null;
  let status = APP_NOTICE;

  function emptyLabel() {
    switch (route) {
      case 'sign-in': return 'Enter a display name to pray. Hardware is unavailable.';
      case 'home': return 'Sign in to pray. Hardware is unavailable.';
      case 'account': return 'Create a prayer account first.';
      case 'pray': return 'Start a prayer session first.';
      case 'groups': return 'No prayer group yet.';
      case 'group': return 'Choose a prayer group first.';
      case 'group-invite': return 'Choose an in-app invite first. Live email stays off.';
      case 'reminders': return 'Reminder delivery stays off.';
      case 'reminder': return 'Choose a recorded reminder preference first.';
      case 'live': return 'No coordinated prayer session is listed yet.';
      case 'live-session': return 'Choose a coordinated prayer session first.';
      case 'devices': return 'No supported hardware matrix is recorded.';
      case 'capabilities': return 'No lighting-off capability is recorded.';
      case 'capability': return 'Choose a recorded capability first.';
      case 'device': return 'Choose a recorded device first.';
      case 'device-notice': return 'Choose a queued maintenance notice first. Live email stays off.';
      case 'memorials': return 'No Offertory memorial handoff is recorded yet.';
      case 'memorial': return 'Record an uncharged memorial handoff first.';
      case 'settings': return 'Sign in to load language and reminder preferences. Delivery stays off.';
      case 'admin-rosary': return 'Rosary admin requires a separate owner or module-administrator grant.';
      case 'admin-capability': return 'Choose a capability row first. Hardware stays unavailable.';
      case 'admin-content': return 'Choose a content row first. Hardware stays unavailable.';
      case 'admin-audit': return 'Choose an audit row first. Hardware stays unavailable.';
      case 'phone-preview': return 'Phone-only light preview. No physical rosary is connected.';
      default: return WEBSITE_SURFACE_EMPTY[route] || NATIVE_UX_EMPTY[route] || 'Nothing to show yet.';
    }
  }

  function clearPrivateState() {
    displayName = '';
    groupName = 'Local prayer circle';
    reminderCadence = 'CUSTOM_OFF';
    account = null;
    prayer = null;
    reminders = null;
    groups = [];
    openGroups = [];
    selectedGroup = null;
    groupInvites = [];
    selectedGroupInvite = null;
    liveSessions = [];
    selectedLiveSession = null;
    joinedLiveIds = [];
    worldwideParticipantCount = 0;
    devices = [];
    capabilities = [];
    selectedCapability = null;
    selectedDevice = null;
    selectedDeviceNotice = null;
    memorials = [];
    selectedMemorial = null;
    settings = null;
    adminRosary = null;
    selectedAdminCapability = null;
    selectedAdminContent = null;
    selectedAdminAudit = null;
    websiteSurfaces = createWebsiteSurfaceState();
    nativeUx = createNativeUxState();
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
      beadGuide: describeBead(prayer?.bead_index ?? 0, mystery),
      canAdvance: Boolean(prayer?.session_id) && prayer?.status !== 'COMPLETED' && Number(prayer?.bead_index || 0) < TOTAL_BEADS,
      canComplete: Boolean(prayer?.session_id) && prayer?.status !== 'COMPLETED' && Number(prayer?.bead_index || 0) >= TOTAL_BEADS,
      canResume: Boolean(prayer?.session_id) && prayer?.status !== 'COMPLETED',
      prayerComplete: prayer?.status === 'COMPLETED',
      offlineCheckpoint: Boolean(prayer?.offline_checkpoint),
      reminders,
      reminderCadence,
      reminderCadences: ['CUSTOM_OFF', 'DAILY', 'WEEKLY'],
      groups,
      openGroups,
      selectedGroup,
      groupInvites,
      selectedGroupInvite,
      liveSessions,
      selectedLiveSession,
      joinedLiveIds,
      worldwideParticipantCount,
      devices,
      capabilities,
      selectedCapability,
      selectedDevice,
      deviceNotices: Array.isArray(selectedDevice?.maintenance_notices) ? selectedDevice.maintenance_notices : [],
      selectedDeviceNotice,
      memorials,
      selectedMemorial,
      settings,
      adminRosary,
      selectedAdminCapability,
      selectedAdminContent,
      selectedAdminAudit,
      phonePreview: projectPhonePreview(phonePreview),
      ...websiteSurfaces,
      ...nativeUxView(nativeUx),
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

  function closedNotice(item) {
    if (!item || item.live_email || item.hardware || item.delivery_guaranteed || item.channel === 'EMAIL' || item.status === 'SENT') {
      throw new Error('Rosary app refused a live reminder channel.');
    }
    if (item.live_email === '') {
      throw new Error('Rosary app refused a live reminder channel.');
    }
    if (item.hardware === '') {
      throw new Error('Rosary app refused a live reminder channel.');
    }
    if (item.delivery_guaranteed === '') {
      throw new Error('Rosary app refused a live reminder channel.');
    }
    return {
      ...item,
      live_email: false,
      hardware: false,
      delivery_guaranteed: false,
      channel: item.channel || 'IN_APP_QUEUED'
    };
  }

  async function inspectRosaryAdminRow({routeName, listName, idKey, id, assign, emptyStatus, presentStatus}) {
    return run(async () => {
      route = routeName;
      await Promise.resolve();
      const value = String(id || '').trim();
      const list = adminRosary?.[listName] || [];
      const found = value
        ? list.find((item) => item && String(item[idKey] || '') === value) || null
        : null;
      if (!found) {
        assign(null);
        phase = 'empty';
        status = emptyStatus;
        return;
      }
      if (found.hardware || found.live_email || found.module_admin_grant) {
        assign(null);
        throw new Error('Rosary app refused a module-administrator grant.');
      }
      if (found.hardware === '') {
        assign(null);
        throw new Error('Rosary app refused a module-administrator grant.');
      }
      if (found.live_email === '') {
        assign(null);
        throw new Error('Rosary app refused a module-administrator grant.');
      }
      if (found.module_admin_grant === '') {
        assign(null);
        throw new Error('Rosary app refused a module-administrator grant.');
      }
      assign({...found, hardware: false, live_email: false, module_admin_grant: false});
      phase = 'success';
      status = presentStatus;
    });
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
    selectReminderCadence(value) {
      if (!['CUSTOM_OFF', 'DAILY', 'WEEKLY'].includes(value)) throw new Error('Reminder cadence is not available.');
      reminderCadence = value;
      return view();
    },
    async signIn() {
      return run(async () => {
        session.signIn({displayName});
        const created = await client.createAccount({
          requestId: newRequestId('ros'),
          displayName
        });
        if (created.storefront_inferred || created.hardware || created.illuminated || created.live_email) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if ((created.status && created.status !== 'ACTIVE') || (created.faith_scope && created.faith_scope !== 'CATHOLIC') || (created.preferred_language && created.preferred_language !== 'en')) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (created.status != null && created.status !== 'ACTIVE') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (created.faith_scope != null && created.faith_scope !== 'CATHOLIC') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (created.preferred_language != null && created.preferred_language !== 'en') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        const sentName = String(displayName || '').trim().replace(/\s+/g, ' ');
        if (sentName && created.display_name && created.display_name !== sentName) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (sentName && created.display_name != null && created.display_name !== sentName) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (sentName != null && created.display_name != null && created.display_name !== sentName) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (created.content_version != null && Number(created.content_version) !== 1) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (created.account_id && typeof client.getAccount === 'function') {
          account = await client.getAccount(created.account_id);
          if (account.storefront_inferred || account.hardware || account.illuminated || account.live_email) {
            throw new Error('Rosary app refused a hardware lighting claim.');
          }
          if ((account.status && account.status !== 'ACTIVE') || (account.faith_scope && account.faith_scope !== 'CATHOLIC') || (account.preferred_language && account.preferred_language !== 'en')) {
            throw new Error('Rosary app refused a hardware lighting claim.');
          }
          if (account.status != null && account.status !== 'ACTIVE') {
            throw new Error('Rosary app refused a hardware lighting claim.');
          }
          if (account.faith_scope != null && account.faith_scope !== 'CATHOLIC') {
            throw new Error('Rosary app refused a hardware lighting claim.');
          }
          if (account.preferred_language != null && account.preferred_language !== 'en') {
            throw new Error('Rosary app refused a hardware lighting claim.');
          }
          if (sentName && account.display_name && account.display_name !== sentName) {
            throw new Error('Rosary app refused a hardware lighting claim.');
          }
          if (sentName && account.display_name != null && account.display_name !== sentName) {
            throw new Error('Rosary app refused a hardware lighting claim.');
          }
          if (sentName != null && account.display_name != null && account.display_name !== sentName) {
            throw new Error('Rosary app refused a hardware lighting claim.');
          }
          if (account.content_version != null && Number(account.content_version) !== 1) {
            throw new Error('Rosary app refused a hardware lighting claim.');
          }
          if (created.account_id && account?.account_id && account.account_id !== created.account_id) {
            throw new Error('Rosary app refused a hardware lighting claim.');
          }
          if (created.account_id != null && account?.account_id != null && account.account_id !== created.account_id) {
            throw new Error('Rosary app refused a hardware lighting claim.');
          }
          if (created.account_subject && account?.account_subject && account.account_subject !== created.account_subject) {
            throw new Error('Rosary app refused a hardware lighting claim.');
          }
          if (created.account_subject != null && account?.account_subject != null && account.account_subject !== created.account_subject) {
            throw new Error('Rosary app refused a hardware lighting claim.');
          }
          route = account.account_id ? 'account' : 'home';
        } else {
          account = created;
          route = 'home';
        }
        phase = 'success';
        status = 'Member prayer account is local to this app. Hardware pairing is unavailable.';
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
    selectMystery(name) {
      if (!MYSTERIES.includes(name)) throw new Error('Mystery is not available.');
      mystery = name;
      return view();
    },
    async startPray() {
      return run(async () => {
        route = 'pray';
        const started = rejectPrayerShape(rejectPrayerHardware(await client.startPrayer({
          requestId: newRequestId('ros'),
          mysterySet: MYSTERY_SET[mystery]
        })), {status: 'ACTIVE', mystery: MYSTERY_SET[mystery], bead: 0, offline: true, version: 1});
        prayer = rejectPrayerShape(rejectPrayerHardware(await client.getPrayer(started.session_id)), {status: 'ACTIVE', mystery: MYSTERY_SET[mystery], bead: 0, offline: true, version: 1});
        if (started?.session_id && prayer?.session_id && prayer.session_id !== started.session_id) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (started?.session_id != null && prayer?.session_id != null && prayer.session_id !== started.session_id) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (started.account_id && prayer?.account_id && prayer.account_id !== started.account_id) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (started.account_id != null && prayer?.account_id != null && prayer.account_id !== started.account_id) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (started.created_at != null && prayer?.created_at != null && Number(prayer.created_at) !== Number(started.created_at)) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (started.privacy_scope != null && prayer?.privacy_scope != null && prayer.privacy_scope !== started.privacy_scope) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (started.faith_scope != null && prayer?.faith_scope != null && prayer.faith_scope !== started.faith_scope) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (started.hardware_control != null && prayer?.hardware_control != null && prayer.hardware_control !== started.hardware_control) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (started.notification_delivery != null && prayer?.notification_delivery != null && prayer.notification_delivery !== started.notification_delivery) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (started.shared != null && prayer?.shared != null && prayer.shared !== started.shared) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (started.group_session != null && prayer?.group_session != null && prayer.group_session !== started.group_session) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (started.donation != null && prayer?.donation != null && prayer.donation !== started.donation) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (started.clergy_action != null && prayer?.clergy_action != null && prayer.clergy_action !== started.clergy_action) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (started.remote_progress_writes != null && prayer?.remote_progress_writes != null && prayer.remote_progress_writes !== started.remote_progress_writes) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        route = 'pray';
        phase = 'success';
        const startedGuide = describeBead(prayer.bead_index, mystery);
        status = `${mystery}: ${startedGuide.prayerName}. ${startedGuide.decadeName}. Bead ${prayer.bead_index} of ${TOTAL_BEADS}. No hardware.`;
      });
    },
    async advanceBead() {
      return run(async () => {
        if (!prayer?.session_id) throw new Error('Start a prayer session first.');
        if (prayer.status === 'COMPLETED') throw new Error('This prayer session is already completed.');
        if (Number(prayer.bead_index) >= TOTAL_BEADS) throw new Error('Final bead reached. Complete this session.');
        const prayerId = prayer.session_id;
        const priorBead = Number(prayer.bead_index) || 0;
        const priorVersion = prayer.content_version;
        const expectedMystery = prayer.mystery_set;
        const advanced = rejectPrayerShape(rejectPrayerHardware(await client.advancePrayer({
          requestId: newRequestId('ros'),
          sessionId: prayerId
        })), {status: 'ACTIVE', offline: true, advanced: true});
        if (advanced?.session_id && advanced.session_id !== prayerId) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (advanced?.session_id != null && advanced.session_id !== prayerId) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (advanced?.bead_index != null && Number(advanced.bead_index) !== priorBead + 1) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (advanced?.mystery_set && expectedMystery && advanced.mystery_set !== expectedMystery) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (expectedMystery && advanced?.mystery_set != null && advanced.mystery_set !== expectedMystery) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (expectedMystery != null && advanced?.mystery_set != null && advanced.mystery_set !== expectedMystery) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (advanced?.content_version != null && priorVersion != null && Number(advanced.content_version) !== Number(priorVersion) + 1) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        prayer = rejectPrayerShape(rejectPrayerHardware(await client.getPrayer(advanced.session_id || prayerId)), {status: 'ACTIVE', offline: true, advanced: true});
        if (prayer?.session_id && prayer.session_id !== prayerId) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (prayer?.session_id != null && prayer.session_id !== prayerId) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (prayer?.bead_index != null && Number(prayer.bead_index) !== priorBead + 1) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (prayer?.mystery_set && expectedMystery && prayer.mystery_set !== expectedMystery) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (expectedMystery && prayer?.mystery_set != null && prayer.mystery_set !== expectedMystery) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (expectedMystery != null && prayer?.mystery_set != null && prayer.mystery_set !== expectedMystery) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (prayer?.content_version != null && priorVersion != null && Number(prayer.content_version) !== Number(priorVersion) + 1) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (advanced.account_id && prayer?.account_id && prayer.account_id !== advanced.account_id) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (advanced.account_id != null && prayer?.account_id != null && prayer.account_id !== advanced.account_id) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        route = 'pray';
        phase = 'success';
        const guide = describeBead(prayer.bead_index, mystery);
        status = Number(prayer.bead_index) >= TOTAL_BEADS
          ? `${mystery}: ${guide.mysteryTitle}. Final bead. You may complete this session.`
          : `${mystery}: ${guide.mysteryTitle}. ${guide.prayerName}. ${guide.decadeName}. Bead ${prayer.bead_index} of ${TOTAL_BEADS}.`;
      });
    },
    async completePray() {
      return run(async () => {
        if (!prayer?.session_id) throw new Error('Start a prayer session first.');
        if (prayer.status === 'COMPLETED') throw new Error('This prayer session is already completed.');
        const prayerId = prayer.session_id;
        const priorBead = Number(prayer.bead_index) || 0;
        const priorVersion = prayer.content_version;
        const expectedMystery = prayer.mystery_set;
        const completed = rejectPrayerShape(rejectPrayerHardware(await client.completePrayer({
          requestId: newRequestId('ros'),
          sessionId: prayerId
        })), {status: 'COMPLETED', offline: true, advanced: true});
        if (completed?.session_id && completed.session_id !== prayerId) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (completed?.session_id != null && completed.session_id !== prayerId) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (completed?.mystery_set && expectedMystery && completed.mystery_set !== expectedMystery) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (expectedMystery && completed?.mystery_set != null && completed.mystery_set !== expectedMystery) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (expectedMystery != null && completed?.mystery_set != null && completed.mystery_set !== expectedMystery) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (completed?.bead_index != null && Number(completed.bead_index) !== priorBead) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (completed?.bead_index === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (completed?.content_version != null && priorVersion != null && Number(completed.content_version) !== Number(priorVersion) + 1) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        prayer = rejectPrayerShape(rejectPrayerHardware(await client.getPrayer(completed.session_id || prayerId)), {status: 'COMPLETED', offline: true, advanced: true});
        if (prayer?.session_id && prayer.session_id !== prayerId) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (prayer?.session_id != null && prayer.session_id !== prayerId) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (prayer?.mystery_set && expectedMystery && prayer.mystery_set !== expectedMystery) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (expectedMystery && prayer?.mystery_set != null && prayer.mystery_set !== expectedMystery) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (expectedMystery != null && prayer?.mystery_set != null && prayer.mystery_set !== expectedMystery) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (prayer?.bead_index != null && Number(prayer.bead_index) !== priorBead) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (prayer?.bead_index === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (prayer?.content_version != null && priorVersion != null && Number(prayer.content_version) !== Number(priorVersion) + 1) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (completed.account_id && prayer?.account_id && prayer.account_id !== completed.account_id) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (completed.account_id != null && prayer?.account_id != null && prayer.account_id !== completed.account_id) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        route = 'pray';
        phase = prayer.status === 'COMPLETED' ? 'success' : 'error';
        status = 'Prayer completed. Hardware stays off. Nothing was emailed.';
      });
    },
    async reloadPray(sessionId) {
      return run(async () => {
        route = 'pray';
        const value = sessionId == null
          ? String(prayer?.session_id || '').trim()
          : String(sessionId || '').trim();
        if (!value) {
          prayer = null;
          phase = 'empty';
          status = 'Start a prayer session first.';
          return;
        }
        prayer = await client.getPrayer(value);
        if (prayer.illuminated || prayer.hardware) throw new Error('Rosary app refused a hardware lighting claim.');
        route = 'pray';
        phase = prayer?.session_id ? 'success' : 'empty';
        const guide = describeBead(prayer?.bead_index ?? 0, mystery);
        status = prayer?.status === 'COMPLETED'
          ? 'Prayer completed. Hardware stays off. Nothing was emailed.'
          : prayer?.session_id
            ? `${mystery}: ${guide.prayerName}. ${guide.decadeName}. Bead ${prayer.bead_index} of ${TOTAL_BEADS}. No hardware.`
            : 'Start a prayer session first.';
      });
    },
    async openReminders() {
      return run(async () => {
        route = 'reminders';
        reminders = await client.getReminders();
        if (reminders.live_email || reminders.delivery_guaranteed) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        phase = 'success';
        status = 'Reminder delivery stays off. No live email or push.';
      });
    },
    async openReminder(preferenceId) {
      return run(async () => {
        route = 'reminder';
        const value = preferenceId == null
          ? String(reminders?.preference_id || '').trim()
          : String(preferenceId || '').trim();
        if (!value) {
          reminders = null;
          phase = 'empty';
          status = 'Choose a recorded reminder preference first.';
          return;
        }
        reminders = await client.getReminder(value);
        if (reminders.live_email || reminders.delivery_guaranteed || reminders.enabled || reminders.channel !== 'NONE') {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        route = 'reminder';
        phase = reminders?.preference_id ? 'success' : 'empty';
        status = reminders?.preference_id
          ? 'Reminder preference. Delivery stays off. No live email or push.'
          : 'Choose a recorded reminder preference first.';
      });
    },
    async saveRemindersOff() {
      return run(async () => {
        const saved = await client.saveReminders({
          requestId: newRequestId('ros'),
          localHour: 8,
          timezone: 'America/New_York',
          channel: 'NONE'
        });
        rejectLiveReminder(saved);
        if (saved?.cadence && saved.cadence !== 'CUSTOM_OFF') {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (saved?.cadence != null && saved.cadence !== 'CUSTOM_OFF') {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        reminders = saved?.preference_id ? rejectLiveReminder(await client.getReminder(saved.preference_id)) : saved;
        if (reminders?.cadence && reminders.cadence !== 'CUSTOM_OFF') {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (reminders?.cadence != null && reminders.cadence !== 'CUSTOM_OFF') {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (saved?.preference_id && reminders?.preference_id && reminders.preference_id !== saved.preference_id) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (saved?.preference_id != null && reminders?.preference_id != null && reminders.preference_id !== saved.preference_id) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (saved?.account_id && reminders?.account_id && reminders.account_id !== saved.account_id) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (saved.account_id != null && reminders?.account_id != null && reminders.account_id !== saved.account_id) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (saved?.content_version != null && reminders?.content_version != null && Number(reminders.content_version) !== Number(saved.content_version)) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (saved?.quiet_hours_start != null && reminders?.quiet_hours_start != null && Number(reminders.quiet_hours_start) !== Number(saved.quiet_hours_start)) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (saved?.quiet_hours_end != null && reminders?.quiet_hours_end != null && Number(reminders.quiet_hours_end) !== Number(saved.quiet_hours_end)) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (saved?.channel != null && reminders?.channel != null && reminders.channel !== saved.channel) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (saved?.timezone != null && reminders?.timezone != null && reminders.timezone !== saved.timezone) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (saved?.local_hour != null && reminders?.local_hour != null && Number(reminders.local_hour) !== Number(saved.local_hour)) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (saved?.cadence != null && reminders?.cadence != null && reminders.cadence !== saved.cadence) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        route = 'reminder';
        phase = reminders?.preference_id ? 'success' : 'empty';
        status = 'Preferences saved with delivery off.';
      });
    },
    async saveQuietHours() {
      return run(async () => {
        const saved = await client.saveReminders({
          requestId: newRequestId('ros'),
          localHour: 8,
          timezone: 'America/New_York',
          channel: 'NONE',
          quietHoursStart: 22,
          quietHoursEnd: 6
        });
        rejectLiveReminder(saved);
        if (saved && 'quiet_hours_start' in saved && Number(saved.quiet_hours_start) !== 22) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (saved && 'quiet_hours_end' in saved && Number(saved.quiet_hours_end) !== 6) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (saved?.cadence && saved.cadence !== 'CUSTOM_OFF') {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (saved?.cadence != null && saved.cadence !== 'CUSTOM_OFF') {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        reminders = saved?.preference_id ? rejectLiveReminder(await client.getReminder(saved.preference_id)) : saved;
        if (reminders && 'quiet_hours_start' in reminders && Number(reminders.quiet_hours_start) !== 22) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (reminders && 'quiet_hours_end' in reminders && Number(reminders.quiet_hours_end) !== 6) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (reminders?.cadence && reminders.cadence !== 'CUSTOM_OFF') {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (reminders?.cadence != null && reminders.cadence !== 'CUSTOM_OFF') {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (saved?.preference_id && reminders?.preference_id && reminders.preference_id !== saved.preference_id) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (saved?.preference_id != null && reminders?.preference_id != null && reminders.preference_id !== saved.preference_id) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (saved?.account_id && reminders?.account_id && reminders.account_id !== saved.account_id) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (saved.account_id != null && reminders?.account_id != null && reminders.account_id !== saved.account_id) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (saved?.content_version != null && reminders?.content_version != null && Number(reminders.content_version) !== Number(saved.content_version)) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (saved?.channel != null && reminders?.channel != null && reminders.channel !== saved.channel) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (saved?.timezone != null && reminders?.timezone != null && reminders.timezone !== saved.timezone) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (saved?.local_hour != null && reminders?.local_hour != null && Number(reminders.local_hour) !== Number(saved.local_hour)) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (saved?.cadence != null && reminders?.cadence != null && reminders.cadence !== saved.cadence) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        route = 'reminder';
        phase = reminders?.preference_id ? 'success' : 'empty';
        status = 'Quiet hours saved with delivery off.';
      });
    },
    async saveWeeklyReminders() {
      return run(async () => {
        const cadence = reminderCadence === 'CUSTOM_OFF' ? 'WEEKLY' : reminderCadence;
        const saved = await client.saveReminders({
          requestId: newRequestId('ros'),
          localHour: 8,
          timezone: 'America/New_York',
          channel: 'NONE',
          cadence
        });
        rejectLiveReminder(saved);
        if (saved?.cadence && saved.cadence !== cadence) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (saved?.cadence != null && saved.cadence !== cadence) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        reminders = saved?.preference_id ? rejectLiveReminder(await client.getReminder(saved.preference_id)) : saved;
        if (reminders?.cadence && reminders.cadence !== cadence) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (reminders?.cadence != null && reminders.cadence !== cadence) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (saved?.preference_id && reminders?.preference_id && reminders.preference_id !== saved.preference_id) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (saved?.preference_id != null && reminders?.preference_id != null && reminders.preference_id !== saved.preference_id) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (saved?.account_id && reminders?.account_id && reminders.account_id !== saved.account_id) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (saved.account_id != null && reminders?.account_id != null && reminders.account_id !== saved.account_id) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (saved?.content_version != null && reminders?.content_version != null && Number(reminders.content_version) !== Number(saved.content_version)) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (saved?.quiet_hours_start != null && reminders?.quiet_hours_start != null && Number(reminders.quiet_hours_start) !== Number(saved.quiet_hours_start)) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (saved?.quiet_hours_end != null && reminders?.quiet_hours_end != null && Number(reminders.quiet_hours_end) !== Number(saved.quiet_hours_end)) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (saved?.channel != null && reminders?.channel != null && reminders.channel !== saved.channel) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (saved?.timezone != null && reminders?.timezone != null && reminders.timezone !== saved.timezone) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (saved?.local_hour != null && reminders?.local_hour != null && Number(reminders.local_hour) !== Number(saved.local_hour)) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (saved?.cadence != null && reminders?.cadence != null && reminders.cadence !== saved.cadence) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        reminderCadence = reminders.cadence || reminderCadence;
        route = 'reminder';
        phase = 'success';
        status = 'Weekly reminder schedule saved with delivery off. No live email or push.';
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
        const slug = slugFromName(name);
        route = 'group';
        const created = rejectGroupKind(rejectGroupWrite(await client.createGroup({
          requestId: newRequestId('ros'),
          publicSlug: slug,
          displayName: name
        })), 'PRIVATE');
        rejectGroupName(created, name);
        if (created.public_slug && created.public_slug !== slug) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (created.public_slug != null && created.public_slug !== slug) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        const payload = rejectGroupWrite(await client.listGroups());
        groups = Array.isArray(payload.items) ? payload.items : [];
        const listed = groups.find((item) => item?.group_id === created.group_id);
        rejectGroupKind(listed, 'PRIVATE');
        rejectGroupName(listed, name);
        if (listed?.public_slug && listed.public_slug !== slug) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (listed?.public_slug != null && listed.public_slug !== slug) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (created.membership_id && listed?.membership_id && listed.membership_id !== created.membership_id) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (created.membership_id != null && listed?.membership_id != null && listed.membership_id !== created.membership_id) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (listed?.role && listed.role !== 'OWNER') {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (listed?.role != null && listed.role !== 'OWNER') {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (listed?.membership_status && listed.membership_status !== 'ACTIVE') {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (listed?.membership_status != null && listed.membership_status !== 'ACTIVE') {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (created.faith_scope != null && listed?.faith_scope != null && listed.faith_scope !== created.faith_scope) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (created.status != null && listed?.status != null && listed.status !== created.status) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (created.group_kind != null && listed?.group_kind != null && listed.group_kind !== created.group_kind) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        selectedGroup = rejectGroupKind(rejectGroupWrite(await client.getGroup(created.group_id)), 'PRIVATE');
        if ((selectedGroup?.membership_status && selectedGroup.membership_status !== 'ACTIVE') || (selectedGroup?.role && selectedGroup.role !== 'OWNER')) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (selectedGroup?.membership_status != null && selectedGroup.membership_status !== 'ACTIVE') {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (selectedGroup?.role != null && selectedGroup.role !== 'OWNER') {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        rejectGroupName(selectedGroup, name);
        if (created.group_id && selectedGroup?.group_id && selectedGroup.group_id !== created.group_id) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (created.group_id != null && selectedGroup?.group_id != null && selectedGroup.group_id !== created.group_id) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (created.membership_id && selectedGroup?.membership_id && selectedGroup.membership_id !== created.membership_id) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (created.membership_id != null && selectedGroup?.membership_id != null && selectedGroup.membership_id !== created.membership_id) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (selectedGroup?.public_slug && selectedGroup.public_slug !== slug) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (selectedGroup?.public_slug != null && selectedGroup.public_slug !== slug) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        route = 'group';
        phase = 'success';
        status = 'Private group created. Hardware stays unavailable.';
      });
    },
    async createOrganizationGroup() {
      return run(async () => {
        const name = String(groupName || '').trim() || 'Local organization circle';
        const slug = `${slugFromName(name)}-org`;
        route = 'group';
        const created = rejectGroupKind(rejectGroupWrite(await client.createGroup({
          requestId: newRequestId('ros'),
          publicSlug: slug,
          displayName: `${name} org`,
          groupKind: 'ORGANIZATION'
        })), 'ORGANIZATION');
        rejectGroupName(created, `${name} org`);
        if (created.public_slug && created.public_slug !== slug) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (created.public_slug != null && created.public_slug !== slug) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        const payload = rejectGroupWrite(await client.listGroups());
        groups = Array.isArray(payload.items) ? payload.items : [];
        const listed = groups.find((item) => item?.group_id === created.group_id);
        rejectGroupKind(listed, 'ORGANIZATION');
        rejectGroupName(listed, `${name} org`);
        if (listed?.public_slug && listed.public_slug !== slug) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (listed?.public_slug != null && listed.public_slug !== slug) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (created.membership_id && listed?.membership_id && listed.membership_id !== created.membership_id) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (created.membership_id != null && listed?.membership_id != null && listed.membership_id !== created.membership_id) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (listed?.role && listed.role !== 'OWNER') {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (listed?.role != null && listed.role !== 'OWNER') {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (listed?.membership_status && listed.membership_status !== 'ACTIVE') {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (listed?.membership_status != null && listed.membership_status !== 'ACTIVE') {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (created.faith_scope != null && listed?.faith_scope != null && listed.faith_scope !== created.faith_scope) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (created.status != null && listed?.status != null && listed.status !== created.status) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (created.group_kind != null && listed?.group_kind != null && listed.group_kind !== created.group_kind) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        selectedGroup = rejectGroupKind(rejectGroupWrite(await client.getGroup(created.group_id)), 'ORGANIZATION');
        if ((selectedGroup?.membership_status && selectedGroup.membership_status !== 'ACTIVE') || (selectedGroup?.role && selectedGroup.role !== 'OWNER')) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (selectedGroup?.membership_status != null && selectedGroup.membership_status !== 'ACTIVE') {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (selectedGroup?.role != null && selectedGroup.role !== 'OWNER') {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        rejectGroupName(selectedGroup, `${name} org`);
        if (created.group_id && selectedGroup?.group_id && selectedGroup.group_id !== created.group_id) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (created.group_id != null && selectedGroup?.group_id != null && selectedGroup.group_id !== created.group_id) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (created.membership_id && selectedGroup?.membership_id && selectedGroup.membership_id !== created.membership_id) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (created.membership_id != null && selectedGroup?.membership_id != null && selectedGroup.membership_id !== created.membership_id) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (selectedGroup?.public_slug && selectedGroup.public_slug !== slug) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (selectedGroup?.public_slug != null && selectedGroup.public_slug !== slug) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        route = 'group';
        phase = 'success';
        status = 'Organization group created. Hardware stays unavailable.';
      });
    },
    async createParishGroup() {
      return run(async () => {
        const name = String(groupName || '').trim() || 'Local parish circle';
        const slug = `${slugFromName(name)}-parish`;
        route = 'group';
        const created = rejectGroupKind(rejectGroupWrite(await client.createGroup({
          requestId: newRequestId('ros'),
          publicSlug: slug,
          displayName: `${name} parish`,
          groupKind: 'PARISH'
        })), 'PARISH');
        rejectGroupName(created, `${name} parish`);
        if (created.public_slug && created.public_slug !== slug) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (created.public_slug != null && created.public_slug !== slug) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        const payload = rejectGroupWrite(await client.listGroups());
        groups = Array.isArray(payload.items) ? payload.items : [];
        const listed = groups.find((item) => item?.group_id === created.group_id);
        rejectGroupKind(listed, 'PARISH');
        rejectGroupName(listed, `${name} parish`);
        if (listed?.public_slug && listed.public_slug !== slug) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (listed?.public_slug != null && listed.public_slug !== slug) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (created.membership_id && listed?.membership_id && listed.membership_id !== created.membership_id) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (created.membership_id != null && listed?.membership_id != null && listed.membership_id !== created.membership_id) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (listed?.role && listed.role !== 'OWNER') {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (listed?.role != null && listed.role !== 'OWNER') {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (listed?.membership_status && listed.membership_status !== 'ACTIVE') {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (listed?.membership_status != null && listed.membership_status !== 'ACTIVE') {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (created.faith_scope != null && listed?.faith_scope != null && listed.faith_scope !== created.faith_scope) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (created.status != null && listed?.status != null && listed.status !== created.status) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (created.group_kind != null && listed?.group_kind != null && listed.group_kind !== created.group_kind) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        const open = rejectGroupWrite(await client.listOpenGroups());
        openGroups = Array.isArray(open.items) ? open.items : [];
        const opened = openGroups.find((item) => item?.group_id === created.group_id);
        if (opened?.public_slug && opened.public_slug !== slug) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (opened?.public_slug != null && opened.public_slug !== slug) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        rejectGroupName(opened, `${name} parish`);
        if (created.membership_id && opened?.membership_id && opened.membership_id !== created.membership_id) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (created.membership_id != null && opened?.membership_id != null && opened.membership_id !== created.membership_id) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        rejectGroupKind(opened, 'PARISH');
        if (opened?.role && opened.role !== 'OWNER') {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (opened?.role != null && opened.role !== 'OWNER') {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (opened?.membership_status && opened.membership_status !== 'ACTIVE') {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (opened?.membership_status != null && opened.membership_status !== 'ACTIVE') {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        selectedGroup = rejectGroupKind(rejectGroupWrite(await client.getGroup(created.group_id)), 'PARISH');
        if ((selectedGroup?.membership_status && selectedGroup.membership_status !== 'ACTIVE') || (selectedGroup?.role && selectedGroup.role !== 'OWNER')) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (selectedGroup?.membership_status != null && selectedGroup.membership_status !== 'ACTIVE') {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (selectedGroup?.role != null && selectedGroup.role !== 'OWNER') {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        rejectGroupName(selectedGroup, `${name} parish`);
        if (created.group_id && selectedGroup?.group_id && selectedGroup.group_id !== created.group_id) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (created.group_id != null && selectedGroup?.group_id != null && selectedGroup.group_id !== created.group_id) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (created.membership_id && selectedGroup?.membership_id && selectedGroup.membership_id !== created.membership_id) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (created.membership_id != null && selectedGroup?.membership_id != null && selectedGroup.membership_id !== created.membership_id) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (selectedGroup?.public_slug && selectedGroup.public_slug !== slug) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (selectedGroup?.public_slug != null && selectedGroup.public_slug !== slug) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        route = 'group';
        phase = 'success';
        status = 'Parish group created. Hardware stays unavailable.';
      });
    },
    async openGroup(groupId) {
      return run(async () => {
        route = 'group';
        const value = groupId == null
          ? String(selectedGroup?.group_id || '').trim()
          : String(groupId || '').trim();
        if (!value) {
          selectedGroup = null;
          groupInvites = [];
          phase = 'empty';
          status = 'Choose a prayer group first.';
          return;
        }
        selectedGroup = await client.getGroup(value);
        if (selectedGroup.hardware) throw new Error('Rosary app refused a hardware pairing claim.');
        if (selectedGroup.hardware === '') throw new Error('Rosary app refused a hardware pairing claim.');
        if (selectedGroup.live_email) throw new Error('Rosary app refused a live reminder channel.');
        if (selectedGroup.live_email === '') throw new Error('Rosary app refused a live reminder channel.');
        if (selectedGroup.group_id && typeof client.listGroupInvites === 'function') {
          const listed = await client.listGroupInvites(selectedGroup.group_id);
          if (listed.live_email || listed.hardware) {
            throw new Error('Rosary app refused a live reminder channel.');
          }
          if (listed.live_email === '') {
            throw new Error('Rosary app refused a live reminder channel.');
          }
          if (listed.hardware === '') {
            throw new Error('Rosary app refused a live reminder channel.');
          }
          groupInvites = Array.isArray(listed.items) ? listed.items : [];
          if (groupInvites.some((item) => item?.live_email || item?.hardware || item?.channel === 'EMAIL')) {
            throw new Error('Rosary app refused a live reminder channel.');
          }
          if (groupInvites.some((item) => item?.live_email === '')) {
            throw new Error('Rosary app refused a live reminder channel.');
          }
          if (groupInvites.some((item) => item?.hardware === '')) {
            throw new Error('Rosary app refused a live reminder channel.');
          }
        } else {
          groupInvites = [];
        }
        route = 'group';
        phase = selectedGroup?.group_id ? 'success' : 'empty';
        status = selectedGroup?.group_id
          ? `${selectedGroup.display_name}. Hardware stays unavailable.`
          : 'Choose a prayer group first.';
      });
    },
    async joinOpenGroup(groupId) {
      return run(async () => {
        route = 'group';
        const joined = rejectGroupWrite(await client.joinGroup({
          requestId: newRequestId('ros'),
          groupId
        }));
        if (joined?.role && joined.role !== 'MEMBER') {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (joined?.role != null && joined.role !== 'MEMBER') {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (joined?.group_kind && joined.group_kind !== 'PARISH') {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (joined?.group_kind != null && joined.group_kind !== 'PARISH') {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (joined?.group_id && joined.group_id !== groupId) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (joined?.group_id != null && joined.group_id !== groupId) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        const payload = rejectGroupWrite(await client.listGroups());
        groups = Array.isArray(payload.items) ? payload.items : [];
        const listed = groups.find((item) => item?.group_id === groupId);
        if ((listed?.role && listed.role !== 'MEMBER') || (listed?.group_kind && listed.group_kind !== 'PARISH')) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (listed?.role != null && listed.role !== 'MEMBER') {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (listed?.group_kind != null && listed.group_kind !== 'PARISH') {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (joined?.membership_id && listed?.membership_id && listed.membership_id !== joined.membership_id) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (joined?.membership_id != null && listed?.membership_id != null && listed.membership_id !== joined.membership_id) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (listed?.membership_status && listed.membership_status !== 'ACTIVE') {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (listed?.membership_status != null && listed.membership_status !== 'ACTIVE') {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (joined?.faith_scope != null && listed?.faith_scope != null && listed.faith_scope !== joined.faith_scope) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (joined?.status != null && listed?.status != null && listed.status !== joined.status) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (joined?.role != null && listed?.role != null && listed.role !== joined.role) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (joined?.group_kind != null && listed?.group_kind != null && listed.group_kind !== joined.group_kind) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        selectedGroup = rejectGroupWrite(await client.getGroup(groupId));
        if ((selectedGroup?.membership_status && selectedGroup.membership_status !== 'ACTIVE') || (selectedGroup?.role && selectedGroup.role !== 'MEMBER')) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (selectedGroup?.membership_status != null && selectedGroup.membership_status !== 'ACTIVE') {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (selectedGroup?.role != null && selectedGroup.role !== 'MEMBER') {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (selectedGroup?.group_kind && selectedGroup.group_kind !== 'PARISH') {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (selectedGroup?.group_kind != null && selectedGroup.group_kind !== 'PARISH') {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (selectedGroup?.group_id && selectedGroup.group_id !== groupId) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (selectedGroup?.group_id != null && selectedGroup.group_id !== groupId) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (joined?.membership_id && selectedGroup?.membership_id && selectedGroup.membership_id !== joined.membership_id) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (joined?.membership_id != null && selectedGroup?.membership_id != null && selectedGroup.membership_id !== joined.membership_id) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        route = 'group';
        phase = 'success';
        status = 'Joined a parish prayer group. Hardware stays unavailable.';
      });
    },
    async leaveGroup(groupId) {
      return run(async () => {
        route = 'group';
        const value = groupId == null
          ? String(selectedGroup?.group_id || '').trim()
          : String(groupId || '').trim();
        if (!value) throw new Error('Choose a prayer group first.');
        const left = await client.leaveGroup({
          requestId: newRequestId('ros'),
          groupId: value
        });
        rejectGroupWrite(left);
        if (left?.membership_status && left.membership_status !== 'LEFT') {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (left?.membership_status != null && left.membership_status !== 'LEFT') {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (left?.group_id && left.group_id !== value) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (left?.group_id != null && left.group_id !== value) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        const payload = rejectGroupWrite(await client.listGroups());
        groups = Array.isArray(payload.items) ? payload.items : [];
        if (groups.some((item) => item?.group_id === value)) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        selectedGroup = rejectGroupWrite(await client.getGroup(value));
        if (selectedGroup?.membership_status && selectedGroup.membership_status !== 'LEFT') {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (selectedGroup?.membership_status != null && selectedGroup.membership_status !== 'LEFT') {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (selectedGroup?.group_id && selectedGroup.group_id !== value) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (selectedGroup?.group_id != null && selectedGroup.group_id !== value) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (left?.membership_id && selectedGroup?.membership_id && selectedGroup.membership_id !== left.membership_id) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (left?.membership_id != null && selectedGroup?.membership_id != null && selectedGroup.membership_id !== left.membership_id) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (left.public_slug && selectedGroup?.public_slug && selectedGroup.public_slug !== left.public_slug) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (left.public_slug != null && selectedGroup?.public_slug != null && selectedGroup.public_slug !== left.public_slug) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (left.display_name && selectedGroup?.display_name && selectedGroup.display_name !== left.display_name) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (left.display_name != null && selectedGroup?.display_name != null && selectedGroup.display_name !== left.display_name) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (left.group_kind && selectedGroup?.group_kind && selectedGroup.group_kind !== left.group_kind) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (left.group_kind != null && selectedGroup?.group_kind != null && selectedGroup.group_kind !== left.group_kind) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        route = 'group';
        phase = 'success';
        status = 'Left this prayer group. Hardware stays unavailable.';
      });
    },
    async inviteToGroup(groupId) {
      return run(async () => {
        route = 'group';
        const value = groupId == null
          ? String(selectedGroup?.group_id || '').trim()
          : String(groupId || '').trim();
        if (!value) throw new Error('Choose a prayer group first.');
        const invitedLabel = groupName || 'Local sandbox member';
        const created = rejectInviteWrite(await client.createGroupInvite({
          requestId: newRequestId('ros'),
          groupId: value,
          invitedLabel
        }));
        rejectInviteStatus(created, 'IN_APP_QUEUED', created.invite_id);
        if (created.invited_label && created.invited_label !== invitedLabel) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (created.invited_label != null && created.invited_label !== invitedLabel) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        const createdItems = Array.isArray(created.items) ? created.items : [];
        const createdMatch = createdItems.find((item) => item?.invite_id === created.invite_id);
        if (createdMatch?.invited_label && createdMatch.invited_label !== invitedLabel) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (createdMatch?.invited_label != null && createdMatch.invited_label !== invitedLabel) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (created.group_id && created.group_id !== value) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (created.group_id != null && created.group_id !== value) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (created.invite_id) rejectInviteIdentity(created, value, created.invite_id);
        const listed = rejectInviteStatus(rejectInviteWrite(await client.listGroupInvites(value)), 'IN_APP_QUEUED', created.invite_id);
        const listedItems = Array.isArray(listed.items) ? listed.items : [];
        const listedMatch = listedItems.find((item) => item?.invite_id === created.invite_id);
        if (listedMatch?.invited_label && listedMatch.invited_label !== invitedLabel) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (listedMatch?.invited_label != null && listedMatch.invited_label !== invitedLabel) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (created.invite_id) rejectInviteIdentity(listed, value, created.invite_id);
        groupInvites = listedItems;
        selectedGroup = await client.getGroup(value);
        if (selectedGroup.hardware) throw new Error('Rosary app refused a hardware pairing claim.');
        if (selectedGroup.hardware === '') throw new Error('Rosary app refused a hardware pairing claim.');
        if (selectedGroup.live_email) throw new Error('Rosary app refused a live reminder channel.');
        if (selectedGroup.live_email === '') throw new Error('Rosary app refused a live reminder channel.');
        if (selectedGroup?.group_id && selectedGroup.group_id !== value) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (selectedGroup?.group_id != null && selectedGroup.group_id !== value) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        const found = rejectInviteStatus(groupInvites.find((item) => item && item.invite_id === created.invite_id) || created, 'IN_APP_QUEUED');
        if (found?.invited_label && found.invited_label !== invitedLabel) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (found?.invited_label != null && found.invited_label !== invitedLabel) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (created.invite_id && found?.invite_id && found.invite_id !== created.invite_id) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (created.invite_id != null && found?.invite_id != null && found.invite_id !== created.invite_id) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (found?.group_id && found.group_id !== value) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (found?.group_id != null && found.group_id !== value) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        selectedGroupInvite = closedInvite(found);
        route = 'group-invite';
        phase = 'success';
        status = 'In-app group invite queued. No live email. Hardware stays unavailable.';
      });
    },
    async acceptGroupInvite(groupId, inviteId) {
      return run(async () => {
        route = 'group';
        const value = groupId == null
          ? String(selectedGroup?.group_id || '').trim()
          : String(groupId || '').trim();
        const invite = inviteId == null
          ? String(groupInvites.find((item) => item.status === 'IN_APP_QUEUED')?.invite_id || '').trim()
          : String(inviteId || '').trim();
        if (!value || !invite) throw new Error('Choose an in-app invite first.');
        const accepted = rejectInviteIdentity(rejectInviteStatus(rejectInviteWrite(await client.acceptGroupInvite({
          requestId: newRequestId('ros'),
          groupId: value,
          inviteId: invite
        })), 'ACCEPTED', invite), value, invite);
        const listed = rejectInviteIdentity(rejectInviteStatus(rejectInviteWrite(await client.listGroupInvites(value)), 'ACCEPTED', invite), value, invite);
        groupInvites = Array.isArray(listed.items) ? listed.items : [];
        const listedMatch = groupInvites.find((item) => item?.invite_id === invite);
        if (accepted.invited_label && listedMatch?.invited_label && listedMatch.invited_label !== accepted.invited_label) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (accepted.invited_label != null && listedMatch?.invited_label != null && listedMatch.invited_label !== accepted.invited_label) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        selectedGroup = await client.getGroup(value);
        if (selectedGroup.hardware) throw new Error('Rosary app refused a hardware pairing claim.');
        if (selectedGroup.hardware === '') throw new Error('Rosary app refused a hardware pairing claim.');
        if (selectedGroup.live_email) throw new Error('Rosary app refused a live reminder channel.');
        if (selectedGroup.live_email === '') throw new Error('Rosary app refused a live reminder channel.');
        if (selectedGroup?.group_id && selectedGroup.group_id !== value) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (selectedGroup?.group_id != null && selectedGroup.group_id !== value) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        const found = rejectInviteIdentity(rejectInviteStatus(groupInvites.find((item) => item && item.invite_id === invite) || accepted, 'ACCEPTED'), value, invite);
        selectedGroupInvite = closedInvite(found);
        route = 'group-invite';
        phase = 'success';
        status = 'In-app group invite accepted. No live email. Hardware stays unavailable.';
      });
    },
    async declineGroupInvite(groupId, inviteId) {
      return run(async () => {
        route = 'group';
        const value = groupId == null
          ? String(selectedGroup?.group_id || '').trim()
          : String(groupId || '').trim();
        const invite = inviteId == null
          ? String(groupInvites.find((item) => item.status === 'IN_APP_QUEUED')?.invite_id || '').trim()
          : String(inviteId || '').trim();
        if (!value || !invite) throw new Error('Choose an in-app invite first.');
        const declined = rejectInviteIdentity(rejectInviteStatus(rejectInviteWrite(await client.declineGroupInvite({
          requestId: newRequestId('ros'),
          groupId: value,
          inviteId: invite
        })), 'DECLINED', invite), value, invite);
        const listed = rejectInviteIdentity(rejectInviteStatus(rejectInviteWrite(await client.listGroupInvites(value)), 'DECLINED', invite), value, invite);
        groupInvites = Array.isArray(listed.items) ? listed.items : [];
        const listedMatch = groupInvites.find((item) => item?.invite_id === invite);
        if (declined.invited_label && listedMatch?.invited_label && listedMatch.invited_label !== declined.invited_label) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (declined.invited_label != null && listedMatch?.invited_label != null && listedMatch.invited_label !== declined.invited_label) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        selectedGroup = await client.getGroup(value);
        if (selectedGroup.hardware) throw new Error('Rosary app refused a hardware pairing claim.');
        if (selectedGroup.hardware === '') throw new Error('Rosary app refused a hardware pairing claim.');
        if (selectedGroup.live_email) throw new Error('Rosary app refused a live reminder channel.');
        if (selectedGroup.live_email === '') throw new Error('Rosary app refused a live reminder channel.');
        if (selectedGroup?.group_id && selectedGroup.group_id !== value) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (selectedGroup?.group_id != null && selectedGroup.group_id !== value) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        const found = rejectInviteIdentity(rejectInviteStatus(groupInvites.find((item) => item && item.invite_id === invite) || declined, 'DECLINED'), value, invite);
        selectedGroupInvite = closedInvite(found);
        route = 'group-invite';
        phase = 'success';
        status = 'In-app group invite declined. No live email. Hardware stays unavailable.';
      });
    },
    async openGroupInvite(inviteId) {
      return run(async () => {
        route = 'group-invite';
        await Promise.resolve();
        const groupId = String(selectedGroup?.group_id || '').trim();
        const value = String(inviteId || '').trim();
        if (!groupId || !value) {
          selectedGroupInvite = null;
          phase = 'empty';
          status = 'Choose an in-app invite first. Live email stays off.';
          return;
        }
        const listed = await client.listGroupInvites(groupId);
        if (listed.live_email || listed.hardware) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (listed.live_email === '') {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (listed.hardware === '') {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        groupInvites = Array.isArray(listed.items) ? listed.items : [];
        const found = groupInvites.find((item) => item && item.invite_id === value) || null;
        if (!found || found.live_email || found.hardware || found.channel === 'EMAIL') {
          if (found) throw new Error('Rosary app refused a live reminder channel.');
          selectedGroupInvite = null;
          phase = 'empty';
          status = 'Choose an in-app invite first. Live email stays off.';
          return;
        }
        if (found.live_email === '') {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (found.hardware === '') {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        selectedGroupInvite = {...found, live_email: false, hardware: false};
        phase = 'success';
        status = 'In-app group invite. No live email. Hardware stays unavailable.';
      });
    },
    async openLiveSessions() {
      return run(async () => {
        route = 'live';
        const payload = await client.listLiveSessions();
        liveSessions = Array.isArray(payload.items) ? payload.items : [];
        worldwideParticipantCount = Number(payload.worldwide_participant_count || 0);
        if (
          payload.individual_enumeration
          || payload.crucifix_counts
          || payload.hardware
          || payload.live_email
          || payload.participants
          || payload.lighting
          || liveSessions.some((item) => item.individual_enumeration || item.participants || item.participant_names || item.hardware || item.crucifix_counts || item.live_email)
        ) {
          throw new Error('Rosary app refused individual enumeration.');
        }
        if (payload.individual_enumeration === '') {
          throw new Error('Rosary app refused individual enumeration.');
        }
        if (payload.crucifix_counts === '') {
          throw new Error('Rosary app refused individual enumeration.');
        }
        if (payload.hardware === '') {
          throw new Error('Rosary app refused individual enumeration.');
        }
        if (payload.live_email === '') {
          throw new Error('Rosary app refused individual enumeration.');
        }
        if (payload.participants === '') {
          throw new Error('Rosary app refused individual enumeration.');
        }
        if (payload.lighting === '') {
          throw new Error('Rosary app refused individual enumeration.');
        }
        if (liveSessions.some((item) => item?.individual_enumeration === '')) {
          throw new Error('Rosary app refused individual enumeration.');
        }
        if (liveSessions.some((item) => item?.participants === '')) {
          throw new Error('Rosary app refused individual enumeration.');
        }
        if (liveSessions.some((item) => item?.participant_names === '')) {
          throw new Error('Rosary app refused individual enumeration.');
        }
        if (liveSessions.some((item) => item?.hardware === '')) {
          throw new Error('Rosary app refused individual enumeration.');
        }
        if (liveSessions.some((item) => item?.crucifix_counts === '')) {
          throw new Error('Rosary app refused individual enumeration.');
        }
        if (liveSessions.some((item) => item?.live_email === '')) {
          throw new Error('Rosary app refused individual enumeration.');
        }
        if (typeof client.getLiveSession === 'function') {
          for (const item of liveSessions) {
            const sessionId = String(item?.session_id || '').trim();
            if (!sessionId) continue;
            const row = await client.getLiveSession(sessionId);
            if (row.individual_enumeration || row.hardware || row.participants || row.participant_names) {
              throw new Error('Rosary app refused a hardware or enumeration claim.');
            }
            if (row.individual_enumeration === '') {
              throw new Error('Rosary app refused a hardware or enumeration claim.');
            }
            if (row.hardware === '') {
              throw new Error('Rosary app refused a hardware or enumeration claim.');
            }
            if (row.participants === '') {
              throw new Error('Rosary app refused a hardware or enumeration claim.');
            }
            if (row.participant_names === '') {
              throw new Error('Rosary app refused a hardware or enumeration claim.');
            }
            rememberLiveParticipation(sessionId, row);
          }
        }
        phase = liveSessions.length ? 'success' : 'empty';
        status = liveSessions.length
          ? `Coordinated prayer. Worldwide count ${worldwideParticipantCount}. Counts only. Crucifix counts unavailable.`
          : 'No coordinated prayer session is listed yet.';
      });
    },
    async openLiveSession(sessionId) {
      return run(async () => {
        route = 'live-session';
        const value = sessionId == null
          ? String(selectedLiveSession?.session_id || '').trim()
          : String(sessionId || '').trim();
        if (!value) {
          selectedLiveSession = null;
          phase = 'empty';
          status = 'Choose a coordinated prayer session first.';
          return;
        }
        selectedLiveSession = await client.getLiveSession(value);
        if (
          selectedLiveSession.individual_enumeration
          || selectedLiveSession.hardware
          || selectedLiveSession.participants
          || selectedLiveSession.participant_names
        ) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (selectedLiveSession.individual_enumeration === '') {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (selectedLiveSession.hardware === '') {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (selectedLiveSession.participants === '') {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (selectedLiveSession.participant_names === '') {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        rememberLiveParticipation(value, selectedLiveSession);
        route = 'live-session';
        phase = selectedLiveSession?.session_id ? 'success' : 'empty';
        status = selectedLiveSession?.session_id
          ? 'Coordinated prayer. Participant counts only. Individuals are not listed.'
          : 'Choose a coordinated prayer session first.';
      });
    },
    async createLiveSession() {
      return run(async () => {
        route = 'live';
        const liveTitle = 'Local coordinated prayer';
        const startsAt = Math.floor(Date.now() / 1000) + 3600;
        const created = rejectLiveShape(rejectLiveWrite(await client.createLiveSession({
          requestId: newRequestId('ros'),
          title: liveTitle,
          mysterySet: 'JOYFUL',
          startsAt
        })), {status: 'LIVE', mystery: 'JOYFUL', participation: 'NONE'});
        if (created?.title && created.title !== liveTitle) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (created?.title != null && created.title !== liveTitle) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (created?.starts_at != null && Number(created.starts_at) !== startsAt) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        const payload = rejectLiveListItem(rejectLiveShape(rejectLiveWrite(await client.listLiveSessions())), created.session_id, {status: 'LIVE', mystery: 'JOYFUL', participation: 'NONE'});
        const listedLive = (Array.isArray(payload.items) ? payload.items : []).find((item) => item?.session_id === created.session_id);
        if (listedLive?.title && listedLive.title !== liveTitle) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (listedLive?.title != null && listedLive.title !== liveTitle) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (listedLive?.starts_at != null && Number(listedLive.starts_at) !== startsAt) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (created?.public_slug && listedLive?.public_slug && listedLive.public_slug !== created.public_slug) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (created?.public_slug != null && listedLive?.public_slug != null && listedLive.public_slug !== created.public_slug) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (created?.participant_count != null && listedLive?.participant_count != null && Number(listedLive.participant_count) !== Number(created.participant_count)) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (created?.faith_scope != null && listedLive?.faith_scope != null && listedLive.faith_scope !== created.faith_scope) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (created?.status != null && listedLive?.status != null && listedLive.status !== created.status) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (created?.mystery_set != null && listedLive?.mystery_set != null && listedLive.mystery_set !== created.mystery_set) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (created?.title != null && listedLive?.title != null && listedLive.title !== created.title) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (created?.individual_enumeration != null && listedLive?.individual_enumeration != null && listedLive.individual_enumeration !== created.individual_enumeration) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        liveSessions = Array.isArray(payload.items) ? payload.items : [];
        selectedLiveSession = rejectLiveShape(rejectLiveWrite(await client.getLiveSession(created.session_id)), {status: 'LIVE', mystery: 'JOYFUL', participation: 'NONE'});
        if (selectedLiveSession?.title && selectedLiveSession.title !== liveTitle) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (selectedLiveSession?.title != null && selectedLiveSession.title !== liveTitle) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (selectedLiveSession?.session_id && selectedLiveSession.session_id !== created.session_id) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (selectedLiveSession?.session_id != null && selectedLiveSession.session_id !== created.session_id) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (selectedLiveSession?.starts_at != null && Number(selectedLiveSession.starts_at) !== startsAt) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (created?.public_slug && selectedLiveSession?.public_slug && selectedLiveSession.public_slug !== created.public_slug) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (created?.public_slug != null && selectedLiveSession?.public_slug != null && selectedLiveSession.public_slug !== created.public_slug) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (created?.participant_count != null && selectedLiveSession?.participant_count != null && Number(selectedLiveSession.participant_count) !== Number(created.participant_count)) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        rememberLiveParticipation(created.session_id, selectedLiveSession);
        route = 'live-session';
        phase = 'success';
        status = 'Coordinated prayer recorded. Counts only. No hardware.';
      });
    },
    async joinLiveSession(sessionId) {
      return run(async () => {
        route = 'live-session';
        const alreadyJoined = joinedLiveIds.includes(sessionId);
        let joinedRow = null;
        if (!alreadyJoined) {
          try {
            joinedRow = rejectLiveShape(rejectLiveWrite(await client.joinLiveSession({
              requestId: newRequestId('ros'),
              sessionId
            })), {statuses: ['JOINED', 'LIVE'], participation: 'JOINED'});
          } catch (caught) {
            if (!/already joined/i.test(caught.message || '')) throw caught;
          }
          if (joinedRow?.session_id && joinedRow.session_id !== sessionId) {
            throw new Error('Rosary app refused a hardware or enumeration claim.');
          }
          if (joinedRow?.session_id != null && joinedRow.session_id !== sessionId) {
            throw new Error('Rosary app refused a hardware or enumeration claim.');
          }
          if (!joinedLiveIds.includes(sessionId)) joinedLiveIds = [...joinedLiveIds, sessionId];
        }
        const payload = rejectLiveListItem(rejectLiveShape(rejectLiveWrite(await client.listLiveSessions())), sessionId, {status: 'LIVE', participation: 'JOINED'});
        liveSessions = Array.isArray(payload.items) ? payload.items : [];
        const listedLive = liveSessions.find((item) => item?.session_id === sessionId);
        if (joinedRow?.mystery_set && listedLive?.mystery_set && listedLive.mystery_set !== joinedRow.mystery_set) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (joinedRow?.mystery_set != null && listedLive?.mystery_set != null && listedLive.mystery_set !== joinedRow.mystery_set) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (joinedRow?.title && listedLive?.title && listedLive.title !== joinedRow.title) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (joinedRow?.title != null && listedLive?.title != null && listedLive.title !== joinedRow.title) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (joinedRow?.starts_at != null && listedLive?.starts_at != null && Number(listedLive.starts_at) !== Number(joinedRow.starts_at)) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (joinedRow?.participant_count != null && listedLive?.participant_count != null && Number(listedLive.participant_count) !== Number(joinedRow.participant_count)) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (joinedRow?.public_slug && listedLive?.public_slug && listedLive.public_slug !== joinedRow.public_slug) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (joinedRow?.public_slug != null && listedLive?.public_slug != null && listedLive.public_slug !== joinedRow.public_slug) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (joinedRow?.faith_scope != null && listedLive?.faith_scope != null && listedLive.faith_scope !== joinedRow.faith_scope) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (joinedRow?.individual_enumeration != null && listedLive?.individual_enumeration != null && listedLive.individual_enumeration !== joinedRow.individual_enumeration) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        selectedLiveSession = rejectLiveShape(rejectLiveWrite(await client.getLiveSession(sessionId)), {status: 'LIVE', participation: 'JOINED'});
        if (selectedLiveSession?.session_id && selectedLiveSession.session_id !== sessionId) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (selectedLiveSession?.session_id != null && selectedLiveSession.session_id !== sessionId) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (joinedRow?.mystery_set && selectedLiveSession?.mystery_set && selectedLiveSession.mystery_set !== joinedRow.mystery_set) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (joinedRow?.mystery_set != null && selectedLiveSession?.mystery_set != null && selectedLiveSession.mystery_set !== joinedRow.mystery_set) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (joinedRow?.title && selectedLiveSession?.title && selectedLiveSession.title !== joinedRow.title) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (joinedRow?.title != null && selectedLiveSession?.title != null && selectedLiveSession.title !== joinedRow.title) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (joinedRow?.starts_at != null && selectedLiveSession?.starts_at != null && Number(selectedLiveSession.starts_at) !== Number(joinedRow.starts_at)) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (joinedRow?.participant_count != null && selectedLiveSession?.participant_count != null && Number(selectedLiveSession.participant_count) !== Number(joinedRow.participant_count)) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (joinedRow?.public_slug && selectedLiveSession?.public_slug && selectedLiveSession.public_slug !== joinedRow.public_slug) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (joinedRow?.public_slug != null && selectedLiveSession?.public_slug != null && selectedLiveSession.public_slug !== joinedRow.public_slug) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        rememberLiveParticipation(sessionId, selectedLiveSession);
        route = 'live-session';
        phase = 'success';
        status = alreadyJoined
          ? 'Already joined. Counts are coarse. Individuals are not listed.'
          : 'Joined coordinated prayer. Participant counts only. Individuals are not listed.';
      });
    },
    async leaveLiveSession(sessionId) {
      return run(async () => {
        route = 'live-session';
        const value = sessionId == null
          ? String(selectedLiveSession?.session_id || '').trim()
          : String(sessionId || '').trim();
        if (!value) throw new Error('Choose a coordinated prayer session first.');
        const leftLive = rejectLiveShape(rejectLiveWrite(await client.leaveLiveSession({
          requestId: newRequestId('ros'),
          sessionId: value
        })), {status: 'LIVE', participation: 'LEFT'});
        if (leftLive?.session_id && leftLive.session_id !== value) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (leftLive?.session_id != null && leftLive.session_id !== value) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        joinedLiveIds = joinedLiveIds.filter((id) => id !== value);
        const payload = rejectLiveListItem(rejectLiveShape(rejectLiveWrite(await client.listLiveSessions())), value, {status: 'LIVE', participation: 'LEFT'});
        liveSessions = Array.isArray(payload.items) ? payload.items : [];
        const listedLive = liveSessions.find((item) => item?.session_id === value);
        if (leftLive?.mystery_set && listedLive?.mystery_set && listedLive.mystery_set !== leftLive.mystery_set) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (leftLive?.mystery_set != null && listedLive?.mystery_set != null && listedLive.mystery_set !== leftLive.mystery_set) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (leftLive?.title && listedLive?.title && listedLive.title !== leftLive.title) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (leftLive?.title != null && listedLive?.title != null && listedLive.title !== leftLive.title) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (leftLive?.starts_at != null && listedLive?.starts_at != null && Number(listedLive.starts_at) !== Number(leftLive.starts_at)) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (leftLive?.participant_count != null && listedLive?.participant_count != null && Number(listedLive.participant_count) !== Number(leftLive.participant_count)) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (leftLive?.public_slug && listedLive?.public_slug && listedLive.public_slug !== leftLive.public_slug) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (leftLive?.public_slug != null && listedLive?.public_slug != null && listedLive.public_slug !== leftLive.public_slug) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        selectedLiveSession = rejectLiveShape(rejectLiveWrite(await client.getLiveSession(value)), {status: 'LIVE', participation: 'LEFT'});
        if (selectedLiveSession?.session_id && selectedLiveSession.session_id !== value) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (selectedLiveSession?.session_id != null && selectedLiveSession.session_id !== value) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (leftLive?.mystery_set && selectedLiveSession?.mystery_set && selectedLiveSession.mystery_set !== leftLive.mystery_set) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (leftLive?.mystery_set != null && selectedLiveSession?.mystery_set != null && selectedLiveSession.mystery_set !== leftLive.mystery_set) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (leftLive?.title && selectedLiveSession?.title && selectedLiveSession.title !== leftLive.title) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (leftLive?.title != null && selectedLiveSession?.title != null && selectedLiveSession.title !== leftLive.title) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (leftLive?.starts_at != null && selectedLiveSession?.starts_at != null && Number(selectedLiveSession.starts_at) !== Number(leftLive.starts_at)) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (leftLive?.participant_count != null && selectedLiveSession?.participant_count != null && Number(selectedLiveSession.participant_count) !== Number(leftLive.participant_count)) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (leftLive?.public_slug && selectedLiveSession?.public_slug && selectedLiveSession.public_slug !== leftLive.public_slug) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        if (leftLive?.public_slug != null && selectedLiveSession?.public_slug != null && selectedLiveSession.public_slug !== leftLive.public_slug) {
          throw new Error('Rosary app refused a hardware or enumeration claim.');
        }
        rememberLiveParticipation(value, selectedLiveSession);
        route = 'live-session';
        phase = 'success';
        status = 'Left coordinated prayer. Counts only. Individuals are not listed.';
      });
    },
    async openDevices() {
      return run(async () => {
        route = 'devices';
        const payload = await client.listDevices();
        devices = Array.isArray(payload.items) ? payload.items : [];
        if (payload.hardware || payload.lighting || payload.illuminated) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (payload.hardware === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (payload.lighting === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (payload.illuminated === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (devices.some((item) => item?.hardware || item?.lighting || item?.illuminated)) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (devices.some((item) => item?.hardware === '')) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (devices.some((item) => item?.lighting === '')) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (devices.some((item) => item?.illuminated === '')) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (typeof client.listCapabilities === 'function') {
          const matrix = await client.listCapabilities();
          if (matrix?.hardware || matrix?.lighting || matrix?.illuminated) {
            throw new Error('Rosary app refused a hardware lighting claim.');
          }
          if (matrix?.hardware === '') {
            throw new Error('Rosary app refused a hardware lighting claim.');
          }
          if (matrix?.lighting === '') {
            throw new Error('Rosary app refused a hardware lighting claim.');
          }
          if (matrix?.illuminated === '') {
            throw new Error('Rosary app refused a hardware lighting claim.');
          }
          capabilities = Array.isArray(matrix?.items) ? matrix.items : [];
          if (capabilities.some((item) => item?.hardware || item?.lighting || item?.illuminated)) {
            throw new Error('Rosary app refused a hardware lighting claim.');
          }
          if (capabilities.some((item) => item?.hardware === '')) {
            throw new Error('Rosary app refused a hardware lighting claim.');
          }
          if (capabilities.some((item) => item?.lighting === '')) {
            throw new Error('Rosary app refused a hardware lighting claim.');
          }
          if (capabilities.some((item) => item?.illuminated === '')) {
            throw new Error('Rosary app refused a hardware lighting claim.');
          }
        }
        const recorded = capabilities.length > 0;
        phase = devices.length || recorded ? 'success' : 'empty';
        status = recorded
          ? 'Supported hardware matrix. Lighting stays unavailable.'
          : 'No supported hardware matrix is recorded. Lighting and crucifix counts stay unavailable.';
      });
    },
    async openDeviceDiagnostic(deviceId) {
      return run(async () => {
        route = 'device';
        const value = deviceId == null
          ? String(selectedDevice?.device_id || '').trim()
          : String(deviceId || '').trim();
        if (!value) {
          selectedDevice = null;
          phase = 'empty';
          status = 'Choose a recorded device first.';
          return;
        }
        selectedDevice = await client.getDevice(value);
        if (selectedDevice.hardware_claim_verified || selectedDevice.lighting || selectedDevice.illuminated || selectedDevice.hardware || selectedDevice.live_email) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (selectedDevice.hardware_claim_verified === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (selectedDevice.lighting === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (selectedDevice.illuminated === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (selectedDevice.hardware === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (selectedDevice.live_email === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        const queued = await client.queueDeviceNotice({
          requestId: newRequestId('ros'),
          deviceId: value
        });
        if (queued.live_email || queued.channel !== 'IN_APP_QUEUED' || queued.delivery_guaranteed) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if ((queued.status && queued.status !== 'QUEUED') || (queued.kind && queued.kind !== 'MAINTENANCE')) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (queued.status != null && queued.status !== 'QUEUED') {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (queued.kind != null && queued.kind !== 'MAINTENANCE') {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        const queuedItems = Array.isArray(queued.items) ? queued.items : [];
        if (queuedItems.some((item) => item?.live_email || item?.hardware || item?.delivery_guaranteed || (item?.channel && item.channel !== 'IN_APP_QUEUED') || item?.status === 'SENT' || (item?.status && item.status !== 'QUEUED') || (item?.kind && item.kind !== 'MAINTENANCE'))) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (queuedItems.some((item) => item?.status != null && item.status !== 'QUEUED')) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (queuedItems.some((item) => item?.kind != null && item.kind !== 'MAINTENANCE')) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (queuedItems.some((item) => item?.channel != null && item.channel !== 'IN_APP_QUEUED')) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        selectedDevice = await client.getDevice(value);
        if (selectedDevice.hardware_claim_verified || selectedDevice.lighting || selectedDevice.illuminated || selectedDevice.hardware || selectedDevice.live_email) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (selectedDevice.hardware_claim_verified === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (selectedDevice.lighting === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (selectedDevice.illuminated === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (selectedDevice.hardware === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (selectedDevice.live_email === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        const notices = Array.isArray(selectedDevice.maintenance_notices) ? selectedDevice.maintenance_notices : [];
        const found = notices.find((item) => item && item.notice_id === queued.notice_id) || queued;
        if ((found.status && found.status !== 'QUEUED') || (found.kind && found.kind !== 'MAINTENANCE') || (found.channel && found.channel !== 'IN_APP_QUEUED')) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (found.status != null && found.status !== 'QUEUED') {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (found.kind != null && found.kind !== 'MAINTENANCE') {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (found.channel != null && found.channel !== 'IN_APP_QUEUED') {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        selectedDeviceNotice = closedNotice(found);
        route = 'device-notice';
        phase = 'success';
        status = `Recorded diagnostic: ${selectedDevice.connection_status || 'UNKNOWN'}. Lighting unavailable. Maintenance notice queued in-app. No live email.`;
      });
    },
    async disconnectDevice(deviceId) {
      return run(async () => {
        route = 'device';
        const value = deviceId == null
          ? String(selectedDevice?.device_id || '').trim()
          : String(deviceId || '').trim();
        if (!value) throw new Error('Choose a recorded device first.');
        const disconnected = await client.disconnectDevice({
          requestId: newRequestId('ros'),
          deviceId: value
        });
        if (disconnected.hardware_claim_verified || disconnected.lighting || disconnected.illuminated || disconnected.hardware || disconnected.live_email || disconnected.paired === true || (disconnected.connection_status && disconnected.connection_status !== 'DISCONNECTED')) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (disconnected.hardware_claim_verified === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (disconnected.lighting === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (disconnected.illuminated === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (disconnected.hardware === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (disconnected.live_email === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (disconnected.connection_status != null && disconnected.connection_status !== 'DISCONNECTED') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        const payload = await client.listDevices();
        if (payload.hardware || payload.lighting || payload.illuminated || payload.live_email) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (payload.hardware === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (payload.lighting === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (payload.illuminated === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (payload.live_email === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        devices = Array.isArray(payload.items) ? payload.items : [];
        if (devices.some((item) => item?.hardware || item?.lighting || item?.illuminated || item?.hardware_claim_verified || item?.live_email)) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (devices.some((item) => item?.hardware === '')) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (devices.some((item) => item?.lighting === '')) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (devices.some((item) => item?.illuminated === '')) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (devices.some((item) => item?.hardware_claim_verified === '')) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (devices.some((item) => item?.live_email === '')) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        const listed = devices.find((item) => item?.device_id === value);
        if (listed && (listed.paired === true || (listed.connection_status && listed.connection_status !== 'DISCONNECTED'))) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (listed?.connection_status != null && listed.connection_status !== 'DISCONNECTED') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        selectedDevice = await client.getDevice(value);
        if (selectedDevice.hardware_claim_verified || selectedDevice.lighting || selectedDevice.illuminated || selectedDevice.hardware || selectedDevice.live_email || selectedDevice.paired === true || (selectedDevice.connection_status && selectedDevice.connection_status !== 'DISCONNECTED')) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (selectedDevice.hardware_claim_verified === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (selectedDevice.lighting === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (selectedDevice.illuminated === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (selectedDevice.hardware === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (selectedDevice.live_email === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (selectedDevice?.connection_status != null && selectedDevice.connection_status !== 'DISCONNECTED') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        route = 'device';
        phase = 'success';
        status = 'Device disconnected. Lighting and crucifix counts stay unavailable.';
      });
    },
    async requestLighting(deviceId) {
      return run(async () => {
        route = 'device';
        const value = deviceId == null
          ? String(selectedDevice?.device_id || '').trim()
          : String(deviceId || '').trim();
        if (!value) throw new Error('Choose a recorded device first.');
        const refused = await client.requestLighting({
          requestId: newRequestId('ros'),
          deviceId: value
        });
        if (refused.lighting || refused.lighting_command_accepted || refused.hardware || refused.illuminated || refused.hardware_claim_verified || refused.live_email) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (refused.lighting === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (refused.lighting_command_accepted === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (refused.hardware === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (refused.illuminated === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (refused.hardware_claim_verified === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (refused.live_email === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        selectedDevice = await client.getDevice(value);
        if (selectedDevice.hardware_claim_verified || selectedDevice.lighting || selectedDevice.illuminated || selectedDevice.hardware || selectedDevice.live_email) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (selectedDevice.hardware_claim_verified === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (selectedDevice.lighting === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (selectedDevice.illuminated === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (selectedDevice.hardware === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (selectedDevice.live_email === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        route = 'device';
        phase = 'success';
        status = 'Lighting command refused. Hardware stays off.';
      });
    },
    async refuseClaimProof(deviceId) {
      return run(async () => {
        route = 'device';
        const value = deviceId == null
          ? String(selectedDevice?.device_id || '').trim()
          : String(deviceId || '').trim();
        if (!value) throw new Error('Choose a recorded device first.');
        const refused = await client.refuseClaimProof({
          requestId: newRequestId('ros'),
          deviceId: value
        });
        if (refused.hardware_claim_verified || refused.proof_accepted || refused.hardware || refused.lighting || refused.illuminated || refused.live_email) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (refused.hardware_claim_verified === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (refused.proof_accepted === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (refused.hardware === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (refused.lighting === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (refused.illuminated === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (refused.live_email === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        selectedDevice = await client.getDevice(value);
        if (selectedDevice.hardware_claim_verified || selectedDevice.lighting || selectedDevice.illuminated || selectedDevice.hardware || selectedDevice.live_email) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (selectedDevice.hardware_claim_verified === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (selectedDevice.lighting === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (selectedDevice.illuminated === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (selectedDevice.hardware === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (selectedDevice.live_email === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        route = 'device';
        phase = 'success';
        status = 'Hardware claim-proof refused. Lighting stays unavailable.';
      });
    },
    async refreshAccount() {
      return run(async () => {
        const loaded = await client.me();
        if (loaded.storefront_inferred || loaded.hardware || loaded.illuminated) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (loaded.storefront_inferred === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (loaded.hardware === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (loaded.illuminated === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (loaded.account_id && typeof client.getAccount === 'function') {
          account = await client.getAccount(loaded.account_id);
          if (account.storefront_inferred || account.hardware || account.illuminated) {
            throw new Error('Rosary app refused a hardware lighting claim.');
          }
          if (account.storefront_inferred === '') {
            throw new Error('Rosary app refused a hardware lighting claim.');
          }
          if (account.hardware === '') {
            throw new Error('Rosary app refused a hardware lighting claim.');
          }
          if (account.illuminated === '') {
            throw new Error('Rosary app refused a hardware lighting claim.');
          }
        } else {
          account = loaded;
        }
        route = account.account_id ? 'account' : 'home';
        phase = account.account_id ? 'success' : 'empty';
        status = account.account_id
          ? 'Member prayer account. Hardware pairing is unavailable.'
          : 'Member prayer account reloaded. Hardware pairing is unavailable.';
      });
    },
    async openAccount(accountId) {
      return run(async () => {
        route = 'account';
        const value = accountId == null
          ? String(account?.account_id || '').trim()
          : String(accountId || '').trim();
        if (!value) {
          account = null;
          phase = 'empty';
          status = 'Create a prayer account first.';
          return;
        }
        account = await client.getAccount(value);
        if (account.storefront_inferred || account.hardware || account.illuminated) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (account.storefront_inferred === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (account.hardware === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (account.illuminated === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        route = 'account';
        phase = account?.account_id ? 'success' : 'empty';
        status = account?.account_id
          ? 'Member prayer account. Hardware pairing is unavailable.'
          : 'Create a prayer account first.';
      });
    },
    async pairDevice() {
      return run(async () => {
        const caps = await client.listCapabilities();
        if (caps.hardware || caps.lighting || caps.illuminated || caps.live_email) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        const capItems = Array.isArray(caps.items) ? caps.items : [];
        if (capItems.some((item) => item?.hardware || item?.lighting || item?.illuminated || item?.live_email)) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        const cap = capItems.find((item) => item.pairing_supported && !item.lighting_supported);
        if (!cap) throw new Error('No lighting-off capability is recorded.');
        const registered = await client.registerDevice({
          requestId: newRequestId('ros'),
          capabilityId: cap.capability_id,
          publicLabel: 'Local sandbox bead (not live)',
          serialToken: 'sandbox-bead-serial1'
        });
        if (registered.hardware_claim_verified || registered.lighting || registered.illuminated || registered.hardware || registered.live_email) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if ((registered.connection_status && registered.connection_status !== 'REGISTERED') || registered.lighting_supported === true || registered.pairing_supported === false) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        const payload = await client.listDevices();
        if (payload.hardware || payload.lighting || payload.illuminated || payload.live_email) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        devices = Array.isArray(payload.items) ? payload.items : [];
        if (devices.some((item) => item?.hardware || item?.lighting || item?.illuminated || item?.hardware_claim_verified || item?.live_email)) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        const recorded = devices.find((item) => item?.device_id === registered.device_id);
        if (recorded && ((recorded.connection_status && recorded.connection_status !== 'REGISTERED') || recorded.lighting_supported === true || recorded.pairing_supported === false)) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        selectedDevice = await client.getDevice(registered.device_id);
        if (selectedDevice.hardware_claim_verified || selectedDevice.lighting || selectedDevice.illuminated || selectedDevice.hardware || selectedDevice.live_email) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if ((selectedDevice.connection_status && selectedDevice.connection_status !== 'REGISTERED') || selectedDevice.lighting_supported === true || selectedDevice.pairing_supported === false) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        route = 'device';
        phase = 'success';
        status = 'Device recorded. Lighting and crucifix counts stay unavailable.';
      });
    },
    async openCapabilities() {
      return run(async () => {
        route = 'capabilities';
        selectedCapability = null;
        const payload = await client.listCapabilities();
        capabilities = Array.isArray(payload.items) ? payload.items : [];
        if (payload.hardware || payload.lighting || payload.illuminated) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (payload.hardware === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (payload.lighting === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (payload.illuminated === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (capabilities.some((item) => item?.hardware || item?.lighting || item?.illuminated)) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (capabilities.some((item) => item?.hardware === '')) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (capabilities.some((item) => item?.lighting === '')) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (capabilities.some((item) => item?.illuminated === '')) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        phase = capabilities.length ? 'success' : 'empty';
        status = capabilities.length
          ? 'Supported hardware matrix. Lighting stays unavailable.'
          : 'No lighting-off capability is recorded.';
      });
    },
    async openCapability(capabilityId) {
      return run(async () => {
        route = 'capability';
        const value = capabilityId == null
          ? String(selectedCapability?.capability_id || '').trim()
          : String(capabilityId || '').trim();
        if (!value) {
          selectedCapability = null;
          phase = 'empty';
          status = 'Choose a recorded capability first.';
          return;
        }
        selectedCapability = await client.getCapability(value);
        if (selectedCapability.hardware || selectedCapability.illuminated || selectedCapability.lighting) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (selectedCapability.hardware === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (selectedCapability.lighting === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (selectedCapability.illuminated === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        route = 'capability';
        phase = selectedCapability?.capability_id ? 'success' : 'empty';
        status = selectedCapability?.capability_id
          ? 'Supported capability. Lighting stays unavailable.'
          : 'Choose a recorded capability first.';
      });
    },
    async openDevice(deviceId) {
      return run(async () => {
        route = 'device';
        const value = deviceId == null
          ? String(selectedDevice?.device_id || '').trim()
          : String(deviceId || '').trim();
        if (!value) {
          selectedDevice = null;
          phase = 'empty';
          status = 'Choose a recorded device first.';
          return;
        }
        selectedDevice = await client.getDevice(value);
        if (selectedDevice.hardware_claim_verified || selectedDevice.lighting || selectedDevice.illuminated || selectedDevice.hardware || selectedDevice.live_email) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (selectedDevice.hardware_claim_verified === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (selectedDevice.lighting === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (selectedDevice.illuminated === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (selectedDevice.hardware === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (selectedDevice.live_email === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        route = 'device';
        phase = selectedDevice?.device_id ? 'success' : 'empty';
        status = selectedDevice?.device_id
          ? 'Recorded lighting-off device. Hardware claims stay refused.'
          : 'Choose a recorded device first.';
      });
    },
    async openDeviceNotice(noticeId) {
      return run(async () => {
        route = 'device-notice';
        await Promise.resolve();
        const deviceId = String(selectedDevice?.device_id || '').trim();
        const value = String(noticeId || '').trim();
        if (!deviceId || !value) {
          selectedDeviceNotice = null;
          phase = 'empty';
          status = 'Choose a queued maintenance notice first. Live email stays off.';
          return;
        }
        const device = await client.getDevice(deviceId);
        if (device.hardware_claim_verified || device.lighting || device.illuminated || device.hardware || device.live_email) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (device.hardware_claim_verified === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (device.lighting === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (device.illuminated === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (device.hardware === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (device.live_email === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        selectedDevice = device;
        const notices = Array.isArray(device.maintenance_notices) ? device.maintenance_notices : [];
        const found = notices.find((item) => item && item.notice_id === value) || null;
        if (!found || found.live_email || found.hardware || found.delivery_guaranteed || found.channel === 'EMAIL' || found.status === 'SENT') {
          if (found) throw new Error('Rosary app refused a live reminder channel.');
          selectedDeviceNotice = null;
          phase = 'empty';
          status = 'Choose a queued maintenance notice first. Live email stays off.';
          return;
        }
        if (found.live_email === '') {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (found.hardware === '') {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (found.delivery_guaranteed === '') {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        selectedDeviceNotice = {
          ...found,
          live_email: false,
          hardware: false,
          delivery_guaranteed: false,
          channel: found.channel || 'IN_APP_QUEUED'
        };
        phase = 'success';
        status = 'Queued maintenance notice. No live email. Hardware stays unavailable.';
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
    async openMemorials() {
      return run(async () => {
        route = 'memorials';
        const listed = await client.listMemorials();
        memorials = Array.isArray(listed.items) ? listed.items : [];
        if (listed.charged || listed.live_email || listed.hardware) {
          throw new Error('Rosary app refused a charged memorial checkout.');
        }
        if (listed.charged === '') {
          throw new Error('Rosary app refused a charged memorial checkout.');
        }
        if (listed.live_email === '') {
          throw new Error('Rosary app refused a charged memorial checkout.');
        }
        if (listed.hardware === '') {
          throw new Error('Rosary app refused a charged memorial checkout.');
        }
        if (memorials.some((item) => item?.charged || item?.live_email || item?.hardware)) {
          throw new Error('Rosary app refused a charged memorial checkout.');
        }
        if (memorials.some((item) => item?.charged === '')) {
          throw new Error('Rosary app refused a charged memorial checkout.');
        }
        if (memorials.some((item) => item?.live_email === '')) {
          throw new Error('Rosary app refused a charged memorial checkout.');
        }
        if (memorials.some((item) => item?.hardware === '')) {
          throw new Error('Rosary app refused a charged memorial checkout.');
        }
        phase = memorials.length ? 'success' : 'empty';
        status = memorials.length
          ? 'Uncharged Offertory memorial handoff. No payment is attempted.'
          : 'No Offertory memorial handoff is recorded yet.';
      });
    },
    async submitMemorial() {
      return run(async () => {
        route = 'memorial';
        const sentAmount = 100;
        const created = rejectMemorialClosed(rejectMemorialWrite(await client.createMemorial({
          requestId: newRequestId('ros'),
          amountCents: sentAmount
        })));
        if (created.amount_cents != null && Number(created.amount_cents) !== sentAmount) {
          throw new Error('Rosary app refused a charged memorial checkout.');
        }
        const memorialId = created.memorial_id || created.intent_id;
        const listed = rejectMemorialList(rejectMemorialWrite(await client.listMemorials()), memorialId);
        memorials = Array.isArray(listed.items) ? listed.items : [];
        const listedMemorial = memorials.find((item) => (item?.memorial_id || item?.intent_id) === memorialId);
        if (listedMemorial?.amount_cents != null && Number(listedMemorial.amount_cents) !== sentAmount) {
          throw new Error('Rosary app refused a charged memorial checkout.');
        }
        if (created.fund_id && listedMemorial?.fund_id && listedMemorial.fund_id !== created.fund_id) {
          throw new Error('Rosary app refused a charged memorial checkout.');
        }
        if (created.fund_id != null && listedMemorial?.fund_id != null && listedMemorial.fund_id !== created.fund_id) {
          throw new Error('Rosary app refused a charged memorial checkout.');
        }
        if (created.parish_id && listedMemorial?.parish_id && listedMemorial.parish_id !== created.parish_id) {
          throw new Error('Rosary app refused a charged memorial checkout.');
        }
        if (created.parish_id != null && listedMemorial?.parish_id != null && listedMemorial.parish_id !== created.parish_id) {
          throw new Error('Rosary app refused a charged memorial checkout.');
        }
        if (created.donor_reference && listedMemorial?.donor_reference && listedMemorial.donor_reference !== created.donor_reference) {
          throw new Error('Rosary app refused a charged memorial checkout.');
        }
        if (created.donor_reference != null && listedMemorial?.donor_reference != null && listedMemorial.donor_reference !== created.donor_reference) {
          throw new Error('Rosary app refused a charged memorial checkout.');
        }
        selectedMemorial = rejectMemorialClosed(rejectMemorialWrite(await client.getMemorial(memorialId)));
        const loadedMemorialId = selectedMemorial?.memorial_id || selectedMemorial?.intent_id;
        if (memorialId && loadedMemorialId && loadedMemorialId !== memorialId) {
          throw new Error('Rosary app refused a charged memorial checkout.');
        }
        if (memorialId != null && loadedMemorialId != null && loadedMemorialId !== memorialId) {
          throw new Error('Rosary app refused a charged memorial checkout.');
        }
        if (created.memorial_id && selectedMemorial?.memorial_id && selectedMemorial.memorial_id !== created.memorial_id) {
          throw new Error('Rosary app refused a charged memorial checkout.');
        }
        if (created.memorial_id != null && selectedMemorial?.memorial_id != null && selectedMemorial.memorial_id !== created.memorial_id) {
          throw new Error('Rosary app refused a charged memorial checkout.');
        }
        if (created.intent_id && selectedMemorial?.intent_id && selectedMemorial.intent_id !== created.intent_id) {
          throw new Error('Rosary app refused a charged memorial checkout.');
        }
        if (created.intent_id != null && selectedMemorial?.intent_id != null && selectedMemorial.intent_id !== created.intent_id) {
          throw new Error('Rosary app refused a charged memorial checkout.');
        }
        if (selectedMemorial?.amount_cents != null && Number(selectedMemorial.amount_cents) !== sentAmount) {
          throw new Error('Rosary app refused a charged memorial checkout.');
        }
        if (created.fund_id && selectedMemorial?.fund_id && selectedMemorial.fund_id !== created.fund_id) {
          throw new Error('Rosary app refused a charged memorial checkout.');
        }
        if (created.fund_id != null && selectedMemorial?.fund_id != null && selectedMemorial.fund_id !== created.fund_id) {
          throw new Error('Rosary app refused a charged memorial checkout.');
        }
        if (created.parish_id && selectedMemorial?.parish_id && selectedMemorial.parish_id !== created.parish_id) {
          throw new Error('Rosary app refused a charged memorial checkout.');
        }
        if (created.parish_id != null && selectedMemorial?.parish_id != null && selectedMemorial.parish_id !== created.parish_id) {
          throw new Error('Rosary app refused a charged memorial checkout.');
        }
        if (created.donor_reference && selectedMemorial?.donor_reference && selectedMemorial.donor_reference !== created.donor_reference) {
          throw new Error('Rosary app refused a charged memorial checkout.');
        }
        if (created.donor_reference != null && selectedMemorial?.donor_reference != null && selectedMemorial.donor_reference !== created.donor_reference) {
          throw new Error('Rosary app refused a charged memorial checkout.');
        }
        route = 'memorial';
        phase = 'success';
        status = 'Uncharged Offertory memorial handoff. Dedication stays private. Nothing was charged.';
      });
    },
    async openMemorial(memorialId) {
      return run(async () => {
        route = 'memorial';
        const value = memorialId == null
          ? String(selectedMemorial?.memorial_id || selectedMemorial?.intent_id || '').trim()
          : String(memorialId || '').trim();
        if (!value) {
          selectedMemorial = null;
          phase = 'empty';
          status = 'Record an uncharged memorial handoff first.';
          return;
        }
        selectedMemorial = await client.getMemorial(value);
        if (selectedMemorial.charged || selectedMemorial.live_email || selectedMemorial.hardware) {
          throw new Error('Rosary app refused a charged memorial checkout.');
        }
        route = 'memorial';
        phase = selectedMemorial?.memorial_id || selectedMemorial?.intent_id ? 'success' : 'empty';
        status = selectedMemorial?.memorial_id || selectedMemorial?.intent_id
          ? 'Uncharged Offertory memorial handoff. No payment is attempted.'
          : 'Record an uncharged memorial handoff first.';
      });
    },
    async openSettings() {
      return run(async () => {
        route = 'settings';
        settings = await client.getSettings();
        if (settings.live_email || settings.delivery_guaranteed || settings.hardware || settings.hebrew_yiddish_approved) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (settings.reminders?.channel && settings.reminders.channel !== 'NONE') {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (settings.reminders?.channel != null && settings.reminders.channel !== 'NONE') {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        account = account
          ? {...account, preferred_language: settings.preferred_language || account.preferred_language}
          : account;
        reminders = settings.reminders || reminders;
        phase = settings?.account_id || settings?.preferred_language ? 'success' : 'empty';
        status = settings?.preferred_language
          ? `Language ${settings.preferred_language}. Reminder delivery stays off. Hebrew and Yiddish stay unapproved.`
          : 'Sign in to load language and reminder preferences. Delivery stays off.';
      });
    },
    async saveSettings() {
      return run(async () => {
        route = 'settings';
        const saved = await client.saveSettings({requestId: newRequestId('ros'), largeText: true, highContrast: true, reduceMotion: true});
        if (saved.live_email || saved.delivery_guaranteed || saved.hardware || saved.reminders?.channel !== 'NONE' || saved.hebrew_yiddish_approved) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        rejectRosarySettings(saved);
        assertSettingsSaveClosed(saved);
        settings = await client.getSettings();
        if (settings.live_email || settings.delivery_guaranteed || settings.hardware || settings.reminders?.channel !== 'NONE' || settings.hebrew_yiddish_approved) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        rejectRosarySettings(settings);
        assertSettingsSaveClosed(settings);
        if (saved.account_id && settings?.account_id && settings.account_id !== saved.account_id) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (saved.account_id != null && settings?.account_id != null && settings.account_id !== saved.account_id) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (saved.reminders?.preference_id && settings?.reminders?.preference_id && settings.reminders.preference_id !== saved.reminders.preference_id) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (saved.reminders?.preference_id != null && settings?.reminders?.preference_id != null && settings.reminders.preference_id !== saved.reminders.preference_id) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        reminders = settings.reminders || reminders;
        route = 'settings';
        const kept = Boolean(settings?.account_id || settings?.preferred_language);
        phase = kept ? 'success' : 'empty';
        status = kept
          ? `Language ${settings.preferred_language || 'en'} saved with delivery off. Large text on. High contrast on. Reduce motion on. Dual entry is never skipped. No live WCAG. No live email.`
          : 'Sign in to load language and reminder preferences. Delivery stays off.';
      });
    },
    async refuseMemorialCheckout() {
      return run(async () => {
        route = 'settings';
        await client.refuseMemorialCheckout({requestId: newRequestId('ros')});
      });
    },
    async refuseOrganizationFinance() {
      return run(async () => {
        route = 'settings';
        await client.refuseOrganizationFinance();
      });
    },
    async openRosaryAdmin() {
      return run(async () => {
        route = 'admin-rosary';
        adminRosary = await client.getRosaryAdmin();
        if (adminRosary.module_admin_grant || adminRosary.live_email || adminRosary.hardware) {
          throw new Error('Rosary app refused a module-administrator grant.');
        }
        if (adminRosary.module_admin_grant === '') {
          throw new Error('Rosary app refused a module-administrator grant.');
        }
        if (adminRosary.live_email === '') {
          throw new Error('Rosary app refused a module-administrator grant.');
        }
        if (adminRosary.hardware === '') {
          throw new Error('Rosary app refused a module-administrator grant.');
        }
        adminRosary = {
          ...adminRosary,
          capabilities: Array.isArray(adminRosary.capabilities) ? adminRosary.capabilities : [],
          content: Array.isArray(adminRosary.content) ? adminRosary.content : [],
          audit: Array.isArray(adminRosary.audit) ? adminRosary.audit : [],
          module_admin_grant: false,
          live_email: false,
          hardware: false
        };
        const poisoned = ['capabilities', 'content', 'audit'].some((key) => (
          adminRosary[key].some((item) => item?.hardware || item?.live_email || item?.module_admin_grant)
        ));
        if (poisoned) throw new Error('Rosary app refused a module-administrator grant.');
        if (adminRosary.capabilities.some((item) => item?.hardware === '')) {
          throw new Error('Rosary app refused a module-administrator grant.');
        }
        if (adminRosary.capabilities.some((item) => item?.live_email === '')) {
          throw new Error('Rosary app refused a module-administrator grant.');
        }
        if (adminRosary.capabilities.some((item) => item?.module_admin_grant === '')) {
          throw new Error('Rosary app refused a module-administrator grant.');
        }
        if (adminRosary.content.some((item) => item?.hardware === '')) {
          throw new Error('Rosary app refused a module-administrator grant.');
        }
        if (adminRosary.content.some((item) => item?.live_email === '')) {
          throw new Error('Rosary app refused a module-administrator grant.');
        }
        if (adminRosary.content.some((item) => item?.module_admin_grant === '')) {
          throw new Error('Rosary app refused a module-administrator grant.');
        }
        if (adminRosary.audit.some((item) => item?.hardware === '')) {
          throw new Error('Rosary app refused a module-administrator grant.');
        }
        if (adminRosary.audit.some((item) => item?.live_email === '')) {
          throw new Error('Rosary app refused a module-administrator grant.');
        }
        if (adminRosary.audit.some((item) => item?.module_admin_grant === '')) {
          throw new Error('Rosary app refused a module-administrator grant.');
        }
        const hasWork = adminRosary.capabilities.length || adminRosary.content.length || adminRosary.audit.length;
        phase = hasWork ? 'success' : 'empty';
        status = 'Rosary admin overlay. Capability registry stays on the lay matrix. Owner grant stays ungranted.';
      });
    },
    async openAdminCapability(rowId) {
      return inspectRosaryAdminRow({
        routeName: 'admin-capability',
        listName: 'capabilities',
        idKey: 'capability_id',
        id: rowId,
        assign(value) { selectedAdminCapability = value; },
        emptyStatus: 'Choose a capability row first. Hardware stays unavailable.',
        presentStatus: 'Capability row. Hardware stays unavailable. Live email stays off.'
      });
    },
    async openAdminContent(rowId) {
      return inspectRosaryAdminRow({
        routeName: 'admin-content',
        listName: 'content',
        idKey: 'content_id',
        id: rowId,
        assign(value) { selectedAdminContent = value; },
        emptyStatus: 'Choose a content row first. Hardware stays unavailable.',
        presentStatus: 'Content row. Hardware stays unavailable. Live email stays off.'
      });
    },
    async openAdminAudit(rowId) {
      return inspectRosaryAdminRow({
        routeName: 'admin-audit',
        listName: 'audit',
        idKey: 'audit_id',
        id: rowId,
        assign(value) { selectedAdminAudit = value; },
        emptyStatus: 'Choose an audit row first. Hardware stays unavailable.',
        presentStatus: 'Audit row. Hardware stays unavailable. Live email stays off.'
      });
    },
    async refuseRosaryAdmin() {
      return run(async () => {
        route = 'admin-rosary';
        await client.refuseRosaryAdmin({requestId: newRequestId('ros')});
      });
    },
    ...attachWebsiteSurfaceShell({
      run,
      client,
      apply(opened) {
        route = opened.route;
        const next = applyWebsiteSurfaceOpened(opened, websiteSurfaces);
        if (next) {
          phase = next.phase;
          status = next.status;
        }
      }
    }),
    ...attachNativeUxShell({
      run,
      client,
      apply(opened) {
        route = opened.route;
        const next = applyNativeUxOpened(opened, nativeUx);
        if (next) {
          phase = next.phase;
          status = next.status;
        }
      }
    }),
    resumePray() {
      if (!prayer?.session_id) throw new Error('Start a prayer session first.');
      if (prayer.status === 'COMPLETED') throw new Error('This prayer session is already completed.');
      route = 'pray';
      phase = 'success';
      error = null;
      const guide = describeBead(prayer.bead_index, mystery);
      status = `Resume ${mystery}: ${guide.prayerName}. ${guide.decadeName}. Bead ${prayer.bead_index} of ${TOTAL_BEADS}. Checkpoint kept.`;
      return view();
    },
    checkpointOffline() {
      if (!prayer?.session_id) throw new Error('Start a prayer session first.');
      prayer = {...prayer, offline_checkpoint: true, hardware: false, illuminated: false};
      route = 'pray';
      phase = 'success';
      error = null;
      status = 'Offline checkpoint saved on this phone. No hardware. Nothing was emailed.';
      return view();
    },
    async reconcileOffline() {
      return run(async () => {
        if (!prayer?.session_id) throw new Error('Start a prayer session first.');
        const prayerId = prayer.session_id;
        const priorVersion = prayer.content_version;
        const priorBead = Number(prayer.bead_index) || 0;
        const expectedMystery = prayer.mystery_set;
        route = 'pray';
        const reconciled = await client.reconcilePrayer({
          requestId: newRequestId('ros'),
          sessionId: prayerId
        });
        if (reconciled.hardware || reconciled.illuminated || reconciled.live_email) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (reconciled.offline_checkpoint === false || reconciled.reconciled_offline === false) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (reconciled.offline_checkpoint != null && reconciled.offline_checkpoint !== true) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (reconciled.reconciled_offline != null && reconciled.reconciled_offline !== true) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (reconciled.session_id && reconciled.session_id !== prayerId) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (reconciled.session_id != null && reconciled.session_id !== prayerId) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (reconciled.content_version != null && priorVersion != null && Number(reconciled.content_version) !== Number(priorVersion)) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (reconciled.bead_index != null && Number(reconciled.bead_index) !== priorBead) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (reconciled.bead_index === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (reconciled.mystery_set && expectedMystery && reconciled.mystery_set !== expectedMystery) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (reconciled.mystery_set != null && expectedMystery != null && reconciled.mystery_set !== expectedMystery) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        const sessionId = prayerId;
        if (sessionId && typeof client.getPrayer === 'function') {
          prayer = await client.getPrayer(sessionId);
        } else {
          prayer = {
            ...prayer,
            ...reconciled,
            offline_checkpoint: true,
            reconciled_offline: true,
            hardware: false,
            illuminated: false
          };
        }
        if (prayer.hardware || prayer.illuminated || prayer.live_email) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (prayer.offline_checkpoint === false || prayer.reconciled_offline === false) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (prayer.offline_checkpoint != null && prayer.offline_checkpoint !== true) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (prayer.reconciled_offline != null && prayer.reconciled_offline !== true) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (prayer.session_id && prayer.session_id !== prayerId) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (prayer.session_id != null && prayer.session_id !== prayerId) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (prayer.content_version != null && priorVersion != null && Number(prayer.content_version) !== Number(priorVersion)) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (prayer.bead_index != null && Number(prayer.bead_index) !== priorBead) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (prayer.bead_index === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (prayer.mystery_set && expectedMystery && prayer.mystery_set !== expectedMystery) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (prayer.mystery_set != null && expectedMystery != null && prayer.mystery_set !== expectedMystery) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (reconciled.account_id && prayer?.account_id && prayer.account_id !== reconciled.account_id) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (reconciled.account_id != null && prayer?.account_id != null && prayer.account_id !== reconciled.account_id) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (reconciled.status && prayer?.status && prayer.status !== reconciled.status) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (reconciled.status != null && prayer?.status != null && prayer.status !== reconciled.status) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        route = 'pray';
        phase = prayer?.session_id ? 'success' : 'empty';
        status = prayer?.session_id
          ? 'Offline checkpoint reconciled. No hardware. Nothing was emailed.'
          : 'Start a prayer session first.';
      });
    },
    openPhonePreview() {
      route = 'phone-preview';
      phase = 'success';
      error = null;
      status = 'PHONE PREVIEW ONLY. No physical rosary is connected or controlled.';
      return view();
    },
    setPhonePreviewDraft(name, value) {
      phonePreview = updatePhonePreviewDraft(phonePreview, name, value);
      route = 'phone-preview';
      phase = 'success';
      error = null;
      status = 'Preview changed only on this phone. Save to keep the local preference.';
      return view();
    },
    savePhonePreview(operationId = newRequestId('preview')) {
      const result = commitPhonePreview(phonePreview, operationId);
      phonePreview = result.preview;
      route = 'phone-preview';
      phase = 'success';
      error = null;
      status = result.duplicate
        ? 'This local preview save was already applied once.'
        : 'Phone-only preview preferences saved locally. No hardware or audio action occurred.';
      return view();
    },
    async refreshDashboard() {
      return run(async () => {
        route = 'home';
        if (!account?.account_id) {
          phase = 'empty';
          status = 'Start a member prayer account first.';
          return;
        }
        const reminderPayload = typeof client.getReminders === 'function' ? await client.getReminders() : reminders;
        const devicePayload = typeof client.listDevices === 'function' ? await client.listDevices() : {items: devices};
        const groupPayload = typeof client.listGroups === 'function' ? await client.listGroups() : {items: groups};
        const openPayload = typeof client.listOpenGroups === 'function' ? await client.listOpenGroups() : {items: openGroups};
        if (reminderPayload?.live_email || reminderPayload?.delivery_guaranteed) {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (reminderPayload?.live_email === '') {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (reminderPayload?.delivery_guaranteed === '') {
          throw new Error('Rosary app refused a live reminder channel.');
        }
        if (devicePayload?.hardware || devicePayload?.lighting || devicePayload?.illuminated) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (devicePayload?.hardware === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (devicePayload?.lighting === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (devicePayload?.illuminated === '') {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (groupPayload?.hardware || openPayload?.hardware) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (groupPayload?.hardware === '') {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (openPayload?.hardware === '') {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        reminders = reminderPayload || null;
        devices = Array.isArray(devicePayload?.items) ? devicePayload.items : [];
        if (devices.some((item) => item?.hardware || item?.lighting || item?.illuminated)) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (devices.some((item) => item?.hardware === '')) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (devices.some((item) => item?.lighting === '')) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (devices.some((item) => item?.illuminated === '')) {
          throw new Error('Rosary app refused a hardware lighting claim.');
        }
        if (typeof client.listCapabilities === 'function') {
          const matrix = await client.listCapabilities();
          if (matrix?.hardware || matrix?.lighting || matrix?.illuminated) {
            throw new Error('Rosary app refused a hardware lighting claim.');
          }
          if (matrix?.hardware === '') {
            throw new Error('Rosary app refused a hardware lighting claim.');
          }
          if (matrix?.lighting === '') {
            throw new Error('Rosary app refused a hardware lighting claim.');
          }
          if (matrix?.illuminated === '') {
            throw new Error('Rosary app refused a hardware lighting claim.');
          }
          capabilities = Array.isArray(matrix?.items) ? matrix.items : [];
          if (capabilities.some((item) => item?.hardware || item?.lighting || item?.illuminated)) {
            throw new Error('Rosary app refused a hardware lighting claim.');
          }
          if (capabilities.some((item) => item?.hardware === '')) {
            throw new Error('Rosary app refused a hardware lighting claim.');
          }
          if (capabilities.some((item) => item?.lighting === '')) {
            throw new Error('Rosary app refused a hardware lighting claim.');
          }
          if (capabilities.some((item) => item?.illuminated === '')) {
            throw new Error('Rosary app refused a hardware lighting claim.');
          }
        }
        groups = Array.isArray(groupPayload?.items) ? groupPayload.items : [];
        openGroups = Array.isArray(openPayload?.items) ? openPayload.items : [];
        if (groups.some((item) => item?.hardware) || openGroups.some((item) => item?.hardware)) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (groups.some((item) => item?.hardware === '')) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (openGroups.some((item) => item?.hardware === '')) {
          throw new Error('Rosary app refused a hardware pairing claim.');
        }
        if (typeof client.listLiveSessions === 'function') {
          const livePayload = await client.listLiveSessions();
          const listedLive = Array.isArray(livePayload?.items) ? livePayload.items : [];
          if (
            livePayload?.individual_enumeration
            || livePayload?.crucifix_counts
            || livePayload?.hardware
            || listedLive.some((item) => item?.individual_enumeration || item?.participants || item?.participant_names || item?.hardware)
          ) {
            throw new Error('Rosary app refused individual enumeration.');
          }
          if (livePayload?.individual_enumeration === '') {
            throw new Error('Rosary app refused individual enumeration.');
          }
          if (livePayload?.crucifix_counts === '') {
            throw new Error('Rosary app refused individual enumeration.');
          }
          if (livePayload?.hardware === '') {
            throw new Error('Rosary app refused individual enumeration.');
          }
          if (listedLive.some((item) => item?.individual_enumeration === '')) {
            throw new Error('Rosary app refused individual enumeration.');
          }
          if (listedLive.some((item) => item?.participants === '')) {
            throw new Error('Rosary app refused individual enumeration.');
          }
          if (listedLive.some((item) => item?.participant_names === '')) {
            throw new Error('Rosary app refused individual enumeration.');
          }
          if (listedLive.some((item) => item?.hardware === '')) {
            throw new Error('Rosary app refused individual enumeration.');
          }
          liveSessions = listedLive;
          worldwideParticipantCount = Number(livePayload?.worldwide_participant_count || 0);
        }
        route = 'home';
        phase = prayer?.session_id || devices.length || capabilities.length || groups.length || openGroups.length || liveSessions.length || reminders ? 'success' : 'empty';
        status = prayer?.session_id && prayer.status !== 'COMPLETED'
          ? `${mystery} prayer is in progress at bead ${prayer.bead_index} of ${TOTAL_BEADS}. Resume to continue.`
          : 'Member prayer home. Hardware pairing stays unavailable.';
      });
    },
    openHome() {
      route = 'home';
      phase = account ? 'success' : 'empty';
      error = null;
      status = prayer?.session_id && prayer.status !== 'COMPLETED'
        ? `${mystery} prayer is in progress at bead ${prayer.bead_index} of ${TOTAL_BEADS}. Resume to continue.`
        : prayer?.status === 'COMPLETED'
          ? 'Last prayer completed. Start again to pray another mystery.'
          : account
            ? 'Member prayer account is local to this app. Hardware pairing is unavailable.'
            : APP_NOTICE;
      return view();
    }
  };
}
