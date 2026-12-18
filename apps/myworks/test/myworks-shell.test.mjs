import test from 'node:test';
import assert from 'node:assert/strict';
import {createLocalSession, memoryStorage} from '../../shared/session.mjs';
import {createLocalNativeApi} from '../../shared/dev-api.mjs';
import {createMyWorksApi} from '../src/client.mjs';
import {createMyWorksShell} from '../src/shell.mjs';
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

async function live() {
  const api = await createLocalNativeApi();
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  const client = createMyWorksApi({
    baseUrl: 'http://myworks.local',
    fetchImpl: (url, init) => api.handle(new Request(url, init)),
    getSubject: () => session.getSession()?.subject
  });
  const shell = createMyWorksShell({session, client});
  return {api, shell, session, client};
}

function deferred() {
  let resolve;
  const promise = new Promise((ok) => { resolve = ok; });
  return {promise, resolve};
}

test('MyWorks creates a lay profile and routes priest requests as human', async () => {
  const {api, shell, session, client} = await live();
  try {
    assert.equal(shell.getView().phase, 'empty');
    assert.match(shell.getView().emptyLabel, /lay profile/i);
    const blankSignIn = await shell.signIn();
    assert.equal(blankSignIn.phase, 'error');
    assert.match(blankSignIn.error, /display name/i);
    shell.setDisplayName('Pat');
    const home = await shell.signIn();
    assert.equal(home.route, 'profile');
    assert.equal(home.phase, 'success');
    assert.equal(home.profile.faith_scope, 'CATHOLIC');
    assert.equal(home.dispatch, false);
    const openedProfile = await shell.openProfile(home.profile.profile_id);
    assert.equal(openedProfile.route, 'profile');
    assert.equal(openedProfile.phase, 'success');
    assert.equal(openedProfile.profile.profile_id, home.profile.profile_id);
    assert.equal(openedProfile.dispatch, false);
    const emptyProfile = await shell.openProfile('');
    assert.equal(emptyProfile.route, 'profile');
    assert.equal(emptyProfile.phase, 'empty');
    assert.match(emptyProfile.emptyLabel, /lay profile first/i);
    const missingProfile = await shell.openProfile('missing-profile-0001');
    assert.equal(missingProfile.phase, 'error');
    await shell.openProfile(home.profile.profile_id);
    const refreshed = await shell.refreshHome();
    assert.equal(refreshed.route, 'home');
    assert.equal(refreshed.dispatch, false);
    assert.equal(refreshed.priestQueue.length, 0);
    assert.ok(refreshed.opportunities.some((item) => item.public_slug === 'local-sandbox-mercy'));
    assert.ok(refreshed.learn.some((item) => item.public_slug === 'local-sandbox-guide'));
    assert.ok(refreshed.events.length >= 1);
    assert.ok(refreshed.churches.some((item) => item.public_slug === 'local-sandbox-church' && item.city === 'Brooklyn' && item.directory_status === 'DIRECTORY_VERIFIED'));
    assert.ok(refreshed.testimonies.some((item) => item.public_slug === 'local-sandbox-mercy-story'));
    assert.equal(refreshed.testimonies.every((item) => item.dispatch !== true), true);
    const churches = await shell.openChurches();
    assert.equal(churches.phase, 'success');
    const sandboxChurch = churches.churches.find((item) => item.public_slug === 'local-sandbox-church');
    assert.equal(sandboxChurch.city, 'Brooklyn');
    assert.equal(sandboxChurch.region, 'NY');
    assert.equal(sandboxChurch.country_code, 'US');
    const church = await shell.openChurch('local-sandbox-church');
    assert.equal(church.route, 'church');
    assert.equal(church.selectedChurch.public_slug, 'local-sandbox-church');
    assert.equal(church.selectedChurch.city, 'Brooklyn');
    assert.equal(church.selectedChurch.region, 'NY');
    assert.equal(church.selectedChurch.country_code, 'US');
    assert.equal(church.selectedChurch.directory_status, 'DIRECTORY_VERIFIED');
    const fromChurch = shell.openRequestFromChurch();
    assert.equal(fromChurch.route, 'request');
    assert.match(fromChurch.status, /local sandbox/i);
    const missingChurch = await shell.openChurch('no-such-church');
    assert.equal(missingChurch.phase, 'error');
    const emptyChurch = await shell.openChurch('');
    assert.equal(emptyChurch.route, 'church');
    assert.equal(emptyChurch.phase, 'empty');
    assert.match(emptyChurch.emptyLabel, /church first/i);
    await shell.openChurch('local-sandbox-church');
    shell.setCity('zzzz-no-such-city');
    const emptyCity = await shell.openChurches();
    assert.equal(emptyCity.phase, 'empty');
    const testimonies = await shell.openTestimonies();
    assert.equal(testimonies.route, 'testimonies');
    assert.equal(testimonies.phase, 'success');
    assert.ok(testimonies.testimonies.some((item) => item.public_slug === 'local-sandbox-mercy-story'));
    assert.equal(testimonies.dispatch, false);
    const story = testimonies.testimonies.find((item) => item.public_slug === 'local-sandbox-mercy-story');
    const testimonyDetail = await shell.openTestimony(story.testimony_id);
    assert.equal(testimonyDetail.route, 'testimony');
    assert.equal(testimonyDetail.selectedTestimony.public_slug, 'local-sandbox-mercy-story');
    assert.equal(testimonyDetail.dispatch, false);
    const archived = await shell.archiveTestimony(story.testimony_id);
    assert.equal(archived.route, 'archive');
    assert.equal(archived.selectedArchive.consented_archive, true);
    assert.equal(archived.selectedArchive.preserve_for_future, true);
    assert.equal(archived.selectedArchive.published, false);
    assert.equal(archived.dispatch, false);
    const reloadedArchive = await shell.openArchive(archived.selectedArchive.archive_id);
    assert.equal(reloadedArchive.selectedArchive.archive_id, archived.selectedArchive.archive_id);
    const emptyArchive = await shell.openArchive('');
    assert.equal(emptyArchive.phase, 'empty');
    const withdrawn = await shell.withdrawTestimony(story.testimony_id);
    assert.equal(withdrawn.selectedTestimony.withdrawn, true);
    assert.equal(withdrawn.selectedTestimony.published, false);
    assert.equal(withdrawn.dispatch, false);
    const afterWithdraw = await shell.openTestimonies();
    assert.equal(afterWithdraw.testimonies.some((item) => item.testimony_id === story.testimony_id), false);
    const emptyTestimonyDetail = await shell.openTestimony('');
    assert.equal(emptyTestimonyDetail.route, 'testimony');
    assert.equal(emptyTestimonyDetail.phase, 'empty');
    assert.match(emptyTestimonyDetail.emptyLabel, /published testimony/i);
    const missingTestimony = await shell.openTestimony('missing-testimony-0001');
    assert.equal(missingTestimony.phase, 'error');
    shell.setTestimonyQuery('zzzz-no-such-tag');
    const emptyTestimony = await shell.openTestimonies();
    assert.equal(emptyTestimony.phase, 'empty');
    shell.setCity('');
    shell.setRegion('ZZ');
    const emptyRegion = await shell.openChurches();
    assert.equal(emptyRegion.phase, 'empty');
    shell.setRegion('');
    shell.setCountry('ZZ');
    const emptyCountry = await shell.openChurches();
    assert.equal(emptyCountry.phase, 'empty');
    shell.setCountry('US');
    const usChurches = await shell.openChurches();
    assert.equal(usChurches.phase, 'success');
    const reloaded = await shell.refreshProfile();
    assert.equal(reloaded.route, 'profile');
    assert.equal(reloaded.profile.profile_id, home.profile.profile_id);
    assert.equal(reloaded.profile.storefront_inferred, false);
    assert.equal(reloaded.dispatch, false);
    shell.openRequest();
    const blank = await shell.submitRequest();
    assert.equal(blank.phase, 'error');
    shell.setCategory('PRIEST_ASSISTANCE');
    shell.setNotes('Please visit when a priest is available.');
    const submitted = await shell.submitRequest();
    assert.equal(submitted.phase, 'success');
    assert.equal(submitted.route, 'request-detail');
    assert.equal(submitted.selectedRequest.dispatch, false);
    assert.equal(submitted.requests[0].status, 'SUBMITTED');
    assert.equal(submitted.requests[0].immediate_availability_promised, false);
    assert.equal(submitted.requests[0].dispatch, false);
    assert.equal(submitted.requests[0].urgency, 'ROUTINE');
    assert.equal(submitted.requests[0].summary, 'Please visit when a priest is available.');
    assert.equal(submitted.selectedRequest.urgency, 'ROUTINE');
    assert.equal(submitted.selectedRequest.summary, 'Please visit when a priest is available.');
    assert.equal(submitted.selectedRequest.request_id, submitted.requests[0].request_id);
    const resumed = createMyWorksShell({session, client});
    assert.equal(resumed.getView().requests.length, 0);
    const homeList = await resumed.refreshHome();
    assert.equal(homeList.route, 'home');
    assert.ok(homeList.requests.some((item) => item.request_id === submitted.selectedRequest.request_id && item.urgency === 'ROUTINE' && item.summary === 'Please visit when a priest is available.'));
    assert.equal(homeList.dispatch, false);
    const clearedHome = shell.selectWorkspace('personal', null);
    assert.equal(clearedHome.route, 'home');
    assert.equal(clearedHome.requests.length, 0);
    const restoredHome = await shell.refreshHome();
    assert.equal(restoredHome.route, 'home');
    assert.ok(restoredHome.requests.some((item) => item.request_id === submitted.selectedRequest.request_id));
    const reloadedRequest = await shell.openRequestDetail(submitted.selectedRequest.request_id);
    assert.equal(reloadedRequest.route, 'request-detail');
    assert.equal(reloadedRequest.selectedRequest.request_id, submitted.selectedRequest.request_id);
    assert.equal(reloadedRequest.selectedRequest.dispatch, false);
    assert.equal(reloadedRequest.selectedRequest.urgency, 'ROUTINE');
    assert.equal(reloadedRequest.selectedRequest.summary, 'Please visit when a priest is available.');
    const listed = await shell.openMyRequests();
    assert.equal(listed.route, 'requests');
    assert.ok(listed.requests.length >= 1);
    const detail = await shell.openRequestDetail(listed.requests[0].request_id);
    assert.equal(detail.selectedRequest.dispatch, false);
    assert.equal(listed.requests[0].urgency, 'ROUTINE');
    assert.equal(listed.requests[0].summary, 'Please visit when a priest is available.');
    const emptyDetail = await shell.openRequestDetail('');
    assert.equal(emptyDetail.route, 'request-detail');
    assert.equal(emptyDetail.phase, 'empty');
    assert.match(emptyDetail.emptyLabel, /request first/i);
    const queue = await shell.openPriestQueue();
    assert.equal(queue.route, 'access-revoked');
    assert.equal(queue.phase, 'denied');
    assert.equal(queue.priestQueue.length, 0);
    assert.equal(queue.selectedRequest, null);
    assert.equal(queue.dispatch, false);
    assert.equal(queue.routing, 'HUMAN');
    assert.match(queue.status, /verified live authority/i);
    const chooser = shell.openWorkspaces();
    const responder = chooser.workspaces.find((item) => item.kind === 'MINISTRY_RESPONDER');
    assert.ok(responder);
    const preview = shell.selectWorkspace(responder.workspaceId, responder.tenantId);
    assert.equal(preview.route, 'workspace');
    assert.equal(preview.workspace.liveAuthority, false);
    const stillRefused = await shell.openPriestReview('request-aaaaaaaa');
    assert.equal(stillRefused.route, 'access-revoked');
    assert.equal(stillRefused.phase, 'denied');
    assert.equal(stillRefused.selectedRequest, null);
    shell.setCategory('HOSPITAL_VISIT');
    shell.setNotes('Hospital visit when a priest is available.');
    const hospital = await shell.submitRequest();
    assert.equal(hospital.phase, 'success');
    assert.ok(hospital.requests.some((item) => item.category === 'HOSPITAL_VISIT' && item.dispatch === false));
    shell.setNotes('Homebound Communion for a household member when a priest is available.');
    const onBehalf = await shell.submitOnBehalf();
    assert.equal(onBehalf.phase, 'success');
    assert.ok(onBehalf.requests.some((item) => item.category === 'HOMEBOUND_COMMUNION' && item.for_self === false));
    shell.setCategory('ANOINTING');
    shell.setNotes('Anointing of the Sick when a priest is available. Call 911 for an emergency.');
    const anointing = await shell.submitRequest();
    assert.equal(anointing.phase, 'success');
    assert.equal(anointing.selectedRequest.category, 'ANOINTING');
    assert.equal(anointing.selectedRequest.dispatch, false);
    assert.equal(anointing.selectedRequest.immediate_availability_promised, false);
    assert.match(anointing.status, /911/i);
    shell.setCategory('NONEMERGENCY_APPOINTMENT');
    shell.setNotes('Nonemergency pastoral appointment when a priest is available.');
    const appointment = await shell.submitRequest();
    assert.equal(appointment.selectedRequest.category, 'NONEMERGENCY_APPOINTMENT');
    assert.equal(appointment.selectedRequest.status, 'SUBMITTED');
    const cancelled = await shell.cancelRequest(appointment.selectedRequest.request_id);
    assert.equal(cancelled.route, 'request-detail');
    assert.equal(cancelled.selectedRequest.status, 'CANCELLED');
    assert.equal(cancelled.selectedRequest.dispatch, false);
    assert.equal(cancelled.selectedRequest.request_id, appointment.selectedRequest.request_id);
    const reloadedCancelled = await shell.openRequestDetail(appointment.selectedRequest.request_id);
    assert.equal(reloadedCancelled.selectedRequest.status, 'CANCELLED');
    const refusedUrgent = await shell.refuseUrgentDispatch();
    assert.equal(refusedUrgent.phase, 'error');
    assert.match(refusedUrgent.error, /dispatch/i);
  } finally {
    api.close();
  }
});

test('MyWorks intentions, mercy signup, and learn stay undispatched', async () => {
  const {api, shell} = await live();
  try {
    shell.setDisplayName('Pat');
    await shell.signIn();
    const emptyIntentions = await shell.openIntentions();
    assert.equal(emptyIntentions.phase, 'empty');
    assert.match(emptyIntentions.emptyLabel, /intention/i);
    shell.setIntentionText('For the sick of the parish.');
    const saved = await shell.submitIntention();
    assert.equal(saved.phase, 'success');
    assert.equal(saved.route, 'intention');
    assert.equal(saved.selectedIntention.intention_text, 'For the sick of the parish.');
    assert.equal(saved.intentions[0].privacy_scope, 'PRIVATE');
    const openedIntention = await shell.openIntention(saved.selectedIntention.intention_id);
    assert.equal(openedIntention.route, 'intention');
    assert.equal(openedIntention.selectedIntention.intention_id, saved.selectedIntention.intention_id);
    assert.equal(openedIntention.selectedIntention.dispatch, false);
    const emptyIntention = await shell.openIntention('');
    assert.equal(emptyIntention.route, 'intention');
    assert.equal(emptyIntention.phase, 'empty');
    assert.match(emptyIntention.emptyLabel, /prayer intention/i);
    const missingIntention = await shell.openIntention('missing-intention-0001');
    assert.equal(missingIntention.phase, 'error');
    shell.setWorkCategory('SPIRITUAL');
    assert.equal(shell.getView().workCategory, 'SPIRITUAL');
    const spiritual = await shell.openOpportunities();
    assert.equal(spiritual.phase, 'success');
    assert.equal(spiritual.opportunities[0].work_category, 'SPIRITUAL');
    assert.equal(spiritual.opportunities[0].summary, 'Local fixture. Instruct the ignorant. Volunteer signup is requested, not dispatched.');
    assert.equal(spiritual.opportunities[0].capacity, 8);
    assert.equal(spiritual.opportunities[0].seats_remaining, 8);
    await shell.openOpportunity(spiritual.opportunities[0].opportunity_id);
    const spiritualSigned = await shell.signupOpportunity(spiritual.opportunities[0].opportunity_id);
    assert.equal(spiritualSigned.selectedSignup.status, 'REQUESTED');
    assert.equal(spiritualSigned.selectedSignup.served, false);
    const confirmedSignup = await shell.confirmSignup(spiritualSigned.selectedSignup.signup_id);
    assert.equal(confirmedSignup.selectedSignup.status, 'CONFIRMED');
    assert.equal(confirmedSignup.selectedSignup.served, false);
    assert.equal(confirmedSignup.selectedSignup.human_confirmed, true);
    assert.equal(confirmedSignup.dispatch, false);
    shell.setWorkCategory('CORPORAL');
    const opportunities = await shell.openOpportunities();
    assert.equal(opportunities.phase, 'success');
    const openedOpportunity = await shell.openOpportunity(opportunities.opportunities[0].opportunity_id);
    assert.equal(openedOpportunity.route, 'opportunity');
    assert.equal(openedOpportunity.selectedOpportunity.opportunity_id, opportunities.opportunities[0].opportunity_id);
    assert.equal(openedOpportunity.dispatch, false);
    assert.equal(openedOpportunity.selectedOpportunity.volunteer_subjects_exposed, false);
    assert.equal(openedOpportunity.selectedOpportunity.accommodation_notes_exposed, false);
    assert.equal(openedOpportunity.selectedOpportunity.live_payment_executed, false);
    assert.equal(openedOpportunity.selectedOpportunity.summary, 'Local fixture. Volunteer signup is requested, not dispatched.');
    assert.equal(openedOpportunity.selectedOpportunity.capacity, 10);
    assert.equal(openedOpportunity.selectedOpportunity.seats_remaining, 10);
    assert.equal(openedOpportunity.selectedOpportunity.ai_eligibility, false);
    const websiteOpportunities = await shell.refuseWebsiteOpportunities();
    assert.equal(websiteOpportunities.phase, 'error');
    assert.match(websiteOpportunities.error, /0158-0176/);
    const emptyOpportunity = await shell.openOpportunity('');
    assert.equal(emptyOpportunity.route, 'opportunity');
    assert.equal(emptyOpportunity.phase, 'empty');
    assert.match(emptyOpportunity.emptyLabel, /mercy opportunity/i);
    const missingOpportunity = await shell.openOpportunity('missing-opportunity-0001');
    assert.equal(missingOpportunity.phase, 'error');
    await shell.openOpportunity(opportunities.opportunities[0].opportunity_id);
    const signed = await shell.signupOpportunity(opportunities.opportunities[0].opportunity_id);
    assert.equal(signed.phase, 'success');
    assert.equal(signed.route, 'signup');
    assert.match(signed.status, /requested/i);
    assert.equal(signed.dispatch, false);
    assert.equal(signed.selectedSignup.dispatch, false);
    assert.equal(signed.selectedSignup.status, 'REQUESTED');
    assert.ok(signed.selectedSignup.signup_id);
    const reloadedSignup = await shell.openSignup(signed.selectedSignup.signup_id);
    assert.equal(reloadedSignup.route, 'signup');
    assert.equal(reloadedSignup.selectedSignup.signup_id, signed.selectedSignup.signup_id);
    assert.equal(reloadedSignup.selectedSignup.dispatch, false);
    const cancelledSignup = await shell.cancelSignup(signed.selectedSignup.signup_id);
    assert.equal(cancelledSignup.selectedSignup.status, 'CANCELLED');
    assert.equal(cancelledSignup.dispatch, false);
    const emptySignup = await shell.openSignup('');
    assert.equal(emptySignup.route, 'signup');
    assert.equal(emptySignup.phase, 'empty');
    assert.match(emptySignup.emptyLabel, /volunteer signup/i);
    const missingSignup = await shell.openSignup('missing-signup-0001');
    assert.equal(missingSignup.phase, 'error');
    const learn = await shell.openLearn();
    assert.equal(learn.phase, 'success');
    const learnDetail = await shell.openLearnDetail(learn.learn[0].resource_id);
    assert.equal(learnDetail.route, 'learn-detail');
    assert.equal(learnDetail.selectedLearn.resource_id, learn.learn[0].resource_id);
    assert.equal(learnDetail.dispatch, false);
    const emptyLearn = await shell.openLearnDetail('');
    assert.equal(emptyLearn.route, 'learn-detail');
    assert.equal(emptyLearn.phase, 'empty');
    assert.match(emptyLearn.emptyLabel, /published resource/i);
    const missingLearn = await shell.openLearnDetail('missing-learn-0001');
    assert.equal(missingLearn.phase, 'error');
    assert.ok(learn.learn.some((item) => item.public_slug === 'local-sandbox-guide' && item.resource_kind === 'GUIDE'));
    assert.ok(learn.learn.some((item) => item.public_slug === 'local-sandbox-article' && item.resource_kind === 'ARTICLE'));
  } finally {
    api.close();
  }
});

test('MyWorks churches screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC'}; },
    async listChurches() { return pending.promise; }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
  const listed = shell.openChurches();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'churches');
  pending.resolve({items: []});
  const done = await listed;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /church/i);
});

test('MyWorks request-detail screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC'}; },
    async getRequest() { return pending.promise; }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
  const opened = shell.openRequestDetail('request-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'request-detail');
  pending.resolve({request_id: '', dispatch: false, immediate_availability_promised: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /request first/i);
});

test('MyWorks priest-review screen denies synthetic authority before loading protected data', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let privateCalls = 0;
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC'}; },
    async getRequest() {
      privateCalls += 1;
      return {request_id: 'request-aaaaaaaa'};
    }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
  const done = await shell.openPriestReview('request-aaaaaaaa');
  assert.equal(done.phase, 'denied');
  assert.equal(done.route, 'access-revoked');
  assert.equal(done.selectedRequest, null);
  assert.equal(privateCalls, 0);
});

test('MyWorks profile screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC'}; },
    async getProfile() { return pending.promise; }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
  const opened = shell.openProfile('myw-prof-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'profile');
  pending.resolve({profile_id: '', dispatch: false, storefront_inferred: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /lay profile first/i);
});

test('MyWorks profile reload shows loading then error on dispatch', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  const pending = deferred();
  const client = {
    async createProfile() {
      return {display_name: 'Pat', privacy_level: 'PRIVATE', dispatch: false, storefront_inferred: false};
    },
    async me() {
      return {profile_id: 'myw-prof-aaaaaaaa', privacy_level: 'PRIVATE', dispatch: false, storefront_inferred: false};
    },
    async getProfile() { return pending.promise; }
  };
  const shell = createMyWorksShell({session, client});
  shell.setDisplayName('Pat');
  const signed = await shell.signIn();
  assert.equal(signed.route, 'home');
  const opened = shell.refreshProfile();
  assert.equal(shell.getView().phase, 'loading');
  pending.resolve({
    profile_id: 'myw-prof-aaaaaaaa',
    dispatch: true,
    storefront_inferred: false,
    privacy_level: 'PRIVATE'
  });
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch/i);
});

test('MyWorks profile reload refuses a different profile', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createProfile() {
        return {
          profile_id: 'myw-prof-aaaaaaaa',
          display_name: 'Pat',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          content_version: 1,
          dispatch: false,
          storefront_inferred: false
        };
      },
      async getProfile() {
        reads += 1;
        return {
          profile_id: 'myw-prof-other',
          display_name: 'Pat',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          content_version: 1,
          dispatch: false,
          storefront_inferred: false
        };
      }
    }
  });
  shell.setDisplayName('Pat');
  const signed = shell.signIn();
  assert.equal(shell.getView().phase, 'loading');
  const done = await signed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch/i);
  assert.equal(reads, 1);
});

test('MyWorks profile reload refuses a different account', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createProfile() {
        return {
          profile_id: 'myw-prof-aaaaaaaa',
          account_subject: 'member-aaaaaaaa',
          display_name: 'Pat',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          content_version: 1,
          dispatch: false,
          storefront_inferred: false
        };
      },
      async getProfile() {
        reads += 1;
        return {
          profile_id: 'myw-prof-aaaaaaaa',
          account_subject: 'member-bbbbbbbb',
          display_name: 'Pat',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          content_version: 1,
          dispatch: false,
          storefront_inferred: false
        };
      }
    }
  });
  shell.setDisplayName('Pat');
  const signed = shell.signIn();
  assert.equal(shell.getView().phase, 'loading');
  const done = await signed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch/i);
  assert.equal(reads, 1);
});

test('MyWorks profile reload keeps the profile when the account is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  const shell = createMyWorksShell({
    session,
    client: {
      async createProfile() {
        return {
          profile_id: 'myw-prof-aaaaaaaa',
          account_subject: 'member-aaaaaaaa',
          display_name: 'Pat',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          content_version: 1,
          dispatch: false,
          storefront_inferred: false
        };
      },
      async getProfile() {
        return {
          profile_id: 'myw-prof-aaaaaaaa',
          display_name: 'Pat',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          content_version: 1,
          dispatch: false,
          storefront_inferred: false
        };
      }
    }
  });
  shell.setDisplayName('Pat');
  const done = await shell.signIn();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Personal workspace selected/i);
});

test('MyWorks profile create refuses a later content version', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createProfile() {
        return {
          profile_id: 'myw-prof-aaaaaaaa',
          display_name: 'Pat',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          content_version: 2,
          dispatch: false,
          storefront_inferred: false
        };
      },
      async getProfile() {
        reads += 1;
        return {profile_id: 'myw-prof-aaaaaaaa', display_name: 'Pat', status: 'ACTIVE', content_version: 1, privacy_level: 'PRIVATE', dispatch: false};
      }
    }
  });
  shell.setDisplayName('Pat');
  const signed = shell.signIn();
  assert.equal(shell.getView().phase, 'loading');
  const done = await signed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch/i);
  assert.equal(reads, 0);
});

test('MyWorks profile reload refuses a later content version', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createProfile() {
        return {
          profile_id: 'myw-prof-aaaaaaaa',
          display_name: 'Pat',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          content_version: 1,
          dispatch: false,
          storefront_inferred: false
        };
      },
      async getProfile() {
        reads += 1;
        return {
          profile_id: 'myw-prof-aaaaaaaa',
          display_name: 'Pat',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          content_version: 3,
          dispatch: false,
          storefront_inferred: false
        };
      }
    }
  });
  shell.setDisplayName('Pat');
  const signed = shell.signIn();
  assert.equal(shell.getView().phase, 'loading');
  const done = await signed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch/i);
  assert.equal(reads, 1);
});

test('MyWorks profile create refuses a different display name', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createProfile() {
        return {
          profile_id: 'myw-prof-aaaaaaaa',
          display_name: 'Someone else',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          dispatch: false,
          storefront_inferred: false
        };
      },
      async getProfile() {
        reads += 1;
        return {profile_id: 'myw-prof-aaaaaaaa', display_name: 'Pat', status: 'ACTIVE', faith_scope: 'CATHOLIC', privacy_level: 'PRIVATE', dispatch: false};
      }
    }
  });
  shell.setDisplayName('Pat');
  const signed = shell.signIn();
  assert.equal(shell.getView().phase, 'loading');
  const done = await signed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch/i);
  assert.equal(reads, 0);
});

test('MyWorks profile reload refuses a different display name', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createProfile() {
        return {
          profile_id: 'myw-prof-aaaaaaaa',
          display_name: 'Pat',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          dispatch: false,
          storefront_inferred: false
        };
      },
      async getProfile() {
        reads += 1;
        return {
          profile_id: 'myw-prof-aaaaaaaa',
          display_name: 'Someone else',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          dispatch: false,
          storefront_inferred: false
        };
      }
    }
  });
  shell.setDisplayName('Pat');
  const signed = shell.signIn();
  assert.equal(shell.getView().phase, 'loading');
  const done = await signed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch/i);
  assert.equal(reads, 1);
});

test('MyWorks profile create refuses a suspended lay profile', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createProfile() {
        return {
          profile_id: 'myw-prof-aaaaaaaa',
          status: 'SUSPENDED',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          dispatch: false,
          storefront_inferred: false
        };
      },
      async getProfile() {
        reads += 1;
        return {profile_id: 'myw-prof-aaaaaaaa', status: 'ACTIVE', faith_scope: 'CATHOLIC', privacy_level: 'PRIVATE', dispatch: false};
      }
    }
  });
  shell.setDisplayName('Pat');
  const signed = shell.signIn();
  assert.equal(shell.getView().phase, 'loading');
  const done = await signed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch/i);
  assert.equal(reads, 0);
});

test('MyWorks profile reload refuses a non-Catholic scope', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createProfile() {
        return {
          profile_id: 'myw-prof-aaaaaaaa',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          dispatch: false,
          storefront_inferred: false
        };
      },
      async getProfile() {
        reads += 1;
        return {
          profile_id: 'myw-prof-aaaaaaaa',
          status: 'ACTIVE',
          faith_scope: 'OTHER',
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          dispatch: false,
          storefront_inferred: false
        };
      }
    }
  });
  shell.setDisplayName('Pat');
  const signed = shell.signIn();
  assert.equal(shell.getView().phase, 'loading');
  const done = await signed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch/i);
  assert.equal(reads, 1);
});

test('MyWorks profile create shows loading then error on dispatch', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  const pending = deferred();
  const client = {
    async createProfile() {
      return {
        profile_id: 'myw-prof-aaaaaaaa',
        display_name: 'Pat',
        faith_scope: 'CATHOLIC',
        privacy_level: 'PRIVATE',
        dispatch: false,
        storefront_inferred: false
      };
    },
    async getProfile() { return pending.promise; }
  };
  const shell = createMyWorksShell({session, client});
  shell.setDisplayName('Pat');
  const opened = shell.signIn();
  assert.equal(shell.getView().phase, 'loading');
  pending.resolve({
    profile_id: 'myw-prof-aaaaaaaa',
    dispatch: true,
    storefront_inferred: false,
    privacy_level: 'PRIVATE'
  });
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch/i);
});

test('MyWorks church screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC'}; },
    async getChurch() { return pending.promise; }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
  const opened = shell.openChurch('local-sandbox-church');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'church');
  pending.resolve({public_slug: '', church_id: '', dispatch: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /church first/i);
});

test('MyWorks expired session returns to sign-in', async () => {
  let now = 1_000;
  const session = createLocalSession({
    appId: 'myworks',
    storage: memoryStorage(),
    now: () => now,
    ttlMs: 1_000
  });
  session.signIn({displayName: 'Pat'});
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC', privacy_level: 'PRIVATE', dispatch: false}; },
    async getIntention() { throw new Error('Worker should not run after expiry'); }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
  now = 3_000;
  const expired = await shell.openIntention('intention-aaaaaaaa');
  assert.equal(expired.route, 'sign-in');
  assert.match(expired.error, /expired/i);
  assert.equal(expired.selectedIntention, null);
  assert.equal(expired.displayName, '');
});

test('MyWorks events list published parish activities', async () => {
  const {api, shell} = await live();
  try {
    shell.setDisplayName('Pat');
    await shell.signIn();
    const listed = await shell.openEvents();
    assert.equal(listed.route, 'events');
    assert.equal(listed.phase, 'success');
    assert.ok(listed.events.length >= 1);
    assert.equal(listed.dispatch, false);
    const dated = listed.events.find((item) => item.event_date);
    assert.equal(dated.event_date, '2026-12-20');
    assert.equal(dated.start_minute, 600);
    const opened = await shell.openEvent(dated.event_id);
    assert.equal(opened.selectedEvent.event_date, '2026-12-20');
    assert.equal(opened.selectedEvent.start_minute, 600);
    assert.equal(opened.route, 'event');
    assert.equal(opened.selectedEvent.dispatch, false);
    const subscribed = await shell.subscribeEvent(opened.selectedEvent.event_id);
    assert.equal(subscribed.selectedEvent.subscribed, true);
    assert.equal(subscribed.selectedEvent.live_email, false);
    assert.equal(subscribed.dispatch, false);
    const listedSubscribed = await shell.openEvents();
    assert.equal(listedSubscribed.events.find((item) => item.event_id === opened.selectedEvent.event_id).subscribed, true);
    assert.equal(listedSubscribed.dispatch, false);
    const unsubscribed = await shell.unsubscribeEvent(opened.selectedEvent.event_id);
    assert.equal(unsubscribed.selectedEvent.subscribed, false);
    assert.equal(unsubscribed.selectedEvent.live_email, false);
    assert.equal(unsubscribed.dispatch, false);
    const empty = await shell.openEvent('');
    assert.equal(empty.phase, 'empty');
    const settings = await shell.openSettings();
    assert.equal(settings.route, 'settings');
    assert.equal(settings.settings.preferred_language, 'en');
    assert.equal(settings.settings.privacy_level, 'PRIVATE');
    assert.equal(settings.settings.hebrew_yiddish_approved, false);
    assert.equal(settings.settings.clergy_profile_inferred, false);
    assert.equal(settings.settings.shopping_grant, false);
    const clergyRefused = await shell.refuseClergyProfile();
    assert.equal(clergyRefused.phase, 'error');
    assert.match(clergyRefused.error, /separate grant/i);
    const admin = await shell.openMyworksAdmin();
    assert.equal(admin.route, 'admin-myworks');
    assert.equal(admin.phase, 'empty');
    assert.equal(admin.adminMyworks.module_admin_grant, false);
    assert.equal(admin.adminMyworks.dispatch, false);
    assert.equal(admin.adminMyworks.live_email, false);
    const refusedAdmin = await shell.refuseMyworksAdmin();
    assert.equal(refusedAdmin.phase, 'error');
    assert.match(refusedAdmin.error, /separate grant/i);
    const savedSettings = await shell.saveSettings();
    assert.equal(savedSettings.settings.preferred_language, 'en');
    assert.equal(savedSettings.settings.privacy_level, 'PRIVATE');
    assert.equal(savedSettings.settings.large_text, true);
    assert.equal(savedSettings.settings.high_contrast, true);
    assert.equal(savedSettings.settings.reduce_motion, true);
    assert.equal(savedSettings.settings.pwa_installed, false);
    assert.equal(savedSettings.settings.live_email, false);
    assert.equal(savedSettings.dispatch, false);
    const donate = await shell.openDonate();
    assert.equal(donate.route, 'donate');
    const charity = await shell.submitCharityIntent();
    assert.equal(charity.route, 'donation');
    assert.equal(charity.selectedCharity.charged, false);
    assert.equal(charity.selectedCharity.charity_handoff, true);
    assert.equal(charity.selectedCharity.amount_cents, 100);
    assert.equal(charity.selectedCharity.currency_code, 'USD');
    const listedCharity = await shell.openDonate();
    const savedCharity = listedCharity.charityIntents.find((item) => item.charity_id === charity.selectedCharity.charity_id);
    assert.equal(savedCharity.amount_cents, 100);
    assert.equal(savedCharity.currency_code, 'USD');
    const reloadedCharity = await shell.openCharityIntent(charity.selectedCharity.charity_id);
    assert.equal(reloadedCharity.selectedCharity.charity_id, charity.selectedCharity.charity_id);
    const emptyCharity = await shell.openCharityIntent('');
    assert.equal(emptyCharity.phase, 'empty');
    await shell.openLearn();
    shell.setQuestionText('What is a corporal work of mercy?');
    const question = await shell.submitQuestion();
    assert.equal(question.route, 'question');
    assert.equal(question.selectedQuestion.autonomous_answer, false);
    assert.equal(question.selectedQuestion.human_review, true);
    assert.equal(question.selectedQuestion.safety_review, true);
    assert.equal(question.selectedQuestion.review_state, 'SUBMITTED');
    assert.equal(question.selectedQuestion.delivered, false);
    assert.equal(question.selectedQuestion.privacy_scope, 'PARISH_MODERATED');
    const reviewed = await shell.reviewQuestion(question.selectedQuestion.question_id);
    assert.equal(reviewed.selectedQuestion.review_state, 'DELIVERED');
    assert.equal(reviewed.selectedQuestion.delivered, true);
    assert.equal(reviewed.selectedQuestion.autonomous_answer, false);
    const reloadedQuestion = await shell.openQuestion(question.selectedQuestion.question_id);
    assert.equal(reloadedQuestion.selectedQuestion.question_id, question.selectedQuestion.question_id);
    const emptyQuestion = await shell.openQuestion('');
    assert.equal(emptyQuestion.phase, 'empty');
    const learnAgain = await shell.openLearn();
    assert.ok(learnAgain.questions.some((item) => item.question_id === question.selectedQuestion.question_id));
    const interviews = await shell.openInterviews();
    assert.equal(interviews.route, 'interviews');
    const drafted = await shell.submitInterview();
    assert.equal(drafted.route, 'interview');
    assert.equal(drafted.selectedInterview.draft, true);
    assert.equal(drafted.selectedInterview.published, false);
    assert.equal(drafted.selectedInterview.consent_recorded, true);
    assert.equal(drafted.selectedInterview.dispatch, false);
    const reloadedInterview = await shell.openInterview(drafted.selectedInterview.interview_id);
    assert.equal(reloadedInterview.selectedInterview.interview_id, drafted.selectedInterview.interview_id);
    const emptyInterview = await shell.openInterview('');
    assert.equal(emptyInterview.phase, 'empty');
  } finally {
    api.close();
  }
});

