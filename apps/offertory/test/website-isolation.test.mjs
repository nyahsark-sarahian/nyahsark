import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const repo = new URL('../../../', import.meta.url);
const read = (rel) => readFileSync(new URL(rel, repo), 'utf8');

const storefrontPages = [
  'public/index.html',
  'public/catholic/index.html',
  'public/jewish/index.html'
];

const nativeListing = /App Store|Google Play|TestFlight|Expo Go|apps\/offertory|apps\/rosary|apps\/myworks|apps\/parish-assistance|Download the (Offertory|Sarahian Rosary|MyWorks|Parish assistance) app/i;

test('native apps live beside public/ and are not website assets', () => {
  assert.equal(existsSync(new URL('apps/offertory/App.js', repo)), true);
  assert.equal(existsSync(new URL('apps/rosary/App.js', repo)), true);
  assert.equal(existsSync(new URL('apps/myworks/App.js', repo)), true);
  assert.equal(existsSync(new URL('apps/parish-assistance/App.js', repo)), true);
  assert.equal(existsSync(new URL('public/apps', repo)), false);
  const wrangler = read('wrangler.jsonc');
  assert.match(wrangler, /"directory": "\.\/public"/);
  assert.equal(/apps\/(offertory|rosary|myworks|parish-assistance)/.test(wrangler), false);
});

test('nyahsark.com storefront HTML does not list or advertise the native apps', () => {
  for (const page of storefrontPages) {
    const html = read(page);
    assert.equal(nativeListing.test(html), false, page);
    assert.equal(/com\.nyahsark\.(offertory|rosary|myworks|parishassistance)/.test(html), false, page);
  }
  const home = read('public/index.html');
  assert.match(home, /Catholic\/Christian/);
  assert.match(home, /Hebrew\/Jewish/);
  assert.equal(home.includes('href="/offertory"'), false);
  assert.equal(home.includes('href="/rosary"'), false);
  assert.equal(home.includes('href="/myworks"'), false);
  assert.equal(home.includes('href="/parish-assistance"'), false);
});

test('Offertory app source does not submit to stores or charge', () => {
  const app = readFileSync(new URL('../App.js', import.meta.url), 'utf8');
  const json = readFileSync(new URL('../app.json', import.meta.url), 'utf8');
  const notice = readFileSync(new URL('../../shared/theme.mjs', import.meta.url), 'utf8');
  assert.match(app, /uncharged give-intent/i);
  assert.match(app, /APP_NOTICE/);
  assert.match(app, /emptyLabel=\{view\.emptyLabel\}/);
  assert.match(app, /Apply date filter/);
  assert.match(app, /Change first active plan amount/);
  assert.match(app, /Giving history/);
  assert.match(app, /Named intents/);
  assert.match(app, /openSavedParish/);
  assert.match(app, /openHomeParish/);
  assert.match(app, /Reload home parish/);
  assert.match(app, /openBudgetRecord/);
  assert.match(app, /Reload budget/);
  assert.match(app, /statement\?\.items/);
  assert.match(app, /Last confirmation/);
  assert.match(app, /Hosted checkout pending/);
  assert.match(app, /Parish-facing name: hidden/);
  assert.match(app, /Give again/);
  assert.match(app, /openPlan/);
  assert.match(app, /openIntent/);
  assert.match(app, /Reload named intent/);
  assert.match(app, /Reload plan/);
  assert.match(app, /reloadPlan/);
  assert.match(app, /Pause plan/);
  assert.match(app, /Change plan schedule/);
  assert.match(app, /Change plan weekday/);
  assert.match(app, /Select uncharged fund/);
  assert.match(app, /openFund/);
  assert.match(app, /Reload fund/);
  assert.match(app, /Record uncharged daily plan/);
  assert.match(app, /openPost/);
  assert.match(app, /openCampaign/);
  assert.match(app, /Reload announcement/);
  assert.match(app, /Subscribe in-app/);
  assert.match(app, /Reload campaign/);
  assert.match(app, /Reload service time/);
  assert.match(app, /Reload saved parish/);
  assert.match(app, /Reload statement/);
  assert.match(app, /Download private statement/);
  assert.match(app, /Record failed payment/);
  assert.match(app, /last payment:/);
  assert.match(app, /Refuse unsupported-country gift/);
  assert.match(app, /Label event canceled/);
  assert.match(app, /refuseTravelGive/);
  assert.match(app, /cancelCalendarEvent/);
  assert.match(app, /Refuse unsupported payment method/);
  assert.match(app, /Label gift failed/);
  assert.match(app, /Label gift refunded/);
  assert.match(app, /refuseUnsupportedPayment/);
  assert.match(app, /markHistoryFailed/);
  assert.match(app, /remaining /);
  assert.match(app, /Open recorded intent/);
  assert.match(app, /Open published announcement/);
  assert.match(app, /openService/);
  assert.match(app, /Open budget year/);
  assert.match(app, /Save daily set-aside/);
  assert.match(app, /Give from daily set-aside/);
  assert.match(app, /Open Mass or confession time/);
  assert.match(app, /Pastoral intake/);
  assert.match(app, /Parish resources/);
  assert.match(app, /Privacy preferences/);
  assert.match(app, /openPastoralRequest/);
  assert.match(app, /openResource/);
  assert.match(app, /Reload privacy preferences/);
  assert.match(app, /Memorial contributions/);
  assert.match(app, /openMemorial/);
  assert.match(app, /Reload memorial contribution/);
  assert.match(app, /Submit on behalf of another person/);
  assert.match(app, /submitPastoralOnBehalf/);
  assert.match(app, /Travel parishes/);
  assert.match(app, /Save as travel parish/);
  assert.match(app, /Record uncharged campaign pledge/);
  assert.match(app, /Save PRIVATE preferences/);
  assert.match(app, /Revoke home parish preference/);
  assert.match(app, /submitCampaignGift/);
  assert.match(app, /saveTravelParish/);
  assert.match(notice, /not listed, linked, or advertised on nyahsark.com/);
  assert.equal(/itunes\.apple\.com|play\.google\.com|eas submit/.test(app + json), false);
  const config = JSON.parse(json);
  assert.equal(config.expo.extra.appStoreSubmit, false);
  assert.equal(config.expo.extra.liveCharges, false);
  assert.equal(config.expo.extra.liveEmail, false);
  assert.match(read('apps/shared/session-guard.mjs'), /Session expired/);
  assert.match(read('apps/offertory/src/shell.mjs'), /public home-parish/);
});

