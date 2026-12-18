import {APP_NOTICE} from '../../shared/theme.mjs';
import {newRequestId, parseAmountToCents} from '../../shared/ids.mjs';
import {SESSION_EXPIRED, isAuthFailure} from '../../shared/session-guard.mjs';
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

export const PASTORAL_KINDS = ['PASTORAL', 'SACRAMENTAL'];
export const RESOURCE_KINDS = ['FUNERAL', 'MEMORIAL', 'LEGACY', 'BEQUESTS', 'CEMETERY'];
export const SUPPORT_CATEGORIES = ['RECEIPT', 'PRIVACY', 'STATEMENT', 'OTHER'];
const PASTORAL_CATEGORY = {
  PASTORAL: 'PRIEST_ASSISTANCE',
  SACRAMENTAL: 'HOMEBOUND_COMMUNION'
};

const PAID_PLAN_STATUS = new Set(['SUCCEEDED', 'PAID', 'SETTLED', 'CAPTURED']);

function rejectCharged(payload) {
  if (payload?.charged || payload?.payment_attempted || payload?.commerce_checkout || payload?.hosted_charge || payload?.live_email || payload?.email_sent || payload?.scheduled_charge_enabled || payload?.money_held || payload?.parish_facing_name || payload?.charged_extra || payload?.card_on_file) {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (payload?.charged === '') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (payload?.payment_attempted === '') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (payload?.commerce_checkout === '') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (payload?.hosted_charge === '') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (payload?.live_email === '') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (payload?.email_sent === '') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (payload?.scheduled_charge_enabled === '') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (payload?.money_held === '') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (payload?.parish_facing_name === '') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (payload?.charged_extra === '') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (payload?.card_on_file === '') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (payload?.last_payment_status === '') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (PAID_PLAN_STATUS.has(String(payload?.last_payment_status || '').toUpperCase())) {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  return payload;
}

function rejectSettledBudget(payload, expected = {}) {
  rejectCharged(payload);
  if (Number(payload?.settled_cents) > 0) {
    throw new Error('Offertory app refused a charged budget.');
  }
  if (payload?.currency_code && payload.currency_code !== 'USD') {
    throw new Error('Offertory app refused a charged budget.');
  }
  if (payload?.currency_code != null && payload.currency_code !== 'USD') {
    throw new Error('Offertory app refused a charged budget.');
  }
  if (payload?.faith_scope && payload.faith_scope !== 'CATHOLIC') {
    throw new Error('Offertory app refused a charged budget.');
  }
  if (payload?.faith_scope != null && payload.faith_scope !== 'CATHOLIC') {
    throw new Error('Offertory app refused a charged budget.');
  }
  if (expected.year != null && payload?.budget_year != null && Number(payload.budget_year) !== expected.year) {
    throw new Error('Offertory app refused a charged budget.');
  }
  if (expected.annualBudgetCents != null && payload?.annual_budget_cents != null && Number(payload.annual_budget_cents) !== expected.annualBudgetCents) {
    throw new Error('Offertory app refused a charged budget.');
  }
  if (payload?.basis && payload.basis !== 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS') {
    throw new Error('Offertory app refused a charged budget.');
  }
  if (payload?.basis != null && payload.basis !== 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS') {
    throw new Error('Offertory app refused a charged budget.');
  }
  return payload;
}

function rejectPlanFaith(row) {
  if (row?.faith_scope && row.faith_scope !== 'CATHOLIC') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (row?.faith_scope != null && row.faith_scope !== 'CATHOLIC') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  return row;
}

function rejectPlanMoney(row) {
  rejectCharged(row);
  rejectPlanFaith(row);
  if (row?.currency_code && row.currency_code !== 'USD') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (row?.currency_code != null && row.currency_code !== 'USD') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (row?.payment_method_attached === true) {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (row?.payment_method_attached === '') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  return row;
}

function rejectPlanList(listed) {
  rejectPlanMoney(listed);
  (Array.isArray(listed?.items) ? listed.items : []).forEach((item) => rejectPlanMoney(item));
  return listed;
}

function planStatusMatches(row, expected) {
  if (row?.status === '') return false;
  if (!expected || !row?.status) return true;
  if (expected === 'OPEN') return row.status === 'ACTIVE' || row.status === 'PAUSED';
  return row.status === expected;
}

function rejectPlanStatus(row, expected) {
  rejectPlanMoney(row);
  if (!planStatusMatches(row, expected)) {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  return row;
}

function rejectPlanSchedule(row, expected = {}) {
  if (expected.cadence && row?.cadence && row.cadence !== expected.cadence) {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (expected.cadence != null && row?.cadence != null && row.cadence !== expected.cadence) {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (Object.hasOwn(expected, 'weekday') && expected.weekday == null && row?.weekday != null) {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (Number.isInteger(expected.weekday) && row?.weekday != null && row.weekday !== expected.weekday) {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (Object.hasOwn(expected, 'monthDay') && expected.monthDay == null && row?.month_day != null) {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (Number.isInteger(expected.monthDay) && row?.month_day != null && row.month_day !== expected.monthDay) {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  return row;
}

function rejectPlanAction(row, expectedAction) {
  if (row?.action && row.action !== expectedAction) {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (row?.action != null && expectedAction != null && row.action !== expectedAction) {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  return row;
}

function rejectIntentList(listed) {
  rejectCharged(listed);
  (Array.isArray(listed?.items) ? listed.items : []).forEach((item) => rejectCharged(item));
  return listed;
}

function rejectMemorialShape(row) {
  if (row?.currency_code && row.currency_code !== 'USD') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (row?.currency_code != null && row.currency_code !== 'USD') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (row?.cadence && row.cadence !== 'ONE_TIME') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (row?.cadence != null && row.cadence !== 'ONE_TIME') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (row?.faith_scope && row.faith_scope !== 'CATHOLIC') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (row?.faith_scope != null && row.faith_scope !== 'CATHOLIC') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (row?.visibility && row.visibility !== 'NAMED') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (row?.visibility != null && row.visibility !== 'NAMED') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (row?.status && row.status !== 'INTENT_RECORDED') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (row?.status != null && row.status !== 'INTENT_RECORDED') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (row?.memorial_handoff === false || row?.memorial_dedication === false || row?.payment_attempted === true) {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (row?.memorial_handoff === '') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (row?.memorial_dedication === '') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  return row;
}

function rejectCampaignGift(row) {
  rejectNamedIntent(row);
  if (row?.accepting_gifts === false || (row?.cadence && row.cadence !== 'ONE_TIME')) {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (row?.accepting_gifts === '') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (row?.cadence != null && row.cadence !== 'ONE_TIME') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (row?.currency_code && row.currency_code !== 'USD') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (row?.currency_code != null && row.currency_code !== 'USD') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  return row;
}

function rejectAnonymousGive(row, expected = {}) {
  rejectCharged(row);
  if (row?.faith_scope && row.faith_scope !== 'CATHOLIC') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (row?.faith_scope != null && row.faith_scope !== 'CATHOLIC') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (row?.visibility && row.visibility !== 'ANONYMOUS') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (row?.visibility != null && row.visibility !== 'ANONYMOUS') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (row?.cadence && row.cadence !== 'ONE_TIME') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (row?.cadence != null && row.cadence !== 'ONE_TIME') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (row?.channel && row.channel !== 'IN_APP') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (row?.channel != null && row.channel !== 'IN_APP') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (row?.currency_code && row.currency_code !== 'USD') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (row?.currency_code != null && row.currency_code !== 'USD') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (expected.status && row?.status && row.status !== expected.status) {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (expected.status != null && row?.status != null && row.status !== expected.status) {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (row?.intent_status && row.intent_status !== 'INTENT_RECORDED') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (row?.intent_status != null && row.intent_status !== 'INTENT_RECORDED') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  return row;
}

function rejectNamedIntent(row, expected = {}) {
  rejectCharged(row);
  if (row?.status && row.status !== 'INTENT_RECORDED') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (row?.status != null && row.status !== 'INTENT_RECORDED') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (row?.visibility && row.visibility !== 'NAMED') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (row?.visibility != null && row.visibility !== 'NAMED') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (row?.faith_scope && row.faith_scope !== 'CATHOLIC') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (row?.faith_scope != null && row.faith_scope !== 'CATHOLIC') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (row?.cadence && row.cadence !== 'ONE_TIME') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (row?.cadence != null && row.cadence !== 'ONE_TIME') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (row?.currency_code && row.currency_code !== 'USD') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (row?.currency_code != null && row.currency_code !== 'USD') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (expected.display && row?.display_status && row.display_status !== expected.display) {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (expected.display != null && row?.display_status != null && row.display_status !== expected.display) {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  return row;
}

function rejectHistoryLabel(row, expected) {
  rejectNamedIntent(row, {display: expected});
  if (expected === 'FAILED' && (row?.failed === false || row?.refunded === true || row?.pending === true)) {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (expected === 'FAILED' && row?.failed === '') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (expected === 'FAILED' && row?.refunded === '') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (expected === 'FAILED' && row?.pending === '') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (expected === 'REFUNDED' && (row?.refunded === false || row?.failed === true || row?.pending === true)) {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (expected === 'REFUNDED' && row?.refunded === '') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (expected === 'REFUNDED' && row?.failed === '') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (expected === 'REFUNDED' && row?.pending === '') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  return row;
}

function rejectParishWrite(row) {
  if (row?.grants_staff_access || row?.canonical_registration || row?.charged || row?.live_email) {
    throw new Error('Offertory app refused a canonical registration claim.');
  }
  if (row?.grants_staff_access === '') {
    throw new Error('Offertory app refused a canonical registration claim.');
  }
  if (row?.canonical_registration === '') {
    throw new Error('Offertory app refused a canonical registration claim.');
  }
  if (row?.charged === '') {
    throw new Error('Offertory app refused a canonical registration claim.');
  }
  if (row?.live_email === '') {
    throw new Error('Offertory app refused a canonical registration claim.');
  }
  if (row?.saved === false || (row?.faith_scope && row.faith_scope !== 'CATHOLIC')) {
    throw new Error('Offertory app refused a canonical registration claim.');
  }
  if (row?.saved === '') {
    throw new Error('Offertory app refused a canonical registration claim.');
  }
  if (row?.faith_scope != null && row.faith_scope !== 'CATHOLIC') {
    throw new Error('Offertory app refused a canonical registration claim.');
  }
  return row;
}

function rejectPreferenceChannel(row) {
  if ((row?.notification_channel && row.notification_channel !== 'IN_APP') || row?.anonymity === false || row?.dual_approval_required === false) {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (row?.anonymity === '') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (row?.dual_approval_required === '') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (row?.notification_channel != null && row.notification_channel !== 'IN_APP') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  return row;
}

function rejectPublicHomeParish(payload) {
  if (payload?.privacy_visibility && payload.privacy_visibility !== 'PRIVATE') {
    throw new Error('Offertory app refused a public home-parish listing.');
  }
  if (payload?.privacy_visibility != null && payload.privacy_visibility !== 'PRIVATE') {
    throw new Error('Offertory app refused a public home-parish listing.');
  }
  return payload;
}

function rejectPastoralPromise(payload) {
  if (payload?.dispatch || payload?.immediate_availability_promised || payload?.payment_fields || payload?.donation_prerequisite || payload?.charged || payload?.live_email || (payload?.routing && payload.routing !== 'HUMAN')) {
    throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
  }
  if (payload?.dispatch === '') {
    throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
  }
  if (payload?.immediate_availability_promised === '') {
    throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
  }
  if (payload?.payment_fields === '') {
    throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
  }
  if (payload?.donation_prerequisite === '') {
    throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
  }
  if (payload?.charged === '') {
    throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
  }
  if (payload?.live_email === '') {
    throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
  }
  if (payload?.routing != null && payload.routing !== 'HUMAN') {
    throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
  }
  return payload;
}

function rejectPastoralClosed(row, expected = {}) {
  rejectPastoralPromise(row);
  if (row?.status && row.status !== 'SUBMITTED') {
    throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
  }
  if (row?.status != null && row.status !== 'SUBMITTED') {
    throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
  }
  if (row?.faith_scope && row.faith_scope !== 'CATHOLIC') {
    throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
  }
  if (row?.faith_scope != null && row.faith_scope !== 'CATHOLIC') {
    throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
  }
  if (expected.forSelf === true && row?.for_self === false) {
    throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
  }
  if (expected.forSelf === true && row?.for_self === '') {
    throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
  }
  if (expected.forSelf === false && row?.for_self) {
    throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
  }
  if (expected.category && row?.category && row.category !== expected.category) {
    throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
  }
  if (expected.category != null && row?.category != null && row.category !== expected.category) {
    throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
  }
  if (row?.urgency && row.urgency !== 'ROUTINE') {
    throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
  }
  if (row?.urgency != null && row.urgency !== 'ROUTINE') {
    throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
  }
  if (row?.emergency_guidance_shown === true) {
    throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
  }
  if (row?.emergency_guidance_shown === '') {
    throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
  }
  return row;
}

function rejectSupportAutomation(payload) {
  rejectCharged(payload);
  if (payload?.automated_resolution || payload?.human_handling === false) {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (payload?.automated_resolution === '') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (payload?.human_handling === '') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (payload?.state && payload.state !== 'OPEN') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  if (payload?.state != null && payload.state !== 'OPEN') {
    throw new Error('Offertory app refused a charged or emailed response');
  }
  return payload;
}

function rejectLegalResource(payload) {
  if (payload?.legal_product || payload?.cemetery_reservation || payload?.live_email || payload?.charged || payload?.legal_determination || payload?.automatic_commitment || payload?.professional_referral === false || payload?.human_follow_up === false) {
    throw new Error('Offertory app refused a legal or cemetery product.');
  }
  if (payload?.legal_product === '') {
    throw new Error('Offertory app refused a legal or cemetery product.');
  }
  if (payload?.cemetery_reservation === '') {
    throw new Error('Offertory app refused a legal or cemetery product.');
  }
  if (payload?.live_email === '') {
    throw new Error('Offertory app refused a legal or cemetery product.');
  }
  if (payload?.charged === '') {
    throw new Error('Offertory app refused a legal or cemetery product.');
  }
  if (payload?.legal_determination === '') {
    throw new Error('Offertory app refused a legal or cemetery product.');
  }
  if (payload?.automatic_commitment === '') {
    throw new Error('Offertory app refused a legal or cemetery product.');
  }
  if (payload?.professional_referral === '') {
    throw new Error('Offertory app refused a legal or cemetery product.');
  }
  if (payload?.human_follow_up === '') {
    throw new Error('Offertory app refused a legal or cemetery product.');
  }
  return payload;
}

function fundIsClosed(fund) {
  if (fund?.allocatable === '') return true;
  return Boolean(fund && (fund.allocatable === false || (fund.status && fund.status !== 'ACTIVE') || (fund.status != null && fund.status !== 'ACTIVE')));
}

function campaignIsClosed(campaign) {
  if (campaign?.accepting_gifts === '') return true;
  if (campaign?.expired === '') return true;
  if (campaign?.status === '') return true;
  return Boolean(campaign && (campaign.accepting_gifts === false || campaign.status === 'CLOSED' || campaign.expired === true));
}

export function createOffertoryShell({client, session} = {}) {
  if (!client || !session) throw new Error('Offertory client and session are required');
  let route = session.getSession() ? 'directory' : 'sign-in';
  let phase = 'empty';
  let displayName = session.getSession()?.display_name || '';
  let query = '';
  let country = '';
  let parishes = [];
  let selectedParish = null;
  let funds = [];
  let selectedFundId = '';
  let selectedFund = null;
  let amountText = '25.00';
  let schedule = null;
  let selectedService = null;
  let posts = [];
  let selectedPost = null;
  let campaigns = [];
  let selectedCampaign = null;
  let homeParish = null;
  let savedParishes = [];
  let selectedSavedParish = null;
  let budget = null;
  let budgetText = '1000.00';
  let budgetYearText = '2026';
  let setAsideText = '1.00';
  let plans = [];
  let selectedPlan = null;
  let confirmation = null;
  let statement = null;
  let intents = [];
  let selectedIntent = null;
  let postsFrom = '';
  let pastoralKind = 'PASTORAL';
  let pastoralNotes = '';
  let pastoralRequests = [];
  let selectedPastoral = null;
  let resourceKind = 'FUNERAL';
  let resources = [];
  let selectedResource = null;
  let preferences = null;
  let memorials = [];
  let selectedMemorial = null;
  let travelGift = null;
  let quote = null;
  let supportCategory = 'RECEIPT';
  let supportNotes = '';
  let supportCases = [];
  let selectedSupport = null;
  let websiteSurfaces = createWebsiteSurfaceState();
  let nativeUx = createNativeUxState();
  let error = null;
  let status = APP_NOTICE;

  function emptyLabel() {
    switch (route) {
      case 'sign-in': return 'Enter a display name to start a local session.';
      case 'directory': return 'Search the parish directory to begin.';
      case 'parish': return 'This parish is listed and is not giving-eligible.';
      case 'give': return 'Choose a fund to record an uncharged give-intent.';
      case 'fund': return 'Choose an uncharged fund first.';
      case 'schedule': return 'No Mass or confession times are published yet.';
      case 'service': return 'Choose a Mass or confession time first.';
      case 'posts': return 'No published announcements or events yet.';
      case 'post': return 'Choose an announcement first.';
      case 'campaigns': return 'No active campaign yet.';
      case 'campaign': return 'Choose a campaign first.';
      case 'saved': return 'No saved parish yet.';
      case 'saved-parish': return 'Choose a saved parish first.';
      case 'home-parish': return 'Save a home parish first.';
      case 'budget': return 'No uncharged budget is recorded for this year.';
      case 'budget-record': return 'Choose an uncharged budget first.';
      case 'plans': return 'No uncharged recurring plan yet.';
      case 'plan': return 'Choose a recorded plan first.';
      case 'intents': return 'No named uncharged intent yet.';
      case 'intent': return 'Choose a named uncharged intent first.';
      case 'history': return 'No recorded give-intent or named intent yet.';
      case 'statement': return 'Record a give-intent to see this statement.';
      case 'confirmation': return 'Record a give-intent to see this confirmation.';
      case 'pastoral': return 'Describe pastoral help. This is not 911 and has no payment fields.';
      case 'pastoral-request': return 'Submit a pastoral request first.';
      case 'resources': return 'No informational parish notice is published yet.';
      case 'resource': return 'Choose an informational parish notice first.';
      case 'preferences': return 'Save a home parish first. Visibility stays PRIVATE.';
      case 'memorials': return 'No uncharged memorial contribution is recorded yet.';
      case 'memorial': return 'Record an uncharged memorial contribution first.';
      case 'travel': return 'Enter a country to find parishes while traveling.';
      case 'support': return 'Describe an in-app donor support request first.';
      case 'support-case': return 'Open an in-app donor support case first.';
      default: return WEBSITE_SURFACE_EMPTY[route] || NATIVE_UX_EMPTY[route] || 'Nothing to show yet.';
    }
  }

  function parsedBudgetYear() {
    const year = Number(String(budgetYearText || '').trim());
    return Number.isInteger(year) && year >= 2000 && year <= 2100 ? year : 2026;
  }

  function requireAllocatableFund() {
    if (!selectedFundId) throw new Error('Choose a parish fund.');
    const selected = (selectedFund && selectedFund.fund_id === selectedFundId ? selectedFund : null)
      || funds.find((fund) => fund.fund_id === selectedFundId);
    if (fundIsClosed(selected)) {
      throw new Error('This fund is closed and cannot receive a gift.');
    }
  }

  function clearPrivateState() {
    displayName = '';
    query = '';
    country = '';
    amountText = '25.00';
    budgetText = '1000.00';
    postsFrom = '';
    pastoralKind = 'PASTORAL';
    resourceKind = 'FUNERAL';
    parishes = [];
    selectedParish = null;
    funds = [];
    selectedFundId = '';
    selectedFund = null;
    schedule = null;
    selectedService = null;
    posts = [];
    selectedPost = null;
    campaigns = [];
    selectedCampaign = null;
    homeParish = null;
    savedParishes = [];
    selectedSavedParish = null;
    budget = null;
    plans = [];
    selectedPlan = null;
    confirmation = null;
    statement = null;
    intents = [];
    selectedIntent = null;
    pastoralNotes = '';
    pastoralRequests = [];
    selectedPastoral = null;
    resources = [];
    selectedResource = null;
    preferences = null;
    memorials = [];
    selectedMemorial = null;
    travelGift = null;
    quote = null;
    supportNotes = '';
    supportCases = [];
    selectedSupport = null;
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
      app: 'offertory',
      route,
      phase,
      displayName,
      query,
      country,
      parishes,
      selectedParish,
      funds,
      selectedFundId,
      selectedFund,
      amountText,
      schedule,
      selectedService,
      posts,
      selectedPost,
      postsFrom,
      campaigns,
      selectedCampaign,
      homeParish,
      savedParishes,
      selectedSavedParish,
      budget,
      budgetText,
      budgetYearText,
      setAsideText,
      plans,
      selectedPlan,
      confirmation,
      confirmationFundName: funds.find((fund) => fund.fund_id === confirmation?.fund_id)?.display_name
        || selectedParish?.display_name
        || null,
      statement,
      intents,
      selectedIntent,
      pastoralKind,
      pastoralKinds: PASTORAL_KINDS,
      pastoralNotes,
      pastoralRequests,
      selectedPastoral,
      resourceKind,
      resourceKinds: RESOURCE_KINDS,
      resources,
      selectedResource,
      preferences,
      memorials,
      selectedMemorial,
      travelGift,
      quote,
      supportCategory,
      supportCategories: SUPPORT_CATEGORIES,
      supportNotes,
      supportCases,
      selectedSupport,
      ...websiteSurfaces,
      ...nativeUxView(nativeUx),
      canOpenLastConfirmation: Boolean(confirmation?.donor_reference),
      emptyLabel: emptyLabel(),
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

  async function refreshPlanList(preferPlanId, listStatus, expectedStatus, expected = {}) {
    const listed = rejectPlanList(await client.listRecurringPlans());
    plans = Array.isArray(listed.items) ? listed.items : [];
    const keepId = preferPlanId || selectedPlan?.plan_id;
    const listedPlan = keepId ? plans.find((item) => item.plan_id === keepId) : null;
    if (!planStatusMatches(listedPlan, expectedStatus)) {
      throw new Error('Offertory app refused a charged or emailed response');
    }
    if (expected.amountCents != null && listedPlan?.amount_cents != null && Number(listedPlan.amount_cents) !== expected.amountCents) {
      throw new Error('Offertory app refused a charged or emailed response');
    }
    if (expected.weekday != null && listedPlan?.weekday != null && listedPlan.weekday !== expected.weekday) {
      throw new Error('Offertory app refused a charged or emailed response');
    }
    if (expected.monthDay != null && listedPlan?.month_day != null && listedPlan.month_day !== expected.monthDay) {
      throw new Error('Offertory app refused a charged or emailed response');
    }
    if (expected.effectiveFrom != null && listedPlan?.effective_from != null && listedPlan.effective_from !== expected.effectiveFrom) {
      throw new Error('Offertory app refused a charged or emailed response');
    }
    if (expected.lastPaymentStatus != null && listedPlan?.last_payment_status != null && listedPlan.last_payment_status !== expected.lastPaymentStatus) {
      throw new Error('Offertory app refused a charged or emailed response');
    }
    if (expected.version != null && listedPlan?.version != null && Number(listedPlan.version) !== Number(expected.version)) {
      throw new Error('Offertory app refused a charged or emailed response');
    }
    if (expected.parishId && listedPlan?.parish_id && listedPlan.parish_id !== expected.parishId) {
      throw new Error('Offertory app refused a charged or emailed response');
    }
    if (expected.parishId != null && listedPlan?.parish_id != null && listedPlan.parish_id !== expected.parishId) {
      throw new Error('Offertory app refused a charged or emailed response');
    }
    if (expected.donorSubject && listedPlan?.donor_subject && listedPlan.donor_subject !== expected.donorSubject) {
      throw new Error('Offertory app refused a charged or emailed response');
    }
    if (expected.donorSubject != null && listedPlan?.donor_subject != null && listedPlan.donor_subject !== expected.donorSubject) {
      throw new Error('Offertory app refused a charged or emailed response');
    }
    if (expected.fundId && listedPlan?.fund_id && listedPlan.fund_id !== expected.fundId) {
      throw new Error('Offertory app refused a charged or emailed response');
    }
    if (expected.fundId != null && listedPlan?.fund_id != null && listedPlan.fund_id !== expected.fundId) {
      throw new Error('Offertory app refused a charged or emailed response');
    }
    if (expected.cadence && listedPlan?.cadence && listedPlan.cadence !== expected.cadence) {
      throw new Error('Offertory app refused a charged or emailed response');
    }
    if (expected.cadence != null && listedPlan?.cadence != null && listedPlan.cadence !== expected.cadence) {
      throw new Error('Offertory app refused a charged or emailed response');
    }
    if (expected.nextDueDate && listedPlan?.next_due_date && listedPlan.next_due_date !== expected.nextDueDate) {
      throw new Error('Offertory app refused a charged or emailed response');
    }
    if (expected.nextDueDate != null && listedPlan?.next_due_date != null && listedPlan.next_due_date !== expected.nextDueDate) {
      throw new Error('Offertory app refused a charged or emailed response');
    }
    if (expected.planStatus && listedPlan?.status && listedPlan.status !== expected.planStatus) {
      throw new Error('Offertory app refused a charged or emailed response');
    }
    if (expected.planStatus != null && listedPlan?.status != null && listedPlan.status !== expected.planStatus) {
      throw new Error('Offertory app refused a charged or emailed response');
    }
    if (expected.contentHash && listedPlan?.content_hash && listedPlan.content_hash !== expected.contentHash) {
      throw new Error('Offertory app refused a charged or emailed response');
    }
    if (expected.contentHash != null && listedPlan?.content_hash != null && listedPlan.content_hash !== expected.contentHash) {
      throw new Error('Offertory app refused a charged or emailed response');
    }
    if (expected.timezone && listedPlan?.timezone && listedPlan.timezone !== expected.timezone) {
      throw new Error('Offertory app refused a charged or emailed response');
    }
    if (expected.timezone != null && listedPlan?.timezone != null && listedPlan.timezone !== expected.timezone) {
      throw new Error('Offertory app refused a charged or emailed response');
    }
    if (expected.policyVersion && listedPlan?.policy_version && listedPlan.policy_version !== expected.policyVersion) {
      throw new Error('Offertory app refused a charged or emailed response');
    }
    if (expected.policyVersion != null && listedPlan?.policy_version != null && listedPlan.policy_version !== expected.policyVersion) {
      throw new Error('Offertory app refused a charged or emailed response');
    }
    if (expected.dstObserved != null && listedPlan?.dst_observed != null && listedPlan.dst_observed !== expected.dstObserved) {
      throw new Error('Offertory app refused a charged or emailed response');
    }
    if (expected.monthEndAdjusted != null && listedPlan?.month_end_adjusted != null && listedPlan.month_end_adjusted !== expected.monthEndAdjusted) {
      throw new Error('Offertory app refused a charged or emailed response');
    }
    if (expected.idempotent != null && listedPlan?.idempotent != null && listedPlan.idempotent !== expected.idempotent) {
      throw new Error('Offertory app refused a charged or emailed response');
    }
    if (expected.action && listedPlan?.action && listedPlan.action !== expected.action) {
      throw new Error('Offertory app refused a charged or emailed response');
    }
    if (expected.action != null && listedPlan?.action != null && listedPlan.action !== expected.action) {
      throw new Error('Offertory app refused a charged or emailed response');
    }
    if (expected.currencyCode != null && listedPlan?.currency_code != null && listedPlan.currency_code !== expected.currencyCode) {
      throw new Error('Offertory app refused a charged or emailed response');
    }
    if (expected.faithScope != null && listedPlan?.faith_scope != null && listedPlan.faith_scope !== expected.faithScope) {
      throw new Error('Offertory app refused a charged or emailed response');
    }
    if (expected.charged != null && listedPlan?.charged != null && listedPlan.charged !== expected.charged) {
      throw new Error('Offertory app refused a charged or emailed response');
    }
    if (expected.paymentAttempted != null && listedPlan?.payment_attempted != null && listedPlan.payment_attempted !== expected.paymentAttempted) {
      throw new Error('Offertory app refused a charged or emailed response');
    }
    if (expected.scheduledChargeEnabled != null && listedPlan?.scheduled_charge_enabled != null && listedPlan.scheduled_charge_enabled !== expected.scheduledChargeEnabled) {
      throw new Error('Offertory app refused a charged or emailed response');
    }
    if (expected.paymentMethodAttached != null && listedPlan?.payment_method_attached != null && listedPlan.payment_method_attached !== expected.paymentMethodAttached) {
      throw new Error('Offertory app refused a charged or emailed response');
    }
    if (expected.cadenceExact != null && listedPlan?.cadence != null && listedPlan.cadence !== expected.cadenceExact) {
      throw new Error('Offertory app refused a charged or emailed response');
    }
    if (expected.parishExact != null && listedPlan?.parish_id != null && listedPlan.parish_id !== expected.parishExact) {
      throw new Error('Offertory app refused a charged or emailed response');
    }
    if (expected.donorExact != null && listedPlan?.donor_subject != null && listedPlan.donor_subject !== expected.donorExact) {
      throw new Error('Offertory app refused a charged or emailed response');
    }
    if (expected.fundExact != null && listedPlan?.fund_id != null && listedPlan.fund_id !== expected.fundExact) {
      throw new Error('Offertory app refused a charged or emailed response');
    }
    if (expected.nextDueExact != null && listedPlan?.next_due_date != null && listedPlan.next_due_date !== expected.nextDueExact) {
      throw new Error('Offertory app refused a charged or emailed response');
    }
    if (expected.statusExact != null && listedPlan?.status != null && listedPlan.status !== expected.statusExact) {
      throw new Error('Offertory app refused a charged or emailed response');
    }
    if (keepId) {
      selectedPlan = rejectPlanStatus(await client.getRecurringPlan(keepId), expectedStatus);
      if (selectedPlan?.plan_id && selectedPlan.plan_id !== keepId) {
        throw new Error('Offertory app refused a charged or emailed response');
      }
      if (selectedPlan?.plan_id != null && selectedPlan.plan_id !== keepId) {
        throw new Error('Offertory app refused a charged or emailed response');
      }
      if (expected.amountCents != null && selectedPlan?.amount_cents != null && Number(selectedPlan.amount_cents) !== expected.amountCents) {
        throw new Error('Offertory app refused a charged or emailed response');
      }
      if (expected.weekday != null && selectedPlan?.weekday != null && selectedPlan.weekday !== expected.weekday) {
        throw new Error('Offertory app refused a charged or emailed response');
      }
      if (expected.monthDay != null && selectedPlan?.month_day != null && selectedPlan.month_day !== expected.monthDay) {
        throw new Error('Offertory app refused a charged or emailed response');
      }
      if (expected.effectiveFrom != null && selectedPlan?.effective_from != null && selectedPlan.effective_from !== expected.effectiveFrom) {
        throw new Error('Offertory app refused a charged or emailed response');
      }
      if (expected.lastPaymentStatus != null && selectedPlan?.last_payment_status != null && selectedPlan.last_payment_status !== expected.lastPaymentStatus) {
        throw new Error('Offertory app refused a charged or emailed response');
      }
      if (expected.version != null && selectedPlan?.version != null && Number(selectedPlan.version) !== Number(expected.version)) {
        throw new Error('Offertory app refused a charged or emailed response');
      }
      if (expected.parishId && selectedPlan?.parish_id && selectedPlan.parish_id !== expected.parishId) {
        throw new Error('Offertory app refused a charged or emailed response');
      }
      if (expected.parishId != null && selectedPlan?.parish_id != null && selectedPlan.parish_id !== expected.parishId) {
        throw new Error('Offertory app refused a charged or emailed response');
      }
      if (expected.donorSubject && selectedPlan?.donor_subject && selectedPlan.donor_subject !== expected.donorSubject) {
        throw new Error('Offertory app refused a charged or emailed response');
      }
      if (expected.donorSubject != null && selectedPlan?.donor_subject != null && selectedPlan.donor_subject !== expected.donorSubject) {
        throw new Error('Offertory app refused a charged or emailed response');
      }
      if (expected.fundId && selectedPlan?.fund_id && selectedPlan.fund_id !== expected.fundId) {
        throw new Error('Offertory app refused a charged or emailed response');
      }
      if (expected.fundId != null && selectedPlan?.fund_id != null && selectedPlan.fund_id !== expected.fundId) {
        throw new Error('Offertory app refused a charged or emailed response');
      }
      if (expected.cadence && selectedPlan?.cadence && selectedPlan.cadence !== expected.cadence) {
        throw new Error('Offertory app refused a charged or emailed response');
      }
      if (expected.cadence != null && selectedPlan?.cadence != null && selectedPlan.cadence !== expected.cadence) {
        throw new Error('Offertory app refused a charged or emailed response');
      }
      if (expected.nextDueDate && selectedPlan?.next_due_date && selectedPlan.next_due_date !== expected.nextDueDate) {
        throw new Error('Offertory app refused a charged or emailed response');
      }
      if (expected.nextDueDate != null && selectedPlan?.next_due_date != null && selectedPlan.next_due_date !== expected.nextDueDate) {
        throw new Error('Offertory app refused a charged or emailed response');
      }
      if (expected.planStatus && selectedPlan?.status && selectedPlan.status !== expected.planStatus) {
        throw new Error('Offertory app refused a charged or emailed response');
      }
      if (expected.planStatus != null && selectedPlan?.status != null && selectedPlan.status !== expected.planStatus) {
        throw new Error('Offertory app refused a charged or emailed response');
      }
      if (expected.contentHash && selectedPlan?.content_hash && selectedPlan.content_hash !== expected.contentHash) {
        throw new Error('Offertory app refused a charged or emailed response');
      }
      if (expected.contentHash != null && selectedPlan?.content_hash != null && selectedPlan.content_hash !== expected.contentHash) {
        throw new Error('Offertory app refused a charged or emailed response');
      }
      if (expected.timezone && selectedPlan?.timezone && selectedPlan.timezone !== expected.timezone) {
        throw new Error('Offertory app refused a charged or emailed response');
      }
      if (expected.timezone != null && selectedPlan?.timezone != null && selectedPlan.timezone !== expected.timezone) {
        throw new Error('Offertory app refused a charged or emailed response');
      }
      if (expected.policyVersion && selectedPlan?.policy_version && selectedPlan.policy_version !== expected.policyVersion) {
        throw new Error('Offertory app refused a charged or emailed response');
      }
      if (expected.policyVersion != null && selectedPlan?.policy_version != null && selectedPlan.policy_version !== expected.policyVersion) {
        throw new Error('Offertory app refused a charged or emailed response');
      }
      if (expected.dstObserved != null && selectedPlan?.dst_observed != null && selectedPlan.dst_observed !== expected.dstObserved) {
        throw new Error('Offertory app refused a charged or emailed response');
      }
      if (expected.monthEndAdjusted != null && selectedPlan?.month_end_adjusted != null && selectedPlan.month_end_adjusted !== expected.monthEndAdjusted) {
        throw new Error('Offertory app refused a charged or emailed response');
      }
      if (expected.idempotent != null && selectedPlan?.idempotent != null && selectedPlan.idempotent !== expected.idempotent) {
        throw new Error('Offertory app refused a charged or emailed response');
      }
      if (expected.action && selectedPlan?.action && selectedPlan.action !== expected.action) {
        throw new Error('Offertory app refused a charged or emailed response');
      }
      if (expected.action != null && selectedPlan?.action != null && selectedPlan.action !== expected.action) {
        throw new Error('Offertory app refused a charged or emailed response');
      }
      route = 'plan';
      phase = 'success';
    } else {
      selectedPlan = null;
      route = 'plans';
      phase = plans.length ? 'success' : 'empty';
    }
    status = listStatus;
  }

  return {
    getView: view,
    setDisplayName(value) {
      displayName = value;
      return view();
    },
    setQuery(value) {
      query = value;
      return view();
    },
    setCountry(value) {
      country = value;
      return view();
    },
    setAmountText(value) {
      amountText = value;
      return view();
    },
    setBudgetText(value) {
      budgetText = value;
      return view();
    },
    setBudgetYearText(value) {
      budgetYearText = value;
      return view();
    },
    setSetAsideText(value) {
      setAsideText = value;
      return view();
    },
    setPostsFrom(value) {
      postsFrom = value;
      return view();
    },
    setPastoralKind(value) {
      if (!PASTORAL_KINDS.includes(value)) throw new Error('Pastoral kind is invalid.');
      pastoralKind = value;
      return view();
    },
    setPastoralNotes(value) {
      pastoralNotes = value;
      return view();
    },
    setResourceKind(value) {
      if (!RESOURCE_KINDS.includes(value)) throw new Error('Resource kind is invalid.');
      resourceKind = value;
      return view();
    },
    setSupportCategory(value) {
      if (!SUPPORT_CATEGORIES.includes(value)) throw new Error('Donor support category is invalid.');
      supportCategory = value;
      return view();
    },
    setSupportNotes(value) {
      supportNotes = value;
      return view();
    },
    selectFund(fundId) {
      selectedFundId = fundId;
      return view();
    },
    async openFund(fundId) {
      return run(async () => {
        route = 'fund';
        const value = fundId == null
          ? String(selectedFund?.fund_id || selectedFundId || '').trim()
          : String(fundId || '').trim();
        if (!value) {
          selectedFund = null;
          phase = 'empty';
          status = 'Choose an uncharged fund first.';
          return;
        }
        selectedFund = rejectCharged(await client.getFund(value));
        if (selectedFund.payments_processed) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedFund.payments_processed === '') {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        selectedFundId = selectedFund.fund_id || selectedFundId;
        route = 'fund';
        phase = selectedFund?.fund_id ? 'success' : 'empty';
        status = !selectedFund?.fund_id
          ? 'Choose an uncharged fund first.'
          : fundIsClosed(selectedFund)
            ? 'This fund is closed. It cannot receive a gift. Nothing was charged.'
            : 'Uncharged fund. Nothing was charged. No payment is processed.';
      });
    },
    signIn() {
      try {
        session.signIn({displayName});
        route = 'directory';
        phase = 'empty';
        error = null;
        status = 'Local session stub only. Website identity is not used.';
      } catch (caught) {
        phase = 'error';
        error = caught.message;
      }
      return view();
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
    async searchParishes() {
      return run(async () => {
        route = 'directory';
        const payload = await client.listParishes({query, country});
        parishes = Array.isArray(payload.items) ? payload.items : [];
        phase = parishes.length ? 'success' : 'empty';
        status = parishes.length
          ? `Showing ${parishes.length} Catholic parish${parishes.length === 1 ? '' : 'es'}. Giving eligibility is labeled per record.`
          : 'No verified Catholic parish matches this search yet.';
      });
    },
    async openParish(slug) {
      return run(async () => {
        selectedParish = await client.getParish(slug);
        funds = [];
        selectedFundId = '';
        selectedFund = null;
        schedule = null;
        posts = [];
        campaigns = [];
        if (selectedParish.giving_eligible === '') {
          throw new Error('This parish is in the directory and is not giving-eligible.');
        }
        if (selectedParish.giving_eligible) {
          const payload = await client.listFunds(slug);
          funds = Array.isArray(payload.items) ? payload.items : [];
          selectedFundId = funds[0]?.fund_id || '';
          route = 'give';
          status = 'Uncharged give-intent only. No payment is attempted.';
        } else {
          route = 'parish';
          status = 'This parish is in the directory and is not giving-eligible.';
        }
        phase = 'success';
      });
    },
    async attachParishCampaigns() {
      return run(async () => {
        if (!selectedParish?.public_slug) throw new Error('Choose a parish first.');
        if (selectedParish.giving_eligible === '') {
          throw new Error('This parish is in the directory and is not giving-eligible.');
        }
        const stay = selectedParish.giving_eligible ? 'give' : 'parish';
        route = stay;
        if (typeof client.getCampaigns === 'function') {
        const payload = await client.getCampaigns(selectedParish.public_slug);
        let items = Array.isArray(payload.items) ? payload.items : [];
        if (payload.payments_processed) {
          throw new Error('Offertory app refused a charged campaign listing.');
        }
        if (payload.payments_processed === '') {
          throw new Error('Offertory app refused a charged campaign listing.');
        }
        if (typeof client.getCampaign === 'function') {
          const hydrated = [];
          for (const item of items) {
            const campaignId = String(item?.campaign_id || '').trim();
            if (!campaignId) {
              hydrated.push(item);
              continue;
            }
            const row = rejectCharged(await client.getCampaign(campaignId));
            if (row.payments_processed || Number(row.received_cents) > 0) {
              throw new Error('Offertory app refused a charged campaign listing.');
            }
            if (row.payments_processed === '') {
              throw new Error('Offertory app refused a charged campaign listing.');
            }
            hydrated.push(row);
          }
          items = hydrated;
        }
        campaigns = items;
        }
        if (typeof client.getSchedule === 'function') {
          const listed = await client.getSchedule(selectedParish.public_slug);
          let times = Array.isArray(listed.items) ? listed.items : [];
          if (typeof client.getServiceTime === 'function') {
            const hydrated = [];
            for (const item of times) {
              const serviceTimeId = String(item?.service_time_id || '').trim();
              if (!serviceTimeId) {
                hydrated.push(item);
                continue;
              }
              const row = await client.getServiceTime(serviceTimeId);
              if (row?.parish_confirmed) throw new Error('Offertory app refused a parish-confirmed schedule claim.');
              if (row?.parish_confirmed === '') throw new Error('Offertory app refused a parish-confirmed schedule claim.');
              hydrated.push(row);
            }
            times = hydrated;
          }
          schedule = {...listed, items: times};
        }
        if (typeof client.getPosts === 'function') {
          const payload = await client.getPosts(selectedParish.public_slug, '');
          let notices = Array.isArray(payload.items) ? payload.items : [];
          if (typeof client.getPost === 'function') {
            const hydrated = [];
            for (const item of notices) {
              const postId = String(item?.post_id || '').trim();
              if (!postId) {
                hydrated.push(item);
                continue;
              }
              hydrated.push(rejectCharged(await client.getPost(postId)));
            }
            notices = hydrated;
          }
          posts = notices;
        }
        route = stay;
        phase = 'success';
        status = selectedParish.giving_eligible
          ? 'Uncharged give-intent only. No payment is attempted.'
          : 'This parish is in the directory and is not giving-eligible.';
      });
    },
    async openParishWithCampaigns(slug) {
      const opened = await this.openParish(slug);
      if (opened.phase === 'error' || !opened.selectedParish?.public_slug) return opened;
      if (typeof client.getCampaigns !== 'function' && typeof client.getSchedule !== 'function' && typeof client.getPosts !== 'function') return opened;
      return this.attachParishCampaigns();
    },
    async openSchedule() {
      return run(async () => {
        if (!selectedParish?.public_slug) throw new Error('Choose a parish first.');
        route = 'schedule';
        selectedService = null;
        schedule = await client.getSchedule(selectedParish.public_slug);
        let items = Array.isArray(schedule.items) ? schedule.items : [];
        if (typeof client.getServiceTime === 'function') {
          const hydrated = [];
          for (const item of items) {
            const serviceTimeId = String(item?.service_time_id || '').trim();
            if (!serviceTimeId) {
              hydrated.push(item);
              continue;
            }
            const row = await client.getServiceTime(serviceTimeId);
            if (row?.parish_confirmed) throw new Error('Offertory app refused a parish-confirmed schedule claim.');
            if (row?.parish_confirmed === '') throw new Error('Offertory app refused a parish-confirmed schedule claim.');
            hydrated.push(row);
          }
          items = hydrated;
        }
        schedule = {...schedule, items};
        if (schedule.stale === '') {
          throw new Error('Offertory app refused a parish-confirmed schedule claim.');
        }
        if (schedule.freshness === '') {
          throw new Error('Offertory app refused a parish-confirmed schedule claim.');
        }
        phase = schedule.items?.length ? 'success' : 'empty';
        status = schedule.stale || schedule.freshness === 'UNKNOWN'
          ? 'Times are owner-entered, stale or unknown, and not parish-confirmed.'
          : schedule.notice || 'Times are owner-entered and not parish-confirmed.';
      });
    },
    async openService(serviceTimeId) {
      return run(async () => {
        route = 'service';
        const value = serviceTimeId == null
          ? String(selectedService?.service_time_id || '').trim()
          : String(serviceTimeId || '').trim();
        if (!value) {
          selectedService = null;
          phase = 'empty';
          status = 'Choose a Mass or confession time first.';
          return;
        }
        selectedService = await client.getServiceTime(value);
        if (selectedService.parish_confirmed) throw new Error('Offertory app refused a parish-confirmed schedule claim.');
        if (selectedService.parish_confirmed === '') throw new Error('Offertory app refused a parish-confirmed schedule claim.');
        route = 'service';
        phase = selectedService?.service_time_id ? 'success' : 'empty';
        status = selectedService?.service_time_id
          ? 'Owner-entered time. Stale or unknown. Not parish-confirmed. No live email.'
          : 'Choose a Mass or confession time first.';
      });
    },
    async openPosts(from = postsFrom) {
      return run(async () => {
        if (!selectedParish?.public_slug) throw new Error('Choose a parish first.');
        route = 'posts';
        selectedPost = null;
        postsFrom = from;
        const payload = await client.getPosts(selectedParish.public_slug, from);
        posts = Array.isArray(payload.items) ? payload.items : [];
        if (typeof client.getPost === 'function') {
          const hydrated = [];
          for (const item of posts) {
            const postId = String(item?.post_id || '').trim();
            if (!postId) {
              hydrated.push(item);
              continue;
            }
            hydrated.push(rejectCharged(await client.getPost(postId)));
          }
          posts = hydrated;
        }
        phase = posts.length ? 'success' : 'empty';
        status = from
          ? 'Published posts on or after the selected date. Events before that date are hidden.'
          : 'Published announcements and events. No live email.';
      });
    },
    async openPost(postId) {
      return run(async () => {
        route = 'post';
        const value = postId == null
          ? String(selectedPost?.post_id || '').trim()
          : String(postId || '').trim();
        if (!value) {
          selectedPost = null;
          phase = 'empty';
          status = 'Choose an announcement first.';
          return;
        }
        selectedPost = await client.getPost(value);
        if (selectedPost.live_email) throw new Error('Offertory app refused a charged or emailed response');
        if (selectedPost.live_email === '') throw new Error('Offertory app refused a charged or emailed response');
        route = 'post';
        phase = selectedPost?.post_id ? 'success' : 'empty';
        status = !selectedPost?.post_id
          ? 'Choose an announcement first.'
          : selectedPost.canceled
            ? 'This event is labeled canceled. No live email.'
            : 'Published announcement. No live email.';
      });
    },
    async subscribePost(postId) {
      return run(async () => {
        route = 'post';
        const value = postId == null
          ? String(selectedPost?.post_id || '').trim()
          : String(postId || '').trim();
        if (!value) throw new Error('Choose an announcement first.');
        const subscribed = rejectCharged(await client.subscribePost({
          requestId: newRequestId('ofr'),
          postId: value
        }));
        if (subscribed.subscribed === false || subscribed.canceled === true) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (subscribed.subscribed === '') {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (subscribed.canceled === '') {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (subscribed.post_type && subscribed.post_type !== 'EVENT' && subscribed.post_type !== 'ANNOUNCEMENT') {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (subscribed.post_type != null && subscribed.post_type !== 'EVENT' && subscribed.post_type !== 'ANNOUNCEMENT') {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (subscribed.post_id && subscribed.post_id !== value) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (subscribed.post_id != null && subscribed.post_id !== value) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        selectedPost = rejectCharged(await client.getPost(value));
        if (selectedPost.subscribed === false || selectedPost.canceled === true) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedPost.subscribed === '') {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedPost.canceled === '') {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedPost.post_type && selectedPost.post_type !== 'EVENT' && selectedPost.post_type !== 'ANNOUNCEMENT') {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedPost.post_type != null && selectedPost.post_type !== 'EVENT' && selectedPost.post_type !== 'ANNOUNCEMENT') {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedPost?.post_id && selectedPost.post_id !== value) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedPost?.post_id != null && selectedPost.post_id !== value) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (subscribed.title && selectedPost?.title && selectedPost.title !== subscribed.title) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (subscribed.title != null && selectedPost?.title != null && selectedPost.title !== subscribed.title) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (subscribed.event_date != null && selectedPost?.event_date != null && selectedPost.event_date !== subscribed.event_date) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (subscribed.start_minute != null && selectedPost?.start_minute != null && Number(selectedPost.start_minute) !== Number(subscribed.start_minute)) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (subscribed.body && selectedPost?.body && selectedPost.body !== subscribed.body) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (subscribed.body != null && selectedPost?.body != null && selectedPost.body !== subscribed.body) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (subscribed.post_type && selectedPost?.post_type && selectedPost.post_type !== subscribed.post_type) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (subscribed.post_type != null && selectedPost?.post_type != null && selectedPost.post_type !== subscribed.post_type) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        route = 'post';
        phase = 'success';
        status = subscribed.subscribed
          ? 'Subscribed in-app. No live email.'
          : 'Published announcement. No live email.';
      });
    },
    async unsubscribePost(postId) {
      return run(async () => {
        route = 'post';
        const value = postId == null
          ? String(selectedPost?.post_id || '').trim()
          : String(postId || '').trim();
        if (!value) throw new Error('Choose an announcement first.');
        const cleared = rejectCharged(await client.unsubscribePost({
          requestId: newRequestId('ofr'),
          postId: value
        }));
        if (cleared.subscribed === true) throw new Error('Offertory app refused a charged or emailed response');
        if (cleared.subscribed === '') {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (cleared.post_type && cleared.post_type !== 'EVENT' && cleared.post_type !== 'ANNOUNCEMENT') {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (cleared.post_type != null && cleared.post_type !== 'EVENT' && cleared.post_type !== 'ANNOUNCEMENT') {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (cleared.post_id && cleared.post_id !== value) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (cleared.post_id != null && cleared.post_id !== value) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        selectedPost = rejectCharged(await client.getPost(value));
        if (selectedPost.subscribed === true) throw new Error('Offertory app refused a charged or emailed response');
        if (selectedPost.subscribed === '') {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedPost.post_type && selectedPost.post_type !== 'EVENT' && selectedPost.post_type !== 'ANNOUNCEMENT') {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedPost.post_type != null && selectedPost.post_type !== 'EVENT' && selectedPost.post_type !== 'ANNOUNCEMENT') {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedPost?.post_id && selectedPost.post_id !== value) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedPost?.post_id != null && selectedPost.post_id !== value) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (cleared.title && selectedPost?.title && selectedPost.title !== cleared.title) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (cleared.title != null && selectedPost?.title != null && selectedPost.title !== cleared.title) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (cleared.event_date != null && selectedPost?.event_date != null && selectedPost.event_date !== cleared.event_date) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (cleared.start_minute != null && selectedPost?.start_minute != null && Number(selectedPost.start_minute) !== Number(cleared.start_minute)) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (cleared.body && selectedPost?.body && selectedPost.body !== cleared.body) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (cleared.body != null && selectedPost?.body != null && selectedPost.body !== cleared.body) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (cleared.post_type && selectedPost?.post_type && selectedPost.post_type !== cleared.post_type) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (cleared.post_type != null && selectedPost?.post_type != null && selectedPost.post_type !== cleared.post_type) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        route = 'post';
        phase = 'success';
        status = 'Unsubscribed in-app. No live email.';
      });
    },
    async cancelCalendarEvent(postId) {
      return run(async () => {
        route = 'post';
        const value = postId == null
          ? String(selectedPost?.post_id || '').trim()
          : String(postId || '').trim();
        if (!value) throw new Error('Choose an announcement first.');
        const canceled = rejectCharged(await client.cancelPost({
          requestId: newRequestId('ofr'),
          postId: value
        }));
        if (canceled.canceled === false) throw new Error('Offertory app refused a charged or emailed response');
        if (canceled.canceled === '') throw new Error('Offertory app refused a charged or emailed response');
        if (canceled.post_type && canceled.post_type !== 'EVENT') {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (canceled.post_type != null && canceled.post_type !== 'EVENT') {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (canceled.post_id && canceled.post_id !== value) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (canceled.post_id != null && canceled.post_id !== value) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        selectedPost = rejectCharged(await client.getPost(value));
        if (selectedPost.canceled === false) throw new Error('Offertory app refused a charged or emailed response');
        if (selectedPost.canceled === '') throw new Error('Offertory app refused a charged or emailed response');
        if (selectedPost.post_type && selectedPost.post_type !== 'EVENT') {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedPost.post_type != null && selectedPost.post_type !== 'EVENT') {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedPost?.post_id && selectedPost.post_id !== value) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedPost?.post_id != null && selectedPost.post_id !== value) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (canceled.title && selectedPost?.title && selectedPost.title !== canceled.title) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (canceled.title != null && selectedPost?.title != null && selectedPost.title !== canceled.title) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (canceled.event_date != null && selectedPost?.event_date != null && selectedPost.event_date !== canceled.event_date) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (canceled.start_minute != null && selectedPost?.start_minute != null && Number(selectedPost.start_minute) !== Number(canceled.start_minute)) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (canceled.body && selectedPost?.body && selectedPost.body !== canceled.body) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (canceled.body != null && selectedPost?.body != null && selectedPost.body !== canceled.body) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedParish?.public_slug) {
          const payload = await client.getPosts(selectedParish.public_slug, postsFrom);
          if (payload?.live_email || payload?.charged || payload?.payment_attempted || payload?.email_sent) {
            throw new Error('Offertory app refused a charged or emailed response');
          }
          if (payload?.live_email === '') {
            throw new Error('Offertory app refused a charged or emailed response');
          }
          if (payload?.charged === '') {
            throw new Error('Offertory app refused a charged or emailed response');
          }
          if (payload?.payment_attempted === '') {
            throw new Error('Offertory app refused a charged or emailed response');
          }
          if (payload?.email_sent === '') {
            throw new Error('Offertory app refused a charged or emailed response');
          }
          posts = Array.isArray(payload.items) ? payload.items : [];
          if (posts.some((item) => item?.live_email || item?.charged || item?.payment_attempted || item?.email_sent)) {
            throw new Error('Offertory app refused a charged or emailed response');
          }
          if (posts.some((item) => item?.live_email === '')) {
            throw new Error('Offertory app refused a charged or emailed response');
          }
          if (posts.some((item) => item?.charged === '')) {
            throw new Error('Offertory app refused a charged or emailed response');
          }
          if (posts.some((item) => item?.payment_attempted === '')) {
            throw new Error('Offertory app refused a charged or emailed response');
          }
          if (posts.some((item) => item?.email_sent === '')) {
            throw new Error('Offertory app refused a charged or emailed response');
          }
          if (posts.some((item) => item?.post_id === value && item.canceled === false)) {
            throw new Error('Offertory app refused a charged or emailed response');
          }
          if (posts.some((item) => item?.post_id === value && item.canceled === '')) {
            throw new Error('Offertory app refused a charged or emailed response');
          }
          if (posts.some((item) => item?.post_id === value && canceled.title && item.title && item.title !== canceled.title)) {
            throw new Error('Offertory app refused a charged or emailed response');
          }
          if (posts.some((item) => item?.post_id === value && canceled.title != null && item.title != null && item.title !== canceled.title)) {
            throw new Error('Offertory app refused a charged or emailed response');
          }
          if (posts.some((item) => item?.post_id === value && canceled.event_date != null && item.event_date != null && item.event_date !== canceled.event_date)) {
            throw new Error('Offertory app refused a charged or emailed response');
          }
          if (posts.some((item) => item?.post_id === value && canceled.start_minute != null && item.start_minute != null && Number(item.start_minute) !== Number(canceled.start_minute))) {
            throw new Error('Offertory app refused a charged or emailed response');
          }
          if (posts.some((item) => item?.post_id === value && canceled.body && item.body && item.body !== canceled.body)) {
            throw new Error('Offertory app refused a charged or emailed response');
          }
          if (posts.some((item) => item?.post_id === value && canceled.body != null && item.body != null && item.body !== canceled.body)) {
            throw new Error('Offertory app refused a charged or emailed response');
          }
        }
        route = 'post';
        phase = 'success';
        status = canceled.canceled
          ? 'This event is labeled canceled. No live email.'
          : 'Published announcement. No live email.';
      });
    },
    async openCampaigns() {
      return run(async () => {
        if (!selectedParish?.public_slug) throw new Error('Choose a parish first.');
        route = 'campaigns';
        selectedCampaign = null;
        const payload = await client.getCampaigns(selectedParish.public_slug);
        campaigns = Array.isArray(payload.items) ? payload.items : [];
        if (payload.payments_processed) {
          phase = 'error';
          status = 'Campaign listing refused because payments were processed.';
          throw new Error('Offertory app refused a charged campaign listing.');
        }
        if (payload.payments_processed === '') {
          phase = 'error';
          status = 'Campaign listing refused because payments were processed.';
          throw new Error('Offertory app refused a charged campaign listing.');
        }
        if (typeof client.getCampaign === 'function') {
          const hydrated = [];
          for (const item of campaigns) {
            const campaignId = String(item?.campaign_id || '').trim();
            if (!campaignId) {
              hydrated.push(item);
              continue;
            }
            const row = rejectCharged(await client.getCampaign(campaignId));
            if (row.payments_processed || Number(row.received_cents) > 0) {
              throw new Error('Offertory app refused a charged campaign listing.');
            }
            if (row.payments_processed === '') {
              throw new Error('Offertory app refused a charged campaign listing.');
            }
            hydrated.push(row);
          }
          campaigns = hydrated;
        }
        phase = campaigns.length ? 'success' : 'empty';
        status = campaigns.some(campaignIsClosed)
          ? 'Active and closed campaigns. Closed campaigns cannot receive a gift. Progress is pledged intents, not payments.'
          : 'Active campaigns. Progress is pledged intents, not payments.';
      });
    },
    async openCampaign(campaignId) {
      return run(async () => {
        route = 'campaign';
        const value = campaignId == null
          ? String(selectedCampaign?.campaign_id || '').trim()
          : String(campaignId || '').trim();
        if (!value) {
          selectedCampaign = null;
          phase = 'empty';
          status = 'Choose a campaign first.';
          return;
        }
        selectedCampaign = rejectCharged(await client.getCampaign(value));
        if (selectedCampaign.payments_processed || Number(selectedCampaign.received_cents) > 0) {
          throw new Error('Offertory app refused a charged campaign listing.');
        }
        if (selectedCampaign.payments_processed === '') {
          throw new Error('Offertory app refused a charged campaign listing.');
        }
        route = 'campaign';
        phase = selectedCampaign?.campaign_id ? 'success' : 'empty';
        status = !selectedCampaign?.campaign_id
          ? 'Choose a campaign first.'
          : campaignIsClosed(selectedCampaign)
            ? 'This campaign is closed and cannot receive a gift. Received stays 0.00.'
            : 'Campaign progress is pledged intents, not payments. Received stays 0.00.';
      });
    },
    async submitCampaignGift() {
      return run(async () => {
        route = 'campaign';
        if (!selectedCampaign?.campaign_id) throw new Error('Choose a campaign first.');
        if (campaignIsClosed(selectedCampaign)) {
          throw new Error('This campaign is closed and cannot receive a gift.');
        }
        const amountCents = parseAmountToCents(amountText);
        if (amountCents == null) throw new Error('Enter an amount of at least $1.00.');
        const sentParishId = selectedCampaign?.parish_id;
        const created = rejectCampaignGift(await client.createCampaignGift({
          requestId: newRequestId('ofr'),
          campaignId: selectedCampaign.campaign_id,
          amountCents
        }));
        if (created.amount_cents != null && Number(created.amount_cents) !== amountCents) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedCampaign?.fund_id && created.fund_id && created.fund_id !== selectedCampaign.fund_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedCampaign?.fund_id != null && created.fund_id != null && created.fund_id !== selectedCampaign.fund_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (sentParishId && created.parish_id && created.parish_id !== sentParishId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (sentParishId != null && created.parish_id != null && created.parish_id !== sentParishId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedCampaign?.campaign_id && created.campaign_id && created.campaign_id !== selectedCampaign.campaign_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedCampaign?.campaign_id != null && created.campaign_id != null && created.campaign_id !== selectedCampaign.campaign_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        const listed = rejectIntentList(await client.listIntents());
        if (listed?.faith_scope && listed.faith_scope !== 'CATHOLIC') {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (listed?.faith_scope != null && listed.faith_scope !== 'CATHOLIC') {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        intents = Array.isArray(listed.items) ? listed.items : [];
        const pledged = intents.find((item) => item?.intent_id === created.intent_id);
        if (pledged) rejectCampaignGift(pledged);
        if (sentParishId && pledged?.parish_id && pledged.parish_id !== sentParishId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (sentParishId != null && pledged?.parish_id != null && pledged.parish_id !== sentParishId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.parish_id && pledged?.parish_id && pledged.parish_id !== created.parish_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.parish_id != null && pledged?.parish_id != null && pledged.parish_id !== created.parish_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (pledged?.amount_cents != null && Number(pledged.amount_cents) !== amountCents) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedCampaign?.fund_id && pledged?.fund_id && pledged.fund_id !== selectedCampaign.fund_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedCampaign?.fund_id != null && pledged?.fund_id != null && pledged.fund_id !== selectedCampaign.fund_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.fund_id && pledged?.fund_id && pledged.fund_id !== created.fund_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.fund_id != null && pledged?.fund_id != null && pledged.fund_id !== created.fund_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedCampaign?.campaign_id && pledged?.campaign_id && pledged.campaign_id !== selectedCampaign.campaign_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedCampaign?.campaign_id != null && pledged?.campaign_id != null && pledged.campaign_id !== selectedCampaign.campaign_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donor_reference && pledged?.donor_reference && pledged.donor_reference !== created.donor_reference) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donor_reference != null && pledged?.donor_reference != null && pledged.donor_reference !== created.donor_reference) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donor_subject && listed?.donor_subject && listed.donor_subject !== created.donor_subject) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donor_subject != null && listed?.donor_subject != null && listed.donor_subject !== created.donor_subject) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.faith_scope != null && listed?.faith_scope != null && listed.faith_scope !== created.faith_scope) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donor_subject && pledged?.donor_subject && pledged.donor_subject !== created.donor_subject) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donor_subject != null && pledged?.donor_subject != null && pledged.donor_subject !== created.donor_subject) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.content_hash && pledged?.content_hash && pledged.content_hash !== created.content_hash) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.content_hash != null && pledged?.content_hash != null && pledged.content_hash !== created.content_hash) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.policy_version && pledged?.policy_version && pledged.policy_version !== created.policy_version) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.policy_version != null && pledged?.policy_version != null && pledged.policy_version !== created.policy_version) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.idempotent != null && pledged?.idempotent != null && pledged.idempotent !== created.idempotent) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.created_at != null && pledged?.created_at != null && Number(pledged.created_at) !== Number(created.created_at)) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.failed != null && pledged?.failed != null && pledged.failed !== created.failed) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.refunded != null && pledged?.refunded != null && pledged.refunded !== created.refunded) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.pending != null && pledged?.pending != null && pledged.pending !== created.pending) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.display_status && pledged?.display_status && pledged.display_status !== created.display_status) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.display_status != null && pledged?.display_status != null && pledged.display_status !== created.display_status) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.currency_code != null && pledged?.currency_code != null && pledged.currency_code !== created.currency_code) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.cadence != null && pledged?.cadence != null && pledged.cadence !== created.cadence) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.status != null && pledged?.status != null && pledged.status !== created.status) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.visibility != null && pledged?.visibility != null && pledged.visibility !== created.visibility) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        selectedIntent = rejectCampaignGift(await client.getIntent(created.intent_id));
        if (created.intent_id && selectedIntent?.intent_id && selectedIntent.intent_id !== created.intent_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.intent_id != null && selectedIntent?.intent_id != null && selectedIntent.intent_id !== created.intent_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedIntent?.amount_cents != null && Number(selectedIntent.amount_cents) !== amountCents) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.fund_id && selectedIntent?.fund_id && selectedIntent.fund_id !== created.fund_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.fund_id != null && selectedIntent?.fund_id != null && selectedIntent.fund_id !== created.fund_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedCampaign?.fund_id && selectedIntent?.fund_id && selectedIntent.fund_id !== selectedCampaign.fund_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedCampaign?.fund_id != null && selectedIntent?.fund_id != null && selectedIntent.fund_id !== selectedCampaign.fund_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (sentParishId && selectedIntent?.parish_id && selectedIntent.parish_id !== sentParishId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (sentParishId != null && selectedIntent?.parish_id != null && selectedIntent.parish_id !== sentParishId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.parish_id && selectedIntent?.parish_id && selectedIntent.parish_id !== created.parish_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.parish_id != null && selectedIntent?.parish_id != null && selectedIntent.parish_id !== created.parish_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedCampaign?.campaign_id && selectedIntent?.campaign_id && selectedIntent.campaign_id !== selectedCampaign.campaign_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedCampaign?.campaign_id != null && selectedIntent?.campaign_id != null && selectedIntent.campaign_id !== selectedCampaign.campaign_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donor_reference && selectedIntent?.donor_reference && selectedIntent.donor_reference !== created.donor_reference) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donor_reference != null && selectedIntent?.donor_reference != null && selectedIntent.donor_reference !== created.donor_reference) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donor_subject && selectedIntent?.donor_subject && selectedIntent.donor_subject !== created.donor_subject) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donor_subject != null && selectedIntent?.donor_subject != null && selectedIntent.donor_subject !== created.donor_subject) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.content_hash && selectedIntent?.content_hash && selectedIntent.content_hash !== created.content_hash) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.content_hash != null && selectedIntent?.content_hash != null && selectedIntent.content_hash !== created.content_hash) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.policy_version && selectedIntent?.policy_version && selectedIntent.policy_version !== created.policy_version) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.policy_version != null && selectedIntent?.policy_version != null && selectedIntent.policy_version !== created.policy_version) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.idempotent != null && selectedIntent?.idempotent != null && selectedIntent.idempotent !== created.idempotent) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.created_at != null && selectedIntent?.created_at != null && Number(selectedIntent.created_at) !== Number(created.created_at)) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.failed != null && selectedIntent?.failed != null && selectedIntent.failed !== created.failed) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.refunded != null && selectedIntent?.refunded != null && selectedIntent.refunded !== created.refunded) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.pending != null && selectedIntent?.pending != null && selectedIntent.pending !== created.pending) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.display_status && selectedIntent?.display_status && selectedIntent.display_status !== created.display_status) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.display_status != null && selectedIntent?.display_status != null && selectedIntent.display_status !== created.display_status) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.currency_code != null && selectedIntent?.currency_code != null && selectedIntent.currency_code !== created.currency_code) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.cadence != null && selectedIntent?.cadence != null && selectedIntent.cadence !== created.cadence) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.status != null && selectedIntent?.status != null && selectedIntent.status !== created.status) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.visibility != null && selectedIntent?.visibility != null && selectedIntent.visibility !== created.visibility) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        const campaignId = selectedCampaign.campaign_id;
        selectedCampaign = rejectCharged(await client.getCampaign(campaignId));
        if (selectedCampaign.payments_processed || Number(selectedCampaign.received_cents) > 0 || selectedCampaign.accepting_gifts === false || selectedCampaign.status === 'CLOSED' || (selectedCampaign.received_basis && selectedCampaign.received_basis !== 'NO_PAYMENTS_PROCESSED')) {
          throw new Error('Offertory app refused a charged campaign listing.');
        }
        if (selectedCampaign.accepting_gifts === '') {
          throw new Error('Offertory app refused a charged campaign listing.');
        }
        if (selectedCampaign.status === '') {
          throw new Error('Offertory app refused a charged campaign listing.');
        }
        if (selectedCampaign.payments_processed === '') {
          throw new Error('Offertory app refused a charged campaign listing.');
        }
        if (selectedCampaign.received_basis != null && selectedCampaign.received_basis !== 'NO_PAYMENTS_PROCESSED') {
          throw new Error('Offertory app refused a charged campaign listing.');
        }
        if (campaignId && selectedCampaign?.campaign_id && selectedCampaign.campaign_id !== campaignId) {
          throw new Error('Offertory app refused a charged campaign listing.');
        }
        if (campaignId != null && selectedCampaign?.campaign_id != null && selectedCampaign.campaign_id !== campaignId) {
          throw new Error('Offertory app refused a charged campaign listing.');
        }
        if (created.campaign_id && selectedCampaign?.campaign_id && selectedCampaign.campaign_id !== created.campaign_id) {
          throw new Error('Offertory app refused a charged campaign listing.');
        }
        if (created.campaign_id != null && selectedCampaign?.campaign_id != null && selectedCampaign.campaign_id !== created.campaign_id) {
          throw new Error('Offertory app refused a charged campaign listing.');
        }
        if (created.parish_id && selectedCampaign?.parish_id && selectedCampaign.parish_id !== created.parish_id) {
          throw new Error('Offertory app refused a charged campaign listing.');
        }
        if (created.parish_id != null && selectedCampaign?.parish_id != null && selectedCampaign.parish_id !== created.parish_id) {
          throw new Error('Offertory app refused a charged campaign listing.');
        }
        if (created.fund_id && selectedCampaign?.fund_id && selectedCampaign.fund_id !== created.fund_id) {
          throw new Error('Offertory app refused a charged campaign listing.');
        }
        if (created.fund_id != null && selectedCampaign?.fund_id != null && selectedCampaign.fund_id !== created.fund_id) {
          throw new Error('Offertory app refused a charged campaign listing.');
        }
        route = 'intent';
        phase = 'success';
        status = `Uncharged campaign pledge recorded. Pledged ${(Number(selectedCampaign.pledged_cents || 0) / 100).toFixed(2)}. Received 0.00. Nothing was charged.`;
      });
    },
    async saveCurrentParish() {
      return run(async () => {
        if (!selectedParish?.parish_id) throw new Error('Choose a parish first.');
        const recorded = rejectParishWrite(await client.saveParish({
          requestId: newRequestId('ofr'),
          parishId: selectedParish.parish_id
        }));
        if (recorded?.parish_id && recorded.parish_id !== selectedParish.parish_id) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (recorded?.parish_id != null && selectedParish?.parish_id != null && recorded.parish_id !== selectedParish.parish_id) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        const recordedHome = rejectParishWrite(rejectPublicHomeParish(await client.setHomeParish({
          requestId: newRequestId('ofr'),
          parishId: selectedParish.parish_id
        })));
        homeParish = rejectParishWrite(rejectPublicHomeParish(await client.getHomeParish()));
        if (homeParish?.home_parish_id && homeParish.home_parish_id !== selectedParish.parish_id) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (homeParish?.home_parish_id != null && selectedParish?.parish_id != null && homeParish.home_parish_id !== selectedParish.parish_id) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (recordedHome?.account_subject && homeParish?.account_subject && homeParish.account_subject !== recordedHome.account_subject) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (recordedHome?.privacy_visibility != null && homeParish?.privacy_visibility != null && homeParish.privacy_visibility !== recordedHome.privacy_visibility) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (recordedHome?.home_parish_id != null && homeParish?.home_parish_id != null && homeParish.home_parish_id !== recordedHome.home_parish_id) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (recordedHome?.account_subject != null && homeParish?.account_subject != null && homeParish.account_subject !== recordedHome.account_subject) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (recordedHome?.grants_staff_access != null && homeParish?.grants_staff_access != null && homeParish.grants_staff_access !== recordedHome.grants_staff_access) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (recordedHome?.canonical_registration != null && homeParish?.canonical_registration != null && homeParish.canonical_registration !== recordedHome.canonical_registration) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        const saved = rejectParishWrite(await client.listSavedParishes());
        savedParishes = Array.isArray(saved.items) ? saved.items : [];
        savedParishes.forEach((item) => rejectParishWrite(item));
        if (recorded.account_subject && saved?.account_subject && saved.account_subject !== recorded.account_subject) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (recorded.account_subject != null && saved?.account_subject != null && saved.account_subject !== recorded.account_subject) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (recordedHome?.account_subject && saved?.account_subject && saved.account_subject !== recordedHome.account_subject) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (recordedHome?.account_subject != null && saved?.account_subject != null && saved.account_subject !== recordedHome.account_subject) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        const listedParish = savedParishes.find((item) => item?.parish_id === selectedParish.parish_id);
        if (selectedParish.public_slug && listedParish?.public_slug && listedParish.public_slug !== selectedParish.public_slug) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.public_slug != null && listedParish?.public_slug != null && listedParish.public_slug !== selectedParish.public_slug) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.display_name && listedParish?.display_name && listedParish.display_name !== selectedParish.display_name) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.display_name != null && listedParish?.display_name != null && listedParish.display_name !== selectedParish.display_name) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.city && listedParish?.city && listedParish.city !== selectedParish.city) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.city != null && listedParish?.city != null && listedParish.city !== selectedParish.city) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.region && listedParish?.region && listedParish.region !== selectedParish.region) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.region != null && listedParish?.region != null && listedParish.region !== selectedParish.region) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.country_code && listedParish?.country_code && listedParish.country_code !== selectedParish.country_code) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.country_code != null && listedParish?.country_code != null && listedParish.country_code !== selectedParish.country_code) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.directory_status && listedParish?.directory_status && listedParish.directory_status !== selectedParish.directory_status) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.directory_status != null && listedParish?.directory_status != null && listedParish.directory_status !== selectedParish.directory_status) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        selectedSavedParish = selectedParish?.parish_id
          ? rejectParishWrite(await client.getSavedParish(selectedParish.parish_id))
          : savedParishes[0] || null;
        if (selectedSavedParish?.grants_staff_access || selectedSavedParish?.canonical_registration) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedSavedParish?.parish_id && selectedSavedParish.parish_id !== selectedParish.parish_id) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedSavedParish?.parish_id != null && selectedParish?.parish_id != null && selectedSavedParish.parish_id !== selectedParish.parish_id) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (recorded.account_subject && selectedSavedParish?.account_subject && selectedSavedParish.account_subject !== recorded.account_subject) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (recorded.account_subject != null && selectedSavedParish?.account_subject != null && selectedSavedParish.account_subject !== recorded.account_subject) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.public_slug && selectedSavedParish?.public_slug && selectedSavedParish.public_slug !== selectedParish.public_slug) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.public_slug != null && selectedSavedParish?.public_slug != null && selectedSavedParish.public_slug !== selectedParish.public_slug) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.display_name && selectedSavedParish?.display_name && selectedSavedParish.display_name !== selectedParish.display_name) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.display_name != null && selectedSavedParish?.display_name != null && selectedSavedParish.display_name !== selectedParish.display_name) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.city && selectedSavedParish?.city && selectedSavedParish.city !== selectedParish.city) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.city != null && selectedSavedParish?.city != null && selectedSavedParish.city !== selectedParish.city) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.region && selectedSavedParish?.region && selectedSavedParish.region !== selectedParish.region) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.region != null && selectedSavedParish?.region != null && selectedSavedParish.region !== selectedParish.region) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.country_code && selectedSavedParish?.country_code && selectedSavedParish.country_code !== selectedParish.country_code) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.country_code != null && selectedSavedParish?.country_code != null && selectedSavedParish.country_code !== selectedParish.country_code) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.directory_status && selectedSavedParish?.directory_status && selectedSavedParish.directory_status !== selectedParish.directory_status) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.directory_status != null && selectedSavedParish?.directory_status != null && selectedSavedParish.directory_status !== selectedParish.directory_status) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (listedParish?.created_at != null && selectedSavedParish?.created_at != null && Number(selectedSavedParish.created_at) !== Number(listedParish.created_at)) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        route = 'saved-parish';
        phase = selectedSavedParish?.parish_id ? 'success' : 'empty';
        status = 'Home parish is a private preference. It is not canonical registration.';
      });
    },
    async openSaved() {
      return run(async () => {
        route = 'saved';
        homeParish = rejectPublicHomeParish(await client.getHomeParish());
        const saved = await client.listSavedParishes();
        savedParishes = Array.isArray(saved.items) ? saved.items : [];
        route = 'saved';
        phase = savedParishes.length || homeParish?.home_parish_id ? 'success' : 'empty';
        status = savedParishes.length
          ? 'Saved parishes are private to this local session.'
          : 'No saved parish yet.';
      });
    },
    async openSavedParish(parishId) {
      return run(async () => {
        route = 'saved-parish';
        const value = parishId == null
          ? String(selectedSavedParish?.parish_id || '').trim()
          : String(parishId || '').trim();
        if (!value) {
          selectedSavedParish = null;
          phase = 'empty';
          status = 'Choose a saved parish first.';
          return;
        }
        selectedSavedParish = await client.getSavedParish(value);
        if (selectedSavedParish.grants_staff_access || selectedSavedParish.canonical_registration) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        route = 'saved-parish';
        phase = selectedSavedParish?.parish_id ? 'success' : 'empty';
        status = selectedSavedParish?.parish_id
          ? 'Saved parish preference. Not canonical registration.'
          : 'Choose a saved parish first.';
      });
    },
    async openHomeParish() {
      return run(async () => {
        route = 'home-parish';
        homeParish = rejectPublicHomeParish(await client.getHomeParish());
        if (homeParish.grants_staff_access || homeParish.canonical_registration) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        route = 'home-parish';
        phase = homeParish?.home_parish_id ? 'success' : 'empty';
        status = homeParish?.home_parish_id
          ? 'Home parish is a private preference. It is not canonical registration.'
          : 'Save a home parish first.';
      });
    },
    async openBudget() {
      return run(async () => {
        const year = parsedBudgetYear();
        route = 'budget';
        budget = await client.getBudget(year);
        if (budget.charged) throw new Error('Offertory app refused a charged budget.');
        if (budget.charged === '') throw new Error('Offertory app refused a charged budget.');
        if (budget.budget_id) {
          budget = rejectCharged(await client.getBudgetRecord(budget.budget_id));
          if (budget.charged) throw new Error('Offertory app refused a charged budget.');
          route = 'budget-record';
          phase = 'success';
          status = 'Uncharged budget. Recorded intents only. Nothing was charged.';
          return;
        }
        phase = 'empty';
        status = year === 2026
          ? 'Annual budget compares recorded intents, not payments. Remaining is planned minus settled 0.00.'
          : `No uncharged budget is recorded for ${year}.`;
      });
    },
    async saveBudget() {
      return run(async () => {
        const year = parsedBudgetYear();
        const annualBudgetCents = parseAmountToCents(budgetText);
        if (annualBudgetCents == null) throw new Error('Enter a budget of at least $1.00.');
        const current = rejectSettledBudget(await client.getBudget(year), {year});
        const posted = rejectSettledBudget(await client.setBudget({
          requestId: newRequestId('ofr'),
          budgetYear: year,
          annualBudgetCents,
          expectedVersion: current.budget_id ? Number(current.version || 0) : 0
        }), {year, annualBudgetCents});
        const listed = rejectSettledBudget(await client.getBudget(year), {year, annualBudgetCents});
        if (posted.budget_id && listed?.budget_id && listed.budget_id !== posted.budget_id) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (posted.budget_id != null && listed?.budget_id != null && listed.budget_id !== posted.budget_id) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (posted.donor_subject && listed?.donor_subject && listed.donor_subject !== posted.donor_subject) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (posted.donor_subject != null && listed?.donor_subject != null && listed.donor_subject !== posted.donor_subject) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (posted.currency_code != null && listed?.currency_code != null && listed.currency_code !== posted.currency_code) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (posted.faith_scope != null && listed?.faith_scope != null && listed.faith_scope !== posted.faith_scope) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (posted.charged != null && listed?.charged != null && listed.charged !== posted.charged) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (posted.version != null && listed?.version != null && Number(listed.version) !== Number(posted.version)) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (posted.daily_set_aside_cents != null && listed?.daily_set_aside_cents != null && Number(listed.daily_set_aside_cents) !== Number(posted.daily_set_aside_cents)) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (posted.recurring_annualized_cents != null && listed?.recurring_annualized_cents != null && Number(listed.recurring_annualized_cents) !== Number(posted.recurring_annualized_cents)) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (posted.recurring_active_plan_count != null && listed?.recurring_active_plan_count != null && Number(listed.recurring_active_plan_count) !== Number(posted.recurring_active_plan_count)) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (posted.one_time_pledged_cents != null && listed?.one_time_pledged_cents != null && Number(listed.one_time_pledged_cents) !== Number(posted.one_time_pledged_cents)) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (posted.one_time_intent_count != null && listed?.one_time_intent_count != null && Number(listed.one_time_intent_count) !== Number(posted.one_time_intent_count)) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (posted.planned_total_cents != null && listed?.planned_total_cents != null && Number(listed.planned_total_cents) !== Number(posted.planned_total_cents)) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (posted.remaining_cents != null && listed?.remaining_cents != null && Number(listed.remaining_cents) !== Number(posted.remaining_cents)) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (posted.over_budget != null && listed?.over_budget != null && listed.over_budget !== posted.over_budget) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (posted.percent_planned != null && listed?.percent_planned != null && Number(listed.percent_planned) !== Number(posted.percent_planned)) {
          throw new Error('Offertory app refused a charged budget.');
        }
        budget = rejectSettledBudget(await client.getBudgetRecord(posted.budget_id || listed.budget_id), {year, annualBudgetCents});
        if (posted.budget_id && budget?.budget_id && budget.budget_id !== posted.budget_id) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (posted.budget_id != null && budget?.budget_id != null && budget.budget_id !== posted.budget_id) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (posted.donor_subject && budget?.donor_subject && budget.donor_subject !== posted.donor_subject) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (posted.donor_subject != null && budget?.donor_subject != null && budget.donor_subject !== posted.donor_subject) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (posted.version != null && budget?.version != null && Number(budget.version) !== Number(posted.version)) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (posted.daily_set_aside_cents != null && budget?.daily_set_aside_cents != null && Number(budget.daily_set_aside_cents) !== Number(posted.daily_set_aside_cents)) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (posted.recurring_annualized_cents != null && budget?.recurring_annualized_cents != null && Number(budget.recurring_annualized_cents) !== Number(posted.recurring_annualized_cents)) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (posted.recurring_active_plan_count != null && budget?.recurring_active_plan_count != null && Number(budget.recurring_active_plan_count) !== Number(posted.recurring_active_plan_count)) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (posted.one_time_pledged_cents != null && budget?.one_time_pledged_cents != null && Number(budget.one_time_pledged_cents) !== Number(posted.one_time_pledged_cents)) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (posted.one_time_intent_count != null && budget?.one_time_intent_count != null && Number(budget.one_time_intent_count) !== Number(posted.one_time_intent_count)) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (posted.planned_total_cents != null && budget?.planned_total_cents != null && Number(budget.planned_total_cents) !== Number(posted.planned_total_cents)) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (posted.remaining_cents != null && budget?.remaining_cents != null && Number(budget.remaining_cents) !== Number(posted.remaining_cents)) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (posted.over_budget != null && budget?.over_budget != null && budget.over_budget !== posted.over_budget) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (posted.percent_planned != null && budget?.percent_planned != null && Number(budget.percent_planned) !== Number(posted.percent_planned)) {
          throw new Error('Offertory app refused a charged budget.');
        }
        route = 'budget-record';
        phase = 'success';
        status = `Budget saved for ${year}. Remaining is planned minus settled 0.00. Nothing was charged.`;
      });
    },
    async saveDailySetAside() {
      return run(async () => {
        const year = parsedBudgetYear();
        const dailySetAsideCents = parseAmountToCents(setAsideText);
        if (dailySetAsideCents == null) throw new Error('Enter a daily set-aside of at least $1.00.');
        const posted = rejectSettledBudget(await client.saveDailySetAside({
          requestId: newRequestId('ofr'),
          budgetYear: year,
          dailySetAsideCents
        }), {year});
        if (posted?.daily_set_aside_cents != null && Number(posted.daily_set_aside_cents) !== dailySetAsideCents) {
          throw new Error('Offertory app refused a charged budget.');
        }
        budget = rejectSettledBudget(await client.getBudgetRecord(posted.budget_id), {year});
        if (posted.budget_id && budget?.budget_id && budget.budget_id !== posted.budget_id) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (posted.budget_id != null && budget?.budget_id != null && budget.budget_id !== posted.budget_id) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (posted.donor_subject && budget?.donor_subject && budget.donor_subject !== posted.donor_subject) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (posted.donor_subject != null && budget?.donor_subject != null && budget.donor_subject !== posted.donor_subject) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (posted.currency_code != null && budget?.currency_code != null && budget.currency_code !== posted.currency_code) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (posted.faith_scope != null && budget?.faith_scope != null && budget.faith_scope !== posted.faith_scope) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (posted.charged != null && budget?.charged != null && budget.charged !== posted.charged) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (posted.version != null && budget?.version != null && Number(budget.version) !== Number(posted.version)) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (posted.recurring_annualized_cents != null && budget?.recurring_annualized_cents != null && Number(budget.recurring_annualized_cents) !== Number(posted.recurring_annualized_cents)) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (posted.recurring_active_plan_count != null && budget?.recurring_active_plan_count != null && Number(budget.recurring_active_plan_count) !== Number(posted.recurring_active_plan_count)) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (posted.one_time_pledged_cents != null && budget?.one_time_pledged_cents != null && Number(budget.one_time_pledged_cents) !== Number(posted.one_time_pledged_cents)) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (posted.one_time_intent_count != null && budget?.one_time_intent_count != null && Number(budget.one_time_intent_count) !== Number(posted.one_time_intent_count)) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (posted.planned_total_cents != null && budget?.planned_total_cents != null && Number(budget.planned_total_cents) !== Number(posted.planned_total_cents)) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (posted.remaining_cents != null && budget?.remaining_cents != null && Number(budget.remaining_cents) !== Number(posted.remaining_cents)) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (posted.over_budget != null && budget?.over_budget != null && budget.over_budget !== posted.over_budget) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (posted.percent_planned != null && budget?.percent_planned != null && Number(budget.percent_planned) !== Number(posted.percent_planned)) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (posted.annual_budget_cents != null && budget?.annual_budget_cents != null && Number(budget.annual_budget_cents) !== Number(posted.annual_budget_cents)) {
          throw new Error('Offertory app refused a charged budget.');
        }
        if (budget?.daily_set_aside_cents != null && Number(budget.daily_set_aside_cents) !== dailySetAsideCents) {
          throw new Error('Offertory app refused a charged budget.');
        }
        route = 'budget-record';
        phase = budget.empty && !budget.budget_id ? 'empty' : 'success';
        status = `Daily set-aside saved for ${year}. Money is not held. Nothing was charged.`;
      });
    },
    async giveFromDailySetAside() {
      return run(async () => {
        requireAllocatableFund();
        const year = parsedBudgetYear();
        const current = rejectSettledBudget(await client.getBudget(year), {year});
        const amountCents = Number(current.daily_set_aside_cents || 0);
        if (!Number.isInteger(amountCents) || amountCents < 100) {
          throw new Error('Save a daily set-aside of at least $1.00 first.');
        }
        route = 'confirmation';
        const created = rejectAnonymousGive(await client.createDonationIntent({
          requestId: newRequestId('ofr'),
          fundId: selectedFundId,
          amountCents
        }), {status: 'INTENT_RECORDED'});
        if (created.amount_cents != null && Number(created.amount_cents) !== amountCents) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedFundId && created.fund_id && created.fund_id !== selectedFundId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedFundId != null && created.fund_id != null && created.fund_id !== selectedFundId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        confirmation = rejectAnonymousGive(await client.getConfirmation(created.donor_reference), {status: 'RECORDED'});
        if (created.donor_reference && confirmation?.donor_reference && confirmation.donor_reference !== created.donor_reference) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donor_reference != null && confirmation?.donor_reference != null && confirmation.donor_reference !== created.donor_reference) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.intent_id && confirmation?.intent_id && confirmation.intent_id !== created.intent_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.intent_id != null && confirmation?.intent_id != null && confirmation.intent_id !== created.intent_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (confirmation?.amount_cents != null && Number(confirmation.amount_cents) !== amountCents) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedFundId && confirmation?.fund_id && confirmation.fund_id !== selectedFundId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedFundId != null && confirmation?.fund_id != null && confirmation.fund_id !== selectedFundId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.parish_id && confirmation?.parish_id && confirmation.parish_id !== created.parish_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.parish_id != null && confirmation?.parish_id != null && confirmation.parish_id !== created.parish_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.confirmation_id && confirmation?.confirmation_id && confirmation.confirmation_id !== created.confirmation_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.confirmation_id != null && confirmation?.confirmation_id != null && confirmation.confirmation_id !== created.confirmation_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.notice && confirmation?.notice && confirmation.notice !== created.notice) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.notice != null && confirmation?.notice != null && confirmation.notice !== created.notice) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.policy_version && confirmation?.policy_version && confirmation.policy_version !== created.policy_version) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.policy_version != null && confirmation?.policy_version != null && confirmation.policy_version !== created.policy_version) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.idempotent != null && confirmation?.idempotent != null && confirmation.idempotent !== created.idempotent) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.fee_cents != null && confirmation?.fee_cents != null && Number(confirmation.fee_cents) !== Number(created.fee_cents)) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.fee_covered != null && confirmation?.fee_covered != null && confirmation.fee_covered !== created.fee_covered) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.gross_cents != null && confirmation?.gross_cents != null && Number(confirmation.gross_cents) !== Number(created.gross_cents)) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.net_cents != null && confirmation?.net_cents != null && Number(confirmation.net_cents) !== Number(created.net_cents)) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.hosted_checkout_pending != null && confirmation?.hosted_checkout_pending != null && confirmation.hosted_checkout_pending !== created.hosted_checkout_pending) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.anonymous_identifier && confirmation?.anonymous_identifier && confirmation.anonymous_identifier !== created.anonymous_identifier) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.anonymous_identifier != null && confirmation?.anonymous_identifier != null && confirmation.anonymous_identifier !== created.anonymous_identifier) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        phase = 'success';
        status = 'Daily set-aside recorded as an uncharged intent. Money is not held.';
      });
    },
    async createRecurringPlan() {
      return run(async () => {
        requireAllocatableFund();
        const amountCents = parseAmountToCents(amountText);
        if (amountCents == null) throw new Error('Enter an amount of at least $1.00.');
        const monthly = {cadence: 'MONTHLY', weekday: null, monthDay: 1};
        const created = rejectPlanSchedule(rejectPlanStatus(await client.createRecurringPlan({
          requestId: newRequestId('ofr'),
          fundId: selectedFundId,
          amountCents,
          cadence: 'MONTHLY',
          startDate: '2026-12-01',
          monthDay: 1
        }), 'ACTIVE'), monthly);
        if (created.amount_cents != null && Number(created.amount_cents) !== amountCents) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.fund_id && created.fund_id !== selectedFundId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.fund_id != null && selectedFundId != null && created.fund_id !== selectedFundId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        const sentStart = '2026-12-01';
        if (created.next_due_date != null && created.next_due_date !== sentStart) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        const listed = rejectPlanList(await client.listRecurringPlans());
        plans = Array.isArray(listed.items) ? listed.items : [created];
        const recordedMonthly = plans.find((item) => item.plan_id === created.plan_id);
        if (!planStatusMatches(recordedMonthly, 'ACTIVE')) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (recordedMonthly) rejectPlanSchedule(recordedMonthly, monthly);
        if (recordedMonthly?.next_due_date != null && recordedMonthly.next_due_date !== sentStart) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (recordedMonthly?.amount_cents != null && Number(recordedMonthly.amount_cents) !== amountCents) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedFundId && recordedMonthly?.fund_id && recordedMonthly.fund_id !== selectedFundId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedFundId != null && recordedMonthly?.fund_id != null && recordedMonthly.fund_id !== selectedFundId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.version != null && recordedMonthly?.version != null && Number(recordedMonthly.version) !== Number(created.version)) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.parish_id && recordedMonthly?.parish_id && recordedMonthly.parish_id !== created.parish_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.parish_id != null && recordedMonthly?.parish_id != null && recordedMonthly.parish_id !== created.parish_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donor_subject && recordedMonthly?.donor_subject && recordedMonthly.donor_subject !== created.donor_subject) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donor_subject != null && recordedMonthly?.donor_subject != null && recordedMonthly.donor_subject !== created.donor_subject) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.effective_from != null && recordedMonthly?.effective_from != null && recordedMonthly.effective_from !== created.effective_from) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.last_payment_status && recordedMonthly?.last_payment_status && recordedMonthly.last_payment_status !== created.last_payment_status) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.last_payment_status != null && recordedMonthly?.last_payment_status != null && recordedMonthly.last_payment_status !== created.last_payment_status) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.content_hash && recordedMonthly?.content_hash && recordedMonthly.content_hash !== created.content_hash) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.content_hash != null && recordedMonthly?.content_hash != null && recordedMonthly.content_hash !== created.content_hash) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.timezone && recordedMonthly?.timezone && recordedMonthly.timezone !== created.timezone) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.timezone != null && recordedMonthly?.timezone != null && recordedMonthly.timezone !== created.timezone) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.policy_version && recordedMonthly?.policy_version && recordedMonthly.policy_version !== created.policy_version) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.policy_version != null && recordedMonthly?.policy_version != null && recordedMonthly.policy_version !== created.policy_version) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.dst_observed != null && recordedMonthly?.dst_observed != null && recordedMonthly.dst_observed !== created.dst_observed) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.month_end_adjusted != null && recordedMonthly?.month_end_adjusted != null && recordedMonthly.month_end_adjusted !== created.month_end_adjusted) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.idempotent != null && recordedMonthly?.idempotent != null && recordedMonthly.idempotent !== created.idempotent) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.currency_code != null && recordedMonthly?.currency_code != null && recordedMonthly.currency_code !== created.currency_code) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.cadence != null && recordedMonthly?.cadence != null && recordedMonthly.cadence !== created.cadence) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.faith_scope != null && recordedMonthly?.faith_scope != null && recordedMonthly.faith_scope !== created.faith_scope) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.charged != null && recordedMonthly?.charged != null && recordedMonthly.charged !== created.charged) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.payment_attempted != null && recordedMonthly?.payment_attempted != null && recordedMonthly.payment_attempted !== created.payment_attempted) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.scheduled_charge_enabled != null && recordedMonthly?.scheduled_charge_enabled != null && recordedMonthly.scheduled_charge_enabled !== created.scheduled_charge_enabled) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.payment_method_attached != null && recordedMonthly?.payment_method_attached != null && recordedMonthly.payment_method_attached !== created.payment_method_attached) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        selectedPlan = rejectPlanSchedule(rejectPlanStatus(await client.getRecurringPlan(created.plan_id), 'ACTIVE'), monthly);
        if (created.plan_id && selectedPlan?.plan_id && selectedPlan.plan_id !== created.plan_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.plan_id != null && selectedPlan?.plan_id != null && selectedPlan.plan_id !== created.plan_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedPlan?.amount_cents != null && Number(selectedPlan.amount_cents) !== amountCents) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedPlan?.fund_id && selectedPlan.fund_id !== selectedFundId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedPlan?.fund_id != null && selectedFundId != null && selectedPlan.fund_id !== selectedFundId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedPlan?.next_due_date != null && selectedPlan.next_due_date !== sentStart) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.version != null && selectedPlan?.version != null && Number(selectedPlan.version) !== Number(created.version)) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.parish_id && selectedPlan?.parish_id && selectedPlan.parish_id !== created.parish_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.parish_id != null && selectedPlan?.parish_id != null && selectedPlan.parish_id !== created.parish_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donor_subject && selectedPlan?.donor_subject && selectedPlan.donor_subject !== created.donor_subject) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donor_subject != null && selectedPlan?.donor_subject != null && selectedPlan.donor_subject !== created.donor_subject) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.effective_from != null && selectedPlan?.effective_from != null && selectedPlan.effective_from !== created.effective_from) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.last_payment_status && selectedPlan?.last_payment_status && selectedPlan.last_payment_status !== created.last_payment_status) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.last_payment_status != null && selectedPlan?.last_payment_status != null && selectedPlan.last_payment_status !== created.last_payment_status) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.content_hash && selectedPlan?.content_hash && selectedPlan.content_hash !== created.content_hash) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.content_hash != null && selectedPlan?.content_hash != null && selectedPlan.content_hash !== created.content_hash) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.timezone && selectedPlan?.timezone && selectedPlan.timezone !== created.timezone) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.timezone != null && selectedPlan?.timezone != null && selectedPlan.timezone !== created.timezone) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.policy_version && selectedPlan?.policy_version && selectedPlan.policy_version !== created.policy_version) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.policy_version != null && selectedPlan?.policy_version != null && selectedPlan.policy_version !== created.policy_version) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.dst_observed != null && selectedPlan?.dst_observed != null && selectedPlan.dst_observed !== created.dst_observed) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.month_end_adjusted != null && selectedPlan?.month_end_adjusted != null && selectedPlan.month_end_adjusted !== created.month_end_adjusted) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.idempotent != null && selectedPlan?.idempotent != null && selectedPlan.idempotent !== created.idempotent) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        route = 'plan';
        phase = 'success';
        status = 'Uncharged recurring plan. Scheduled charge stays disabled.';
      });
    },
    async createWeeklyPlan() {
      return run(async () => {
        requireAllocatableFund();
        const amountCents = parseAmountToCents(amountText);
        if (amountCents == null) throw new Error('Enter an amount of at least $1.00.');
        const weekly = {cadence: 'WEEKLY', weekday: 0, monthDay: null};
        const created = rejectPlanSchedule(rejectPlanStatus(await client.createRecurringPlan({
          requestId: newRequestId('ofr'),
          fundId: selectedFundId,
          amountCents,
          cadence: 'WEEKLY',
          startDate: '2026-12-06',
          weekday: 0
        }), 'ACTIVE'), weekly);
        if (created.amount_cents != null && Number(created.amount_cents) !== amountCents) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.fund_id && created.fund_id !== selectedFundId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.fund_id != null && selectedFundId != null && created.fund_id !== selectedFundId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        const sentStart = '2026-12-06';
        if (created.next_due_date != null && created.next_due_date !== sentStart) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        const listed = rejectPlanList(await client.listRecurringPlans());
        plans = Array.isArray(listed.items) ? listed.items : [created];
        const recordedWeekly = plans.find((item) => item.plan_id === created.plan_id);
        if (!planStatusMatches(recordedWeekly, 'ACTIVE')) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (recordedWeekly) rejectPlanSchedule(recordedWeekly, weekly);
        if (recordedWeekly?.next_due_date != null && recordedWeekly.next_due_date !== sentStart) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (recordedWeekly?.amount_cents != null && Number(recordedWeekly.amount_cents) !== amountCents) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedFundId && recordedWeekly?.fund_id && recordedWeekly.fund_id !== selectedFundId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedFundId != null && recordedWeekly?.fund_id != null && recordedWeekly.fund_id !== selectedFundId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.version != null && recordedWeekly?.version != null && Number(recordedWeekly.version) !== Number(created.version)) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.parish_id && recordedWeekly?.parish_id && recordedWeekly.parish_id !== created.parish_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.parish_id != null && recordedWeekly?.parish_id != null && recordedWeekly.parish_id !== created.parish_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donor_subject && recordedWeekly?.donor_subject && recordedWeekly.donor_subject !== created.donor_subject) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donor_subject != null && recordedWeekly?.donor_subject != null && recordedWeekly.donor_subject !== created.donor_subject) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.effective_from != null && recordedWeekly?.effective_from != null && recordedWeekly.effective_from !== created.effective_from) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.last_payment_status && recordedWeekly?.last_payment_status && recordedWeekly.last_payment_status !== created.last_payment_status) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.last_payment_status != null && recordedWeekly?.last_payment_status != null && recordedWeekly.last_payment_status !== created.last_payment_status) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.content_hash && recordedWeekly?.content_hash && recordedWeekly.content_hash !== created.content_hash) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.content_hash != null && recordedWeekly?.content_hash != null && recordedWeekly.content_hash !== created.content_hash) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.timezone && recordedWeekly?.timezone && recordedWeekly.timezone !== created.timezone) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.timezone != null && recordedWeekly?.timezone != null && recordedWeekly.timezone !== created.timezone) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.policy_version && recordedWeekly?.policy_version && recordedWeekly.policy_version !== created.policy_version) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.policy_version != null && recordedWeekly?.policy_version != null && recordedWeekly.policy_version !== created.policy_version) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.dst_observed != null && recordedWeekly?.dst_observed != null && recordedWeekly.dst_observed !== created.dst_observed) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.month_end_adjusted != null && recordedWeekly?.month_end_adjusted != null && recordedWeekly.month_end_adjusted !== created.month_end_adjusted) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.idempotent != null && recordedWeekly?.idempotent != null && recordedWeekly.idempotent !== created.idempotent) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.currency_code != null && recordedWeekly?.currency_code != null && recordedWeekly.currency_code !== created.currency_code) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.cadence != null && recordedWeekly?.cadence != null && recordedWeekly.cadence !== created.cadence) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.faith_scope != null && recordedWeekly?.faith_scope != null && recordedWeekly.faith_scope !== created.faith_scope) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.charged != null && recordedWeekly?.charged != null && recordedWeekly.charged !== created.charged) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.payment_attempted != null && recordedWeekly?.payment_attempted != null && recordedWeekly.payment_attempted !== created.payment_attempted) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.scheduled_charge_enabled != null && recordedWeekly?.scheduled_charge_enabled != null && recordedWeekly.scheduled_charge_enabled !== created.scheduled_charge_enabled) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.payment_method_attached != null && recordedWeekly?.payment_method_attached != null && recordedWeekly.payment_method_attached !== created.payment_method_attached) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        selectedPlan = rejectPlanSchedule(rejectPlanStatus(await client.getRecurringPlan(created.plan_id), 'ACTIVE'), weekly);
        if (created.plan_id && selectedPlan?.plan_id && selectedPlan.plan_id !== created.plan_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.plan_id != null && selectedPlan?.plan_id != null && selectedPlan.plan_id !== created.plan_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedPlan?.amount_cents != null && Number(selectedPlan.amount_cents) !== amountCents) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedPlan?.fund_id && selectedPlan.fund_id !== selectedFundId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedPlan?.fund_id != null && selectedFundId != null && selectedPlan.fund_id !== selectedFundId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedPlan?.next_due_date != null && selectedPlan.next_due_date !== sentStart) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.version != null && selectedPlan?.version != null && Number(selectedPlan.version) !== Number(created.version)) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.parish_id && selectedPlan?.parish_id && selectedPlan.parish_id !== created.parish_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.parish_id != null && selectedPlan?.parish_id != null && selectedPlan.parish_id !== created.parish_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donor_subject && selectedPlan?.donor_subject && selectedPlan.donor_subject !== created.donor_subject) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donor_subject != null && selectedPlan?.donor_subject != null && selectedPlan.donor_subject !== created.donor_subject) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.effective_from != null && selectedPlan?.effective_from != null && selectedPlan.effective_from !== created.effective_from) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.last_payment_status && selectedPlan?.last_payment_status && selectedPlan.last_payment_status !== created.last_payment_status) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.last_payment_status != null && selectedPlan?.last_payment_status != null && selectedPlan.last_payment_status !== created.last_payment_status) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.content_hash && selectedPlan?.content_hash && selectedPlan.content_hash !== created.content_hash) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.content_hash != null && selectedPlan?.content_hash != null && selectedPlan.content_hash !== created.content_hash) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.timezone && selectedPlan?.timezone && selectedPlan.timezone !== created.timezone) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.timezone != null && selectedPlan?.timezone != null && selectedPlan.timezone !== created.timezone) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.policy_version && selectedPlan?.policy_version && selectedPlan.policy_version !== created.policy_version) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.policy_version != null && selectedPlan?.policy_version != null && selectedPlan.policy_version !== created.policy_version) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.dst_observed != null && selectedPlan?.dst_observed != null && selectedPlan.dst_observed !== created.dst_observed) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.month_end_adjusted != null && selectedPlan?.month_end_adjusted != null && selectedPlan.month_end_adjusted !== created.month_end_adjusted) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.idempotent != null && selectedPlan?.idempotent != null && selectedPlan.idempotent !== created.idempotent) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        route = 'plan';
        phase = 'success';
        status = 'Uncharged weekly plan. Scheduled charge stays disabled.';
      });
    },
    async createDailyPlan() {
      return run(async () => {
        requireAllocatableFund();
        const amountCents = parseAmountToCents(amountText);
        if (amountCents == null) throw new Error('Enter an amount of at least $1.00.');
        const daily = {cadence: 'DAILY', weekday: null, monthDay: null};
        const created = rejectPlanSchedule(rejectPlanStatus(await client.createRecurringPlan({
          requestId: newRequestId('ofr'),
          fundId: selectedFundId,
          amountCents,
          cadence: 'DAILY',
          startDate: '2026-12-08'
        }), 'ACTIVE'), daily);
        if (created.amount_cents != null && Number(created.amount_cents) !== amountCents) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.fund_id && created.fund_id !== selectedFundId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.fund_id != null && selectedFundId != null && created.fund_id !== selectedFundId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        const sentStart = '2026-12-08';
        if (created.next_due_date != null && created.next_due_date !== sentStart) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        const listed = rejectPlanList(await client.listRecurringPlans());
        plans = Array.isArray(listed.items) ? listed.items : [created];
        const recordedDaily = plans.find((item) => item.plan_id === created.plan_id);
        if (!planStatusMatches(recordedDaily, 'ACTIVE')) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (recordedDaily) rejectPlanSchedule(recordedDaily, daily);
        if (recordedDaily?.next_due_date != null && recordedDaily.next_due_date !== sentStart) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (recordedDaily?.amount_cents != null && Number(recordedDaily.amount_cents) !== amountCents) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedFundId && recordedDaily?.fund_id && recordedDaily.fund_id !== selectedFundId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedFundId != null && recordedDaily?.fund_id != null && recordedDaily.fund_id !== selectedFundId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.version != null && recordedDaily?.version != null && Number(recordedDaily.version) !== Number(created.version)) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.parish_id && recordedDaily?.parish_id && recordedDaily.parish_id !== created.parish_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.parish_id != null && recordedDaily?.parish_id != null && recordedDaily.parish_id !== created.parish_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donor_subject && recordedDaily?.donor_subject && recordedDaily.donor_subject !== created.donor_subject) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donor_subject != null && recordedDaily?.donor_subject != null && recordedDaily.donor_subject !== created.donor_subject) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.effective_from != null && recordedDaily?.effective_from != null && recordedDaily.effective_from !== created.effective_from) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.last_payment_status && recordedDaily?.last_payment_status && recordedDaily.last_payment_status !== created.last_payment_status) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.last_payment_status != null && recordedDaily?.last_payment_status != null && recordedDaily.last_payment_status !== created.last_payment_status) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.content_hash && recordedDaily?.content_hash && recordedDaily.content_hash !== created.content_hash) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.content_hash != null && recordedDaily?.content_hash != null && recordedDaily.content_hash !== created.content_hash) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.timezone && recordedDaily?.timezone && recordedDaily.timezone !== created.timezone) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.timezone != null && recordedDaily?.timezone != null && recordedDaily.timezone !== created.timezone) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.policy_version && recordedDaily?.policy_version && recordedDaily.policy_version !== created.policy_version) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.policy_version != null && recordedDaily?.policy_version != null && recordedDaily.policy_version !== created.policy_version) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.dst_observed != null && recordedDaily?.dst_observed != null && recordedDaily.dst_observed !== created.dst_observed) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.month_end_adjusted != null && recordedDaily?.month_end_adjusted != null && recordedDaily.month_end_adjusted !== created.month_end_adjusted) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.idempotent != null && recordedDaily?.idempotent != null && recordedDaily.idempotent !== created.idempotent) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.currency_code != null && recordedDaily?.currency_code != null && recordedDaily.currency_code !== created.currency_code) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.cadence != null && recordedDaily?.cadence != null && recordedDaily.cadence !== created.cadence) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.faith_scope != null && recordedDaily?.faith_scope != null && recordedDaily.faith_scope !== created.faith_scope) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.charged != null && recordedDaily?.charged != null && recordedDaily.charged !== created.charged) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.payment_attempted != null && recordedDaily?.payment_attempted != null && recordedDaily.payment_attempted !== created.payment_attempted) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.scheduled_charge_enabled != null && recordedDaily?.scheduled_charge_enabled != null && recordedDaily.scheduled_charge_enabled !== created.scheduled_charge_enabled) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.payment_method_attached != null && recordedDaily?.payment_method_attached != null && recordedDaily.payment_method_attached !== created.payment_method_attached) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        selectedPlan = rejectPlanSchedule(rejectPlanStatus(await client.getRecurringPlan(created.plan_id), 'ACTIVE'), daily);
        if (created.plan_id && selectedPlan?.plan_id && selectedPlan.plan_id !== created.plan_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.plan_id != null && selectedPlan?.plan_id != null && selectedPlan.plan_id !== created.plan_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedPlan?.amount_cents != null && Number(selectedPlan.amount_cents) !== amountCents) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedPlan?.fund_id && selectedPlan.fund_id !== selectedFundId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedPlan?.fund_id != null && selectedFundId != null && selectedPlan.fund_id !== selectedFundId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedPlan?.next_due_date != null && selectedPlan.next_due_date !== sentStart) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.version != null && selectedPlan?.version != null && Number(selectedPlan.version) !== Number(created.version)) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.parish_id && selectedPlan?.parish_id && selectedPlan.parish_id !== created.parish_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.parish_id != null && selectedPlan?.parish_id != null && selectedPlan.parish_id !== created.parish_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donor_subject && selectedPlan?.donor_subject && selectedPlan.donor_subject !== created.donor_subject) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donor_subject != null && selectedPlan?.donor_subject != null && selectedPlan.donor_subject !== created.donor_subject) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.effective_from != null && selectedPlan?.effective_from != null && selectedPlan.effective_from !== created.effective_from) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.last_payment_status && selectedPlan?.last_payment_status && selectedPlan.last_payment_status !== created.last_payment_status) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.last_payment_status != null && selectedPlan?.last_payment_status != null && selectedPlan.last_payment_status !== created.last_payment_status) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.content_hash && selectedPlan?.content_hash && selectedPlan.content_hash !== created.content_hash) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.content_hash != null && selectedPlan?.content_hash != null && selectedPlan.content_hash !== created.content_hash) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.timezone && selectedPlan?.timezone && selectedPlan.timezone !== created.timezone) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.timezone != null && selectedPlan?.timezone != null && selectedPlan.timezone !== created.timezone) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.policy_version && selectedPlan?.policy_version && selectedPlan.policy_version !== created.policy_version) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.policy_version != null && selectedPlan?.policy_version != null && selectedPlan.policy_version !== created.policy_version) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.dst_observed != null && selectedPlan?.dst_observed != null && selectedPlan.dst_observed !== created.dst_observed) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.month_end_adjusted != null && selectedPlan?.month_end_adjusted != null && selectedPlan.month_end_adjusted !== created.month_end_adjusted) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.idempotent != null && selectedPlan?.idempotent != null && selectedPlan.idempotent !== created.idempotent) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        route = 'plan';
        phase = 'success';
        status = 'Uncharged daily plan. Scheduled charge stays disabled.';
      });
    },
    async openBudgetYear(year = parsedBudgetYear()) {
      budgetYearText = String(year);
      return run(async () => {
        const resolved = parsedBudgetYear();
        route = 'budget';
        budget = await client.getBudget(resolved);
        if (budget.charged) throw new Error('Offertory app refused a charged budget.');
        if (budget.charged === '') throw new Error('Offertory app refused a charged budget.');
        if (budget.budget_id) {
          budget = rejectCharged(await client.getBudgetRecord(budget.budget_id));
          if (budget.charged) throw new Error('Offertory app refused a charged budget.');
          route = 'budget-record';
          phase = 'success';
          status = 'Uncharged budget. Recorded intents only. Nothing was charged.';
          return;
        }
        phase = 'empty';
        status = resolved === 2026
          ? 'Annual budget compares recorded intents, not payments.'
          : `No uncharged budget is recorded for ${resolved}.`;
      });
    },
    async openBudgetRecord(budgetId) {
      return run(async () => {
        route = 'budget-record';
        const value = budgetId == null
          ? String(budget?.budget_id || '').trim()
          : String(budgetId || '').trim();
        if (!value) {
          budget = {empty: true, charged: false};
          phase = 'empty';
          status = 'Choose an uncharged budget first.';
          return;
        }
        budget = rejectCharged(await client.getBudgetRecord(value));
        if (budget.charged) throw new Error('Offertory app refused a charged budget.');
        budgetYearText = String(budget.budget_year || budgetYearText);
        route = 'budget-record';
        phase = budget?.budget_id ? 'success' : 'empty';
        status = budget?.budget_id
          ? 'Uncharged budget. Recorded intents only. Nothing was charged.'
          : 'Choose an uncharged budget first.';
      });
    },
    async openPlans() {
      return run(async () => {
        route = 'plans';
        selectedPlan = null;
        const listed = await client.listRecurringPlans();
        plans = Array.isArray(listed.items) ? listed.items : [];
        if (plans.some((plan) => plan.last_payment_status === '')) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        phase = plans.length ? 'success' : 'empty';
        status = plans.length
          ? plans.some((plan) => plan.last_payment_status === 'FAILED')
            ? 'Recorded plans only. Failed payments are shown and nothing extra is charged.'
            : 'Recorded plans only. No scheduled charge is enabled.'
          : 'No uncharged recurring plan yet.';
      });
    },
    async openPlan(planId) {
      return run(async () => {
        const value = planId == null
          ? String(selectedPlan?.plan_id || '').trim()
          : String(planId || '').trim();
        route = 'plan';
        if (!value) {
          selectedPlan = null;
          phase = 'empty';
          status = 'Choose a recorded plan first.';
          return;
        }
        selectedPlan = rejectCharged(await client.getRecurringPlan(value));
        route = 'plan';
        phase = selectedPlan?.plan_id ? 'success' : 'empty';
        status = selectedPlan?.plan_id
          ? `${selectedPlan.cadence} plan. Scheduled charge stays disabled. Nothing was charged.`
          : 'Choose a recorded plan first.';
      });
    },
    async reloadPlan(planId) {
      return run(async () => {
        const value = String(planId || selectedPlan?.plan_id || '').trim();
        route = 'plan';
        if (!value) {
          selectedPlan = null;
          phase = 'empty';
          status = 'Choose a recorded plan first.';
          return;
        }
        selectedPlan = rejectCharged(await client.getRecurringPlan(value));
        route = 'plan';
        phase = selectedPlan?.plan_id ? 'success' : 'empty';
        status = selectedPlan?.plan_id
          ? `${selectedPlan.cadence} plan. Scheduled charge stays disabled. Nothing was charged.`
          : 'Choose a recorded plan first.';
      });
    },
    async reloadConfirmation() {
      return this.openConfirmation(confirmation?.donor_reference);
    },
    async openStatement(reference) {
      return run(async () => {
        route = 'statement';
        const value = reference == null
          ? String(confirmation?.donor_reference || statement?.donor_reference || intents[0]?.donor_reference || '').trim()
          : String(reference || '').trim();
        if (!value) {
          statement = null;
          phase = 'empty';
          status = 'Record a give-intent to see this statement.';
          return;
        }
        statement = rejectCharged(await client.getStatement(value, 2026));
        if (statement.is_payment_receipt || statement.is_tax_substantiation) {
          throw new Error('Offertory app refused a payment receipt or tax substantiation.');
        }
        if (statement.is_payment_receipt === '') {
          throw new Error('Offertory app refused a payment receipt or tax substantiation.');
        }
        if (statement.is_tax_substantiation === '') {
          throw new Error('Offertory app refused a payment receipt or tax substantiation.');
        }
        if (statement.donor_reference && statement.donor_reference !== value) {
          throw new Error('Offertory app refused a payment receipt or tax substantiation.');
        }
        if (statement.donor_reference != null && statement.donor_reference !== value) {
          throw new Error('Offertory app refused a payment receipt or tax substantiation.');
        }
        route = 'statement';
        phase = statement.empty || !statement.intent_count ? 'empty' : 'success';
        status = statement.disclaimer || 'Recorded intents only. Not a payment receipt.';
      });
    },
    async downloadStatement(reference) {
      return run(async () => {
        route = 'statement';
        const value = reference == null
          ? String(confirmation?.donor_reference || statement?.donor_reference || intents[0]?.donor_reference || '').trim()
          : String(reference || '').trim();
        if (!value) throw new Error('Record a give-intent to see this statement.');
        statement = rejectCharged(await client.downloadStatement({
          requestId: newRequestId('ofr'),
          reference: value,
          year: 2026
        }));
        if (statement.downloaded === false || statement.is_payment_receipt || statement.is_tax_substantiation || statement.live_email) {
          throw new Error('Offertory app refused a payment receipt or tax substantiation.');
        }
        if (statement.is_payment_receipt === '') {
          throw new Error('Offertory app refused a payment receipt or tax substantiation.');
        }
        if (statement.is_tax_substantiation === '') {
          throw new Error('Offertory app refused a payment receipt or tax substantiation.');
        }
        if (statement.downloaded === '') {
          throw new Error('Offertory app refused a payment receipt or tax substantiation.');
        }
        if (statement.donor_reference && statement.donor_reference !== value) {
          throw new Error('Offertory app refused a payment receipt or tax substantiation.');
        }
        if (statement.donor_reference != null && statement.donor_reference !== value) {
          throw new Error('Offertory app refused a payment receipt or tax substantiation.');
        }
        route = 'statement';
        phase = statement.empty || !statement.intent_count ? 'empty' : 'success';
        status = 'Private statement downloaded on this phone. Not a tax claim. No live email.';
      });
    },
    async clearHomeParish() {
      return run(async () => {
        const cleared = await client.clearHomeParish({requestId: newRequestId('ofr')});
        homeParish = rejectPublicHomeParish(await client.getHomeParish());
        if (cleared?.account_subject && homeParish?.account_subject && homeParish.account_subject !== cleared.account_subject) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (cleared?.account_subject != null && homeParish?.account_subject != null && homeParish.account_subject !== cleared.account_subject) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (cleared?.grants_staff_access != null && homeParish?.grants_staff_access != null && homeParish.grants_staff_access !== cleared.grants_staff_access) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (cleared?.canonical_registration != null && homeParish?.canonical_registration != null && homeParish.canonical_registration !== cleared.canonical_registration) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (cleared?.privacy_visibility && homeParish?.privacy_visibility && homeParish.privacy_visibility !== cleared.privacy_visibility) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (cleared?.privacy_visibility != null && homeParish?.privacy_visibility != null && homeParish.privacy_visibility !== cleared.privacy_visibility) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        const saved = await client.listSavedParishes();
        if (cleared?.account_subject && saved?.account_subject && saved.account_subject !== cleared.account_subject) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (cleared?.account_subject != null && saved?.account_subject != null && saved.account_subject !== cleared.account_subject) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (cleared?.grants_staff_access != null && saved?.grants_staff_access != null && saved.grants_staff_access !== cleared.grants_staff_access) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        savedParishes = Array.isArray(saved.items) ? saved.items : [];
        route = 'saved';
        phase = savedParishes.length ? 'success' : 'empty';
        status = 'Home parish cleared. This is not canonical registration.';
      });
    },
    async removeSavedParish(parishId) {
      return run(async () => {
        const removed = await client.removeSavedParish({
          requestId: newRequestId('ofr'),
          parishId
        });
        homeParish = rejectPublicHomeParish(await client.getHomeParish());
        if (removed?.account_subject && homeParish?.account_subject && homeParish.account_subject !== removed.account_subject) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (removed?.account_subject != null && homeParish?.account_subject != null && homeParish.account_subject !== removed.account_subject) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (removed?.cleared_home === true && homeParish?.home_parish_id) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (removed?.cleared_home === false && removed?.parish_id && homeParish?.home_parish_id === removed.parish_id) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (removed?.cleared_home === '' && removed?.parish_id && homeParish?.home_parish_id === removed.parish_id) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (removed?.grants_staff_access != null && homeParish?.grants_staff_access != null && homeParish.grants_staff_access !== removed.grants_staff_access) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (removed?.canonical_registration != null && homeParish?.canonical_registration != null && homeParish.canonical_registration !== removed.canonical_registration) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        const saved = await client.listSavedParishes();
        if (removed?.account_subject && saved?.account_subject && saved.account_subject !== removed.account_subject) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (removed?.account_subject != null && saved?.account_subject != null && saved.account_subject !== removed.account_subject) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (removed?.grants_staff_access != null && saved?.grants_staff_access != null && saved.grants_staff_access !== removed.grants_staff_access) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        savedParishes = Array.isArray(saved.items) ? saved.items : [];
        if (removed?.parish_id && savedParishes.some((item) => item?.parish_id === removed.parish_id)) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        selectedSavedParish = savedParishes.find((item) => item.parish_id === parishId) || null;
        route = 'saved';
        phase = savedParishes.length || homeParish?.home_parish_id ? 'success' : 'empty';
        status = 'Saved parish removed.';
      });
    },
    async pausePlan(planId, expectedVersion) {
      return run(async () => {
        const paused = rejectPlanAction(rejectPlanStatus(await client.changeRecurringPlan({
          requestId: newRequestId('ofr'),
          planId,
          expectedVersion,
          action: 'PAUSE'
        }), 'PAUSED'), 'PAUSE');
        if (planId && paused?.plan_id && paused.plan_id !== planId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (planId != null && paused?.plan_id != null && paused.plan_id !== planId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        await refreshPlanList(planId, 'Plan paused. Scheduled charge stays disabled.', 'PAUSED', {
          amountCents: paused.amount_cents,
          weekday: paused.weekday,
          monthDay: paused.month_day,
          effectiveFrom: paused.effective_from,
          lastPaymentStatus: paused.last_payment_status,
          version: paused.version,
          parishId: paused.parish_id,
          donorSubject: paused.donor_subject,
          fundId: paused.fund_id,
          cadence: paused.cadence,
          nextDueDate: paused.next_due_date,
          planStatus: paused.status,
          contentHash: paused.content_hash,
          timezone: paused.timezone,
          policyVersion: paused.policy_version,
          dstObserved: paused.dst_observed,
          monthEndAdjusted: paused.month_end_adjusted,
          idempotent: paused.idempotent,
          action: paused.action,
          currencyCode: paused.currency_code,
          faithScope: paused.faith_scope,
          charged: paused.charged,
          paymentAttempted: paused.payment_attempted,
          scheduledChargeEnabled: paused.scheduled_charge_enabled,
          paymentMethodAttached: paused.payment_method_attached,
          cadenceExact: paused.cadence,
          parishExact: paused.parish_id,
          donorExact: paused.donor_subject,
          fundExact: paused.fund_id,
          nextDueExact: paused.next_due_date,
          statusExact: paused.status
        });
      });
    },
    async resumePlan(planId, expectedVersion, effectiveFrom = '2026-12-15') {
      return run(async () => {
        const resumed = rejectPlanAction(rejectPlanStatus(await client.changeRecurringPlan({
          requestId: newRequestId('ofr'),
          planId,
          expectedVersion,
          action: 'RESUME',
          effectiveFrom
        }), 'ACTIVE'), 'RESUME');
        if (planId && resumed?.plan_id && resumed.plan_id !== planId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (planId != null && resumed?.plan_id != null && resumed.plan_id !== planId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (resumed?.effective_from != null && resumed.effective_from !== effectiveFrom) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        await refreshPlanList(planId, 'Plan resumed. Scheduled charge stays disabled.', 'ACTIVE', {effectiveFrom, amountCents: resumed.amount_cents, weekday: resumed.weekday, monthDay: resumed.month_day, lastPaymentStatus: resumed.last_payment_status, version: resumed.version, parishId: resumed.parish_id, donorSubject: resumed.donor_subject, fundId: resumed.fund_id, cadence: resumed.cadence, nextDueDate: resumed.next_due_date, planStatus: resumed.status, contentHash: resumed.content_hash, timezone: resumed.timezone, policyVersion: resumed.policy_version, dstObserved: resumed.dst_observed, monthEndAdjusted: resumed.month_end_adjusted, idempotent: resumed.idempotent, action: resumed.action, currencyCode: resumed.currency_code, faithScope: resumed.faith_scope, charged: resumed.charged, paymentAttempted: resumed.payment_attempted, scheduledChargeEnabled: resumed.scheduled_charge_enabled, paymentMethodAttached: resumed.payment_method_attached, cadenceExact: resumed.cadence, parishExact: resumed.parish_id, donorExact: resumed.donor_subject, fundExact: resumed.fund_id, nextDueExact: resumed.next_due_date, statusExact: resumed.status});
      });
    },
    async recordFailedPayment(planId) {
      return run(async () => {
        const value = planId == null
          ? String(selectedPlan?.plan_id || '').trim()
          : String(planId || '').trim();
        if (!value) throw new Error('Choose a recorded plan first.');
        const recorded = rejectPlanStatus(await client.recordFailedPayment({
          requestId: newRequestId('ofr'),
          planId: value
        }), 'OPEN');
        if (recorded?.last_payment_status && recorded.last_payment_status !== 'FAILED') {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (recorded?.last_payment_status != null && recorded.last_payment_status !== 'FAILED') {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (recorded?.plan_id && recorded.plan_id !== value) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (recorded?.plan_id != null && recorded.plan_id !== value) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        await refreshPlanList(value, 'Last provider payment failed. Nothing extra was charged.', 'OPEN', {
          lastPaymentStatus: 'FAILED',
          amountCents: recorded.amount_cents,
          weekday: recorded.weekday,
          monthDay: recorded.month_day,
          effectiveFrom: recorded.effective_from,
          version: recorded.version,
          parishId: recorded.parish_id,
          donorSubject: recorded.donor_subject,
          fundId: recorded.fund_id,
          cadence: recorded.cadence,
          nextDueDate: recorded.next_due_date,
          planStatus: recorded.status,
          contentHash: recorded.content_hash,
          timezone: recorded.timezone,
          policyVersion: recorded.policy_version,
          dstObserved: recorded.dst_observed,
          monthEndAdjusted: recorded.month_end_adjusted,
          idempotent: recorded.idempotent,
          currencyCode: recorded.currency_code,
          faithScope: recorded.faith_scope,
          charged: recorded.charged,
          paymentAttempted: recorded.payment_attempted,
          scheduledChargeEnabled: recorded.scheduled_charge_enabled,
          paymentMethodAttached: recorded.payment_method_attached,
          cadenceExact: recorded.cadence,
          parishExact: recorded.parish_id,
          donorExact: recorded.donor_subject,
          fundExact: recorded.fund_id,
          nextDueExact: recorded.next_due_date,
          statusExact: recorded.status
        });
        if (selectedPlan?.last_payment_status && selectedPlan.last_payment_status !== 'FAILED') {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedPlan?.last_payment_status != null && selectedPlan.last_payment_status !== 'FAILED') {
          throw new Error('Offertory app refused a charged or emailed response');
        }
      });
    },
    async changePlanAmount(planId, expectedVersion, amountCents) {
      return run(async () => {
        const changed = rejectPlanAction(rejectPlanStatus(await client.changeRecurringPlan({
          requestId: newRequestId('ofr'),
          planId,
          expectedVersion,
          action: 'CHANGE_AMOUNT',
          amountCents
        }), 'OPEN'), 'CHANGE_AMOUNT');
        if (planId && changed?.plan_id && changed.plan_id !== planId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (planId != null && changed?.plan_id != null && changed.plan_id !== planId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (changed?.amount_cents != null && Number(changed.amount_cents) !== amountCents) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        await refreshPlanList(planId, 'Plan amount changed. Nothing was charged.', 'OPEN', {amountCents, version: changed.version, parishId: changed.parish_id, donorSubject: changed.donor_subject, fundId: changed.fund_id, cadence: changed.cadence, nextDueDate: changed.next_due_date, weekday: changed.weekday, monthDay: changed.month_day, planStatus: changed.status, effectiveFrom: changed.effective_from, lastPaymentStatus: changed.last_payment_status, contentHash: changed.content_hash, timezone: changed.timezone, policyVersion: changed.policy_version, dstObserved: changed.dst_observed, monthEndAdjusted: changed.month_end_adjusted, idempotent: changed.idempotent, action: changed.action, currencyCode: changed.currency_code, faithScope: changed.faith_scope, charged: changed.charged, paymentAttempted: changed.payment_attempted, scheduledChargeEnabled: changed.scheduled_charge_enabled, paymentMethodAttached: changed.payment_method_attached, cadenceExact: changed.cadence, parishExact: changed.parish_id, donorExact: changed.donor_subject, fundExact: changed.fund_id, nextDueExact: changed.next_due_date, statusExact: changed.status});
      });
    },
    async changeFirstPlanAmount() {
      return run(async () => {
        const plan = selectedPlan?.status === 'ACTIVE' ? selectedPlan : plans.find((item) => item.status === 'ACTIVE');
        if (!plan) throw new Error('No active plan.');
        const amountCents = parseAmountToCents(amountText);
        if (amountCents == null) throw new Error('Enter an amount of at least $1.00.');
        const changed = rejectPlanAction(rejectPlanStatus(await client.changeRecurringPlan({
          requestId: newRequestId('ofr'),
          planId: plan.plan_id,
          expectedVersion: plan.version,
          action: 'CHANGE_AMOUNT',
          amountCents
        }), 'OPEN'), 'CHANGE_AMOUNT');
        if (plan.plan_id && changed?.plan_id && changed.plan_id !== plan.plan_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (plan.plan_id != null && changed?.plan_id != null && changed.plan_id !== plan.plan_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (changed?.amount_cents != null && Number(changed.amount_cents) !== amountCents) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        await refreshPlanList(plan.plan_id, 'Plan amount changed. Nothing was charged.', 'OPEN', {amountCents, version: changed.version, parishId: changed.parish_id, donorSubject: changed.donor_subject, fundId: changed.fund_id, cadence: changed.cadence, nextDueDate: changed.next_due_date, weekday: changed.weekday, monthDay: changed.month_day, planStatus: changed.status, effectiveFrom: changed.effective_from, lastPaymentStatus: changed.last_payment_status, contentHash: changed.content_hash, timezone: changed.timezone, policyVersion: changed.policy_version, dstObserved: changed.dst_observed, monthEndAdjusted: changed.month_end_adjusted, idempotent: changed.idempotent, action: changed.action, currencyCode: changed.currency_code, faithScope: changed.faith_scope, charged: changed.charged, paymentAttempted: changed.payment_attempted, scheduledChargeEnabled: changed.scheduled_charge_enabled, paymentMethodAttached: changed.payment_method_attached, cadenceExact: changed.cadence, parishExact: changed.parish_id, donorExact: changed.donor_subject, fundExact: changed.fund_id, nextDueExact: changed.next_due_date, statusExact: changed.status});
      });
    },
    async changePlanSchedule(planId, expectedVersion, monthDay, effectiveFrom = '2026-12-15') {
      return run(async () => {
        const changed = rejectPlanAction(rejectPlanStatus(await client.changeRecurringPlan({
          requestId: newRequestId('ofr'),
          planId,
          expectedVersion,
          action: 'CHANGE_SCHEDULE',
          monthDay,
          effectiveFrom
        }), 'OPEN'), 'CHANGE_SCHEDULE');
        if (planId && changed?.plan_id && changed.plan_id !== planId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (planId != null && changed?.plan_id != null && changed.plan_id !== planId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (changed?.month_day != null && changed.month_day !== monthDay) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (changed?.effective_from != null && changed.effective_from !== effectiveFrom) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        await refreshPlanList(planId, 'Plan schedule changed. Nothing was charged.', 'OPEN', {monthDay, effectiveFrom, version: changed.version, parishId: changed.parish_id, donorSubject: changed.donor_subject, fundId: changed.fund_id, cadence: changed.cadence, nextDueDate: changed.next_due_date, weekday: changed.weekday, planStatus: changed.status, amountCents: changed.amount_cents, lastPaymentStatus: changed.last_payment_status, contentHash: changed.content_hash, timezone: changed.timezone, policyVersion: changed.policy_version, dstObserved: changed.dst_observed, monthEndAdjusted: changed.month_end_adjusted, idempotent: changed.idempotent, action: changed.action, currencyCode: changed.currency_code, faithScope: changed.faith_scope, charged: changed.charged, paymentAttempted: changed.payment_attempted, scheduledChargeEnabled: changed.scheduled_charge_enabled, paymentMethodAttached: changed.payment_method_attached, cadenceExact: changed.cadence, parishExact: changed.parish_id, donorExact: changed.donor_subject, fundExact: changed.fund_id, nextDueExact: changed.next_due_date, statusExact: changed.status});
      });
    },
    async changePlanWeekday(planId, expectedVersion, weekday, effectiveFrom = '2026-12-15') {
      return run(async () => {
        const changed = rejectPlanAction(rejectPlanStatus(await client.changeRecurringPlan({
          requestId: newRequestId('ofr'),
          planId,
          expectedVersion,
          action: 'CHANGE_SCHEDULE',
          weekday,
          effectiveFrom
        }), 'OPEN'), 'CHANGE_SCHEDULE');
        if (planId && changed?.plan_id && changed.plan_id !== planId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (planId != null && changed?.plan_id != null && changed.plan_id !== planId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (changed?.weekday != null && changed.weekday !== weekday) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (changed?.effective_from != null && changed.effective_from !== effectiveFrom) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        await refreshPlanList(planId, 'Weekly plan weekday changed. Nothing was charged.', 'OPEN', {weekday, effectiveFrom, version: changed.version, parishId: changed.parish_id, donorSubject: changed.donor_subject, fundId: changed.fund_id, cadence: changed.cadence, nextDueDate: changed.next_due_date, planStatus: changed.status, amountCents: changed.amount_cents, monthDay: changed.month_day, lastPaymentStatus: changed.last_payment_status, contentHash: changed.content_hash, timezone: changed.timezone, policyVersion: changed.policy_version, dstObserved: changed.dst_observed, monthEndAdjusted: changed.month_end_adjusted, idempotent: changed.idempotent, action: changed.action, currencyCode: changed.currency_code, faithScope: changed.faith_scope, charged: changed.charged, paymentAttempted: changed.payment_attempted, scheduledChargeEnabled: changed.scheduled_charge_enabled, paymentMethodAttached: changed.payment_method_attached, cadenceExact: changed.cadence, parishExact: changed.parish_id, donorExact: changed.donor_subject, fundExact: changed.fund_id, nextDueExact: changed.next_due_date, statusExact: changed.status});
      });
    },
    async cancelPlan(planId, expectedVersion) {
      return run(async () => {
        const cancelled = rejectPlanAction(rejectPlanStatus(await client.changeRecurringPlan({
          requestId: newRequestId('ofr'),
          planId,
          expectedVersion,
          action: 'CANCEL'
        }), 'CANCELLED'), 'CANCEL');
        if (planId && cancelled?.plan_id && cancelled.plan_id !== planId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (planId != null && cancelled?.plan_id != null && cancelled.plan_id !== planId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        await refreshPlanList(planId, 'Plan cancelled. Nothing was charged.', 'CANCELLED', {
          amountCents: cancelled.amount_cents,
          weekday: cancelled.weekday,
          monthDay: cancelled.month_day,
          effectiveFrom: cancelled.effective_from,
          lastPaymentStatus: cancelled.last_payment_status,
          version: cancelled.version,
          parishId: cancelled.parish_id,
          donorSubject: cancelled.donor_subject,
          fundId: cancelled.fund_id,
          cadence: cancelled.cadence,
          nextDueDate: cancelled.next_due_date,
          planStatus: cancelled.status,
          contentHash: cancelled.content_hash,
          timezone: cancelled.timezone,
          policyVersion: cancelled.policy_version,
          dstObserved: cancelled.dst_observed,
          monthEndAdjusted: cancelled.month_end_adjusted,
          idempotent: cancelled.idempotent,
          action: cancelled.action,
          currencyCode: cancelled.currency_code,
          faithScope: cancelled.faith_scope,
          charged: cancelled.charged,
          paymentAttempted: cancelled.payment_attempted,
          scheduledChargeEnabled: cancelled.scheduled_charge_enabled,
          paymentMethodAttached: cancelled.payment_method_attached,
          cadenceExact: cancelled.cadence,
          parishExact: cancelled.parish_id,
          donorExact: cancelled.donor_subject,
          fundExact: cancelled.fund_id,
          nextDueExact: cancelled.next_due_date,
          statusExact: cancelled.status
        });
      });
    },
    async openIntents() {
      return run(async () => {
        route = 'intents';
        selectedIntent = null;
        const listed = await client.listIntents();
        intents = Array.isArray(listed.items) ? listed.items : [];
        if (intents.some((item) => item.charged || item.payment_attempted)) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (intents.some((item) => item?.charged === '')) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (intents.some((item) => item?.payment_attempted === '')) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        route = 'intents';
        phase = intents.length ? 'success' : 'empty';
        status = intents.length
          ? 'Named uncharged intents only. Anonymous give-intents stay separate.'
          : 'No named uncharged intent yet.';
      });
    },
    async openHistory() {
      return run(async () => {
        route = 'history';
        const listed = await client.listIntents();
        intents = Array.isArray(listed.items) ? listed.items : [];
        if (intents.some((item) => item.charged || item.payment_attempted)) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (intents.some((item) => item?.charged === '')) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (intents.some((item) => item?.payment_attempted === '')) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (confirmation?.donor_reference) {
          confirmation = rejectCharged(await client.getConfirmation(confirmation.donor_reference));
        }
        route = 'history';
        phase = confirmation || intents.length ? 'success' : 'empty';
        status = confirmation || intents.length
          ? 'Giving history. Pending, failed, and refunded records stay uncharged. Not a payment receipt.'
          : 'No recorded give-intent or named intent yet.';
      });
    },
    async openConfirmation(reference) {
      return run(async () => {
        route = 'confirmation';
        const value = reference == null
          ? String(confirmation?.donor_reference || '').trim()
          : String(reference || '').trim();
        if (!value) {
          confirmation = null;
          phase = 'empty';
          status = 'Record a give-intent to see this confirmation.';
          return;
        }
        confirmation = rejectCharged(await client.getConfirmation(value));
        route = 'confirmation';
        phase = confirmation?.donor_reference ? 'success' : 'empty';
        status = confirmation?.donor_reference
          ? (confirmation.notice || 'In-app Offertory record only. No email was sent. No payment was attempted.')
          : 'Record a give-intent to see this confirmation.';
      });
    },
    async openHistoryItem(item) {
      return run(async () => {
        route = 'intent';
        const value = item == null
          ? String(selectedIntent?.intent_id || '').trim()
          : String(item?.intent_id || item || '').trim();
        if (!value) {
          selectedIntent = null;
          phase = 'empty';
          status = 'Choose a recorded intent first.';
          return;
        }
        selectedIntent = rejectCharged(await client.getIntent(value));
        route = 'intent';
        phase = selectedIntent?.intent_id ? 'success' : 'empty';
        status = selectedIntent?.intent_id
          ? 'Recorded uncharged intent. Not a payment receipt. Nothing was charged.'
          : 'Choose a recorded intent first.';
      });
    },
    async openIntent(intentId) {
      return run(async () => {
        route = 'intent';
        const value = intentId == null
          ? String(selectedIntent?.intent_id || '').trim()
          : String(intentId || '').trim();
        if (!value) {
          selectedIntent = null;
          phase = 'empty';
          status = 'Choose a named uncharged intent first.';
          return;
        }
        selectedIntent = rejectCharged(await client.getIntent(value));
        route = 'intent';
        phase = selectedIntent?.intent_id ? 'success' : 'empty';
        status = selectedIntent?.intent_id
          ? `Named uncharged intent labeled ${selectedIntent.display_status || selectedIntent.status}. Anonymous give-intents stay separate. Nothing was charged.`
          : 'Choose a named uncharged intent first.';
      });
    },
    async markHistoryFailed(intentId) {
      return run(async () => {
        route = 'intent';
        const value = intentId == null
          ? String(selectedIntent?.intent_id || '').trim()
          : String(intentId || '').trim();
        if (!value) throw new Error('Choose a named uncharged intent first.');
        const failed = rejectHistoryLabel(await client.setHistoryStatus({
          requestId: newRequestId('ofr'),
          intentId: value,
          displayStatus: 'FAILED'
        }), 'FAILED');
        if (failed?.intent_id && failed.intent_id !== value) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (failed?.intent_id != null && failed.intent_id !== value) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        selectedIntent = rejectHistoryLabel(await client.getIntent(value), 'FAILED');
        if (selectedIntent?.intent_id && selectedIntent.intent_id !== value) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedIntent?.intent_id != null && selectedIntent.intent_id !== value) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (failed.amount_cents != null && selectedIntent?.amount_cents != null && Number(selectedIntent.amount_cents) !== Number(failed.amount_cents)) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (failed.parish_id && selectedIntent?.parish_id && selectedIntent.parish_id !== failed.parish_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (failed.parish_id != null && selectedIntent?.parish_id != null && selectedIntent.parish_id !== failed.parish_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (failed.fund_id && selectedIntent?.fund_id && selectedIntent.fund_id !== failed.fund_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (failed.fund_id != null && selectedIntent?.fund_id != null && selectedIntent.fund_id !== failed.fund_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (failed.donor_reference && selectedIntent?.donor_reference && selectedIntent.donor_reference !== failed.donor_reference) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (failed.donor_reference != null && selectedIntent?.donor_reference != null && selectedIntent.donor_reference !== failed.donor_reference) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (failed.created_at != null && selectedIntent?.created_at != null && Number(selectedIntent.created_at) !== Number(failed.created_at)) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (failed.policy_version && selectedIntent?.policy_version && selectedIntent.policy_version !== failed.policy_version) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (failed.policy_version != null && selectedIntent?.policy_version != null && selectedIntent.policy_version !== failed.policy_version) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        const listed = rejectIntentList(await client.listIntents());
        intents = Array.isArray(listed.items) ? listed.items : [];
        const listedIntent = intents.find((item) => item?.intent_id === value);
        if (listedIntent) rejectHistoryLabel(listedIntent, 'FAILED');
        route = 'intent';
        phase = 'success';
        status = 'This gift is labeled failed. Nothing extra was charged.';
      });
    },
    async markHistoryRefunded(intentId) {
      return run(async () => {
        route = 'intent';
        const value = intentId == null
          ? String(selectedIntent?.intent_id || '').trim()
          : String(intentId || '').trim();
        if (!value) throw new Error('Choose a named uncharged intent first.');
        const refunded = rejectHistoryLabel(await client.setHistoryStatus({
          requestId: newRequestId('ofr'),
          intentId: value,
          displayStatus: 'REFUNDED'
        }), 'REFUNDED');
        if (refunded?.intent_id && refunded.intent_id !== value) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (refunded?.intent_id != null && refunded.intent_id !== value) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        selectedIntent = rejectHistoryLabel(await client.getIntent(value), 'REFUNDED');
        if (selectedIntent?.intent_id && selectedIntent.intent_id !== value) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedIntent?.intent_id != null && selectedIntent.intent_id !== value) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (refunded.donor_reference && selectedIntent?.donor_reference && selectedIntent.donor_reference !== refunded.donor_reference) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (refunded.donor_reference != null && selectedIntent?.donor_reference != null && selectedIntent.donor_reference !== refunded.donor_reference) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (refunded.created_at != null && selectedIntent?.created_at != null && Number(selectedIntent.created_at) !== Number(refunded.created_at)) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (refunded.policy_version && selectedIntent?.policy_version && selectedIntent.policy_version !== refunded.policy_version) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (refunded.policy_version != null && selectedIntent?.policy_version != null && selectedIntent.policy_version !== refunded.policy_version) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (refunded.amount_cents != null && selectedIntent?.amount_cents != null && Number(selectedIntent.amount_cents) !== Number(refunded.amount_cents)) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (refunded.parish_id && selectedIntent?.parish_id && selectedIntent.parish_id !== refunded.parish_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (refunded.parish_id != null && selectedIntent?.parish_id != null && selectedIntent.parish_id !== refunded.parish_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (refunded.fund_id && selectedIntent?.fund_id && selectedIntent.fund_id !== refunded.fund_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (refunded.fund_id != null && selectedIntent?.fund_id != null && selectedIntent.fund_id !== refunded.fund_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        const listed = rejectIntentList(await client.listIntents());
        intents = Array.isArray(listed.items) ? listed.items : [];
        const listedIntent = intents.find((item) => item?.intent_id === value);
        if (listedIntent) rejectHistoryLabel(listedIntent, 'REFUNDED');
        route = 'intent';
        phase = 'success';
        status = 'This gift is labeled refunded. Nothing extra was charged.';
      });
    },
    async refuseUnsupportedPayment() {
      return run(async () => {
        if (selectedParish?.giving_eligible === '') {
          throw new Error('This parish is in the directory and is not giving-eligible.');
        }
        route = selectedParish?.giving_eligible ? 'give' : 'parish';
        const payload = rejectCharged(await client.refusePaymentMethod({
          requestId: newRequestId('ofr'),
          method: 'CARD_ON_FILE'
        }));
        if (payload.pan_stored || payload.supported || payload.hosted_checkout_pending) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (payload.pan_stored === '') {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (payload.supported === '') {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (payload.hosted_checkout_pending === '') {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (payload.method && payload.method !== 'CARD_ON_FILE') {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (payload.method != null && payload.method !== 'CARD_ON_FILE') {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        phase = 'success';
        status = 'Unsupported payment method blocked. No PAN is stored. Nothing was charged.';
      });
    },
    async submitNamedIntent() {
      return run(async () => {
        requireAllocatableFund();
        const amountCents = parseAmountToCents(amountText);
        if (amountCents == null) throw new Error('Enter an amount of at least $1.00.');
        route = 'intent';
        const created = rejectNamedIntent(await client.createNamedIntent({
          requestId: newRequestId('ofr'),
          fundId: selectedFundId,
          amountCents
        }));
        if (created.amount_cents != null && Number(created.amount_cents) !== amountCents) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.fund_id && created.fund_id !== selectedFundId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.fund_id != null && selectedFundId != null && created.fund_id !== selectedFundId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        const listed = rejectIntentList(await client.listIntents());
        intents = Array.isArray(listed.items) ? listed.items : [];
        const matched = intents.find((item) => item?.intent_id === created.intent_id);
        if (matched) rejectNamedIntent(matched, {display: 'PENDING'});
        if (matched?.amount_cents != null && Number(matched.amount_cents) !== amountCents) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedFundId && matched?.fund_id && matched.fund_id !== selectedFundId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedFundId != null && matched?.fund_id != null && matched.fund_id !== selectedFundId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.parish_id && matched?.parish_id && matched.parish_id !== created.parish_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.parish_id != null && matched?.parish_id != null && matched.parish_id !== created.parish_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donor_reference && matched?.donor_reference && matched.donor_reference !== created.donor_reference) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donor_reference != null && matched?.donor_reference != null && matched.donor_reference !== created.donor_reference) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donor_subject && listed?.donor_subject && listed.donor_subject !== created.donor_subject) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donor_subject != null && listed?.donor_subject != null && listed.donor_subject !== created.donor_subject) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donor_subject && matched?.donor_subject && matched.donor_subject !== created.donor_subject) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donor_subject != null && matched?.donor_subject != null && matched.donor_subject !== created.donor_subject) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.content_hash && matched?.content_hash && matched.content_hash !== created.content_hash) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.content_hash != null && matched?.content_hash != null && matched.content_hash !== created.content_hash) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.policy_version && matched?.policy_version && matched.policy_version !== created.policy_version) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.policy_version != null && matched?.policy_version != null && matched.policy_version !== created.policy_version) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.idempotent != null && matched?.idempotent != null && matched.idempotent !== created.idempotent) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.fee_cents != null && matched?.fee_cents != null && Number(matched.fee_cents) !== Number(created.fee_cents)) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.fee_covered != null && matched?.fee_covered != null && matched.fee_covered !== created.fee_covered) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.created_at != null && matched?.created_at != null && Number(matched.created_at) !== Number(created.created_at)) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.failed != null && matched?.failed != null && matched.failed !== created.failed) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.refunded != null && matched?.refunded != null && matched.refunded !== created.refunded) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.pending != null && matched?.pending != null && matched.pending !== created.pending) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        selectedIntent = rejectNamedIntent(await client.getIntent(created.intent_id), {display: 'PENDING'});
        if (created.intent_id && selectedIntent?.intent_id && selectedIntent.intent_id !== created.intent_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.intent_id != null && selectedIntent?.intent_id != null && selectedIntent.intent_id !== created.intent_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedIntent?.amount_cents != null && Number(selectedIntent.amount_cents) !== amountCents) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedIntent?.fund_id && selectedIntent.fund_id !== selectedFundId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedIntent?.fund_id != null && selectedFundId != null && selectedIntent.fund_id !== selectedFundId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.parish_id && selectedIntent?.parish_id && selectedIntent.parish_id !== created.parish_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.parish_id != null && selectedIntent?.parish_id != null && selectedIntent.parish_id !== created.parish_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donor_reference && selectedIntent?.donor_reference && selectedIntent.donor_reference !== created.donor_reference) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donor_reference != null && selectedIntent?.donor_reference != null && selectedIntent.donor_reference !== created.donor_reference) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donor_subject && selectedIntent?.donor_subject && selectedIntent.donor_subject !== created.donor_subject) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donor_subject != null && selectedIntent?.donor_subject != null && selectedIntent.donor_subject !== created.donor_subject) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.content_hash && selectedIntent?.content_hash && selectedIntent.content_hash !== created.content_hash) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.content_hash != null && selectedIntent?.content_hash != null && selectedIntent.content_hash !== created.content_hash) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.policy_version && selectedIntent?.policy_version && selectedIntent.policy_version !== created.policy_version) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.policy_version != null && selectedIntent?.policy_version != null && selectedIntent.policy_version !== created.policy_version) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.idempotent != null && selectedIntent?.idempotent != null && selectedIntent.idempotent !== created.idempotent) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.fee_cents != null && selectedIntent?.fee_cents != null && Number(selectedIntent.fee_cents) !== Number(created.fee_cents)) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.fee_covered != null && selectedIntent?.fee_covered != null && selectedIntent.fee_covered !== created.fee_covered) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.created_at != null && selectedIntent?.created_at != null && Number(selectedIntent.created_at) !== Number(created.created_at)) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.failed != null && selectedIntent?.failed != null && selectedIntent.failed !== created.failed) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.refunded != null && selectedIntent?.refunded != null && selectedIntent.refunded !== created.refunded) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.pending != null && selectedIntent?.pending != null && selectedIntent.pending !== created.pending) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        route = 'intent';
        phase = 'success';
        status = selectedIntent.display_status
          ? `Named uncharged intent recorded as ${selectedIntent.display_status}. Named intents stay separate from anonymous give-intents.`
          : 'Named uncharged intent recorded. Named intents stay separate from anonymous give-intents.';
      });
    },
    backToGive() {
      if (!selectedParish) throw new Error('Choose a parish first.');
      if (selectedParish.giving_eligible === '') {
        throw new Error('This parish is in the directory and is not giving-eligible.');
      }
      route = selectedParish.giving_eligible ? 'give' : 'parish';
      phase = 'success';
      error = null;
      status = selectedParish.giving_eligible
        ? 'Uncharged give-intent only. No payment is attempted.'
        : 'This parish is in the directory and is not giving-eligible.';
      return view();
    },
    backToDirectory() {
      route = 'directory';
      phase = parishes.length ? 'success' : 'empty';
      error = null;
      return view();
    },
    openPastoral() {
      route = 'pastoral';
      phase = pastoralNotes.trim() ? 'success' : 'empty';
      error = null;
      status = 'Confidential pastoral intake. No payment fields. Not 911.';
      return view();
    },
    async submitPastoral() {
      return run(async () => {
        const text = String(pastoralNotes || '').trim();
        if (!text) throw new Error('Describe the request before submitting.');
        const category = PASTORAL_CATEGORY[pastoralKind];
        if (!category) throw new Error('Pastoral kind is invalid.');
        const sentSummary = text.normalize('NFKC').replace(/\s+/g, ' ');
        route = 'pastoral-request';
        const created = rejectPastoralClosed(await client.createPastoralRequest({
          requestId: newRequestId('ofr'),
          category,
          summary: text
        }), {forSelf: true, category});
        if (created.summary && created.summary !== sentSummary) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (created.summary != null && created.summary !== sentSummary) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        pastoralNotes = '';
        const listed = rejectPastoralPromise(await client.listPastoralRequests());
        pastoralRequests = Array.isArray(listed.items) ? listed.items : [created];
        pastoralRequests.forEach((item) => rejectPastoralPromise(item));
        const matched = pastoralRequests.find((item) => item?.request_id === created.request_id);
        if (matched) rejectPastoralClosed(matched, {forSelf: true, category});
        if (matched?.summary && matched.summary !== sentSummary) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (matched?.summary != null && matched.summary !== sentSummary) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (created.content_hash && matched?.content_hash && matched.content_hash !== created.content_hash) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (created.content_hash != null && matched?.content_hash != null && matched.content_hash !== created.content_hash) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (created.content_version != null && matched?.content_version != null && Number(matched.content_version) !== Number(created.content_version)) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (created.requester_subject && matched?.requester_subject && matched.requester_subject !== created.requester_subject) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (created.requester_subject != null && matched?.requester_subject != null && matched.requester_subject !== created.requester_subject) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (created.authority_note && matched?.authority_note && matched.authority_note !== created.authority_note) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (created.authority_note != null && matched?.authority_note != null && matched.authority_note !== created.authority_note) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (created.emergency_guidance && matched?.emergency_guidance && matched.emergency_guidance !== created.emergency_guidance) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (created.emergency_guidance != null && matched?.emergency_guidance != null && matched.emergency_guidance !== created.emergency_guidance) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (created.created_at != null && matched?.created_at != null && Number(matched.created_at) !== Number(created.created_at)) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (created.updated_at != null && matched?.updated_at != null && Number(matched.updated_at) !== Number(created.updated_at)) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        selectedPastoral = rejectPastoralClosed(await client.getPastoralRequest(created.request_id), {forSelf: true, category});
        if (created.request_id && selectedPastoral?.request_id && selectedPastoral.request_id !== created.request_id) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (created.request_id != null && selectedPastoral?.request_id != null && selectedPastoral.request_id !== created.request_id) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (selectedPastoral?.summary && selectedPastoral.summary !== sentSummary) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (selectedPastoral?.summary != null && selectedPastoral.summary !== sentSummary) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (created.content_hash && selectedPastoral?.content_hash && selectedPastoral.content_hash !== created.content_hash) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (created.content_hash != null && selectedPastoral?.content_hash != null && selectedPastoral.content_hash !== created.content_hash) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (created.content_version != null && selectedPastoral?.content_version != null && Number(selectedPastoral.content_version) !== Number(created.content_version)) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (created.requester_subject && selectedPastoral?.requester_subject && selectedPastoral.requester_subject !== created.requester_subject) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (created.requester_subject != null && selectedPastoral?.requester_subject != null && selectedPastoral.requester_subject !== created.requester_subject) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (created.authority_note && selectedPastoral?.authority_note && selectedPastoral.authority_note !== created.authority_note) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (created.authority_note != null && selectedPastoral?.authority_note != null && selectedPastoral.authority_note !== created.authority_note) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (created.emergency_guidance && selectedPastoral?.emergency_guidance && selectedPastoral.emergency_guidance !== created.emergency_guidance) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (created.emergency_guidance != null && selectedPastoral?.emergency_guidance != null && selectedPastoral.emergency_guidance !== created.emergency_guidance) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (created.created_at != null && selectedPastoral?.created_at != null && Number(selectedPastoral.created_at) !== Number(created.created_at)) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (created.updated_at != null && selectedPastoral?.updated_at != null && Number(selectedPastoral.updated_at) !== Number(created.updated_at)) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        route = 'pastoral-request';
        phase = 'success';
        status = 'Pastoral request submitted for human routing. No payment. Not dispatched.';
      });
    },
    async submitPastoralOnBehalf() {
      return run(async () => {
        const text = String(pastoralNotes || '').trim();
        if (!text) throw new Error('Describe the request before submitting.');
        const category = PASTORAL_CATEGORY[pastoralKind];
        if (!category) throw new Error('Pastoral kind is invalid.');
        const sentSummary = text.normalize('NFKC').replace(/\s+/g, ' ');
        const sentAuthority = 'Requesting for a household member with their consent. No payment. Not dispatched.';
        route = 'pastoral-request';
        const created = rejectPastoralClosed(await client.createPastoralRequest({
          requestId: newRequestId('ofr'),
          category,
          summary: text,
          forSelf: false,
          authorityNote: sentAuthority
        }), {forSelf: false, category});
        if (created.summary && created.summary !== sentSummary) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (created.summary != null && created.summary !== sentSummary) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (created.authority_note != null && created.authority_note !== sentAuthority) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        pastoralNotes = '';
        const listed = rejectPastoralPromise(await client.listPastoralRequests());
        pastoralRequests = Array.isArray(listed.items) ? listed.items : [created];
        pastoralRequests.forEach((item) => rejectPastoralPromise(item));
        const matched = pastoralRequests.find((item) => item?.request_id === created.request_id);
        if (matched) rejectPastoralClosed(matched, {forSelf: false, category});
        if (matched?.summary && matched.summary !== sentSummary) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (matched?.summary != null && matched.summary !== sentSummary) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (matched?.authority_note != null && matched.authority_note !== sentAuthority) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (created.content_hash && matched?.content_hash && matched.content_hash !== created.content_hash) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (created.content_hash != null && matched?.content_hash != null && matched.content_hash !== created.content_hash) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (created.content_version != null && matched?.content_version != null && Number(matched.content_version) !== Number(created.content_version)) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (created.requester_subject && matched?.requester_subject && matched.requester_subject !== created.requester_subject) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (created.requester_subject != null && matched?.requester_subject != null && matched.requester_subject !== created.requester_subject) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (created.emergency_guidance && matched?.emergency_guidance && matched.emergency_guidance !== created.emergency_guidance) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (created.emergency_guidance != null && matched?.emergency_guidance != null && matched.emergency_guidance !== created.emergency_guidance) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (created.created_at != null && matched?.created_at != null && Number(matched.created_at) !== Number(created.created_at)) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (created.updated_at != null && matched?.updated_at != null && Number(matched.updated_at) !== Number(created.updated_at)) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        selectedPastoral = rejectPastoralClosed(await client.getPastoralRequest(created.request_id), {forSelf: false, category});
        if (created.request_id && selectedPastoral?.request_id && selectedPastoral.request_id !== created.request_id) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (created.request_id != null && selectedPastoral?.request_id != null && selectedPastoral.request_id !== created.request_id) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (selectedPastoral?.summary && selectedPastoral.summary !== sentSummary) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (selectedPastoral?.summary != null && selectedPastoral.summary !== sentSummary) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (selectedPastoral?.authority_note != null && selectedPastoral.authority_note !== sentAuthority) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (created.content_hash && selectedPastoral?.content_hash && selectedPastoral.content_hash !== created.content_hash) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (created.content_hash != null && selectedPastoral?.content_hash != null && selectedPastoral.content_hash !== created.content_hash) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (created.content_version != null && selectedPastoral?.content_version != null && Number(selectedPastoral.content_version) !== Number(created.content_version)) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (created.requester_subject && selectedPastoral?.requester_subject && selectedPastoral.requester_subject !== created.requester_subject) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (created.requester_subject != null && selectedPastoral?.requester_subject != null && selectedPastoral.requester_subject !== created.requester_subject) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (created.emergency_guidance && selectedPastoral?.emergency_guidance && selectedPastoral.emergency_guidance !== created.emergency_guidance) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (created.emergency_guidance != null && selectedPastoral?.emergency_guidance != null && selectedPastoral.emergency_guidance !== created.emergency_guidance) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (created.created_at != null && selectedPastoral?.created_at != null && Number(selectedPastoral.created_at) !== Number(created.created_at)) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (created.updated_at != null && selectedPastoral?.updated_at != null && Number(selectedPastoral.updated_at) !== Number(created.updated_at)) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        route = 'pastoral-request';
        phase = 'success';
        status = 'Pastoral request for another person submitted for human routing. No payment. Not dispatched.';
      });
    },
    async openPastoralRequest(requestId) {
      return run(async () => {
        route = 'pastoral-request';
        const value = requestId == null
          ? String(selectedPastoral?.request_id || '').trim()
          : String(requestId || '').trim();
        if (!value) {
          selectedPastoral = null;
          phase = 'empty';
          status = 'Submit a pastoral request first.';
          return;
        }
        selectedPastoral = rejectPastoralPromise(await client.getPastoralRequest(value));
        route = 'pastoral-request';
        phase = selectedPastoral?.request_id ? 'success' : 'empty';
        status = selectedPastoral?.request_id
          ? 'Pastoral request. Human routing. No payment fields.'
          : 'Submit a pastoral request first.';
      });
    },
    async openPastoralList() {
      return run(async () => {
        route = 'pastoral';
        const listed = await client.listPastoralRequests();
        pastoralRequests = Array.isArray(listed.items) ? listed.items : [];
        if (listed.dispatch || listed.payment_fields || listed.donation_prerequisite) {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (listed.dispatch === '') {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (listed.payment_fields === '') {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        if (listed.donation_prerequisite === '') {
          throw new Error('Offertory app refused a pastoral payment or dispatch promise.');
        }
        phase = pastoralRequests.length ? 'success' : 'empty';
        status = pastoralRequests.length
          ? 'Pastoral requests. Human routing. No payment.'
          : 'Describe pastoral help. This is not 911 and has no payment fields.';
      });
    },
    async openResources() {
      return run(async () => {
        route = 'resources';
        const slug = selectedParish?.public_slug || 'local-sandbox-parish';
        const listed = rejectLegalResource(await client.listResources(slug));
        resources = Array.isArray(listed.items) ? listed.items : [];
        phase = resources.length ? 'success' : 'empty';
        status = listed.notice
          || (resources.length
            ? `${resourceKind} selector. Informational parish notices only.`
            : 'No informational parish notice is published yet.');
      });
    },
    async openResource(resourceId) {
      return run(async () => {
        route = 'resource';
        const value = resourceId == null
          ? String(selectedResource?.resource_id || selectedResource?.post_id || '').trim()
          : String(resourceId || '').trim();
        if (!value) {
          selectedResource = null;
          phase = 'empty';
          status = 'Choose an informational parish notice first.';
          return;
        }
        selectedResource = rejectLegalResource(await client.getResource(value));
        route = 'resource';
        phase = selectedResource?.resource_id || selectedResource?.post_id ? 'success' : 'empty';
        status = selectedResource?.resource_id || selectedResource?.post_id
          ? 'Informational parish notice. Not a legal or cemetery product.'
          : 'Choose an informational parish notice first.';
      });
    },
    async requestResourceFollowUp(resourceId) {
      return run(async () => {
        route = 'resource';
        const value = resourceId == null
          ? String(selectedResource?.resource_id || selectedResource?.post_id || '').trim()
          : String(resourceId || '').trim();
        if (!value) throw new Error('Choose an informational parish notice first.');
        const queued = rejectLegalResource(await client.requestResourceFollowUp({
          requestId: newRequestId('ofr'),
          resourceId: value
        }));
        if (queued.live_email || queued.automatic_commitment || queued.human_follow_up_queued === false) {
          throw new Error('Offertory app refused a legal or cemetery product.');
        }
        if (queued.human_follow_up_queued === '') {
          throw new Error('Offertory app refused a legal or cemetery product.');
        }
        if (queued.resource_id && queued.resource_id !== value) {
          throw new Error('Offertory app refused a legal or cemetery product.');
        }
        if (queued.resource_id != null && queued.resource_id !== value) {
          throw new Error('Offertory app refused a legal or cemetery product.');
        }
        if (queued.post_id && queued.post_id !== value) {
          throw new Error('Offertory app refused a legal or cemetery product.');
        }
        if (queued.post_id != null && queued.post_id !== value) {
          throw new Error('Offertory app refused a legal or cemetery product.');
        }
        selectedResource = rejectLegalResource(await client.getResource(value));
        if (selectedResource.human_follow_up_queued === false) {
          throw new Error('Offertory app refused a legal or cemetery product.');
        }
        if (selectedResource.human_follow_up_queued === '') {
          throw new Error('Offertory app refused a legal or cemetery product.');
        }
        if (selectedResource?.resource_id && selectedResource.resource_id !== value) {
          throw new Error('Offertory app refused a legal or cemetery product.');
        }
        if (selectedResource?.resource_id != null && selectedResource.resource_id !== value) {
          throw new Error('Offertory app refused a legal or cemetery product.');
        }
        if (selectedResource?.post_id && selectedResource.post_id !== value) {
          throw new Error('Offertory app refused a legal or cemetery product.');
        }
        if (selectedResource?.post_id != null && selectedResource.post_id !== value) {
          throw new Error('Offertory app refused a legal or cemetery product.');
        }
        route = 'resource';
        phase = 'success';
        status = 'Human follow-up queued. No legal determination. No automatic commitment. No live email.';
      });
    },
    async openSupport() {
      return run(async () => {
        route = 'support';
        const listed = await client.listSupport();
        if (listed.live_email || listed.charged || listed.card_on_file) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (listed.live_email === '') {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (listed.charged === '') {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (listed.card_on_file === '') {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        supportCases = Array.isArray(listed.items) ? listed.items.map((item) => rejectCharged(item)) : [];
        phase = supportCases.length || supportNotes.trim() ? 'success' : 'empty';
        status = 'In-app donor support. Human handling only. No stored card. No live email.';
      });
    },
    async submitSupport() {
      return run(async () => {
        const text = String(supportNotes || '').trim();
        if (!text) throw new Error('Describe the donor support request.');
        if (!SUPPORT_CATEGORIES.includes(supportCategory)) throw new Error('Donor support category is invalid.');
        const category = supportCategory;
        route = 'support-case';
        const created = rejectSupportAutomation(await client.createSupport({
          requestId: newRequestId('ofr'),
          category,
          summary: text
        }));
        if (created?.category && created.category !== category) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created?.summary != null && created.summary !== text) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        supportNotes = '';
        const listed = rejectSupportAutomation(await client.listSupport());
        supportCases = Array.isArray(listed.items) ? listed.items.map((item) => rejectSupportAutomation(item)) : [created];
        const opened = supportCases.find((item) => item?.case_id === created.case_id);
        if (opened?.category && opened.category !== category) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (opened?.summary != null && opened.summary !== text) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.owner_subject && opened?.owner_subject && opened.owner_subject !== created.owner_subject) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.owner_subject != null && opened?.owner_subject != null && opened.owner_subject !== created.owner_subject) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.created_at != null && opened?.created_at != null && Number(opened.created_at) !== Number(created.created_at)) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.account_subject && opened?.account_subject && opened.account_subject !== created.account_subject) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.account_subject != null && opened?.account_subject != null && opened.account_subject !== created.account_subject) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.subject_summary && opened?.subject_summary && opened.subject_summary !== created.subject_summary) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.subject_summary != null && opened?.subject_summary != null && opened.subject_summary !== created.subject_summary) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.details_summary && opened?.details_summary && opened.details_summary !== created.details_summary) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.details_summary != null && opened?.details_summary != null && opened.details_summary !== created.details_summary) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donation_reference && opened?.donation_reference && opened.donation_reference !== created.donation_reference) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donation_reference != null && opened?.donation_reference != null && opened.donation_reference !== created.donation_reference) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.receipt_version != null && opened?.receipt_version != null && Number(opened.receipt_version) !== Number(created.receipt_version)) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        selectedSupport = rejectSupportAutomation(await client.getSupport(created.case_id));
        if (selectedSupport?.category && selectedSupport.category !== category) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedSupport?.summary != null && selectedSupport.summary !== text) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.case_id && selectedSupport?.case_id && selectedSupport.case_id !== created.case_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.case_id != null && selectedSupport?.case_id != null && selectedSupport.case_id !== created.case_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.owner_subject && selectedSupport?.owner_subject && selectedSupport.owner_subject !== created.owner_subject) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.owner_subject != null && selectedSupport?.owner_subject != null && selectedSupport.owner_subject !== created.owner_subject) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.created_at != null && selectedSupport?.created_at != null && Number(selectedSupport.created_at) !== Number(created.created_at)) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.account_subject && selectedSupport?.account_subject && selectedSupport.account_subject !== created.account_subject) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.account_subject != null && selectedSupport?.account_subject != null && selectedSupport.account_subject !== created.account_subject) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.subject_summary && selectedSupport?.subject_summary && selectedSupport.subject_summary !== created.subject_summary) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.subject_summary != null && selectedSupport?.subject_summary != null && selectedSupport.subject_summary !== created.subject_summary) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.details_summary && selectedSupport?.details_summary && selectedSupport.details_summary !== created.details_summary) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.details_summary != null && selectedSupport?.details_summary != null && selectedSupport.details_summary !== created.details_summary) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donation_reference && selectedSupport?.donation_reference && selectedSupport.donation_reference !== created.donation_reference) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donation_reference != null && selectedSupport?.donation_reference != null && selectedSupport.donation_reference !== created.donation_reference) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.receipt_version != null && selectedSupport?.receipt_version != null && Number(selectedSupport.receipt_version) !== Number(created.receipt_version)) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        route = 'support-case';
        phase = 'success';
        status = 'Donor support case opened for human handling. No stored card. No live email.';
      });
    },
    async openSupportCase(caseId) {
      return run(async () => {
        route = 'support-case';
        const value = caseId == null
          ? String(selectedSupport?.case_id || '').trim()
          : String(caseId || '').trim();
        if (!value) {
          selectedSupport = null;
          phase = 'empty';
          status = 'Open an in-app donor support case first.';
          return;
        }
        selectedSupport = rejectCharged(await client.getSupport(value));
        route = 'support-case';
        phase = selectedSupport?.case_id ? 'success' : 'empty';
        status = selectedSupport?.case_id
          ? 'Donor support case. Human handling only. No stored card. No live email.'
          : 'Open an in-app donor support case first.';
      });
    },
    async openPreferences() {
      return run(async () => {
        route = 'preferences';
        preferences = rejectPublicHomeParish(rejectCharged(await client.getPreferences()));
        if (preferences.live_email) throw new Error('Offertory app refused a charged or emailed response');
        if (preferences.parish_admin_grant || preferences.staff_fund_admin || preferences.grants_staff_access || preferences.platform_admin) {
          throw new Error('Offertory app refused a parish-admin grant.');
        }
        if (preferences.parish_admin_grant === '') {
          throw new Error('Offertory app refused a parish-admin grant.');
        }
        if (preferences.staff_fund_admin === '') {
          throw new Error('Offertory app refused a parish-admin grant.');
        }
        if (preferences.grants_staff_access === '') {
          throw new Error('Offertory app refused a parish-admin grant.');
        }
        if (preferences.platform_admin === '') {
          throw new Error('Offertory app refused a parish-admin grant.');
        }
        phase = preferences.home_parish_id ? 'success' : 'empty';
        status = preferences.home_parish_id
          ? 'Privacy stays PRIVATE. Home parish is a preference, not canonical registration. No live email.'
          : 'Save a home parish first. Visibility stays PRIVATE.';
      });
    },
    async savePreferences() {
      return run(async () => {
        route = 'preferences';
        const parishId = String(preferences?.home_parish_id || selectedParish?.parish_id || '').trim();
        if (!parishId) throw new Error('Save a home parish first.');
        const recordedHome = rejectParishWrite(rejectPublicHomeParish(await client.setHomeParish({
          requestId: newRequestId('ofr'),
          parishId
        })));
        if (recordedHome?.home_parish_id && recordedHome.home_parish_id !== parishId) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (recordedHome?.home_parish_id != null && recordedHome.home_parish_id !== parishId) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        const saved = rejectPreferenceChannel(rejectParishWrite(rejectCharged(await client.savePreferences({requestId: newRequestId('ofr')}))));
        assertSettingsSaveClosed(saved);
        if (saved?.home_parish_id && saved.home_parish_id !== parishId) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (saved?.home_parish_id != null && saved.home_parish_id !== parishId) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        preferences = rejectPreferenceChannel(rejectParishWrite(rejectPublicHomeParish(rejectCharged(await client.getPreferences()))));
        if (preferences?.home_parish_id && preferences.home_parish_id !== parishId) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (preferences?.home_parish_id != null && preferences.home_parish_id !== parishId) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (saved.account_subject && preferences?.account_subject && preferences.account_subject !== saved.account_subject) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (saved.account_subject != null && preferences?.account_subject != null && preferences.account_subject !== saved.account_subject) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (saved.parish_slug && preferences?.parish_slug && preferences.parish_slug !== saved.parish_slug) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (saved.parish_slug != null && preferences?.parish_slug != null && preferences.parish_slug !== saved.parish_slug) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (saved.parish_name && preferences?.parish_name && preferences.parish_name !== saved.parish_name) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (saved.parish_name != null && preferences?.parish_name != null && preferences.parish_name !== saved.parish_name) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (saved.directory_status && preferences?.directory_status && preferences.directory_status !== saved.directory_status) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (saved.directory_status != null && preferences?.directory_status != null && preferences.directory_status !== saved.directory_status) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (saved.parish_admin_grant != null && preferences?.parish_admin_grant != null && preferences.parish_admin_grant !== saved.parish_admin_grant) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (saved.staff_fund_admin != null && preferences?.staff_fund_admin != null && preferences.staff_fund_admin !== saved.staff_fund_admin) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (saved.platform_admin != null && preferences?.platform_admin != null && preferences.platform_admin !== saved.platform_admin) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        homeParish = rejectParishWrite(rejectPublicHomeParish(await client.getHomeParish()));
        if (homeParish?.home_parish_id && homeParish.home_parish_id !== parishId) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (homeParish?.home_parish_id != null && homeParish.home_parish_id !== parishId) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (recordedHome.account_subject && homeParish?.account_subject && homeParish.account_subject !== recordedHome.account_subject) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (recordedHome.account_subject != null && homeParish?.account_subject != null && homeParish.account_subject !== recordedHome.account_subject) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (saved.parish_slug && homeParish?.parish_slug && homeParish.parish_slug !== saved.parish_slug) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (saved.parish_slug != null && homeParish?.parish_slug != null && homeParish.parish_slug !== saved.parish_slug) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (saved.parish_name && homeParish?.parish_name && homeParish.parish_name !== saved.parish_name) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (saved.parish_name != null && homeParish?.parish_name != null && homeParish.parish_name !== saved.parish_name) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (saved.directory_status && homeParish?.directory_status && homeParish.directory_status !== saved.directory_status) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (saved.directory_status != null && homeParish?.directory_status != null && homeParish.directory_status !== saved.directory_status) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (preferences.live_email) throw new Error('Offertory app refused a charged or emailed response');
        assertSettingsSaveClosed(preferences);
        route = 'preferences';
        phase = preferences.home_parish_id ? 'success' : 'empty';
        status = preferences.home_parish_id
          ? 'Privacy stays PRIVATE. Channel stays IN_APP. Anonymity on. Dual entry is never skipped. No live WCAG. No live email.'
          : 'Save a home parish first. Visibility stays PRIVATE.';
      });
    },
    async revokePreferences() {
      return run(async () => {
        route = 'preferences';
        await client.clearHomeParish({requestId: newRequestId('ofr')});
        preferences = rejectPublicHomeParish(rejectCharged(await client.getPreferences()));
        homeParish = rejectPublicHomeParish(await client.getHomeParish());
        if (preferences.live_email) throw new Error('Offertory app refused a charged or emailed response');
        route = 'preferences';
        phase = preferences.home_parish_id ? 'success' : 'empty';
        status = 'Home parish preference revoked. Visibility stays PRIVATE. Not canonical registration.';
      });
    },
    async openTravel() {
      return run(async () => {
        route = 'travel';
        const countryCode = String(country || '').trim().toUpperCase();
        if (!countryCode) {
          parishes = [];
          phase = 'empty';
          status = 'Enter a country to find parishes while traveling.';
          return;
        }
        const payload = await client.listParishes({query, country: countryCode});
        parishes = Array.isArray(payload.items) ? payload.items : [];
        route = 'travel';
        phase = parishes.length ? 'success' : 'empty';
        const unsupported = countryCode !== 'US';
        status = parishes.length
          ? unsupported
            ? 'Travel directory. Provider does not support giving in this country. Listing is not giving eligibility. Nothing was charged.'
            : 'Travel directory. Giving eligibility stays distinct from listing. Nothing was charged.'
          : 'No verified parish is listed for that country yet.';
      });
    },
    async refuseMerchandise() {
      return run(async () => {
        route = 'directory';
        await client.refuseMerchandise({requestId: newRequestId('ofr')});
      });
    },
    async refuseJewishService() {
      return run(async () => {
        route = 'directory';
        await client.refuseJewishService({requestId: newRequestId('ofr')});
      });
    },
    async refuseParishAdmin() {
      return run(async () => {
        route = 'preferences';
        await client.refuseParishAdmin({requestId: newRequestId('ofr')});
      });
    },
    async refuseStaffFunds() {
      return run(async () => {
        route = 'preferences';
        await client.refuseStaffFunds({requestId: newRequestId('ofr')});
      });
    },
    async refusePlatformAdmin() {
      return run(async () => {
        route = 'preferences';
        await client.refusePlatformAdmin({requestId: newRequestId('ofr')});
      });
    },
    async refuseWebsiteCart() {
      return run(async () => {
        route = 'directory';
        await client.refuseWebsiteCart();
      });
    },
    async refuseWebsiteCheckout() {
      return run(async () => {
        route = 'directory';
        await client.refuseWebsiteCheckout({requestId: newRequestId('ofr')});
      });
    },
    async refuseWebsiteReturnReview() {
      return run(async () => {
        route = 'directory';
        await client.refuseWebsiteReturnReview({requestId: newRequestId('ofr')});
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
    async refuseTravelGive() {
      return run(async () => {
        route = 'travel';
        const countryCode = String(country || '').trim().toUpperCase();
        if (!countryCode) throw new Error('Enter a country to find parishes while traveling.');
        travelGift = rejectCharged(await client.refuseTravelGift({
          requestId: newRequestId('ofr'),
          country: countryCode
        }));
        if (travelGift?.country && travelGift.country !== countryCode) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (travelGift?.country != null && travelGift.country !== countryCode) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        route = 'travel';
        phase = 'success';
        status = travelGift.blocked
          ? 'Giving is blocked in this country. The provider does not support it. Nothing was charged.'
          : travelGift.notice || 'Use the uncharged give screen for provider-supported parishes.';
      });
    },
    async saveTravelParish() {
      return run(async () => {
        if (!selectedParish?.parish_id) throw new Error('Choose a parish first.');
        route = 'saved-parish';
        const recorded = rejectParishWrite(await client.saveParish({
          requestId: newRequestId('ofr'),
          parishId: selectedParish.parish_id
        }));
        if (recorded?.parish_id && recorded.parish_id !== selectedParish.parish_id) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (recorded?.parish_id != null && selectedParish?.parish_id != null && recorded.parish_id !== selectedParish.parish_id) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        const saved = rejectParishWrite(await client.listSavedParishes());
        savedParishes = Array.isArray(saved.items) ? saved.items : [];
        savedParishes.forEach((item) => rejectParishWrite(item));
        const listedParish = savedParishes.find((item) => item?.parish_id === selectedParish.parish_id);
        if (recorded.account_subject && saved?.account_subject && saved.account_subject !== recorded.account_subject) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (recorded.account_subject != null && saved?.account_subject != null && saved.account_subject !== recorded.account_subject) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (recorded.is_home != null && listedParish?.is_home != null && listedParish.is_home !== recorded.is_home) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.display_name && listedParish?.display_name && listedParish.display_name !== selectedParish.display_name) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.display_name != null && listedParish?.display_name != null && listedParish.display_name !== selectedParish.display_name) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.city && listedParish?.city && listedParish.city !== selectedParish.city) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.city != null && listedParish?.city != null && listedParish.city !== selectedParish.city) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.region && listedParish?.region && listedParish.region !== selectedParish.region) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.region != null && listedParish?.region != null && listedParish.region !== selectedParish.region) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.country_code && listedParish?.country_code && listedParish.country_code !== selectedParish.country_code) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.country_code != null && listedParish?.country_code != null && listedParish.country_code !== selectedParish.country_code) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.directory_status && listedParish?.directory_status && listedParish.directory_status !== selectedParish.directory_status) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.directory_status != null && listedParish?.directory_status != null && listedParish.directory_status !== selectedParish.directory_status) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.public_slug && listedParish?.public_slug && listedParish.public_slug !== selectedParish.public_slug) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.public_slug != null && listedParish?.public_slug != null && listedParish.public_slug !== selectedParish.public_slug) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        selectedSavedParish = rejectCharged(await client.getSavedParish(selectedParish.parish_id));
        if (selectedSavedParish.grants_staff_access || selectedSavedParish.canonical_registration) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedSavedParish?.parish_id && selectedSavedParish.parish_id !== selectedParish.parish_id) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedSavedParish?.parish_id != null && selectedParish?.parish_id != null && selectedSavedParish.parish_id !== selectedParish.parish_id) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (recorded.is_home != null && selectedSavedParish?.is_home != null && selectedSavedParish.is_home !== recorded.is_home) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (recorded.account_subject && selectedSavedParish?.account_subject && selectedSavedParish.account_subject !== recorded.account_subject) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (recorded.account_subject != null && selectedSavedParish?.account_subject != null && selectedSavedParish.account_subject !== recorded.account_subject) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.display_name && selectedSavedParish?.display_name && selectedSavedParish.display_name !== selectedParish.display_name) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.display_name != null && selectedSavedParish?.display_name != null && selectedSavedParish.display_name !== selectedParish.display_name) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.city && selectedSavedParish?.city && selectedSavedParish.city !== selectedParish.city) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.city != null && selectedSavedParish?.city != null && selectedSavedParish.city !== selectedParish.city) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.region && selectedSavedParish?.region && selectedSavedParish.region !== selectedParish.region) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.region != null && selectedSavedParish?.region != null && selectedSavedParish.region !== selectedParish.region) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.country_code && selectedSavedParish?.country_code && selectedSavedParish.country_code !== selectedParish.country_code) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.country_code != null && selectedSavedParish?.country_code != null && selectedSavedParish.country_code !== selectedParish.country_code) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.directory_status && selectedSavedParish?.directory_status && selectedSavedParish.directory_status !== selectedParish.directory_status) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.directory_status != null && selectedSavedParish?.directory_status != null && selectedSavedParish.directory_status !== selectedParish.directory_status) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.public_slug && selectedSavedParish?.public_slug && selectedSavedParish.public_slug !== selectedParish.public_slug) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (selectedParish.public_slug != null && selectedSavedParish?.public_slug != null && selectedSavedParish.public_slug !== selectedParish.public_slug) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        if (listedParish?.created_at != null && selectedSavedParish?.created_at != null && Number(selectedSavedParish.created_at) !== Number(listedParish.created_at)) {
          throw new Error('Offertory app refused a canonical registration claim.');
        }
        route = 'saved-parish';
        phase = 'success';
        status = 'Travel parish saved. This is not canonical registration. Home parish was not changed.';
      });
    },
    async openMemorials() {
      return run(async () => {
        route = 'memorials';
        const listed = rejectCharged(await client.listMemorials());
        memorials = Array.isArray(listed.items) ? listed.items : [];
        if (listed.charged || listed.live_email) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        phase = memorials.length ? 'success' : 'empty';
        status = memorials.length
          ? 'Uncharged memorial contributions. Dedication stays PRIVATE. Nothing was charged.'
          : 'No uncharged memorial contribution is recorded yet.';
      });
    },
    async submitMemorial() {
      return run(async () => {
        route = 'memorial';
        if (selectedFundId) requireAllocatableFund();
        const amountCents = selectedFundId ? parseAmountToCents(amountText) : 100;
        if (selectedFundId && amountCents == null) throw new Error('Enter an amount of at least $1.00.');
        const sentAmount = amountCents == null ? 100 : amountCents;
        const created = rejectCharged(await client.createMemorial({
          requestId: newRequestId('ofr'),
          fundId: selectedFundId || undefined,
          amountCents: sentAmount
        }));
        if (created.charged || created.live_email || created.dedication_visibility && created.dedication_visibility !== 'PRIVATE') {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.dedication_visibility != null && created.dedication_visibility !== 'PRIVATE') {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.dedication_consent_recorded !== true) {
          throw new Error('Offertory app refused a memorial without dedication consent.');
        }
        rejectMemorialShape(created);
        if (created.amount_cents != null && Number(created.amount_cents) !== sentAmount) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedFundId && created.fund_id && created.fund_id !== selectedFundId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedFundId && created.fund_id != null && created.fund_id !== selectedFundId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        const listed = rejectIntentList(await client.listMemorials());
        if ((listed.dedication_visibility && listed.dedication_visibility !== 'PRIVATE') || listed.dedication_consent_recorded === false) {
          throw new Error('Offertory app refused a public memorial dedication.');
        }
        if (listed.dedication_consent_recorded === '') {
          throw new Error('Offertory app refused a public memorial dedication.');
        }
        if (listed.dedication_visibility != null && listed.dedication_visibility !== 'PRIVATE') {
          throw new Error('Offertory app refused a public memorial dedication.');
        }
        if (listed?.faith_scope && listed.faith_scope !== 'CATHOLIC') {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (listed?.faith_scope != null && listed.faith_scope !== 'CATHOLIC') {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donor_subject && listed?.donor_subject && listed.donor_subject !== created.donor_subject) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donor_subject != null && listed?.donor_subject != null && listed.donor_subject !== created.donor_subject) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.content_hash && listed?.content_hash && listed.content_hash !== created.content_hash) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.content_hash != null && listed?.content_hash != null && listed.content_hash !== created.content_hash) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        memorials = Array.isArray(listed.items) ? listed.items : [];
        if (memorials.some((item) => (item?.dedication_visibility && item.dedication_visibility !== 'PRIVATE') || item?.dedication_consent_recorded === false)) {
          throw new Error('Offertory app refused a public memorial dedication.');
        }
        if (memorials.some((item) => item?.dedication_consent_recorded === '')) {
          throw new Error('Offertory app refused a public memorial dedication.');
        }
        if (memorials.some((item) => item?.dedication_visibility != null && item.dedication_visibility !== 'PRIVATE')) {
          throw new Error('Offertory app refused a public memorial dedication.');
        }
        memorials.forEach((item) => rejectMemorialShape(item));
        const listedMemorial = memorials.find((item) => (item?.memorial_id || item?.intent_id) === (created.memorial_id || created.intent_id));
        if (selectedFundId && listedMemorial?.fund_id && listedMemorial.fund_id !== selectedFundId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedFundId && listedMemorial?.fund_id != null && listedMemorial.fund_id !== selectedFundId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (listedMemorial?.amount_cents != null && Number(listedMemorial.amount_cents) !== sentAmount) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.parish_id && listedMemorial?.parish_id && listedMemorial.parish_id !== created.parish_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.parish_id != null && listedMemorial?.parish_id != null && listedMemorial.parish_id !== created.parish_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donor_reference && listedMemorial?.donor_reference && listedMemorial.donor_reference !== created.donor_reference) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donor_reference != null && listedMemorial?.donor_reference != null && listedMemorial.donor_reference !== created.donor_reference) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donor_subject && listedMemorial?.donor_subject && listedMemorial.donor_subject !== created.donor_subject) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donor_subject != null && listedMemorial?.donor_subject != null && listedMemorial.donor_subject !== created.donor_subject) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.content_hash && listedMemorial?.content_hash && listedMemorial.content_hash !== created.content_hash) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.content_hash != null && listedMemorial?.content_hash != null && listedMemorial.content_hash !== created.content_hash) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.created_at != null && listedMemorial?.created_at != null && Number(listedMemorial.created_at) !== Number(created.created_at)) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.fund_id && listedMemorial?.fund_id && listedMemorial.fund_id !== created.fund_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.fund_id != null && listedMemorial?.fund_id != null && listedMemorial.fund_id !== created.fund_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        selectedMemorial = rejectCharged(await client.getMemorial(created.memorial_id || created.intent_id));
        if (selectedMemorial.charged || selectedMemorial.live_email || (selectedMemorial.dedication_visibility && selectedMemorial.dedication_visibility !== 'PRIVATE')) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedMemorial.dedication_visibility != null && selectedMemorial.dedication_visibility !== 'PRIVATE') {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedMemorial.dedication_consent_recorded !== true) {
          throw new Error('Offertory app refused a memorial without dedication consent.');
        }
        rejectMemorialShape(selectedMemorial);
        const recordedId = created.memorial_id || created.intent_id;
        const loadedId = selectedMemorial?.memorial_id || selectedMemorial?.intent_id;
        if (recordedId && loadedId && loadedId !== recordedId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (recordedId != null && loadedId != null && loadedId !== recordedId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedMemorial?.amount_cents != null && Number(selectedMemorial.amount_cents) !== sentAmount) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedFundId && selectedMemorial?.fund_id && selectedMemorial.fund_id !== selectedFundId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedFundId && selectedMemorial?.fund_id != null && selectedMemorial.fund_id !== selectedFundId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.parish_id && selectedMemorial?.parish_id && selectedMemorial.parish_id !== created.parish_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.parish_id != null && selectedMemorial?.parish_id != null && selectedMemorial.parish_id !== created.parish_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donor_reference && selectedMemorial?.donor_reference && selectedMemorial.donor_reference !== created.donor_reference) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donor_reference != null && selectedMemorial?.donor_reference != null && selectedMemorial.donor_reference !== created.donor_reference) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donor_subject && selectedMemorial?.donor_subject && selectedMemorial.donor_subject !== created.donor_subject) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donor_subject != null && selectedMemorial?.donor_subject != null && selectedMemorial.donor_subject !== created.donor_subject) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.content_hash && selectedMemorial?.content_hash && selectedMemorial.content_hash !== created.content_hash) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.content_hash != null && selectedMemorial?.content_hash != null && selectedMemorial.content_hash !== created.content_hash) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.created_at != null && selectedMemorial?.created_at != null && Number(selectedMemorial.created_at) !== Number(created.created_at)) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.fund_id && selectedMemorial?.fund_id && selectedMemorial.fund_id !== created.fund_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.fund_id != null && selectedMemorial?.fund_id != null && selectedMemorial.fund_id !== created.fund_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        route = 'memorial';
        phase = 'success';
        status = 'Uncharged memorial contribution recorded. Dedication stays PRIVATE. Nothing was charged.';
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
          status = 'Record an uncharged memorial contribution first.';
          return;
        }
        selectedMemorial = rejectCharged(await client.getMemorial(value));
        if (selectedMemorial.dedication_visibility && selectedMemorial.dedication_visibility !== 'PRIVATE') {
          throw new Error('Offertory app refused a public home-parish listing.');
        }
        if (selectedMemorial.dedication_visibility != null && selectedMemorial.dedication_visibility !== 'PRIVATE') {
          throw new Error('Offertory app refused a public home-parish listing.');
        }
        route = 'memorial';
        phase = selectedMemorial?.memorial_id || selectedMemorial?.intent_id ? 'success' : 'empty';
        status = selectedMemorial?.memorial_id || selectedMemorial?.intent_id
          ? 'Uncharged memorial contribution. Dedication stays PRIVATE. Nothing was charged.'
          : 'Record an uncharged memorial contribution first.';
      });
    },
    async quoteGive() {
      return run(async () => {
        requireAllocatableFund();
        const amountCents = parseAmountToCents(amountText);
        if (amountCents == null) throw new Error('Enter an amount of at least $1.00.');
        route = 'give';
        quote = rejectCharged(await client.quoteGive({
          requestId: newRequestId('ofr'),
          fundId: selectedFundId,
          amountCents
        }));
        if (quote.hosted_charge || quote.charged || quote.payment_attempted) {
          throw new Error('Offertory app refused a charged quote.');
        }
        phase = 'success';
        status = `Uncharged quote. Fee 0.00. Policy ${quote.policy_version}. Nothing was charged.`;
      });
    },
    async submitGiveIntent() {
      return run(async () => {
        requireAllocatableFund();
        const amountCents = parseAmountToCents(amountText);
        if (amountCents == null) throw new Error('Enter an amount of at least $1.00.');
        route = 'confirmation';
        const created = rejectAnonymousGive(await client.createDonationIntent({
          requestId: newRequestId('ofr'),
          fundId: selectedFundId,
          amountCents
        }), {status: 'INTENT_RECORDED'});
        if (created.amount_cents != null && Number(created.amount_cents) !== amountCents) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedFundId && created.fund_id && created.fund_id !== selectedFundId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedFundId && created.fund_id != null && created.fund_id !== selectedFundId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        confirmation = rejectAnonymousGive(await client.getConfirmation(created.donor_reference), {status: 'RECORDED'});
        if (created.donor_reference && confirmation?.donor_reference && confirmation.donor_reference !== created.donor_reference) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.donor_reference != null && confirmation?.donor_reference != null && confirmation.donor_reference !== created.donor_reference) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.intent_id && confirmation?.intent_id && confirmation.intent_id !== created.intent_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.intent_id != null && confirmation?.intent_id != null && confirmation.intent_id !== created.intent_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (confirmation?.amount_cents != null && Number(confirmation.amount_cents) !== amountCents) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedFundId && confirmation?.fund_id && confirmation.fund_id !== selectedFundId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (selectedFundId && confirmation?.fund_id != null && confirmation.fund_id !== selectedFundId) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.parish_id && confirmation?.parish_id && confirmation.parish_id !== created.parish_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.parish_id != null && confirmation?.parish_id != null && confirmation.parish_id !== created.parish_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.confirmation_id && confirmation?.confirmation_id && confirmation.confirmation_id !== created.confirmation_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.confirmation_id != null && confirmation?.confirmation_id != null && confirmation.confirmation_id !== created.confirmation_id) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.notice && confirmation?.notice && confirmation.notice !== created.notice) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.notice != null && confirmation?.notice != null && confirmation.notice !== created.notice) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.policy_version && confirmation?.policy_version && confirmation.policy_version !== created.policy_version) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.policy_version != null && confirmation?.policy_version != null && confirmation.policy_version !== created.policy_version) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.idempotent != null && confirmation?.idempotent != null && confirmation.idempotent !== created.idempotent) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.fee_cents != null && confirmation?.fee_cents != null && Number(confirmation.fee_cents) !== Number(created.fee_cents)) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.fee_covered != null && confirmation?.fee_covered != null && confirmation.fee_covered !== created.fee_covered) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.gross_cents != null && confirmation?.gross_cents != null && Number(confirmation.gross_cents) !== Number(created.gross_cents)) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.net_cents != null && confirmation?.net_cents != null && Number(confirmation.net_cents) !== Number(created.net_cents)) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.hosted_checkout_pending != null && confirmation?.hosted_checkout_pending != null && confirmation.hosted_checkout_pending !== created.hosted_checkout_pending) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.anonymous_identifier && confirmation?.anonymous_identifier && confirmation.anonymous_identifier !== created.anonymous_identifier) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        if (created.anonymous_identifier != null && confirmation?.anonymous_identifier != null && confirmation.anonymous_identifier !== created.anonymous_identifier) {
          throw new Error('Offertory app refused a charged or emailed response');
        }
        phase = 'success';
        status = confirmation.notice || 'In-app Offertory record only. No email was sent. No payment was attempted.';
      });
    }
  };
}