test('MyWorks opportunity screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC', privacy_level: 'PRIVATE', dispatch: false}; },
    async getOpportunity() { return pending.promise; }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
  const opened = shell.openOpportunity('opportunity-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'opportunity');
  pending.resolve({opportunity_id: '', dispatch: false, volunteer_subjects_exposed: false, live_payment_executed: false, ai_eligibility: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /mercy opportunity first/i);
});

test('MyWorks artisan overlay is empty and refuses 0174 paths', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC', privacy_level: 'PRIVATE', dispatch: false}; },
    async inspectArtisanSelling() { return pending.promise; },
    async inspectFamilyMedia() {
      return {items: [], file_bytes_stored: 0, live_storage: false, live_email: false, live_push_sent: false, listing_status_public: false};
    },
    async inspectCartControls() {
      return {items: [], merge_performed: false, hebrew_goods_invented: false, live_payment_executed: false, reserved_units: 0};
    },
    async inspectWebsiteOrders() {
      return {items: [], live_email: false, live_refund: false, tracking_invented: false, confirmation_sent: false};
    },
    async inspectTechnologyOfferings() {
      return {items: [], native_apps_listed: false, hebrew_goods_invented: false, live_payment_executed: false};
    },
    async inspectArtisanRecognition() {
      return {items: [], ranking_public: false, live_email: false, hebrew_goods_invented: false};
    },
    async inspectArtisanPortfolio() {
      return {items: [], file_uploaded: false, live_storage: false, object_key_exposed: false, hebrew_goods_invented: false};
    },
    async inspectPrivacyHealth() {
      return {items: [], marketing_on: false, skip_selector: false, religious_profiling: false, live_email: false, live_deploy: false, live_payment_executed: false, live_wcag_claimed: false};
    },
    async refuseArtisanIndependent() { throw new Error('Native apps refuse website Worker paths from 0158-0176.'); },
    async refuseArtisanCatalog() { throw new Error('Native apps refuse website Worker paths from 0158-0176.'); },
    async refuseArtisanRecognition() { throw new Error('Native apps refuse website Worker paths from 0158-0176.'); },
    async refuseArtisanPortfolio() { throw new Error('Native apps refuse website Worker paths from 0158-0176.'); },
    async refuseAdminArtisanRecognitions() { throw new Error('Native apps refuse website Worker paths from 0158-0176.'); },
    async refuseAdminArtisanPortfolioItems() { throw new Error('Native apps refuse website Worker paths from 0158-0176.'); },
    async refuseAdminArtisanPrivacyIncidents() { throw new Error('Native apps refuse website Worker paths from 0158-0176.'); },
    async refuseOpsHealthRollback() { throw new Error('Native apps refuse website Worker paths from 0158-0176.'); }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
  const opened = shell.openArtisanSelling();
  assert.equal(shell.getView().phase, 'loading');
  pending.resolve({items: [], classification: 'INDEPENDENT', employment_mixed: false, classification_changed: false, live_payment_executed: false});
  const artisan = await opened;
  assert.equal(artisan.route, 'artisan-selling');
  assert.equal(artisan.phase, 'empty');
  assert.match(artisan.emptyLabel, /Independent artisan selling is not on this native app/);
  const family = await shell.openFamilyMedia();
  assert.equal(family.phase, 'empty');
  const cart = await shell.openCartControls();
  assert.equal(cart.phase, 'empty');
  const orders = await shell.openWebsiteOrders();
  assert.equal(orders.phase, 'empty');
  const tech = await shell.openTechnologyOfferings();
  assert.equal(tech.phase, 'empty');
  const recognition = await shell.openArtisanRecognition();
  assert.equal(recognition.phase, 'empty');
  const portfolio = await shell.openArtisanPortfolio();
  assert.equal(portfolio.phase, 'empty');
  const privacy = await shell.openPrivacyHealth();
  assert.equal(privacy.phase, 'empty');
  const refused = await shell.refuseArtisanIndependent();
  assert.equal(refused.phase, 'error');
  assert.match(refused.error, /0158-0176/);
  const catalog = await shell.refuseArtisanCatalog();
  assert.equal(catalog.phase, 'error');
  assert.match(catalog.error, /0158-0176/);
  const refuseRecognition = await shell.refuseArtisanRecognition();
  assert.equal(refuseRecognition.phase, 'error');
  assert.match(refuseRecognition.error, /0158-0176/);
  const refusePortfolio = await shell.refuseArtisanPortfolio();
  assert.equal(refusePortfolio.phase, 'error');
  assert.match(refusePortfolio.error, /0158-0176/);
  const refuseRollback = await shell.refuseOpsHealthRollback();
  assert.equal(refuseRollback.phase, 'error');
  assert.match(refuseRollback.error, /0158-0176/);
  const refuseAdminRecognition = await shell.refuseAdminArtisanRecognitions();
  assert.equal(refuseAdminRecognition.phase, 'error');
  assert.match(refuseAdminRecognition.error, /0158-0176/);
  const refuseAdminPortfolio = await shell.refuseAdminArtisanPortfolioItems();
  assert.equal(refuseAdminPortfolio.phase, 'error');
  assert.match(refuseAdminPortfolio.error, /0158-0176/);
  const refusePrivacyIncidents = await shell.refuseAdminArtisanPrivacyIncidents();
  assert.equal(refusePrivacyIncidents.phase, 'error');
  assert.match(refusePrivacyIncidents.error, /0158-0176/);
});

test('MyWorks intention screen refuses public privacy', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC', privacy_level: 'PRIVATE', dispatch: false}; },
    async getIntention() {
      return {intention_id: 'intention-aaaaaaaa', privacy_scope: 'PUBLIC', dispatch: false};
    }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
  const refused = await shell.openIntention('intention-aaaaaaaa');
  assert.equal(refused.phase, 'error');
  assert.match(refused.error, /public prayer intention/i);
});

test('MyWorks testimonies screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC', privacy_level: 'PRIVATE', dispatch: false}; },
    async searchTestimonies() { return pending.promise; }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
  const opened = shell.openTestimonies();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'testimonies');
  pending.resolve({items: []});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /published testimony/i);
});

test('MyWorks requests screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC', privacy_level: 'PRIVATE', dispatch: false}; },
    async listRequests() { return pending.promise; }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
  const opened = shell.openMyRequests();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'requests');
  pending.resolve({items: []});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /pastoral request/i);
});

test('MyWorks intentions screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC', privacy_level: 'PRIVATE', dispatch: false}; },
    async listIntentions() { return pending.promise; }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
  const opened = shell.openIntentions();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'intentions');
  pending.resolve({items: []});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /private prayer intention/i);
});

test('MyWorks opportunities screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC', privacy_level: 'PRIVATE', dispatch: false}; },
    async listOpportunities() { return pending.promise; }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
  const opened = shell.openOpportunities();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'opportunities');
  pending.resolve({items: []});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /open mercy opportunity/i);
});

test('MyWorks signup screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC', privacy_level: 'PRIVATE', dispatch: false}; },
    async getSignup() { return pending.promise; }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
  const opened = shell.openSignup('signup-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'signup');
  pending.resolve({signup_id: '', dispatch: false, served: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /volunteer signup first/i);
});

test('MyWorks learn screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC', privacy_level: 'PRIVATE', dispatch: false}; },
    async listLearn() { return pending.promise; },
    async listQuestions() { return {items: []}; }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
  const opened = shell.openLearn();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'learn');
  pending.resolve({items: []});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /published resource/i);
});

test('MyWorks learn-detail screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC', privacy_level: 'PRIVATE', dispatch: false}; },
    async getLearn() { return pending.promise; }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
  const opened = shell.openLearnDetail('learn-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'learn-detail');
  pending.resolve({resource_id: '', dispatch: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /published resource first/i);
});

test('MyWorks testimony screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC', privacy_level: 'PRIVATE', dispatch: false}; },
    async getTestimony() { return pending.promise; }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
  const opened = shell.openTestimony('testimony-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'testimony');
  pending.resolve({testimony_id: '', dispatch: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /published testimony first/i);
});

test('MyWorks events screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC', privacy_level: 'PRIVATE', dispatch: false}; },
    async listEvents() { return pending.promise; }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
  const opened = shell.openEvents();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'events');
  pending.resolve({items: [], dispatch: false, live_email: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /parish activity or ministry/i);
});

test('MyWorks event screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC', privacy_level: 'PRIVATE', dispatch: false}; },
    async getEvent() { return pending.promise; }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
  const opened = shell.openEvent('event-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'event');
  pending.resolve({event_id: '', dispatch: false, live_email: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /parish activity first/i);
});

test('MyWorks admin screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC', privacy_level: 'PRIVATE', dispatch: false}; },
    async getMyworksAdmin() { return pending.promise; }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
  const opened = shell.openMyworksAdmin();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'admin-myworks');
  pending.resolve({verification: [], duty: [], routing: [], review: [], module_admin_grant: false, dispatch: false, live_email: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /separate grant/i);
});

test('MyWorks admin screen shows loading then error on dispatch', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC', privacy_level: 'PRIVATE', dispatch: false}; },
    async getMyworksAdmin() { return pending.promise; }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
  const opened = shell.openMyworksAdmin();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'admin-myworks');
  pending.resolve({verification: [], duty: [], routing: [], review: [], module_admin_grant: false, dispatch: true, live_email: false});
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /module-administrator/i);
});

test('MyWorks refuse admin grant shows loading then error', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC', privacy_level: 'PRIVATE', dispatch: false}; },
    async refuseMyworksAdmin() {
      await pending.promise;
      throw new Error('MyWorks admin requires a separate grant. Verification, duty, and routing stay human.');
    }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
  const opened = shell.refuseMyworksAdmin();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'admin-myworks');
  pending.resolve();
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /separate grant/i);
});

test('MyWorks settings screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC', privacy_level: 'PRIVATE', dispatch: false}; },
    async getSettings() { return pending.promise; }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
  const opened = shell.openSettings();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'settings');
  pending.resolve({dispatch: false, live_email: false, hebrew_yiddish_approved: false, privacy_level: 'PRIVATE'});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /lay profile first/i);
});

test('MyWorks settings save refuses a non-English profile', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async saveSettings() {
        return {
          profile_id: 'profile-aaaaaaaa',
          preferred_language: 'he',
          privacy_level: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          status: 'ACTIVE',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          dispatch: false,
          hebrew_yiddish_approved: false,
          pwa_installed: false,
          clergy_profile_inferred: false,
          shopping_grant: false
        };
      },
      async getSettings() {
        reads += 1;
        return {profile_id: 'profile-aaaaaaaa', preferred_language: 'en', privacy_level: 'PRIVATE', large_text: true, high_contrast: true, reduce_motion: true, dispatch: false, live_email: false};
      }
    }
  });
  const saved = shell.saveSettings();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks settings reload refuses a different profile', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async saveSettings() {
        return {
          profile_id: 'profile-aaaaaaaa',
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          status: 'ACTIVE',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          dispatch: false,
          hebrew_yiddish_approved: false,
          pwa_installed: false,
          clergy_profile_inferred: false,
          shopping_grant: false
        };
      },
      async getSettings() {
        reads += 1;
        return {
          profile_id: 'profile-other',
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          status: 'ACTIVE',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          dispatch: false,
          hebrew_yiddish_approved: false,
          pwa_installed: false,
          clergy_profile_inferred: false,
          shopping_grant: false
        };
      }
    }
  });
  const saved = shell.saveSettings();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks settings reload refuses a different account', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async saveSettings() {
        return {
          profile_id: 'profile-aaaaaaaa',
          account_subject: 'member-aaaaaaaa',
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          status: 'ACTIVE',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          dispatch: false,
          hebrew_yiddish_approved: false,
          pwa_installed: false,
          clergy_profile_inferred: false,
          shopping_grant: false
        };
      },
      async getSettings() {
        reads += 1;
        return {
          profile_id: 'profile-aaaaaaaa',
          account_subject: 'member-other',
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          status: 'ACTIVE',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          dispatch: false,
          hebrew_yiddish_approved: false,
          pwa_installed: false,
          clergy_profile_inferred: false,
          shopping_grant: false
        };
      }
    }
  });
  const saved = shell.saveSettings();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks settings reload keeps the profile when the account is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const shell = createMyWorksShell({
    session,
    client: {
      async saveSettings() {
        return {
          profile_id: 'profile-aaaaaaaa',
          account_subject: 'member-aaaaaaaa',
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          status: 'ACTIVE',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          dispatch: false,
          hebrew_yiddish_approved: false,
          pwa_installed: false,
          clergy_profile_inferred: false,
          shopping_grant: false
        };
      },
      async getSettings() {
        return {
          profile_id: 'profile-aaaaaaaa',
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          status: 'ACTIVE',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          dispatch: false,
          hebrew_yiddish_approved: false,
          pwa_installed: false,
          clergy_profile_inferred: false,
          shopping_grant: false
        };
      }
    }
  });
  const done = await shell.saveSettings();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Profile stays PRIVATE/i);
});

test('MyWorks settings reload refuses a different display name', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async saveSettings() {
        return {
          profile_id: 'profile-aaaaaaaa',
          account_subject: 'member-aaaaaaaa',
          display_name: 'Pat Lay',
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          status: 'ACTIVE',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          dispatch: false,
          hebrew_yiddish_approved: false,
          pwa_installed: false,
          clergy_profile_inferred: false,
          shopping_grant: false
        };
      },
      async getSettings() {
        reads += 1;
        return {
          profile_id: 'profile-aaaaaaaa',
          account_subject: 'member-aaaaaaaa',
          display_name: 'Other Lay',
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          status: 'ACTIVE',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          dispatch: false,
          hebrew_yiddish_approved: false,
          pwa_installed: false,
          clergy_profile_inferred: false,
          shopping_grant: false
        };
      }
    }
  });
  const saved = shell.saveSettings();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks settings reload keeps the profile when the display name is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const shell = createMyWorksShell({
    session,
    client: {
      async saveSettings() {
        return {
          profile_id: 'profile-aaaaaaaa',
          account_subject: 'member-aaaaaaaa',
          display_name: 'Pat Lay',
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          status: 'ACTIVE',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          dispatch: false,
          hebrew_yiddish_approved: false,
          pwa_installed: false,
          clergy_profile_inferred: false,
          shopping_grant: false
        };
      },
      async getSettings() {
        return {
          profile_id: 'profile-aaaaaaaa',
          account_subject: 'member-aaaaaaaa',
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          status: 'ACTIVE',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          dispatch: false,
          hebrew_yiddish_approved: false,
          pwa_installed: false,
          clergy_profile_inferred: false,
          shopping_grant: false
        };
      }
    }
  });
  const done = await shell.saveSettings();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Profile stays PRIVATE/i);
});

test('MyWorks settings reload refuses a different content version', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async saveSettings() {
        return {
          profile_id: 'profile-aaaaaaaa',
          display_name: 'Pat Lay',
          content_version: 2,
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          status: 'ACTIVE',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          dispatch: false,
          hebrew_yiddish_approved: false,
          pwa_installed: false,
          clergy_profile_inferred: false,
          shopping_grant: false
        };
      },
      async getSettings() {
        reads += 1;
        return {
          profile_id: 'profile-aaaaaaaa',
          display_name: 'Pat Lay',
          content_version: 0,
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          status: 'ACTIVE',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          dispatch: false,
          hebrew_yiddish_approved: false,
          pwa_installed: false,
          clergy_profile_inferred: false,
          shopping_grant: false
        };
      }
    }
  });
  const saved = shell.saveSettings();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks settings reload refuses a content version marked zero', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async saveSettings() {
        return {
          profile_id: 'profile-aaaaaaaa',
          display_name: 'Pat Lay',
          content_version: 0,
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          status: 'ACTIVE',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          dispatch: false,
          hebrew_yiddish_approved: false,
          pwa_installed: false,
          clergy_profile_inferred: false,
          shopping_grant: false
        };
      },
      async getSettings() {
        reads += 1;
        return {
          profile_id: 'profile-aaaaaaaa',
          display_name: 'Pat Lay',
          content_version: 1,
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          status: 'ACTIVE',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          dispatch: false,
          hebrew_yiddish_approved: false,
          pwa_installed: false,
          clergy_profile_inferred: false,
          shopping_grant: false
        };
      }
    }
  });
  const saved = shell.saveSettings();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks settings reload keeps the profile when the content version is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const shell = createMyWorksShell({
    session,
    client: {
      async saveSettings() {
        return {
          profile_id: 'profile-aaaaaaaa',
          display_name: 'Pat Lay',
          content_version: 1,
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          status: 'ACTIVE',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          dispatch: false,
          hebrew_yiddish_approved: false,
          pwa_installed: false,
          clergy_profile_inferred: false,
          shopping_grant: false
        };
      },
      async getSettings() {
        return {
          profile_id: 'profile-aaaaaaaa',
          display_name: 'Pat Lay',
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          status: 'ACTIVE',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          dispatch: false,
          hebrew_yiddish_approved: false,
          pwa_installed: false,
          clergy_profile_inferred: false,
          shopping_grant: false
        };
      }
    }
  });
  const done = await shell.saveSettings();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Profile stays PRIVATE/i);
});

test('MyWorks settings reload refuses a different created time', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async saveSettings() {
        return {
          profile_id: 'profile-aaaaaaaa',
          display_name: 'Pat Lay',
          content_version: 1,
          created_at: 1700000000000,
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          status: 'ACTIVE',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          dispatch: false,
          hebrew_yiddish_approved: false,
          pwa_installed: false,
          clergy_profile_inferred: false,
          shopping_grant: false
        };
      },
      async getSettings() {
        reads += 1;
        return {
          profile_id: 'profile-aaaaaaaa',
          display_name: 'Pat Lay',
          content_version: 1,
          created_at: 0,
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          status: 'ACTIVE',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          dispatch: false,
          hebrew_yiddish_approved: false,
          pwa_installed: false,
          clergy_profile_inferred: false,
          shopping_grant: false
        };
      }
    }
  });
  const saved = shell.saveSettings();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks settings reload refuses a created time marked zero', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async saveSettings() {
        return {
          profile_id: 'profile-aaaaaaaa',
          display_name: 'Pat Lay',
          content_version: 1,
          created_at: 0,
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          status: 'ACTIVE',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          dispatch: false,
          hebrew_yiddish_approved: false,
          pwa_installed: false,
          clergy_profile_inferred: false,
          shopping_grant: false
        };
      },
      async getSettings() {
        reads += 1;
        return {
          profile_id: 'profile-aaaaaaaa',
          display_name: 'Pat Lay',
          content_version: 1,
          created_at: 1700000000000,
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          status: 'ACTIVE',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          dispatch: false,
          hebrew_yiddish_approved: false,
          pwa_installed: false,
          clergy_profile_inferred: false,
          shopping_grant: false
        };
      }
    }
  });
  const saved = shell.saveSettings();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks settings reload keeps the profile when the created time is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const shell = createMyWorksShell({
    session,
    client: {
      async saveSettings() {
        return {
          profile_id: 'profile-aaaaaaaa',
          display_name: 'Pat Lay',
          content_version: 1,
          created_at: 1700000000000,
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          status: 'ACTIVE',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          dispatch: false,
          hebrew_yiddish_approved: false,
          pwa_installed: false,
          clergy_profile_inferred: false,
          shopping_grant: false
        };
      },
      async getSettings() {
        return {
          profile_id: 'profile-aaaaaaaa',
          display_name: 'Pat Lay',
          content_version: 1,
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          status: 'ACTIVE',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          dispatch: false,
          hebrew_yiddish_approved: false,
          pwa_installed: false,
          clergy_profile_inferred: false,
          shopping_grant: false
        };
      }
    }
  });
  const done = await shell.saveSettings();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Profile stays PRIVATE/i);
});

test('MyWorks settings reload refuses a different updated time', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async saveSettings() {
        return {
          profile_id: 'profile-aaaaaaaa',
          display_name: 'Pat Lay',
          content_version: 1,
          created_at: 1700000000000,
          updated_at: 1700000001000,
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          status: 'ACTIVE',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          dispatch: false,
          hebrew_yiddish_approved: false,
          pwa_installed: false,
          clergy_profile_inferred: false,
          shopping_grant: false
        };
      },
      async getSettings() {
        reads += 1;
        return {
          profile_id: 'profile-aaaaaaaa',
          display_name: 'Pat Lay',
          content_version: 1,
          created_at: 1700000000000,
          updated_at: 0,
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          status: 'ACTIVE',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          dispatch: false,
          hebrew_yiddish_approved: false,
          pwa_installed: false,
          clergy_profile_inferred: false,
          shopping_grant: false
        };
      }
    }
  });
  const saved = shell.saveSettings();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks settings reload refuses an updated time marked zero', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async saveSettings() {
        return {
          profile_id: 'profile-aaaaaaaa',
          display_name: 'Pat Lay',
          content_version: 1,
          created_at: 1700000000000,
          updated_at: 0,
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          status: 'ACTIVE',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          dispatch: false,
          hebrew_yiddish_approved: false,
          pwa_installed: false,
          clergy_profile_inferred: false,
          shopping_grant: false
        };
      },
      async getSettings() {
        reads += 1;
        return {
          profile_id: 'profile-aaaaaaaa',
          display_name: 'Pat Lay',
          content_version: 1,
          created_at: 1700000000000,
          updated_at: 1700000001000,
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          status: 'ACTIVE',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          dispatch: false,
          hebrew_yiddish_approved: false,
          pwa_installed: false,
          clergy_profile_inferred: false,
          shopping_grant: false
        };
      }
    }
  });
  const saved = shell.saveSettings();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks settings reload keeps the profile when the updated time is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const shell = createMyWorksShell({
    session,
    client: {
      async saveSettings() {
        return {
          profile_id: 'profile-aaaaaaaa',
          display_name: 'Pat Lay',
          content_version: 1,
          created_at: 1700000000000,
          updated_at: 1700000001000,
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          status: 'ACTIVE',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          dispatch: false,
          hebrew_yiddish_approved: false,
          pwa_installed: false,
          clergy_profile_inferred: false,
          shopping_grant: false
        };
      },
      async getSettings() {
        return {
          profile_id: 'profile-aaaaaaaa',
          display_name: 'Pat Lay',
          content_version: 1,
          created_at: 1700000000000,
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          status: 'ACTIVE',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          dispatch: false,
          hebrew_yiddish_approved: false,
          pwa_installed: false,
          clergy_profile_inferred: false,
          shopping_grant: false
        };
      }
    }
  });
  const done = await shell.saveSettings();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Profile stays PRIVATE/i);
});

test('MyWorks settings reload refuses a different storefront inference', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async saveSettings() {
        return {
          profile_id: 'profile-aaaaaaaa',
          display_name: 'Pat Lay',
          content_version: 1,
          created_at: 1700000000000,
          updated_at: 1700000001000,
          storefront_inferred: false,
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          status: 'ACTIVE',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          dispatch: false,
          hebrew_yiddish_approved: false,
          pwa_installed: false,
          clergy_profile_inferred: false,
          shopping_grant: false
        };
      },
      async getSettings() {
        reads += 1;
        return {
          profile_id: 'profile-aaaaaaaa',
          display_name: 'Pat Lay',
          content_version: 1,
          created_at: 1700000000000,
          updated_at: 1700000001000,
          storefront_inferred: true,
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          status: 'ACTIVE',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          dispatch: false,
          hebrew_yiddish_approved: false,
          pwa_installed: false,
          clergy_profile_inferred: false,
          shopping_grant: false
        };
      }
    }
  });
  const saved = shell.saveSettings();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks settings reload refuses a storefront inference marked false', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async saveSettings() {
        return {
          profile_id: 'profile-aaaaaaaa',
          display_name: 'Pat Lay',
          content_version: 1,
          created_at: 1700000000000,
          updated_at: 1700000001000,
          storefront_inferred: true,
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          status: 'ACTIVE',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          dispatch: false,
          hebrew_yiddish_approved: false,
          pwa_installed: false,
          clergy_profile_inferred: false,
          shopping_grant: false
        };
      },
      async getSettings() {
        reads += 1;
        return {
          profile_id: 'profile-aaaaaaaa',
          display_name: 'Pat Lay',
          content_version: 1,
          created_at: 1700000000000,
          updated_at: 1700000001000,
          storefront_inferred: false,
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          status: 'ACTIVE',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          dispatch: false,
          hebrew_yiddish_approved: false,
          pwa_installed: false,
          clergy_profile_inferred: false,
          shopping_grant: false
        };
      }
    }
  });
  const saved = shell.saveSettings();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks settings reload keeps the profile when the storefront inference is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const shell = createMyWorksShell({
    session,
    client: {
      async saveSettings() {
        return {
          profile_id: 'profile-aaaaaaaa',
          display_name: 'Pat Lay',
          content_version: 1,
          created_at: 1700000000000,
          updated_at: 1700000001000,
          storefront_inferred: false,
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          status: 'ACTIVE',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          dispatch: false,
          hebrew_yiddish_approved: false,
          pwa_installed: false,
          clergy_profile_inferred: false,
          shopping_grant: false
        };
      },
      async getSettings() {
        return {
          profile_id: 'profile-aaaaaaaa',
          display_name: 'Pat Lay',
          content_version: 1,
          created_at: 1700000000000,
          updated_at: 1700000001000,
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          status: 'ACTIVE',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          dispatch: false,
          hebrew_yiddish_approved: false,
          pwa_installed: false,
          clergy_profile_inferred: false,
          shopping_grant: false
        };
      }
    }
  });
  const done = await shell.saveSettings();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Profile stays PRIVATE/i);
});

test('MyWorks settings reload refuses a dropped large-text choice', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async saveSettings() {
        return {
          profile_id: 'profile-aaaaaaaa',
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          status: 'ACTIVE',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          dispatch: false,
          hebrew_yiddish_approved: false,
          pwa_installed: false,
          clergy_profile_inferred: false,
          shopping_grant: false
        };
      },
      async getSettings() {
        reads += 1;
        return {
          profile_id: 'profile-aaaaaaaa',
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          status: 'ACTIVE',
          large_text: false,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          dispatch: false,
          hebrew_yiddish_approved: false,
          pwa_installed: false,
          clergy_profile_inferred: false,
          shopping_grant: false
        };
      }
    }
  });
  const saved = shell.saveSettings();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks settings save refuses a clergy profile on the reload', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const shell = createMyWorksShell({
    session,
    client: {
      async saveSettings() {
        return {
          profile_id: 'profile-aaaaaaaa',
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          live_email: false,
          dispatch: false,
          hebrew_yiddish_approved: false,
          pwa_installed: false,
          clergy_profile_inferred: false,
          shopping_grant: false
        };
      },
      async getSettings() {
        return {
          profile_id: 'profile-aaaaaaaa',
          preferred_language: 'en',
          privacy_level: 'PRIVATE',
          live_email: false,
          dispatch: false,
          hebrew_yiddish_approved: false,
          pwa_installed: false,
          clergy_profile_inferred: true,
          shopping_grant: false
        };
      }
    }
  });
  const saved = shell.saveSettings();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks settings save shows loading then empty', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC', privacy_level: 'PRIVATE', dispatch: false}; },
    saveSettings() { return pending.promise; },
    async getSettings() {
      return {dispatch: false, live_email: false, hebrew_yiddish_approved: false, privacy_level: 'PRIVATE'};
    }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
  const opened = shell.saveSettings();
  assert.equal(shell.getView().phase, 'loading');
  pending.resolve({dispatch: false, live_email: false, hebrew_yiddish_approved: false, privacy_level: 'PRIVATE'});
  const done = await opened;
  assert.equal(done.route, 'settings');
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /lay profile first/i);
});

test('MyWorks bilingual grant and live WCAG stay refused', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC', privacy_level: 'PRIVATE', dispatch: false}; }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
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

test('MyWorks Catholic-only overlay and local session stub stay fail-closed', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC', privacy_level: 'PRIVATE', dispatch: false}; }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
  const catholic = await shell.openCatholicOnly();
  assert.equal(catholic.route, 'native-catholic');
  assert.equal(catholic.phase, 'empty');
  assert.equal(catholic.nativeUx.catholic.faith_scope, 'CATHOLIC');
  const localSession = await shell.openLocalSession();
  assert.equal(localSession.nativeUx.session.identity_worker, false);
  const jewish = await shell.refuseJewishRoot();
  assert.equal(jewish.phase, 'error');
  assert.match(jewish.error, /Hebrew\/Jewish root/);
  const identity = await shell.refuseWebsiteIdentity();
  assert.equal(identity.phase, 'error');
  assert.match(identity.error, /website identity/);
  const signedOut = shell.signOut();
  assert.equal(signedOut.phase, 'empty');
  assert.equal(signedOut.session, null);
});

test('MyWorks privacy, session timeout, and mixed catalog stay fail-closed', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC', privacy_level: 'PRIVATE', dispatch: false}; }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
  const privacy = await shell.openPrivacyPreference();
  assert.equal(privacy.route, 'native-privacy');
  assert.equal(privacy.phase, 'empty');
  const timeout = await shell.openSessionTimeout();
  assert.equal(timeout.nativeUx.timeout.ttl_hours, 12);
  const catalog = await shell.openCatholicCatalog();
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

test('MyWorks queued notices and keyboard focus stay fail-closed', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC', privacy_level: 'PRIVATE', dispatch: false}; }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
  const notices = await shell.openQueuedNotice();
  assert.equal(notices.phase, 'empty');
  const keyboard = await shell.openKeyboardFocus();
  assert.equal(keyboard.nativeUx.keyboard.live_keyboard_capture, false);
  const push = await shell.refuseLivePush();
  assert.equal(push.phase, 'error');
  assert.match(push.error, /live push/);
  const capture = await shell.refuseLiveKeyboardCapture();
  assert.equal(capture.phase, 'error');
  assert.match(capture.error, /live keyboard capture/);
});

test('MyWorks capture consent, photo bytes, and vault bytes stay fail-closed', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC', privacy_level: 'PRIVATE', dispatch: false}; }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
  const consent = await shell.openCaptureConsent();
  assert.equal(consent.phase, 'empty');
  const photo = await shell.openPhotoBytes();
  assert.equal(photo.nativeUx.photo.photo_bytes, 0);
  const vault = await shell.openVaultBytes();
  assert.equal(vault.nativeUx.vault.live_storage, false);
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

test('MyWorks location, contacts, and clipboard stay fail-closed', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC', privacy_level: 'PRIVATE', dispatch: false}; }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
  const location = await shell.openLocation();
  assert.equal(location.phase, 'empty');
  const contacts = await shell.openContacts();
  assert.equal(contacts.nativeUx.contacts.live_sync, false);
  const clipboard = await shell.openClipboard();
  assert.equal(clipboard.nativeUx.clipboard.clipboard_read, false);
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

test('MyWorks biometric, advertising ID, and background fetch stay fail-closed', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC', privacy_level: 'PRIVATE', dispatch: false}; }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
  const biometric = await shell.openBiometric();
  assert.equal(biometric.phase, 'empty');
  const advertising = await shell.openAdvertisingId();
  assert.equal(advertising.nativeUx.advertising.advertising_id, false);
  const background = await shell.openBackgroundFetch();
  assert.equal(background.nativeUx.background.background_fetch, false);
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

test('MyWorks calendar, SMS, and sensors stay fail-closed', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC', privacy_level: 'PRIVATE', dispatch: false}; }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
  const calendar = await shell.openCalendar();
  assert.equal(calendar.phase, 'empty');
  const sms = await shell.openSms();
  assert.equal(sms.nativeUx.sms.live_message, false);
  const sensors = await shell.openSensors();
  assert.equal(sensors.nativeUx.sensors.sensor_bytes, 0);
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

test('MyWorks NFC, Bluetooth, and nearby devices stay fail-closed', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC', privacy_level: 'PRIVATE', dispatch: false}; }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
  const nfc = await shell.openNfc();
  assert.equal(nfc.phase, 'empty');
  const bluetooth = await shell.openBluetooth();
  assert.equal(bluetooth.nativeUx.bluetooth.bluetooth, false);
  const nearby = await shell.openNearby();
  assert.equal(nearby.nativeUx.nearby.nearby_discovery, false);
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

test('MyWorks screen capture, USB, and Wi-Fi Direct stay fail-closed', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC', privacy_level: 'PRIVATE', dispatch: false}; }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
  const screen = await shell.openScreenCapture();
  assert.equal(screen.phase, 'empty');
  const usb = await shell.openUsb();
  assert.equal(usb.nativeUx.usb.accessory, false);
  const wifi = await shell.openWifi();
  assert.equal(wifi.nativeUx.wifi.wifi_direct, false);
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

test('MyWorks donate screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC', privacy_level: 'PRIVATE', dispatch: false}; },
    async listCharityIntents() { return pending.promise; }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
  const opened = shell.openDonate();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'donate');
  pending.resolve({items: [], charged: false, live_email: false, dispatch: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /uncharged Offertory charity handoff/i);
});

test('MyWorks interviews screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC', privacy_level: 'PRIVATE', dispatch: false}; },
    async listInterviews() { return pending.promise; }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
  const opened = shell.openInterviews();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'interviews');
  pending.resolve({items: [], dispatch: false, live_email: false, published: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /consented interview draft/i);
});

test('MyWorks archives screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC', privacy_level: 'PRIVATE', dispatch: false}; },
    async listArchives() { return pending.promise; }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
  const opened = shell.openArchives();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'archives');
  pending.resolve({items: [], dispatch: false, live_email: false, published: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /consented archive copy/i);
});

test('MyWorks family media overlay shows loading then empty', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC', privacy_level: 'PRIVATE', dispatch: false}; },
    async inspectFamilyMedia() { return pending.promise; }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
  const opened = shell.openFamilyMedia();
  assert.equal(shell.getView().phase, 'loading');
  pending.resolve({items: [], file_bytes_stored: 0, live_storage: false, live_email: false, live_push_sent: false, listing_status_public: false});
  const done = await opened;
  assert.equal(done.route, 'family-media');
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /FamilyTies media is not on this native app/);
});

test('MyWorks cart overlay shows loading then empty', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC', privacy_level: 'PRIVATE', dispatch: false}; },
    async inspectCartControls() { return pending.promise; }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
  const opened = shell.openCartControls();
  assert.equal(shell.getView().phase, 'loading');
  pending.resolve({items: [], merge_performed: false, hebrew_goods_invented: false, live_payment_executed: false, reserved_units: 0});
  const done = await opened;
  assert.equal(done.route, 'cart-controls');
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /Catholic cart and stock controls stay on the website Worker/);
});