test('Rosary, MyWorks, and Parish assistance screens use empty labels and stay off the website', () => {
  const rosary = readFileSync(new URL('../../rosary/App.js', import.meta.url), 'utf8');
  const myworks = readFileSync(new URL('../../myworks/App.js', import.meta.url), 'utf8');
  const parish = readFileSync(new URL('../../parish-assistance/App.js', import.meta.url), 'utf8');
  assert.match(rosary, /emptyLabel=\{view\.emptyLabel\}/);
  assert.match(myworks, /emptyLabel=\{view\.emptyLabel\}/);
  assert.match(parish, /emptyLabel=\{view\.emptyLabel\}/);
  assert.match(parish, /openTriage/);
  assert.match(rosary, /canAdvance/);
  assert.match(rosary, /beadGuide/);
  assert.match(rosary, /Resume prayer/);
  assert.match(rosary, /joinedLiveIds/);
  assert.match(rosary, /Tap to select next mystery/);
  assert.match(rosary, /openGroup/);
  assert.match(rosary, /Select mystery/);
  assert.match(rosary, /Open prayer group/);
  assert.match(rosary, /Join coordinated prayer/);
  assert.match(rosary, /openAccount/);
  assert.match(rosary, /Reload prayer account/);
  assert.match(rosary, /Open prayer account/);
  assert.match(rosary, /openLiveSession/);
  assert.match(rosary, /Reload coordinated prayer/);
  assert.match(rosary, /Reload group/);
  assert.match(rosary, /Save quiet hours/);
  assert.match(rosary, /Save weekly reminder schedule/);
  assert.match(rosary, /Tap to select reminder cadence/);
  assert.match(rosary, /selectReminderCadence/);
  assert.match(rosary, /Create organization group/);
  assert.match(rosary, /refreshAccount/);
  assert.match(rosary, /reloadPray/);
  assert.match(rosary, /Reload session/);
  assert.match(rosary, /Reconcile offline checkpoint/);
  assert.match(rosary, /openCapabilities/);
  assert.match(rosary, /Supported matrix/);
  assert.match(rosary, /openReminder/);
  assert.match(rosary, /Reload reminder/);
  assert.match(rosary, /openCapability/);
  assert.match(rosary, /Reload capability/);
  assert.match(rosary, /openDevice/);
  assert.match(rosary, /Reload device/);
  assert.match(rosary, /Recorded diagnostic/);
  assert.match(rosary, /deviceNotices/);
  assert.match(rosary, /Leave this prayer group/);
  assert.match(rosary, /Queue in-app group invite/);
  assert.match(rosary, /Accept in-app invite/);
  assert.match(rosary, /Decline in-app invite/);
  assert.match(rosary, /Refuse lighting command/);
  assert.match(rosary, /Disconnect device/);
  assert.match(rosary, /Create coordinated prayer/);
  assert.match(rosary, /Worldwide count/);
  assert.match(rosary, /Leave coordinated prayer/);
  assert.match(rosary, /Memorial handoff/);
  assert.match(rosary, /openMemorial/);
  assert.match(rosary, /Reload memorial handoff/);
  assert.match(rosary, /Account settings/);
  assert.match(rosary, /openSettings/);
  assert.match(rosary, /Save delivery-off settings/);
  assert.match(rosary, /high contrast/);
  assert.match(rosary, /reduce motion/);
  assert.match(rosary, /Reload account settings/);
  assert.match(rosary, /Create parish group/);
  assert.match(rosary, /createParishGroup/);
  assert.match(myworks, /openProfile/);
  assert.match(myworks, /Reload lay profile/);
  assert.match(myworks, /openPriestReview/);
  assert.match(myworks, /Reload priest review/);
  assert.match(myworks, /Back to priest queue/);
  assert.match(myworks, /Submit on behalf of another person/);
  assert.match(myworks, /openOpportunity/);
  assert.match(myworks, /Request volunteer signup/);
  assert.match(myworks, /openSignup/);
  assert.match(myworks, /openLearnDetail/);
  assert.match(myworks, /Reload opportunity/);
  assert.match(myworks, /Reload resource/);
  assert.match(myworks, /Reload testimony/);
  assert.match(myworks, /Withdraw this testimony/);
  assert.match(myworks, /Open pastoral request/);
  assert.match(myworks, /Open participating church/);
  assert.match(myworks, /Reload church/);
  assert.match(myworks, /openIntention/);
  assert.match(myworks, /Reload request/);
  assert.match(myworks, /Cancel this request/);
  assert.match(myworks, /Tap to select work category/);
  assert.match(myworks, /Reload intention/);
  assert.match(myworks, /Open private prayer intention/);
  assert.match(myworks, /refreshHome/);
  assert.match(myworks, /Parish events/);
  assert.match(myworks, /openEvent/);
  assert.match(myworks, /Reload parish activity/);
  assert.match(myworks, /Subscribe in-app/);
  assert.match(myworks, /Cancel volunteer signup/);
  assert.match(myworks, /Unsubscribe in-app/);
  assert.match(myworks, /Save English private profile/);
  assert.match(myworks, /high contrast/);
  assert.match(myworks, /reduce motion/);
  assert.match(myworks, /Account settings/);
  assert.match(myworks, /Charity programs/);
  assert.match(myworks, /openCharityIntent/);
  assert.match(myworks, /Reload charity handoff/);
  assert.match(myworks, /Submit theological question/);
  assert.match(myworks, /openQuestion/);
  assert.match(myworks, /Reload theological question/);
  assert.equal(myworks.includes('shell.openHome()'), false);
  assert.match(parish, /Decline first proposed assignment/);
  assert.match(parish, /Assign first open request/);
  assert.match(parish, /acceptAndOpen/);
  assert.match(parish, /accepted_assignments/);
  assert.match(parish, /Mark request completed/);
  assert.match(parish, /requestCompleted/);
  assert.match(parish, /Open request notices/);
  assert.match(parish, /Confirm proposed appointment/);
  assert.match(parish, /Select appointment contact/);
  assert.match(parish, /Select assistance category/);
  assert.match(parish, /Reload notices/);
  assert.match(parish, /Correct contact in-app/);
  assert.match(parish, /Withdraw referral/);
  assert.match(parish, /openAccessibilityFact/);
  assert.match(parish, /Open published accessibility fact/);
  assert.match(parish, /Reload accessibility fact/);
  assert.match(parish, /openNotice/);
  assert.match(parish, /Reload notice/);
  assert.match(parish, /openStatusEvent/);
  assert.match(parish, /Reload status event/);
  assert.match(parish, /Reload appointment/);
  assert.match(parish, /Reload captions/);
  assert.match(parish, /openAssignment/);
  assert.match(parish, /Reload assignment/);
  assert.match(parish, /openCategory/);
  assert.match(parish, /proposed sandbox/);
  assert.match(parish, /Reload category/);
  assert.match(parish, /openReferral/);
  assert.match(parish, /Reload referral/);
  assert.match(parish, /openAccommodation/);
  assert.match(parish, /Reload accommodation/);
  assert.match(parish, /Reload triage/);
  assert.match(parish, /Open queued notice/);
  assert.match(parish, /Notification settings/);
  assert.match(parish, /openSettings/);
  assert.match(parish, /Reload notification settings/);
  assert.match(parish, /large text/);
  assert.match(parish, /high contrast/);
  assert.match(parish, /reduce motion/);
  assert.equal(parish.includes('shell.openHome()'), false);
  assert.match(parish, /Propose appointment/);
  assert.match(parish, /Reschedule appointment/);
  assert.match(parish, /rescheduleAppointment/);
  assert.match(parish, /Cancel appointment/);
  assert.match(parish, /cancelAppointment/);
  assert.equal(/itunes\.apple\.com|play\.google\.com/.test(rosary + myworks + parish), false);
});

test('reported app paths exist on this machine', () => {
  const root = fileURLToPath(repo);
  for (const rel of [
    'apps/offertory',
    'apps/rosary',
    'apps/myworks',
    'apps/parish-assistance',
    'apps/shared',
    'apps/shared/NativeChrome.js',
    'apps/shared/test/native-chrome-a11y.test.mjs'
  ]) {
    assert.equal(existsSync(new URL(rel, repo)), true, `${root}${rel}`);
  }
});
