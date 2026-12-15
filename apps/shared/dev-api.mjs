import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {HttpError} from '../../admin/src/http.js';
import {createOffertoryParish, getPublicOffertoryParish, listPublicOffertoryParishes} from '../../admin/src/offertory-parish-service.js';
import {createOffertoryDonationIntent, createOffertoryFund, listOffertoryDonationIntents} from '../../admin/src/offertory-donation-intent-service.js';
import {
  createAnonymousOffertoryDonationIntent,
  getAnnualContributionStatement,
  getPublicDonationConfirmation,
  listPublicOffertoryFunds
} from '../../admin/src/offertory-anonymous-giving-service.js';
import {
  changeParishPost,
  createParishPost,
  createParishServiceTime,
  getPublicParishPosts,
  getPublicParishSchedule
} from '../../admin/src/offertory-parish-content-service.js';
import {
  clearOffertoryHomeParish,
  getOffertoryHomeParish,
  listOffertorySavedParishes,
  removeOffertorySavedParish,
  saveOffertoryParish,
  setOffertoryHomeParish
} from '../../admin/src/offertory-home-parish-service.js';
import {changeOffertoryCampaign, createOffertoryCampaign, listPublicOffertoryCampaigns} from '../../admin/src/offertory-campaign-service.js';
import {getOffertoryGivingBudget, setOffertoryGivingBudget} from '../../admin/src/offertory-giving-budget-service.js';
import {changeOffertoryRecurringPlan, createOffertoryRecurringPlan, listOffertoryRecurringPlans} from '../../admin/src/offertory-recurring-plan-service.js';
import {createRosaryAccount, getRosaryAccount} from '../../admin/src/rosary-account-service.js';
import {
  advanceRosaryPrayerSession,
  completeRosaryPrayerSession,
  startRosaryPrayerSession
} from '../../admin/src/rosary-prayer-service.js';
import {getRosaryReminderPreferences, upsertRosaryReminderPreferences} from '../../admin/src/rosary-reminder-service.js';
import {createRosaryGroup, joinRosaryGroup, listRosaryGroupsForAccount} from '../../admin/src/rosary-group-service.js';
import {
  createRosaryCoordinatedSession,
  joinRosaryCoordinatedSession,
  listLiveRosaryParticipation
} from '../../admin/src/rosary-coordinated-session-service.js';
import {createRosarySupportedCapability, listRosaryDevices, registerRosaryDevice} from '../../admin/src/rosary-device-service.js';
import {createMyWorksProfile, getMyWorksProfile} from '../../admin/src/myworks-profile-service.js';
import {createMyWorksParticipatingChurch, getPublicMyWorksChurch, listPublicMyWorksChurches} from '../../admin/src/myworks-church-service.js';
import {
  createMyWorksPastoralRequest,
  getMyWorksPastoralRequest,
  listMyWorksPastoralRequests
} from '../../admin/src/myworks-pastoral-request-service.js';
import {createMyWorksPrayerIntention, listMyWorksPrayerIntentions} from '../../admin/src/myworks-prayer-intention-service.js';
import {
  createMyWorksMercyOpportunity,
  createMyWorksVolunteerSignup,
  listMyWorksMercyOpportunities
} from '../../admin/src/myworks-mercy-opportunity-service.js';
import {
  createMyWorksEducationalResource,
  createMyWorksTestimony,
  listMyWorksEducationalResources,
  searchMyWorksTestimonies
} from '../../admin/src/myworks-learn-service.js';
import {createParishServiceCategory, listParishServiceCategories} from '../../admin/src/parish-assistance-category-service.js';
import {createParishAssistanceRequest, getParishAssistanceRequest} from '../../admin/src/parish-assistance-request-service.js';
import {
  assignParishAssistanceRequest,
  decideParishAssignment,
  listParishAssignmentsForRequest,
  registerParishVerifiedResponder
} from '../../admin/src/parish-assistance-assignment-service.js';
import {
  listParishNotificationDeliveries,
  recordParishNotificationDelivery
} from '../../admin/src/parish-assistance-notification-service.js';
import {listParishRequestStatusEvents, recordParishRequestStatus} from '../../admin/src/parish-assistance-status-service.js';
import {confirmParishAppointment, getParishAppointment, proposeParishAppointment} from '../../admin/src/parish-assistance-appointment-service.js';
import {
  createAssistanceReferral,
  decideAssistanceReferral,
  publishMinistryProfile,
  recordTriageDecision,
  submitAssistanceTriageRequest
} from '../../admin/src/parish-assistance-triage-service.js';
import {
  getAccessibleMedia,
  listAccessibilityFactsForParish,
  publishAccessibilityFact,
  publishAccessibleMedia,
  submitAccommodationRequest
} from '../../admin/src/parish-accessibility-service.js';
import {LOCAL_OWNER, LOCAL_PRIEST_SUBJECT, openMemoryD1} from './local-d1.mjs';
import {CORS, fail, json, listenHandle, memberActor, readObject} from './local-http.mjs';

async function seed(DB) {
  const actor = LOCAL_OWNER;
  const parish = await createOffertoryParish(DB, {
    requestId: 'offertory-parish-native-0001',
    publicSlug: 'local-sandbox-parish',
    displayName: 'Local sandbox parish (not live)',
    city: 'Brooklyn',
    region: 'NY',
    countryCode: 'US',
    directoryStatus: 'GIVING_ELIGIBLE',
    sourceLabel: 'Local sandbox fixture. Not a live parish. No production giving.',
    sourceAsOf: 1_900_000_000
  }, actor);
  await createOffertoryParish(DB, {
    requestId: 'offertory-parish-native-0002',
    publicSlug: 'local-sandbox-listed',
    displayName: 'Local sandbox listed parish (not giving-eligible)',
    city: 'Queens',
    region: 'NY',
    countryCode: 'US',
    directoryStatus: 'DIRECTORY_VERIFIED',
    sourceLabel: 'Local sandbox fixture. Directory listed only. No production giving.',
    sourceAsOf: 1_900_000_000
  }, actor);
  await createOffertoryParish(DB, {
    requestId: 'offertory-parish-native-0003',
    publicSlug: 'local-sandbox-travel-fr',
    displayName: 'Local sandbox travel parish (France, not giving-eligible)',
    city: 'Paris',
    region: 'IDF',
    countryCode: 'FR',
    directoryStatus: 'DIRECTORY_VERIFIED',
    sourceLabel: 'Local sandbox fixture. Travel directory only. Provider does not support giving.',
    sourceAsOf: 1_900_000_000
  }, actor);
  const fund = await createOffertoryFund(DB, {
    requestId: 'offertory-fund-native-0001',
    parishId: parish.parish_id,
    publicCode: 'general',
    displayName: 'General Offertory'
  }, actor);
  const retiredFund = await createOffertoryFund(DB, {
    requestId: 'offertory-fund-native-0002',
    parishId: parish.parish_id,
    publicCode: 'retired',
    displayName: 'Retired building fund (closed)'
  }, actor);
  await DB.prepare(`UPDATE offertory_funds SET status='RETIRED' WHERE id=?`).bind(retiredFund.fund_id).run();
  const closedCampaignFund = await createOffertoryFund(DB, {
    requestId: 'offertory-fund-native-0003',
    parishId: parish.parish_id,
    publicCode: 'z-closed',
    displayName: 'Closed campaign fund'
  }, actor);
  await createParishServiceTime(DB, {
    requestId: 'offertory-svc-native-0001',
    parishId: parish.parish_id,
    kind: 'MASS',
    weekday: 0,
    startMinute: 540,
    durationMinutes: 60,
    languageCode: 'en',
    locationNote: 'Main church'
  }, actor);
  await createParishServiceTime(DB, {
    requestId: 'offertory-svc-native-0002',
    parishId: parish.parish_id,
    kind: 'CONFESSION',
    weekday: 6,
    startMinute: 960,
    durationMinutes: 45,
    languageCode: 'en',
    locationNote: 'Reconciliation room'
  }, actor);
  const announcement = await createParishPost(DB, {
    requestId: 'offertory-post-native-0001',
    parishId: parish.parish_id,
    postType: 'ANNOUNCEMENT',
    title: 'Local sandbox notice',
    body: 'This parish record is a local fixture. No live parish confirmed these times.'
  }, actor);
  await changeParishPost(DB, {
    requestId: 'offertory-post-native-pub-0001',
    postId: announcement.post_id,
    expectedVersion: 1,
    action: 'PUBLISH'
  }, actor);
  const calendarEvent = await createParishPost(DB, {
    requestId: 'offertory-post-native-0002',
    parishId: parish.parish_id,
    postType: 'EVENT',
    title: 'Local sandbox parish event (not live)',
    body: 'Fixture calendar event. Confirm with the parish office.',
    eventDate: '2026-12-20',
    startMinute: 600
  }, actor);
  await changeParishPost(DB, {
    requestId: 'offertory-post-native-pub-0002',
    postId: calendarEvent.post_id,
    expectedVersion: 1,
    action: 'PUBLISH'
  }, actor);
  const campaign = await createOffertoryCampaign(DB, {
    requestId: 'offertory-campaign-native-0001',
    fundId: fund.fund_id,
    publicCode: 'sandbox-roof',
    title: 'Local sandbox campaign (not live)',
    goalCents: 10_000
  }, actor);
  await changeOffertoryCampaign(DB, {
    requestId: 'offertory-campaign-native-act-0001',
    campaignId: campaign.campaign_id,
    expectedVersion: 1,
    action: 'ACTIVATE'
  }, actor);
  const closedCampaign = await createOffertoryCampaign(DB, {
    requestId: 'offertory-campaign-native-0002',
    fundId: closedCampaignFund.fund_id,
    publicCode: 'sandbox-closed',
    title: 'Local sandbox closed campaign (not live)',
    goalCents: 10_000
  }, actor);
  await changeOffertoryCampaign(DB, {
    requestId: 'offertory-campaign-native-act-0002',
    campaignId: closedCampaign.campaign_id,
    expectedVersion: 1,
    action: 'ACTIVATE'
  }, actor);
  await changeOffertoryCampaign(DB, {
    requestId: 'offertory-campaign-native-close-0002',
    campaignId: closedCampaign.campaign_id,
    expectedVersion: 2,
    action: 'CLOSE'
  }, actor);
  const church = await createMyWorksParticipatingChurch(DB, {
    requestId: 'myworks-church-native-0001',
    publicSlug: 'local-sandbox-church',
    displayName: 'Local sandbox church (not live)',
    city: 'Brooklyn',
    region: 'NY',
    countryCode: 'US',
    directoryStatus: 'DIRECTORY_VERIFIED',
    sourceLabel: 'Local sandbox fixture. Not a live church.',
    sourceAsOf: 1_900_000_000
  }, actor);
  await createMyWorksMercyOpportunity(DB, {
    requestId: 'myworks-mercy-native-0001',
    publicSlug: 'local-sandbox-mercy',
    title: 'Local sandbox corporal work (not live)',
    workCategory: 'CORPORAL',
    summary: 'Local fixture. Volunteer signup is requested, not dispatched.',
    capacity: 10
  }, actor);
  await createMyWorksMercyOpportunity(DB, {
    requestId: 'myworks-mercy-native-0002',
    publicSlug: 'local-sandbox-spiritual',
    title: 'Local sandbox spiritual work (not live)',
    workCategory: 'SPIRITUAL',
    summary: 'Local fixture. Instruct the ignorant. Volunteer signup is requested, not dispatched.',
    capacity: 8
  }, actor);
  await createMyWorksEducationalResource(DB, {
    requestId: 'myworks-learn-native-0001',
    publicSlug: 'local-sandbox-guide',
    resourceKind: 'GUIDE',
    title: 'Local sandbox guide (not live)',
    summary: 'Local fixture. Not a published pastoral letter.'
  }, actor);
  await createMyWorksEducationalResource(DB, {
    requestId: 'myworks-learn-native-0002',
    publicSlug: 'local-sandbox-article',
    resourceKind: 'ARTICLE',
    title: 'Local sandbox article (not live)',
    summary: 'Local fixture article. Not dispatched pastoral teaching.'
  }, actor);
  await createMyWorksTestimony(DB, {
    requestId: 'myworks-testimony-native-0001',
    publicSlug: 'local-sandbox-mercy-story',
    title: 'Local sandbox testimony (not live)',
    speakerRole: 'LAY',
    subjectTags: ['mercy'],
    mediaRef: 'local-sandbox-media-ref'
  }, actor);
  const host = await createRosaryAccount(DB, {
    requestId: 'rosary-host-native-0001',
    accountSubject: 'rosary-host-0001',
    displayName: 'Local sandbox host',
    preferredLanguage: 'en'
  }, actor);
  const joinableGroup = await createRosaryGroup(DB, {
    requestId: 'rosary-group-native-0001',
    creatorAccountId: host.account_id,
    publicSlug: 'local-sandbox-circle',
    displayName: 'Local sandbox prayer circle',
    groupKind: 'PARISH'
  }, actor);
  const liveSession = await createRosaryCoordinatedSession(DB, {
    requestId: 'rosary-live-native-0001',
    publicSlug: 'local-sandbox-live',
    title: 'Local sandbox coordinated Rosary (not live)',
    mysterySet: 'JOYFUL',
    startsAt: 1_900_000_000
  }, actor);
  const capability = await createRosarySupportedCapability(DB, {
    requestId: 'rosary-cap-native-0001',
    modelCode: 'sandbox-bead',
    displayName: 'Local sandbox bead (not live)',
    firmwareMin: '0.0.1',
    transport: 'UNKNOWN',
    pairingSupported: true,
    lightingSupported: false,
    offlinePrayerSupported: true
  }, actor);
  await createRosarySupportedCapability(DB, {
    requestId: 'rosary-cap-native-0002',
    modelCode: 'sandbox-lighted',
    displayName: 'Local sandbox lighted bead (refused)',
    firmwareMin: '0.0.1',
    transport: 'UNKNOWN',
    pairingSupported: true,
    lightingSupported: true,
    offlinePrayerSupported: false
  }, actor);
  const category = await createParishServiceCategory(DB, {
    requestId: 'parish-cat-native-0001',
    publicCode: 'homebound',
    displayName: 'Homebound Communion',
    sortOrder: 1
  }, actor);
  const proposedParishCategories = [
    ['anointing', 'Anointing of the Sick (proposed sandbox)', 2],
    ['hospital-visits', 'Hospital and nursing-home visits (proposed sandbox)', 3],
    ['pastoral-appointment', 'Nonemergency pastoral appointment (proposed sandbox)', 4],
    ['confession', 'Confession scheduling (proposed sandbox)', 5],
    ['baptism-inquiry', 'Baptism inquiry (proposed sandbox)', 6],
    ['marriage-inquiry', 'Marriage inquiry (proposed sandbox)', 7],
    ['bereavement', 'Bereavement support (proposed sandbox)', 8],
    ['pastoral-counseling', 'Pastoral counseling (proposed sandbox)', 9],
    ['other-assistance', 'Other parish assistance (proposed sandbox)', 10]
  ];
  const extraCategories = [];
  for (const [publicCode, displayName, sortOrder] of proposedParishCategories) {
    extraCategories.push(await createParishServiceCategory(DB, {
      requestId: `parish-cat-native-${String(sortOrder).padStart(4, '0')}`,
      publicCode,
      displayName,
      sortOrder
    }, actor));
  }
  await createParishServiceCategory(DB, {
    requestId: 'parish-cat-native-0101',
    publicCode: 'homebound-followup',
    displayName: 'Homebound follow-up (proposed sandbox)',
    sortOrder: 11,
    parentId: category.category_id
  }, actor);
  const hospitalCategory = extraCategories.find((item) => item.public_code === 'hospital-visits');
  const anointingCategory = extraCategories.find((item) => item.public_code === 'anointing');
  if (hospitalCategory?.category_id) {
    await createParishServiceCategory(DB, {
      requestId: 'parish-cat-native-0102',
      publicCode: 'nursing-home-visit',
      displayName: 'Nursing-home visit (proposed sandbox)',
      sortOrder: 12,
      parentId: hospitalCategory.category_id
    }, actor);
  }
  if (anointingCategory?.category_id) {
    await createParishServiceCategory(DB, {
      requestId: 'parish-cat-native-0103',
      publicCode: 'anointing-inquiry',
      displayName: 'Anointing inquiry (proposed sandbox)',
      sortOrder: 13,
      parentId: anointingCategory.category_id
    }, actor);
  }
  const responder = await registerParishVerifiedResponder(DB, {
    requestId: 'parish-resp-native-0001',
    accountSubject: LOCAL_PRIEST_SUBJECT,
    role: 'PRIEST',
    organizationLabel: 'Local sandbox parish (not live)'
  }, actor);
  await publishAccessibilityFact(DB, {
    requestId: 'parish-acc-fact-native-0001',
    parishPublicId: parish.parish_id,
    featureCategory: 'ENTRANCE',
    factSummary: 'Local sandbox ramp note. Not a live parish survey.',
    limitationsNote: 'Fixture only.',
    verifiedOnDate: '2026-12-01'
  }, actor);
  const ministry = await publishMinistryProfile(DB, {
    requestId: 'parish-min-native-0001',
    parishId: parish.parish_id,
    publicSlug: 'local-sandbox-ministry',
    displayName: 'Local sandbox ministry (not live)',
    serviceArea: 'Brooklyn sandbox',
    capacityNote: 'Human review only. No aid is promised.',
    verifiedAt: 1_900_000_000
  }, actor);
  const accessibleMedia = await publishAccessibleMedia(DB, {
    requestId: 'parish-acc-media-native-0001',
    mediaPublicId: 'acc-pub-media-0001',
    languageTag: 'en',
    captionStatus: 'PUBLISHED',
    transcriptStatus: 'NONE',
    title: 'Local sandbox captions (not live)',
    mediaRef: 'local-sandbox-caption-ref'
  }, actor);
  return {parish, fund, church, category, responder, campaign, host, joinableGroup, liveSession, ministry, capability, accessibleMedia};
}

async function listSubmittedPastoral(DB) {
  const rows = await DB.prepare(
    `SELECT id,requester_subject,category,summary,urgency,status,immediate_availability_promised,created_at
     FROM myworks_pastoral_requests WHERE status='SUBMITTED'
     ORDER BY created_at DESC,id ASC LIMIT 50`
  ).all();
  return {
    routing: 'HUMAN',
    dispatch: false,
    immediate_availability_promised: false,
    items: (rows?.results || []).map((row) => ({
      request_id: row.id,
      requester_subject: row.requester_subject,
      category: row.category,
      summary: row.summary,
      urgency: row.urgency,
      status: row.status,
      immediate_availability_promised: false,
      dispatch: false,
      routing: 'HUMAN',
      emergency_guidance: 'If this is a medical or safety emergency, call 911 or your local emergency number. MyWorks never promises immediate priest availability.',
      created_at: Number(row.created_at)
    }))
  };
}

async function listMinisterQueue(DB) {
  const open = await DB.prepare(
    `SELECT id,category_id,requester_subject,summary,status,created_at
     FROM parish_assistance_requests WHERE status='SUBMITTED'
     ORDER BY created_at DESC,id ASC LIMIT 50`
  ).all();
  const proposed = await DB.prepare(
    `SELECT id,request_id,responder_subject,responder_role,state,reason,created_at
     FROM parish_request_assignments WHERE state='PROPOSED'
     ORDER BY created_at DESC,id ASC LIMIT 50`
  ).all();
  const accepted = await DB.prepare(
    `SELECT id,request_id,responder_subject,responder_role,state,reason,created_at
     FROM parish_request_assignments WHERE state='ACCEPTED'
     ORDER BY created_at DESC,id ASC LIMIT 50`
  ).all();
  const mapAssignment = (row) => ({
    assignment_id: row.id,
    request_id: row.request_id,
    responder_subject: row.responder_subject,
    responder_role: row.responder_role,
    state: row.state,
    reason: row.reason,
    created_at: Number(row.created_at)
  });
  return {
    routing: 'HUMAN',
    emergency: false,
    open_requests: (open?.results || []).map((row) => ({
      request_id: row.id,
      category_id: row.category_id,
      requester_subject: row.requester_subject,
      summary: row.summary,
      status: row.status,
      created_at: Number(row.created_at)
    })),
    proposed_assignments: (proposed?.results || []).map(mapAssignment),
    accepted_assignments: (accepted?.results || []).map(mapAssignment)
  };
}

async function listAppointmentsForRequest(DB, assistanceRequestId) {
  const rows = await DB.prepare(
    `SELECT id,assignment_id,starts_at,ends_at,timezone,contact_mode,state,version
     FROM parish_appointments WHERE request_id=?
     ORDER BY starts_at ASC,id ASC`
  ).bind(assistanceRequestId).all();
  return (rows?.results || []).map((row) => ({
    appointment_id: row.id,
    assignment_id: row.assignment_id,
    starts_at: Number(row.starts_at),
    ends_at: Number(row.ends_at),
    timezone: row.timezone,
    contact_mode: row.contact_mode,
    state: row.state,
    version: Number(row.version)
  }));
}