test('MyWorks events screen shows loading then error on dispatch', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC', privacy_level: 'PRIVATE', dispatch: false}; },
    async listEvents() { return pending.promise; }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
  const opened = shell.openEvents();
  assert.equal(shell.getView().phase, 'loading');
  pending.resolve({items: [], dispatch: true, live_email: false});
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch/i);
});

test('MyWorks question screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC', privacy_level: 'PRIVATE', dispatch: false}; },
    async getQuestion() { return pending.promise; }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
  const opened = shell.openQuestion('question-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'question');
  pending.resolve({question_id: '', dispatch: false, autonomous_answer: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /theological question first/i);
});

test('MyWorks question save refuses a missing consent', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createQuestion() {
        return {
          question_id: 'question-aaaaaaaa',
          autonomous_answer: false,
          dispatch: false,
          live_email: false,
          human_review: true,
          faith_scope: 'CATHOLIC',
          theological_question: true,
          safety_review: true,
          privacy_scope: 'PARISH_MODERATED',
          moderation_state: 'PENDING_REVIEW',
          review_state: 'SUBMITTED',
          delivered: false,
          consent_recorded: false
        };
      },
      async listQuestions() {
        reads += 1;
        return {autonomous_answer: false, dispatch: false, live_email: false, human_review: true, items: []};
      },
      async getQuestion() {
        reads += 1;
        return {question_id: 'question-aaaaaaaa', autonomous_answer: false, dispatch: false, live_email: false, human_review: true, review_state: 'SUBMITTED'};
      }
    }
  });
  shell.setQuestionText('What does the parish teach?');
  const saved = shell.submitQuestion();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks question list refuses a missing consent', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createQuestion() {
        return {
          question_id: 'question-aaaaaaaa',
          autonomous_answer: false,
          dispatch: false,
          live_email: false,
          human_review: true,
          faith_scope: 'CATHOLIC',
          theological_question: true,
          safety_review: true,
          privacy_scope: 'PARISH_MODERATED',
          moderation_state: 'PENDING_REVIEW',
          review_state: 'SUBMITTED',
          delivered: false,
          consent_recorded: true
        };
      },
      async listQuestions() {
        return {
          autonomous_answer: false,
          dispatch: false,
          live_email: false,
          human_review: true,
          items: [{
            question_id: 'question-aaaaaaaa',
            autonomous_answer: false,
            dispatch: false,
            live_email: false,
            human_review: true,
            faith_scope: 'CATHOLIC',
            theological_question: true,
            safety_review: true,
            privacy_scope: 'PARISH_MODERATED',
            moderation_state: 'PENDING_REVIEW',
            review_state: 'SUBMITTED',
            delivered: false,
            consent_recorded: false
          }]
        };
      },
      async getQuestion() {
        reads += 1;
        return {question_id: 'question-aaaaaaaa', autonomous_answer: false, dispatch: false, live_email: false, human_review: true, review_state: 'SUBMITTED', delivered: false, consent_recorded: true};
      }
    }
  });
  shell.setQuestionText('What does the parish teach?');
  const saved = shell.submitQuestion();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks question reload refuses a different question', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createQuestion() {
        return {
          question_id: 'question-aaaaaaaa',
          intention_id: 'question-aaaaaaaa',
          autonomous_answer: false,
          dispatch: false,
          live_email: false,
          human_review: true,
          faith_scope: 'CATHOLIC',
          theological_question: true,
          safety_review: true,
          privacy_scope: 'PARISH_MODERATED',
          moderation_state: 'PENDING_REVIEW',
          review_state: 'SUBMITTED',
          delivered: false,
          consent_recorded: true
        };
      },
      async listQuestions() {
        return {autonomous_answer: false, dispatch: false, live_email: false, human_review: true, items: []};
      },
      async getQuestion() {
        reads += 1;
        return {
          question_id: 'question-other',
          intention_id: 'question-other',
          autonomous_answer: false,
          dispatch: false,
          live_email: false,
          human_review: true,
          faith_scope: 'CATHOLIC',
          theological_question: true,
          safety_review: true,
          privacy_scope: 'PARISH_MODERATED',
          moderation_state: 'PENDING_REVIEW',
          review_state: 'SUBMITTED',
          delivered: false,
          consent_recorded: true
        };
      }
    }
  });
  shell.setQuestionText('What does the parish teach?');
  const saved = shell.submitQuestion();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks question save refuses a different question text', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createQuestion() {
        return {
          question_id: 'question-aaaaaaaa',
          intention_id: 'question-aaaaaaaa',
          question_text: 'A different question.',
          autonomous_answer: false,
          dispatch: false,
          live_email: false,
          human_review: true,
          faith_scope: 'CATHOLIC',
          theological_question: true,
          safety_review: true,
          privacy_scope: 'PARISH_MODERATED',
          moderation_state: 'PENDING_REVIEW',
          review_state: 'SUBMITTED',
          delivered: false,
          consent_recorded: true
        };
      },
      async listQuestions() {
        reads += 1;
        return {autonomous_answer: false, dispatch: false, live_email: false, human_review: true, items: []};
      },
      async getQuestion() {
        reads += 1;
        return {
          question_id: 'question-aaaaaaaa',
          question_text: 'What does the parish teach?',
          autonomous_answer: false,
          dispatch: false,
          live_email: false,
          human_review: true
        };
      }
    }
  });
  shell.setQuestionText('What does the parish teach?');
  const saved = shell.submitQuestion();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks question list refuses a different created time', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createQuestion() {
        return {
          question_id: 'question-aaaaaaaa',
          question_text: 'What does the parish teach?',
          created_at: 1700000000,
          autonomous_answer: false,
          dispatch: false,
          live_email: false,
          human_review: true,
          faith_scope: 'CATHOLIC',
          theological_question: true,
          safety_review: true,
          privacy_scope: 'PARISH_MODERATED',
          moderation_state: 'PENDING_REVIEW',
          review_state: 'SUBMITTED',
          delivered: false,
          consent_recorded: true
        };
      },
      async listQuestions() {
        return {
          autonomous_answer: false,
          dispatch: false,
          live_email: false,
          human_review: true,
          items: [{
            question_id: 'question-aaaaaaaa',
            question_text: 'What does the parish teach?',
            created_at: 1700000001,
            autonomous_answer: false,
            dispatch: false,
            live_email: false,
            human_review: true,
            faith_scope: 'CATHOLIC',
            theological_question: true,
            safety_review: true,
            privacy_scope: 'PARISH_MODERATED',
            moderation_state: 'PENDING_REVIEW',
            review_state: 'SUBMITTED',
            delivered: false,
            consent_recorded: true
          }]
        };
      },
      async getQuestion() {
        reads += 1;
        return {
          question_id: 'question-aaaaaaaa',
          question_text: 'What does the parish teach?',
          created_at: 1700000000,
          autonomous_answer: false,
          dispatch: false,
          live_email: false,
          human_review: true,
          faith_scope: 'CATHOLIC',
          theological_question: true,
          safety_review: true,
          privacy_scope: 'PARISH_MODERATED',
          moderation_state: 'PENDING_REVIEW',
          review_state: 'SUBMITTED',
          delivered: false,
          consent_recorded: true
        };
      }
    }
  });
  shell.setQuestionText('What does the parish teach?');
  const saved = shell.submitQuestion();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks question list refuses a created time marked zero', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createQuestion() {
        return {
          question_id: 'question-aaaaaaaa',
          question_text: 'What does the parish teach?',
          created_at: 0,
          autonomous_answer: false,
          dispatch: false,
          live_email: false,
          human_review: true,
          faith_scope: 'CATHOLIC',
          theological_question: true,
          safety_review: true,
          privacy_scope: 'PARISH_MODERATED',
          moderation_state: 'PENDING_REVIEW',
          review_state: 'SUBMITTED',
          delivered: false,
          consent_recorded: true
        };
      },
      async listQuestions() {
        return {
          autonomous_answer: false,
          dispatch: false,
          live_email: false,
          human_review: true,
          items: [{
            question_id: 'question-aaaaaaaa',
            question_text: 'What does the parish teach?',
            created_at: 1,
            autonomous_answer: false,
            dispatch: false,
            live_email: false,
            human_review: true,
            faith_scope: 'CATHOLIC',
            theological_question: true,
            safety_review: true,
            privacy_scope: 'PARISH_MODERATED',
            moderation_state: 'PENDING_REVIEW',
            review_state: 'SUBMITTED',
            delivered: false,
            consent_recorded: true
          }]
        };
      },
      async getQuestion() {
        reads += 1;
        return {
          question_id: 'question-aaaaaaaa',
          question_text: 'What does the parish teach?',
          created_at: 0,
          autonomous_answer: false,
          dispatch: false,
          live_email: false,
          human_review: true,
          faith_scope: 'CATHOLIC',
          theological_question: true,
          safety_review: true,
          privacy_scope: 'PARISH_MODERATED',
          moderation_state: 'PENDING_REVIEW',
          review_state: 'SUBMITTED',
          delivered: false,
          consent_recorded: true
        };
      }
    }
  });
  shell.setQuestionText('What does the parish teach?');
  const done = await shell.submitQuestion();
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks question list keeps the question when the created time is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createQuestion() {
        return {
          question_id: 'question-aaaaaaaa',
          question_text: 'What does the parish teach?',
          created_at: 1700000000,
          autonomous_answer: false,
          dispatch: false,
          live_email: false,
          human_review: true,
          faith_scope: 'CATHOLIC',
          theological_question: true,
          safety_review: true,
          privacy_scope: 'PARISH_MODERATED',
          moderation_state: 'PENDING_REVIEW',
          review_state: 'SUBMITTED',
          delivered: false,
          consent_recorded: true
        };
      },
      async listQuestions() {
        return {
          autonomous_answer: false,
          dispatch: false,
          live_email: false,
          human_review: true,
          items: [{
            question_id: 'question-aaaaaaaa',
            question_text: 'What does the parish teach?',
            autonomous_answer: false,
            dispatch: false,
            live_email: false,
            human_review: true,
            faith_scope: 'CATHOLIC',
            theological_question: true,
            safety_review: true,
            privacy_scope: 'PARISH_MODERATED',
            moderation_state: 'PENDING_REVIEW',
            review_state: 'SUBMITTED',
            delivered: false,
            consent_recorded: true
          }]
        };
      },
      async getQuestion() {
        reads += 1;
        return {
          question_id: 'question-aaaaaaaa',
          question_text: 'What does the parish teach?',
          created_at: 1700000000,
          autonomous_answer: false,
          dispatch: false,
          live_email: false,
          human_review: true,
          faith_scope: 'CATHOLIC',
          theological_question: true,
          safety_review: true,
          privacy_scope: 'PARISH_MODERATED',
          moderation_state: 'PENDING_REVIEW',
          review_state: 'SUBMITTED',
          delivered: false,
          consent_recorded: true
        };
      }
    }
  });
  shell.setQuestionText('What does the parish teach?');
  const done = await shell.submitQuestion();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /human review/i);
  assert.equal(reads, 1);
});

test('MyWorks question list refuses a different question text', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createQuestion() {
        return {
          question_id: 'question-aaaaaaaa',
          intention_id: 'question-aaaaaaaa',
          question_text: 'What does the parish teach?',
          autonomous_answer: false,
          dispatch: false,
          live_email: false,
          human_review: true,
          faith_scope: 'CATHOLIC',
          theological_question: true,
          safety_review: true,
          privacy_scope: 'PARISH_MODERATED',
          moderation_state: 'PENDING_REVIEW',
          review_state: 'SUBMITTED',
          delivered: false,
          consent_recorded: true
        };
      },
      async listQuestions() {
        return {
          autonomous_answer: false,
          dispatch: false,
          live_email: false,
          human_review: true,
          items: [{
            question_id: 'question-aaaaaaaa',
            intention_id: 'question-aaaaaaaa',
            question_text: 'A different question.',
            autonomous_answer: false,
            dispatch: false,
            live_email: false,
            human_review: true,
            faith_scope: 'CATHOLIC',
            theological_question: true,
            safety_review: true,
            privacy_scope: 'PARISH_MODERATED',
            moderation_state: 'PENDING_REVIEW',
            review_state: 'SUBMITTED',
            delivered: false,
            consent_recorded: true
          }]
        };
      },
      async getQuestion() {
        reads += 1;
        return {
          question_id: 'question-aaaaaaaa',
          intention_id: 'question-aaaaaaaa',
          question_text: 'What does the parish teach?',
          autonomous_answer: false,
          dispatch: false,
          live_email: false,
          human_review: true,
          faith_scope: 'CATHOLIC',
          theological_question: true,
          safety_review: true,
          privacy_scope: 'PARISH_MODERATED',
          moderation_state: 'PENDING_REVIEW',
          review_state: 'SUBMITTED',
          delivered: false,
          consent_recorded: true
        };
      }
    }
  });
  shell.setQuestionText('What does the parish teach?');
  const saved = shell.submitQuestion();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks question reload refuses a different question text', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createQuestion() {
        return {
          question_id: 'question-aaaaaaaa',
          intention_id: 'question-aaaaaaaa',
          question_text: 'What does the parish teach?',
          autonomous_answer: false,
          dispatch: false,
          live_email: false,
          human_review: true,
          faith_scope: 'CATHOLIC',
          theological_question: true,
          safety_review: true,
          privacy_scope: 'PARISH_MODERATED',
          moderation_state: 'PENDING_REVIEW',
          review_state: 'SUBMITTED',
          delivered: false,
          consent_recorded: true
        };
      },
      async listQuestions() {
        return {autonomous_answer: false, dispatch: false, live_email: false, human_review: true, items: []};
      },
      async getQuestion() {
        reads += 1;
        return {
          question_id: 'question-aaaaaaaa',
          intention_id: 'question-aaaaaaaa',
          question_text: 'A different question.',
          autonomous_answer: false,
          dispatch: false,
          live_email: false,
          human_review: true,
          faith_scope: 'CATHOLIC',
          theological_question: true,
          safety_review: true,
          privacy_scope: 'PARISH_MODERATED',
          moderation_state: 'PENDING_REVIEW',
          review_state: 'SUBMITTED',
          delivered: false,
          consent_recorded: true
        };
      }
    }
  });
  shell.setQuestionText('What does the parish teach?');
  const saved = shell.submitQuestion();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks question reload refuses an early delivery flag', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createQuestion() {
        return {
          question_id: 'question-aaaaaaaa',
          autonomous_answer: false,
          dispatch: false,
          live_email: false,
          human_review: true,
          faith_scope: 'CATHOLIC',
          theological_question: true,
          safety_review: true,
          privacy_scope: 'PARISH_MODERATED',
          moderation_state: 'PENDING_REVIEW',
          review_state: 'SUBMITTED',
          delivered: false,
          consent_recorded: true
        };
      },
      async listQuestions() {
        return {
          autonomous_answer: false,
          dispatch: false,
          live_email: false,
          human_review: true,
          items: [{
            question_id: 'question-aaaaaaaa',
            autonomous_answer: false,
            dispatch: false,
            live_email: false,
            human_review: true,
            faith_scope: 'CATHOLIC',
            review_state: 'SUBMITTED',
            delivered: false,
            consent_recorded: true,
            privacy_scope: 'PARISH_MODERATED',
            moderation_state: 'PENDING_REVIEW',
            theological_question: true,
            safety_review: true
          }]
        };
      },
      async getQuestion() {
        reads += 1;
        return {
          question_id: 'question-aaaaaaaa',
          autonomous_answer: false,
          dispatch: false,
          live_email: false,
          human_review: true,
          faith_scope: 'CATHOLIC',
          theological_question: true,
          safety_review: true,
          privacy_scope: 'PARISH_MODERATED',
          moderation_state: 'PENDING_REVIEW',
          review_state: 'SUBMITTED',
          delivered: true,
          consent_recorded: true
        };
      }
    }
  });
  shell.setQuestionText('What does the parish teach?');
  const saved = shell.submitQuestion();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks question save refuses a non-Catholic scope', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createQuestion() {
        return {
          question_id: 'question-aaaaaaaa',
          autonomous_answer: false,
          dispatch: false,
          live_email: false,
          human_review: true,
          faith_scope: 'OTHER',
          theological_question: true,
          safety_review: true,
          privacy_scope: 'PARISH_MODERATED',
          moderation_state: 'PENDING_REVIEW',
          review_state: 'SUBMITTED'
        };
      },
      async listQuestions() {
        reads += 1;
        return {autonomous_answer: false, dispatch: false, live_email: false, human_review: true, items: []};
      },
      async getQuestion() {
        reads += 1;
        return {question_id: 'question-aaaaaaaa', autonomous_answer: false, dispatch: false, live_email: false, human_review: true, review_state: 'SUBMITTED'};
      }
    }
  });
  shell.setQuestionText('What does the parish teach?');
  const saved = shell.submitQuestion();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks question reload refuses a delivered review', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createQuestion() {
        return {
          question_id: 'question-aaaaaaaa',
          autonomous_answer: false,
          dispatch: false,
          live_email: false,
          human_review: true,
          faith_scope: 'CATHOLIC',
          theological_question: true,
          safety_review: true,
          privacy_scope: 'PARISH_MODERATED',
          moderation_state: 'PENDING_REVIEW',
          review_state: 'SUBMITTED'
        };
      },
      async listQuestions() {
        return {
          autonomous_answer: false,
          dispatch: false,
          live_email: false,
          human_review: true,
          items: [{
            question_id: 'question-aaaaaaaa',
            autonomous_answer: false,
            dispatch: false,
            live_email: false,
            human_review: true,
            faith_scope: 'CATHOLIC',
            theological_question: true,
            safety_review: true,
            privacy_scope: 'PARISH_MODERATED',
            moderation_state: 'PENDING_REVIEW',
            review_state: 'SUBMITTED'
          }]
        };
      },
      async getQuestion() {
        reads += 1;
        return {
          question_id: 'question-aaaaaaaa',
          autonomous_answer: false,
          dispatch: false,
          live_email: false,
          human_review: true,
          faith_scope: 'CATHOLIC',
          review_state: 'DELIVERED'
        };
      }
    }
  });
  shell.setQuestionText('What does the parish teach?');
  const saved = shell.submitQuestion();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks question save refuses a missing human review on the saved row', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const shell = createMyWorksShell({
    session,
    client: {
      async createQuestion() {
        return {question_id: 'question-aaaaaaaa', autonomous_answer: false, dispatch: false, live_email: false, human_review: true};
      },
      async listQuestions() {
        return {autonomous_answer: false, dispatch: false, live_email: false, human_review: true, items: []};
      },
      async getQuestion() {
        return {question_id: 'question-aaaaaaaa', autonomous_answer: false, dispatch: false, live_email: false, human_review: false};
      }
    }
  });
  shell.setQuestionText('What does the parish teach?');
  const saved = shell.submitQuestion();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks question review refuses a different question', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async reviewQuestion() {
        return {
          question_id: 'question-other',
          intention_id: 'question-other',
          autonomous_answer: false,
          dispatch: false,
          live_email: false,
          human_review: true,
          review_state: 'DELIVERED',
          delivered: true,
          faith_scope: 'CATHOLIC',
          theological_question: true,
          safety_review: true,
          privacy_scope: 'PARISH_MODERATED'
        };
      },
      async getQuestion() {
        reads += 1;
        return {
          question_id: 'question-aaaaaaaa',
          intention_id: 'question-aaaaaaaa',
          autonomous_answer: false,
          dispatch: false,
          live_email: false,
          human_review: true,
          review_state: 'DELIVERED',
          delivered: true
        };
      }
    }
  });
  const reviewed = shell.reviewQuestion('question-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await reviewed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks question review reload refuses a different created time', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async reviewQuestion() {
        return {
          question_id: 'question-aaaaaaaa',
          intention_id: 'question-aaaaaaaa',
          created_at: 0,
          autonomous_answer: false,
          dispatch: false,
          live_email: false,
          human_review: true,
          review_state: 'DELIVERED',
          delivered: true,
          faith_scope: 'CATHOLIC',
          theological_question: true,
          safety_review: true,
          privacy_scope: 'PARISH_MODERATED'
        };
      },
      async getQuestion() {
        reads += 1;
        return {
          question_id: 'question-aaaaaaaa',
          intention_id: 'question-aaaaaaaa',
          created_at: 120,
          autonomous_answer: false,
          dispatch: false,
          live_email: false,
          human_review: true,
          review_state: 'DELIVERED',
          delivered: true,
          faith_scope: 'CATHOLIC',
          theological_question: true,
          safety_review: true,
          privacy_scope: 'PARISH_MODERATED'
        };
      }
    }
  });
  const reviewed = shell.reviewQuestion('question-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await reviewed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks question review reload allows an omitted created time', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async reviewQuestion() {
        return {
          question_id: 'question-aaaaaaaa',
          intention_id: 'question-aaaaaaaa',
          created_at: 0,
          autonomous_answer: false,
          dispatch: false,
          live_email: false,
          human_review: true,
          review_state: 'DELIVERED',
          delivered: true,
          faith_scope: 'CATHOLIC',
          theological_question: true,
          safety_review: true,
          privacy_scope: 'PARISH_MODERATED'
        };
      },
      async getQuestion() {
        reads += 1;
        return {
          question_id: 'question-aaaaaaaa',
          intention_id: 'question-aaaaaaaa',
          autonomous_answer: false,
          dispatch: false,
          live_email: false,
          human_review: true,
          review_state: 'DELIVERED',
          delivered: true,
          faith_scope: 'CATHOLIC',
          theological_question: true,
          safety_review: true,
          privacy_scope: 'PARISH_MODERATED'
        };
      }
    }
  });
  const done = await shell.reviewQuestion('question-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Human safety review delivered/i);
  assert.equal(reads, 1);
});

test('MyWorks question review reload refuses a different question', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async reviewQuestion() {
        return {
          question_id: 'question-aaaaaaaa',
          intention_id: 'question-aaaaaaaa',
          autonomous_answer: false,
          dispatch: false,
          live_email: false,
          human_review: true,
          review_state: 'DELIVERED',
          delivered: true,
          faith_scope: 'CATHOLIC',
          theological_question: true,
          safety_review: true,
          privacy_scope: 'PARISH_MODERATED'
        };
      },
      async getQuestion() {
        reads += 1;
        return {
          question_id: 'question-other',
          intention_id: 'question-other',
          autonomous_answer: false,
          dispatch: false,
          live_email: false,
          human_review: true,
          review_state: 'DELIVERED',
          delivered: true,
          faith_scope: 'CATHOLIC',
          theological_question: true,
          safety_review: true,
          privacy_scope: 'PARISH_MODERATED'
        };
      }
    }
  });
  const reviewed = shell.reviewQuestion('question-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await reviewed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks question review refuses a different question text', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async getQuestion() {
        reads += 1;
        return {
          question_id: 'question-aaaaaaaa',
          intention_id: 'question-aaaaaaaa',
          question_text: 'What does the parish teach?',
          autonomous_answer: false,
          dispatch: false
        };
      },
      async reviewQuestion() {
        return {
          question_id: 'question-aaaaaaaa',
          intention_id: 'question-aaaaaaaa',
          question_text: 'A different question.',
          autonomous_answer: false,
          dispatch: false,
          live_email: false,
          human_review: true,
          review_state: 'DELIVERED',
          delivered: true,
          faith_scope: 'CATHOLIC',
          theological_question: true,
          safety_review: true,
          privacy_scope: 'PARISH_MODERATED'
        };
      }
    }
  });
  await shell.openQuestion('question-aaaaaaaa');
  reads = 0;
  const reviewed = shell.reviewQuestion('question-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await reviewed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks question review reload refuses a different question text', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async reviewQuestion() {
        return {
          question_id: 'question-aaaaaaaa',
          intention_id: 'question-aaaaaaaa',
          question_text: 'What does the parish teach?',
          autonomous_answer: false,
          dispatch: false,
          live_email: false,
          human_review: true,
          review_state: 'DELIVERED',
          delivered: true,
          faith_scope: 'CATHOLIC',
          theological_question: true,
          safety_review: true,
          privacy_scope: 'PARISH_MODERATED'
        };
      },
      async getQuestion() {
        reads += 1;
        return {
          question_id: 'question-aaaaaaaa',
          intention_id: 'question-aaaaaaaa',
          question_text: 'A different question.',
          autonomous_answer: false,
          dispatch: false,
          live_email: false,
          human_review: true,
          review_state: 'DELIVERED',
          delivered: true,
          faith_scope: 'CATHOLIC',
          theological_question: true,
          safety_review: true,
          privacy_scope: 'PARISH_MODERATED'
        };
      }
    }
  });
  const reviewed = shell.reviewQuestion('question-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await reviewed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks question review refuses a missing human review on the reload', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const shell = createMyWorksShell({
    session,
    client: {
      async reviewQuestion() {
        return {question_id: 'question-aaaaaaaa', autonomous_answer: false, dispatch: false, live_email: false, human_review: true};
      },
      async getQuestion() {
        return {question_id: 'question-aaaaaaaa', autonomous_answer: false, dispatch: false, live_email: false, human_review: false};
      }
    }
  });
  const reviewed = shell.reviewQuestion('question-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await reviewed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks question screen shows loading then error on dispatch', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC', privacy_level: 'PRIVATE', dispatch: false}; },
    async getQuestion() { return pending.promise; }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
  const opened = shell.openQuestion('question-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  pending.resolve({question_id: 'question-aaaaaaaa', dispatch: true, autonomous_answer: true, human_review: false});
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch/i);
});

test('MyWorks event subscribe refuses a different post', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async subscribeEvent() {
        return {event_id: 'event-aaaaaaaa', post_id: 'post-other', subscribed: true, post_type: 'EVENT', dispatch: false, live_email: false};
      },
      async getEvent() {
        reads += 1;
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', subscribed: true, post_type: 'EVENT', dispatch: false, live_email: false};
      }
    }
  });
  const saved = shell.subscribeEvent('event-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks event reload refuses a different post', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async subscribeEvent() {
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', subscribed: true, post_type: 'EVENT', dispatch: false, live_email: false};
      },
      async getEvent() {
        reads += 1;
        return {event_id: 'event-aaaaaaaa', post_id: 'post-other', subscribed: true, post_type: 'EVENT', dispatch: false, live_email: false};
      }
    }
  });
  const saved = shell.subscribeEvent('event-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks event subscribe refuses a different event', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async subscribeEvent() {
        return {event_id: 'event-other', subscribed: true, post_type: 'EVENT', dispatch: false, live_email: false};
      },
      async getEvent() {
        reads += 1;
        return {event_id: 'event-aaaaaaaa', subscribed: true, post_type: 'EVENT', dispatch: false, live_email: false};
      }
    }
  });
  const saved = shell.subscribeEvent('event-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks event subscribe reload refuses a different title', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async subscribeEvent() {
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', title: 'Parish vespers', subscribed: true, post_type: 'EVENT', dispatch: false, live_email: false};
      },
      async getEvent() {
        reads += 1;
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', title: 'Other vespers', subscribed: true, post_type: 'EVENT', dispatch: false, live_email: false};
      }
    }
  });
  const done = await shell.subscribeEvent('event-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks event subscribe reload refuses a different body', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async subscribeEvent() {
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', body: 'Vespers in the chapel', subscribed: true, post_type: 'EVENT', dispatch: false, live_email: false};
      },
      async getEvent() {
        reads += 1;
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', body: 'A different notice', subscribed: true, post_type: 'EVENT', dispatch: false, live_email: false};
      }
    }
  });
  const done = await shell.subscribeEvent('event-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks event subscribe reload refuses a different event date', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async subscribeEvent() {
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', event_date: '2026-12-17', subscribed: true, post_type: 'EVENT', dispatch: false, live_email: false};
      },
      async getEvent() {
        reads += 1;
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', event_date: '2026-01-01', subscribed: true, post_type: 'EVENT', dispatch: false, live_email: false};
      }
    }
  });
  const done = await shell.subscribeEvent('event-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks event subscribe reload refuses a different start minute', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async subscribeEvent() {
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', start_minute: 540, subscribed: true, post_type: 'EVENT', dispatch: false, live_email: false};
      },
      async getEvent() {
        reads += 1;
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', start_minute: 600, subscribed: true, post_type: 'EVENT', dispatch: false, live_email: false};
      }
    }
  });
  const done = await shell.subscribeEvent('event-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks event subscribe reload refuses a zero start minute that differs', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async subscribeEvent() {
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', start_minute: 0, subscribed: true, post_type: 'EVENT', dispatch: false, live_email: false};
      },
      async getEvent() {
        reads += 1;
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', start_minute: 30, subscribed: true, post_type: 'EVENT', dispatch: false, live_email: false};
      }
    }
  });
  const done = await shell.subscribeEvent('event-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks event subscribe reload allows an omitted start minute', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async subscribeEvent() {
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', start_minute: 540, subscribed: true, post_type: 'EVENT', dispatch: false, live_email: false};
      },
      async getEvent() {
        reads += 1;
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', subscribed: true, post_type: 'EVENT', dispatch: false, live_email: false};
      }
    }
  });
  const done = await shell.subscribeEvent('event-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Subscribed in-app/i);
  assert.equal(reads, 1);
});

test('MyWorks event subscribe reload refuses a different post type', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async subscribeEvent() {
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', post_type: 'EVENT', subscribed: true, dispatch: false, live_email: false};
      },
      async getEvent() {
        reads += 1;
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', post_type: 'ANNOUNCEMENT', subscribed: true, dispatch: false, live_email: false};
      }
    }
  });
  const done = await shell.subscribeEvent('event-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks event subscribe reload allows an omitted post type', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async subscribeEvent() {
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', post_type: 'EVENT', subscribed: true, dispatch: false, live_email: false};
      },
      async getEvent() {
        reads += 1;
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', subscribed: true, dispatch: false, live_email: false};
      }
    }
  });
  const done = await shell.subscribeEvent('event-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Subscribed in-app/i);
  assert.equal(reads, 1);
});

test('MyWorks event subscribe reload allows an omitted event date', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async subscribeEvent() {
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', event_date: '2026-12-17', subscribed: true, post_type: 'EVENT', dispatch: false, live_email: false};
      },
      async getEvent() {
        reads += 1;
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', subscribed: true, post_type: 'EVENT', dispatch: false, live_email: false};
      }
    }
  });
  const done = await shell.subscribeEvent('event-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Subscribed in-app/i);
  assert.equal(reads, 1);
});

test('MyWorks event subscribe reload allows an omitted body', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async subscribeEvent() {
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', body: 'Vespers in the chapel', subscribed: true, post_type: 'EVENT', dispatch: false, live_email: false};
      },
      async getEvent() {
        reads += 1;
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', subscribed: true, post_type: 'EVENT', dispatch: false, live_email: false};
      }
    }
  });
  const done = await shell.subscribeEvent('event-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Subscribed in-app/i);
  assert.equal(reads, 1);
});

test('MyWorks event subscribe reload allows an omitted title', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async subscribeEvent() {
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', title: 'Parish vespers', subscribed: true, post_type: 'EVENT', dispatch: false, live_email: false};
      },
      async getEvent() {
        reads += 1;
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', subscribed: true, post_type: 'EVENT', dispatch: false, live_email: false};
      }
    }
  });
  const done = await shell.subscribeEvent('event-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Subscribed in-app/i);
  assert.equal(reads, 1);
});

test('MyWorks event reload refuses a different event', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async subscribeEvent() {
        return {event_id: 'event-aaaaaaaa', subscribed: true, post_type: 'EVENT', dispatch: false, live_email: false};
      },
      async getEvent() {
        reads += 1;
        return {event_id: 'event-other', subscribed: true, post_type: 'EVENT', dispatch: false, live_email: false};
      }
    }
  });
  const saved = shell.subscribeEvent('event-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks event subscribe refuses an unpublished kind', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async subscribeEvent() {
        return {event_id: 'event-aaaaaaaa', subscribed: true, post_type: 'SERMON', dispatch: false, live_email: false};
      },
      async getEvent() {
        reads += 1;
        return {event_id: 'event-aaaaaaaa', subscribed: true, post_type: 'EVENT', dispatch: false, live_email: false};
      }
    }
  });
  const saved = shell.subscribeEvent('event-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks event reload refuses an unpublished kind', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async subscribeEvent() {
        return {event_id: 'event-aaaaaaaa', subscribed: true, post_type: 'ANNOUNCEMENT', dispatch: false, live_email: false};
      },
      async getEvent() {
        reads += 1;
        return {event_id: 'event-aaaaaaaa', subscribed: true, post_type: 'SERMON', dispatch: false, live_email: false};
      }
    }
  });
  const saved = shell.subscribeEvent('event-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks event subscribe refuses a subscription that did not stick', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async subscribeEvent() {
        return {event_id: 'event-aaaaaaaa', subscribed: false, dispatch: false, live_email: false};
      },
      async getEvent() {
        reads += 1;
        return {event_id: 'event-aaaaaaaa', subscribed: true, dispatch: false, live_email: false};
      }
    }
  });
  const saved = shell.subscribeEvent('event-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks event reload refuses a dropped subscription', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  const shell = createMyWorksShell({
    session,
    client: {
      async subscribeEvent() {
        return {event_id: 'event-aaaaaaaa', subscribed: true, dispatch: false, live_email: false};
      },
      async getEvent() {
        return {event_id: 'event-aaaaaaaa', subscribed: false, dispatch: false, live_email: false};
      }
    }
  });
  const saved = shell.subscribeEvent('event-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks event unsubscribe refuses a different post', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async unsubscribeEvent() {
        return {event_id: 'event-aaaaaaaa', post_id: 'post-other', subscribed: false, post_type: 'EVENT', dispatch: false, live_email: false};
      },
      async getEvent() {
        reads += 1;
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', subscribed: false, post_type: 'EVENT', dispatch: false, live_email: false};
      }
    }
  });
  const saved = shell.unsubscribeEvent('event-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks event unsubscribe reload refuses a different post', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async unsubscribeEvent() {
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', subscribed: false, post_type: 'EVENT', dispatch: false, live_email: false};
      },
      async getEvent() {
        reads += 1;
        return {event_id: 'event-aaaaaaaa', post_id: 'post-other', subscribed: false, post_type: 'EVENT', dispatch: false, live_email: false};
      }
    }
  });
  const saved = shell.unsubscribeEvent('event-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks event unsubscribe refuses a different event', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async unsubscribeEvent() {
        return {event_id: 'event-other', subscribed: false, post_type: 'EVENT', dispatch: false, live_email: false};
      },
      async getEvent() {
        reads += 1;
        return {event_id: 'event-aaaaaaaa', subscribed: false, post_type: 'EVENT', dispatch: false, live_email: false};
      }
    }
  });
  const saved = shell.unsubscribeEvent('event-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks event unsubscribe reload refuses a different event', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async unsubscribeEvent() {
        return {event_id: 'event-aaaaaaaa', subscribed: false, post_type: 'EVENT', dispatch: false, live_email: false};
      },
      async getEvent() {
        reads += 1;
        return {event_id: 'event-other', subscribed: false, post_type: 'EVENT', dispatch: false, live_email: false};
      }
    }
  });
  const saved = shell.unsubscribeEvent('event-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks event unsubscribe reload refuses a different title', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async unsubscribeEvent() {
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', title: 'Parish vespers', subscribed: false, post_type: 'EVENT', dispatch: false, live_email: false};
      },
      async getEvent() {
        reads += 1;
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', title: 'Other vespers', subscribed: false, post_type: 'EVENT', dispatch: false, live_email: false};
      }
    }
  });
  const done = await shell.unsubscribeEvent('event-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks event unsubscribe reload refuses a different body', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async unsubscribeEvent() {
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', body: 'Vespers in the chapel', subscribed: false, post_type: 'EVENT', dispatch: false, live_email: false};
      },
      async getEvent() {
        reads += 1;
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', body: 'A different notice', subscribed: false, post_type: 'EVENT', dispatch: false, live_email: false};
      }
    }
  });
  const done = await shell.unsubscribeEvent('event-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks event unsubscribe reload refuses a different event date', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async unsubscribeEvent() {
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', event_date: '2026-12-17', subscribed: false, post_type: 'EVENT', dispatch: false, live_email: false};
      },
      async getEvent() {
        reads += 1;
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', event_date: '2026-01-01', subscribed: false, post_type: 'EVENT', dispatch: false, live_email: false};
      }
    }
  });
  const done = await shell.unsubscribeEvent('event-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks event unsubscribe reload refuses a different start minute', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async unsubscribeEvent() {
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', start_minute: 540, subscribed: false, post_type: 'EVENT', dispatch: false, live_email: false};
      },
      async getEvent() {
        reads += 1;
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', start_minute: 600, subscribed: false, post_type: 'EVENT', dispatch: false, live_email: false};
      }
    }
  });
  const done = await shell.unsubscribeEvent('event-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks event unsubscribe reload refuses a zero start minute that differs', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async unsubscribeEvent() {
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', start_minute: 0, subscribed: false, post_type: 'EVENT', dispatch: false, live_email: false};
      },
      async getEvent() {
        reads += 1;
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', start_minute: 30, subscribed: false, post_type: 'EVENT', dispatch: false, live_email: false};
      }
    }
  });
  const done = await shell.unsubscribeEvent('event-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks event unsubscribe reload allows an omitted start minute', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async unsubscribeEvent() {
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', start_minute: 540, subscribed: false, post_type: 'EVENT', dispatch: false, live_email: false};
      },
      async getEvent() {
        reads += 1;
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', subscribed: false, post_type: 'EVENT', dispatch: false, live_email: false};
      }
    }
  });
  const done = await shell.unsubscribeEvent('event-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Unsubscribed in-app/i);
  assert.equal(reads, 1);
});

