import test from 'node:test';
import assert from 'node:assert/strict';
import {createLocalSession, memoryStorage} from '../../shared/session.mjs';
import {createOffertoryApi} from '../src/client.mjs';
import {createOffertoryShell} from '../src/shell.mjs';
import {createLocalOffertoryApi} from '../dev-api.mjs';
import {
  artisanPortfolioClosed,
  artisanRecognitionClosed,
  leftoverWebsiteClosed,
  assistanceTriageClosed,
  disabilityAccommodationClosed,
  ethicsProjectsClosed,
  factCheckerClosed,
  ociaPlansClosed,
  privacyHealthClosed,
  sacramentalSchedulingClosed,
  artisanBenefitsClosed,
  artisanSupportGrantsClosed,
  catholicCharitiesClosed,
  cyberCoachClosed,
  familyBallotsClosed,
  familyCalendarClosed,
  familyReunionsClosed,
  parishAccessibilityClosed,
  aiLiteracyClosed,
  canonLawClosed,
  ecumenicalResearchClosed,
  evangelizationReferralsClosed,
  financialIntegrityClosed,
  formationJournalClosed,
  healthcareEthicsClosed,
  familyArchiveClosed,
  familyForumClosed,
  familyHouseholdsClosed,
  familyInvitationsClosed,
  familyMemorialsClosed,
  artisanAssignmentsClosed,
  artisanSkillsClosed,
  artisanWorkspaceClosed,
  clergyOfficesClosed,
  seminaryProgramsClosed,
  sacredMusicPlansClosed,
  homilyPacketsClosed,
  liturgicalPlansClosed,
  instituteCollectionsClosed,
  heritageSitesClosed,
  adorationSchedulesClosed,
  facilitiesOrdersClosed,
  synodalConsultationsClosed,
  crisisIncidentsClosed,
  curialDraftsClosed,
  appointmentDossiersClosed,
  vaultFoldersClosed,
  artisanAbilitiesClosed,
  artisanHelpsClosed,
  artisanSchedulesClosed,
  artisanSubmissionsClosed,
  artisanTimesClosed,
  charityProgramsClosed,
  accessibilityFactsClosed,
  volunteerCompletionsClosed,
  verifiedAnnouncementsClosed,
  supportGuidesClosed,
  ociaProgramsClosed,
  languageResourcesClosed,
  manuscriptWorksClosed,
  sacredWorksClosed,
  homilyWorksClosed,
  safeguardingResourcesClosed,
  verifiedReviewsClosed,
  charityComparisonsClosed,
  ethicsDocumentsClosed,
  factSourcesClosed,
  tribunalDocumentsClosed,
  heritageArtifactsClosed,
  instituteRecordsClosed,
  adorationPreferencesClosed,
  facilitiesMetersClosed,
  formationGoalsClosed,
  healthcareFindingsClosed,
  archiveRightsWorksClosed,
  volunteerNotificationsClosed,
  contractorListingsClosed,
  adorationCommitmentsClosed,
  accessibilityRequestsClosed,
  clergyAppointmentsClosed,
  crisisAlertsClosed,
  cyberChecksClosed,
  disabilityPlansClosed,
  evangelizationResourcesClosed,
  formationCheckinsClosed,
  healthcareDirectivesClosed,
  safeguardingReferralsClosed,
  seminaryAssignmentsClosed,
  vocationPathsClosed,
  adorationOffersClosed,
  adorationRemindersClosed,
  archiveRightsLicensesClosed,
  artisanAssessmentsClosed,
  assistanceReferralsClosed,
  charityInquiriesClosed,
  contractorArtistsClosed,
  crisisReportsClosed,
  facilitiesReadingsClosed,
  familyCommentsClosed,
  financialReportsClosed,
  ociaInquiriesClosed,
  adorationSubstitutesClosed,
  aiLessonsClosed,
  appointmentFindingsClosed,
  archiveRightsTermsClosed,
  artisanModulesClosed,
  canonSourcesClosed,
  clergyTasksClosed,
  contractorAvailabilitiesClosed,
  disabilityResourcesClosed,
  familyProposalsClosed,
  formationProgressClosed,
  vaultApprovalsClosed,
  accessibilityParishesClosed,
  aiExercisesClosed,
  appointmentStagesClosed,
  archiveRightsPermissionsClosed,
  artisanEnrollmentsClosed,
  canonProvisionsClosed,
  clergyDraftsClosed,
  contractorProtectionsClosed,
  crisisTasksClosed,
  ecumenicalSourcesClosed,
  ethicsComparisonsClosed,
  familyRelationshipsClosed,
  curialFindingsClosed,
  evangelizationPacketsClosed,
  facilitiesReportsClosed,
  heritageNeedsClosed,
  homilyPassagesClosed,
  instituteContributionsClosed,
  liturgicalNormsClosed,
  sacramentalOfferingsClosed,
  sacredEnsemblesClosed,
  seminaryModulesClosed,
  synodalResponsesClosed,
  translationTermsClosed,
  accessibilityCaptionsClosed,
  aiAttemptsClosed,
  appointmentGrantsClosed,
  archiveAssertionsClosed,
  artisanInstructionsClosed,
  assistanceMinistriesClosed,
  canonFlagsClosed,
  clergyOffersClosed,
  contractorCustomizationsClosed,
  curialMattersClosed,
  disabilityAppealsClosed,
  ecumenicalReviewsClosed,
  appointmentRequirementSetsClosed,
  appointmentTransitionsClosed,
  archiveChecksClosed,
  archiveMessagesClosed,
  verificationInconsistenciesClosed,
  artisanSkillProgressClosed,
  artisanSupportMessagesClosed,
  assistanceDecisionsClosed,
  disabilityProfilesClosed,
  evangelizationContactsClosed,
  factReviewsClosed,
  familyHouseholdMembersClosed,
  curialPrecedentsClosed,
  curialRevisionsClosed,
  evangelizationQuestionsClosed,
  facilitiesTransitionsClosed,
  familyMemoriesClosed,
  reunionExpensesClosed,
  reunionLocationsClosed,
  financialAnomaliesClosed,
  financialFundsClosed,
  formationJournalStatusClosed,
  heritageEntriesClosed,
  homilyEditionsClosed,
  verificationSegmentsClosed,
  heritageInventoriesClosed,
  patristicPassagesClosed,
  instituteListsClosed,
  languageContributionsClosed,
  languagePublicationsClosed,
  languageReviewsClosed,
  liturgicalItemsClosed,
  liturgicalPassagesClosed,
  websiteMyworksChurchesClosed,
  websiteMyworksIntentionsClosed,
  websiteMyworksOpportunitiesClosed,
  ociaTopicsClosed,
  websitePrivacyPreferencesClosed,
  websiteParishStatusEventsClosed,
  sacramentalCustodiansClosed,
  sacramentalOffersClosed,
  sacredRehearsalsClosed,
  sacredMusicResourcesClosed,
  seminaryEnrollmentsClosed,
  seminaryFormationResourcesClosed,
  seminaryReviewsClosed,
  seminarySubmissionsClosed,
  supportToolkitResourcesClosed,
  synodalGrantsClosed,
  synodalMaterialsClosed,
  synodalConsultationProgressClosed,
  synodalSynthesisClosed,
  translationIssuesClosed,
  translationSourcesClosed,
  tribunalCaseEventsClosed,
  tribunalGrantsClosed,
  vaultIpRecordsClosed,
  vocationCommunitiesClosed,
  vocationDirectorsClosed,
  familyPeopleClosed,
  vaultDocumentsClosed,
  familyTimelinesClosed,
  familyTreeClosed,
  marketplaceListingsClosed,
  passwordChangeClosed,
  translationProjectsClosed,
  vocationInquiriesClosed,
  supportToolkitClosed,
  websiteMembersClosed,
  sacramentalRecordsClosed,
  safeguardingClosed,
  technologyOfferingsClosed,
  tribunalCasesClosed,
  verifiedChecksClosed,
  volunteerApplicationsClosed,
  websiteOrdersClosed
} from '../../shared/website-surface-adapter.mjs';
import {
  ACCESSIBILITY_BANNER,
  ENGLISH_COPY_BANNER,
  NATIVE_ENGLISH_COPY,
  nativeAccessibilityClosed,
  nativeOfflineClosed,
  OFFLINE_BANNER
} from '../../shared/native-ux-overlay.mjs';

async function liveShell() {
  const api = await createLocalOffertoryApi();
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  const client = createOffertoryApi({
    baseUrl: 'http://offertory.local',
    fetchImpl: (url, init) => api.handle(new Request(url, init)),
    getSubject: () => session.getSession()?.subject
  });
  const shell = createOffertoryShell({client, session});
  return {api, shell, session, client};
}

function deferred() {
  let resolve;
  const promise = new Promise((ok) => { resolve = ok; });
  return {promise, resolve};
}

test('Offertory local session stub never uses website identity', () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  assert.equal(session.getSession(), null);
  assert.throws(() => session.signIn({displayName: '  '}), /display name/i);
  const started = session.signIn({displayName: 'Pat Donor'});
  assert.equal(started.stub, true);
  assert.equal(started.identity_worker, false);
  assert.equal(started.website_auth, false);
  assert.equal(started.charged, false);
  assert.equal(started.live_email, false);
});

test('Offertory directory has empty, loading, success, and error phases', async () => {
  const {api, shell} = await liveShell();
  try {
    const blank = shell.signIn();
    assert.equal(blank.phase, 'error');
    assert.match(blank.error, /display name/i);
    assert.match(blank.emptyLabel, /display name/i);
    shell.setDisplayName('Pat Donor');
    const signedIn = shell.signIn();
    assert.equal(signedIn.phase, 'empty');
    assert.match(signedIn.emptyLabel, /directory/i);
    const noParish = await shell.openSchedule();
    assert.equal(noParish.phase, 'error');
    assert.match(noParish.error, /parish first/i);
    const directory = await shell.searchParishes();
    assert.equal(directory.phase, 'success');
    assert.ok(directory.parishes.length >= 1);
    assert.ok(directory.parishes.some((item) => item.public_slug === 'local-sandbox-listed' && item.giving_eligible === false));
    assert.equal(directory.parishes[0].catholic_only, true);
    assert.equal(directory.parishes[0].jewish_service, false);
    assert.equal(directory.parishes[0].merchandise_checkout, false);
    const merch = await shell.refuseMerchandise();
    assert.equal(merch.phase, 'error');
    assert.match(merch.error, /merchandise/i);
    const jewish = await shell.refuseJewishService();
    assert.equal(jewish.phase, 'error');
    assert.match(jewish.error, /jewish service/i);
    const websiteCart = await shell.refuseWebsiteCart();
    assert.equal(websiteCart.phase, 'error');
    assert.match(websiteCart.error, /0158-0176/);
    const websiteCheckout = await shell.refuseWebsiteCheckout();
    assert.equal(websiteCheckout.phase, 'error');
    assert.match(websiteCheckout.error, /0158-0176/);
    const websiteReturn = await shell.refuseWebsiteReturnReview();
    assert.equal(websiteReturn.phase, 'error');
    assert.match(websiteReturn.error, /0158-0176/);
    const familyMedia = await shell.openFamilyMedia();
    assert.equal(familyMedia.route, 'family-media');
    assert.equal(familyMedia.phase, 'empty');
    assert.equal(familyMedia.familyMedia.file_bytes_stored, 0);
    assert.equal(familyMedia.familyMedia.live_storage, false);
    const refuseFamily = await shell.refuseFamilyMedia();
    assert.equal(refuseFamily.phase, 'error');
    assert.match(refuseFamily.error, /0158-0176/);
    const artisan = await shell.openArtisanSelling();
    assert.equal(artisan.route, 'artisan-selling');
    assert.equal(artisan.phase, 'empty');
    assert.equal(artisan.artisanSelling.live_payment_executed, false);
    const refuseArtisan = await shell.refuseArtisanIndependent();
    assert.equal(refuseArtisan.phase, 'error');
    assert.match(refuseArtisan.error, /0158-0176/);
    const cart = await shell.openCartControls();
    assert.equal(cart.route, 'cart-controls');
    assert.equal(cart.phase, 'empty');
    assert.equal(cart.cartControls.merge_performed, false);
    const refuseCart = await shell.refuseCartControls();
    assert.equal(refuseCart.phase, 'error');
    assert.match(refuseCart.error, /0158-0176/);
    const refuseReserve = await shell.refuseCartReserve();
    assert.equal(refuseReserve.phase, 'error');
    assert.match(refuseReserve.error, /0158-0176/);
    const orders = await shell.openWebsiteOrders();
    assert.equal(orders.route, 'website-orders');
    assert.equal(orders.phase, 'empty');
    assert.equal(orders.websiteOrders.live_email, false);
    assert.equal(orders.websiteOrders.confirmation_sent, false);
    const refuseSupport = await shell.refuseOrderSupport();
    assert.equal(refuseSupport.phase, 'error');
    assert.match(refuseSupport.error, /0158-0176/);
    const refuseConfirm = await shell.refuseOrderConfirmation();
    assert.equal(refuseConfirm.phase, 'error');
    assert.match(refuseConfirm.error, /0158-0176/);
    const refuseShip = await shell.refuseOrderShipment();
    assert.equal(refuseShip.phase, 'error');
    assert.match(refuseShip.error, /0158-0176/);
    const refuseStaff = await shell.refuseStaffOrders();
    assert.equal(refuseStaff.phase, 'error');
    assert.match(refuseStaff.error, /0158-0176/);
    const refuseOrderItem = await shell.refuseOrderItem();
    assert.equal(refuseOrderItem.phase, 'error');
    assert.match(refuseOrderItem.error, /0158-0176/);
    const refuseOrderOperation = await shell.refuseOrderOperation();
    assert.equal(refuseOrderOperation.phase, 'error');
    assert.match(refuseOrderOperation.error, /0158-0176/);
    const refuseReturnReviews = await shell.refuseOrderReturnReviews();
    assert.equal(refuseReturnReviews.phase, 'error');
    assert.match(refuseReturnReviews.error, /0158-0176/);
    const tech = await shell.openTechnologyOfferings();
    assert.equal(tech.route, 'technology-offerings');
    assert.equal(tech.phase, 'empty');
    assert.equal(tech.technologyOfferings.native_apps_listed, false);
    const refuseTech = await shell.refuseTechnologyOfferings();
    assert.equal(refuseTech.phase, 'error');
    assert.match(refuseTech.error, /0158-0176/);
    const recognition = await shell.openArtisanRecognition();
    assert.equal(recognition.route, 'artisan-recognition');
    assert.equal(recognition.phase, 'empty');
    assert.equal(recognition.artisanRecognition.ranking_public, false);
    const refuseRecognition = await shell.refuseArtisanRecognition();
    assert.equal(refuseRecognition.phase, 'error');
    assert.match(refuseRecognition.error, /0158-0176/);
    const portfolio = await shell.openArtisanPortfolio();
    assert.equal(portfolio.route, 'artisan-portfolio');
    assert.equal(portfolio.phase, 'empty');
    assert.equal(portfolio.artisanPortfolio.file_uploaded, false);
    const refusePortfolio = await shell.refuseArtisanPortfolio();
    assert.equal(refusePortfolio.phase, 'error');
    assert.match(refusePortfolio.error, /0158-0176/);
    const refuseAdminRecognition = await shell.refuseAdminArtisanRecognitions();
    assert.equal(refuseAdminRecognition.phase, 'error');
    assert.match(refuseAdminRecognition.error, /0158-0176/);
    const refuseAdminPortfolio = await shell.refuseAdminArtisanPortfolioItems();
    assert.equal(refuseAdminPortfolio.phase, 'error');
    assert.match(refuseAdminPortfolio.error, /0158-0176/);
    const refusePrivacyIncidents = await shell.refuseAdminArtisanPrivacyIncidents();
    assert.equal(refusePrivacyIncidents.phase, 'error');
    assert.match(refusePrivacyIncidents.error, /0158-0176/);
    const privacy = await shell.openPrivacyHealth();
    assert.equal(privacy.route, 'privacy-health');
    assert.equal(privacy.phase, 'empty');
    assert.equal(privacy.privacyHealth.skip_selector, false);
    assert.equal(privacy.privacyHealth.religious_profiling, false);
    const refusePrivacy = await shell.refusePrivacyPreferences();
    assert.equal(refusePrivacy.phase, 'error');
    assert.match(refusePrivacy.error, /0158-0176/);
    const refuseOps = await shell.refuseOpsHealth();
    assert.equal(refuseOps.phase, 'error');
    assert.match(refuseOps.error, /0158-0176/);
    const refuseRollback = await shell.refuseOpsHealthRollback();
    assert.equal(refuseRollback.phase, 'error');
    assert.match(refuseRollback.error, /0158-0176/);
    const refuseRollbackGet = await shell.refuseOpsHealthRollbackGet();
    assert.equal(refuseRollbackGet.phase, 'error');
    assert.match(refuseRollbackGet.error, /0158-0176/);
    const leftover = await shell.openLeftoverWebsite();
    assert.equal(leftover.route, 'leftover-website');
    assert.equal(leftover.phase, 'empty');
    assert.equal(leftover.leftoverWebsite.checkout_executed, false);
    assert.equal(leftover.leftoverWebsite.hebrew_goods_invented, false);
    const refuseWebsiteOffertory = await shell.refuseWebsiteOffertory();
    assert.equal(refuseWebsiteOffertory.phase, 'error');
    assert.match(refuseWebsiteOffertory.error, /0158-0176/);
    const refuseWebsiteCheckouts = await shell.refuseWebsiteCheckouts();
    assert.equal(refuseWebsiteCheckouts.phase, 'error');
    assert.match(refuseWebsiteCheckouts.error, /0158-0176/);
    const refuseHebrewCatalog = await shell.refuseHebrewCatalogPreview();
    assert.equal(refuseHebrewCatalog.phase, 'error');
    assert.match(refuseHebrewCatalog.error, /0158-0176/);
    const listed = await shell.openParish('local-sandbox-listed');
    assert.equal(listed.route, 'parish');
    assert.equal(listed.selectedParish.giving_eligible, false);
    shell.setCountry('ZZ');
    const emptyCountry = await shell.searchParishes();
    assert.equal(emptyCountry.phase, 'empty');
    shell.setCountry('US');
    const us = await shell.searchParishes();
    assert.equal(us.phase, 'success');
    shell.setQuery('zzzz-no-such-parish');
    const empty = await shell.searchParishes();
    assert.equal(empty.phase, 'empty');
    assert.match(empty.emptyLabel, /directory/i);
    shell.setQuery('sandbox');
    const matched = await shell.searchParishes();
    assert.equal(matched.phase, 'success');
    const missing = await shell.openParish('no-such-parish');
    assert.equal(missing.phase, 'error');
  } finally {
    api.close();
  }
});

test('Offertory shell records an uncharged give-intent and shows Mass times', async () => {
  const {api, shell} = await liveShell();
  try {
    shell.setDisplayName('Pat Donor');
    shell.signIn();
    const directory = await shell.searchParishes();
    const parish = directory.parishes.find((item) => item.public_slug === 'local-sandbox-parish');
    const give = await shell.openParish(parish.public_slug);
    assert.equal(give.route, 'give');
    assert.equal(give.phase, 'success');
    const openedFund = await shell.openFund(give.funds[0].fund_id);
    assert.equal(openedFund.route, 'fund');
    assert.equal(openedFund.phase, 'success');
    assert.equal(openedFund.selectedFund.fund_id, give.funds[0].fund_id);
    assert.equal(openedFund.selectedFund.charged, false);
    assert.equal(openedFund.selectedFund.payments_processed, false);
    const retiredFund = give.funds.find((item) => item.public_code === 'retired');
    assert.ok(retiredFund);
    assert.equal(retiredFund.allocatable, false);
    const openedRetired = await shell.openFund(retiredFund.fund_id);
    assert.equal(openedRetired.selectedFund.allocatable, false);
    assert.equal(openedRetired.selectedFund.payments_processed, false);
    assert.match(openedRetired.status, /closed/i);
    shell.selectFund(retiredFund.fund_id);
    const closedGift = await shell.submitGiveIntent();
    assert.equal(closedGift.phase, 'error');
    assert.match(closedGift.error, /closed/i);
    await shell.openParish(parish.public_slug);
    const emptyFund = await shell.openFund('');
    assert.equal(emptyFund.route, 'fund');
    assert.equal(emptyFund.phase, 'empty');
    assert.match(emptyFund.emptyLabel, /uncharged fund first/i);
    const missingFund = await shell.openFund('missing-fund-0001');
    assert.equal(missingFund.phase, 'error');
    await shell.openParish(parish.public_slug);
    const schedule = await shell.openSchedule();
    assert.equal(schedule.route, 'schedule');
    assert.ok(schedule.schedule.items.some((item) => item.kind === 'MASS'));
    assert.ok(schedule.schedule.items.some((item) => item.kind === 'CONFESSION'));
    assert.equal(schedule.schedule.parish_confirmed, false);
    assert.equal(schedule.schedule.stale, true);
    assert.equal(schedule.schedule.freshness, 'UNKNOWN');
    assert.equal(schedule.schedule.timezone, 'America/New_York');
    const mass = schedule.schedule.items.find((item) => item.kind === 'MASS');
    assert.equal(mass.duration_minutes, 60);
    assert.equal(mass.location_note, 'Main church');
    assert.equal(mass.parish_confirmed, false);
    const openedService = await shell.openService(mass.service_time_id);
    assert.equal(openedService.route, 'service');
    assert.equal(openedService.selectedService.kind, 'MASS');
    assert.equal(openedService.selectedService.duration_minutes, 60);
    assert.equal(openedService.selectedService.location_note, 'Main church');
    assert.equal(openedService.selectedService.parish_confirmed, false);
    assert.equal(openedService.selectedService.stale, true);
    const emptyService = await shell.openService('');
    assert.equal(emptyService.route, 'service');
    assert.equal(emptyService.phase, 'empty');
    assert.match(emptyService.emptyLabel, /mass or confession/i);
    const missingService = await shell.openService('missing-service-0001');
    assert.equal(missingService.phase, 'error');
    const posts = await shell.openPosts();
    assert.ok(posts.posts.length >= 1);
    assert.ok(posts.posts.some((item) => item.post_type === 'ANNOUNCEMENT'));
    assert.ok(posts.posts.some((item) => item.post_type === 'EVENT'));
    const openedPost = await shell.openPost(posts.posts[0].post_id);
    assert.equal(openedPost.route, 'post');
    assert.equal(openedPost.selectedPost.post_id, posts.posts[0].post_id);
    assert.equal(openedPost.selectedPost.live_email, false);
    const subscribedPost = await shell.subscribePost(openedPost.selectedPost.post_id);
    assert.equal(subscribedPost.selectedPost.subscribed, true);
    assert.equal(subscribedPost.selectedPost.live_email, false);
    const listedSubscribed = await shell.openPosts();
    assert.equal(listedSubscribed.posts.find((item) => item.post_id === openedPost.selectedPost.post_id).subscribed, true);
    const unsubscribedPost = await shell.unsubscribePost(openedPost.selectedPost.post_id);
    assert.equal(unsubscribedPost.selectedPost.subscribed, false);
    assert.equal(unsubscribedPost.selectedPost.live_email, false);
    const eventPost = posts.posts.find((item) => item.post_type === 'EVENT');
    assert.equal(eventPost.event_date, '2026-12-20');
    assert.equal(eventPost.start_minute, 600);
    const openedEvent = await shell.openPost(eventPost.post_id);
    assert.equal(openedEvent.selectedPost.event_date, '2026-12-20');
    assert.equal(openedEvent.selectedPost.start_minute, 600);
    const canceledEvent = await shell.cancelCalendarEvent(openedEvent.selectedPost.post_id);
    assert.equal(canceledEvent.selectedPost.canceled, true);
    assert.equal(canceledEvent.selectedPost.live_email, false);
    assert.match(canceledEvent.status, /canceled/i);
    const emptyPost = await shell.openPost('');
    assert.equal(emptyPost.route, 'post');
    assert.equal(emptyPost.phase, 'empty');
    assert.match(emptyPost.emptyLabel, /announcement/i);
    const missingPost = await shell.openPost('missing-post-0001');
    assert.equal(missingPost.phase, 'error');
    const later = await shell.openPosts('2027-01-01');
    assert.ok(later.posts.some((item) => item.post_type === 'ANNOUNCEMENT'));
    assert.equal(later.posts.some((item) => item.post_type === 'EVENT'), false);
    shell.setPostsFrom('2026-12-20');
    const onEventDate = await shell.openPosts();
    assert.equal(onEventDate.postsFrom, '2026-12-20');
    assert.ok(onEventDate.posts.some((item) => item.post_type === 'EVENT'));
    await shell.openParish(parish.public_slug);
    shell.setAmountText('25.00');
    const quoted = await shell.quoteGive();
    assert.equal(quoted.route, 'give');
    assert.equal(quoted.quote.charged, false);
    assert.equal(quoted.quote.hosted_charge, false);
    assert.equal(quoted.quote.fee_cents, 0);
    assert.equal(quoted.quote.fee_covered, false);
    assert.equal(quoted.quote.gross_cents, 2500);
    assert.equal(quoted.quote.net_cents, 2500);
    assert.equal(quoted.quote.policy_version, 'offertory-sandbox-v1');
    const confirmation = await shell.submitGiveIntent();
    assert.equal(confirmation.route, 'confirmation');
    assert.equal(confirmation.phase, 'success');
    assert.equal(confirmation.confirmation.charged, false);
    assert.equal(confirmation.confirmation.hosted_charge, false);
    assert.equal(confirmation.confirmation.hosted_checkout_pending, true);
    assert.equal(confirmation.confirmation.email_sent, false);
    assert.equal(confirmation.confirmation.fee_cents, 0);
    assert.equal(confirmation.confirmation.fee_covered, false);
    assert.equal(confirmation.confirmation.policy_version, 'offertory-sandbox-v1');
    assert.equal(confirmation.confirmation.parish_facing_name, null);
    assert.equal(confirmation.confirmation.anonymous_identifier, confirmation.confirmation.donor_reference);
    assert.ok(confirmation.confirmationFundName);
    assert.equal(confirmation.canOpenLastConfirmation, true);
    assert.equal(confirmation.confirmation.amount_cents, 2500);
    assert.equal(confirmation.confirmation.currency_code, 'USD');
    const giveAgain = shell.backToGive();
    assert.equal(giveAgain.route, 'give');
    const lastFromDirectory = shell.backToDirectory();
    assert.equal(lastFromDirectory.canOpenLastConfirmation, true);
    const reloaded = await shell.reloadConfirmation();
    assert.equal(reloaded.confirmation.charged, false);
    assert.equal(reloaded.confirmation.donor_reference, confirmation.confirmation.donor_reference);
    const statement = await shell.openStatement();
    assert.equal(statement.route, 'statement');
    assert.equal(statement.phase, 'success');
    assert.equal(statement.statement.charged, false);
    assert.equal(statement.statement.is_payment_receipt, false);
    assert.equal(statement.statement.is_tax_substantiation, false);
    assert.equal(statement.statement.policy_version, 'offertory-sandbox-v1');
    assert.ok(statement.statement.intent_count >= 1);
    const downloaded = await shell.downloadStatement();
    assert.equal(downloaded.statement.downloaded, true);
    assert.equal(downloaded.statement.is_tax_substantiation, false);
    assert.equal(downloaded.statement.live_email, false);
    const emptyStatement = await shell.openStatement('');
    assert.equal(emptyStatement.route, 'statement');
    assert.equal(emptyStatement.phase, 'empty');
    assert.match(emptyStatement.emptyLabel, /give-intent/i);
    const missingStatement = await shell.openStatement('NA-DON-000000000000000000000000');
    assert.equal(missingStatement.route, 'statement');
    assert.equal(missingStatement.phase, 'empty');
    await shell.openStatement(confirmation.confirmation.donor_reference);
    const emptyNamed = await shell.openIntents();
    assert.equal(emptyNamed.phase, 'empty');
    assert.match(emptyNamed.emptyLabel, /named uncharged intent/i);
    const historyAfterAnonymous = await shell.openHistory();
    assert.equal(historyAfterAnonymous.route, 'history');
    assert.equal(historyAfterAnonymous.phase, 'success');
    assert.equal(historyAfterAnonymous.confirmation.donor_reference, confirmation.confirmation.donor_reference);
    const opened = await shell.openConfirmation(confirmation.confirmation.donor_reference);
    assert.equal(opened.route, 'confirmation');
    assert.equal(opened.confirmation.charged, false);
    assert.equal(opened.confirmation.email_sent, false);
    const emptyConfirmation = await shell.openConfirmation('');
    assert.equal(emptyConfirmation.route, 'confirmation');
    assert.equal(emptyConfirmation.phase, 'empty');
    assert.match(emptyConfirmation.emptyLabel, /give-intent/i);
    const missingConfirmation = await shell.openConfirmation('NA-DON-000000000000000000000000');
    assert.equal(missingConfirmation.phase, 'error');
    await shell.openConfirmation(confirmation.confirmation.donor_reference);
    const named = await shell.submitNamedIntent();
    assert.equal(named.route, 'intent');
    assert.equal(named.phase, 'success');
    assert.equal(named.selectedIntent.visibility, 'NAMED');
    assert.equal(named.selectedIntent.charged, false);
    assert.equal(named.selectedIntent.payment_attempted, false);
    assert.equal(named.selectedIntent.policy_version, 'offertory-sandbox-v1');
    assert.equal(named.intents[0].visibility, 'NAMED');
    assert.equal(named.intents[0].charged, false);
    assert.equal(named.intents[0].payment_attempted, false);
    assert.equal(named.selectedIntent.display_status, 'PENDING');
    const failedGift = await shell.markHistoryFailed(named.selectedIntent.intent_id);
    assert.equal(failedGift.selectedIntent.display_status, 'FAILED');
    assert.equal(failedGift.selectedIntent.failed, true);
    assert.equal(failedGift.selectedIntent.charged, false);
    const refundedGift = await shell.markHistoryRefunded(named.selectedIntent.intent_id);
    assert.equal(refundedGift.selectedIntent.display_status, 'REFUNDED');
    assert.equal(refundedGift.selectedIntent.refunded, true);
    assert.equal(refundedGift.selectedIntent.charged, false);
    const blockedMethod = await shell.refuseUnsupportedPayment();
    assert.match(blockedMethod.status, /unsupported payment method/i);
    const openedIntent = await shell.openIntent(named.selectedIntent.intent_id);
    assert.equal(openedIntent.route, 'intent');
    assert.equal(openedIntent.selectedIntent.intent_id, named.selectedIntent.intent_id);
    assert.equal(openedIntent.selectedIntent.charged, false);
    const emptyIntent = await shell.openIntent('');
    assert.equal(emptyIntent.route, 'intent');
    assert.equal(emptyIntent.phase, 'empty');
    assert.match(emptyIntent.emptyLabel, /named uncharged intent/i);
    const missingIntent = await shell.openIntent('missing-intent-0001');
    assert.equal(missingIntent.phase, 'error');
    const history = await shell.openHistory();
    assert.ok(history.intents.length >= 1);
    const namedOpen = await shell.openHistoryItem(history.intents[0]);
    assert.equal(namedOpen.route, 'intent');
    assert.equal(namedOpen.selectedIntent.intent_id, history.intents[0].intent_id);
    assert.equal(namedOpen.selectedIntent.charged, false);
    const emptyHistoryItem = await shell.openHistoryItem('');
    assert.equal(emptyHistoryItem.route, 'intent');
    assert.equal(emptyHistoryItem.phase, 'empty');
    assert.match(emptyHistoryItem.emptyLabel, /intent first/i);
    const missingHistoryItem = await shell.openHistoryItem('missing-intent-0001');
    assert.equal(missingHistoryItem.phase, 'error');
    await shell.openHistoryItem(history.intents[0]);
    const statementItems = await shell.openStatement();
    assert.ok(Array.isArray(statementItems.statement.items));
    assert.ok(statementItems.statement.items.length >= 1);
    assert.equal(statementItems.statement.items[0].charged, false);
    assert.equal(statementItems.statement.is_payment_receipt, false);
    shell.setAmountText('0.50');
    const invalid = await shell.submitGiveIntent();
    assert.equal(invalid.phase, 'error');
  } finally {
    api.close();
  }
});

test('Offertory home parish, campaigns, budget, and uncharged recurring plan', async () => {
  const {api, shell} = await liveShell();
  try {
    shell.setDisplayName('Pat Donor');
    shell.signIn();
    const directory = await shell.searchParishes();
    const parish = directory.parishes.find((item) => item.public_slug === 'local-sandbox-parish');
    const onParish = await shell.openParishWithCampaigns(parish.public_slug);
    assert.equal(onParish.route, 'give');
    assert.ok(onParish.campaigns.some((item) => item.public_code === 'sandbox-roof'));
    assert.equal(onParish.campaigns.find((item) => item.public_code === 'sandbox-roof').received_cents, 0);
    assert.ok((onParish.schedule?.items || []).some((item) => item.kind === 'MASS'));
    assert.ok(onParish.posts.some((item) => item.event_date === '2026-12-20'));
    assert.equal(onParish.posts.every((item) => item.live_email !== true), true);
    const campaigns = await shell.openCampaigns();
    assert.equal(campaigns.phase, 'success');
    assert.ok(campaigns.campaigns.some((item) => item.public_code === 'sandbox-roof'));
    assert.ok(campaigns.campaigns.some((item) => item.public_code === 'sandbox-closed' && item.accepting_gifts === false));
    assert.equal(campaigns.campaigns[0].received_cents, 0);
    const closedCampaign = campaigns.campaigns.find((item) => item.public_code === 'sandbox-closed');
    const openedClosedCampaign = await shell.openCampaign(closedCampaign.campaign_id);
    assert.equal(openedClosedCampaign.selectedCampaign.accepting_gifts, false);
    const refusedClosedCampaign = await shell.submitCampaignGift();
    assert.equal(refusedClosedCampaign.phase, 'error');
    assert.match(refusedClosedCampaign.error, /closed/i);
    const openedCampaign = await shell.openCampaign(campaigns.campaigns.find((item) => item.public_code === 'sandbox-roof').campaign_id);
    assert.equal(openedCampaign.route, 'campaign');
    assert.equal(openedCampaign.selectedCampaign.received_cents, 0);
    assert.equal(openedCampaign.selectedCampaign.payments_processed, false);
    assert.ok(openedCampaign.selectedCampaign.fund_id);
    const pledged = await shell.submitCampaignGift();
    assert.equal(pledged.route, 'intent');
    assert.equal(pledged.selectedCampaign.received_cents, 0);
    assert.ok(Number(pledged.selectedCampaign.pledged_cents) >= 2500);
    assert.equal(pledged.selectedIntent.charged, false);
    const listedPledged = await shell.openCampaigns();
    const roof = listedPledged.campaigns.find((item) => item.public_code === 'sandbox-roof');
    assert.ok(Number(roof.pledged_cents) >= 2500);
    assert.equal(roof.received_cents, 0);
    assert.equal(roof.payments_processed, false);
    assert.ok(Number(roof.intent_count) >= 1);
    assert.ok(Number(roof.percent_pledged) >= 25);
    const emptyCampaign = await shell.openCampaign('');
    assert.equal(emptyCampaign.route, 'campaign');
    assert.equal(emptyCampaign.phase, 'empty');
    assert.match(emptyCampaign.emptyLabel, /campaign/i);
    const missingCampaign = await shell.openCampaign('missing-campaign-0001');
    assert.equal(missingCampaign.phase, 'error');
    const saved = await shell.saveCurrentParish();
    assert.equal(saved.route, 'saved-parish');
    assert.equal(saved.selectedSavedParish.canonical_registration, false);
    assert.equal(saved.homeParish.canonical_registration, false);
    assert.ok(saved.savedParishes.length >= 1);
    const emptySaved = await shell.openSavedParish('');
    assert.equal(emptySaved.route, 'saved-parish');
    assert.equal(emptySaved.phase, 'empty');
    assert.match(emptySaved.emptyLabel, /saved parish first/i);
    const missingSaved = await shell.openSavedParish('missing-parish-0001');
    assert.equal(missingSaved.phase, 'error');
    const openedSaved = await shell.openSavedParish(saved.savedParishes[0].parish_id);
    assert.equal(openedSaved.route, 'saved-parish');
    assert.equal(openedSaved.phase, 'success');
    assert.equal(openedSaved.selectedSavedParish.parish_id, saved.savedParishes[0].parish_id);
    assert.equal(openedSaved.selectedSavedParish.canonical_registration, false);
    const openedHome = await shell.openHomeParish();
    assert.equal(openedHome.route, 'home-parish');
    assert.equal(openedHome.phase, 'success');
    assert.equal(openedHome.homeParish.canonical_registration, false);
    assert.ok(openedHome.homeParish.home_parish_id);
    const prefs = await shell.openPreferences();
    assert.equal(prefs.preferences.privacy_visibility, 'PRIVATE');
    const savedPrefs = await shell.savePreferences();
    assert.equal(savedPrefs.route, 'preferences');
    assert.equal(savedPrefs.preferences.privacy_visibility, 'PRIVATE');
    assert.equal(savedPrefs.preferences.notification_channel, 'IN_APP');
    assert.equal(savedPrefs.preferences.anonymity, true);
    assert.equal(savedPrefs.preferences.live_email, false);
    assert.ok(savedPrefs.preferences.home_parish_id);
    const revoked = await shell.revokePreferences();
    assert.equal(revoked.route, 'preferences');
    assert.equal(revoked.phase, 'empty');
    assert.equal(revoked.preferences.home_parish_id, null);
    shell.setCountry('US');
    const travel = await shell.openTravel();
    assert.equal(travel.route, 'travel');
    assert.ok(travel.parishes.length >= 1);
    assert.ok(travel.parishes.every((item) => item.country_code === 'US'));
    shell.setCountry('FR');
    const france = await shell.openTravel();
    assert.ok(france.parishes.some((item) => item.public_slug === 'local-sandbox-travel-fr' && item.provider_supported === false && item.giving_eligible === false));
    assert.match(france.status, /does not support giving/i);
    const blockedTravel = await shell.refuseTravelGive();
    assert.equal(blockedTravel.travelGift.blocked, true);
    assert.equal(blockedTravel.travelGift.provider_supported, false);
    assert.equal(blockedTravel.travelGift.charged, false);
    shell.setCountry('US');
    const usTravel = await shell.openTravel();
    assert.equal(usTravel.route, 'travel');
    await shell.openParish(parish.public_slug);
    const travelSaved = await shell.saveTravelParish();
    assert.equal(travelSaved.route, 'saved-parish');
    assert.equal(travelSaved.selectedSavedParish.canonical_registration, false);
    shell.setCountry('');
    const blankTravel = await shell.openTravel();
    assert.equal(blankTravel.route, 'travel');
    assert.equal(blankTravel.phase, 'empty');
    const emptyBudget = await shell.openBudget();
    assert.equal(emptyBudget.phase, 'empty');
    assert.match(emptyBudget.emptyLabel, /budget/i);
    shell.setBudgetYearText('2027');
    const emptyYear = await shell.openBudgetYear();
    assert.equal(emptyYear.phase, 'empty');
    assert.equal(emptyYear.budgetYearText, '2027');
    assert.equal(emptyYear.budget.charged, false);
    shell.setBudgetText('1000.00');
    const budget = await shell.saveBudget();
    assert.equal(budget.route, 'budget-record');
    const reopenedBudget = await shell.openBudget();
    assert.equal(reopenedBudget.route, 'budget-record');
    assert.equal(reopenedBudget.budget.budget_id, budget.budget.budget_id);
    assert.equal(reopenedBudget.budget.charged, false);
    assert.equal(budget.phase, 'success');
    assert.equal(budget.budget.charged, false);
    assert.equal(budget.budget.settled_cents, 0);
    assert.equal(budget.budget.money_held, false);
    assert.equal(
      budget.budget.remaining_cents,
      budget.budget.annual_budget_cents - budget.budget.planned_total_cents
    );
    shell.setSetAsideText('5.00');
    const earmark = await shell.saveDailySetAside();
    assert.equal(earmark.route, 'budget-record');
    assert.equal(earmark.budget.daily_set_aside_cents, 500);
    assert.equal(earmark.budget.money_held, false);
    assert.equal(earmark.budget.charged, false);
    const fromSetAside = await shell.giveFromDailySetAside();
    assert.equal(fromSetAside.route, 'confirmation');
    assert.equal(fromSetAside.confirmation.charged, false);
    assert.match(fromSetAside.status, /not held/i);
    const openedBudget = await shell.openBudgetRecord(budget.budget.budget_id);
    assert.equal(openedBudget.route, 'budget-record');
    assert.equal(openedBudget.phase, 'success');
    assert.equal(openedBudget.budget.budget_id, budget.budget.budget_id);
    assert.equal(openedBudget.budget.charged, false);
    const emptyBudgetRecord = await shell.openBudgetRecord('');
    assert.equal(emptyBudgetRecord.route, 'budget-record');
    assert.equal(emptyBudgetRecord.phase, 'empty');
    assert.match(emptyBudgetRecord.emptyLabel, /uncharged budget first/i);
    const missingBudget = await shell.openBudgetRecord('missing-budget-0001');
    assert.equal(missingBudget.phase, 'error');
    await shell.openBudgetRecord(budget.budget.budget_id);
    await shell.openParish(parish.public_slug);
    const plan = await shell.createRecurringPlan();
    assert.equal(plan.route, 'plan');
    assert.equal(plan.phase, 'success');
    assert.equal(plan.selectedPlan.charged, false);
    assert.equal(plan.selectedPlan.scheduled_charge_enabled, false);
    assert.equal(plan.selectedPlan.payment_attempted, false);
    assert.equal(plan.selectedPlan.next_due_date, '2026-12-01');
    assert.equal(plan.selectedPlan.month_day, 1);
    assert.equal(plan.plans[0].next_due_date, '2026-12-01');
    assert.equal(plan.plans[0].month_day, 1);
    assert.equal(plan.plans[0].charged, false);
    assert.equal(plan.plans[0].scheduled_charge_enabled, false);
    assert.equal(plan.plans[0].payment_attempted, false);
    const reloadedPlan = await shell.reloadPlan(plan.selectedPlan.plan_id);
    assert.equal(reloadedPlan.route, 'plan');
    assert.equal(reloadedPlan.selectedPlan.plan_id, plan.selectedPlan.plan_id);
    assert.equal(reloadedPlan.selectedPlan.scheduled_charge_enabled, false);
    const missingReload = await shell.reloadPlan('missing-plan-0001');
    assert.equal(missingReload.phase, 'error');
    const openedPlan = await shell.openPlan(plan.plans[0].plan_id);
    assert.equal(openedPlan.route, 'plan');
    assert.equal(openedPlan.selectedPlan.scheduled_charge_enabled, false);
    const emptyPlan = await shell.openPlan('');
    assert.equal(emptyPlan.route, 'plan');
    assert.equal(emptyPlan.phase, 'empty');
    assert.match(emptyPlan.emptyLabel, /recorded plan/i);
    const missingPlan = await shell.openPlan('missing-plan-0001');
    assert.equal(missingPlan.phase, 'error');
    const scheduled = await shell.changePlanSchedule(plan.plans[0].plan_id, plan.plans[0].version, 15);
    assert.equal(scheduled.route, 'plan');
    assert.equal(scheduled.plans[0].month_day, 15);
    assert.equal(scheduled.plans[0].charged, false);
    const paused = await shell.pausePlan(scheduled.plans[0].plan_id, scheduled.plans[0].version);
    assert.equal(paused.phase, 'success');
    assert.equal(paused.route, 'plan');
    assert.equal(paused.selectedPlan.status, 'PAUSED');
    assert.equal(paused.plans[0].status, 'PAUSED');
    assert.equal(paused.plans[0].scheduled_charge_enabled, false);
    const resumed = await shell.resumePlan(paused.plans[0].plan_id, paused.plans[0].version);
    assert.equal(resumed.plans[0].status, 'ACTIVE');
    assert.equal(resumed.plans[0].scheduled_charge_enabled, false);
    const failedPayment = await shell.recordFailedPayment(resumed.selectedPlan.plan_id);
    assert.equal(failedPayment.selectedPlan.last_payment_status, 'FAILED');
    assert.equal(failedPayment.selectedPlan.charged_extra, false);
    assert.equal(failedPayment.selectedPlan.scheduled_charge_enabled, false);
    const listedFailed = await shell.openPlans();
    assert.ok(listedFailed.plans.some((plan) => plan.last_payment_status === 'FAILED' && plan.charged_extra !== true));
    assert.match(listedFailed.status, /Failed payments are shown/i);
    shell.setAmountText('40.00');
    const changed = await shell.changeFirstPlanAmount();
    assert.equal(changed.plans[0].amount_cents, 4000);
    assert.equal(changed.plans[0].charged, false);
    const cancelled = await shell.cancelPlan(changed.plans[0].plan_id, changed.plans[0].version);
    assert.equal(cancelled.plans[0].status, 'CANCELLED');
    assert.equal(cancelled.plans[0].payment_attempted, false);
    await shell.openParish(parish.public_slug);
    const weekly = await shell.createWeeklyPlan();
    assert.equal(weekly.route, 'plan');
    assert.equal(weekly.selectedPlan.cadence, 'WEEKLY');
    assert.equal(weekly.selectedPlan.scheduled_charge_enabled, false);
    assert.equal(weekly.selectedPlan.timezone, 'America/New_York');
    assert.equal(weekly.selectedPlan.dst_observed, true);
    assert.equal(weekly.selectedPlan.policy_version, 'offertory-sandbox-v1');
    const weeklyPlan = weekly.plans.find((item) => item.cadence === 'WEEKLY');
    assert.ok(weeklyPlan && weeklyPlan.scheduled_charge_enabled === false);
    const weekday = await shell.changePlanWeekday(weeklyPlan.plan_id, weeklyPlan.version, 3);
    const movedWeekly = weekday.plans.find((item) => item.plan_id === weeklyPlan.plan_id);
    assert.equal(movedWeekly.weekday, 3);
    assert.equal(movedWeekly.charged, false);
    await shell.openParish(parish.public_slug);
    const daily = await shell.createDailyPlan();
    assert.equal(daily.route, 'plan');
    assert.equal(daily.selectedPlan.cadence, 'DAILY');
    assert.ok(daily.plans.some((item) => item.cadence === 'DAILY' && item.scheduled_charge_enabled === false));
    const cleared = await shell.clearHomeParish();
    assert.equal(cleared.homeParish.home_parish_id, null);
    assert.equal(cleared.homeParish.canonical_registration, false);
    const removed = await shell.removeSavedParish(cleared.savedParishes[0].parish_id);
    assert.equal(removed.savedParishes.length, 0);
    assert.equal(removed.phase, 'empty');
  } finally {
    api.close();
  }
});

test('Offertory client posts only allowed uncharged intent fields', async () => {
  const {api} = await liveShell();
  try {
    const seen = [];
    const client = createOffertoryApi({
      baseUrl: 'http://offertory.local',
      fetchImpl: async (url, init) => {
        seen.push({url: String(url), init});
        return api.handle(new Request(url, init));
      }
    });
    const funds = await client.listFunds('local-sandbox-parish');
    const result = await client.createDonationIntent({
      requestId: 'ofr-test0001',
      fundId: funds.items[0].fund_id,
      amountCents: 1000
    });
    const posted = JSON.parse(seen.at(-1).init.body);
    assert.deepEqual(Object.keys(posted).sort(), ['amount_cents', 'fund_id', 'request_id']);
    assert.equal(result.charged, false);
  } finally {
    api.close();
  }
});

test('Offertory give intent refuses a named Catholic record', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getParish() { return {parish_id: 'parish-aaaaaaaa', public_slug: 'local-sandbox', giving_eligible: true}; },
      async listFunds() { return {items: [{fund_id: 'offertory-fund-aaaaaaaa', public_code: 'general', status: 'ACTIVE'}]}; },
      async createDonationIntent() {
        return {
          donor_reference: 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa',
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          channel: 'IN_APP',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      },
      async getConfirmation() {
        reads += 1;
        return {donor_reference: 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa', status: 'RECORDED', visibility: 'ANONYMOUS', charged: false};
      }
    }
  });
  await shell.openParish('local-sandbox');
  shell.setAmountText('10.00');
  const saved = shell.submitGiveIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

function giveParishClient(extra) {
  return {
    async getParish() { return {parish_id: 'parish-aaaaaaaa', public_slug: 'local-sandbox', giving_eligible: true}; },
    async listFunds() { return {items: [{fund_id: 'offertory-fund-aaaaaaaa', public_code: 'general', status: 'ACTIVE'}]}; },
    ...extra
  };
}

test('Offertory give intent save refuses a different amount', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: giveParishClient({
      async createDonationIntent() {
        return {
          donor_reference: 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa',
          amount_cents: 2500,
          status: 'INTENT_RECORDED',
          visibility: 'ANONYMOUS',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          channel: 'IN_APP',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      },
      async getConfirmation() {
        reads += 1;
        return {donor_reference: 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa', amount_cents: 1000, status: 'RECORDED', visibility: 'ANONYMOUS', charged: false};
      }
    })
  });
  await shell.openParish('local-sandbox');
  shell.setAmountText('10.00');
  const saved = shell.submitGiveIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory confirmation reload refuses a different amount', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: giveParishClient({
      async createDonationIntent() {
        return {
          donor_reference: 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa',
          amount_cents: 1000,
          status: 'INTENT_RECORDED',
          visibility: 'ANONYMOUS',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          channel: 'IN_APP',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      },
      async getConfirmation() {
        reads += 1;
        return {
          donor_reference: 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa',
          amount_cents: 2500,
          status: 'RECORDED',
          intent_status: 'INTENT_RECORDED',
          visibility: 'ANONYMOUS',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          channel: 'IN_APP',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      }
    })
  });
  await shell.openParish('local-sandbox');
  shell.setAmountText('10.00');
  const saved = shell.submitGiveIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory give intent save refuses a different fund', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: giveParishClient({
      async createDonationIntent() {
        return {
          donor_reference: 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa',
          fund_id: 'fund-other',
          amount_cents: 1000,
          status: 'INTENT_RECORDED',
          visibility: 'ANONYMOUS',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          channel: 'IN_APP',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      },
      async getConfirmation() {
        reads += 1;
        return {donor_reference: 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa', fund_id: 'offertory-fund-aaaaaaaa', amount_cents: 1000, status: 'RECORDED', visibility: 'ANONYMOUS', charged: false};
      }
    })
  });
  await shell.openParish('local-sandbox');
  shell.setAmountText('10.00');
  const saved = shell.submitGiveIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory confirmation reload refuses a different fund', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: giveParishClient({
      async createDonationIntent() {
        return {
          donor_reference: 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa',
          fund_id: 'offertory-fund-aaaaaaaa',
          amount_cents: 1000,
          status: 'INTENT_RECORDED',
          visibility: 'ANONYMOUS',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          channel: 'IN_APP',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      },
      async getConfirmation() {
        reads += 1;
        return {
          donor_reference: 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa',
          fund_id: 'fund-other',
          amount_cents: 1000,
          status: 'RECORDED',
          intent_status: 'INTENT_RECORDED',
          visibility: 'ANONYMOUS',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          channel: 'IN_APP',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      }
    })
  });
  await shell.openParish('local-sandbox');
  shell.setAmountText('10.00');
  const saved = shell.submitGiveIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory confirmation reload refuses a different parish', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: giveParishClient({
      async createDonationIntent() {
        return {
          donor_reference: 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa',
          intent_id: 'intent-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'offertory-fund-aaaaaaaa',
          amount_cents: 1000,
          status: 'INTENT_RECORDED',
          visibility: 'ANONYMOUS',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          channel: 'IN_APP',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      },
      async getConfirmation() {
        reads += 1;
        return {
          donor_reference: 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa',
          intent_id: 'intent-aaaaaaaa',
          parish_id: 'parish-bbbbbbbb',
          fund_id: 'offertory-fund-aaaaaaaa',
          amount_cents: 1000,
          status: 'RECORDED',
          intent_status: 'INTENT_RECORDED',
          visibility: 'ANONYMOUS',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          channel: 'IN_APP',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      }
    })
  });
  await shell.openParish('local-sandbox');
  shell.setAmountText('10.00');
  const saved = shell.submitGiveIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory confirmation reload refuses a different confirmation', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: giveParishClient({
      async createDonationIntent() {
        return {
          donor_reference: 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa',
          intent_id: 'intent-aaaaaaaa',
          confirmation_id: 'confirm-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'offertory-fund-aaaaaaaa',
          amount_cents: 1000,
          status: 'INTENT_RECORDED',
          visibility: 'ANONYMOUS',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          channel: 'IN_APP',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      },
      async getConfirmation() {
        reads += 1;
        return {
          donor_reference: 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa',
          intent_id: 'intent-aaaaaaaa',
          confirmation_id: 'confirm-bbbbbbbb',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'offertory-fund-aaaaaaaa',
          amount_cents: 1000,
          status: 'RECORDED',
          intent_status: 'INTENT_RECORDED',
          visibility: 'ANONYMOUS',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          channel: 'IN_APP',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      }
    })
  });
  await shell.openParish('local-sandbox');
  shell.setAmountText('10.00');
  const saved = shell.submitGiveIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory confirmation reload refuses a different notice', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: giveParishClient({
      async createDonationIntent() {
        return {
          donor_reference: 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa',
          intent_id: 'intent-aaaaaaaa',
          confirmation_id: 'confirm-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'offertory-fund-aaaaaaaa',
          amount_cents: 1000,
          notice: 'In-app Offertory record only.',
          status: 'INTENT_RECORDED',
          visibility: 'ANONYMOUS',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          channel: 'IN_APP',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      },
      async getConfirmation() {
        reads += 1;
        return {
          donor_reference: 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa',
          intent_id: 'intent-aaaaaaaa',
          confirmation_id: 'confirm-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'offertory-fund-aaaaaaaa',
          amount_cents: 1000,
          notice: 'A different in-app record.',
          status: 'RECORDED',
          intent_status: 'INTENT_RECORDED',
          visibility: 'ANONYMOUS',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          channel: 'IN_APP',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      }
    })
  });
  await shell.openParish('local-sandbox');
  shell.setAmountText('10.00');
  const saved = shell.submitGiveIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory confirmation reload refuses a different gift', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getParish() { return {parish_id: 'parish-aaaaaaaa', public_slug: 'local-sandbox', giving_eligible: true}; },
      async listFunds() { return {items: [{fund_id: 'offertory-fund-aaaaaaaa', public_code: 'general', status: 'ACTIVE'}]}; },
      async createDonationIntent() {
        return {
          donor_reference: 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa',
          status: 'INTENT_RECORDED',
          visibility: 'ANONYMOUS',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          channel: 'IN_APP',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      },
      async getConfirmation() {
        reads += 1;
        return {
          donor_reference: 'NA-DON-other',
          status: 'RECORDED',
          intent_status: 'INTENT_RECORDED',
          visibility: 'ANONYMOUS',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          channel: 'IN_APP',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      }
    }
  });
  await shell.openParish('local-sandbox');
  shell.setAmountText('10.00');
  const saved = shell.submitGiveIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory confirmation reload refuses a different intent', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getParish() { return {parish_id: 'parish-aaaaaaaa', public_slug: 'local-sandbox', giving_eligible: true}; },
      async listFunds() { return {items: [{fund_id: 'offertory-fund-aaaaaaaa', public_code: 'general', status: 'ACTIVE'}]}; },
      async createDonationIntent() {
        return {
          donor_reference: 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa',
          intent_id: 'intent-aaaaaaaa',
          status: 'INTENT_RECORDED',
          visibility: 'ANONYMOUS',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          channel: 'IN_APP',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      },
      async getConfirmation() {
        reads += 1;
        return {
          donor_reference: 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa',
          intent_id: 'intent-other',
          status: 'RECORDED',
          intent_status: 'INTENT_RECORDED',
          visibility: 'ANONYMOUS',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          channel: 'IN_APP',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      }
    }
  });
  await shell.openParish('local-sandbox');
  shell.setAmountText('10.00');
  const saved = shell.submitGiveIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory set-aside save refuses a different amount', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getParish() { return {parish_id: 'parish-aaaaaaaa', public_slug: 'local-sandbox', giving_eligible: true}; },
      async listFunds() { return {items: [{fund_id: 'offertory-fund-aaaaaaaa', public_code: 'general', status: 'ACTIVE'}]}; },
      async getBudget() {
        return {daily_set_aside_cents: 500, charged: false, settled_cents: 0, budget_year: 2026, currency_code: 'USD', faith_scope: 'CATHOLIC'};
      },
      async createDonationIntent() {
        return {
          donor_reference: 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa',
          amount_cents: 2500,
          status: 'INTENT_RECORDED',
          visibility: 'ANONYMOUS',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          channel: 'IN_APP',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      },
      async getConfirmation() {
        reads += 1;
        return {donor_reference: 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa', amount_cents: 500, status: 'RECORDED', visibility: 'ANONYMOUS', charged: false};
      }
    }
  });
  await shell.openParish('local-sandbox');
  const saved = shell.giveFromDailySetAside();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory set-aside reload refuses a different amount', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getParish() { return {parish_id: 'parish-aaaaaaaa', public_slug: 'local-sandbox', giving_eligible: true}; },
      async listFunds() { return {items: [{fund_id: 'offertory-fund-aaaaaaaa', public_code: 'general', status: 'ACTIVE'}]}; },
      async getBudget() {
        return {daily_set_aside_cents: 500, charged: false, settled_cents: 0, budget_year: 2026, currency_code: 'USD', faith_scope: 'CATHOLIC'};
      },
      async createDonationIntent() {
        return {
          donor_reference: 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa',
          amount_cents: 500,
          status: 'INTENT_RECORDED',
          visibility: 'ANONYMOUS',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          channel: 'IN_APP',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      },
      async getConfirmation() {
        reads += 1;
        return {
          donor_reference: 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa',
          amount_cents: 2500,
          status: 'RECORDED',
          intent_status: 'INTENT_RECORDED',
          visibility: 'ANONYMOUS',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          channel: 'IN_APP',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      }
    }
  });
  await shell.openParish('local-sandbox');
  const saved = shell.giveFromDailySetAside();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory set-aside save refuses a different fund', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getParish() { return {parish_id: 'parish-aaaaaaaa', public_slug: 'local-sandbox', giving_eligible: true}; },
      async listFunds() { return {items: [{fund_id: 'offertory-fund-aaaaaaaa', public_code: 'general', status: 'ACTIVE'}]}; },
      async getBudget() {
        return {daily_set_aside_cents: 500, charged: false, settled_cents: 0, budget_year: 2026, currency_code: 'USD', faith_scope: 'CATHOLIC'};
      },
      async createDonationIntent() {
        return {
          donor_reference: 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa',
          fund_id: 'fund-other',
          amount_cents: 500,
          status: 'INTENT_RECORDED',
          visibility: 'ANONYMOUS',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          channel: 'IN_APP',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      },
      async getConfirmation() {
        reads += 1;
        return {donor_reference: 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa', fund_id: 'offertory-fund-aaaaaaaa', amount_cents: 500, status: 'RECORDED', visibility: 'ANONYMOUS', charged: false};
      }
    }
  });
  await shell.openParish('local-sandbox');
  const saved = shell.giveFromDailySetAside();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory set-aside reload refuses a different fund', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getParish() { return {parish_id: 'parish-aaaaaaaa', public_slug: 'local-sandbox', giving_eligible: true}; },
      async listFunds() { return {items: [{fund_id: 'offertory-fund-aaaaaaaa', public_code: 'general', status: 'ACTIVE'}]}; },
      async getBudget() {
        return {daily_set_aside_cents: 500, charged: false, settled_cents: 0, budget_year: 2026, currency_code: 'USD', faith_scope: 'CATHOLIC'};
      },
      async createDonationIntent() {
        return {
          donor_reference: 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa',
          fund_id: 'offertory-fund-aaaaaaaa',
          amount_cents: 500,
          status: 'INTENT_RECORDED',
          visibility: 'ANONYMOUS',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          channel: 'IN_APP',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      },
      async getConfirmation() {
        reads += 1;
        return {
          donor_reference: 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa',
          fund_id: 'fund-other',
          amount_cents: 500,
          status: 'RECORDED',
          intent_status: 'INTENT_RECORDED',
          visibility: 'ANONYMOUS',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          channel: 'IN_APP',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      }
    }
  });
  await shell.openParish('local-sandbox');
  const saved = shell.giveFromDailySetAside();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory set-aside confirmation reload refuses a different intent', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getParish() { return {parish_id: 'parish-aaaaaaaa', public_slug: 'local-sandbox', giving_eligible: true}; },
      async listFunds() { return {items: [{fund_id: 'offertory-fund-aaaaaaaa', public_code: 'general', status: 'ACTIVE'}]}; },
      async getBudget() {
        return {
          daily_set_aside_cents: 500,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC'
        };
      },
      async createDonationIntent() {
        return {
          donor_reference: 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa',
          intent_id: 'intent-aaaaaaaa',
          status: 'INTENT_RECORDED',
          visibility: 'ANONYMOUS',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          channel: 'IN_APP',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      },
      async getConfirmation() {
        reads += 1;
        return {
          donor_reference: 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa',
          intent_id: 'intent-other',
          status: 'RECORDED',
          intent_status: 'INTENT_RECORDED',
          visibility: 'ANONYMOUS',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          channel: 'IN_APP',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      }
    }
  });
  await shell.openParish('local-sandbox');
  const saved = shell.giveFromDailySetAside();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory set-aside confirmation reload refuses a different parish', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getParish() { return {parish_id: 'parish-aaaaaaaa', public_slug: 'local-sandbox', giving_eligible: true}; },
      async listFunds() { return {items: [{fund_id: 'offertory-fund-aaaaaaaa', public_code: 'general', status: 'ACTIVE'}]}; },
      async getBudget() {
        return {daily_set_aside_cents: 500, charged: false, settled_cents: 0, budget_year: 2026, currency_code: 'USD', faith_scope: 'CATHOLIC'};
      },
      async createDonationIntent() {
        return {
          donor_reference: 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa',
          intent_id: 'intent-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'offertory-fund-aaaaaaaa',
          amount_cents: 500,
          status: 'INTENT_RECORDED',
          visibility: 'ANONYMOUS',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          channel: 'IN_APP',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      },
      async getConfirmation() {
        reads += 1;
        return {
          donor_reference: 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa',
          intent_id: 'intent-aaaaaaaa',
          parish_id: 'parish-bbbbbbbb',
          fund_id: 'offertory-fund-aaaaaaaa',
          amount_cents: 500,
          status: 'RECORDED',
          intent_status: 'INTENT_RECORDED',
          visibility: 'ANONYMOUS',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          channel: 'IN_APP',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      }
    }
  });
  await shell.openParish('local-sandbox');
  const saved = shell.giveFromDailySetAside();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory set-aside confirmation reload refuses a different confirmation', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getParish() { return {parish_id: 'parish-aaaaaaaa', public_slug: 'local-sandbox', giving_eligible: true}; },
      async listFunds() { return {items: [{fund_id: 'offertory-fund-aaaaaaaa', public_code: 'general', status: 'ACTIVE'}]}; },
      async getBudget() {
        return {daily_set_aside_cents: 500, charged: false, settled_cents: 0, budget_year: 2026, currency_code: 'USD', faith_scope: 'CATHOLIC'};
      },
      async createDonationIntent() {
        return {
          donor_reference: 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa',
          intent_id: 'intent-aaaaaaaa',
          confirmation_id: 'confirm-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'offertory-fund-aaaaaaaa',
          amount_cents: 500,
          status: 'INTENT_RECORDED',
          visibility: 'ANONYMOUS',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          channel: 'IN_APP',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      },
      async getConfirmation() {
        reads += 1;
        return {
          donor_reference: 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa',
          intent_id: 'intent-aaaaaaaa',
          confirmation_id: 'confirm-bbbbbbbb',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'offertory-fund-aaaaaaaa',
          amount_cents: 500,
          status: 'RECORDED',
          intent_status: 'INTENT_RECORDED',
          visibility: 'ANONYMOUS',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          channel: 'IN_APP',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      }
    }
  });
  await shell.openParish('local-sandbox');
  const saved = shell.giveFromDailySetAside();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory set-aside confirmation reload refuses a different notice', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getParish() { return {parish_id: 'parish-aaaaaaaa', public_slug: 'local-sandbox', giving_eligible: true}; },
      async listFunds() { return {items: [{fund_id: 'offertory-fund-aaaaaaaa', public_code: 'general', status: 'ACTIVE'}]}; },
      async getBudget() {
        return {daily_set_aside_cents: 500, charged: false, settled_cents: 0, budget_year: 2026, currency_code: 'USD', faith_scope: 'CATHOLIC'};
      },
      async createDonationIntent() {
        return {
          donor_reference: 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa',
          intent_id: 'intent-aaaaaaaa',
          confirmation_id: 'confirm-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'offertory-fund-aaaaaaaa',
          amount_cents: 500,
          notice: 'In-app Offertory record only.',
          status: 'INTENT_RECORDED',
          visibility: 'ANONYMOUS',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          channel: 'IN_APP',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      },
      async getConfirmation() {
        reads += 1;
        return {
          donor_reference: 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa',
          intent_id: 'intent-aaaaaaaa',
          confirmation_id: 'confirm-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'offertory-fund-aaaaaaaa',
          amount_cents: 500,
          notice: 'A different in-app record.',
          status: 'RECORDED',
          intent_status: 'INTENT_RECORDED',
          visibility: 'ANONYMOUS',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          channel: 'IN_APP',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      }
    }
  });
  await shell.openParish('local-sandbox');
  const saved = shell.giveFromDailySetAside();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory confirmation reload refuses a recorded gift that left Catholic scope', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getParish() { return {parish_id: 'parish-aaaaaaaa', public_slug: 'local-sandbox', giving_eligible: true}; },
      async listFunds() { return {items: [{fund_id: 'offertory-fund-aaaaaaaa', public_code: 'general', status: 'ACTIVE'}]}; },
      async createDonationIntent() {
        return {
          donor_reference: 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa',
          status: 'INTENT_RECORDED',
          visibility: 'ANONYMOUS',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          channel: 'IN_APP',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      },
      async getConfirmation() {
        reads += 1;
        return {
          donor_reference: 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa',
          status: 'RECORDED',
          intent_status: 'INTENT_RECORDED',
          visibility: 'ANONYMOUS',
          faith_scope: 'OTHER',
          cadence: 'ONE_TIME',
          channel: 'IN_APP',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      }
    }
  });
  await shell.openParish('local-sandbox');
  shell.setAmountText('10.00');
  const saved = shell.submitGiveIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory shell records a charged API response as an error phase', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const client = {
    async listParishes() { return {items: []}; },
    async getParish() { return {public_slug: 'x', giving_eligible: true}; },
    async listFunds() { return {items: [{fund_id: 'offertory-fund-aaaaaaaa', public_code: 'general'}]}; },
    async createDonationIntent() {
      return {charged: true, payment_attempted: true, donor_reference: 'NA-DON-000000000000000000000000'};
    }
  };
  const shell = createOffertoryShell({client, session});
  await shell.openParish('local-sandbox-parish');
  const failed = await shell.submitGiveIntent();
  assert.equal(failed.phase, 'error');
  assert.match(failed.error, /refused a charged/);
});

test('Offertory directory search shows loading then empty', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const pending = deferred();
  const client = {
    async listParishes() { return pending.promise; }
  };
  const shell = createOffertoryShell({client, session});
  const search = shell.searchParishes();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'directory');
  pending.resolve({items: []});
  const done = await search;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /directory/i);
});

test('Offertory fund screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const pending = deferred();
  const client = {
    async getFund() { return pending.promise; }
  };
  const shell = createOffertoryShell({client, session});
  const opened = shell.openFund('offertory-fund-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'fund');
  pending.resolve({fund_id: '', charged: false, payments_processed: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /uncharged fund first/i);
});

test('Offertory home parish screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const pending = deferred();
  const client = {
    async getHomeParish() { return pending.promise; }
  };
  const shell = createOffertoryShell({client, session});
  const opened = shell.openHomeParish();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'home-parish');
  pending.resolve({home_parish_id: null, canonical_registration: false, grants_staff_access: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /home parish first/i);
});

test('Offertory statement screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const pending = deferred();
  const client = {
    async getStatement() { return pending.promise; }
  };
  const shell = createOffertoryShell({client, session});
  const opened = shell.openStatement('NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'statement');
  pending.resolve({empty: true, charged: false, is_payment_receipt: false, is_tax_substantiation: false, intent_count: 0, items: []});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /give-intent/i);
});

test('Offertory expired session returns to sign-in and clears private state', async () => {
  let now = 1_000;
  const session = createLocalSession({
    appId: 'offertory',
    storage: memoryStorage(),
    now: () => now,
    ttlMs: 1_000
  });
  session.signIn({displayName: 'Pat Donor'});
  const client = {
    async listParishes() { throw new Error('Worker should not run after expiry'); }
  };
  const shell = createOffertoryShell({client, session});
  now = 3_000;
  const expired = await shell.searchParishes();
  assert.equal(expired.route, 'sign-in');
  assert.equal(expired.phase, 'error');
  assert.match(expired.error, /expired/i);
  assert.equal(expired.session, null);
  assert.equal(expired.parishes.length, 0);
  assert.equal(expired.displayName, '');
});

test('Offertory 401 expires the local session', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const client = {
    async listParishes() {
      const error = new Error('Authentication required');
      error.status = 401;
      throw error;
    }
  };
  const shell = createOffertoryShell({client, session});
  const expired = await shell.searchParishes();
  assert.equal(expired.route, 'sign-in');
  assert.match(expired.error, /expired/i);
  assert.equal(session.getSession(), null);
});

test('Offertory pastoral intake persists without payment fields', async () => {
  const {api, shell, session, client} = await liveShell();
  try {
    shell.setDisplayName('Pat Donor');
    shell.signIn();
    const blank = await shell.submitPastoral();
    assert.equal(blank.phase, 'error');
    assert.match(blank.error, /describe/i);
    shell.setPastoralKind('SACRAMENTAL');
    shell.setPastoralNotes('Homebound Communion request. Not 911.');
    const submitted = await shell.submitPastoral();
    assert.equal(submitted.route, 'pastoral-request');
    assert.equal(submitted.phase, 'success');
    assert.equal(submitted.selectedPastoral.payment_fields, false);
    assert.equal(submitted.selectedPastoral.dispatch, false);
    assert.equal(submitted.selectedPastoral.category, 'HOMEBOUND_COMMUNION');
    assert.equal(submitted.selectedPastoral.summary, 'Homebound Communion request. Not 911.');
    assert.equal(submitted.selectedPastoral.urgency, 'ROUTINE');
    const resumed = createOffertoryShell({client, session});
    const listedPastoral = await resumed.openPastoralList();
    assert.equal(listedPastoral.route, 'pastoral');
    assert.ok(listedPastoral.pastoralRequests.some((item) => item.request_id === submitted.selectedPastoral.request_id));
    assert.equal(listedPastoral.pastoralRequests[0].payment_fields, false);
    assert.equal(listedPastoral.pastoralRequests[0].dispatch, false);
    assert.equal(listedPastoral.pastoralRequests[0].summary, 'Homebound Communion request. Not 911.');
    assert.equal(listedPastoral.pastoralRequests[0].urgency, 'ROUTINE');
    const reloaded = await shell.openPastoralRequest(submitted.selectedPastoral.request_id);
    assert.equal(reloaded.phase, 'success');
    assert.equal(reloaded.selectedPastoral.request_id, submitted.selectedPastoral.request_id);
    const empty = await shell.openPastoralRequest('');
    assert.equal(empty.phase, 'empty');
    const missing = await shell.openPastoralRequest('missing-pastoral-0001');
    assert.equal(missing.phase, 'error');
    shell.setPastoralNotes('Requesting Communion for a household member with consent.');
    const onBehalf = await shell.submitPastoralOnBehalf();
    assert.equal(onBehalf.route, 'pastoral-request');
    assert.equal(onBehalf.selectedPastoral.for_self, false);
    assert.equal(onBehalf.selectedPastoral.payment_fields, false);
    const reloadedOnBehalf = await shell.openPastoralRequest(onBehalf.selectedPastoral.request_id);
    assert.equal(reloadedOnBehalf.selectedPastoral.for_self, false);
  } finally {
    api.close();
  }
});

test('Offertory resources and preferences GET existing parish records', async () => {
  const {api, shell} = await liveShell();
  try {
    shell.setDisplayName('Pat Donor');
    shell.signIn();
    const resources = await shell.openResources();
    assert.equal(resources.route, 'resources');
    assert.equal(resources.phase, 'success');
    assert.ok(resources.resources.length >= 1);
    assert.equal(resources.resources[0].legal_product, false);
    assert.equal(resources.resources[0].legal_determination, false);
    assert.equal(resources.resources[0].automatic_commitment, false);
    assert.equal(resources.resources[0].human_follow_up, true);
    const datedResource = resources.resources.find((item) => item.event_date);
    assert.equal(datedResource.event_date, '2026-12-20');
    assert.equal(datedResource.start_minute, 600);
    assert.ok(datedResource.body);
    const opened = await shell.openResource(resources.resources[0].post_id);
    assert.equal(opened.route, 'resource');
    assert.equal(opened.selectedResource.cemetery_reservation, false);
    assert.equal(opened.selectedResource.legal_determination, false);
    const followUp = await shell.requestResourceFollowUp(opened.selectedResource.post_id);
    assert.equal(followUp.selectedResource.human_follow_up_queued, true);
    assert.equal(followUp.selectedResource.live_email, false);
    const listedQueued = await shell.openResources();
    assert.equal(listedQueued.resources.find((item) => item.post_id === opened.selectedResource.post_id).human_follow_up_queued, true);
    assert.equal(followUp.selectedResource.automatic_commitment, false);
    const emptyResource = await shell.openResource('');
    assert.equal(emptyResource.phase, 'empty');
    const prefs = await shell.openPreferences();
    assert.equal(prefs.route, 'preferences');
    assert.equal(prefs.preferences.privacy_visibility, 'PRIVATE');
    assert.equal(prefs.preferences.live_email, false);
    assert.equal(prefs.preferences.canonical_registration, false);
    assert.equal(prefs.preferences.parish_admin_grant, false);
    assert.equal(prefs.preferences.staff_fund_admin, false);
    const parishAdmin = await shell.refuseParishAdmin();
    assert.equal(parishAdmin.phase, 'error');
    assert.match(parishAdmin.error, /separate grant/i);
    const staffFunds = await shell.refuseStaffFunds();
    assert.equal(staffFunds.phase, 'error');
    assert.match(staffFunds.error, /staff fund/i);
    await shell.openPreferences();
    assert.equal(shell.getView().preferences.platform_admin, false);
    assert.equal(shell.getView().preferences.dual_approval_required, true);
    const platformAdmin = await shell.refusePlatformAdmin();
    assert.equal(platformAdmin.phase, 'error');
    assert.match(platformAdmin.error, /dual approval/i);
    const memorials = await shell.openMemorials();
    assert.equal(memorials.route, 'memorials');
    const recorded = await shell.submitMemorial();
    assert.equal(recorded.route, 'memorial');
    assert.equal(recorded.phase, 'success');
    assert.equal(recorded.selectedMemorial.charged, false);
    assert.equal(recorded.selectedMemorial.memorial_dedication, true);
    assert.equal(recorded.selectedMemorial.dedication_visibility, 'PRIVATE');
    assert.equal(recorded.selectedMemorial.dedication_consent_recorded, true);
    assert.ok(Number(recorded.selectedMemorial.amount_cents) >= 100);
    const listedMemorials = await shell.openMemorials();
    const savedMemorial = listedMemorials.memorials.find((item) => item.memorial_id === recorded.selectedMemorial.memorial_id);
    assert.equal(savedMemorial.amount_cents, recorded.selectedMemorial.amount_cents);
    assert.equal(savedMemorial.dedication_visibility, 'PRIVATE');
    const reloadedMemorial = await shell.openMemorial(recorded.selectedMemorial.memorial_id);
    assert.equal(reloadedMemorial.selectedMemorial.memorial_id, recorded.selectedMemorial.memorial_id);
    const emptyMemorial = await shell.openMemorial('');
    assert.equal(emptyMemorial.phase, 'empty');
    const support = await shell.openSupport();
    assert.equal(support.route, 'support');
    assert.equal(support.live_email, false);
    shell.setSupportNotes('Need a copy of the last uncharged confirmation.');
    const openedCase = await shell.submitSupport();
    assert.equal(openedCase.route, 'support-case');
    assert.equal(openedCase.selectedSupport.state, 'OPEN');
    assert.equal(openedCase.selectedSupport.card_on_file, false);
    assert.equal(openedCase.selectedSupport.hosted_charge, false);
    assert.equal(openedCase.selectedSupport.live_email, false);
    assert.equal(openedCase.selectedSupport.human_handling, true);
    assert.equal(openedCase.selectedSupport.summary, 'Need a copy of the last uncharged confirmation.');
    const listedSupport = await shell.openSupport();
    const savedSupport = listedSupport.supportCases.find((item) => item.case_id === openedCase.selectedSupport.case_id);
    assert.equal(savedSupport.summary, 'Need a copy of the last uncharged confirmation.');
    assert.equal(savedSupport.state, 'OPEN');
    const reloadedCase = await shell.openSupportCase(openedCase.selectedSupport.case_id);
    assert.equal(reloadedCase.selectedSupport.case_id, openedCase.selectedSupport.case_id);
    assert.equal(reloadedCase.selectedSupport.automated_resolution, false);
    const emptyCase = await shell.openSupportCase('');
    assert.equal(emptyCase.phase, 'empty');
  } finally {
    api.close();
  }
});

test('Offertory preferences screen refuses public privacy', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const client = {
    async getPreferences() {
      return {
        home_parish_id: 'parish-aaaaaaaa',
        privacy_visibility: 'PUBLIC_ANONYMOUS',
        canonical_registration: false,
        live_email: false
      };
    }
  };
  const shell = createOffertoryShell({client, session});
  const refused = await shell.openPreferences();
  assert.equal(refused.phase, 'error');
  assert.match(refused.error, /public home-parish/i);
});

test('Offertory support-case screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const pending = deferred();
  const client = {
    async getSupport() { return pending.promise; }
  };
  const shell = createOffertoryShell({client, session});
  const opened = shell.openSupportCase('support-case-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'support-case');
  pending.resolve({case_id: '', card_on_file: false, hosted_charge: false, live_email: false, human_handling: true});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /donor support case first/i);
});

test('Offertory FamilyTies media overlay shows loading then empty', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const pending = deferred();
  const client = {
    async inspectFamilyMedia() { return pending.promise; }
  };
  const shell = createOffertoryShell({client, session});
  const opened = shell.openFamilyMedia();
  assert.equal(shell.getView().phase, 'loading');
  pending.resolve({items: [], file_bytes_stored: 0, live_storage: false, live_email: false, live_push_sent: false, listing_status_public: false});
  const done = await opened;
  assert.equal(done.route, 'family-media');
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /FamilyTies media is not on this native app/);
});

test('Offertory home parish screen refuses public privacy', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const client = {
    async getHomeParish() {
      return {
        home_parish_id: 'parish-aaaaaaaa',
        privacy_visibility: 'PUBLIC_ANONYMOUS',
        canonical_registration: false,
        grants_staff_access: false
      };
    }
  };
  const shell = createOffertoryShell({client, session});
  const refused = await shell.openHomeParish();
  assert.equal(refused.phase, 'error');
  assert.match(refused.error, /public home-parish/i);
});

test('Offertory artisan overlay shows loading then empty', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const pending = deferred();
  const client = {
    async inspectArtisanSelling() { return pending.promise; }
  };
  const shell = createOffertoryShell({client, session});
  const opened = shell.openArtisanSelling();
  assert.equal(shell.getView().phase, 'loading');
  pending.resolve({items: [], classification: 'INDEPENDENT', employment_mixed: false, classification_changed: false, live_payment_executed: false});
  const done = await opened;
  assert.equal(done.route, 'artisan-selling');
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /Independent artisan selling is not on this native app/);
});

test('Offertory leftover origin /api/app and /api/admin refuses show loading then error', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const methods = [
    'refuseOrderItem',
    'refuseOrderOperation',
    'refuseOrderReturnReviews',
    'refuseAdminArtisanRecognitions',
    'refuseAdminArtisanRecognitionConsent',
    'refuseAdminArtisanPortfolioItems',
    'refuseAdminArtisanPortfolioConsent',
    'refuseAdminArtisanPrivacyIncidents',
    'refuseOpsHealthRollbackGet',
    'refuseWebsiteOffertory',
    'refuseWebsiteRosary',
    'refuseWebsiteParish',
    'refuseWebsiteMyworks',
    'refuseWebsiteCatalog',
    'refuseWebsiteCheckouts',
    'refuseWebsiteContractor',
    'refuseAdminOffertory',
    'refuseHebrewCatalogPreview'
  ];
  for (const method of methods) {
    let reject;
    const promise = new Promise((_, fail) => { reject = fail; });
    const client = {[method]: () => promise};
    const shell = createOffertoryShell({client, session});
    const opened = shell[method]();
    assert.equal(shell.getView().phase, 'loading', method);
    reject(new Error('Native apps refuse website Worker paths from 0158-0176.'));
    const done = await opened;
    assert.equal(done.phase, 'error', method);
    assert.match(done.error, /0158-0176/, method);
  }
});

test('Offertory English accessibility, offline, and copy overlays stay fail-closed', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const shell = createOffertoryShell({client: {}, session});
  assert.equal(shell.getView().nativeUx.english.rosary_name, 'Sarahian Rosary');
  assert.equal(shell.getView().nativeUx.english.language, 'en');
  const accessibility = await shell.openNativeAccessibility();
  assert.equal(accessibility.route, 'native-accessibility');
  assert.equal(accessibility.phase, 'empty');
  assert.equal(accessibility.nativeUx.accessibility.live_wcag_claimed, false);
  assert.equal(accessibility.nativeUx.accessibility.website_privacy_api, false);
  assert.match(accessibility.emptyLabel, /not a live WCAG/);
  assert.equal(accessibility.accessibilityBanner, ACCESSIBILITY_BANNER);
  const offline = await shell.openNativeOffline();
  assert.equal(offline.route, 'native-offline');
  assert.equal(offline.phase, 'empty');
  assert.equal(offline.nativeUx.offline.live_push_sent, false);
  assert.match(offline.emptyLabel, /Nothing is emailed or pushed/);
  assert.equal(offline.offlineBanner, OFFLINE_BANNER);
  const english = await shell.openNativeEnglish();
  assert.equal(english.route, 'native-english');
  assert.equal(english.phase, 'success');
  assert.equal(english.nativeUx.english.hebrew_yiddish_approved, false);
  assert.match(english.status, /Sarahian Rosary/);
  assert.equal(english.englishCopyBanner, ENGLISH_COPY_BANNER);
});

test('Offertory native UX overlays show loading then empty or error', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const pending = deferred();
  const client = {inspectNativeAccessibility: () => pending.promise};
  const shell = createOffertoryShell({client, session});
  const opened = shell.openNativeAccessibility();
  assert.equal(shell.getView().phase, 'loading');
  pending.resolve(nativeAccessibilityClosed());
  const done = await opened;
  assert.equal(done.route, 'native-accessibility');
  assert.equal(done.phase, 'empty');
  const live = createOffertoryShell({
    session,
    client: {
      inspectNativeAccessibility: async () => ({...nativeAccessibilityClosed(), live_wcag_claimed: true})
    }
  });
  const refused = await live.openNativeAccessibility();
  assert.equal(refused.phase, 'error');
  assert.match(refused.error, /live accessibility certification/);
  const sync = createOffertoryShell({
    session,
    client: {
      inspectNativeOffline: async () => ({...nativeOfflineClosed(), live_sync: true})
    }
  });
  const blocked = await sync.openNativeOffline();
  assert.equal(blocked.phase, 'error');
  assert.match(blocked.error, /live offline sync/);
  const copy = createOffertoryShell({
    session,
    client: {
      inspectNativeEnglish: async () => ({...NATIVE_ENGLISH_COPY, language: 'yi'})
    }
  });
  const unapproved = await copy.openNativeEnglish();
  assert.equal(unapproved.phase, 'error');
  assert.match(unapproved.error, /unapproved language copy/);
});

test('Offertory 0168-0176 website overlays show loading then empty', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const cases = [
    ['inspectWebsiteOrders', 'openWebsiteOrders', 'website-orders', websiteOrdersClosed(), /Website order care stays on the Worker/],
    ['inspectTechnologyOfferings', 'openTechnologyOfferings', 'technology-offerings', technologyOfferingsClosed(), /Native 01, 02, 03, and 08 are not listed/],
    ['inspectArtisanRecognition', 'openArtisanRecognition', 'artisan-recognition', artisanRecognitionClosed(), /Artisan recognitions stay on the website Worker/],
    ['inspectArtisanPortfolio', 'openArtisanPortfolio', 'artisan-portfolio', artisanPortfolioClosed(), /Artisan portfolio stays on the website Worker/],
    ['inspectPrivacyHealth', 'openPrivacyHealth', 'privacy-health', privacyHealthClosed(), /Website privacy and ops-health stay on the Worker/],
    ['inspectLeftoverWebsite', 'openLeftoverWebsite', 'leftover-website', leftoverWebsiteClosed(), /Local website leftover \/api\/app and \/api\/admin after 0176/],
    ['inspectSafeguarding', 'openSafeguarding', 'website-safeguarding', safeguardingClosed(), /Safeguarding reports stay on the website Worker/],
    ['inspectVolunteerApplications', 'openVolunteerApplications', 'website-volunteer', volunteerApplicationsClosed(), /Volunteer applications stay on the website Worker/],
    ['inspectVerifiedChecks', 'openVerifiedChecks', 'website-verified', verifiedChecksClosed(), /Verified checks stay on the website Worker/],
    ['inspectSacramentalRecords', 'openSacramentalRecords', 'website-sacramental', sacramentalRecordsClosed(), /Sacramental record requests stay on the website Worker/],
    ['inspectTribunalCases', 'openTribunalCases', 'website-tribunal', tribunalCasesClosed(), /Tribunal cases stay on the website Worker/],
    ['inspectOciaPlans', 'openOciaPlans', 'website-ocia', ociaPlansClosed(), /OCIA plans stay on the website Worker/],
    ['inspectSacramentalScheduling', 'openSacramentalScheduling', 'website-scheduling', sacramentalSchedulingClosed(), /Sacramental scheduling stays on the website Worker/],
    ['inspectFactChecker', 'openFactChecker', 'website-fact-checker', factCheckerClosed(), /Fact-checker claims stay on the website Worker/],
    ['inspectEthicsProjects', 'openEthicsProjects', 'website-ethics', ethicsProjectsClosed(), /Ethics projects stay on the website Worker/],
    ['inspectAssistanceTriage', 'openAssistanceTriage', 'website-triage', assistanceTriageClosed(), /Assistance triage stays on the website Worker/],
    ['inspectDisabilityAccommodation', 'openDisabilityAccommodation', 'website-disability', disabilityAccommodationClosed(), /Disability accommodation stays on the website Worker/],
    ['inspectSupportToolkit', 'openSupportToolkit', 'website-support', supportToolkitClosed(), /Support toolkit requests stay on the website Worker/],
    ['inspectCatholicCharities', 'openCatholicCharities', 'website-charities', catholicCharitiesClosed(), /Catholic charity comparisons stay on the website Worker/],
    ['inspectCyberCoach', 'openCyberCoach', 'website-cyber-coach', cyberCoachClosed(), /Cyber coach stays on the website Worker/],
    ['inspectParishAccessibility', 'openParishAccessibility', 'website-parish-accessibility', parishAccessibilityClosed(), /Parish accessibility stays on the website Worker/],
    ['inspectArtisanBenefits', 'openArtisanBenefits', 'website-artisan-benefits', artisanBenefitsClosed(), /Artisan benefits stay on the website Worker/],
    ['inspectArtisanSupport', 'openArtisanSupport', 'website-artisan-support', artisanSupportGrantsClosed(), /Artisan support grants stay on the website Worker/],
    ['inspectFamilyCalendar', 'openFamilyCalendar', 'website-family-calendar', familyCalendarClosed(), /Family calendar stays on the website Worker/],
    ['inspectFamilyReunions', 'openFamilyReunions', 'website-family-reunions', familyReunionsClosed(), /Family reunions stay on the website Worker/],
    ['inspectFamilyBallots', 'openFamilyBallots', 'website-family-ballots', familyBallotsClosed(), /Family ballots stay on the website Worker/],
    ['inspectWebsiteMembers', 'openWebsiteMembers', 'website-members', websiteMembersClosed(), /Website member records stay on the Worker/],
    ['inspectPasswordChange', 'openPasswordChange', 'website-password', passwordChangeClosed(), /Password change stays on the website Worker/],
    ['inspectHealthcareEthics', 'openHealthcareEthics', 'website-healthcare', healthcareEthicsClosed(), /Healthcare ethics stays on the website Worker/],
    ['inspectTranslationProjects', 'openTranslationProjects', 'website-translation', translationProjectsClosed(), /Translation projects stay on the website Worker/],
    ['inspectFormationJournal', 'openFormationJournal', 'website-formation', formationJournalClosed(), /Formation journal stays on the website Worker/],
    ['inspectAiLiteracy', 'openAiLiteracy', 'website-ai-literacy', aiLiteracyClosed(), /AI literacy stays on the website Worker/],
    ['inspectEcumenicalResearch', 'openEcumenicalResearch', 'website-ecumenical', ecumenicalResearchClosed(), /Ecumenical research stays on the website Worker/],
    ['inspectCanonLaw', 'openCanonLaw', 'website-canon-law', canonLawClosed(), /Canon law research stays on the website Worker/],
    ['inspectVocationInquiries', 'openVocationInquiries', 'website-vocation', vocationInquiriesClosed(), /Vocation inquiries stay on the website Worker/],
    ['inspectEvangelization', 'openEvangelization', 'website-evangelization', evangelizationReferralsClosed(), /Evangelization referrals stay on the website Worker/],
    ['inspectFinancialIntegrity', 'openFinancialIntegrity', 'website-financial', financialIntegrityClosed(), /Financial integrity stays on the website Worker/],
    ['inspectMarketplaceListings', 'openMarketplaceListings', 'website-marketplace', marketplaceListingsClosed(), /Marketplace listings stay on the website Worker/],
    ['inspectFamilyInvitations', 'openFamilyInvitations', 'website-family-invitations', familyInvitationsClosed(), /Family invitations stay on the website Worker/],
    ['inspectFamilyHouseholds', 'openFamilyHouseholds', 'website-family-households', familyHouseholdsClosed(), /Family households stay on the website Worker/],
    ['inspectFamilyMemorials', 'openFamilyMemorials', 'website-family-memorials', familyMemorialsClosed(), /Family memorials stay on the website Worker/],
    ['inspectFamilyArchive', 'openFamilyArchive', 'website-family-archive', familyArchiveClosed(), /Family archive stays on the website Worker/],
    ['inspectFamilyForum', 'openFamilyForum', 'website-family-forum', familyForumClosed(), /Family forum stays on the website Worker/],
    ['inspectFamilyTimelines', 'openFamilyTimelines', 'website-family-timelines', familyTimelinesClosed(), /Family timelines stay on the website Worker/],
    ['inspectFamilyTree', 'openFamilyTree', 'website-family-tree', familyTreeClosed(), /Family tree stays on the website Worker/],
    ['inspectFamilyPeople', 'openFamilyPeople', 'website-family-people', familyPeopleClosed(), /Family people stay on the website Worker/],
    ['inspectVaultDocuments', 'openVaultDocuments', 'website-vault-documents', vaultDocumentsClosed(), /Vault document lists stay on the website Worker/],
    ['inspectArtisanWorkspace', 'openArtisanWorkspace', 'website-artisan-workspace', artisanWorkspaceClosed(), /Artisan workspace stays on the website Worker/],
    ['inspectArtisanAssignments', 'openArtisanAssignments', 'website-artisan-assignments', artisanAssignmentsClosed(), /Artisan assignments stay on the website Worker/],
    ['inspectArtisanSkills', 'openArtisanSkills', 'website-artisan-skills', artisanSkillsClosed(), /Artisan skills stay on the website Worker/],
    ['inspectClergyOffice', 'openClergyOffice', 'website-clergy-office', clergyOfficesClosed(), /Clergy office stays on the website Worker/],
    ['inspectSeminaryPrograms', 'openSeminaryPrograms', 'website-seminary', seminaryProgramsClosed(), /Seminary formation stays on the website Worker/],
    ['inspectSacredMusic', 'openSacredMusic', 'website-sacred-music', sacredMusicPlansClosed(), /Sacred music stays on the website Worker/],
    ['inspectHomilyPackets', 'openHomilyPackets', 'website-homily', homilyPacketsClosed(), /Homily research stays on the website Worker/],
    ['inspectLiturgicalPlans', 'openLiturgicalPlans', 'website-rubrics', liturgicalPlansClosed(), /Liturgical rubrics stay on the website Worker/],
    ['inspectInstituteCollections', 'openInstituteCollections', 'website-institute', instituteCollectionsClosed(), /Institute knowledge stays on the website Worker/],
    ['inspectHeritageSites', 'openHeritageSites', 'website-heritage', heritageSitesClosed(), /Heritage preservation stays on the website Worker/],
    ['inspectAdorationSchedules', 'openAdorationSchedules', 'website-adoration', adorationSchedulesClosed(), /Adoration schedules stay on the website Worker/],
    ['inspectFacilitiesOrders', 'openFacilitiesOrders', 'website-facilities', facilitiesOrdersClosed(), /Facilities work stays on the website Worker/],
    ['inspectSynodalConsultations', 'openSynodalConsultations', 'website-synod', synodalConsultationsClosed(), /Synodal consultation stays on the website Worker/],
    ['inspectCrisisIncidents', 'openCrisisIncidents', 'website-crisis', crisisIncidentsClosed(), /Crisis coordination stays on the website Worker/],
    ['inspectCurialDrafts', 'openCurialDrafts', 'website-curial', curialDraftsClosed(), /Curial drafting stays on the website Worker/],
    ['inspectAppointmentDossiers', 'openAppointmentDossiers', 'website-dossiers', appointmentDossiersClosed(), /Appointment dossiers stay on the website Worker/],
    ['inspectVaultFolders', 'openVaultFolders', 'website-vault-folders', vaultFoldersClosed(), /Vault folders stay on the website Worker/],
    ['inspectArtisanAbilities', 'openArtisanAbilities', 'website-artisan-abilities', artisanAbilitiesClosed(), /Artisan abilities stay on the website Worker/],
    ['inspectArtisanHelps', 'openArtisanHelps', 'website-artisan-helps', artisanHelpsClosed(), /Artisan helps stay on the website Worker/],
    ['inspectArtisanSchedules', 'openArtisanSchedules', 'website-artisan-schedules', artisanSchedulesClosed(), /Artisan schedules stay on the website Worker/],
    ['inspectArtisanSubmissions', 'openArtisanSubmissions', 'website-artisan-submissions', artisanSubmissionsClosed(), /Artisan submissions stay on the website Worker/],
    ['inspectArtisanTimes', 'openArtisanTimes', 'website-artisan-times', artisanTimesClosed(), /Artisan times stay on the website Worker/],
    ['inspectCharityPrograms', 'openCharityPrograms', 'website-charity-programs', charityProgramsClosed(), /Charity programs stay on the website Worker/],
    ['inspectAccessibilityFacts', 'openAccessibilityFacts', 'website-accessibility-facts', accessibilityFactsClosed(), /Accessibility facts stay on the website Worker/],
    ['inspectVolunteerCompletions', 'openVolunteerCompletions', 'website-volunteer-completions', volunteerCompletionsClosed(), /Volunteer completions stay on the website Worker/],
    ['inspectVerifiedAnnouncements', 'openVerifiedAnnouncements', 'website-announcements', verifiedAnnouncementsClosed(), /Verified announcements stay on the website Worker/],
    ['inspectSupportGuides', 'openSupportGuides', 'website-support-guides', supportGuidesClosed(), /Support guides stay on the website Worker/],
    ['inspectOciaPrograms', 'openOciaPrograms', 'website-ocia-programs', ociaProgramsClosed(), /OCIA programs stay on the website Worker/],
    ['inspectLanguageResources', 'openLanguageResources', 'website-language', languageResourcesClosed(), /Language resources stay on the website Worker/],
    ['inspectManuscriptWorks', 'openManuscriptWorks', 'website-manuscripts', manuscriptWorksClosed(), /Manuscript works stay on the website Worker/],
    ['inspectSacredWorks', 'openSacredWorks', 'website-sacred-works', sacredWorksClosed(), /Sacred music works stay on the website Worker/],
    ['inspectHomilyWorks', 'openHomilyWorks', 'website-homily-works', homilyWorksClosed(), /Homily works stay on the website Worker/],
    ['inspectSafeguardingResources', 'openSafeguardingResources', 'website-safeguarding-resources', safeguardingResourcesClosed(), /Safeguarding resources stay on the website Worker/],
    ['inspectVerifiedReviews', 'openVerifiedReviews', 'website-verified-reviews', verifiedReviewsClosed(), /Verified reviews stay on the website Worker/],
    ['inspectCharityComparisons', 'openCharityComparisons', 'website-charity-comparisons', charityComparisonsClosed(), /Charity comparisons stay on the website Worker/],
    ['inspectEthicsDocuments', 'openEthicsDocuments', 'website-ethics-documents', ethicsDocumentsClosed(), /Ethics documents stay on the website Worker/],
    ['inspectFactSources', 'openFactSources', 'website-fact-sources', factSourcesClosed(), /Fact-checker sources stay on the website Worker/],
    ['inspectTribunalDocuments', 'openTribunalDocuments', 'website-tribunal-documents', tribunalDocumentsClosed(), /Tribunal documents stay on the website Worker/],
    ['inspectHeritageArtifacts', 'openHeritageArtifacts', 'website-heritage-artifacts', heritageArtifactsClosed(), /Heritage artifacts stay on the website Worker/],
    ['inspectInstituteRecords', 'openInstituteRecords', 'website-institute-records', instituteRecordsClosed(), /Institute records stay on the website Worker/],
    ['inspectAdorationPreferences', 'openAdorationPreferences', 'website-adoration-preferences', adorationPreferencesClosed(), /Adoration preferences stay on the website Worker/],
    ['inspectFacilitiesMeters', 'openFacilitiesMeters', 'website-facilities-meters', facilitiesMetersClosed(), /Facilities meters stay on the website Worker/],
    ['inspectFormationGoals', 'openFormationGoals', 'website-formation-goals', formationGoalsClosed(), /Formation goals stay on the website Worker/],
    ['inspectHealthcareFindings', 'openHealthcareFindings', 'website-healthcare-findings', healthcareFindingsClosed(), /Healthcare findings stay on the website Worker/],
    ['inspectArchiveRightsWorks', 'openArchiveRightsWorks', 'website-archive-rights', archiveRightsWorksClosed(), /Archive-rights works stay on the website Worker/],
    ['inspectVolunteerNotifications', 'openVolunteerNotifications', 'website-volunteer-notices', volunteerNotificationsClosed(), /Volunteer notifications stay on the website Worker/],
    ['inspectContractorListings', 'openContractorListings', 'website-contractor-listings', contractorListingsClosed(), /Contractor listings stay on the website Worker/],
    ['inspectAdorationCommitments', 'openAdorationCommitments', 'website-adoration-commitments', adorationCommitmentsClosed(), /Adoration commitments stay on the website Worker/],
    ['inspectAccessibilityRequests', 'openAccessibilityRequests', 'website-accessibility-requests', accessibilityRequestsClosed(), /Accessibility requests stay on the website Worker/],
    ['inspectClergyAppointments', 'openClergyAppointments', 'website-clergy-appointments', clergyAppointmentsClosed(), /Clergy appointments stay on the website Worker/],
    ['inspectCrisisAlerts', 'openCrisisAlerts', 'website-crisis-alerts', crisisAlertsClosed(), /Crisis alerts stay on the website Worker/],
    ['inspectCyberChecks', 'openCyberChecks', 'website-cyber-checks', cyberChecksClosed(), /Cyber checks stay on the website Worker/],
    ['inspectDisabilityPlans', 'openDisabilityPlans', 'website-disability-plans', disabilityPlansClosed(), /Disability plans stay on the website Worker/],
    ['inspectEvangelizationResources', 'openEvangelizationResources', 'website-evangelization-resources', evangelizationResourcesClosed(), /Evangelization resources stay on the website Worker/],
    ['inspectFormationCheckins', 'openFormationCheckins', 'website-formation-checkins', formationCheckinsClosed(), /Formation check-ins stay on the website Worker/],
    ['inspectHealthcareDirectives', 'openHealthcareDirectives', 'website-healthcare-directives', healthcareDirectivesClosed(), /Healthcare directives stay on the website Worker/],
    ['inspectSafeguardingReferrals', 'openSafeguardingReferrals', 'website-safeguarding-referrals', safeguardingReferralsClosed(), /Safeguarding referrals stay on the website Worker/],
    ['inspectSeminaryAssignments', 'openSeminaryAssignments', 'website-seminary-assignments', seminaryAssignmentsClosed(), /Seminary assignments stay on the website Worker/],
    ['inspectVocationPaths', 'openVocationPaths', 'website-vocation-paths', vocationPathsClosed(), /Vocation paths stay on the website Worker/],
    ['inspectAdorationOffers', 'openAdorationOffers', 'website-adoration-offers', adorationOffersClosed(), /Adoration offers stay on the website Worker/],
    ['inspectAdorationReminders', 'openAdorationReminders', 'website-adoration-reminders', adorationRemindersClosed(), /Adoration reminders stay on the website Worker/],
    ['inspectArchiveRightsLicenses', 'openArchiveRightsLicenses', 'website-archive-licenses', archiveRightsLicensesClosed(), /Archive-rights licenses stay on the website Worker/],
    ['inspectArtisanAssessments', 'openArtisanAssessments', 'website-artisan-assessments', artisanAssessmentsClosed(), /Artisan assessments stay on the website Worker/],
    ['inspectAssistanceReferrals', 'openAssistanceReferrals', 'website-assistance-referrals', assistanceReferralsClosed(), /Assistance referrals stay on the website Worker/],
    ['inspectCharityInquiries', 'openCharityInquiries', 'website-charity-inquiries', charityInquiriesClosed(), /Charity inquiries stay on the website Worker/],
    ['inspectContractorArtists', 'openContractorArtists', 'website-contractor-artists', contractorArtistsClosed(), /Contractor artists stay on the website Worker/],
    ['inspectCrisisReports', 'openCrisisReports', 'website-crisis-reports', crisisReportsClosed(), /Crisis reports stay on the website Worker/],
    ['inspectFacilitiesReadings', 'openFacilitiesReadings', 'website-facilities-readings', facilitiesReadingsClosed(), /Facilities readings stay on the website Worker/],
    ['inspectFamilyComments', 'openFamilyComments', 'website-family-comments', familyCommentsClosed(), /Family comments stay on the website Worker/],
    ['inspectFinancialReports', 'openFinancialReports', 'website-financial-reports', financialReportsClosed(), /Financial reports stay on the website Worker/],
    ['inspectOciaInquiries', 'openOciaInquiries', 'website-ocia-inquiries', ociaInquiriesClosed(), /OCIA inquiries stay on the website Worker/],
    ['inspectAdorationSubstitutes', 'openAdorationSubstitutes', 'website-adoration-substitutes', adorationSubstitutesClosed(), /Adoration substitutes stay on the website Worker/],
    ['inspectAiLessons', 'openAiLessons', 'website-ai-lessons', aiLessonsClosed(), /AI literacy lessons stay on the website Worker/],
    ['inspectAppointmentFindings', 'openAppointmentFindings', 'website-appointment-findings', appointmentFindingsClosed(), /Appointment findings stay on the website Worker/],
    ['inspectArchiveRightsTerms', 'openArchiveRightsTerms', 'website-archive-terms', archiveRightsTermsClosed(), /Archive-rights terms stay on the website Worker/],
    ['inspectArtisanModules', 'openArtisanModules', 'website-artisan-modules', artisanModulesClosed(), /Artisan skill modules stay on the website Worker/],
    ['inspectCanonSources', 'openCanonSources', 'website-canon-sources', canonSourcesClosed(), /Canon law sources stay on the website Worker/],
    ['inspectClergyTasks', 'openClergyTasks', 'website-clergy-tasks', clergyTasksClosed(), /Clergy tasks stay on the website Worker/],
    ['inspectContractorAvailabilities', 'openContractorAvailabilities', 'website-contractor-availability', contractorAvailabilitiesClosed(), /Contractor availability stays on the website Worker/],
    ['inspectDisabilityResources', 'openDisabilityResources', 'website-disability-resources', disabilityResourcesClosed(), /Disability resources stay on the website Worker/],
    ['inspectFamilyProposals', 'openFamilyProposals', 'website-family-proposals', familyProposalsClosed(), /Family proposals stay on the website Worker/],
    ['inspectFormationProgress', 'openFormationProgress', 'website-formation-progress', formationProgressClosed(), /Formation progress stays on the website Worker/],
    ['inspectVaultApprovals', 'openVaultApprovals', 'website-vault-approvals', vaultApprovalsClosed(), /Vault approvals stay on the website Worker/],
    ['inspectAccessibilityParishes', 'openAccessibilityParishes', 'website-accessibility-parishes', accessibilityParishesClosed(), /Accessibility parishes stay on the website Worker/],
    ['inspectAiExercises', 'openAiExercises', 'website-ai-exercises', aiExercisesClosed(), /AI literacy exercises stay on the website Worker/],
    ['inspectAppointmentStages', 'openAppointmentStages', 'website-appointment-stages', appointmentStagesClosed(), /Appointment stages stay on the website Worker/],
    ['inspectArchiveRightsPermissions', 'openArchiveRightsPermissions', 'website-archive-permissions', archiveRightsPermissionsClosed(), /Archive-rights permissions stay on the website Worker/],
    ['inspectArtisanEnrollments', 'openArtisanEnrollments', 'website-artisan-enrollments', artisanEnrollmentsClosed(), /Artisan enrollments stay on the website Worker/],
    ['inspectCanonProvisions', 'openCanonProvisions', 'website-canon-provisions', canonProvisionsClosed(), /Canon law provisions stay on the website Worker/],
    ['inspectClergyDrafts', 'openClergyDrafts', 'website-clergy-drafts', clergyDraftsClosed(), /Clergy drafts stay on the website Worker/],
    ['inspectContractorProtections', 'openContractorProtections', 'website-contractor-protections', contractorProtectionsClosed(), /Contractor protections stay on the website Worker/],
    ['inspectCrisisTasks', 'openCrisisTasks', 'website-crisis-tasks', crisisTasksClosed(), /Crisis tasks stay on the website Worker/],
    ['inspectEcumenicalSources', 'openEcumenicalSources', 'website-ecumenical-sources', ecumenicalSourcesClosed(), /Ecumenical sources stay on the website Worker/],
    ['inspectEthicsComparisons', 'openEthicsComparisons', 'website-ethics-comparisons', ethicsComparisonsClosed(), /Ethics comparisons stay on the website Worker/],
    ['inspectFamilyRelationships', 'openFamilyRelationships', 'website-family-relationships', familyRelationshipsClosed(), /Family relationships stay on the website Worker/],
    ['inspectCurialFindings', 'openCurialFindings', 'website-curial-findings', curialFindingsClosed(), /Curial findings stay on the website Worker/],
    ['inspectEvangelizationPackets', 'openEvangelizationPackets', 'website-evangelization-packets', evangelizationPacketsClosed(), /Evangelization packets stay on the website Worker/],
    ['inspectFacilitiesReports', 'openFacilitiesReports', 'website-facilities-reports', facilitiesReportsClosed(), /Facilities reports stay on the website Worker/],
    ['inspectHeritageNeeds', 'openHeritageNeeds', 'website-heritage-needs', heritageNeedsClosed(), /Heritage needs stay on the website Worker/],
    ['inspectHomilyPassages', 'openHomilyPassages', 'website-homily-passages', homilyPassagesClosed(), /Homily passages stay on the website Worker/],
    ['inspectInstituteContributions', 'openInstituteContributions', 'website-institute-contributions', instituteContributionsClosed(), /Institute contributions stay on the website Worker/],
    ['inspectLiturgicalNorms', 'openLiturgicalNorms', 'website-liturgical-norms', liturgicalNormsClosed(), /Liturgical norms stay on the website Worker/],
    ['inspectSacramentalOfferings', 'openSacramentalOfferings', 'website-sacramental-offerings', sacramentalOfferingsClosed(), /Sacramental offerings stay on the website Worker/],
    ['inspectSacredEnsembles', 'openSacredEnsembles', 'website-sacred-ensembles', sacredEnsemblesClosed(), /Sacred music ensembles stay on the website Worker/],
    ['inspectSeminaryModules', 'openSeminaryModules', 'website-seminary-modules', seminaryModulesClosed(), /Seminary modules stay on the website Worker/],
    ['inspectSynodalResponses', 'openSynodalResponses', 'website-synodal-responses', synodalResponsesClosed(), /Synodal responses stay on the website Worker/],
    ['inspectTranslationTerms', 'openTranslationTerms', 'website-translation-terms', translationTermsClosed(), /Translation terms stay on the website Worker/],
    ['inspectAccessibilityCaptions', 'openAccessibilityCaptions', 'website-accessibility-captions', accessibilityCaptionsClosed(), /Accessibility captions stay on the website Worker/],
    ['inspectAiAttempts', 'openAiAttempts', 'website-ai-attempts', aiAttemptsClosed(), /AI literacy attempts stay on the website Worker/],
    ['inspectAppointmentGrants', 'openAppointmentGrants', 'website-appointment-grants', appointmentGrantsClosed(), /Appointment grants stay on the website Worker/],
    ['inspectArchiveAssertions', 'openArchiveAssertions', 'website-archive-assertions', archiveAssertionsClosed(), /Archive-rights assertions stay on the website Worker/],
    ['inspectArtisanInstructions', 'openArtisanInstructions', 'website-artisan-instructions', artisanInstructionsClosed(), /Artisan instructions stay on the website Worker/],
    ['inspectAssistanceMinistries', 'openAssistanceMinistries', 'website-assistance-ministries', assistanceMinistriesClosed(), /Assistance ministries stay on the website Worker/],
    ['inspectCanonFlags', 'openCanonFlags', 'website-canon-flags', canonFlagsClosed(), /Canon law flags stay on the website Worker/],
    ['inspectClergyOffers', 'openClergyOffers', 'website-clergy-offers', clergyOffersClosed(), /Clergy offers stay on the website Worker/],
    ['inspectContractorCustomizations', 'openContractorCustomizations', 'website-contractor-customizations', contractorCustomizationsClosed(), /Contractor customizations stay on the website Worker/],
    ['inspectCurialMatters', 'openCurialMatters', 'website-curial-matters', curialMattersClosed(), /Curial matters stay on the website Worker/],
    ['inspectDisabilityAppeals', 'openDisabilityAppeals', 'website-disability-appeals', disabilityAppealsClosed(), /Disability appeals stay on the website Worker/],
    ['inspectEcumenicalReviews', 'openEcumenicalReviews', 'website-ecumenical-reviews', ecumenicalReviewsClosed(), /Ecumenical reviews stay on the website Worker/],
    ['inspectAppointmentRequirementSets', 'openAppointmentRequirementSets', 'website-appointment-requirements', appointmentRequirementSetsClosed(), /Appointment requirement sets stay on the website Worker/],
    ['inspectAppointmentTransitions', 'openAppointmentTransitions', 'website-appointment-transitions', appointmentTransitionsClosed(), /Appointment transitions stay on the website Worker/],
    ['inspectArchiveChecks', 'openArchiveChecks', 'website-archive-checks', archiveChecksClosed(), /Archive-rights checks stay on the website Worker/],
    ['inspectArchiveMessages', 'openArchiveMessages', 'website-archive-messages', archiveMessagesClosed(), /Archive-rights messages stay on the website Worker/],
    ['inspectVerificationInconsistencies', 'openVerificationInconsistencies', 'website-verification-gaps', verificationInconsistenciesClosed(), /Archive verification gaps stay on the website Worker/],
    ['inspectArtisanSkillProgress', 'openArtisanSkillProgress', 'website-artisan-progress', artisanSkillProgressClosed(), /Artisan skill progress stays on the website Worker/],
    ['inspectArtisanSupportMessages', 'openArtisanSupportMessages', 'website-artisan-support-messages', artisanSupportMessagesClosed(), /Artisan support messages stay on the website Worker/],
    ['inspectAssistanceDecisions', 'openAssistanceDecisions', 'website-assistance-decisions', assistanceDecisionsClosed(), /Assistance decisions stay on the website Worker/],
    ['inspectDisabilityProfiles', 'openDisabilityProfiles', 'website-disability-profiles', disabilityProfilesClosed(), /Disability profiles stay on the website Worker/],
    ['inspectEvangelizationContacts', 'openEvangelizationContacts', 'website-evangelization-contacts', evangelizationContactsClosed(), /Evangelization contacts stay on the website Worker/],
    ['inspectFactReviews', 'openFactReviews', 'website-fact-reviews', factReviewsClosed(), /Fact-checker reviews stay on the website Worker/],
    ['inspectFamilyHouseholdMembers', 'openFamilyHouseholdMembers', 'website-family-members', familyHouseholdMembersClosed(), /Family household members stay on the website Worker/],
    ['inspectCurialPrecedents', 'openCurialPrecedents', 'website-curial-precedents', curialPrecedentsClosed(), /Curial precedents stay on the website Worker/],
    ['inspectCurialRevisions', 'openCurialRevisions', 'website-curial-revisions', curialRevisionsClosed(), /Curial revisions stay on the website Worker/],
    ['inspectEvangelizationQuestions', 'openEvangelizationQuestions', 'website-evangelization-questions', evangelizationQuestionsClosed(), /Evangelization questions stay on the website Worker/],
    ['inspectFacilitiesTransitions', 'openFacilitiesTransitions', 'website-facilities-transitions', facilitiesTransitionsClosed(), /Facilities transitions stay on the website Worker/],
    ['inspectFamilyMemories', 'openFamilyMemories', 'website-family-memories', familyMemoriesClosed(), /Family memories stay on the website Worker/],
    ['inspectReunionExpenses', 'openReunionExpenses', 'website-reunion-expenses', reunionExpensesClosed(), /Reunion expenses stay on the website Worker/],
    ['inspectReunionLocations', 'openReunionLocations', 'website-reunion-locations', reunionLocationsClosed(), /Reunion locations stay on the website Worker/],
    ['inspectFinancialAnomalies', 'openFinancialAnomalies', 'website-financial-anomalies', financialAnomaliesClosed(), /Financial anomalies stay on the website Worker/],
    ['inspectFinancialFunds', 'openFinancialFunds', 'website-financial-funds', financialFundsClosed(), /Financial funds stay on the website Worker/],
    ['inspectFormationJournalStatus', 'openFormationJournalStatus', 'website-formation-status', formationJournalStatusClosed(), /Formation status stays on the website Worker/],
    ['inspectHeritageEntries', 'openHeritageEntries', 'website-heritage-entries', heritageEntriesClosed(), /Heritage entries stay on the website Worker/],
    ['inspectHomilyEditions', 'openHomilyEditions', 'website-homily-editions', homilyEditionsClosed(), /Homily editions stay on the website Worker/],
    ['inspectVerificationSegments', 'openVerificationSegments', 'website-verification-segments', verificationSegmentsClosed(), /Archive verification segments stay on the website Worker/],
    ['inspectHeritageInventories', 'openHeritageInventories', 'website-heritage-inventories', heritageInventoriesClosed(), /Heritage inventories stay on the website Worker/],
    ['inspectPatristicPassages', 'openPatristicPassages', 'website-patristic-passages', patristicPassagesClosed(), /Patristic passages stay on the website Worker/],
    ['inspectInstituteLists', 'openInstituteLists', 'website-institute-lists', instituteListsClosed(), /Institute lists stay on the website Worker/],
    ['inspectLanguageContributions', 'openLanguageContributions', 'website-language-contributions', languageContributionsClosed(), /Language contributions stay on the website Worker/],
    ['inspectLanguagePublications', 'openLanguagePublications', 'website-language-publications', languagePublicationsClosed(), /Language publications stay on the website Worker/],
    ['inspectLanguageReviews', 'openLanguageReviews', 'website-language-reviews', languageReviewsClosed(), /Language reviews stay on the website Worker/],
    ['inspectLiturgicalItems', 'openLiturgicalItems', 'website-liturgical-items', liturgicalItemsClosed(), /Liturgical items stay on the website Worker/],
    ['inspectLiturgicalPassages', 'openLiturgicalPassages', 'website-liturgical-passages', liturgicalPassagesClosed(), /Liturgical passages stay on the website Worker/],
    ['inspectWebsiteMyworksChurches', 'openWebsiteMyworksChurches', 'website-myworks-churches', websiteMyworksChurchesClosed(), /Website MyWorks churches stay on the website Worker/],
    ['inspectWebsiteMyworksIntentions', 'openWebsiteMyworksIntentions', 'website-myworks-intentions', websiteMyworksIntentionsClosed(), /Website MyWorks intentions stay on the website Worker/],
    ['inspectWebsiteMyworksOpportunities', 'openWebsiteMyworksOpportunities', 'website-myworks-opportunities', websiteMyworksOpportunitiesClosed(), /Website MyWorks opportunities stay on the website Worker/],
    ['inspectOciaTopics', 'openOciaTopics', 'website-ocia-topics', ociaTopicsClosed(), /OCIA topics stay on the website Worker/],
    ['inspectWebsitePrivacyPreferences', 'openWebsitePrivacyPreferences', 'website-privacy-preferences', websitePrivacyPreferencesClosed(), /Offertory privacy preferences stay on the website Worker/],
    ['inspectWebsiteParishStatusEvents', 'openWebsiteParishStatusEvents', 'website-parish-status-events', websiteParishStatusEventsClosed(), /Parish status events stay on the website Worker/],
    ['inspectSacramentalCustodians', 'openSacramentalCustodians', 'website-sacramental-custodians', sacramentalCustodiansClosed(), /Sacramental custodians stay on the website Worker/],
    ['inspectSacramentalOffers', 'openSacramentalOffers', 'website-sacramental-offers', sacramentalOffersClosed(), /Sacramental offers stay on the website Worker/],
    ['inspectSacredRehearsals', 'openSacredRehearsals', 'website-sacred-rehearsals', sacredRehearsalsClosed(), /Sacred music rehearsals stay on the website Worker/],
    ['inspectSacredMusicResources', 'openSacredMusicResources', 'website-sacred-resources', sacredMusicResourcesClosed(), /Sacred music resources stay on the website Worker/],
    ['inspectSeminaryEnrollments', 'openSeminaryEnrollments', 'website-seminary-enrollments', seminaryEnrollmentsClosed(), /Seminary enrollments stay on the website Worker/],
    ['inspectSeminaryFormationResources', 'openSeminaryFormationResources', 'website-seminary-resources', seminaryFormationResourcesClosed(), /Seminary resources stay on the website Worker/],
    ['inspectSeminaryReviews', 'openSeminaryReviews', 'website-seminary-reviews', seminaryReviewsClosed(), /Seminary reviews stay on the website Worker/],
    ['inspectSeminarySubmissions', 'openSeminarySubmissions', 'website-seminary-submissions', seminarySubmissionsClosed(), /Seminary submissions stay on the website Worker/],
    ['inspectSupportToolkitResources', 'openSupportToolkitResources', 'website-support-resources', supportToolkitResourcesClosed(), /Support resources stay on the website Worker/],
    ['inspectSynodalGrants', 'openSynodalGrants', 'website-synodal-grants', synodalGrantsClosed(), /Synodal grants stay on the website Worker/],
    ['inspectSynodalMaterials', 'openSynodalMaterials', 'website-synodal-materials', synodalMaterialsClosed(), /Synodal materials stay on the website Worker/],
    ['inspectSynodalConsultationProgress', 'openSynodalConsultationProgress', 'website-synodal-progress', synodalConsultationProgressClosed(), /Synodal progress stays on the website Worker/],
    ['inspectSynodalSynthesis', 'openSynodalSynthesis', 'website-synodal-synthesis', synodalSynthesisClosed(), /Synodal synthesis stays on the website Worker/],
    ['inspectTranslationIssues', 'openTranslationIssues', 'website-translation-issues', translationIssuesClosed(), /Translation issues stay on the website Worker/],
    ['inspectTranslationSources', 'openTranslationSources', 'website-translation-sources', translationSourcesClosed(), /Translation sources stay on the website Worker/],
    ['inspectTribunalCaseEvents', 'openTribunalCaseEvents', 'website-tribunal-events', tribunalCaseEventsClosed(), /Tribunal events stay on the website Worker/],
    ['inspectTribunalGrants', 'openTribunalGrants', 'website-tribunal-grants', tribunalGrantsClosed(), /Tribunal grants stay on the website Worker/],
    ['inspectVaultIpRecords', 'openVaultIpRecords', 'website-vault-ip-records', vaultIpRecordsClosed(), /Vault IP records stay on the website Worker/],
    ['inspectVocationCommunities', 'openVocationCommunities', 'website-vocation-communities', vocationCommunitiesClosed(), /Vocation communities stay on the website Worker/],
    ['inspectVocationDirectors', 'openVocationDirectors', 'website-vocation-directors', vocationDirectorsClosed(), /Vocation directors stay on the website Worker/]
  ];
  for (const [inspect, open, route, payload, empty] of cases) {
    const pending = deferred();
    const client = {[inspect]: () => pending.promise};
    const shell = createOffertoryShell({client, session});
    const opened = shell[open]();
    assert.equal(shell.getView().phase, 'loading');
    pending.resolve(payload);
    const done = await opened;
    assert.equal(done.route, route);
    assert.equal(done.phase, 'empty');
    assert.match(done.emptyLabel, empty);
  }
});

test('Offertory cart overlay shows loading then empty', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const pending = deferred();
  const client = {
    async inspectCartControls() { return pending.promise; }
  };
  const shell = createOffertoryShell({client, session});
  const opened = shell.openCartControls();
  assert.equal(shell.getView().phase, 'loading');
  pending.resolve({items: [], merge_performed: false, hebrew_goods_invented: false, live_payment_executed: false, reserved_units: 0});
  const done = await opened;
  assert.equal(done.route, 'cart-controls');
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /Catholic cart and stock controls stay on the website Worker/);
});

test('Offertory plans screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const pending = deferred();
  const client = {
    async listRecurringPlans() { return pending.promise; }
  };
  const shell = createOffertoryShell({client, session});
  const opened = shell.openPlans();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'plans');
  pending.resolve({items: []});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /uncharged recurring plan/i);
});

test('Offertory named intents screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const pending = deferred();
  const client = {
    async listIntents() { return pending.promise; }
  };
  const shell = createOffertoryShell({client, session});
  const opened = shell.openIntents();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'intents');
  pending.resolve({items: []});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /named uncharged intent/i);
});

test('Offertory history screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const pending = deferred();
  const client = {
    async listIntents() { return pending.promise; }
  };
  const shell = createOffertoryShell({client, session});
  const opened = shell.openHistory();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'history');
  pending.resolve({items: []});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /give-intent or named intent/i);
});

test('Offertory resources screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const pending = deferred();
  const client = {
    async listResources() { return pending.promise; }
  };
  const shell = createOffertoryShell({client, session});
  const opened = shell.openResources();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'resources');
  pending.resolve({items: []});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /informational parish notice/i);
});

test('Offertory memorials screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const pending = deferred();
  const client = {
    async listMemorials() { return pending.promise; }
  };
  const shell = createOffertoryShell({client, session});
  const opened = shell.openMemorials();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'memorials');
  pending.resolve({items: [], charged: false, live_email: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /uncharged memorial contribution/i);
});

test('Offertory memorial screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const pending = deferred();
  const client = {
    async getMemorial() { return pending.promise; }
  };
  const shell = createOffertoryShell({client, session});
  const opened = shell.openMemorial('memorial-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'memorial');
  pending.resolve({memorial_id: '', charged: false, live_email: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /uncharged memorial contribution first/i);
});

test('Offertory donor support screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const pending = deferred();
  const client = {
    async listSupport() { return pending.promise; }
  };
  const shell = createOffertoryShell({client, session});
  const opened = shell.openSupport();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'support');
  pending.resolve({items: [], live_email: false, charged: false, card_on_file: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /donor support request first/i);
});

test('Offertory saved parishes screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const pending = deferred();
  const client = {
    async getHomeParish() { return {home_parish_id: null, canonical_registration: false, grants_staff_access: false}; },
    async listSavedParishes() { return pending.promise; }
  };
  const shell = createOffertoryShell({client, session});
  const opened = shell.openSaved();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'saved');
  pending.resolve({items: []});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /saved parish/i);
});

test('Offertory preferences screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const pending = deferred();
  const client = {
    async getPreferences() { return pending.promise; }
  };
  const shell = createOffertoryShell({client, session});
  const opened = shell.openPreferences();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'preferences');
  pending.resolve({home_parish_id: null, privacy_visibility: 'PRIVATE', live_email: false, charged: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /home parish first/i);
});

test('Offertory preferences save shows loading then empty', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const pending = deferred();
  let prefsCalls = 0;
  const client = {
    async getPreferences() {
      prefsCalls += 1;
      if (prefsCalls === 1) {
        return {
          home_parish_id: 'parish-aaaaaaaa',
          privacy_visibility: 'PRIVATE',
          live_email: false,
          charged: false,
          hebrew_yiddish_approved: false
        };
      }
      return pending.promise;
    },
    async setHomeParish() { return {home_parish_id: 'parish-aaaaaaaa', canonical_registration: false, grants_staff_access: false}; },
    async savePreferences() {
      return {
        home_parish_id: 'parish-aaaaaaaa',
        live_email: false,
        charged: false,
        hebrew_yiddish_approved: false,
        skip_selector: false,
        dual_entry_skipped: false,
        live_wcag_claimed: false
      };
    },
    async getHomeParish() { return {home_parish_id: null, canonical_registration: false, grants_staff_access: false}; }
  };
  const shell = createOffertoryShell({client, session});
  await shell.openPreferences();
  const opened = shell.savePreferences();
  assert.equal(shell.getView().phase, 'loading');
  pending.resolve({home_parish_id: null, privacy_visibility: 'PRIVATE', live_email: false, charged: false, hebrew_yiddish_approved: false});
  const done = await opened;
  assert.equal(done.route, 'preferences');
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /home parish first/i);
});

test('Offertory bilingual grant and live WCAG stay refused', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const shell = createOffertoryShell({client: {}, session});
  const dual = await shell.openDualEntryReminder();
  assert.equal(dual.route, 'native-dual-entry');
  assert.equal(dual.phase, 'empty');
  assert.equal(dual.nativeUx.dualEntry.skip_selector, false);
  const bilingual = await shell.refuseBilingualGrant();
  assert.equal(bilingual.phase, 'error');
  assert.match(bilingual.error, /bilingual Hebrew\/Yiddish grant/);
  const wcag = await shell.refuseLiveWcag();
  assert.equal(wcag.phase, 'error');
  assert.match(wcag.error, /live WCAG certification/);
});

test('Offertory Catholic-only overlay and local session stub stay fail-closed', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const shell = createOffertoryShell({client: {}, session});
  const catholic = await shell.openCatholicOnly();
  assert.equal(catholic.route, 'native-catholic');
  assert.equal(catholic.phase, 'empty');
  assert.equal(catholic.nativeUx.catholic.faith_scope, 'CATHOLIC');
  const localSession = await shell.openLocalSession();
  assert.equal(localSession.route, 'native-session');
  assert.equal(localSession.phase, 'empty');
  assert.equal(localSession.nativeUx.session.stub, true);
  const jewish = await shell.refuseJewishRoot();
  assert.equal(jewish.phase, 'error');
  assert.match(jewish.error, /Hebrew\/Jewish root/);
  const identity = await shell.refuseWebsiteIdentity();
  assert.equal(identity.phase, 'error');
  assert.match(identity.error, /website identity/);
  const signedOut = shell.signOut();
  assert.equal(signedOut.phase, 'empty');
  assert.equal(signedOut.session, null);
  assert.equal(signedOut.nativeUx.session.website_auth, false);
});

test('Offertory privacy, session timeout, and mixed catalog stay fail-closed', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const shell = createOffertoryShell({client: {}, session});
  const privacy = await shell.openPrivacyPreference();
  assert.equal(privacy.route, 'native-privacy');
  assert.equal(privacy.phase, 'empty');
  assert.equal(privacy.nativeUx.privacy.privacy_visibility, 'PRIVATE');
  assert.equal(privacy.nativeUx.privacy.public_listing, false);
  const timeout = await shell.openSessionTimeout();
  assert.equal(timeout.route, 'native-timeout');
  assert.equal(timeout.phase, 'empty');
  assert.equal(timeout.nativeUx.timeout.ttl_hours, 12);
  assert.equal(timeout.nativeUx.timeout.identity_refresh, false);
  const catalog = await shell.openCatholicCatalog();
  assert.equal(catalog.route, 'native-catalog');
  assert.equal(catalog.phase, 'empty');
  assert.equal(catalog.nativeUx.catalog.mixed_catalog, false);
  const publicPrivacy = await shell.refusePublicPrivacy();
  assert.equal(publicPrivacy.phase, 'error');
  assert.match(publicPrivacy.error, /public privacy listing/);
  const refresh = await shell.refuseIdentityRefresh();
  assert.equal(refresh.phase, 'error');
  assert.match(refresh.error, /website identity refresh/);
  const mixed = await shell.refuseMixedCatalog();
  assert.equal(mixed.phase, 'error');
  assert.match(mixed.error, /mixed catalog/);
});

test('Offertory queued notices and keyboard focus stay fail-closed', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const shell = createOffertoryShell({client: {}, session});
  const notices = await shell.openQueuedNotice();
  assert.equal(notices.route, 'native-notices');
  assert.equal(notices.phase, 'empty');
  assert.equal(notices.nativeUx.notices.notification_channel, 'IN_APP_QUEUED');
  const keyboard = await shell.openKeyboardFocus();
  assert.equal(keyboard.phase, 'empty');
  assert.equal(keyboard.nativeUx.keyboard.skip_link_local, true);
  const push = await shell.refuseLivePush();
  assert.equal(push.phase, 'error');
  assert.match(push.error, /live push/);
  const capture = await shell.refuseLiveKeyboardCapture();
  assert.equal(capture.phase, 'error');
  assert.match(capture.error, /live keyboard capture/);
});

test('Offertory capture consent, photo bytes, and vault bytes stay fail-closed', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const shell = createOffertoryShell({client: {}, session});
  const consent = await shell.openCaptureConsent();
  assert.equal(consent.route, 'native-capture');
  assert.equal(consent.phase, 'empty');
  assert.equal(consent.nativeUx.capture.camera, false);
  assert.equal(consent.nativeUx.capture.microphone, false);
  const photo = await shell.openPhotoBytes();
  assert.equal(photo.route, 'native-photo');
  assert.equal(photo.phase, 'empty');
  assert.equal(photo.nativeUx.photo.photo_bytes, 0);
  const vault = await shell.openVaultBytes();
  assert.equal(vault.route, 'native-vault');
  assert.equal(vault.phase, 'empty');
  assert.equal(vault.nativeUx.vault.vault_bytes, 0);
  const liveCapture = await shell.refuseLiveCapture();
  assert.equal(liveCapture.phase, 'error');
  assert.match(liveCapture.error, /live capture/);
  const photoRefused = await shell.refusePhotoBytes();
  assert.equal(photoRefused.phase, 'error');
  assert.match(photoRefused.error, /photo bytes/);
  const vaultRefused = await shell.refuseVaultBytes();
  assert.equal(vaultRefused.phase, 'error');
  assert.match(vaultRefused.error, /vault bytes/);
});

test('Offertory location, contacts, and clipboard stay fail-closed', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const shell = createOffertoryShell({client: {}, session});
  const location = await shell.openLocation();
  assert.equal(location.route, 'native-location');
  assert.equal(location.phase, 'empty');
  assert.equal(location.nativeUx.location.gps, false);
  assert.equal(location.nativeUx.location.ip_geolocation, false);
  const contacts = await shell.openContacts();
  assert.equal(contacts.route, 'native-contacts');
  assert.equal(contacts.phase, 'empty');
  assert.equal(contacts.nativeUx.contacts.contacts_read, 0);
  const clipboard = await shell.openClipboard();
  assert.equal(clipboard.route, 'native-clipboard');
  assert.equal(clipboard.phase, 'empty');
  assert.equal(clipboard.nativeUx.clipboard.live_sync, false);
  const liveLocation = await shell.refuseLiveLocation();
  assert.equal(liveLocation.phase, 'error');
  assert.match(liveLocation.error, /live location/);
  const contactsRefused = await shell.refuseContacts();
  assert.equal(contactsRefused.phase, 'error');
  assert.match(contactsRefused.error, /contacts/);
  const clipboardRefused = await shell.refuseClipboard();
  assert.equal(clipboardRefused.phase, 'error');
  assert.match(clipboardRefused.error, /clipboard/);
});

test('Offertory biometric, advertising ID, and background fetch stay fail-closed', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const shell = createOffertoryShell({client: {}, session});
  const biometric = await shell.openBiometric();
  assert.equal(biometric.route, 'native-biometric');
  assert.equal(biometric.phase, 'empty');
  assert.equal(biometric.nativeUx.biometric.biometric, false);
  assert.equal(biometric.nativeUx.biometric.passkey, false);
  const advertising = await shell.openAdvertisingId();
  assert.equal(advertising.route, 'native-advertising');
  assert.equal(advertising.phase, 'empty');
  assert.equal(advertising.nativeUx.advertising.device_fingerprint, false);
  const background = await shell.openBackgroundFetch();
  assert.equal(background.route, 'native-background');
  assert.equal(background.phase, 'empty');
  assert.equal(background.nativeUx.background.background_sync, false);
  const biometricRefused = await shell.refuseBiometric();
  assert.equal(biometricRefused.phase, 'error');
  assert.match(biometricRefused.error, /biometric/);
  const advertisingRefused = await shell.refuseAdvertisingId();
  assert.equal(advertisingRefused.phase, 'error');
  assert.match(advertisingRefused.error, /advertising ID/);
  const backgroundRefused = await shell.refuseBackgroundFetch();
  assert.equal(backgroundRefused.phase, 'error');
  assert.match(backgroundRefused.error, /background fetch/);
});

test('Offertory calendar, SMS, and sensors stay fail-closed', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const shell = createOffertoryShell({client: {}, session});
  const calendar = await shell.openCalendar();
  assert.equal(calendar.route, 'native-calendar');
  assert.equal(calendar.phase, 'empty');
  assert.equal(calendar.nativeUx.calendar.calendar_write, false);
  const sms = await shell.openSms();
  assert.equal(sms.route, 'native-sms');
  assert.equal(sms.phase, 'empty');
  assert.equal(sms.nativeUx.sms.phone_numbers, false);
  const sensors = await shell.openSensors();
  assert.equal(sensors.route, 'native-sensors');
  assert.equal(sensors.phase, 'empty');
  assert.equal(sensors.nativeUx.sensors.live_stream, false);
  const calendarRefused = await shell.refuseCalendar();
  assert.equal(calendarRefused.phase, 'error');
  assert.match(calendarRefused.error, /calendar/);
  const smsRefused = await shell.refuseSms();
  assert.equal(smsRefused.phase, 'error');
  assert.match(smsRefused.error, /SMS/);
  const sensorsRefused = await shell.refuseSensors();
  assert.equal(sensorsRefused.phase, 'error');
  assert.match(sensorsRefused.error, /sensors/);
});

test('Offertory NFC, Bluetooth, and nearby devices stay fail-closed', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const shell = createOffertoryShell({client: {}, session});
  const nfc = await shell.openNfc();
  assert.equal(nfc.route, 'native-nfc');
  assert.equal(nfc.phase, 'empty');
  assert.equal(nfc.nativeUx.nfc.nfc, false);
  assert.equal(nfc.nativeUx.nfc.tag_write, false);
  const bluetooth = await shell.openBluetooth();
  assert.equal(bluetooth.route, 'native-bluetooth');
  assert.equal(bluetooth.phase, 'empty');
  assert.equal(bluetooth.nativeUx.bluetooth.pair, false);
  const nearby = await shell.openNearby();
  assert.equal(nearby.route, 'native-nearby');
  assert.equal(nearby.phase, 'empty');
  assert.equal(nearby.nativeUx.nearby.wifi_aware, false);
  const nfcRefused = await shell.refuseNfc();
  assert.equal(nfcRefused.phase, 'error');
  assert.match(nfcRefused.error, /NFC/);
  const bluetoothRefused = await shell.refuseBluetooth();
  assert.equal(bluetoothRefused.phase, 'error');
  assert.match(bluetoothRefused.error, /Bluetooth/);
  const nearbyRefused = await shell.refuseNearby();
  assert.equal(nearbyRefused.phase, 'error');
  assert.match(nearbyRefused.error, /nearby devices/);
});

test('Offertory screen capture, USB, and Wi-Fi Direct stay fail-closed', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const shell = createOffertoryShell({client: {}, session});
  const screen = await shell.openScreenCapture();
  assert.equal(screen.route, 'native-screen');
  assert.equal(screen.phase, 'empty');
  assert.equal(screen.nativeUx.screen.screenshot_share, false);
  const usb = await shell.openUsb();
  assert.equal(usb.route, 'native-usb');
  assert.equal(usb.phase, 'empty');
  assert.equal(usb.nativeUx.usb.live_serial, false);
  const wifi = await shell.openWifi();
  assert.equal(wifi.route, 'native-wifi');
  assert.equal(wifi.phase, 'empty');
  assert.equal(wifi.nativeUx.wifi.hotspot, false);
  const screenRefused = await shell.refuseScreenCapture();
  assert.equal(screenRefused.phase, 'error');
  assert.match(screenRefused.error, /screen capture/);
  const usbRefused = await shell.refuseUsb();
  assert.equal(usbRefused.phase, 'error');
  assert.match(usbRefused.error, /USB/);
  const wifiRefused = await shell.refuseWifi();
  assert.equal(wifiRefused.phase, 'error');
  assert.match(wifiRefused.error, /Wi-Fi Direct/);
});

test('Offertory post screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const pending = deferred();
  const client = {
    async getPost() { return pending.promise; }
  };
  const shell = createOffertoryShell({client, session});
  const opened = shell.openPost('post-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'post');
  pending.resolve({post_id: '', live_email: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /announcement first/i);
});

test('Offertory campaign screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const pending = deferred();
  const client = {
    async getCampaign() { return pending.promise; }
  };
  const shell = createOffertoryShell({client, session});
  const opened = shell.openCampaign('campaign-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'campaign');
  pending.resolve({campaign_id: '', charged: false, payments_processed: false, received_cents: 0});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /campaign first/i);
});

test('Offertory service time screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const pending = deferred();
  const client = {
    async getServiceTime() { return pending.promise; }
  };
  const shell = createOffertoryShell({client, session});
  const opened = shell.openService('service-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'service');
  pending.resolve({service_time_id: '', parish_confirmed: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /mass or confession/i);
});

test('Offertory resource screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const pending = deferred();
  const client = {
    async getResource() { return pending.promise; }
  };
  const shell = createOffertoryShell({client, session});
  const opened = shell.openResource('resource-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'resource');
  pending.resolve({resource_id: '', live_email: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /informational parish notice first/i);
});

test('Offertory campaigns screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const pending = deferred();
  const client = {
    async getParish() { return {public_slug: 'local-sandbox-parish', giving_eligible: false}; },
    async getCampaigns() { return pending.promise; }
  };
  const shell = createOffertoryShell({client, session});
  await shell.openParish('local-sandbox-parish');
  const opened = shell.openCampaigns();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'campaigns');
  pending.resolve({items: [], payments_processed: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /active campaign/i);
});

test('Offertory schedule screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const pending = deferred();
  const client = {
    async getParish() { return {public_slug: 'local-sandbox-parish', giving_eligible: false}; },
    async getSchedule() { return pending.promise; }
  };
  const shell = createOffertoryShell({client, session});
  await shell.openParish('local-sandbox-parish');
  const opened = shell.openSchedule();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'schedule');
  pending.resolve({items: []});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /mass or confession times/i);
});

test('Offertory posts screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const pending = deferred();
  const client = {
    async getParish() { return {public_slug: 'local-sandbox-parish', giving_eligible: false}; },
    async getPosts() { return pending.promise; }
  };
  const shell = createOffertoryShell({client, session});
  await shell.openParish('local-sandbox-parish');
  const opened = shell.openPosts();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'posts');
  pending.resolve({items: []});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /announcements or events/i);
});

test('Offertory campaign listing shows loading then error when payments processed', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const pending = deferred();
  const client = {
    async getParish() { return {public_slug: 'local-sandbox-parish', giving_eligible: false}; },
    async getCampaigns() { return pending.promise; }
  };
  const shell = createOffertoryShell({client, session});
  await shell.openParish('local-sandbox-parish');
  const opened = shell.openCampaigns();
  assert.equal(shell.getView().phase, 'loading');
  pending.resolve({items: [], payments_processed: true});
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged campaign/i);
});

test('Offertory budget screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const pending = deferred();
  const client = {
    async getBudget() { return pending.promise; }
  };
  const shell = createOffertoryShell({client, session});
  const opened = shell.openBudget();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'budget');
  pending.resolve({empty: true, budget_id: '', charged: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /uncharged budget is recorded/i);
});

test('Offertory budget reload shows loading then error when the saved record is charged', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const pending = deferred();
  const yearPending = deferred();
  let reads = 0;
  const client = {
    async getBudget() {
      return {budget_id: 'budget-aaaaaaaa', charged: false, empty: false};
    },
    async getBudgetRecord() {
      reads += 1;
      return reads === 1 ? pending.promise : yearPending.promise;
    }
  };
  const shell = createOffertoryShell({client, session});
  const opened = shell.openBudget();
  assert.equal(shell.getView().phase, 'loading');
  pending.resolve({budget_id: 'budget-aaaaaaaa', charged: true, empty: false});
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged/i);
  const openedYear = shell.openBudgetYear(2026);
  assert.equal(shell.getView().phase, 'loading');
  yearPending.resolve({budget_id: 'budget-aaaaaaaa', charged: true, empty: false});
  const yearDone = await openedYear;
  assert.equal(yearDone.phase, 'error');
  assert.match(yearDone.error, /charged/i);
});

test('Offertory budget screen shows loading then error when charged', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const pending = deferred();
  const client = {
    async getBudget() { return pending.promise; }
  };
  const shell = createOffertoryShell({client, session});
  const opened = shell.openBudget();
  assert.equal(shell.getView().phase, 'loading');
  pending.resolve({budget_id: 'budget-aaaaaaaa', charged: true, empty: false});
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged budget/i);
});

test('Offertory confirmation screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const pending = deferred();
  const client = {
    async getConfirmation() { return pending.promise; }
  };
  const shell = createOffertoryShell({client, session});
  const opened = shell.openConfirmation('NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'confirmation');
  pending.resolve({donor_reference: '', charged: false, live_email: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /give-intent to see this confirmation/i);
});

test('Offertory confirmation screen shows loading then error when charged', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const pending = deferred();
  const client = {
    async getConfirmation() { return pending.promise; }
  };
  const shell = createOffertoryShell({client, session});
  const opened = shell.openConfirmation('NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  pending.resolve({donor_reference: 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa', charged: true, live_email: false});
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
});

test('Offertory pastoral list shows loading then empty', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const pending = deferred();
  const client = {
    async listPastoralRequests() { return pending.promise; }
  };
  const shell = createOffertoryShell({client, session});
  const opened = shell.openPastoralList();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'pastoral');
  pending.resolve({items: [], dispatch: false, payment_fields: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /pastoral help/i);
});

test('Offertory pastoral request screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const pending = deferred();
  const client = {
    async getPastoralRequest() { return pending.promise; }
  };
  const shell = createOffertoryShell({client, session});
  const opened = shell.openPastoralRequest('pastoral-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'pastoral-request');
  pending.resolve({request_id: '', dispatch: false, payment_fields: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /pastoral request first/i);
});

test('Offertory travel screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const pending = deferred();
  const client = {
    async listParishes() { return pending.promise; }
  };
  const shell = createOffertoryShell({client, session});
  shell.setCountry('CA');
  const opened = shell.openTravel();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'travel');
  pending.resolve({items: []});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /country/i);
});

test('Offertory plan screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const pending = deferred();
  const client = {
    async getRecurringPlan() { return pending.promise; }
  };
  const shell = createOffertoryShell({client, session});
  const opened = shell.openPlan('plan-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'plan');
  pending.resolve({plan_id: '', charged: false, scheduled_charge_enabled: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /recorded plan first/i);
});

test('Offertory named intent screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const pending = deferred();
  const client = {
    async getIntent() { return pending.promise; }
  };
  const shell = createOffertoryShell({client, session});
  const opened = shell.openIntent('intent-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'intent');
  pending.resolve({intent_id: '', charged: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /named uncharged intent first/i);
});

test('Offertory budget-record screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const pending = deferred();
  const client = {
    async getBudgetRecord() { return pending.promise; }
  };
  const shell = createOffertoryShell({client, session});
  const opened = shell.openBudgetRecord('budget-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'budget-record');
  pending.resolve({budget_id: '', charged: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /uncharged budget first/i);
});

test('Offertory travel gift refuses a different country', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const shell = createOffertoryShell({
    session,
    client: {
      async refuseTravelGift() {
        return {
          country: 'US',
          provider_supported: false,
          giving_eligible: false,
          blocked: true,
          charged: false,
          payment_attempted: false,
          hosted_charge: false
        };
      }
    }
  });
  shell.setCountry('fr');
  const blocked = shell.refuseTravelGive();
  assert.equal(shell.getView().phase, 'loading');
  const done = await blocked;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
});

test('Offertory statement refuses a different reference', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const shell = createOffertoryShell({
    session,
    client: {
      async getStatement() {
        return {
          donor_reference: 'NA-DON-other',
          empty: false,
          charged: false,
          is_payment_receipt: false,
          is_tax_substantiation: false,
          intent_count: 1,
          items: []
        };
      }
    }
  });
  const opened = shell.openStatement('NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /tax substantiation/i);
});

test('Offertory statement download refuses a different reference', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const shell = createOffertoryShell({
    session,
    client: {
      async downloadStatement() {
        return {
          donor_reference: 'NA-DON-other',
          downloaded: true,
          empty: false,
          charged: false,
          is_payment_receipt: false,
          is_tax_substantiation: false,
          live_email: false,
          email_sent: false,
          intent_count: 1
        };
      }
    }
  });
  const downloaded = shell.downloadStatement('NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await downloaded;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /tax substantiation/i);
});

test('Offertory statement download refuses a download that did not stick', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const shell = createOffertoryShell({
    session,
    client: {
      async downloadStatement() {
        return {
          downloaded: false,
          empty: false,
          charged: false,
          is_payment_receipt: false,
          is_tax_substantiation: false,
          live_email: false,
          email_sent: false,
          intent_count: 1
        };
      }
    }
  });
  const downloaded = shell.downloadStatement('NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await downloaded;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /tax substantiation/i);
});

test('Offertory shipped screens show loading then error on live flags', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const cases = [
    ['openFund', 'offertory-fund-aaaaaaaa', 'getFund', {fund_id: 'offertory-fund-aaaaaaaa', charged: true, payments_processed: false}, /charged or emailed/i],
    ['openStatement', 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa', 'getStatement', {empty: false, charged: false, is_payment_receipt: false, is_tax_substantiation: true, intent_count: 1}, /tax substantiation/i],
    ['openMemorial', 'memorial-aaaaaaaa', 'getMemorial', {memorial_id: 'memorial-aaaaaaaa', charged: true}, /charged or emailed/i],
    ['openSupportCase', 'case-aaaaaaaa', 'getSupport', {case_id: 'case-aaaaaaaa', charged: true, live_email: false, card_on_file: false}, /charged or emailed/i],
    ['openPlan', 'plan-aaaaaaaa', 'getRecurringPlan', {plan_id: 'plan-aaaaaaaa', charged: true}, /charged or emailed/i],
    ['openIntent', 'intent-aaaaaaaa', 'getIntent', {intent_id: 'intent-aaaaaaaa', charged: true}, /charged or emailed/i],
    ['openResource', 'resource-aaaaaaaa', 'getResource', {resource_id: 'resource-aaaaaaaa', legal_product: true, live_email: false, charged: false}, /legal or cemetery/i],
    ['openPost', 'post-aaaaaaaa', 'getPost', {post_id: 'post-aaaaaaaa', live_email: true}, /charged or emailed/i],
    ['openCampaign', 'campaign-aaaaaaaa', 'getCampaign', {campaign_id: 'campaign-aaaaaaaa', charged: true, payments_processed: false, received_cents: 0}, /charged or emailed/i],
    ['openPastoralRequest', 'pastoral-aaaaaaaa', 'getPastoralRequest', {request_id: 'pastoral-aaaaaaaa', dispatch: true, charged: false, live_email: false, payment_fields: false}, /pastoral payment or dispatch/i],
    ['openHomeParish', null, 'getHomeParish', {home_parish_id: 'parish-aaaaaaaa', privacy_visibility: 'PUBLIC', grants_staff_access: false, canonical_registration: false}, /public home-parish/i],
    ['openPreferences', null, 'getPreferences', {home_parish_id: 'parish-aaaaaaaa', privacy_visibility: 'PRIVATE', charged: false, live_email: true, parish_admin_grant: false}, /charged or emailed/i]
  ];
  for (const [open, arg, stub, payload, error] of cases) {
    const pending = deferred();
    const client = {
      [stub]() { return pending.promise; }
    };
    const shell = createOffertoryShell({client, session});
    const opened = arg == null ? shell[open]() : shell[open](arg);
    assert.equal(shell.getView().phase, 'loading');
    pending.resolve(payload);
    const done = await opened;
    assert.equal(done.phase, 'error');
    assert.match(done.error, error, open);
  }
});

test('Offertory saved parish screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const pending = deferred();
  const client = {
    async getSavedParish() { return pending.promise; }
  };
  const shell = createOffertoryShell({client, session});
  const opened = shell.openSavedParish('parish-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'saved-parish');
  pending.resolve({parish_id: '', grants_staff_access: false, canonical_registration: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /saved parish first/i);
});

test('Offertory campaign gift refuses a non-dollar pledge', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getCampaign() {
        return {campaign_id: 'campaign-aaaaaaaa', payments_processed: false, received_cents: 0, charged: false, status: 'ACTIVE', accepting_gifts: true, received_basis: 'NO_PAYMENTS_PROCESSED'};
      },
      async createCampaignGift() {
        return {
          intent_id: 'intent-aaaaaaaa',
          charged: false,
          payment_attempted: false,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'EUR',
          accepting_gifts: true
        };
      },
      async listIntents() {
        reads += 1;
        return {items: [], faith_scope: 'CATHOLIC', charged: false};
      },
      async getIntent() {
        reads += 1;
        return {intent_id: 'intent-aaaaaaaa', charged: false, status: 'INTENT_RECORDED', visibility: 'NAMED', faith_scope: 'CATHOLIC', cadence: 'ONE_TIME', currency_code: 'USD'};
      }
    }
  });
  await shell.openCampaign('campaign-aaaaaaaa');
  shell.setAmountText('25.00');
  const pledged = shell.submitCampaignGift();
  assert.equal(shell.getView().phase, 'loading');
  const done = await pledged;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory campaign gift list refuses a non-dollar pledge', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getCampaign() {
        return {campaign_id: 'campaign-aaaaaaaa', payments_processed: false, received_cents: 0, charged: false, status: 'ACTIVE', accepting_gifts: true, received_basis: 'NO_PAYMENTS_PROCESSED'};
      },
      async createCampaignGift() {
        return {
          intent_id: 'intent-aaaaaaaa',
          charged: false,
          payment_attempted: false,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          accepting_gifts: true
        };
      },
      async listIntents() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            intent_id: 'intent-aaaaaaaa',
            charged: false,
            status: 'INTENT_RECORDED',
            visibility: 'NAMED',
            faith_scope: 'CATHOLIC',
            cadence: 'ONE_TIME',
            currency_code: 'EUR'
          }]
        };
      },
      async getIntent() {
        reads += 1;
        return {intent_id: 'intent-aaaaaaaa', charged: false, status: 'INTENT_RECORDED', visibility: 'NAMED', faith_scope: 'CATHOLIC', cadence: 'ONE_TIME', currency_code: 'USD'};
      }
    }
  });
  await shell.openCampaign('campaign-aaaaaaaa');
  shell.setAmountText('25.00');
  const pledged = shell.submitCampaignGift();
  assert.equal(shell.getView().phase, 'loading');
  const done = await pledged;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

function openCampaignRow(extra = {}) {
  return {
    campaign_id: 'campaign-aaaaaaaa',
    parish_id: 'parish-aaaaaaaa',
    payments_processed: false,
    received_cents: 0,
    charged: false,
    status: 'ACTIVE',
    accepting_gifts: true,
    received_basis: 'NO_PAYMENTS_PROCESSED',
    ...extra
  };
}

test('Offertory campaign gift save refuses a different parish', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getCampaign() {
        return openCampaignRow();
      },
      async createCampaignGift() {
        return {
          intent_id: 'intent-aaaaaaaa',
          parish_id: 'parish-other',
          amount_cents: 2500,
          charged: false,
          payment_attempted: false,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          accepting_gifts: true
        };
      },
      async listIntents() {
        reads += 1;
        return {items: [], faith_scope: 'CATHOLIC', charged: false};
      },
      async getIntent() {
        reads += 1;
        return {intent_id: 'intent-aaaaaaaa', parish_id: 'parish-aaaaaaaa', amount_cents: 2500, charged: false, status: 'INTENT_RECORDED', visibility: 'NAMED', faith_scope: 'CATHOLIC', cadence: 'ONE_TIME', currency_code: 'USD', accepting_gifts: true};
      }
    }
  });
  await shell.openCampaign('campaign-aaaaaaaa');
  reads = 0;
  shell.setAmountText('25.00');
  const pledged = shell.submitCampaignGift();
  assert.equal(shell.getView().phase, 'loading');
  const done = await pledged;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory campaign gift reload refuses a different parish', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getCampaign() {
        return openCampaignRow();
      },
      async createCampaignGift() {
        return {
          intent_id: 'intent-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          payment_attempted: false,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          accepting_gifts: true
        };
      },
      async listIntents() {
        return {items: [], faith_scope: 'CATHOLIC', charged: false};
      },
      async getIntent() {
        reads += 1;
        return {
          intent_id: 'intent-aaaaaaaa',
          parish_id: 'parish-other',
          amount_cents: 2500,
          charged: false,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          accepting_gifts: true
        };
      }
    }
  });
  await shell.openCampaign('campaign-aaaaaaaa');
  shell.setAmountText('25.00');
  const pledged = shell.submitCampaignGift();
  assert.equal(shell.getView().phase, 'loading');
  const done = await pledged;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory campaign gift refuses a different amount', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getCampaign() {
        return {campaign_id: 'campaign-aaaaaaaa', payments_processed: false, received_cents: 0, charged: false, status: 'ACTIVE', accepting_gifts: true, received_basis: 'NO_PAYMENTS_PROCESSED'};
      },
      async createCampaignGift() {
        return {
          intent_id: 'intent-aaaaaaaa',
          amount_cents: 100,
          charged: false,
          payment_attempted: false,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          accepting_gifts: true
        };
      },
      async listIntents() {
        reads += 1;
        return {items: [], faith_scope: 'CATHOLIC', charged: false};
      },
      async getIntent() {
        reads += 1;
        return {intent_id: 'intent-aaaaaaaa', amount_cents: 2500, charged: false, status: 'INTENT_RECORDED', visibility: 'NAMED', faith_scope: 'CATHOLIC', cadence: 'ONE_TIME', currency_code: 'USD', accepting_gifts: true};
      }
    }
  });
  await shell.openCampaign('campaign-aaaaaaaa');
  reads = 0;
  shell.setAmountText('25.00');
  const pledged = shell.submitCampaignGift();
  assert.equal(shell.getView().phase, 'loading');
  const done = await pledged;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory campaign gift reload refuses a different amount', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getCampaign() {
        reads += 1;
        return {campaign_id: 'campaign-aaaaaaaa', payments_processed: false, received_cents: 0, charged: false, status: 'ACTIVE', accepting_gifts: true, received_basis: 'NO_PAYMENTS_PROCESSED'};
      },
      async createCampaignGift() {
        return {
          intent_id: 'intent-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          payment_attempted: false,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          accepting_gifts: true
        };
      },
      async listIntents() {
        return {items: [], faith_scope: 'CATHOLIC', charged: false};
      },
      async getIntent() {
        return {
          intent_id: 'intent-aaaaaaaa',
          amount_cents: 100,
          charged: false,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          accepting_gifts: true
        };
      }
    }
  });
  await shell.openCampaign('campaign-aaaaaaaa');
  reads = 0;
  shell.setAmountText('25.00');
  const pledged = shell.submitCampaignGift();
  assert.equal(shell.getView().phase, 'loading');
  const done = await pledged;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory campaign gift list refuses a different amount', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getCampaign() {
        return {
          campaign_id: 'campaign-aaaaaaaa',
          payments_processed: false,
          received_cents: 0,
          charged: false,
          status: 'ACTIVE',
          accepting_gifts: true,
          received_basis: 'NO_PAYMENTS_PROCESSED'
        };
      },
      async createCampaignGift() {
        return {
          intent_id: 'intent-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          payment_attempted: false,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          accepting_gifts: true
        };
      },
      async listIntents() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            intent_id: 'intent-aaaaaaaa',
            amount_cents: 100,
            charged: false,
            status: 'INTENT_RECORDED',
            visibility: 'NAMED',
            faith_scope: 'CATHOLIC',
            cadence: 'ONE_TIME',
            currency_code: 'USD',
            accepting_gifts: true
          }]
        };
      },
      async getIntent() {
        reads += 1;
        return {
          intent_id: 'intent-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          accepting_gifts: true
        };
      }
    }
  });
  await shell.openCampaign('campaign-aaaaaaaa');
  shell.setAmountText('25.00');
  const pledged = shell.submitCampaignGift();
  assert.equal(shell.getView().phase, 'loading');
  const done = await pledged;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory campaign gift list refuses a different fund', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getCampaign() {
        return {
          campaign_id: 'campaign-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          payments_processed: false,
          received_cents: 0,
          charged: false,
          status: 'ACTIVE',
          accepting_gifts: true,
          received_basis: 'NO_PAYMENTS_PROCESSED'
        };
      },
      async createCampaignGift() {
        return {
          intent_id: 'intent-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          payment_attempted: false,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          accepting_gifts: true
        };
      },
      async listIntents() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            intent_id: 'intent-aaaaaaaa',
            fund_id: 'fund-other',
            amount_cents: 2500,
            charged: false,
            status: 'INTENT_RECORDED',
            visibility: 'NAMED',
            faith_scope: 'CATHOLIC',
            cadence: 'ONE_TIME',
            currency_code: 'USD',
            accepting_gifts: true
          }]
        };
      },
      async getIntent() {
        reads += 1;
        return {
          intent_id: 'intent-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          accepting_gifts: true
        };
      }
    }
  });
  await shell.openCampaign('campaign-aaaaaaaa');
  shell.setAmountText('25.00');
  const pledged = shell.submitCampaignGift();
  assert.equal(shell.getView().phase, 'loading');
  const done = await pledged;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory campaign gift list refuses a different campaign', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getCampaign() {
        return {
          campaign_id: 'campaign-aaaaaaaa',
          payments_processed: false,
          received_cents: 0,
          charged: false,
          status: 'ACTIVE',
          accepting_gifts: true,
          received_basis: 'NO_PAYMENTS_PROCESSED'
        };
      },
      async createCampaignGift() {
        return {
          intent_id: 'intent-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          payment_attempted: false,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          accepting_gifts: true
        };
      },
      async listIntents() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            intent_id: 'intent-aaaaaaaa',
            campaign_id: 'campaign-other',
            amount_cents: 2500,
            charged: false,
            status: 'INTENT_RECORDED',
            visibility: 'NAMED',
            faith_scope: 'CATHOLIC',
            cadence: 'ONE_TIME',
            currency_code: 'USD',
            accepting_gifts: true
          }]
        };
      },
      async getIntent() {
        reads += 1;
        return {
          intent_id: 'intent-aaaaaaaa',
          campaign_id: 'campaign-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          accepting_gifts: true
        };
      }
    }
  });
  await shell.openCampaign('campaign-aaaaaaaa');
  shell.setAmountText('25.00');
  const pledged = shell.submitCampaignGift();
  assert.equal(shell.getView().phase, 'loading');
  const done = await pledged;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory campaign gift refuses a different campaign', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getCampaign() {
        return {
          campaign_id: 'campaign-aaaaaaaa',
          payments_processed: false,
          received_cents: 0,
          charged: false,
          status: 'ACTIVE',
          accepting_gifts: true,
          received_basis: 'NO_PAYMENTS_PROCESSED'
        };
      },
      async createCampaignGift() {
        return {
          intent_id: 'intent-aaaaaaaa',
          campaign_id: 'campaign-other',
          amount_cents: 2500,
          charged: false,
          payment_attempted: false,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          accepting_gifts: true
        };
      },
      async listIntents() {
        reads += 1;
        return {items: [], faith_scope: 'CATHOLIC', charged: false};
      },
      async getIntent() {
        reads += 1;
        return {
          intent_id: 'intent-aaaaaaaa',
          campaign_id: 'campaign-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          accepting_gifts: true
        };
      }
    }
  });
  await shell.openCampaign('campaign-aaaaaaaa');
  reads = 0;
  shell.setAmountText('25.00');
  const pledged = shell.submitCampaignGift();
  assert.equal(shell.getView().phase, 'loading');
  const done = await pledged;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory campaign gift refuses a different fund', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getCampaign() {
        return {campaign_id: 'campaign-aaaaaaaa', fund_id: 'fund-aaaaaaaa', payments_processed: false, received_cents: 0, charged: false, status: 'ACTIVE', accepting_gifts: true, received_basis: 'NO_PAYMENTS_PROCESSED'};
      },
      async createCampaignGift() {
        return {
          intent_id: 'intent-aaaaaaaa',
          fund_id: 'fund-other',
          amount_cents: 2500,
          charged: false,
          payment_attempted: false,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          accepting_gifts: true
        };
      },
      async listIntents() {
        reads += 1;
        return {items: [], faith_scope: 'CATHOLIC', charged: false};
      },
      async getIntent() {
        reads += 1;
        return {intent_id: 'intent-aaaaaaaa', fund_id: 'fund-aaaaaaaa', amount_cents: 2500, charged: false, status: 'INTENT_RECORDED', visibility: 'NAMED', faith_scope: 'CATHOLIC', cadence: 'ONE_TIME', currency_code: 'USD', accepting_gifts: true};
      }
    }
  });
  await shell.openCampaign('campaign-aaaaaaaa');
  reads = 0;
  shell.setAmountText('25.00');
  const pledged = shell.submitCampaignGift();
  assert.equal(shell.getView().phase, 'loading');
  const done = await pledged;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory campaign gift reload refuses a different fund', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getCampaign() {
        reads += 1;
        return {campaign_id: 'campaign-aaaaaaaa', fund_id: 'fund-aaaaaaaa', payments_processed: false, received_cents: 0, charged: false, status: 'ACTIVE', accepting_gifts: true, received_basis: 'NO_PAYMENTS_PROCESSED'};
      },
      async createCampaignGift() {
        return {
          intent_id: 'intent-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          payment_attempted: false,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          accepting_gifts: true
        };
      },
      async listIntents() {
        return {items: [], faith_scope: 'CATHOLIC', charged: false};
      },
      async getIntent() {
        return {
          intent_id: 'intent-aaaaaaaa',
          fund_id: 'fund-other',
          amount_cents: 2500,
          charged: false,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          accepting_gifts: true
        };
      }
    }
  });
  await shell.openCampaign('campaign-aaaaaaaa');
  reads = 0;
  shell.setAmountText('25.00');
  const pledged = shell.submitCampaignGift();
  assert.equal(shell.getView().phase, 'loading');
  const done = await pledged;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory campaign gift reload refuses a different intent', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getCampaign() {
        reads += 1;
        return {campaign_id: 'campaign-aaaaaaaa', payments_processed: false, received_cents: 0, charged: false, status: 'ACTIVE', accepting_gifts: true, received_basis: 'NO_PAYMENTS_PROCESSED'};
      },
      async createCampaignGift() {
        return {
          intent_id: 'intent-aaaaaaaa',
          charged: false,
          payment_attempted: false,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          accepting_gifts: true
        };
      },
      async listIntents() {
        return {items: [], faith_scope: 'CATHOLIC', charged: false};
      },
      async getIntent() {
        return {intent_id: 'intent-other', charged: false, status: 'INTENT_RECORDED', visibility: 'NAMED', faith_scope: 'CATHOLIC', cadence: 'ONE_TIME', currency_code: 'USD', accepting_gifts: true};
      }
    }
  });
  await shell.openCampaign('campaign-aaaaaaaa');
  reads = 0;
  shell.setAmountText('25.00');
  const pledged = shell.submitCampaignGift();
  assert.equal(shell.getView().phase, 'loading');
  const done = await pledged;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory campaign gift reload refuses a processed receipt', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getCampaign() {
        reads += 1;
        if (reads === 1) {
          return {campaign_id: 'campaign-aaaaaaaa', payments_processed: false, received_cents: 0, charged: false, status: 'ACTIVE', accepting_gifts: true, received_basis: 'NO_PAYMENTS_PROCESSED'};
        }
        return {campaign_id: 'campaign-aaaaaaaa', payments_processed: false, received_cents: 0, charged: false, status: 'ACTIVE', accepting_gifts: true, received_basis: 'PAYMENTS_PROCESSED'};
      },
      async createCampaignGift() {
        return {
          intent_id: 'intent-aaaaaaaa',
          charged: false,
          payment_attempted: false,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          accepting_gifts: true
        };
      },
      async listIntents() {
        return {items: [], faith_scope: 'CATHOLIC', charged: false};
      },
      async getIntent() {
        return {intent_id: 'intent-aaaaaaaa', charged: false, status: 'INTENT_RECORDED', visibility: 'NAMED', faith_scope: 'CATHOLIC', cadence: 'ONE_TIME', currency_code: 'USD', accepting_gifts: true};
      }
    }
  });
  await shell.openCampaign('campaign-aaaaaaaa');
  shell.setAmountText('25.00');
  const pledged = shell.submitCampaignGift();
  assert.equal(shell.getView().phase, 'loading');
  const done = await pledged;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged campaign/i);
  assert.equal(reads, 2);
});

test('Offertory campaign gift refuses an anonymous pledge', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getCampaign() {
        return {campaign_id: 'campaign-aaaaaaaa', payments_processed: false, received_cents: 0, charged: false, status: 'ACTIVE', accepting_gifts: true};
      },
      async createCampaignGift() {
        return {
          intent_id: 'intent-aaaaaaaa',
          charged: false,
          payment_attempted: false,
          status: 'INTENT_RECORDED',
          visibility: 'ANONYMOUS',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          accepting_gifts: true
        };
      },
      async listIntents() {
        reads += 1;
        return {items: [], faith_scope: 'CATHOLIC'};
      },
      async getIntent() {
        reads += 1;
        return {intent_id: 'intent-aaaaaaaa', charged: false, status: 'INTENT_RECORDED', visibility: 'NAMED', faith_scope: 'CATHOLIC', cadence: 'ONE_TIME'};
      }
    }
  });
  await shell.openCampaign('campaign-aaaaaaaa');
  shell.setAmountText('25.00');
  const pledged = shell.submitCampaignGift();
  assert.equal(shell.getView().phase, 'loading');
  const done = await pledged;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory campaign gift reload refuses a different saved campaign', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getCampaign() {
        reads += 1;
        return {
          campaign_id: 'campaign-aaaaaaaa',
          payments_processed: false,
          received_cents: 0,
          charged: false,
          status: 'ACTIVE',
          accepting_gifts: true,
          received_basis: 'NO_PAYMENTS_PROCESSED'
        };
      },
      async createCampaignGift() {
        return {
          intent_id: 'intent-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          payment_attempted: false,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          accepting_gifts: true
        };
      },
      async listIntents() {
        return {items: [], faith_scope: 'CATHOLIC', charged: false};
      },
      async getIntent() {
        reads += 1;
        return {
          intent_id: 'intent-aaaaaaaa',
          campaign_id: 'campaign-other',
          amount_cents: 2500,
          charged: false,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          accepting_gifts: true
        };
      }
    }
  });
  await shell.openCampaign('campaign-aaaaaaaa');
  reads = 0;
  shell.setAmountText('25.00');
  const pledged = shell.submitCampaignGift();
  assert.equal(shell.getView().phase, 'loading');
  const done = await pledged;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory campaign gift reload refuses a different campaign', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getCampaign() {
        reads += 1;
        if (reads === 1) {
          return {campaign_id: 'campaign-aaaaaaaa', payments_processed: false, received_cents: 0, charged: false, status: 'ACTIVE', accepting_gifts: true};
        }
        return {campaign_id: 'campaign-other', payments_processed: false, received_cents: 0, charged: false, status: 'ACTIVE', accepting_gifts: true, received_basis: 'NO_PAYMENTS_PROCESSED'};
      },
      async createCampaignGift() {
        return {
          intent_id: 'intent-aaaaaaaa',
          charged: false,
          payment_attempted: false,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          accepting_gifts: true
        };
      },
      async listIntents() {
        return {items: [], faith_scope: 'CATHOLIC', charged: false};
      },
      async getIntent() {
        return {intent_id: 'intent-aaaaaaaa', charged: false, status: 'INTENT_RECORDED', visibility: 'NAMED', faith_scope: 'CATHOLIC', cadence: 'ONE_TIME', accepting_gifts: true};
      }
    }
  });
  await shell.openCampaign('campaign-aaaaaaaa');
  shell.setAmountText('25.00');
  const pledged = shell.submitCampaignGift();
  assert.equal(shell.getView().phase, 'loading');
  const done = await pledged;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged campaign/i);
  assert.equal(reads, 2);
});

test('Offertory campaign gift list refuses a different donor reference', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getCampaign() {
        return {
          campaign_id: 'campaign-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          payments_processed: false,
          received_cents: 0,
          charged: false,
          status: 'ACTIVE',
          accepting_gifts: true,
          received_basis: 'NO_PAYMENTS_PROCESSED'
        };
      },
      async createCampaignGift() {
        return {
          intent_id: 'intent-aaaaaaaa',
          campaign_id: 'campaign-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          donor_reference: 'ref-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          payment_attempted: false,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          accepting_gifts: true
        };
      },
      async listIntents() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            intent_id: 'intent-aaaaaaaa',
            campaign_id: 'campaign-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            donor_reference: 'ref-bbbbbbbb',
            amount_cents: 2500,
            charged: false,
            status: 'INTENT_RECORDED',
            visibility: 'NAMED',
            faith_scope: 'CATHOLIC',
            cadence: 'ONE_TIME',
            currency_code: 'USD',
            accepting_gifts: true
          }]
        };
      },
      async getIntent() {
        reads += 1;
        return {
          intent_id: 'intent-aaaaaaaa',
          campaign_id: 'campaign-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          donor_reference: 'ref-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          accepting_gifts: true
        };
      }
    }
  });
  await shell.openCampaign('campaign-aaaaaaaa');
  shell.setAmountText('25.00');
  const pledged = shell.submitCampaignGift();
  assert.equal(shell.getView().phase, 'loading');
  const done = await pledged;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory campaign gift reload refuses a different donor reference', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getCampaign() {
        return {
          campaign_id: 'campaign-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          payments_processed: false,
          received_cents: 0,
          charged: false,
          status: 'ACTIVE',
          accepting_gifts: true,
          received_basis: 'NO_PAYMENTS_PROCESSED'
        };
      },
      async createCampaignGift() {
        return {
          intent_id: 'intent-aaaaaaaa',
          campaign_id: 'campaign-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          donor_reference: 'ref-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          payment_attempted: false,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          accepting_gifts: true
        };
      },
      async listIntents() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            intent_id: 'intent-aaaaaaaa',
            campaign_id: 'campaign-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            charged: false,
            status: 'INTENT_RECORDED',
            visibility: 'NAMED',
            faith_scope: 'CATHOLIC',
            cadence: 'ONE_TIME',
            currency_code: 'USD',
            accepting_gifts: true
          }]
        };
      },
      async getIntent() {
        reads += 1;
        return {
          intent_id: 'intent-aaaaaaaa',
          campaign_id: 'campaign-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          donor_reference: 'ref-bbbbbbbb',
          amount_cents: 2500,
          charged: false,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          accepting_gifts: true
        };
      }
    }
  });
  await shell.openCampaign('campaign-aaaaaaaa');
  shell.setAmountText('25.00');
  const pledged = shell.submitCampaignGift();
  assert.equal(shell.getView().phase, 'loading');
  const done = await pledged;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory campaign gift list refuses a different donor', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getCampaign() {
        return {
          campaign_id: 'campaign-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          payments_processed: false,
          received_cents: 0,
          charged: false,
          status: 'ACTIVE',
          accepting_gifts: true,
          received_basis: 'NO_PAYMENTS_PROCESSED'
        };
      },
      async createCampaignGift() {
        return {
          intent_id: 'intent-aaaaaaaa',
          campaign_id: 'campaign-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          donor_reference: 'ref-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          payment_attempted: false,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          accepting_gifts: true
        };
      },
      async listIntents() {
        return {
          donor_subject: 'donor-aaaaaaaa',
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            intent_id: 'intent-aaaaaaaa',
            campaign_id: 'campaign-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            donor_subject: 'donor-bbbbbbbb',
            donor_reference: 'ref-aaaaaaaa',
            amount_cents: 2500,
            charged: false,
            status: 'INTENT_RECORDED',
            visibility: 'NAMED',
            faith_scope: 'CATHOLIC',
            cadence: 'ONE_TIME',
            currency_code: 'USD',
            accepting_gifts: true
          }]
        };
      },
      async getIntent() {
        reads += 1;
        return {
          intent_id: 'intent-aaaaaaaa',
          campaign_id: 'campaign-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          donor_reference: 'ref-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          accepting_gifts: true
        };
      }
    }
  });
  await shell.openCampaign('campaign-aaaaaaaa');
  shell.setAmountText('25.00');
  const pledged = shell.submitCampaignGift();
  assert.equal(shell.getView().phase, 'loading');
  const done = await pledged;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory campaign gift reload refuses a different donor', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getCampaign() {
        return {
          campaign_id: 'campaign-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          payments_processed: false,
          received_cents: 0,
          charged: false,
          status: 'ACTIVE',
          accepting_gifts: true,
          received_basis: 'NO_PAYMENTS_PROCESSED'
        };
      },
      async createCampaignGift() {
        return {
          intent_id: 'intent-aaaaaaaa',
          campaign_id: 'campaign-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          donor_reference: 'ref-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          payment_attempted: false,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          accepting_gifts: true
        };
      },
      async listIntents() {
        return {
          donor_subject: 'donor-aaaaaaaa',
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            intent_id: 'intent-aaaaaaaa',
            campaign_id: 'campaign-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            donor_reference: 'ref-aaaaaaaa',
            amount_cents: 2500,
            charged: false,
            status: 'INTENT_RECORDED',
            visibility: 'NAMED',
            faith_scope: 'CATHOLIC',
            cadence: 'ONE_TIME',
            currency_code: 'USD',
            accepting_gifts: true
          }]
        };
      },
      async getIntent() {
        reads += 1;
        return {
          intent_id: 'intent-aaaaaaaa',
          campaign_id: 'campaign-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          donor_subject: 'donor-bbbbbbbb',
          donor_reference: 'ref-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          accepting_gifts: true
        };
      }
    }
  });
  await shell.openCampaign('campaign-aaaaaaaa');
  shell.setAmountText('25.00');
  const pledged = shell.submitCampaignGift();
  assert.equal(shell.getView().phase, 'loading');
  const done = await pledged;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory campaign gift list refuses a different content hash', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getCampaign() {
        return {
          campaign_id: 'campaign-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          payments_processed: false,
          received_cents: 0,
          charged: false,
          status: 'ACTIVE',
          accepting_gifts: true,
          received_basis: 'NO_PAYMENTS_PROCESSED'
        };
      },
      async createCampaignGift() {
        return {
          intent_id: 'intent-aaaaaaaa',
          campaign_id: 'campaign-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          donor_reference: 'ref-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          payment_attempted: false,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          accepting_gifts: true
        };
      },
      async listIntents() {
        return {
          donor_subject: 'donor-aaaaaaaa',
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            intent_id: 'intent-aaaaaaaa',
            campaign_id: 'campaign-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            donor_reference: 'ref-aaaaaaaa',
            content_hash: 'hash-bbbbbbbb',
            amount_cents: 2500,
            charged: false,
            status: 'INTENT_RECORDED',
            visibility: 'NAMED',
            faith_scope: 'CATHOLIC',
            cadence: 'ONE_TIME',
            currency_code: 'USD',
            accepting_gifts: true
          }]
        };
      },
      async getIntent() {
        reads += 1;
        return {
          intent_id: 'intent-aaaaaaaa',
          campaign_id: 'campaign-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          donor_reference: 'ref-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          accepting_gifts: true
        };
      }
    }
  });
  await shell.openCampaign('campaign-aaaaaaaa');
  shell.setAmountText('25.00');
  const pledged = shell.submitCampaignGift();
  assert.equal(shell.getView().phase, 'loading');
  const done = await pledged;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory campaign gift reload refuses a different content hash', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getCampaign() {
        return {
          campaign_id: 'campaign-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          payments_processed: false,
          received_cents: 0,
          charged: false,
          status: 'ACTIVE',
          accepting_gifts: true,
          received_basis: 'NO_PAYMENTS_PROCESSED'
        };
      },
      async createCampaignGift() {
        return {
          intent_id: 'intent-aaaaaaaa',
          campaign_id: 'campaign-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          donor_reference: 'ref-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          payment_attempted: false,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          accepting_gifts: true
        };
      },
      async listIntents() {
        return {
          donor_subject: 'donor-aaaaaaaa',
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            intent_id: 'intent-aaaaaaaa',
            campaign_id: 'campaign-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            donor_reference: 'ref-aaaaaaaa',
            amount_cents: 2500,
            charged: false,
            status: 'INTENT_RECORDED',
            visibility: 'NAMED',
            faith_scope: 'CATHOLIC',
            cadence: 'ONE_TIME',
            currency_code: 'USD',
            accepting_gifts: true
          }]
        };
      },
      async getIntent() {
        reads += 1;
        return {
          intent_id: 'intent-aaaaaaaa',
          campaign_id: 'campaign-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          donor_reference: 'ref-aaaaaaaa',
          content_hash: 'hash-bbbbbbbb',
          amount_cents: 2500,
          charged: false,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          accepting_gifts: true
        };
      }
    }
  });
  await shell.openCampaign('campaign-aaaaaaaa');
  shell.setAmountText('25.00');
  const pledged = shell.submitCampaignGift();
  assert.equal(shell.getView().phase, 'loading');
  const done = await pledged;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory campaign gift reload refuses a closed campaign', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getCampaign() {
        reads += 1;
        if (reads === 1) {
          return {campaign_id: 'campaign-aaaaaaaa', payments_processed: false, received_cents: 0, charged: false, status: 'ACTIVE', accepting_gifts: true};
        }
        return {campaign_id: 'campaign-aaaaaaaa', payments_processed: false, received_cents: 0, charged: false, status: 'CLOSED', accepting_gifts: false};
      },
      async createCampaignGift() {
        return {
          intent_id: 'intent-aaaaaaaa',
          charged: false,
          payment_attempted: false,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          accepting_gifts: true
        };
      },
      async listIntents() {
        return {items: [], faith_scope: 'CATHOLIC', charged: false};
      },
      async getIntent() {
        return {intent_id: 'intent-aaaaaaaa', charged: false, status: 'INTENT_RECORDED', visibility: 'NAMED', faith_scope: 'CATHOLIC', cadence: 'ONE_TIME', accepting_gifts: true};
      }
    }
  });
  await shell.openCampaign('campaign-aaaaaaaa');
  shell.setAmountText('25.00');
  const pledged = shell.submitCampaignGift();
  assert.equal(shell.getView().phase, 'loading');
  const done = await pledged;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged campaign/i);
  assert.equal(reads, 2);
});

test('Offertory pledge, saved parish, and budget saves show loading then error', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const intentPending = deferred();
  const pledgeShell = createOffertoryShell({
    session,
    client: {
      async getCampaign() {
        return {campaign_id: 'campaign-aaaaaaaa', payments_processed: false, received_cents: 0, charged: false, status: 'OPEN'};
      },
      async createCampaignGift() { return {intent_id: 'intent-aaaaaaaa', charged: false}; },
      async listIntents() { return {items: []}; },
      async getIntent() { return intentPending.promise; }
    }
  });
  await pledgeShell.openCampaign('campaign-aaaaaaaa');
  pledgeShell.setAmountText('25.00');
  const pledged = pledgeShell.submitCampaignGift();
  assert.equal(pledgeShell.getView().phase, 'loading');
  intentPending.resolve({intent_id: 'intent-aaaaaaaa', charged: true});
  const pledgeDone = await pledged;
  assert.equal(pledgeDone.phase, 'error');
  assert.match(pledgeDone.error, /charged or emailed/i);

  const savedPending = deferred();
  const parishShell = createOffertoryShell({
    session,
    client: {
      async getParish() { return {parish_id: 'parish-aaaaaaaa', public_slug: 'local-sandbox', giving_eligible: false}; },
      async saveParish() { return {parish_id: 'parish-aaaaaaaa'}; },
      async setHomeParish() { return {home_parish_id: 'parish-aaaaaaaa'}; },
      async getHomeParish() {
        return {home_parish_id: 'parish-aaaaaaaa', privacy_visibility: 'PRIVATE', grants_staff_access: false, canonical_registration: false};
      },
      async listSavedParishes() { return {items: []}; },
      async getSavedParish() { return savedPending.promise; }
    }
  });
  await parishShell.openParish('local-sandbox');
  const savedParish = parishShell.saveCurrentParish();
  assert.equal(parishShell.getView().phase, 'loading');
  savedPending.resolve({parish_id: 'parish-aaaaaaaa', grants_staff_access: false, canonical_registration: true});
  const savedDone = await savedParish;
  assert.equal(savedDone.phase, 'error');
  assert.match(savedDone.error, /canonical registration/i);

  const budgetPending = deferred();
  const budgetShell = createOffertoryShell({
    session,
    client: {
      async getBudget() { return {budget_id: 'budget-aaaaaaaa', version: 1, charged: false, empty: false}; },
      async setBudget() { return {budget_id: 'budget-aaaaaaaa', charged: false}; },
      async getBudgetRecord() { return budgetPending.promise; }
    }
  });
  budgetShell.setBudgetText('1000.00');
  const budgeted = budgetShell.saveBudget();
  assert.equal(budgetShell.getView().phase, 'loading');
  budgetPending.resolve({budget_id: 'budget-aaaaaaaa', charged: true});
  const budgetDone = await budgeted;
  assert.equal(budgetDone.phase, 'error');
  assert.match(budgetDone.error, /charged/i);

  const recordPending = deferred();
  const recordShell = createOffertoryShell({
    session,
    client: {
      async getBudgetRecord() { return recordPending.promise; }
    }
  });
  const record = recordShell.openBudgetRecord('budget-aaaaaaaa');
  assert.equal(recordShell.getView().phase, 'loading');
  assert.equal(recordShell.getView().route, 'budget-record');
  recordPending.resolve({budget_id: 'budget-aaaaaaaa', charged: true});
  const recordDone = await record;
  assert.equal(recordDone.phase, 'error');
  assert.match(recordDone.error, /charged/i);

  const parishInspectPending = deferred();
  const parishInspectShell = createOffertoryShell({
    session,
    client: {
      async getSavedParish() { return parishInspectPending.promise; }
    }
  });
  const parishInspect = parishInspectShell.openSavedParish('parish-aaaaaaaa');
  assert.equal(parishInspectShell.getView().phase, 'loading');
  assert.equal(parishInspectShell.getView().route, 'saved-parish');
  parishInspectPending.resolve({parish_id: 'parish-aaaaaaaa', grants_staff_access: true, canonical_registration: false});
  const parishInspectDone = await parishInspect;
  assert.equal(parishInspectDone.phase, 'error');
  assert.match(parishInspectDone.error, /canonical registration/i);

  const travelPending = deferred();
  const travelShell = createOffertoryShell({
    session,
    client: {
      async getParish() {
        return {parish_id: 'parish-aaaaaaaa', public_slug: 'local-sandbox', giving_eligible: false};
      },
      async saveParish() { return {parish_id: 'parish-aaaaaaaa'}; },
      async listSavedParishes() { return {items: []}; },
      async getSavedParish() { return travelPending.promise; }
    }
  });
  await travelShell.openParish('local-sandbox');
  const travelSaved = travelShell.saveTravelParish();
  assert.equal(travelShell.getView().phase, 'loading');
  assert.equal(travelShell.getView().route, 'saved-parish');
  travelPending.resolve({parish_id: 'parish-aaaaaaaa', grants_staff_access: true, canonical_registration: false, charged: false});
  const travelDone = await travelSaved;
  assert.equal(travelDone.phase, 'error');
  assert.match(travelDone.error, /canonical registration/i);
});

test('Offertory travel parish save refuses a different parish', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getParish() {
        return {parish_id: 'parish-aaaaaaaa', public_slug: 'local-sandbox', giving_eligible: false};
      },
      async saveParish() {
        return {parish_id: 'parish-other', saved: true, grants_staff_access: false, canonical_registration: false};
      },
      async listSavedParishes() {
        reads += 1;
        return {items: [], faith_scope: 'CATHOLIC'};
      },
      async getSavedParish() {
        reads += 1;
        return {parish_id: 'parish-aaaaaaaa', grants_staff_access: false, canonical_registration: false};
      }
    }
  });
  await shell.openParish('local-sandbox');
  const saved = shell.saveTravelParish();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /canonical registration/i);
  assert.equal(reads, 0);
});

test('Offertory travel parish reload refuses a different parish', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getParish() {
        return {parish_id: 'parish-aaaaaaaa', public_slug: 'local-sandbox', giving_eligible: false};
      },
      async saveParish() {
        return {parish_id: 'parish-aaaaaaaa', saved: true, grants_staff_access: false, canonical_registration: false};
      },
      async listSavedParishes() {
        return {items: [{parish_id: 'parish-aaaaaaaa'}], faith_scope: 'CATHOLIC', grants_staff_access: false, canonical_registration: false};
      },
      async getSavedParish() {
        reads += 1;
        return {parish_id: 'parish-other', grants_staff_access: false, canonical_registration: false, charged: false};
      }
    }
  });
  await shell.openParish('local-sandbox');
  const saved = shell.saveTravelParish();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /canonical registration/i);
  assert.equal(reads, 1);
});

test('Offertory home parish save refuses a different parish', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let homeWrites = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getParish() {
        return {parish_id: 'parish-aaaaaaaa', public_slug: 'local-sandbox', giving_eligible: false};
      },
      async saveParish() {
        return {parish_id: 'parish-other', saved: true, canonical_registration: false, grants_staff_access: false, charged: false, live_email: false};
      },
      async setHomeParish() {
        homeWrites += 1;
        return {home_parish_id: 'parish-aaaaaaaa', privacy_visibility: 'PRIVATE', canonical_registration: false, grants_staff_access: false};
      }
    }
  });
  await shell.openParish('local-sandbox');
  const saved = shell.saveCurrentParish();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /canonical registration/i);
  assert.equal(homeWrites, 0);
});

test('Offertory home parish reload refuses a different home parish', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getParish() {
        return {parish_id: 'parish-aaaaaaaa', public_slug: 'local-sandbox', giving_eligible: false};
      },
      async saveParish() {
        return {parish_id: 'parish-aaaaaaaa', saved: true, canonical_registration: false, grants_staff_access: false, charged: false, live_email: false};
      },
      async setHomeParish() {
        return {home_parish_id: 'parish-aaaaaaaa', privacy_visibility: 'PRIVATE', canonical_registration: false, grants_staff_access: false, charged: false, live_email: false};
      },
      async getHomeParish() {
        return {home_parish_id: 'parish-other', privacy_visibility: 'PRIVATE', canonical_registration: false, grants_staff_access: false, charged: false, live_email: false};
      },
      async listSavedParishes() {
        reads += 1;
        return {items: [], grants_staff_access: false, canonical_registration: false, charged: false, live_email: false, faith_scope: 'CATHOLIC'};
      },
      async getSavedParish() {
        reads += 1;
        return {parish_id: 'parish-aaaaaaaa', canonical_registration: false, grants_staff_access: false, charged: false, live_email: false};
      }
    }
  });
  await shell.openParish('local-sandbox');
  const saved = shell.saveCurrentParish();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /canonical registration/i);
  assert.equal(reads, 0);
});

test('Offertory home parish reload refuses a different parish', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getParish() {
        return {parish_id: 'parish-aaaaaaaa', public_slug: 'local-sandbox', giving_eligible: false};
      },
      async saveParish() {
        return {parish_id: 'parish-aaaaaaaa', saved: true, canonical_registration: false, grants_staff_access: false, charged: false, live_email: false};
      },
      async setHomeParish() {
        return {home_parish_id: 'parish-aaaaaaaa', privacy_visibility: 'PRIVATE', canonical_registration: false, grants_staff_access: false, charged: false, live_email: false};
      },
      async getHomeParish() {
        return {home_parish_id: 'parish-aaaaaaaa', privacy_visibility: 'PRIVATE', canonical_registration: false, grants_staff_access: false, charged: false, live_email: false};
      },
      async listSavedParishes() {
        return {items: [{parish_id: 'parish-aaaaaaaa'}], grants_staff_access: false, canonical_registration: false, charged: false, live_email: false, faith_scope: 'CATHOLIC'};
      },
      async getSavedParish() {
        reads += 1;
        return {parish_id: 'parish-other', canonical_registration: false, grants_staff_access: false, charged: false, live_email: false};
      }
    }
  });
  await shell.openParish('local-sandbox');
  const saved = shell.saveCurrentParish();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /canonical registration/i);
  assert.equal(reads, 1);
});

test('Offertory travel parish save refuses a list outside the Catholic scope', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getParish() {
        return {parish_id: 'parish-aaaaaaaa', public_slug: 'local-sandbox', giving_eligible: false};
      },
      async saveParish() {
        return {parish_id: 'parish-aaaaaaaa', saved: true, grants_staff_access: false, canonical_registration: false};
      },
      async listSavedParishes() {
        return {items: [], faith_scope: 'OTHER', grants_staff_access: false};
      },
      async getSavedParish() {
        reads += 1;
        return {parish_id: 'parish-aaaaaaaa', grants_staff_access: false, canonical_registration: false};
      }
    }
  });
  await shell.openParish('local-sandbox');
  const saved = shell.saveTravelParish();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /canonical registration/i);
  assert.equal(reads, 0);
});

test('Offertory travel parish save refuses a parish that did not stick', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getParish() {
        return {parish_id: 'parish-aaaaaaaa', public_slug: 'local-sandbox', giving_eligible: false};
      },
      async saveParish() {
        return {parish_id: 'parish-aaaaaaaa', saved: false, grants_staff_access: false, canonical_registration: false};
      },
      async listSavedParishes() {
        reads += 1;
        return {items: [], faith_scope: 'CATHOLIC'};
      },
      async getSavedParish() {
        reads += 1;
        return {parish_id: 'parish-aaaaaaaa'};
      }
    }
  });
  await shell.openParish('local-sandbox');
  const saved = shell.saveTravelParish();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /canonical registration/i);
  assert.equal(reads, 0);
});

test('Offertory home parish save refuses staff access on the saved list', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getParish() {
        return {parish_id: 'parish-aaaaaaaa', public_slug: 'local-sandbox-parish', giving_eligible: false};
      },
      async saveParish() {
        return {parish_id: 'parish-aaaaaaaa', canonical_registration: false, grants_staff_access: false, charged: false, live_email: false};
      },
      async setHomeParish() {
        return {home_parish_id: 'parish-aaaaaaaa', privacy_visibility: 'PRIVATE', canonical_registration: false, grants_staff_access: false, charged: false, live_email: false};
      },
      async getHomeParish() {
        return {home_parish_id: 'parish-aaaaaaaa', privacy_visibility: 'PRIVATE', canonical_registration: false, grants_staff_access: false, charged: false, live_email: false};
      },
      async listSavedParishes() {
        return {items: [], grants_staff_access: true, canonical_registration: false, charged: false, live_email: false};
      },
      async getSavedParish() {
        reads += 1;
        return {parish_id: 'parish-aaaaaaaa', canonical_registration: false, grants_staff_access: false, charged: false, live_email: false};
      }
    }
  });
  await shell.openParish('local-sandbox-parish');
  const saved = shell.saveCurrentParish();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /canonical registration/i);
  assert.equal(reads, 0);
});

test('Offertory daily set-aside refuses a different amount', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async saveDailySetAside() {
        return {
          budget_id: 'budget-aaaaaaaa',
          daily_set_aside_cents: 100,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          money_held: false
        };
      },
      async getBudgetRecord() {
        reads += 1;
        return {
          budget_id: 'budget-aaaaaaaa',
          daily_set_aside_cents: 500,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      }
    }
  });
  shell.setSetAsideText('5.00');
  const saved = shell.saveDailySetAside();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged budget/i);
  assert.equal(reads, 0);
});

test('Offertory daily set-aside reload refuses a different amount', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async saveDailySetAside() {
        return {
          budget_id: 'budget-aaaaaaaa',
          daily_set_aside_cents: 500,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          money_held: false
        };
      },
      async getBudgetRecord() {
        reads += 1;
        return {
          budget_id: 'budget-aaaaaaaa',
          daily_set_aside_cents: 100,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      }
    }
  });
  shell.setSetAsideText('5.00');
  const saved = shell.saveDailySetAside();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged budget/i);
  assert.equal(reads, 1);
});

test('Offertory daily set-aside reload refuses a different budget', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async saveDailySetAside() {
        return {
          budget_id: 'budget-aaaaaaaa',
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          money_held: false
        };
      },
      async getBudgetRecord() {
        reads += 1;
        return {
          budget_id: 'budget-other',
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      }
    }
  });
  const saved = shell.saveDailySetAside();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged budget/i);
  assert.equal(reads, 1);
});

test('Offertory daily set-aside reload refuses a different donor', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async saveDailySetAside() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          daily_set_aside_cents: 500,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          money_held: false
        };
      },
      async getBudgetRecord() {
        reads += 1;
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-bbbbbbbb',
          daily_set_aside_cents: 500,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      }
    }
  });
  shell.setSetAsideText('5.00');
  const saved = shell.saveDailySetAside();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged budget/i);
  assert.equal(reads, 1);
});

test('Offertory daily set-aside reload refuses a different version', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async saveDailySetAside() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          money_held: false
        };
      },
      async getBudgetRecord() {
        reads += 1;
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 2,
          daily_set_aside_cents: 500,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      }
    }
  });
  shell.setSetAsideText('5.00');
  const saved = shell.saveDailySetAside();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged budget/i);
  assert.equal(reads, 1);
});

test('Offertory daily set-aside reload refuses a different recurring total', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async saveDailySetAside() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          money_held: false
        };
      },
      async getBudgetRecord() {
        reads += 1;
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 100,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      }
    }
  });
  shell.setSetAsideText('5.00');
  const saved = shell.saveDailySetAside();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged budget/i);
  assert.equal(reads, 1);
});

test('Offertory daily set-aside reload refuses a different active plan count', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async saveDailySetAside() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          money_held: false
        };
      },
      async getBudgetRecord() {
        reads += 1;
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 2,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      }
    }
  });
  shell.setSetAsideText('5.00');
  const saved = shell.saveDailySetAside();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged budget/i);
  assert.equal(reads, 1);
});

test('Offertory daily set-aside reload refuses a different one-time pledge', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async saveDailySetAside() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          money_held: false
        };
      },
      async getBudgetRecord() {
        reads += 1;
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 100,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      }
    }
  });
  shell.setSetAsideText('5.00');
  const saved = shell.saveDailySetAside();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged budget/i);
  assert.equal(reads, 1);
});

test('Offertory daily set-aside reload refuses a different one-time intent count', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async saveDailySetAside() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          one_time_intent_count: 1,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          money_held: false
        };
      },
      async getBudgetRecord() {
        reads += 1;
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          one_time_intent_count: 2,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      }
    }
  });
  shell.setSetAsideText('5.00');
  const saved = shell.saveDailySetAside();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged budget/i);
  assert.equal(reads, 1);
});

test('Offertory daily set-aside reload refuses a different planned total', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async saveDailySetAside() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          one_time_intent_count: 1,
          planned_total_cents: 4900,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          money_held: false
        };
      },
      async getBudgetRecord() {
        reads += 1;
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          one_time_intent_count: 1,
          planned_total_cents: 2400,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      }
    }
  });
  shell.setSetAsideText('5.00');
  const saved = shell.saveDailySetAside();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged budget/i);
  assert.equal(reads, 1);
});

test('Offertory daily set-aside reload refuses a different remaining amount', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async saveDailySetAside() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          one_time_intent_count: 1,
          planned_total_cents: 4900,
          remaining_cents: -2400,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          money_held: false
        };
      },
      async getBudgetRecord() {
        reads += 1;
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          one_time_intent_count: 1,
          planned_total_cents: 4900,
          remaining_cents: 100,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      }
    }
  });
  shell.setSetAsideText('5.00');
  const saved = shell.saveDailySetAside();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged budget/i);
  assert.equal(reads, 1);
});

test('Offertory daily set-aside reload refuses a different over-budget flag', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async saveDailySetAside() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          one_time_intent_count: 1,
          planned_total_cents: 4900,
          remaining_cents: -2400,
          over_budget: true,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          money_held: false
        };
      },
      async getBudgetRecord() {
        reads += 1;
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          one_time_intent_count: 1,
          planned_total_cents: 4900,
          remaining_cents: -2400,
          over_budget: false,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      }
    }
  });
  shell.setSetAsideText('5.00');
  const saved = shell.saveDailySetAside();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged budget/i);
  assert.equal(reads, 1);
});

test('Offertory daily set-aside reload refuses a different planned percent', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async saveDailySetAside() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          one_time_intent_count: 1,
          planned_total_cents: 4900,
          remaining_cents: -2400,
          over_budget: true,
          percent_planned: 196,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          money_held: false
        };
      },
      async getBudgetRecord() {
        reads += 1;
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          one_time_intent_count: 1,
          planned_total_cents: 4900,
          remaining_cents: -2400,
          over_budget: true,
          percent_planned: 50,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      }
    }
  });
  shell.setSetAsideText('5.00');
  const saved = shell.saveDailySetAside();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged budget/i);
  assert.equal(reads, 1);
});

test('Offertory daily set-aside reload refuses a different annual amount', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async saveDailySetAside() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          one_time_intent_count: 1,
          planned_total_cents: 4900,
          remaining_cents: -2400,
          over_budget: true,
          percent_planned: 196,
          annual_budget_cents: 2500,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          money_held: false
        };
      },
      async getBudgetRecord() {
        reads += 1;
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          one_time_intent_count: 1,
          planned_total_cents: 4900,
          remaining_cents: -2400,
          over_budget: true,
          percent_planned: 196,
          annual_budget_cents: 1000,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      }
    }
  });
  shell.setSetAsideText('5.00');
  const saved = shell.saveDailySetAside();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged budget/i);
  assert.equal(reads, 1);
});

test('Offertory budget save refuses a non-dollar budget', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getBudget() {
        reads += 1;
        return {charged: false, settled_cents: 0, budget_year: 2026, currency_code: 'USD', faith_scope: 'CATHOLIC'};
      },
      async setBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'EUR',
          faith_scope: 'CATHOLIC',
          money_held: false
        };
      },
      async getBudgetRecord() {
        reads += 1;
        return {budget_id: 'budget-aaaaaaaa', charged: false, settled_cents: 0, budget_year: 2026, annual_budget_cents: 2500};
      }
    }
  });
  shell.setBudgetText('25.00');
  const saved = shell.saveBudget();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged budget/i);
  assert.equal(reads, 1);
});

test('Offertory budget reload refuses a different budget', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getBudget(year) {
        if (year === 2026 && reads === 0) {
          reads += 1;
          return {charged: false, settled_cents: 0, budget_year: 2026, currency_code: 'USD', faith_scope: 'CATHOLIC'};
        }
        reads += 1;
        return {
          budget_id: 'budget-other',
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      },
      async setBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC'
        };
      },
      async getBudgetRecord() {
        reads += 1;
        return {budget_id: 'budget-aaaaaaaa', charged: false, settled_cents: 0, budget_year: 2026, annual_budget_cents: 2500};
      }
    }
  });
  shell.setBudgetText('25.00');
  const saved = shell.saveBudget();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged budget/i);
  assert.equal(reads, 2);
});

test('Offertory budget record refuses a different budget', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      },
      async setBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC'
        };
      },
      async getBudgetRecord() {
        reads += 1;
        return {
          budget_id: 'budget-other',
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      }
    }
  });
  shell.setBudgetText('25.00');
  const saved = shell.saveBudget();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged budget/i);
  assert.equal(reads, 1);
});

test('Offertory budget read refuses a different donor subject', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-bbbbbbbb',
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      },
      async setBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC'
        };
      },
      async getBudgetRecord() {
        reads += 1;
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      }
    }
  });
  shell.setBudgetText('25.00');
  const saved = shell.saveBudget();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged budget/i);
  assert.equal(reads, 0);
});

test('Offertory budget record refuses a different donor subject', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      },
      async setBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC'
        };
      },
      async getBudgetRecord() {
        reads += 1;
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-bbbbbbbb',
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      }
    }
  });
  shell.setBudgetText('25.00');
  const saved = shell.saveBudget();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged budget/i);
  assert.equal(reads, 1);
});

test('Offertory budget read refuses a different version', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 2,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      },
      async setBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC'
        };
      },
      async getBudgetRecord() {
        reads += 1;
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      }
    }
  });
  shell.setBudgetText('25.00');
  const saved = shell.saveBudget();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged budget/i);
  assert.equal(reads, 0);
});

test('Offertory budget record refuses a different version', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      },
      async setBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC'
        };
      },
      async getBudgetRecord() {
        reads += 1;
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 2,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      }
    }
  });
  shell.setBudgetText('25.00');
  const saved = shell.saveBudget();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged budget/i);
  assert.equal(reads, 1);
});

test('Offertory budget read refuses a different daily set-aside', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 100,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      },
      async setBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC'
        };
      },
      async getBudgetRecord() {
        reads += 1;
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      }
    }
  });
  shell.setBudgetText('25.00');
  const saved = shell.saveBudget();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged budget/i);
  assert.equal(reads, 0);
});

test('Offertory budget record refuses a different daily set-aside', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      },
      async setBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC'
        };
      },
      async getBudgetRecord() {
        reads += 1;
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 100,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      }
    }
  });
  shell.setBudgetText('25.00');
  const saved = shell.saveBudget();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged budget/i);
  assert.equal(reads, 1);
});

test('Offertory budget read refuses a different recurring total', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 1200,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      },
      async setBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC'
        };
      },
      async getBudgetRecord() {
        reads += 1;
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      }
    }
  });
  shell.setBudgetText('25.00');
  const saved = shell.saveBudget();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged budget/i);
  assert.equal(reads, 0);
});

test('Offertory budget record refuses a different recurring total', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      },
      async setBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC'
        };
      },
      async getBudgetRecord() {
        reads += 1;
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 1200,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      }
    }
  });
  shell.setBudgetText('25.00');
  const saved = shell.saveBudget();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged budget/i);
  assert.equal(reads, 1);
});

test('Offertory budget read refuses a different active plan count', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 2,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      },
      async setBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC'
        };
      },
      async getBudgetRecord() {
        reads += 1;
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      }
    }
  });
  shell.setBudgetText('25.00');
  const saved = shell.saveBudget();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged budget/i);
  assert.equal(reads, 0);
});

test('Offertory budget record refuses a different active plan count', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      },
      async setBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC'
        };
      },
      async getBudgetRecord() {
        reads += 1;
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 2,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      }
    }
  });
  shell.setBudgetText('25.00');
  const saved = shell.saveBudget();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged budget/i);
  assert.equal(reads, 1);
});

test('Offertory budget read refuses a different one-time pledge', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 1000,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      },
      async setBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC'
        };
      },
      async getBudgetRecord() {
        reads += 1;
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      }
    }
  });
  shell.setBudgetText('25.00');
  const saved = shell.saveBudget();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged budget/i);
  assert.equal(reads, 0);
});

test('Offertory budget record refuses a different one-time pledge', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      },
      async setBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC'
        };
      },
      async getBudgetRecord() {
        reads += 1;
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 1000,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      }
    }
  });
  shell.setBudgetText('25.00');
  const saved = shell.saveBudget();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged budget/i);
  assert.equal(reads, 1);
});

test('Offertory budget read refuses a different one-time intent count', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          one_time_intent_count: 3,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      },
      async setBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          one_time_intent_count: 1,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC'
        };
      },
      async getBudgetRecord() {
        reads += 1;
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          one_time_intent_count: 1,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      }
    }
  });
  shell.setBudgetText('25.00');
  const saved = shell.saveBudget();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged budget/i);
  assert.equal(reads, 0);
});

test('Offertory budget record refuses a different one-time intent count', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          one_time_intent_count: 1,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      },
      async setBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          one_time_intent_count: 1,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC'
        };
      },
      async getBudgetRecord() {
        reads += 1;
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          one_time_intent_count: 3,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      }
    }
  });
  shell.setBudgetText('25.00');
  const saved = shell.saveBudget();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged budget/i);
  assert.equal(reads, 1);
});

test('Offertory budget read refuses a different planned total', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          one_time_intent_count: 1,
          planned_total_cents: 2400,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      },
      async setBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          one_time_intent_count: 1,
          planned_total_cents: 4900,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC'
        };
      },
      async getBudgetRecord() {
        reads += 1;
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          one_time_intent_count: 1,
          planned_total_cents: 4900,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      }
    }
  });
  shell.setBudgetText('25.00');
  const saved = shell.saveBudget();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged budget/i);
  assert.equal(reads, 0);
});

test('Offertory budget record refuses a different planned total', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          one_time_intent_count: 1,
          planned_total_cents: 4900,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      },
      async setBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          one_time_intent_count: 1,
          planned_total_cents: 4900,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC'
        };
      },
      async getBudgetRecord() {
        reads += 1;
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          one_time_intent_count: 1,
          planned_total_cents: 2400,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      }
    }
  });
  shell.setBudgetText('25.00');
  const saved = shell.saveBudget();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged budget/i);
  assert.equal(reads, 1);
});

test('Offertory budget read refuses a different remaining amount', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          one_time_intent_count: 1,
          planned_total_cents: 4900,
          remaining_cents: 100,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      },
      async setBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          one_time_intent_count: 1,
          planned_total_cents: 4900,
          remaining_cents: -2400,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC'
        };
      },
      async getBudgetRecord() {
        reads += 1;
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          one_time_intent_count: 1,
          planned_total_cents: 4900,
          remaining_cents: -2400,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      }
    }
  });
  shell.setBudgetText('25.00');
  const saved = shell.saveBudget();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged budget/i);
  assert.equal(reads, 0);
});

test('Offertory budget record refuses a different remaining amount', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          one_time_intent_count: 1,
          planned_total_cents: 4900,
          remaining_cents: -2400,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      },
      async setBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          one_time_intent_count: 1,
          planned_total_cents: 4900,
          remaining_cents: -2400,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC'
        };
      },
      async getBudgetRecord() {
        reads += 1;
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          one_time_intent_count: 1,
          planned_total_cents: 4900,
          remaining_cents: 100,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      }
    }
  });
  shell.setBudgetText('25.00');
  const saved = shell.saveBudget();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged budget/i);
  assert.equal(reads, 1);
});

test('Offertory budget read refuses a different over-budget flag', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          one_time_intent_count: 1,
          planned_total_cents: 4900,
          remaining_cents: -2400,
          over_budget: false,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      },
      async setBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          one_time_intent_count: 1,
          planned_total_cents: 4900,
          remaining_cents: -2400,
          over_budget: true,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC'
        };
      },
      async getBudgetRecord() {
        reads += 1;
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          one_time_intent_count: 1,
          planned_total_cents: 4900,
          remaining_cents: -2400,
          over_budget: true,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      }
    }
  });
  shell.setBudgetText('25.00');
  const saved = shell.saveBudget();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged budget/i);
  assert.equal(reads, 0);
});

test('Offertory budget record refuses a different over-budget flag', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          one_time_intent_count: 1,
          planned_total_cents: 4900,
          remaining_cents: -2400,
          over_budget: true,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      },
      async setBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          one_time_intent_count: 1,
          planned_total_cents: 4900,
          remaining_cents: -2400,
          over_budget: true,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC'
        };
      },
      async getBudgetRecord() {
        reads += 1;
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          one_time_intent_count: 1,
          planned_total_cents: 4900,
          remaining_cents: -2400,
          over_budget: false,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      }
    }
  });
  shell.setBudgetText('25.00');
  const saved = shell.saveBudget();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged budget/i);
  assert.equal(reads, 1);
});

test('Offertory budget read refuses a different planned percent', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          one_time_intent_count: 1,
          planned_total_cents: 4900,
          remaining_cents: -2400,
          over_budget: true,
          percent_planned: 50,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      },
      async setBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          one_time_intent_count: 1,
          planned_total_cents: 4900,
          remaining_cents: -2400,
          over_budget: true,
          percent_planned: 196,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC'
        };
      },
      async getBudgetRecord() {
        reads += 1;
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          one_time_intent_count: 1,
          planned_total_cents: 4900,
          remaining_cents: -2400,
          over_budget: true,
          percent_planned: 196,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      }
    }
  });
  shell.setBudgetText('25.00');
  const saved = shell.saveBudget();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged budget/i);
  assert.equal(reads, 0);
});

test('Offertory budget record refuses a different planned percent', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          one_time_intent_count: 1,
          planned_total_cents: 4900,
          remaining_cents: -2400,
          over_budget: true,
          percent_planned: 196,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      },
      async setBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          one_time_intent_count: 1,
          planned_total_cents: 4900,
          remaining_cents: -2400,
          over_budget: true,
          percent_planned: 196,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC'
        };
      },
      async getBudgetRecord() {
        reads += 1;
        return {
          budget_id: 'budget-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          version: 1,
          daily_set_aside_cents: 500,
          recurring_annualized_cents: 2400,
          recurring_active_plan_count: 1,
          one_time_pledged_cents: 2500,
          one_time_intent_count: 1,
          planned_total_cents: 4900,
          remaining_cents: -2400,
          over_budget: true,
          percent_planned: 50,
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      }
    }
  });
  shell.setBudgetText('25.00');
  const saved = shell.saveBudget();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged budget/i);
  assert.equal(reads, 1);
});

test('Offertory budget reload refuses a different year', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getBudget(year) {
        if (year === 2026 && reads === 0) {
          reads += 1;
          return {charged: false, settled_cents: 0, budget_year: 2026, currency_code: 'USD', faith_scope: 'CATHOLIC'};
        }
        reads += 1;
        return {
          budget_id: 'budget-aaaaaaaa',
          charged: false,
          settled_cents: 0,
          budget_year: 2025,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      },
      async setBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC'
        };
      },
      async getBudgetRecord() {
        reads += 1;
        return {budget_id: 'budget-aaaaaaaa', charged: false, settled_cents: 0, budget_year: 2026, annual_budget_cents: 2500};
      }
    }
  });
  shell.setBudgetText('25.00');
  const saved = shell.saveBudget();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged budget/i);
  assert.equal(reads, 2);
});

test('Offertory budget record refuses a payment basis', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
        };
      },
      async setBudget() {
        return {
          budget_id: 'budget-aaaaaaaa',
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC'
        };
      },
      async getBudgetRecord() {
        reads += 1;
        return {
          budget_id: 'budget-aaaaaaaa',
          charged: false,
          settled_cents: 0,
          budget_year: 2026,
          annual_budget_cents: 2500,
          currency_code: 'USD',
          faith_scope: 'CATHOLIC',
          basis: 'PAYMENTS_PROCESSED'
        };
      }
    }
  });
  shell.setBudgetText('25.00');
  const saved = shell.saveBudget();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged budget/i);
  assert.equal(reads, 1);
});

test('Offertory budget save refuses a charged budget read', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let writes = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getBudget() {
        return {budget_id: 'budget-aaaaaaaa', version: 1, charged: true, live_email: false, payment_attempted: false};
      },
      async setBudget() {
        writes += 1;
        return {budget_id: 'budget-aaaaaaaa', charged: false, live_email: false};
      }
    }
  });
  shell.setBudgetText('25.00');
  const saved = shell.saveBudget();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(writes, 0);
});

test('Offertory plan save refuses a non-Catholic scope', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          status: 'ACTIVE',
          faith_scope: 'OTHER',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        reads += 1;
        return {items: [], faith_scope: 'CATHOLIC', charged: false};
      },
      async getRecurringPlan() {
        reads += 1;
        return {plan_id: 'plan-aaaaaaaa', status: 'ACTIVE', faith_scope: 'CATHOLIC', charged: false};
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createRecurringPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan reload refuses a non-Catholic scope', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          status: 'ACTIVE',
          faith_scope: 'OTHER',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createRecurringPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan save refuses a non-dollar plan', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'EUR',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        reads += 1;
        return {items: [], faith_scope: 'CATHOLIC', charged: false};
      },
      async getRecurringPlan() {
        reads += 1;
        return {plan_id: 'plan-aaaaaaaa', status: 'ACTIVE', faith_scope: 'CATHOLIC', currency_code: 'USD', charged: false};
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createRecurringPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan list refuses an attached payment method', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'MONTHLY',
            payment_method_attached: true,
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {plan_id: 'plan-aaaaaaaa', status: 'ACTIVE', faith_scope: 'CATHOLIC', currency_code: 'USD', charged: false};
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createRecurringPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan list refuses a different version', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-01',
            version: 2,
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'MONTHLY',
            weekday: null,
            month_day: 1,
            payment_method_attached: false,
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createRecurringPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan reload refuses a different version', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-01',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'MONTHLY',
            weekday: null,
            month_day: 1,
            payment_method_attached: false,
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          version: 2,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createRecurringPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan list refuses a different parish', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-bbbbbbbb',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-01',
            version: 1,
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'MONTHLY',
            weekday: null,
            month_day: 1,
            payment_method_attached: false,
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createRecurringPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan reload refuses a different parish', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-01',
            version: 1,
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'MONTHLY',
            weekday: null,
            month_day: 1,
            payment_method_attached: false,
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-bbbbbbbb',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createRecurringPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan list refuses a different donor', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-bbbbbbbb',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-01',
            version: 1,
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'MONTHLY',
            weekday: null,
            month_day: 1,
            payment_method_attached: false,
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createRecurringPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan reload refuses a different donor', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-01',
            version: 1,
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'MONTHLY',
            weekday: null,
            month_day: 1,
            payment_method_attached: false,
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-bbbbbbbb',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createRecurringPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan list refuses a different content hash', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          version: 1,
          content_hash: 'hash-aaaaaaaa',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-01',
            version: 1,
            content_hash: 'hash-bbbbbbbb',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'MONTHLY',
            weekday: null,
            month_day: 1,
            payment_method_attached: false,
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          version: 1,
          content_hash: 'hash-aaaaaaaa',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createRecurringPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan reload refuses a different content hash', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          version: 1,
          content_hash: 'hash-aaaaaaaa',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-01',
            version: 1,
            content_hash: 'hash-aaaaaaaa',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'MONTHLY',
            weekday: null,
            month_day: 1,
            payment_method_attached: false,
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          version: 1,
          content_hash: 'hash-bbbbbbbb',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createRecurringPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan list refuses a different timezone', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          version: 1,
          timezone: 'America/New_York',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-01',
            version: 1,
            timezone: 'America/Chicago',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'MONTHLY',
            weekday: null,
            month_day: 1,
            payment_method_attached: false,
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          version: 1,
          timezone: 'America/New_York',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createRecurringPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan reload refuses a different timezone', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          version: 1,
          timezone: 'America/New_York',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-01',
            version: 1,
            timezone: 'America/New_York',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'MONTHLY',
            weekday: null,
            month_day: 1,
            payment_method_attached: false,
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          version: 1,
          timezone: 'America/Chicago',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createRecurringPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan list refuses a different policy version', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          version: 1,
          policy_version: 'offertory-sandbox-v1',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-01',
            version: 1,
            policy_version: 'offertory-sandbox-v2',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'MONTHLY',
            weekday: null,
            month_day: 1,
            payment_method_attached: false,
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          version: 1,
          policy_version: 'offertory-sandbox-v1',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createRecurringPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan reload refuses a different policy version', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          version: 1,
          policy_version: 'offertory-sandbox-v1',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-01',
            version: 1,
            policy_version: 'offertory-sandbox-v1',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'MONTHLY',
            weekday: null,
            month_day: 1,
            payment_method_attached: false,
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          version: 1,
          policy_version: 'offertory-sandbox-v2',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createRecurringPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan list refuses a different daylight-saving observation', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          version: 1,
          dst_observed: true,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-01',
            version: 1,
            dst_observed: false,
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'MONTHLY',
            weekday: null,
            month_day: 1,
            payment_method_attached: false,
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          version: 1,
          dst_observed: true,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createRecurringPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan reload refuses a different daylight-saving observation', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          version: 1,
          dst_observed: true,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-01',
            version: 1,
            dst_observed: true,
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'MONTHLY',
            weekday: null,
            month_day: 1,
            payment_method_attached: false,
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          version: 1,
          dst_observed: false,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createRecurringPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan list refuses a different month-end adjustment', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          version: 1,
          month_end_adjusted: true,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-01',
            version: 1,
            month_end_adjusted: false,
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'MONTHLY',
            weekday: null,
            month_day: 1,
            payment_method_attached: false,
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          version: 1,
          month_end_adjusted: true,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createRecurringPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan reload refuses a different month-end adjustment', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          version: 1,
          month_end_adjusted: true,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-01',
            version: 1,
            month_end_adjusted: true,
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'MONTHLY',
            weekday: null,
            month_day: 1,
            payment_method_attached: false,
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          version: 1,
          month_end_adjusted: false,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createRecurringPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan list refuses a different idempotent flag', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          version: 1,
          idempotent: false,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-01',
            version: 1,
            idempotent: true,
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'MONTHLY',
            weekday: null,
            month_day: 1,
            payment_method_attached: false,
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          version: 1,
          idempotent: false,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createRecurringPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan reload refuses a different idempotent flag', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          version: 1,
          idempotent: false,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-01',
            version: 1,
            idempotent: false,
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'MONTHLY',
            weekday: null,
            month_day: 1,
            payment_method_attached: false,
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          version: 1,
          idempotent: true,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createRecurringPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan reload refuses a different plan', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'MONTHLY',
            weekday: null,
            month_day: 1,
            charged: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-other',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createRecurringPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan reload refuses a weekly cadence on a monthly plan', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'MONTHLY',
            weekday: null,
            month_day: 1,
            charged: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: null,
          month_day: 1,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createRecurringPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan save refuses a different amount', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 100,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        reads += 1;
        return {items: [], faith_scope: 'CATHOLIC', charged: false};
      },
      async getRecurringPlan() {
        reads += 1;
        return {plan_id: 'plan-aaaaaaaa', amount_cents: 2500, status: 'ACTIVE', faith_scope: 'CATHOLIC', currency_code: 'USD', charged: false};
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createRecurringPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan reload refuses a different amount', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'MONTHLY',
            weekday: null,
            month_day: 1,
            charged: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 100,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createRecurringPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory weekly plan save refuses a different amount', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 100,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        reads += 1;
        return {items: [], faith_scope: 'CATHOLIC', charged: false};
      },
      async getRecurringPlan() {
        reads += 1;
        return {plan_id: 'plan-aaaaaaaa', amount_cents: 2500, status: 'ACTIVE', faith_scope: 'CATHOLIC', currency_code: 'USD', charged: false};
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createWeeklyPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory daily plan save refuses a different next due date', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-01-01',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'DAILY',
          weekday: null,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        reads += 1;
        return {items: [], faith_scope: 'CATHOLIC', charged: false};
      },
      async getRecurringPlan() {
        reads += 1;
        return {plan_id: 'plan-aaaaaaaa', next_due_date: '2026-12-08', amount_cents: 2500, status: 'ACTIVE', faith_scope: 'CATHOLIC', currency_code: 'USD', cadence: 'DAILY', weekday: null, month_day: null, charged: false};
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createDailyPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory daily plan reload refuses a different next due date', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-08',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'DAILY',
          weekday: null,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {items: [], faith_scope: 'CATHOLIC', charged: false};
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-01-01',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'DAILY',
          weekday: null,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createDailyPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory daily plan list refuses a different amount', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-08',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'DAILY',
          weekday: null,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 100,
            next_due_date: '2026-12-08',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'DAILY',
            weekday: null,
            month_day: null,
            charged: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-08',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'DAILY',
          weekday: null,
          month_day: null,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createDailyPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory daily plan reload refuses a different amount', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'DAILY',
          weekday: null,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'DAILY',
            weekday: null,
            month_day: null,
            charged: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 100,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'DAILY',
          weekday: null,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createDailyPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory monthly plan save refuses a different next due date', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-01-01',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        reads += 1;
        return {items: [], faith_scope: 'CATHOLIC', charged: false};
      },
      async getRecurringPlan() {
        reads += 1;
        return {plan_id: 'plan-aaaaaaaa', next_due_date: '2026-12-01', amount_cents: 2500, status: 'ACTIVE', faith_scope: 'CATHOLIC', currency_code: 'USD', cadence: 'MONTHLY', weekday: null, month_day: 1, charged: false};
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createRecurringPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory monthly plan list refuses a different amount', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 100,
            next_due_date: '2026-12-01',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'MONTHLY',
            weekday: null,
            month_day: 1,
            charged: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createRecurringPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory monthly plan list refuses a different fund', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            fund_id: 'fund-other',
            amount_cents: 2500,
            next_due_date: '2026-12-01',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'MONTHLY',
            weekday: null,
            month_day: 1,
            charged: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createRecurringPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory monthly plan reload refuses a different next due date', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {items: [], faith_scope: 'CATHOLIC', charged: false};
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-01-01',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createRecurringPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory monthly plan list refuses a different effective date', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          effective_from: '2026-12-15',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-01',
            effective_from: '2026-12-01',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'MONTHLY',
            weekday: null,
            month_day: 1,
            charged: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          effective_from: '2026-12-15',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createRecurringPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory monthly plan reload refuses a different effective date', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          effective_from: '2026-12-15',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-01',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'MONTHLY',
            weekday: null,
            month_day: 1,
            charged: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          effective_from: '2026-12-01',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createRecurringPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory monthly plan list refuses a different last payment status', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          effective_from: '2026-12-15',
          last_payment_status: 'FAILED',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-01',
            effective_from: '2026-12-15',
            last_payment_status: 'PENDING',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'MONTHLY',
            weekday: null,
            month_day: 1,
            charged: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          effective_from: '2026-12-15',
          last_payment_status: 'FAILED',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createRecurringPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory monthly plan reload refuses a different last payment status', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          effective_from: '2026-12-15',
          last_payment_status: 'FAILED',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-01',
            effective_from: '2026-12-15',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'MONTHLY',
            weekday: null,
            month_day: 1,
            charged: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-01',
          effective_from: '2026-12-15',
          last_payment_status: 'PENDING',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createRecurringPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan save refuses a different fund', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          fund_id: 'fund-other',
          amount_cents: 2500,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        reads += 1;
        return {items: [], faith_scope: 'CATHOLIC', charged: false};
      },
      async getRecurringPlan() {
        reads += 1;
        return {plan_id: 'plan-aaaaaaaa', fund_id: 'fund-aaaaaaaa', amount_cents: 2500, status: 'ACTIVE', faith_scope: 'CATHOLIC', currency_code: 'USD', charged: false};
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createRecurringPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan reload refuses a different fund', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'MONTHLY',
            weekday: null,
            month_day: 1,
            charged: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          fund_id: 'fund-other',
          amount_cents: 2500,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'MONTHLY',
          weekday: null,
          month_day: 1,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createRecurringPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory daily plan list refuses a different fund', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-08',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'DAILY',
          weekday: null,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            fund_id: 'fund-other',
            amount_cents: 2500,
            next_due_date: '2026-12-08',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'DAILY',
            weekday: null,
            month_day: null,
            charged: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-08',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'DAILY',
          weekday: null,
          month_day: null,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createDailyPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory daily plan save refuses a different fund', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          fund_id: 'fund-other',
          amount_cents: 2500,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'DAILY',
          weekday: null,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        reads += 1;
        return {items: [], faith_scope: 'CATHOLIC', charged: false};
      },
      async getRecurringPlan() {
        reads += 1;
        return {plan_id: 'plan-aaaaaaaa', fund_id: 'fund-aaaaaaaa', amount_cents: 2500, status: 'ACTIVE', faith_scope: 'CATHOLIC', currency_code: 'USD', charged: false};
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createDailyPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory daily plan list refuses a different version', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-08',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'DAILY',
          weekday: null,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-08',
            version: 2,
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'DAILY',
            weekday: null,
            month_day: null,
            payment_method_attached: false,
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-08',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'DAILY',
          weekday: null,
          month_day: null,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createDailyPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory daily plan reload refuses a different version', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-08',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'DAILY',
          weekday: null,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-08',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'DAILY',
            weekday: null,
            month_day: null,
            payment_method_attached: false,
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-08',
          version: 2,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'DAILY',
          weekday: null,
          month_day: null,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createDailyPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory daily plan list refuses a different parish', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-08',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'DAILY',
          weekday: null,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-bbbbbbbb',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-08',
            version: 1,
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'DAILY',
            weekday: null,
            month_day: null,
            payment_method_attached: false,
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-08',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'DAILY',
          weekday: null,
          month_day: null,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createDailyPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory daily plan reload refuses a different parish', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-08',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'DAILY',
          weekday: null,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-08',
            version: 1,
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'DAILY',
            weekday: null,
            month_day: null,
            payment_method_attached: false,
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-bbbbbbbb',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-08',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'DAILY',
          weekday: null,
          month_day: null,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createDailyPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory daily plan list refuses a different donor', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-08',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'DAILY',
          weekday: null,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-bbbbbbbb',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-08',
            version: 1,
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'DAILY',
            weekday: null,
            month_day: null,
            payment_method_attached: false,
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-08',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'DAILY',
          weekday: null,
          month_day: null,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createDailyPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory daily plan reload refuses a different donor', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-08',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'DAILY',
          weekday: null,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-08',
            version: 1,
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'DAILY',
            weekday: null,
            month_day: null,
            payment_method_attached: false,
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-bbbbbbbb',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-08',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'DAILY',
          weekday: null,
          month_day: null,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createDailyPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory daily plan list refuses a different effective date', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-08',
          effective_from: '2026-12-15',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'DAILY',
          weekday: null,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-08',
            effective_from: '2026-12-01',
            version: 1,
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'DAILY',
            weekday: null,
            month_day: null,
            charged: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-08',
          effective_from: '2026-12-15',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'DAILY',
          weekday: null,
          month_day: null,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createDailyPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory daily plan reload refuses a different effective date', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-08',
          effective_from: '2026-12-15',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'DAILY',
          weekday: null,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-08',
            version: 1,
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'DAILY',
            weekday: null,
            month_day: null,
            charged: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-08',
          effective_from: '2026-12-01',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'DAILY',
          weekday: null,
          month_day: null,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createDailyPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory daily plan list refuses a different last payment status', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-08',
          effective_from: '2026-12-15',
          last_payment_status: 'FAILED',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'DAILY',
          weekday: null,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-08',
            effective_from: '2026-12-15',
            last_payment_status: 'PENDING',
            version: 1,
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'DAILY',
            weekday: null,
            month_day: null,
            charged: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-08',
          effective_from: '2026-12-15',
          last_payment_status: 'FAILED',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'DAILY',
          weekday: null,
          month_day: null,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createDailyPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory daily plan reload refuses a different last payment status', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-08',
          effective_from: '2026-12-15',
          last_payment_status: 'FAILED',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'DAILY',
          weekday: null,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-08',
            effective_from: '2026-12-15',
            version: 1,
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'DAILY',
            weekday: null,
            month_day: null,
            charged: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-08',
          effective_from: '2026-12-15',
          last_payment_status: 'PENDING',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'DAILY',
          weekday: null,
          month_day: null,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createDailyPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory weekly plan save refuses a different next due date', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-01-04',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        reads += 1;
        return {items: [], faith_scope: 'CATHOLIC', charged: false};
      },
      async getRecurringPlan() {
        reads += 1;
        return {plan_id: 'plan-aaaaaaaa', next_due_date: '2026-12-06', amount_cents: 2500, status: 'ACTIVE', faith_scope: 'CATHOLIC', currency_code: 'USD', cadence: 'WEEKLY', weekday: 0, month_day: null, charged: false};
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createWeeklyPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory weekly plan list refuses a different amount', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 100,
            next_due_date: '2026-12-06',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'WEEKLY',
            weekday: 0,
            month_day: null,
            charged: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createWeeklyPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory weekly plan reload refuses a different next due date', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {items: [], faith_scope: 'CATHOLIC', charged: false};
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-01-04',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createWeeklyPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory weekly plan list refuses a different fund', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            fund_id: 'fund-other',
            amount_cents: 2500,
            next_due_date: '2026-12-06',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'WEEKLY',
            weekday: 0,
            month_day: null,
            charged: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createWeeklyPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory weekly plan reload refuses a different fund', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'WEEKLY',
            weekday: 0,
            month_day: null,
            charged: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          fund_id: 'fund-other',
          amount_cents: 2500,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createWeeklyPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory weekly plan list refuses a different version', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-06',
            version: 2,
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'WEEKLY',
            weekday: 0,
            month_day: null,
            payment_method_attached: false,
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createWeeklyPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory weekly plan reload refuses a different version', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-06',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'WEEKLY',
            weekday: 0,
            month_day: null,
            payment_method_attached: false,
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          version: 2,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createWeeklyPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory weekly plan list refuses a different parish', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-bbbbbbbb',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-06',
            version: 1,
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'WEEKLY',
            weekday: 0,
            month_day: null,
            payment_method_attached: false,
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createWeeklyPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory weekly plan reload refuses a different parish', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-06',
            version: 1,
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'WEEKLY',
            weekday: 0,
            month_day: null,
            payment_method_attached: false,
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-bbbbbbbb',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createWeeklyPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory weekly plan list refuses a different donor', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-bbbbbbbb',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-06',
            version: 1,
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'WEEKLY',
            weekday: 0,
            month_day: null,
            payment_method_attached: false,
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createWeeklyPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory weekly plan reload refuses a different donor', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-06',
            version: 1,
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'WEEKLY',
            weekday: 0,
            month_day: null,
            payment_method_attached: false,
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-bbbbbbbb',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createWeeklyPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory weekly plan list refuses a different effective date', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          effective_from: '2026-12-15',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-06',
            effective_from: '2026-12-01',
            version: 1,
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'WEEKLY',
            weekday: 0,
            month_day: null,
            charged: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          effective_from: '2026-12-15',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createWeeklyPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory weekly plan reload refuses a different effective date', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          effective_from: '2026-12-15',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-06',
            version: 1,
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'WEEKLY',
            weekday: 0,
            month_day: null,
            charged: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          effective_from: '2026-12-01',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createWeeklyPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory weekly plan list refuses a different last payment status', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          effective_from: '2026-12-15',
          last_payment_status: 'FAILED',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-06',
            effective_from: '2026-12-15',
            last_payment_status: 'PENDING',
            version: 1,
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'WEEKLY',
            weekday: 0,
            month_day: null,
            charged: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          effective_from: '2026-12-15',
          last_payment_status: 'FAILED',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createWeeklyPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory weekly plan reload refuses a different last payment status', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          effective_from: '2026-12-15',
          last_payment_status: 'FAILED',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-06',
            effective_from: '2026-12-15',
            version: 1,
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'WEEKLY',
            weekday: 0,
            month_day: null,
            charged: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          effective_from: '2026-12-15',
          last_payment_status: 'PENDING',
          version: 1,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createWeeklyPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory weekly plan list refuses a different content hash', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          version: 1,
          content_hash: 'hash-aaaaaaaa',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-06',
            version: 1,
            content_hash: 'hash-bbbbbbbb',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'WEEKLY',
            weekday: 0,
            month_day: null,
            payment_method_attached: false,
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          version: 1,
          content_hash: 'hash-aaaaaaaa',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createWeeklyPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory weekly plan reload refuses a different content hash', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          version: 1,
          content_hash: 'hash-aaaaaaaa',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-06',
            version: 1,
            content_hash: 'hash-aaaaaaaa',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'WEEKLY',
            weekday: 0,
            month_day: null,
            payment_method_attached: false,
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          version: 1,
          content_hash: 'hash-bbbbbbbb',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createWeeklyPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory weekly plan list refuses a different timezone', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          version: 1,
          timezone: 'America/New_York',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-06',
            version: 1,
            timezone: 'America/Chicago',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'WEEKLY',
            weekday: 0,
            month_day: null,
            payment_method_attached: false,
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          version: 1,
          timezone: 'America/New_York',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createWeeklyPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory weekly plan reload refuses a different timezone', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          version: 1,
          timezone: 'America/New_York',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-06',
            version: 1,
            timezone: 'America/New_York',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'WEEKLY',
            weekday: 0,
            month_day: null,
            payment_method_attached: false,
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          version: 1,
          timezone: 'America/Chicago',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createWeeklyPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory weekly plan list refuses a different policy version', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          version: 1,
          policy_version: 'offertory-sandbox-v1',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-06',
            version: 1,
            policy_version: 'offertory-sandbox-v2',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'WEEKLY',
            weekday: 0,
            month_day: null,
            payment_method_attached: false,
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          version: 1,
          policy_version: 'offertory-sandbox-v1',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createWeeklyPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory weekly plan reload refuses a different policy version', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          version: 1,
          policy_version: 'offertory-sandbox-v1',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-06',
            version: 1,
            policy_version: 'offertory-sandbox-v1',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'WEEKLY',
            weekday: 0,
            month_day: null,
            payment_method_attached: false,
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          version: 1,
          policy_version: 'offertory-sandbox-v2',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createWeeklyPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory weekly plan list refuses a different daylight-saving observation', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          version: 1,
          dst_observed: true,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-06',
            version: 1,
            dst_observed: false,
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'WEEKLY',
            weekday: 0,
            month_day: null,
            payment_method_attached: false,
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          version: 1,
          dst_observed: true,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createWeeklyPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory weekly plan reload refuses a different daylight-saving observation', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          version: 1,
          dst_observed: true,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-06',
            version: 1,
            dst_observed: true,
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'WEEKLY',
            weekday: 0,
            month_day: null,
            payment_method_attached: false,
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          version: 1,
          dst_observed: false,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createWeeklyPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory weekly plan list refuses a different month-end adjustment', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          version: 1,
          month_end_adjusted: false,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-06',
            version: 1,
            month_end_adjusted: true,
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'WEEKLY',
            weekday: 0,
            month_day: null,
            payment_method_attached: false,
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          version: 1,
          month_end_adjusted: false,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createWeeklyPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory weekly plan reload refuses a different month-end adjustment', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          version: 1,
          month_end_adjusted: false,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-06',
            version: 1,
            month_end_adjusted: false,
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'WEEKLY',
            weekday: 0,
            month_day: null,
            payment_method_attached: false,
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          version: 1,
          month_end_adjusted: true,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createWeeklyPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory weekly plan list refuses a different idempotent flag', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          version: 1,
          idempotent: false,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-06',
            version: 1,
            idempotent: true,
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'WEEKLY',
            weekday: 0,
            month_day: null,
            payment_method_attached: false,
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          version: 1,
          idempotent: false,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createWeeklyPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory weekly plan reload refuses a different idempotent flag', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          version: 1,
          idempotent: false,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          payment_method_attached: false,
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          faith_scope: 'CATHOLIC',
          charged: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            next_due_date: '2026-12-06',
            version: 1,
            idempotent: false,
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            currency_code: 'USD',
            cadence: 'WEEKLY',
            weekday: 0,
            month_day: null,
            payment_method_attached: false,
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          next_due_date: '2026-12-06',
          version: 1,
          idempotent: true,
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'WEEKLY',
          weekday: 0,
          month_day: null,
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.createWeeklyPlan();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan cancel refuses a paid plan on the plan list', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {plan_id: 'plan-aaaaaaaa', charged: false, payment_attempted: false, scheduled_charge_enabled: false, last_payment_status: 'FAILED'};
      },
      async listRecurringPlans() {
        return {
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false,
          items: [{
            plan_id: 'plan-aaaaaaaa',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false,
            last_payment_status: 'SUCCEEDED'
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {plan_id: 'plan-aaaaaaaa', charged: false, payment_attempted: false, scheduled_charge_enabled: false, last_payment_status: 'FAILED'};
      }
    }
  });
  const cancelled = shell.cancelPlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan pause refuses a different plan', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {plan_id: 'plan-other', status: 'PAUSED', action: 'PAUSE', charged: false, payment_attempted: false, scheduled_charge_enabled: false};
      },
      async listRecurringPlans() {
        reads += 1;
        return {items: []};
      },
      async getRecurringPlan() {
        reads += 1;
        return {plan_id: 'plan-aaaaaaaa', status: 'PAUSED', charged: false, payment_attempted: false, scheduled_charge_enabled: false};
      }
    }
  });
  const paused = shell.pausePlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await paused;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan pause reload refuses a different plan', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {plan_id: 'plan-aaaaaaaa', status: 'PAUSED', action: 'PAUSE', charged: false, payment_attempted: false, scheduled_charge_enabled: false};
      },
      async listRecurringPlans() {
        return {items: [{plan_id: 'plan-aaaaaaaa', status: 'PAUSED', charged: false, payment_attempted: false, scheduled_charge_enabled: false}]};
      },
      async getRecurringPlan() {
        reads += 1;
        return {plan_id: 'plan-other', status: 'PAUSED', charged: false, payment_attempted: false, scheduled_charge_enabled: false};
      }
    }
  });
  const paused = shell.pausePlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await paused;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan cancel refuses a different plan', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {plan_id: 'plan-other', status: 'CANCELLED', action: 'CANCEL', charged: false, payment_attempted: false, scheduled_charge_enabled: false};
      },
      async listRecurringPlans() {
        reads += 1;
        return {items: []};
      },
      async getRecurringPlan() {
        reads += 1;
        return {plan_id: 'plan-aaaaaaaa', status: 'CANCELLED', charged: false, payment_attempted: false, scheduled_charge_enabled: false};
      }
    }
  });
  const cancelled = shell.cancelPlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan cancel reload refuses a different plan', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {plan_id: 'plan-aaaaaaaa', status: 'CANCELLED', action: 'CANCEL', charged: false, payment_attempted: false, scheduled_charge_enabled: false};
      },
      async listRecurringPlans() {
        return {items: [{plan_id: 'plan-aaaaaaaa', status: 'CANCELLED', charged: false, payment_attempted: false, scheduled_charge_enabled: false}]};
      },
      async getRecurringPlan() {
        reads += 1;
        return {plan_id: 'plan-other', status: 'CANCELLED', charged: false, payment_attempted: false, scheduled_charge_enabled: false};
      }
    }
  });
  const cancelled = shell.cancelPlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan cancel list refuses a different amount', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          status: 'CANCELLED',
          action: 'CANCEL',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 1500,
            status: 'CANCELLED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          status: 'CANCELLED',
          charged: false
        };
      }
    }
  });
  const cancelled = shell.cancelPlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan cancel reload refuses a different amount', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          status: 'CANCELLED',
          action: 'CANCEL',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            status: 'CANCELLED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 1500,
          status: 'CANCELLED',
          charged: false
        };
      }
    }
  });
  const cancelled = shell.cancelPlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan cancel list refuses a different weekday', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          status: 'CANCELLED',
          action: 'CANCEL',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 3,
            status: 'CANCELLED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          status: 'CANCELLED',
          charged: false
        };
      }
    }
  });
  const cancelled = shell.cancelPlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan cancel reload refuses a different weekday', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          status: 'CANCELLED',
          action: 'CANCEL',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            status: 'CANCELLED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 3,
          status: 'CANCELLED',
          charged: false
        };
      }
    }
  });
  const cancelled = shell.cancelPlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan cancel list refuses a different month day', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          status: 'CANCELLED',
          action: 'CANCEL',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 16,
            status: 'CANCELLED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          status: 'CANCELLED',
          charged: false
        };
      }
    }
  });
  const cancelled = shell.cancelPlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan cancel reload refuses a different month day', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          status: 'CANCELLED',
          action: 'CANCEL',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            status: 'CANCELLED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 16,
          status: 'CANCELLED',
          charged: false
        };
      }
    }
  });
  const cancelled = shell.cancelPlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan cancel list refuses a different effective date', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          status: 'CANCELLED',
          action: 'CANCEL',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-16',
            status: 'CANCELLED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          status: 'CANCELLED',
          charged: false
        };
      }
    }
  });
  const cancelled = shell.cancelPlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan cancel reload refuses a different effective date', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          status: 'CANCELLED',
          action: 'CANCEL',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            status: 'CANCELLED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-16',
          status: 'CANCELLED',
          charged: false
        };
      }
    }
  });
  const cancelled = shell.cancelPlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan cancel list refuses a different last payment status', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          status: 'CANCELLED',
          action: 'CANCEL',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            last_payment_status: 'FAILED',
            status: 'CANCELLED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          status: 'CANCELLED',
          charged: false
        };
      }
    }
  });
  const cancelled = shell.cancelPlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan cancel reload refuses a different last payment status', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          status: 'CANCELLED',
          action: 'CANCEL',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            status: 'CANCELLED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'FAILED',
          status: 'CANCELLED',
          charged: false
        };
      }
    }
  });
  const cancelled = shell.cancelPlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan cancel list refuses a different version', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          status: 'CANCELLED',
          action: 'CANCEL',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            last_payment_status: 'NONE',
            version: 5,
            status: 'CANCELLED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          status: 'CANCELLED',
          charged: false
        };
      }
    }
  });
  const cancelled = shell.cancelPlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan cancel reload refuses a different version', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          status: 'CANCELLED',
          action: 'CANCEL',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            last_payment_status: 'NONE',
            status: 'CANCELLED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 5,
          status: 'CANCELLED',
          charged: false
        };
      }
    }
  });
  const cancelled = shell.cancelPlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan cancel list refuses a different parish', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          status: 'CANCELLED',
          action: 'CANCEL',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            last_payment_status: 'NONE',
            version: 4,
            parish_id: 'parish-west',
            status: 'CANCELLED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          status: 'CANCELLED',
          charged: false
        };
      }
    }
  });
  const cancelled = shell.cancelPlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan cancel reload refuses a different parish', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          status: 'CANCELLED',
          action: 'CANCEL',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            last_payment_status: 'NONE',
            version: 4,
            status: 'CANCELLED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-west',
          status: 'CANCELLED',
          charged: false
        };
      }
    }
  });
  const cancelled = shell.cancelPlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan cancel list refuses a different donor', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          status: 'CANCELLED',
          action: 'CANCEL',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            last_payment_status: 'NONE',
            version: 4,
            parish_id: 'parish-east',
            donor_subject: 'donor-other',
            status: 'CANCELLED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          status: 'CANCELLED',
          charged: false
        };
      }
    }
  });
  const cancelled = shell.cancelPlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan cancel reload refuses a different donor', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          status: 'CANCELLED',
          action: 'CANCEL',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            last_payment_status: 'NONE',
            version: 4,
            parish_id: 'parish-east',
            status: 'CANCELLED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-other',
          status: 'CANCELLED',
          charged: false
        };
      }
    }
  });
  const cancelled = shell.cancelPlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan cancel list refuses a different fund', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-general',
          status: 'CANCELLED',
          action: 'CANCEL',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            last_payment_status: 'NONE',
            version: 4,
            parish_id: 'parish-east',
            donor_subject: 'donor-pat',
            fund_id: 'fund-building',
            status: 'CANCELLED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-general',
          status: 'CANCELLED',
          charged: false
        };
      }
    }
  });
  const cancelled = shell.cancelPlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan cancel reload refuses a different fund', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-general',
          status: 'CANCELLED',
          action: 'CANCEL',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            last_payment_status: 'NONE',
            version: 4,
            parish_id: 'parish-east',
            donor_subject: 'donor-pat',
            status: 'CANCELLED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-building',
          status: 'CANCELLED',
          charged: false
        };
      }
    }
  });
  const cancelled = shell.cancelPlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan cancel list refuses a different cadence', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-general',
          cadence: 'WEEKLY',
          status: 'CANCELLED',
          action: 'CANCEL',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            last_payment_status: 'NONE',
            version: 4,
            parish_id: 'parish-east',
            donor_subject: 'donor-pat',
            fund_id: 'fund-general',
            cadence: 'MONTHLY',
            status: 'CANCELLED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-general',
          cadence: 'WEEKLY',
          status: 'CANCELLED',
          charged: false
        };
      }
    }
  });
  const cancelled = shell.cancelPlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan cancel reload refuses a different cadence', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-general',
          cadence: 'WEEKLY',
          status: 'CANCELLED',
          action: 'CANCEL',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            last_payment_status: 'NONE',
            version: 4,
            parish_id: 'parish-east',
            donor_subject: 'donor-pat',
            fund_id: 'fund-general',
            status: 'CANCELLED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-general',
          cadence: 'MONTHLY',
          status: 'CANCELLED',
          charged: false
        };
      }
    }
  });
  const cancelled = shell.cancelPlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan cancel list refuses a different next due date', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-general',
          cadence: 'WEEKLY',
          next_due_date: '2026-12-20',
          status: 'CANCELLED',
          action: 'CANCEL',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            last_payment_status: 'NONE',
            version: 4,
            parish_id: 'parish-east',
            donor_subject: 'donor-pat',
            fund_id: 'fund-general',
            cadence: 'WEEKLY',
            next_due_date: '2026-12-27',
            status: 'CANCELLED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-general',
          cadence: 'WEEKLY',
          next_due_date: '2026-12-20',
          status: 'CANCELLED',
          charged: false
        };
      }
    }
  });
  const cancelled = shell.cancelPlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan cancel reload refuses a different next due date', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-general',
          cadence: 'WEEKLY',
          next_due_date: '2026-12-20',
          status: 'CANCELLED',
          action: 'CANCEL',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            last_payment_status: 'NONE',
            version: 4,
            parish_id: 'parish-east',
            donor_subject: 'donor-pat',
            fund_id: 'fund-general',
            cadence: 'WEEKLY',
            status: 'CANCELLED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-general',
          cadence: 'WEEKLY',
          next_due_date: '2026-12-27',
          status: 'CANCELLED',
          charged: false
        };
      }
    }
  });
  const cancelled = shell.cancelPlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan cancel list refuses a different status', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-general',
          cadence: 'WEEKLY',
          next_due_date: '2026-12-20',
          status: 'CANCELLED',
          action: 'CANCEL',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            last_payment_status: 'NONE',
            version: 4,
            parish_id: 'parish-east',
            donor_subject: 'donor-pat',
            fund_id: 'fund-general',
            cadence: 'WEEKLY',
            next_due_date: '2026-12-20',
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-general',
          cadence: 'WEEKLY',
          next_due_date: '2026-12-20',
          status: 'CANCELLED',
          charged: false
        };
      }
    }
  });
  const cancelled = shell.cancelPlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan cancel reload refuses a different status', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-general',
          cadence: 'WEEKLY',
          next_due_date: '2026-12-20',
          status: 'CANCELLED',
          action: 'CANCEL',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            last_payment_status: 'NONE',
            version: 4,
            parish_id: 'parish-east',
            donor_subject: 'donor-pat',
            fund_id: 'fund-general',
            cadence: 'WEEKLY',
            next_due_date: '2026-12-20',
            status: 'CANCELLED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-general',
          cadence: 'WEEKLY',
          next_due_date: '2026-12-20',
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const cancelled = shell.cancelPlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan amount change refuses a different plan', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {plan_id: 'plan-other', status: 'ACTIVE', action: 'CHANGE_AMOUNT', charged: false, payment_attempted: false, scheduled_charge_enabled: false};
      },
      async listRecurringPlans() {
        reads += 1;
        return {items: []};
      },
      async getRecurringPlan() {
        reads += 1;
        return {plan_id: 'plan-aaaaaaaa', status: 'ACTIVE', charged: false, payment_attempted: false, scheduled_charge_enabled: false};
      }
    }
  });
  const changed = shell.changePlanAmount('plan-aaaaaaaa', 1, 2500);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan amount reload refuses a different plan', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {plan_id: 'plan-aaaaaaaa', status: 'ACTIVE', action: 'CHANGE_AMOUNT', charged: false, payment_attempted: false, scheduled_charge_enabled: false};
      },
      async listRecurringPlans() {
        return {items: [{plan_id: 'plan-aaaaaaaa', status: 'ACTIVE', charged: false, payment_attempted: false, scheduled_charge_enabled: false}]};
      },
      async getRecurringPlan() {
        reads += 1;
        return {plan_id: 'plan-other', status: 'ACTIVE', charged: false, payment_attempted: false, scheduled_charge_enabled: false};
      }
    }
  });
  const changed = shell.changePlanAmount('plan-aaaaaaaa', 1, 2500);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan amount change refuses a different amount', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 100,
          status: 'ACTIVE',
          action: 'CHANGE_AMOUNT',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        reads += 1;
        return {items: []};
      },
      async getRecurringPlan() {
        reads += 1;
        return {plan_id: 'plan-aaaaaaaa', amount_cents: 2500, status: 'ACTIVE', charged: false, payment_attempted: false, scheduled_charge_enabled: false};
      }
    }
  });
  const changed = shell.changePlanAmount('plan-aaaaaaaa', 1, 2500);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan amount change reload refuses a different amount', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          status: 'ACTIVE',
          action: 'CHANGE_AMOUNT',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {items: [{plan_id: 'plan-aaaaaaaa', status: 'ACTIVE', charged: false, payment_attempted: false, scheduled_charge_enabled: false}]};
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 100,
          status: 'ACTIVE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      }
    }
  });
  const changed = shell.changePlanAmount('plan-aaaaaaaa', 1, 2500);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan amount list refuses a different version', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_AMOUNT',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            version: 3,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanAmount('plan-aaaaaaaa', 1, 2500);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan amount reload refuses a different version', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_AMOUNT',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          version: 3,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanAmount('plan-aaaaaaaa', 1, 2500);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan amount list refuses a different parish', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          amount_cents: 2500,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_AMOUNT',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-bbbbbbbb',
            amount_cents: 2500,
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          amount_cents: 2500,
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanAmount('plan-aaaaaaaa', 1, 2500);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan amount reload refuses a different parish', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          amount_cents: 2500,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_AMOUNT',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            amount_cents: 2500,
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-bbbbbbbb',
          amount_cents: 2500,
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanAmount('plan-aaaaaaaa', 1, 2500);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan amount list refuses a different donor', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          amount_cents: 2500,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_AMOUNT',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-bbbbbbbb',
            amount_cents: 2500,
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          amount_cents: 2500,
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanAmount('plan-aaaaaaaa', 1, 2500);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan amount reload refuses a different donor', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          amount_cents: 2500,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_AMOUNT',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            amount_cents: 2500,
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-bbbbbbbb',
          amount_cents: 2500,
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanAmount('plan-aaaaaaaa', 1, 2500);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan amount list refuses a different fund', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_AMOUNT',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            fund_id: 'fund-bbbbbbbb',
            amount_cents: 2500,
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanAmount('plan-aaaaaaaa', 1, 2500);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan amount reload refuses a different fund', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_AMOUNT',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-bbbbbbbb',
          amount_cents: 2500,
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanAmount('plan-aaaaaaaa', 1, 2500);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan amount list refuses a different cadence', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          cadence: 'MONTHLY',
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_AMOUNT',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            cadence: 'WEEKLY',
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          cadence: 'MONTHLY',
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanAmount('plan-aaaaaaaa', 1, 2500);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan amount reload refuses a different cadence', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          cadence: 'MONTHLY',
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_AMOUNT',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            cadence: 'MONTHLY',
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          cadence: 'WEEKLY',
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanAmount('plan-aaaaaaaa', 1, 2500);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan amount list refuses a different next due date', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_AMOUNT',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            cadence: 'MONTHLY',
            next_due_date: '2026-12-15',
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanAmount('plan-aaaaaaaa', 1, 2500);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan amount reload refuses a different next due date', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_AMOUNT',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            cadence: 'MONTHLY',
            next_due_date: '2026-12-01',
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          cadence: 'MONTHLY',
          next_due_date: '2026-12-15',
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanAmount('plan-aaaaaaaa', 1, 2500);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan amount list refuses a different weekday', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          cadence: 'WEEKLY',
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_AMOUNT',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            cadence: 'WEEKLY',
            weekday: 3,
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          cadence: 'WEEKLY',
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanAmount('plan-aaaaaaaa', 1, 2500);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan amount reload refuses a different weekday', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          cadence: 'WEEKLY',
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_AMOUNT',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            cadence: 'WEEKLY',
            weekday: 0,
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          cadence: 'WEEKLY',
          weekday: 3,
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanAmount('plan-aaaaaaaa', 1, 2500);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan amount list refuses a different month day', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          cadence: 'MONTHLY',
          month_day: 1,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_AMOUNT',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            cadence: 'MONTHLY',
            month_day: 15,
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          cadence: 'MONTHLY',
          month_day: 1,
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanAmount('plan-aaaaaaaa', 1, 2500);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan amount reload refuses a different month day', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          cadence: 'MONTHLY',
          month_day: 1,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_AMOUNT',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            cadence: 'MONTHLY',
            month_day: 1,
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          cadence: 'MONTHLY',
          month_day: 15,
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanAmount('plan-aaaaaaaa', 1, 2500);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan amount list refuses a different status', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_AMOUNT',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            version: 2,
            status: 'PAUSED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanAmount('plan-aaaaaaaa', 1, 2500);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan amount reload refuses a different status', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_AMOUNT',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          version: 2,
          status: 'PAUSED',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanAmount('plan-aaaaaaaa', 1, 2500);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan amount list refuses a different effective date', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          amount_cents: 2500,
          month_day: 1,
          weekday: 0,
          effective_from: '2026-12-15',
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_AMOUNT',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            cadence: 'MONTHLY',
            next_due_date: '2026-12-01',
            amount_cents: 2500,
            month_day: 1,
            weekday: 0,
            effective_from: '2026-01-01',
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          amount_cents: 2500,
          month_day: 1,
          weekday: 0,
          effective_from: '2026-12-15',
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanAmount('plan-aaaaaaaa', 1, 2500);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan amount reload refuses a different effective date', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          amount_cents: 2500,
          month_day: 1,
          weekday: 0,
          effective_from: '2026-12-15',
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_AMOUNT',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            cadence: 'MONTHLY',
            next_due_date: '2026-12-01',
            amount_cents: 2500,
            month_day: 1,
            weekday: 0,
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          amount_cents: 2500,
          month_day: 1,
          weekday: 0,
          effective_from: '2026-01-01',
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanAmount('plan-aaaaaaaa', 1, 2500);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan amount list refuses a different last payment status', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          amount_cents: 2500,
          month_day: 1,
          weekday: 0,
          effective_from: '2026-12-15',
          last_payment_status: 'FAILED',
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_AMOUNT',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            cadence: 'MONTHLY',
            next_due_date: '2026-12-01',
            amount_cents: 2500,
            month_day: 1,
            weekday: 0,
            effective_from: '2026-12-15',
            last_payment_status: 'PENDING',
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          amount_cents: 2500,
          month_day: 1,
          weekday: 0,
          effective_from: '2026-12-15',
          last_payment_status: 'FAILED',
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanAmount('plan-aaaaaaaa', 1, 2500);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan amount reload refuses a different last payment status', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          amount_cents: 2500,
          month_day: 1,
          weekday: 0,
          effective_from: '2026-12-15',
          last_payment_status: 'FAILED',
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_AMOUNT',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            cadence: 'MONTHLY',
            next_due_date: '2026-12-01',
            amount_cents: 2500,
            month_day: 1,
            weekday: 0,
            effective_from: '2026-12-15',
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          amount_cents: 2500,
          month_day: 1,
          weekday: 0,
          effective_from: '2026-12-15',
          last_payment_status: 'PENDING',
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanAmount('plan-aaaaaaaa', 1, 2500);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan schedule change refuses a different plan', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {plan_id: 'plan-other', status: 'ACTIVE', action: 'CHANGE_SCHEDULE', charged: false, payment_attempted: false, scheduled_charge_enabled: false};
      },
      async listRecurringPlans() {
        reads += 1;
        return {items: []};
      },
      async getRecurringPlan() {
        reads += 1;
        return {plan_id: 'plan-aaaaaaaa', status: 'ACTIVE', charged: false, payment_attempted: false, scheduled_charge_enabled: false};
      }
    }
  });
  const changed = shell.changePlanSchedule('plan-aaaaaaaa', 1, 15);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan schedule change refuses a different month day', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          month_day: 1,
          status: 'ACTIVE',
          action: 'CHANGE_SCHEDULE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        reads += 1;
        return {items: []};
      },
      async getRecurringPlan() {
        reads += 1;
        return {plan_id: 'plan-aaaaaaaa', month_day: 15, status: 'ACTIVE', charged: false, payment_attempted: false, scheduled_charge_enabled: false};
      }
    }
  });
  const changed = shell.changePlanSchedule('plan-aaaaaaaa', 1, 15);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan schedule change list refuses a different effective date', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          month_day: 15,
          effective_from: '2026-12-15',
          status: 'ACTIVE',
          action: 'CHANGE_SCHEDULE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            month_day: 15,
            effective_from: '2026-01-01',
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          month_day: 15,
          effective_from: '2026-12-15',
          status: 'ACTIVE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      }
    }
  });
  const changed = shell.changePlanSchedule('plan-aaaaaaaa', 1, 15);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan schedule change reload refuses a different month day', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          month_day: 15,
          status: 'ACTIVE',
          action: 'CHANGE_SCHEDULE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {items: [{plan_id: 'plan-aaaaaaaa', status: 'ACTIVE', charged: false, payment_attempted: false, scheduled_charge_enabled: false}]};
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          month_day: 1,
          status: 'ACTIVE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      }
    }
  });
  const changed = shell.changePlanSchedule('plan-aaaaaaaa', 1, 15);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan schedule list refuses a different version', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          month_day: 15,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_SCHEDULE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            month_day: 15,
            version: 3,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          month_day: 15,
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanSchedule('plan-aaaaaaaa', 1, 15);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan schedule reload refuses a different version', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          month_day: 15,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_SCHEDULE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            month_day: 15,
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          month_day: 15,
          version: 3,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanSchedule('plan-aaaaaaaa', 1, 15);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan schedule list refuses a different parish', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          month_day: 15,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_SCHEDULE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-bbbbbbbb',
            month_day: 15,
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          month_day: 15,
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanSchedule('plan-aaaaaaaa', 1, 15);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan schedule reload refuses a different parish', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          month_day: 15,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_SCHEDULE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            month_day: 15,
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-bbbbbbbb',
          month_day: 15,
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanSchedule('plan-aaaaaaaa', 1, 15);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan schedule list refuses a different donor', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          month_day: 15,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_SCHEDULE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-bbbbbbbb',
            month_day: 15,
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          month_day: 15,
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanSchedule('plan-aaaaaaaa', 1, 15);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan schedule reload refuses a different donor', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          month_day: 15,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_SCHEDULE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            month_day: 15,
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-bbbbbbbb',
          month_day: 15,
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanSchedule('plan-aaaaaaaa', 1, 15);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan schedule list refuses a different fund', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          month_day: 15,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_SCHEDULE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            fund_id: 'fund-bbbbbbbb',
            month_day: 15,
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          month_day: 15,
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanSchedule('plan-aaaaaaaa', 1, 15);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan schedule reload refuses a different fund', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          month_day: 15,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_SCHEDULE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            month_day: 15,
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-bbbbbbbb',
          month_day: 15,
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanSchedule('plan-aaaaaaaa', 1, 15);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan schedule list refuses a different cadence', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          month_day: 15,
          cadence: 'MONTHLY',
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_SCHEDULE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            month_day: 15,
            cadence: 'WEEKLY',
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          month_day: 15,
          cadence: 'MONTHLY',
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanSchedule('plan-aaaaaaaa', 1, 15);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan schedule reload refuses a different cadence', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          month_day: 15,
          cadence: 'MONTHLY',
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_SCHEDULE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            month_day: 15,
            cadence: 'MONTHLY',
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          month_day: 15,
          cadence: 'WEEKLY',
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanSchedule('plan-aaaaaaaa', 1, 15);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan schedule list refuses a different next due date', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          month_day: 15,
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_SCHEDULE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            month_day: 15,
            cadence: 'MONTHLY',
            next_due_date: '2026-12-15',
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          month_day: 15,
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanSchedule('plan-aaaaaaaa', 1, 15);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan schedule reload refuses a different next due date', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          month_day: 15,
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_SCHEDULE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            month_day: 15,
            cadence: 'MONTHLY',
            next_due_date: '2026-12-01',
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          month_day: 15,
          cadence: 'MONTHLY',
          next_due_date: '2026-12-15',
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanSchedule('plan-aaaaaaaa', 1, 15);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan schedule list refuses a different weekday', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          month_day: 15,
          cadence: 'MONTHLY',
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_SCHEDULE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            month_day: 15,
            cadence: 'MONTHLY',
            weekday: 3,
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          month_day: 15,
          cadence: 'MONTHLY',
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanSchedule('plan-aaaaaaaa', 1, 15);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan schedule reload refuses a different weekday', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          month_day: 15,
          cadence: 'MONTHLY',
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_SCHEDULE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            month_day: 15,
            cadence: 'MONTHLY',
            weekday: 0,
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          month_day: 15,
          cadence: 'MONTHLY',
          weekday: 3,
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanSchedule('plan-aaaaaaaa', 1, 15);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan schedule list refuses a different status', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          month_day: 15,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_SCHEDULE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            month_day: 15,
            version: 2,
            status: 'PAUSED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          month_day: 15,
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanSchedule('plan-aaaaaaaa', 1, 15);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan schedule reload refuses a different status', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          month_day: 15,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_SCHEDULE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            month_day: 15,
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          month_day: 15,
          version: 2,
          status: 'PAUSED',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanSchedule('plan-aaaaaaaa', 1, 15);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan schedule list refuses a different amount', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          amount_cents: 2500,
          month_day: 15,
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_SCHEDULE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            cadence: 'MONTHLY',
            next_due_date: '2026-12-01',
            amount_cents: 1500,
            month_day: 15,
            weekday: 0,
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          amount_cents: 2500,
          month_day: 15,
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanSchedule('plan-aaaaaaaa', 1, 15);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan schedule reload refuses a different amount', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          amount_cents: 2500,
          month_day: 15,
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_SCHEDULE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            cadence: 'MONTHLY',
            next_due_date: '2026-12-01',
            month_day: 15,
            weekday: 0,
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          amount_cents: 1500,
          month_day: 15,
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanSchedule('plan-aaaaaaaa', 1, 15);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan schedule list refuses a different last payment status', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          amount_cents: 2500,
          month_day: 15,
          last_payment_status: 'FAILED',
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_SCHEDULE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            cadence: 'MONTHLY',
            next_due_date: '2026-12-01',
            amount_cents: 2500,
            month_day: 15,
            last_payment_status: 'PENDING',
            weekday: 0,
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          amount_cents: 2500,
          month_day: 15,
          last_payment_status: 'FAILED',
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanSchedule('plan-aaaaaaaa', 1, 15);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan schedule reload refuses a different last payment status', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          amount_cents: 2500,
          month_day: 15,
          last_payment_status: 'FAILED',
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_SCHEDULE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            cadence: 'MONTHLY',
            next_due_date: '2026-12-01',
            amount_cents: 2500,
            month_day: 15,
            weekday: 0,
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          amount_cents: 2500,
          month_day: 15,
          last_payment_status: 'PENDING',
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanSchedule('plan-aaaaaaaa', 1, 15);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan weekday change refuses a different plan', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {plan_id: 'plan-other', status: 'ACTIVE', action: 'CHANGE_SCHEDULE', charged: false, payment_attempted: false, scheduled_charge_enabled: false};
      },
      async listRecurringPlans() {
        reads += 1;
        return {items: []};
      },
      async getRecurringPlan() {
        reads += 1;
        return {plan_id: 'plan-aaaaaaaa', status: 'ACTIVE', charged: false, payment_attempted: false, scheduled_charge_enabled: false};
      }
    }
  });
  const changed = shell.changePlanWeekday('plan-aaaaaaaa', 1, 0);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan weekday change refuses a different weekday', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          weekday: 3,
          status: 'ACTIVE',
          action: 'CHANGE_SCHEDULE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        reads += 1;
        return {items: []};
      },
      async getRecurringPlan() {
        reads += 1;
        return {plan_id: 'plan-aaaaaaaa', weekday: 0, status: 'ACTIVE', charged: false, payment_attempted: false, scheduled_charge_enabled: false};
      }
    }
  });
  const changed = shell.changePlanWeekday('plan-aaaaaaaa', 1, 0);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan weekday change reload refuses a different weekday', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          weekday: 0,
          status: 'ACTIVE',
          action: 'CHANGE_SCHEDULE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {items: [{plan_id: 'plan-aaaaaaaa', status: 'ACTIVE', charged: false, payment_attempted: false, scheduled_charge_enabled: false}]};
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          weekday: 3,
          status: 'ACTIVE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      }
    }
  });
  const changed = shell.changePlanWeekday('plan-aaaaaaaa', 1, 0);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan weekday list refuses a different version', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_SCHEDULE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            weekday: 0,
            version: 3,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanWeekday('plan-aaaaaaaa', 1, 0);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan weekday reload refuses a different version', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_SCHEDULE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            weekday: 0,
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          weekday: 0,
          version: 3,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanWeekday('plan-aaaaaaaa', 1, 0);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan weekday list refuses a different parish', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_SCHEDULE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-bbbbbbbb',
            weekday: 0,
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanWeekday('plan-aaaaaaaa', 1, 0);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan weekday reload refuses a different parish', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_SCHEDULE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            weekday: 0,
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-bbbbbbbb',
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanWeekday('plan-aaaaaaaa', 1, 0);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan weekday list refuses a different donor', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_SCHEDULE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-bbbbbbbb',
            weekday: 0,
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanWeekday('plan-aaaaaaaa', 1, 0);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan weekday reload refuses a different donor', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_SCHEDULE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            weekday: 0,
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-bbbbbbbb',
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanWeekday('plan-aaaaaaaa', 1, 0);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan weekday list refuses a different fund', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_SCHEDULE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-bbbbbbbb',
            weekday: 0,
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanWeekday('plan-aaaaaaaa', 1, 0);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan weekday reload refuses a different fund', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_SCHEDULE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            weekday: 0,
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-bbbbbbbb',
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanWeekday('plan-aaaaaaaa', 1, 0);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan weekday list refuses a different cadence', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_SCHEDULE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            cadence: 'WEEKLY',
            weekday: 0,
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanWeekday('plan-aaaaaaaa', 1, 0);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan weekday reload refuses a different cadence', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_SCHEDULE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            weekday: 0,
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'WEEKLY',
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanWeekday('plan-aaaaaaaa', 1, 0);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan weekday list refuses a different next due date', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_SCHEDULE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            cadence: 'MONTHLY',
            next_due_date: '2026-12-08',
            weekday: 0,
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanWeekday('plan-aaaaaaaa', 1, 0);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan weekday reload refuses a different next due date', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_SCHEDULE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            cadence: 'MONTHLY',
            weekday: 0,
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          next_due_date: '2026-12-08',
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanWeekday('plan-aaaaaaaa', 1, 0);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan weekday list refuses a different status', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_SCHEDULE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            cadence: 'MONTHLY',
            next_due_date: '2026-12-01',
            weekday: 0,
            version: 2,
            status: 'PAUSED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanWeekday('plan-aaaaaaaa', 1, 0);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan weekday reload refuses a different status', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_SCHEDULE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            cadence: 'MONTHLY',
            next_due_date: '2026-12-01',
            weekday: 0,
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          weekday: 0,
          version: 2,
          status: 'PAUSED',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanWeekday('plan-aaaaaaaa', 1, 0);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan weekday list refuses a different amount', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          amount_cents: 2500,
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_SCHEDULE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            cadence: 'MONTHLY',
            next_due_date: '2026-12-01',
            amount_cents: 1500,
            weekday: 0,
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          amount_cents: 2500,
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanWeekday('plan-aaaaaaaa', 1, 0);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan weekday reload refuses a different amount', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          amount_cents: 2500,
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_SCHEDULE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            cadence: 'MONTHLY',
            next_due_date: '2026-12-01',
            weekday: 0,
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          amount_cents: 1500,
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanWeekday('plan-aaaaaaaa', 1, 0);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan weekday list refuses a different month day', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          amount_cents: 2500,
          month_day: 1,
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_SCHEDULE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            cadence: 'MONTHLY',
            next_due_date: '2026-12-01',
            amount_cents: 2500,
            month_day: 15,
            weekday: 0,
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          amount_cents: 2500,
          month_day: 1,
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanWeekday('plan-aaaaaaaa', 1, 0);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan weekday reload refuses a different month day', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          amount_cents: 2500,
          month_day: 1,
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_SCHEDULE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            cadence: 'MONTHLY',
            next_due_date: '2026-12-01',
            amount_cents: 2500,
            weekday: 0,
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          amount_cents: 2500,
          month_day: 15,
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanWeekday('plan-aaaaaaaa', 1, 0);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan weekday list refuses a different last payment status', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          amount_cents: 2500,
          month_day: 1,
          last_payment_status: 'FAILED',
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_SCHEDULE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            cadence: 'MONTHLY',
            next_due_date: '2026-12-01',
            amount_cents: 2500,
            month_day: 1,
            last_payment_status: 'PENDING',
            weekday: 0,
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          amount_cents: 2500,
          month_day: 1,
          last_payment_status: 'FAILED',
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanWeekday('plan-aaaaaaaa', 1, 0);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan weekday reload refuses a different last payment status', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          amount_cents: 2500,
          month_day: 1,
          last_payment_status: 'FAILED',
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          action: 'CHANGE_SCHEDULE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            cadence: 'MONTHLY',
            next_due_date: '2026-12-01',
            amount_cents: 2500,
            month_day: 1,
            weekday: 0,
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          amount_cents: 2500,
          month_day: 1,
          last_payment_status: 'PENDING',
          weekday: 0,
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const changed = shell.changePlanWeekday('plan-aaaaaaaa', 1, 0);
  assert.equal(shell.getView().phase, 'loading');
  const done = await changed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan resume refuses a different plan', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {plan_id: 'plan-other', status: 'ACTIVE', action: 'RESUME', charged: false, payment_attempted: false, scheduled_charge_enabled: false};
      },
      async listRecurringPlans() {
        reads += 1;
        return {items: []};
      },
      async getRecurringPlan() {
        reads += 1;
        return {plan_id: 'plan-aaaaaaaa', status: 'ACTIVE', charged: false, payment_attempted: false, scheduled_charge_enabled: false};
      }
    }
  });
  const resumed = shell.resumePlan('plan-aaaaaaaa', 2);
  assert.equal(shell.getView().phase, 'loading');
  const done = await resumed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan resume list refuses a different effective date', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          status: 'ACTIVE',
          action: 'RESUME',
          effective_from: '2026-12-15',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            status: 'ACTIVE',
            effective_from: '2026-01-01',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          status: 'ACTIVE',
          effective_from: '2026-12-15',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      }
    }
  });
  const resumed = shell.resumePlan('plan-aaaaaaaa', 2);
  assert.equal(shell.getView().phase, 'loading');
  const done = await resumed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan resume reload refuses a different plan', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {plan_id: 'plan-aaaaaaaa', status: 'ACTIVE', action: 'RESUME', charged: false, payment_attempted: false, scheduled_charge_enabled: false};
      },
      async listRecurringPlans() {
        return {items: [{plan_id: 'plan-aaaaaaaa', status: 'ACTIVE', charged: false, payment_attempted: false, scheduled_charge_enabled: false}]};
      },
      async getRecurringPlan() {
        reads += 1;
        return {plan_id: 'plan-other', status: 'ACTIVE', charged: false, payment_attempted: false, scheduled_charge_enabled: false};
      }
    }
  });
  const resumed = shell.resumePlan('plan-aaaaaaaa', 2);
  assert.equal(shell.getView().phase, 'loading');
  const done = await resumed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan resume list refuses a different amount', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          effective_from: '2026-12-15',
          status: 'ACTIVE',
          action: 'RESUME',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 1500,
            effective_from: '2026-12-15',
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          effective_from: '2026-12-15',
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const resumed = shell.resumePlan('plan-aaaaaaaa', 2);
  assert.equal(shell.getView().phase, 'loading');
  const done = await resumed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan resume reload refuses a different amount', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          effective_from: '2026-12-15',
          status: 'ACTIVE',
          action: 'RESUME',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            effective_from: '2026-12-15',
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 1500,
          effective_from: '2026-12-15',
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const resumed = shell.resumePlan('plan-aaaaaaaa', 2);
  assert.equal(shell.getView().phase, 'loading');
  const done = await resumed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan resume list refuses a different weekday', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 0,
          effective_from: '2026-12-15',
          status: 'ACTIVE',
          action: 'RESUME',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 1,
            effective_from: '2026-12-15',
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 0,
          effective_from: '2026-12-15',
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const resumed = shell.resumePlan('plan-aaaaaaaa', 2);
  assert.equal(shell.getView().phase, 'loading');
  const done = await resumed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan resume reload refuses a different weekday', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 0,
          effective_from: '2026-12-15',
          status: 'ACTIVE',
          action: 'RESUME',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            effective_from: '2026-12-15',
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 1,
          effective_from: '2026-12-15',
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const resumed = shell.resumePlan('plan-aaaaaaaa', 2);
  assert.equal(shell.getView().phase, 'loading');
  const done = await resumed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan resume list refuses a different month day', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 0,
          month_day: 1,
          effective_from: '2026-12-15',
          status: 'ACTIVE',
          action: 'RESUME',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 0,
            month_day: 15,
            effective_from: '2026-12-15',
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 0,
          month_day: 1,
          effective_from: '2026-12-15',
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const resumed = shell.resumePlan('plan-aaaaaaaa', 2);
  assert.equal(shell.getView().phase, 'loading');
  const done = await resumed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan resume reload refuses a different month day', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 0,
          month_day: 1,
          effective_from: '2026-12-15',
          status: 'ACTIVE',
          action: 'RESUME',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 0,
            effective_from: '2026-12-15',
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 0,
          month_day: 15,
          effective_from: '2026-12-15',
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const resumed = shell.resumePlan('plan-aaaaaaaa', 2);
  assert.equal(shell.getView().phase, 'loading');
  const done = await resumed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan resume list refuses a different last payment status', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 0,
          month_day: 1,
          effective_from: '2026-12-15',
          last_payment_status: 'FAILED',
          status: 'ACTIVE',
          action: 'RESUME',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 0,
            month_day: 1,
            effective_from: '2026-12-15',
            last_payment_status: 'PENDING',
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 0,
          month_day: 1,
          effective_from: '2026-12-15',
          last_payment_status: 'FAILED',
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const resumed = shell.resumePlan('plan-aaaaaaaa', 2);
  assert.equal(shell.getView().phase, 'loading');
  const done = await resumed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan resume reload refuses a different last payment status', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 0,
          month_day: 1,
          effective_from: '2026-12-15',
          last_payment_status: 'FAILED',
          status: 'ACTIVE',
          action: 'RESUME',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 0,
            month_day: 1,
            effective_from: '2026-12-15',
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 0,
          month_day: 1,
          effective_from: '2026-12-15',
          last_payment_status: 'PENDING',
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const resumed = shell.resumePlan('plan-aaaaaaaa', 2);
  assert.equal(shell.getView().phase, 'loading');
  const done = await resumed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan resume list refuses a different version', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 0,
          month_day: 1,
          effective_from: '2026-12-15',
          last_payment_status: 'FAILED',
          version: 2,
          status: 'ACTIVE',
          action: 'RESUME',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 0,
            month_day: 1,
            effective_from: '2026-12-15',
            last_payment_status: 'FAILED',
            version: 3,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 0,
          month_day: 1,
          effective_from: '2026-12-15',
          last_payment_status: 'FAILED',
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const resumed = shell.resumePlan('plan-aaaaaaaa', 2);
  assert.equal(shell.getView().phase, 'loading');
  const done = await resumed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan resume reload refuses a different version', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 0,
          month_day: 1,
          effective_from: '2026-12-15',
          last_payment_status: 'FAILED',
          version: 2,
          status: 'ACTIVE',
          action: 'RESUME',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 0,
            month_day: 1,
            effective_from: '2026-12-15',
            last_payment_status: 'FAILED',
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 0,
          month_day: 1,
          effective_from: '2026-12-15',
          last_payment_status: 'FAILED',
          version: 3,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const resumed = shell.resumePlan('plan-aaaaaaaa', 2);
  assert.equal(shell.getView().phase, 'loading');
  const done = await resumed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan resume list refuses a different parish', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          amount_cents: 2500,
          weekday: 0,
          month_day: 1,
          effective_from: '2026-12-15',
          last_payment_status: 'FAILED',
          version: 2,
          status: 'ACTIVE',
          action: 'RESUME',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-bbbbbbbb',
            amount_cents: 2500,
            weekday: 0,
            month_day: 1,
            effective_from: '2026-12-15',
            last_payment_status: 'FAILED',
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          amount_cents: 2500,
          weekday: 0,
          month_day: 1,
          effective_from: '2026-12-15',
          last_payment_status: 'FAILED',
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const resumed = shell.resumePlan('plan-aaaaaaaa', 2);
  assert.equal(shell.getView().phase, 'loading');
  const done = await resumed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan resume reload refuses a different parish', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          amount_cents: 2500,
          weekday: 0,
          month_day: 1,
          effective_from: '2026-12-15',
          last_payment_status: 'FAILED',
          version: 2,
          status: 'ACTIVE',
          action: 'RESUME',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            amount_cents: 2500,
            weekday: 0,
            month_day: 1,
            effective_from: '2026-12-15',
            last_payment_status: 'FAILED',
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-bbbbbbbb',
          amount_cents: 2500,
          weekday: 0,
          month_day: 1,
          effective_from: '2026-12-15',
          last_payment_status: 'FAILED',
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const resumed = shell.resumePlan('plan-aaaaaaaa', 2);
  assert.equal(shell.getView().phase, 'loading');
  const done = await resumed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan resume list refuses a different donor', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          amount_cents: 2500,
          weekday: 0,
          month_day: 1,
          effective_from: '2026-12-15',
          last_payment_status: 'FAILED',
          version: 2,
          status: 'ACTIVE',
          action: 'RESUME',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-bbbbbbbb',
            amount_cents: 2500,
            weekday: 0,
            month_day: 1,
            effective_from: '2026-12-15',
            last_payment_status: 'FAILED',
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          amount_cents: 2500,
          weekday: 0,
          month_day: 1,
          effective_from: '2026-12-15',
          last_payment_status: 'FAILED',
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const resumed = shell.resumePlan('plan-aaaaaaaa', 2);
  assert.equal(shell.getView().phase, 'loading');
  const done = await resumed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan resume reload refuses a different donor', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          amount_cents: 2500,
          weekday: 0,
          month_day: 1,
          effective_from: '2026-12-15',
          last_payment_status: 'FAILED',
          version: 2,
          status: 'ACTIVE',
          action: 'RESUME',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            amount_cents: 2500,
            weekday: 0,
            month_day: 1,
            effective_from: '2026-12-15',
            last_payment_status: 'FAILED',
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-bbbbbbbb',
          amount_cents: 2500,
          weekday: 0,
          month_day: 1,
          effective_from: '2026-12-15',
          last_payment_status: 'FAILED',
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const resumed = shell.resumePlan('plan-aaaaaaaa', 2);
  assert.equal(shell.getView().phase, 'loading');
  const done = await resumed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan resume list refuses a different fund', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          weekday: 0,
          month_day: 1,
          effective_from: '2026-12-15',
          last_payment_status: 'FAILED',
          version: 2,
          status: 'ACTIVE',
          action: 'RESUME',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-bbbbbbbb',
            amount_cents: 2500,
            weekday: 0,
            month_day: 1,
            effective_from: '2026-12-15',
            last_payment_status: 'FAILED',
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          weekday: 0,
          month_day: 1,
          effective_from: '2026-12-15',
          last_payment_status: 'FAILED',
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const resumed = shell.resumePlan('plan-aaaaaaaa', 2);
  assert.equal(shell.getView().phase, 'loading');
  const done = await resumed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan resume reload refuses a different fund', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          weekday: 0,
          month_day: 1,
          effective_from: '2026-12-15',
          last_payment_status: 'FAILED',
          version: 2,
          status: 'ACTIVE',
          action: 'RESUME',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            amount_cents: 2500,
            weekday: 0,
            month_day: 1,
            effective_from: '2026-12-15',
            last_payment_status: 'FAILED',
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-bbbbbbbb',
          amount_cents: 2500,
          weekday: 0,
          month_day: 1,
          effective_from: '2026-12-15',
          last_payment_status: 'FAILED',
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const resumed = shell.resumePlan('plan-aaaaaaaa', 2);
  assert.equal(shell.getView().phase, 'loading');
  const done = await resumed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan resume list refuses a different cadence', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          amount_cents: 2500,
          weekday: 0,
          month_day: 1,
          effective_from: '2026-12-15',
          last_payment_status: 'FAILED',
          version: 2,
          status: 'ACTIVE',
          action: 'RESUME',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            cadence: 'WEEKLY',
            amount_cents: 2500,
            weekday: 0,
            month_day: 1,
            effective_from: '2026-12-15',
            last_payment_status: 'FAILED',
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          amount_cents: 2500,
          weekday: 0,
          month_day: 1,
          effective_from: '2026-12-15',
          last_payment_status: 'FAILED',
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const resumed = shell.resumePlan('plan-aaaaaaaa', 2);
  assert.equal(shell.getView().phase, 'loading');
  const done = await resumed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan resume reload refuses a different cadence', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          amount_cents: 2500,
          weekday: 0,
          month_day: 1,
          effective_from: '2026-12-15',
          last_payment_status: 'FAILED',
          version: 2,
          status: 'ACTIVE',
          action: 'RESUME',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            weekday: 0,
            month_day: 1,
            effective_from: '2026-12-15',
            last_payment_status: 'FAILED',
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'WEEKLY',
          amount_cents: 2500,
          weekday: 0,
          month_day: 1,
          effective_from: '2026-12-15',
          last_payment_status: 'FAILED',
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const resumed = shell.resumePlan('plan-aaaaaaaa', 2);
  assert.equal(shell.getView().phase, 'loading');
  const done = await resumed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan resume list refuses a different next due date', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          amount_cents: 2500,
          weekday: 0,
          month_day: 1,
          effective_from: '2026-12-15',
          last_payment_status: 'FAILED',
          version: 2,
          status: 'ACTIVE',
          action: 'RESUME',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            cadence: 'MONTHLY',
            next_due_date: '2026-12-08',
            amount_cents: 2500,
            weekday: 0,
            month_day: 1,
            effective_from: '2026-12-15',
            last_payment_status: 'FAILED',
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          amount_cents: 2500,
          weekday: 0,
          month_day: 1,
          effective_from: '2026-12-15',
          last_payment_status: 'FAILED',
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const resumed = shell.resumePlan('plan-aaaaaaaa', 2);
  assert.equal(shell.getView().phase, 'loading');
  const done = await resumed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan resume reload refuses a different next due date', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          amount_cents: 2500,
          weekday: 0,
          month_day: 1,
          effective_from: '2026-12-15',
          last_payment_status: 'FAILED',
          version: 2,
          status: 'ACTIVE',
          action: 'RESUME',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            cadence: 'MONTHLY',
            amount_cents: 2500,
            weekday: 0,
            month_day: 1,
            effective_from: '2026-12-15',
            last_payment_status: 'FAILED',
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          next_due_date: '2026-12-08',
          amount_cents: 2500,
          weekday: 0,
          month_day: 1,
          effective_from: '2026-12-15',
          last_payment_status: 'FAILED',
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const resumed = shell.resumePlan('plan-aaaaaaaa', 2);
  assert.equal(shell.getView().phase, 'loading');
  const done = await resumed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan resume list refuses a different status', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          amount_cents: 2500,
          weekday: 0,
          month_day: 1,
          effective_from: '2026-12-15',
          last_payment_status: 'FAILED',
          version: 2,
          status: 'ACTIVE',
          action: 'RESUME',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            cadence: 'MONTHLY',
            next_due_date: '2026-12-01',
            amount_cents: 2500,
            weekday: 0,
            month_day: 1,
            effective_from: '2026-12-15',
            last_payment_status: 'FAILED',
            version: 2,
            status: 'PAUSED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          amount_cents: 2500,
          weekday: 0,
          month_day: 1,
          effective_from: '2026-12-15',
          last_payment_status: 'FAILED',
          version: 2,
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const resumed = shell.resumePlan('plan-aaaaaaaa', 2);
  assert.equal(shell.getView().phase, 'loading');
  const done = await resumed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan resume reload refuses a different status', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          amount_cents: 2500,
          weekday: 0,
          month_day: 1,
          effective_from: '2026-12-15',
          last_payment_status: 'FAILED',
          version: 2,
          status: 'ACTIVE',
          action: 'RESUME',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            cadence: 'MONTHLY',
            next_due_date: '2026-12-01',
            amount_cents: 2500,
            weekday: 0,
            month_day: 1,
            effective_from: '2026-12-15',
            last_payment_status: 'FAILED',
            version: 2,
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          cadence: 'MONTHLY',
          next_due_date: '2026-12-01',
          amount_cents: 2500,
          weekday: 0,
          month_day: 1,
          effective_from: '2026-12-15',
          last_payment_status: 'FAILED',
          version: 2,
          status: 'PAUSED',
          charged: false
        };
      }
    }
  });
  const resumed = shell.resumePlan('plan-aaaaaaaa', 2);
  assert.equal(shell.getView().phase, 'loading');
  const done = await resumed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan pause refuses a plan that stays active', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {plan_id: 'plan-aaaaaaaa', status: 'ACTIVE', action: 'PAUSE', charged: false, payment_attempted: false, scheduled_charge_enabled: false};
      },
      async listRecurringPlans() {
        reads += 1;
        return {items: []};
      },
      async getRecurringPlan() {
        reads += 1;
        return {plan_id: 'plan-aaaaaaaa', status: 'PAUSED', charged: false, payment_attempted: false, scheduled_charge_enabled: false};
      }
    }
  });
  const paused = shell.pausePlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await paused;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan pause reload refuses a plan that stays active', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {plan_id: 'plan-aaaaaaaa', status: 'PAUSED', action: 'PAUSE', charged: false, payment_attempted: false, scheduled_charge_enabled: false};
      },
      async listRecurringPlans() {
        return {items: [{plan_id: 'plan-aaaaaaaa', status: 'PAUSED', charged: false, payment_attempted: false, scheduled_charge_enabled: false}]};
      },
      async getRecurringPlan() {
        reads += 1;
        return {plan_id: 'plan-aaaaaaaa', status: 'ACTIVE', charged: false, payment_attempted: false, scheduled_charge_enabled: false};
      }
    }
  });
  const paused = shell.pausePlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await paused;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan pause list refuses a different amount', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          status: 'PAUSED',
          action: 'PAUSE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 1500,
            status: 'PAUSED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          status: 'PAUSED',
          charged: false
        };
      }
    }
  });
  const paused = shell.pausePlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await paused;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan pause reload refuses a different amount', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          status: 'PAUSED',
          action: 'PAUSE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            status: 'PAUSED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 1500,
          status: 'PAUSED',
          charged: false
        };
      }
    }
  });
  const paused = shell.pausePlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await paused;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan pause list refuses a different weekday', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          status: 'PAUSED',
          action: 'PAUSE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 3,
            status: 'PAUSED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          status: 'PAUSED',
          charged: false
        };
      }
    }
  });
  const paused = shell.pausePlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await paused;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan pause reload refuses a different weekday', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          status: 'PAUSED',
          action: 'PAUSE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            status: 'PAUSED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 3,
          status: 'PAUSED',
          charged: false
        };
      }
    }
  });
  const paused = shell.pausePlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await paused;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan pause list refuses a different month day', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          status: 'PAUSED',
          action: 'PAUSE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 16,
            status: 'PAUSED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          status: 'PAUSED',
          charged: false
        };
      }
    }
  });
  const paused = shell.pausePlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await paused;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan pause reload refuses a different month day', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          status: 'PAUSED',
          action: 'PAUSE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            status: 'PAUSED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 16,
          status: 'PAUSED',
          charged: false
        };
      }
    }
  });
  const paused = shell.pausePlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await paused;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan pause list refuses a different effective date', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          status: 'PAUSED',
          action: 'PAUSE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-16',
            status: 'PAUSED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          status: 'PAUSED',
          charged: false
        };
      }
    }
  });
  const paused = shell.pausePlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await paused;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan pause reload refuses a different effective date', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          status: 'PAUSED',
          action: 'PAUSE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            status: 'PAUSED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-16',
          status: 'PAUSED',
          charged: false
        };
      }
    }
  });
  const paused = shell.pausePlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await paused;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan pause list refuses a different last payment status', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          status: 'PAUSED',
          action: 'PAUSE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            last_payment_status: 'FAILED',
            status: 'PAUSED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          status: 'PAUSED',
          charged: false
        };
      }
    }
  });
  const paused = shell.pausePlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await paused;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan pause reload refuses a different last payment status', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          status: 'PAUSED',
          action: 'PAUSE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            status: 'PAUSED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'FAILED',
          status: 'PAUSED',
          charged: false
        };
      }
    }
  });
  const paused = shell.pausePlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await paused;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan pause list refuses a different version', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          status: 'PAUSED',
          action: 'PAUSE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            last_payment_status: 'NONE',
            version: 5,
            status: 'PAUSED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          status: 'PAUSED',
          charged: false
        };
      }
    }
  });
  const paused = shell.pausePlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await paused;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan pause reload refuses a different version', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          status: 'PAUSED',
          action: 'PAUSE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            last_payment_status: 'NONE',
            status: 'PAUSED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 5,
          status: 'PAUSED',
          charged: false
        };
      }
    }
  });
  const paused = shell.pausePlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await paused;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan pause list refuses a different parish', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          status: 'PAUSED',
          action: 'PAUSE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            last_payment_status: 'NONE',
            version: 4,
            parish_id: 'parish-west',
            status: 'PAUSED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          status: 'PAUSED',
          charged: false
        };
      }
    }
  });
  const paused = shell.pausePlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await paused;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan pause reload refuses a different parish', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          status: 'PAUSED',
          action: 'PAUSE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            last_payment_status: 'NONE',
            version: 4,
            status: 'PAUSED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-west',
          status: 'PAUSED',
          charged: false
        };
      }
    }
  });
  const paused = shell.pausePlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await paused;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan pause list refuses a different donor', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          status: 'PAUSED',
          action: 'PAUSE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            last_payment_status: 'NONE',
            version: 4,
            parish_id: 'parish-east',
            donor_subject: 'donor-other',
            status: 'PAUSED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          status: 'PAUSED',
          charged: false
        };
      }
    }
  });
  const paused = shell.pausePlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await paused;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan pause reload refuses a different donor', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          status: 'PAUSED',
          action: 'PAUSE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            last_payment_status: 'NONE',
            version: 4,
            parish_id: 'parish-east',
            status: 'PAUSED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-other',
          status: 'PAUSED',
          charged: false
        };
      }
    }
  });
  const paused = shell.pausePlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await paused;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan pause list refuses a different fund', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-general',
          status: 'PAUSED',
          action: 'PAUSE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            last_payment_status: 'NONE',
            version: 4,
            parish_id: 'parish-east',
            donor_subject: 'donor-pat',
            fund_id: 'fund-building',
            status: 'PAUSED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-general',
          status: 'PAUSED',
          charged: false
        };
      }
    }
  });
  const paused = shell.pausePlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await paused;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan pause reload refuses a different fund', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-general',
          status: 'PAUSED',
          action: 'PAUSE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            last_payment_status: 'NONE',
            version: 4,
            parish_id: 'parish-east',
            donor_subject: 'donor-pat',
            status: 'PAUSED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-building',
          status: 'PAUSED',
          charged: false
        };
      }
    }
  });
  const paused = shell.pausePlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await paused;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan pause list refuses a different cadence', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-general',
          cadence: 'WEEKLY',
          status: 'PAUSED',
          action: 'PAUSE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            last_payment_status: 'NONE',
            version: 4,
            parish_id: 'parish-east',
            donor_subject: 'donor-pat',
            fund_id: 'fund-general',
            cadence: 'MONTHLY',
            status: 'PAUSED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-general',
          cadence: 'WEEKLY',
          status: 'PAUSED',
          charged: false
        };
      }
    }
  });
  const paused = shell.pausePlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await paused;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan pause reload refuses a different cadence', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-general',
          cadence: 'WEEKLY',
          status: 'PAUSED',
          action: 'PAUSE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            last_payment_status: 'NONE',
            version: 4,
            parish_id: 'parish-east',
            donor_subject: 'donor-pat',
            fund_id: 'fund-general',
            status: 'PAUSED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-general',
          cadence: 'MONTHLY',
          status: 'PAUSED',
          charged: false
        };
      }
    }
  });
  const paused = shell.pausePlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await paused;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan pause list refuses a different next due date', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-general',
          cadence: 'WEEKLY',
          next_due_date: '2026-12-20',
          status: 'PAUSED',
          action: 'PAUSE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            last_payment_status: 'NONE',
            version: 4,
            parish_id: 'parish-east',
            donor_subject: 'donor-pat',
            fund_id: 'fund-general',
            cadence: 'WEEKLY',
            next_due_date: '2026-12-27',
            status: 'PAUSED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-general',
          cadence: 'WEEKLY',
          next_due_date: '2026-12-20',
          status: 'PAUSED',
          charged: false
        };
      }
    }
  });
  const paused = shell.pausePlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await paused;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan pause reload refuses a different next due date', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-general',
          cadence: 'WEEKLY',
          next_due_date: '2026-12-20',
          status: 'PAUSED',
          action: 'PAUSE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            last_payment_status: 'NONE',
            version: 4,
            parish_id: 'parish-east',
            donor_subject: 'donor-pat',
            fund_id: 'fund-general',
            cadence: 'WEEKLY',
            status: 'PAUSED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-general',
          cadence: 'WEEKLY',
          next_due_date: '2026-12-27',
          status: 'PAUSED',
          charged: false
        };
      }
    }
  });
  const paused = shell.pausePlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await paused;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory plan pause list refuses a different status', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-general',
          cadence: 'WEEKLY',
          next_due_date: '2026-12-20',
          status: 'PAUSED',
          action: 'PAUSE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            last_payment_status: 'NONE',
            version: 4,
            parish_id: 'parish-east',
            donor_subject: 'donor-pat',
            fund_id: 'fund-general',
            cadence: 'WEEKLY',
            next_due_date: '2026-12-20',
            status: 'ACTIVE',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-general',
          cadence: 'WEEKLY',
          next_due_date: '2026-12-20',
          status: 'PAUSED',
          charged: false
        };
      }
    }
  });
  const paused = shell.pausePlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await paused;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory plan pause reload refuses a different status', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async changeRecurringPlan() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-general',
          cadence: 'WEEKLY',
          next_due_date: '2026-12-20',
          status: 'PAUSED',
          action: 'PAUSE',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            last_payment_status: 'NONE',
            version: 4,
            parish_id: 'parish-east',
            donor_subject: 'donor-pat',
            fund_id: 'fund-general',
            cadence: 'WEEKLY',
            next_due_date: '2026-12-20',
            status: 'PAUSED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          last_payment_status: 'NONE',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-general',
          cadence: 'WEEKLY',
          next_due_date: '2026-12-20',
          status: 'ACTIVE',
          charged: false
        };
      }
    }
  });
  const paused = shell.pausePlan('plan-aaaaaaaa', 1);
  assert.equal(shell.getView().phase, 'loading');
  const done = await paused;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory failed payment refuses a different plan', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async recordFailedPayment() {
        return {plan_id: 'plan-other', status: 'ACTIVE', last_payment_status: 'FAILED', charged: false, payment_attempted: false, scheduled_charge_enabled: false};
      },
      async listRecurringPlans() {
        reads += 1;
        return {items: []};
      },
      async getRecurringPlan() {
        reads += 1;
        return {plan_id: 'plan-aaaaaaaa', status: 'ACTIVE', last_payment_status: 'FAILED', charged: false, payment_attempted: false, scheduled_charge_enabled: false};
      }
    }
  });
  const failed = shell.recordFailedPayment('plan-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory failed payment list refuses a status that is not failed', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async recordFailedPayment() {
        return {plan_id: 'plan-aaaaaaaa', status: 'ACTIVE', last_payment_status: 'FAILED', charged: false, payment_attempted: false, scheduled_charge_enabled: false};
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            status: 'ACTIVE',
            last_payment_status: 'PENDING',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {plan_id: 'plan-aaaaaaaa', status: 'ACTIVE', last_payment_status: 'FAILED', charged: false, payment_attempted: false, scheduled_charge_enabled: false};
      }
    }
  });
  const failed = shell.recordFailedPayment('plan-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory failed payment reload refuses a different plan', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async recordFailedPayment() {
        return {plan_id: 'plan-aaaaaaaa', status: 'ACTIVE', last_payment_status: 'FAILED', charged: false, payment_attempted: false, scheduled_charge_enabled: false};
      },
      async listRecurringPlans() {
        return {items: [{plan_id: 'plan-aaaaaaaa', status: 'ACTIVE', last_payment_status: 'FAILED', charged: false, payment_attempted: false, scheduled_charge_enabled: false}]};
      },
      async getRecurringPlan() {
        reads += 1;
        return {plan_id: 'plan-other', status: 'ACTIVE', last_payment_status: 'FAILED', charged: false, payment_attempted: false, scheduled_charge_enabled: false};
      }
    }
  });
  const failed = shell.recordFailedPayment('plan-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory failed payment refuses a status that is not failed', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async recordFailedPayment() {
        return {plan_id: 'plan-aaaaaaaa', status: 'ACTIVE', last_payment_status: 'PENDING', charged: false, payment_attempted: false, scheduled_charge_enabled: false};
      },
      async listRecurringPlans() {
        reads += 1;
        return {items: []};
      },
      async getRecurringPlan() {
        reads += 1;
        return {plan_id: 'plan-aaaaaaaa', status: 'ACTIVE', last_payment_status: 'FAILED', charged: false, payment_attempted: false, scheduled_charge_enabled: false};
      }
    }
  });
  const failed = shell.recordFailedPayment('plan-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory failed payment list refuses a different amount', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async recordFailedPayment() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          status: 'ACTIVE',
          last_payment_status: 'FAILED',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 1500,
            status: 'ACTIVE',
            last_payment_status: 'FAILED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          status: 'ACTIVE',
          last_payment_status: 'FAILED',
          charged: false
        };
      }
    }
  });
  const failed = shell.recordFailedPayment('plan-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory failed payment reload refuses a different amount', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async recordFailedPayment() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          status: 'ACTIVE',
          last_payment_status: 'FAILED',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            status: 'ACTIVE',
            last_payment_status: 'FAILED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 1500,
          status: 'ACTIVE',
          last_payment_status: 'FAILED',
          charged: false
        };
      }
    }
  });
  const failed = shell.recordFailedPayment('plan-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory failed payment list refuses a different weekday', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async recordFailedPayment() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          status: 'ACTIVE',
          last_payment_status: 'FAILED',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 4,
            status: 'ACTIVE',
            last_payment_status: 'FAILED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          status: 'ACTIVE',
          last_payment_status: 'FAILED',
          charged: false
        };
      }
    }
  });
  const failed = shell.recordFailedPayment('plan-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory failed payment reload refuses a different weekday', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async recordFailedPayment() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          status: 'ACTIVE',
          last_payment_status: 'FAILED',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            status: 'ACTIVE',
            last_payment_status: 'FAILED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 4,
          status: 'ACTIVE',
          last_payment_status: 'FAILED',
          charged: false
        };
      }
    }
  });
  const failed = shell.recordFailedPayment('plan-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory failed payment list refuses a different month day', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async recordFailedPayment() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          status: 'ACTIVE',
          last_payment_status: 'FAILED',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 1,
            status: 'ACTIVE',
            last_payment_status: 'FAILED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          status: 'ACTIVE',
          last_payment_status: 'FAILED',
          charged: false
        };
      }
    }
  });
  const failed = shell.recordFailedPayment('plan-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory failed payment reload refuses a different month day', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async recordFailedPayment() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          status: 'ACTIVE',
          last_payment_status: 'FAILED',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            status: 'ACTIVE',
            last_payment_status: 'FAILED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 1,
          status: 'ACTIVE',
          last_payment_status: 'FAILED',
          charged: false
        };
      }
    }
  });
  const failed = shell.recordFailedPayment('plan-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory failed payment list refuses a different effective date', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async recordFailedPayment() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          status: 'ACTIVE',
          last_payment_status: 'FAILED',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-01',
            status: 'ACTIVE',
            last_payment_status: 'FAILED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          status: 'ACTIVE',
          last_payment_status: 'FAILED',
          charged: false
        };
      }
    }
  });
  const failed = shell.recordFailedPayment('plan-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory failed payment reload refuses a different effective date', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async recordFailedPayment() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          status: 'ACTIVE',
          last_payment_status: 'FAILED',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            status: 'ACTIVE',
            last_payment_status: 'FAILED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-01',
          status: 'ACTIVE',
          last_payment_status: 'FAILED',
          charged: false
        };
      }
    }
  });
  const failed = shell.recordFailedPayment('plan-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory failed payment list refuses a different version', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async recordFailedPayment() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          version: 4,
          status: 'ACTIVE',
          last_payment_status: 'FAILED',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            version: 5,
            status: 'ACTIVE',
            last_payment_status: 'FAILED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          version: 4,
          status: 'ACTIVE',
          last_payment_status: 'FAILED',
          charged: false
        };
      }
    }
  });
  const failed = shell.recordFailedPayment('plan-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory failed payment reload refuses a different version', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async recordFailedPayment() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          version: 4,
          status: 'ACTIVE',
          last_payment_status: 'FAILED',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            status: 'ACTIVE',
            last_payment_status: 'FAILED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          version: 5,
          status: 'ACTIVE',
          last_payment_status: 'FAILED',
          charged: false
        };
      }
    }
  });
  const failed = shell.recordFailedPayment('plan-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory failed payment list refuses a different parish', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async recordFailedPayment() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          version: 4,
          parish_id: 'parish-east',
          status: 'ACTIVE',
          last_payment_status: 'FAILED',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            version: 4,
            parish_id: 'parish-west',
            status: 'ACTIVE',
            last_payment_status: 'FAILED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          version: 4,
          parish_id: 'parish-east',
          status: 'ACTIVE',
          last_payment_status: 'FAILED',
          charged: false
        };
      }
    }
  });
  const failed = shell.recordFailedPayment('plan-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory failed payment reload refuses a different parish', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async recordFailedPayment() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          version: 4,
          parish_id: 'parish-east',
          status: 'ACTIVE',
          last_payment_status: 'FAILED',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            version: 4,
            status: 'ACTIVE',
            last_payment_status: 'FAILED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          version: 4,
          parish_id: 'parish-west',
          status: 'ACTIVE',
          last_payment_status: 'FAILED',
          charged: false
        };
      }
    }
  });
  const failed = shell.recordFailedPayment('plan-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory failed payment list refuses a different donor', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async recordFailedPayment() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          status: 'ACTIVE',
          last_payment_status: 'FAILED',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            version: 4,
            parish_id: 'parish-east',
            donor_subject: 'donor-other',
            status: 'ACTIVE',
            last_payment_status: 'FAILED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          status: 'ACTIVE',
          last_payment_status: 'FAILED',
          charged: false
        };
      }
    }
  });
  const failed = shell.recordFailedPayment('plan-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory failed payment reload refuses a different donor', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async recordFailedPayment() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          status: 'ACTIVE',
          last_payment_status: 'FAILED',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            version: 4,
            parish_id: 'parish-east',
            status: 'ACTIVE',
            last_payment_status: 'FAILED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-other',
          status: 'ACTIVE',
          last_payment_status: 'FAILED',
          charged: false
        };
      }
    }
  });
  const failed = shell.recordFailedPayment('plan-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory failed payment list refuses a different fund', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async recordFailedPayment() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-general',
          status: 'ACTIVE',
          last_payment_status: 'FAILED',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            version: 4,
            parish_id: 'parish-east',
            donor_subject: 'donor-pat',
            fund_id: 'fund-building',
            status: 'ACTIVE',
            last_payment_status: 'FAILED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-general',
          status: 'ACTIVE',
          last_payment_status: 'FAILED',
          charged: false
        };
      }
    }
  });
  const failed = shell.recordFailedPayment('plan-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory failed payment reload refuses a different fund', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async recordFailedPayment() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-general',
          status: 'ACTIVE',
          last_payment_status: 'FAILED',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            version: 4,
            parish_id: 'parish-east',
            donor_subject: 'donor-pat',
            status: 'ACTIVE',
            last_payment_status: 'FAILED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-building',
          status: 'ACTIVE',
          last_payment_status: 'FAILED',
          charged: false
        };
      }
    }
  });
  const failed = shell.recordFailedPayment('plan-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory failed payment list refuses a different cadence', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async recordFailedPayment() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-general',
          cadence: 'WEEKLY',
          status: 'ACTIVE',
          last_payment_status: 'FAILED',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            version: 4,
            parish_id: 'parish-east',
            donor_subject: 'donor-pat',
            fund_id: 'fund-general',
            cadence: 'MONTHLY',
            status: 'ACTIVE',
            last_payment_status: 'FAILED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-general',
          cadence: 'WEEKLY',
          status: 'ACTIVE',
          last_payment_status: 'FAILED',
          charged: false
        };
      }
    }
  });
  const failed = shell.recordFailedPayment('plan-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory failed payment reload refuses a different cadence', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async recordFailedPayment() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-general',
          cadence: 'WEEKLY',
          status: 'ACTIVE',
          last_payment_status: 'FAILED',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            version: 4,
            parish_id: 'parish-east',
            donor_subject: 'donor-pat',
            fund_id: 'fund-general',
            status: 'ACTIVE',
            last_payment_status: 'FAILED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-general',
          cadence: 'MONTHLY',
          status: 'ACTIVE',
          last_payment_status: 'FAILED',
          charged: false
        };
      }
    }
  });
  const failed = shell.recordFailedPayment('plan-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory failed payment list refuses a different next due date', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async recordFailedPayment() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-general',
          cadence: 'WEEKLY',
          next_due_date: '2026-12-20',
          status: 'ACTIVE',
          last_payment_status: 'FAILED',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            version: 4,
            parish_id: 'parish-east',
            donor_subject: 'donor-pat',
            fund_id: 'fund-general',
            cadence: 'WEEKLY',
            next_due_date: '2026-12-27',
            status: 'ACTIVE',
            last_payment_status: 'FAILED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-general',
          cadence: 'WEEKLY',
          next_due_date: '2026-12-20',
          status: 'ACTIVE',
          last_payment_status: 'FAILED',
          charged: false
        };
      }
    }
  });
  const failed = shell.recordFailedPayment('plan-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory failed payment reload refuses a different next due date', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async recordFailedPayment() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-general',
          cadence: 'WEEKLY',
          next_due_date: '2026-12-20',
          status: 'ACTIVE',
          last_payment_status: 'FAILED',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            version: 4,
            parish_id: 'parish-east',
            donor_subject: 'donor-pat',
            fund_id: 'fund-general',
            cadence: 'WEEKLY',
            status: 'ACTIVE',
            last_payment_status: 'FAILED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-general',
          cadence: 'WEEKLY',
          next_due_date: '2026-12-27',
          status: 'ACTIVE',
          last_payment_status: 'FAILED',
          charged: false
        };
      }
    }
  });
  const failed = shell.recordFailedPayment('plan-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory failed payment list refuses a different status', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async recordFailedPayment() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-general',
          cadence: 'WEEKLY',
          next_due_date: '2026-12-20',
          status: 'ACTIVE',
          last_payment_status: 'FAILED',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            version: 4,
            parish_id: 'parish-east',
            donor_subject: 'donor-pat',
            fund_id: 'fund-general',
            cadence: 'WEEKLY',
            next_due_date: '2026-12-20',
            status: 'PAUSED',
            last_payment_status: 'FAILED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-general',
          cadence: 'WEEKLY',
          next_due_date: '2026-12-20',
          status: 'ACTIVE',
          last_payment_status: 'FAILED',
          charged: false
        };
      }
    }
  });
  const failed = shell.recordFailedPayment('plan-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory failed payment reload refuses a different status', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async recordFailedPayment() {
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-general',
          cadence: 'WEEKLY',
          next_due_date: '2026-12-20',
          status: 'ACTIVE',
          last_payment_status: 'FAILED',
          charged: false,
          payment_attempted: false,
          scheduled_charge_enabled: false
        };
      },
      async listRecurringPlans() {
        return {
          items: [{
            plan_id: 'plan-aaaaaaaa',
            amount_cents: 2500,
            weekday: 2,
            month_day: 15,
            effective_from: '2026-12-15',
            version: 4,
            parish_id: 'parish-east',
            donor_subject: 'donor-pat',
            fund_id: 'fund-general',
            cadence: 'WEEKLY',
            next_due_date: '2026-12-20',
            status: 'ACTIVE',
            last_payment_status: 'FAILED',
            charged: false,
            payment_attempted: false,
            scheduled_charge_enabled: false
          }]
        };
      },
      async getRecurringPlan() {
        reads += 1;
        return {
          plan_id: 'plan-aaaaaaaa',
          amount_cents: 2500,
          weekday: 2,
          month_day: 15,
          effective_from: '2026-12-15',
          version: 4,
          parish_id: 'parish-east',
          donor_subject: 'donor-pat',
          fund_id: 'fund-general',
          cadence: 'WEEKLY',
          next_due_date: '2026-12-20',
          status: 'PAUSED',
          last_payment_status: 'FAILED',
          charged: false
        };
      }
    }
  });
  const failed = shell.recordFailedPayment('plan-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory budget save refuses settled cents', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getBudget() {
        return {charged: false, live_email: false, money_held: false, settled_cents: 0};
      },
      async setBudget() {
        return {budget_id: 'budget-aaaaaaaa', charged: false, live_email: false, money_held: false, settled_cents: 100};
      },
      async getBudgetRecord() {
        reads += 1;
        return {budget_id: 'budget-aaaaaaaa', charged: false, live_email: false, money_held: false, settled_cents: 0};
      }
    }
  });
  shell.setBudgetText('25.00');
  const saved = shell.saveBudget();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged budget/i);
  assert.equal(reads, 0);
});

test('Offertory preference save refuses a different parish', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getParish() {
        return {parish_id: 'parish-aaaaaaaa', public_slug: 'local-sandbox-parish', giving_eligible: false};
      },
      async setHomeParish() {
        return {home_parish_id: 'parish-aaaaaaaa', privacy_visibility: 'PRIVATE', canonical_registration: false, grants_staff_access: false, charged: false, live_email: false};
      },
      async savePreferences() {
        return {
          home_parish_id: 'parish-other',
          privacy_visibility: 'PRIVATE',
          notification_channel: 'IN_APP',
          anonymity: true,
          dual_approval_required: true,
          canonical_registration: false,
          grants_staff_access: false,
          charged: false,
          live_email: false
        };
      },
      async getPreferences() {
        reads += 1;
        return {home_parish_id: 'parish-aaaaaaaa', privacy_visibility: 'PRIVATE', notification_channel: 'IN_APP', anonymity: true, dual_approval_required: true, charged: false, live_email: false};
      }
    }
  });
  await shell.openParish('local-sandbox-parish');
  const saved = shell.savePreferences();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /canonical registration/i);
  assert.equal(reads, 0);
});

test('Offertory preference reload refuses a different parish', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getParish() {
        return {parish_id: 'parish-aaaaaaaa', public_slug: 'local-sandbox-parish', giving_eligible: false};
      },
      async setHomeParish() {
        return {home_parish_id: 'parish-aaaaaaaa', privacy_visibility: 'PRIVATE', canonical_registration: false, grants_staff_access: false, charged: false, live_email: false};
      },
      async savePreferences() {
        return {
          home_parish_id: 'parish-aaaaaaaa',
          privacy_visibility: 'PRIVATE',
          notification_channel: 'IN_APP',
          anonymity: true,
          dual_approval_required: true,
          canonical_registration: false,
          grants_staff_access: false,
          charged: false,
          live_email: false
        };
      },
      async getPreferences() {
        return {
          home_parish_id: 'parish-other',
          privacy_visibility: 'PRIVATE',
          notification_channel: 'IN_APP',
          anonymity: true,
          dual_approval_required: true,
          canonical_registration: false,
          grants_staff_access: false,
          charged: false,
          live_email: false
        };
      },
      async getHomeParish() {
        reads += 1;
        return {home_parish_id: 'parish-aaaaaaaa', privacy_visibility: 'PRIVATE', canonical_registration: false, grants_staff_access: false, charged: false, live_email: false};
      }
    }
  });
  await shell.openParish('local-sandbox-parish');
  const saved = shell.savePreferences();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /canonical registration/i);
  assert.equal(reads, 0);
});

test('Offertory preference save refuses an emailed channel', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getParish() {
        return {parish_id: 'parish-aaaaaaaa', public_slug: 'local-sandbox-parish', giving_eligible: false};
      },
      async setHomeParish() {
        return {home_parish_id: 'parish-aaaaaaaa', privacy_visibility: 'PRIVATE', canonical_registration: false, grants_staff_access: false, charged: false, live_email: false};
      },
      async savePreferences() {
        return {
          home_parish_id: 'parish-aaaaaaaa',
          privacy_visibility: 'PRIVATE',
          notification_channel: 'EMAIL',
          anonymity: true,
          dual_approval_required: true,
          canonical_registration: false,
          grants_staff_access: false,
          charged: false,
          live_email: false
        };
      },
      async getPreferences() {
        reads += 1;
        return {home_parish_id: 'parish-aaaaaaaa', privacy_visibility: 'PRIVATE', notification_channel: 'IN_APP', anonymity: true, dual_approval_required: true, charged: false, live_email: false};
      },
      async getHomeParish() {
        reads += 1;
        return {home_parish_id: 'parish-aaaaaaaa', canonical_registration: false, grants_staff_access: false, charged: false, live_email: false};
      }
    }
  });
  await shell.openParish('local-sandbox-parish');
  const saved = shell.savePreferences();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory preference reload refuses dropped anonymity', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getParish() {
        return {parish_id: 'parish-aaaaaaaa', public_slug: 'local-sandbox-parish', giving_eligible: false};
      },
      async setHomeParish() {
        return {home_parish_id: 'parish-aaaaaaaa', privacy_visibility: 'PRIVATE', canonical_registration: false, grants_staff_access: false, charged: false, live_email: false};
      },
      async savePreferences() {
        return {
          home_parish_id: 'parish-aaaaaaaa',
          privacy_visibility: 'PRIVATE',
          notification_channel: 'IN_APP',
          anonymity: true,
          dual_approval_required: true,
          canonical_registration: false,
          grants_staff_access: false,
          charged: false,
          live_email: false
        };
      },
      async getPreferences() {
        return {
          home_parish_id: 'parish-aaaaaaaa',
          privacy_visibility: 'PRIVATE',
          notification_channel: 'IN_APP',
          anonymity: false,
          dual_approval_required: true,
          canonical_registration: false,
          grants_staff_access: false,
          charged: false,
          live_email: false
        };
      },
      async getHomeParish() {
        reads += 1;
        return {home_parish_id: 'parish-aaaaaaaa', privacy_visibility: 'PRIVATE', canonical_registration: false, grants_staff_access: false, charged: false, live_email: false};
      }
    }
  });
  await shell.openParish('local-sandbox-parish');
  const saved = shell.savePreferences();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory preference save refuses a canonical home parish', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getParish() {
        return {parish_id: 'parish-aaaaaaaa', public_slug: 'local-sandbox-parish', giving_eligible: false};
      },
      async setHomeParish() {
        return {home_parish_id: 'parish-aaaaaaaa', privacy_visibility: 'PRIVATE', canonical_registration: true, grants_staff_access: false, charged: false, live_email: false};
      },
      async savePreferences() {
        reads += 1;
        return {home_parish_id: 'parish-aaaaaaaa', privacy_visibility: 'PRIVATE', charged: false, live_email: false};
      }
    }
  });
  await shell.openParish('local-sandbox-parish');
  const saved = shell.savePreferences();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /canonical registration/i);
  assert.equal(reads, 0);
});

test('Offertory post subscribe refuses a different post', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async subscribePost() {
        return {post_id: 'post-other', subscribed: true, canceled: false, post_type: 'ANNOUNCEMENT', live_email: false, charged: false};
      },
      async getPost() {
        reads += 1;
        return {post_id: 'post-aaaaaaaa', subscribed: true, canceled: false, post_type: 'ANNOUNCEMENT', live_email: false, charged: false};
      }
    }
  });
  const saved = shell.subscribePost('post-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory post reload refuses a different post', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async subscribePost() {
        return {post_id: 'post-aaaaaaaa', subscribed: true, canceled: false, post_type: 'ANNOUNCEMENT', live_email: false, charged: false};
      },
      async getPost() {
        reads += 1;
        return {post_id: 'post-other', subscribed: true, canceled: false, post_type: 'ANNOUNCEMENT', live_email: false, charged: false};
      }
    }
  });
  const saved = shell.subscribePost('post-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory post subscribe refuses an unpublished kind', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async subscribePost() {
        return {post_id: 'post-aaaaaaaa', subscribed: true, canceled: false, post_type: 'SERMON', live_email: false, charged: false};
      },
      async getPost() {
        reads += 1;
        return {post_id: 'post-aaaaaaaa', subscribed: true, canceled: false, post_type: 'ANNOUNCEMENT', live_email: false, charged: false};
      }
    }
  });
  const saved = shell.subscribePost('post-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory post reload refuses an unpublished kind', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async subscribePost() {
        return {post_id: 'post-aaaaaaaa', subscribed: true, canceled: false, post_type: 'EVENT', live_email: false, charged: false};
      },
      async getPost() {
        reads += 1;
        return {post_id: 'post-aaaaaaaa', subscribed: true, canceled: false, post_type: 'SERMON', live_email: false, charged: false};
      }
    }
  });
  const saved = shell.subscribePost('post-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory post subscribe refuses a canceled announcement', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async subscribePost() {
        return {post_id: 'post-aaaaaaaa', subscribed: true, canceled: true, live_email: false, charged: false};
      },
      async getPost() {
        reads += 1;
        return {post_id: 'post-aaaaaaaa', subscribed: true, canceled: false, live_email: false, charged: false};
      }
    }
  });
  const saved = shell.subscribePost('post-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory post reload refuses a canceled announcement', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async subscribePost() {
        return {post_id: 'post-aaaaaaaa', subscribed: true, canceled: false, live_email: false, charged: false};
      },
      async getPost() {
        reads += 1;
        return {post_id: 'post-aaaaaaaa', subscribed: true, canceled: true, live_email: false, charged: false};
      }
    }
  });
  const saved = shell.subscribePost('post-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory post subscribe refuses a subscription that did not stick', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async subscribePost() {
        return {post_id: 'post-aaaaaaaa', subscribed: false, live_email: false, charged: false};
      },
      async getPost() {
        reads += 1;
        return {post_id: 'post-aaaaaaaa', subscribed: true, live_email: false, charged: false};
      }
    }
  });
  const saved = shell.subscribePost('post-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory post reload refuses a dropped subscription', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const shell = createOffertoryShell({
    session,
    client: {
      async subscribePost() {
        return {post_id: 'post-aaaaaaaa', subscribed: true, live_email: false, charged: false};
      },
      async getPost() {
        return {post_id: 'post-aaaaaaaa', subscribed: false, live_email: false, charged: false};
      }
    }
  });
  const saved = shell.subscribePost('post-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
});

test('Offertory post unsubscribe refuses a different post', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async unsubscribePost() {
        return {post_id: 'post-other', subscribed: false, post_type: 'ANNOUNCEMENT', live_email: false, charged: false};
      },
      async getPost() {
        reads += 1;
        return {post_id: 'post-aaaaaaaa', subscribed: false, post_type: 'ANNOUNCEMENT', live_email: false, charged: false};
      }
    }
  });
  const saved = shell.unsubscribePost('post-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory post unsubscribe reload refuses a different post', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async unsubscribePost() {
        return {post_id: 'post-aaaaaaaa', subscribed: false, post_type: 'ANNOUNCEMENT', live_email: false, charged: false};
      },
      async getPost() {
        reads += 1;
        return {post_id: 'post-other', subscribed: false, post_type: 'ANNOUNCEMENT', live_email: false, charged: false};
      }
    }
  });
  const saved = shell.unsubscribePost('post-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory post unsubscribe refuses a subscription that stayed on', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async unsubscribePost() {
        return {post_id: 'post-aaaaaaaa', subscribed: true, live_email: false, charged: false};
      },
      async getPost() {
        reads += 1;
        return {post_id: 'post-aaaaaaaa', subscribed: false, live_email: false, charged: false};
      }
    }
  });
  const saved = shell.unsubscribePost('post-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory post reload refuses a subscription that stayed on', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const shell = createOffertoryShell({
    session,
    client: {
      async unsubscribePost() {
        return {post_id: 'post-aaaaaaaa', subscribed: false, live_email: false, charged: false};
      },
      async getPost() {
        return {post_id: 'post-aaaaaaaa', subscribed: true, live_email: false, charged: false};
      }
    }
  });
  const saved = shell.unsubscribePost('post-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
});

test('Offertory cancel refuses a different post', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async cancelPost() {
        return {post_id: 'post-other', post_type: 'EVENT', canceled: true, live_email: false, charged: false};
      },
      async getPost() {
        reads += 1;
        return {post_id: 'post-aaaaaaaa', post_type: 'EVENT', canceled: true, live_email: false, charged: false};
      },
      async getPosts() {
        reads += 1;
        return {items: [], live_email: false, charged: false};
      }
    }
  });
  const canceled = shell.cancelCalendarEvent('post-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await canceled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory cancel reload refuses a different post', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async cancelPost() {
        return {post_id: 'post-aaaaaaaa', post_type: 'EVENT', canceled: true, live_email: false, charged: false};
      },
      async getPost() {
        reads += 1;
        return {post_id: 'post-other', post_type: 'EVENT', canceled: true, live_email: false, charged: false};
      },
      async getPosts() {
        reads += 1;
        return {items: [], live_email: false, charged: false};
      }
    }
  });
  const canceled = shell.cancelCalendarEvent('post-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await canceled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory cancel refuses an announcement labeled canceled', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async cancelPost() {
        return {post_id: 'post-aaaaaaaa', post_type: 'ANNOUNCEMENT', canceled: true, live_email: false, charged: false};
      },
      async getPost() {
        reads += 1;
        return {post_id: 'post-aaaaaaaa', post_type: 'EVENT', canceled: true, live_email: false, charged: false};
      },
      async getPosts() {
        reads += 1;
        return {items: [], live_email: false, charged: false};
      }
    }
  });
  const canceled = shell.cancelCalendarEvent('post-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await canceled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory cancel reload refuses an announcement', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async cancelPost() {
        return {post_id: 'post-aaaaaaaa', post_type: 'EVENT', canceled: true, live_email: false, charged: false};
      },
      async getPost() {
        reads += 1;
        return {post_id: 'post-aaaaaaaa', post_type: 'ANNOUNCEMENT', canceled: true, live_email: false, charged: false};
      },
      async getPosts() {
        reads += 1;
        return {items: [], live_email: false, charged: false};
      }
    }
  });
  const canceled = shell.cancelCalendarEvent('post-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await canceled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory cancel refuses an event that stays scheduled', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async cancelPost() {
        return {post_id: 'post-aaaaaaaa', canceled: false, live_email: false, charged: false};
      },
      async getPost() {
        reads += 1;
        return {post_id: 'post-aaaaaaaa', canceled: true, live_email: false, charged: false};
      },
      async getPosts() {
        reads += 1;
        return {items: [], live_email: false, charged: false};
      }
    }
  });
  const canceled = shell.cancelCalendarEvent('post-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await canceled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory cancel reload refuses an event that stays scheduled', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async cancelPost() {
        return {post_id: 'post-aaaaaaaa', canceled: true, live_email: false, charged: false};
      },
      async getPost() {
        return {post_id: 'post-aaaaaaaa', canceled: false, live_email: false, charged: false};
      },
      async getPosts() {
        reads += 1;
        return {items: [], live_email: false, charged: false};
      }
    }
  });
  const canceled = shell.cancelCalendarEvent('post-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await canceled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory canceled event refuses a list row that stays scheduled', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let lists = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getParish() {
        return {parish_id: 'parish-aaaaaaaa', public_slug: 'local-sandbox-parish', giving_eligible: false};
      },
      async cancelPost() {
        return {post_id: 'post-aaaaaaaa', post_type: 'EVENT', canceled: true, live_email: false, charged: false};
      },
      async getPost() {
        return {post_id: 'post-aaaaaaaa', post_type: 'EVENT', canceled: true, live_email: false, charged: false};
      },
      async getPosts() {
        lists += 1;
        return {items: [{post_id: 'post-aaaaaaaa', canceled: false, live_email: false, charged: false}], live_email: false, charged: false};
      }
    }
  });
  await shell.openParish('local-sandbox-parish');
  lists = 0;
  const canceled = shell.cancelCalendarEvent('post-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await canceled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(lists, 1);
});

test('Offertory canceled event refuses live email on the post list', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const shell = createOffertoryShell({
    session,
    client: {
      async getParish() {
        return {parish_id: 'parish-aaaaaaaa', public_slug: 'local-sandbox-parish', giving_eligible: false};
      },
      async cancelPost() {
        return {post_id: 'post-aaaaaaaa', canceled: true, live_email: false, charged: false};
      },
      async getPost() {
        return {post_id: 'post-aaaaaaaa', canceled: true, live_email: false, charged: false};
      },
      async getPosts() {
        return {items: [{post_id: 'post-aaaaaaaa', live_email: true, charged: false}], live_email: false, charged: false};
      }
    }
  });
  await shell.openParish('local-sandbox-parish');
  const canceled = shell.cancelCalendarEvent('post-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await canceled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
});

test('Offertory named intent refuses a non-dollar gift', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createNamedIntent() {
        return {
          intent_id: 'intent-aaaaaaaa',
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'EUR',
          charged: false,
          payment_attempted: false
        };
      },
      async listIntents() {
        reads += 1;
        return {items: []};
      },
      async getIntent() {
        reads += 1;
        return {intent_id: 'intent-aaaaaaaa', status: 'INTENT_RECORDED', visibility: 'NAMED', display_status: 'PENDING', currency_code: 'USD', charged: false};
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.submitNamedIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory named intent list refuses a repeating gift', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createNamedIntent() {
        return {
          intent_id: 'intent-aaaaaaaa',
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false
        };
      },
      async listIntents() {
        return {
          items: [{
            intent_id: 'intent-aaaaaaaa',
            status: 'INTENT_RECORDED',
            visibility: 'NAMED',
            display_status: 'PENDING',
            faith_scope: 'CATHOLIC',
            cadence: 'MONTHLY',
            currency_code: 'USD',
            charged: false
          }]
        };
      },
      async getIntent() {
        reads += 1;
        return {intent_id: 'intent-aaaaaaaa', status: 'INTENT_RECORDED', visibility: 'NAMED', display_status: 'PENDING', cadence: 'ONE_TIME', currency_code: 'USD', charged: false};
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.submitNamedIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory named intent refuses a different amount', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createNamedIntent() {
        return {
          intent_id: 'intent-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false
        };
      },
      async listIntents() {
        reads += 1;
        return {items: []};
      },
      async getIntent() {
        reads += 1;
        return {intent_id: 'intent-aaaaaaaa', amount_cents: 2500, status: 'INTENT_RECORDED', visibility: 'NAMED', display_status: 'PENDING', currency_code: 'USD', charged: false};
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.submitNamedIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory named intent reload refuses a different amount', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createNamedIntent() {
        return {
          intent_id: 'intent-aaaaaaaa',
          amount_cents: 2500,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false
        };
      },
      async listIntents() {
        return {items: []};
      },
      async getIntent() {
        reads += 1;
        return {
          intent_id: 'intent-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          display_status: 'PENDING',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.submitNamedIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory named intent list refuses a different amount', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createNamedIntent() {
        return {
          intent_id: 'intent-aaaaaaaa',
          amount_cents: 2500,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false
        };
      },
      async listIntents() {
        return {
          items: [{
            intent_id: 'intent-aaaaaaaa',
            amount_cents: 100,
            status: 'INTENT_RECORDED',
            visibility: 'NAMED',
            faith_scope: 'CATHOLIC',
            cadence: 'ONE_TIME',
            currency_code: 'USD',
            charged: false,
            payment_attempted: false
          }]
        };
      },
      async getIntent() {
        reads += 1;
        return {
          intent_id: 'intent-aaaaaaaa',
          amount_cents: 2500,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          display_status: 'PENDING',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.submitNamedIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory named intent list refuses a different fund', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createNamedIntent() {
        return {
          intent_id: 'intent-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false
        };
      },
      async listIntents() {
        return {
          items: [{
            intent_id: 'intent-aaaaaaaa',
            fund_id: 'fund-other',
            amount_cents: 2500,
            status: 'INTENT_RECORDED',
            visibility: 'NAMED',
            faith_scope: 'CATHOLIC',
            cadence: 'ONE_TIME',
            currency_code: 'USD',
            charged: false,
            payment_attempted: false
          }]
        };
      },
      async getIntent() {
        reads += 1;
        return {
          intent_id: 'intent-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          display_status: 'PENDING',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charged: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.submitNamedIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory named intent refuses a different fund', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createNamedIntent() {
        return {
          intent_id: 'intent-aaaaaaaa',
          fund_id: 'fund-other',
          amount_cents: 2500,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false
        };
      },
      async listIntents() {
        reads += 1;
        return {items: []};
      },
      async getIntent() {
        reads += 1;
        return {intent_id: 'intent-aaaaaaaa', fund_id: 'fund-aaaaaaaa', amount_cents: 2500, status: 'INTENT_RECORDED', visibility: 'NAMED', display_status: 'PENDING', currency_code: 'USD', charged: false};
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.submitNamedIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory named intent reload refuses a different fund', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createNamedIntent() {
        return {
          intent_id: 'intent-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false
        };
      },
      async listIntents() {
        return {items: []};
      },
      async getIntent() {
        reads += 1;
        return {
          intent_id: 'intent-aaaaaaaa',
          fund_id: 'fund-other',
          amount_cents: 2500,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          display_status: 'PENDING',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.submitNamedIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory named intent list refuses a different parish', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createNamedIntent() {
        return {
          intent_id: 'intent-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false
        };
      },
      async listIntents() {
        return {
          items: [{
            intent_id: 'intent-aaaaaaaa',
            parish_id: 'parish-bbbbbbbb',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            status: 'INTENT_RECORDED',
            visibility: 'NAMED',
            display_status: 'PENDING',
            faith_scope: 'CATHOLIC',
            cadence: 'ONE_TIME',
            currency_code: 'USD',
            charged: false,
            payment_attempted: false
          }]
        };
      },
      async getIntent() {
        reads += 1;
        return {
          intent_id: 'intent-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          display_status: 'PENDING',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.submitNamedIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory named intent reload refuses a different parish', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createNamedIntent() {
        return {
          intent_id: 'intent-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false
        };
      },
      async listIntents() {
        return {
          items: [{
            intent_id: 'intent-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            status: 'INTENT_RECORDED',
            visibility: 'NAMED',
            display_status: 'PENDING',
            faith_scope: 'CATHOLIC',
            cadence: 'ONE_TIME',
            currency_code: 'USD',
            charged: false,
            payment_attempted: false
          }]
        };
      },
      async getIntent() {
        reads += 1;
        return {
          intent_id: 'intent-aaaaaaaa',
          parish_id: 'parish-bbbbbbbb',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          display_status: 'PENDING',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.submitNamedIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory named intent list refuses a different donor reference', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createNamedIntent() {
        return {
          intent_id: 'intent-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_reference: 'ref-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false
        };
      },
      async listIntents() {
        return {
          items: [{
            intent_id: 'intent-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_reference: 'ref-bbbbbbbb',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            status: 'INTENT_RECORDED',
            visibility: 'NAMED',
            display_status: 'PENDING',
            faith_scope: 'CATHOLIC',
            cadence: 'ONE_TIME',
            currency_code: 'USD',
            charged: false,
            payment_attempted: false
          }]
        };
      },
      async getIntent() {
        reads += 1;
        return {
          intent_id: 'intent-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_reference: 'ref-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          display_status: 'PENDING',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.submitNamedIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory named intent reload refuses a different donor reference', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createNamedIntent() {
        return {
          intent_id: 'intent-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_reference: 'ref-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false
        };
      },
      async listIntents() {
        return {
          items: [{
            intent_id: 'intent-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_reference: 'ref-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            status: 'INTENT_RECORDED',
            visibility: 'NAMED',
            display_status: 'PENDING',
            faith_scope: 'CATHOLIC',
            cadence: 'ONE_TIME',
            currency_code: 'USD',
            charged: false,
            payment_attempted: false
          }]
        };
      },
      async getIntent() {
        reads += 1;
        return {
          intent_id: 'intent-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_reference: 'ref-bbbbbbbb',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          display_status: 'PENDING',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.submitNamedIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory named intent list refuses a different donor', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createNamedIntent() {
        return {
          intent_id: 'intent-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          donor_reference: 'ref-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false
        };
      },
      async listIntents() {
        return {
          donor_subject: 'donor-aaaaaaaa',
          items: [{
            intent_id: 'intent-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-bbbbbbbb',
            donor_reference: 'ref-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            status: 'INTENT_RECORDED',
            visibility: 'NAMED',
            display_status: 'PENDING',
            faith_scope: 'CATHOLIC',
            cadence: 'ONE_TIME',
            currency_code: 'USD',
            charged: false,
            payment_attempted: false
          }]
        };
      },
      async getIntent() {
        reads += 1;
        return {
          intent_id: 'intent-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          donor_reference: 'ref-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          display_status: 'PENDING',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.submitNamedIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory named intent reload refuses a different donor', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createNamedIntent() {
        return {
          intent_id: 'intent-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          donor_reference: 'ref-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false
        };
      },
      async listIntents() {
        return {
          donor_subject: 'donor-aaaaaaaa',
          items: [{
            intent_id: 'intent-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_reference: 'ref-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            status: 'INTENT_RECORDED',
            visibility: 'NAMED',
            display_status: 'PENDING',
            faith_scope: 'CATHOLIC',
            cadence: 'ONE_TIME',
            currency_code: 'USD',
            charged: false,
            payment_attempted: false
          }]
        };
      },
      async getIntent() {
        reads += 1;
        return {
          intent_id: 'intent-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-bbbbbbbb',
          donor_reference: 'ref-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          display_status: 'PENDING',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.submitNamedIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory named intent list refuses a different content hash', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createNamedIntent() {
        return {
          intent_id: 'intent-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          donor_reference: 'ref-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false
        };
      },
      async listIntents() {
        return {
          donor_subject: 'donor-aaaaaaaa',
          items: [{
            intent_id: 'intent-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            donor_reference: 'ref-aaaaaaaa',
            content_hash: 'hash-bbbbbbbb',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            status: 'INTENT_RECORDED',
            visibility: 'NAMED',
            display_status: 'PENDING',
            faith_scope: 'CATHOLIC',
            cadence: 'ONE_TIME',
            currency_code: 'USD',
            charged: false,
            payment_attempted: false
          }]
        };
      },
      async getIntent() {
        reads += 1;
        return {
          intent_id: 'intent-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          donor_reference: 'ref-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          display_status: 'PENDING',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.submitNamedIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory named intent reload refuses a different content hash', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createNamedIntent() {
        return {
          intent_id: 'intent-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          donor_reference: 'ref-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false
        };
      },
      async listIntents() {
        return {
          donor_subject: 'donor-aaaaaaaa',
          items: [{
            intent_id: 'intent-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            donor_reference: 'ref-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            status: 'INTENT_RECORDED',
            visibility: 'NAMED',
            display_status: 'PENDING',
            faith_scope: 'CATHOLIC',
            cadence: 'ONE_TIME',
            currency_code: 'USD',
            charged: false,
            payment_attempted: false
          }]
        };
      },
      async getIntent() {
        reads += 1;
        return {
          intent_id: 'intent-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          donor_reference: 'ref-aaaaaaaa',
          content_hash: 'hash-bbbbbbbb',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          display_status: 'PENDING',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.submitNamedIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory named intent reload refuses a different intent', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createNamedIntent() {
        return {
          intent_id: 'intent-aaaaaaaa',
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false
        };
      },
      async listIntents() {
        return {items: []};
      },
      async getIntent() {
        reads += 1;
        return {
          intent_id: 'intent-other',
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          display_status: 'PENDING',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.submitNamedIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory named intent reload refuses a non-dollar gift', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createNamedIntent() {
        return {
          intent_id: 'intent-aaaaaaaa',
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charged: false,
          payment_attempted: false
        };
      },
      async listIntents() {
        return {
          items: [{
            intent_id: 'intent-aaaaaaaa',
            status: 'INTENT_RECORDED',
            visibility: 'NAMED',
            display_status: 'PENDING',
            faith_scope: 'CATHOLIC',
            cadence: 'ONE_TIME',
            currency_code: 'USD',
            charged: false
          }]
        };
      },
      async getIntent() {
        reads += 1;
        return {
          intent_id: 'intent-aaaaaaaa',
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          display_status: 'PENDING',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'EUR',
          charged: false,
          payment_attempted: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.submitNamedIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory named intent refuses a settled gift', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createNamedIntent() {
        return {
          intent_id: 'intent-aaaaaaaa',
          status: 'SETTLED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          charged: false,
          payment_attempted: false
        };
      },
      async listIntents() {
        reads += 1;
        return {items: []};
      },
      async getIntent() {
        reads += 1;
        return {intent_id: 'intent-aaaaaaaa', status: 'INTENT_RECORDED', visibility: 'NAMED', display_status: 'PENDING', charged: false};
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.submitNamedIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory named intent reload refuses a failed label', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createNamedIntent() {
        return {
          intent_id: 'intent-aaaaaaaa',
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          charged: false,
          payment_attempted: false
        };
      },
      async listIntents() {
        return {
          items: [{
            intent_id: 'intent-aaaaaaaa',
            status: 'INTENT_RECORDED',
            visibility: 'NAMED',
            display_status: 'PENDING',
            faith_scope: 'CATHOLIC',
            charged: false
          }]
        };
      },
      async getIntent() {
        reads += 1;
        return {
          intent_id: 'intent-aaaaaaaa',
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          display_status: 'FAILED',
          faith_scope: 'CATHOLIC',
          charged: false,
          payment_attempted: false
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.submitNamedIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

function pastoralRow(extra = {}) {
  return {
    request_id: 'pastoral-aaaaaaaa',
    category: 'PRIEST_ASSISTANCE',
    status: 'SUBMITTED',
    for_self: true,
    faith_scope: 'CATHOLIC',
    urgency: 'ROUTINE',
    emergency_guidance_shown: false,
    routing: 'HUMAN',
    dispatch: false,
    live_email: false,
    charged: false,
    ...extra
  };
}

test('Offertory pastoral save refuses a different summary', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createPastoralRequest() {
        return pastoralRow({summary: 'A different visit.'});
      },
      async listPastoralRequests() {
        reads += 1;
        return {items: [], routing: 'HUMAN', dispatch: false, live_email: false, charged: false};
      },
      async getPastoralRequest() {
        reads += 1;
        return pastoralRow({summary: 'A household visit.'});
      }
    }
  });
  shell.setPastoralNotes('A household visit.');
  const saved = shell.submitPastoral();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /pastoral payment or dispatch/i);
  assert.equal(reads, 0);
});

test('Offertory pastoral reload refuses a different summary', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createPastoralRequest() {
        return pastoralRow({summary: 'A household visit.'});
      },
      async listPastoralRequests() {
        return {items: [], routing: 'HUMAN', dispatch: false, live_email: false, charged: false};
      },
      async getPastoralRequest() {
        reads += 1;
        return pastoralRow({summary: 'A different visit.'});
      }
    }
  });
  shell.setPastoralNotes('A household visit.');
  const saved = shell.submitPastoral();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /pastoral payment or dispatch/i);
  assert.equal(reads, 1);
});

test('Offertory pastoral on-behalf save refuses a different summary', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createPastoralRequest() {
        return pastoralRow({summary: 'A different visit.', for_self: false});
      },
      async listPastoralRequests() {
        reads += 1;
        return {items: [], routing: 'HUMAN', dispatch: false, live_email: false, charged: false};
      },
      async getPastoralRequest() {
        reads += 1;
        return pastoralRow({summary: 'A household visit.', for_self: false});
      }
    }
  });
  shell.setPastoralNotes('A household visit.');
  const saved = shell.submitPastoralOnBehalf();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /pastoral payment or dispatch/i);
  assert.equal(reads, 0);
});

test('Offertory pastoral on-behalf save refuses a different authority note', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createPastoralRequest() {
        return pastoralRow({
          summary: 'A household visit.',
          for_self: false,
          authority_note: 'A different note.'
        });
      },
      async listPastoralRequests() {
        reads += 1;
        return {items: [], routing: 'HUMAN', dispatch: false, live_email: false, charged: false};
      },
      async getPastoralRequest() {
        reads += 1;
        return pastoralRow({summary: 'A household visit.', for_self: false});
      }
    }
  });
  shell.setPastoralNotes('A household visit.');
  const saved = shell.submitPastoralOnBehalf();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /pastoral payment or dispatch/i);
  assert.equal(reads, 0);
});

test('Offertory pastoral on-behalf reload refuses a different authority note', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createPastoralRequest() {
        return pastoralRow({
          summary: 'A household visit.',
          for_self: false,
          authority_note: 'Requesting for a household member with their consent. No payment. Not dispatched.'
        });
      },
      async listPastoralRequests() {
        return {items: [], routing: 'HUMAN', dispatch: false, live_email: false, charged: false};
      },
      async getPastoralRequest() {
        reads += 1;
        return pastoralRow({
          summary: 'A household visit.',
          for_self: false,
          authority_note: 'A different note.'
        });
      }
    }
  });
  shell.setPastoralNotes('A household visit.');
  const saved = shell.submitPastoralOnBehalf();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /pastoral payment or dispatch/i);
  assert.equal(reads, 1);
});

test('Offertory pastoral reload refuses a different request', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createPastoralRequest() {
        return {
          request_id: 'pastoral-aaaaaaaa',
          category: 'PRIEST_ASSISTANCE',
          status: 'SUBMITTED',
          for_self: true,
          faith_scope: 'CATHOLIC',
          urgency: 'ROUTINE',
          emergency_guidance_shown: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          charged: false
        };
      },
      async listPastoralRequests() {
        return {items: [], routing: 'HUMAN', dispatch: false, live_email: false, charged: false};
      },
      async getPastoralRequest() {
        reads += 1;
        return {
          request_id: 'pastoral-other',
          category: 'PRIEST_ASSISTANCE',
          status: 'SUBMITTED',
          for_self: true,
          faith_scope: 'CATHOLIC',
          urgency: 'ROUTINE',
          emergency_guidance_shown: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          charged: false
        };
      }
    }
  });
  shell.setPastoralNotes('A household visit.');
  const saved = shell.submitPastoral();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /pastoral payment or dispatch/i);
  assert.equal(reads, 1);
});

test('Offertory pastoral on-behalf reload refuses a different request', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createPastoralRequest() {
        return {
          request_id: 'pastoral-aaaaaaaa',
          category: 'PRIEST_ASSISTANCE',
          status: 'SUBMITTED',
          for_self: false,
          faith_scope: 'CATHOLIC',
          urgency: 'ROUTINE',
          emergency_guidance_shown: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          charged: false
        };
      },
      async listPastoralRequests() {
        return {items: [], routing: 'HUMAN', dispatch: false, live_email: false, charged: false};
      },
      async getPastoralRequest() {
        reads += 1;
        return {
          request_id: 'pastoral-other',
          category: 'PRIEST_ASSISTANCE',
          status: 'SUBMITTED',
          for_self: false,
          faith_scope: 'CATHOLIC',
          urgency: 'ROUTINE',
          emergency_guidance_shown: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          charged: false
        };
      }
    }
  });
  shell.setPastoralNotes('A household visit.');
  const saved = shell.submitPastoralOnBehalf();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /pastoral payment or dispatch/i);
  assert.equal(reads, 1);
});

test('Offertory pastoral save refuses a different category', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createPastoralRequest() {
        return {
          request_id: 'pastoral-aaaaaaaa',
          category: 'HOMEBOUND_COMMUNION',
          status: 'SUBMITTED',
          for_self: true,
          faith_scope: 'CATHOLIC',
          urgency: 'ROUTINE',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          charged: false
        };
      },
      async listPastoralRequests() {
        reads += 1;
        return {items: [], routing: 'HUMAN', dispatch: false, live_email: false, charged: false};
      },
      async getPastoralRequest() {
        reads += 1;
        return {request_id: 'pastoral-aaaaaaaa', category: 'PRIEST_ASSISTANCE', status: 'SUBMITTED', for_self: true, routing: 'HUMAN'};
      }
    }
  });
  shell.setPastoralNotes('A household visit.');
  const saved = shell.submitPastoral();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /pastoral payment or dispatch/i);
  assert.equal(reads, 0);
});

test('Offertory pastoral list refuses an urgent routine request', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createPastoralRequest() {
        return {
          request_id: 'pastoral-aaaaaaaa',
          category: 'PRIEST_ASSISTANCE',
          status: 'SUBMITTED',
          for_self: true,
          faith_scope: 'CATHOLIC',
          urgency: 'ROUTINE',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          charged: false
        };
      },
      async listPastoralRequests() {
        return {
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          charged: false,
          items: [{
            request_id: 'pastoral-aaaaaaaa',
            category: 'PRIEST_ASSISTANCE',
            status: 'SUBMITTED',
            for_self: true,
            urgency: 'URGENT',
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            charged: false
          }]
        };
      },
      async getPastoralRequest() {
        reads += 1;
        return {request_id: 'pastoral-aaaaaaaa', category: 'PRIEST_ASSISTANCE', status: 'SUBMITTED', for_self: true, urgency: 'ROUTINE', routing: 'HUMAN'};
      }
    }
  });
  shell.setPastoralNotes('A household visit.');
  const saved = shell.submitPastoral();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /pastoral payment or dispatch/i);
  assert.equal(reads, 0);
});

test('Offertory pastoral reload refuses emergency guidance', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createPastoralRequest() {
        return {
          request_id: 'pastoral-aaaaaaaa',
          category: 'PRIEST_ASSISTANCE',
          status: 'SUBMITTED',
          for_self: true,
          faith_scope: 'CATHOLIC',
          urgency: 'ROUTINE',
          emergency_guidance_shown: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          charged: false
        };
      },
      async listPastoralRequests() {
        return {
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          charged: false,
          items: [{
            request_id: 'pastoral-aaaaaaaa',
            category: 'PRIEST_ASSISTANCE',
            status: 'SUBMITTED',
            for_self: true,
            urgency: 'ROUTINE',
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            charged: false
          }]
        };
      },
      async getPastoralRequest() {
        reads += 1;
        return {
          request_id: 'pastoral-aaaaaaaa',
          category: 'PRIEST_ASSISTANCE',
          status: 'SUBMITTED',
          for_self: true,
          faith_scope: 'CATHOLIC',
          urgency: 'ROUTINE',
          emergency_guidance_shown: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          charged: false
        };
      }
    }
  });
  shell.setPastoralNotes('A household visit.');
  const saved = shell.submitPastoral();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /pastoral payment or dispatch/i);
  assert.equal(reads, 1);
});

test('Offertory pastoral save refuses a request that is not still submitted', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createPastoralRequest() {
        return {
          request_id: 'pastoral-aaaaaaaa',
          status: 'ASSIGNED',
          for_self: true,
          faith_scope: 'CATHOLIC',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          charged: false
        };
      },
      async listPastoralRequests() {
        reads += 1;
        return {items: [], dispatch: false, live_email: false, charged: false, routing: 'HUMAN'};
      },
      async getPastoralRequest() {
        reads += 1;
        return {request_id: 'pastoral-aaaaaaaa', status: 'SUBMITTED', for_self: true, dispatch: false, routing: 'HUMAN'};
      }
    }
  });
  shell.setPastoralNotes('A household visit.');
  const saved = shell.submitPastoral();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /pastoral payment or dispatch/i);
  assert.equal(reads, 0);
});

test('Offertory pastoral reload refuses a request for someone else', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createPastoralRequest() {
        return {
          request_id: 'pastoral-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: true,
          faith_scope: 'CATHOLIC',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          charged: false
        };
      },
      async listPastoralRequests() {
        return {
          dispatch: false,
          live_email: false,
          charged: false,
          routing: 'HUMAN',
          items: [{
            request_id: 'pastoral-aaaaaaaa',
            status: 'SUBMITTED',
            for_self: true,
            faith_scope: 'CATHOLIC',
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            charged: false
          }]
        };
      },
      async getPastoralRequest() {
        reads += 1;
        return {
          request_id: 'pastoral-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: false,
          faith_scope: 'CATHOLIC',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          charged: false
        };
      }
    }
  });
  shell.setPastoralNotes('A household visit.');
  const saved = shell.submitPastoral();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /pastoral payment or dispatch/i);
  assert.equal(reads, 1);
});

test('Offertory pastoral save refuses live email on the request list', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createPastoralRequest() {
        return {request_id: 'pastoral-aaaaaaaa', dispatch: false, live_email: false, charged: false, payment_fields: false, donation_prerequisite: false};
      },
      async listPastoralRequests() {
        return {
          dispatch: false,
          live_email: true,
          charged: false,
          payment_fields: false,
          donation_prerequisite: false,
          items: []
        };
      },
      async getPastoralRequest() {
        reads += 1;
        return {request_id: 'pastoral-aaaaaaaa', dispatch: false, live_email: false, charged: false};
      }
    }
  });
  shell.setPastoralNotes('A household visit.');
  const saved = shell.submitPastoral();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /pastoral payment or dispatch/i);
  assert.equal(reads, 0);
});

test('Offertory pastoral save refuses a non-human route on the write', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createPastoralRequest() {
        return {
          request_id: 'pastoral-aaaaaaaa',
          dispatch: false,
          live_email: false,
          charged: false,
          payment_fields: false,
          donation_prerequisite: false,
          immediate_availability_promised: false,
          routing: 'AUTOMATIC'
        };
      },
      async listPastoralRequests() {
        reads += 1;
        return {items: [], dispatch: false, live_email: false, charged: false, routing: 'HUMAN'};
      },
      async getPastoralRequest() {
        reads += 1;
        return {request_id: 'pastoral-aaaaaaaa', dispatch: false, live_email: false, charged: false, routing: 'HUMAN'};
      }
    }
  });
  shell.setPastoralNotes('A household visit.');
  const saved = shell.submitPastoral();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /pastoral payment or dispatch/i);
  assert.equal(reads, 0);
});

test('Offertory support save refuses a different category', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createSupport() {
        return {
          case_id: 'support-aaaaaaaa',
          category: 'STATEMENT',
          state: 'OPEN',
          charged: false,
          live_email: false,
          automated_resolution: false,
          human_handling: true
        };
      },
      async listSupport() {
        reads += 1;
        return {items: [], charged: false, live_email: false, human_handling: true};
      },
      async getSupport() {
        reads += 1;
        return {case_id: 'support-aaaaaaaa', category: 'RECEIPT', state: 'OPEN', charged: false, human_handling: true};
      }
    }
  });
  shell.setSupportNotes('Need a receipt copy.');
  const saved = shell.submitSupport();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory support save refuses a different summary', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createSupport() {
        return {
          case_id: 'support-aaaaaaaa',
          category: 'RECEIPT',
          summary: 'A different receipt.',
          state: 'OPEN',
          charged: false,
          live_email: false,
          automated_resolution: false,
          human_handling: true
        };
      },
      async listSupport() {
        reads += 1;
        return {items: [], charged: false, live_email: false, human_handling: true};
      },
      async getSupport() {
        reads += 1;
        return {case_id: 'support-aaaaaaaa', category: 'RECEIPT', summary: 'Need a receipt copy.', state: 'OPEN', charged: false, human_handling: true};
      }
    }
  });
  shell.setSupportNotes('Need a receipt copy.');
  const saved = shell.submitSupport();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory support reload refuses a different summary', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createSupport() {
        return {
          case_id: 'support-aaaaaaaa',
          category: 'RECEIPT',
          summary: 'Need a receipt copy.',
          state: 'OPEN',
          charged: false,
          live_email: false,
          automated_resolution: false,
          human_handling: true
        };
      },
      async listSupport() {
        return {
          charged: false,
          live_email: false,
          human_handling: true,
          items: [{
            case_id: 'support-aaaaaaaa',
            category: 'RECEIPT',
            summary: 'Need a receipt copy.',
            state: 'OPEN',
            charged: false,
            live_email: false,
            automated_resolution: false,
            human_handling: true
          }]
        };
      },
      async getSupport() {
        reads += 1;
        return {
          case_id: 'support-aaaaaaaa',
          category: 'RECEIPT',
          summary: 'A different receipt.',
          state: 'OPEN',
          charged: false,
          live_email: false,
          automated_resolution: false,
          human_handling: true
        };
      }
    }
  });
  shell.setSupportNotes('Need a receipt copy.');
  const saved = shell.submitSupport();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory support reload refuses a different case', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createSupport() {
        return {
          case_id: 'support-aaaaaaaa',
          category: 'PRIVACY',
          state: 'OPEN',
          charged: false,
          live_email: false,
          automated_resolution: false,
          human_handling: true
        };
      },
      async listSupport() {
        return {
          charged: false,
          live_email: false,
          human_handling: true,
          items: [{
            case_id: 'support-aaaaaaaa',
            category: 'PRIVACY',
            state: 'OPEN',
            charged: false,
            live_email: false,
            automated_resolution: false,
            human_handling: true
          }]
        };
      },
      async getSupport() {
        reads += 1;
        return {
          case_id: 'support-other',
          category: 'PRIVACY',
          state: 'OPEN',
          charged: false,
          live_email: false,
          automated_resolution: false,
          human_handling: true
        };
      }
    }
  });
  shell.setSupportCategory('PRIVACY');
  shell.setSupportNotes('Need a privacy copy.');
  const saved = shell.submitSupport();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory support reload refuses a different category', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createSupport() {
        return {
          case_id: 'support-aaaaaaaa',
          category: 'PRIVACY',
          state: 'OPEN',
          charged: false,
          live_email: false,
          automated_resolution: false,
          human_handling: true
        };
      },
      async listSupport() {
        return {
          charged: false,
          live_email: false,
          human_handling: true,
          items: [{
            case_id: 'support-aaaaaaaa',
            category: 'PRIVACY',
            state: 'OPEN',
            charged: false,
            live_email: false,
            automated_resolution: false,
            human_handling: true
          }]
        };
      },
      async getSupport() {
        reads += 1;
        return {
          case_id: 'support-aaaaaaaa',
          category: 'STATEMENT',
          state: 'OPEN',
          charged: false,
          live_email: false,
          automated_resolution: false,
          human_handling: true
        };
      }
    }
  });
  shell.setSupportCategory('PRIVACY');
  shell.setSupportNotes('Need a privacy copy.');
  const saved = shell.submitSupport();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory support save refuses a case that is already closed', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createSupport() {
        return {case_id: 'support-aaaaaaaa', state: 'CLOSED', charged: false, live_email: false, card_on_file: false, automated_resolution: false, human_handling: true};
      },
      async listSupport() {
        reads += 1;
        return {items: [], charged: false, live_email: false, card_on_file: false, human_handling: true};
      },
      async getSupport() {
        reads += 1;
        return {case_id: 'support-aaaaaaaa', state: 'OPEN', charged: false, live_email: false, automated_resolution: false, human_handling: true};
      }
    }
  });
  shell.setSupportNotes('Need a receipt copy.');
  const saved = shell.submitSupport();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory support reload refuses a case that is already closed', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createSupport() {
        return {case_id: 'support-aaaaaaaa', state: 'OPEN', charged: false, live_email: false, card_on_file: false, automated_resolution: false, human_handling: true};
      },
      async listSupport() {
        return {
          charged: false,
          live_email: false,
          card_on_file: false,
          human_handling: true,
          items: [{case_id: 'support-aaaaaaaa', state: 'OPEN', charged: false, live_email: false, automated_resolution: false, human_handling: true}]
        };
      },
      async getSupport() {
        reads += 1;
        return {case_id: 'support-aaaaaaaa', state: 'CLOSED', charged: false, live_email: false, automated_resolution: false, human_handling: true};
      }
    }
  });
  shell.setSupportNotes('Need a receipt copy.');
  const saved = shell.submitSupport();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory support save refuses an automated resolution on the case list', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createSupport() {
        return {case_id: 'support-aaaaaaaa', charged: false, live_email: false, card_on_file: false, automated_resolution: false, human_handling: true};
      },
      async listSupport() {
        return {
          charged: false,
          live_email: false,
          card_on_file: false,
          human_handling: true,
          items: [{case_id: 'support-aaaaaaaa', charged: false, live_email: false, automated_resolution: true, human_handling: true}]
        };
      },
      async getSupport() {
        reads += 1;
        return {case_id: 'support-aaaaaaaa', charged: false, live_email: false, automated_resolution: false, human_handling: true};
      }
    }
  });
  shell.setSupportNotes('Need a receipt copy.');
  const saved = shell.submitSupport();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory resource follow-up refuses a different notice', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async requestResourceFollowUp() {
        return {
          resource_id: 'resource-other',
          post_id: 'resource-other',
          legal_product: false,
          cemetery_reservation: false,
          legal_determination: false,
          automatic_commitment: false,
          charged: false,
          live_email: false,
          professional_referral: true,
          human_follow_up: true,
          human_follow_up_queued: true
        };
      },
      async getResource() {
        reads += 1;
        return {resource_id: 'resource-aaaaaaaa', post_id: 'resource-aaaaaaaa', human_follow_up: true, human_follow_up_queued: true, professional_referral: true, legal_product: false, live_email: false};
      }
    }
  });
  const queued = shell.requestResourceFollowUp('resource-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await queued;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /legal or cemetery/i);
  assert.equal(reads, 0);
});

test('Offertory resource reload refuses a different notice', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async requestResourceFollowUp() {
        return {
          resource_id: 'resource-aaaaaaaa',
          post_id: 'resource-aaaaaaaa',
          legal_product: false,
          cemetery_reservation: false,
          legal_determination: false,
          automatic_commitment: false,
          charged: false,
          live_email: false,
          professional_referral: true,
          human_follow_up: true,
          human_follow_up_queued: true
        };
      },
      async getResource() {
        reads += 1;
        return {
          resource_id: 'resource-other',
          post_id: 'resource-other',
          human_follow_up: true,
          human_follow_up_queued: true,
          professional_referral: true,
          legal_product: false,
          live_email: false,
          charged: false
        };
      }
    }
  });
  const queued = shell.requestResourceFollowUp('resource-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await queued;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /legal or cemetery/i);
  assert.equal(reads, 1);
});

test('Offertory resource follow-up refuses a queue that did not stick', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async requestResourceFollowUp() {
        return {
          resource_id: 'resource-aaaaaaaa',
          legal_product: false,
          cemetery_reservation: false,
          legal_determination: false,
          automatic_commitment: false,
          charged: false,
          live_email: false,
          professional_referral: true,
          human_follow_up: true,
          human_follow_up_queued: false
        };
      },
      async getResource() {
        reads += 1;
        return {resource_id: 'resource-aaaaaaaa', human_follow_up: true, human_follow_up_queued: true, professional_referral: true, legal_product: false, live_email: false};
      }
    }
  });
  const queued = shell.requestResourceFollowUp('resource-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await queued;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /legal or cemetery/i);
  assert.equal(reads, 0);
});

test('Offertory resource reload refuses a dropped follow-up', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async requestResourceFollowUp() {
        return {
          resource_id: 'resource-aaaaaaaa',
          legal_product: false,
          cemetery_reservation: false,
          legal_determination: false,
          automatic_commitment: false,
          charged: false,
          live_email: false,
          professional_referral: true,
          human_follow_up: true,
          human_follow_up_queued: true
        };
      },
      async getResource() {
        reads += 1;
        return {
          resource_id: 'resource-aaaaaaaa',
          human_follow_up: true,
          human_follow_up_queued: false,
          professional_referral: true,
          legal_product: false,
          live_email: false,
          charged: false
        };
      }
    }
  });
  const queued = shell.requestResourceFollowUp('resource-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await queued;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /legal or cemetery/i);
  assert.equal(reads, 1);
});

test('Offertory resource follow-up refuses a missing human follow-up', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async requestResourceFollowUp() {
        return {
          resource_id: 'resource-aaaaaaaa',
          legal_product: false,
          cemetery_reservation: false,
          legal_determination: false,
          automatic_commitment: false,
          charged: false,
          live_email: false,
          professional_referral: true,
          human_follow_up: false
        };
      },
      async getResource() {
        reads += 1;
        return {resource_id: 'resource-aaaaaaaa', human_follow_up: true, professional_referral: true, legal_product: false, live_email: false};
      }
    }
  });
  const queued = shell.requestResourceFollowUp('resource-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await queued;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /legal or cemetery/i);
  assert.equal(reads, 0);
});

test('Offertory support save refuses live email on the case list', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createSupport() {
        return {case_id: 'support-aaaaaaaa', charged: false, live_email: false, card_on_file: false};
      },
      async listSupport() {
        return {items: [], live_email: true, charged: false, card_on_file: false};
      },
      async getSupport() {
        reads += 1;
        return {case_id: 'support-aaaaaaaa', charged: false, live_email: false};
      }
    }
  });
  shell.setSupportNotes('Need a receipt copy.');
  const saved = shell.submitSupport();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory memorial save refuses a non-dollar handoff', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createMemorial() {
        return {
          intent_id: 'intent-aaaaaaaa',
          memorial_id: 'intent-aaaaaaaa',
          charged: false,
          live_email: false,
          payment_attempted: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          currency_code: 'EUR',
          cadence: 'ONE_TIME',
          visibility: 'NAMED',
          status: 'INTENT_RECORDED',
          faith_scope: 'CATHOLIC',
          memorial_handoff: true,
          memorial_dedication: true
        };
      },
      async listMemorials() {
        reads += 1;
        return {items: [], dedication_visibility: 'PRIVATE', dedication_consent_recorded: true, charged: false};
      },
      async getMemorial() {
        reads += 1;
        return {memorial_id: 'intent-aaaaaaaa', charged: false, dedication_visibility: 'PRIVATE', dedication_consent_recorded: true};
      }
    }
  });
  const saved = shell.submitMemorial();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory memorial list refuses a repeating handoff', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createMemorial() {
        return {
          intent_id: 'intent-aaaaaaaa',
          memorial_id: 'intent-aaaaaaaa',
          charged: false,
          live_email: false,
          payment_attempted: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          memorial_handoff: true
        };
      },
      async listMemorials() {
        return {
          charged: false,
          live_email: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          faith_scope: 'CATHOLIC',
          items: [{
            memorial_id: 'intent-aaaaaaaa',
            charged: false,
            live_email: false,
            payment_attempted: false,
            dedication_visibility: 'PRIVATE',
            dedication_consent_recorded: true,
            currency_code: 'USD',
            cadence: 'MONTHLY'
          }]
        };
      },
      async getMemorial() {
        reads += 1;
        return {memorial_id: 'intent-aaaaaaaa', charged: false, dedication_visibility: 'PRIVATE', dedication_consent_recorded: true};
      }
    }
  });
  const saved = shell.submitMemorial();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory memorial save refuses a different amount', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createMemorial() {
        return {
          intent_id: 'intent-aaaaaaaa',
          memorial_id: 'intent-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          live_email: false,
          payment_attempted: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          memorial_handoff: true,
          memorial_dedication: true
        };
      },
      async listMemorials() {
        reads += 1;
        return {charged: false, live_email: false, dedication_visibility: 'PRIVATE', dedication_consent_recorded: true, items: []};
      },
      async getMemorial() {
        reads += 1;
        return {memorial_id: 'intent-aaaaaaaa', amount_cents: 100, charged: false, live_email: false, dedication_visibility: 'PRIVATE', dedication_consent_recorded: true, currency_code: 'USD', cadence: 'ONE_TIME', memorial_handoff: true, memorial_dedication: true};
      }
    }
  });
  const saved = shell.submitMemorial();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory memorial reload refuses a different amount', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createMemorial() {
        return {
          intent_id: 'intent-aaaaaaaa',
          memorial_id: 'intent-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          live_email: false,
          payment_attempted: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          memorial_handoff: true,
          memorial_dedication: true
        };
      },
      async listMemorials() {
        return {charged: false, live_email: false, dedication_visibility: 'PRIVATE', dedication_consent_recorded: true, items: []};
      },
      async getMemorial() {
        reads += 1;
        return {
          memorial_id: 'intent-aaaaaaaa',
          intent_id: 'intent-aaaaaaaa',
          amount_cents: 100,
          charged: false,
          live_email: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          memorial_handoff: true,
          memorial_dedication: true
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.submitMemorial();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory memorial list refuses a different amount', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createMemorial() {
        return {
          intent_id: 'intent-aaaaaaaa',
          memorial_id: 'intent-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          live_email: false,
          payment_attempted: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          memorial_handoff: true,
          memorial_dedication: true
        };
      },
      async listMemorials() {
        return {
          charged: false,
          live_email: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          items: [{
            memorial_id: 'intent-aaaaaaaa',
            amount_cents: 100,
            charged: false,
            live_email: false,
            dedication_visibility: 'PRIVATE',
            dedication_consent_recorded: true,
            currency_code: 'USD',
            cadence: 'ONE_TIME',
            memorial_handoff: true,
            memorial_dedication: true
          }]
        };
      },
      async getMemorial() {
        reads += 1;
        return {
          memorial_id: 'intent-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          live_email: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          memorial_handoff: true,
          memorial_dedication: true
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.submitMemorial();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory memorial save refuses a different fund', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createMemorial() {
        return {
          intent_id: 'intent-aaaaaaaa',
          memorial_id: 'intent-aaaaaaaa',
          fund_id: 'fund-other',
          amount_cents: 2500,
          charged: false,
          live_email: false,
          payment_attempted: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          memorial_handoff: true,
          memorial_dedication: true
        };
      },
      async listMemorials() {
        reads += 1;
        return {charged: false, live_email: false, dedication_visibility: 'PRIVATE', dedication_consent_recorded: true, items: []};
      },
      async getMemorial() {
        reads += 1;
        return {memorial_id: 'intent-aaaaaaaa', fund_id: 'fund-aaaaaaaa', amount_cents: 2500, charged: false, live_email: false, dedication_visibility: 'PRIVATE', dedication_consent_recorded: true, currency_code: 'USD', cadence: 'ONE_TIME', memorial_handoff: true, memorial_dedication: true};
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.submitMemorial();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory memorial reload refuses a different fund', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createMemorial() {
        return {
          intent_id: 'intent-aaaaaaaa',
          memorial_id: 'intent-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          live_email: false,
          payment_attempted: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          memorial_handoff: true,
          memorial_dedication: true
        };
      },
      async listMemorials() {
        return {
          charged: false,
          live_email: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          items: [{
            memorial_id: 'intent-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            charged: false,
            live_email: false,
            dedication_visibility: 'PRIVATE',
            dedication_consent_recorded: true,
            currency_code: 'USD',
            cadence: 'ONE_TIME',
            memorial_handoff: true,
            memorial_dedication: true
          }]
        };
      },
      async getMemorial() {
        reads += 1;
        return {
          memorial_id: 'intent-aaaaaaaa',
          intent_id: 'intent-aaaaaaaa',
          fund_id: 'fund-other',
          amount_cents: 2500,
          charged: false,
          live_email: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          memorial_handoff: true,
          memorial_dedication: true
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.submitMemorial();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory memorial list refuses a different parish', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createMemorial() {
        return {
          intent_id: 'intent-aaaaaaaa',
          memorial_id: 'intent-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          live_email: false,
          payment_attempted: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          memorial_handoff: true,
          memorial_dedication: true
        };
      },
      async listMemorials() {
        return {
          charged: false,
          live_email: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          items: [{
            memorial_id: 'intent-aaaaaaaa',
            parish_id: 'parish-bbbbbbbb',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            charged: false,
            live_email: false,
            dedication_visibility: 'PRIVATE',
            dedication_consent_recorded: true,
            currency_code: 'USD',
            cadence: 'ONE_TIME',
            memorial_handoff: true,
            memorial_dedication: true
          }]
        };
      },
      async getMemorial() {
        reads += 1;
        return {
          memorial_id: 'intent-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          live_email: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          memorial_handoff: true,
          memorial_dedication: true
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.submitMemorial();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory memorial reload refuses a different parish', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createMemorial() {
        return {
          intent_id: 'intent-aaaaaaaa',
          memorial_id: 'intent-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          live_email: false,
          payment_attempted: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          memorial_handoff: true,
          memorial_dedication: true
        };
      },
      async listMemorials() {
        return {
          charged: false,
          live_email: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          items: [{
            memorial_id: 'intent-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            charged: false,
            live_email: false,
            dedication_visibility: 'PRIVATE',
            dedication_consent_recorded: true,
            currency_code: 'USD',
            cadence: 'ONE_TIME',
            memorial_handoff: true,
            memorial_dedication: true
          }]
        };
      },
      async getMemorial() {
        reads += 1;
        return {
          memorial_id: 'intent-aaaaaaaa',
          parish_id: 'parish-bbbbbbbb',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          live_email: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          memorial_handoff: true,
          memorial_dedication: true
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.submitMemorial();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory memorial list refuses a different donor reference', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createMemorial() {
        return {
          intent_id: 'intent-aaaaaaaa',
          memorial_id: 'intent-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_reference: 'ref-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          live_email: false,
          payment_attempted: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          memorial_handoff: true,
          memorial_dedication: true
        };
      },
      async listMemorials() {
        return {
          charged: false,
          live_email: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          items: [{
            memorial_id: 'intent-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_reference: 'ref-bbbbbbbb',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            charged: false,
            live_email: false,
            dedication_visibility: 'PRIVATE',
            dedication_consent_recorded: true,
            currency_code: 'USD',
            cadence: 'ONE_TIME',
            memorial_handoff: true,
            memorial_dedication: true
          }]
        };
      },
      async getMemorial() {
        reads += 1;
        return {
          memorial_id: 'intent-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_reference: 'ref-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          live_email: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          memorial_handoff: true,
          memorial_dedication: true
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.submitMemorial();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory memorial reload refuses a different donor reference', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createMemorial() {
        return {
          intent_id: 'intent-aaaaaaaa',
          memorial_id: 'intent-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_reference: 'ref-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          live_email: false,
          payment_attempted: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          memorial_handoff: true,
          memorial_dedication: true
        };
      },
      async listMemorials() {
        return {
          charged: false,
          live_email: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          items: [{
            memorial_id: 'intent-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_reference: 'ref-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            charged: false,
            live_email: false,
            dedication_visibility: 'PRIVATE',
            dedication_consent_recorded: true,
            currency_code: 'USD',
            cadence: 'ONE_TIME',
            memorial_handoff: true,
            memorial_dedication: true
          }]
        };
      },
      async getMemorial() {
        reads += 1;
        return {
          memorial_id: 'intent-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_reference: 'ref-bbbbbbbb',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          live_email: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          memorial_handoff: true,
          memorial_dedication: true
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.submitMemorial();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory memorial list refuses a different donor subject', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createMemorial() {
        return {
          intent_id: 'intent-aaaaaaaa',
          memorial_id: 'intent-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_reference: 'ref-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          live_email: false,
          payment_attempted: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          memorial_handoff: true,
          memorial_dedication: true
        };
      },
      async listMemorials() {
        return {
          charged: false,
          live_email: false,
          donor_subject: 'donor-bbbbbbbb',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          items: [{
            memorial_id: 'intent-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_reference: 'ref-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            charged: false,
            live_email: false,
            dedication_visibility: 'PRIVATE',
            dedication_consent_recorded: true,
            currency_code: 'USD',
            cadence: 'ONE_TIME',
            memorial_handoff: true,
            memorial_dedication: true
          }]
        };
      },
      async getMemorial() {
        reads += 1;
        return {
          memorial_id: 'intent-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_reference: 'ref-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          live_email: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          memorial_handoff: true,
          memorial_dedication: true
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.submitMemorial();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory memorial list item refuses a different donor subject', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createMemorial() {
        return {
          intent_id: 'intent-aaaaaaaa',
          memorial_id: 'intent-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_reference: 'ref-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          live_email: false,
          payment_attempted: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          memorial_handoff: true,
          memorial_dedication: true
        };
      },
      async listMemorials() {
        return {
          charged: false,
          live_email: false,
          donor_subject: 'donor-aaaaaaaa',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          items: [{
            memorial_id: 'intent-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_reference: 'ref-aaaaaaaa',
            donor_subject: 'donor-bbbbbbbb',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            charged: false,
            live_email: false,
            dedication_visibility: 'PRIVATE',
            dedication_consent_recorded: true,
            currency_code: 'USD',
            cadence: 'ONE_TIME',
            memorial_handoff: true,
            memorial_dedication: true
          }]
        };
      },
      async getMemorial() {
        reads += 1;
        return {
          memorial_id: 'intent-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_reference: 'ref-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          live_email: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          memorial_handoff: true,
          memorial_dedication: true
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.submitMemorial();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory memorial reload refuses a different donor subject', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createMemorial() {
        return {
          intent_id: 'intent-aaaaaaaa',
          memorial_id: 'intent-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_reference: 'ref-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          live_email: false,
          payment_attempted: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          memorial_handoff: true,
          memorial_dedication: true
        };
      },
      async listMemorials() {
        return {
          charged: false,
          live_email: false,
          donor_subject: 'donor-aaaaaaaa',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          items: [{
            memorial_id: 'intent-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_reference: 'ref-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            charged: false,
            live_email: false,
            dedication_visibility: 'PRIVATE',
            dedication_consent_recorded: true,
            currency_code: 'USD',
            cadence: 'ONE_TIME',
            memorial_handoff: true,
            memorial_dedication: true
          }]
        };
      },
      async getMemorial() {
        reads += 1;
        return {
          memorial_id: 'intent-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_reference: 'ref-aaaaaaaa',
          donor_subject: 'donor-bbbbbbbb',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          live_email: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          memorial_handoff: true,
          memorial_dedication: true
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.submitMemorial();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory memorial list refuses a different content hash', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createMemorial() {
        return {
          intent_id: 'intent-aaaaaaaa',
          memorial_id: 'intent-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_reference: 'ref-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          live_email: false,
          payment_attempted: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          memorial_handoff: true,
          memorial_dedication: true
        };
      },
      async listMemorials() {
        return {
          charged: false,
          live_email: false,
          donor_subject: 'donor-aaaaaaaa',
          content_hash: 'hash-bbbbbbbb',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          items: [{
            memorial_id: 'intent-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_reference: 'ref-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            charged: false,
            live_email: false,
            dedication_visibility: 'PRIVATE',
            dedication_consent_recorded: true,
            currency_code: 'USD',
            cadence: 'ONE_TIME',
            memorial_handoff: true,
            memorial_dedication: true
          }]
        };
      },
      async getMemorial() {
        reads += 1;
        return {
          memorial_id: 'intent-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_reference: 'ref-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          live_email: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          memorial_handoff: true,
          memorial_dedication: true
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.submitMemorial();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory memorial list item refuses a different content hash', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createMemorial() {
        return {
          intent_id: 'intent-aaaaaaaa',
          memorial_id: 'intent-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_reference: 'ref-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          live_email: false,
          payment_attempted: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          memorial_handoff: true,
          memorial_dedication: true
        };
      },
      async listMemorials() {
        return {
          charged: false,
          live_email: false,
          donor_subject: 'donor-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          items: [{
            memorial_id: 'intent-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_reference: 'ref-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            content_hash: 'hash-bbbbbbbb',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            charged: false,
            live_email: false,
            dedication_visibility: 'PRIVATE',
            dedication_consent_recorded: true,
            currency_code: 'USD',
            cadence: 'ONE_TIME',
            memorial_handoff: true,
            memorial_dedication: true
          }]
        };
      },
      async getMemorial() {
        reads += 1;
        return {
          memorial_id: 'intent-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_reference: 'ref-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          live_email: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          memorial_handoff: true,
          memorial_dedication: true
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.submitMemorial();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory memorial reload refuses a different content hash', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createMemorial() {
        return {
          intent_id: 'intent-aaaaaaaa',
          memorial_id: 'intent-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_reference: 'ref-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          live_email: false,
          payment_attempted: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          memorial_handoff: true,
          memorial_dedication: true
        };
      },
      async listMemorials() {
        return {
          charged: false,
          live_email: false,
          donor_subject: 'donor-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          items: [{
            memorial_id: 'intent-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            donor_reference: 'ref-aaaaaaaa',
            donor_subject: 'donor-aaaaaaaa',
            content_hash: 'hash-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 2500,
            charged: false,
            live_email: false,
            dedication_visibility: 'PRIVATE',
            dedication_consent_recorded: true,
            currency_code: 'USD',
            cadence: 'ONE_TIME',
            memorial_handoff: true,
            memorial_dedication: true
          }]
        };
      },
      async getMemorial() {
        reads += 1;
        return {
          memorial_id: 'intent-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          donor_reference: 'ref-aaaaaaaa',
          donor_subject: 'donor-aaaaaaaa',
          content_hash: 'hash-bbbbbbbb',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 2500,
          charged: false,
          live_email: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          memorial_handoff: true,
          memorial_dedication: true
        };
      }
    }
  });
  shell.selectFund('fund-aaaaaaaa');
  shell.setAmountText('25.00');
  const saved = shell.submitMemorial();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory memorial reload refuses a different memorial', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createMemorial() {
        return {
          intent_id: 'intent-aaaaaaaa',
          memorial_id: 'intent-aaaaaaaa',
          charged: false,
          live_email: false,
          payment_attempted: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          memorial_handoff: true,
          memorial_dedication: true
        };
      },
      async listMemorials() {
        return {
          charged: false,
          live_email: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          items: []
        };
      },
      async getMemorial() {
        reads += 1;
        return {
          memorial_id: 'intent-other',
          charged: false,
          live_email: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          memorial_handoff: true,
          memorial_dedication: true
        };
      }
    }
  });
  const saved = shell.submitMemorial();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory memorial reload refuses a dropped handoff', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createMemorial() {
        return {
          intent_id: 'intent-aaaaaaaa',
          memorial_id: 'intent-aaaaaaaa',
          charged: false,
          live_email: false,
          payment_attempted: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          memorial_handoff: true,
          memorial_dedication: true
        };
      },
      async listMemorials() {
        return {
          charged: false,
          live_email: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          items: [{
            memorial_id: 'intent-aaaaaaaa',
            charged: false,
            live_email: false,
            dedication_visibility: 'PRIVATE',
            dedication_consent_recorded: true,
            currency_code: 'USD',
            cadence: 'ONE_TIME'
          }]
        };
      },
      async getMemorial() {
        reads += 1;
        return {
          memorial_id: 'intent-aaaaaaaa',
          charged: false,
          live_email: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          currency_code: 'USD',
          memorial_handoff: false,
          memorial_dedication: true
        };
      }
    }
  });
  const saved = shell.submitMemorial();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory memorial save refuses a charged memorial list', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createMemorial() {
        return {
          intent_id: 'intent-aaaaaaaa',
          memorial_id: 'intent-aaaaaaaa',
          charged: false,
          live_email: false,
          payment_attempted: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true
        };
      },
      async listMemorials() {
        return {
          charged: false,
          live_email: false,
          items: [{memorial_id: 'intent-aaaaaaaa', charged: true, live_email: false, payment_attempted: false}]
        };
      },
      async getMemorial() {
        reads += 1;
        return {memorial_id: 'intent-aaaaaaaa', charged: false, live_email: false};
      }
    }
  });
  const saved = shell.submitMemorial();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory memorial save refuses a public dedication on the memorial list', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async createMemorial() {
        return {
          intent_id: 'intent-aaaaaaaa',
          memorial_id: 'intent-aaaaaaaa',
          charged: false,
          live_email: false,
          payment_attempted: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true
        };
      },
      async listMemorials() {
        return {
          charged: false,
          live_email: false,
          dedication_visibility: 'PUBLIC',
          dedication_consent_recorded: true,
          items: []
        };
      },
      async getMemorial() {
        reads += 1;
        return {memorial_id: 'intent-aaaaaaaa', charged: false, live_email: false, dedication_visibility: 'PRIVATE', dedication_consent_recorded: true};
      }
    }
  });
  const saved = shell.submitMemorial();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /public memorial dedication/i);
  assert.equal(reads, 0);
});

test('Offertory memorial save refuses a missing dedication consent on the reload', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const shell = createOffertoryShell({
    session,
    client: {
      async createMemorial() {
        return {
          intent_id: 'intent-aaaaaaaa',
          memorial_id: 'intent-aaaaaaaa',
          charged: false,
          live_email: false,
          payment_attempted: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true
        };
      },
      async listMemorials() {
        return {
          charged: false,
          live_email: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          items: [{
            memorial_id: 'intent-aaaaaaaa',
            charged: false,
            live_email: false,
            dedication_visibility: 'PRIVATE',
            dedication_consent_recorded: true
          }]
        };
      },
      async getMemorial() {
        return {
          memorial_id: 'intent-aaaaaaaa',
          charged: false,
          live_email: false,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: false
        };
      }
    }
  });
  const saved = shell.submitMemorial();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dedication consent/i);
});

test('Offertory history label refuses a different intent', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async setHistoryStatus() {
        return {
          intent_id: 'intent-other',
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          display_status: 'FAILED',
          failed: true,
          refunded: false,
          pending: false,
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      },
      async getIntent() {
        reads += 1;
        return {intent_id: 'intent-aaaaaaaa', display_status: 'FAILED', failed: true, charged: false};
      },
      async listIntents() { return {items: []}; }
    }
  });
  const labeled = shell.markHistoryFailed('intent-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await labeled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory history reload refuses a different intent', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async setHistoryStatus() {
        return {
          intent_id: 'intent-aaaaaaaa',
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          display_status: 'FAILED',
          failed: true,
          refunded: false,
          pending: false,
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      },
      async getIntent() {
        reads += 1;
        return {
          intent_id: 'intent-other',
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          display_status: 'FAILED',
          failed: true,
          refunded: false,
          pending: false,
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      },
      async listIntents() {
        reads += 1;
        return {items: []};
      }
    }
  });
  const labeled = shell.markHistoryFailed('intent-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await labeled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory history label refuses a failed gift that stayed pending', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async setHistoryStatus() {
        return {
          intent_id: 'intent-aaaaaaaa',
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          display_status: 'PENDING',
          failed: false,
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      },
      async getIntent() {
        reads += 1;
        return {intent_id: 'intent-aaaaaaaa', display_status: 'FAILED', failed: true, charged: false};
      },
      async listIntents() { return {items: []}; }
    }
  });
  const labeled = shell.markHistoryFailed('intent-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await labeled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory history list refuses a failed gift that stayed pending', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async setHistoryStatus() {
        return {
          intent_id: 'intent-aaaaaaaa',
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          display_status: 'FAILED',
          failed: true,
          refunded: false,
          pending: false,
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      },
      async getIntent() {
        reads += 1;
        return {
          intent_id: 'intent-aaaaaaaa',
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          display_status: 'FAILED',
          failed: true,
          refunded: false,
          pending: false,
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      },
      async listIntents() {
        return {
          items: [{
            intent_id: 'intent-aaaaaaaa',
            status: 'INTENT_RECORDED',
            visibility: 'NAMED',
            display_status: 'PENDING',
            failed: false,
            refunded: false,
            pending: false,
            charged: false,
            payment_attempted: false,
            live_email: false
          }]
        };
      }
    }
  });
  const labeled = shell.markHistoryFailed('intent-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await labeled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory history reload refuses a failed gift that was refunded', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async setHistoryStatus() {
        return {
          intent_id: 'intent-aaaaaaaa',
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          display_status: 'FAILED',
          failed: true,
          refunded: false,
          pending: false,
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      },
      async getIntent() {
        reads += 1;
        return {
          intent_id: 'intent-aaaaaaaa',
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          display_status: 'REFUNDED',
          failed: false,
          refunded: true,
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      },
      async listIntents() { return {items: []}; }
    }
  });
  const labeled = shell.markHistoryFailed('intent-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await labeled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory refund label refuses a different intent', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async setHistoryStatus() {
        return {
          intent_id: 'intent-other',
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          display_status: 'REFUNDED',
          failed: false,
          refunded: true,
          pending: false,
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      },
      async getIntent() {
        reads += 1;
        return {intent_id: 'intent-aaaaaaaa', display_status: 'REFUNDED', refunded: true, charged: false};
      },
      async listIntents() { return {items: []}; }
    }
  });
  const labeled = shell.markHistoryRefunded('intent-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await labeled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory refund reload refuses a different intent', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async setHistoryStatus() {
        return {
          intent_id: 'intent-aaaaaaaa',
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          display_status: 'REFUNDED',
          failed: false,
          refunded: true,
          pending: false,
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      },
      async getIntent() {
        reads += 1;
        return {
          intent_id: 'intent-other',
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          display_status: 'REFUNDED',
          failed: false,
          refunded: true,
          pending: false,
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      },
      async listIntents() {
        reads += 1;
        return {items: []};
      }
    }
  });
  const labeled = shell.markHistoryRefunded('intent-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await labeled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory refund label refuses a gift that stayed failed', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async setHistoryStatus() {
        return {
          intent_id: 'intent-aaaaaaaa',
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          display_status: 'FAILED',
          failed: true,
          refunded: false,
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      },
      async getIntent() {
        reads += 1;
        return {intent_id: 'intent-aaaaaaaa', display_status: 'REFUNDED', refunded: true, charged: false};
      },
      async listIntents() { return {items: []}; }
    }
  });
  const labeled = shell.markHistoryRefunded('intent-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await labeled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory refund list refuses a gift that stayed failed', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async setHistoryStatus() {
        return {
          intent_id: 'intent-aaaaaaaa',
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          display_status: 'REFUNDED',
          failed: false,
          refunded: true,
          pending: false,
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      },
      async getIntent() {
        reads += 1;
        return {
          intent_id: 'intent-aaaaaaaa',
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          display_status: 'REFUNDED',
          failed: false,
          refunded: true,
          pending: false,
          charged: false,
          payment_attempted: false,
          live_email: false
        };
      },
      async listIntents() {
        return {
          items: [{
            intent_id: 'intent-aaaaaaaa',
            status: 'INTENT_RECORDED',
            visibility: 'NAMED',
            display_status: 'FAILED',
            failed: true,
            refunded: false,
            pending: false,
            charged: false,
            payment_attempted: false,
            live_email: false
          }]
        };
      }
    }
  });
  const labeled = shell.markHistoryRefunded('intent-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await labeled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 1);
});

test('Offertory history label refuses a charged intent list', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const shell = createOffertoryShell({
    session,
    client: {
      async setHistoryStatus() {
        return {intent_id: 'intent-aaaaaaaa', charged: false, live_email: false, payment_attempted: false};
      },
      async getIntent() {
        return {intent_id: 'intent-aaaaaaaa', charged: false, live_email: false, payment_attempted: false};
      },
      async listIntents() {
        return {items: [{intent_id: 'intent-aaaaaaaa', charged: true, live_email: false, payment_attempted: false}]};
      }
    }
  });
  const labeled = shell.markHistoryFailed('intent-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await labeled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
});

test('Offertory history label refuses a commerce checkout on the reloaded intent', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let reads = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async setHistoryStatus() {
        return {intent_id: 'intent-aaaaaaaa', charged: false, payment_attempted: false, commerce_checkout: false, live_email: false};
      },
      async getIntent() {
        return {intent_id: 'intent-aaaaaaaa', charged: false, payment_attempted: false, commerce_checkout: true, live_email: false};
      },
      async listIntents() {
        reads += 1;
        return {items: [{intent_id: 'intent-aaaaaaaa', charged: false, payment_attempted: false, commerce_checkout: false}]};
      }
    }
  });
  const labeled = shell.markHistoryFailed('intent-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await labeled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
  assert.equal(reads, 0);
});

test('Offertory payment refusal refuses a different method', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const shell = createOffertoryShell({
    session,
    client: {
      async refusePaymentMethod() {
        return {
          method: 'ACH',
          supported: false,
          blocked: true,
          pan_stored: false,
          charged: false,
          payment_attempted: false,
          hosted_charge: false,
          hosted_checkout_pending: false
        };
      }
    }
  });
  const blocked = shell.refuseUnsupportedPayment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await blocked;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
});

test('Offertory payment refusal refuses a pending hosted checkout', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  const shell = createOffertoryShell({
    session,
    client: {
      async refusePaymentMethod() {
        return {
          method: 'CARD_ON_FILE',
          supported: false,
          blocked: true,
          pan_stored: false,
          charged: false,
          payment_attempted: false,
          hosted_charge: false,
          hosted_checkout_pending: true
        };
      }
    }
  });
  const blocked = shell.refuseUnsupportedPayment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await blocked;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged or emailed/i);
});

test('Offertory home parish save refuses a canonical claim on the write', async () => {
  const session = createLocalSession({appId: 'offertory', storage: memoryStorage()});
  session.signIn({displayName: 'Pat Donor'});
  let homeWrites = 0;
  const shell = createOffertoryShell({
    session,
    client: {
      async getParish() {
        return {parish_id: 'parish-aaaaaaaa', public_slug: 'local-sandbox', giving_eligible: false};
      },
      async saveParish() {
        return {parish_id: 'parish-aaaaaaaa', canonical_registration: true, grants_staff_access: false, charged: false, live_email: false};
      },
      async setHomeParish() {
        homeWrites += 1;
        return {home_parish_id: 'parish-aaaaaaaa', privacy_visibility: 'PRIVATE', grants_staff_access: false, canonical_registration: false};
      }
    }
  });
  await shell.openParish('local-sandbox');
  const saved = shell.saveCurrentParish();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /canonical registration/i);
  assert.equal(homeWrites, 0);
});