async function listMineAssistance(DB, subject) {
  const rows = await DB.prepare(
    `SELECT id,category_id,summary,status,created_at
     FROM parish_assistance_requests WHERE requester_subject=?
     ORDER BY created_at DESC,id ASC LIMIT 50`
  ).bind(subject).all();
  return {
    items: (rows?.results || []).map((row) => ({
      request_id: row.id,
      category_id: row.category_id,
      summary: row.summary,
      status: row.status,
      created_at: Number(row.created_at)
    }))
  };
}

export async function createLocalNativeApi() {
  const {sqlite, DB} = await openMemoryD1();
  const seedData = await seed(DB);
  const parishPreferenceStore = new Map();
  const myworksSettingsStore = new Map();
  const myworksEventSubscribeStore = new Map();
  const rosaryInviteStore = new Map();
  const rosarySettingsStore = new Map();
  const rosaryDeviceNoticeStore = new Map();
  const offertoryPostSubscribeStore = new Map();
  const offertoryEarmarkStore = new Map();
  const offertoryStatementDownloadStore = new Map();
  const offertoryPreferenceStore = new Map();
  const offertoryPlanFailureStore = new Map();
  const offertoryCanceledPostStore = new Map();
  const offertoryHistoryStore = new Map();
  const rosaryReconcileStore = new Map();
  const myworksTestimonyWithdrawStore = new Map();
  const myworksInterviewStore = new Map();
  const myworksTestimonyArchiveStore = new Map();
  const myworksQuestionReviewStore = new Map();
  const offertoryResourceContactStore = new Map();
  const offertorySupportStore = new Map();
  const parishContactStore = new Map();
  const parishAssignmentStore = new Map();

  async function handle(request) {
    const url = new URL(request.url);
    try {
      if (request.method === 'OPTIONS') return new Response(null, {status: 204, headers: CORS});
      const offertory = await handleOffertory(DB, request, url, {
        offertoryPostSubscribeStore,
        offertoryEarmarkStore,
        offertoryStatementDownloadStore,
        offertoryPreferenceStore,
        offertoryPlanFailureStore,
        offertoryCanceledPostStore,
        offertoryHistoryStore,
        offertoryResourceContactStore,
        offertorySupportStore
      });
      if (offertory) return offertory;
      const rosary = await handleRosary(DB, request, url, {
        rosaryInviteStore,
        rosarySettingsStore,
        rosaryDeviceNoticeStore,
        rosaryReconcileStore
      });
      if (rosary) return rosary;
      const myworks = await handleMyWorks(DB, request, url, {
        myworksSettingsStore,
        myworksEventSubscribeStore,
        myworksTestimonyWithdrawStore,
        myworksInterviewStore,
        myworksTestimonyArchiveStore,
        myworksQuestionReviewStore
      });
      if (myworks) return myworks;
      const parish = await handleParish(
        DB,
        request,
        url,
        seedData,
        parishPreferenceStore,
        parishContactStore,
        parishAssignmentStore
      );
      if (parish) return parish;
      throw new HttpError(404, 'Not found');
    } catch (error) {
      return fail(error);
    }
  }

  return {
    handle,
    ...seedData,
    close() { sqlite.close(); }
  };
}

export async function createLocalOffertoryApi() {
  return createLocalNativeApi();
}

async function firstEligibleOffertoryFund(database) {
  return database.prepare(
    `SELECT f.id FROM offertory_funds f
     JOIN offertory_parishes p ON p.id=f.parish_id
     WHERE f.status='ACTIVE' AND p.giving_eligible=1
     ORDER BY f.created_at ASC,f.id ASC LIMIT 1`
  ).first();
}

async function createUnchargedHandoffIntent(database, actor, body, extra = {}) {
  const fundId = typeof body.fund_id === 'string' && body.fund_id.trim()
    ? body.fund_id.trim()
    : (await firstEligibleOffertoryFund(database))?.id;
  if (!fundId) throw new HttpError(409, 'No giving-eligible Offertory fund is recorded');
  const created = await createOffertoryDonationIntent(database, {
    requestId: body.request_id,
    fundId,
    amountCents: Number.isSafeInteger(body.amount_cents) ? body.amount_cents : 100,
    visibility: 'NAMED'
  }, actor);
  return {
    ...created,
    charged: false,
    payment_attempted: false,
    live_email: false,
    ...extra
  };
}