test('MyWorks event unsubscribe reload refuses a different post type', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async unsubscribeEvent() {
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', post_type: 'EVENT', subscribed: false, dispatch: false, live_email: false};
      },
      async getEvent() {
        reads += 1;
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', post_type: 'ANNOUNCEMENT', subscribed: false, dispatch: false, live_email: false};
      }
    }
  });
  const done = await shell.unsubscribeEvent('event-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks event unsubscribe reload allows an omitted post type', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async unsubscribeEvent() {
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', post_type: 'EVENT', subscribed: false, dispatch: false, live_email: false};
      },
      async getEvent() {
        reads += 1;
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', subscribed: false, dispatch: false, live_email: false};
      }
    }
  });
  const done = await shell.unsubscribeEvent('event-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Unsubscribed in-app/i);
  assert.equal(reads, 1);
});

test('MyWorks event unsubscribe reload allows an omitted event date', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async unsubscribeEvent() {
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', event_date: '2026-12-17', subscribed: false, post_type: 'EVENT', dispatch: false, live_email: false};
      },
      async getEvent() {
        reads += 1;
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', subscribed: false, post_type: 'EVENT', dispatch: false, live_email: false};
      }
    }
  });
  const done = await shell.unsubscribeEvent('event-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Unsubscribed in-app/i);
  assert.equal(reads, 1);
});

test('MyWorks event unsubscribe reload allows an omitted body', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async unsubscribeEvent() {
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', body: 'Vespers in the chapel', subscribed: false, post_type: 'EVENT', dispatch: false, live_email: false};
      },
      async getEvent() {
        reads += 1;
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', subscribed: false, post_type: 'EVENT', dispatch: false, live_email: false};
      }
    }
  });
  const done = await shell.unsubscribeEvent('event-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Unsubscribed in-app/i);
  assert.equal(reads, 1);
});

test('MyWorks event unsubscribe reload allows an omitted title', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async unsubscribeEvent() {
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', title: 'Parish vespers', subscribed: false, post_type: 'EVENT', dispatch: false, live_email: false};
      },
      async getEvent() {
        reads += 1;
        return {event_id: 'event-aaaaaaaa', post_id: 'event-aaaaaaaa', subscribed: false, post_type: 'EVENT', dispatch: false, live_email: false};
      }
    }
  });
  const done = await shell.unsubscribeEvent('event-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Unsubscribed in-app/i);
  assert.equal(reads, 1);
});

test('MyWorks event unsubscribe refuses a subscription that stayed on', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async unsubscribeEvent() {
        return {event_id: 'event-aaaaaaaa', subscribed: true, dispatch: false, live_email: false};
      },
      async getEvent() {
        reads += 1;
        return {event_id: 'event-aaaaaaaa', subscribed: false, dispatch: false, live_email: false};
      }
    }
  });
  const saved = shell.unsubscribeEvent('event-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks event reload refuses a subscription that stayed on', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  const shell = createMyWorksShell({
    session,
    client: {
      async unsubscribeEvent() {
        return {event_id: 'event-aaaaaaaa', subscribed: false, dispatch: false, live_email: false};
      },
      async getEvent() {
        return {event_id: 'event-aaaaaaaa', subscribed: true, dispatch: false, live_email: false};
      }
    }
  });
  const saved = shell.unsubscribeEvent('event-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks signup refuses a request that is already confirmed', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'CONFIRMED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        reads += 1;
        return {dispatch: false, live_email: false, items: []};
      },
      async getOpportunity() {
        reads += 1;
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const saved = shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks signup reload refuses a different opportunity', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-other', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const saved = shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks signup reload refuses a different accommodation note', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', accommodation_note: 'Seated role', dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', accommodation_note: 'Standing role', dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload refuses a different content hash', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', content_hash: 'hash-aaaaaaaa', dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', content_hash: 'hash-bbbbbbbb', dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload allows an omitted content hash', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', content_hash: 'hash-aaaaaaaa', dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Volunteer signup requested/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload refuses a different volunteer subject', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', volunteer_subject: 'subject-aaaaaaaa', dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', volunteer_subject: 'subject-bbbbbbbb', dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload allows an omitted volunteer subject', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', volunteer_subject: 'subject-aaaaaaaa', dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Volunteer signup requested/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload allows an omitted accommodation note', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', accommodation_note: 'Seated role', dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Volunteer signup requested/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload refuses a different signup', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-other', opportunity_id: 'opp-other', dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const saved = shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload refuses a non-Catholic scope', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: [{opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false}]};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'HEBREW'};
      }
    }
  });
  const saved = shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks signup refuses a served claim on the write', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', dispatch: false, live_email: false, served: true, human_confirmed: false, status: 'REQUESTED'};
      },
      async listOpportunities() {
        reads += 1;
        return {dispatch: false, live_email: false, items: []};
      },
      async getOpportunity() {
        reads += 1;
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED'};
      }
    }
  });
  const saved = shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks signup refuses a different opportunity on the write', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {
          signup_id: 'signup-aaaaaaaa',
          opportunity_id: 'opp-other',
          dispatch: false,
          live_email: false,
          served: false,
          human_confirmed: false,
          status: 'REQUESTED',
          faith_scope: 'CATHOLIC'
        };
      },
      async listOpportunities() {
        reads += 1;
        return {dispatch: false, live_email: false, items: []};
      },
      async getOpportunity() {
        reads += 1;
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED'};
      }
    }
  });
  const saved = shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks signup reload refuses a different saved opportunity', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {
          signup_id: 'signup-aaaaaaaa',
          opportunity_id: 'opp-aaaaaaaa',
          dispatch: false,
          live_email: false,
          served: false,
          human_confirmed: false,
          status: 'REQUESTED',
          faith_scope: 'CATHOLIC'
        };
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {
          signup_id: 'signup-aaaaaaaa',
          opportunity_id: 'opp-other',
          dispatch: false,
          live_email: false,
          served: false,
          human_confirmed: false,
          status: 'REQUESTED',
          faith_scope: 'CATHOLIC'
        };
      }
    }
  });
  const saved = shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload refuses a premature human confirmation', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: [{opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false}]};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false, volunteer_subjects_exposed: false, live_payment_executed: false, ai_eligibility: false};
      },
      async getSignup() {
        return {signup_id: 'signup-aaaaaaaa', dispatch: false, live_email: false, served: false, human_confirmed: true, status: 'REQUESTED'};
      }
    }
  });
  const saved = shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks signup refuses live email on the opportunity list', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', dispatch: false, live_email: false};
      },
      async listOpportunities() {
        return {
          dispatch: false,
          live_email: false,
          volunteer_subjects_exposed: false,
          live_payment_executed: false,
          items: [{opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: true}]
        };
      },
      async getOpportunity() {
        reads += 1;
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', dispatch: false, live_email: false};
      }
    }
  });
  const saved = shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks interview list refuses a different created time', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createInterview() {
        return {
          interview_id: 'interview-aaaaaaaa',
          created_at: 1700000000,
          dispatch: false,
          live_email: false,
          published: false,
          draft: true,
          contributor_approved: false,
          consent_recorded: true,
          biographical: true,
          status: 'DRAFT'
        };
      },
      async listInterviews() {
        return {
          dispatch: false,
          live_email: false,
          published: false,
          draft: true,
          consent_recorded: true,
          items: [{
            interview_id: 'interview-aaaaaaaa',
            created_at: 1700000001,
            dispatch: false,
            live_email: false,
            published: false,
            draft: true,
            contributor_approved: false,
            consent_recorded: true,
            biographical: true,
            status: 'DRAFT'
          }]
        };
      },
      async getInterview() {
        reads += 1;
        return {
          interview_id: 'interview-aaaaaaaa',
          created_at: 1700000000,
          dispatch: false,
          live_email: false,
          published: false,
          draft: true,
          contributor_approved: false,
          consent_recorded: true,
          biographical: true,
          status: 'DRAFT'
        };
      }
    }
  });
  const saved = shell.submitInterview();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /published interview/i);
  assert.equal(reads, 0);
});

test('MyWorks interview list refuses a created time marked zero', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createInterview() {
        return {
          interview_id: 'interview-aaaaaaaa',
          created_at: 0,
          dispatch: false,
          live_email: false,
          published: false,
          draft: true,
          contributor_approved: false,
          consent_recorded: true,
          biographical: true,
          status: 'DRAFT'
        };
      },
      async listInterviews() {
        return {
          dispatch: false,
          live_email: false,
          published: false,
          draft: true,
          consent_recorded: true,
          items: [{
            interview_id: 'interview-aaaaaaaa',
            created_at: 1,
            dispatch: false,
            live_email: false,
            published: false,
            draft: true,
            contributor_approved: false,
            consent_recorded: true,
            biographical: true,
            status: 'DRAFT'
          }]
        };
      },
      async getInterview() {
        reads += 1;
        return {
          interview_id: 'interview-aaaaaaaa',
          created_at: 0,
          dispatch: false,
          live_email: false,
          published: false,
          draft: true,
          contributor_approved: false,
          consent_recorded: true,
          biographical: true,
          status: 'DRAFT'
        };
      }
    }
  });
  const done = await shell.submitInterview();
  assert.equal(done.phase, 'error');
  assert.match(done.error, /published interview/i);
  assert.equal(reads, 0);
});

test('MyWorks interview list keeps the draft when the created time is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createInterview() {
        return {
          interview_id: 'interview-aaaaaaaa',
          created_at: 1700000000,
          dispatch: false,
          live_email: false,
          published: false,
          draft: true,
          contributor_approved: false,
          consent_recorded: true,
          biographical: true,
          status: 'DRAFT'
        };
      },
      async listInterviews() {
        return {
          dispatch: false,
          live_email: false,
          published: false,
          draft: true,
          consent_recorded: true,
          items: [{
            interview_id: 'interview-aaaaaaaa',
            dispatch: false,
            live_email: false,
            published: false,
            draft: true,
            contributor_approved: false,
            consent_recorded: true,
            biographical: true,
            status: 'DRAFT'
          }]
        };
      },
      async getInterview() {
        reads += 1;
        return {
          interview_id: 'interview-aaaaaaaa',
          created_at: 1700000000,
          dispatch: false,
          live_email: false,
          published: false,
          draft: true,
          contributor_approved: false,
          consent_recorded: true,
          biographical: true,
          status: 'DRAFT'
        };
      }
    }
  });
  const done = await shell.submitInterview();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Consented biographical interview draft/i);
  assert.equal(reads, 1);
});

test('MyWorks interview save refuses a draft that is not biographical', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createInterview() {
        return {
          interview_id: 'interview-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: false,
          draft: true,
          contributor_approved: false,
          consent_recorded: true,
          biographical: false,
          status: 'DRAFT'
        };
      },
      async listInterviews() {
        reads += 1;
        return {dispatch: false, live_email: false, published: false, items: []};
      },
      async getInterview() {
        reads += 1;
        return {interview_id: 'interview-aaaaaaaa', dispatch: false, live_email: false, published: false, draft: true, contributor_approved: false, consent_recorded: true, biographical: true, status: 'DRAFT'};
      }
    }
  });
  const saved = shell.submitInterview();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /published interview/i);
  assert.equal(reads, 0);
});

test('MyWorks interview list refuses a draft that left draft status', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createInterview() {
        return {
          interview_id: 'interview-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: false,
          draft: true,
          contributor_approved: false,
          consent_recorded: true,
          biographical: true,
          status: 'DRAFT'
        };
      },
      async listInterviews() {
        return {
          dispatch: false,
          live_email: false,
          published: false,
          draft: true,
          items: [{
            interview_id: 'interview-aaaaaaaa',
            dispatch: false,
            live_email: false,
            published: false,
            draft: true,
            contributor_approved: false,
            consent_recorded: true,
            biographical: true,
            status: 'PUBLISHED'
          }]
        };
      },
      async getInterview() {
        reads += 1;
        return {interview_id: 'interview-aaaaaaaa', dispatch: false, live_email: false, published: false, draft: true, contributor_approved: false, consent_recorded: true, biographical: true, status: 'DRAFT'};
      }
    }
  });
  const saved = shell.submitInterview();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /published interview/i);
  assert.equal(reads, 0);
});

test('MyWorks interview reload refuses a different created time', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createInterview() {
        return {
          interview_id: 'interview-aaaaaaaa',
          created_at: 0,
          dispatch: false,
          live_email: false,
          published: false,
          draft: true,
          contributor_approved: false,
          consent_recorded: true,
          biographical: true,
          status: 'DRAFT'
        };
      },
      async listInterviews() {
        return {dispatch: false, live_email: false, published: false, draft: true, consent_recorded: true, items: []};
      },
      async getInterview() {
        reads += 1;
        return {
          interview_id: 'interview-aaaaaaaa',
          created_at: 120,
          dispatch: false,
          live_email: false,
          published: false,
          draft: true,
          contributor_approved: false,
          consent_recorded: true,
          biographical: true,
          status: 'DRAFT'
        };
      }
    }
  });
  const saved = shell.submitInterview();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /published interview/i);
  assert.equal(reads, 1);
});

test('MyWorks interview reload allows an omitted created time', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createInterview() {
        return {
          interview_id: 'interview-aaaaaaaa',
          created_at: 0,
          dispatch: false,
          live_email: false,
          published: false,
          draft: true,
          contributor_approved: false,
          consent_recorded: true,
          biographical: true,
          status: 'DRAFT'
        };
      },
      async listInterviews() {
        return {dispatch: false, live_email: false, published: false, draft: true, consent_recorded: true, items: []};
      },
      async getInterview() {
        reads += 1;
        return {
          interview_id: 'interview-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: false,
          draft: true,
          contributor_approved: false,
          consent_recorded: true,
          biographical: true,
          status: 'DRAFT'
        };
      }
    }
  });
  const done = await shell.submitInterview();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /biographical interview draft/i);
  assert.equal(reads, 1);
});

test('MyWorks interview reload refuses a different interview', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createInterview() {
        return {
          interview_id: 'interview-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: false,
          draft: true,
          contributor_approved: false,
          consent_recorded: true,
          biographical: true,
          status: 'DRAFT'
        };
      },
      async listInterviews() {
        return {dispatch: false, live_email: false, published: false, draft: true, consent_recorded: true, items: []};
      },
      async getInterview() {
        reads += 1;
        return {
          interview_id: 'interview-other',
          dispatch: false,
          live_email: false,
          published: false,
          draft: true,
          contributor_approved: false,
          consent_recorded: true,
          biographical: true,
          status: 'DRAFT'
        };
      }
    }
  });
  const saved = shell.submitInterview();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /published interview/i);
  assert.equal(reads, 1);
});

test('MyWorks interview reload refuses a draft that is not biographical', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createInterview() {
        return {
          interview_id: 'interview-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: false,
          draft: true,
          contributor_approved: false,
          consent_recorded: true,
          biographical: true,
          status: 'DRAFT'
        };
      },
      async listInterviews() {
        return {
          dispatch: false,
          live_email: false,
          published: false,
          draft: true,
          items: [{
            interview_id: 'interview-aaaaaaaa',
            dispatch: false,
            live_email: false,
            published: false,
            draft: true,
            contributor_approved: false,
            consent_recorded: true,
            biographical: true,
            status: 'DRAFT'
          }]
        };
      },
      async getInterview() {
        reads += 1;
        return {
          interview_id: 'interview-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: false,
          draft: true,
          contributor_approved: false,
          consent_recorded: true,
          biographical: false,
          status: 'DRAFT'
        };
      }
    }
  });
  const saved = shell.submitInterview();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /published interview/i);
  assert.equal(reads, 1);
});

test('MyWorks interview save refuses a contributor approval on the write', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createInterview() {
        return {interview_id: 'interview-aaaaaaaa', dispatch: false, live_email: false, published: false, draft: true, contributor_approved: true, consent_recorded: true};
      },
      async listInterviews() {
        reads += 1;
        return {dispatch: false, live_email: false, published: false, items: []};
      },
      async getInterview() {
        reads += 1;
        return {interview_id: 'interview-aaaaaaaa', dispatch: false, live_email: false, published: false, draft: true, contributor_approved: false, consent_recorded: true};
      }
    }
  });
  const saved = shell.submitInterview();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /published interview/i);
  assert.equal(reads, 0);
});

test('MyWorks interview reload refuses a draft that is no longer a draft', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  const shell = createMyWorksShell({
    session,
    client: {
      async createInterview() {
        return {interview_id: 'interview-aaaaaaaa', dispatch: false, live_email: false, published: false, draft: true, contributor_approved: false, consent_recorded: true};
      },
      async listInterviews() {
        return {
          dispatch: false,
          live_email: false,
          published: false,
          items: [{interview_id: 'interview-aaaaaaaa', dispatch: false, live_email: false, published: false, draft: true, contributor_approved: false, consent_recorded: true}]
        };
      },
      async getInterview() {
        return {interview_id: 'interview-aaaaaaaa', dispatch: false, live_email: false, published: false, draft: false, contributor_approved: false, consent_recorded: true};
      }
    }
  });
  const saved = shell.submitInterview();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /published interview/i);
});

test('MyWorks interview save refuses a published interview list', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createInterview() {
        return {interview_id: 'interview-aaaaaaaa', dispatch: false, live_email: false, published: false, consent_recorded: true};
      },
      async listInterviews() {
        return {
          dispatch: false,
          live_email: false,
          published: false,
          items: [{interview_id: 'interview-aaaaaaaa', dispatch: false, live_email: false, published: true}]
        };
      },
      async getInterview() {
        reads += 1;
        return {interview_id: 'interview-aaaaaaaa', dispatch: false, live_email: false, published: false};
      }
    }
  });
  const saved = shell.submitInterview();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /published interview/i);
  assert.equal(reads, 0);
});

test('MyWorks interview save refuses a draft without consent', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createInterview() {
        return {interview_id: 'interview-aaaaaaaa', dispatch: false, live_email: false, published: false, consent_recorded: true};
      },
      async listInterviews() {
        return {
          dispatch: false,
          live_email: false,
          published: false,
          items: [{interview_id: 'interview-aaaaaaaa', dispatch: false, live_email: false, published: false, consent_recorded: false}]
        };
      },
      async getInterview() {
        reads += 1;
        return {interview_id: 'interview-aaaaaaaa', dispatch: false, live_email: false, published: false, consent_recorded: true};
      }
    }
  });
  const saved = shell.submitInterview();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /without consent/i);
  assert.equal(reads, 0);
});

test('MyWorks interview save refuses a missing consent on the saved draft', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  const shell = createMyWorksShell({
    session,
    client: {
      async createInterview() {
        return {interview_id: 'interview-aaaaaaaa', dispatch: false, live_email: false, published: false, consent_recorded: true};
      },
      async listInterviews() {
        return {
          dispatch: false,
          live_email: false,
          published: false,
          items: [{interview_id: 'interview-aaaaaaaa', dispatch: false, live_email: false, published: false, consent_recorded: true}]
        };
      },
      async getInterview() {
        return {interview_id: 'interview-aaaaaaaa', dispatch: false, live_email: false, published: false, consent_recorded: false};
      }
    }
  });
  const saved = shell.submitInterview();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /without consent/i);
});

test('MyWorks testimony archive reload refuses a receipt subject tag list', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let archiveReads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async archiveTestimony() {
        return {
          archive_id: 'archive-aaaaaaaa',
          testimony_id: 'testimony-aaaaaaaa',
          public_slug: 'ada-story',
          title: 'Ada story',
          speaker_role: 'lay-witness',
          media_ref: 'media-aaaaaaaa',
          subject_tags: ['faith'],
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async getTestimony() {
        return {
          testimony_id: 'testimony-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async listArchives() {
        return {
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          preserve_for_future: true,
          items: [{
            archive_id: 'archive-aaaaaaaa',
            testimony_id: 'testimony-aaaaaaaa',
            public_slug: 'ada-story',
            title: 'Ada story',
            speaker_role: 'lay-witness',
            media_ref: 'media-aaaaaaaa',
            subject_tags: ['faith'],
            consented_archive: true,
            preserve_for_future: true,
            published: false,
            dispatch: false,
            live_email: false
          }]
        };
      },
      async getArchive() {
        archiveReads += 1;
        return {
          archive_id: 'archive-aaaaaaaa',
          testimony_id: 'testimony-aaaaaaaa',
          public_slug: 'ada-story',
          title: 'Ada story',
          speaker_role: 'lay-witness',
          media_ref: 'media-aaaaaaaa',
          subject_tags: ['hope'],
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          preserve_for_future: true
        };
      }
    }
  });
  const archived = shell.archiveTestimony('testimony-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await archived;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /published archive/i);
  assert.equal(archiveReads, 1);
});

test('MyWorks testimony archive reload refuses a receipt subject tag list marked empty', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let archiveReads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async archiveTestimony() {
        return {
          archive_id: 'archive-aaaaaaaa',
          testimony_id: 'testimony-aaaaaaaa',
          public_slug: 'ada-story',
          title: 'Ada story',
          speaker_role: 'lay-witness',
          media_ref: 'media-aaaaaaaa',
          subject_tags: [],
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async getTestimony() {
        return {
          testimony_id: 'testimony-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async listArchives() {
        return {
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          preserve_for_future: true,
          items: [{
            archive_id: 'archive-aaaaaaaa',
            testimony_id: 'testimony-aaaaaaaa',
            public_slug: 'ada-story',
            title: 'Ada story',
            speaker_role: 'lay-witness',
            media_ref: 'media-aaaaaaaa',
            subject_tags: [],
            consented_archive: true,
            preserve_for_future: true,
            published: false,
            dispatch: false,
            live_email: false
          }]
        };
      },
      async getArchive() {
        archiveReads += 1;
        return {
          archive_id: 'archive-aaaaaaaa',
          testimony_id: 'testimony-aaaaaaaa',
          public_slug: 'ada-story',
          title: 'Ada story',
          speaker_role: 'lay-witness',
          media_ref: 'media-aaaaaaaa',
          subject_tags: ['faith'],
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          preserve_for_future: true
        };
      }
    }
  });
  const archived = shell.archiveTestimony('testimony-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await archived;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /published archive/i);
  assert.equal(archiveReads, 1);
});

test('MyWorks testimony archive reload keeps the archive when the receipt subject tags are omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let archiveReads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async archiveTestimony() {
        return {
          archive_id: 'archive-aaaaaaaa',
          testimony_id: 'testimony-aaaaaaaa',
          public_slug: 'ada-story',
          title: 'Ada story',
          speaker_role: 'lay-witness',
          media_ref: 'media-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async getTestimony() {
        return {
          testimony_id: 'testimony-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async listArchives() {
        return {
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          preserve_for_future: true,
          items: [{
            archive_id: 'archive-aaaaaaaa',
            testimony_id: 'testimony-aaaaaaaa',
            public_slug: 'ada-story',
            title: 'Ada story',
            speaker_role: 'lay-witness',
            media_ref: 'media-aaaaaaaa',
            consented_archive: true,
            preserve_for_future: true,
            published: false,
            dispatch: false,
            live_email: false
          }]
        };
      },
      async getArchive() {
        archiveReads += 1;
        return {
          archive_id: 'archive-aaaaaaaa',
          testimony_id: 'testimony-aaaaaaaa',
          public_slug: 'ada-story',
          title: 'Ada story',
          speaker_role: 'lay-witness',
          media_ref: 'media-aaaaaaaa',
          subject_tags: ['faith'],
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          preserve_for_future: true
        };
      }
    }
  });
  const done = await shell.archiveTestimony('testimony-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Consented archive copy/i);
  assert.equal(archiveReads, 1);
});

test('MyWorks testimony archive list refuses a receipt subject tag list', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let archiveReads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async archiveTestimony() {
        return {
          archive_id: 'archive-aaaaaaaa',
          testimony_id: 'testimony-aaaaaaaa',
          public_slug: 'ada-story',
          title: 'Ada story',
          speaker_role: 'lay-witness',
          media_ref: 'media-aaaaaaaa',
          subject_tags: ['faith'],
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async getTestimony() {
        return {
          testimony_id: 'testimony-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async listArchives() {
        return {
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          preserve_for_future: true,
          items: [{
            archive_id: 'archive-aaaaaaaa',
            testimony_id: 'testimony-aaaaaaaa',
            public_slug: 'ada-story',
            title: 'Ada story',
            speaker_role: 'lay-witness',
            media_ref: 'media-aaaaaaaa',
            subject_tags: ['hope'],
            consented_archive: true,
            preserve_for_future: true,
            published: false,
            dispatch: false,
            live_email: false
          }]
        };
      },
      async getArchive() {
        archiveReads += 1;
        return {
          archive_id: 'archive-aaaaaaaa',
          testimony_id: 'testimony-aaaaaaaa',
          public_slug: 'ada-story',
          title: 'Ada story',
          speaker_role: 'lay-witness',
          media_ref: 'media-aaaaaaaa',
          subject_tags: ['faith'],
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          preserve_for_future: true
        };
      }
    }
  });
  const archived = shell.archiveTestimony('testimony-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await archived;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /published archive/i);
  assert.equal(archiveReads, 0);
});

test('MyWorks testimony archive list refuses a receipt subject tag list marked empty', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let archiveReads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async archiveTestimony() {
        return {
          archive_id: 'archive-aaaaaaaa',
          testimony_id: 'testimony-aaaaaaaa',
          public_slug: 'ada-story',
          title: 'Ada story',
          speaker_role: 'lay-witness',
          media_ref: 'media-aaaaaaaa',
          subject_tags: [],
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async getTestimony() {
        return {
          testimony_id: 'testimony-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async listArchives() {
        return {
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          preserve_for_future: true,
          items: [{
            archive_id: 'archive-aaaaaaaa',
            testimony_id: 'testimony-aaaaaaaa',
            public_slug: 'ada-story',
            title: 'Ada story',
            speaker_role: 'lay-witness',
            media_ref: 'media-aaaaaaaa',
            subject_tags: ['faith'],
            consented_archive: true,
            preserve_for_future: true,
            published: false,
            dispatch: false,
            live_email: false
          }]
        };
      },
      async getArchive() {
        archiveReads += 1;
        return {
          archive_id: 'archive-aaaaaaaa',
          testimony_id: 'testimony-aaaaaaaa',
          public_slug: 'ada-story',
          title: 'Ada story',
          speaker_role: 'lay-witness',
          media_ref: 'media-aaaaaaaa',
          subject_tags: [],
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          preserve_for_future: true
        };
      }
    }
  });
  const archived = shell.archiveTestimony('testimony-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await archived;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /published archive/i);
  assert.equal(archiveReads, 0);
});

test('MyWorks testimony archive list keeps the archive when the receipt subject tags are omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let archiveReads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async archiveTestimony() {
        return {
          archive_id: 'archive-aaaaaaaa',
          testimony_id: 'testimony-aaaaaaaa',
          public_slug: 'ada-story',
          title: 'Ada story',
          speaker_role: 'lay-witness',
          media_ref: 'media-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async getTestimony() {
        return {
          testimony_id: 'testimony-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async listArchives() {
        return {
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          preserve_for_future: true,
          items: [{
            archive_id: 'archive-aaaaaaaa',
            testimony_id: 'testimony-aaaaaaaa',
            public_slug: 'ada-story',
            title: 'Ada story',
            speaker_role: 'lay-witness',
            media_ref: 'media-aaaaaaaa',
            subject_tags: ['faith'],
            consented_archive: true,
            preserve_for_future: true,
            published: false,
            dispatch: false,
            live_email: false
          }]
        };
      },
      async getArchive() {
        archiveReads += 1;
        return {
          archive_id: 'archive-aaaaaaaa',
          testimony_id: 'testimony-aaaaaaaa',
          public_slug: 'ada-story',
          title: 'Ada story',
          speaker_role: 'lay-witness',
          media_ref: 'media-aaaaaaaa',
          subject_tags: ['faith'],
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          preserve_for_future: true
        };
      }
    }
  });
  const done = await shell.archiveTestimony('testimony-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Consented archive copy/i);
  assert.equal(archiveReads, 1);
});

test('MyWorks testimony archive list refuses a different media ref', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let archiveReads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async archiveTestimony() {
        return {
          archive_id: 'archive-aaaaaaaa',
          testimony_id: 'testimony-aaaaaaaa',
          public_slug: 'ada-story',
          title: 'Ada story',
          speaker_role: 'lay-witness',
          media_ref: 'media-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async getTestimony() {
        return {
          testimony_id: 'testimony-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async listArchives() {
        return {
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          preserve_for_future: true,
          items: [{
            archive_id: 'archive-aaaaaaaa',
            testimony_id: 'testimony-aaaaaaaa',
            public_slug: 'ada-story',
            title: 'Ada story',
            speaker_role: 'lay-witness',
            media_ref: 'media-bbbbbbbb',
            consented_archive: true,
            preserve_for_future: true,
            published: false,
            dispatch: false,
            live_email: false
          }]
        };
      },
      async getArchive() {
        archiveReads += 1;
        return {archive_id: 'archive-aaaaaaaa', testimony_id: 'testimony-aaaaaaaa', public_slug: 'ada-story', title: 'Ada story', speaker_role: 'lay-witness', media_ref: 'media-aaaaaaaa', dispatch: false, live_email: false, published: false, consented_archive: true, preserve_for_future: true};
      }
    }
  });
  const archived = shell.archiveTestimony('testimony-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await archived;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /published archive/i);
  assert.equal(archiveReads, 0);
});

test('MyWorks testimony archive list keeps the archive when the media ref is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let archiveReads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async archiveTestimony() {
        return {
          archive_id: 'archive-aaaaaaaa',
          testimony_id: 'testimony-aaaaaaaa',
          public_slug: 'ada-story',
          title: 'Ada story',
          speaker_role: 'lay-witness',
          media_ref: 'media-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async getTestimony() {
        return {
          testimony_id: 'testimony-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async listArchives() {
        return {
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          preserve_for_future: true,
          items: [{
            archive_id: 'archive-aaaaaaaa',
            testimony_id: 'testimony-aaaaaaaa',
            public_slug: 'ada-story',
            title: 'Ada story',
            speaker_role: 'lay-witness',
            consented_archive: true,
            preserve_for_future: true,
            published: false,
            dispatch: false,
            live_email: false
          }]
        };
      },
      async getArchive() {
        archiveReads += 1;
        return {archive_id: 'archive-aaaaaaaa', testimony_id: 'testimony-aaaaaaaa', public_slug: 'ada-story', title: 'Ada story', speaker_role: 'lay-witness', media_ref: 'media-aaaaaaaa', dispatch: false, live_email: false, published: false, consented_archive: true, preserve_for_future: true};
      }
    }
  });
  const done = await shell.archiveTestimony('testimony-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Consented archive copy/i);
  assert.equal(archiveReads, 1);
});

test('MyWorks testimony archive list refuses a different speaker role', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let archiveReads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async archiveTestimony() {
        return {
          archive_id: 'archive-aaaaaaaa',
          testimony_id: 'testimony-aaaaaaaa',
          public_slug: 'ada-story',
          title: 'Ada story',
          speaker_role: 'lay-witness',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async getTestimony() {
        return {
          testimony_id: 'testimony-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async listArchives() {
        return {
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          preserve_for_future: true,
          items: [{
            archive_id: 'archive-aaaaaaaa',
            testimony_id: 'testimony-aaaaaaaa',
            public_slug: 'ada-story',
            title: 'Ada story',
            speaker_role: 'other-witness',
            consented_archive: true,
            preserve_for_future: true,
            published: false,
            dispatch: false,
            live_email: false
          }]
        };
      },
      async getArchive() {
        archiveReads += 1;
        return {archive_id: 'archive-aaaaaaaa', testimony_id: 'testimony-aaaaaaaa', public_slug: 'ada-story', title: 'Ada story', speaker_role: 'lay-witness', dispatch: false, live_email: false, published: false, consented_archive: true, preserve_for_future: true};
      }
    }
  });
  const archived = shell.archiveTestimony('testimony-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await archived;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /published archive/i);
  assert.equal(archiveReads, 0);
});

test('MyWorks testimony archive list keeps the archive when the speaker role is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let archiveReads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async archiveTestimony() {
        return {
          archive_id: 'archive-aaaaaaaa',
          testimony_id: 'testimony-aaaaaaaa',
          public_slug: 'ada-story',
          title: 'Ada story',
          speaker_role: 'lay-witness',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async getTestimony() {
        return {
          testimony_id: 'testimony-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async listArchives() {
        return {
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          preserve_for_future: true,
          items: [{
            archive_id: 'archive-aaaaaaaa',
            testimony_id: 'testimony-aaaaaaaa',
            public_slug: 'ada-story',
            title: 'Ada story',
            consented_archive: true,
            preserve_for_future: true,
            published: false,
            dispatch: false,
            live_email: false
          }]
        };
      },
      async getArchive() {
        archiveReads += 1;
        return {archive_id: 'archive-aaaaaaaa', testimony_id: 'testimony-aaaaaaaa', public_slug: 'ada-story', title: 'Ada story', speaker_role: 'lay-witness', dispatch: false, live_email: false, published: false, consented_archive: true, preserve_for_future: true};
      }
    }
  });
  const done = await shell.archiveTestimony('testimony-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Consented archive copy/i);
  assert.equal(archiveReads, 1);
});

test('MyWorks testimony archive list refuses a different title', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let archiveReads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async archiveTestimony() {
        return {
          archive_id: 'archive-aaaaaaaa',
          testimony_id: 'testimony-aaaaaaaa',
          public_slug: 'ada-story',
          title: 'Ada story',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async getTestimony() {
        return {
          testimony_id: 'testimony-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async listArchives() {
        return {
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          preserve_for_future: true,
          items: [{
            archive_id: 'archive-aaaaaaaa',
            testimony_id: 'testimony-aaaaaaaa',
            public_slug: 'ada-story',
            title: 'Other story',
            consented_archive: true,
            preserve_for_future: true,
            published: false,
            dispatch: false,
            live_email: false
          }]
        };
      },
      async getArchive() {
        archiveReads += 1;
        return {archive_id: 'archive-aaaaaaaa', testimony_id: 'testimony-aaaaaaaa', public_slug: 'ada-story', title: 'Ada story', dispatch: false, live_email: false, published: false, consented_archive: true, preserve_for_future: true};
      }
    }
  });
  const archived = shell.archiveTestimony('testimony-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await archived;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /published archive/i);
  assert.equal(archiveReads, 0);
});

test('MyWorks testimony archive list keeps the archive when the title is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let archiveReads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async archiveTestimony() {
        return {
          archive_id: 'archive-aaaaaaaa',
          testimony_id: 'testimony-aaaaaaaa',
          public_slug: 'ada-story',
          title: 'Ada story',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async getTestimony() {
        return {
          testimony_id: 'testimony-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async listArchives() {
        return {
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          preserve_for_future: true,
          items: [{
            archive_id: 'archive-aaaaaaaa',
            testimony_id: 'testimony-aaaaaaaa',
            public_slug: 'ada-story',
            consented_archive: true,
            preserve_for_future: true,
            published: false,
            dispatch: false,
            live_email: false
          }]
        };
      },
      async getArchive() {
        archiveReads += 1;
        return {archive_id: 'archive-aaaaaaaa', testimony_id: 'testimony-aaaaaaaa', public_slug: 'ada-story', title: 'Ada story', dispatch: false, live_email: false, published: false, consented_archive: true, preserve_for_future: true};
      }
    }
  });
  const done = await shell.archiveTestimony('testimony-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Consented archive copy/i);
  assert.equal(archiveReads, 1);
});

test('MyWorks testimony archive list refuses a different public slug', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let archiveReads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async archiveTestimony() {
        return {
          archive_id: 'archive-aaaaaaaa',
          testimony_id: 'testimony-aaaaaaaa',
          public_slug: 'ada-story',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async getTestimony() {
        return {
          testimony_id: 'testimony-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async listArchives() {
        return {
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          preserve_for_future: true,
          items: [{
            archive_id: 'archive-aaaaaaaa',
            testimony_id: 'testimony-aaaaaaaa',
            public_slug: 'other-story',
            consented_archive: true,
            preserve_for_future: true,
            published: false,
            dispatch: false,
            live_email: false
          }]
        };
      },
      async getArchive() {
        archiveReads += 1;
        return {archive_id: 'archive-aaaaaaaa', testimony_id: 'testimony-aaaaaaaa', public_slug: 'ada-story', dispatch: false, live_email: false, published: false, consented_archive: true, preserve_for_future: true};
      }
    }
  });
  const archived = shell.archiveTestimony('testimony-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await archived;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /published archive/i);
  assert.equal(archiveReads, 0);
});

test('MyWorks testimony archive list keeps the archive when the public slug is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let archiveReads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async archiveTestimony() {
        return {
          archive_id: 'archive-aaaaaaaa',
          testimony_id: 'testimony-aaaaaaaa',
          public_slug: 'ada-story',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async getTestimony() {
        return {
          testimony_id: 'testimony-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async listArchives() {
        return {
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          preserve_for_future: true,
          items: [{
            archive_id: 'archive-aaaaaaaa',
            testimony_id: 'testimony-aaaaaaaa',
            consented_archive: true,
            preserve_for_future: true,
            published: false,
            dispatch: false,
            live_email: false
          }]
        };
      },
      async getArchive() {
        archiveReads += 1;
        return {archive_id: 'archive-aaaaaaaa', testimony_id: 'testimony-aaaaaaaa', public_slug: 'ada-story', dispatch: false, live_email: false, published: false, consented_archive: true, preserve_for_future: true};
      }
    }
  });
  const done = await shell.archiveTestimony('testimony-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Consented archive copy/i);
  assert.equal(archiveReads, 1);
});

test('MyWorks testimony archive reload refuses a different testimony', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async archiveTestimony() {
        return {
          archive_id: 'archive-aaaaaaaa',
          testimony_id: 'testimony-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async getTestimony() {
        return {
          testimony_id: 'testimony-other',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async listArchives() {
        reads += 1;
        return {dispatch: false, live_email: false, published: false, consented_archive: true, preserve_for_future: true, items: []};
      },
      async getArchive() {
        reads += 1;
        return {archive_id: 'archive-aaaaaaaa', testimony_id: 'testimony-aaaaaaaa', dispatch: false, live_email: false, published: false, consented_archive: true, preserve_for_future: true};
      }
    }
  });
  const archived = shell.archiveTestimony('testimony-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await archived;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /published archive/i);
  assert.equal(reads, 0);
});

test('MyWorks testimony archive reload refuses a different media ref', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async archiveTestimony() {
        return {
          archive_id: 'archive-aaaaaaaa',
          testimony_id: 'testimony-aaaaaaaa',
          media_ref: 'media-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async getTestimony() {
        return {
          testimony_id: 'testimony-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async listArchives() {
        return {dispatch: false, live_email: false, published: false, consented_archive: true, preserve_for_future: true, items: []};
      },
      async getArchive() {
        reads += 1;
        return {
          archive_id: 'archive-aaaaaaaa',
          testimony_id: 'testimony-aaaaaaaa',
          media_ref: 'media-bbbbbbbb',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          preserve_for_future: true
        };
      }
    }
  });
  const archived = shell.archiveTestimony('testimony-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await archived;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /published archive/i);
  assert.equal(reads, 1);
});

test('MyWorks testimony archive reload allows an omitted media ref', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async archiveTestimony() {
        return {
          archive_id: 'archive-aaaaaaaa',
          testimony_id: 'testimony-aaaaaaaa',
          media_ref: 'media-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async getTestimony() {
        return {
          testimony_id: 'testimony-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async listArchives() {
        return {dispatch: false, live_email: false, published: false, consented_archive: true, preserve_for_future: true, items: []};
      },
      async getArchive() {
        reads += 1;
        return {
          archive_id: 'archive-aaaaaaaa',
          testimony_id: 'testimony-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          preserve_for_future: true
        };
      }
    }
  });
  const done = await shell.archiveTestimony('testimony-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Consented archive copy/i);
  assert.equal(reads, 1);
});

test('MyWorks testimony archive reload refuses a different speaker role', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async archiveTestimony() {
        return {
          archive_id: 'archive-aaaaaaaa',
          testimony_id: 'testimony-aaaaaaaa',
          speaker_role: 'lay-witness',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async getTestimony() {
        return {
          testimony_id: 'testimony-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async listArchives() {
        return {dispatch: false, live_email: false, published: false, consented_archive: true, preserve_for_future: true, items: []};
      },
      async getArchive() {
        reads += 1;
        return {
          archive_id: 'archive-aaaaaaaa',
          testimony_id: 'testimony-aaaaaaaa',
          speaker_role: 'other-witness',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          preserve_for_future: true
        };
      }
    }
  });
  const archived = shell.archiveTestimony('testimony-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await archived;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /published archive/i);
  assert.equal(reads, 1);
});

test('MyWorks testimony archive reload allows an omitted speaker role', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async archiveTestimony() {
        return {
          archive_id: 'archive-aaaaaaaa',
          testimony_id: 'testimony-aaaaaaaa',
          speaker_role: 'lay-witness',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async getTestimony() {
        return {
          testimony_id: 'testimony-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async listArchives() {
        return {dispatch: false, live_email: false, published: false, consented_archive: true, preserve_for_future: true, items: []};
      },
      async getArchive() {
        reads += 1;
        return {
          archive_id: 'archive-aaaaaaaa',
          testimony_id: 'testimony-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          preserve_for_future: true
        };
      }
    }
  });
  const done = await shell.archiveTestimony('testimony-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Consented archive copy/i);
  assert.equal(reads, 1);
});

test('MyWorks testimony archive reload refuses a different title', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async archiveTestimony() {
        return {
          archive_id: 'archive-aaaaaaaa',
          testimony_id: 'testimony-aaaaaaaa',
          title: 'Ada story',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async getTestimony() {
        return {
          testimony_id: 'testimony-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async listArchives() {
        return {dispatch: false, live_email: false, published: false, consented_archive: true, preserve_for_future: true, items: []};
      },
      async getArchive() {
        reads += 1;
        return {
          archive_id: 'archive-aaaaaaaa',
          testimony_id: 'testimony-aaaaaaaa',
          title: 'Other story',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          preserve_for_future: true
        };
      }
    }
  });
  const archived = shell.archiveTestimony('testimony-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await archived;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /published archive/i);
  assert.equal(reads, 1);
});

test('MyWorks testimony archive reload allows an omitted title', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async archiveTestimony() {
        return {
          archive_id: 'archive-aaaaaaaa',
          testimony_id: 'testimony-aaaaaaaa',
          title: 'Ada story',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async getTestimony() {
        return {
          testimony_id: 'testimony-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async listArchives() {
        return {dispatch: false, live_email: false, published: false, consented_archive: true, preserve_for_future: true, items: []};
      },
      async getArchive() {
        reads += 1;
        return {
          archive_id: 'archive-aaaaaaaa',
          testimony_id: 'testimony-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          preserve_for_future: true
        };
      }
    }
  });
  const done = await shell.archiveTestimony('testimony-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Consented archive copy/i);
  assert.equal(reads, 1);
});

test('MyWorks testimony archive reload refuses a different public slug', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async archiveTestimony() {
        return {
          archive_id: 'archive-aaaaaaaa',
          testimony_id: 'testimony-aaaaaaaa',
          public_slug: 'ada-story',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async getTestimony() {
        return {
          testimony_id: 'testimony-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async listArchives() {
        return {dispatch: false, live_email: false, published: false, consented_archive: true, preserve_for_future: true, items: []};
      },
      async getArchive() {
        reads += 1;
        return {
          archive_id: 'archive-aaaaaaaa',
          testimony_id: 'testimony-aaaaaaaa',
          public_slug: 'ada-other',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          preserve_for_future: true
        };
      }
    }
  });
  const archived = shell.archiveTestimony('testimony-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await archived;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /published archive/i);
  assert.equal(reads, 1);
});

test('MyWorks testimony archive reload allows an omitted public slug', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async archiveTestimony() {
        return {
          archive_id: 'archive-aaaaaaaa',
          testimony_id: 'testimony-aaaaaaaa',
          public_slug: 'ada-story',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async getTestimony() {
        return {
          testimony_id: 'testimony-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async listArchives() {
        return {dispatch: false, live_email: false, published: false, consented_archive: true, preserve_for_future: true, items: []};
      },
      async getArchive() {
        reads += 1;
        return {
          archive_id: 'archive-aaaaaaaa',
          testimony_id: 'testimony-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          preserve_for_future: true
        };
      }
    }
  });
  const done = await shell.archiveTestimony('testimony-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Consented archive copy/i);
  assert.equal(reads, 1);
});

test('MyWorks testimony archive reload refuses a different archive', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async archiveTestimony() {
        return {
          archive_id: 'archive-aaaaaaaa',
          testimony_id: 'testimony-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async getTestimony() {
        return {
          testimony_id: 'testimony-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async listArchives() {
        return {dispatch: false, live_email: false, published: false, consented_archive: true, preserve_for_future: true, items: []};
      },
      async getArchive() {
        reads += 1;
        return {
          archive_id: 'archive-other',
          testimony_id: 'testimony-other',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          preserve_for_future: true
        };
      }
    }
  });
  const archived = shell.archiveTestimony('testimony-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await archived;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /published archive/i);
  assert.equal(reads, 1);
});

test('MyWorks testimony archive refuses a copy that will not be preserved', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async archiveTestimony() {
        return {
          archive_id: 'archive-aaaaaaaa',
          testimony_id: 'testimony-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: false
        };
      },
      async getTestimony() {
        reads += 1;
        return {testimony_id: 'testimony-aaaaaaaa', dispatch: false, live_email: false, published: false, consented_archive: true, archived: true, preserve_for_future: true};
      },
      async listArchives() {
        reads += 1;
        return {dispatch: false, live_email: false, published: false, consented_archive: true, preserve_for_future: true, items: []};
      },
      async getArchive() {
        reads += 1;
        return {archive_id: 'archive-aaaaaaaa', dispatch: false, live_email: false, published: false, consented_archive: true, preserve_for_future: true};
      }
    }
  });
  const archived = shell.archiveTestimony('testimony-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await archived;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /published archive/i);
  assert.equal(reads, 0);
});

test('MyWorks testimony archive refuses a different testimony on the write', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async archiveTestimony() {
        return {
          archive_id: 'archive-aaaaaaaa',
          testimony_id: 'testimony-other',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async getTestimony() {
        reads += 1;
        return {testimony_id: 'testimony-aaaaaaaa', dispatch: false, live_email: false, published: false, consented_archive: true, archived: true, preserve_for_future: true};
      },
      async listArchives() {
        reads += 1;
        return {dispatch: false, live_email: false, published: false, consented_archive: true, preserve_for_future: true, items: []};
      },
      async getArchive() {
        reads += 1;
        return {archive_id: 'archive-aaaaaaaa', testimony_id: 'testimony-aaaaaaaa', dispatch: false, live_email: false, published: false, consented_archive: true, preserve_for_future: true};
      }
    }
  });
  const archived = shell.archiveTestimony('testimony-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await archived;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /published archive/i);
  assert.equal(reads, 0);
});

test('MyWorks testimony archive list refuses a different testimony', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async archiveTestimony() {
        return {
          archive_id: 'archive-aaaaaaaa',
          testimony_id: 'testimony-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async getTestimony() {
        return {
          testimony_id: 'testimony-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true,
          preserve_for_future: true
        };
      },
      async listArchives() {
        return {
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          preserve_for_future: true,
          items: [{
            archive_id: 'archive-aaaaaaaa',
            testimony_id: 'testimony-other',
            dispatch: false,
            live_email: false,
            published: false,
            consented_archive: true,
            preserve_for_future: true
          }]
        };
      },
      async getArchive() {
        reads += 1;
        return {archive_id: 'archive-aaaaaaaa', testimony_id: 'testimony-aaaaaaaa', dispatch: false, live_email: false, published: false, consented_archive: true, preserve_for_future: true};
      }
    }
  });
  const archived = shell.archiveTestimony('testimony-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await archived;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /published archive/i);
  assert.equal(reads, 0);
});

test('MyWorks testimony archive refuses a list without consent', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async archiveTestimony() {
        return {
          archive_id: 'archive-aaaaaaaa',
          testimony_id: 'testimony-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: false,
          consented_archive: true,
          archived: true
        };
      },
      async getTestimony() {
        return {
          testimony_id: 'testimony-aaaaaaaa',
          dispatch: false,
          live_email: false,
          published: true,
          consented_archive: true,
          archived: true
        };
      },
      async listArchives() {
        return {dispatch: false, live_email: false, published: false, consented_archive: false, items: []};
      },
      async getArchive() {
        reads += 1;
        return {archive_id: 'archive-aaaaaaaa', dispatch: false, live_email: false, published: false, consented_archive: true};
      }
    }
  });
  const archived = shell.archiveTestimony('testimony-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await archived;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /without consent/i);
  assert.equal(reads, 0);
});

test('MyWorks testimony withdraw search refuses a different media ref', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let testimonyReads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async withdrawTestimony() {
        return {testimony_id: 'testimony-aaaaaaaa', public_slug: 'ada-story', title: 'Ada story', speaker_role: 'lay-witness', media_ref: 'media-aaaaaaaa', dispatch: false, live_email: false, published: false, withdrawn: true};
      },
      async getTestimony() {
        testimonyReads += 1;
        return {testimony_id: 'testimony-aaaaaaaa', public_slug: 'ada-story', title: 'Ada story', speaker_role: 'lay-witness', media_ref: 'media-aaaaaaaa', dispatch: false, live_email: false, published: false, withdrawn: true};
      },
      async searchTestimonies() {
        return {
          dispatch: false,
          live_email: false,
          items: [{testimony_id: 'testimony-aaaaaaaa', public_slug: 'ada-story', title: 'Ada story', speaker_role: 'lay-witness', media_ref: 'media-bbbbbbbb', dispatch: false, live_email: false, published: false, withdrawn: true}]
        };
      }
    }
  });
  const withdrawn = shell.withdrawTestimony('testimony-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await withdrawn;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(testimonyReads, 1);
});

test('MyWorks testimony withdraw search keeps the testimony when the media ref is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let testimonyReads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async withdrawTestimony() {
        return {testimony_id: 'testimony-aaaaaaaa', public_slug: 'ada-story', title: 'Ada story', speaker_role: 'lay-witness', media_ref: 'media-aaaaaaaa', dispatch: false, live_email: false, published: false, withdrawn: true};
      },
      async getTestimony() {
        testimonyReads += 1;
        return {testimony_id: 'testimony-aaaaaaaa', public_slug: 'ada-story', title: 'Ada story', speaker_role: 'lay-witness', media_ref: 'media-aaaaaaaa', dispatch: false, live_email: false, published: false, withdrawn: true};
      },
      async searchTestimonies() {
        return {
          dispatch: false,
          live_email: false,
          items: [{testimony_id: 'testimony-aaaaaaaa', public_slug: 'ada-story', title: 'Ada story', speaker_role: 'lay-witness', dispatch: false, live_email: false, published: false, withdrawn: true}]
        };
      }
    }
  });
  const done = await shell.withdrawTestimony('testimony-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Testimony withdrawn/i);
  assert.equal(testimonyReads, 1);
});

test('MyWorks testimony withdraw search refuses a different speaker role', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let testimonyReads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async withdrawTestimony() {
        return {testimony_id: 'testimony-aaaaaaaa', public_slug: 'ada-story', title: 'Ada story', speaker_role: 'lay-witness', dispatch: false, live_email: false, published: false, withdrawn: true};
      },
      async getTestimony() {
        testimonyReads += 1;
        return {testimony_id: 'testimony-aaaaaaaa', public_slug: 'ada-story', title: 'Ada story', speaker_role: 'lay-witness', dispatch: false, live_email: false, published: false, withdrawn: true};
      },
      async searchTestimonies() {
        return {
          dispatch: false,
          live_email: false,
          items: [{testimony_id: 'testimony-aaaaaaaa', public_slug: 'ada-story', title: 'Ada story', speaker_role: 'other-witness', dispatch: false, live_email: false, published: false, withdrawn: true}]
        };
      }
    }
  });
  const withdrawn = shell.withdrawTestimony('testimony-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await withdrawn;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(testimonyReads, 1);
});

test('MyWorks testimony withdraw search keeps the testimony when the speaker role is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let testimonyReads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async withdrawTestimony() {
        return {testimony_id: 'testimony-aaaaaaaa', public_slug: 'ada-story', title: 'Ada story', speaker_role: 'lay-witness', dispatch: false, live_email: false, published: false, withdrawn: true};
      },
      async getTestimony() {
        testimonyReads += 1;
        return {testimony_id: 'testimony-aaaaaaaa', public_slug: 'ada-story', title: 'Ada story', speaker_role: 'lay-witness', dispatch: false, live_email: false, published: false, withdrawn: true};
      },
      async searchTestimonies() {
        return {
          dispatch: false,
          live_email: false,
          items: [{testimony_id: 'testimony-aaaaaaaa', public_slug: 'ada-story', title: 'Ada story', dispatch: false, live_email: false, published: false, withdrawn: true}]
        };
      }
    }
  });
  const done = await shell.withdrawTestimony('testimony-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Testimony withdrawn/i);
  assert.equal(testimonyReads, 1);
});

test('MyWorks testimony withdraw search refuses a different title', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let testimonyReads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async withdrawTestimony() {
        return {testimony_id: 'testimony-aaaaaaaa', public_slug: 'ada-story', title: 'Ada story', dispatch: false, live_email: false, published: false, withdrawn: true};
      },
      async getTestimony() {
        testimonyReads += 1;
        return {testimony_id: 'testimony-aaaaaaaa', public_slug: 'ada-story', title: 'Ada story', dispatch: false, live_email: false, published: false, withdrawn: true};
      },
      async searchTestimonies() {
        return {
          dispatch: false,
          live_email: false,
          items: [{testimony_id: 'testimony-aaaaaaaa', public_slug: 'ada-story', title: 'Other story', dispatch: false, live_email: false, published: false, withdrawn: true}]
        };
      }
    }
  });
  const withdrawn = shell.withdrawTestimony('testimony-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await withdrawn;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(testimonyReads, 1);
});

test('MyWorks testimony withdraw search keeps the testimony when the title is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let testimonyReads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async withdrawTestimony() {
        return {testimony_id: 'testimony-aaaaaaaa', public_slug: 'ada-story', title: 'Ada story', dispatch: false, live_email: false, published: false, withdrawn: true};
      },
      async getTestimony() {
        testimonyReads += 1;
        return {testimony_id: 'testimony-aaaaaaaa', public_slug: 'ada-story', title: 'Ada story', dispatch: false, live_email: false, published: false, withdrawn: true};
      },
      async searchTestimonies() {
        return {
          dispatch: false,
          live_email: false,
          items: [{testimony_id: 'testimony-aaaaaaaa', public_slug: 'ada-story', dispatch: false, live_email: false, published: false, withdrawn: true}]
        };
      }
    }
  });
  const done = await shell.withdrawTestimony('testimony-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Testimony withdrawn/i);
  assert.equal(testimonyReads, 1);
});

test('MyWorks testimony withdraw reload refuses a receipt subject tag list', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  let searches = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async withdrawTestimony() {
        return {
          testimony_id: 'testimony-aaaaaaaa',
          subject_tags: ['faith'],
          dispatch: false,
          live_email: false,
          published: false,
          withdrawn: true
        };
      },
      async getTestimony() {
        reads += 1;
        return {
          testimony_id: 'testimony-aaaaaaaa',
          subject_tags: ['hope'],
          dispatch: false,
          live_email: false,
          published: false,
          withdrawn: true
        };
      },
      async searchTestimonies() {
        searches += 1;
        return {dispatch: false, live_email: false, items: []};
      }
    }
  });
  const withdrawn = shell.withdrawTestimony('testimony-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await withdrawn;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
  assert.equal(searches, 0);
});

test('MyWorks testimony withdraw reload refuses a receipt subject tag list marked empty', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  let searches = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async withdrawTestimony() {
        return {
          testimony_id: 'testimony-aaaaaaaa',
          subject_tags: [],
          dispatch: false,
          live_email: false,
          published: false,
          withdrawn: true
        };
      },
      async getTestimony() {
        reads += 1;
        return {
          testimony_id: 'testimony-aaaaaaaa',
          subject_tags: ['faith'],
          dispatch: false,
          live_email: false,
          published: false,
          withdrawn: true
        };
      },
      async searchTestimonies() {
        searches += 1;
        return {dispatch: false, live_email: false, items: []};
      }
    }
  });
  const withdrawn = shell.withdrawTestimony('testimony-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await withdrawn;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
  assert.equal(searches, 0);
});

test('MyWorks testimony withdraw reload keeps the testimony when the receipt subject tags are omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  let searches = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async withdrawTestimony() {
        return {testimony_id: 'testimony-aaaaaaaa', dispatch: false, live_email: false, published: false, withdrawn: true};
      },
      async getTestimony() {
        reads += 1;
        return {
          testimony_id: 'testimony-aaaaaaaa',
          subject_tags: ['faith'],
          dispatch: false,
          live_email: false,
          published: false,
          withdrawn: true
        };
      },
      async searchTestimonies() {
        searches += 1;
        return {dispatch: false, live_email: false, items: []};
      }
    }
  });
  const done = await shell.withdrawTestimony('testimony-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Testimony withdrawn/i);
  assert.equal(reads, 1);
  assert.equal(searches, 1);
});

test('MyWorks testimony withdraw reload refuses a different media ref', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async withdrawTestimony() {
        return {testimony_id: 'testimony-aaaaaaaa', media_ref: 'media-aaaaaaaa', dispatch: false, live_email: false, published: false, withdrawn: true};
      },
      async getTestimony() {
        reads += 1;
        return {testimony_id: 'testimony-aaaaaaaa', media_ref: 'media-bbbbbbbb', dispatch: false, live_email: false, published: false, withdrawn: true};
      },
      async searchTestimonies() {
        return {dispatch: false, live_email: false, items: []};
      }
    }
  });
  const withdrawn = shell.withdrawTestimony('testimony-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await withdrawn;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks testimony withdraw reload allows an omitted media ref', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async withdrawTestimony() {
        return {testimony_id: 'testimony-aaaaaaaa', media_ref: 'media-aaaaaaaa', dispatch: false, live_email: false, published: false, withdrawn: true};
      },
      async getTestimony() {
        reads += 1;
        return {testimony_id: 'testimony-aaaaaaaa', dispatch: false, live_email: false, published: false, withdrawn: true};
      },
      async searchTestimonies() {
        return {dispatch: false, live_email: false, items: []};
      }
    }
  });
  const done = await shell.withdrawTestimony('testimony-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Testimony withdrawn/i);
  assert.equal(reads, 1);
});

test('MyWorks testimony withdraw reload refuses a different speaker role', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async withdrawTestimony() {
        return {testimony_id: 'testimony-aaaaaaaa', speaker_role: 'lay-witness', dispatch: false, live_email: false, published: false, withdrawn: true};
      },
      async getTestimony() {
        reads += 1;
        return {testimony_id: 'testimony-aaaaaaaa', speaker_role: 'other-witness', dispatch: false, live_email: false, published: false, withdrawn: true};
      },
      async searchTestimonies() {
        return {dispatch: false, live_email: false, items: []};
      }
    }
  });
  const withdrawn = shell.withdrawTestimony('testimony-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await withdrawn;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks testimony withdraw reload allows an omitted speaker role', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async withdrawTestimony() {
        return {testimony_id: 'testimony-aaaaaaaa', speaker_role: 'lay-witness', dispatch: false, live_email: false, published: false, withdrawn: true};
      },
      async getTestimony() {
        reads += 1;
        return {testimony_id: 'testimony-aaaaaaaa', dispatch: false, live_email: false, published: false, withdrawn: true};
      },
      async searchTestimonies() {
        return {dispatch: false, live_email: false, items: []};
      }
    }
  });
  const done = await shell.withdrawTestimony('testimony-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Testimony withdrawn/i);
  assert.equal(reads, 1);
});

test('MyWorks testimony withdraw reload refuses a different title', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async withdrawTestimony() {
        return {testimony_id: 'testimony-aaaaaaaa', title: 'Ada story', dispatch: false, live_email: false, published: false, withdrawn: true};
      },
      async getTestimony() {
        reads += 1;
        return {testimony_id: 'testimony-aaaaaaaa', title: 'Other story', dispatch: false, live_email: false, published: false, withdrawn: true};
      },
      async searchTestimonies() {
        return {dispatch: false, live_email: false, items: []};
      }
    }
  });
  const withdrawn = shell.withdrawTestimony('testimony-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await withdrawn;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks testimony withdraw reload allows an omitted title', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async withdrawTestimony() {
        return {testimony_id: 'testimony-aaaaaaaa', title: 'Ada story', dispatch: false, live_email: false, published: false, withdrawn: true};
      },
      async getTestimony() {
        reads += 1;
        return {testimony_id: 'testimony-aaaaaaaa', dispatch: false, live_email: false, published: false, withdrawn: true};
      },
      async searchTestimonies() {
        return {dispatch: false, live_email: false, items: []};
      }
    }
  });
  const done = await shell.withdrawTestimony('testimony-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Testimony withdrawn/i);
  assert.equal(reads, 1);
});

test('MyWorks testimony withdraw reload refuses a different public slug', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async withdrawTestimony() {
        return {testimony_id: 'testimony-aaaaaaaa', public_slug: 'ada-story', dispatch: false, live_email: false, published: false, withdrawn: true};
      },
      async getTestimony() {
        reads += 1;
        return {testimony_id: 'testimony-aaaaaaaa', public_slug: 'other-story', dispatch: false, live_email: false, published: false, withdrawn: true};
      },
      async searchTestimonies() {
        return {dispatch: false, live_email: false, items: []};
      }
    }
  });
  const withdrawn = shell.withdrawTestimony('testimony-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await withdrawn;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks testimony withdraw reload allows an omitted public slug', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async withdrawTestimony() {
        return {testimony_id: 'testimony-aaaaaaaa', public_slug: 'ada-story', dispatch: false, live_email: false, published: false, withdrawn: true};
      },
      async getTestimony() {
        reads += 1;
        return {testimony_id: 'testimony-aaaaaaaa', dispatch: false, live_email: false, published: false, withdrawn: true};
      },
      async searchTestimonies() {
        return {dispatch: false, live_email: false, items: []};
      }
    }
  });
  const done = await shell.withdrawTestimony('testimony-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Testimony withdrawn/i);
  assert.equal(reads, 1);
});

test('MyWorks testimony withdraw search refuses a different public slug', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let testimonyReads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async withdrawTestimony() {
        return {testimony_id: 'testimony-aaaaaaaa', public_slug: 'ada-story', dispatch: false, live_email: false, published: false, withdrawn: true};
      },
      async getTestimony() {
        testimonyReads += 1;
        return {testimony_id: 'testimony-aaaaaaaa', public_slug: 'ada-story', dispatch: false, live_email: false, published: false, withdrawn: true};
      },
      async searchTestimonies() {
        return {
          dispatch: false,
          live_email: false,
          items: [{testimony_id: 'testimony-aaaaaaaa', public_slug: 'other-story', dispatch: false, live_email: false, published: false, withdrawn: true}]
        };
      }
    }
  });
  const withdrawn = shell.withdrawTestimony('testimony-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await withdrawn;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(testimonyReads, 1);
});

test('MyWorks testimony withdraw search keeps the testimony when the public slug is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let testimonyReads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async withdrawTestimony() {
        return {testimony_id: 'testimony-aaaaaaaa', public_slug: 'ada-story', dispatch: false, live_email: false, published: false, withdrawn: true};
      },
      async getTestimony() {
        testimonyReads += 1;
        return {testimony_id: 'testimony-aaaaaaaa', public_slug: 'ada-story', dispatch: false, live_email: false, published: false, withdrawn: true};
      },
      async searchTestimonies() {
        return {
          dispatch: false,
          live_email: false,
          items: [{testimony_id: 'testimony-aaaaaaaa', dispatch: false, live_email: false, published: false, withdrawn: true}]
        };
      }
    }
  });
  const done = await shell.withdrawTestimony('testimony-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Testimony withdrawn/i);
  assert.equal(testimonyReads, 1);
});

test('MyWorks testimony withdraw refuses a different testimony', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async withdrawTestimony() {
        return {testimony_id: 'testimony-other', dispatch: false, live_email: false, published: false, withdrawn: true};
      },
      async getTestimony() {
        reads += 1;
        return {testimony_id: 'testimony-aaaaaaaa', dispatch: false, live_email: false, published: false, withdrawn: true};
      },
      async searchTestimonies() {
        reads += 1;
        return {dispatch: false, live_email: false, items: []};
      }
    }
  });
  const withdrawn = shell.withdrawTestimony('testimony-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await withdrawn;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks testimony reload refuses a different testimony', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async withdrawTestimony() {
        return {testimony_id: 'testimony-aaaaaaaa', dispatch: false, live_email: false, published: false, withdrawn: true};
      },
      async getTestimony() {
        reads += 1;
        return {testimony_id: 'testimony-other', dispatch: false, live_email: false, published: false, withdrawn: true};
      },
      async searchTestimonies() {
        reads += 1;
        return {dispatch: false, live_email: false, items: []};
      }
    }
  });
  const withdrawn = shell.withdrawTestimony('testimony-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await withdrawn;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks testimony withdraw refuses a withdrawal that did not stick', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async withdrawTestimony() {
        return {testimony_id: 'testimony-aaaaaaaa', dispatch: false, live_email: false, published: false, withdrawn: false};
      },
      async getTestimony() {
        reads += 1;
        return {testimony_id: 'testimony-aaaaaaaa', dispatch: false, live_email: false, published: false, withdrawn: true};
      },
      async searchTestimonies() {
        reads += 1;
        return {dispatch: false, live_email: false, items: []};
      }
    }
  });
  const withdrawn = shell.withdrawTestimony('testimony-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await withdrawn;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks testimony reload refuses a withdrawal that did not stick', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async withdrawTestimony() {
        return {testimony_id: 'testimony-aaaaaaaa', dispatch: false, live_email: false, published: false, withdrawn: true};
      },
      async getTestimony() {
        return {testimony_id: 'testimony-aaaaaaaa', dispatch: false, live_email: false, published: false, withdrawn: false};
      },
      async searchTestimonies() {
        reads += 1;
        return {dispatch: false, live_email: false, items: []};
      }
    }
  });
  const withdrawn = shell.withdrawTestimony('testimony-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await withdrawn;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks testimony withdraw refuses a still-published reload', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async withdrawTestimony() {
        return {testimony_id: 'testimony-aaaaaaaa', dispatch: false, live_email: false, published: false, withdrawn: true};
      },
      async getTestimony() {
        return {testimony_id: 'testimony-aaaaaaaa', dispatch: false, live_email: false, published: true, withdrawn: true};
      },
      async searchTestimonies() {
        reads += 1;
        return {dispatch: false, live_email: false, items: []};
      }
    }
  });
  const withdrawn = shell.withdrawTestimony('testimony-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await withdrawn;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks testimony search refuses a withdrawal that did not stick', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async withdrawTestimony() {
        return {testimony_id: 'testimony-aaaaaaaa', dispatch: false, live_email: false, published: false, withdrawn: true};
      },
      async getTestimony() {
        reads += 1;
        return {testimony_id: 'testimony-aaaaaaaa', dispatch: false, live_email: false, published: false, withdrawn: true};
      },
      async searchTestimonies() {
        return {
          dispatch: false,
          live_email: false,
          items: [{
            testimony_id: 'testimony-aaaaaaaa',
            dispatch: false,
            live_email: false,
            published: false,
            withdrawn: false
          }]
        };
      }
    }
  });
  const withdrawn = shell.withdrawTestimony('testimony-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await withdrawn;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks testimony search refuses a still-published testimony', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async withdrawTestimony() {
        return {testimony_id: 'testimony-aaaaaaaa', dispatch: false, live_email: false, published: false, withdrawn: true};
      },
      async getTestimony() {
        reads += 1;
        return {testimony_id: 'testimony-aaaaaaaa', dispatch: false, live_email: false, published: false, withdrawn: true};
      },
      async searchTestimonies() {
        return {
          dispatch: false,
          live_email: false,
          items: [{
            testimony_id: 'testimony-aaaaaaaa',
            dispatch: false,
            live_email: false,
            published: true,
            withdrawn: true
          }]
        };
      }
    }
  });
  const withdrawn = shell.withdrawTestimony('testimony-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await withdrawn;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks request save refuses a non-Catholic scope', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          faith_scope: 'OTHER',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        reads += 1;
        return {items: [], faith_scope: 'CATHOLIC', dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'SUBMITTED', for_self: true, faith_scope: 'CATHOLIC', routing: 'HUMAN', dispatch: false, live_email: false};
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks request reload refuses a non-Catholic scope', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          faith_scope: 'CATHOLIC',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{request_id: 'req-aaaaaaaa', status: 'SUBMITTED', for_self: true, faith_scope: 'CATHOLIC', routing: 'HUMAN', dispatch: false}],
          faith_scope: 'CATHOLIC',
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: true,
          faith_scope: 'OTHER',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks request save refuses a status that is not submitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'ASSIGNED', for_self: true, routing: 'HUMAN', dispatch: false, live_email: false, immediate_availability_promised: false};
      },
      async listRequests() {
        reads += 1;
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'SUBMITTED', for_self: true, routing: 'HUMAN', dispatch: false, live_email: false};
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks request reload refuses a request for someone else', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'SUBMITTED', for_self: true, routing: 'HUMAN', dispatch: false, live_email: false, immediate_availability_promised: false};
      },
      async listRequests() {
        return {items: [{request_id: 'req-aaaaaaaa', status: 'SUBMITTED', routing: 'HUMAN', dispatch: false}], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'SUBMITTED', for_self: false, routing: 'HUMAN', dispatch: false, live_email: false, immediate_availability_promised: false};
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks request save refuses a different summary', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          summary: 'A different visit.',
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        reads += 1;
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', summary: 'A visit after Mass.', status: 'SUBMITTED', for_self: true, routing: 'HUMAN', dispatch: false, live_email: false, immediate_availability_promised: false};
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks request reload refuses a different summary', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          summary: 'A visit after Mass.',
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          summary: 'A different visit.',
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks on-behalf save refuses a different summary', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          summary: 'A different visit.',
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        reads += 1;
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', summary: 'A visit after Mass.', status: 'SUBMITTED', for_self: false, routing: 'HUMAN', dispatch: false, live_email: false, immediate_availability_promised: false};
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitOnBehalf();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks request save refuses a different category', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          summary: 'A visit after Mass.',
          category: 'ANOINTING',
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        reads += 1;
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', summary: 'A visit after Mass.', category: 'PRIEST_ASSISTANCE', status: 'SUBMITTED', for_self: true, routing: 'HUMAN', dispatch: false, live_email: false, immediate_availability_promised: false};
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks request reload refuses a different category', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          summary: 'A visit after Mass.',
          category: 'PRIEST_ASSISTANCE',
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          summary: 'A visit after Mass.',
          category: 'ANOINTING',
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks on-behalf save refuses a different category', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          summary: 'A visit after Mass.',
          category: 'PRIEST_ASSISTANCE',
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        reads += 1;
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', summary: 'A visit after Mass.', category: 'HOMEBOUND_COMMUNION', status: 'SUBMITTED', for_self: false, routing: 'HUMAN', dispatch: false, live_email: false, immediate_availability_promised: false};
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitOnBehalf();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks on-behalf save refuses a different authority note', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          summary: 'A visit after Mass.',
          category: 'HOMEBOUND_COMMUNION',
          authority_note: 'A different note.',
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        reads += 1;
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', summary: 'A visit after Mass.', category: 'HOMEBOUND_COMMUNION', authority_note: 'Requesting for a household member with their consent. No dispatch.', status: 'SUBMITTED', for_self: false, routing: 'HUMAN', dispatch: false, live_email: false, immediate_availability_promised: false};
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitOnBehalf();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks on-behalf reload refuses a different authority note', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          summary: 'A visit after Mass.',
          category: 'HOMEBOUND_COMMUNION',
          authority_note: 'Requesting for a household member with their consent. No dispatch.',
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          summary: 'A visit after Mass.',
          category: 'HOMEBOUND_COMMUNION',
          authority_note: 'A different note.',
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitOnBehalf();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks request reload refuses a different request', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'SUBMITTED', for_self: true, routing: 'HUMAN', dispatch: false, live_email: false, immediate_availability_promised: false};
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-other', status: 'SUBMITTED', for_self: true, routing: 'HUMAN', dispatch: false, live_email: false, immediate_availability_promised: false};
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks request reload refuses a different requester', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: 'member-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: 'member-bbbbbbbb',
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks request reload keeps the request when the requester is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: 'member-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const done = await shell.submitRequest();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Submitted for human priest routing/i);
});