async function getUnchargedHandoffIntent(database, actor, intentId, extra = {}, notFound = 'Donation handoff not found') {
  const row = await database.prepare(
    `SELECT id,parish_id,fund_id,donor_reference,visibility,amount_cents,currency_code,status,payment_attempted,created_at
     FROM offertory_donation_intents WHERE id=? AND donor_subject=?`
  ).bind(intentId, actor.subject).first();
  if (!row) throw new HttpError(404, notFound);
  return {
    intent_id: row.id,
    parish_id: row.parish_id,
    fund_id: row.fund_id,
    donor_reference: row.donor_reference,
    visibility: row.visibility,
    amount_cents: Number(row.amount_cents),
    currency_code: row.currency_code,
    status: row.status,
    payment_attempted: Number(row.payment_attempted) === 1,
    charged: false,
    live_email: false,
    created_at: Number(row.created_at),
    ...extra
  };
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function reminderCadence(body) {
  return body?.cadence === 'DAILY' || body?.cadence === 'WEEKLY' ? body.cadence : 'CUSTOM_OFF';
}

async function cancelMyWorksPastoralRequest(database, actor, assistanceRequestId, requestId) {
  if (typeof requestId !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) {
    throw new HttpError(400, 'Request is invalid');
  }
  const record = await getMyWorksPastoralRequest(database, assistanceRequestId, actor);
  if (record.status === 'CANCELLED') {
    return {...record, dispatch: false, routing: 'HUMAN', immediate_availability_promised: false, idempotent: true};
  }
  if (record.status !== 'SUBMITTED') {
    throw new HttpError(409, 'Pastoral request cannot be cancelled');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.myworks-pastoral-request.v1',
    requester_subject: record.requester_subject,
    category: record.category,
    for_self: record.for_self,
    authority_note: record.authority_note,
    summary: record.summary,
    urgency: record.urgency,
    status: 'CANCELLED',
    emergency_guidance_shown: record.emergency_guidance_shown,
    immediate_availability_promised: false,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.myworks-pastoral-request-cancel.v1',
    request_id: requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM myworks_pastoral_request_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) {
      throw new HttpError(409, 'MyWorks pastoral cancel retry conflicts with the original request');
    }
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const commandId = `myworks-rcmd-${(await sha256Hex(`${requestId}\ncancel`)).slice(0, 32)}`;
  const result = {
    ...record,
    status: 'CANCELLED',
    content_hash: contentHash,
    content_version: Number(record.content_version || 1) + 1,
    dispatch: false,
    routing: 'HUMAN',
    immediate_availability_promised: false
  };
  await database.batch([
    database.prepare(
      `UPDATE myworks_pastoral_requests
       SET status='CANCELLED',content_version=content_version+1,content_hash=?,updated_at=unixepoch()
       WHERE id=? AND status='SUBMITTED'`
    ).bind(contentHash, assistanceRequestId),
    database.prepare(
      `INSERT INTO myworks_pastoral_request_commands(
        id,request_record_id,request_id,request_hash,action,result_json
      ) VALUES(?,?,?,?,'CANCEL',?)`
    ).bind(commandId, assistanceRequestId, requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

const OFFERTORY_POLICY_VERSION = 'offertory-sandbox-v1';

function overlayPublicOpportunity(item) {
  const capacity = Number(item.capacity || 0);
  const signupCount = Number(item.signup_count || 0);
  return {
    ...item,
    seats_remaining: Math.max(0, capacity - signupCount),
    volunteer_subjects_exposed: false,
    accommodation_notes_exposed: false,
    live_payment_executed: false,
    ai_eligibility: false,
    faith_scope: 'CATHOLIC',
    dispatch: false
  };
}

function overlayVolunteerSignup(row) {
  const status = row.status || 'REQUESTED';
  return {
    signup_id: row.id || row.signup_id,
    opportunity_id: row.opportunity_id,
    volunteer_subject: row.volunteer_subject,
    status,
    accommodation_note: row.accommodation_note,
    content_hash: row.content_hash,
    dispatch: false,
    live_email: false,
    served: false,
    human_confirmed: status === 'CONFIRMED',
    faith_scope: row.faith_scope || 'CATHOLIC'
  };
}

function overlayInterview(row) {
  return {
    interview_id: row.interview_id,
    draft: true,
    published: false,
    consent_recorded: true,
    contributor_approved: false,
    biographical: true,
    dispatch: false,
    live_email: false,
    status: 'DRAFT',
    created_at: row.created_at
  };
}

function overlayRecurringPlan(item, store) {
  const planId = item.plan_id || item.id;
  const cadence = String(item.cadence || '').toUpperCase();
  return {
    ...item,
    plan_id: planId,
    timezone: item.timezone || 'America/New_York',
    policy_version: OFFERTORY_POLICY_VERSION,
    dst_observed: true,
    month_end_adjusted: cadence === 'MONTHLY',
    charged: false,
    payment_attempted: false,
    scheduled_charge_enabled: false,
    last_payment_status: store?.get(planId)?.last_payment_status || item.last_payment_status || null,
    charged_extra: false
  };
}

function overlayParishNotice(row) {
  return {
    ...row,
    sensitive_payload: false,
    live_email: false
  };
}

function overlayLegalResource(item) {
  return {
    ...item,
    legal_product: false,
    cemetery_reservation: false,
    legal_determination: false,
    automatic_commitment: false,
    human_follow_up: true,
    professional_referral: true,
    live_email: false,
    charged: false
  };
}

function overlayAssignment(row, store) {
  const id = row.assignment_id || row.id;
  const overlay = store?.get(id) || {};
  const accepted = row.state === 'ACCEPTED' || overlay.scheduler_active === true;
  return {
    ...row,
    assignment_id: id,
    assignment_phase: accepted ? 'ACTIVE' : (row.state || 'PROPOSED'),
    scheduler_active: accepted,
    in_service: false,
    full_notes: false,
    restricted_notes: true,
    notes_redacted: true,
    live_email: false,
    emergency: false
  };
}

function overlayAccessibleMedia(row) {
  return {
    ...row,
    live_recording: false,
    live_stream: false,
    live_storage: false,
    file_uploaded: false,
    published_captions_only: true,
    live_email: false,
    aid_promised: false
  };
}

function overlaySupportCase(row) {
  return {
    ...row,
    live_email: false,
    charged: false,
    card_on_file: false,
    hosted_charge: false,
    human_handling: true,
    automated_resolution: false
  };
}

function overlayQuestion(row, store) {
  const id = row.id || row.intention_id || row.question_id;
  const reviewed = store?.get(id) || {};
  const delivered = reviewed.delivered === true;
  return {
    question_id: id,
    intention_id: id,
    question_text: row.intention_text || row.question_text,
    privacy_scope: row.privacy_scope,
    moderation_state: row.moderation_state,
    consent_recorded: row.consent_recorded === 1 || row.consent_recorded === true,
    faith_scope: 'CATHOLIC',
    theological_question: true,
    autonomous_answer: false,
    human_review: true,
    safety_review: true,
    delivered,
    review_state: delivered ? 'DELIVERED' : 'SUBMITTED',
    dispatch: false,
    live_email: false,
    created_at: row.created_at == null ? undefined : Number(row.created_at)
  };
}

function withDailySetAside(payload, actor, year, store) {
  const saved = store?.get(`${actor.subject}:${Number(year)}`) || {};
  const annual = Number.isInteger(payload.annual_budget_cents) ? payload.annual_budget_cents : 0;
  const planned = Number.isInteger(payload.planned_total_cents) ? payload.planned_total_cents : 0;
  return {
    ...payload,
    daily_set_aside_cents: Number.isInteger(saved.daily_set_aside_cents) ? saved.daily_set_aside_cents : 0,
    money_held: false,
    settled_cents: 0,
    remaining_cents: Number.isInteger(payload.remaining_cents) ? payload.remaining_cents : annual - planned
  };
}

function decorateIntentHistory(item, actor, store) {
  const overlay = store?.get(`${actor.subject}:${item.intent_id}`) || {};
  const displayStatus = overlay.display_status || (item.status === 'INTENT_RECORDED' ? 'PENDING' : item.status);
  return {
    ...item,
    charged: false,
    display_status: displayStatus,
    failed: displayStatus === 'FAILED',
    refunded: displayStatus === 'REFUNDED',
    pending: displayStatus === 'PENDING',
    policy_version: OFFERTORY_POLICY_VERSION
  };
}

function withProviderSupport(item) {
  const country = String(item.country_code || '').toUpperCase();
  const givingEligible = item.giving_eligible === true;
  return {
    ...item,
    giving_eligible: givingEligible,
    provider_supported: country === 'US' && givingEligible,
    catholic_only: true,
    jewish_service: false,
    merchandise_checkout: false,
    faith_scope: 'CATHOLIC'
  };
}

function withCanceledFlag(item, store) {
  return {
    ...item,
    canceled: store?.get(item.post_id) === true
  };
}

async function listFundsWithClosed(database, slug) {
  const payload = await listPublicOffertoryFunds(database, slug);
  const parish = await database.prepare(
    'SELECT id FROM offertory_parishes WHERE public_slug=?'
  ).bind(slug).first();
  const closed = parish
    ? await database.prepare(
        `SELECT id,public_code,display_name,status FROM offertory_funds
         WHERE parish_id=? AND status IN ('SUSPENDED','RETIRED')
         ORDER BY public_code ASC,id ASC`
      ).bind(parish.id).all()
    : {results: []};
  const retired = (closed?.results ?? closed ?? []).map((row) => ({
    fund_id: row.id,
    public_code: row.public_code,
    display_name: row.display_name,
    status: row.status,
    allocatable: false
  }));
  return {
    ...payload,
    items: [
      ...(payload.items || []).map((item) => ({
        ...item,
        status: item.status || 'ACTIVE',
        allocatable: item.status ? item.status === 'ACTIVE' : true
      })),
      ...retired
    ]
  };
}

async function listCampaignsWithClosed(database, slug) {
  const payload = await listPublicOffertoryCampaigns(database, slug);
  const parish = await database.prepare(
    'SELECT id FROM offertory_parishes WHERE public_slug=?'
  ).bind(slug).first();
  const closed = parish
    ? await database.prepare(
        `SELECT id,public_code,title,goal_cents,status FROM offertory_campaigns
         WHERE parish_id=? AND status='CLOSED' ORDER BY public_code ASC,id ASC`
      ).bind(parish.id).all()
    : {results: []};
  const expired = (closed?.results ?? closed ?? []).map((row) => ({
    campaign_id: row.id,
    public_code: row.public_code,
    title: row.title,
    goal_cents: Number(row.goal_cents),
    pledged_cents: 0,
    intent_count: 0,
    percent_pledged: 0,
    received_cents: 0,
    received_basis: 'NO_PAYMENTS_PROCESSED',
    status: 'CLOSED',
    accepting_gifts: false,
    expired: true
  }));
  return {
    ...payload,
    items: [
      ...(payload.items || []).map((item) => ({
        ...item,
        status: item.status || 'ACTIVE',
        accepting_gifts: item.status ? item.status === 'ACTIVE' : true,
        expired: item.status === 'CLOSED'
      })),
      ...expired
    ]
  };
}

async function rosarySettingsBundle(database, actor, overlay = {}) {
  const account = await getRosaryAccount(database, actor.subject);
  const reminders = await getRosaryReminderPreferences(database, account.account_id);
  return {
    account_id: account.account_id,
    preferred_language: account.preferred_language || 'en',
    faith_scope: account.faith_scope || 'CATHOLIC',
    reminders: {
      ...reminders,
      live_email: false,
      delivery_guaranteed: false,
      channel: reminders.channel || 'NONE',
      enabled: false
    },
    large_text: overlay.large_text === true,
    high_contrast: overlay.high_contrast === true,
    reduce_motion: overlay.reduce_motion === true,
    live_email: false,
    delivery_guaranteed: false,
    hardware: false,
    hebrew_yiddish_approved: false
  };
}

async function handleOffertory(DB, request, url, stores = {}) {
  if (request.method === 'GET' && url.pathname === '/api/offertory/parishes') {
    const allowed = new Set(['q', 'country']);
    if ([...url.searchParams.keys()].some((key) => !allowed.has(key))) throw new HttpError(404, 'Not found');
    const payload = await listPublicOffertoryParishes(DB, {
      query: url.searchParams.get('q') || '',
      countryCode: url.searchParams.get('country') || ''
    });
    return json({
      ...payload,
      catholic_only: true,
      jewish_service: false,
      merchandise_checkout: false,
      items: (payload.items || []).map(withProviderSupport)
    }, 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  const parishMatch = /^\/api\/offertory\/parishes\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && parishMatch) {
    if (url.search) throw new HttpError(404, 'Not found');
    return json(withProviderSupport(await getPublicOffertoryParish(DB, decodeURIComponent(parishMatch[1]))), 200, {
      'X-Offertory-Scope': 'CATHOLIC'
    });
  }
  const fundsMatch = /^\/api\/offertory\/parishes\/([^/]+)\/funds$/.exec(url.pathname);
  if (request.method === 'GET' && fundsMatch) {
    if (url.search) throw new HttpError(404, 'Not found');
    return json(await listFundsWithClosed(DB, decodeURIComponent(fundsMatch[1])), 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  const fundGet = /^\/api\/offertory\/funds\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && fundGet) {
    memberActor(request);
    const row = await DB.prepare(
      `SELECT id,parish_id,public_code,display_name,status FROM offertory_funds WHERE id=?`
    ).bind(decodeURIComponent(fundGet[1])).first();
    if (!row) throw new HttpError(404, 'Offertory fund not found');
    return json({
      fund_id: row.id,
      parish_id: row.parish_id,
      public_code: row.public_code,
      display_name: row.display_name,
      status: row.status,
      allocatable: row.status === 'ACTIVE',
      closed: row.status !== 'ACTIVE',
      charged: false,
      payments_processed: false
    }, 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  const scheduleMatch = /^\/api\/offertory\/parishes\/([^/]+)\/schedule$/.exec(url.pathname);
  if (request.method === 'GET' && scheduleMatch) {
    if (url.search) throw new HttpError(404, 'Not found');
    const payload = await getPublicParishSchedule(DB, decodeURIComponent(scheduleMatch[1]));
    return json({
      ...payload,
      parish_confirmed: false,
      freshness: 'UNKNOWN',
      stale: true,
      timezone: 'America/New_York'
    }, 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  const serviceGet = /^\/api\/offertory\/service-times\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && serviceGet) {
    memberActor(request);
    const row = await DB.prepare(
      `SELECT id,kind,weekday,start_minute,duration_minutes,language_code,location_note,parish_confirmed
       FROM offertory_parish_service_times WHERE id=? AND status='ACTIVE'`
    ).bind(decodeURIComponent(serviceGet[1])).first();
    if (!row) throw new HttpError(404, 'Service time not found');
    return json({
      service_time_id: row.id,
      kind: row.kind,
      weekday: Number(row.weekday),
      start_minute: Number(row.start_minute),
      duration_minutes: row.duration_minutes == null ? null : Number(row.duration_minutes),
      language_code: row.language_code,
      location_note: row.location_note ?? null,
      parish_confirmed: Number(row.parish_confirmed) === 1,
      freshness: 'UNKNOWN',
      stale: true,
      timezone: 'America/New_York'
    }, 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  const postsMatch = /^\/api\/offertory\/parishes\/([^/]+)\/posts$/.exec(url.pathname);
  if (request.method === 'GET' && postsMatch) {
    if ([...url.searchParams.keys()].some((key) => key !== 'from')) throw new HttpError(404, 'Not found');
    const payload = await getPublicParishPosts(DB, decodeURIComponent(postsMatch[1]), {
      from: url.searchParams.get('from') || ''
    });
    return json({
      ...payload,
      items: (payload.items || []).map((item) => withCanceledFlag(item, stores.offertoryCanceledPostStore))
    }, 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  const postGet = /^\/api\/offertory\/posts\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && postGet) {
    const actor = memberActor(request);
    const row = await DB.prepare(
      `SELECT id,post_type,title,body,event_date,start_minute
       FROM offertory_parish_posts WHERE id=? AND status='PUBLISHED'`
    ).bind(decodeURIComponent(postGet[1])).first();
    if (!row) throw new HttpError(404, 'Announcement not found');
    return json({
      post_id: row.id,
      post_type: row.post_type,
      title: row.title,
      body: row.body,
      event_date: row.event_date ?? null,
      start_minute: row.start_minute == null ? null : Number(row.start_minute),
      subscribed: Boolean(stores.offertoryPostSubscribeStore?.get(`${actor.subject}:${row.id}`)?.subscribed),
      canceled: stores.offertoryCanceledPostStore?.get(row.id) === true,
      live_email: false
    }, 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  const subscribePost = /^\/api\/offertory\/posts\/([^/]+)\/subscribe$/.exec(url.pathname);
  if (request.method === 'POST' && subscribePost) {
    const actor = memberActor(request);
    const postId = decodeURIComponent(subscribePost[1]);
    const row = await DB.prepare(
      `SELECT id,post_type,title,body,event_date,start_minute
       FROM offertory_parish_posts WHERE id=? AND status='PUBLISHED'`
    ).bind(postId).first();
    if (!row) throw new HttpError(404, 'Announcement not found');
    stores.offertoryPostSubscribeStore?.set(`${actor.subject}:${postId}`, {
      post_id: postId,
      subscribed: true,
      live_email: false
    });
    return json({
      post_id: row.id,
      post_type: row.post_type,
      title: row.title,
      body: row.body,
      event_date: row.event_date ?? null,
      start_minute: row.start_minute == null ? null : Number(row.start_minute),
      subscribed: true,
      canceled: stores.offertoryCanceledPostStore?.get(postId) === true,
      live_email: false
    }, 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  const unsubscribePost = /^\/api\/offertory\/posts\/([^/]+)\/unsubscribe$/.exec(url.pathname);
  if (request.method === 'POST' && unsubscribePost) {
    const actor = memberActor(request);
    const postId = decodeURIComponent(unsubscribePost[1]);
    const row = await DB.prepare(
      `SELECT id,post_type,title,body,event_date,start_minute
       FROM offertory_parish_posts WHERE id=? AND status='PUBLISHED'`
    ).bind(postId).first();
    if (!row) throw new HttpError(404, 'Announcement not found');
    stores.offertoryPostSubscribeStore?.delete(`${actor.subject}:${postId}`);
    return json({
      post_id: row.id,
      post_type: row.post_type,
      title: row.title,
      body: row.body,
      event_date: row.event_date ?? null,
      start_minute: row.start_minute == null ? null : Number(row.start_minute),
      subscribed: false,
      canceled: stores.offertoryCanceledPostStore?.get(postId) === true,
      live_email: false
    }, 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  const cancelPost = /^\/api\/offertory\/posts\/([^/]+)\/cancel$/.exec(url.pathname);
  if (request.method === 'POST' && cancelPost) {
    const actor = memberActor(request);
    const postId = decodeURIComponent(cancelPost[1]);
    const row = await DB.prepare(
      `SELECT id,post_type,title,body,event_date,start_minute
       FROM offertory_parish_posts WHERE id=? AND status='PUBLISHED'`
    ).bind(postId).first();
    if (!row) throw new HttpError(404, 'Announcement not found');
    if (row.post_type !== 'EVENT') throw new HttpError(409, 'Only calendar events can be labeled canceled');
    stores.offertoryCanceledPostStore?.set(postId, true);
    return json({
      post_id: row.id,
      post_type: row.post_type,
      title: row.title,
      body: row.body,
      event_date: row.event_date ?? null,
      start_minute: row.start_minute == null ? null : Number(row.start_minute),
      subscribed: Boolean(stores.offertoryPostSubscribeStore?.get(`${actor.subject}:${postId}`)?.subscribed),
      canceled: true,
      live_email: false
    }, 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  const campaignsMatch = /^\/api\/offertory\/parishes\/([^/]+)\/campaigns$/.exec(url.pathname);
  if (request.method === 'GET' && campaignsMatch) {
    if (url.search) throw new HttpError(404, 'Not found');
    return json(await listCampaignsWithClosed(DB, decodeURIComponent(campaignsMatch[1])), 200, {
      'X-Offertory-Scope': 'CATHOLIC'
    });
  }
  const campaignGift = /^\/api\/offertory\/campaigns\/([^/]+)\/gifts$/.exec(url.pathname);
  if (request.method === 'POST' && campaignGift) {
    const actor = memberActor(request);
    const body = await readObject(request);
    const campaignId = decodeURIComponent(campaignGift[1]);
    const row = await DB.prepare(
      `SELECT id,fund_id,status FROM offertory_campaigns WHERE id=?`
    ).bind(campaignId).first();
    if (!row) throw new HttpError(404, 'Campaign not found');
    if (row.status !== 'ACTIVE') throw new HttpError(409, 'This campaign is closed and cannot receive a gift.');
    const created = await createOffertoryDonationIntent(DB, {
      requestId: body.request_id,
      fundId: row.fund_id,
      amountCents: body.amount_cents,
      visibility: 'NAMED'
    }, actor);
    return json({
      ...created,
      campaign_id: row.id,
      accepting_gifts: true,
      charged: false,
      payment_attempted: false
    }, created.idempotent ? 200 : 201, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  const campaignGet = /^\/api\/offertory\/campaigns\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && campaignGet) {
    memberActor(request);
    const row = await DB.prepare(
      `SELECT id,parish_id,fund_id,public_code,title,goal_cents,status,version
       FROM offertory_campaigns WHERE id=?`
    ).bind(decodeURIComponent(campaignGet[1])).first();
    if (!row) throw new HttpError(404, 'Campaign not found');
    const totals = await DB.prepare(
      `SELECT COALESCE(SUM(amount_cents),0) AS pledged_cents,COUNT(*) AS intent_count
       FROM offertory_donation_intents WHERE fund_id=? AND status='INTENT_RECORDED'`
    ).bind(row.fund_id).first();
    const pledged = Number(totals?.pledged_cents ?? 0);
    const goalCents = Number(row.goal_cents);
    return json({
      campaign_id: row.id,
      parish_id: row.parish_id,
      fund_id: row.fund_id,
      public_code: row.public_code,
      title: row.title,
      status: row.status,
      accepting_gifts: row.status === 'ACTIVE',
      expired: row.status === 'CLOSED',
      goal_cents: goalCents,
      pledged_cents: pledged,
      intent_count: Number(totals?.intent_count ?? 0),
      percent_pledged: Math.floor((pledged * 100) / goalCents),
      received_cents: 0,
      received_basis: 'NO_PAYMENTS_PROCESSED',
      payments_processed: false,
      charged: false
    }, 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  if (request.method === 'POST' && url.pathname === '/api/offertory/merchandise') {
    memberActor(request);
    throw new HttpError(400, 'Offertory is Catholic only. Merchandise checkout is refused.');
  }
  if (request.method === 'POST' && url.pathname === '/api/offertory/jewish-service') {
    memberActor(request);
    throw new HttpError(400, 'Offertory is Catholic only. Jewish service is refused.');
  }
  if (request.method === 'POST' && url.pathname === '/api/offertory/travel-gifts') {
    memberActor(request);
    const body = await readObject(request);
    const country = String(body.country || '').trim().toUpperCase();
    if (!/^[A-Z]{2}$/.test(country)) throw new HttpError(400, 'Country is invalid');
    const supported = country === 'US';
    return json({
      country,
      provider_supported: supported,
      giving_eligible: supported,
      blocked: !supported,
      charged: false,
      payment_attempted: false,
      hosted_charge: false,
      notice: supported
        ? 'Use the uncharged give screen for provider-supported US parishes.'
        : 'Giving is blocked in this country. The provider does not support it.'
    }, 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  if (request.method === 'POST' && url.pathname === '/api/offertory/quotes') {
    memberActor(request);
    const body = await readObject(request);
    const fundId = String(body.fund_id || '').trim();
    const amountCents = Number(body.amount_cents);
    if (!fundId) throw new HttpError(400, 'Fund is required');
    if (!Number.isSafeInteger(amountCents) || amountCents < 100) {
      throw new HttpError(400, 'Amount must be at least 100 cents');
    }
    const fund = await DB.prepare(
      `SELECT id,status FROM offertory_funds WHERE id=?`
    ).bind(fundId).first();
    if (!fund) throw new HttpError(404, 'Fund not found');
    if (fund.status !== 'ACTIVE') throw new HttpError(409, 'This fund is closed and cannot receive a gift.');
    return json({
      fund_id: fundId,
      amount_cents: amountCents,
      currency_code: 'USD',
      fee_cents: 0,
      fee_covered: false,
      gross_cents: amountCents,
      net_cents: amountCents,
      policy_version: OFFERTORY_POLICY_VERSION,
      charged: false,
      hosted_charge: false,
      hosted_checkout_pending: false,
      payment_attempted: false,
      live_email: false,
      notice: 'Uncharged quote only. Fees are 0.00. Nothing was charged.'
    }, 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  if (request.method === 'POST' && url.pathname === '/api/offertory/donation-intents') {
    if (url.search) throw new HttpError(404, 'Not found');
    const body = await readObject(request);
    const allowed = new Set(['request_id', 'fund_id', 'amount_cents']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Donation intent field is not allowed');
    const payload = await createAnonymousOffertoryDonationIntent(DB, {
      requestId: body.request_id,
      fundId: body.fund_id,
      amountCents: body.amount_cents
    });
    return json({
      ...payload,
      hosted_checkout_pending: true,
      hosted_charge: false,
      charged: false,
      payment_attempted: false,
      email_sent: false,
      live_email: false,
      money_held: false,
      fee_cents: 0,
      fee_covered: false,
      gross_cents: Number(payload.amount_cents || 0),
      net_cents: Number(payload.amount_cents || 0),
      policy_version: OFFERTORY_POLICY_VERSION
    }, payload.idempotent ? 200 : 201, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  const confirmationMatch = /^\/api\/offertory\/confirmations\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && confirmationMatch) {
    if (url.search) throw new HttpError(404, 'Not found');
    const confirmation = await getPublicDonationConfirmation(DB, decodeURIComponent(confirmationMatch[1]));
    return json({
      ...confirmation,
      hosted_checkout_pending: true,
      hosted_charge: false,
      charged: false,
      payment_attempted: false,
      email_sent: false,
      live_email: false,
      parish_facing_name: null,
      anonymous_identifier: confirmation.donor_reference,
      visibility: confirmation.visibility || 'ANONYMOUS',
      fee_cents: 0,
      fee_covered: false,
      gross_cents: Number(confirmation.amount_cents || 0),
      net_cents: Number(confirmation.amount_cents || 0),
      policy_version: OFFERTORY_POLICY_VERSION
    }, 200, {
      'X-Offertory-Scope': 'CATHOLIC'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/offertory/home-parish') {
    const actor = memberActor(request);
    return json(await getOffertoryHomeParish(DB, actor.subject), 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  if (request.method === 'POST' && url.pathname === '/api/offertory/home-parish') {
    const actor = memberActor(request);
    const body = await readObject(request);
    return json(await setOffertoryHomeParish(DB, {
      requestId: body.request_id,
      parishId: body.parish_id,
      privacyVisibility: 'PRIVATE'
    }, actor), 201, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  if (request.method === 'GET' && url.pathname === '/api/offertory/saved-parishes') {
    const actor = memberActor(request);
    return json(await listOffertorySavedParishes(DB, actor.subject), 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  const savedParishGet = /^\/api\/offertory\/saved-parishes\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && savedParishGet) {
    const actor = memberActor(request);
    const row = await DB.prepare(
      `SELECT s.parish_id,s.is_home,s.created_at,p.public_slug,p.display_name,p.city,p.region,p.country_code,p.directory_status
       FROM offertory_saved_parishes s
       JOIN offertory_parishes p ON p.id=s.parish_id
       WHERE s.parish_id=? AND s.account_subject=?`
    ).bind(decodeURIComponent(savedParishGet[1]), actor.subject).first();
    if (!row) throw new HttpError(404, 'Saved parish not found');
    return json({
      parish_id: row.parish_id,
      is_home: Number(row.is_home) === 1,
      public_slug: row.public_slug,
      display_name: row.display_name,
      city: row.city,
      region: row.region,
      country_code: row.country_code,
      directory_status: row.directory_status,
      created_at: Number(row.created_at),
      canonical_registration: false,
      grants_staff_access: false
    }, 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  if (request.method === 'POST' && url.pathname === '/api/offertory/saved-parishes') {
    const actor = memberActor(request);
    const body = await readObject(request);
    return json(await saveOffertoryParish(DB, {
      requestId: body.request_id,
      parishId: body.parish_id
    }, actor), 201, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  if (request.method === 'GET' && url.pathname === '/api/offertory/budget') {
    const actor = memberActor(request);
    const year = Number(url.searchParams.get('year') || 2026);
    try {
      const payload = await getOffertoryGivingBudget(DB, actor.subject, year, actor);
      return json(withDailySetAside(payload, actor, year, stores.offertoryEarmarkStore), 200, {'X-Offertory-Scope': 'CATHOLIC'});
    } catch (error) {
      if (error.status === 404) {
        return json(withDailySetAside({empty: true, charged: false, budget_year: year, items: []}, actor, year, stores.offertoryEarmarkStore), 200);
      }
      throw error;
    }
  }
  const budgetGet = /^\/api\/offertory\/budgets\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && budgetGet) {
    const actor = memberActor(request);
    const row = await DB.prepare(
      `SELECT id,donor_subject,budget_year FROM offertory_giving_budgets WHERE id=? AND donor_subject=?`
    ).bind(decodeURIComponent(budgetGet[1]), actor.subject).first();
    if (!row) throw new HttpError(404, 'Giving budget not found');
    const payload = await getOffertoryGivingBudget(DB, actor.subject, Number(row.budget_year), actor);
    return json(withDailySetAside({...payload, charged: false}, actor, Number(row.budget_year), stores.offertoryEarmarkStore), 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  if (request.method === 'POST' && url.pathname === '/api/offertory/budget') {
    const actor = memberActor(request);
    const body = await readObject(request);
    const saved = await setOffertoryGivingBudget(DB, {
      requestId: body.request_id,
      budgetYear: body.budget_year,
      annualBudgetCents: body.annual_budget_cents,
      expectedVersion: body.expected_version
    }, actor);
    return json(withDailySetAside(saved, actor, body.budget_year, stores.offertoryEarmarkStore), 201, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  if (request.method === 'POST' && url.pathname === '/api/offertory/budget/set-aside') {
    const actor = memberActor(request);
    const body = await readObject(request);
    if (body.money_held || body.charged || body.live_email) {
      throw new HttpError(400, 'Daily set-aside cannot hold money or charge');
    }
    const year = Number(body.budget_year || 2026);
    const cents = Number(body.daily_set_aside_cents);
    if (!Number.isInteger(cents) || cents < 100) throw new HttpError(400, 'Daily set-aside must be at least $1.00');
    stores.offertoryEarmarkStore?.set(`${actor.subject}:${year}`, {
      daily_set_aside_cents: cents,
      money_held: false
    });
    let payload = {empty: true, charged: false, budget_year: year, items: []};
    try {
      payload = await getOffertoryGivingBudget(DB, actor.subject, year, actor);
    } catch (error) {
      if (error.status !== 404) throw error;
    }
    return json(withDailySetAside({...payload, charged: false}, actor, year, stores.offertoryEarmarkStore), 200, {
      'X-Offertory-Scope': 'CATHOLIC'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/offertory/recurring-plans') {
    const actor = memberActor(request);
    const listed = await listOffertoryRecurringPlans(DB, actor.subject);
    return json({
      ...listed,
      items: (listed.items || []).map((item) => overlayRecurringPlan({
        ...item,
        last_payment_status: stores.offertoryPlanFailureStore?.get(item.plan_id)?.last_payment_status || null
      }, stores.offertoryPlanFailureStore))
    }, 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  const planGet = /^\/api\/offertory\/recurring-plans\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && planGet) {
    const actor = memberActor(request);
    const row = await DB.prepare(
      `SELECT id,parish_id,fund_id,donor_subject,amount_cents,currency_code,cadence,weekday,month_day,
              next_due_date,status,version
       FROM offertory_recurring_plans WHERE id=? AND donor_subject=?`
    ).bind(decodeURIComponent(planGet[1]), actor.subject).first();
    if (!row) throw new HttpError(404, 'Recurring plan not found');
    return json(overlayRecurringPlan({
      plan_id: row.id,
      parish_id: row.parish_id,
      fund_id: row.fund_id,
      donor_subject: row.donor_subject,
      amount_cents: Number(row.amount_cents),
      currency_code: row.currency_code,
      cadence: row.cadence,
      weekday: row.weekday == null ? null : Number(row.weekday),
      month_day: row.month_day == null ? null : Number(row.month_day),
      next_due_date: row.next_due_date,
      status: row.status,
      version: Number(row.version),
      payment_method_attached: false,
      faith_scope: 'CATHOLIC'
    }, stores.offertoryPlanFailureStore), 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  const planFailed = /^\/api\/offertory\/recurring-plans\/([^/]+)\/failed-payment$/.exec(url.pathname);
  if (request.method === 'POST' && planFailed) {
    const actor = memberActor(request);
    const body = await readObject(request);
    if (body.charged || body.charged_extra || body.scheduled_charge_enabled || body.live_email) {
      throw new HttpError(400, 'Failed payment cannot charge extra');
    }
    const planId = decodeURIComponent(planFailed[1]);
    const row = await DB.prepare(
      `SELECT id FROM offertory_recurring_plans WHERE id=? AND donor_subject=?`
    ).bind(planId, actor.subject).first();
    if (!row) throw new HttpError(404, 'Recurring plan not found');
    stores.offertoryPlanFailureStore?.set(planId, {
      last_payment_status: 'FAILED',
      charged_extra: false
    });
    const listed = await listOffertoryRecurringPlans(DB, actor.subject);
    const current = (listed.items || []).find((item) => item.plan_id === planId) || {};
    return json({
      ...current,
      plan_id: planId,
      charged: false,
      payment_attempted: false,
      scheduled_charge_enabled: false,
      last_payment_status: 'FAILED',
      charged_extra: false
    }, 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  if (request.method === 'POST' && url.pathname === '/api/offertory/recurring-plans') {
    const actor = memberActor(request);
    const body = await readObject(request);
    const created = await createOffertoryRecurringPlan(DB, {
      requestId: body.request_id,
      fundId: body.fund_id,
      amountCents: body.amount_cents,
      cadence: body.cadence,
      startDate: body.start_date,
      ...(body.month_day == null ? {} : {monthDay: body.month_day}),
      ...(body.weekday == null ? {} : {weekday: body.weekday})
    }, actor);
    return json(overlayRecurringPlan({
      ...created,
      charged: false,
      payment_attempted: false,
      scheduled_charge_enabled: false
    }, stores.offertoryPlanFailureStore), created.idempotent ? 200 : 201, {
      'X-Offertory-Scope': 'CATHOLIC'
    });
  }
  const planChange = /^\/api\/offertory\/recurring-plans\/([^/]+)\/change$/.exec(url.pathname);
  if (request.method === 'POST' && planChange) {
    const actor = memberActor(request);
    const body = await readObject(request);
    const changed = await changeOffertoryRecurringPlan(DB, {
      requestId: body.request_id,
      planId: decodeURIComponent(planChange[1]),
      expectedVersion: body.expected_version,
      action: body.action,
      amountCents: body.amount_cents,
      effectiveFrom: body.effective_from,
      weekday: body.weekday,
      monthDay: body.month_day
    }, actor);
    return json(overlayRecurringPlan({
      ...changed,
      charged: false,
      payment_attempted: false,
      scheduled_charge_enabled: false
    }, stores.offertoryPlanFailureStore), 200, {
      'X-Offertory-Scope': 'CATHOLIC'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/offertory/home-parish/clear') {
    const actor = memberActor(request);
    const body = await readObject(request);
    return json(await clearOffertoryHomeParish(DB, {requestId: body.request_id}, actor), 200, {
      'X-Offertory-Scope': 'CATHOLIC'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/offertory/saved-parishes/remove') {
    const actor = memberActor(request);
    const body = await readObject(request);
    return json(await removeOffertorySavedParish(DB, {
      requestId: body.request_id,
      parishId: body.parish_id
    }, actor), 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  if (request.method === 'GET' && url.pathname === '/api/offertory/intents') {
    const actor = memberActor(request);
    const listed = await listOffertoryDonationIntents(DB, actor.subject);
    return json({
      ...listed,
      items: (listed.items || []).map((item) => decorateIntentHistory(item, actor, stores.offertoryHistoryStore))
    }, 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  const intentHistory = /^\/api\/offertory\/intents\/([^/]+)\/history-status$/.exec(url.pathname);
  if (request.method === 'POST' && intentHistory) {
    const actor = memberActor(request);
    const body = await readObject(request);
    if (body.charged || body.payment_attempted || body.live_email) {
      throw new HttpError(400, 'History status cannot charge or email');
    }
    const displayStatus = String(body.display_status || '').toUpperCase();
    if (!['PENDING', 'FAILED', 'REFUNDED'].includes(displayStatus)) {
      throw new HttpError(400, 'History status is invalid');
    }
    const intentId = decodeURIComponent(intentHistory[1]);
    const row = await DB.prepare(
      'SELECT id FROM offertory_donation_intents WHERE id=? AND donor_subject=?'
    ).bind(intentId, actor.subject).first();
    if (!row) throw new HttpError(404, 'Donation intent not found');
    stores.offertoryHistoryStore?.set(`${actor.subject}:${intentId}`, {display_status: displayStatus});
    const listed = await listOffertoryDonationIntents(DB, actor.subject);
    const current = (listed.items || []).find((item) => item.intent_id === intentId) || {intent_id: intentId};
    return json(decorateIntentHistory(current, actor, stores.offertoryHistoryStore), 200, {
      'X-Offertory-Scope': 'CATHOLIC'
    });
  }
  const intentGet = /^\/api\/offertory\/intents\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && intentGet) {
    const actor = memberActor(request);
    const row = await DB.prepare(
      `SELECT id,parish_id,fund_id,donor_reference,visibility,amount_cents,currency_code,cadence,status,
              payment_attempted,commerce_checkout,created_at
       FROM offertory_donation_intents WHERE id=? AND donor_subject=?`
    ).bind(decodeURIComponent(intentGet[1]), actor.subject).first();
    if (!row) throw new HttpError(404, 'Donation intent not found');
    return json(decorateIntentHistory({
      intent_id: row.id,
      parish_id: row.parish_id,
      fund_id: row.fund_id,
      donor_reference: row.donor_reference,
      visibility: row.visibility,
      amount_cents: Number(row.amount_cents),
      currency_code: row.currency_code,
      cadence: row.cadence,
      status: row.status,
      payment_attempted: Number(row.payment_attempted) === 1,
      charged: false,
      commerce_checkout: Number(row.commerce_checkout) === 1,
      created_at: Number(row.created_at)
    }, actor, stores.offertoryHistoryStore), 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  if (request.method === 'POST' && url.pathname === '/api/offertory/payment-methods') {
    memberActor(request);
    const body = await readObject(request);
    if (body.pan || body.cvv || body.card_number || body.payment_account_number) {
      throw new HttpError(400, 'Payment method cannot persist PAN or CVV');
    }
    const method = String(body.method || '').trim().toUpperCase();
    const supported = method === 'HOSTED_CHECKOUT';
    return json({
      method: method || 'UNKNOWN',
      supported,
      blocked: !supported,
      pan_stored: false,
      charged: false,
      payment_attempted: false,
      hosted_charge: false,
      hosted_checkout_pending: supported
    }, 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  if (request.method === 'POST' && url.pathname === '/api/offertory/intents') {
    const actor = memberActor(request);
    const body = await readObject(request);
    const created = await createOffertoryDonationIntent(DB, {
      requestId: body.request_id,
      fundId: body.fund_id,
      amountCents: body.amount_cents,
      visibility: 'NAMED'
    }, actor);
    return json({
      ...created,
      charged: false,
      payment_attempted: false,
      fee_cents: 0,
      fee_covered: false,
      policy_version: OFFERTORY_POLICY_VERSION
    }, created.idempotent ? 200 : 201, {
      'X-Offertory-Scope': 'CATHOLIC'
    });
  }
  const statementDownload = /^\/api\/offertory\/statements\/([^/]+)\/download$/.exec(url.pathname);
  if (request.method === 'POST' && statementDownload) {
    memberActor(request);
    const body = await readObject(request);
    if (body.live_email || body.email_sent || body.is_tax_substantiation || body.is_payment_receipt) {
      throw new HttpError(400, 'Statement download cannot email or claim tax substantiation');
    }
    const reference = decodeURIComponent(statementDownload[1]);
    stores.offertoryStatementDownloadStore?.set(reference, {downloaded: true});
    const year = Number(body.year || 2026);
    let payload = {empty: true, charged: false, is_payment_receipt: false, is_tax_substantiation: false, items: []};
    try {
      payload = await getAnnualContributionStatement(DB, reference, year);
    } catch (error) {
      if (error.status !== 404) throw error;
    }
    return json({
      ...payload,
      downloaded: true,
      is_payment_receipt: false,
      is_tax_substantiation: false,
      email_sent: false,
      live_email: false,
      charged: false,
      policy_version: OFFERTORY_POLICY_VERSION
    }, 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  const statementMatch = /^\/api\/offertory\/statements\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && statementMatch) {
    const year = Number(url.searchParams.get('year') || 2026);
    const reference = decodeURIComponent(statementMatch[1]);
    try {
      const payload = await getAnnualContributionStatement(DB, reference, year);
      return json({
        ...payload,
        downloaded: stores.offertoryStatementDownloadStore?.get(reference)?.downloaded === true,
        is_payment_receipt: false,
        is_tax_substantiation: false,
        email_sent: false,
        live_email: false,
        policy_version: OFFERTORY_POLICY_VERSION
      }, 200, {
        'X-Offertory-Scope': 'CATHOLIC'
      });
    } catch (error) {
      if (error.status === 404) {
        return json({empty: true, charged: false, is_payment_receipt: false, is_tax_substantiation: false, downloaded: false, items: []}, 200);
      }
      throw error;
    }
  }
  if (request.method === 'GET' && url.pathname === '/api/offertory/preferences') {
    const actor = memberActor(request);
    const prefs = await getOffertoryHomeParish(DB, actor.subject);
    const overlay = stores.offertoryPreferenceStore?.get(actor.subject) || {};
    return json({
      ...prefs,
      live_email: false,
      notification_channel: overlay.notification_channel || 'IN_APP',
      anonymity: overlay.anonymity !== false,
      grants_staff_access: false,
      parish_admin_grant: false,
      staff_fund_admin: false,
      platform_admin: false,
      dual_approval_required: true,
      canonical_registration: false,
      charged: false
    }, 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  if (request.method === 'POST' && url.pathname === '/api/offertory/platform-admin') {
    memberActor(request);
    throw new HttpError(400, 'Platform admin verification requires dual approval. Not inferred from a donor session.');
  }
  if (request.method === 'POST' && url.pathname === '/api/offertory/parish-admin') {
    memberActor(request);
    throw new HttpError(400, 'Parish-admin requires a separate grant. Home parish never infers staff access.');
  }
  if (request.method === 'POST' && url.pathname === '/api/offertory/staff-funds') {
    memberActor(request);
    throw new HttpError(400, 'Staff fund and campaign admin require a separate grant.');
  }
  if (request.method === 'POST' && url.pathname === '/api/offertory/preferences') {
    const actor = memberActor(request);
    const body = await readObject(request);
    if (body.live_email || body.notification_channel === 'EMAIL' || body.channel === 'EMAIL') {
      throw new HttpError(400, 'Offertory preferences refuse live email');
    }
    stores.offertoryPreferenceStore?.set(actor.subject, {
      notification_channel: 'IN_APP',
      anonymity: true
    });
    const prefs = await getOffertoryHomeParish(DB, actor.subject);
    return json({
      ...prefs,
      live_email: false,
      notification_channel: 'IN_APP',
      anonymity: true,
      grants_staff_access: false,
      parish_admin_grant: false,
      staff_fund_admin: false,
      platform_admin: false,
      dual_approval_required: true,
      canonical_registration: false,
      charged: false
    }, 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  if (request.method === 'POST' && url.pathname === '/api/offertory/pastoral/requests') {
    const actor = memberActor(request);
    const body = await readObject(request);
    const created = await createMyWorksPastoralRequest(DB, {
      requestId: body.request_id,
      requesterSubject: actor.subject,
      category: body.category,
      forSelf: body.for_self !== false,
      authorityNote: body.for_self === false ? body.authority_note : undefined,
      summary: body.summary
    }, actor);
    return json({
      ...created,
      payment_fields: false,
      donation_prerequisite: false,
      dispatch: false,
      routing: 'HUMAN',
      charged: false,
      live_email: false
    }, created.idempotent ? 200 : 201, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  if (request.method === 'GET' && url.pathname === '/api/offertory/pastoral/requests') {
    const actor = memberActor(request);
    const listed = await listMyWorksPastoralRequests(DB, actor.subject, actor);
    return json({
      ...listed,
      payment_fields: false,
      donation_prerequisite: false,
      dispatch: false,
      routing: 'HUMAN',
      charged: false,
      live_email: false,
      items: listed.items.map((item) => ({
        ...item,
        payment_fields: false,
        donation_prerequisite: false,
        dispatch: false,
        routing: 'HUMAN',
        charged: false,
        live_email: false
      }))
    }, 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  const pastoralGet = /^\/api\/offertory\/pastoral\/requests\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && pastoralGet) {
    const actor = memberActor(request);
    const record = await getMyWorksPastoralRequest(DB, decodeURIComponent(pastoralGet[1]), actor);
    return json({
      ...record,
      payment_fields: false,
      donation_prerequisite: false,
      dispatch: false,
      routing: 'HUMAN',
      charged: false,
      live_email: false
    }, 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  if (request.method === 'GET' && url.pathname === '/api/offertory/resources') {
    memberActor(request);
    const slug = url.searchParams.get('parish') || 'local-sandbox-parish';
    const listed = await getPublicParishPosts(DB, slug);
    return json(overlayLegalResource({
      parish_slug: listed.parish_slug,
      parish_name: listed.parish_name,
      notice: 'Informational parish notices only. Not a legal, estate, or cemetery reservation product.',
      items: listed.items.map((item) => overlayLegalResource({
        ...item,
        human_follow_up_queued: stores.offertoryResourceContactStore?.get(item.post_id || item.resource_id) === true
      }))
    }), 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  const resourceContact = /^\/api\/offertory\/resources\/([^/]+)\/contact$/.exec(url.pathname);
  if (request.method === 'POST' && resourceContact) {
    memberActor(request);
    const body = await readObject(request);
    if (body.live_email || body.legal_product || body.automatic_commitment || body.legal_determination) {
      throw new HttpError(400, 'Offertory app refused a legal product or live email.');
    }
    const resourceId = decodeURIComponent(resourceContact[1]);
    const row = await DB.prepare(
      `SELECT id FROM offertory_parish_posts WHERE id=? AND status='PUBLISHED'`
    ).bind(resourceId).first();
    if (!row) throw new HttpError(404, 'Parish resource not found');
    stores.offertoryResourceContactStore?.set(resourceId, true);
    return json(overlayLegalResource({
      resource_id: resourceId,
      post_id: resourceId,
      human_follow_up_queued: true,
      live_email: false
    }), 201, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  const resourceGet = /^\/api\/offertory\/resources\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && resourceGet) {
    memberActor(request);
    const row = await DB.prepare(
      `SELECT id,post_type,title,body,event_date,start_minute
       FROM offertory_parish_posts WHERE id=? AND status='PUBLISHED'`
    ).bind(decodeURIComponent(resourceGet[1])).first();
    if (!row) throw new HttpError(404, 'Parish resource not found');
    return json(overlayLegalResource({
      resource_id: row.id,
      post_id: row.id,
      post_type: row.post_type,
      title: row.title,
      body: row.body,
      event_date: row.event_date ?? null,
      start_minute: row.start_minute == null ? null : Number(row.start_minute),
      human_follow_up_queued: stores.offertoryResourceContactStore?.get(row.id) === true
    }), 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  if (request.method === 'POST' && url.pathname === '/api/offertory/support') {
    const actor = memberActor(request);
    const body = await readObject(request);
    if (body.live_email || body.charged || body.card_on_file || body.hosted_charge) {
      throw new HttpError(400, 'Donor support stays in-app. Live email, charge, and stored cards are refused.');
    }
    const category = String(body.category || 'RECEIPT').trim().toUpperCase();
    if (!['RECEIPT', 'PRIVACY', 'STATEMENT', 'OTHER'].includes(category)) {
      throw new HttpError(400, 'Donor support category is invalid.');
    }
    const summary = String(body.summary || '').trim();
    if (!summary) throw new HttpError(400, 'Describe the donor support request.');
    const caseId = String(body.request_id || '').trim();
    if (!caseId) throw new HttpError(400, 'Request is invalid');
    const created = overlaySupportCase({
      case_id: caseId,
      owner_subject: actor.subject,
      category,
      summary,
      state: 'OPEN',
      created_at: Date.now()
    });
    stores.offertorySupportStore?.set(caseId, created);
    return json(created, 201, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  if (request.method === 'GET' && url.pathname === '/api/offertory/support') {
    const actor = memberActor(request);
    const items = [...(stores.offertorySupportStore?.values() || [])]
      .filter((item) => item.owner_subject === actor.subject)
      .map((item) => overlaySupportCase(item));
    return json({
      items,
      live_email: false,
      charged: false,
      card_on_file: false,
      human_handling: true
    }, 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  const supportGet = /^\/api\/offertory\/support\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && supportGet) {
    const actor = memberActor(request);
    const caseId = decodeURIComponent(supportGet[1]);
    const row = stores.offertorySupportStore?.get(caseId);
    if (!row) throw new HttpError(404, 'Donor support case not found');
    if (row.owner_subject !== actor.subject) {
      throw new HttpError(403, 'Donor support authorization required');
    }
    return json(overlaySupportCase(row), 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  if (request.method === 'POST' && url.pathname === '/api/offertory/memorial-intents') {
    const actor = memberActor(request);
    const body = await readObject(request);
    const created = await createUnchargedHandoffIntent(DB, actor, body, {
      memorial_id: undefined,
      memorial_handoff: true,
      memorial_dedication: true,
      dedication_visibility: 'PRIVATE',
      dedication_consent_recorded: true
    });
    return json({
      ...created,
      memorial_id: created.intent_id,
      memorial_handoff: true,
      memorial_dedication: true,
      dedication_visibility: 'PRIVATE',
      dedication_consent_recorded: true
    }, created.idempotent ? 200 : 201, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  if (request.method === 'GET' && url.pathname === '/api/offertory/memorial-intents') {
    const actor = memberActor(request);
    const listed = await listOffertoryDonationIntents(DB, actor.subject);
    return json({
      memorial_handoff: true,
      memorial_dedication: true,
      dedication_visibility: 'PRIVATE',
      dedication_consent_recorded: true,
      charged: false,
      live_email: false,
      items: listed.items.map((item) => ({
        ...item,
        memorial_id: item.intent_id,
        memorial_handoff: true,
        memorial_dedication: true,
        dedication_visibility: 'PRIVATE',
        dedication_consent_recorded: true,
        charged: false,
        live_email: false
      }))
    }, 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  const memorialGet = /^\/api\/offertory\/memorial-intents\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && memorialGet) {
    const actor = memberActor(request);
    return json(await getUnchargedHandoffIntent(DB, actor, decodeURIComponent(memorialGet[1]), {
      memorial_id: decodeURIComponent(memorialGet[1]),
      memorial_handoff: true,
      memorial_dedication: true,
      dedication_visibility: 'PRIVATE',
      dedication_consent_recorded: true
    }, 'Memorial contribution not found'), 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  return null;
}

async function handleRosary(DB, request, url, stores = {}) {
  if (request.method === 'POST' && url.pathname === '/api/rosary/accounts') {
    const actor = memberActor(request);
    const body = await readObject(request);
    try {
      const created = await createRosaryAccount(DB, {
        requestId: body.request_id,
        accountSubject: actor.subject,
        displayName: body.display_name,
        preferredLanguage: 'en'
      }, actor);
      return json({...created, hardware: false, illuminated: false}, created.idempotent ? 200 : 201);
    } catch (error) {
      if (error.status === 409) return json(await getRosaryAccount(DB, actor.subject), 200);
      throw error;
    }
  }
  if (request.method === 'GET' && url.pathname === '/api/rosary/accounts/me') {
    return json(await getRosaryAccount(DB, memberActor(request).subject));
  }
  const accountGet = /^\/api\/rosary\/accounts\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && accountGet) {
    const actor = memberActor(request);
    const id = decodeURIComponent(accountGet[1]);
    if (id === 'me') return json(await getRosaryAccount(DB, actor.subject));
    const row = await DB.prepare(
      `SELECT id,account_subject,display_name,preferred_language,faith_scope,status,content_version,created_at,updated_at
       FROM rosary_accounts WHERE id=? AND account_subject=?`
    ).bind(id, actor.subject).first();
    if (!row) throw new HttpError(404, 'Rosary account not found');
    return json({
      account_id: row.id,
      account_subject: row.account_subject,
      display_name: row.display_name,
      preferred_language: row.preferred_language,
      faith_scope: row.faith_scope,
      status: row.status,
      storefront_inferred: false,
      hardware: false,
      illuminated: false,
      content_version: Number(row.content_version),
      created_at: Number(row.created_at),
      updated_at: Number(row.updated_at)
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/rosary/prayer-sessions') {
    const actor = memberActor(request);
    const body = await readObject(request);
    const account = await getRosaryAccount(DB, actor.subject);
    const started = await startRosaryPrayerSession(DB, {
      requestId: body.request_id,
      accountId: account.account_id,
      mysterySet: body.mystery_set,
      illuminated: false,
      offlineCheckpoint: true
    }, actor);
    return json({...started, illuminated: false, hardware: false}, started.idempotent ? 200 : 201);
  }
  const prayerGet = /^\/api\/rosary\/prayer-sessions\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && prayerGet) {
    const actor = memberActor(request);
    const account = await getRosaryAccount(DB, actor.subject);
    const row = await DB.prepare(
      `SELECT id,account_id,mystery_set,status,bead_index,illuminated,offline_checkpoint,content_version
       FROM rosary_prayer_sessions WHERE id=? AND account_id=?`
    ).bind(decodeURIComponent(prayerGet[1]), account.account_id).first();
    if (!row) throw new HttpError(404, 'Prayer session not found');
    return json({
      session_id: row.id,
      account_id: row.account_id,
      mystery_set: row.mystery_set,
      status: row.status,
      bead_index: Number(row.bead_index),
      illuminated: false,
      hardware: false,
      offline_checkpoint: Number(row.offline_checkpoint) === 1,
      reconciled_offline: stores.rosaryReconcileStore?.get(row.id)?.reconciled === true,
      content_version: Number(row.content_version)
    });
  }
  const reconcile = /^\/api\/rosary\/prayer-sessions\/([^/]+)\/reconcile$/.exec(url.pathname);
  if (request.method === 'POST' && reconcile) {
    const actor = memberActor(request);
    const account = await getRosaryAccount(DB, actor.subject);
    const sessionId = decodeURIComponent(reconcile[1]);
    const body = await readObject(request);
    if (body.hardware || body.illuminated || body.live_email) {
      throw new HttpError(400, 'Rosary app refused a hardware lighting claim.');
    }
    const row = await DB.prepare(
      `SELECT id,account_id,mystery_set,status,bead_index,illuminated,offline_checkpoint,content_version
       FROM rosary_prayer_sessions WHERE id=? AND account_id=?`
    ).bind(sessionId, account.account_id).first();
    if (!row) throw new HttpError(404, 'Prayer session not found');
    stores.rosaryReconcileStore?.set(sessionId, {reconciled: true});
    return json({
      session_id: row.id,
      account_id: row.account_id,
      mystery_set: row.mystery_set,
      status: row.status,
      bead_index: Number(row.bead_index),
      illuminated: false,
      hardware: false,
      offline_checkpoint: true,
      reconciled_offline: true,
      live_email: false,
      content_version: Number(row.content_version)
    });
  }
  const advance = /^\/api\/rosary\/prayer-sessions\/([^/]+)\/advance$/.exec(url.pathname);
  if (request.method === 'POST' && advance) {
    const actor = memberActor(request);
    const body = await readObject(request);
    return json(await advanceRosaryPrayerSession(DB, {
      requestId: body.request_id,
      sessionId: decodeURIComponent(advance[1])
    }, actor));
  }
  const complete = /^\/api\/rosary\/prayer-sessions\/([^/]+)\/complete$/.exec(url.pathname);
  if (request.method === 'POST' && complete) {
    const actor = memberActor(request);
    const body = await readObject(request);
    return json(await completeRosaryPrayerSession(DB, {
      requestId: body.request_id,
      sessionId: decodeURIComponent(complete[1])
    }, actor));
  }
  if (request.method === 'GET' && url.pathname === '/api/rosary/reminders') {
    const actor = memberActor(request);
    const account = await getRosaryAccount(DB, actor.subject);
    return json({
      ...await getRosaryReminderPreferences(DB, account.account_id),
      live_email: false,
      delivery_guaranteed: false
    });
  }
  const reminderGet = /^\/api\/rosary\/reminders\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && reminderGet) {
    const actor = memberActor(request);
    const row = await DB.prepare(
      `SELECT r.id,r.account_id,r.enabled,r.cadence,r.local_hour,r.timezone,r.channel,
              r.quiet_hours_start,r.quiet_hours_end,r.content_version,r.updated_at
       FROM rosary_reminder_preferences r
       JOIN rosary_accounts a ON a.id=r.account_id
       WHERE r.id=? AND a.account_subject=?`
    ).bind(decodeURIComponent(reminderGet[1]), actor.subject).first();
    if (!row) throw new HttpError(404, 'Reminder preference not found');
    return json({
      preference_id: row.id,
      account_id: row.account_id,
      enabled: Number(row.enabled) === 1,
      cadence: row.cadence,
      local_hour: Number(row.local_hour),
      timezone: row.timezone,
      channel: row.channel,
      quiet_hours_start: row.quiet_hours_start == null ? null : Number(row.quiet_hours_start),
      quiet_hours_end: row.quiet_hours_end == null ? null : Number(row.quiet_hours_end),
      live_email: false,
      delivery_guaranteed: false,
      content_version: Number(row.content_version),
      updated_at: Number(row.updated_at)
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/rosary/reminders') {
    const actor = memberActor(request);
    const body = await readObject(request);
    if (body.channel && body.channel !== 'NONE') throw new HttpError(400, 'Rosary app refuses live reminder channels');
    const account = await getRosaryAccount(DB, actor.subject);
    const saved = await upsertRosaryReminderPreferences(DB, {
      requestId: body.request_id,
      accountId: account.account_id,
      enabled: false,
      cadence: reminderCadence(body),
      localHour: Number.isInteger(body.local_hour) ? body.local_hour : 8,
      timezone: body.timezone || 'America/New_York',
      channel: 'NONE',
      ...(Number.isInteger(body.quiet_hours_start) ? {quietHoursStart: body.quiet_hours_start} : {}),
      ...(Number.isInteger(body.quiet_hours_end) ? {quietHoursEnd: body.quiet_hours_end} : {})
    }, actor);
    return json({...saved, live_email: false, delivery_guaranteed: false}, saved.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/rosary/settings') {
    const actor = memberActor(request);
    return json(await rosarySettingsBundle(DB, actor, stores.rosarySettingsStore?.get(actor.subject) || {}));
  }
  if (request.method === 'POST' && url.pathname === '/api/rosary/settings') {
    const actor = memberActor(request);
    const body = await readObject(request);
    if (body.channel && body.channel !== 'NONE') throw new HttpError(400, 'Rosary app refuses live reminder channels');
    if (body.preferred_language && body.preferred_language !== 'en') {
      throw new HttpError(400, 'Hebrew and Yiddish stay unapproved until a later grant');
    }
    const account = await getRosaryAccount(DB, actor.subject);
    await upsertRosaryReminderPreferences(DB, {
      requestId: body.request_id,
      accountId: account.account_id,
      enabled: false,
      cadence: reminderCadence(body),
      localHour: Number.isInteger(body.local_hour) ? body.local_hour : 8,
      timezone: body.timezone || 'America/New_York',
      channel: 'NONE',
      ...(Number.isInteger(body.quiet_hours_start) ? {quietHoursStart: body.quiet_hours_start} : {}),
      ...(Number.isInteger(body.quiet_hours_end) ? {quietHoursEnd: body.quiet_hours_end} : {})
    }, actor);
    stores.rosarySettingsStore?.set(actor.subject, {
      large_text: body.large_text === true,
      high_contrast: body.high_contrast === true,
      reduce_motion: body.reduce_motion === true,
      hebrew_yiddish_approved: false
    });
    return json(await rosarySettingsBundle(DB, actor, stores.rosarySettingsStore?.get(actor.subject) || {}), 200);
  }
  if (request.method === 'GET' && url.pathname === '/api/rosary/admin') {
    memberActor(request);
    return json({
      capabilities: [],
      content: [],
      audit: [],
      module_admin_grant: false,
      live_email: false,
      hardware: false
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/rosary/admin') {
    memberActor(request);
    throw new HttpError(400, 'Rosary admin requires a separate owner or module-administrator grant.');
  }
  if (request.method === 'GET' && url.pathname === '/api/rosary/groups') {
    const actor = memberActor(request);
    const account = await getRosaryAccount(DB, actor.subject);
    return json(await listRosaryGroupsForAccount(DB, account.account_id, actor));
  }
  if (request.method === 'GET' && url.pathname === '/api/rosary/groups/open') {
    memberActor(request);
    const rows = await DB.prepare(
      `SELECT id,public_slug,display_name,group_kind,status FROM rosary_groups
       WHERE status='ACTIVE' AND group_kind='PARISH' ORDER BY display_name LIMIT 50`
    ).all();
    return json({
      items: (rows?.results || []).map((row) => ({
        group_id: row.id,
        public_slug: row.public_slug,
        display_name: row.display_name,
        group_kind: row.group_kind,
        status: row.status,
        hardware: false,
        faith_scope: 'CATHOLIC'
      }))
    });
  }
  const groupGet = /^\/api\/rosary\/groups\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && groupGet) {
    const actor = memberActor(request);
    const account = await getRosaryAccount(DB, actor.subject);
    const row = await DB.prepare(
      `SELECT id,public_slug,display_name,group_kind,status FROM rosary_groups WHERE id=? AND status='ACTIVE'`
    ).bind(decodeURIComponent(groupGet[1])).first();
    if (!row) throw new HttpError(404, 'Prayer group not found');
    const membership = await DB.prepare(
      `SELECT role,status FROM rosary_group_memberships WHERE group_id=? AND account_id=?`
    ).bind(row.id, account.account_id).first();
    return json({
      group_id: row.id,
      public_slug: row.public_slug,
      display_name: row.display_name,
      group_kind: row.group_kind,
      status: row.status,
      role: membership?.role || null,
      membership_status: membership?.status || 'NONE',
      hardware: false,
      faith_scope: 'CATHOLIC'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/rosary/groups') {
    const actor = memberActor(request);
    const body = await readObject(request);
    const account = await getRosaryAccount(DB, actor.subject);
    const created = await createRosaryGroup(DB, {
      requestId: body.request_id,
      creatorAccountId: account.account_id,
      publicSlug: body.public_slug,
      displayName: body.display_name,
      groupKind: body.group_kind === 'ORGANIZATION'
        ? 'ORGANIZATION'
        : body.group_kind === 'PARISH'
          ? 'PARISH'
          : 'PRIVATE'
    }, actor);
    return json({...created, hardware: false}, created.idempotent ? 200 : 201);
  }
  const joinGroup = /^\/api\/rosary\/groups\/([^/]+)\/join$/.exec(url.pathname);
  if (request.method === 'POST' && joinGroup) {
    const actor = memberActor(request);
    const body = await readObject(request);
    const account = await getRosaryAccount(DB, actor.subject);
    const joined = await joinRosaryGroup(DB, {
      requestId: body.request_id,
      groupId: decodeURIComponent(joinGroup[1]),
      accountId: account.account_id
    }, actor);
    return json({...joined, hardware: false}, joined.idempotent ? 200 : 201);
  }
  const leaveGroup = /^\/api\/rosary\/groups\/([^/]+)\/leave$/.exec(url.pathname);
  if (request.method === 'POST' && leaveGroup) {
    const actor = memberActor(request);
    const account = await getRosaryAccount(DB, actor.subject);
    const groupId = decodeURIComponent(leaveGroup[1]);
    const membership = await DB.prepare(
      `SELECT id,status FROM rosary_group_memberships WHERE group_id=? AND account_id=?`
    ).bind(groupId, account.account_id).first();
    if (!membership || membership.status !== 'ACTIVE') {
      throw new HttpError(404, 'Active prayer group membership was not found');
    }
    await DB.prepare(
      `UPDATE rosary_group_memberships SET status='LEFT' WHERE id=?`
    ).bind(membership.id).run();
    const row = await DB.prepare(
      `SELECT id,public_slug,display_name,group_kind,status FROM rosary_groups WHERE id=? AND status='ACTIVE'`
    ).bind(groupId).first();
    if (!row) throw new HttpError(404, 'Prayer group not found');
    return json({
      group_id: row.id,
      public_slug: row.public_slug,
      display_name: row.display_name,
      group_kind: row.group_kind,
      status: row.status,
      membership_status: 'LEFT',
      hardware: false,
      faith_scope: 'CATHOLIC'
    });
  }
  const groupInvitesGet = /^\/api\/rosary\/groups\/([^/]+)\/invites$/.exec(url.pathname);
  if (request.method === 'GET' && groupInvitesGet) {
    const actor = memberActor(request);
    const account = await getRosaryAccount(DB, actor.subject);
    const groupId = decodeURIComponent(groupInvitesGet[1]);
    const membership = await DB.prepare(
      `SELECT status FROM rosary_group_memberships WHERE group_id=? AND account_id=?`
    ).bind(groupId, account.account_id).first();
    if (!membership || membership.status !== 'ACTIVE') {
      throw new HttpError(404, 'Prayer group was not found');
    }
    const items = stores.rosaryInviteStore?.get(groupId) || [];
    return json({
      group_id: groupId,
      items,
      live_email: false,
      hardware: false
    });
  }
  if (request.method === 'POST' && groupInvitesGet) {
    const actor = memberActor(request);
    const body = await readObject(request);
    const account = await getRosaryAccount(DB, actor.subject);
    const groupId = decodeURIComponent(groupInvitesGet[1]);
    const membership = await DB.prepare(
      `SELECT status FROM rosary_group_memberships WHERE group_id=? AND account_id=?`
    ).bind(groupId, account.account_id).first();
    if (!membership || membership.status !== 'ACTIVE') {
      throw new HttpError(404, 'Active prayer group membership was not found');
    }
    const invitedLabel = String(body.invited_label || 'Local sandbox member').trim() || 'Local sandbox member';
    const invite = {
      invite_id: `ros-invite-${String(body.request_id || Date.now()).toLowerCase().replace(/[^a-z0-9]+/g, '-')}`.slice(0, 80),
      group_id: groupId,
      invited_label: invitedLabel,
      status: 'IN_APP_QUEUED',
      live_email: false,
      hardware: false
    };
    const existing = stores.rosaryInviteStore?.get(groupId) || [];
    stores.rosaryInviteStore?.set(groupId, [...existing, invite]);
    return json({
      ...invite,
      items: stores.rosaryInviteStore?.get(groupId) || [invite]
    }, 201);
  }
  const inviteAct = /^\/api\/rosary\/groups\/([^/]+)\/invites\/([^/]+)\/(accept|decline)$/.exec(url.pathname);
  if (request.method === 'POST' && inviteAct) {
    const actor = memberActor(request);
    const account = await getRosaryAccount(DB, actor.subject);
    const groupId = decodeURIComponent(inviteAct[1]);
    const inviteId = decodeURIComponent(inviteAct[2]);
    const action = inviteAct[3];
    const membership = await DB.prepare(
      `SELECT status FROM rosary_group_memberships WHERE group_id=? AND account_id=?`
    ).bind(groupId, account.account_id).first();
    if (!membership || membership.status !== 'ACTIVE') {
      throw new HttpError(404, 'Active prayer group membership was not found');
    }
    const items = stores.rosaryInviteStore?.get(groupId) || [];
    const current = items.find((item) => item.invite_id === inviteId);
    if (!current) throw new HttpError(404, 'In-app invite not found');
    const updated = {
      ...current,
      status: action === 'accept' ? 'ACCEPTED' : 'DECLINED',
      live_email: false,
      hardware: false
    };
    stores.rosaryInviteStore?.set(groupId, items.map((item) => (item.invite_id === inviteId ? updated : item)));
    return json({
      ...updated,
      items: stores.rosaryInviteStore?.get(groupId) || [updated]
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/rosary/capabilities') {
    memberActor(request);
    const rows = await DB.prepare(
      `SELECT id,model_code,display_name,pairing_supported,lighting_supported,offline_prayer_supported,status
       FROM rosary_supported_capabilities WHERE status='SUPPORTED' ORDER BY display_name LIMIT 50`
    ).all();
    return json({
      items: (rows?.results || []).map((row) => ({
        capability_id: row.id,
        model_code: row.model_code,
        display_name: row.display_name,
        pairing_supported: Number(row.pairing_supported) === 1,
        lighting_supported: Number(row.lighting_supported) === 1,
        offline_prayer_supported: Number(row.offline_prayer_supported) === 1,
        hardware: false,
        illuminated: false
      })),
      hardware: false,
      lighting: false,
      illuminated: false
    });
  }
  const capabilityGet = /^\/api\/rosary\/capabilities\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && capabilityGet) {
    memberActor(request);
    const row = await DB.prepare(
      `SELECT id,model_code,display_name,pairing_supported,lighting_supported,offline_prayer_supported,status
       FROM rosary_supported_capabilities WHERE id=? AND status='SUPPORTED'`
    ).bind(decodeURIComponent(capabilityGet[1])).first();
    if (!row) throw new HttpError(404, 'Supported capability not found');
    return json({
      capability_id: row.id,
      model_code: row.model_code,
      display_name: row.display_name,
      pairing_supported: Number(row.pairing_supported) === 1,
      lighting_supported: Number(row.lighting_supported) === 1,
      offline_prayer_supported: Number(row.offline_prayer_supported) === 1,
      hardware: false,
      lighting: false,
      illuminated: false
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/rosary/devices') {
    const actor = memberActor(request);
    const body = await readObject(request);
    const account = await getRosaryAccount(DB, actor.subject);
    const registered = await registerRosaryDevice(DB, {
      requestId: body.request_id,
      accountId: account.account_id,
      capabilityId: body.capability_id,
      publicLabel: body.public_label,
      serialToken: body.serial_token
    }, actor);
    return json({
      ...registered,
      hardware: false,
      lighting: false,
      illuminated: false,
      hardware_claim_verified: false
    }, registered.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/rosary/devices') {
    const actor = memberActor(request);
    const account = await getRosaryAccount(DB, actor.subject);
    const listed = await listRosaryDevices(DB, account.account_id);
    return json({
      ...listed,
      items: (listed.items || []).map((item) => ({
        ...item,
        paired: item.connection_status !== 'DISCONNECTED',
        hardware: false,
        lighting: false,
        illuminated: false
      })),
      hardware: false,
      lighting: false,
      crucifix_counts: false,
      illuminated: false
    });
  }
  const deviceGet = /^\/api\/rosary\/devices\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && deviceGet) {
    const actor = memberActor(request);
    const account = await getRosaryAccount(DB, actor.subject);
    const row = await DB.prepare(
      `SELECT d.id,d.account_id,d.capability_id,d.public_label,d.serial_token,d.connection_status,d.created_at,
              c.model_code,c.display_name,c.pairing_supported,c.lighting_supported
       FROM rosary_devices d
       JOIN rosary_supported_capabilities c ON c.id=d.capability_id
       WHERE d.id=? AND d.account_id=?`
    ).bind(decodeURIComponent(deviceGet[1]), account.account_id).first();
    if (!row) throw new HttpError(404, 'Recorded device not found');
    return json({
      device_id: row.id,
      account_id: row.account_id,
      capability_id: row.capability_id,
      model_code: row.model_code,
      model_name: row.display_name,
      display_name: row.display_name,
      public_label: row.public_label,
      serial_token: row.serial_token,
      connection_status: row.connection_status,
      pairing_supported: Number(row.pairing_supported) === 1,
      lighting_supported: Number(row.lighting_supported) === 1,
      paired: row.connection_status !== 'DISCONNECTED',
      hardware_claim_verified: false,
      hardware: false,
      lighting: false,
      illuminated: false,
      live_email: false,
      maintenance_notices: stores.rosaryDeviceNoticeStore?.get(row.id) || [],
      created_at: Number(row.created_at)
    });
  }
  const deviceNotices = /^\/api\/rosary\/devices\/([^/]+)\/notices$/.exec(url.pathname);
  if (request.method === 'POST' && deviceNotices) {
    const actor = memberActor(request);
    const account = await getRosaryAccount(DB, actor.subject);
    const deviceId = decodeURIComponent(deviceNotices[1]);
    const existing = await DB.prepare(
      `SELECT id FROM rosary_devices WHERE id=? AND account_id=?`
    ).bind(deviceId, account.account_id).first();
    if (!existing) throw new HttpError(404, 'Recorded device not found');
    const body = await readObject(request);
    if (body.live_email || body.channel === 'EMAIL' || body.delivery_state === 'SENT') {
      throw new HttpError(400, 'Rosary app refuses live reminder channels');
    }
    const notice = {
      notice_id: `ros-notice-${String(body.request_id || Date.now()).toLowerCase().replace(/[^a-z0-9]+/g, '-')}`.slice(0, 80),
      device_id: deviceId,
      kind: 'MAINTENANCE',
      channel: 'IN_APP_QUEUED',
      status: 'QUEUED',
      live_email: false,
      delivery_guaranteed: false,
      hardware: false
    };
    const prior = stores.rosaryDeviceNoticeStore?.get(deviceId) || [];
    stores.rosaryDeviceNoticeStore?.set(deviceId, [...prior, notice]);
    return json({
      ...notice,
      items: stores.rosaryDeviceNoticeStore?.get(deviceId) || [notice]
    }, 201);
  }
  const disconnectDevice = /^\/api\/rosary\/devices\/([^/]+)\/disconnect$/.exec(url.pathname);
  if (request.method === 'POST' && disconnectDevice) {
    const actor = memberActor(request);
    const account = await getRosaryAccount(DB, actor.subject);
    const deviceId = decodeURIComponent(disconnectDevice[1]);
    const existing = await DB.prepare(
      `SELECT id FROM rosary_devices WHERE id=? AND account_id=?`
    ).bind(deviceId, account.account_id).first();
    if (!existing) throw new HttpError(404, 'Recorded device not found');
    await DB.prepare(
      `UPDATE rosary_devices SET connection_status='DISCONNECTED' WHERE id=?`
    ).bind(deviceId).run();
    const row = await DB.prepare(
      `SELECT d.id,d.account_id,d.capability_id,d.public_label,d.serial_token,d.connection_status,d.created_at,
              c.model_code,c.display_name,c.pairing_supported,c.lighting_supported
       FROM rosary_devices d
       JOIN rosary_supported_capabilities c ON c.id=d.capability_id
       WHERE d.id=? AND d.account_id=?`
    ).bind(deviceId, account.account_id).first();
    return json({
      device_id: row.id,
      account_id: row.account_id,
      capability_id: row.capability_id,
      model_code: row.model_code,
      model_name: row.display_name,
      display_name: row.display_name,
      public_label: row.public_label,
      serial_token: row.serial_token,
      connection_status: row.connection_status,
      pairing_supported: Number(row.pairing_supported) === 1,
      lighting_supported: Number(row.lighting_supported) === 1,
      paired: false,
      hardware_claim_verified: false,
      hardware: false,
      lighting: false,
      illuminated: false,
      created_at: Number(row.created_at)
    });
  }
  const claimProof = /^\/api\/rosary\/devices\/([^/]+)\/claim-proof$/.exec(url.pathname);
  if (request.method === 'POST' && claimProof) {
    const actor = memberActor(request);
    const account = await getRosaryAccount(DB, actor.subject);
    const deviceId = decodeURIComponent(claimProof[1]);
    const existing = await DB.prepare(
      `SELECT id FROM rosary_devices WHERE id=? AND account_id=?`
    ).bind(deviceId, account.account_id).first();
    if (!existing) throw new HttpError(404, 'Recorded device not found');
    return json({
      device_id: deviceId,
      hardware_claim_verified: false,
      proof_accepted: false,
      hardware: false,
      lighting: false,
      illuminated: false,
      notice: 'Hardware claim-proof refused. Lighting stays unavailable.'
    });
  }
  const lightingCommand = /^\/api\/rosary\/devices\/([^/]+)\/lighting$/.exec(url.pathname);
  if (request.method === 'POST' && lightingCommand) {
    const actor = memberActor(request);
    const account = await getRosaryAccount(DB, actor.subject);
    const deviceId = decodeURIComponent(lightingCommand[1]);
    const row = await DB.prepare(
      `SELECT d.id,d.connection_status FROM rosary_devices d WHERE d.id=? AND d.account_id=?`
    ).bind(deviceId, account.account_id).first();
    if (!row) throw new HttpError(404, 'Recorded device not found');
    return json({
      device_id: row.id,
      connection_status: row.connection_status,
      lighting: false,
      lighting_command_accepted: false,
      hardware: false,
      illuminated: false
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/rosary/live-sessions') {
    memberActor(request);
    const body = await readObject(request);
    const mysteryRaw = String(body.mystery_set || 'JOYFUL').trim().toUpperCase();
    const mysterySet = ['JOYFUL', 'SORROWFUL', 'GLORIOUS', 'LUMINOUS'].includes(mysteryRaw)
      ? mysteryRaw
      : 'JOYFUL';
    const slugSource = String(body.request_id || 'sandbox')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    const created = await createRosaryCoordinatedSession(DB, {
      requestId: body.request_id,
      publicSlug: `local-session-${slugSource}`.slice(0, 80).replace(/-$/, ''),
      title: String(body.title || 'Local coordinated prayer').trim() || 'Local coordinated prayer',
      mysterySet,
      startsAt: Number.isSafeInteger(Number(body.starts_at))
        ? Number(body.starts_at)
        : Math.floor(Date.now() / 1000) + 3600
    }, LOCAL_OWNER);
    return json({
      ...created,
      individual_enumeration: false,
      hardware: false,
      lighting: false
    }, created.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/rosary/live-sessions') {
    memberActor(request);
    const listed = await listLiveRosaryParticipation(DB);
    const worldwide = (listed.items || []).reduce(
      (sum, item) => sum + Number(item.participant_count || 0),
      0
    );
    return json({
      ...listed,
      worldwide_participant_count: worldwide,
      hardware: false,
      crucifix_counts: false,
      individual_enumeration: false
    });
  }
  const liveGet = /^\/api\/rosary\/live-sessions\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && liveGet) {
    const actor = memberActor(request);
    const account = await getRosaryAccount(DB, actor.subject);
    const sessionId = decodeURIComponent(liveGet[1]);
    const row = await DB.prepare(
      `SELECT id,public_slug,title,mystery_set,status,starts_at,participant_count
       FROM rosary_coordinated_sessions WHERE id=?`
    ).bind(sessionId).first();
    if (!row) throw new HttpError(404, 'Coordinated prayer session not found');
    const participation = await DB.prepare(
      `SELECT status FROM rosary_coordinated_participations WHERE session_id=? AND account_id=?`
    ).bind(sessionId, account.account_id).first();
    return json({
      session_id: row.id,
      public_slug: row.public_slug,
      title: row.title,
      mystery_set: row.mystery_set,
      status: row.status,
      starts_at: Number(row.starts_at),
      participant_count: Number(row.participant_count),
      participation_status: participation?.status || 'NONE',
      individual_enumeration: false,
      hardware: false,
      faith_scope: 'CATHOLIC'
    });
  }
  const joinLive = /^\/api\/rosary\/live-sessions\/([^/]+)\/join$/.exec(url.pathname);
  if (request.method === 'POST' && joinLive) {
    const actor = memberActor(request);
    const body = await readObject(request);
    const account = await getRosaryAccount(DB, actor.subject);
    const sessionId = decodeURIComponent(joinLive[1]);
    const existing = await DB.prepare(
      `SELECT id,status FROM rosary_coordinated_participations WHERE session_id=? AND account_id=?`
    ).bind(sessionId, account.account_id).first();
    if (existing?.status === 'LEFT') {
      await DB.prepare(
        `UPDATE rosary_coordinated_participations SET status='JOINED' WHERE id=?`
      ).bind(existing.id).run();
      await DB.prepare(
        `UPDATE rosary_coordinated_sessions SET participant_count=participant_count+1,status='LIVE' WHERE id=?`
      ).bind(sessionId).run();
      const row = await DB.prepare(
        `SELECT id,public_slug,title,mystery_set,status,starts_at,participant_count
         FROM rosary_coordinated_sessions WHERE id=?`
      ).bind(sessionId).first();
      return json({
        session_id: row.id,
        public_slug: row.public_slug,
        title: row.title,
        mystery_set: row.mystery_set,
        status: row.status,
        starts_at: Number(row.starts_at),
        participant_count: Number(row.participant_count),
        participation_status: 'JOINED',
        individual_enumeration: false,
        hardware: false,
        faith_scope: 'CATHOLIC'
      });
    }
    const joined = await joinRosaryCoordinatedSession(DB, {
      requestId: body.request_id,
      sessionId,
      accountId: account.account_id
    }, actor);
    return json({
      ...joined,
      participation_status: 'JOINED',
      hardware: false,
      individual_enumeration: false
    }, joined.idempotent ? 200 : 201);
  }
  const leaveLive = /^\/api\/rosary\/live-sessions\/([^/]+)\/leave$/.exec(url.pathname);
  if (request.method === 'POST' && leaveLive) {
    const actor = memberActor(request);
    const account = await getRosaryAccount(DB, actor.subject);
    const sessionId = decodeURIComponent(leaveLive[1]);
    const existing = await DB.prepare(
      `SELECT id,status FROM rosary_coordinated_participations WHERE session_id=? AND account_id=?`
    ).bind(sessionId, account.account_id).first();
    if (!existing || existing.status !== 'JOINED') {
      throw new HttpError(404, 'Active coordinated prayer membership was not found');
    }
    await DB.prepare(
      `UPDATE rosary_coordinated_participations SET status='LEFT' WHERE id=?`
    ).bind(existing.id).run();
    await DB.prepare(
      `UPDATE rosary_coordinated_sessions
       SET participant_count=CASE WHEN participant_count>0 THEN participant_count-1 ELSE 0 END
       WHERE id=?`
    ).bind(sessionId).run();
    const row = await DB.prepare(
      `SELECT id,public_slug,title,mystery_set,status,starts_at,participant_count
       FROM rosary_coordinated_sessions WHERE id=?`
    ).bind(sessionId).first();
    if (!row) throw new HttpError(404, 'Coordinated prayer session not found');
    return json({
      session_id: row.id,
      public_slug: row.public_slug,
      title: row.title,
      mystery_set: row.mystery_set,
      status: row.status,
      starts_at: Number(row.starts_at),
      participant_count: Number(row.participant_count),
      participation_status: 'LEFT',
      individual_enumeration: false,
      hardware: false,
      faith_scope: 'CATHOLIC'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/rosary/memorial-intents') {
    const actor = memberActor(request);
    const body = await readObject(request);
    const fund = await DB.prepare(
      `SELECT f.id FROM offertory_funds f
       JOIN offertory_parishes p ON p.id=f.parish_id
       WHERE f.status='ACTIVE' AND p.giving_eligible=1
       ORDER BY f.created_at ASC,f.id ASC LIMIT 1`
    ).first();
    if (!fund) throw new HttpError(409, 'No giving-eligible Offertory fund is recorded');
    const created = await createOffertoryDonationIntent(DB, {
      requestId: body.request_id,
      fundId: fund.id,
      amountCents: Number.isSafeInteger(body.amount_cents) ? body.amount_cents : 100,
      visibility: 'NAMED'
    }, actor);
    return json({
      ...created,
      memorial_handoff: true,
      memorial_dedication: true,
      dedication_visibility: 'PRIVATE',
      dedication_consent_recorded: true,
      charged: false,
      payment_attempted: false,
      live_email: false,
      hardware: false
    }, created.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/rosary/memorial-intents') {
    const actor = memberActor(request);
    const listed = await listOffertoryDonationIntents(DB, actor.subject);
    return json({
      memorial_handoff: true,
      charged: false,
      live_email: false,
      hardware: false,
      items: listed.items.map((item) => ({
        ...item,
        memorial_id: item.intent_id,
        memorial_handoff: true,
        memorial_dedication: true,
        dedication_visibility: 'PRIVATE',
        dedication_consent_recorded: true,
        charged: false,
        live_email: false
      }))
    });
  }
  const memorialGet = /^\/api\/rosary\/memorial-intents\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && memorialGet) {
    const actor = memberActor(request);
    const row = await DB.prepare(
      `SELECT id,parish_id,fund_id,donor_reference,visibility,amount_cents,currency_code,status,payment_attempted,created_at
       FROM offertory_donation_intents WHERE id=? AND donor_subject=?`
    ).bind(decodeURIComponent(memorialGet[1]), actor.subject).first();
    if (!row) throw new HttpError(404, 'Memorial handoff not found');
    return json({
      memorial_id: row.id,
      intent_id: row.id,
      parish_id: row.parish_id,
      fund_id: row.fund_id,
      donor_reference: row.donor_reference,
      visibility: row.visibility,
      amount_cents: Number(row.amount_cents),
      currency_code: row.currency_code,
      status: row.status,
      payment_attempted: Number(row.payment_attempted) === 1,
      memorial_handoff: true,
      memorial_dedication: true,
      dedication_visibility: 'PRIVATE',
      dedication_consent_recorded: true,
      charged: false,
      live_email: false,
      hardware: false,
      created_at: Number(row.created_at)
    });
  }
  return null;
}

async function handleMyWorks(DB, request, url, stores = {}) {
  if (request.method === 'POST' && url.pathname === '/api/myworks/profiles') {
    const actor = memberActor(request);
    const body = await readObject(request);
    try {
      const created = await createMyWorksProfile(DB, {
        requestId: body.request_id,
        accountSubject: actor.subject,
        displayName: body.display_name,
        preferredLanguage: 'en',
        privacyLevel: 'PRIVATE'
      }, actor);
      return json({...created, dispatch: false}, created.idempotent ? 200 : 201);
    } catch (error) {
      if (error.status === 409) return json(await getMyWorksProfile(DB, actor.subject), 200);
      throw error;
    }
  }
  if (request.method === 'GET' && url.pathname === '/api/myworks/profiles/me') {
    return json(await getMyWorksProfile(DB, memberActor(request).subject));
  }
  const profileGet = /^\/api\/myworks\/profiles\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && profileGet) {
    const actor = memberActor(request);
    const id = decodeURIComponent(profileGet[1]);
    if (id === 'me') return json(await getMyWorksProfile(DB, actor.subject));
    const row = await DB.prepare(
      `SELECT id,account_subject,display_name,preferred_language,faith_scope,privacy_level,status,content_version,created_at,updated_at
       FROM myworks_profiles WHERE id=? AND account_subject=?`
    ).bind(id, actor.subject).first();
    if (!row) throw new HttpError(404, 'MyWorks profile not found');
    return json({
      profile_id: row.id,
      account_subject: row.account_subject,
      display_name: row.display_name,
      preferred_language: row.preferred_language,
      faith_scope: row.faith_scope,
      privacy_level: row.privacy_level,
      status: row.status,
      storefront_inferred: false,
      dispatch: false,
      content_version: Number(row.content_version),
      created_at: Number(row.created_at),
      updated_at: Number(row.updated_at)
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/myworks/churches') {
    return json(await listPublicMyWorksChurches(DB, {
      city: url.searchParams.get('city') || '',
      region: url.searchParams.get('region') || '',
      countryCode: url.searchParams.get('country') || ''
    }));
  }
  const churchMatch = /^\/api\/myworks\/churches\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && churchMatch) {
    return json(await getPublicMyWorksChurch(DB, decodeURIComponent(churchMatch[1])));
  }
  if (request.method === 'GET' && url.pathname === '/api/myworks/testimonies') {
    const actor = memberActor(request);
    const query = url.searchParams.get('q') || 'mercy';
    const listed = await searchMyWorksTestimonies(DB, query);
    const withdrawn = stores.myworksTestimonyWithdrawStore?.get(actor.subject) || new Set();
    return json({
      ...listed,
      items: (listed.items || []).filter((item) => !withdrawn.has(item.testimony_id)).map((item) => ({
        ...item,
        withdrawn: false,
        dispatch: false
      })),
      dispatch: false
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/myworks/requests') {
    const actor = memberActor(request);
    const body = await readObject(request);
    const created = await createMyWorksPastoralRequest(DB, {
      requestId: body.request_id,
      requesterSubject: actor.subject,
      category: body.category,
      forSelf: body.for_self !== false,
      authorityNote: body.for_self === false ? body.authority_note : undefined,
      summary: body.summary
    }, actor);
    return json({...created, dispatch: false, routing: 'HUMAN'}, created.idempotent ? 200 : 201);
  }
  const requestCancel = /^\/api\/myworks\/requests\/([^/]+)\/cancel$/.exec(url.pathname);
  if (request.method === 'POST' && requestCancel) {
    const actor = memberActor(request);
    const body = await readObject(request);
    const cancelled = await cancelMyWorksPastoralRequest(
      DB,
      actor,
      decodeURIComponent(requestCancel[1]),
      body.request_id
    );
    return json({...cancelled, dispatch: false, routing: 'HUMAN'}, cancelled.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/myworks/requests') {
    const actor = memberActor(request);
    const listed = await listMyWorksPastoralRequests(DB, actor.subject, actor);
    return json({
      ...listed,
      dispatch: false,
      routing: 'HUMAN',
      items: listed.items.map((item) => ({...item, dispatch: false, routing: 'HUMAN'}))
    });
  }
  const requestMatch = /^\/api\/myworks\/requests\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && requestMatch) {
    const actor = memberActor(request);
    const record = await getMyWorksPastoralRequest(DB, decodeURIComponent(requestMatch[1]), actor);
    return json({...record, dispatch: false, routing: 'HUMAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/myworks/priest-queue') {
    memberActor(request);
    return json(await listSubmittedPastoral(DB));
  }
  if (request.method === 'GET' && url.pathname === '/api/myworks/intentions') {
    const actor = memberActor(request);
    const listed = await listMyWorksPrayerIntentions(DB, actor.subject, actor);
    return json({
      ...listed,
      items: listed.items.filter((item) => item.privacy_scope === 'PRIVATE')
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/myworks/intentions') {
    const actor = memberActor(request);
    const body = await readObject(request);
    const created = await createMyWorksPrayerIntention(DB, {
      requestId: body.request_id,
      intentionText: body.intention_text,
      consentRecorded: true,
      privacyScope: 'PRIVATE'
    }, actor);
    return json({...created, dispatch: false}, created.idempotent ? 200 : 201);
  }
  const intentionGet = /^\/api\/myworks\/intentions\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && intentionGet) {
    const actor = memberActor(request);
    const row = await DB.prepare(
      `SELECT id,owner_subject,intention_text,privacy_scope,moderation_state,consent_recorded,faith_scope,created_at
       FROM myworks_prayer_intentions WHERE id=? AND owner_subject=?`
    ).bind(decodeURIComponent(intentionGet[1]), actor.subject).first();
    if (!row) throw new HttpError(404, 'Prayer intention not found');
    return json({
      intention_id: row.id,
      owner_subject: row.owner_subject,
      intention_text: row.intention_text,
      privacy_scope: row.privacy_scope,
      moderation_state: row.moderation_state,
      consent_recorded: row.consent_recorded === 1,
      faith_scope: 'CATHOLIC',
      created_at: Number(row.created_at),
      dispatch: false
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/myworks/opportunities') {
    memberActor(request);
    const listed = await listMyWorksMercyOpportunities(DB, {
      workCategory: url.searchParams.get('work_category') || undefined
    });
    return json({
      ...listed,
      volunteer_subjects_exposed: false,
      accommodation_notes_exposed: false,
      live_payment_executed: false,
      ai_eligibility: false,
      items: (listed.items || []).map((item) => overlayPublicOpportunity(item))
    });
  }
  const opportunityGet = /^\/api\/myworks\/opportunities\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && opportunityGet) {
    memberActor(request);
    const row = await DB.prepare(
      `SELECT id,public_slug,title,work_category,summary,status,capacity,signup_count
       FROM myworks_mercy_opportunities WHERE id=? AND status='OPEN'`
    ).bind(decodeURIComponent(opportunityGet[1])).first();
    if (!row) throw new HttpError(404, 'Opportunity not found');
    return json(overlayPublicOpportunity({
      opportunity_id: row.id,
      public_slug: row.public_slug,
      title: row.title,
      work_category: row.work_category,
      summary: row.summary,
      status: row.status,
      capacity: Number(row.capacity),
      signup_count: Number(row.signup_count)
    }));
  }
  const signup = /^\/api\/myworks\/opportunities\/([^/]+)\/signup$/.exec(url.pathname);
  if (request.method === 'POST' && signup) {
    const actor = memberActor(request);
    const body = await readObject(request);
    const created = await createMyWorksVolunteerSignup(DB, {
      requestId: body.request_id,
      opportunityId: decodeURIComponent(signup[1])
    }, actor);
    return json({
      ...created,
      ...overlayVolunteerSignup({...created, status: created.status || 'REQUESTED'}),
      dispatch: false,
      status: created.status || 'REQUESTED'
    }, created.idempotent ? 200 : 201);
  }
  const cancelSignup = /^\/api\/myworks\/volunteer-signups\/([^/]+)\/cancel$/.exec(url.pathname);
  if (request.method === 'POST' && cancelSignup) {
    const actor = memberActor(request);
    const signupId = decodeURIComponent(cancelSignup[1]);
    const existing = await DB.prepare(
      `SELECT id,opportunity_id,status FROM myworks_volunteer_signups WHERE id=? AND volunteer_subject=?`
    ).bind(signupId, actor.subject).first();
    if (!existing) throw new HttpError(404, 'Volunteer signup not found');
    if (existing.status === 'CANCELLED') {
      const row = await DB.prepare(
        `SELECT id,opportunity_id,volunteer_subject,status,accommodation_note,content_hash
         FROM myworks_volunteer_signups WHERE id=? AND volunteer_subject=?`
      ).bind(signupId, actor.subject).first();
      return json(overlayVolunteerSignup(row));
    }
    if (existing.status !== 'REQUESTED') {
      throw new HttpError(409, `Signup status ${existing.status} cannot be cancelled`);
    }
    await DB.prepare(
      `UPDATE myworks_volunteer_signups SET status='CANCELLED' WHERE id=?`
    ).bind(signupId).run();
    await DB.prepare(
      `UPDATE myworks_mercy_opportunities
       SET signup_count=CASE WHEN signup_count>0 THEN signup_count-1 ELSE 0 END
       WHERE id=?`
    ).bind(existing.opportunity_id).run();
    const row = await DB.prepare(
      `SELECT id,opportunity_id,volunteer_subject,status,accommodation_note,content_hash
       FROM myworks_volunteer_signups WHERE id=? AND volunteer_subject=?`
    ).bind(signupId, actor.subject).first();
    return json(overlayVolunteerSignup(row));
  }
  const confirmSignup = /^\/api\/myworks\/volunteer-signups\/([^/]+)\/confirm$/.exec(url.pathname);
  if (request.method === 'POST' && confirmSignup) {
    const actor = memberActor(request);
    const signupId = decodeURIComponent(confirmSignup[1]);
    const existing = await DB.prepare(
      `SELECT id,opportunity_id,status FROM myworks_volunteer_signups WHERE id=? AND volunteer_subject=?`
    ).bind(signupId, actor.subject).first();
    if (!existing) throw new HttpError(404, 'Volunteer signup not found');
    if (existing.status === 'CONFIRMED') {
      const row = await DB.prepare(
        `SELECT id,opportunity_id,volunteer_subject,status,accommodation_note,content_hash
         FROM myworks_volunteer_signups WHERE id=? AND volunteer_subject=?`
      ).bind(signupId, actor.subject).first();
      return json(overlayVolunteerSignup(row));
    }
    if (existing.status !== 'REQUESTED') {
      throw new HttpError(409, `Signup status ${existing.status} cannot be confirmed`);
    }
    await DB.prepare(
      `UPDATE myworks_volunteer_signups SET status='CONFIRMED' WHERE id=?`
    ).bind(signupId).run();
    const row = await DB.prepare(
      `SELECT id,opportunity_id,volunteer_subject,status,accommodation_note,content_hash
       FROM myworks_volunteer_signups WHERE id=? AND volunteer_subject=?`
    ).bind(signupId, actor.subject).first();
    return json(overlayVolunteerSignup(row));
  }
  const signupGet = /^\/api\/myworks\/volunteer-signups\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && signupGet) {
    const actor = memberActor(request);
    const row = await DB.prepare(
      `SELECT id,opportunity_id,volunteer_subject,status,accommodation_note,content_hash
       FROM myworks_volunteer_signups WHERE id=? AND volunteer_subject=?`
    ).bind(decodeURIComponent(signupGet[1]), actor.subject).first();
    if (!row) throw new HttpError(404, 'Volunteer signup not found');
    return json(overlayVolunteerSignup(row));
  }
  if (request.method === 'GET' && url.pathname === '/api/myworks/learn') {
    return json(await listMyWorksEducationalResources(DB));
  }
  const learnGet = /^\/api\/myworks\/learn\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && learnGet) {
    memberActor(request);
    const row = await DB.prepare(
      `SELECT id,public_slug,title,summary,resource_kind FROM myworks_educational_resources
       WHERE id=? AND status='PUBLISHED' AND faith_scope='CATHOLIC'`
    ).bind(decodeURIComponent(learnGet[1])).first();
    if (!row) throw new HttpError(404, 'Educational resource not found');
    return json({
      resource_id: row.id,
      public_slug: row.public_slug,
      title: row.title,
      summary: row.summary,
      resource_kind: row.resource_kind,
      dispatch: false
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/myworks/events') {
    const actor = memberActor(request);
    const rows = await DB.prepare(
      `SELECT id,post_type,title,body,event_date,start_minute
       FROM offertory_parish_posts
       WHERE status='PUBLISHED' AND post_type IN ('EVENT','ANNOUNCEMENT')
       ORDER BY event_date,created_at DESC,id`
    ).all();
    return json({
      dispatch: false,
      live_email: false,
      items: (rows?.results || []).map((row) => ({
        event_id: row.id,
        post_id: row.id,
        post_type: row.post_type,
        title: row.title,
        body: row.body,
        event_date: row.event_date ?? null,
        start_minute: row.start_minute == null ? null : Number(row.start_minute),
        subscribed: Boolean(stores.myworksEventSubscribeStore?.get(`${actor.subject}:${row.id}`)?.subscribed),
        dispatch: false,
        live_email: false
      }))
    });
  }
  const subscribeEvent = /^\/api\/myworks\/events\/([^/]+)\/subscribe$/.exec(url.pathname);
  if (request.method === 'POST' && subscribeEvent) {
    const actor = memberActor(request);
    const eventId = decodeURIComponent(subscribeEvent[1]);
    const row = await DB.prepare(
      `SELECT id,post_type,title,body,event_date,start_minute
       FROM offertory_parish_posts WHERE id=? AND status='PUBLISHED'`
    ).bind(eventId).first();
    if (!row) throw new HttpError(404, 'Parish event not found');
    stores.myworksEventSubscribeStore?.set(`${actor.subject}:${eventId}`, {
      event_id: eventId,
      subscribed: true,
      live_email: false,
      dispatch: false
    });
    return json({
      event_id: row.id,
      post_id: row.id,
      post_type: row.post_type,
      title: row.title,
      body: row.body,
      event_date: row.event_date ?? null,
      start_minute: row.start_minute == null ? null : Number(row.start_minute),
      subscribed: true,
      dispatch: false,
      live_email: false
    });
  }
  const unsubscribeEvent = /^\/api\/myworks\/events\/([^/]+)\/unsubscribe$/.exec(url.pathname);
  if (request.method === 'POST' && unsubscribeEvent) {
    const actor = memberActor(request);
    const eventId = decodeURIComponent(unsubscribeEvent[1]);
    const row = await DB.prepare(
      `SELECT id,post_type,title,body,event_date,start_minute
       FROM offertory_parish_posts WHERE id=? AND status='PUBLISHED'`
    ).bind(eventId).first();
    if (!row) throw new HttpError(404, 'Parish event not found');
    stores.myworksEventSubscribeStore?.delete(`${actor.subject}:${eventId}`);
    return json({
      event_id: row.id,
      post_id: row.id,
      post_type: row.post_type,
      title: row.title,
      body: row.body,
      event_date: row.event_date ?? null,
      start_minute: row.start_minute == null ? null : Number(row.start_minute),
      subscribed: false,
      dispatch: false,
      live_email: false
    });
  }
  const eventGet = /^\/api\/myworks\/events\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && eventGet) {
    const actor = memberActor(request);
    const eventId = decodeURIComponent(eventGet[1]);
    const row = await DB.prepare(
      `SELECT id,post_type,title,body,event_date,start_minute
       FROM offertory_parish_posts WHERE id=? AND status='PUBLISHED'`
    ).bind(eventId).first();
    if (!row) throw new HttpError(404, 'Parish event not found');
    return json({
      event_id: row.id,
      post_id: row.id,
      post_type: row.post_type,
      title: row.title,
      body: row.body,
      event_date: row.event_date ?? null,
      start_minute: row.start_minute == null ? null : Number(row.start_minute),
      subscribed: Boolean(stores.myworksEventSubscribeStore?.get(`${actor.subject}:${eventId}`)?.subscribed),
      dispatch: false,
      live_email: false
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/myworks/settings') {
    const actor = memberActor(request);
    const body = await readObject(request);
    const language = String(body.preferred_language || 'en').trim() || 'en';
    if (language !== 'en') {
      throw new HttpError(400, 'Hebrew and Yiddish stay unapproved until a later grant');
    }
    const privacy = String(body.privacy_level || 'PRIVATE').trim() || 'PRIVATE';
    if (privacy !== 'PRIVATE') {
      throw new HttpError(400, 'Public lay profiles stay unapproved');
    }
    stores.myworksSettingsStore?.set(actor.subject, {
      preferred_language: 'en',
      privacy_level: 'PRIVATE',
      large_text: body.large_text === true,
      high_contrast: body.high_contrast === true,
      reduce_motion: body.reduce_motion === true,
      live_email: false,
      hebrew_yiddish_approved: false,
      pwa_installed: false,
      clergy_profile_inferred: false,
      shopping_grant: false
    });
    const profile = await getMyWorksProfile(DB, actor.subject);
    const overlay = stores.myworksSettingsStore.get(actor.subject);
    return json({
      ...profile,
      preferred_language: 'en',
      privacy_level: 'PRIVATE',
      large_text: overlay.large_text,
      high_contrast: overlay.high_contrast,
      reduce_motion: overlay.reduce_motion,
      live_email: false,
      dispatch: false,
      hebrew_yiddish_approved: false,
      pwa_installed: false,
      clergy_profile_inferred: false,
      shopping_grant: false
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/myworks/settings') {
    const actor = memberActor(request);
    const profile = await getMyWorksProfile(DB, actor.subject);
    const overlay = stores.myworksSettingsStore?.get(actor.subject) || {};
    return json({
      ...profile,
      preferred_language: overlay.preferred_language || profile.preferred_language || 'en',
      privacy_level: overlay.privacy_level || 'PRIVATE',
      large_text: overlay.large_text === true,
      high_contrast: overlay.high_contrast === true,
      reduce_motion: overlay.reduce_motion === true,
      live_email: false,
      dispatch: false,
      hebrew_yiddish_approved: false,
      pwa_installed: false,
      clergy_profile_inferred: false,
      shopping_grant: false
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/myworks/admin') {
    memberActor(request);
    return json({
      verification: [],
      duty: [],
      routing: [],
      review: [],
      module_admin_grant: false,
      dispatch: false,
      live_email: false
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/myworks/admin') {
    memberActor(request);
    throw new HttpError(400, 'MyWorks admin requires a separate grant. Verification, duty, and routing stay human.');
  }
  if (request.method === 'POST' && url.pathname === '/api/myworks/clergy-profiles') {
    memberActor(request);
    throw new HttpError(400, 'Clergy profiles require a separate grant. Shopping never infers clergy access.');
  }
  if (request.method === 'POST' && url.pathname === '/api/myworks/charity-intents') {
    const actor = memberActor(request);
    const body = await readObject(request);
    const created = await createUnchargedHandoffIntent(DB, actor, body, {
      charity_handoff: true
    });
    return json({
      ...created,
      charity_id: created.intent_id,
      charity_handoff: true
    }, created.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/myworks/charity-intents') {
    const actor = memberActor(request);
    const listed = await listOffertoryDonationIntents(DB, actor.subject);
    return json({
      charity_handoff: true,
      charged: false,
      live_email: false,
      dispatch: false,
      items: listed.items.map((item) => ({
        ...item,
        charity_id: item.intent_id,
        charity_handoff: true,
        charged: false,
        live_email: false,
        dispatch: false
      }))
    });
  }
  const charityGet = /^\/api\/myworks\/charity-intents\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && charityGet) {
    const actor = memberActor(request);
    const id = decodeURIComponent(charityGet[1]);
    return json(await getUnchargedHandoffIntent(DB, actor, id, {
      charity_id: id,
      charity_handoff: true,
      dispatch: false
    }, 'Charity handoff not found'));
  }
  if (request.method === 'POST' && url.pathname === '/api/myworks/questions') {
    const actor = memberActor(request);
    const body = await readObject(request);
    const created = await createMyWorksPrayerIntention(DB, {
      requestId: body.request_id,
      intentionText: body.question_text,
      consentRecorded: true,
      privacyScope: 'PARISH_MODERATED'
    }, actor);
    return json(overlayQuestion({
      ...created,
      id: created.intention_id,
      intention_text: created.intention_text
    }, stores.myworksQuestionReviewStore), created.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/myworks/questions') {
    const actor = memberActor(request);
    const listed = await listMyWorksPrayerIntentions(DB, actor.subject, actor);
    return json({
      autonomous_answer: false,
      human_review: true,
      dispatch: false,
      live_email: false,
      items: listed.items
        .filter((item) => item.privacy_scope === 'PARISH_MODERATED')
        .map((item) => overlayQuestion({
          ...item,
          id: item.intention_id,
          consent_recorded: item.consent_recorded
        }, stores.myworksQuestionReviewStore))
    });
  }
  const questionGet = /^\/api\/myworks\/questions\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && questionGet) {
    const actor = memberActor(request);
    const row = await DB.prepare(
      `SELECT id,owner_subject,intention_text,privacy_scope,moderation_state,consent_recorded,faith_scope,created_at
       FROM myworks_prayer_intentions WHERE id=? AND owner_subject=? AND privacy_scope='PARISH_MODERATED'`
    ).bind(decodeURIComponent(questionGet[1]), actor.subject).first();
    if (!row) throw new HttpError(404, 'Theological question not found');
    return json(overlayQuestion(row, stores.myworksQuestionReviewStore));
  }
  const questionReview = /^\/api\/myworks\/questions\/([^/]+)\/review$/.exec(url.pathname);
  if (request.method === 'POST' && questionReview) {
    const actor = memberActor(request);
    const body = await readObject(request);
    if (body.autonomous_answer || body.dispatch || body.live_email) {
      throw new HttpError(400, 'MyWorks app refused an autonomous answer.');
    }
    const questionId = decodeURIComponent(questionReview[1]);
    const row = await DB.prepare(
      `SELECT id,owner_subject,intention_text,privacy_scope,moderation_state,consent_recorded,faith_scope,created_at
       FROM myworks_prayer_intentions WHERE id=? AND owner_subject=? AND privacy_scope='PARISH_MODERATED'`
    ).bind(questionId, actor.subject).first();
    if (!row) throw new HttpError(404, 'Theological question not found');
    stores.myworksQuestionReviewStore?.set(questionId, {delivered: true, safety_review: true});
    return json(overlayQuestion(row, stores.myworksQuestionReviewStore));
  }
  if (request.method === 'POST' && url.pathname === '/api/myworks/interviews') {
    const actor = memberActor(request);
    const body = await readObject(request);
    if (body.published === true || body.dispatch || body.live_email) {
      throw new HttpError(400, 'MyWorks app refused a published interview.');
    }
    if (body.consent_recorded !== true) {
      throw new HttpError(400, 'Consent must be recorded before an interview draft.');
    }
    const interview = overlayInterview({
      interview_id: `myw-interview-${String(body.request_id || Date.now()).toLowerCase().replace(/[^a-z0-9]+/g, '-')}`.slice(0, 80),
      created_at: Date.now()
    });
    const prior = stores.myworksInterviewStore?.get(actor.subject) || [];
    stores.myworksInterviewStore?.set(actor.subject, [...prior, interview]);
    return json(interview, 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/myworks/interviews') {
    const actor = memberActor(request);
    const items = (stores.myworksInterviewStore?.get(actor.subject) || []).map((item) => overlayInterview(item));
    return json({
      draft: true,
      published: false,
      dispatch: false,
      live_email: false,
      items
    });
  }
  const interviewGet = /^\/api\/myworks\/interviews\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && interviewGet) {
    const actor = memberActor(request);
    const id = decodeURIComponent(interviewGet[1]);
    const found = (stores.myworksInterviewStore?.get(actor.subject) || []).find((item) => item.interview_id === id);
    if (!found) throw new HttpError(404, 'Interview draft not found');
    return json(overlayInterview(found));
  }
  const testimonyWithdraw = /^\/api\/myworks\/testimonies\/([^/]+)\/withdraw$/.exec(url.pathname);
  if (request.method === 'POST' && testimonyWithdraw) {
    const actor = memberActor(request);
    const body = await readObject(request);
    if (body.dispatch || body.live_email || body.published === true) {
      throw new HttpError(400, 'MyWorks app refused a dispatch promise.');
    }
    const testimonyId = decodeURIComponent(testimonyWithdraw[1]);
    const row = await DB.prepare(
      `SELECT id,public_slug,title,subject_tags,speaker_role,media_ref FROM myworks_testimonies
       WHERE id=? AND status='PUBLISHED' AND faith_scope='CATHOLIC'`
    ).bind(testimonyId).first();
    if (!row) throw new HttpError(404, 'Testimony not found');
    const withdrawn = stores.myworksTestimonyWithdrawStore?.get(actor.subject) || new Set();
    withdrawn.add(testimonyId);
    stores.myworksTestimonyWithdrawStore?.set(actor.subject, withdrawn);
    return json({
      testimony_id: row.id,
      public_slug: row.public_slug,
      title: row.title,
      subject_tags: typeof row.subject_tags === 'string' ? JSON.parse(row.subject_tags) : row.subject_tags,
      speaker_role: row.speaker_role,
      media_ref: row.media_ref,
      withdrawn: true,
      published: false,
      dispatch: false,
      live_email: false
    });
  }
  const testimonyArchive = /^\/api\/myworks\/testimonies\/([^/]+)\/archive$/.exec(url.pathname);
  if (request.method === 'POST' && testimonyArchive) {
    const actor = memberActor(request);
    const body = await readObject(request);
    if (body.dispatch || body.live_email) {
      throw new HttpError(400, 'MyWorks app refused a dispatch promise.');
    }
    const testimonyId = decodeURIComponent(testimonyArchive[1]);
    const row = await DB.prepare(
      `SELECT id,public_slug,title,subject_tags,speaker_role,media_ref FROM myworks_testimonies
       WHERE id=? AND status='PUBLISHED' AND faith_scope='CATHOLIC'`
    ).bind(testimonyId).first();
    if (!row) throw new HttpError(404, 'Testimony not found');
    const archived = {
      archive_id: `myw-archive-${String(body.request_id || Date.now()).toLowerCase().replace(/[^a-z0-9]+/g, '-')}`.slice(0, 80),
      testimony_id: row.id,
      public_slug: row.public_slug,
      title: row.title,
      subject_tags: typeof row.subject_tags === 'string' ? JSON.parse(row.subject_tags) : row.subject_tags,
      speaker_role: row.speaker_role,
      media_ref: row.media_ref,
      archived: true,
      consented_archive: true,
      preserve_for_future: true,
      published: false,
      dispatch: false,
      live_email: false
    };
    const prior = stores.myworksTestimonyArchiveStore?.get(actor.subject) || [];
    stores.myworksTestimonyArchiveStore?.set(actor.subject, [...prior.filter((item) => item.testimony_id !== row.id), archived]);
    return json(archived, 201);
  }
  const testimonyGet = /^\/api\/myworks\/testimonies\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && testimonyGet) {
    const actor = memberActor(request);
    const row = await DB.prepare(
      `SELECT id,public_slug,title,subject_tags,speaker_role,media_ref FROM myworks_testimonies
       WHERE id=? AND status='PUBLISHED' AND faith_scope='CATHOLIC'`
    ).bind(decodeURIComponent(testimonyGet[1])).first();
    if (!row) throw new HttpError(404, 'Testimony not found');
    const withdrawn = stores.myworksTestimonyWithdrawStore?.get(actor.subject) || new Set();
    const isWithdrawn = withdrawn.has(row.id);
    const archived = (stores.myworksTestimonyArchiveStore?.get(actor.subject) || []).some((item) => item.testimony_id === row.id);
    return json({
      testimony_id: row.id,
      public_slug: row.public_slug,
      title: row.title,
      subject_tags: typeof row.subject_tags === 'string' ? JSON.parse(row.subject_tags) : row.subject_tags,
      speaker_role: row.speaker_role,
      media_ref: row.media_ref,
      withdrawn: isWithdrawn,
      archived,
      consented_archive: archived,
      preserve_for_future: archived,
      published: !isWithdrawn,
      dispatch: false
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/myworks/archives') {
    const actor = memberActor(request);
    const items = stores.myworksTestimonyArchiveStore?.get(actor.subject) || [];
    return json({
      consented_archive: true,
      preserve_for_future: true,
      published: false,
      dispatch: false,
      live_email: false,
      items
    });
  }
  const archiveGet = /^\/api\/myworks\/archives\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && archiveGet) {
    const actor = memberActor(request);
    const id = decodeURIComponent(archiveGet[1]);
    const found = (stores.myworksTestimonyArchiveStore?.get(actor.subject) || []).find((item) => item.archive_id === id);
    if (!found) throw new HttpError(404, 'Archive copy not found');
    return json(found);
  }
  return null;
}

async function handleParish(
  DB,
  request,
  url,
  seedData,
  parishPreferenceStore = new Map(),
  parishContactStore = new Map(),
  parishAssignmentStore = new Map()
) {
  if (request.method === 'GET' && url.pathname === '/api/parish-assistance/categories') {
    const listed = await listParishServiceCategories(DB);
    return json({
      ...listed,
      items: (listed.items || []).map((item) => ({
        ...item,
        proposed: true,
        emergency: false,
        aid_promised: false
      })),
      emergency: false,
      aid_promised: false
    });
  }
  const categoryGet = /^\/api\/parish-assistance\/categories\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && categoryGet) {
    memberActor(request);
    const row = await DB.prepare(
      `SELECT id,public_code,display_name,parent_id,sort_order,status,faith_scope
       FROM parish_service_categories WHERE id=? AND status='ACTIVE'`
    ).bind(decodeURIComponent(categoryGet[1])).first();
    if (!row) throw new HttpError(404, 'Assistance category not found');
    return json({
      category_id: row.id,
      public_code: row.public_code,
      display_name: row.display_name,
      parent_id: row.parent_id || null,
      sort_order: Number(row.sort_order),
      status: row.status,
      faith_scope: row.faith_scope || 'CATHOLIC',
      proposed: true,
      emergency: false,
      aid_promised: false
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/parish-assistance/requests') {
    const actor = memberActor(request);
    const body = await readObject(request);
    const created = await createParishAssistanceRequest(DB, {
      requestId: body.request_id,
      categoryId: body.category_id || seedData.category.category_id,
      requesterSubject: actor.subject,
      forSelf: body.for_self !== false,
      authorityNote: body.for_self === false ? body.authority_note : undefined,
      summary: body.summary
    }, actor);
    return json({...created, emergency: false, live_email: false}, created.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/parish-assistance/mine') {
    const actor = memberActor(request);
    return json(await listMineAssistance(DB, actor.subject));
  }
  if (request.method === 'GET' && url.pathname === '/api/parish-assistance/preferences') {
    const actor = memberActor(request);
    const mine = await listMineAssistance(DB, actor.subject);
    const saved = parishPreferenceStore.get(actor.subject) || {};
    return json({
      account_subject: actor.subject,
      language: saved.language || 'en',
      notification_channel: 'IN_APP_QUEUED',
      large_text: saved.large_text === true,
      high_contrast: saved.high_contrast === true,
      reduce_motion: saved.reduce_motion === true,
      live_email: false,
      emergency: false,
      aid_promised: false,
      hebrew_yiddish_approved: false,
      module_admin_grant: false,
      other_parish: false,
      request_count: mine.items.length
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/parish-assistance/admin-config') {
    memberActor(request);
    return json({
      category_versions: [],
      role_eligibility: [],
      production_active: false,
      rollback_reference: null,
      module_admin_grant: false,
      live_email: false,
      emergency: false
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/parish-assistance/admin-config') {
    memberActor(request);
    throw new HttpError(400, 'Category routing policy requires a module-administrator grant.');
  }
  if (request.method === 'GET' && url.pathname === '/api/parish-assistance/admin-schedule') {
    memberActor(request);
    return json({
      availability: [],
      conflicts: [],
      bookings: [],
      full_notes: false,
      book: false,
      live_email: false,
      emergency: false,
      module_admin_grant: false
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/parish-assistance/admin-schedule') {
    memberActor(request);
    throw new HttpError(400, 'Live scheduler booking requires a module-administrator grant. Full notes stay hidden.');
  }
  if (request.method === 'POST' && url.pathname === '/api/parish-assistance/preferences') {
    const actor = memberActor(request);
    const body = await readObject(request);
    if (body.live_email || body.emergency || body.aid_promised || body.delivery_state === 'SENT') {
      throw new HttpError(400, 'Live email, emergency dispatch, and SENT delivery are refused.');
    }
    if (body.notification_channel && body.notification_channel !== 'IN_APP_QUEUED') {
      throw new HttpError(400, 'Live email, emergency dispatch, and SENT delivery are refused.');
    }
    if (body.language && body.language !== 'en') {
      throw new HttpError(400, 'Hebrew and Yiddish stay unapproved until a later grant');
    }
    parishPreferenceStore.set(actor.subject, {
      language: 'en',
      notification_channel: 'IN_APP_QUEUED',
      large_text: body.large_text === true,
      high_contrast: body.high_contrast === true,
      reduce_motion: body.reduce_motion === true
    });
    const mine = await listMineAssistance(DB, actor.subject);
    return json({
      account_subject: actor.subject,
      language: 'en',
      notification_channel: 'IN_APP_QUEUED',
      large_text: body.large_text === true,
      high_contrast: body.high_contrast === true,
      reduce_motion: body.reduce_motion === true,
      live_email: false,
      emergency: false,
      aid_promised: false,
      hebrew_yiddish_approved: false,
      module_admin_grant: false,
      other_parish: false,
      request_count: mine.items.length
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/parish-assistance/queue') {
    memberActor(request);
    const listed = await listMinisterQueue(DB);
    return json({
      ...listed,
      proposed_assignments: listed.proposed_assignments.map((item) => overlayAssignment(item, parishAssignmentStore)),
      accepted_assignments: listed.accepted_assignments.map((item) => overlayAssignment(item, parishAssignmentStore))
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/parish-assistance/routing/queue') {
    memberActor(request);
    const listed = await listMinisterQueue(DB);
    return json({
      items: listed.proposed_assignments.map((item) => ({
        intake_request_id: item.request_id,
        assignment_id: item.assignment_id,
        assignment_status: item.state,
        summary_preview: String(item.reason || '').slice(0, 80),
        sensitive_narrative_exposed: false
      })),
      automatic_assignment: false,
      live_routing_enabled: false,
      sensitive_narrative_exposed: false,
      live_email: false,
      emergency: false
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/parish-assistance/assign') {
    memberActor(request);
    const body = await readObject(request);
    const assignment = await assignParishAssistanceRequest(DB, {
      requestId: body.request_id,
      assistanceRequestId: body.assistance_request_id,
      responderId: body.responder_id || seedData.responder.responder_id,
      reason: body.reason || 'Human coordinator assigned a verified priest. No availability promise.'
    }, LOCAL_OWNER);
    await recordParishNotificationDelivery(DB, {
      requestId: `${body.request_id}-inapp`,
      assistanceRequestId: body.assistance_request_id,
      assignmentId: assignment.assignment_id,
      recipientSubject: assignment.responder_subject,
      channel: 'IN_APP',
      templateCode: 'ASSIGNMENT_NOTICE',
      safeCopy: 'A parish assistance request was assigned. This is not a live email.'
    }, LOCAL_OWNER);
    await recordParishNotificationDelivery(DB, {
      requestId: `${body.request_id}-email`,
      assistanceRequestId: body.assistance_request_id,
      assignmentId: assignment.assignment_id,
      recipientSubject: assignment.responder_subject,
      channel: 'EMAIL_QUEUED',
      templateCode: 'ASSIGNMENT_NOTICE',
      safeCopy: 'Queued notice only. No live email was sent.'
    }, LOCAL_OWNER);
    if (!assignment.idempotent) {
      await recordParishRequestStatus(DB, {
        requestId: `${body.request_id}-status`,
        assistanceRequestId: body.assistance_request_id,
        toStatus: 'ASSIGNED',
        note: 'Human coordinator recorded assignment. No availability promise.'
      }, LOCAL_OWNER);
    }
    return json({...assignment, live_email: false}, assignment.idempotent ? 200 : 201);
  }
  const assignmentGet = /^\/api\/parish-assistance\/assignments\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && assignmentGet) {
    const actor = memberActor(request);
    const row = await DB.prepare(
      `SELECT a.id,a.request_id,a.responder_subject,a.responder_role,a.state,a.reason,a.created_at,r.requester_subject
       FROM parish_request_assignments a
       JOIN parish_assistance_requests r ON r.id=a.request_id
       WHERE a.id=?`
    ).bind(decodeURIComponent(assignmentGet[1])).first();
    if (!row) throw new HttpError(404, 'Parish assignment not found');
    if (actor.subject !== row.responder_subject && actor.subject !== row.requester_subject) {
      throw new HttpError(403, 'Parish assignment authorization required');
    }
    return json(overlayAssignment({
      assignment_id: row.id,
      request_id: row.request_id,
      responder_subject: row.responder_subject,
      responder_role: row.responder_role,
      state: row.state,
      reason: row.reason,
      created_at: Number(row.created_at)
    }, parishAssignmentStore));
  }
  const assignmentActivate = /^\/api\/parish-assistance\/assignments\/([^/]+)\/activate$/.exec(url.pathname);
  if (request.method === 'POST' && assignmentActivate) {
    const actor = memberActor(request);
    const body = await readObject(request);
    if (body.in_service || body.full_notes || body.live_email) {
      throw new HttpError(400, 'IN_SERVICE, full notes, and live email are refused.');
    }
    const assignmentId = decodeURIComponent(assignmentActivate[1]);
    const row = await DB.prepare(
      `SELECT a.id,a.request_id,a.responder_subject,a.responder_role,a.state,a.reason,a.created_at,r.requester_subject
       FROM parish_request_assignments a
       JOIN parish_assistance_requests r ON r.id=a.request_id
       WHERE a.id=?`
    ).bind(assignmentId).first();
    if (!row) throw new HttpError(404, 'Parish assignment not found');
    if (actor.subject !== row.responder_subject && actor.subject !== row.requester_subject) {
      throw new HttpError(403, 'Parish assignment authorization required');
    }
    if (row.state !== 'ACCEPTED') {
      throw new HttpError(409, 'Activate only after ACCEPTED. IN_SERVICE is not recorded.');
    }
    parishAssignmentStore.set(row.id, {scheduler_active: true, assignment_phase: 'ACTIVE'});
    return json(overlayAssignment({
      assignment_id: row.id,
      request_id: row.request_id,
      responder_subject: row.responder_subject,
      responder_role: row.responder_role,
      state: row.state,
      reason: row.reason,
      created_at: Number(row.created_at)
    }, parishAssignmentStore));
  }
  const decide = /^\/api\/parish-assistance\/assignments\/([^/]+)\/decide$/.exec(url.pathname);
  if (request.method === 'POST' && decide) {
    const body = await readObject(request);
    const priest = {subject: LOCAL_PRIEST_SUBJECT, ownerSubject: LOCAL_OWNER.ownerSubject};
    return json(await decideParishAssignment(DB, {
      requestId: body.request_id,
      assignmentId: decodeURIComponent(decide[1]),
      decision: body.decision
    }, priest));
  }
  if (request.method === 'POST' && url.pathname === '/api/parish-assistance/appointments') {
    const actor = memberActor(request);
    const body = await readObject(request);
    const created = await proposeParishAppointment(DB, {
      requestId: body.request_id,
      assistanceRequestId: body.assistance_request_id,
      assignmentId: body.assignment_id,
      startsAt: body.starts_at,
      endsAt: body.ends_at,
      contactMode: body.contact_mode || 'IN_PERSON',
      timezone: 'America/New_York'
    }, actor);
    return json({...created, live_email: false}, created.idempotent ? 200 : 201);
  }
  const appointmentGet = /^\/api\/parish-assistance\/appointments\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && appointmentGet) {
    const actor = memberActor(request);
    return json({
      ...await getParishAppointment(DB, decodeURIComponent(appointmentGet[1]), actor),
      timezone: 'America/New_York',
      live_email: false
    });
  }
  const confirm = /^\/api\/parish-assistance\/appointments\/([^/]+)\/confirm$/.exec(url.pathname);
  if (request.method === 'POST' && confirm) {
    const actor = memberActor(request);
    const body = await readObject(request);
    const confirmed = await confirmParishAppointment(DB, {
      requestId: body.request_id,
      appointmentId: decodeURIComponent(confirm[1])
    }, actor);
    if (!confirmed.idempotent && confirmed.request_id) {
      try {
        await recordParishRequestStatus(DB, {
          requestId: `${body.request_id}-scheduled`,
          assistanceRequestId: confirmed.request_id,
          toStatus: 'SCHEDULED',
          note: 'Human coordinator recorded a scheduled visit. No availability promise.'
        }, LOCAL_OWNER);
      } catch {
        // Status may already be past ASSIGNED on later confirms.
      }
    }
    return json({...confirmed, live_email: false});
  }
  const cancelAppointment = /^\/api\/parish-assistance\/appointments\/([^/]+)\/cancel$/.exec(url.pathname);
  if (request.method === 'POST' && cancelAppointment) {
    const actor = memberActor(request);
    const appointmentId = decodeURIComponent(cancelAppointment[1]);
    const existing = await getParishAppointment(DB, appointmentId, actor);
    if (existing.state === 'CANCELLED') {
      return json({...existing, live_email: false, aid_promised: false});
    }
    if (!['PROPOSED', 'CONFIRMED'].includes(existing.state)) {
      throw new HttpError(409, `Appointment state ${existing.state} cannot be cancelled`);
    }
    await DB.prepare(
      `UPDATE parish_appointments SET state='CANCELLED' WHERE id=?`
    ).bind(appointmentId).run();
    return json({
      ...await getParishAppointment(DB, appointmentId, actor),
      live_email: false,
      aid_promised: false
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/parish-assistance/status') {
    memberActor(request);
    const body = await readObject(request);
    const recorded = await recordParishRequestStatus(DB, {
      requestId: body.request_id,
      assistanceRequestId: body.assistance_request_id,
      toStatus: body.to_status,
      note: body.note || 'Human coordinator recorded a status. No availability promise.'
    }, LOCAL_OWNER);
    return json({...recorded, live_email: false, emergency: false}, recorded.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/parish-assistance/accessibility') {
    const parishId = url.searchParams.get('parish_id') || seedData.parish.parish_id;
    return json(await listAccessibilityFactsForParish(DB, parishId));
  }
  const factGet = /^\/api\/parish-assistance\/accessibility\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && factGet) {
    memberActor(request);
    const row = await DB.prepare(
      `SELECT id AS fact_id,parish_public_id,feature_category,fact_summary,limitations_note,verified_on_date,status,faith_scope
       FROM accessibility_facts WHERE id=? AND status='PUBLISHED'`
    ).bind(decodeURIComponent(factGet[1])).first();
    if (!row) throw new HttpError(404, 'Accessibility fact not found');
    return json({
      fact_id: row.fact_id,
      parish_public_id: row.parish_public_id,
      feature_category: row.feature_category,
      fact_summary: row.fact_summary,
      limitations_note: row.limitations_note,
      verified_on_date: row.verified_on_date,
      status: row.status,
      faith_scope: row.faith_scope || 'CATHOLIC',
      availability_promised: false
    });
  }
  const noticeFail = /^\/api\/parish-assistance\/notices\/([^/]+)\/fail$/.exec(url.pathname);
  if (request.method === 'POST' && noticeFail) {
    const actor = memberActor(request);
    const body = await readObject(request);
    if (body.live_email || body.delivery_state === 'SENT' || body.sensitive_payload) {
      throw new HttpError(400, 'Parish assistance app refused live email.');
    }
    const deliveryId = decodeURIComponent(noticeFail[1]);
    const row = await DB.prepare(
      `SELECT d.id,d.request_id,d.template_code,d.channel,d.delivery_state,d.safe_copy,d.created_at,
              d.recipient_subject,r.requester_subject
       FROM parish_notification_deliveries d
       JOIN parish_assistance_requests r ON r.id=d.request_id
       WHERE d.id=?`
    ).bind(deliveryId).first();
    if (!row) throw new HttpError(404, 'Queued notice not found');
    if (actor.subject !== row.recipient_subject && actor.subject !== row.requester_subject) {
      throw new HttpError(403, 'Parish notification authorization required');
    }
    await DB.prepare(
      `UPDATE parish_notification_deliveries SET delivery_state='FAILED' WHERE id=?`
    ).bind(deliveryId).run();
    return json(overlayParishNotice({
      delivery_id: row.id,
      request_id: row.request_id,
      template_code: row.template_code,
      channel: row.channel,
      delivery_state: 'FAILED',
      safe_copy: row.safe_copy,
      created_at: Number(row.created_at),
      live_email: false
    }));
  }
  const noticeGet = /^\/api\/parish-assistance\/notices\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && noticeGet) {
    const actor = memberActor(request);
    const row = await DB.prepare(
      `SELECT d.id,d.request_id,d.template_code,d.channel,d.delivery_state,d.safe_copy,d.created_at,
              d.recipient_subject,r.requester_subject
       FROM parish_notification_deliveries d
       JOIN parish_assistance_requests r ON r.id=d.request_id
       WHERE d.id=?`
    ).bind(decodeURIComponent(noticeGet[1])).first();
    if (!row) throw new HttpError(404, 'Queued notice not found');
    if (actor.subject !== row.recipient_subject && actor.subject !== row.requester_subject) {
      throw new HttpError(403, 'Parish notification authorization required');
    }
    return json(overlayParishNotice({
      delivery_id: row.id,
      request_id: row.request_id,
      template_code: row.template_code,
      channel: row.channel,
      delivery_state: row.delivery_state,
      safe_copy: row.safe_copy,
      created_at: Number(row.created_at),
      live_email: false
    }));
  }
  const statusEventGet = /^\/api\/parish-assistance\/status-events\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && statusEventGet) {
    const actor = memberActor(request);
    const row = await DB.prepare(
      `SELECT e.id,e.request_id,e.from_status,e.to_status,e.actor_subject,e.note,e.created_at,r.requester_subject
       FROM parish_request_status_events e
       JOIN parish_assistance_requests r ON r.id=e.request_id
       WHERE e.id=?`
    ).bind(decodeURIComponent(statusEventGet[1])).first();
    if (!row) throw new HttpError(404, 'Status event not found');
    if (actor.subject !== row.requester_subject && actor.subject !== row.actor_subject) {
      throw new HttpError(403, 'Parish status authorization required');
    }
    return json({
      event_id: row.id,
      request_id: row.request_id,
      from_status: row.from_status,
      to_status: row.to_status,
      actor_subject: row.actor_subject,
      note: row.note,
      created_at: Number(row.created_at),
      live_email: false,
      emergency: false,
      aid_promised: false
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/parish-assistance/accommodation') {
    const actor = memberActor(request);
    const body = await readObject(request);
    const created = await submitAccommodationRequest(DB, {
      requestId: body.request_id,
      parishPublicId: body.parish_id || seedData.parish.parish_id,
      needSummary: body.need_summary,
      preferredContact: body.preferred_contact || 'in-app',
      consentVersion: body.consent_version || 'local-v1'
    }, actor);
    return json({...created, live_email: false, availability_promised: false}, created.idempotent ? 200 : 201);
  }
  const accommodationGet = /^\/api\/parish-assistance\/accommodation\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && accommodationGet) {
    const actor = memberActor(request);
    const row = await DB.prepare(
      `SELECT id,parish_public_id,requester_subject,need_summary,preferred_contact,consent_version,status,faith_scope,content_hash
       FROM accommodation_requests WHERE id=? AND requester_subject=?`
    ).bind(decodeURIComponent(accommodationGet[1]), actor.subject).first();
    if (!row) throw new HttpError(404, 'Accommodation request not found');
    return json({
      accommodation_id: row.id,
      parish_public_id: row.parish_public_id,
      requester_subject: row.requester_subject,
      need_summary: row.need_summary,
      preferred_contact: row.preferred_contact,
      consent_version: row.consent_version,
      status: row.status,
      faith_scope: row.faith_scope || 'CATHOLIC',
      content_hash: row.content_hash,
      availability_promised: false,
      live_email: false
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/parish-assistance/triage') {
    const actor = memberActor(request);
    const body = await readObject(request);
    const created = await submitAssistanceTriageRequest(DB, {
      requestId: body.request_id,
      parishId: body.parish_id || seedData.parish.parish_id,
      needSummary: body.need_summary,
      safeContactPreference: body.safe_contact_preference || 'in-app',
      riskScreen: 'CLEAR'
    }, actor);
    return json({...created, emergency: false, aid_promised: false, live_email: false}, created.idempotent ? 200 : 201);
  }
  const triageGet = /^\/api\/parish-assistance\/triage\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && triageGet) {
    const actor = memberActor(request);
    const row = await DB.prepare(
      `SELECT id,requester_subject,parish_id,need_summary,safe_contact_preference,risk_screen,status,faith_scope,content_hash
       FROM assistance_triage_requests WHERE id=? AND requester_subject=?`
    ).bind(decodeURIComponent(triageGet[1]), actor.subject).first();
    if (!row) throw new HttpError(404, 'Assistance triage request not found');
    return json({
      triage_request_id: row.id,
      requester_subject: row.requester_subject,
      parish_id: row.parish_id,
      need_summary: row.need_summary,
      safe_contact_preference: row.safe_contact_preference,
      risk_screen: row.risk_screen,
      status: row.status,
      aid_promised: false,
      emergency: false,
      live_email: false,
      faith_scope: row.faith_scope || 'CATHOLIC',
      content_hash: row.content_hash
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/parish-assistance/triage/decide') {
    memberActor(request);
    const body = await readObject(request);
    const decided = await recordTriageDecision(DB, {
      requestId: body.request_id,
      triageRequestId: body.triage_request_id,
      ministryId: body.ministry_id || seedData.ministry.ministry_id,
      rationale: body.rationale || 'Human coordinator recorded a triage decision. No aid promised.'
    }, LOCAL_OWNER);
    return json({...decided, autonomous: false, live_email: false}, decided.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/parish-assistance/referrals') {
    memberActor(request);
    const body = await readObject(request);
    const created = await createAssistanceReferral(DB, {
      requestId: body.request_id,
      triageRequestId: body.triage_request_id,
      ministryId: body.ministry_id || seedData.ministry.ministry_id,
      sharedFields: body.shared_fields || ['need_summary', 'safe_contact_preference'],
      consentVersion: body.consent_version || 'local-v1'
    }, LOCAL_OWNER);
    return json({...created, aid_promised: false, live_email: false, emergency: false}, created.idempotent ? 200 : 201);
  }
  const referralGet = /^\/api\/parish-assistance\/referrals\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && referralGet) {
    memberActor(request);
    const row = await DB.prepare(
      `SELECT id,request_id,ministry_id,consent_version,shared_fields_json,status,faith_scope,content_hash
       FROM assistance_triage_referrals WHERE id=?`
    ).bind(decodeURIComponent(referralGet[1])).first();
    if (!row) throw new HttpError(404, 'Assistance referral not found');
    return json({
      referral_id: row.id,
      triage_request_id: row.request_id,
      ministry_id: row.ministry_id,
      consent_version: row.consent_version,
      shared_fields: JSON.parse(row.shared_fields_json),
      status: row.status,
      aid_promised: false,
      live_email: false,
      emergency: false,
      faith_scope: row.faith_scope || 'CATHOLIC',
      content_hash: row.content_hash
    });
  }
  const referralDecide = /^\/api\/parish-assistance\/referrals\/([^/]+)\/decide$/.exec(url.pathname);
  if (request.method === 'POST' && referralDecide) {
    const actor = memberActor(request);
    const body = await readObject(request);
    const decided = await decideAssistanceReferral(DB, {
      requestId: body.request_id,
      referralId: decodeURIComponent(referralDecide[1]),
      decision: body.decision || 'APPROVED'
    }, actor);
    return json({...decided, aid_promised: false, live_email: false, emergency: false}, decided.idempotent ? 200 : 201);
  }
  const accessibleMediaMatch = /^\/api\/parish-assistance\/accessible-media\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && accessibleMediaMatch) {
    memberActor(request);
    return json(overlayAccessibleMedia(await getAccessibleMedia(DB, decodeURIComponent(accessibleMediaMatch[1]))));
  }
  const requestContact = /^\/api\/parish-assistance\/requests\/([^/]+)\/contact$/.exec(url.pathname);
  if (request.method === 'POST' && requestContact) {
    const actor = memberActor(request);
    const body = await readObject(request);
    if (body.live_email || body.channel === 'EMAIL' || body.aid_promised) {
      throw new HttpError(400, 'Live email, emergency dispatch, and SENT delivery are refused.');
    }
    const id = decodeURIComponent(requestContact[1]);
    const record = await getParishAssistanceRequest(DB, id, LOCAL_OWNER);
    if (actor.subject !== record.requester_subject && actor.subject !== LOCAL_OWNER.subject) {
      throw new HttpError(403, 'Parish assistance request authorization required');
    }
    parishContactStore.set(id, {
      preferred_contact: 'IN_APP',
      contact_corrected: true,
      live_email: false
    });
    return json({
      ...record,
      preferred_contact: 'IN_APP',
      contact_corrected: true,
      live_email: false,
      aid_promised: false
    });
  }
  const requestMatch = /^\/api\/parish-assistance\/requests\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && requestMatch) {
    const actor = memberActor(request);
    const id = decodeURIComponent(requestMatch[1]);
    const record = await getParishAssistanceRequest(DB, id, LOCAL_OWNER);
    if (actor.subject !== record.requester_subject && actor.subject !== LOCAL_PRIEST_SUBJECT) {
      const ownerLike = actor.subject === LOCAL_OWNER.subject;
      if (!ownerLike) throw new HttpError(403, 'Parish assistance request authorization required');
    }
    const assignments = await listParishAssignmentsForRequest(DB, id, LOCAL_OWNER);
    const notices = await listParishNotificationDeliveries(DB, id, LOCAL_OWNER);
    const statusEvents = await listParishRequestStatusEvents(DB, id, LOCAL_OWNER);
    const appointments = await listAppointmentsForRequest(DB, id);
    const contact = parishContactStore.get(id) || {};
    return json({
      ...record,
      assignments: (assignments.items || []).map((item) => overlayAssignment(item, parishAssignmentStore)),
      notices: (notices.items || []).map((item) => overlayParishNotice(item)),
      status_events: statusEvents.items || statusEvents.events || [],
      appointments,
      preferred_contact: contact.preferred_contact || 'IN_APP',
      contact_corrected: contact.contact_corrected === true,
      public_directory: false,
      live_email: false
    });
  }
  return null;
}

export function listenLocalOffertoryApi(options) {
  return listenHandle(createLocalNativeApi, {label: 'Nyah native local API (uncharged, no live email)', ...options});
}

function startedFromCli() {
  if (!process.argv[1]) return false;
  try {
    return fileURLToPath(import.meta.url) === resolve(process.argv[1]);
  } catch {
    return false;
  }
}

if (startedFromCli()) {
  listenLocalOffertoryApi().then(() => {
    console.log('Sandbox parish: local-sandbox-parish. No live charges or email.');
  });
}