test('MyWorks request reload refuses a different content hash', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: 'member-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: 'member-aaaaaaaa',
          content_hash: 'hash-bbbbbbbb',
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks request reload keeps the request when the content hash is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: 'member-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: 'member-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const done = await shell.submitRequest();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Submitted for human priest routing/i);
});

test('MyWorks request reload refuses a different content version', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          content_version: 1,
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          content_version: 0,
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks request reload refuses a content version marked zero', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          content_version: 0,
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          content_version: 1,
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks request reload keeps the request when the content version is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          content_version: 1,
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const done = await shell.submitRequest();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Submitted for human priest routing/i);
});

test('MyWorks request reload refuses a different urgency', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          content_version: 1,
          urgency: 'ROUTINE',
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          content_version: 1,
          urgency: 'URGENT',
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks request reload keeps the request when the urgency is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          content_version: 1,
          urgency: 'ROUTINE',
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          content_version: 1,
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const done = await shell.submitRequest();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Submitted for human priest routing/i);
});

test('MyWorks request reload refuses a different emergency guidance flag', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          urgency: 'ROUTINE',
          emergency_guidance_shown: false,
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          urgency: 'ROUTINE',
          emergency_guidance_shown: true,
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks request reload refuses an emergency guidance flag marked false', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          urgency: 'ROUTINE',
          emergency_guidance_shown: true,
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          urgency: 'ROUTINE',
          emergency_guidance_shown: false,
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks request reload keeps the request when the emergency guidance flag is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          urgency: 'ROUTINE',
          emergency_guidance_shown: false,
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          urgency: 'ROUTINE',
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const done = await shell.submitRequest();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Submitted for human priest routing/i);
});

test('MyWorks request list refuses a different requester', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: 'member-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            requester_subject: 'member-bbbbbbbb',
            status: 'SUBMITTED',
            for_self: true,
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: 'member-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks request list keeps the request when the requester is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: 'member-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            status: 'SUBMITTED',
            for_self: true,
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const done = await shell.submitRequest();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Submitted for human priest routing/i);
  assert.equal(reads, 1);
});

test('MyWorks request list refuses a different content hash', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: 'member-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            requester_subject: 'member-aaaaaaaa',
            content_hash: 'hash-bbbbbbbb',
            status: 'SUBMITTED',
            for_self: true,
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: 'member-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks request list keeps the request when the content hash is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: 'member-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            requester_subject: 'member-aaaaaaaa',
            status: 'SUBMITTED',
            for_self: true,
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: 'member-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const done = await shell.submitRequest();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Submitted for human priest routing/i);
  assert.equal(reads, 1);
});

test('MyWorks request list refuses a different content version', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          content_version: 1,
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            content_hash: 'hash-aaaaaaaa',
            content_version: 2,
            status: 'SUBMITTED',
            for_self: true,
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          content_version: 1,
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks request list refuses a content version marked zero', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          content_version: 0,
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            content_hash: 'hash-aaaaaaaa',
            content_version: 1,
            status: 'SUBMITTED',
            for_self: true,
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          content_version: 0,
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks request list keeps the request when the content version is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          content_version: 1,
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            content_hash: 'hash-aaaaaaaa',
            status: 'SUBMITTED',
            for_self: true,
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const done = await shell.submitRequest();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Submitted for human priest routing/i);
  assert.equal(reads, 1);
});

test('MyWorks request list refuses a different urgency', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          content_version: 1,
          urgency: 'ROUTINE',
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            content_version: 1,
            urgency: 'URGENT',
            status: 'SUBMITTED',
            for_self: true,
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          content_version: 1,
          urgency: 'ROUTINE',
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks request list keeps the request when the urgency is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          content_version: 1,
          urgency: 'ROUTINE',
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            content_version: 1,
            status: 'SUBMITTED',
            for_self: true,
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          content_version: 1,
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const done = await shell.submitRequest();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Submitted for human priest routing/i);
  assert.equal(reads, 1);
});

test('MyWorks request list refuses a different emergency guidance flag', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          urgency: 'ROUTINE',
          emergency_guidance_shown: false,
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            urgency: 'ROUTINE',
            emergency_guidance_shown: true,
            status: 'SUBMITTED',
            for_self: true,
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          urgency: 'ROUTINE',
          emergency_guidance_shown: false,
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks request list refuses an emergency guidance flag marked false', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          urgency: 'ROUTINE',
          emergency_guidance_shown: true,
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            urgency: 'ROUTINE',
            emergency_guidance_shown: false,
            status: 'SUBMITTED',
            for_self: true,
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          urgency: 'ROUTINE',
          emergency_guidance_shown: true,
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks request list keeps the request when the emergency guidance flag is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          urgency: 'ROUTINE',
          emergency_guidance_shown: false,
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            urgency: 'ROUTINE',
            status: 'SUBMITTED',
            for_self: true,
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          urgency: 'ROUTINE',
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const done = await shell.submitRequest();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Submitted for human priest routing/i);
  assert.equal(reads, 1);
});

test('MyWorks request list refuses a different emergency guidance text', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          emergency_guidance: 'Call the parish office.',
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            emergency_guidance: 'Call 911 for an emergency.',
            status: 'SUBMITTED',
            for_self: true,
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          emergency_guidance: 'Call the parish office.',
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks request list keeps the request when the emergency guidance text is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          emergency_guidance: 'Call the parish office.',
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            status: 'SUBMITTED',
            for_self: true,
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const done = await shell.submitRequest();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Call the parish office/i);
  assert.equal(reads, 1);
});

test('MyWorks request list refuses a receipt authority note', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          authority_note: 'Household consent recorded.',
          urgency: 'ROUTINE',
          emergency_guidance_shown: false,
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            authority_note: 'A different household note.',
            urgency: 'ROUTINE',
            emergency_guidance_shown: false,
            status: 'SUBMITTED',
            for_self: true,
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          authority_note: 'Household consent recorded.',
          urgency: 'ROUTINE',
          emergency_guidance_shown: false,
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks request list refuses a receipt authority note marked empty', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          authority_note: '',
          urgency: 'ROUTINE',
          emergency_guidance_shown: false,
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            authority_note: 'Household consent recorded.',
            urgency: 'ROUTINE',
            emergency_guidance_shown: false,
            status: 'SUBMITTED',
            for_self: true,
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          authority_note: '',
          urgency: 'ROUTINE',
          emergency_guidance_shown: false,
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks request list keeps the request when the receipt authority note is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          urgency: 'ROUTINE',
          emergency_guidance_shown: false,
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            authority_note: 'Household consent recorded.',
            urgency: 'ROUTINE',
            emergency_guidance_shown: false,
            status: 'SUBMITTED',
            for_self: true,
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          urgency: 'ROUTINE',
          emergency_guidance_shown: false,
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const done = await shell.submitRequest();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /human priest routing/i);
  assert.equal(reads, 1);
});

test('MyWorks request reload refuses a receipt authority note', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          authority_note: 'Household consent recorded.',
          urgency: 'ROUTINE',
          emergency_guidance_shown: false,
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          authority_note: 'A different household note.',
          urgency: 'ROUTINE',
          emergency_guidance_shown: false,
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks request reload refuses a receipt authority note marked empty', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          authority_note: '',
          urgency: 'ROUTINE',
          emergency_guidance_shown: false,
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          authority_note: 'Household consent recorded.',
          urgency: 'ROUTINE',
          emergency_guidance_shown: false,
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks request reload keeps the request when the receipt authority note is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          urgency: 'ROUTINE',
          emergency_guidance_shown: false,
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          authority_note: 'Household consent recorded.',
          urgency: 'ROUTINE',
          emergency_guidance_shown: false,
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const done = await shell.submitRequest();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /human priest routing/i);
  assert.equal(reads, 1);
});

test('MyWorks request reload refuses a different emergency guidance text', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          urgency: 'ROUTINE',
          emergency_guidance_shown: false,
          emergency_guidance: 'Call the parish office.',
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          urgency: 'ROUTINE',
          emergency_guidance_shown: false,
          emergency_guidance: 'Call 911 for an emergency.',
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks request reload keeps the request when the emergency guidance text is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          urgency: 'ROUTINE',
          emergency_guidance_shown: false,
          emergency_guidance: 'Call the parish office.',
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          urgency: 'ROUTINE',
          emergency_guidance_shown: false,
          status: 'SUBMITTED',
          for_self: true,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const done = await shell.submitRequest();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Call the parish office/i);
});

test('MyWorks on-behalf reload refuses a different request', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'SUBMITTED', for_self: false, routing: 'HUMAN', dispatch: false, live_email: false, immediate_availability_promised: false};
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-other', status: 'SUBMITTED', for_self: false, routing: 'HUMAN', dispatch: false, live_email: false, immediate_availability_promised: false};
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitOnBehalf();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks on-behalf reload refuses a different requester', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: 'member-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: 'member-bbbbbbbb',
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitOnBehalf();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks on-behalf reload keeps the request when the requester is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: 'member-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const done = await shell.submitOnBehalf();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Submitted on behalf of another person/i);
});

test('MyWorks on-behalf reload refuses a different content hash', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: 'member-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: 'member-aaaaaaaa',
          content_hash: 'hash-bbbbbbbb',
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitOnBehalf();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks on-behalf reload keeps the request when the content hash is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: 'member-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: 'member-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const done = await shell.submitOnBehalf();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Submitted on behalf of another person/i);
});

test('MyWorks on-behalf reload refuses a different content version', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          content_version: 1,
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          content_version: 0,
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitOnBehalf();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks on-behalf reload refuses a content version marked zero', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          content_version: 0,
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          content_version: 1,
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitOnBehalf();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks on-behalf reload keeps the request when the content version is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          content_version: 1,
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const done = await shell.submitOnBehalf();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Submitted on behalf of another person/i);
});

test('MyWorks on-behalf reload refuses a different urgency', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          content_version: 1,
          urgency: 'ROUTINE',
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          content_version: 1,
          urgency: 'URGENT',
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitOnBehalf();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks on-behalf reload keeps the request when the urgency is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          content_version: 1,
          urgency: 'ROUTINE',
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          content_version: 1,
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const done = await shell.submitOnBehalf();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Submitted on behalf of another person/i);
});

test('MyWorks on-behalf reload refuses a different emergency guidance flag', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          urgency: 'ROUTINE',
          emergency_guidance_shown: false,
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          urgency: 'ROUTINE',
          emergency_guidance_shown: true,
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitOnBehalf();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks on-behalf reload refuses an emergency guidance flag marked false', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          urgency: 'ROUTINE',
          emergency_guidance_shown: true,
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          urgency: 'ROUTINE',
          emergency_guidance_shown: false,
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitOnBehalf();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks on-behalf reload keeps the request when the emergency guidance flag is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          urgency: 'ROUTINE',
          emergency_guidance_shown: false,
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          urgency: 'ROUTINE',
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const done = await shell.submitOnBehalf();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Submitted on behalf of another person/i);
});

test('MyWorks on-behalf reload refuses a different emergency guidance text', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          urgency: 'ROUTINE',
          emergency_guidance_shown: false,
          emergency_guidance: 'Call the parish office.',
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          urgency: 'ROUTINE',
          emergency_guidance_shown: false,
          emergency_guidance: 'Call 911 for an emergency.',
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitOnBehalf();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks on-behalf reload keeps the request when the emergency guidance text is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          urgency: 'ROUTINE',
          emergency_guidance_shown: false,
          emergency_guidance: 'Call the parish office.',
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          urgency: 'ROUTINE',
          emergency_guidance_shown: false,
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const done = await shell.submitOnBehalf();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Submitted on behalf of another person/i);
});

test('MyWorks on-behalf list refuses a different requester', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: 'member-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            requester_subject: 'member-bbbbbbbb',
            status: 'SUBMITTED',
            for_self: false,
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: 'member-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitOnBehalf();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks on-behalf list keeps the request when the requester is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: 'member-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            status: 'SUBMITTED',
            for_self: false,
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const done = await shell.submitOnBehalf();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Submitted on behalf of another person/i);
  assert.equal(reads, 1);
});

test('MyWorks on-behalf list refuses a different content hash', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: 'member-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            requester_subject: 'member-aaaaaaaa',
            content_hash: 'hash-bbbbbbbb',
            status: 'SUBMITTED',
            for_self: false,
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: 'member-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitOnBehalf();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks on-behalf list keeps the request when the content hash is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: 'member-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            requester_subject: 'member-aaaaaaaa',
            status: 'SUBMITTED',
            for_self: false,
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: 'member-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const done = await shell.submitOnBehalf();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Submitted on behalf of another person/i);
  assert.equal(reads, 1);
});

test('MyWorks on-behalf list refuses a different content version', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          content_version: 1,
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            content_hash: 'hash-aaaaaaaa',
            content_version: 2,
            status: 'SUBMITTED',
            for_self: false,
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          content_version: 1,
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitOnBehalf();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks on-behalf list refuses a content version marked zero', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          content_version: 0,
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            content_hash: 'hash-aaaaaaaa',
            content_version: 1,
            status: 'SUBMITTED',
            for_self: false,
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          content_version: 0,
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitOnBehalf();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks on-behalf list keeps the request when the content version is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          content_version: 1,
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            content_hash: 'hash-aaaaaaaa',
            status: 'SUBMITTED',
            for_self: false,
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const done = await shell.submitOnBehalf();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Submitted on behalf of another person/i);
  assert.equal(reads, 1);
});

test('MyWorks on-behalf list refuses a different urgency', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          content_version: 1,
          urgency: 'ROUTINE',
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            content_version: 1,
            urgency: 'URGENT',
            status: 'SUBMITTED',
            for_self: false,
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          content_version: 1,
          urgency: 'ROUTINE',
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitOnBehalf();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks on-behalf list keeps the request when the urgency is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          content_version: 1,
          urgency: 'ROUTINE',
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            content_version: 1,
            status: 'SUBMITTED',
            for_self: false,
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          content_version: 1,
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const done = await shell.submitOnBehalf();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Submitted on behalf of another person/i);
  assert.equal(reads, 1);
});

test('MyWorks on-behalf list refuses a different emergency guidance flag', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          urgency: 'ROUTINE',
          emergency_guidance_shown: false,
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            urgency: 'ROUTINE',
            emergency_guidance_shown: true,
            status: 'SUBMITTED',
            for_self: false,
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          urgency: 'ROUTINE',
          emergency_guidance_shown: false,
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitOnBehalf();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks on-behalf list refuses an emergency guidance flag marked false', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          urgency: 'ROUTINE',
          emergency_guidance_shown: true,
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            urgency: 'ROUTINE',
            emergency_guidance_shown: false,
            status: 'SUBMITTED',
            for_self: false,
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          urgency: 'ROUTINE',
          emergency_guidance_shown: true,
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitOnBehalf();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks on-behalf list keeps the request when the emergency guidance flag is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          urgency: 'ROUTINE',
          emergency_guidance_shown: false,
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            urgency: 'ROUTINE',
            status: 'SUBMITTED',
            for_self: false,
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          urgency: 'ROUTINE',
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const done = await shell.submitOnBehalf();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Submitted on behalf of another person/i);
  assert.equal(reads, 1);
});

test('MyWorks on-behalf list refuses a different emergency guidance text', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          emergency_guidance: 'Call the parish office.',
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            emergency_guidance: 'Call 911 for an emergency.',
            status: 'SUBMITTED',
            for_self: false,
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          emergency_guidance: 'Call the parish office.',
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitOnBehalf();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks on-behalf list keeps the request when the emergency guidance text is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          emergency_guidance: 'Call the parish office.',
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            status: 'SUBMITTED',
            for_self: false,
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: false,
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const done = await shell.submitOnBehalf();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Submitted on behalf of another person/i);
  assert.equal(reads, 1);
});

test('MyWorks request cancel reload refuses a receipt emergency guidance text', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          emergency_guidance: 'Call local emergency services.',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          emergency_guidance: 'A different guidance text.',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks request cancel reload keeps the request when the receipt emergency guidance text is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          emergency_guidance: 'Call local emergency services.',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('MyWorks request cancel reload refuses a receipt emergency guidance flag', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          emergency_guidance_shown: true,
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          emergency_guidance_shown: false,
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks request cancel reload refuses a receipt emergency guidance flag marked false', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          emergency_guidance_shown: false,
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          emergency_guidance_shown: true,
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks request cancel reload keeps the request when the receipt emergency guidance flag is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          emergency_guidance_shown: true,
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('MyWorks request cancel reload refuses a receipt authority note', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          authority_note: 'Parish office asked.',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          authority_note: 'A different note.',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks request cancel reload keeps the request when the receipt authority note is empty', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          authority_note: '',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          authority_note: 'Parish office asked.',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('MyWorks request cancel reload keeps the request when the receipt authority note is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          authority_note: 'Parish office asked.',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('MyWorks request cancel reload refuses a receipt for self flag', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          for_self: true,
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          for_self: false,
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks request cancel reload refuses a receipt for self flag marked false', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          for_self: false,
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          for_self: true,
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks request cancel reload keeps the request when the receipt for self flag is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          for_self: true,
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('MyWorks request cancel reload refuses a receipt summary', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          summary: 'Visit after Mass.',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          summary: 'A different note.',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks request cancel reload refuses a receipt summary marked empty', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          summary: '',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          summary: 'Visit after Mass.',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks request cancel reload keeps the request when the receipt summary is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          summary: 'Visit after Mass.',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('MyWorks request cancel reload refuses a receipt urgency', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          urgency: 'ROUTINE',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          urgency: 'SOON',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks request cancel reload refuses a receipt urgency marked empty', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          urgency: '',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          urgency: 'ROUTINE',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks request cancel reload keeps the request when the receipt urgency is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          urgency: 'ROUTINE',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('MyWorks request cancel reload refuses a receipt category', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          category: 'PRIEST_ASSISTANCE',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          category: 'PARISH_HELP',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks request cancel reload refuses a receipt category marked empty', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          category: '',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          category: 'PRIEST_ASSISTANCE',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks request cancel reload keeps the request when the receipt category is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          category: 'PRIEST_ASSISTANCE',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('MyWorks request cancel reload refuses a receipt requester subject', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: 'ada@example.test',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: 'other@example.test',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks request cancel reload refuses a receipt requester subject marked empty', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: '',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: 'ada@example.test',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks request cancel reload keeps the request when the receipt requester subject is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: 'ada@example.test',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('MyWorks request cancel reload refuses a receipt content hash', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          content_hash: 'a'.repeat(64),
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          content_hash: 'b'.repeat(64),
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks request cancel reload keeps the request when the receipt content hash is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          content_hash: 'a'.repeat(64),
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('MyWorks request cancel list refuses a receipt created time', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          created_at: 1700000000,
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            created_at: 1700003600,
            status: 'CANCELLED',
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          created_at: 1700000000,
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks request cancel list refuses a receipt created time marked zero', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          created_at: 0,
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            created_at: 120,
            status: 'CANCELLED',
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          created_at: 0,
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks request cancel list keeps the request when the receipt created time is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            created_at: 1700000000,
            status: 'CANCELLED',
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          created_at: 1700000000,
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('MyWorks request cancel reload refuses a receipt created time', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          created_at: 1700000000,
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          created_at: 1700003600,
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks request cancel reload refuses a receipt created time marked zero', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          created_at: 0,
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          created_at: 120,
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks request cancel reload keeps the request when the receipt created time is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          created_at: 1700000000,
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('MyWorks request cancel list refuses a receipt emergency guidance text', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          emergency_guidance: 'Call local emergency services.',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            emergency_guidance: 'A different guidance text.',
            status: 'CANCELLED',
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          emergency_guidance: 'Call local emergency services.',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks request cancel list keeps the request when the receipt emergency guidance text is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            emergency_guidance: 'Call local emergency services.',
            status: 'CANCELLED',
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          emergency_guidance: 'Call local emergency services.',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('MyWorks request cancel list refuses a receipt emergency guidance flag', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          emergency_guidance_shown: true,
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            emergency_guidance_shown: false,
            status: 'CANCELLED',
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          emergency_guidance_shown: true,
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks request cancel list refuses a receipt emergency guidance flag marked false', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          emergency_guidance_shown: false,
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            emergency_guidance_shown: true,
            status: 'CANCELLED',
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          emergency_guidance_shown: false,
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks request cancel list keeps the request when the receipt emergency guidance flag is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            emergency_guidance_shown: true,
            status: 'CANCELLED',
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          emergency_guidance_shown: true,
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('MyWorks request cancel list refuses a receipt authority note', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          authority_note: 'Parish office asked.',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            authority_note: 'A different note.',
            status: 'CANCELLED',
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          authority_note: 'Parish office asked.',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks request cancel list keeps the request when the receipt authority note is empty', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          authority_note: '',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            authority_note: 'Parish office asked.',
            status: 'CANCELLED',
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          authority_note: 'Parish office asked.',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('MyWorks request cancel list keeps the request when the receipt authority note is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            authority_note: 'Parish office asked.',
            status: 'CANCELLED',
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          authority_note: 'Parish office asked.',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('MyWorks request cancel list refuses a receipt for self flag', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          for_self: true,
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            for_self: false,
            status: 'CANCELLED',
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          for_self: true,
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks request cancel list refuses a receipt for self flag marked false', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          for_self: false,
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            for_self: true,
            status: 'CANCELLED',
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          for_self: false,
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks request cancel list keeps the request when the receipt for self flag is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            for_self: true,
            status: 'CANCELLED',
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          for_self: true,
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('MyWorks request cancel list refuses a receipt summary', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          summary: 'Visit after Mass.',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            summary: 'A different note.',
            status: 'CANCELLED',
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          summary: 'Visit after Mass.',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks request cancel list refuses a receipt summary marked empty', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          summary: '',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            summary: 'Visit after Mass.',
            status: 'CANCELLED',
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          summary: '',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks request cancel list keeps the request when the receipt summary is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            summary: 'Visit after Mass.',
            status: 'CANCELLED',
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          summary: 'Visit after Mass.',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('MyWorks request cancel list refuses a receipt urgency', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          urgency: 'ROUTINE',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            urgency: 'SOON',
            status: 'CANCELLED',
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          urgency: 'ROUTINE',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks request cancel list refuses a receipt urgency marked empty', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          urgency: '',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            urgency: 'ROUTINE',
            status: 'CANCELLED',
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          urgency: '',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks request cancel list keeps the request when the receipt urgency is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            urgency: 'ROUTINE',
            status: 'CANCELLED',
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          urgency: 'ROUTINE',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('MyWorks request cancel list refuses a receipt category', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          category: 'PRIEST_ASSISTANCE',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            category: 'PARISH_HELP',
            status: 'CANCELLED',
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          category: 'PRIEST_ASSISTANCE',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks request cancel list refuses a receipt category marked empty', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          category: '',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            category: 'PRIEST_ASSISTANCE',
            status: 'CANCELLED',
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          category: '',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks request cancel list keeps the request when the receipt category is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            category: 'PRIEST_ASSISTANCE',
            status: 'CANCELLED',
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          category: 'PRIEST_ASSISTANCE',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('MyWorks request cancel list refuses a receipt requester subject', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: 'ada@example.test',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            requester_subject: 'other@example.test',
            status: 'CANCELLED',
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: 'ada@example.test',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks request cancel list refuses a receipt requester subject marked empty', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: '',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            requester_subject: 'ada@example.test',
            status: 'CANCELLED',
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: '',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks request cancel list keeps the request when the receipt requester subject is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            requester_subject: 'ada@example.test',
            status: 'CANCELLED',
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: 'ada@example.test',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('MyWorks request cancel list refuses a receipt content hash', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          content_hash: 'a'.repeat(64),
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            content_hash: 'b'.repeat(64),
            status: 'CANCELLED',
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          content_hash: 'a'.repeat(64),
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks request cancel list keeps the request when the receipt content hash is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            content_hash: 'a'.repeat(64),
            status: 'CANCELLED',
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          content_hash: 'a'.repeat(64),
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('MyWorks request cancel list refuses a receipt content version', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          content_version: 2,
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            content_version: 3,
            status: 'CANCELLED',
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          content_version: 2,
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks request cancel list refuses a receipt content version marked zero', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          content_version: 0,
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            content_version: 2,
            status: 'CANCELLED',
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          content_version: 0,
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks request cancel list keeps the request when the receipt content version is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            content_version: 2,
            status: 'CANCELLED',
            routing: 'HUMAN',
            dispatch: false,
            live_email: false,
            immediate_availability_promised: false
          }],
          dispatch: false,
          live_email: false,
          routing: 'HUMAN'
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          content_version: 2,
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('MyWorks request cancel reload refuses a receipt content version', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          content_version: 2,
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          content_version: 3,
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks request cancel reload refuses a receipt content version marked zero', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          content_version: 0,
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          content_version: 2,
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks request cancel reload keeps the request when the receipt content version is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          content_version: 2,
          status: 'CANCELLED',
          routing: 'HUMAN',
          dispatch: false,
          live_email: false,
          immediate_availability_promised: false
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('MyWorks request cancel refuses a different request', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {request_id: 'req-other', status: 'CANCELLED', routing: 'HUMAN', dispatch: false, live_email: false, immediate_availability_promised: false};
      },
      async listRequests() {
        reads += 1;
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'CANCELLED', routing: 'HUMAN', dispatch: false, live_email: false};
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks request reload refuses a different cancelled request', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'CANCELLED', routing: 'HUMAN', dispatch: false, live_email: false, immediate_availability_promised: false};
      },
      async listRequests() {
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-other', status: 'CANCELLED', routing: 'HUMAN', dispatch: false, live_email: false, immediate_availability_promised: false};
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks request cancel refuses a request that stays submitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'SUBMITTED', routing: 'HUMAN', dispatch: false, live_email: false, immediate_availability_promised: false};
      },
      async listRequests() {
        reads += 1;
        return {items: [], dispatch: false, live_email: false, routing: 'HUMAN'};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'CANCELLED', routing: 'HUMAN', dispatch: false, live_email: false};
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks request save refuses live email on the write', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createRequest() {
        return {request_id: 'req-aaaaaaaa', dispatch: false, live_email: true, immediate_availability_promised: false};
      },
      async listRequests() {
        reads += 1;
        return {items: [], dispatch: false, live_email: false};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', dispatch: false, live_email: false};
      }
    }
  });
  shell.setNotes('A visit after Mass.');
  const saved = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks charity save refuses an anonymous handoff', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createCharityIntent() {
        return {
          charity_id: 'charity-aaaaaaaa',
          status: 'INTENT_RECORDED',
          visibility: 'ANONYMOUS',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charity_handoff: true,
          charged: false,
          payment_attempted: false,
          commerce_checkout: false,
          live_email: false,
          dispatch: false
        };
      },
      async listCharityIntents() {
        reads += 1;
        return {items: [], charity_handoff: true, charged: false};
      },
      async getCharityIntent() {
        reads += 1;
        return {charity_id: 'charity-aaaaaaaa', charged: false};
      }
    }
  });
  const saved = shell.submitCharityIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks charity save refuses a different amount', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createCharityIntent() {
        return {
          charity_id: 'charity-aaaaaaaa',
          intent_id: 'charity-aaaaaaaa',
          amount_cents: 250,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charity_handoff: true,
          charged: false,
          payment_attempted: false,
          commerce_checkout: false,
          live_email: false,
          dispatch: false
        };
      },
      async listCharityIntents() {
        reads += 1;
        return {items: [], charity_handoff: true, charged: false, live_email: false, dispatch: false};
      },
      async getCharityIntent() {
        reads += 1;
        return {
          charity_id: 'charity-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charity_handoff: true,
          charged: false
        };
      }
    }
  });
  const saved = shell.submitCharityIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks charity list refuses a different donor reference', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createCharityIntent() {
        return {
          charity_id: 'charity-aaaaaaaa',
          intent_id: 'charity-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          donor_reference: 'NA-DON-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charity_handoff: true,
          charged: false,
          payment_attempted: false,
          commerce_checkout: false,
          live_email: false,
          dispatch: false
        };
      },
      async listCharityIntents() {
        return {
          charity_handoff: true,
          charged: false,
          live_email: false,
          dispatch: false,
          items: [{
            charity_id: 'charity-aaaaaaaa',
            intent_id: 'charity-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            donor_reference: 'NA-DON-bbbbbbbb',
            amount_cents: 100,
            status: 'INTENT_RECORDED',
            visibility: 'NAMED',
            faith_scope: 'CATHOLIC',
            cadence: 'ONE_TIME',
            currency_code: 'USD',
            charity_handoff: true,
            charged: false,
            payment_attempted: false,
            commerce_checkout: false,
            live_email: false,
            dispatch: false
          }]
        };
      },
      async getCharityIntent() {
        reads += 1;
        return {
          charity_id: 'charity-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          donor_reference: 'NA-DON-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charity_handoff: true,
          charged: false
        };
      }
    }
  });
  const saved = shell.submitCharityIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks charity list keeps the handoff when the donor reference is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createCharityIntent() {
        return {
          charity_id: 'charity-aaaaaaaa',
          intent_id: 'charity-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          donor_reference: 'NA-DON-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charity_handoff: true,
          charged: false,
          payment_attempted: false,
          commerce_checkout: false,
          live_email: false,
          dispatch: false
        };
      },
      async listCharityIntents() {
        return {
          charity_handoff: true,
          charged: false,
          live_email: false,
          dispatch: false,
          items: [{
            charity_id: 'charity-aaaaaaaa',
            intent_id: 'charity-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 100,
            status: 'INTENT_RECORDED',
            visibility: 'NAMED',
            faith_scope: 'CATHOLIC',
            cadence: 'ONE_TIME',
            currency_code: 'USD',
            charity_handoff: true,
            charged: false,
            payment_attempted: false,
            commerce_checkout: false,
            live_email: false,
            dispatch: false
          }]
        };
      },
      async getCharityIntent() {
        reads += 1;
        return {
          charity_id: 'charity-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          donor_reference: 'NA-DON-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charity_handoff: true,
          charged: false
        };
      }
    }
  });
  const done = await shell.submitCharityIntent();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Uncharged Offertory charity handoff recorded/i);
  assert.equal(reads, 1);
});

test('MyWorks charity list refuses a different fund', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createCharityIntent() {
        return {
          charity_id: 'charity-aaaaaaaa',
          intent_id: 'charity-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charity_handoff: true,
          charged: false,
          payment_attempted: false,
          commerce_checkout: false,
          live_email: false,
          dispatch: false
        };
      },
      async listCharityIntents() {
        return {
          charity_handoff: true,
          charged: false,
          live_email: false,
          dispatch: false,
          items: [{
            charity_id: 'charity-aaaaaaaa',
            intent_id: 'charity-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            fund_id: 'fund-bbbbbbbb',
            amount_cents: 100,
            status: 'INTENT_RECORDED',
            visibility: 'NAMED',
            faith_scope: 'CATHOLIC',
            cadence: 'ONE_TIME',
            currency_code: 'USD',
            charity_handoff: true,
            charged: false,
            payment_attempted: false,
            commerce_checkout: false,
            live_email: false,
            dispatch: false
          }]
        };
      },
      async getCharityIntent() {
        reads += 1;
        return {
          charity_id: 'charity-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charity_handoff: true,
          charged: false
        };
      }
    }
  });
  const saved = shell.submitCharityIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks charity list keeps the handoff when the fund is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createCharityIntent() {
        return {
          charity_id: 'charity-aaaaaaaa',
          intent_id: 'charity-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charity_handoff: true,
          charged: false,
          payment_attempted: false,
          commerce_checkout: false,
          live_email: false,
          dispatch: false
        };
      },
      async listCharityIntents() {
        return {
          charity_handoff: true,
          charged: false,
          live_email: false,
          dispatch: false,
          items: [{
            charity_id: 'charity-aaaaaaaa',
            intent_id: 'charity-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            amount_cents: 100,
            status: 'INTENT_RECORDED',
            visibility: 'NAMED',
            faith_scope: 'CATHOLIC',
            cadence: 'ONE_TIME',
            currency_code: 'USD',
            charity_handoff: true,
            charged: false,
            payment_attempted: false,
            commerce_checkout: false,
            live_email: false,
            dispatch: false
          }]
        };
      },
      async getCharityIntent() {
        reads += 1;
        return {
          charity_id: 'charity-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charity_handoff: true,
          charged: false
        };
      }
    }
  });
  const done = await shell.submitCharityIntent();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Uncharged Offertory charity handoff recorded/i);
  assert.equal(reads, 1);
});

test('MyWorks charity list refuses a different parish', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createCharityIntent() {
        return {
          charity_id: 'charity-aaaaaaaa',
          intent_id: 'charity-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charity_handoff: true,
          charged: false,
          payment_attempted: false,
          commerce_checkout: false,
          live_email: false,
          dispatch: false
        };
      },
      async listCharityIntents() {
        return {
          charity_handoff: true,
          charged: false,
          live_email: false,
          dispatch: false,
          items: [{
            charity_id: 'charity-aaaaaaaa',
            intent_id: 'charity-aaaaaaaa',
            parish_id: 'parish-bbbbbbbb',
            amount_cents: 100,
            status: 'INTENT_RECORDED',
            visibility: 'NAMED',
            faith_scope: 'CATHOLIC',
            cadence: 'ONE_TIME',
            currency_code: 'USD',
            charity_handoff: true,
            charged: false,
            payment_attempted: false,
            commerce_checkout: false,
            live_email: false,
            dispatch: false
          }]
        };
      },
      async getCharityIntent() {
        reads += 1;
        return {
          charity_id: 'charity-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charity_handoff: true,
          charged: false
        };
      }
    }
  });
  const saved = shell.submitCharityIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks charity list keeps the handoff when the parish is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createCharityIntent() {
        return {
          charity_id: 'charity-aaaaaaaa',
          intent_id: 'charity-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charity_handoff: true,
          charged: false,
          payment_attempted: false,
          commerce_checkout: false,
          live_email: false,
          dispatch: false
        };
      },
      async listCharityIntents() {
        return {
          charity_handoff: true,
          charged: false,
          live_email: false,
          dispatch: false,
          items: [{
            charity_id: 'charity-aaaaaaaa',
            intent_id: 'charity-aaaaaaaa',
            amount_cents: 100,
            status: 'INTENT_RECORDED',
            visibility: 'NAMED',
            faith_scope: 'CATHOLIC',
            cadence: 'ONE_TIME',
            currency_code: 'USD',
            charity_handoff: true,
            charged: false,
            payment_attempted: false,
            commerce_checkout: false,
            live_email: false,
            dispatch: false
          }]
        };
      },
      async getCharityIntent() {
        reads += 1;
        return {
          charity_id: 'charity-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charity_handoff: true,
          charged: false
        };
      }
    }
  });
  const done = await shell.submitCharityIntent();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Uncharged Offertory charity handoff recorded/i);
  assert.equal(reads, 1);
});

test('MyWorks charity list refuses a different amount', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createCharityIntent() {
        return {
          charity_id: 'charity-aaaaaaaa',
          intent_id: 'charity-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charity_handoff: true,
          charged: false,
          payment_attempted: false,
          commerce_checkout: false,
          live_email: false,
          dispatch: false
        };
      },
      async listCharityIntents() {
        return {
          charity_handoff: true,
          charged: false,
          live_email: false,
          dispatch: false,
          items: [{
            charity_id: 'charity-aaaaaaaa',
            intent_id: 'charity-aaaaaaaa',
            amount_cents: 250,
            status: 'INTENT_RECORDED',
            visibility: 'NAMED',
            faith_scope: 'CATHOLIC',
            cadence: 'ONE_TIME',
            currency_code: 'USD',
            charity_handoff: true,
            charged: false,
            payment_attempted: false,
            commerce_checkout: false,
            live_email: false,
            dispatch: false
          }]
        };
      },
      async getCharityIntent() {
        reads += 1;
        return {
          charity_id: 'charity-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charity_handoff: true,
          charged: false
        };
      }
    }
  });
  const saved = shell.submitCharityIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks charity reload refuses a different donor reference', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createCharityIntent() {
        return {
          charity_id: 'charity-aaaaaaaa',
          intent_id: 'charity-aaaaaaaa',
          donor_reference: 'NA-DON-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charity_handoff: true,
          charged: false,
          payment_attempted: false,
          commerce_checkout: false,
          live_email: false,
          dispatch: false
        };
      },
      async listCharityIntents() {
        return {items: [], charity_handoff: true, charged: false, live_email: false, dispatch: false};
      },
      async getCharityIntent() {
        reads += 1;
        return {
          charity_id: 'charity-aaaaaaaa',
          intent_id: 'charity-aaaaaaaa',
          donor_reference: 'NA-DON-bbbbbbbb',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charity_handoff: true,
          charged: false,
          payment_attempted: false,
          commerce_checkout: false,
          live_email: false,
          dispatch: false
        };
      }
    }
  });
  const saved = shell.submitCharityIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks charity reload allows an omitted donor reference', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createCharityIntent() {
        return {
          charity_id: 'charity-aaaaaaaa',
          intent_id: 'charity-aaaaaaaa',
          donor_reference: 'NA-DON-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charity_handoff: true,
          charged: false,
          payment_attempted: false,
          commerce_checkout: false,
          live_email: false,
          dispatch: false
        };
      },
      async listCharityIntents() {
        return {items: [], charity_handoff: true, charged: false, live_email: false, dispatch: false};
      },
      async getCharityIntent() {
        reads += 1;
        return {
          charity_id: 'charity-aaaaaaaa',
          intent_id: 'charity-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charity_handoff: true,
          charged: false,
          payment_attempted: false,
          commerce_checkout: false,
          live_email: false,
          dispatch: false
        };
      }
    }
  });
  const done = await shell.submitCharityIntent();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /charity handoff recorded/i);
  assert.equal(reads, 1);
});

test('MyWorks charity reload refuses a different fund', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createCharityIntent() {
        return {
          charity_id: 'charity-aaaaaaaa',
          intent_id: 'charity-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charity_handoff: true,
          charged: false,
          payment_attempted: false,
          commerce_checkout: false,
          live_email: false,
          dispatch: false
        };
      },
      async listCharityIntents() {
        return {items: [], charity_handoff: true, charged: false, live_email: false, dispatch: false};
      },
      async getCharityIntent() {
        reads += 1;
        return {
          charity_id: 'charity-aaaaaaaa',
          intent_id: 'charity-aaaaaaaa',
          fund_id: 'fund-bbbbbbbb',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charity_handoff: true,
          charged: false,
          payment_attempted: false,
          commerce_checkout: false,
          live_email: false,
          dispatch: false
        };
      }
    }
  });
  const saved = shell.submitCharityIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks charity reload allows an omitted fund', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createCharityIntent() {
        return {
          charity_id: 'charity-aaaaaaaa',
          intent_id: 'charity-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charity_handoff: true,
          charged: false,
          payment_attempted: false,
          commerce_checkout: false,
          live_email: false,
          dispatch: false
        };
      },
      async listCharityIntents() {
        return {items: [], charity_handoff: true, charged: false, live_email: false, dispatch: false};
      },
      async getCharityIntent() {
        reads += 1;
        return {
          charity_id: 'charity-aaaaaaaa',
          intent_id: 'charity-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charity_handoff: true,
          charged: false,
          payment_attempted: false,
          commerce_checkout: false,
          live_email: false,
          dispatch: false
        };
      }
    }
  });
  const done = await shell.submitCharityIntent();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /charity handoff recorded/i);
  assert.equal(reads, 1);
});

test('MyWorks charity reload refuses a different parish', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createCharityIntent() {
        return {
          charity_id: 'charity-aaaaaaaa',
          intent_id: 'charity-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charity_handoff: true,
          charged: false,
          payment_attempted: false,
          commerce_checkout: false,
          live_email: false,
          dispatch: false
        };
      },
      async listCharityIntents() {
        return {items: [], charity_handoff: true, charged: false, live_email: false, dispatch: false};
      },
      async getCharityIntent() {
        reads += 1;
        return {
          charity_id: 'charity-aaaaaaaa',
          intent_id: 'charity-aaaaaaaa',
          parish_id: 'parish-bbbbbbbb',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charity_handoff: true,
          charged: false,
          payment_attempted: false,
          commerce_checkout: false,
          live_email: false,
          dispatch: false
        };
      }
    }
  });
  const saved = shell.submitCharityIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks charity reload allows an omitted parish', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createCharityIntent() {
        return {
          charity_id: 'charity-aaaaaaaa',
          intent_id: 'charity-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charity_handoff: true,
          charged: false,
          payment_attempted: false,
          commerce_checkout: false,
          live_email: false,
          dispatch: false
        };
      },
      async listCharityIntents() {
        return {items: [], charity_handoff: true, charged: false, live_email: false, dispatch: false};
      },
      async getCharityIntent() {
        reads += 1;
        return {
          charity_id: 'charity-aaaaaaaa',
          intent_id: 'charity-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charity_handoff: true,
          charged: false,
          payment_attempted: false,
          commerce_checkout: false,
          live_email: false,
          dispatch: false
        };
      }
    }
  });
  const done = await shell.submitCharityIntent();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /charity handoff recorded/i);
  assert.equal(reads, 1);
});

test('MyWorks charity reload refuses a different amount', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createCharityIntent() {
        return {
          charity_id: 'charity-aaaaaaaa',
          intent_id: 'charity-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charity_handoff: true,
          charged: false,
          payment_attempted: false,
          commerce_checkout: false,
          live_email: false,
          dispatch: false
        };
      },
      async listCharityIntents() {
        return {items: [], charity_handoff: true, charged: false, live_email: false, dispatch: false};
      },
      async getCharityIntent() {
        reads += 1;
        return {
          charity_id: 'charity-aaaaaaaa',
          intent_id: 'charity-aaaaaaaa',
          amount_cents: 250,
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charity_handoff: true,
          charged: false,
          payment_attempted: false,
          commerce_checkout: false,
          live_email: false,
          dispatch: false
        };
      }
    }
  });
  const saved = shell.submitCharityIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks charity reload refuses a different handoff', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createCharityIntent() {
        return {
          charity_id: 'charity-aaaaaaaa',
          intent_id: 'charity-aaaaaaaa',
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charity_handoff: true,
          charged: false,
          payment_attempted: false,
          commerce_checkout: false,
          live_email: false,
          dispatch: false
        };
      },
      async listCharityIntents() {
        return {items: [], charity_handoff: true, charged: false, live_email: false, dispatch: false};
      },
      async getCharityIntent() {
        reads += 1;
        return {
          charity_id: 'charity-other',
          intent_id: 'charity-other',
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charity_handoff: true,
          charged: false,
          payment_attempted: false,
          commerce_checkout: false,
          live_email: false,
          dispatch: false
        };
      }
    }
  });
  const saved = shell.submitCharityIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks charity reload refuses a handoff that is no longer a handoff', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createCharityIntent() {
        return {
          charity_id: 'charity-aaaaaaaa',
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          currency_code: 'USD',
          charity_handoff: true,
          charged: false,
          payment_attempted: false,
          commerce_checkout: false,
          live_email: false,
          dispatch: false
        };
      },
      async listCharityIntents() {
        return {
          charity_handoff: true,
          charged: false,
          payment_attempted: false,
          commerce_checkout: false,
          live_email: false,
          dispatch: false,
          items: [{
            charity_id: 'charity-aaaaaaaa',
            status: 'INTENT_RECORDED',
            visibility: 'NAMED',
            cadence: 'ONE_TIME',
            currency_code: 'USD',
            charity_handoff: true,
            charged: false,
            payment_attempted: false,
            commerce_checkout: false,
            live_email: false,
            dispatch: false
          }]
        };
      },
      async getCharityIntent() {
        reads += 1;
        return {
          charity_id: 'charity-aaaaaaaa',
          status: 'INTENT_RECORDED',
          visibility: 'NAMED',
          currency_code: 'USD',
          charity_handoff: false,
          charged: false,
          payment_attempted: false,
          commerce_checkout: false,
          live_email: false,
          dispatch: false
        };
      }
    }
  });
  const saved = shell.submitCharityIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks charity save refuses a charged handoff list', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createCharityIntent() {
        return {charity_id: 'charity-aaaaaaaa', charged: false, live_email: false, dispatch: false};
      },
      async listCharityIntents() {
        return {
          charged: false,
          live_email: false,
          dispatch: false,
          items: [{charity_id: 'charity-aaaaaaaa', charged: true, live_email: false, dispatch: false}]
        };
      },
      async getCharityIntent() {
        reads += 1;
        return {charity_id: 'charity-aaaaaaaa', charged: false, live_email: false, dispatch: false};
      }
    }
  });
  const saved = shell.submitCharityIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks charity save refuses a payment attempt on the handoff list', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createCharityIntent() {
        return {charity_id: 'charity-aaaaaaaa', charged: false, payment_attempted: false, live_email: false, dispatch: false};
      },
      async listCharityIntents() {
        return {
          charged: false,
          payment_attempted: false,
          live_email: false,
          dispatch: false,
          items: [{charity_id: 'charity-aaaaaaaa', charged: false, payment_attempted: true, live_email: false, dispatch: false}]
        };
      },
      async getCharityIntent() {
        reads += 1;
        return {charity_id: 'charity-aaaaaaaa', charged: false, payment_attempted: false, live_email: false, dispatch: false};
      }
    }
  });
  const saved = shell.submitCharityIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks charity save refuses a commerce checkout on the handoff list', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createCharityIntent() {
        return {charity_id: 'charity-aaaaaaaa', charged: false, payment_attempted: false, commerce_checkout: false, live_email: false, dispatch: false};
      },
      async listCharityIntents() {
        return {
          charged: false,
          payment_attempted: false,
          commerce_checkout: false,
          live_email: false,
          dispatch: false,
          items: [{
            charity_id: 'charity-aaaaaaaa',
            charged: false,
            payment_attempted: false,
            commerce_checkout: true,
            live_email: false,
            dispatch: false
          }]
        };
      },
      async getCharityIntent() {
        reads += 1;
        return {charity_id: 'charity-aaaaaaaa', charged: false, payment_attempted: false, commerce_checkout: false, live_email: false, dispatch: false};
      }
    }
  });
  const saved = shell.submitCharityIntent();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks intention reload refuses a different owner', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createIntention() {
        return {
          intention_id: 'intention-aaaaaaaa',
          owner_subject: 'member-aaaaaaaa',
          intention_text: 'For the parish.',
          dispatch: false,
          live_email: false,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          moderation_state: 'PRIVATE_ONLY',
          consent_recorded: true
        };
      },
      async listIntentions() {
        return {items: [], dispatch: false, live_email: false, faith_scope: 'CATHOLIC'};
      },
      async getIntention() {
        reads += 1;
        return {
          intention_id: 'intention-aaaaaaaa',
          owner_subject: 'member-bbbbbbbb',
          intention_text: 'For the parish.',
          dispatch: false,
          live_email: false,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          moderation_state: 'PRIVATE_ONLY',
          consent_recorded: true
        };
      }
    }
  });
  shell.setIntentionText('For the parish.');
  const saved = shell.submitIntention();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks intention reload allows an omitted owner', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createIntention() {
        return {
          intention_id: 'intention-aaaaaaaa',
          owner_subject: 'member-aaaaaaaa',
          intention_text: 'For the parish.',
          dispatch: false,
          live_email: false,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          moderation_state: 'PRIVATE_ONLY',
          consent_recorded: true
        };
      },
      async listIntentions() {
        return {items: [], dispatch: false, live_email: false, faith_scope: 'CATHOLIC'};
      },
      async getIntention() {
        reads += 1;
        return {
          intention_id: 'intention-aaaaaaaa',
          intention_text: 'For the parish.',
          dispatch: false,
          live_email: false,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          moderation_state: 'PRIVATE_ONLY',
          consent_recorded: true
        };
      }
    }
  });
  shell.setIntentionText('For the parish.');
  const done = await shell.submitIntention();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Private intention saved/i);
  assert.equal(reads, 1);
});

test('MyWorks intention reload refuses an empty privacy scope', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createIntention() {
        return {
          intention_id: 'intention-aaaaaaaa',
          owner_subject: 'member-aaaaaaaa',
          intention_text: 'For the parish.',
          dispatch: false,
          live_email: false,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          moderation_state: 'PRIVATE_ONLY',
          consent_recorded: true
        };
      },
      async listIntentions() {
        return {items: [], dispatch: false, live_email: false, faith_scope: 'CATHOLIC'};
      },
      async getIntention() {
        reads += 1;
        return {
          intention_id: 'intention-aaaaaaaa',
          owner_subject: 'member-aaaaaaaa',
          intention_text: 'For the parish.',
          dispatch: false,
          live_email: false,
          privacy_scope: '',
          faith_scope: 'CATHOLIC',
          moderation_state: 'PRIVATE_ONLY',
          consent_recorded: true
        };
      }
    }
  });
  shell.setIntentionText('For the parish.');
  const done = await shell.submitIntention();
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks intention reload keeps the intention when the privacy scope is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createIntention() {
        return {
          intention_id: 'intention-aaaaaaaa',
          owner_subject: 'member-aaaaaaaa',
          intention_text: 'For the parish.',
          dispatch: false,
          live_email: false,
          faith_scope: 'CATHOLIC',
          moderation_state: 'PRIVATE_ONLY',
          consent_recorded: true
        };
      },
      async listIntentions() {
        return {items: [], dispatch: false, live_email: false, faith_scope: 'CATHOLIC'};
      },
      async getIntention() {
        reads += 1;
        return {
          intention_id: 'intention-aaaaaaaa',
          owner_subject: 'member-aaaaaaaa',
          intention_text: 'For the parish.',
          dispatch: false,
          live_email: false,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          moderation_state: 'PRIVATE_ONLY',
          consent_recorded: true
        };
      }
    }
  });
  shell.setIntentionText('For the parish.');
  const done = await shell.submitIntention();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Private intention saved/i);
  assert.equal(reads, 1);
});

test('MyWorks intention list refuses an empty privacy scope', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createIntention() {
        return {
          intention_id: 'intention-aaaaaaaa',
          owner_subject: 'member-aaaaaaaa',
          intention_text: 'For the parish.',
          dispatch: false,
          live_email: false,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          moderation_state: 'PRIVATE_ONLY',
          consent_recorded: true
        };
      },
      async listIntentions() {
        return {
          items: [{
            intention_id: 'intention-aaaaaaaa',
            owner_subject: 'member-aaaaaaaa',
            intention_text: 'For the parish.',
            privacy_scope: '',
            faith_scope: 'CATHOLIC',
            moderation_state: 'PRIVATE_ONLY',
            consent_recorded: true
          }],
          dispatch: false,
          live_email: false,
          faith_scope: 'CATHOLIC'
        };
      },
      async getIntention() {
        reads += 1;
        return {
          intention_id: 'intention-aaaaaaaa',
          owner_subject: 'member-aaaaaaaa',
          intention_text: 'For the parish.',
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          moderation_state: 'PRIVATE_ONLY',
          consent_recorded: true
        };
      }
    }
  });
  shell.setIntentionText('For the parish.');
  const done = await shell.submitIntention();
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks intention reload refuses an empty faith scope', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createIntention() {
        return {
          intention_id: 'intention-aaaaaaaa',
          owner_subject: 'member-aaaaaaaa',
          intention_text: 'For the parish.',
          dispatch: false,
          live_email: false,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          moderation_state: 'PRIVATE_ONLY',
          consent_recorded: true
        };
      },
      async listIntentions() {
        return {items: [], dispatch: false, live_email: false, faith_scope: 'CATHOLIC'};
      },
      async getIntention() {
        reads += 1;
        return {
          intention_id: 'intention-aaaaaaaa',
          owner_subject: 'member-aaaaaaaa',
          intention_text: 'For the parish.',
          dispatch: false,
          live_email: false,
          privacy_scope: 'PRIVATE',
          faith_scope: '',
          moderation_state: 'PRIVATE_ONLY',
          consent_recorded: true
        };
      }
    }
  });
  shell.setIntentionText('For the parish.');
  const done = await shell.submitIntention();
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks intention reload keeps the intention when the faith scope is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createIntention() {
        return {
          intention_id: 'intention-aaaaaaaa',
          owner_subject: 'member-aaaaaaaa',
          intention_text: 'For the parish.',
          dispatch: false,
          live_email: false,
          privacy_scope: 'PRIVATE',
          moderation_state: 'PRIVATE_ONLY',
          consent_recorded: true
        };
      },
      async listIntentions() {
        return {items: [], dispatch: false, live_email: false, faith_scope: 'CATHOLIC'};
      },
      async getIntention() {
        reads += 1;
        return {
          intention_id: 'intention-aaaaaaaa',
          owner_subject: 'member-aaaaaaaa',
          intention_text: 'For the parish.',
          dispatch: false,
          live_email: false,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          moderation_state: 'PRIVATE_ONLY',
          consent_recorded: true
        };
      }
    }
  });
  shell.setIntentionText('For the parish.');
  const done = await shell.submitIntention();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Private intention saved/i);
  assert.equal(reads, 1);
});

test('MyWorks intention list refuses an empty faith scope', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createIntention() {
        return {
          intention_id: 'intention-aaaaaaaa',
          owner_subject: 'member-aaaaaaaa',
          intention_text: 'For the parish.',
          dispatch: false,
          live_email: false,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          moderation_state: 'PRIVATE_ONLY',
          consent_recorded: true
        };
      },
      async listIntentions() {
        return {
          items: [{
            intention_id: 'intention-aaaaaaaa',
            owner_subject: 'member-aaaaaaaa',
            intention_text: 'For the parish.',
            privacy_scope: 'PRIVATE',
            faith_scope: '',
            moderation_state: 'PRIVATE_ONLY',
            consent_recorded: true
          }],
          dispatch: false,
          live_email: false,
          faith_scope: 'CATHOLIC'
        };
      },
      async getIntention() {
        reads += 1;
        return {
          intention_id: 'intention-aaaaaaaa',
          owner_subject: 'member-aaaaaaaa',
          intention_text: 'For the parish.',
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          moderation_state: 'PRIVATE_ONLY',
          consent_recorded: true
        };
      }
    }
  });
  shell.setIntentionText('For the parish.');
  const done = await shell.submitIntention();
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks intention reload refuses an empty moderation state', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createIntention() {
        return {
          intention_id: 'intention-aaaaaaaa',
          owner_subject: 'member-aaaaaaaa',
          intention_text: 'For the parish.',
          dispatch: false,
          live_email: false,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          moderation_state: 'PRIVATE_ONLY',
          consent_recorded: true
        };
      },
      async listIntentions() {
        return {items: [], dispatch: false, live_email: false, faith_scope: 'CATHOLIC'};
      },
      async getIntention() {
        reads += 1;
        return {
          intention_id: 'intention-aaaaaaaa',
          owner_subject: 'member-aaaaaaaa',
          intention_text: 'For the parish.',
          dispatch: false,
          live_email: false,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          moderation_state: '',
          consent_recorded: true
        };
      }
    }
  });
  shell.setIntentionText('For the parish.');
  const done = await shell.submitIntention();
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks intention reload keeps the intention when the moderation state is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createIntention() {
        return {
          intention_id: 'intention-aaaaaaaa',
          owner_subject: 'member-aaaaaaaa',
          intention_text: 'For the parish.',
          dispatch: false,
          live_email: false,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          consent_recorded: true
        };
      },
      async listIntentions() {
        return {items: [], dispatch: false, live_email: false, faith_scope: 'CATHOLIC'};
      },
      async getIntention() {
        reads += 1;
        return {
          intention_id: 'intention-aaaaaaaa',
          owner_subject: 'member-aaaaaaaa',
          intention_text: 'For the parish.',
          dispatch: false,
          live_email: false,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          moderation_state: 'PRIVATE_ONLY',
          consent_recorded: true
        };
      }
    }
  });
  shell.setIntentionText('For the parish.');
  const done = await shell.submitIntention();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Private intention saved/i);
  assert.equal(reads, 1);
});

test('MyWorks intention list refuses an empty moderation state', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createIntention() {
        return {
          intention_id: 'intention-aaaaaaaa',
          owner_subject: 'member-aaaaaaaa',
          intention_text: 'For the parish.',
          dispatch: false,
          live_email: false,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          moderation_state: 'PRIVATE_ONLY',
          consent_recorded: true
        };
      },
      async listIntentions() {
        return {
          items: [{
            intention_id: 'intention-aaaaaaaa',
            owner_subject: 'member-aaaaaaaa',
            intention_text: 'For the parish.',
            privacy_scope: 'PRIVATE',
            faith_scope: 'CATHOLIC',
            moderation_state: '',
            consent_recorded: true
          }],
          dispatch: false,
          live_email: false,
          faith_scope: 'CATHOLIC'
        };
      },
      async getIntention() {
        reads += 1;
        return {
          intention_id: 'intention-aaaaaaaa',
          owner_subject: 'member-aaaaaaaa',
          intention_text: 'For the parish.',
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          moderation_state: 'PRIVATE_ONLY',
          consent_recorded: true
        };
      }
    }
  });
  shell.setIntentionText('For the parish.');
  const done = await shell.submitIntention();
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks intention reload refuses a different intention', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createIntention() {
        return {
          intention_id: 'intention-aaaaaaaa',
          dispatch: false,
          live_email: false,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          moderation_state: 'PRIVATE_ONLY',
          consent_recorded: true
        };
      },
      async listIntentions() {
        return {items: [], dispatch: false, live_email: false, faith_scope: 'CATHOLIC'};
      },
      async getIntention() {
        reads += 1;
        return {
          intention_id: 'intention-other',
          dispatch: false,
          live_email: false,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          moderation_state: 'PRIVATE_ONLY',
          consent_recorded: true
        };
      }
    }
  });
  shell.setIntentionText('For the parish.');
  const saved = shell.submitIntention();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks intention save refuses a non-Catholic scope', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createIntention() {
        return {
          intention_id: 'intention-aaaaaaaa',
          dispatch: false,
          live_email: false,
          privacy_scope: 'PRIVATE',
          faith_scope: 'OTHER',
          moderation_state: 'PRIVATE_ONLY',
          consent_recorded: true
        };
      },
      async listIntentions() {
        reads += 1;
        return {items: [], dispatch: false, live_email: false, faith_scope: 'CATHOLIC'};
      },
      async getIntention() {
        reads += 1;
        return {intention_id: 'intention-aaaaaaaa', dispatch: false, live_email: false, privacy_scope: 'PRIVATE', faith_scope: 'CATHOLIC'};
      }
    }
  });
  shell.setIntentionText('For the parish.');
  const saved = shell.submitIntention();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /public prayer intention/i);
  assert.equal(reads, 0);
});

test('MyWorks intention reload refuses a public review', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createIntention() {
        return {
          intention_id: 'intention-aaaaaaaa',
          dispatch: false,
          live_email: false,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          moderation_state: 'PRIVATE_ONLY',
          consent_recorded: true
        };
      },
      async listIntentions() {
        return {
          dispatch: false,
          live_email: false,
          faith_scope: 'CATHOLIC',
          items: [{
            intention_id: 'intention-aaaaaaaa',
            dispatch: false,
            live_email: false,
            privacy_scope: 'PRIVATE',
            faith_scope: 'CATHOLIC',
            moderation_state: 'PRIVATE_ONLY',
            consent_recorded: true
          }]
        };
      },
      async getIntention() {
        reads += 1;
        return {
          intention_id: 'intention-aaaaaaaa',
          dispatch: false,
          live_email: false,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          moderation_state: 'PENDING_REVIEW',
          consent_recorded: true
        };
      }
    }
  });
  shell.setIntentionText('For the parish.');
  const saved = shell.submitIntention();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /public prayer intention/i);
  assert.equal(reads, 1);
});

test('MyWorks intention save refuses live email on the intention list', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createIntention() {
        return {intention_id: 'intention-aaaaaaaa', dispatch: false, live_email: false};
      },
      async listIntentions() {
        return {
          dispatch: false,
          live_email: false,
          items: [{intention_id: 'intention-aaaaaaaa', dispatch: false, live_email: true, privacy_scope: 'PRIVATE'}]
        };
      },
      async getIntention() {
        reads += 1;
        return {intention_id: 'intention-aaaaaaaa', dispatch: false, live_email: false, privacy_scope: 'PRIVATE'};
      }
    }
  });
  shell.setIntentionText('For the parish.');
  const saved = shell.submitIntention();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks intention save refuses a different intention text', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createIntention() {
        return {
          intention_id: 'intention-aaaaaaaa',
          intention_text: 'A different intention.',
          dispatch: false,
          live_email: false,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          moderation_state: 'PRIVATE_ONLY',
          consent_recorded: true
        };
      },
      async listIntentions() {
        reads += 1;
        return {items: [], dispatch: false, live_email: false, faith_scope: 'CATHOLIC'};
      },
      async getIntention() {
        reads += 1;
        return {intention_id: 'intention-aaaaaaaa', intention_text: 'For the parish.', dispatch: false, live_email: false, privacy_scope: 'PRIVATE', faith_scope: 'CATHOLIC', moderation_state: 'PRIVATE_ONLY', consent_recorded: true};
      }
    }
  });
  shell.setIntentionText('For the parish.');
  const saved = shell.submitIntention();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks intention list refuses a different owner', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createIntention() {
        return {
          intention_id: 'intention-aaaaaaaa',
          owner_subject: 'member-aaaaaaaa',
          intention_text: 'For the parish.',
          dispatch: false,
          live_email: false,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          moderation_state: 'PRIVATE_ONLY',
          consent_recorded: true
        };
      },
      async listIntentions() {
        return {
          dispatch: false,
          live_email: false,
          faith_scope: 'CATHOLIC',
          items: [{
            intention_id: 'intention-aaaaaaaa',
            owner_subject: 'member-bbbbbbbb',
            intention_text: 'For the parish.',
            dispatch: false,
            live_email: false,
            privacy_scope: 'PRIVATE',
            faith_scope: 'CATHOLIC',
            moderation_state: 'PRIVATE_ONLY',
            consent_recorded: true
          }]
        };
      },
      async getIntention() {
        reads += 1;
        return {
          intention_id: 'intention-aaaaaaaa',
          owner_subject: 'member-aaaaaaaa',
          intention_text: 'For the parish.',
          dispatch: false,
          live_email: false,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          moderation_state: 'PRIVATE_ONLY',
          consent_recorded: true
        };
      }
    }
  });
  shell.setIntentionText('For the parish.');
  const saved = shell.submitIntention();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks intention list keeps the intention when the owner is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createIntention() {
        return {
          intention_id: 'intention-aaaaaaaa',
          owner_subject: 'member-aaaaaaaa',
          intention_text: 'For the parish.',
          dispatch: false,
          live_email: false,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          moderation_state: 'PRIVATE_ONLY',
          consent_recorded: true
        };
      },
      async listIntentions() {
        return {
          dispatch: false,
          live_email: false,
          faith_scope: 'CATHOLIC',
          items: [{
            intention_id: 'intention-aaaaaaaa',
            intention_text: 'For the parish.',
            dispatch: false,
            live_email: false,
            privacy_scope: 'PRIVATE',
            faith_scope: 'CATHOLIC',
            moderation_state: 'PRIVATE_ONLY',
            consent_recorded: true
          }]
        };
      },
      async getIntention() {
        reads += 1;
        return {
          intention_id: 'intention-aaaaaaaa',
          intention_text: 'For the parish.',
          dispatch: false,
          live_email: false,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          moderation_state: 'PRIVATE_ONLY',
          consent_recorded: true
        };
      }
    }
  });
  shell.setIntentionText('For the parish.');
  const done = await shell.submitIntention();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Private intention saved/i);
  assert.equal(reads, 1);
});

test('MyWorks intention list refuses a different intention text', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createIntention() {
        return {
          intention_id: 'intention-aaaaaaaa',
          intention_text: 'For the parish.',
          dispatch: false,
          live_email: false,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          moderation_state: 'PRIVATE_ONLY',
          consent_recorded: true
        };
      },
      async listIntentions() {
        return {
          dispatch: false,
          live_email: false,
          faith_scope: 'CATHOLIC',
          items: [{
            intention_id: 'intention-aaaaaaaa',
            intention_text: 'A different intention.',
            dispatch: false,
            live_email: false,
            privacy_scope: 'PRIVATE',
            faith_scope: 'CATHOLIC',
            moderation_state: 'PRIVATE_ONLY',
            consent_recorded: true
          }]
        };
      },
      async getIntention() {
        reads += 1;
        return {
          intention_id: 'intention-aaaaaaaa',
          intention_text: 'For the parish.',
          dispatch: false,
          live_email: false,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          moderation_state: 'PRIVATE_ONLY',
          consent_recorded: true
        };
      }
    }
  });
  shell.setIntentionText('For the parish.');
  const saved = shell.submitIntention();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks intention reload refuses a different intention text', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async createIntention() {
        return {
          intention_id: 'intention-aaaaaaaa',
          intention_text: 'For the parish.',
          dispatch: false,
          live_email: false,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          moderation_state: 'PRIVATE_ONLY',
          consent_recorded: true
        };
      },
      async listIntentions() {
        return {items: [], dispatch: false, live_email: false, faith_scope: 'CATHOLIC'};
      },
      async getIntention() {
        reads += 1;
        return {
          intention_id: 'intention-aaaaaaaa',
          intention_text: 'A different intention.',
          dispatch: false,
          live_email: false,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          moderation_state: 'PRIVATE_ONLY',
          consent_recorded: true
        };
      }
    }
  });
  shell.setIntentionText('For the parish.');
  const saved = shell.submitIntention();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks confirmed signup refuses a different opportunity', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let signupReads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', status: 'REQUESTED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: false};
      },
      async listOpportunities() {
        return {items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        signupReads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', status: 'REQUESTED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: false};
      },
      async confirmSignup() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'other-opp', status: 'CONFIRMED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: true};
      }
    }
  });
  await shell.signupOpportunity('opp-aaaaaaaa');
  const before = signupReads;
  const saved = shell.confirmSignup('signup-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(signupReads, before);
});

test('MyWorks confirmed signup reload refuses a receipt opportunity', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async confirmSignup() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', status: 'CONFIRMED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: true};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-bbbbbbbb', status: 'CONFIRMED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: true};
      }
    }
  });
  const saved = shell.confirmSignup('signup-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks confirmed signup reload keeps the signup when the receipt opportunity is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async confirmSignup() {
        return {signup_id: 'signup-aaaaaaaa', status: 'CONFIRMED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: true};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', status: 'CONFIRMED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: true};
      }
    }
  });
  const done = await shell.confirmSignup('signup-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Volunteer signup confirmed/i);
  assert.equal(reads, 1);
});

test('MyWorks confirmed signup reload refuses a different opportunity', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let signupReads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', status: 'REQUESTED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: false};
      },
      async listOpportunities() {
        return {items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        signupReads += 1;
        if (signupReads === 1) {
          return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', status: 'REQUESTED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: false};
        }
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'other-opp', status: 'CONFIRMED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: true};
      },
      async confirmSignup() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', status: 'CONFIRMED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: true};
      }
    }
  });
  await shell.signupOpportunity('opp-aaaaaaaa');
  const before = signupReads;
  const saved = shell.confirmSignup('signup-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(signupReads, before + 1);
});

test('MyWorks confirmed signup reload refuses a different accommodation note', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async confirmSignup() {
        return {signup_id: 'signup-aaaaaaaa', accommodation_note: 'Seated role', status: 'CONFIRMED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: true};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', accommodation_note: 'Standing role', status: 'CONFIRMED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: true};
      }
    }
  });
  const done = await shell.confirmSignup('signup-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks confirmed signup reload refuses a different content hash', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async confirmSignup() {
        return {signup_id: 'signup-aaaaaaaa', content_hash: 'hash-aaaaaaaa', status: 'CONFIRMED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: true};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', content_hash: 'hash-bbbbbbbb', status: 'CONFIRMED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: true};
      }
    }
  });
  const done = await shell.confirmSignup('signup-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks confirmed signup reload allows an omitted content hash', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async confirmSignup() {
        return {signup_id: 'signup-aaaaaaaa', content_hash: 'hash-aaaaaaaa', status: 'CONFIRMED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: true};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', status: 'CONFIRMED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: true};
      }
    }
  });
  const done = await shell.confirmSignup('signup-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Volunteer signup confirmed/i);
  assert.equal(reads, 1);
});

test('MyWorks confirmed signup reload refuses a different volunteer subject', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async confirmSignup() {
        return {signup_id: 'signup-aaaaaaaa', volunteer_subject: 'subject-aaaaaaaa', status: 'CONFIRMED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: true};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', volunteer_subject: 'subject-bbbbbbbb', status: 'CONFIRMED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: true};
      }
    }
  });
  const done = await shell.confirmSignup('signup-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks confirmed signup reload allows an omitted volunteer subject', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async confirmSignup() {
        return {signup_id: 'signup-aaaaaaaa', volunteer_subject: 'subject-aaaaaaaa', status: 'CONFIRMED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: true};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', status: 'CONFIRMED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: true};
      }
    }
  });
  const done = await shell.confirmSignup('signup-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Volunteer signup confirmed/i);
  assert.equal(reads, 1);
});

test('MyWorks confirmed signup reload allows an omitted accommodation note', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async confirmSignup() {
        return {signup_id: 'signup-aaaaaaaa', accommodation_note: 'Seated role', status: 'CONFIRMED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: true};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', status: 'CONFIRMED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: true};
      }
    }
  });
  const done = await shell.confirmSignup('signup-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Volunteer signup confirmed/i);
  assert.equal(reads, 1);
});

test('MyWorks confirmed signup refuses a different signup', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async confirmSignup() {
        return {
          signup_id: 'other-signup',
          dispatch: false,
          live_email: false,
          served: false,
          human_confirmed: true,
          status: 'CONFIRMED',
          faith_scope: 'CATHOLIC'
        };
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', dispatch: false, live_email: false, served: false, human_confirmed: true, status: 'CONFIRMED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const saved = shell.confirmSignup('signup-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks confirmed signup reload refuses a different signup', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async confirmSignup() {
        return {
          signup_id: 'signup-aaaaaaaa',
          dispatch: false,
          live_email: false,
          served: false,
          human_confirmed: true,
          status: 'CONFIRMED',
          faith_scope: 'CATHOLIC'
        };
      },
      async getSignup() {
        reads += 1;
        return {
          signup_id: 'other-signup',
          dispatch: false,
          live_email: false,
          served: false,
          human_confirmed: true,
          status: 'CONFIRMED',
          faith_scope: 'CATHOLIC'
        };
      }
    }
  });
  const saved = shell.confirmSignup('signup-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks confirmed signup refuses a request that stayed requested', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async confirmSignup() {
        return {
          signup_id: 'signup-aaaaaaaa',
          dispatch: false,
          live_email: false,
          served: false,
          human_confirmed: false,
          status: 'REQUESTED',
          faith_scope: 'CATHOLIC'
        };
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', dispatch: false, live_email: false, served: false, human_confirmed: true, status: 'CONFIRMED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const saved = shell.confirmSignup('signup-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks confirmed signup reload refuses a dropped confirmation', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async confirmSignup() {
        return {
          signup_id: 'signup-aaaaaaaa',
          dispatch: false,
          live_email: false,
          served: false,
          human_confirmed: true,
          status: 'CONFIRMED',
          faith_scope: 'CATHOLIC'
        };
      },
      async getSignup() {
        reads += 1;
        return {
          signup_id: 'signup-aaaaaaaa',
          dispatch: false,
          live_email: false,
          served: false,
          human_confirmed: false,
          status: 'CONFIRMED',
          faith_scope: 'CATHOLIC'
        };
      }
    }
  });
  const saved = shell.confirmSignup('signup-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks confirmed signup refuses live email on the saved row', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const shell = createMyWorksShell({
    session,
    client: {
      async confirmSignup() {
        return {signup_id: 'signup-aaaaaaaa', dispatch: false, live_email: false, served: false, status: 'CONFIRMED'};
      },
      async getSignup() { return pending.promise; }
    }
  });
  const opened = shell.confirmSignup('signup-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'signup');
  pending.resolve({signup_id: 'signup-aaaaaaaa', dispatch: false, live_email: true, served: false, status: 'CONFIRMED'});
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch/i);
});

test('MyWorks signup cancel refuses a different opportunity', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let signupReads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', status: 'REQUESTED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: false};
      },
      async listOpportunities() {
        return {items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        signupReads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', status: 'REQUESTED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: false};
      },
      async cancelSignup() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'other-opp', status: 'CANCELLED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: false};
      }
    }
  });
  await shell.signupOpportunity('opp-aaaaaaaa');
  const before = signupReads;
  const cancelled = shell.cancelSignup('signup-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(signupReads, before);
});

test('MyWorks signup cancel reload refuses a receipt opportunity', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelSignup() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', status: 'CANCELLED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-bbbbbbbb', status: 'CANCELLED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: false};
      }
    }
  });
  const cancelled = shell.cancelSignup('signup-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks signup cancel reload keeps the signup when the receipt opportunity is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelSignup() {
        return {signup_id: 'signup-aaaaaaaa', status: 'CANCELLED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', status: 'CANCELLED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: false};
      }
    }
  });
  const done = await shell.cancelSignup('signup-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Volunteer signup cancelled/i);
  assert.equal(reads, 1);
});

test('MyWorks signup cancel reload refuses a different opportunity', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let signupReads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', status: 'REQUESTED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: false};
      },
      async listOpportunities() {
        return {items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        signupReads += 1;
        if (signupReads === 1) {
          return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', status: 'REQUESTED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: false};
        }
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'other-opp', status: 'CANCELLED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: false};
      },
      async cancelSignup() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', status: 'CANCELLED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: false};
      }
    }
  });
  await shell.signupOpportunity('opp-aaaaaaaa');
  const before = signupReads;
  const cancelled = shell.cancelSignup('signup-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(signupReads, before + 1);
});

test('MyWorks signup cancel reload refuses a different accommodation note', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelSignup() {
        return {signup_id: 'signup-aaaaaaaa', accommodation_note: 'Seated role', status: 'CANCELLED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', accommodation_note: 'Standing role', status: 'CANCELLED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: false};
      }
    }
  });
  const done = await shell.cancelSignup('signup-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks signup cancel reload refuses a different content hash', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelSignup() {
        return {signup_id: 'signup-aaaaaaaa', content_hash: 'hash-aaaaaaaa', status: 'CANCELLED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', content_hash: 'hash-bbbbbbbb', status: 'CANCELLED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: false};
      }
    }
  });
  const done = await shell.cancelSignup('signup-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks signup cancel reload allows an omitted content hash', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelSignup() {
        return {signup_id: 'signup-aaaaaaaa', content_hash: 'hash-aaaaaaaa', status: 'CANCELLED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', status: 'CANCELLED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: false};
      }
    }
  });
  const done = await shell.cancelSignup('signup-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Volunteer signup cancelled/i);
  assert.equal(reads, 1);
});

test('MyWorks signup cancel reload refuses a different volunteer subject', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelSignup() {
        return {signup_id: 'signup-aaaaaaaa', volunteer_subject: 'subject-aaaaaaaa', status: 'CANCELLED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', volunteer_subject: 'subject-bbbbbbbb', status: 'CANCELLED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: false};
      }
    }
  });
  const done = await shell.cancelSignup('signup-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks signup cancel reload allows an omitted volunteer subject', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelSignup() {
        return {signup_id: 'signup-aaaaaaaa', volunteer_subject: 'subject-aaaaaaaa', status: 'CANCELLED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', status: 'CANCELLED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: false};
      }
    }
  });
  const done = await shell.cancelSignup('signup-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Volunteer signup cancelled/i);
  assert.equal(reads, 1);
});

test('MyWorks signup cancel reload allows an omitted accommodation note', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelSignup() {
        return {signup_id: 'signup-aaaaaaaa', accommodation_note: 'Seated role', status: 'CANCELLED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', status: 'CANCELLED', faith_scope: 'CATHOLIC', dispatch: false, live_email: false, served: false, human_confirmed: false};
      }
    }
  });
  const done = await shell.cancelSignup('signup-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Volunteer signup cancelled/i);
  assert.equal(reads, 1);
});

test('MyWorks signup cancel refuses a different signup', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelSignup() {
        return {
          signup_id: 'other-signup',
          dispatch: false,
          live_email: false,
          served: false,
          human_confirmed: false,
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC'
        };
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'CANCELLED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const cancelled = shell.cancelSignup('signup-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks signup cancel reload refuses a different signup', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelSignup() {
        return {
          signup_id: 'signup-aaaaaaaa',
          dispatch: false,
          live_email: false,
          served: false,
          human_confirmed: false,
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC'
        };
      },
      async getSignup() {
        reads += 1;
        return {
          signup_id: 'other-signup',
          dispatch: false,
          live_email: false,
          served: false,
          human_confirmed: false,
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC'
        };
      }
    }
  });
  const cancelled = shell.cancelSignup('signup-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks signup cancel refuses a signup that stayed requested', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelSignup() {
        return {
          signup_id: 'signup-aaaaaaaa',
          dispatch: false,
          live_email: false,
          served: false,
          human_confirmed: false,
          status: 'REQUESTED',
          faith_scope: 'CATHOLIC'
        };
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'CANCELLED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const cancelled = shell.cancelSignup('signup-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks signup cancel reload refuses a confirmation that stayed on', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelSignup() {
        return {
          signup_id: 'signup-aaaaaaaa',
          dispatch: false,
          live_email: false,
          served: false,
          human_confirmed: false,
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC'
        };
      },
      async getSignup() {
        reads += 1;
        return {
          signup_id: 'signup-aaaaaaaa',
          dispatch: false,
          live_email: false,
          served: false,
          human_confirmed: true,
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC'
        };
      }
    }
  });
  const cancelled = shell.cancelSignup('signup-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks signup cancel refuses a served signup', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelSignup() {
        return {signup_id: 'signup-aaaaaaaa', dispatch: false, live_email: false, served: true, status: 'CANCELLED'};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', dispatch: false, live_email: false, served: false, status: 'CANCELLED'};
      }
    }
  });
  const cancelled = shell.cancelSignup('signup-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 0);
});

test('MyWorks cancelled request refuses live email on the write', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelRequest() {
        return {request_id: 'request-aaaaaaaa', dispatch: false, live_email: true, status: 'CANCELLED'};
      }
    }
  });
  const opened = shell.cancelRequest('request-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch/i);
});

test('MyWorks donation screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC', privacy_level: 'PRIVATE', dispatch: false}; },
    async getCharityIntent() { return pending.promise; }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
  const opened = shell.openCharityIntent('charity-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'donation');
  pending.resolve({charity_id: '', charged: false, live_email: false, dispatch: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /charity handoff first/i);
});

test('MyWorks archive screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC', privacy_level: 'PRIVATE', dispatch: false}; },
    async getArchive() { return pending.promise; }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
  const opened = shell.openArchive('archive-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'archive');
  pending.resolve({archive_id: '', dispatch: false, published: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /archive a published testimony first/i);
});

test('MyWorks interview screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC', privacy_level: 'PRIVATE', dispatch: false}; },
    async getInterview() { return pending.promise; }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
  const opened = shell.openInterview('interview-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'interview');
  pending.resolve({interview_id: '', dispatch: false, published: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /interview draft first/i);
});

test('MyWorks shipped screens show loading then error on live flags', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const cases = [
    ['openRequestDetail', 'request-aaaaaaaa', 'getRequest', {request_id: 'request-aaaaaaaa', dispatch: true, immediate_availability_promised: false}, /dispatch/i],
    ['openChurch', 'local-sandbox-church', 'getChurch', {public_slug: 'local-sandbox-church', dispatch: true}, /dispatch/i],
    ['openOpportunity', 'opp-aaaaaaaa', 'getOpportunity', {opportunity_id: 'opp-aaaaaaaa', dispatch: true}, /dispatch/i],
    ['openSignup', 'signup-aaaaaaaa', 'getSignup', {signup_id: 'signup-aaaaaaaa', dispatch: true, served: false}, /dispatch/i],
    ['openLearnDetail', 'learn-aaaaaaaa', 'getLearn', {resource_id: 'learn-aaaaaaaa', dispatch: true}, /dispatch/i],
    ['openTestimony', 'testimony-aaaaaaaa', 'getTestimony', {testimony_id: 'testimony-aaaaaaaa', dispatch: true}, /dispatch/i],
    ['openEvent', 'event-aaaaaaaa', 'getEvent', {event_id: 'event-aaaaaaaa', dispatch: true, live_email: false}, /dispatch/i],
    ['openCharityIntent', 'charity-aaaaaaaa', 'getCharityIntent', {charity_id: 'charity-aaaaaaaa', charged: true, live_email: false, dispatch: false}, /dispatch/i],
    ['openInterview', 'interview-aaaaaaaa', 'getInterview', {interview_id: 'interview-aaaaaaaa', dispatch: false, published: true}, /published interview/i],
    ['openArchive', 'archive-aaaaaaaa', 'getArchive', {archive_id: 'archive-aaaaaaaa', dispatch: false, published: true}, /published archive/i],
    ['openIntention', 'intention-aaaaaaaa', 'getIntention', {intention_id: 'intention-aaaaaaaa', dispatch: false, privacy_scope: 'PUBLIC'}, /public prayer intention/i],
    ['openSettings', null, 'getSettings', {profile_id: 'profile-aaaaaaaa', dispatch: true, live_email: false, privacy_level: 'PRIVATE'}, /dispatch/i]
  ];
  for (const [open, arg, stub, payload, error] of cases) {
    const pending = deferred();
    const client = {
      async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC', privacy_level: 'PRIVATE', dispatch: false}; },
      [stub]() { return pending.promise; }
    };
    const shell = createMyWorksShell({session, client});
    await shell.signIn();
    const opened = arg == null ? shell[open]() : shell[open](arg);
    assert.equal(shell.getView().phase, 'loading');
    pending.resolve(payload);
    const done = await opened;
    assert.equal(done.phase, 'error');
    assert.match(done.error, error, open);
  }
});

test('MyWorks 0168-0176 website overlays show loading then empty', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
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
    const shell = createMyWorksShell({session, client});
    const opened = shell[open]();
    assert.equal(shell.getView().phase, 'loading');
    pending.resolve(payload);
    const done = await opened;
    assert.equal(done.route, route);
    assert.equal(done.phase, 'empty');
    assert.match(done.emptyLabel, empty);
  }
});

test('MyWorks admin rows have a dedicated fail-closed inspect', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const client = {
    async createProfile() { return {display_name: 'Pat', faith_scope: 'CATHOLIC', privacy_level: 'PRIVATE', dispatch: false}; },
    async getMyworksAdmin() {
      return {
        verification: [{verification_id: 'ver-aaaaaaaa', label: 'Parish check', dispatch: false, live_email: false, module_admin_grant: false}],
        duty: [],
        routing: [],
        review: [],
        module_admin_grant: false,
        dispatch: false,
        live_email: false
      };
    }
  };
  const shell = createMyWorksShell({session, client});
  await shell.signIn();
  const blank = shell.openAdminVerification('');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'admin-verification');
  const emptyInspect = await blank;
  assert.equal(emptyInspect.phase, 'empty');
  assert.equal(emptyInspect.selectedAdminVerification, null);
  await shell.openMyworksAdmin();
  const row = await shell.openAdminVerification('ver-aaaaaaaa');
  assert.equal(row.route, 'admin-verification');
  assert.equal(row.phase, 'success');
  assert.equal(row.selectedAdminVerification.dispatch, false);
  assert.equal(row.selectedAdminVerification.live_email, false);
  const duty = shell.openAdminDuty('');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'admin-duty');
  const emptyDuty = await duty;
  assert.equal(emptyDuty.phase, 'empty');
  assert.match(emptyDuty.emptyLabel, /duty row first/i);
  const routing = shell.openAdminMyworksRouting('');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'admin-myworks-routing');
  const emptyRouting = await routing;
  assert.equal(emptyRouting.phase, 'empty');
  const review = shell.openAdminReview('');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'admin-review');
  const emptyReview = await review;
  assert.equal(emptyReview.phase, 'empty');
});

test('MyWorks signup reload refuses a different created time', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', created_at: 1700000001, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload refuses a zero created time', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', created_at: 0, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', created_at: 1, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload keeps the signup when the created time is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Volunteer signup requested/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload refuses a different public slug', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'parish-meal', created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload refuses an empty public slug', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: '', created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload keeps the signup when the public slug is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Volunteer signup requested/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload refuses a different opportunity title', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Hospital visit', created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload refuses an empty opportunity title', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: '', created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload keeps the signup when the opportunity title is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Volunteer signup requested/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload refuses a different work category', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'VISIT', created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload refuses an empty work category', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: '', created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload keeps the signup when the work category is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Volunteer signup requested/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload refuses a false self flag', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: false, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload keeps the signup when the self flag is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Volunteer signup requested/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload refuses a different privacy visibility', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PUBLIC', created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload refuses an empty privacy visibility', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: '', created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload keeps the signup when the privacy visibility is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Volunteer signup requested/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload refuses a false interest only flag', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: false, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload keeps the signup when the interest only flag is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Volunteer signup requested/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload refuses a false human review flag', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, human_review_required: false, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, human_review_required: true, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload keeps the signup when the human review flag is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, human_review_required: true, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Volunteer signup requested/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload refuses a true automatic assignment flag', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, human_review_required: true, automatic_assignment: false, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, human_review_required: true, automatic_assignment: true, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload keeps the signup when the automatic assignment flag is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, human_review_required: true, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, human_review_required: true, automatic_assignment: false, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Volunteer signup requested/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload refuses a true assignment promised flag', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, human_review_required: true, automatic_assignment: false, assignment_promised: false, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, human_review_required: true, automatic_assignment: false, assignment_promised: true, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload keeps the signup when the assignment promised flag is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, human_review_required: true, automatic_assignment: false, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, human_review_required: true, automatic_assignment: false, assignment_promised: false, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Volunteer signup requested/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload refuses a true eligibility decision flag', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, human_review_required: true, automatic_assignment: false, assignment_promised: false, eligibility_decision_exposed: false, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, human_review_required: true, automatic_assignment: false, assignment_promised: false, eligibility_decision_exposed: true, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload keeps the signup when the eligibility decision flag is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, human_review_required: true, automatic_assignment: false, assignment_promised: false, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, human_review_required: true, automatic_assignment: false, assignment_promised: false, eligibility_decision_exposed: false, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Volunteer signup requested/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload refuses a true ai eligibility flag', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, human_review_required: true, automatic_assignment: false, assignment_promised: false, eligibility_decision_exposed: false, ai_eligibility_determination: false, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, human_review_required: true, automatic_assignment: false, assignment_promised: false, eligibility_decision_exposed: false, ai_eligibility_determination: true, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload keeps the signup when the ai eligibility flag is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, human_review_required: true, automatic_assignment: false, assignment_promised: false, eligibility_decision_exposed: false, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, human_review_required: true, automatic_assignment: false, assignment_promised: false, eligibility_decision_exposed: false, ai_eligibility_determination: false, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Volunteer signup requested/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload refuses a true external contact flag', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, human_review_required: true, automatic_assignment: false, assignment_promised: false, eligibility_decision_exposed: false, ai_eligibility_determination: false, external_contact_sent: false, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, human_review_required: true, automatic_assignment: false, assignment_promised: false, eligibility_decision_exposed: false, ai_eligibility_determination: false, external_contact_sent: true, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload keeps the signup when the external contact flag is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, human_review_required: true, automatic_assignment: false, assignment_promised: false, eligibility_decision_exposed: false, ai_eligibility_determination: false, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, human_review_required: true, automatic_assignment: false, assignment_promised: false, eligibility_decision_exposed: false, ai_eligibility_determination: false, external_contact_sent: false, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Volunteer signup requested/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload refuses a true notification sent flag', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, human_review_required: true, automatic_assignment: false, assignment_promised: false, eligibility_decision_exposed: false, ai_eligibility_determination: false, external_contact_sent: false, notification_sent: false, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, human_review_required: true, automatic_assignment: false, assignment_promised: false, eligibility_decision_exposed: false, ai_eligibility_determination: false, external_contact_sent: false, notification_sent: true, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload keeps the signup when the notification sent flag is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, human_review_required: true, automatic_assignment: false, assignment_promised: false, eligibility_decision_exposed: false, ai_eligibility_determination: false, external_contact_sent: false, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, human_review_required: true, automatic_assignment: false, assignment_promised: false, eligibility_decision_exposed: false, ai_eligibility_determination: false, external_contact_sent: false, notification_sent: false, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Volunteer signup requested/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload refuses a true payment required flag', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, human_review_required: true, automatic_assignment: false, assignment_promised: false, eligibility_decision_exposed: false, ai_eligibility_determination: false, external_contact_sent: false, notification_sent: false, payment_required: false, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, human_review_required: true, automatic_assignment: false, assignment_promised: false, eligibility_decision_exposed: false, ai_eligibility_determination: false, external_contact_sent: false, notification_sent: false, payment_required: true, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload keeps the signup when the payment required flag is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, human_review_required: true, automatic_assignment: false, assignment_promised: false, eligibility_decision_exposed: false, ai_eligibility_determination: false, external_contact_sent: false, notification_sent: false, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, human_review_required: true, automatic_assignment: false, assignment_promised: false, eligibility_decision_exposed: false, ai_eligibility_determination: false, external_contact_sent: false, notification_sent: false, payment_required: false, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Volunteer signup requested/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload refuses a true live payment flag', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, human_review_required: true, automatic_assignment: false, assignment_promised: false, eligibility_decision_exposed: false, ai_eligibility_determination: false, external_contact_sent: false, notification_sent: false, payment_required: false, live_payment_executed: false, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, human_review_required: true, automatic_assignment: false, assignment_promised: false, eligibility_decision_exposed: false, ai_eligibility_determination: false, external_contact_sent: false, notification_sent: false, payment_required: false, live_payment_executed: true, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload keeps the signup when the live payment flag is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, human_review_required: true, automatic_assignment: false, assignment_promised: false, eligibility_decision_exposed: false, ai_eligibility_determination: false, external_contact_sent: false, notification_sent: false, payment_required: false, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, human_review_required: true, automatic_assignment: false, assignment_promised: false, eligibility_decision_exposed: false, ai_eligibility_determination: false, external_contact_sent: false, notification_sent: false, payment_required: false, live_payment_executed: false, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Volunteer signup requested/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload refuses a true admin authority flag', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, human_review_required: true, automatic_assignment: false, assignment_promised: false, eligibility_decision_exposed: false, ai_eligibility_determination: false, external_contact_sent: false, notification_sent: false, payment_required: false, live_payment_executed: false, admin_authority: false, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, human_review_required: true, automatic_assignment: false, assignment_promised: false, eligibility_decision_exposed: false, ai_eligibility_determination: false, external_contact_sent: false, notification_sent: false, payment_required: false, live_payment_executed: false, admin_authority: true, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload keeps the signup when the admin authority flag is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, human_review_required: true, automatic_assignment: false, assignment_promised: false, eligibility_decision_exposed: false, ai_eligibility_determination: false, external_contact_sent: false, notification_sent: false, payment_required: false, live_payment_executed: false, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, human_review_required: true, automatic_assignment: false, assignment_promised: false, eligibility_decision_exposed: false, ai_eligibility_determination: false, external_contact_sent: false, notification_sent: false, payment_required: false, live_payment_executed: false, admin_authority: false, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Volunteer signup requested/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload refuses a true storefront inferred flag', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, human_review_required: true, automatic_assignment: false, assignment_promised: false, eligibility_decision_exposed: false, ai_eligibility_determination: false, external_contact_sent: false, notification_sent: false, payment_required: false, live_payment_executed: false, admin_authority: false, storefront_inferred: false, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, human_review_required: true, automatic_assignment: false, assignment_promised: false, eligibility_decision_exposed: false, ai_eligibility_determination: false, external_contact_sent: false, notification_sent: false, payment_required: false, live_payment_executed: false, admin_authority: false, storefront_inferred: true, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
  assert.equal(reads, 1);
});

test('MyWorks signup reload keeps the signup when the storefront inferred flag is omitted', async () => {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createMyWorksShell({
    session,
    client: {
      async signupOpportunity() {
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, human_review_required: true, automatic_assignment: false, assignment_promised: false, eligibility_decision_exposed: false, ai_eligibility_determination: false, external_contact_sent: false, notification_sent: false, payment_required: false, live_payment_executed: false, admin_authority: false, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      },
      async listOpportunities() {
        return {dispatch: false, live_email: false, served: false, human_confirmed: false, items: []};
      },
      async getOpportunity() {
        return {opportunity_id: 'opp-aaaaaaaa', dispatch: false, live_email: false};
      },
      async getSignup() {
        reads += 1;
        return {signup_id: 'signup-aaaaaaaa', opportunity_id: 'opp-aaaaaaaa', public_slug: 'mercy-visit', title: 'Parish meal', work_category: 'MEAL', self: true, privacy_visibility: 'PRIVATE', interest_only: true, human_review_required: true, automatic_assignment: false, assignment_promised: false, eligibility_decision_exposed: false, ai_eligibility_determination: false, external_contact_sent: false, notification_sent: false, payment_required: false, live_payment_executed: false, admin_authority: false, storefront_inferred: false, created_at: 1700000000, dispatch: false, live_email: false, served: false, human_confirmed: false, status: 'REQUESTED', faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.signupOpportunity('opp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Volunteer signup requested/i);
  assert.equal(reads, 1);
});


function myworksCharityRow(handoff) {
  const row = {
    charity_id: 'charity-aaaaaaaa',
    status: 'INTENT_RECORDED',
    visibility: 'NAMED',
    faith_scope: 'CATHOLIC',
    cadence: 'ONE_TIME',
    currency_code: 'USD',
    charity_handoff: true,
    charged: false,
    payment_attempted: false,
    commerce_checkout: false,
    live_email: false,
    dispatch: false
  };
  if (handoff === undefined) delete row.charity_handoff;
  else row.charity_handoff = handoff;
  return row;
}

async function myworksCharityCase(handoff) {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  const shell = createMyWorksShell({
    session,
    client: {
      async createCharityIntent() { return myworksCharityRow(handoff); },
      async listCharityIntents() {
        return {items: [], charity_handoff: true, charged: false, live_email: false, dispatch: false};
      },
      async getCharityIntent() { return myworksCharityRow(true); }
    }
  });
  return shell.submitCharityIntent();
}

function myworksSignupRow(status, confirmed) {
  const row = {
    signup_id: 'signup-aaaaaaaa',
    dispatch: false,
    live_email: false,
    served: false,
    status,
    faith_scope: 'CATHOLIC'
  };
  if (confirmed !== undefined) row.human_confirmed = confirmed;
  return row;
}

async function myworksCancelCase(confirmed) {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  const shell = createMyWorksShell({
    session,
    client: {
      async cancelSignup() { return myworksSignupRow('CANCELLED', confirmed); },
      async getSignup() { return myworksSignupRow('CANCELLED', false); }
    }
  });
  return shell.cancelSignup('signup-aaaaaaaa');
}

async function myworksConfirmCase(confirmed) {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  const shell = createMyWorksShell({
    session,
    client: {
      async confirmSignup() { return myworksSignupRow('CONFIRMED', confirmed); },
      async getSignup() { return myworksSignupRow('CONFIRMED', true); }
    }
  });
  return shell.confirmSignup('signup-aaaaaaaa');
}

function myworksSettingsRow(blankKey, blankValue) {
  const row = {
    profile_id: 'profile-aaaaaaaa',
    preferred_language: 'en',
    faith_scope: 'CATHOLIC',
    status: 'ACTIVE',
    privacy_level: 'PRIVATE',
    large_text: true,
    high_contrast: true,
    reduce_motion: true,
    live_email: false,
    dispatch: false,
    hebrew_yiddish_approved: false,
    pwa_installed: false,
    clergy_profile_inferred: false,
    shopping_grant: false
  };
  if (blankKey && blankValue === undefined) delete row[blankKey];
  else if (blankKey) row[blankKey] = blankValue;
  return row;
}

async function myworksSettingsCase(blankKey, blankValue) {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  const shell = createMyWorksShell({
    session,
    client: {
      async saveSettings() { return myworksSettingsRow(blankKey, blankValue); },
      async getSettings() { return myworksSettingsRow(); }
    }
  });
  return shell.saveSettings();
}

function myworksQuestionRow(blankKey, blankValue) {
  const row = {
    question_id: 'question-aaaaaaaa',
    autonomous_answer: false,
    dispatch: false,
    live_email: false,
    human_review: true,
    faith_scope: 'CATHOLIC',
    theological_question: true,
    safety_review: true,
    privacy_scope: 'PARISH_MODERATED',
    moderation_state: 'PENDING_REVIEW',
    review_state: 'SUBMITTED',
    delivered: false,
    consent_recorded: true
  };
  if (blankKey && blankValue === undefined) delete row[blankKey];
  else if (blankKey) row[blankKey] = blankValue;
  return row;
}

async function myworksQuestionCase(blankKey, blankValue) {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  const shell = createMyWorksShell({
    session,
    client: {
      async createQuestion() { return myworksQuestionRow(blankKey, blankValue); },
      async listQuestions() {
        return {autonomous_answer: false, dispatch: false, live_email: false, human_review: true, items: []};
      },
      async getQuestion() { return myworksQuestionRow(); }
    }
  });
  shell.setQuestionText('A parish question.');
  return shell.submitQuestion();
}

function myworksIntentionRow(consent) {
  const row = {
    intention_id: 'intention-aaaaaaaa',
    intention_text: 'For the parish.',
    privacy_scope: 'PRIVATE',
    faith_scope: 'CATHOLIC',
    moderation_state: 'PRIVATE_ONLY',
    dispatch: false,
    live_email: false,
    consent_recorded: true
  };
  if (consent === undefined) delete row.consent_recorded;
  else row.consent_recorded = consent;
  return row;
}

async function myworksIntentionCase(consent) {
  const session = createLocalSession({appId: 'myworks', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  const shell = createMyWorksShell({
    session,
    client: {
      async createIntention() { return myworksIntentionRow(consent); },
      async listIntentions() { return {items: [], dispatch: false, live_email: false}; },
      async getIntention() { return myworksIntentionRow(true); }
    }
  });
  shell.setIntentionText('For the parish.');
  return shell.submitIntention();
}

test('MyWorks charity save refuses an empty handoff flag', async () => {
  const done = await myworksCharityCase('');
  assert.equal(done.phase, 'error');
  assert.equal(done.route, 'donation');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks charity save keeps an uncharged handoff when the flag is omitted', async () => {
  const done = await myworksCharityCase(undefined);
  assert.equal(done.phase, 'success');
  assert.match(done.status, /No payment instrument is stored/i);
});

test('MyWorks charity save keeps an uncharged handoff when the flag stays true', async () => {
  const done = await myworksCharityCase(true);
  assert.equal(done.phase, 'success');
  assert.match(done.status, /No payment instrument is stored/i);
});

test('MyWorks signup cancel refuses an empty confirmation flag', async () => {
  const done = await myworksCancelCase('');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks signup cancel keeps the signup cancelled when confirmation is omitted', async () => {
  const done = await myworksCancelCase(undefined);
  assert.equal(done.phase, 'success');
  assert.match(done.status, /cancelled/i);
  assert.match(done.status, /Not dispatched/i);
});

test('MyWorks signup cancel keeps the signup cancelled when confirmation stays false', async () => {
  const done = await myworksCancelCase(false);
  assert.equal(done.phase, 'success');
  assert.match(done.status, /cancelled/i);
  assert.match(done.status, /Not dispatched/i);
});

test('MyWorks signup confirm refuses an empty confirmation flag', async () => {
  const done = await myworksConfirmCase('');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks signup confirm keeps the human confirmation when the flag is omitted', async () => {
  const done = await myworksConfirmCase(undefined);
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Not served\. Not dispatched/i);
});

test('MyWorks signup confirm keeps the human confirmation when the flag stays true', async () => {
  const done = await myworksConfirmCase(true);
  assert.equal(done.phase, 'success');
  assert.match(done.status, /confirmed by a human/i);
  assert.match(done.status, /Not dispatched/i);
});

test('MyWorks settings save refuses an empty large text flag', async () => {
  const done = await myworksSettingsCase('large_text', '');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks settings save keeps delivery off when large text is omitted', async () => {
  const done = await myworksSettingsCase('large_text', undefined);
  assert.equal(done.phase, 'success');
  assert.match(done.status, /No live email/i);
});

test('MyWorks settings save refuses an empty high contrast flag', async () => {
  const done = await myworksSettingsCase('high_contrast', '');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks settings save keeps delivery off when high contrast is omitted', async () => {
  const done = await myworksSettingsCase('high_contrast', undefined);
  assert.equal(done.phase, 'success');
  assert.match(done.status, /No live email/i);
});

test('MyWorks settings save refuses an empty reduce motion flag', async () => {
  const done = await myworksSettingsCase('reduce_motion', '');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks settings save keeps delivery off when reduce motion is omitted', async () => {
  const done = await myworksSettingsCase('reduce_motion', undefined);
  assert.equal(done.phase, 'success');
  assert.match(done.status, /No live email/i);
});

test('MyWorks settings save keeps delivery off when the display flags stay on', async () => {
  const done = await myworksSettingsCase();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /No live email/i);
});

test('MyWorks question save refuses an empty theological flag', async () => {
  const done = await myworksQuestionCase('theological_question', '');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks question save keeps human review when the theological flag is omitted', async () => {
  const done = await myworksQuestionCase('theological_question', undefined);
  assert.equal(done.phase, 'success');
  assert.match(done.status, /No autonomous answer/i);
});

test('MyWorks question save refuses an empty safety review flag', async () => {
  const done = await myworksQuestionCase('safety_review', '');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks question save keeps human review when the safety flag is omitted', async () => {
  const done = await myworksQuestionCase('safety_review', undefined);
  assert.equal(done.phase, 'success');
  assert.match(done.status, /No autonomous answer/i);
});

test('MyWorks question save refuses an empty consent flag', async () => {
  const done = await myworksQuestionCase('consent_recorded', '');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks question save keeps human review when consent is omitted', async () => {
  const done = await myworksQuestionCase('consent_recorded', undefined);
  assert.equal(done.phase, 'success');
  assert.match(done.status, /No autonomous answer/i);
});

test('MyWorks question save refuses an empty delivered flag', async () => {
  const done = await myworksQuestionCase('delivered', '');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /dispatch promise/i);
});

test('MyWorks question save keeps the question undelivered when the flag stays false', async () => {
  const done = await myworksQuestionCase('delivered', false);
  assert.equal(done.phase, 'success');
  assert.match(done.status, /queued for human review/i);
  assert.match(done.status, /No autonomous answer/i);
});

test('MyWorks intention save refuses an empty consent flag', async () => {
  const done = await myworksIntentionCase('');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /public prayer intention/i);
});

test('MyWorks intention save keeps the intention private when consent is omitted', async () => {
  const done = await myworksIntentionCase(undefined);
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Not dispatched/i);
});

test('MyWorks intention save keeps the intention private when consent stays true', async () => {
  const done = await myworksIntentionCase(true);
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Not dispatched/i);
});
