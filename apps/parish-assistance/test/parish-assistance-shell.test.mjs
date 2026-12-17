import test from 'node:test';
import assert from 'node:assert/strict';
import {createLocalSession, memoryStorage} from '../../shared/session.mjs';
import {createLocalNativeApi} from '../../shared/dev-api.mjs';
import {createParishAssistanceApi} from '../src/client.mjs';
import {createParishAssistanceShell} from '../src/shell.mjs';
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
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  const client = createParishAssistanceApi({
    baseUrl: 'http://parish.local',
    fetchImpl: (url, init) => api.handle(new Request(url, init)),
    getSubject: () => session.getSession()?.subject
  });
  const shell = createParishAssistanceShell({session, client});
  return {api, shell};
}

function deferred() {
  let resolve;
  const promise = new Promise((ok) => { resolve = ok; });
  return {promise, resolve};
}

test('Parish assistance minister queue assigns a priest and queues notices', async () => {
  const {api, shell} = await live();
  try {
    assert.equal(shell.getView().phase, 'empty');
    assert.match(shell.getView().emptyLabel, /minister queue/i);
    const blankSignIn = await shell.signIn();
    assert.equal(blankSignIn.phase, 'error');
    assert.match(blankSignIn.error, /display name/i);
    shell.setDisplayName('Pat');
    const home = await shell.signIn();
    assert.equal(home.route, 'home');
    assert.equal(home.emergency, false);
    assert.ok(home.categories.length >= 10);
    assert.ok(home.categories.some((item) => item.public_code === 'homebound'));
    assert.ok(home.categories.filter((item) => item.parent_id).length >= 3);
    assert.ok(home.accessibilityFacts.some((item) => item.feature_category === 'ENTRANCE' && item.fact_summary));
    assert.equal(home.accessibilityFacts.every((item) => item.availability_promised !== true && item.aid_promised !== true), true);
    const openedCategory = await shell.openCategory(home.categories[0].category_id);
    assert.equal(openedCategory.route, 'category');
    assert.equal(openedCategory.phase, 'success');
    assert.equal(openedCategory.selectedCategory.category_id, home.categories[0].category_id);
    assert.equal(openedCategory.selectedCategory.emergency, false);
    assert.equal(openedCategory.selectedCategory.aid_promised, false);
    const emptyCategory = await shell.openCategory('');
    assert.equal(emptyCategory.route, 'category');
    assert.equal(emptyCategory.phase, 'empty');
    assert.match(emptyCategory.emptyLabel, /assistance category first/i);
    const missingCategory = await shell.openCategory('missing-category-0001');
    assert.equal(missingCategory.phase, 'error');
    const mine = await shell.openMine();
    assert.equal(mine.phase, 'empty');
    assert.match(mine.emptyLabel, /assistance request/i);
    const triageScreen = shell.openTriage();
    assert.equal(triageScreen.route, 'triage');
    assert.equal(triageScreen.phase, 'empty');
    assert.match(triageScreen.emptyLabel, /triage/i);
    const tooSoon = await shell.decideTriage();
    assert.equal(tooSoon.phase, 'error');
    assert.match(tooSoon.error, /triage first/i);
    shell.openRequest();
    const blank = await shell.submitRequest();
    assert.equal(blank.phase, 'error');
    shell.setNotes('Homebound Communion when a minister is available.');
    const submitted = await shell.submitRequest();
    assert.equal(submitted.phase, 'success');
    assert.equal(submitted.route, 'request-detail');
    assert.equal(submitted.selected.request_id, submitted.requests[0].request_id);
    assert.equal(submitted.requests[0].status, 'SUBMITTED');
    assert.equal(submitted.selected.public_directory, false);
    assert.equal(submitted.selected.category_id, home.categories[0].category_id);
    assert.equal(submitted.selected.summary, 'Homebound Communion when a minister is available.');
    assert.equal(submitted.selected.for_self, true);
    assert.equal(typeof submitted.requests[0].created_at, 'number');
    assert.equal(submitted.live_email, false);
    const emptyDetail = await shell.openRequestDetail('');
    assert.equal(emptyDetail.route, 'request-detail');
    assert.equal(emptyDetail.phase, 'empty');
    assert.match(emptyDetail.emptyLabel, /request first/i);
    const detail = await shell.openRequestDetail(submitted.selected.request_id);
    assert.equal(detail.route, 'request-detail');
    assert.equal(detail.phase, 'success');
    assert.equal(detail.selected.public_directory, false);
    assert.equal(detail.selected.category_id, home.categories[0].category_id);
    assert.equal(detail.selected.created_at, submitted.requests[0].created_at);
    assert.equal(detail.selected.for_self, true);
    const corrected = await shell.correctContact(submitted.selected.request_id);
    assert.equal(corrected.route, 'request-detail');
    assert.equal(corrected.selected.preferred_contact, 'IN_APP');
    assert.equal(corrected.selected.contact_corrected, true);
    assert.equal(corrected.selected.live_email, false);
    const emptyQueueBeforeAssign = await shell.openMinisterQueue();
    assert.ok(emptyQueueBeforeAssign.queue.open_requests.length >= 1);
    const routingBefore = await shell.openRoutingQueue();
    assert.equal(routingBefore.route, 'routing');
    assert.equal(routingBefore.routing.automatic_assignment, false);
    assert.equal(routingBefore.routing.live_routing_enabled, false);
    assert.equal(routingBefore.routing.sensitive_narrative_exposed, false);
    const adminRouting = await shell.refuseAdminRouting();
    assert.equal(adminRouting.phase, 'error');
    assert.match(adminRouting.error, /0158-0176/);
    const queuedDetail = await shell.openQueueRequest(emptyQueueBeforeAssign.queue.open_requests[0].request_id);
    assert.equal(queuedDetail.route, 'notices');
    assert.equal(queuedDetail.returnRoute, 'queue');
    const assigned = await shell.assignOpen(emptyQueueBeforeAssign.queue.open_requests[0].request_id);
    assert.equal(assigned.phase, 'success');
    assert.equal(assigned.route, 'assignment');
    assert.equal(assigned.selectedAssignment.assignment_id, assigned.queue.proposed_assignments[0].assignment_id);
    assert.equal(assigned.selectedAssignment.live_email, false);
    assert.ok(assigned.queue.proposed_assignments.length >= 1);
    const openedAssignment = await shell.openAssignment(assigned.queue.proposed_assignments[0].assignment_id);
    assert.equal(openedAssignment.route, 'assignment');
    assert.equal(openedAssignment.phase, 'success');
    assert.equal(openedAssignment.selectedAssignment.assignment_id, assigned.queue.proposed_assignments[0].assignment_id);
    assert.equal(typeof openedAssignment.selectedAssignment.created_at, 'number');
    assert.equal(assigned.queue.proposed_assignments[0].created_at, openedAssignment.selectedAssignment.created_at);
    assert.equal(openedAssignment.live_email, false);
    const emptyAssignment = await shell.openAssignment('');
    assert.equal(emptyAssignment.route, 'assignment');
    assert.equal(emptyAssignment.phase, 'empty');
    assert.match(emptyAssignment.emptyLabel, /assignment first/i);
    const missingAssignment = await shell.openAssignment('missing-assign-0001');
    assert.equal(missingAssignment.phase, 'error');
    await shell.openAssignment(assigned.queue.proposed_assignments[0].assignment_id);
    const accepted = await shell.acceptAndOpen(assigned.queue.proposed_assignments[0].assignment_id);
    assert.equal(accepted.phase, 'success');
    assert.equal(accepted.route, 'notices');
    assert.equal(accepted.returnRoute, 'queue');
    assert.ok(accepted.queue.accepted_assignments.length >= 1);
    assert.equal(accepted.queue.accepted_assignments[0].assignment_phase, 'ACTIVE');
    assert.equal(accepted.queue.accepted_assignments[0].in_service, false);
    assert.equal(accepted.queue.accepted_assignments[0].full_notes, false);
    assert.match(accepted.queue.accepted_assignments[0].reason, /Human coordinator/);
    assert.equal(typeof accepted.queue.accepted_assignments[0].created_at, 'number');
    assert.ok(emptyQueueBeforeAssign.queue.open_requests[0].category_id);
    const openedAccepted = await shell.openAssignment(accepted.queue.accepted_assignments[0].assignment_id);
    assert.equal(openedAccepted.selectedAssignment.state, 'ACCEPTED');
    assert.match(openedAccepted.selectedAssignment.reason, /Human coordinator/);
    assert.equal(openedAccepted.selectedAssignment.assignment_phase, 'ACTIVE');
    assert.equal(openedAccepted.selectedAssignment.in_service, false);
    assert.equal(openedAccepted.selectedAssignment.restricted_notes, true);
    const activated = await shell.activateAssignment(openedAccepted.selectedAssignment.assignment_id);
    assert.equal(activated.selectedAssignment.assignment_phase, 'ACTIVE');
    assert.equal(activated.selectedAssignment.state, 'ACCEPTED');
    assert.equal(activated.selectedAssignment.in_service, false);
    assert.equal(activated.selectedAssignment.full_notes, false);
    const notices = accepted;
    const openedNotice = await shell.openNotice(notices.selected.notices[0].delivery_id);
    assert.equal(openedNotice.route, 'notice');
    assert.equal(openedNotice.phase, 'success');
    assert.equal(openedNotice.selectedNotice.delivery_id, notices.selected.notices[0].delivery_id);
    assert.equal(openedNotice.live_email, false);
    assert.equal(openedNotice.selectedNotice.sensitive_payload, false);
    assert.equal(openedNotice.selectedNotice.live_email, false);
    assert.ok(notices.selected.notices.every((item) => item.template_code && typeof item.created_at === 'number'));
    assert.equal(openedNotice.selectedNotice.template_code, notices.selected.notices[0].template_code);
    assert.equal(openedNotice.selectedNotice.created_at, notices.selected.notices[0].created_at);
    const failedNotice = await shell.markNoticeFailed(openedNotice.selectedNotice.delivery_id);
    assert.equal(failedNotice.selectedNotice.delivery_state, 'FAILED');
    assert.equal(failedNotice.selectedNotice.live_email, false);
    assert.equal(failedNotice.selectedNotice.sensitive_payload, false);
    assert.match(failedNotice.status, /failed/i);
    const emptyNotice = await shell.openNotice('');
    assert.equal(emptyNotice.route, 'notice');
    assert.equal(emptyNotice.phase, 'empty');
    assert.match(emptyNotice.emptyLabel, /queued notice/i);
    const missingNotice = await shell.openNotice('missing-notice-0001');
    assert.equal(missingNotice.phase, 'error');
    assert.ok(notices.selected.notices.some((item) => item.channel === 'IN_APP'));
    assert.ok(notices.selected.notices.some((item) => item.channel === 'EMAIL_QUEUED' && item.delivery_state === 'QUEUED'));
    assert.ok(notices.selected.status_events.some((item) => item.to_status === 'ASSIGNED'));
    const assignedEvent = notices.selected.status_events.find((item) => item.to_status === 'ASSIGNED');
    const openedStatus = await shell.openStatusEvent(assignedEvent.event_id);
    assert.equal(openedStatus.route, 'status-event');
    assert.equal(openedStatus.phase, 'success');
    assert.equal(openedStatus.selectedStatusEvent.event_id, assignedEvent.event_id);
    assert.equal(openedStatus.selectedStatusEvent.aid_promised, false);
    assert.equal(typeof assignedEvent.created_at, 'number');
    assert.equal(openedStatus.selectedStatusEvent.created_at, assignedEvent.created_at);
    assert.equal(openedStatus.live_email, false);
    const emptyStatus = await shell.openStatusEvent('');
    assert.equal(emptyStatus.route, 'status-event');
    assert.equal(emptyStatus.phase, 'empty');
    assert.match(emptyStatus.emptyLabel, /status event first/i);
    const missingStatus = await shell.openStatusEvent('missing-status-0001');
    assert.equal(missingStatus.phase, 'error');
    await shell.openNotices(notices.selected.request_id, {fromQueue: true});
    const requestId = notices.selected.request_id;
    const emptyNotices = await shell.openNotices('');
    assert.equal(emptyNotices.route, 'notices');
    assert.equal(emptyNotices.phase, 'empty');
    assert.match(emptyNotices.emptyLabel, /request first/i);
    const emptyQueueRequest = await shell.openQueueRequest('');
    assert.equal(emptyQueueRequest.route, 'notices');
    assert.equal(emptyQueueRequest.phase, 'empty');
    await shell.openNotices(requestId, {fromQueue: true});
    assert.equal(notices.live_email, false);
    assert.equal(notices.emergency, false);
    const acceptedAssignment = notices.selected.assignments.find((item) => item.state === 'ACCEPTED');
    const proposed = await shell.proposeAppointment(notices.selected.request_id, acceptedAssignment.assignment_id);
    assert.equal(proposed.route, 'appointment');
    assert.equal(proposed.appointment.state, 'PROPOSED');
    assert.equal(proposed.appointment.live_email, false);
    assert.equal(proposed.selected.appointments[0].state, 'PROPOSED');
    assert.equal(proposed.appointment.starts_at, 1900000000);
    assert.equal(proposed.appointment.ends_at, 1900003600);
    assert.equal(proposed.selected.appointments[0].starts_at, 1900000000);
    assert.equal(proposed.selected.appointments[0].ends_at, 1900003600);
    const confirmed = await shell.confirmAppointment(
      proposed.selected.appointments[0].appointment_id,
      notices.selected.request_id
    );
    assert.equal(confirmed.route, 'appointment');
    assert.equal(confirmed.selected.appointments[0].state, 'CONFIRMED');
    assert.equal(confirmed.appointment.state, 'CONFIRMED');
    assert.equal(confirmed.live_email, false);
    const openedAppointment = await shell.openAppointment(confirmed.appointment.appointment_id);
    assert.equal(openedAppointment.route, 'appointment');
    assert.equal(openedAppointment.appointment.state, 'CONFIRMED');
    assert.equal(openedAppointment.live_email, false);
    assert.equal(openedAppointment.appointment.timezone, 'America/New_York');
    const rescheduled = await shell.rescheduleAppointment();
    assert.equal(rescheduled.route, 'appointment');
    assert.equal(rescheduled.appointment.state, 'PROPOSED');
    assert.ok(rescheduled.appointment.starts_at > confirmed.appointment.starts_at);
    assert.equal(rescheduled.live_email, false);
    const cancelled = await shell.cancelAppointment();
    assert.equal(cancelled.route, 'appointment');
    assert.equal(cancelled.appointment.state, 'CANCELLED');
    assert.equal(cancelled.live_email, false);
    const emptyAppointment = await shell.openAppointment('');
    assert.equal(emptyAppointment.route, 'appointment');
    assert.equal(emptyAppointment.phase, 'empty');
    assert.match(emptyAppointment.emptyLabel, /appointment first/i);
    const missingAppointment = await shell.openAppointment('missing-appt-0001');
    assert.equal(missingAppointment.phase, 'error');
    await shell.openAppointment(confirmed.appointment.appointment_id);
    assert.ok(confirmed.selected.status_events.some((item) => item.to_status === 'SCHEDULED'));
    const video = await shell.proposeAppointment(
      notices.selected.request_id,
      acceptedAssignment.assignment_id,
      'VIDEO',
      1_900_010_000,
      1_900_013_600
    );
    assert.ok(video.selected.appointments.some((item) => item.contact_mode === 'VIDEO' && item.state === 'PROPOSED' && item.starts_at === 1900010000 && item.ends_at === 1900013600));
    assert.equal(video.live_email, false);
    const phone = await shell.proposeAppointment(
      notices.selected.request_id,
      acceptedAssignment.assignment_id,
      'PHONE',
      1_900_020_000,
      1_900_023_600
    );
    assert.ok(phone.selected.appointments.some((item) => item.contact_mode === 'PHONE' && item.state === 'PROPOSED'));
    assert.equal(phone.live_email, false);
    const completed = await shell.completeRequest();
    assert.equal(completed.route, 'status-event');
    assert.equal(completed.selectedStatusEvent.to_status, 'COMPLETED');
    assert.equal(completed.selectedStatusEvent.aid_promised, false);
    assert.ok(completed.selected.status_events.some((item) => item.to_status === 'COMPLETED'));
    assert.equal(completed.live_email, false);
    assert.equal(completed.emergency, false);
  } finally {
    api.close();
  }
});

test('Parish assistance minister can decline a proposed assignment', async () => {
  const {api, shell} = await live();
  try {
    shell.setDisplayName('Pat');
    await shell.signIn();
    shell.openRequest();
    shell.setNotes('Hospital visit when a minister is available.');
    await shell.submitRequest();
    const queue = await shell.openMinisterQueue();
    const assigned = await shell.assignOpen(queue.queue.open_requests[0].request_id);
    const declined = await shell.rejectAssignment(assigned.queue.proposed_assignments[0].assignment_id);
    assert.equal(declined.route, 'assignment');
    assert.equal(declined.selectedAssignment.state, 'REJECTED');
    assert.equal(declined.queue.proposed_assignments.length, 0);
    assert.equal((declined.queue.accepted_assignments || []).length, 0);
    assert.match(declined.status, /declined/i);
    assert.equal(declined.live_email, false);
    const cancelled = await shell.cancelRequest(queue.queue.open_requests[0].request_id);
    assert.equal(cancelled.route, 'status-event');
    assert.equal(cancelled.selectedStatusEvent.to_status, 'CANCELLED');
    assert.equal(cancelled.selectedStatusEvent.aid_promised, false);
    assert.ok(cancelled.selected.status_events.some((item) => item.to_status === 'CANCELLED'));
    assert.equal(cancelled.live_email, false);
    shell.openRequest();
    shell.setNotes('On behalf of a household member when a minister is available.');
    const onBehalf = await shell.submitOnBehalf();
    assert.equal(onBehalf.phase, 'success');
    assert.equal(onBehalf.live_email, false);
  } finally {
    api.close();
  }
});

test('Parish assistance accessibility and human triage never promise aid', async () => {
  const {api, shell} = await live();
  try {
    shell.setDisplayName('Pat');
    await shell.signIn();
    const facts = await shell.openAccessibility();
    assert.equal(facts.route, 'accessibility');
    assert.equal(facts.phase, 'success');
    assert.ok(facts.accessibilityFacts.some((item) => item.feature_category === 'ENTRANCE'));
    const entrance = facts.accessibilityFacts.find((item) => item.feature_category === 'ENTRANCE');
    const openedFact = await shell.openAccessibilityFact(entrance.fact_id);
    assert.equal(openedFact.route, 'accessibility-fact');
    assert.equal(openedFact.selectedFact.feature_category, 'ENTRANCE');
    assert.equal(openedFact.selectedFact.availability_promised, false);
    const emptyFact = await shell.openAccessibilityFact('');
    assert.equal(emptyFact.route, 'accessibility-fact');
    assert.equal(emptyFact.phase, 'empty');
    assert.match(emptyFact.emptyLabel, /accessibility fact/i);
    const missingFact = await shell.openAccessibilityFact('missing-fact-0001');
    assert.equal(missingFact.phase, 'error');
    const emptyParish = await shell.openAccessibility('parish-zz-00000001');
    assert.equal(emptyParish.phase, 'empty');
    assert.match(emptyParish.emptyLabel, /accessibility fact/i);
    const blankNeed = await shell.submitAccommodation();
    assert.equal(blankNeed.phase, 'error');
    shell.setNotes('Need a ramp description for a fixture parish.');
    const accommodation = await shell.submitAccommodation();
    assert.equal(accommodation.phase, 'success');
    assert.equal(accommodation.route, 'accommodation');
    assert.equal(accommodation.accommodation.availability_promised, false);
    assert.equal(accommodation.live_email, false);
    const reloadedAccommodation = await shell.openAccommodation(accommodation.accommodation.accommodation_id);
    assert.equal(reloadedAccommodation.route, 'accommodation');
    assert.equal(reloadedAccommodation.accommodation.accommodation_id, accommodation.accommodation.accommodation_id);
    assert.equal(reloadedAccommodation.accommodation.availability_promised, false);
    const emptyAccommodation = await shell.openAccommodation('');
    assert.equal(emptyAccommodation.route, 'accommodation');
    assert.equal(emptyAccommodation.phase, 'empty');
    assert.match(emptyAccommodation.emptyLabel, /accommodation request/i);
    const missingAccommodation = await shell.openAccommodation('missing-acc-0001');
    assert.equal(missingAccommodation.phase, 'error');
    const blankTriage = await shell.submitTriage();
    assert.equal(blankTriage.phase, 'error');
    shell.setNotes('Need a human coordinator review when a minister is available.');
    const triage = await shell.submitTriage();
    assert.equal(triage.phase, 'success');
    assert.equal(triage.route, 'triage');
    assert.ok(triage.triage.triage_request_id);
    assert.equal(triage.triage.aid_promised, false);
    assert.equal(triage.triage.emergency, false);
    assert.equal(triage.emergency, false);
    const reloadedTriage = await shell.reloadTriage(triage.triage.triage_request_id);
    assert.equal(reloadedTriage.route, 'triage');
    assert.equal(reloadedTriage.triage.triage_request_id, triage.triage.triage_request_id);
    assert.equal(reloadedTriage.triage.aid_promised, false);
    const emptyTriageReload = await shell.reloadTriage('');
    assert.equal(emptyTriageReload.route, 'triage');
    assert.equal(emptyTriageReload.phase, 'empty');
    await shell.reloadTriage(triage.triage.triage_request_id);
    const decided = await shell.decideTriage();
    assert.equal(decided.phase, 'success');
    assert.equal(decided.triage.decision.autonomous, false);
    assert.equal(decided.triage.decision.status, 'RECORDED');
    assert.equal(decided.live_email, false);
    const referred = await shell.createReferral();
    assert.equal(referred.route, 'referral');
    assert.equal(referred.referral.status, 'PENDING_CONSENT');
    assert.equal(referred.referral.aid_promised, false);
    const reloadedReferral = await shell.openReferral(referred.referral.referral_id);
    assert.equal(reloadedReferral.route, 'referral');
    assert.equal(reloadedReferral.referral.referral_id, referred.referral.referral_id);
    assert.equal(reloadedReferral.referral.aid_promised, false);
    const missingReferral = await shell.openReferral('missing-referral-0001');
    assert.equal(missingReferral.phase, 'error');
    const emptyReferral = await shell.openReferral('');
    assert.equal(emptyReferral.route, 'referral');
    assert.equal(emptyReferral.phase, 'empty');
    assert.match(emptyReferral.emptyLabel, /human referral/i);
    await shell.openReferral(referred.referral.referral_id);
    const approved = await shell.approveReferral();
    assert.equal(approved.route, 'referral');
    assert.equal(approved.referral.status, 'APPROVED');
    assert.equal(approved.referral.aid_promised, false);
    assert.equal(approved.emergency, false);
    const media = await shell.openAccessibleMedia();
    assert.equal(media.route, 'media');
    assert.equal(media.phase, 'success');
    assert.equal(media.accessibleMedia.caption_status, 'PUBLISHED');
    assert.equal(media.accessibleMedia.media_public_id, 'acc-pub-media-0001');
    assert.equal(media.accessibleMedia.live_recording, false);
    assert.equal(media.accessibleMedia.live_stream, false);
    assert.equal(media.accessibleMedia.published_captions_only, true);
    const emptyMedia = await shell.openAccessibleMedia('');
    assert.equal(emptyMedia.route, 'media');
    assert.equal(emptyMedia.phase, 'empty');
    assert.match(emptyMedia.emptyLabel, /captioned media first/i);
    const missingMedia = await shell.openAccessibleMedia('acc-missing-0001');
    assert.equal(missingMedia.route, 'media');
    assert.equal(missingMedia.phase, 'error');
    await shell.openAccessibleMedia('acc-pub-media-0001');
    shell.setNotes('Second triage for a declined referral when a minister is available.');
    await shell.submitTriage();
    await shell.decideTriage();
    await shell.createReferral();
    const declinedReferral = await shell.declineReferral();
    assert.equal(declinedReferral.referral.status, 'DECLINED');
    assert.equal(declinedReferral.referral.aid_promised, false);
    assert.equal(declinedReferral.emergency, false);
    shell.setNotes('Third triage for a withdrawn referral when a minister is available.');
    await shell.submitTriage();
    await shell.decideTriage();
    await shell.createReferral();
    const withdrawn = await shell.withdrawReferral();
    assert.equal(withdrawn.referral.status, 'WITHDRAWN');
    assert.equal(withdrawn.referral.aid_promised, false);
    assert.equal(withdrawn.emergency, false);
  } finally {
    api.close();
  }
});

test('Parish assistance sign-in lists saved requests', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  const client = {
    async listCategories() { return {items: []}; },
    async listMine() {
      return {items: [{request_id: 'req-aaaaaaaa', status: 'SUBMITTED', summary: 'Visit', category_id: 'homebound'}]};
    }
  };
  const shell = createParishAssistanceShell({session, client});
  shell.setDisplayName('Pat');
  const home = await shell.signIn();
  assert.equal(home.route, 'home');
  assert.equal(home.phase, 'success');
  assert.equal(home.requests[0].request_id, 'req-aaaaaaaa');
  assert.equal(home.requests[0].status, 'SUBMITTED');
});

test('Parish assistance mine screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  let mineReads = 0;
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; },
    async listMine() {
      mineReads += 1;
      if (mineReads === 1) return {items: []};
      return pending.promise;
    }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  const mine = shell.openMine();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'home');
  pending.resolve({items: []});
  const done = await mine;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /assistance request/i);
});

test('Parish assistance status-event screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; },
    async getStatusEvent() { return pending.promise; }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  const opened = shell.openStatusEvent('status-event-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'status-event');
  pending.resolve({event_id: '', live_email: false, emergency: false, aid_promised: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /status event first/i);
});

test('Parish assistance assignment screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; },
    async getAssignment() { return pending.promise; }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  const opened = shell.openAssignment('assign-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'assignment');
  pending.resolve({assignment_id: '', live_email: false, emergency: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /assignment first/i);
});

test('Parish assistance appointment screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; },
    async getAppointment() { return pending.promise; }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  const opened = shell.openAppointment('appt-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'appointment');
  pending.resolve({appointment_id: '', live_email: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /appointment first/i);
});

test('Parish assistance request-detail screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; },
    async getRequest() { return pending.promise; }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  const opened = shell.openRequestDetail('request-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'request-detail');
  pending.resolve({request_id: '', notices: [], live_email: false, public_directory: false, emergency: false, aid_promised: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /request first/i);
});

test('Parish assistance admin-schedule screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; },
    async getAdminSchedule() { return pending.promise; }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  const opened = shell.openAdminSchedule();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'admin-schedule');
  pending.resolve({availability: [], conflicts: [], bookings: [], full_notes: false, book: false, live_email: false, module_admin_grant: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /scheduler availability/i);
});

test('Parish assistance admin-config screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; },
    async getAdminConfig() { return pending.promise; }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  const opened = shell.openAdminConfig();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'admin-config');
  pending.resolve({category_versions: [], role_eligibility: [], production_active: false, module_admin_grant: false, live_email: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /production category version/i);
});

test('Parish assistance request-detail screen shows loading then error on live email', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; },
    async getRequest() { return pending.promise; }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  const opened = shell.openRequestDetail('request-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'request-detail');
  pending.resolve({request_id: 'request-aaaaaaaa', live_email: true, public_directory: false, notices: []});
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish assistance request-detail screen shows loading then error on SENT notice', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; },
    async getRequest() { return pending.promise; }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  const opened = shell.openRequestDetail('request-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  pending.resolve({
    request_id: 'request-aaaaaaaa',
    live_email: false,
    public_directory: false,
    notices: [{delivery_id: 'delivery-aaaaaaaa', channel: 'EMAIL', delivery_state: 'SENT'}]
  });
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish assistance request-detail screen shows loading then error on public directory', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; },
    async getRequest() { return pending.promise; }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  const opened = shell.openRequestDetail('request-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  pending.resolve({request_id: 'request-aaaaaaaa', live_email: false, public_directory: true, notices: []});
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /public directory/i);
});

test('Parish assistance request-detail screen shows loading then error on IN_SERVICE', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; },
    async getRequest() { return pending.promise; }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  const opened = shell.openRequestDetail('request-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  pending.resolve({request_id: 'request-aaaaaaaa', status: 'IN_SERVICE', live_email: false, public_directory: false, notices: []});
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /IN_SERVICE/);
});

test('Parish assistance admin-schedule screen shows loading then error on live booking', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; },
    async getAdminSchedule() { return pending.promise; }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  const opened = shell.openAdminSchedule();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'admin-schedule');
  pending.resolve({availability: [], conflicts: [], bookings: [], full_notes: true, book: true, live_email: false, module_admin_grant: false});
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /scheduler notes/i);
});

test('Parish assistance admin-config screen shows loading then error on module-admin grant', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; },
    async getAdminConfig() { return pending.promise; }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  const opened = shell.openAdminConfig();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'admin-config');
  pending.resolve({category_versions: [], role_eligibility: [], production_active: true, module_admin_grant: true, live_email: false});
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /module-administrator/i);
});

test('Parish assistance refuse schedule book shows loading then error', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; },
    async refuseScheduleBook() {
      await pending.promise;
      throw new Error('Live scheduler booking requires a module-administrator grant. Full notes stay hidden.');
    }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  const opened = shell.refuseScheduleBook();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'admin-schedule');
  pending.resolve();
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /scheduler booking/i);
});

test('Parish assistance refuse admin config shows loading then error', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; },
    async refuseAdminConfig() {
      await pending.promise;
      throw new Error('Category routing policy requires a module-administrator grant.');
    }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  const opened = shell.refuseAdminConfig();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'admin-config');
  pending.resolve();
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /module-administrator/i);
});

test('Parish assistance notices screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; },
    async getRequest() { return pending.promise; }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  const opened = shell.openNotices('request-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'notices');
  pending.resolve({request_id: 'request-aaaaaaaa', notices: [], appointments: [], status_events: [], live_email: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /queued notices/i);
});

test('Parish assistance expired session returns to sign-in', async () => {
  let now = 1_000;
  const session = createLocalSession({
    appId: 'parish-assistance',
    storage: memoryStorage(),
    now: () => now,
    ttlMs: 1_000
  });
  session.signIn({displayName: 'Pat'});
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; },
    async getRequest() { throw new Error('Worker should not run after expiry'); }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  now = 3_000;
  const expired = await shell.openNotices('request-aaaaaaaa');
  assert.equal(expired.route, 'sign-in');
  assert.match(expired.error, /expired/i);
  assert.equal(expired.selected, null);
  assert.equal(expired.displayName, '');
});

test('Parish assistance settings load queued notification preferences', async () => {
  const {api, shell} = await live();
  try {
    shell.setDisplayName('Pat');
    await shell.signIn();
    const settings = await shell.openSettings();
    assert.equal(settings.route, 'settings');
    assert.equal(settings.phase, 'success');
    assert.equal(settings.preferences.live_email, false);
    assert.equal(settings.preferences.notification_channel, 'IN_APP_QUEUED');
    assert.equal(settings.preferences.emergency, false);
    const reloaded = await shell.openSettings();
    assert.equal(reloaded.preferences.aid_promised, false);
    const saved = await shell.saveSettings();
    assert.equal(saved.route, 'settings');
    assert.equal(saved.preferences.notification_channel, 'IN_APP_QUEUED');
    assert.equal(saved.preferences.live_email, false);
    assert.equal(saved.preferences.language, 'en');
    assert.equal(saved.preferences.large_text, true);
    assert.equal(saved.preferences.high_contrast, true);
    assert.equal(saved.preferences.reduce_motion, true);
    assert.equal(saved.preferences.hebrew_yiddish_approved, false);
    assert.equal(saved.preferences.module_admin_grant, false);
    assert.equal(saved.preferences.other_parish, false);
    assert.match(saved.status, /IN_APP_QUEUED/);
    const adminConfig = await shell.refuseAdminConfig();
    assert.equal(adminConfig.phase, 'error');
    assert.equal(adminConfig.route, 'admin-config');
    assert.match(adminConfig.error, /module-administrator/i);
    const inspectedConfig = await shell.openAdminConfig();
    assert.equal(inspectedConfig.route, 'admin-config');
    assert.equal(inspectedConfig.phase, 'empty');
    assert.equal(inspectedConfig.adminConfig.production_active, false);
    assert.equal(inspectedConfig.adminConfig.module_admin_grant, false);
    assert.equal(inspectedConfig.adminConfig.live_email, false);
    const schedule = await shell.openAdminSchedule();
    assert.equal(schedule.route, 'admin-schedule');
    assert.equal(schedule.phase, 'empty');
    assert.equal(schedule.adminSchedule.full_notes, false);
    assert.equal(schedule.adminSchedule.book, false);
    assert.equal(schedule.adminSchedule.live_email, false);
    const booked = await shell.refuseScheduleBook();
    assert.equal(booked.phase, 'error');
    assert.match(booked.error, /scheduler booking/i);
  } finally {
    api.close();
  }
});

test('Parish assistance routing screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; },
    async routingQueue() { return pending.promise; }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  const opened = shell.openRoutingQueue();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'routing');
  pending.resolve({items: [], automatic_assignment: false, live_routing_enabled: false, sensitive_narrative_exposed: false, live_email: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /fail-closed routing/i);
});

test('Parish assistance cart overlay is empty and refuses 0175 paths', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; },
    async inspectCartControls() { return pending.promise; },
    async inspectFamilyMedia() {
      return {items: [], file_bytes_stored: 0, live_storage: false, live_email: false, live_push_sent: false, listing_status_public: false};
    },
    async inspectArtisanSelling() {
      return {items: [], classification: 'INDEPENDENT', employment_mixed: false, classification_changed: false, live_payment_executed: false};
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
    async refuseCartControls() { throw new Error('Native apps refuse website Worker paths from 0158-0176.'); },
    async refuseCartQuote() { throw new Error('Native apps refuse website Worker paths from 0158-0176.'); },
    async refuseOrderShipment() { throw new Error('Native apps refuse website Worker paths from 0158-0176.'); },
    async refuseStaffOrders() { throw new Error('Native apps refuse website Worker paths from 0158-0176.'); },
    async refuseOrderOperation() { throw new Error('Native apps refuse website Worker paths from 0158-0176.'); },
    async refuseAdminArtisanRecognitionConsent() { throw new Error('Native apps refuse website Worker paths from 0158-0176.'); },
    async refuseOpsHealth() { throw new Error('Native apps refuse website Worker paths from 0158-0176.'); }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  const opened = shell.openCartControls();
  assert.equal(shell.getView().phase, 'loading');
  pending.resolve({items: [], merge_performed: false, hebrew_goods_invented: false, live_payment_executed: false, reserved_units: 0});
  const cart = await opened;
  assert.equal(cart.route, 'cart-controls');
  assert.equal(cart.phase, 'empty');
  assert.match(cart.emptyLabel, /Catholic cart and stock controls stay on the website Worker/);
  const family = await shell.openFamilyMedia();
  assert.equal(family.phase, 'empty');
  const artisan = await shell.openArtisanSelling();
  assert.equal(artisan.phase, 'empty');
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
  const refused = await shell.refuseCartControls();
  assert.equal(refused.phase, 'error');
  assert.match(refused.error, /0158-0176/);
  const quote = await shell.refuseCartQuote();
  assert.equal(quote.phase, 'error');
  assert.match(quote.error, /0158-0176/);
  const refuseShip = await shell.refuseOrderShipment();
  assert.equal(refuseShip.phase, 'error');
  assert.match(refuseShip.error, /0158-0176/);
  const refuseStaff = await shell.refuseStaffOrders();
  assert.equal(refuseStaff.phase, 'error');
  assert.match(refuseStaff.error, /0158-0176/);
  const refuseOps = await shell.refuseOpsHealth();
  assert.equal(refuseOps.phase, 'error');
  assert.match(refuseOps.error, /0158-0176/);
  const refuseOperation = await shell.refuseOrderOperation();
  assert.equal(refuseOperation.phase, 'error');
  assert.match(refuseOperation.error, /0158-0176/);
  const refuseAdminConsent = await shell.refuseAdminArtisanRecognitionConsent();
  assert.equal(refuseAdminConsent.phase, 'error');
  assert.match(refuseAdminConsent.error, /0158-0176/);
});

test('Parish assistance notices screen refuses live email', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; },
    async getRequest() {
      return {request_id: 'request-aaaaaaaa', live_email: true, notices: [], appointments: [], status_events: []};
    }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  const refused = await shell.openNotices('request-aaaaaaaa');
  assert.equal(refused.phase, 'error');
  assert.match(refused.error, /live email/i);
});

test('Parish assistance minister queue shows loading then empty', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; },
    async ministerQueue() { return pending.promise; }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  const opened = shell.openMinisterQueue();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'queue');
  pending.resolve({open_requests: [], proposed_assignments: [], accepted_assignments: []});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /open requests, proposed assignments, or accepted work/i);
});

test('Parish assistance category screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; },
    async getCategory() { return pending.promise; }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  const opened = shell.openCategory('parish-cat-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'category');
  pending.resolve({category_id: '', emergency: false, aid_promised: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /assistance category first/i);
});

test('Parish assistance accessibility screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  let accessibilityReads = 0;
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; },
    async listAccessibility() {
      accessibilityReads += 1;
      if (accessibilityReads === 1) return {items: [], availability_promised: false, aid_promised: false};
      return pending.promise;
    }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  const opened = shell.openAccessibility();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'accessibility');
  pending.resolve({items: []});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /accessibility fact is published/i);
});

test('Parish assistance accessibility-fact screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; },
    async getAccessibilityFact() { return pending.promise; }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  const opened = shell.openAccessibilityFact('fact-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'accessibility-fact');
  pending.resolve({fact_id: '', availability_promised: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /accessibility fact first/i);
});

test('Parish assistance accommodation screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; },
    async getAccommodation() { return pending.promise; }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  const opened = shell.openAccommodation('acc-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'accommodation');
  pending.resolve({accommodation_id: '', availability_promised: false, live_email: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /accommodation request first/i);
});

test('Parish assistance notice screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; },
    async getNotice() { return pending.promise; }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  const opened = shell.openNotice('delivery-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'notice');
  pending.resolve({delivery_id: '', live_email: false, sensitive_payload: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /queued notice first/i);
});

test('Parish assistance captioned media screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; },
    async getAccessibleMedia() { return pending.promise; }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  const opened = shell.openAccessibleMedia('acc-pub-media-0001');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'media');
  pending.resolve({live_email: false, aid_promised: false, live_recording: false, live_stream: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /captioned media first/i);
});

test('Parish assistance settings screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; },
    async getPreferences() { return pending.promise; },
    async listMine() { return {items: []}; }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  const opened = shell.openSettings();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'settings');
  pending.resolve({live_email: false, emergency: false, aid_promised: false, notification_channel: 'IN_APP_QUEUED'});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /notification preferences/i);
});

test('Parish assistance settings save refuses a non-English preference', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async savePreferences() {
        return {
          account_subject: 'ada',
          language: 'he',
          notification_channel: 'IN_APP_QUEUED',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          emergency: false,
          aid_promised: false,
          hebrew_yiddish_approved: false,
          module_admin_grant: false,
          other_parish: false
        };
      },
      async getPreferences() {
        reads += 1;
        return {account_subject: 'ada', language: 'en', notification_channel: 'IN_APP_QUEUED', large_text: true, high_contrast: true, reduce_motion: true};
      }
    }
  });
  const saved = shell.saveSettings();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance settings reload refuses a different account', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async savePreferences() {
        return {
          account_subject: 'ada',
          language: 'en',
          notification_channel: 'IN_APP_QUEUED',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          emergency: false,
          aid_promised: false,
          hebrew_yiddish_approved: false,
          module_admin_grant: false,
          other_parish: false
        };
      },
      async getPreferences() {
        reads += 1;
        return {
          account_subject: 'other',
          language: 'en',
          notification_channel: 'IN_APP_QUEUED',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          emergency: false,
          aid_promised: false,
          hebrew_yiddish_approved: false,
          module_admin_grant: false,
          other_parish: false
        };
      }
    }
  });
  const saved = shell.saveSettings();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance settings reload refuses a different request count', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async savePreferences() {
        return {
          account_subject: 'ada',
          request_count: 2,
          language: 'en',
          notification_channel: 'IN_APP_QUEUED',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          emergency: false,
          aid_promised: false,
          hebrew_yiddish_approved: false,
          module_admin_grant: false,
          other_parish: false
        };
      },
      async getPreferences() {
        reads += 1;
        return {
          account_subject: 'ada',
          request_count: 0,
          language: 'en',
          notification_channel: 'IN_APP_QUEUED',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          emergency: false,
          aid_promised: false,
          hebrew_yiddish_approved: false,
          module_admin_grant: false,
          other_parish: false
        };
      }
    }
  });
  const saved = shell.saveSettings();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance settings reload refuses a request count marked zero', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async savePreferences() {
        return {
          account_subject: 'ada',
          request_count: 0,
          language: 'en',
          notification_channel: 'IN_APP_QUEUED',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          emergency: false,
          aid_promised: false,
          hebrew_yiddish_approved: false,
          module_admin_grant: false,
          other_parish: false
        };
      },
      async getPreferences() {
        reads += 1;
        return {
          account_subject: 'ada',
          request_count: 1,
          language: 'en',
          notification_channel: 'IN_APP_QUEUED',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          emergency: false,
          aid_promised: false,
          hebrew_yiddish_approved: false,
          module_admin_grant: false,
          other_parish: false
        };
      }
    }
  });
  const saved = shell.saveSettings();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance settings reload keeps the preferences when the request count is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  const shell = createParishAssistanceShell({
    session,
    client: {
      async savePreferences() {
        return {
          account_subject: 'ada',
          request_count: 1,
          language: 'en',
          notification_channel: 'IN_APP_QUEUED',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          emergency: false,
          aid_promised: false,
          hebrew_yiddish_approved: false,
          module_admin_grant: false,
          other_parish: false
        };
      },
      async getPreferences() {
        return {
          account_subject: 'ada',
          language: 'en',
          notification_channel: 'IN_APP_QUEUED',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          emergency: false,
          aid_promised: false,
          hebrew_yiddish_approved: false,
          module_admin_grant: false,
          other_parish: false
        };
      }
    }
  });
  const done = await shell.saveSettings();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Notification channel is IN_APP_QUEUED/i);
});

test('Parish assistance settings reload refuses a dropped large-text choice', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async savePreferences() {
        return {
          account_subject: 'ada',
          language: 'en',
          notification_channel: 'IN_APP_QUEUED',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          emergency: false,
          aid_promised: false,
          hebrew_yiddish_approved: false,
          module_admin_grant: false,
          other_parish: false
        };
      },
      async getPreferences() {
        reads += 1;
        return {
          account_subject: 'ada',
          language: 'en',
          notification_channel: 'IN_APP_QUEUED',
          large_text: false,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          emergency: false,
          aid_promised: false,
          hebrew_yiddish_approved: false,
          module_admin_grant: false,
          other_parish: false
        };
      }
    }
  });
  const saved = shell.saveSettings();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance settings save refuses a live channel on the reload', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  const shell = createParishAssistanceShell({
    session,
    client: {
      async savePreferences() {
        return {
          account_subject: 'ada',
          language: 'en',
          notification_channel: 'IN_APP_QUEUED',
          live_email: false,
          emergency: false,
          aid_promised: false,
          hebrew_yiddish_approved: false,
          module_admin_grant: false
        };
      },
      async getPreferences() {
        return {
          account_subject: 'ada',
          language: 'en',
          notification_channel: 'EMAIL',
          live_email: false,
          emergency: false,
          aid_promised: false,
          hebrew_yiddish_approved: false,
          module_admin_grant: false
        };
      }
    }
  });
  const saved = shell.saveSettings();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish assistance settings save shows loading then empty', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; },
    savePreferences() { return pending.promise; },
    async getPreferences() {
      return {live_email: false, emergency: false, aid_promised: false, notification_channel: 'IN_APP_QUEUED', hebrew_yiddish_approved: false};
    }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  const opened = shell.saveSettings();
  assert.equal(shell.getView().phase, 'loading');
  pending.resolve({live_email: false, emergency: false, aid_promised: false, notification_channel: 'IN_APP_QUEUED', hebrew_yiddish_approved: false});
  const done = await opened;
  assert.equal(done.route, 'settings');
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /notification preferences/i);
});

test('Parish assistance bilingual grant and live WCAG stay refused', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; }
  };
  const shell = createParishAssistanceShell({session, client});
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

test('Parish assistance Catholic-only overlay and local session stub stay fail-closed', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  const catholic = await shell.openCatholicOnly();
  assert.equal(catholic.route, 'native-catholic');
  assert.equal(catholic.phase, 'empty');
  assert.equal(catholic.nativeUx.catholic.jewish_root, false);
  const localSession = await shell.openLocalSession();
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
});

test('Parish assistance privacy, session timeout, and mixed catalog stay fail-closed', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  const privacy = await shell.openPrivacyPreference();
  assert.equal(privacy.route, 'native-privacy');
  assert.equal(privacy.phase, 'empty');
  const timeout = await shell.openSessionTimeout();
  assert.equal(timeout.nativeUx.timeout.identity_refresh, false);
  const catalog = await shell.openCatholicCatalog();
  assert.equal(catalog.nativeUx.catalog.jewish_service, false);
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

test('Parish assistance queued notices and keyboard focus stay fail-closed', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  const notices = await shell.openQueuedNotice();
  assert.equal(notices.nativeUx.notices.delivery_state, 'QUEUED');
  const keyboard = await shell.openKeyboardFocus();
  assert.equal(keyboard.phase, 'empty');
  const push = await shell.refuseLivePush();
  assert.equal(push.phase, 'error');
  assert.match(push.error, /live push/);
  const capture = await shell.refuseLiveKeyboardCapture();
  assert.equal(capture.phase, 'error');
  assert.match(capture.error, /live keyboard capture/);
});

test('Parish assistance capture consent, photo bytes, and vault bytes stay fail-closed', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  const consent = await shell.openCaptureConsent();
  assert.equal(consent.nativeUx.capture.bytes_stored, 0);
  const photo = await shell.openPhotoBytes();
  assert.equal(photo.phase, 'empty');
  const vault = await shell.openVaultBytes();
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

test('Parish assistance location, contacts, and clipboard stay fail-closed', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  const location = await shell.openLocation();
  assert.equal(location.nativeUx.location.coordinates_stored, 0);
  const contacts = await shell.openContacts();
  assert.equal(contacts.phase, 'empty');
  const clipboard = await shell.openClipboard();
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

test('Parish assistance biometric, advertising ID, and background fetch stay fail-closed', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  const biometric = await shell.openBiometric();
  assert.equal(biometric.nativeUx.biometric.passkey, false);
  const advertising = await shell.openAdvertisingId();
  assert.equal(advertising.phase, 'empty');
  const background = await shell.openBackgroundFetch();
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

test('Parish assistance calendar, SMS, and sensors stay fail-closed', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  const calendar = await shell.openCalendar();
  assert.equal(calendar.nativeUx.calendar.calendar_read, false);
  const sms = await shell.openSms();
  assert.equal(sms.phase, 'empty');
  const sensors = await shell.openSensors();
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

test('Parish assistance NFC, Bluetooth, and nearby devices stay fail-closed', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  const nfc = await shell.openNfc();
  assert.equal(nfc.nativeUx.nfc.tag_write, false);
  const bluetooth = await shell.openBluetooth();
  assert.equal(bluetooth.phase, 'empty');
  const nearby = await shell.openNearby();
  assert.equal(nearby.nativeUx.nearby.devices_found, 0);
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

test('Parish assistance screen capture, USB, and Wi-Fi Direct stay fail-closed', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  const screen = await shell.openScreenCapture();
  assert.equal(screen.nativeUx.screen.screen_record, false);
  const usb = await shell.openUsb();
  assert.equal(usb.phase, 'empty');
  const wifi = await shell.openWifi();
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

test('Parish assistance family media overlay shows loading then empty', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; },
    async inspectFamilyMedia() { return pending.promise; }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  const opened = shell.openFamilyMedia();
  assert.equal(shell.getView().phase, 'loading');
  pending.resolve({items: [], file_bytes_stored: 0, live_storage: false, live_email: false, live_push_sent: false, listing_status_public: false});
  const done = await opened;
  assert.equal(done.route, 'family-media');
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /FamilyTies media is not on this native app/);
});

test('Parish assistance artisan overlay shows loading then empty', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; },
    async inspectArtisanSelling() { return pending.promise; }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  const opened = shell.openArtisanSelling();
  assert.equal(shell.getView().phase, 'loading');
  pending.resolve({items: [], classification: 'INDEPENDENT', employment_mixed: false, classification_changed: false, live_payment_executed: false});
  const done = await opened;
  assert.equal(done.route, 'artisan-selling');
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /Independent artisan selling is not on this native app/);
});

test('Parish assistance notice screen shows loading then error on live email', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; },
    async getNotice() { return pending.promise; }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  const opened = shell.openNotice('delivery-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  pending.resolve({delivery_id: 'delivery-aaaaaaaa', live_email: true, sensitive_payload: false});
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish assistance triage screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; },
    async getTriage() { return pending.promise; }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  const opened = shell.reloadTriage('triage-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'triage');
  pending.resolve({triage_request_id: '', aid_promised: false, emergency: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /human triage/i);
});

test('Parish assistance triage screen shows loading then error when aid is promised', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; },
    async getTriage() { return pending.promise; }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  const opened = shell.reloadTriage('triage-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  pending.resolve({triage_request_id: 'triage-aaaaaaaa', aid_promised: true, emergency: false});
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
});

test('Parish assistance referral screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const shell = createParishAssistanceShell({
    session,
    client: {
      async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; }
    }
  });
  await shell.signIn();
  const opened = shell.openReferral('');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'referral');
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.equal(done.referral, null);
  assert.match(done.emptyLabel, /human referral/i);
});

test('Parish assistance referral screen shows loading then error on live email', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const pending = deferred();
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; },
    async getReferral() { return pending.promise; }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  const opened = shell.openReferral('referral-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'referral');
  pending.resolve({referral_id: 'referral-aaaaaaaa', live_email: true, aid_promised: false, emergency: false});
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
});

test('Parish assistance shipped screens show loading then error on live flags', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const cases = [
    ['openStatusEvent', 'status-event-aaaaaaaa', 'getStatusEvent', {event_id: 'status-event-aaaaaaaa', live_email: true, emergency: false, aid_promised: false}, /automated aid/i],
    ['openAssignment', 'assign-aaaaaaaa', 'getAssignment', {assignment_id: 'assign-aaaaaaaa', live_email: true, emergency: false, in_service: false, full_notes: false}, /live email/i],
    ['openAppointment', 'appt-aaaaaaaa', 'getAppointment', {appointment_id: 'appt-aaaaaaaa', live_email: true}, /live email/i],
    ['openNotices', 'request-aaaaaaaa', 'getRequest', {request_id: 'request-aaaaaaaa', live_email: true, notices: []}, /live email/i],
    ['openRoutingQueue', null, 'routingQueue', {items: [], automatic_assignment: true, live_routing_enabled: false, sensitive_narrative_exposed: false, live_email: false}, /live routing/i],
    ['openCategory', 'parish-cat-aaaaaaaa', 'getCategory', {category_id: 'parish-cat-aaaaaaaa', emergency: true, aid_promised: false}, /automated aid/i],
    ['openAccessibilityFact', 'fact-aaaaaaaa', 'getAccessibilityFact', {fact_id: 'fact-aaaaaaaa', availability_promised: true}, /availability promise/i],
    ['openAccommodation', 'acc-aaaaaaaa', 'getAccommodation', {accommodation_id: 'acc-aaaaaaaa', availability_promised: true, live_email: false}, /availability promise/i],
    ['openAccessibleMedia', 'media-aaaaaaaa', 'getAccessibleMedia', {media_public_id: 'media-aaaaaaaa', live_email: true, aid_promised: false, live_recording: false, live_stream: false}, /live email/i],
    ['openSettings', null, 'getPreferences', {live_email: true, emergency: false, aid_promised: false, notification_channel: 'IN_APP_QUEUED'}, /live email/i]
  ];
  for (const [open, arg, stub, payload, error] of cases) {
    const pending = deferred();
    const client = {
      async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; },
      async listMine() { return {items: []}; },
      [stub]() { return pending.promise; }
    };
    const shell = createParishAssistanceShell({session, client});
    await shell.signIn();
    const opened = arg == null ? shell[open]() : shell[open](arg);
    assert.equal(shell.getView().phase, 'loading');
    pending.resolve(payload);
    const done = await opened;
    assert.equal(done.phase, 'error');
    assert.match(done.error, error, open);
  }
});

test('Parish assistance 0168-0176 website overlays show loading then empty', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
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
    const shell = createParishAssistanceShell({session, client});
    const opened = shell[open]();
    assert.equal(shell.getView().phase, 'loading');
    pending.resolve(payload);
    const done = await opened;
    assert.equal(done.route, route);
    assert.equal(done.phase, 'empty');
    assert.match(done.emptyLabel, empty);
  }
});

test('Parish assistance dedicated inspects stay empty until a closed row is chosen', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; },
    async routingQueue() {
      return {
        items: [{
          assignment_id: 'assign-aaaaaaaa',
          intake_request_id: 'request-aaaaaaaa',
          assignment_status: 'PROPOSED',
          summary_preview: 'Human proposal',
          sensitive_narrative_exposed: false,
          automatic_assignment: false,
          live_email: false
        }],
        automatic_assignment: false,
        live_routing_enabled: false,
        sensitive_narrative_exposed: false,
        live_email: false
      };
    },
    async getAdminSchedule() {
      return {
        availability: [{slot_id: 'slot-aaaaaaaa', starts_at: '09:00', book: false, full_notes: false, live_email: false}],
        conflicts: [],
        bookings: [],
        full_notes: false,
        book: false,
        live_email: false,
        module_admin_grant: false
      };
    },
    async getAdminConfig() {
      return {
        category_versions: [{version_id: 'ver-aaaaaaaa', label: 'Sandbox', production_active: false, module_admin_grant: false, live_email: false}],
        role_eligibility: [],
        production_active: false,
        module_admin_grant: false,
        live_email: false
      };
    }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  const blank = shell.openRoutingItem('');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'routing-item');
  const emptyInspect = await blank;
  assert.equal(emptyInspect.phase, 'empty');
  assert.equal(emptyInspect.selectedRoutingItem, null);
  await shell.openRoutingQueue();
  const row = await shell.openRoutingItem('assign-aaaaaaaa');
  assert.equal(row.route, 'routing-item');
  assert.equal(row.phase, 'success');
  assert.equal(row.selectedRoutingItem.automatic_assignment, false);
  assert.equal(row.selectedRoutingItem.sensitive_narrative_exposed, false);
  const missingSlot = shell.openScheduleSlot('');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'schedule-slot');
  const emptySlot = await missingSlot;
  assert.equal(emptySlot.phase, 'empty');
  assert.match(emptySlot.emptyLabel, /scheduler slot first/i);
  await shell.openAdminSchedule();
  const slot = await shell.openScheduleSlot('slot-aaaaaaaa');
  assert.equal(slot.route, 'schedule-slot');
  assert.equal(slot.phase, 'success');
  assert.equal(slot.selectedScheduleSlot.full_notes, false);
  assert.equal(slot.selectedScheduleSlot.book, false);
  const missingBooking = shell.openScheduleBooking('');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'schedule-booking');
  const emptyBooking = await missingBooking;
  assert.equal(emptyBooking.phase, 'empty');
  assert.match(emptyBooking.emptyLabel, /scheduler booking first/i);
  await shell.openAdminConfig();
  const version = await shell.openCategoryVersion('ver-aaaaaaaa');
  assert.equal(version.route, 'category-version');
  assert.equal(version.phase, 'success');
  assert.equal(version.selectedCategoryVersion.production_active, false);
  const missingVersion = shell.openCategoryVersion('');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'category-version');
  const emptyVersion = await missingVersion;
  assert.equal(emptyVersion.phase, 'empty');
  assert.match(emptyVersion.emptyLabel, /category version first/i);
  const missingRole = shell.openRoleEligibility('');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'role-eligibility');
  const emptyRole = await missingRole;
  assert.equal(emptyRole.phase, 'empty');
  assert.match(emptyRole.emptyLabel, /role eligibility row first/i);
});

test('Parish assistance routing inspect refuses an exposed narrative', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const client = {
    async listCategories() { return {items: [{category_id: 'parish-cat-aaaaaaaa', display_name: 'Homebound'}]}; },
    async routingQueue() {
      return {
        items: [{
          assignment_id: 'assign-bbbbbbbb',
          assignment_status: 'PROPOSED',
          summary_preview: 'Hidden',
          sensitive_narrative_exposed: true
        }],
        automatic_assignment: false,
        live_routing_enabled: false,
        sensitive_narrative_exposed: false,
        live_email: false
      };
    }
  };
  const shell = createParishAssistanceShell({session, client});
  await shell.signIn();
  const refused = await shell.openRoutingQueue();
  assert.equal(refused.phase, 'error');
  assert.match(refused.error, /live routing/i);
});

test('Parish assignment, appointment, and status saves show loading then error', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const assignmentPending = deferred();
  const assignShell = createParishAssistanceShell({
    session,
    client: {
      async assign() { return {assignment_id: 'assign-aaaaaaaa', live_email: false}; },
      async ministerQueue() { return {open_requests: [], proposed_assignments: [], accepted_assignments: []}; },
      async getAssignment() { return assignmentPending.promise; }
    }
  });
  const assigned = assignShell.assignOpen('request-aaaaaaaa');
  assert.equal(assignShell.getView().phase, 'loading');
  assignmentPending.resolve({
    assignment_id: 'assign-aaaaaaaa',
    live_email: true,
    emergency: false,
    in_service: false,
    full_notes: false
  });
  const assignDone = await assigned;
  assert.equal(assignDone.phase, 'error');
  assert.match(assignDone.error, /live email/i);

  const appointmentPending = deferred();
  const appointmentShell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() { return {appointment_id: 'appt-aaaaaaaa', live_email: false, aid_promised: false}; },
      async getRequest() {
        return {request_id: 'request-aaaaaaaa', live_email: false, notices: [], status_events: [], appointments: []};
      },
      async getAppointment() { return appointmentPending.promise; }
    }
  });
  const proposed = appointmentShell.proposeAppointment('request-aaaaaaaa', 'assign-aaaaaaaa', 'IN_PERSON');
  assert.equal(appointmentShell.getView().phase, 'loading');
  appointmentPending.resolve({appointment_id: 'appt-aaaaaaaa', live_email: true});
  const appointmentDone = await proposed;
  assert.equal(appointmentDone.phase, 'error');
  assert.match(appointmentDone.error, /live email/i);

  const statusPending = deferred();
  const statusShell = createParishAssistanceShell({
    session,
    client: {
      async getRequest() {
        return {
          request_id: 'request-aaaaaaaa',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          status: 'SUBMITTED',
          notices: [],
          appointments: [],
          status_events: [{event_id: 'status-event-aaaaaaaa', to_status: 'COMPLETED'}]
        };
      },
      async listMine() { return {items: []}; },
      async recordStatus() { return {}; },
      async getStatusEvent() { return statusPending.promise; }
    }
  });
  await statusShell.openNotices('request-aaaaaaaa');
  const completed = statusShell.completeRequest();
  assert.equal(statusShell.getView().phase, 'loading');
  statusPending.resolve({
    event_id: 'status-event-aaaaaaaa',
    to_status: 'COMPLETED',
    live_email: true,
    emergency: false,
    aid_promised: false
  });
  const statusDone = await completed;
  assert.equal(statusDone.phase, 'error');
  assert.match(statusDone.error, /automated aid/i);

  const confirmPending = deferred();
  const confirmShell = createParishAssistanceShell({
    session,
    client: {
      async confirmAppointment() {
        return {appointment_id: 'appt-aaaaaaaa', live_email: false, aid_promised: false};
      },
      async getRequest() {
        return {request_id: 'request-aaaaaaaa', live_email: false, notices: [], status_events: [], appointments: []};
      },
      async getAppointment() { return confirmPending.promise; }
    }
  });
  const confirming = confirmShell.confirmAppointment('appt-aaaaaaaa', 'request-aaaaaaaa');
  assert.equal(confirmShell.getView().phase, 'loading');
  confirmPending.resolve({appointment_id: 'appt-aaaaaaaa', live_email: false, aid_promised: true, state: 'CONFIRMED'});
  const confirmDone = await confirming;
  assert.equal(confirmDone.phase, 'error');
  assert.match(confirmDone.error, /live email/i);

  const eventShell = createParishAssistanceShell({
    session,
    client: {
      async getRequest() {
        return {
          request_id: 'request-aaaaaaaa',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          status: 'SUBMITTED',
          notices: [],
          appointments: [],
          status_events: []
        };
      },
      async listMine() { return {items: []}; },
      async recordStatus() {
        return {event_id: 'status-event-bbbbbbbb', to_status: 'COMPLETED', live_email: false, emergency: false, aid_promised: false};
      },
      async getStatusEvent(id) {
        return {event_id: id, to_status: 'COMPLETED', live_email: false, emergency: false, aid_promised: false};
      }
    }
  });
  await eventShell.openNotices('request-aaaaaaaa');
  const openedEvent = await eventShell.completeRequest();
  assert.equal(openedEvent.route, 'status-event');
  assert.equal(openedEvent.selectedStatusEvent.event_id, 'status-event-bbbbbbbb');
  assert.equal(openedEvent.selectedStatusEvent.aid_promised, false);
});

test('Parish assistance completion event list refuses a different from-status', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'ASSIGNED',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [],
          status_events: [{
            event_id: 'status-event-bbbbbbbb',
            to_status: 'COMPLETED',
            from_status: 'SCHEDULED',
            actor_subject: 'member-aaaaaaaa',
            note: 'Human minister recorded completion. No availability promise.'
          }]
        };
      },
      async recordStatus() {
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'ASSIGNED',
          to_status: 'COMPLETED',
          faith_scope: 'CATHOLIC',
          actor_subject: 'member-aaaaaaaa',
          note: 'Human minister recorded completion. No availability promise.',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getStatusEvent() {
        reads += 1;
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'ASSIGNED',
          to_status: 'COMPLETED',
          faith_scope: 'CATHOLIC',
          actor_subject: 'member-aaaaaaaa',
          note: 'Human minister recorded completion. No availability promise.',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      }
    }
  });
  await shell.openNotices('req-aaaaaaaa');
  const completed = shell.completeRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await completed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, 0);
});

test('Parish assistance completion event list keeps the request when the from-status is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'ASSIGNED',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [],
          status_events: [{
            event_id: 'status-event-bbbbbbbb',
            to_status: 'COMPLETED',
            actor_subject: 'member-aaaaaaaa',
            note: 'Human minister recorded completion. No availability promise.'
          }]
        };
      },
      async recordStatus() {
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'ASSIGNED',
          to_status: 'COMPLETED',
          faith_scope: 'CATHOLIC',
          actor_subject: 'member-aaaaaaaa',
          note: 'Human minister recorded completion. No availability promise.',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getStatusEvent() {
        reads += 1;
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'ASSIGNED',
          to_status: 'COMPLETED',
          faith_scope: 'CATHOLIC',
          actor_subject: 'member-aaaaaaaa',
          note: 'Human minister recorded completion. No availability promise.',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      }
    }
  });
  await shell.openNotices('req-aaaaaaaa');
  const done = await shell.completeRequest();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request completed/i);
  assert.equal(reads, 1);
});

test('Parish assistance completion event list refuses a different actor', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'ASSIGNED',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [],
          status_events: [{
            event_id: 'status-event-bbbbbbbb',
            to_status: 'COMPLETED',
            from_status: 'ASSIGNED',
            actor_subject: 'member-other',
            note: 'Human minister recorded completion. No availability promise.'
          }]
        };
      },
      async recordStatus() {
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'ASSIGNED',
          to_status: 'COMPLETED',
          faith_scope: 'CATHOLIC',
          actor_subject: 'member-aaaaaaaa',
          note: 'Human minister recorded completion. No availability promise.',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getStatusEvent() {
        reads += 1;
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'ASSIGNED',
          to_status: 'COMPLETED',
          faith_scope: 'CATHOLIC',
          actor_subject: 'member-aaaaaaaa',
          note: 'Human minister recorded completion. No availability promise.',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      }
    }
  });
  await shell.openNotices('req-aaaaaaaa');
  const completed = shell.completeRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await completed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, 0);
});

test('Parish assistance completion event list keeps the request when the actor is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'ASSIGNED',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [],
          status_events: [{
            event_id: 'status-event-bbbbbbbb',
            to_status: 'COMPLETED',
            from_status: 'ASSIGNED',
            note: 'Human minister recorded completion. No availability promise.'
          }]
        };
      },
      async recordStatus() {
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'ASSIGNED',
          to_status: 'COMPLETED',
          faith_scope: 'CATHOLIC',
          actor_subject: 'member-aaaaaaaa',
          note: 'Human minister recorded completion. No availability promise.',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getStatusEvent() {
        reads += 1;
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'ASSIGNED',
          to_status: 'COMPLETED',
          faith_scope: 'CATHOLIC',
          actor_subject: 'member-aaaaaaaa',
          note: 'Human minister recorded completion. No availability promise.',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      }
    }
  });
  await shell.openNotices('req-aaaaaaaa');
  const done = await shell.completeRequest();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request completed/i);
  assert.equal(reads, 1);
});

test('Parish assistance completion event list refuses a different note', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'ASSIGNED',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [],
          status_events: [{
            event_id: 'status-event-bbbbbbbb',
            to_status: 'COMPLETED',
            from_status: 'ASSIGNED',
            note: 'A different completion note.'
          }]
        };
      },
      async recordStatus() {
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'ASSIGNED',
          to_status: 'COMPLETED',
          faith_scope: 'CATHOLIC',
          note: 'Human minister recorded completion. No availability promise.',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getStatusEvent() {
        reads += 1;
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'ASSIGNED',
          to_status: 'COMPLETED',
          faith_scope: 'CATHOLIC',
          note: 'Human minister recorded completion. No availability promise.',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      }
    }
  });
  await shell.openNotices('req-aaaaaaaa');
  const completed = shell.completeRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await completed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, 0);
});

test('Parish assistance completion event list keeps the request when the note is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'ASSIGNED',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [],
          status_events: [{
            event_id: 'status-event-bbbbbbbb',
            to_status: 'COMPLETED',
            from_status: 'ASSIGNED'
          }]
        };
      },
      async recordStatus() {
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'ASSIGNED',
          to_status: 'COMPLETED',
          faith_scope: 'CATHOLIC',
          note: 'Human minister recorded completion. No availability promise.',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getStatusEvent() {
        reads += 1;
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'ASSIGNED',
          to_status: 'COMPLETED',
          faith_scope: 'CATHOLIC',
          note: 'Human minister recorded completion. No availability promise.',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      }
    }
  });
  await shell.openNotices('req-aaaaaaaa');
  const done = await shell.completeRequest();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request completed/i);
  assert.equal(reads, 1);
});

test('Parish assistance completion refuses a different event', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'ASSIGNED',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: [{event_id: 'status-event-other', to_status: 'COMPLETED'}],
          appointments: []
        };
      },
      async recordStatus() {
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'ASSIGNED',
          to_status: 'COMPLETED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getStatusEvent() {
        reads += 1;
        return {event_id: 'status-event-bbbbbbbb', request_id: 'req-aaaaaaaa', to_status: 'COMPLETED', faith_scope: 'CATHOLIC', live_email: false, emergency: false, aid_promised: false};
      }
    }
  });
  await shell.openNotices('req-aaaaaaaa');
  const completed = shell.completeRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await completed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, 0);
});

test('Parish assistance completion reload refuses a different actor', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'ASSIGNED', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: [], status_events: [], appointments: []};
      },
      async recordStatus() {
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'ASSIGNED',
          to_status: 'COMPLETED',
          actor_subject: 'member-aaaaaaaa',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getStatusEvent() {
        reads += 1;
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'ASSIGNED',
          to_status: 'COMPLETED',
          actor_subject: 'member-other',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      }
    }
  });
  await shell.openNotices('req-aaaaaaaa');
  const completed = shell.completeRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await completed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, 1);
});

test('Parish assistance completion reload keeps the request when the actor is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'ASSIGNED', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: [], status_events: [], appointments: []};
      },
      async recordStatus() {
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'ASSIGNED',
          to_status: 'COMPLETED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getStatusEvent() {
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'ASSIGNED',
          to_status: 'COMPLETED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      }
    }
  });
  await shell.openNotices('req-aaaaaaaa');
  const done = await shell.completeRequest();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request completed/i);
});

test('Parish assistance completion reload refuses a different prior status', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'ASSIGNED', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: [], status_events: [], appointments: []};
      },
      async recordStatus() {
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'ASSIGNED',
          to_status: 'COMPLETED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getStatusEvent() {
        reads += 1;
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'SCHEDULED',
          to_status: 'COMPLETED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      }
    }
  });
  await shell.openNotices('req-aaaaaaaa');
  const completed = shell.completeRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await completed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, 1);
});

test('Parish assistance completion reload keeps the request when the prior status is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'ASSIGNED', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: [], status_events: [], appointments: []};
      },
      async recordStatus() {
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'SCHEDULED',
          to_status: 'COMPLETED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getStatusEvent() {
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          to_status: 'COMPLETED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      }
    }
  });
  await shell.openNotices('req-aaaaaaaa');
  const done = await shell.completeRequest();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request completed/i);
});

test('Parish assistance completion status reload refuses a different event', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'ASSIGNED', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: [], status_events: [], appointments: []};
      },
      async recordStatus() {
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'ASSIGNED',
          to_status: 'COMPLETED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getStatusEvent() {
        reads += 1;
        return {
          event_id: 'status-event-other',
          request_id: 'req-aaaaaaaa',
          from_status: 'ASSIGNED',
          to_status: 'COMPLETED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      }
    }
  });
  await shell.openNotices('req-aaaaaaaa');
  const completed = shell.completeRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await completed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, 1);
});

test('Parish assistance completion refuses a different note', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'ASSIGNED', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: [], status_events: [], appointments: []};
      },
      async recordStatus() {
        return {event_id: 'status-event-bbbbbbbb', request_id: 'req-aaaaaaaa', note: 'Sent by email.', from_status: 'ASSIGNED', to_status: 'COMPLETED', faith_scope: 'CATHOLIC', live_email: false, emergency: false, aid_promised: false};
      },
      async listMine() {
        reads += 1;
        return {items: []};
      },
      async getStatusEvent() {
        reads += 1;
        return {event_id: 'status-event-bbbbbbbb', request_id: 'req-aaaaaaaa', from_status: 'ASSIGNED', to_status: 'COMPLETED', faith_scope: 'CATHOLIC', live_email: false, emergency: false, aid_promised: false};
      }
    }
  });
  await shell.openNotices('req-aaaaaaaa');
  reads = 0;
  const completed = shell.completeRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await completed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance completion status reload refuses a different note', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let statusReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'ASSIGNED', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: [], status_events: [], appointments: []};
      },
      async recordStatus() {
        return {event_id: 'status-event-bbbbbbbb', request_id: 'req-aaaaaaaa', note: 'Human minister recorded completion. No availability promise.', from_status: 'ASSIGNED', to_status: 'COMPLETED', faith_scope: 'CATHOLIC', live_email: false, emergency: false, aid_promised: false};
      },
      async listMine() {
        return {items: []};
      },
      async getStatusEvent() {
        statusReads += 1;
        return {event_id: 'status-event-bbbbbbbb', request_id: 'req-aaaaaaaa', note: 'Sent by email.', from_status: 'ASSIGNED', to_status: 'COMPLETED', faith_scope: 'CATHOLIC', live_email: false, emergency: false, aid_promised: false};
      }
    }
  });
  await shell.openNotices('req-aaaaaaaa');
  const completed = shell.completeRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await completed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(statusReads, 1);
});

test('Parish assistance completion refuses a different request', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'ASSIGNED', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: [], status_events: [], appointments: []};
      },
      async recordStatus() {
        return {event_id: 'status-event-bbbbbbbb', request_id: 'other-req', from_status: 'ASSIGNED', to_status: 'COMPLETED', faith_scope: 'CATHOLIC', live_email: false, emergency: false, aid_promised: false};
      },
      async listMine() {
        reads += 1;
        return {items: []};
      },
      async getStatusEvent() {
        reads += 1;
        return {event_id: 'status-event-bbbbbbbb', request_id: 'req-aaaaaaaa', from_status: 'ASSIGNED', to_status: 'COMPLETED', faith_scope: 'CATHOLIC', live_email: false, emergency: false, aid_promised: false};
      }
    }
  });
  await shell.openNotices('req-aaaaaaaa');
  reads = 0;
  const completed = shell.completeRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await completed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance completion reload refuses a different request', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let requestReads = 0;
  let statusReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getRequest() {
        requestReads += 1;
        if (requestReads === 1) {
          return {request_id: 'req-aaaaaaaa', status: 'ASSIGNED', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: [], status_events: [], appointments: []};
        }
        return {request_id: 'other-req', status: 'COMPLETED', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: [], status_events: [], appointments: []};
      },
      async recordStatus() {
        return {event_id: 'status-event-bbbbbbbb', request_id: 'req-aaaaaaaa', from_status: 'ASSIGNED', to_status: 'COMPLETED', faith_scope: 'CATHOLIC', live_email: false, emergency: false, aid_promised: false};
      },
      async listMine() {
        statusReads += 1;
        return {items: []};
      },
      async getStatusEvent() {
        statusReads += 1;
        return {event_id: 'status-event-bbbbbbbb', request_id: 'req-aaaaaaaa', from_status: 'ASSIGNED', to_status: 'COMPLETED', faith_scope: 'CATHOLIC', live_email: false, emergency: false, aid_promised: false};
      }
    }
  });
  await shell.openNotices('req-aaaaaaaa');
  const requestsBefore = requestReads;
  const completed = shell.completeRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await completed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(requestReads, requestsBefore + 1);
  assert.equal(statusReads, 0);
});

test('Parish assistance completion status reload refuses a different request', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let statusReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'ASSIGNED', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: [], status_events: [], appointments: []};
      },
      async recordStatus() {
        return {event_id: 'status-event-bbbbbbbb', request_id: 'req-aaaaaaaa', from_status: 'ASSIGNED', to_status: 'COMPLETED', faith_scope: 'CATHOLIC', live_email: false, emergency: false, aid_promised: false};
      },
      async listMine() {
        return {items: []};
      },
      async getStatusEvent() {
        statusReads += 1;
        return {event_id: 'status-event-bbbbbbbb', request_id: 'other-req', from_status: 'ASSIGNED', to_status: 'COMPLETED', faith_scope: 'CATHOLIC', live_email: false, emergency: false, aid_promised: false};
      }
    }
  });
  await shell.openNotices('req-aaaaaaaa');
  const completed = shell.completeRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await completed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(statusReads, 1);
});

test('Parish assistance completion refuses a status that is still submitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getRequest() {
        return {
          request_id: 'request-aaaaaaaa',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          status: 'SUBMITTED',
          notices: [],
          appointments: [],
          status_events: []
        };
      },
      async listMine() { return {items: []}; },
      async recordStatus() {
        return {event_id: 'status-event-bbbbbbbb', from_status: 'SUBMITTED', to_status: 'COMPLETED', faith_scope: 'CATHOLIC', live_email: false, emergency: false, aid_promised: false};
      },
      async getStatusEvent() {
        reads += 1;
        return {event_id: 'status-event-bbbbbbbb', from_status: 'ASSIGNED', to_status: 'COMPLETED', faith_scope: 'CATHOLIC', live_email: false, emergency: false, aid_promised: false};
      }
    }
  });
  await shell.openNotices('request-aaaaaaaa');
  const completed = shell.completeRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await completed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance completion refuses a non-Catholic status', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'SUBMITTED', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: [], status_events: [], appointments: []};
      },
      async recordStatus() {
        return {event_id: 'status-event-bbbbbbbb', to_status: 'COMPLETED', faith_scope: 'OTHER', live_email: false, emergency: false, aid_promised: false};
      },
      async listMine() {
        reads += 1;
        return {items: []};
      },
      async getStatusEvent() {
        reads += 1;
        return {event_id: 'status-event-bbbbbbbb', to_status: 'COMPLETED', faith_scope: 'CATHOLIC', live_email: false, emergency: false, aid_promised: false};
      }
    }
  });
  await shell.openNotices('req-aaaaaaaa');
  const completed = shell.completeRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await completed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance completion reload refuses a non-Catholic status', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'SUBMITTED', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: [], status_events: [], appointments: []};
      },
      async recordStatus() {
        return {event_id: 'status-event-bbbbbbbb', to_status: 'COMPLETED', faith_scope: 'CATHOLIC', live_email: false, emergency: false, aid_promised: false};
      },
      async listMine() {
        return {items: []};
      },
      async getStatusEvent() {
        reads += 1;
        return {event_id: 'status-event-bbbbbbbb', to_status: 'COMPLETED', faith_scope: 'OTHER', live_email: false, emergency: false, aid_promised: false};
      }
    }
  });
  await shell.openNotices('req-aaaaaaaa');
  reads = 0;
  const completed = shell.completeRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await completed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, 2);
});

test('Parish assistance completion refuses a status that is not completed', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'SUBMITTED', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: [], status_events: [], appointments: []};
      },
      async recordStatus() {
        return {event_id: 'status-event-bbbbbbbb', to_status: 'IN_SERVICE', live_email: false, emergency: false, aid_promised: false};
      },
      async listMine() {
        reads += 1;
        return {items: []};
      },
      async getStatusEvent() {
        reads += 1;
        return {event_id: 'status-event-bbbbbbbb', to_status: 'COMPLETED', live_email: false, emergency: false, aid_promised: false};
      }
    }
  });
  await shell.openNotices('req-aaaaaaaa');
  const completed = shell.completeRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await completed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance appointment list refuses a different end', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: 1900000000,
          ends_at: 1900003600,
          version: 1,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-aaaaaaaa',
            assignment_id: 'asg-aaaaaaaa',
            starts_at: 1900000000,
            ends_at: 1900003601,
            timezone: 'America/New_York',
            contact_mode: 'IN_PERSON',
            state: 'PROPOSED',
            version: 1
          }]
        };
      },
      async getAppointment() {
        reads += 1;
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: 1900000000,
          ends_at: 1900003600,
          version: 1,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      }
    }
  });
  const proposed = shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  assert.equal(shell.getView().phase, 'loading');
  const done = await proposed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance appointment list keeps the proposal when the end is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: 1900000000,
          ends_at: 1900003600,
          version: 1,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-aaaaaaaa',
            assignment_id: 'asg-aaaaaaaa',
            starts_at: 1900000000,
            timezone: 'America/New_York',
            contact_mode: 'IN_PERSON',
            state: 'PROPOSED',
            version: 1
          }]
        };
      },
      async getAppointment() {
        reads += 1;
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: 1900000000,
          ends_at: 1900003600,
          version: 1,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      }
    }
  });
  const done = await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Appointment proposed/i);
  assert.equal(reads, 1);
});

test('Parish assistance appointment list refuses a different start', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: 1900000000,
          ends_at: 1900003600,
          version: 1,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-aaaaaaaa',
            assignment_id: 'asg-aaaaaaaa',
            starts_at: 1900000001,
            ends_at: 1900003600,
            timezone: 'America/New_York',
            contact_mode: 'IN_PERSON',
            state: 'PROPOSED',
            version: 1
          }]
        };
      },
      async getAppointment() {
        reads += 1;
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: 1900000000,
          ends_at: 1900003600,
          version: 1,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      }
    }
  });
  const proposed = shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  assert.equal(shell.getView().phase, 'loading');
  const done = await proposed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance appointment list keeps the proposal when the start is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: 1900000000,
          ends_at: 1900003600,
          version: 1,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-aaaaaaaa',
            assignment_id: 'asg-aaaaaaaa',
            ends_at: 1900003600,
            timezone: 'America/New_York',
            contact_mode: 'IN_PERSON',
            state: 'PROPOSED',
            version: 1
          }]
        };
      },
      async getAppointment() {
        reads += 1;
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: 1900000000,
          ends_at: 1900003600,
          version: 1,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      }
    }
  });
  const done = await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Appointment proposed/i);
  assert.equal(reads, 1);
});

test('Parish assistance appointment list refuses a different assignment', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: 1900000000,
          ends_at: 1900003600,
          version: 1,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-aaaaaaaa',
            assignment_id: 'asg-other',
            starts_at: 1900000000,
            ends_at: 1900003600,
            timezone: 'America/New_York',
            contact_mode: 'IN_PERSON',
            state: 'PROPOSED',
            version: 1
          }]
        };
      },
      async getAppointment() {
        reads += 1;
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: 1900000000,
          ends_at: 1900003600,
          version: 1,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      }
    }
  });
  const proposed = shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  assert.equal(shell.getView().phase, 'loading');
  const done = await proposed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance appointment list keeps the proposal when the assignment is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: 1900000000,
          ends_at: 1900003600,
          version: 1,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-aaaaaaaa',
            starts_at: 1900000000,
            ends_at: 1900003600,
            timezone: 'America/New_York',
            contact_mode: 'IN_PERSON',
            state: 'PROPOSED',
            version: 1
          }]
        };
      },
      async getAppointment() {
        reads += 1;
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: 1900000000,
          ends_at: 1900003600,
          version: 1,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      }
    }
  });
  const done = await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Appointment proposed/i);
  assert.equal(reads, 1);
});

test('Parish assistance appointment list refuses a different version', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: 1900000000,
          ends_at: 1900003600,
          version: 1,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-aaaaaaaa',
            assignment_id: 'asg-aaaaaaaa',
            starts_at: 1900000000,
            ends_at: 1900003600,
            timezone: 'America/New_York',
            contact_mode: 'IN_PERSON',
            state: 'PROPOSED',
            version: 2
          }]
        };
      },
      async getAppointment() {
        reads += 1;
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: 1900000000,
          ends_at: 1900003600,
          version: 1,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      }
    }
  });
  const proposed = shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  assert.equal(shell.getView().phase, 'loading');
  const done = await proposed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance appointment list keeps the proposal when the version is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: 1900000000,
          ends_at: 1900003600,
          version: 1,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-aaaaaaaa',
            assignment_id: 'asg-aaaaaaaa',
            starts_at: 1900000000,
            ends_at: 1900003600,
            timezone: 'America/New_York',
            contact_mode: 'IN_PERSON',
            state: 'PROPOSED'
          }]
        };
      },
      async getAppointment() {
        reads += 1;
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: 1900000000,
          ends_at: 1900003600,
          version: 1,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      }
    }
  });
  const done = await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Appointment proposed/i);
  assert.equal(reads, 1);
});

test('Parish assistance appointment list refuses a different state', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: 1900000000,
          ends_at: 1900003600,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-aaaaaaaa',
            assignment_id: 'asg-aaaaaaaa',
            starts_at: 1900000000,
            ends_at: 1900003600,
            timezone: 'America/New_York',
            contact_mode: 'IN_PERSON',
            state: 'CONFIRMED'
          }]
        };
      },
      async getAppointment() {
        reads += 1;
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: 1900000000,
          ends_at: 1900003600,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      }
    }
  });
  const proposed = shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  assert.equal(shell.getView().phase, 'loading');
  const done = await proposed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance appointment list keeps the proposal when the state is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: 1900000000,
          ends_at: 1900003600,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-aaaaaaaa',
            assignment_id: 'asg-aaaaaaaa',
            starts_at: 1900000000,
            ends_at: 1900003600,
            timezone: 'America/New_York',
            contact_mode: 'IN_PERSON'
          }]
        };
      },
      async getAppointment() {
        reads += 1;
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: 1900000000,
          ends_at: 1900003600,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      }
    }
  });
  const done = await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Appointment proposed/i);
  assert.equal(reads, 1);
});

test('Parish assistance appointment list refuses a different contact mode', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: 1900000000,
          ends_at: 1900003600,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-aaaaaaaa',
            assignment_id: 'asg-aaaaaaaa',
            starts_at: 1900000000,
            ends_at: 1900003600,
            timezone: 'America/New_York',
            contact_mode: 'PHONE',
            state: 'PROPOSED'
          }]
        };
      },
      async getAppointment() {
        reads += 1;
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: 1900000000,
          ends_at: 1900003600,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      }
    }
  });
  const proposed = shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  assert.equal(shell.getView().phase, 'loading');
  const done = await proposed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance appointment list keeps the proposal when the contact mode is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: 1900000000,
          ends_at: 1900003600,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-aaaaaaaa',
            assignment_id: 'asg-aaaaaaaa',
            starts_at: 1900000000,
            ends_at: 1900003600,
            timezone: 'America/New_York',
            state: 'PROPOSED'
          }]
        };
      },
      async getAppointment() {
        reads += 1;
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: 1900000000,
          ends_at: 1900003600,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      }
    }
  });
  const done = await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Appointment proposed/i);
  assert.equal(reads, 1);
});

test('Parish assistance appointment list refuses a different timezone', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: 1900000000,
          ends_at: 1900003600,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-aaaaaaaa',
            assignment_id: 'asg-aaaaaaaa',
            starts_at: 1900000000,
            ends_at: 1900003600,
            timezone: 'UTC',
            contact_mode: 'IN_PERSON',
            state: 'PROPOSED'
          }]
        };
      },
      async getAppointment() {
        reads += 1;
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: 1900000000,
          ends_at: 1900003600,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      }
    }
  });
  const proposed = shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  assert.equal(shell.getView().phase, 'loading');
  const done = await proposed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance appointment list keeps the proposal when the timezone is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: 1900000000,
          ends_at: 1900003600,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-aaaaaaaa',
            assignment_id: 'asg-aaaaaaaa',
            starts_at: 1900000000,
            ends_at: 1900003600,
            contact_mode: 'IN_PERSON',
            state: 'PROPOSED'
          }]
        };
      },
      async getAppointment() {
        reads += 1;
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: 1900000000,
          ends_at: 1900003600,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      }
    }
  });
  const done = await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Appointment proposed/i);
  assert.equal(reads, 1);
});

test('Parish assistance appointment propose refuses a moved end', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: 1900000000,
          ends_at: 1900003601,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        reads += 1;
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  const proposed = shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  assert.equal(shell.getView().phase, 'loading');
  const done = await proposed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance appointment reload refuses a different appointment', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: 1900000000,
          ends_at: 1900003600,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        reads += 1;
        return {
          appointment_id: 'apt-other',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: 1900000000,
          ends_at: 1900003600,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      }
    }
  });
  const proposed = shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  assert.equal(shell.getView().phase, 'loading');
  const done = await proposed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance appointment reload refuses a moved end', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: 1900000000,
          ends_at: 1900003600,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        reads += 1;
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: 1900000000,
          ends_at: 1900003601,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      }
    }
  });
  const proposed = shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  assert.equal(shell.getView().phase, 'loading');
  const done = await proposed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance appointment propose refuses a moved start', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: 1900000001,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        reads += 1;
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', starts_at: 1900000000, faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  const proposed = shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  assert.equal(shell.getView().phase, 'loading');
  const done = await proposed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance appointment reload refuses a moved start', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: 1900000000,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        reads += 1;
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: 1900000001,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      }
    }
  });
  const proposed = shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  assert.equal(shell.getView().phase, 'loading');
  const done = await proposed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance appointment propose refuses a different assignment', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'other-asg',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        reads += 1;
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  const proposed = shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  assert.equal(shell.getView().phase, 'loading');
  const done = await proposed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance appointment reload refuses a different assignment', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        reads += 1;
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'other-asg',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      }
    }
  });
  const proposed = shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  assert.equal(shell.getView().phase, 'loading');
  const done = await proposed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance appointment reload refuses a different request record', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: 1900000000,
          ends_at: 1900003600,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        return {
          request_id: 'other-req',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: []
        };
      },
      async getAppointment() {
        reads += 1;
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  const proposed = shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  assert.equal(shell.getView().phase, 'loading');
  const done = await proposed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance appointment propose refuses a different request', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'other-req',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        reads += 1;
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  const proposed = shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  assert.equal(shell.getView().phase, 'loading');
  const done = await proposed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance appointment propose reload refuses a different version', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', version: 2, faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        reads += 1;
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', version: 3, faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  const proposed = shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  assert.equal(shell.getView().phase, 'loading');
  const done = await proposed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance appointment propose reload refuses a version marked zero', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', version: 0, faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        reads += 1;
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', version: 1, faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  const done = await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance appointment propose reload keeps the appointment when the version is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', version: 2, faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  const done = await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Appointment proposed/i);
});

test('Parish assistance appointment reload refuses a different request', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        reads += 1;
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'other-req',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      }
    }
  });
  const proposed = shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  assert.equal(shell.getView().phase, 'loading');
  const done = await proposed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance appointment propose refuses a changed contact mode', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'PHONE',
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        reads += 1;
        return {appointment_id: 'apt-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  const proposed = shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  assert.equal(shell.getView().phase, 'loading');
  const done = await proposed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance appointment reload refuses a changed contact mode', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'VIDEO',
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        reads += 1;
        return {
          appointment_id: 'apt-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      }
    }
  });
  const proposed = shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'VIDEO');
  assert.equal(shell.getView().phase, 'loading');
  const done = await proposed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance appointment propose refuses a non-Catholic scope', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'OTHER',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        reads += 1;
        return {appointment_id: 'apt-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  const proposed = shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  assert.equal(shell.getView().phase, 'loading');
  const done = await proposed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance appointment confirm list refuses a different version', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async confirmAppointment() {
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'CONFIRMED',
          version: 2,
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'SCHEDULED',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-aaaaaaaa',
            assignment_id: 'asg-aaaaaaaa',
            starts_at: 1900000000,
            ends_at: 1900003600,
            timezone: 'America/New_York',
            contact_mode: 'IN_PERSON',
            state: 'CONFIRMED',
            version: 1
          }]
        };
      },
      async getAppointment() {
        reads += 1;
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'CONFIRMED',
          version: 2,
          timezone: 'America/New_York',
          faith_scope: 'CATHOLIC',
          contact_mode: 'IN_PERSON',
          starts_at: 1900000000,
          ends_at: 1900003600,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      }
    }
  });
  const confirmed = shell.confirmAppointment('apt-aaaaaaaa', 'req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await confirmed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance appointment confirm list keeps the appointment when the version is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async confirmAppointment() {
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'CONFIRMED',
          version: 2,
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'SCHEDULED',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-aaaaaaaa',
            assignment_id: 'asg-aaaaaaaa',
            starts_at: 1900000000,
            ends_at: 1900003600,
            timezone: 'America/New_York',
            contact_mode: 'IN_PERSON',
            state: 'CONFIRMED'
          }]
        };
      },
      async getAppointment() {
        reads += 1;
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'CONFIRMED',
          version: 2,
          timezone: 'America/New_York',
          faith_scope: 'CATHOLIC',
          contact_mode: 'IN_PERSON',
          starts_at: 1900000000,
          ends_at: 1900003600,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      }
    }
  });
  const done = await shell.confirmAppointment('apt-aaaaaaaa', 'req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Appointment confirmed/i);
  assert.equal(reads, 1);
});

test('Parish assistance appointment confirm list refuses a different state', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async confirmAppointment() {
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'CONFIRMED',
          version: 2,
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'SCHEDULED',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-aaaaaaaa',
            assignment_id: 'asg-aaaaaaaa',
            starts_at: 1900000000,
            ends_at: 1900003600,
            timezone: 'America/New_York',
            contact_mode: 'IN_PERSON',
            state: 'PROPOSED',
            version: 2
          }]
        };
      },
      async getAppointment() {
        reads += 1;
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'CONFIRMED',
          version: 2,
          timezone: 'America/New_York',
          faith_scope: 'CATHOLIC',
          contact_mode: 'IN_PERSON',
          starts_at: 1900000000,
          ends_at: 1900003600,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      }
    }
  });
  const confirmed = shell.confirmAppointment('apt-aaaaaaaa', 'req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await confirmed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance appointment confirm list keeps the appointment when the state is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async confirmAppointment() {
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'CONFIRMED',
          version: 2,
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'SCHEDULED',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-aaaaaaaa',
            assignment_id: 'asg-aaaaaaaa',
            starts_at: 1900000000,
            ends_at: 1900003600,
            timezone: 'America/New_York',
            contact_mode: 'IN_PERSON',
            version: 2
          }]
        };
      },
      async getAppointment() {
        reads += 1;
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'CONFIRMED',
          version: 2,
          timezone: 'America/New_York',
          faith_scope: 'CATHOLIC',
          contact_mode: 'IN_PERSON',
          starts_at: 1900000000,
          ends_at: 1900003600,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      }
    }
  });
  const done = await shell.confirmAppointment('apt-aaaaaaaa', 'req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Appointment confirmed/i);
  assert.equal(reads, 1);
});

test('Parish assistance appointment confirm list refuses a different assignment', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async confirmAppointment() {
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'CONFIRMED',
          version: 2,
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'SCHEDULED',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-aaaaaaaa',
            assignment_id: 'asg-other',
            starts_at: 1900000000,
            ends_at: 1900003600,
            timezone: 'America/New_York',
            contact_mode: 'IN_PERSON',
            state: 'CONFIRMED',
            version: 2
          }]
        };
      },
      async getAppointment() {
        reads += 1;
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'CONFIRMED',
          version: 2,
          timezone: 'America/New_York',
          faith_scope: 'CATHOLIC',
          contact_mode: 'IN_PERSON',
          starts_at: 1900000000,
          ends_at: 1900003600,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      }
    }
  });
  const confirmed = shell.confirmAppointment('apt-aaaaaaaa', 'req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await confirmed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance appointment confirm list keeps the appointment when the assignment is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async confirmAppointment() {
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'CONFIRMED',
          version: 2,
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'SCHEDULED',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-aaaaaaaa',
            starts_at: 1900000000,
            ends_at: 1900003600,
            timezone: 'America/New_York',
            contact_mode: 'IN_PERSON',
            state: 'CONFIRMED',
            version: 2
          }]
        };
      },
      async getAppointment() {
        reads += 1;
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'CONFIRMED',
          version: 2,
          timezone: 'America/New_York',
          faith_scope: 'CATHOLIC',
          contact_mode: 'IN_PERSON',
          starts_at: 1900000000,
          ends_at: 1900003600,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      }
    }
  });
  const done = await shell.confirmAppointment('apt-aaaaaaaa', 'req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Appointment confirmed/i);
  assert.equal(reads, 1);
});

test('Parish assistance appointment confirm refuses a different contact mode', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'SCHEDULED', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        reads += 1;
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', timezone: 'America/New_York', faith_scope: 'CATHOLIC', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async confirmAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900003600, contact_mode: 'PHONE', state: 'CONFIRMED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = reads;
  const confirmed = shell.confirmAppointment('apt-aaaaaaaa', 'req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await confirmed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, before);
});

test('Parish assistance appointment confirm reload refuses a different contact mode', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'SCHEDULED', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', timezone: 'America/New_York', faith_scope: 'CATHOLIC', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900003600, contact_mode: 'PHONE', state: 'CONFIRMED', timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async confirmAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900003600, contact_mode: 'IN_PERSON', state: 'CONFIRMED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const confirmed = shell.confirmAppointment('apt-aaaaaaaa', 'req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await confirmed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(appointmentReads, before + 1);
});

test('Parish assistance appointment confirm refuses a moved end', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'SCHEDULED', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        reads += 1;
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', timezone: 'America/New_York', faith_scope: 'CATHOLIC', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async confirmAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900086400, state: 'CONFIRMED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = reads;
  const confirmed = shell.confirmAppointment('apt-aaaaaaaa', 'req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await confirmed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, before);
});

test('Parish assistance appointment confirm reload refuses a moved end', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'SCHEDULED', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', timezone: 'America/New_York', faith_scope: 'CATHOLIC', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900086400, state: 'CONFIRMED', timezone: 'America/New_York', faith_scope: 'CATHOLIC', contact_mode: 'IN_PERSON', live_email: false, aid_promised: false, emergency: false};
      },
      async confirmAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900003600, state: 'CONFIRMED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const confirmed = shell.confirmAppointment('apt-aaaaaaaa', 'req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await confirmed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(appointmentReads, before + 1);
});

test('Parish assistance appointment confirm refuses a moved start', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'SCHEDULED', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        reads += 1;
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', timezone: 'America/New_York', faith_scope: 'CATHOLIC', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async confirmAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900086400, state: 'CONFIRMED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = reads;
  const confirmed = shell.confirmAppointment('apt-aaaaaaaa', 'req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await confirmed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, before);
});

test('Parish assistance appointment confirm reload refuses a moved start', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'SCHEDULED', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', timezone: 'America/New_York', faith_scope: 'CATHOLIC', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900086400, state: 'CONFIRMED', timezone: 'America/New_York', faith_scope: 'CATHOLIC', contact_mode: 'IN_PERSON', live_email: false, aid_promised: false, emergency: false};
      },
      async confirmAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, state: 'CONFIRMED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const confirmed = shell.confirmAppointment('apt-aaaaaaaa', 'req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await confirmed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(appointmentReads, before + 1);
});

test('Parish assistance appointment confirm refuses a different assignment', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'SCHEDULED', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        reads += 1;
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', timezone: 'America/New_York', faith_scope: 'CATHOLIC', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async confirmAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'other-asg', state: 'CONFIRMED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = reads;
  const confirmed = shell.confirmAppointment('apt-aaaaaaaa', 'req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await confirmed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, before);
});

test('Parish assistance appointment confirm reload refuses a different assignment', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'SCHEDULED', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', timezone: 'America/New_York', faith_scope: 'CATHOLIC', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'other-asg', state: 'CONFIRMED', timezone: 'America/New_York', faith_scope: 'CATHOLIC', contact_mode: 'IN_PERSON', live_email: false, aid_promised: false, emergency: false};
      },
      async confirmAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'CONFIRMED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const confirmed = shell.confirmAppointment('apt-aaaaaaaa', 'req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await confirmed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(appointmentReads, before + 1);
});

test('Parish assistance appointment confirm reload refuses a different request record', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async confirmAppointment() {
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          state: 'CONFIRMED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        return {request_id: 'other-req', status: 'SCHEDULED', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        reads += 1;
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', state: 'CONFIRMED', timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  const confirmed = shell.confirmAppointment('apt-aaaaaaaa', 'req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await confirmed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance appointment confirm refuses a different request', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async confirmAppointment() {
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'other-req',
          state: 'CONFIRMED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'SCHEDULED', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        reads += 1;
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', state: 'CONFIRMED', timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  const confirmed = shell.confirmAppointment('apt-aaaaaaaa', 'req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await confirmed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance appointment confirm reload refuses a different request', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async confirmAppointment() {
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          state: 'CONFIRMED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'SCHEDULED', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        reads += 1;
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'other-req',
          state: 'CONFIRMED',
          timezone: 'America/New_York',
          faith_scope: 'CATHOLIC',
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      }
    }
  });
  const confirmed = shell.confirmAppointment('apt-aaaaaaaa', 'req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await confirmed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance appointment confirm refuses a different appointment', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async confirmAppointment() {
        return {
          appointment_id: 'other-apt',
          request_id: 'req-aaaaaaaa',
          state: 'CONFIRMED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'SCHEDULED', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        reads += 1;
        return {appointment_id: 'apt-aaaaaaaa', state: 'CONFIRMED', timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  const confirmed = shell.confirmAppointment('apt-aaaaaaaa', 'req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await confirmed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance appointment confirm reload refuses a different linked assignment', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async confirmAppointment() {
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'CONFIRMED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'SCHEDULED', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: [], appointments: []};
      },
      async getAppointment() {
        reads += 1;
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-bbbbbbbb',
          state: 'CONFIRMED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      }
    }
  });
  const confirmed = shell.confirmAppointment('apt-aaaaaaaa', 'req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await confirmed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance appointment confirm reload keeps the appointment when the linked assignment is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async confirmAppointment() {
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          state: 'CONFIRMED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'SCHEDULED', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: [], appointments: []};
      },
      async getAppointment() {
        reads += 1;
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'CONFIRMED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      }
    }
  });
  const confirmed = shell.confirmAppointment('apt-aaaaaaaa', 'req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await confirmed;
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Appointment confirmed in-app/i);
  assert.equal(reads, 1);
});

test('Parish assistance appointment confirm reload refuses a different appointment', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async confirmAppointment() {
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          state: 'CONFIRMED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'SCHEDULED', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        reads += 1;
        return {
          appointment_id: 'other-apt',
          state: 'CONFIRMED',
          timezone: 'America/New_York',
          faith_scope: 'CATHOLIC',
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      }
    }
  });
  const confirmed = shell.confirmAppointment('apt-aaaaaaaa', 'req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await confirmed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance appointment confirm reload refuses a different version', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async confirmAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', state: 'CONFIRMED', version: 2, faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'SCHEDULED', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        reads += 1;
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', state: 'CONFIRMED', version: 3, faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  const confirmed = shell.confirmAppointment('apt-aaaaaaaa', 'req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await confirmed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance appointment confirm reload refuses a version marked zero', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async confirmAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', state: 'CONFIRMED', version: 0, faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'SCHEDULED', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        reads += 1;
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', state: 'CONFIRMED', version: 1, faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  const done = await shell.confirmAppointment('apt-aaaaaaaa', 'req-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance appointment confirm reload keeps the appointment when the version is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  const shell = createParishAssistanceShell({
    session,
    client: {
      async confirmAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', state: 'CONFIRMED', version: 2, faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'SCHEDULED', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', state: 'CONFIRMED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  const done = await shell.confirmAppointment('apt-aaaaaaaa', 'req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Appointment confirmed in-app/i);
});

test('Parish assistance appointment confirm reload refuses a moved timezone', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async confirmAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', state: 'CONFIRMED', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'SCHEDULED', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        reads += 1;
        return {appointment_id: 'apt-aaaaaaaa', state: 'CONFIRMED', timezone: 'UTC', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  const confirmed = shell.confirmAppointment('apt-aaaaaaaa', 'req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await confirmed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance appointment propose refuses a confirmed state', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', state: 'CONFIRMED', live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        reads += 1;
        return {appointment_id: 'apt-aaaaaaaa', state: 'PROPOSED', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  const proposed = shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  assert.equal(shell.getView().phase, 'loading');
  const done = await proposed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance withdrawal refuses a different referral', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getReferral() {
        reads += 1;
        return {referral_id: 'ref-aaaaaaaa', status: 'PENDING_CONSENT', aid_promised: false, emergency: false, live_email: false};
      },
      async decideReferral() {
        return {referral_id: 'ref-other', status: 'WITHDRAWN', faith_scope: 'CATHOLIC', aid_promised: false, emergency: false, live_email: false};
      }
    }
  });
  await shell.openReferral('ref-aaaaaaaa');
  const before = reads;
  const withdrawn = shell.withdrawReferral();
  assert.equal(shell.getView().phase, 'loading');
  const done = await withdrawn;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, before);
});

test('Parish assistance withdrawal reload refuses a different ministry', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getReferral() {
        reads += 1;
        if (reads === 1) {
          return {referral_id: 'ref-aaaaaaaa', status: 'PENDING_CONSENT', aid_promised: false, emergency: false, live_email: false};
        }
        return {
          referral_id: 'ref-aaaaaaaa',
          ministry_id: 'ministry-other',
          status: 'WITHDRAWN',
          faith_scope: 'CATHOLIC',
          consent_version: 'local-v1',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      },
      async decideReferral() {
        return {
          referral_id: 'ref-aaaaaaaa',
          ministry_id: 'ministry-aaaaaaaa',
          status: 'WITHDRAWN',
          faith_scope: 'CATHOLIC',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      }
    }
  });
  await shell.openReferral('ref-aaaaaaaa');
  const before = reads;
  const withdrawn = shell.withdrawReferral();
  assert.equal(shell.getView().phase, 'loading');
  const done = await withdrawn;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, before + 1);
});

test('Parish assistance withdrawal reload keeps the referral when the ministry is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getReferral() {
        reads += 1;
        if (reads === 1) {
          return {referral_id: 'ref-aaaaaaaa', status: 'PENDING_CONSENT', aid_promised: false, emergency: false, live_email: false};
        }
        return {referral_id: 'ref-aaaaaaaa', status: 'WITHDRAWN', faith_scope: 'CATHOLIC', consent_version: 'local-v1', aid_promised: false, emergency: false, live_email: false};
      },
      async decideReferral() {
        return {
          referral_id: 'ref-aaaaaaaa',
          ministry_id: 'ministry-aaaaaaaa',
          status: 'WITHDRAWN',
          faith_scope: 'CATHOLIC',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      }
    }
  });
  await shell.openReferral('ref-aaaaaaaa');
  const done = await shell.withdrawReferral();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Referral withdrawn/i);
});

test('Parish assistance withdrawal reload refuses a different content hash', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getReferral() {
        reads += 1;
        if (reads === 1) {
          return {referral_id: 'ref-aaaaaaaa', status: 'PENDING_CONSENT', aid_promised: false, emergency: false, live_email: false};
        }
        return {
          referral_id: 'ref-aaaaaaaa',
          ministry_id: 'ministry-aaaaaaaa',
          content_hash: 'hash-other',
          status: 'WITHDRAWN',
          faith_scope: 'CATHOLIC',
          consent_version: 'local-v1',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      },
      async decideReferral() {
        return {
          referral_id: 'ref-aaaaaaaa',
          ministry_id: 'ministry-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          status: 'WITHDRAWN',
          faith_scope: 'CATHOLIC',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      }
    }
  });
  await shell.openReferral('ref-aaaaaaaa');
  const before = reads;
  const withdrawn = shell.withdrawReferral();
  assert.equal(shell.getView().phase, 'loading');
  const done = await withdrawn;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, before + 1);
});

test('Parish assistance withdrawal reload keeps the referral when the content hash is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getReferral() {
        reads += 1;
        if (reads === 1) {
          return {referral_id: 'ref-aaaaaaaa', status: 'PENDING_CONSENT', aid_promised: false, emergency: false, live_email: false};
        }
        return {referral_id: 'ref-aaaaaaaa', ministry_id: 'ministry-aaaaaaaa', status: 'WITHDRAWN', faith_scope: 'CATHOLIC', consent_version: 'local-v1', aid_promised: false, emergency: false, live_email: false};
      },
      async decideReferral() {
        return {
          referral_id: 'ref-aaaaaaaa',
          ministry_id: 'ministry-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          status: 'WITHDRAWN',
          faith_scope: 'CATHOLIC',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      }
    }
  });
  await shell.openReferral('ref-aaaaaaaa');
  const done = await shell.withdrawReferral();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Referral withdrawn/i);
});

test('Parish assistance withdrawal reload refuses a different triage request', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getReferral() {
        reads += 1;
        if (reads === 1) {
          return {referral_id: 'ref-aaaaaaaa', status: 'PENDING_CONSENT', aid_promised: false, emergency: false, live_email: false};
        }
        return {
          referral_id: 'ref-aaaaaaaa',
          triage_request_id: 'triage-other',
          ministry_id: 'ministry-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          status: 'WITHDRAWN',
          faith_scope: 'CATHOLIC',
          consent_version: 'local-v1',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      },
      async decideReferral() {
        return {
          referral_id: 'ref-aaaaaaaa',
          triage_request_id: 'triage-aaaaaaaa',
          ministry_id: 'ministry-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          status: 'WITHDRAWN',
          faith_scope: 'CATHOLIC',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      }
    }
  });
  await shell.openReferral('ref-aaaaaaaa');
  const before = reads;
  const withdrawn = shell.withdrawReferral();
  assert.equal(shell.getView().phase, 'loading');
  const done = await withdrawn;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, before + 1);
});

test('Parish assistance withdrawal reload keeps the referral when the triage request is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getReferral() {
        reads += 1;
        if (reads === 1) {
          return {referral_id: 'ref-aaaaaaaa', status: 'PENDING_CONSENT', aid_promised: false, emergency: false, live_email: false};
        }
        return {referral_id: 'ref-aaaaaaaa', ministry_id: 'ministry-aaaaaaaa', content_hash: 'hash-aaaaaaaa', status: 'WITHDRAWN', faith_scope: 'CATHOLIC', consent_version: 'local-v1', aid_promised: false, emergency: false, live_email: false};
      },
      async decideReferral() {
        return {
          referral_id: 'ref-aaaaaaaa',
          triage_request_id: 'triage-aaaaaaaa',
          ministry_id: 'ministry-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          status: 'WITHDRAWN',
          faith_scope: 'CATHOLIC',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      }
    }
  });
  await shell.openReferral('ref-aaaaaaaa');
  const done = await shell.withdrawReferral();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Referral withdrawn/i);
});

test('Parish assistance withdrawal reload refuses different shared fields', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getReferral() {
        reads += 1;
        if (reads === 1) {
          return {referral_id: 'ref-aaaaaaaa', status: 'PENDING_CONSENT', aid_promised: false, emergency: false, live_email: false};
        }
        return {
          referral_id: 'ref-aaaaaaaa',
          triage_request_id: 'triage-aaaaaaaa',
          shared_fields: {need_summary: 'A different need.'},
          status: 'WITHDRAWN',
          faith_scope: 'CATHOLIC',
          consent_version: 'local-v1',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      },
      async decideReferral() {
        return {
          referral_id: 'ref-aaaaaaaa',
          triage_request_id: 'triage-aaaaaaaa',
          shared_fields: {need_summary: 'Need a human coordinator review when a minister is available.'},
          status: 'WITHDRAWN',
          faith_scope: 'CATHOLIC',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      }
    }
  });
  await shell.openReferral('ref-aaaaaaaa');
  const before = reads;
  const withdrawn = shell.withdrawReferral();
  assert.equal(shell.getView().phase, 'loading');
  const done = await withdrawn;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, before + 1);
});

test('Parish assistance withdrawal reload keeps the referral when shared fields are omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getReferral() {
        reads += 1;
        if (reads === 1) {
          return {referral_id: 'ref-aaaaaaaa', status: 'PENDING_CONSENT', aid_promised: false, emergency: false, live_email: false};
        }
        return {referral_id: 'ref-aaaaaaaa', triage_request_id: 'triage-aaaaaaaa', status: 'WITHDRAWN', faith_scope: 'CATHOLIC', consent_version: 'local-v1', aid_promised: false, emergency: false, live_email: false};
      },
      async decideReferral() {
        return {
          referral_id: 'ref-aaaaaaaa',
          triage_request_id: 'triage-aaaaaaaa',
          shared_fields: {need_summary: 'Need a human coordinator review when a minister is available.'},
          status: 'WITHDRAWN',
          faith_scope: 'CATHOLIC',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      }
    }
  });
  await shell.openReferral('ref-aaaaaaaa');
  const done = await shell.withdrawReferral();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Referral withdrawn/i);
});

test('Parish assistance withdrawal reload refuses a different referral', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getReferral() {
        reads += 1;
        if (reads === 1) {
          return {referral_id: 'ref-aaaaaaaa', status: 'PENDING_CONSENT', aid_promised: false, emergency: false, live_email: false};
        }
        return {referral_id: 'ref-other', status: 'WITHDRAWN', faith_scope: 'CATHOLIC', consent_version: 'local-v1', aid_promised: false, emergency: false, live_email: false};
      },
      async decideReferral() {
        return {referral_id: 'ref-aaaaaaaa', status: 'WITHDRAWN', faith_scope: 'CATHOLIC', aid_promised: false, emergency: false, live_email: false};
      }
    }
  });
  await shell.openReferral('ref-aaaaaaaa');
  const before = reads;
  const withdrawn = shell.withdrawReferral();
  assert.equal(shell.getView().phase, 'loading');
  const done = await withdrawn;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, before + 1);
});

test('Parish assistance decline refuses a different referral', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getReferral() {
        reads += 1;
        return {referral_id: 'ref-aaaaaaaa', status: 'PENDING_CONSENT', aid_promised: false, emergency: false, live_email: false};
      },
      async decideReferral() {
        return {referral_id: 'ref-other', status: 'DECLINED', faith_scope: 'CATHOLIC', aid_promised: false, emergency: false, live_email: false};
      }
    }
  });
  await shell.openReferral('ref-aaaaaaaa');
  const before = reads;
  const declined = shell.declineReferral();
  assert.equal(shell.getView().phase, 'loading');
  const done = await declined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, before);
});

test('Parish assistance decline reload refuses a different ministry', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getReferral() {
        reads += 1;
        if (reads === 1) {
          return {referral_id: 'ref-aaaaaaaa', status: 'PENDING_CONSENT', aid_promised: false, emergency: false, live_email: false};
        }
        return {
          referral_id: 'ref-aaaaaaaa',
          ministry_id: 'ministry-other',
          status: 'DECLINED',
          faith_scope: 'CATHOLIC',
          consent_version: 'local-v1',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      },
      async decideReferral() {
        return {
          referral_id: 'ref-aaaaaaaa',
          ministry_id: 'ministry-aaaaaaaa',
          status: 'DECLINED',
          faith_scope: 'CATHOLIC',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      }
    }
  });
  await shell.openReferral('ref-aaaaaaaa');
  const before = reads;
  const declined = shell.declineReferral();
  assert.equal(shell.getView().phase, 'loading');
  const done = await declined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, before + 1);
});

test('Parish assistance decline reload keeps the referral when the ministry is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getReferral() {
        reads += 1;
        if (reads === 1) {
          return {referral_id: 'ref-aaaaaaaa', status: 'PENDING_CONSENT', aid_promised: false, emergency: false, live_email: false};
        }
        return {referral_id: 'ref-aaaaaaaa', status: 'DECLINED', faith_scope: 'CATHOLIC', consent_version: 'local-v1', aid_promised: false, emergency: false, live_email: false};
      },
      async decideReferral() {
        return {
          referral_id: 'ref-aaaaaaaa',
          ministry_id: 'ministry-aaaaaaaa',
          status: 'DECLINED',
          faith_scope: 'CATHOLIC',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      }
    }
  });
  await shell.openReferral('ref-aaaaaaaa');
  const done = await shell.declineReferral();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Referral declined/i);
});

test('Parish assistance decline reload refuses a different content hash', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getReferral() {
        reads += 1;
        if (reads === 1) {
          return {referral_id: 'ref-aaaaaaaa', status: 'PENDING_CONSENT', aid_promised: false, emergency: false, live_email: false};
        }
        return {
          referral_id: 'ref-aaaaaaaa',
          ministry_id: 'ministry-aaaaaaaa',
          content_hash: 'hash-other',
          status: 'DECLINED',
          faith_scope: 'CATHOLIC',
          consent_version: 'local-v1',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      },
      async decideReferral() {
        return {
          referral_id: 'ref-aaaaaaaa',
          ministry_id: 'ministry-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          status: 'DECLINED',
          faith_scope: 'CATHOLIC',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      }
    }
  });
  await shell.openReferral('ref-aaaaaaaa');
  const before = reads;
  const declined = shell.declineReferral();
  assert.equal(shell.getView().phase, 'loading');
  const done = await declined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, before + 1);
});

test('Parish assistance decline reload keeps the referral when the content hash is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getReferral() {
        reads += 1;
        if (reads === 1) {
          return {referral_id: 'ref-aaaaaaaa', status: 'PENDING_CONSENT', aid_promised: false, emergency: false, live_email: false};
        }
        return {referral_id: 'ref-aaaaaaaa', ministry_id: 'ministry-aaaaaaaa', status: 'DECLINED', faith_scope: 'CATHOLIC', consent_version: 'local-v1', aid_promised: false, emergency: false, live_email: false};
      },
      async decideReferral() {
        return {
          referral_id: 'ref-aaaaaaaa',
          ministry_id: 'ministry-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          status: 'DECLINED',
          faith_scope: 'CATHOLIC',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      }
    }
  });
  await shell.openReferral('ref-aaaaaaaa');
  const done = await shell.declineReferral();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Referral declined/i);
});

test('Parish assistance decline reload refuses a different triage request', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getReferral() {
        reads += 1;
        if (reads === 1) {
          return {referral_id: 'ref-aaaaaaaa', status: 'PENDING_CONSENT', aid_promised: false, emergency: false, live_email: false};
        }
        return {
          referral_id: 'ref-aaaaaaaa',
          triage_request_id: 'triage-other',
          ministry_id: 'ministry-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          status: 'DECLINED',
          faith_scope: 'CATHOLIC',
          consent_version: 'local-v1',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      },
      async decideReferral() {
        return {
          referral_id: 'ref-aaaaaaaa',
          triage_request_id: 'triage-aaaaaaaa',
          ministry_id: 'ministry-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          status: 'DECLINED',
          faith_scope: 'CATHOLIC',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      }
    }
  });
  await shell.openReferral('ref-aaaaaaaa');
  const before = reads;
  const declined = shell.declineReferral();
  assert.equal(shell.getView().phase, 'loading');
  const done = await declined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, before + 1);
});

test('Parish assistance decline reload keeps the referral when the triage request is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getReferral() {
        reads += 1;
        if (reads === 1) {
          return {referral_id: 'ref-aaaaaaaa', status: 'PENDING_CONSENT', aid_promised: false, emergency: false, live_email: false};
        }
        return {referral_id: 'ref-aaaaaaaa', ministry_id: 'ministry-aaaaaaaa', content_hash: 'hash-aaaaaaaa', status: 'DECLINED', faith_scope: 'CATHOLIC', consent_version: 'local-v1', aid_promised: false, emergency: false, live_email: false};
      },
      async decideReferral() {
        return {
          referral_id: 'ref-aaaaaaaa',
          triage_request_id: 'triage-aaaaaaaa',
          ministry_id: 'ministry-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          status: 'DECLINED',
          faith_scope: 'CATHOLIC',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      }
    }
  });
  await shell.openReferral('ref-aaaaaaaa');
  const done = await shell.declineReferral();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Referral declined/i);
});

test('Parish assistance decline reload refuses different shared fields', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getReferral() {
        reads += 1;
        if (reads === 1) {
          return {referral_id: 'ref-aaaaaaaa', status: 'PENDING_CONSENT', aid_promised: false, emergency: false, live_email: false};
        }
        return {
          referral_id: 'ref-aaaaaaaa',
          triage_request_id: 'triage-aaaaaaaa',
          shared_fields: {need_summary: 'A different need.'},
          status: 'DECLINED',
          faith_scope: 'CATHOLIC',
          consent_version: 'local-v1',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      },
      async decideReferral() {
        return {
          referral_id: 'ref-aaaaaaaa',
          triage_request_id: 'triage-aaaaaaaa',
          shared_fields: {need_summary: 'Need a human coordinator review when a minister is available.'},
          status: 'DECLINED',
          faith_scope: 'CATHOLIC',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      }
    }
  });
  await shell.openReferral('ref-aaaaaaaa');
  const before = reads;
  const declined = shell.declineReferral();
  assert.equal(shell.getView().phase, 'loading');
  const done = await declined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, before + 1);
});

test('Parish assistance decline reload keeps the referral when shared fields are omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getReferral() {
        reads += 1;
        if (reads === 1) {
          return {referral_id: 'ref-aaaaaaaa', status: 'PENDING_CONSENT', aid_promised: false, emergency: false, live_email: false};
        }
        return {referral_id: 'ref-aaaaaaaa', triage_request_id: 'triage-aaaaaaaa', status: 'DECLINED', faith_scope: 'CATHOLIC', consent_version: 'local-v1', aid_promised: false, emergency: false, live_email: false};
      },
      async decideReferral() {
        return {
          referral_id: 'ref-aaaaaaaa',
          triage_request_id: 'triage-aaaaaaaa',
          shared_fields: {need_summary: 'Need a human coordinator review when a minister is available.'},
          status: 'DECLINED',
          faith_scope: 'CATHOLIC',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      }
    }
  });
  await shell.openReferral('ref-aaaaaaaa');
  const done = await shell.declineReferral();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Referral declined/i);
});

test('Parish assistance decline reload refuses a different referral', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getReferral() {
        reads += 1;
        if (reads === 1) {
          return {referral_id: 'ref-aaaaaaaa', status: 'PENDING_CONSENT', aid_promised: false, emergency: false, live_email: false};
        }
        return {referral_id: 'ref-other', status: 'DECLINED', faith_scope: 'CATHOLIC', consent_version: 'local-v1', aid_promised: false, emergency: false, live_email: false};
      },
      async decideReferral() {
        return {referral_id: 'ref-aaaaaaaa', status: 'DECLINED', faith_scope: 'CATHOLIC', aid_promised: false, emergency: false, live_email: false};
      }
    }
  });
  await shell.openReferral('ref-aaaaaaaa');
  const before = reads;
  const declined = shell.declineReferral();
  assert.equal(shell.getView().phase, 'loading');
  const done = await declined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, before + 1);
});

test('Parish assistance approval refuses a different referral', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getReferral() {
        reads += 1;
        return {referral_id: 'ref-aaaaaaaa', status: 'PENDING_CONSENT', aid_promised: false, emergency: false, live_email: false};
      },
      async decideReferral() {
        return {referral_id: 'ref-other', status: 'APPROVED', faith_scope: 'CATHOLIC', aid_promised: false, emergency: false, live_email: false};
      }
    }
  });
  await shell.openReferral('ref-aaaaaaaa');
  const before = reads;
  const approved = shell.approveReferral();
  assert.equal(shell.getView().phase, 'loading');
  const done = await approved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, before);
});

test('Parish assistance approval reload refuses a different referral', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getReferral() {
        reads += 1;
        if (reads === 1) {
          return {referral_id: 'ref-aaaaaaaa', status: 'PENDING_CONSENT', aid_promised: false, emergency: false, live_email: false};
        }
        return {referral_id: 'ref-other', status: 'APPROVED', faith_scope: 'CATHOLIC', consent_version: 'local-v1', aid_promised: false, emergency: false, live_email: false};
      },
      async decideReferral() {
        return {referral_id: 'ref-aaaaaaaa', status: 'APPROVED', faith_scope: 'CATHOLIC', aid_promised: false, emergency: false, live_email: false};
      }
    }
  });
  await shell.openReferral('ref-aaaaaaaa');
  const before = reads;
  const approved = shell.approveReferral();
  assert.equal(shell.getView().phase, 'loading');
  const done = await approved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, before + 1);
});

test('Parish assistance approval reload refuses a different ministry', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getReferral() {
        reads += 1;
        if (reads === 1) {
          return {referral_id: 'ref-aaaaaaaa', status: 'PENDING_CONSENT', aid_promised: false, emergency: false, live_email: false};
        }
        return {
          referral_id: 'ref-aaaaaaaa',
          ministry_id: 'ministry-other',
          status: 'APPROVED',
          faith_scope: 'CATHOLIC',
          consent_version: 'local-v1',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      },
      async decideReferral() {
        return {
          referral_id: 'ref-aaaaaaaa',
          ministry_id: 'ministry-aaaaaaaa',
          status: 'APPROVED',
          faith_scope: 'CATHOLIC',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      }
    }
  });
  await shell.openReferral('ref-aaaaaaaa');
  const before = reads;
  const approved = shell.approveReferral();
  assert.equal(shell.getView().phase, 'loading');
  const done = await approved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, before + 1);
});

test('Parish assistance approval reload keeps the referral when the ministry is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getReferral() {
        reads += 1;
        if (reads === 1) {
          return {referral_id: 'ref-aaaaaaaa', status: 'PENDING_CONSENT', aid_promised: false, emergency: false, live_email: false};
        }
        return {referral_id: 'ref-aaaaaaaa', status: 'APPROVED', faith_scope: 'CATHOLIC', consent_version: 'local-v1', aid_promised: false, emergency: false, live_email: false};
      },
      async decideReferral() {
        return {
          referral_id: 'ref-aaaaaaaa',
          ministry_id: 'ministry-aaaaaaaa',
          status: 'APPROVED',
          faith_scope: 'CATHOLIC',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      }
    }
  });
  await shell.openReferral('ref-aaaaaaaa');
  const done = await shell.approveReferral();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Referral approved by the requester/i);
});

test('Parish assistance approval reload refuses a different content hash', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getReferral() {
        reads += 1;
        if (reads === 1) {
          return {referral_id: 'ref-aaaaaaaa', status: 'PENDING_CONSENT', aid_promised: false, emergency: false, live_email: false};
        }
        return {
          referral_id: 'ref-aaaaaaaa',
          ministry_id: 'ministry-aaaaaaaa',
          content_hash: 'hash-other',
          status: 'APPROVED',
          faith_scope: 'CATHOLIC',
          consent_version: 'local-v1',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      },
      async decideReferral() {
        return {
          referral_id: 'ref-aaaaaaaa',
          ministry_id: 'ministry-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          status: 'APPROVED',
          faith_scope: 'CATHOLIC',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      }
    }
  });
  await shell.openReferral('ref-aaaaaaaa');
  const before = reads;
  const approved = shell.approveReferral();
  assert.equal(shell.getView().phase, 'loading');
  const done = await approved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, before + 1);
});

test('Parish assistance approval reload keeps the referral when the content hash is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getReferral() {
        reads += 1;
        if (reads === 1) {
          return {referral_id: 'ref-aaaaaaaa', status: 'PENDING_CONSENT', aid_promised: false, emergency: false, live_email: false};
        }
        return {referral_id: 'ref-aaaaaaaa', ministry_id: 'ministry-aaaaaaaa', status: 'APPROVED', faith_scope: 'CATHOLIC', consent_version: 'local-v1', aid_promised: false, emergency: false, live_email: false};
      },
      async decideReferral() {
        return {
          referral_id: 'ref-aaaaaaaa',
          ministry_id: 'ministry-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          status: 'APPROVED',
          faith_scope: 'CATHOLIC',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      }
    }
  });
  await shell.openReferral('ref-aaaaaaaa');
  const done = await shell.approveReferral();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Referral approved by the requester/i);
});

test('Parish assistance approval reload refuses a different triage request', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getReferral() {
        reads += 1;
        if (reads === 1) {
          return {referral_id: 'ref-aaaaaaaa', status: 'PENDING_CONSENT', aid_promised: false, emergency: false, live_email: false};
        }
        return {
          referral_id: 'ref-aaaaaaaa',
          triage_request_id: 'triage-other',
          ministry_id: 'ministry-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          status: 'APPROVED',
          faith_scope: 'CATHOLIC',
          consent_version: 'local-v1',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      },
      async decideReferral() {
        return {
          referral_id: 'ref-aaaaaaaa',
          triage_request_id: 'triage-aaaaaaaa',
          ministry_id: 'ministry-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          status: 'APPROVED',
          faith_scope: 'CATHOLIC',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      }
    }
  });
  await shell.openReferral('ref-aaaaaaaa');
  const before = reads;
  const approved = shell.approveReferral();
  assert.equal(shell.getView().phase, 'loading');
  const done = await approved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, before + 1);
});

test('Parish assistance approval reload keeps the referral when the triage request is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getReferral() {
        reads += 1;
        if (reads === 1) {
          return {referral_id: 'ref-aaaaaaaa', status: 'PENDING_CONSENT', aid_promised: false, emergency: false, live_email: false};
        }
        return {referral_id: 'ref-aaaaaaaa', ministry_id: 'ministry-aaaaaaaa', content_hash: 'hash-aaaaaaaa', status: 'APPROVED', faith_scope: 'CATHOLIC', consent_version: 'local-v1', aid_promised: false, emergency: false, live_email: false};
      },
      async decideReferral() {
        return {
          referral_id: 'ref-aaaaaaaa',
          triage_request_id: 'triage-aaaaaaaa',
          ministry_id: 'ministry-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          status: 'APPROVED',
          faith_scope: 'CATHOLIC',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      }
    }
  });
  await shell.openReferral('ref-aaaaaaaa');
  const done = await shell.approveReferral();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Referral approved by the requester/i);
});

test('Parish assistance approval reload refuses different shared fields', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getReferral() {
        reads += 1;
        if (reads === 1) {
          return {referral_id: 'ref-aaaaaaaa', status: 'PENDING_CONSENT', aid_promised: false, emergency: false, live_email: false};
        }
        return {
          referral_id: 'ref-aaaaaaaa',
          triage_request_id: 'triage-aaaaaaaa',
          shared_fields: {need_summary: 'A different need.'},
          status: 'APPROVED',
          faith_scope: 'CATHOLIC',
          consent_version: 'local-v1',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      },
      async decideReferral() {
        return {
          referral_id: 'ref-aaaaaaaa',
          triage_request_id: 'triage-aaaaaaaa',
          shared_fields: {need_summary: 'Need a human coordinator review when a minister is available.'},
          status: 'APPROVED',
          faith_scope: 'CATHOLIC',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      }
    }
  });
  await shell.openReferral('ref-aaaaaaaa');
  const before = reads;
  const approved = shell.approveReferral();
  assert.equal(shell.getView().phase, 'loading');
  const done = await approved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, before + 1);
});

test('Parish assistance approval reload keeps the referral when shared fields are omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getReferral() {
        reads += 1;
        if (reads === 1) {
          return {referral_id: 'ref-aaaaaaaa', status: 'PENDING_CONSENT', aid_promised: false, emergency: false, live_email: false};
        }
        return {referral_id: 'ref-aaaaaaaa', triage_request_id: 'triage-aaaaaaaa', status: 'APPROVED', faith_scope: 'CATHOLIC', consent_version: 'local-v1', aid_promised: false, emergency: false, live_email: false};
      },
      async decideReferral() {
        return {
          referral_id: 'ref-aaaaaaaa',
          triage_request_id: 'triage-aaaaaaaa',
          shared_fields: {need_summary: 'Need a human coordinator review when a minister is available.'},
          status: 'APPROVED',
          faith_scope: 'CATHOLIC',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      }
    }
  });
  await shell.openReferral('ref-aaaaaaaa');
  const done = await shell.approveReferral();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Referral approved by the requester/i);
});

test('Parish assistance approval refuses a declined referral', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getReferral() {
        reads += 1;
        return {referral_id: 'ref-aaaaaaaa', status: 'PENDING_CONSENT', aid_promised: false, emergency: false, live_email: false};
      },
      async decideReferral() {
        return {referral_id: 'ref-aaaaaaaa', status: 'DECLINED', aid_promised: false, emergency: false, live_email: false};
      }
    }
  });
  await shell.openReferral('ref-aaaaaaaa');
  const before = reads;
  const approved = shell.approveReferral();
  assert.equal(shell.getView().phase, 'loading');
  const done = await approved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, before);
});

test('Parish assistance approval reload refuses a pending referral', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getReferral() {
        reads += 1;
        if (reads === 1) {
          return {referral_id: 'ref-aaaaaaaa', status: 'PENDING_CONSENT', aid_promised: false, emergency: false, live_email: false};
        }
        return {referral_id: 'ref-aaaaaaaa', status: 'PENDING_CONSENT', aid_promised: false, emergency: false, live_email: false};
      },
      async decideReferral() {
        return {referral_id: 'ref-aaaaaaaa', status: 'APPROVED', aid_promised: false, emergency: false, live_email: false};
      }
    }
  });
  await shell.openReferral('ref-aaaaaaaa');
  const before = reads;
  const approved = shell.approveReferral();
  assert.equal(shell.getView().phase, 'loading');
  const done = await approved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, before + 1);
});

test('Parish assistance triage refuses a different request', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async submitTriage() {
        return {triage_request_id: 'triage-aaaaaaaa', aid_promised: false, emergency: false, live_email: false};
      },
      async getTriage() {
        reads += 1;
        return {triage_request_id: 'triage-aaaaaaaa', aid_promised: false, emergency: false, live_email: false};
      },
      async decideTriage() {
        return {
          decision_id: 'dec-aaaaaaaa',
          triage_request_id: 'triage-other',
          status: 'RECORDED',
          autonomous: false,
          faith_scope: 'CATHOLIC',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      }
    }
  });
  shell.setNotes('Need a human coordinator review when a minister is available.');
  await shell.submitTriage();
  const before = reads;
  const decided = shell.decideTriage();
  assert.equal(shell.getView().phase, 'loading');
  const done = await decided;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, before);
});

test('Parish assistance triage reload refuses a different request', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async submitTriage() {
        return {triage_request_id: 'triage-aaaaaaaa', aid_promised: false, emergency: false, live_email: false};
      },
      async getTriage() {
        reads += 1;
        if (reads === 1) {
          return {triage_request_id: 'triage-aaaaaaaa', aid_promised: false, emergency: false, live_email: false};
        }
        return {triage_request_id: 'triage-other', aid_promised: false, emergency: false, live_email: false};
      },
      async decideTriage() {
        return {
          decision_id: 'dec-aaaaaaaa',
          triage_request_id: 'triage-aaaaaaaa',
          status: 'RECORDED',
          autonomous: false,
          faith_scope: 'CATHOLIC',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      }
    }
  });
  shell.setNotes('Need a human coordinator review when a minister is available.');
  await shell.submitTriage();
  const before = reads;
  const decided = shell.decideTriage();
  assert.equal(shell.getView().phase, 'loading');
  const done = await decided;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, before + 1);
});

test('Parish assistance triage refuses a different rationale', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async submitTriage() {
        return {triage_request_id: 'triage-aaaaaaaa', aid_promised: false, emergency: false, live_email: false};
      },
      async getTriage() {
        reads += 1;
        return {triage_request_id: 'triage-aaaaaaaa', aid_promised: false, emergency: false, live_email: false};
      },
      async decideTriage() {
        return {
          decision_id: 'dec-aaaaaaaa',
          status: 'RECORDED',
          autonomous: false,
          faith_scope: 'CATHOLIC',
          rationale: 'Sent by email.',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      }
    }
  });
  shell.setNotes('Need a human coordinator review when a minister is available.');
  await shell.submitTriage();
  const before = reads;
  const decided = shell.decideTriage();
  assert.equal(shell.getView().phase, 'loading');
  const done = await decided;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, before);
});

test('Parish assistance triage reload refuses a different rationale', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async submitTriage() {
        return {triage_request_id: 'triage-aaaaaaaa', aid_promised: false, emergency: false, live_email: false};
      },
      async getTriage() {
        reads += 1;
        if (reads === 1) {
          return {triage_request_id: 'triage-aaaaaaaa', aid_promised: false, emergency: false, live_email: false};
        }
        return {
          triage_request_id: 'triage-aaaaaaaa',
          rationale: 'Sent by email.',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      },
      async decideTriage() {
        return {
          decision_id: 'dec-aaaaaaaa',
          status: 'RECORDED',
          autonomous: false,
          faith_scope: 'CATHOLIC',
          rationale: 'Human coordinator recorded a triage decision. No aid promised.',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      }
    }
  });
  shell.setNotes('Need a human coordinator review when a minister is available.');
  await shell.submitTriage();
  const before = reads;
  const decided = shell.decideTriage();
  assert.equal(shell.getView().phase, 'loading');
  const done = await decided;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, before + 1);
});

test('Parish assistance triage refuses an autonomous decision', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async submitTriage() {
        return {triage_request_id: 'triage-aaaaaaaa', aid_promised: false, emergency: false, live_email: false};
      },
      async getTriage() {
        reads += 1;
        return {triage_request_id: 'triage-aaaaaaaa', aid_promised: false, emergency: false, live_email: false};
      },
      async decideTriage() {
        return {decision_id: 'dec-aaaaaaaa', status: 'RECORDED', autonomous: true, aid_promised: false, emergency: false, live_email: false};
      }
    }
  });
  shell.setNotes('Need a human coordinator review when a minister is available.');
  await shell.submitTriage();
  const before = reads;
  const decided = shell.decideTriage();
  assert.equal(shell.getView().phase, 'loading');
  const done = await decided;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, before);
});

function referralSetup(client) {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  const shell = createParishAssistanceShell({session, client});
  return shell;
}

test('Parish assistance referral save refuses different shared fields', async () => {
  let reads = 0;
  const shell = referralSetup({
    async submitTriage() {
      return {triage_request_id: 'triage-aaaaaaaa', need_summary: 'Need a human coordinator review when a minister is available.', status: 'SUBMITTED', safe_contact_preference: 'in-app', risk_screen: 'CLEAR', faith_scope: 'CATHOLIC', aid_promised: false, emergency: false, live_email: false};
    },
    async getTriage() {
      return {triage_request_id: 'triage-aaaaaaaa', need_summary: 'Need a human coordinator review when a minister is available.', status: 'SUBMITTED', safe_contact_preference: 'in-app', risk_screen: 'CLEAR', faith_scope: 'CATHOLIC', aid_promised: false, emergency: false, live_email: false};
    },
    async decideTriage() {
      return {decision_id: 'dec-aaaaaaaa', status: 'RECORDED', faith_scope: 'CATHOLIC', autonomous: false, aid_promised: false, emergency: false, live_email: false};
    },
    async createReferral() {
      return {
        referral_id: 'ref-aaaaaaaa',
        triage_request_id: 'triage-aaaaaaaa',
        status: 'PENDING_CONSENT',
        faith_scope: 'CATHOLIC',
        consent_version: 'local-v1',
        shared_fields: {need_summary: 'A different need.', safe_contact_preference: 'phone'},
        aid_promised: false,
        emergency: false,
        live_email: false
      };
    },
    async getReferral() {
      reads += 1;
      return {referral_id: 'ref-aaaaaaaa', triage_request_id: 'triage-aaaaaaaa', status: 'PENDING_CONSENT', faith_scope: 'CATHOLIC', consent_version: 'local-v1', aid_promised: false, emergency: false, live_email: false};
    }
  });
  shell.setNotes('Need a human coordinator review when a minister is available.');
  await shell.submitTriage();
  await shell.decideTriage();
  const created = shell.createReferral();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, 0);
});

test('Parish assistance referral reload refuses a receipt shared field list', async () => {
  let reads = 0;
  const shell = referralSetup({
    async submitTriage() {
      return {triage_request_id: 'triage-aaaaaaaa', status: 'SUBMITTED', safe_contact_preference: 'in-app', risk_screen: 'CLEAR', faith_scope: 'CATHOLIC', aid_promised: false, emergency: false, live_email: false};
    },
    async getTriage() {
      return {triage_request_id: 'triage-aaaaaaaa', status: 'SUBMITTED', safe_contact_preference: 'in-app', risk_screen: 'CLEAR', faith_scope: 'CATHOLIC', aid_promised: false, emergency: false, live_email: false};
    },
    async decideTriage() {
      return {decision_id: 'dec-aaaaaaaa', status: 'RECORDED', faith_scope: 'CATHOLIC', autonomous: false, aid_promised: false, emergency: false, live_email: false};
    },
    async createReferral() {
      return {
        referral_id: 'ref-aaaaaaaa',
        triage_request_id: 'triage-aaaaaaaa',
        status: 'PENDING_CONSENT',
        faith_scope: 'CATHOLIC',
        consent_version: 'local-v1',
        shared_fields: {need_summary: 'Food', safe_contact_preference: 'in-app'},
        aid_promised: false,
        emergency: false,
        live_email: false
      };
    },
    async getReferral() {
      reads += 1;
      return {
        referral_id: 'ref-aaaaaaaa',
        triage_request_id: 'triage-aaaaaaaa',
        status: 'PENDING_CONSENT',
        faith_scope: 'CATHOLIC',
        consent_version: 'local-v1',
        shared_fields: {need_summary: 'Shelter', safe_contact_preference: 'in-app'},
        aid_promised: false,
        emergency: false,
        live_email: false
      };
    }
  });
  shell.setNotes('Need a human coordinator review when a minister is available.');
  await shell.submitTriage();
  await shell.decideTriage();
  const created = shell.createReferral();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, 1);
});

test('Parish assistance referral reload keeps the referral when the receipt shared fields are omitted', async () => {
  let reads = 0;
  const shell = referralSetup({
    async submitTriage() {
      return {triage_request_id: 'triage-aaaaaaaa', status: 'SUBMITTED', safe_contact_preference: 'in-app', risk_screen: 'CLEAR', faith_scope: 'CATHOLIC', aid_promised: false, emergency: false, live_email: false};
    },
    async getTriage() {
      return {triage_request_id: 'triage-aaaaaaaa', status: 'SUBMITTED', safe_contact_preference: 'in-app', risk_screen: 'CLEAR', faith_scope: 'CATHOLIC', aid_promised: false, emergency: false, live_email: false};
    },
    async decideTriage() {
      return {decision_id: 'dec-aaaaaaaa', status: 'RECORDED', faith_scope: 'CATHOLIC', autonomous: false, aid_promised: false, emergency: false, live_email: false};
    },
    async createReferral() {
      return {
        referral_id: 'ref-aaaaaaaa',
        triage_request_id: 'triage-aaaaaaaa',
        status: 'PENDING_CONSENT',
        faith_scope: 'CATHOLIC',
        consent_version: 'local-v1',
        aid_promised: false,
        emergency: false,
        live_email: false
      };
    },
    async getReferral() {
      reads += 1;
      return {
        referral_id: 'ref-aaaaaaaa',
        triage_request_id: 'triage-aaaaaaaa',
        status: 'PENDING_CONSENT',
        faith_scope: 'CATHOLIC',
        consent_version: 'local-v1',
        shared_fields: {need_summary: 'Food', safe_contact_preference: 'in-app'},
        aid_promised: false,
        emergency: false,
        live_email: false
      };
    }
  });
  shell.setNotes('Need a human coordinator review when a minister is available.');
  await shell.submitTriage();
  await shell.decideTriage();
  const done = await shell.createReferral();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Human referral pending consent/i);
  assert.equal(reads, 1);
});

test('Parish assistance referral reload refuses different shared fields', async () => {
  let reads = 0;
  const shell = referralSetup({
    async submitTriage() {
      return {triage_request_id: 'triage-aaaaaaaa', need_summary: 'Need a human coordinator review when a minister is available.', status: 'SUBMITTED', safe_contact_preference: 'in-app', risk_screen: 'CLEAR', faith_scope: 'CATHOLIC', aid_promised: false, emergency: false, live_email: false};
    },
    async getTriage() {
      return {triage_request_id: 'triage-aaaaaaaa', need_summary: 'Need a human coordinator review when a minister is available.', status: 'SUBMITTED', safe_contact_preference: 'in-app', risk_screen: 'CLEAR', faith_scope: 'CATHOLIC', aid_promised: false, emergency: false, live_email: false};
    },
    async decideTriage() {
      return {decision_id: 'dec-aaaaaaaa', status: 'RECORDED', faith_scope: 'CATHOLIC', autonomous: false, aid_promised: false, emergency: false, live_email: false};
    },
    async createReferral() {
      return {
        referral_id: 'ref-aaaaaaaa',
        triage_request_id: 'triage-aaaaaaaa',
        status: 'PENDING_CONSENT',
        faith_scope: 'CATHOLIC',
        consent_version: 'local-v1',
        shared_fields: {
          need_summary: 'Need a human coordinator review when a minister is available.',
          safe_contact_preference: 'in-app'
        },
        aid_promised: false,
        emergency: false,
        live_email: false
      };
    },
    async getReferral() {
      reads += 1;
      return {
        referral_id: 'ref-aaaaaaaa',
        triage_request_id: 'triage-aaaaaaaa',
        status: 'PENDING_CONSENT',
        faith_scope: 'CATHOLIC',
        consent_version: 'local-v1',
        shared_fields: {need_summary: 'A different need.', safe_contact_preference: 'in-app'},
        aid_promised: false,
        emergency: false,
        live_email: false
      };
    }
  });
  shell.setNotes('Need a human coordinator review when a minister is available.');
  await shell.submitTriage();
  await shell.decideTriage();
  const created = shell.createReferral();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, 1);
});

test('Parish assistance referral create refuses a different triage request', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async submitTriage() {
        return {triage_request_id: 'triage-aaaaaaaa', status: 'SUBMITTED', safe_contact_preference: 'in-app', risk_screen: 'CLEAR', faith_scope: 'CATHOLIC', aid_promised: false, emergency: false, live_email: false};
      },
      async getTriage() {
        return {triage_request_id: 'triage-aaaaaaaa', status: 'SUBMITTED', safe_contact_preference: 'in-app', risk_screen: 'CLEAR', faith_scope: 'CATHOLIC', aid_promised: false, emergency: false, live_email: false};
      },
      async decideTriage() {
        return {decision_id: 'dec-aaaaaaaa', status: 'RECORDED', faith_scope: 'CATHOLIC', autonomous: false, aid_promised: false, emergency: false, live_email: false};
      },
      async createReferral() {
        return {
          referral_id: 'ref-aaaaaaaa',
          triage_request_id: 'triage-other',
          status: 'PENDING_CONSENT',
          faith_scope: 'CATHOLIC',
          consent_version: 'local-v1',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      },
      async getReferral() {
        reads += 1;
        return {referral_id: 'ref-aaaaaaaa', triage_request_id: 'triage-aaaaaaaa', status: 'PENDING_CONSENT', faith_scope: 'CATHOLIC', consent_version: 'local-v1', aid_promised: false, emergency: false, live_email: false};
      }
    }
  });
  shell.setNotes('Need a human coordinator review when a minister is available.');
  await shell.submitTriage();
  await shell.decideTriage();
  const created = shell.createReferral();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, 0);
});

test('Parish assistance referral reload refuses a different triage request', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async submitTriage() {
        return {triage_request_id: 'triage-aaaaaaaa', status: 'SUBMITTED', safe_contact_preference: 'in-app', risk_screen: 'CLEAR', faith_scope: 'CATHOLIC', aid_promised: false, emergency: false, live_email: false};
      },
      async getTriage() {
        return {triage_request_id: 'triage-aaaaaaaa', status: 'SUBMITTED', safe_contact_preference: 'in-app', risk_screen: 'CLEAR', faith_scope: 'CATHOLIC', aid_promised: false, emergency: false, live_email: false};
      },
      async decideTriage() {
        return {decision_id: 'dec-aaaaaaaa', status: 'RECORDED', faith_scope: 'CATHOLIC', autonomous: false, aid_promised: false, emergency: false, live_email: false};
      },
      async createReferral() {
        return {
          referral_id: 'ref-aaaaaaaa',
          triage_request_id: 'triage-aaaaaaaa',
          status: 'PENDING_CONSENT',
          faith_scope: 'CATHOLIC',
          consent_version: 'local-v1',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      },
      async getReferral() {
        reads += 1;
        return {
          referral_id: 'ref-aaaaaaaa',
          triage_request_id: 'triage-other',
          status: 'PENDING_CONSENT',
          faith_scope: 'CATHOLIC',
          consent_version: 'local-v1',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      }
    }
  });
  shell.setNotes('Need a human coordinator review when a minister is available.');
  await shell.submitTriage();
  await shell.decideTriage();
  const created = shell.createReferral();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, 1);
});

test('Parish assistance referral reload refuses a different ministry', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async submitTriage() {
        return {triage_request_id: 'triage-aaaaaaaa', status: 'SUBMITTED', safe_contact_preference: 'in-app', risk_screen: 'CLEAR', faith_scope: 'CATHOLIC', aid_promised: false, emergency: false, live_email: false};
      },
      async getTriage() {
        return {triage_request_id: 'triage-aaaaaaaa', status: 'SUBMITTED', safe_contact_preference: 'in-app', risk_screen: 'CLEAR', faith_scope: 'CATHOLIC', aid_promised: false, emergency: false, live_email: false};
      },
      async decideTriage() {
        return {decision_id: 'dec-aaaaaaaa', status: 'RECORDED', faith_scope: 'CATHOLIC', autonomous: false, aid_promised: false, emergency: false, live_email: false};
      },
      async createReferral() {
        return {
          referral_id: 'ref-aaaaaaaa',
          triage_request_id: 'triage-aaaaaaaa',
          ministry_id: 'ministry-aaaaaaaa',
          status: 'PENDING_CONSENT',
          faith_scope: 'CATHOLIC',
          consent_version: 'local-v1',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      },
      async getReferral() {
        reads += 1;
        return {
          referral_id: 'ref-aaaaaaaa',
          triage_request_id: 'triage-aaaaaaaa',
          ministry_id: 'ministry-other',
          status: 'PENDING_CONSENT',
          faith_scope: 'CATHOLIC',
          consent_version: 'local-v1',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      }
    }
  });
  shell.setNotes('Need a human coordinator review when a minister is available.');
  await shell.submitTriage();
  await shell.decideTriage();
  const created = shell.createReferral();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, 1);
});

test('Parish assistance referral reload keeps the referral when the ministry is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  const shell = createParishAssistanceShell({
    session,
    client: {
      async submitTriage() {
        return {triage_request_id: 'triage-aaaaaaaa', status: 'SUBMITTED', safe_contact_preference: 'in-app', risk_screen: 'CLEAR', faith_scope: 'CATHOLIC', aid_promised: false, emergency: false, live_email: false};
      },
      async getTriage() {
        return {triage_request_id: 'triage-aaaaaaaa', status: 'SUBMITTED', safe_contact_preference: 'in-app', risk_screen: 'CLEAR', faith_scope: 'CATHOLIC', aid_promised: false, emergency: false, live_email: false};
      },
      async decideTriage() {
        return {decision_id: 'dec-aaaaaaaa', status: 'RECORDED', faith_scope: 'CATHOLIC', autonomous: false, aid_promised: false, emergency: false, live_email: false};
      },
      async createReferral() {
        return {
          referral_id: 'ref-aaaaaaaa',
          triage_request_id: 'triage-aaaaaaaa',
          ministry_id: 'ministry-aaaaaaaa',
          status: 'PENDING_CONSENT',
          faith_scope: 'CATHOLIC',
          consent_version: 'local-v1',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      },
      async getReferral() {
        return {
          referral_id: 'ref-aaaaaaaa',
          triage_request_id: 'triage-aaaaaaaa',
          status: 'PENDING_CONSENT',
          faith_scope: 'CATHOLIC',
          consent_version: 'local-v1',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      }
    }
  });
  shell.setNotes('Need a human coordinator review when a minister is available.');
  await shell.submitTriage();
  await shell.decideTriage();
  const done = await shell.createReferral();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Human referral pending consent/i);
});

test('Parish assistance referral reload refuses a different content hash', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async submitTriage() {
        return {triage_request_id: 'triage-aaaaaaaa', status: 'SUBMITTED', safe_contact_preference: 'in-app', risk_screen: 'CLEAR', faith_scope: 'CATHOLIC', aid_promised: false, emergency: false, live_email: false};
      },
      async getTriage() {
        return {triage_request_id: 'triage-aaaaaaaa', status: 'SUBMITTED', safe_contact_preference: 'in-app', risk_screen: 'CLEAR', faith_scope: 'CATHOLIC', aid_promised: false, emergency: false, live_email: false};
      },
      async decideTriage() {
        return {decision_id: 'dec-aaaaaaaa', status: 'RECORDED', faith_scope: 'CATHOLIC', autonomous: false, aid_promised: false, emergency: false, live_email: false};
      },
      async createReferral() {
        return {
          referral_id: 'ref-aaaaaaaa',
          triage_request_id: 'triage-aaaaaaaa',
          ministry_id: 'ministry-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          status: 'PENDING_CONSENT',
          faith_scope: 'CATHOLIC',
          consent_version: 'local-v1',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      },
      async getReferral() {
        reads += 1;
        return {
          referral_id: 'ref-aaaaaaaa',
          triage_request_id: 'triage-aaaaaaaa',
          ministry_id: 'ministry-aaaaaaaa',
          content_hash: 'hash-other',
          status: 'PENDING_CONSENT',
          faith_scope: 'CATHOLIC',
          consent_version: 'local-v1',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      }
    }
  });
  shell.setNotes('Need a human coordinator review when a minister is available.');
  await shell.submitTriage();
  await shell.decideTriage();
  const created = shell.createReferral();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, 1);
});

test('Parish assistance referral reload keeps the referral when the content hash is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  const shell = createParishAssistanceShell({
    session,
    client: {
      async submitTriage() {
        return {triage_request_id: 'triage-aaaaaaaa', status: 'SUBMITTED', safe_contact_preference: 'in-app', risk_screen: 'CLEAR', faith_scope: 'CATHOLIC', aid_promised: false, emergency: false, live_email: false};
      },
      async getTriage() {
        return {triage_request_id: 'triage-aaaaaaaa', status: 'SUBMITTED', safe_contact_preference: 'in-app', risk_screen: 'CLEAR', faith_scope: 'CATHOLIC', aid_promised: false, emergency: false, live_email: false};
      },
      async decideTriage() {
        return {decision_id: 'dec-aaaaaaaa', status: 'RECORDED', faith_scope: 'CATHOLIC', autonomous: false, aid_promised: false, emergency: false, live_email: false};
      },
      async createReferral() {
        return {
          referral_id: 'ref-aaaaaaaa',
          triage_request_id: 'triage-aaaaaaaa',
          ministry_id: 'ministry-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          status: 'PENDING_CONSENT',
          faith_scope: 'CATHOLIC',
          consent_version: 'local-v1',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      },
      async getReferral() {
        return {
          referral_id: 'ref-aaaaaaaa',
          triage_request_id: 'triage-aaaaaaaa',
          ministry_id: 'ministry-aaaaaaaa',
          status: 'PENDING_CONSENT',
          faith_scope: 'CATHOLIC',
          consent_version: 'local-v1',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      }
    }
  });
  shell.setNotes('Need a human coordinator review when a minister is available.');
  await shell.submitTriage();
  await shell.decideTriage();
  const done = await shell.createReferral();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Human referral pending consent/i);
});

test('Parish assistance referral reload refuses a different referral', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async submitTriage() {
        return {triage_request_id: 'triage-aaaaaaaa', status: 'SUBMITTED', safe_contact_preference: 'in-app', risk_screen: 'CLEAR', faith_scope: 'CATHOLIC', aid_promised: false, emergency: false, live_email: false};
      },
      async getTriage() {
        return {triage_request_id: 'triage-aaaaaaaa', status: 'SUBMITTED', safe_contact_preference: 'in-app', risk_screen: 'CLEAR', faith_scope: 'CATHOLIC', aid_promised: false, emergency: false, live_email: false};
      },
      async decideTriage() {
        return {decision_id: 'dec-aaaaaaaa', status: 'RECORDED', faith_scope: 'CATHOLIC', autonomous: false, aid_promised: false, emergency: false, live_email: false};
      },
      async createReferral() {
        return {
          referral_id: 'ref-aaaaaaaa',
          triage_request_id: 'triage-aaaaaaaa',
          status: 'PENDING_CONSENT',
          faith_scope: 'CATHOLIC',
          consent_version: 'local-v1',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      },
      async getReferral() {
        reads += 1;
        return {
          referral_id: 'ref-other',
          triage_request_id: 'triage-aaaaaaaa',
          status: 'PENDING_CONSENT',
          faith_scope: 'CATHOLIC',
          consent_version: 'local-v1',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      }
    }
  });
  shell.setNotes('Need a human coordinator review when a minister is available.');
  await shell.submitTriage();
  await shell.decideTriage();
  const created = shell.createReferral();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, 1);
});

test('Parish assistance referral create refuses a different consent version', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async submitTriage() {
        return {triage_request_id: 'triage-aaaaaaaa', status: 'SUBMITTED', safe_contact_preference: 'in-app', risk_screen: 'CLEAR', faith_scope: 'CATHOLIC', aid_promised: false, emergency: false, live_email: false};
      },
      async getTriage() {
        return {triage_request_id: 'triage-aaaaaaaa', status: 'SUBMITTED', safe_contact_preference: 'in-app', risk_screen: 'CLEAR', faith_scope: 'CATHOLIC', aid_promised: false, emergency: false, live_email: false};
      },
      async decideTriage() {
        return {decision_id: 'dec-aaaaaaaa', status: 'RECORDED', faith_scope: 'CATHOLIC', autonomous: false, aid_promised: false, emergency: false, live_email: false};
      },
      async createReferral() {
        return {
          referral_id: 'ref-aaaaaaaa',
          status: 'PENDING_CONSENT',
          faith_scope: 'CATHOLIC',
          consent_version: 'consent-v1',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      },
      async getReferral() {
        reads += 1;
        return {referral_id: 'ref-aaaaaaaa', status: 'PENDING_CONSENT', faith_scope: 'CATHOLIC', consent_version: 'local-v1', aid_promised: false, emergency: false, live_email: false};
      }
    }
  });
  shell.setNotes('Need a human coordinator review when a minister is available.');
  await shell.submitTriage();
  await shell.decideTriage();
  const created = shell.createReferral();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, 0);
});

test('Parish assistance referral reload refuses a different consent version', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async submitTriage() {
        return {triage_request_id: 'triage-aaaaaaaa', status: 'SUBMITTED', safe_contact_preference: 'in-app', risk_screen: 'CLEAR', faith_scope: 'CATHOLIC', aid_promised: false, emergency: false, live_email: false};
      },
      async getTriage() {
        return {triage_request_id: 'triage-aaaaaaaa', status: 'SUBMITTED', safe_contact_preference: 'in-app', risk_screen: 'CLEAR', faith_scope: 'CATHOLIC', aid_promised: false, emergency: false, live_email: false};
      },
      async decideTriage() {
        return {decision_id: 'dec-aaaaaaaa', status: 'RECORDED', faith_scope: 'CATHOLIC', autonomous: false, aid_promised: false, emergency: false, live_email: false};
      },
      async createReferral() {
        return {
          referral_id: 'ref-aaaaaaaa',
          status: 'PENDING_CONSENT',
          faith_scope: 'CATHOLIC',
          consent_version: 'local-v1',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      },
      async getReferral() {
        reads += 1;
        return {
          referral_id: 'ref-aaaaaaaa',
          status: 'PENDING_CONSENT',
          faith_scope: 'CATHOLIC',
          consent_version: 'consent-v1',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      }
    }
  });
  shell.setNotes('Need a human coordinator review when a minister is available.');
  await shell.submitTriage();
  await shell.decideTriage();
  const created = shell.createReferral();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, 1);
});

test('Parish assistance referral create refuses a non-Catholic scope', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async submitTriage() {
        return {triage_request_id: 'triage-aaaaaaaa', status: 'SUBMITTED', safe_contact_preference: 'in-app', risk_screen: 'CLEAR', faith_scope: 'CATHOLIC', aid_promised: false, emergency: false, live_email: false};
      },
      async getTriage() {
        return {triage_request_id: 'triage-aaaaaaaa', status: 'SUBMITTED', safe_contact_preference: 'in-app', risk_screen: 'CLEAR', faith_scope: 'CATHOLIC', aid_promised: false, emergency: false, live_email: false};
      },
      async decideTriage() {
        return {decision_id: 'dec-aaaaaaaa', status: 'RECORDED', faith_scope: 'CATHOLIC', autonomous: false, aid_promised: false, emergency: false, live_email: false};
      },
      async createReferral() {
        return {referral_id: 'ref-aaaaaaaa', status: 'PENDING_CONSENT', faith_scope: 'OTHER', aid_promised: false, emergency: false, live_email: false};
      },
      async getReferral() {
        reads += 1;
        return {referral_id: 'ref-aaaaaaaa', status: 'PENDING_CONSENT', faith_scope: 'CATHOLIC', aid_promised: false, emergency: false, live_email: false};
      }
    }
  });
  shell.setNotes('Need a human coordinator review when a minister is available.');
  await shell.submitTriage();
  await shell.decideTriage();
  const created = shell.createReferral();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, 0);
});

test('Parish assistance referral create refuses an approved status', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async submitTriage() {
        return {triage_request_id: 'triage-aaaaaaaa', aid_promised: false, emergency: false, live_email: false};
      },
      async getTriage() {
        return {triage_request_id: 'triage-aaaaaaaa', aid_promised: false, emergency: false, live_email: false};
      },
      async decideTriage() {
        return {decision_id: 'dec-aaaaaaaa', status: 'RECORDED', autonomous: false, aid_promised: false, emergency: false, live_email: false};
      },
      async createReferral() {
        return {referral_id: 'ref-aaaaaaaa', status: 'APPROVED', aid_promised: false, emergency: false, live_email: false};
      },
      async getReferral() {
        reads += 1;
        return {referral_id: 'ref-aaaaaaaa', status: 'PENDING_CONSENT', aid_promised: false, emergency: false, live_email: false};
      }
    }
  });
  shell.setNotes('Need a human coordinator review when a minister is available.');
  await shell.submitTriage();
  await shell.decideTriage();
  const created = shell.createReferral();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, 0);
});

test('Parish assistance accommodation reload refuses a different parish', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async submitAccommodation() {
        return {
          accommodation_id: 'acc-aaaaaaaa',
          parish_public_id: 'parish-aaaaaaaa',
          status: 'SUBMITTED',
          preferred_contact: 'in-app',
          faith_scope: 'CATHOLIC',
          consent_version: 'local-v1',
          need_summary: 'Need a quieter seat when a minister is available.',
          availability_promised: false,
          live_email: false
        };
      },
      async getAccommodation() {
        reads += 1;
        return {
          accommodation_id: 'acc-aaaaaaaa',
          parish_public_id: 'parish-other',
          status: 'SUBMITTED',
          preferred_contact: 'in-app',
          faith_scope: 'CATHOLIC',
          consent_version: 'local-v1',
          need_summary: 'Need a quieter seat when a minister is available.',
          availability_promised: false,
          live_email: false
        };
      }
    }
  });
  shell.setNotes('Need a quieter seat when a minister is available.');
  const created = shell.submitAccommodation();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /availability promise/i);
  assert.equal(reads, 1);
});

test('Parish assistance accommodation reload keeps the request when the parish is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  const shell = createParishAssistanceShell({
    session,
    client: {
      async submitAccommodation() {
        return {
          accommodation_id: 'acc-aaaaaaaa',
          parish_public_id: 'parish-aaaaaaaa',
          status: 'SUBMITTED',
          preferred_contact: 'in-app',
          faith_scope: 'CATHOLIC',
          consent_version: 'local-v1',
          need_summary: 'Need a quieter seat when a minister is available.',
          availability_promised: false,
          live_email: false
        };
      },
      async getAccommodation() {
        return {
          accommodation_id: 'acc-aaaaaaaa',
          status: 'SUBMITTED',
          preferred_contact: 'in-app',
          faith_scope: 'CATHOLIC',
          consent_version: 'local-v1',
          need_summary: 'Need a quieter seat when a minister is available.',
          availability_promised: false,
          live_email: false
        };
      }
    }
  });
  shell.setNotes('Need a quieter seat when a minister is available.');
  const done = await shell.submitAccommodation();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Accommodation request submitted/i);
});

test('Parish assistance accommodation reload refuses a different requester', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async submitAccommodation() {
        return {
          accommodation_id: 'acc-aaaaaaaa',
          parish_public_id: 'parish-aaaaaaaa',
          requester_subject: 'member-aaaaaaaa',
          status: 'SUBMITTED',
          preferred_contact: 'in-app',
          faith_scope: 'CATHOLIC',
          consent_version: 'local-v1',
          need_summary: 'Need a quieter seat when a minister is available.',
          availability_promised: false,
          live_email: false
        };
      },
      async getAccommodation() {
        reads += 1;
        return {
          accommodation_id: 'acc-aaaaaaaa',
          parish_public_id: 'parish-aaaaaaaa',
          requester_subject: 'member-other',
          status: 'SUBMITTED',
          preferred_contact: 'in-app',
          faith_scope: 'CATHOLIC',
          consent_version: 'local-v1',
          need_summary: 'Need a quieter seat when a minister is available.',
          availability_promised: false,
          live_email: false
        };
      }
    }
  });
  shell.setNotes('Need a quieter seat when a minister is available.');
  const created = shell.submitAccommodation();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /availability promise/i);
  assert.equal(reads, 1);
});

test('Parish assistance accommodation reload keeps the request when the requester is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  const shell = createParishAssistanceShell({
    session,
    client: {
      async submitAccommodation() {
        return {
          accommodation_id: 'acc-aaaaaaaa',
          parish_public_id: 'parish-aaaaaaaa',
          requester_subject: 'member-aaaaaaaa',
          status: 'SUBMITTED',
          preferred_contact: 'in-app',
          faith_scope: 'CATHOLIC',
          consent_version: 'local-v1',
          need_summary: 'Need a quieter seat when a minister is available.',
          availability_promised: false,
          live_email: false
        };
      },
      async getAccommodation() {
        return {
          accommodation_id: 'acc-aaaaaaaa',
          parish_public_id: 'parish-aaaaaaaa',
          status: 'SUBMITTED',
          preferred_contact: 'in-app',
          faith_scope: 'CATHOLIC',
          consent_version: 'local-v1',
          need_summary: 'Need a quieter seat when a minister is available.',
          availability_promised: false,
          live_email: false
        };
      }
    }
  });
  shell.setNotes('Need a quieter seat when a minister is available.');
  const done = await shell.submitAccommodation();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Accommodation request submitted/i);
});

test('Parish assistance accommodation reload refuses a different content hash', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async submitAccommodation() {
        return {
          accommodation_id: 'acc-aaaaaaaa',
          parish_public_id: 'parish-aaaaaaaa',
          requester_subject: 'member-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          status: 'SUBMITTED',
          preferred_contact: 'in-app',
          faith_scope: 'CATHOLIC',
          consent_version: 'local-v1',
          need_summary: 'Need a quieter seat when a minister is available.',
          availability_promised: false,
          live_email: false
        };
      },
      async getAccommodation() {
        reads += 1;
        return {
          accommodation_id: 'acc-aaaaaaaa',
          parish_public_id: 'parish-aaaaaaaa',
          requester_subject: 'member-aaaaaaaa',
          content_hash: 'hash-other',
          status: 'SUBMITTED',
          preferred_contact: 'in-app',
          faith_scope: 'CATHOLIC',
          consent_version: 'local-v1',
          need_summary: 'Need a quieter seat when a minister is available.',
          availability_promised: false,
          live_email: false
        };
      }
    }
  });
  shell.setNotes('Need a quieter seat when a minister is available.');
  const created = shell.submitAccommodation();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /availability promise/i);
  assert.equal(reads, 1);
});

test('Parish assistance accommodation reload keeps the request when the content hash is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  const shell = createParishAssistanceShell({
    session,
    client: {
      async submitAccommodation() {
        return {
          accommodation_id: 'acc-aaaaaaaa',
          parish_public_id: 'parish-aaaaaaaa',
          requester_subject: 'member-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          status: 'SUBMITTED',
          preferred_contact: 'in-app',
          faith_scope: 'CATHOLIC',
          consent_version: 'local-v1',
          need_summary: 'Need a quieter seat when a minister is available.',
          availability_promised: false,
          live_email: false
        };
      },
      async getAccommodation() {
        return {
          accommodation_id: 'acc-aaaaaaaa',
          parish_public_id: 'parish-aaaaaaaa',
          requester_subject: 'member-aaaaaaaa',
          status: 'SUBMITTED',
          preferred_contact: 'in-app',
          faith_scope: 'CATHOLIC',
          consent_version: 'local-v1',
          need_summary: 'Need a quieter seat when a minister is available.',
          availability_promised: false,
          live_email: false
        };
      }
    }
  });
  shell.setNotes('Need a quieter seat when a minister is available.');
  const done = await shell.submitAccommodation();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Accommodation request submitted/i);
});

test('Parish assistance accommodation reload refuses a different accommodation', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async submitAccommodation() {
        return {
          accommodation_id: 'acc-aaaaaaaa',
          status: 'SUBMITTED',
          preferred_contact: 'in-app',
          faith_scope: 'CATHOLIC',
          consent_version: 'local-v1',
          need_summary: 'Need a quieter seat when a minister is available.',
          availability_promised: false,
          live_email: false
        };
      },
      async getAccommodation() {
        reads += 1;
        return {
          accommodation_id: 'acc-other',
          status: 'SUBMITTED',
          preferred_contact: 'in-app',
          faith_scope: 'CATHOLIC',
          consent_version: 'local-v1',
          need_summary: 'Need a quieter seat when a minister is available.',
          availability_promised: false,
          live_email: false
        };
      }
    }
  });
  shell.setNotes('Need a quieter seat when a minister is available.');
  const created = shell.submitAccommodation();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /availability promise/i);
  assert.equal(reads, 1);
});

test('Parish assistance accommodation refuses a different need', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async submitAccommodation() {
        return {
          accommodation_id: 'acc-aaaaaaaa',
          status: 'SUBMITTED',
          preferred_contact: 'in-app',
          faith_scope: 'CATHOLIC',
          consent_version: 'local-v1',
          need_summary: 'Sent by email.',
          availability_promised: false,
          live_email: false
        };
      },
      async getAccommodation() {
        reads += 1;
        return {accommodation_id: 'acc-aaaaaaaa', status: 'SUBMITTED', preferred_contact: 'in-app', faith_scope: 'CATHOLIC', consent_version: 'local-v1', availability_promised: false, live_email: false};
      }
    }
  });
  shell.setNotes('Need a quieter seat when a minister is available.');
  const created = shell.submitAccommodation();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /availability promise/i);
  assert.equal(reads, 0);
});

test('Parish assistance accommodation reload refuses a different need', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async submitAccommodation() {
        return {
          accommodation_id: 'acc-aaaaaaaa',
          status: 'SUBMITTED',
          preferred_contact: 'in-app',
          faith_scope: 'CATHOLIC',
          consent_version: 'local-v1',
          need_summary: 'Need a quieter seat when a minister is available.',
          availability_promised: false,
          live_email: false
        };
      },
      async getAccommodation() {
        reads += 1;
        return {
          accommodation_id: 'acc-aaaaaaaa',
          status: 'SUBMITTED',
          preferred_contact: 'in-app',
          faith_scope: 'CATHOLIC',
          consent_version: 'local-v1',
          need_summary: 'Sent by email.',
          availability_promised: false,
          live_email: false
        };
      }
    }
  });
  shell.setNotes('Need a quieter seat when a minister is available.');
  const created = shell.submitAccommodation();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /availability promise/i);
  assert.equal(reads, 1);
});

test('Parish assistance accommodation refuses a different consent version', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async submitAccommodation() {
        return {
          accommodation_id: 'acc-aaaaaaaa',
          status: 'SUBMITTED',
          preferred_contact: 'in-app',
          faith_scope: 'CATHOLIC',
          consent_version: 'consent-v1',
          availability_promised: false,
          live_email: false
        };
      },
      async getAccommodation() {
        reads += 1;
        return {accommodation_id: 'acc-aaaaaaaa', status: 'SUBMITTED', preferred_contact: 'in-app', faith_scope: 'CATHOLIC', consent_version: 'local-v1', availability_promised: false, live_email: false};
      }
    }
  });
  shell.setNotes('Need a quieter seat when a minister is available.');
  const created = shell.submitAccommodation();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /availability promise/i);
  assert.equal(reads, 0);
});

test('Parish assistance accommodation reload refuses a different consent version', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async submitAccommodation() {
        return {
          accommodation_id: 'acc-aaaaaaaa',
          status: 'SUBMITTED',
          preferred_contact: 'in-app',
          faith_scope: 'CATHOLIC',
          consent_version: 'local-v1',
          availability_promised: false,
          live_email: false
        };
      },
      async getAccommodation() {
        reads += 1;
        return {
          accommodation_id: 'acc-aaaaaaaa',
          status: 'SUBMITTED',
          preferred_contact: 'in-app',
          faith_scope: 'CATHOLIC',
          consent_version: 'consent-v1',
          availability_promised: false,
          live_email: false
        };
      }
    }
  });
  shell.setNotes('Need a quieter seat when a minister is available.');
  const created = shell.submitAccommodation();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /availability promise/i);
  assert.equal(reads, 1);
});

test('Parish assistance accommodation refuses a non-Catholic scope', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async submitAccommodation() {
        return {accommodation_id: 'acc-aaaaaaaa', status: 'SUBMITTED', preferred_contact: 'in-app', faith_scope: 'OTHER', availability_promised: false, live_email: false};
      },
      async getAccommodation() {
        reads += 1;
        return {accommodation_id: 'acc-aaaaaaaa', status: 'SUBMITTED', preferred_contact: 'in-app', faith_scope: 'CATHOLIC', availability_promised: false, live_email: false};
      }
    }
  });
  shell.setNotes('Need a quieter seat when a minister is available.');
  const created = shell.submitAccommodation();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /availability promise/i);
  assert.equal(reads, 0);
});

test('Parish assistance accommodation reload refuses a non-Catholic scope', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async submitAccommodation() {
        return {accommodation_id: 'acc-aaaaaaaa', status: 'SUBMITTED', preferred_contact: 'in-app', faith_scope: 'CATHOLIC', availability_promised: false, live_email: false};
      },
      async getAccommodation() {
        reads += 1;
        return {accommodation_id: 'acc-aaaaaaaa', status: 'SUBMITTED', preferred_contact: 'in-app', faith_scope: 'OTHER', availability_promised: false, live_email: false};
      }
    }
  });
  shell.setNotes('Need a quieter seat when a minister is available.');
  const created = shell.submitAccommodation();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /availability promise/i);
  assert.equal(reads, 1);
});

test('Parish assistance accommodation refuses a closed status', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async submitAccommodation() {
        return {accommodation_id: 'acc-aaaaaaaa', status: 'CLOSED', preferred_contact: 'in-app', availability_promised: false, live_email: false};
      },
      async getAccommodation() {
        reads += 1;
        return {accommodation_id: 'acc-aaaaaaaa', status: 'SUBMITTED', preferred_contact: 'in-app', availability_promised: false, live_email: false};
      }
    }
  });
  shell.setNotes('Need a quieter seat when a minister is available.');
  const created = shell.submitAccommodation();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /availability promise/i);
  assert.equal(reads, 0);
});

test('Parish assistance accommodation reload refuses an emailed contact', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async submitAccommodation() {
        return {accommodation_id: 'acc-aaaaaaaa', status: 'SUBMITTED', preferred_contact: 'in-app', availability_promised: false, live_email: false};
      },
      async getAccommodation() {
        reads += 1;
        return {accommodation_id: 'acc-aaaaaaaa', status: 'SUBMITTED', preferred_contact: 'email', availability_promised: false, live_email: false};
      }
    }
  });
  shell.setNotes('Need a quieter seat when a minister is available.');
  const created = shell.submitAccommodation();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /availability promise/i);
  assert.equal(reads, 1);
});

test('Parish assistance notice failure receipt refuses a reloaded created time', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async failNotice() {
        return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-aaaaaaaa', template_code: 'REQUEST_RECEIVED', safe_copy: 'Request received in-app.', channel: 'IN_APP', created_at: 1700000000, delivery_state: 'FAILED', faith_scope: 'CATHOLIC', live_email: false, sensitive_payload: false};
      },
      async getNotice() {
        reads += 1;
        return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-aaaaaaaa', template_code: 'REQUEST_RECEIVED', safe_copy: 'Request received in-app.', channel: 'IN_APP', created_at: 1700000001, delivery_state: 'FAILED', faith_scope: 'CATHOLIC', live_email: false, sensitive_payload: false};
      }
    }
  });
  const failed = shell.markNoticeFailed('delivery-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance notice failure receipt refuses a created time marked zero', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async failNotice() {
        return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-aaaaaaaa', template_code: 'REQUEST_RECEIVED', safe_copy: 'Request received in-app.', channel: 'IN_APP', created_at: 0, delivery_state: 'FAILED', faith_scope: 'CATHOLIC', live_email: false, sensitive_payload: false};
      },
      async getNotice() {
        reads += 1;
        return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-aaaaaaaa', template_code: 'REQUEST_RECEIVED', safe_copy: 'Request received in-app.', channel: 'IN_APP', created_at: 1, delivery_state: 'FAILED', faith_scope: 'CATHOLIC', live_email: false, sensitive_payload: false};
      }
    }
  });
  const done = await shell.markNoticeFailed('delivery-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance notice failure receipt keeps the notice when the created time is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async failNotice() {
        return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-aaaaaaaa', template_code: 'REQUEST_RECEIVED', safe_copy: 'Request received in-app.', channel: 'IN_APP', created_at: 1700000000, delivery_state: 'FAILED', faith_scope: 'CATHOLIC', live_email: false, sensitive_payload: false};
      },
      async getNotice() {
        reads += 1;
        return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-aaaaaaaa', template_code: 'REQUEST_RECEIVED', safe_copy: 'Request received in-app.', channel: 'IN_APP', delivery_state: 'FAILED', faith_scope: 'CATHOLIC', live_email: false, sensitive_payload: false};
      }
    }
  });
  const done = await shell.markNoticeFailed('delivery-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Notice delivery failed/i);
  assert.equal(reads, 1);
});

test('Parish assistance notice failure receipt refuses a reloaded channel', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async failNotice() {
        return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-aaaaaaaa', template_code: 'REQUEST_RECEIVED', safe_copy: 'Request received in-app.', channel: 'IN_APP', delivery_state: 'FAILED', faith_scope: 'CATHOLIC', live_email: false, sensitive_payload: false};
      },
      async getNotice() {
        reads += 1;
        return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-aaaaaaaa', template_code: 'REQUEST_RECEIVED', safe_copy: 'Request received in-app.', channel: 'EMAIL_QUEUED', delivery_state: 'FAILED', faith_scope: 'CATHOLIC', live_email: false, sensitive_payload: false};
      }
    }
  });
  const failed = shell.markNoticeFailed('delivery-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance notice failure receipt keeps the notice when the channel is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async failNotice() {
        return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-aaaaaaaa', template_code: 'REQUEST_RECEIVED', safe_copy: 'Request received in-app.', channel: 'IN_APP', delivery_state: 'FAILED', faith_scope: 'CATHOLIC', live_email: false, sensitive_payload: false};
      },
      async getNotice() {
        reads += 1;
        return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-aaaaaaaa', template_code: 'REQUEST_RECEIVED', safe_copy: 'Request received in-app.', delivery_state: 'FAILED', faith_scope: 'CATHOLIC', live_email: false, sensitive_payload: false};
      }
    }
  });
  const done = await shell.markNoticeFailed('delivery-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Notice delivery failed/i);
  assert.equal(reads, 1);
});

test('Parish assistance notice failure receipt refuses a reloaded safe copy', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async failNotice() {
        return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-aaaaaaaa', template_code: 'REQUEST_RECEIVED', safe_copy: 'Request received in-app.', delivery_state: 'FAILED', channel: 'IN_APP', faith_scope: 'CATHOLIC', live_email: false, sensitive_payload: false};
      },
      async getNotice() {
        reads += 1;
        return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-aaaaaaaa', template_code: 'REQUEST_RECEIVED', safe_copy: 'A different safe copy.', delivery_state: 'FAILED', channel: 'IN_APP', faith_scope: 'CATHOLIC', live_email: false, sensitive_payload: false};
      }
    }
  });
  const failed = shell.markNoticeFailed('delivery-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance notice failure receipt keeps the notice when the safe copy is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async failNotice() {
        return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-aaaaaaaa', template_code: 'REQUEST_RECEIVED', safe_copy: 'Request received in-app.', delivery_state: 'FAILED', channel: 'IN_APP', faith_scope: 'CATHOLIC', live_email: false, sensitive_payload: false};
      },
      async getNotice() {
        reads += 1;
        return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-aaaaaaaa', template_code: 'REQUEST_RECEIVED', delivery_state: 'FAILED', channel: 'IN_APP', faith_scope: 'CATHOLIC', live_email: false, sensitive_payload: false};
      }
    }
  });
  const done = await shell.markNoticeFailed('delivery-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Notice delivery failed/i);
  assert.equal(reads, 1);
});

test('Parish assistance notice failure receipt refuses a reloaded template', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async failNotice() {
        return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-aaaaaaaa', template_code: 'REQUEST_RECEIVED', delivery_state: 'FAILED', channel: 'IN_APP', faith_scope: 'CATHOLIC', live_email: false, sensitive_payload: false};
      },
      async getNotice() {
        reads += 1;
        return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-aaaaaaaa', template_code: 'REQUEST_OTHER', delivery_state: 'FAILED', channel: 'IN_APP', faith_scope: 'CATHOLIC', live_email: false, sensitive_payload: false};
      }
    }
  });
  const failed = shell.markNoticeFailed('delivery-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance notice failure receipt keeps the notice when the template is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async failNotice() {
        return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-aaaaaaaa', template_code: 'REQUEST_RECEIVED', delivery_state: 'FAILED', channel: 'IN_APP', faith_scope: 'CATHOLIC', live_email: false, sensitive_payload: false};
      },
      async getNotice() {
        reads += 1;
        return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-aaaaaaaa', delivery_state: 'FAILED', channel: 'IN_APP', faith_scope: 'CATHOLIC', live_email: false, sensitive_payload: false};
      }
    }
  });
  const done = await shell.markNoticeFailed('delivery-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Notice delivery failed/i);
  assert.equal(reads, 1);
});

test('Parish assistance notice failure receipt refuses a reloaded request', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async failNotice() {
        return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-aaaaaaaa', delivery_state: 'FAILED', channel: 'IN_APP', faith_scope: 'CATHOLIC', live_email: false, sensitive_payload: false};
      },
      async getNotice() {
        reads += 1;
        return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-other', delivery_state: 'FAILED', channel: 'IN_APP', faith_scope: 'CATHOLIC', live_email: false, sensitive_payload: false};
      }
    }
  });
  const failed = shell.markNoticeFailed('delivery-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance notice failure reload keeps the notice when the request is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async failNotice() {
        return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-aaaaaaaa', delivery_state: 'FAILED', channel: 'IN_APP', faith_scope: 'CATHOLIC', live_email: false, sensitive_payload: false};
      },
      async getNotice() {
        reads += 1;
        return {delivery_id: 'delivery-aaaaaaaa', delivery_state: 'FAILED', channel: 'IN_APP', faith_scope: 'CATHOLIC', live_email: false, sensitive_payload: false};
      }
    }
  });
  const done = await shell.markNoticeFailed('delivery-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Notice delivery failed/i);
  assert.equal(reads, 1);
});

test('Parish assistance notice failure refuses a non-Catholic scope', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async failNotice() {
        return {delivery_id: 'delivery-aaaaaaaa', delivery_state: 'FAILED', channel: 'IN_APP', faith_scope: 'OTHER', live_email: false, sensitive_payload: false};
      },
      async getNotice() {
        reads += 1;
        return {delivery_id: 'delivery-aaaaaaaa', delivery_state: 'FAILED', channel: 'IN_APP', faith_scope: 'CATHOLIC', live_email: false, sensitive_payload: false};
      }
    }
  });
  const failed = shell.markNoticeFailed('delivery-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance notice failure reload refuses a non-Catholic scope', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async failNotice() {
        return {delivery_id: 'delivery-aaaaaaaa', delivery_state: 'FAILED', channel: 'IN_APP', faith_scope: 'CATHOLIC', live_email: false, sensitive_payload: false};
      },
      async getNotice() {
        reads += 1;
        return {delivery_id: 'delivery-aaaaaaaa', delivery_state: 'FAILED', channel: 'IN_APP', faith_scope: 'OTHER', live_email: false, sensitive_payload: false};
      }
    }
  });
  const failed = shell.markNoticeFailed('delivery-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance notice failure refuses a moved time', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getNotice() {
        reads += 1;
        return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-aaaaaaaa', template_code: 'REQUEST_RECEIVED', safe_copy: 'Request received in-app.', channel: 'IN_APP', created_at: 1700000000, delivery_state: 'QUEUED', live_email: false, sensitive_payload: false};
      },
      async failNotice() {
        return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-aaaaaaaa', template_code: 'REQUEST_RECEIVED', safe_copy: 'Request received in-app.', channel: 'IN_APP', created_at: 1700000001, delivery_state: 'FAILED', live_email: false, sensitive_payload: false};
      }
    }
  });
  await shell.openNotice('delivery-aaaaaaaa');
  const before = reads;
  const failed = shell.markNoticeFailed('delivery-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, before);
});

test('Parish assistance notice failure reload refuses a moved time', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getNotice() {
        reads += 1;
        if (reads === 1) {
          return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-aaaaaaaa', template_code: 'REQUEST_RECEIVED', safe_copy: 'Request received in-app.', channel: 'IN_APP', created_at: 1700000000, delivery_state: 'QUEUED', live_email: false, sensitive_payload: false};
        }
        return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-aaaaaaaa', template_code: 'REQUEST_RECEIVED', safe_copy: 'Request received in-app.', channel: 'IN_APP', created_at: 1700000001, delivery_state: 'FAILED', live_email: false, sensitive_payload: false};
      },
      async failNotice() {
        return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-aaaaaaaa', template_code: 'REQUEST_RECEIVED', safe_copy: 'Request received in-app.', channel: 'IN_APP', created_at: 1700000000, delivery_state: 'FAILED', live_email: false, sensitive_payload: false};
      }
    }
  });
  await shell.openNotice('delivery-aaaaaaaa');
  const before = reads;
  const failed = shell.markNoticeFailed('delivery-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, before + 1);
});

test('Parish assistance notice failure refuses a different channel', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getNotice() {
        reads += 1;
        return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-aaaaaaaa', template_code: 'REQUEST_RECEIVED', safe_copy: 'Request received in-app.', channel: 'IN_APP', delivery_state: 'QUEUED', live_email: false, sensitive_payload: false};
      },
      async failNotice() {
        return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-aaaaaaaa', template_code: 'REQUEST_RECEIVED', safe_copy: 'Request received in-app.', channel: 'EMAIL_QUEUED', delivery_state: 'FAILED', live_email: false, sensitive_payload: false};
      }
    }
  });
  await shell.openNotice('delivery-aaaaaaaa');
  const before = reads;
  const failed = shell.markNoticeFailed('delivery-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, before);
});

test('Parish assistance notice failure reload refuses a different channel', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getNotice() {
        reads += 1;
        if (reads === 1) {
          return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-aaaaaaaa', template_code: 'REQUEST_RECEIVED', safe_copy: 'Request received in-app.', channel: 'IN_APP', delivery_state: 'QUEUED', live_email: false, sensitive_payload: false};
        }
        return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-aaaaaaaa', template_code: 'REQUEST_RECEIVED', safe_copy: 'Request received in-app.', channel: 'EMAIL_QUEUED', delivery_state: 'FAILED', live_email: false, sensitive_payload: false};
      },
      async failNotice() {
        return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-aaaaaaaa', template_code: 'REQUEST_RECEIVED', safe_copy: 'Request received in-app.', channel: 'IN_APP', delivery_state: 'FAILED', live_email: false, sensitive_payload: false};
      }
    }
  });
  await shell.openNotice('delivery-aaaaaaaa');
  const before = reads;
  const failed = shell.markNoticeFailed('delivery-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, before + 1);
});

test('Parish assistance notice failure refuses a different safe copy', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getNotice() {
        reads += 1;
        return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-aaaaaaaa', template_code: 'REQUEST_RECEIVED', safe_copy: 'Request received in-app.', delivery_state: 'QUEUED', channel: 'IN_APP', live_email: false, sensitive_payload: false};
      },
      async failNotice() {
        return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-aaaaaaaa', template_code: 'REQUEST_RECEIVED', safe_copy: 'Sent by email.', delivery_state: 'FAILED', channel: 'IN_APP', live_email: false, sensitive_payload: false};
      }
    }
  });
  await shell.openNotice('delivery-aaaaaaaa');
  const before = reads;
  const failed = shell.markNoticeFailed('delivery-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, before);
});

test('Parish assistance notice failure reload refuses a different safe copy', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getNotice() {
        reads += 1;
        if (reads === 1) {
          return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-aaaaaaaa', template_code: 'REQUEST_RECEIVED', safe_copy: 'Request received in-app.', delivery_state: 'QUEUED', channel: 'IN_APP', live_email: false, sensitive_payload: false};
        }
        return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-aaaaaaaa', template_code: 'REQUEST_RECEIVED', safe_copy: 'Sent by email.', delivery_state: 'FAILED', channel: 'IN_APP', live_email: false, sensitive_payload: false};
      },
      async failNotice() {
        return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-aaaaaaaa', template_code: 'REQUEST_RECEIVED', safe_copy: 'Request received in-app.', delivery_state: 'FAILED', channel: 'IN_APP', live_email: false, sensitive_payload: false};
      }
    }
  });
  await shell.openNotice('delivery-aaaaaaaa');
  const before = reads;
  const failed = shell.markNoticeFailed('delivery-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, before + 1);
});

test('Parish assistance notice failure refuses a different template', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getNotice() {
        reads += 1;
        return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-aaaaaaaa', template_code: 'REQUEST_RECEIVED', delivery_state: 'QUEUED', channel: 'IN_APP', live_email: false, sensitive_payload: false};
      },
      async failNotice() {
        return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-aaaaaaaa', template_code: 'SENT_BY_EMAIL', delivery_state: 'FAILED', channel: 'IN_APP', live_email: false, sensitive_payload: false};
      }
    }
  });
  await shell.openNotice('delivery-aaaaaaaa');
  const before = reads;
  const failed = shell.markNoticeFailed('delivery-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, before);
});

test('Parish assistance notice failure reload refuses a different template', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getNotice() {
        reads += 1;
        if (reads === 1) {
          return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-aaaaaaaa', template_code: 'REQUEST_RECEIVED', delivery_state: 'QUEUED', channel: 'IN_APP', live_email: false, sensitive_payload: false};
        }
        return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-aaaaaaaa', template_code: 'SENT_BY_EMAIL', delivery_state: 'FAILED', channel: 'IN_APP', live_email: false, sensitive_payload: false};
      },
      async failNotice() {
        return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-aaaaaaaa', template_code: 'REQUEST_RECEIVED', delivery_state: 'FAILED', channel: 'IN_APP', live_email: false, sensitive_payload: false};
      }
    }
  });
  await shell.openNotice('delivery-aaaaaaaa');
  const before = reads;
  const failed = shell.markNoticeFailed('delivery-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, before + 1);
});

test('Parish assistance notice failure refuses a different request', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getNotice() {
        reads += 1;
        return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-aaaaaaaa', delivery_state: 'QUEUED', channel: 'IN_APP', live_email: false, sensitive_payload: false};
      },
      async failNotice() {
        return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-other', delivery_state: 'FAILED', channel: 'IN_APP', live_email: false, sensitive_payload: false};
      }
    }
  });
  await shell.openNotice('delivery-aaaaaaaa');
  const before = reads;
  const failed = shell.markNoticeFailed('delivery-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, before);
});

test('Parish assistance notice failure reload refuses a different request', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getNotice() {
        reads += 1;
        if (reads === 1) {
          return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-aaaaaaaa', delivery_state: 'QUEUED', channel: 'IN_APP', live_email: false, sensitive_payload: false};
        }
        return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-other', delivery_state: 'FAILED', channel: 'IN_APP', live_email: false, sensitive_payload: false};
      },
      async failNotice() {
        return {delivery_id: 'delivery-aaaaaaaa', request_id: 'req-aaaaaaaa', delivery_state: 'FAILED', channel: 'IN_APP', live_email: false, sensitive_payload: false};
      }
    }
  });
  await shell.openNotice('delivery-aaaaaaaa');
  const before = reads;
  const failed = shell.markNoticeFailed('delivery-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, before + 1);
});

test('Parish assistance notice failure refuses a different notice', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async failNotice() {
        return {delivery_id: 'delivery-other', delivery_state: 'FAILED', channel: 'IN_APP', live_email: false, sensitive_payload: false};
      },
      async getNotice() {
        reads += 1;
        return {delivery_id: 'delivery-aaaaaaaa', delivery_state: 'FAILED', channel: 'IN_APP', live_email: false, sensitive_payload: false};
      }
    }
  });
  const failed = shell.markNoticeFailed('delivery-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance notice failure reload refuses a different notice', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async failNotice() {
        return {delivery_id: 'delivery-aaaaaaaa', delivery_state: 'FAILED', channel: 'IN_APP', live_email: false, sensitive_payload: false};
      },
      async getNotice() {
        reads += 1;
        return {delivery_id: 'delivery-other', delivery_state: 'FAILED', channel: 'IN_APP', live_email: false, sensitive_payload: false};
      }
    }
  });
  const failed = shell.markNoticeFailed('delivery-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance notice failure refuses a sent email channel', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async failNotice() {
        return {delivery_id: 'delivery-aaaaaaaa', delivery_state: 'FAILED', channel: 'EMAIL', live_email: false, sensitive_payload: false};
      },
      async getNotice() {
        reads += 1;
        return {delivery_id: 'delivery-aaaaaaaa', delivery_state: 'FAILED', channel: 'IN_APP', live_email: false, sensitive_payload: false};
      }
    }
  });
  const failed = shell.markNoticeFailed('delivery-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance notice failure reload refuses a sent email channel', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async failNotice() {
        return {delivery_id: 'delivery-aaaaaaaa', delivery_state: 'FAILED', channel: 'EMAIL_QUEUED', live_email: false, sensitive_payload: false};
      },
      async getNotice() {
        reads += 1;
        return {delivery_id: 'delivery-aaaaaaaa', delivery_state: 'FAILED', channel: 'EMAIL', live_email: false, sensitive_payload: false};
      }
    }
  });
  const failed = shell.markNoticeFailed('delivery-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance notice failure refuses a notice that stayed queued', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async failNotice() {
        return {delivery_id: 'delivery-aaaaaaaa', delivery_state: 'QUEUED', live_email: false, sensitive_payload: false};
      },
      async getNotice() {
        reads += 1;
        return {delivery_id: 'delivery-aaaaaaaa', delivery_state: 'FAILED', live_email: false, sensitive_payload: false};
      }
    }
  });
  const failed = shell.markNoticeFailed('delivery-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance notice failure reload refuses a notice that stayed queued', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async failNotice() {
        return {delivery_id: 'delivery-aaaaaaaa', delivery_state: 'FAILED', live_email: false, sensitive_payload: false};
      },
      async getNotice() {
        reads += 1;
        return {delivery_id: 'delivery-aaaaaaaa', delivery_state: 'QUEUED', live_email: false, sensitive_payload: false};
      }
    }
  });
  const failed = shell.markNoticeFailed('delivery-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await failed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance triage submit refuses a different need', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async submitTriage() {
        return {
          triage_request_id: 'triage-aaaaaaaa',
          status: 'SUBMITTED',
          safe_contact_preference: 'in-app',
          risk_screen: 'CLEAR',
          faith_scope: 'CATHOLIC',
          need_summary: 'Sent by email.',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      },
      async getTriage() {
        reads += 1;
        return {triage_request_id: 'triage-aaaaaaaa', status: 'SUBMITTED', safe_contact_preference: 'in-app', risk_screen: 'CLEAR', faith_scope: 'CATHOLIC', aid_promised: false, emergency: false, live_email: false};
      }
    }
  });
  shell.setNotes('Need a human coordinator review when a minister is available.');
  const created = shell.submitTriage();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, 0);
});

test('Parish assistance triage submit reload refuses a different need', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async submitTriage() {
        return {
          triage_request_id: 'triage-aaaaaaaa',
          status: 'SUBMITTED',
          safe_contact_preference: 'in-app',
          risk_screen: 'CLEAR',
          faith_scope: 'CATHOLIC',
          need_summary: 'Need a human coordinator review when a minister is available.',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      },
      async getTriage() {
        reads += 1;
        return {
          triage_request_id: 'triage-aaaaaaaa',
          status: 'SUBMITTED',
          safe_contact_preference: 'in-app',
          risk_screen: 'CLEAR',
          faith_scope: 'CATHOLIC',
          need_summary: 'Sent by email.',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      }
    }
  });
  shell.setNotes('Need a human coordinator review when a minister is available.');
  const created = shell.submitTriage();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, 1);
});

test('Parish assistance triage submit reload refuses a different parish', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async submitTriage() {
        return {
          triage_request_id: 'triage-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          status: 'SUBMITTED',
          safe_contact_preference: 'in-app',
          risk_screen: 'CLEAR',
          faith_scope: 'CATHOLIC',
          need_summary: 'Need a human coordinator review when a minister is available.',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      },
      async getTriage() {
        reads += 1;
        return {
          triage_request_id: 'triage-aaaaaaaa',
          parish_id: 'parish-other',
          status: 'SUBMITTED',
          safe_contact_preference: 'in-app',
          risk_screen: 'CLEAR',
          faith_scope: 'CATHOLIC',
          need_summary: 'Need a human coordinator review when a minister is available.',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      }
    }
  });
  shell.setNotes('Need a human coordinator review when a minister is available.');
  const created = shell.submitTriage();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, 1);
});

test('Parish assistance triage submit reload keeps the request when the parish is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  const shell = createParishAssistanceShell({
    session,
    client: {
      async submitTriage() {
        return {
          triage_request_id: 'triage-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          status: 'SUBMITTED',
          safe_contact_preference: 'in-app',
          risk_screen: 'CLEAR',
          faith_scope: 'CATHOLIC',
          need_summary: 'Need a human coordinator review when a minister is available.',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      },
      async getTriage() {
        return {
          triage_request_id: 'triage-aaaaaaaa',
          status: 'SUBMITTED',
          safe_contact_preference: 'in-app',
          risk_screen: 'CLEAR',
          faith_scope: 'CATHOLIC',
          need_summary: 'Need a human coordinator review when a minister is available.',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      }
    }
  });
  shell.setNotes('Need a human coordinator review when a minister is available.');
  const done = await shell.submitTriage();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Triage submitted for a human coordinator/i);
});

test('Parish assistance triage submit reload refuses a different requester', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async submitTriage() {
        return {
          triage_request_id: 'triage-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          requester_subject: 'member-aaaaaaaa',
          status: 'SUBMITTED',
          safe_contact_preference: 'in-app',
          risk_screen: 'CLEAR',
          faith_scope: 'CATHOLIC',
          need_summary: 'Need a human coordinator review when a minister is available.',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      },
      async getTriage() {
        reads += 1;
        return {
          triage_request_id: 'triage-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          requester_subject: 'member-other',
          status: 'SUBMITTED',
          safe_contact_preference: 'in-app',
          risk_screen: 'CLEAR',
          faith_scope: 'CATHOLIC',
          need_summary: 'Need a human coordinator review when a minister is available.',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      }
    }
  });
  shell.setNotes('Need a human coordinator review when a minister is available.');
  const created = shell.submitTriage();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, 1);
});

test('Parish assistance triage submit reload keeps the request when the requester is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  const shell = createParishAssistanceShell({
    session,
    client: {
      async submitTriage() {
        return {
          triage_request_id: 'triage-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          requester_subject: 'member-aaaaaaaa',
          status: 'SUBMITTED',
          safe_contact_preference: 'in-app',
          risk_screen: 'CLEAR',
          faith_scope: 'CATHOLIC',
          need_summary: 'Need a human coordinator review when a minister is available.',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      },
      async getTriage() {
        return {
          triage_request_id: 'triage-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          status: 'SUBMITTED',
          safe_contact_preference: 'in-app',
          risk_screen: 'CLEAR',
          faith_scope: 'CATHOLIC',
          need_summary: 'Need a human coordinator review when a minister is available.',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      }
    }
  });
  shell.setNotes('Need a human coordinator review when a minister is available.');
  const done = await shell.submitTriage();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Triage submitted for a human coordinator/i);
});

test('Parish assistance triage submit reload refuses a different content hash', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async submitTriage() {
        return {
          triage_request_id: 'triage-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          requester_subject: 'member-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          status: 'SUBMITTED',
          safe_contact_preference: 'in-app',
          risk_screen: 'CLEAR',
          faith_scope: 'CATHOLIC',
          need_summary: 'Need a human coordinator review when a minister is available.',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      },
      async getTriage() {
        reads += 1;
        return {
          triage_request_id: 'triage-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          requester_subject: 'member-aaaaaaaa',
          content_hash: 'hash-other',
          status: 'SUBMITTED',
          safe_contact_preference: 'in-app',
          risk_screen: 'CLEAR',
          faith_scope: 'CATHOLIC',
          need_summary: 'Need a human coordinator review when a minister is available.',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      }
    }
  });
  shell.setNotes('Need a human coordinator review when a minister is available.');
  const created = shell.submitTriage();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, 1);
});

test('Parish assistance triage submit reload keeps the request when the content hash is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  const shell = createParishAssistanceShell({
    session,
    client: {
      async submitTriage() {
        return {
          triage_request_id: 'triage-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          requester_subject: 'member-aaaaaaaa',
          content_hash: 'hash-aaaaaaaa',
          status: 'SUBMITTED',
          safe_contact_preference: 'in-app',
          risk_screen: 'CLEAR',
          faith_scope: 'CATHOLIC',
          need_summary: 'Need a human coordinator review when a minister is available.',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      },
      async getTriage() {
        return {
          triage_request_id: 'triage-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          requester_subject: 'member-aaaaaaaa',
          status: 'SUBMITTED',
          safe_contact_preference: 'in-app',
          risk_screen: 'CLEAR',
          faith_scope: 'CATHOLIC',
          need_summary: 'Need a human coordinator review when a minister is available.',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      }
    }
  });
  shell.setNotes('Need a human coordinator review when a minister is available.');
  const done = await shell.submitTriage();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Triage submitted for a human coordinator/i);
});

test('Parish assistance triage submit reload refuses a different request', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async submitTriage() {
        return {
          triage_request_id: 'triage-aaaaaaaa',
          status: 'SUBMITTED',
          safe_contact_preference: 'in-app',
          risk_screen: 'CLEAR',
          faith_scope: 'CATHOLIC',
          need_summary: 'Need a human coordinator review when a minister is available.',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      },
      async getTriage() {
        reads += 1;
        return {
          triage_request_id: 'triage-other',
          status: 'SUBMITTED',
          safe_contact_preference: 'in-app',
          risk_screen: 'CLEAR',
          faith_scope: 'CATHOLIC',
          need_summary: 'Need a human coordinator review when a minister is available.',
          aid_promised: false,
          emergency: false,
          live_email: false
        };
      }
    }
  });
  shell.setNotes('Need a human coordinator review when a minister is available.');
  const created = shell.submitTriage();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, 1);
});

test('Parish assistance triage submit refuses a non-Catholic scope', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async submitTriage() {
        return {triage_request_id: 'triage-aaaaaaaa', status: 'SUBMITTED', safe_contact_preference: 'in-app', risk_screen: 'CLEAR', faith_scope: 'OTHER', aid_promised: false, emergency: false, live_email: false};
      },
      async getTriage() {
        reads += 1;
        return {triage_request_id: 'triage-aaaaaaaa', status: 'SUBMITTED', safe_contact_preference: 'in-app', risk_screen: 'CLEAR', faith_scope: 'CATHOLIC', aid_promised: false, emergency: false, live_email: false};
      }
    }
  });
  shell.setNotes('Need a human coordinator review when a minister is available.');
  const created = shell.submitTriage();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, 0);
});

test('Parish assistance triage reload refuses a non-Catholic scope', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async submitTriage() {
        return {triage_request_id: 'triage-aaaaaaaa', status: 'SUBMITTED', safe_contact_preference: 'in-app', risk_screen: 'CLEAR', faith_scope: 'CATHOLIC', aid_promised: false, emergency: false, live_email: false};
      },
      async getTriage() {
        reads += 1;
        return {triage_request_id: 'triage-aaaaaaaa', status: 'SUBMITTED', safe_contact_preference: 'in-app', risk_screen: 'CLEAR', faith_scope: 'OTHER', aid_promised: false, emergency: false, live_email: false};
      }
    }
  });
  shell.setNotes('Need a human coordinator review when a minister is available.');
  const created = shell.submitTriage();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, 1);
});

test('Parish assistance triage submit refuses an emergency screen', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async submitTriage() {
        return {triage_request_id: 'triage-aaaaaaaa', status: 'SUBMITTED', safe_contact_preference: 'in-app', risk_screen: 'EMERGENCY_PATH', aid_promised: false, emergency: false, live_email: false};
      },
      async getTriage() {
        reads += 1;
        return {triage_request_id: 'triage-aaaaaaaa', status: 'SUBMITTED', safe_contact_preference: 'in-app', risk_screen: 'CLEAR', aid_promised: false, emergency: false, live_email: false};
      }
    }
  });
  shell.setNotes('Need a human coordinator review when a minister is available.');
  const created = shell.submitTriage();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, 0);
});

test('Parish assistance triage reload refuses a triaged status', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async submitTriage() {
        return {triage_request_id: 'triage-aaaaaaaa', status: 'SUBMITTED', safe_contact_preference: 'in-app', risk_screen: 'CLEAR', aid_promised: false, emergency: false, live_email: false};
      },
      async getTriage() {
        reads += 1;
        return {triage_request_id: 'triage-aaaaaaaa', status: 'TRIAGED', safe_contact_preference: 'in-app', risk_screen: 'CLEAR', aid_promised: false, emergency: false, live_email: false};
      }
    }
  });
  shell.setNotes('Need a human coordinator review when a minister is available.');
  const created = shell.submitTriage();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, 1);
});

test('Parish assistance appointment reschedule list refuses a different end', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let proposes = 0;
  let requestReads = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        proposes += 1;
        return {
          appointment_id: proposes === 1 ? 'apt-aaaaaaaa' : 'apt-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: proposes === 1 ? 1900000000 : 1900086400,
          ends_at: proposes === 1 ? 1900003600 : 1900090000,
          version: 1,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        requestReads += 1;
        if (requestReads === 1) {
          return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
        }
        return {
          request_id: 'req-aaaaaaaa',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-bbbbbbbb',
            assignment_id: 'asg-aaaaaaaa',
            starts_at: 1900086400,
            ends_at: 1900090001,
            timezone: 'America/New_York',
            contact_mode: 'IN_PERSON',
            state: 'PROPOSED',
            version: 1
          }]
        };
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', version: 1, live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-bbbbbbbb', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900086400, ends_at: 1900090000, timezone: 'America/New_York', faith_scope: 'CATHOLIC', version: 1, live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const moved = shell.rescheduleAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await moved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(appointmentReads, before);
});

test('Parish assistance appointment reschedule list keeps the proposal when the end is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let proposes = 0;
  let requestReads = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        proposes += 1;
        return {
          appointment_id: proposes === 1 ? 'apt-aaaaaaaa' : 'apt-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: proposes === 1 ? 1900000000 : 1900086400,
          ends_at: proposes === 1 ? 1900003600 : 1900090000,
          version: 1,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        requestReads += 1;
        if (requestReads === 1) {
          return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
        }
        return {
          request_id: 'req-aaaaaaaa',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-bbbbbbbb',
            assignment_id: 'asg-aaaaaaaa',
            starts_at: 1900086400,
            timezone: 'America/New_York',
            contact_mode: 'IN_PERSON',
            state: 'PROPOSED',
            version: 1
          }]
        };
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', version: 1, live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-bbbbbbbb', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900086400, ends_at: 1900090000, timezone: 'America/New_York', faith_scope: 'CATHOLIC', version: 1, live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const done = await shell.rescheduleAppointment();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /rescheduled/i);
  assert.equal(appointmentReads, before + 1);
});

test('Parish assistance appointment reschedule list refuses a different start', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let proposes = 0;
  let requestReads = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        proposes += 1;
        return {
          appointment_id: proposes === 1 ? 'apt-aaaaaaaa' : 'apt-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: proposes === 1 ? 1900000000 : 1900086400,
          ends_at: proposes === 1 ? 1900003600 : 1900090000,
          version: 1,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        requestReads += 1;
        if (requestReads === 1) {
          return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
        }
        return {
          request_id: 'req-aaaaaaaa',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-bbbbbbbb',
            assignment_id: 'asg-aaaaaaaa',
            starts_at: 1900086401,
            ends_at: 1900090000,
            timezone: 'America/New_York',
            contact_mode: 'IN_PERSON',
            state: 'PROPOSED',
            version: 1
          }]
        };
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', version: 1, live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-bbbbbbbb', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900086400, ends_at: 1900090000, timezone: 'America/New_York', faith_scope: 'CATHOLIC', version: 1, live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const moved = shell.rescheduleAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await moved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(appointmentReads, before);
});

test('Parish assistance appointment reschedule list keeps the proposal when the start is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let proposes = 0;
  let requestReads = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        proposes += 1;
        return {
          appointment_id: proposes === 1 ? 'apt-aaaaaaaa' : 'apt-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: proposes === 1 ? 1900000000 : 1900086400,
          ends_at: proposes === 1 ? 1900003600 : 1900090000,
          version: 1,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        requestReads += 1;
        if (requestReads === 1) {
          return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
        }
        return {
          request_id: 'req-aaaaaaaa',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-bbbbbbbb',
            assignment_id: 'asg-aaaaaaaa',
            ends_at: 1900090000,
            timezone: 'America/New_York',
            contact_mode: 'IN_PERSON',
            state: 'PROPOSED',
            version: 1
          }]
        };
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', version: 1, live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-bbbbbbbb', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900086400, ends_at: 1900090000, timezone: 'America/New_York', faith_scope: 'CATHOLIC', version: 1, live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const done = await shell.rescheduleAppointment();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /rescheduled/i);
  assert.equal(appointmentReads, before + 1);
});

test('Parish assistance appointment reschedule list refuses a different assignment', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let proposes = 0;
  let requestReads = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        proposes += 1;
        return {
          appointment_id: proposes === 1 ? 'apt-aaaaaaaa' : 'apt-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: proposes === 1 ? 1900000000 : 1900086400,
          ends_at: proposes === 1 ? 1900003600 : 1900090000,
          version: 1,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        requestReads += 1;
        if (requestReads === 1) {
          return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
        }
        return {
          request_id: 'req-aaaaaaaa',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-bbbbbbbb',
            assignment_id: 'asg-other',
            starts_at: 1900086400,
            ends_at: 1900090000,
            timezone: 'America/New_York',
            contact_mode: 'IN_PERSON',
            state: 'PROPOSED',
            version: 1
          }]
        };
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', version: 1, live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-bbbbbbbb', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900086400, ends_at: 1900090000, timezone: 'America/New_York', faith_scope: 'CATHOLIC', version: 1, live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const moved = shell.rescheduleAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await moved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(appointmentReads, before);
});

test('Parish assistance appointment reschedule list keeps the proposal when the assignment is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let proposes = 0;
  let requestReads = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        proposes += 1;
        return {
          appointment_id: proposes === 1 ? 'apt-aaaaaaaa' : 'apt-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: proposes === 1 ? 1900000000 : 1900086400,
          ends_at: proposes === 1 ? 1900003600 : 1900090000,
          version: 1,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        requestReads += 1;
        if (requestReads === 1) {
          return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
        }
        return {
          request_id: 'req-aaaaaaaa',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-bbbbbbbb',
            starts_at: 1900086400,
            ends_at: 1900090000,
            timezone: 'America/New_York',
            contact_mode: 'IN_PERSON',
            state: 'PROPOSED',
            version: 1
          }]
        };
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', version: 1, live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-bbbbbbbb', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900086400, ends_at: 1900090000, timezone: 'America/New_York', faith_scope: 'CATHOLIC', version: 1, live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const done = await shell.rescheduleAppointment();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /rescheduled/i);
  assert.equal(appointmentReads, before + 1);
});

test('Parish assistance appointment reschedule list refuses a different version', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let proposes = 0;
  let requestReads = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        proposes += 1;
        return {
          appointment_id: proposes === 1 ? 'apt-aaaaaaaa' : 'apt-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: proposes === 1 ? 1900000000 : 1900086400,
          ends_at: proposes === 1 ? 1900003600 : 1900090000,
          version: proposes === 1 ? 1 : 1,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        requestReads += 1;
        if (requestReads === 1) {
          return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
        }
        return {
          request_id: 'req-aaaaaaaa',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-bbbbbbbb',
            assignment_id: 'asg-aaaaaaaa',
            starts_at: 1900086400,
            ends_at: 1900090000,
            timezone: 'America/New_York',
            contact_mode: 'IN_PERSON',
            state: 'PROPOSED',
            version: 2
          }]
        };
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', version: 1, live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-bbbbbbbb', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900086400, ends_at: 1900090000, timezone: 'America/New_York', faith_scope: 'CATHOLIC', version: 1, live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const moved = shell.rescheduleAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await moved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(appointmentReads, before);
});

test('Parish assistance appointment reschedule list keeps the proposal when the version is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let proposes = 0;
  let requestReads = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        proposes += 1;
        return {
          appointment_id: proposes === 1 ? 'apt-aaaaaaaa' : 'apt-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: proposes === 1 ? 1900000000 : 1900086400,
          ends_at: proposes === 1 ? 1900003600 : 1900090000,
          version: 1,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        requestReads += 1;
        if (requestReads === 1) {
          return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
        }
        return {
          request_id: 'req-aaaaaaaa',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-bbbbbbbb',
            assignment_id: 'asg-aaaaaaaa',
            starts_at: 1900086400,
            ends_at: 1900090000,
            timezone: 'America/New_York',
            contact_mode: 'IN_PERSON',
            state: 'PROPOSED'
          }]
        };
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', version: 1, live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-bbbbbbbb', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900086400, ends_at: 1900090000, timezone: 'America/New_York', faith_scope: 'CATHOLIC', version: 1, live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const done = await shell.rescheduleAppointment();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /rescheduled/i);
  assert.equal(appointmentReads, before + 1);
});

test('Parish assistance appointment reschedule list refuses a different state', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let proposes = 0;
  let requestReads = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        proposes += 1;
        return {
          appointment_id: proposes === 1 ? 'apt-aaaaaaaa' : 'apt-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: proposes === 1 ? 1900000000 : 1900086400,
          ends_at: proposes === 1 ? 1900003600 : 1900090000,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        requestReads += 1;
        if (requestReads === 1) {
          return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
        }
        return {
          request_id: 'req-aaaaaaaa',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-bbbbbbbb',
            assignment_id: 'asg-aaaaaaaa',
            starts_at: 1900086400,
            ends_at: 1900090000,
            timezone: 'America/New_York',
            contact_mode: 'IN_PERSON',
            state: 'CONFIRMED'
          }]
        };
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-bbbbbbbb', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900086400, ends_at: 1900090000, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const moved = shell.rescheduleAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await moved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(appointmentReads, before);
});

test('Parish assistance appointment reschedule list keeps the proposal when the state is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let proposes = 0;
  let requestReads = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        proposes += 1;
        return {
          appointment_id: proposes === 1 ? 'apt-aaaaaaaa' : 'apt-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: proposes === 1 ? 1900000000 : 1900086400,
          ends_at: proposes === 1 ? 1900003600 : 1900090000,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        requestReads += 1;
        if (requestReads === 1) {
          return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
        }
        return {
          request_id: 'req-aaaaaaaa',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-bbbbbbbb',
            assignment_id: 'asg-aaaaaaaa',
            starts_at: 1900086400,
            ends_at: 1900090000,
            timezone: 'America/New_York',
            contact_mode: 'IN_PERSON'
          }]
        };
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-bbbbbbbb', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900086400, ends_at: 1900090000, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const done = await shell.rescheduleAppointment();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /rescheduled/i);
  assert.equal(appointmentReads, before + 1);
});

test('Parish assistance appointment reschedule list refuses a different contact mode', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let proposes = 0;
  let requestReads = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        proposes += 1;
        return {
          appointment_id: proposes === 1 ? 'apt-aaaaaaaa' : 'apt-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: proposes === 1 ? 1900000000 : 1900086400,
          ends_at: proposes === 1 ? 1900003600 : 1900090000,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        requestReads += 1;
        if (requestReads === 1) {
          return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
        }
        return {
          request_id: 'req-aaaaaaaa',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-bbbbbbbb',
            assignment_id: 'asg-aaaaaaaa',
            starts_at: 1900086400,
            ends_at: 1900090000,
            timezone: 'America/New_York',
            contact_mode: 'PHONE',
            state: 'PROPOSED'
          }]
        };
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-bbbbbbbb', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900086400, ends_at: 1900090000, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const moved = shell.rescheduleAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await moved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(appointmentReads, before);
});

test('Parish assistance appointment reschedule list keeps the proposal when the contact mode is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let proposes = 0;
  let requestReads = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        proposes += 1;
        return {
          appointment_id: proposes === 1 ? 'apt-aaaaaaaa' : 'apt-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: proposes === 1 ? 1900000000 : 1900086400,
          ends_at: proposes === 1 ? 1900003600 : 1900090000,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        requestReads += 1;
        if (requestReads === 1) {
          return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
        }
        return {
          request_id: 'req-aaaaaaaa',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-bbbbbbbb',
            assignment_id: 'asg-aaaaaaaa',
            starts_at: 1900086400,
            ends_at: 1900090000,
            timezone: 'America/New_York',
            state: 'PROPOSED'
          }]
        };
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-bbbbbbbb', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900086400, ends_at: 1900090000, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const done = await shell.rescheduleAppointment();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /rescheduled/i);
  assert.equal(appointmentReads, before + 1);
});

test('Parish assistance appointment reschedule list refuses a different timezone', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let proposes = 0;
  let requestReads = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        proposes += 1;
        return {
          appointment_id: proposes === 1 ? 'apt-aaaaaaaa' : 'apt-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: proposes === 1 ? 1900000000 : 1900086400,
          ends_at: proposes === 1 ? 1900003600 : 1900090000,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        requestReads += 1;
        if (requestReads === 1) {
          return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
        }
        return {
          request_id: 'req-aaaaaaaa',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-bbbbbbbb',
            assignment_id: 'asg-aaaaaaaa',
            starts_at: 1900086400,
            ends_at: 1900090000,
            timezone: 'UTC',
            contact_mode: 'IN_PERSON',
            state: 'PROPOSED'
          }]
        };
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-bbbbbbbb', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900086400, ends_at: 1900090000, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const moved = shell.rescheduleAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await moved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(appointmentReads, before);
});

test('Parish assistance appointment reschedule list keeps the proposal when the timezone is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let proposes = 0;
  let requestReads = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        proposes += 1;
        return {
          appointment_id: proposes === 1 ? 'apt-aaaaaaaa' : 'apt-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: proposes === 1 ? 1900000000 : 1900086400,
          ends_at: proposes === 1 ? 1900003600 : 1900090000,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        requestReads += 1;
        if (requestReads === 1) {
          return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
        }
        return {
          request_id: 'req-aaaaaaaa',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-bbbbbbbb',
            assignment_id: 'asg-aaaaaaaa',
            starts_at: 1900086400,
            ends_at: 1900090000,
            contact_mode: 'IN_PERSON',
            state: 'PROPOSED'
          }]
        };
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-bbbbbbbb', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900086400, ends_at: 1900090000, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const done = await shell.rescheduleAppointment();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /rescheduled/i);
  assert.equal(appointmentReads, before + 1);
});

test('Parish assistance appointment reschedule refuses a moved end', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let proposes = 0;
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        proposes += 1;
        if (proposes === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-bbbbbbbb', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900086400, ends_at: 1900086400, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        reads += 1;
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = reads;
  const moved = shell.rescheduleAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await moved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, before);
});

test('Parish assistance appointment reschedule reload refuses a different appointment', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let proposes = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        proposes += 1;
        return {
          appointment_id: proposes === 1 ? 'apt-aaaaaaaa' : 'apt-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: proposes === 1 ? 1900000000 : 1900086400,
          ends_at: proposes === 1 ? 1900003600 : 1900090000,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-other', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900086400, ends_at: 1900090000, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const moved = shell.rescheduleAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await moved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(appointmentReads, before + 1);
});

test('Parish assistance appointment reschedule reload refuses a moved end', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let proposes = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        proposes += 1;
        return {appointment_id: proposes === 1 ? 'apt-aaaaaaaa' : 'apt-bbbbbbbb', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: proposes === 1 ? 1900000000 : 1900086400, ends_at: proposes === 1 ? 1900003600 : 1900090000, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-bbbbbbbb', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900086400, ends_at: 1900086400, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const moved = shell.rescheduleAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await moved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(appointmentReads, before + 1);
});

test('Parish assistance appointment reschedule refuses a moved start', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let proposes = 0;
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        proposes += 1;
        if (proposes === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-bbbbbbbb', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900090000, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        reads += 1;
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = reads;
  const moved = shell.rescheduleAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await moved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, before);
});

test('Parish assistance appointment reschedule reload refuses a moved start', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let proposes = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        proposes += 1;
        return {appointment_id: proposes === 1 ? 'apt-aaaaaaaa' : 'apt-bbbbbbbb', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: proposes === 1 ? 1900000000 : 1900086400, ends_at: proposes === 1 ? 1900003600 : 1900090000, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-bbbbbbbb', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900090000, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const moved = shell.rescheduleAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await moved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(appointmentReads, before + 1);
});

test('Parish assistance appointment reschedule refuses a different assignment', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let proposes = 0;
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        proposes += 1;
        if (proposes === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-bbbbbbbb', request_id: 'req-aaaaaaaa', assignment_id: 'other-asg', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900086400, ends_at: 1900090000, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        reads += 1;
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = reads;
  const moved = shell.rescheduleAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await moved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, before);
});

test('Parish assistance appointment reschedule reload refuses a different assignment', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let proposes = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        proposes += 1;
        return {appointment_id: proposes === 1 ? 'apt-aaaaaaaa' : 'apt-bbbbbbbb', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: proposes === 1 ? 1900000000 : 1900086400, ends_at: proposes === 1 ? 1900003600 : 1900090000, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-bbbbbbbb', request_id: 'req-aaaaaaaa', assignment_id: 'other-asg', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900086400, ends_at: 1900090000, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const moved = shell.rescheduleAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await moved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(appointmentReads, before + 1);
});

test('Parish assistance appointment reschedule reload refuses a different request record', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let requestReads = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {
          appointment_id: requestReads === 0 ? 'apt-aaaaaaaa' : 'apt-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          timezone: 'America/New_York',
          contact_mode: 'IN_PERSON',
          starts_at: requestReads === 0 ? 1900000000 : 1900086400,
          ends_at: requestReads === 0 ? 1900003600 : 1900090000,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async getRequest() {
        requestReads += 1;
        return {
          request_id: requestReads === 1 ? 'req-aaaaaaaa' : 'other-req',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: []
        };
      },
      async getAppointment() {
        appointmentReads += 1;
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const moved = shell.rescheduleAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await moved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(requestReads, 2);
  assert.equal(appointmentReads, before);
});

test('Parish assistance appointment reschedule refuses a different request', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let proposes = 0;
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        proposes += 1;
        if (proposes === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-bbbbbbbb', request_id: 'other-req', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900086400, ends_at: 1900090000, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        reads += 1;
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = reads;
  const moved = shell.rescheduleAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await moved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, before);
});

test('Parish assistance appointment reschedule reload refuses a different version', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let proposes = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        proposes += 1;
        if (proposes === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-bbbbbbbb', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', version: 2, faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900086400, ends_at: 1900090000, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-bbbbbbbb', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', version: 3, starts_at: 1900086400, ends_at: 1900090000, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const moved = shell.rescheduleAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await moved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(appointmentReads, before + 1);
});

test('Parish assistance appointment reschedule reload refuses a version marked zero', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let proposes = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        proposes += 1;
        if (proposes === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-bbbbbbbb', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', version: 0, faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900086400, ends_at: 1900090000, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-bbbbbbbb', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', version: 1, starts_at: 1900086400, ends_at: 1900090000, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const done = await shell.rescheduleAppointment();
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(appointmentReads, before + 1);
});

test('Parish assistance appointment reschedule reload keeps the appointment when the version is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let proposes = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        proposes += 1;
        if (proposes === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-bbbbbbbb', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', version: 2, faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900086400, ends_at: 1900090000, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-bbbbbbbb', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900086400, ends_at: 1900090000, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const done = await shell.rescheduleAppointment();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /rescheduled as PROPOSED/i);
});

test('Parish assistance appointment reschedule reload refuses a different request', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let proposes = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        proposes += 1;
        return {appointment_id: proposes === 1 ? 'apt-aaaaaaaa' : 'apt-bbbbbbbb', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: proposes === 1 ? 1900000000 : 1900086400, ends_at: proposes === 1 ? 1900003600 : 1900090000, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-bbbbbbbb', request_id: 'other-req', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900086400, ends_at: 1900090000, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const moved = shell.rescheduleAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await moved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(appointmentReads, before + 1);
});

test('Parish assistance appointment cancel list refuses a different end', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let requestReads = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        requestReads += 1;
        if (requestReads === 1) {
          return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
        }
        return {
          request_id: 'req-aaaaaaaa',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-aaaaaaaa',
            assignment_id: 'asg-aaaaaaaa',
            starts_at: 1900000000,
            ends_at: 1900003601,
            timezone: 'America/New_York',
            contact_mode: 'IN_PERSON',
            state: 'CANCELLED',
            version: 2
          }]
        };
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900003600, contact_mode: 'IN_PERSON', state: 'CANCELLED', version: 2, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async cancelAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900003600, contact_mode: 'IN_PERSON', state: 'CANCELLED', version: 2, faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const cancelled = shell.cancelAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(appointmentReads, before);
});

test('Parish assistance appointment cancel list refuses an end marked zero', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let requestReads = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 0, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        requestReads += 1;
        if (requestReads === 1) {
          return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
        }
        return {
          request_id: 'req-aaaaaaaa',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-aaaaaaaa',
            assignment_id: 'asg-aaaaaaaa',
            starts_at: 1900000000,
            ends_at: 1,
            timezone: 'America/New_York',
            contact_mode: 'IN_PERSON',
            state: 'CANCELLED',
            version: 2
          }]
        };
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 0, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 0, contact_mode: 'IN_PERSON', state: 'CANCELLED', version: 2, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async cancelAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 0, contact_mode: 'IN_PERSON', state: 'CANCELLED', version: 2, faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON', 1900000000, 0);
  const before = appointmentReads;
  const done = await shell.cancelAppointment();
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(appointmentReads, before);
});

test('Parish assistance appointment cancel list keeps the appointment when the end is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let requestReads = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        requestReads += 1;
        if (requestReads === 1) {
          return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
        }
        return {
          request_id: 'req-aaaaaaaa',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-aaaaaaaa',
            assignment_id: 'asg-aaaaaaaa',
            starts_at: 1900000000,
            timezone: 'America/New_York',
            contact_mode: 'IN_PERSON',
            state: 'CANCELLED',
            version: 2
          }]
        };
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900003600, contact_mode: 'IN_PERSON', state: 'CANCELLED', version: 2, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async cancelAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900003600, contact_mode: 'IN_PERSON', state: 'CANCELLED', version: 2, faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const done = await shell.cancelAppointment();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /IN_PERSON appointment is CANCELLED/i);
  assert.equal(appointmentReads, before + 1);
});

test('Parish assistance appointment cancel list refuses a different start', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let requestReads = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        requestReads += 1;
        if (requestReads === 1) {
          return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
        }
        return {
          request_id: 'req-aaaaaaaa',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-aaaaaaaa',
            assignment_id: 'asg-aaaaaaaa',
            starts_at: 1900000001,
            ends_at: 1900003600,
            timezone: 'America/New_York',
            contact_mode: 'IN_PERSON',
            state: 'CANCELLED',
            version: 2
          }]
        };
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900003600, contact_mode: 'IN_PERSON', state: 'CANCELLED', version: 2, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async cancelAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900003600, contact_mode: 'IN_PERSON', state: 'CANCELLED', version: 2, faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const cancelled = shell.cancelAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(appointmentReads, before);
});

test('Parish assistance appointment cancel list refuses a start marked zero', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let requestReads = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 0, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        requestReads += 1;
        if (requestReads === 1) {
          return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
        }
        return {
          request_id: 'req-aaaaaaaa',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-aaaaaaaa',
            assignment_id: 'asg-aaaaaaaa',
            starts_at: 1,
            ends_at: 1900003600,
            timezone: 'America/New_York',
            contact_mode: 'IN_PERSON',
            state: 'CANCELLED',
            version: 2
          }]
        };
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 0, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 0, ends_at: 1900003600, contact_mode: 'IN_PERSON', state: 'CANCELLED', version: 2, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async cancelAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 0, ends_at: 1900003600, contact_mode: 'IN_PERSON', state: 'CANCELLED', version: 2, faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON', 0, 1900003600);
  const before = appointmentReads;
  const done = await shell.cancelAppointment();
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(appointmentReads, before);
});

test('Parish assistance appointment cancel list keeps the appointment when the start is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let requestReads = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        requestReads += 1;
        if (requestReads === 1) {
          return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
        }
        return {
          request_id: 'req-aaaaaaaa',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-aaaaaaaa',
            assignment_id: 'asg-aaaaaaaa',
            ends_at: 1900003600,
            timezone: 'America/New_York',
            contact_mode: 'IN_PERSON',
            state: 'CANCELLED',
            version: 2
          }]
        };
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900003600, contact_mode: 'IN_PERSON', state: 'CANCELLED', version: 2, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async cancelAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900003600, contact_mode: 'IN_PERSON', state: 'CANCELLED', version: 2, faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const done = await shell.cancelAppointment();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /IN_PERSON appointment is CANCELLED/i);
  assert.equal(appointmentReads, before + 1);
});

test('Parish assistance appointment cancel list refuses a different contact mode', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let requestReads = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        requestReads += 1;
        if (requestReads === 1) {
          return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
        }
        return {
          request_id: 'req-aaaaaaaa',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-aaaaaaaa',
            assignment_id: 'asg-aaaaaaaa',
            starts_at: 1900000000,
            ends_at: 1900003600,
            timezone: 'America/New_York',
            contact_mode: 'PHONE',
            state: 'CANCELLED',
            version: 2
          }]
        };
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900003600, contact_mode: 'IN_PERSON', state: 'CANCELLED', version: 2, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async cancelAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900003600, contact_mode: 'IN_PERSON', state: 'CANCELLED', version: 2, faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const cancelled = shell.cancelAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(appointmentReads, before);
});

test('Parish assistance appointment cancel list keeps the appointment when the contact mode is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let requestReads = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        requestReads += 1;
        if (requestReads === 1) {
          return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
        }
        return {
          request_id: 'req-aaaaaaaa',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-aaaaaaaa',
            assignment_id: 'asg-aaaaaaaa',
            starts_at: 1900000000,
            ends_at: 1900003600,
            timezone: 'America/New_York',
            state: 'CANCELLED',
            version: 2
          }]
        };
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900003600, contact_mode: 'IN_PERSON', state: 'CANCELLED', version: 2, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async cancelAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900003600, contact_mode: 'IN_PERSON', state: 'CANCELLED', version: 2, faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const done = await shell.cancelAppointment();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /IN_PERSON appointment is CANCELLED/i);
  assert.equal(appointmentReads, before + 1);
});

test('Parish assistance appointment cancel list refuses a different timezone', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let requestReads = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        requestReads += 1;
        if (requestReads === 1) {
          return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
        }
        return {
          request_id: 'req-aaaaaaaa',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-aaaaaaaa',
            assignment_id: 'asg-aaaaaaaa',
            starts_at: 1900000000,
            ends_at: 1900003600,
            timezone: 'Europe/Rome',
            contact_mode: 'IN_PERSON',
            state: 'CANCELLED',
            version: 2
          }]
        };
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900003600, contact_mode: 'IN_PERSON', state: 'CANCELLED', version: 2, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async cancelAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900003600, contact_mode: 'IN_PERSON', state: 'CANCELLED', version: 2, faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const cancelled = shell.cancelAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(appointmentReads, before);
});

test('Parish assistance appointment cancel list keeps the appointment when the timezone is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let requestReads = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        requestReads += 1;
        if (requestReads === 1) {
          return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
        }
        return {
          request_id: 'req-aaaaaaaa',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-aaaaaaaa',
            assignment_id: 'asg-aaaaaaaa',
            starts_at: 1900000000,
            ends_at: 1900003600,
            contact_mode: 'IN_PERSON',
            state: 'CANCELLED',
            version: 2
          }]
        };
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900003600, contact_mode: 'IN_PERSON', state: 'CANCELLED', version: 2, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async cancelAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900003600, contact_mode: 'IN_PERSON', state: 'CANCELLED', version: 2, faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const done = await shell.cancelAppointment();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /IN_PERSON appointment is CANCELLED/i);
  assert.equal(appointmentReads, before + 1);
});

test('Parish assistance appointment cancel list refuses a different version', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let requestReads = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        requestReads += 1;
        if (requestReads === 1) {
          return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
        }
        return {
          request_id: 'req-aaaaaaaa',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-aaaaaaaa',
            assignment_id: 'asg-aaaaaaaa',
            starts_at: 1900000000,
            ends_at: 1900003600,
            timezone: 'America/New_York',
            contact_mode: 'IN_PERSON',
            state: 'CANCELLED',
            version: 9
          }]
        };
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900003600, contact_mode: 'IN_PERSON', state: 'CANCELLED', version: 2, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async cancelAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900003600, contact_mode: 'IN_PERSON', state: 'CANCELLED', version: 2, faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const cancelled = shell.cancelAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(appointmentReads, before);
});

test('Parish assistance appointment cancel list refuses a version marked zero', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let requestReads = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        requestReads += 1;
        if (requestReads === 1) {
          return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
        }
        return {
          request_id: 'req-aaaaaaaa',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-aaaaaaaa',
            assignment_id: 'asg-aaaaaaaa',
            starts_at: 1900000000,
            ends_at: 1900003600,
            timezone: 'America/New_York',
            contact_mode: 'IN_PERSON',
            state: 'CANCELLED',
            version: 1
          }]
        };
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900003600, contact_mode: 'IN_PERSON', state: 'CANCELLED', version: 0, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async cancelAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900003600, contact_mode: 'IN_PERSON', state: 'CANCELLED', version: 0, faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const done = await shell.cancelAppointment();
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(appointmentReads, before);
});

test('Parish assistance appointment cancel list keeps the appointment when the version is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let requestReads = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        requestReads += 1;
        if (requestReads === 1) {
          return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
        }
        return {
          request_id: 'req-aaaaaaaa',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-aaaaaaaa',
            assignment_id: 'asg-aaaaaaaa',
            starts_at: 1900000000,
            ends_at: 1900003600,
            timezone: 'America/New_York',
            contact_mode: 'IN_PERSON',
            state: 'CANCELLED'
          }]
        };
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900003600, contact_mode: 'IN_PERSON', state: 'CANCELLED', version: 2, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async cancelAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900003600, contact_mode: 'IN_PERSON', state: 'CANCELLED', version: 2, faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const done = await shell.cancelAppointment();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /IN_PERSON appointment is CANCELLED/i);
  assert.equal(appointmentReads, before + 1);
});

test('Parish assistance appointment cancel list refuses a different state', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let requestReads = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        requestReads += 1;
        if (requestReads === 1) {
          return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
        }
        return {
          request_id: 'req-aaaaaaaa',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-aaaaaaaa',
            assignment_id: 'asg-aaaaaaaa',
            starts_at: 1900000000,
            ends_at: 1900003600,
            timezone: 'America/New_York',
            contact_mode: 'IN_PERSON',
            state: 'CONFIRMED',
            version: 2
          }]
        };
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900003600, contact_mode: 'IN_PERSON', state: 'CANCELLED', version: 2, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async cancelAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900003600, contact_mode: 'IN_PERSON', state: 'CANCELLED', version: 2, faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const cancelled = shell.cancelAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(appointmentReads, before);
});

test('Parish assistance appointment cancel list keeps the appointment when the state is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let requestReads = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        requestReads += 1;
        if (requestReads === 1) {
          return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
        }
        return {
          request_id: 'req-aaaaaaaa',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-aaaaaaaa',
            assignment_id: 'asg-aaaaaaaa',
            starts_at: 1900000000,
            ends_at: 1900003600,
            timezone: 'America/New_York',
            contact_mode: 'IN_PERSON',
            version: 2
          }]
        };
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900003600, contact_mode: 'IN_PERSON', state: 'CANCELLED', version: 2, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async cancelAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900003600, contact_mode: 'IN_PERSON', state: 'CANCELLED', version: 2, faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const done = await shell.cancelAppointment();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /IN_PERSON appointment is CANCELLED/i);
  assert.equal(appointmentReads, before + 1);
});

test('Parish assistance appointment cancel list refuses a different assignment', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let requestReads = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        requestReads += 1;
        if (requestReads === 1) {
          return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
        }
        return {
          request_id: 'req-aaaaaaaa',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-aaaaaaaa',
            assignment_id: 'asg-other',
            starts_at: 1900000000,
            ends_at: 1900003600,
            timezone: 'America/New_York',
            contact_mode: 'IN_PERSON',
            state: 'CANCELLED',
            version: 2
          }]
        };
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900003600, contact_mode: 'IN_PERSON', state: 'CANCELLED', version: 2, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async cancelAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900003600, contact_mode: 'IN_PERSON', state: 'CANCELLED', version: 2, faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const cancelled = shell.cancelAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(appointmentReads, before);
});

test('Parish assistance appointment cancel list keeps the appointment when the assignment is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let requestReads = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        requestReads += 1;
        if (requestReads === 1) {
          return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
        }
        return {
          request_id: 'req-aaaaaaaa',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          appointments: [{
            appointment_id: 'apt-aaaaaaaa',
            starts_at: 1900000000,
            ends_at: 1900003600,
            timezone: 'America/New_York',
            contact_mode: 'IN_PERSON',
            state: 'CANCELLED',
            version: 2
          }]
        };
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900003600, contact_mode: 'IN_PERSON', state: 'CANCELLED', version: 2, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async cancelAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900003600, contact_mode: 'IN_PERSON', state: 'CANCELLED', version: 2, faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const done = await shell.cancelAppointment();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /IN_PERSON appointment is CANCELLED/i);
  assert.equal(appointmentReads, before + 1);
});

test('Parish assistance appointment cancel reload refuses a different version', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900003600, contact_mode: 'IN_PERSON', state: 'CANCELLED', version: 3, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async cancelAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900003600, contact_mode: 'IN_PERSON', state: 'CANCELLED', version: 2, faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const cancelled = shell.cancelAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(appointmentReads, before + 1);
});

test('Parish assistance appointment cancel reload refuses a version marked zero', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900003600, contact_mode: 'IN_PERSON', state: 'CANCELLED', version: 1, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async cancelAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900003600, contact_mode: 'IN_PERSON', state: 'CANCELLED', version: 0, faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const done = await shell.cancelAppointment();
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(appointmentReads, before + 1);
});

test('Parish assistance appointment cancel reload keeps the appointment when the version is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900003600, contact_mode: 'IN_PERSON', state: 'CANCELLED', timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async cancelAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900003600, contact_mode: 'IN_PERSON', state: 'CANCELLED', version: 2, faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const done = await shell.cancelAppointment();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /IN_PERSON appointment is CANCELLED/i);
});

test('Parish assistance appointment cancel refuses a different contact mode', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let requestReads = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        requestReads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        appointmentReads += 1;
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async cancelAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900003600, contact_mode: 'PHONE', state: 'CANCELLED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const requestsBefore = requestReads;
  const appointmentsBefore = appointmentReads;
  const cancelled = shell.cancelAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(requestReads, requestsBefore);
  assert.equal(appointmentReads, appointmentsBefore);
});

test('Parish assistance appointment cancel reload refuses a receipt contact mode', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: [], appointments: []};
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'PHONE', state: 'CANCELLED', timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async cancelAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'CANCELLED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const cancelled = shell.cancelAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(appointmentReads, before + 1);
});

test('Parish assistance appointment cancel reload keeps the appointment when the receipt contact mode is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: [], appointments: []};
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'CANCELLED', timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async cancelAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'CANCELLED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const cancelled = shell.cancelAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'success');
  assert.match(done.status, /IN_PERSON appointment is CANCELLED/i);
  assert.equal(appointmentReads, before + 1);
});

test('Parish assistance appointment cancel reload refuses a different contact mode', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900003600, contact_mode: 'PHONE', state: 'CANCELLED', timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async cancelAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900003600, contact_mode: 'IN_PERSON', state: 'CANCELLED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const cancelled = shell.cancelAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(appointmentReads, before + 1);
});

test('Parish assistance appointment cancel refuses a moved end', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let requestReads = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        requestReads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        appointmentReads += 1;
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async cancelAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900086400, state: 'CANCELLED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const requestsBefore = requestReads;
  const appointmentsBefore = appointmentReads;
  const cancelled = shell.cancelAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(requestReads, requestsBefore);
  assert.equal(appointmentReads, appointmentsBefore);
});

test('Parish assistance appointment cancel reload refuses a receipt end', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: [], appointments: []};
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900007200, state: 'CANCELLED', timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async cancelAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, state: 'CANCELLED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const cancelled = shell.cancelAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(appointmentReads, before + 1);
});

test('Parish assistance appointment cancel reload refuses a receipt end marked zero', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: [], appointments: []};
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 120, state: 'CANCELLED', timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async cancelAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 0, state: 'CANCELLED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const cancelled = shell.cancelAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(appointmentReads, before + 1);
});

test('Parish assistance appointment cancel reload keeps the appointment when the receipt end is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: [], appointments: []};
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, state: 'CANCELLED', timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async cancelAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', starts_at: 1900000000, state: 'CANCELLED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const cancelled = shell.cancelAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'success');
  assert.match(done.status, /IN_PERSON appointment is CANCELLED/i);
  assert.equal(appointmentReads, before + 1);
});

test('Parish assistance appointment cancel reload refuses a moved end', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900086400, state: 'CANCELLED', timezone: 'America/New_York', faith_scope: 'CATHOLIC', contact_mode: 'IN_PERSON', live_email: false, aid_promised: false, emergency: false};
      },
      async cancelAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, ends_at: 1900003600, state: 'CANCELLED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const cancelled = shell.cancelAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(appointmentReads, before + 1);
});

test('Parish assistance appointment cancel refuses a moved start', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let requestReads = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        requestReads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        appointmentReads += 1;
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async cancelAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900086400, state: 'CANCELLED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const requestsBefore = requestReads;
  const appointmentsBefore = appointmentReads;
  const cancelled = shell.cancelAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(requestReads, requestsBefore);
  assert.equal(appointmentReads, appointmentsBefore);
});

test('Parish assistance appointment cancel reload refuses a receipt start', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: [], appointments: []};
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', starts_at: 1900000001, ends_at: 1900003600, state: 'CANCELLED', timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async cancelAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, state: 'CANCELLED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const cancelled = shell.cancelAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(appointmentReads, before + 1);
});

test('Parish assistance appointment cancel reload refuses a receipt start marked zero', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: [], appointments: []};
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', starts_at: 120, ends_at: 1900003600, state: 'CANCELLED', timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async cancelAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', starts_at: 0, ends_at: 1900003600, state: 'CANCELLED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const cancelled = shell.cancelAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(appointmentReads, before + 1);
});

test('Parish assistance appointment cancel reload keeps the appointment when the receipt start is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: [], appointments: []};
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, state: 'CANCELLED', timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async cancelAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', ends_at: 1900003600, state: 'CANCELLED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const cancelled = shell.cancelAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'success');
  assert.match(done.status, /IN_PERSON appointment is CANCELLED/i);
  assert.equal(appointmentReads, before + 1);
});

test('Parish assistance appointment cancel reload refuses a moved start', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900086400, state: 'CANCELLED', timezone: 'America/New_York', faith_scope: 'CATHOLIC', contact_mode: 'IN_PERSON', live_email: false, aid_promised: false, emergency: false};
      },
      async cancelAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', starts_at: 1900000000, state: 'CANCELLED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const cancelled = shell.cancelAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(appointmentReads, before + 1);
});

test('Parish assistance appointment cancel refuses a different assignment', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let requestReads = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        requestReads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        appointmentReads += 1;
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async cancelAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'other-asg', state: 'CANCELLED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const requestsBefore = requestReads;
  const appointmentsBefore = appointmentReads;
  const cancelled = shell.cancelAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(requestReads, requestsBefore);
  assert.equal(appointmentReads, appointmentsBefore);
});

test('Parish assistance appointment cancel reload refuses a receipt assignment', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: [], appointments: []};
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-bbbbbbbb', state: 'CANCELLED', timezone: 'America/New_York', faith_scope: 'CATHOLIC', contact_mode: 'IN_PERSON', live_email: false, aid_promised: false, emergency: false};
      },
      async cancelAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'CANCELLED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const cancelled = shell.cancelAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(appointmentReads, before + 1);
});

test('Parish assistance appointment cancel reload keeps the appointment when the receipt assignment is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: [], appointments: []};
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'CANCELLED', timezone: 'America/New_York', faith_scope: 'CATHOLIC', contact_mode: 'IN_PERSON', live_email: false, aid_promised: false, emergency: false};
      },
      async cancelAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', state: 'CANCELLED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const cancelled = shell.cancelAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'success');
  assert.match(done.status, /IN_PERSON appointment is CANCELLED/i);
  assert.equal(appointmentReads, before + 1);
});

test('Parish assistance appointment cancel reload refuses a different assignment', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'other-asg', state: 'CANCELLED', timezone: 'America/New_York', faith_scope: 'CATHOLIC', contact_mode: 'IN_PERSON', live_email: false, aid_promised: false, emergency: false};
      },
      async cancelAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'CANCELLED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const cancelled = shell.cancelAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(appointmentReads, before + 1);
});

test('Parish assistance appointment cancel reload refuses a different request record', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let requestReads = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        requestReads += 1;
        return {
          request_id: requestReads === 1 ? 'req-aaaaaaaa' : 'other-req',
          status: 'OPEN',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: []
        };
      },
      async getAppointment() {
        appointmentReads += 1;
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async cancelAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'CANCELLED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const appointmentsBefore = appointmentReads;
  const cancelled = shell.cancelAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(requestReads, 2);
  assert.equal(appointmentReads, appointmentsBefore);
});

test('Parish assistance appointment cancel refuses a different request', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let requestReads = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        requestReads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        appointmentReads += 1;
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async cancelAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'other-req', state: 'CANCELLED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const requestsBefore = requestReads;
  const appointmentsBefore = appointmentReads;
  const cancelled = shell.cancelAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(requestReads, requestsBefore);
  assert.equal(appointmentReads, appointmentsBefore);
});

test('Parish assistance appointment cancel reload refuses a different request', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'other-req', state: 'CANCELLED', timezone: 'America/New_York', faith_scope: 'CATHOLIC', contact_mode: 'IN_PERSON', live_email: false, aid_promised: false, emergency: false};
      },
      async cancelAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', state: 'CANCELLED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const cancelled = shell.cancelAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(appointmentReads, before + 1);
});

test('Parish assistance appointment cancel refuses a different appointment', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let requestReads = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        requestReads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        appointmentReads += 1;
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async cancelAppointment() {
        return {appointment_id: 'other-apt', state: 'CANCELLED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const requestsBefore = requestReads;
  const appointmentsBefore = appointmentReads;
  const cancelled = shell.cancelAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(requestReads, requestsBefore);
  assert.equal(appointmentReads, appointmentsBefore);
});

test('Parish assistance appointment cancel reload refuses a different appointment', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', contact_mode: 'IN_PERSON', starts_at: 1900000000, ends_at: 1900003600, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment(id) {
        appointmentReads += 1;
        if (appointmentReads === 1) {
          return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', assignment_id: 'asg-aaaaaaaa', contact_mode: 'IN_PERSON', state: 'PROPOSED', starts_at: 1900000000, ends_at: 1900003600, timezone: 'America/New_York', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
        }
        return {appointment_id: 'other-apt', request_id: 'req-aaaaaaaa', state: 'CANCELLED', timezone: 'America/New_York', faith_scope: 'CATHOLIC', contact_mode: 'IN_PERSON', live_email: false, aid_promised: false, emergency: false};
      },
      async cancelAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', state: 'CANCELLED', faith_scope: 'CATHOLIC', timezone: 'America/New_York', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const cancelled = shell.cancelAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(appointmentReads, before + 1);
});

test('Parish assistance appointment cancel refuses a live request', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let requestReads = 0;
  let appointmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async proposeAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', request_id: 'req-aaaaaaaa', live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        requestReads += 1;
        if (requestReads === 1) {
          return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
        }
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: true, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getAppointment() {
        appointmentReads += 1;
        return {
          appointment_id: 'apt-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          assignment_id: 'asg-aaaaaaaa',
          contact_mode: 'IN_PERSON',
          state: 'PROPOSED',
          starts_at: 1900000000,
          live_email: false,
          aid_promised: false,
          emergency: false
        };
      },
      async cancelAppointment() {
        return {appointment_id: 'apt-aaaaaaaa', live_email: false, aid_promised: false, emergency: false};
      }
    }
  });
  await shell.proposeAppointment('req-aaaaaaaa', 'asg-aaaaaaaa', 'IN_PERSON');
  const before = appointmentReads;
  const cancelled = shell.cancelAppointment();
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(appointmentReads, before);
});

test('Parish assistance assignment save refuses a different reason', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async assign() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          reason: 'Sent by email.',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        reads += 1;
        return {live_email: false, emergency: false, open_requests: [], proposed_assignments: [], accepted_assignments: []};
      },
      async getAssignment() {
        reads += 1;
        return {assignment_id: 'asg-aaaaaaaa', request_id: 'req-aaaaaaaa', state: 'PROPOSED', assignment_phase: 'PROPOSED', scheduler_active: false, live_email: false, restricted_notes: true, notes_redacted: true};
      }
    }
  });
  const saved = shell.assignOpen('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance assignment reload refuses a different responder', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async assign() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_subject: 'member-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        return {live_email: false, emergency: false, open_requests: [], proposed_assignments: [], accepted_assignments: []};
      },
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_subject: 'member-other',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      }
    }
  });
  const saved = shell.assignOpen('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(assignmentReads, 1);
});

test('Parish assistance assignment reload keeps the assignment when the responder is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async assign() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_subject: 'member-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        return {
          live_email: false,
          emergency: false,
          open_requests: [],
          proposed_assignments: [{
            assignment_id: 'asg-aaaaaaaa',
            request_id: 'req-aaaaaaaa',
            reason: 'Human coordinator assigned a verified priest. No availability promise.',
            state: 'PROPOSED'
          }],
          accepted_assignments: []
        };
      },
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      }
    }
  });
  const done = await shell.assignOpen('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Email queued, not sent/i);
  assert.equal(assignmentReads, 1);
});

test('Parish assistance assignment reload refuses a different responder role', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async assign() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_role: 'PRIEST',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        return {live_email: false, emergency: false, open_requests: [], proposed_assignments: [], accepted_assignments: []};
      },
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_role: 'DEACON',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      }
    }
  });
  const saved = shell.assignOpen('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(assignmentReads, 1);
});

test('Parish assistance assignment reload keeps the assignment when the role is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async assign() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_role: 'PRIEST',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        return {
          live_email: false,
          emergency: false,
          open_requests: [],
          proposed_assignments: [{
            assignment_id: 'asg-aaaaaaaa',
            request_id: 'req-aaaaaaaa',
            reason: 'Human coordinator assigned a verified priest. No availability promise.',
            state: 'PROPOSED'
          }],
          accepted_assignments: []
        };
      },
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      }
    }
  });
  const done = await shell.assignOpen('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Email queued, not sent/i);
  assert.equal(assignmentReads, 1);
});

test('Parish assistance assignment queue refuses a different reason', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async assign() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        return {
          live_email: false,
          emergency: false,
          open_requests: [],
          proposed_assignments: [{
            assignment_id: 'asg-aaaaaaaa',
            request_id: 'req-aaaaaaaa',
            reason: 'A different coordinator note.',
            state: 'PROPOSED'
          }],
          accepted_assignments: []
        };
      },
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      }
    }
  });
  const saved = shell.assignOpen('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(assignmentReads, 0);
});

test('Parish assistance assignment queue keeps the assignment when the reason is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async assign() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        return {
          live_email: false,
          emergency: false,
          open_requests: [],
          proposed_assignments: [{
            assignment_id: 'asg-aaaaaaaa',
            request_id: 'req-aaaaaaaa',
            state: 'PROPOSED'
          }],
          accepted_assignments: []
        };
      },
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      }
    }
  });
  const done = await shell.assignOpen('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Email queued, not sent/i);
  assert.equal(assignmentReads, 1);
});

test('Parish assistance assignment queue refuses a different state', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async assign() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        return {
          live_email: false,
          emergency: false,
          open_requests: [],
          proposed_assignments: [{
            assignment_id: 'asg-aaaaaaaa',
            request_id: 'req-aaaaaaaa',
            reason: 'Human coordinator assigned a verified priest. No availability promise.',
            state: 'ACCEPTED'
          }],
          accepted_assignments: []
        };
      },
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      }
    }
  });
  const saved = shell.assignOpen('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(assignmentReads, 0);
});

test('Parish assistance assignment queue keeps the assignment when the state is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async assign() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        return {
          live_email: false,
          emergency: false,
          open_requests: [],
          proposed_assignments: [{
            assignment_id: 'asg-aaaaaaaa',
            request_id: 'req-aaaaaaaa',
            reason: 'Human coordinator assigned a verified priest. No availability promise.'
          }],
          accepted_assignments: []
        };
      },
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      }
    }
  });
  const done = await shell.assignOpen('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Email queued, not sent/i);
  assert.equal(assignmentReads, 1);
});

test('Parish assistance assignment queue refuses a different request', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async assign() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        return {
          live_email: false,
          emergency: false,
          open_requests: [],
          proposed_assignments: [{
            assignment_id: 'asg-aaaaaaaa',
            request_id: 'req-other',
            reason: 'Human coordinator assigned a verified priest. No availability promise.',
            state: 'PROPOSED'
          }],
          accepted_assignments: []
        };
      },
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      }
    }
  });
  const saved = shell.assignOpen('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(assignmentReads, 0);
});

test('Parish assistance assignment queue keeps the assignment when the request is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async assign() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        return {
          live_email: false,
          emergency: false,
          open_requests: [],
          proposed_assignments: [{
            assignment_id: 'asg-aaaaaaaa',
            reason: 'Human coordinator assigned a verified priest. No availability promise.',
            state: 'PROPOSED'
          }],
          accepted_assignments: []
        };
      },
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      }
    }
  });
  const done = await shell.assignOpen('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Email queued, not sent/i);
  assert.equal(assignmentReads, 1);
});

test('Parish assistance assignment queue refuses a different responder role', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async assign() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_role: 'PRIEST',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        return {
          live_email: false,
          emergency: false,
          open_requests: [],
          proposed_assignments: [{
            assignment_id: 'asg-aaaaaaaa',
            request_id: 'req-aaaaaaaa',
            responder_role: 'DEACON',
            reason: 'Human coordinator assigned a verified priest. No availability promise.',
            state: 'PROPOSED'
          }],
          accepted_assignments: []
        };
      },
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_role: 'PRIEST',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      }
    }
  });
  const saved = shell.assignOpen('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(assignmentReads, 0);
});

test('Parish assistance assignment queue keeps the assignment when the role is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async assign() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_role: 'PRIEST',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        return {
          live_email: false,
          emergency: false,
          open_requests: [],
          proposed_assignments: [{
            assignment_id: 'asg-aaaaaaaa',
            request_id: 'req-aaaaaaaa',
            reason: 'Human coordinator assigned a verified priest. No availability promise.',
            state: 'PROPOSED'
          }],
          accepted_assignments: []
        };
      },
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_role: 'PRIEST',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      }
    }
  });
  const done = await shell.assignOpen('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Email queued, not sent/i);
  assert.equal(assignmentReads, 1);
});

test('Parish assistance assignment queue refuses a different responder', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async assign() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_subject: 'member-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        return {
          live_email: false,
          emergency: false,
          open_requests: [],
          proposed_assignments: [{
            assignment_id: 'asg-aaaaaaaa',
            request_id: 'req-aaaaaaaa',
            responder_subject: 'member-other',
            reason: 'Human coordinator assigned a verified priest. No availability promise.',
            state: 'PROPOSED'
          }],
          accepted_assignments: []
        };
      },
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_subject: 'member-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      }
    }
  });
  const saved = shell.assignOpen('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(assignmentReads, 0);
});

test('Parish assistance assignment queue keeps the assignment when the responder is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async assign() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_subject: 'member-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        return {
          live_email: false,
          emergency: false,
          open_requests: [],
          proposed_assignments: [{
            assignment_id: 'asg-aaaaaaaa',
            request_id: 'req-aaaaaaaa',
            reason: 'Human coordinator assigned a verified priest. No availability promise.',
            state: 'PROPOSED'
          }],
          accepted_assignments: []
        };
      },
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_subject: 'member-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      }
    }
  });
  const done = await shell.assignOpen('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Email queued, not sent/i);
  assert.equal(assignmentReads, 1);
});

test('Parish assistance assignment reload refuses a different assignment', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let queueReads = 0;
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async assign() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        queueReads += 1;
        return {live_email: false, emergency: false, open_requests: [], proposed_assignments: [], accepted_assignments: []};
      },
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-other',
          request_id: 'req-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      }
    }
  });
  const saved = shell.assignOpen('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(queueReads, 1);
  assert.equal(assignmentReads, 1);
});

test('Parish assistance assignment reload refuses a different reason', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let queueReads = 0;
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async assign() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        queueReads += 1;
        return {live_email: false, emergency: false, open_requests: [], proposed_assignments: [], accepted_assignments: []};
      },
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          reason: 'Sent by email.',
          state: 'PROPOSED',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      }
    }
  });
  const saved = shell.assignOpen('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(queueReads, 1);
  assert.equal(assignmentReads, 1);
});

test('Parish assistance assignment save refuses a different request', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async assign() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'other-req',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        reads += 1;
        return {live_email: false, emergency: false, open_requests: [], proposed_assignments: [], accepted_assignments: []};
      },
      async getAssignment() {
        reads += 1;
        return {assignment_id: 'asg-aaaaaaaa', request_id: 'req-aaaaaaaa', state: 'PROPOSED', assignment_phase: 'PROPOSED', scheduler_active: false, live_email: false, restricted_notes: true, notes_redacted: true};
      }
    }
  });
  const saved = shell.assignOpen('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance assignment reload refuses a different request', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let queueReads = 0;
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async assign() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        queueReads += 1;
        return {live_email: false, emergency: false, open_requests: [], proposed_assignments: [], accepted_assignments: []};
      },
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'other-req',
          state: 'PROPOSED',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      }
    }
  });
  const saved = shell.assignOpen('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(queueReads, 1);
  assert.equal(assignmentReads, 1);
});

test('Parish assistance assignment save refuses an accepted proposal', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async assign() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          state: 'ACCEPTED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        reads += 1;
        return {live_email: false, emergency: false, open_requests: [], proposed_assignments: [], accepted_assignments: []};
      },
      async getAssignment() {
        reads += 1;
        return {assignment_id: 'asg-aaaaaaaa', state: 'PROPOSED', live_email: false};
      }
    }
  });
  const saved = shell.assignOpen('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance assignment reload refuses an active proposal', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async assign() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        return {live_email: false, emergency: false, open_requests: [], proposed_assignments: [], accepted_assignments: []};
      },
      async getAssignment() {
        reads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          state: 'PROPOSED',
          assignment_phase: 'ACTIVE',
          scheduler_active: false,
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      }
    }
  });
  const saved = shell.assignOpen('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance assignment decline refuses a different reason', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getAssignment() {
        reads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false
        };
      },
      async decide() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          reason: 'Sent by email.',
          state: 'REJECTED',
          assignment_phase: 'REJECTED',
          scheduler_active: false,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        reads += 1;
        return {live_email: false, emergency: false, open_requests: [], proposed_assignments: [], accepted_assignments: []};
      }
    }
  });
  await shell.openAssignment('asg-aaaaaaaa');
  const before = reads;
  const declined = shell.rejectAssignment('asg-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await declined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, before);
});

test('Parish assistance assignment decline reload refuses a different reason', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  let queueReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getAssignment() {
        assignmentReads += 1;
        if (assignmentReads === 1) {
          return {
            assignment_id: 'asg-aaaaaaaa',
            request_id: 'req-aaaaaaaa',
            reason: 'Human coordinator assigned a verified priest. No availability promise.',
            state: 'PROPOSED',
            live_email: false,
            emergency: false,
            in_service: false,
            full_notes: false
          };
        }
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          reason: 'Sent by email.',
          state: 'REJECTED',
          assignment_phase: 'REJECTED',
          scheduler_active: false,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async decide() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          state: 'REJECTED',
          assignment_phase: 'REJECTED',
          scheduler_active: false,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        queueReads += 1;
        return {live_email: false, emergency: false, open_requests: [], proposed_assignments: [], accepted_assignments: []};
      }
    }
  });
  await shell.openAssignment('asg-aaaaaaaa');
  const before = assignmentReads;
  const declined = shell.rejectAssignment('asg-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await declined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(queueReads, 1);
  assert.equal(assignmentReads, before + 1);
});

test('Parish assistance assignment decline reload refuses a different request', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let queueReads = 0;
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async decide() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          state: 'REJECTED',
          assignment_phase: 'REJECTED',
          scheduler_active: false,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        queueReads += 1;
        return {live_email: false, emergency: false, open_requests: [], proposed_assignments: [], accepted_assignments: []};
      },
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'other-req',
          state: 'REJECTED',
          assignment_phase: 'REJECTED',
          scheduler_active: false,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      }
    }
  });
  const declined = shell.rejectAssignment('asg-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await declined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(queueReads, 1);
  assert.equal(assignmentReads, 1);
});

test('Parish assistance assignment decline refuses a different assignment', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async decide() {
        return {
          assignment_id: 'other-asg',
          state: 'REJECTED',
          assignment_phase: 'REJECTED',
          scheduler_active: false,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        reads += 1;
        return {live_email: false, emergency: false, open_requests: [], proposed_assignments: [], accepted_assignments: []};
      },
      async getAssignment() {
        reads += 1;
        return {assignment_id: 'asg-aaaaaaaa', state: 'REJECTED', assignment_phase: 'REJECTED', scheduler_active: false, live_email: false, restricted_notes: true, notes_redacted: true};
      }
    }
  });
  const declined = shell.rejectAssignment('asg-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await declined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance assignment decline reload refuses a different assignment', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let queueReads = 0;
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async decide() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          state: 'REJECTED',
          assignment_phase: 'REJECTED',
          scheduler_active: false,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        queueReads += 1;
        return {live_email: false, emergency: false, open_requests: [], proposed_assignments: [], accepted_assignments: []};
      },
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'other-asg',
          state: 'REJECTED',
          assignment_phase: 'REJECTED',
          scheduler_active: false,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      }
    }
  });
  const declined = shell.rejectAssignment('asg-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await declined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(queueReads, 1);
  assert.equal(assignmentReads, 1);
});

test('Parish assistance assignment accept queue refuses a different state', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async decide() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        return {
          live_email: false,
          emergency: false,
          open_requests: [],
          proposed_assignments: [],
          accepted_assignments: [{
            assignment_id: 'asg-aaaaaaaa',
            request_id: 'req-aaaaaaaa',
            state: 'PROPOSED'
          }]
        };
      },
      async getAssignment() {
        reads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      }
    }
  });
  const accepted = shell.acceptAssignment('asg-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await accepted;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance assignment accept queue keeps the assignment when the state is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async decide() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        return {
          live_email: false,
          emergency: false,
          open_requests: [],
          proposed_assignments: [],
          accepted_assignments: [{
            assignment_id: 'asg-aaaaaaaa',
            request_id: 'req-aaaaaaaa'
          }]
        };
      },
      async getAssignment() {
        reads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      }
    }
  });
  const done = await shell.acceptAssignment('asg-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Minister accepted/i);
  assert.equal(reads, 1);
});

test('Parish assistance assignment accept queue refuses a different request', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async decide() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        return {
          live_email: false,
          emergency: false,
          open_requests: [],
          proposed_assignments: [],
          accepted_assignments: [{
            assignment_id: 'asg-aaaaaaaa',
            request_id: 'req-other',
            state: 'ACCEPTED'
          }]
        };
      },
      async getAssignment() {
        reads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      }
    }
  });
  const accepted = shell.acceptAssignment('asg-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await accepted;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance assignment accept queue keeps the assignment when the request is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async decide() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        return {
          live_email: false,
          emergency: false,
          open_requests: [],
          proposed_assignments: [],
          accepted_assignments: [{
            assignment_id: 'asg-aaaaaaaa',
            state: 'ACCEPTED'
          }]
        };
      },
      async getAssignment() {
        reads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      }
    }
  });
  const done = await shell.acceptAssignment('asg-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Minister accepted/i);
  assert.equal(reads, 1);
});

test('Parish assistance assignment accept refuses a different reason', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getAssignment() {
        reads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false
        };
      },
      async decide() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          reason: 'Sent by email.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        reads += 1;
        return {live_email: false, emergency: false, open_requests: [], proposed_assignments: [], accepted_assignments: []};
      }
    }
  });
  await shell.openAssignment('asg-aaaaaaaa');
  const before = reads;
  const accepted = shell.acceptAssignment('asg-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await accepted;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, before);
});

test('Parish assistance assignment accept reload refuses a different reason', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  let queueReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getAssignment() {
        assignmentReads += 1;
        if (assignmentReads === 1) {
          return {
            assignment_id: 'asg-aaaaaaaa',
            request_id: 'req-aaaaaaaa',
            reason: 'Human coordinator assigned a verified priest. No availability promise.',
            state: 'PROPOSED',
            live_email: false,
            emergency: false,
            in_service: false,
            full_notes: false
          };
        }
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          reason: 'Sent by email.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async decide() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        queueReads += 1;
        return {live_email: false, emergency: false, open_requests: [], proposed_assignments: [], accepted_assignments: []};
      }
    }
  });
  await shell.openAssignment('asg-aaaaaaaa');
  const before = assignmentReads;
  const accepted = shell.acceptAssignment('asg-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await accepted;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(queueReads, 1);
  assert.equal(assignmentReads, before + 1);
});

test('Parish assistance assignment accept reload refuses a different request', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let queueReads = 0;
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async decide() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        queueReads += 1;
        return {live_email: false, emergency: false, open_requests: [], proposed_assignments: [], accepted_assignments: []};
      },
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'other-req',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      }
    }
  });
  const accepted = shell.acceptAssignment('asg-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await accepted;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(queueReads, 1);
  assert.equal(assignmentReads, 1);
});

test('Parish assistance assignment accept refuses a different assignment', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async decide() {
        return {
          assignment_id: 'other-asg',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        reads += 1;
        return {live_email: false, emergency: false, open_requests: [], proposed_assignments: [], accepted_assignments: []};
      },
      async getAssignment() {
        reads += 1;
        return {assignment_id: 'asg-aaaaaaaa', state: 'ACCEPTED', assignment_phase: 'ACTIVE', scheduler_active: true, live_email: false, restricted_notes: true, notes_redacted: true};
      }
    }
  });
  const accepted = shell.acceptAssignment('asg-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await accepted;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance assignment accept reload refuses a different assignment', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let queueReads = 0;
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async decide() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        queueReads += 1;
        return {live_email: false, emergency: false, open_requests: [], proposed_assignments: [], accepted_assignments: []};
      },
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'other-asg',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      }
    }
  });
  const accepted = shell.acceptAssignment('asg-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await accepted;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(queueReads, 1);
  assert.equal(assignmentReads, 1);
});

test('Parish assistance assignment accept refuses a rejected decision', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async decide() {
        return {assignment_id: 'asg-aaaaaaaa', state: 'REJECTED', live_email: false, emergency: false, in_service: false, full_notes: false};
      },
      async ministerQueue() {
        reads += 1;
        return {live_email: false, emergency: false, open_requests: [], proposed_assignments: [], accepted_assignments: []};
      },
      async getAssignment() {
        reads += 1;
        return {assignment_id: 'asg-aaaaaaaa', state: 'ACCEPTED', assignment_phase: 'ACTIVE', scheduler_active: true, live_email: false};
      }
    }
  });
  const accepted = shell.acceptAssignment('asg-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await accepted;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance assignment activate queue refuses a different created time', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          created_at: 1700000000,
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async activateAssignment() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          created_at: 1700000000,
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        return {
          live_email: false,
          emergency: false,
          open_requests: [],
          proposed_assignments: [],
          accepted_assignments: [{
            assignment_id: 'asg-aaaaaaaa',
            request_id: 'req-aaaaaaaa',
            created_at: 1700000001,
            reason: 'Human coordinator assigned a verified priest. No availability promise.',
            state: 'ACCEPTED'
          }]
        };
      }
    }
  });
  const activated = shell.activateAssignment('asg-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await activated;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(assignmentReads, 1);
});

test('Parish assistance assignment activate queue refuses a created time marked zero', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          created_at: 0,
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async activateAssignment() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          created_at: 0,
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        return {
          live_email: false,
          emergency: false,
          open_requests: [],
          proposed_assignments: [],
          accepted_assignments: [{
            assignment_id: 'asg-aaaaaaaa',
            request_id: 'req-aaaaaaaa',
            created_at: 1,
            reason: 'Human coordinator assigned a verified priest. No availability promise.',
            state: 'ACCEPTED'
          }]
        };
      }
    }
  });
  const done = await shell.activateAssignment('asg-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(assignmentReads, 1);
});

test('Parish assistance assignment activate queue keeps the assignment when the created time is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          created_at: 1700000000,
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async activateAssignment() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          created_at: 1700000000,
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        return {
          live_email: false,
          emergency: false,
          open_requests: [],
          proposed_assignments: [],
          accepted_assignments: [{
            assignment_id: 'asg-aaaaaaaa',
            request_id: 'req-aaaaaaaa',
            reason: 'Human coordinator assigned a verified priest. No availability promise.',
            state: 'ACCEPTED'
          }]
        };
      }
    }
  });
  const done = await shell.activateAssignment('asg-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Scheduler-active assignment/i);
  assert.equal(assignmentReads, 1);
});

test('Parish assistance assignment activate queue refuses a different responder role', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_role: 'PRIEST',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async activateAssignment() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_role: 'PRIEST',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        return {
          live_email: false,
          emergency: false,
          open_requests: [],
          proposed_assignments: [],
          accepted_assignments: [{
            assignment_id: 'asg-aaaaaaaa',
            request_id: 'req-aaaaaaaa',
            responder_role: 'DEACON',
            reason: 'Human coordinator assigned a verified priest. No availability promise.',
            state: 'ACCEPTED'
          }]
        };
      }
    }
  });
  const activated = shell.activateAssignment('asg-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await activated;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(assignmentReads, 1);
});

test('Parish assistance assignment activate queue keeps the assignment when the responder role is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_role: 'PRIEST',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async activateAssignment() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_role: 'PRIEST',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        return {
          live_email: false,
          emergency: false,
          open_requests: [],
          proposed_assignments: [],
          accepted_assignments: [{
            assignment_id: 'asg-aaaaaaaa',
            request_id: 'req-aaaaaaaa',
            reason: 'Human coordinator assigned a verified priest. No availability promise.',
            state: 'ACCEPTED'
          }]
        };
      }
    }
  });
  const done = await shell.activateAssignment('asg-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Scheduler-active assignment/i);
  assert.equal(assignmentReads, 1);
});

test('Parish assistance assignment activate queue refuses a different responder', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_subject: 'member-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async activateAssignment() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_subject: 'member-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        return {
          live_email: false,
          emergency: false,
          open_requests: [],
          proposed_assignments: [],
          accepted_assignments: [{
            assignment_id: 'asg-aaaaaaaa',
            request_id: 'req-aaaaaaaa',
            responder_subject: 'member-other',
            reason: 'Human coordinator assigned a verified priest. No availability promise.',
            state: 'ACCEPTED'
          }]
        };
      }
    }
  });
  const activated = shell.activateAssignment('asg-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await activated;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(assignmentReads, 1);
});

test('Parish assistance assignment activate queue keeps the assignment when the responder is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_subject: 'member-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async activateAssignment() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_subject: 'member-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        return {
          live_email: false,
          emergency: false,
          open_requests: [],
          proposed_assignments: [],
          accepted_assignments: [{
            assignment_id: 'asg-aaaaaaaa',
            request_id: 'req-aaaaaaaa',
            reason: 'Human coordinator assigned a verified priest. No availability promise.',
            state: 'ACCEPTED'
          }]
        };
      }
    }
  });
  const done = await shell.activateAssignment('asg-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Scheduler-active assignment/i);
  assert.equal(assignmentReads, 1);
});

test('Parish assistance assignment activate queue refuses a different reason', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async activateAssignment() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        return {
          live_email: false,
          emergency: false,
          open_requests: [],
          proposed_assignments: [],
          accepted_assignments: [{
            assignment_id: 'asg-aaaaaaaa',
            request_id: 'req-aaaaaaaa',
            reason: 'A different coordinator note.',
            state: 'ACCEPTED'
          }]
        };
      }
    }
  });
  const activated = shell.activateAssignment('asg-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await activated;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(assignmentReads, 1);
});

test('Parish assistance assignment activate queue keeps the assignment when the reason is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async activateAssignment() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        return {
          live_email: false,
          emergency: false,
          open_requests: [],
          proposed_assignments: [],
          accepted_assignments: [{
            assignment_id: 'asg-aaaaaaaa',
            request_id: 'req-aaaaaaaa',
            state: 'ACCEPTED'
          }]
        };
      }
    }
  });
  const done = await shell.activateAssignment('asg-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Scheduler-active assignment/i);
  assert.equal(assignmentReads, 1);
});

test('Parish assistance assignment activate queue refuses a different state', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async activateAssignment() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        return {
          live_email: false,
          emergency: false,
          open_requests: [],
          proposed_assignments: [],
          accepted_assignments: [{
            assignment_id: 'asg-aaaaaaaa',
            request_id: 'req-aaaaaaaa',
            reason: 'Human coordinator assigned a verified priest. No availability promise.',
            state: 'PROPOSED'
          }]
        };
      }
    }
  });
  const activated = shell.activateAssignment('asg-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await activated;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(assignmentReads, 1);
});

test('Parish assistance assignment activate queue keeps the assignment when the state is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async activateAssignment() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        return {
          live_email: false,
          emergency: false,
          open_requests: [],
          proposed_assignments: [],
          accepted_assignments: [{
            assignment_id: 'asg-aaaaaaaa',
            request_id: 'req-aaaaaaaa',
            reason: 'Human coordinator assigned a verified priest. No availability promise.'
          }]
        };
      }
    }
  });
  const done = await shell.activateAssignment('asg-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Scheduler-active assignment/i);
  assert.equal(assignmentReads, 1);
});

test('Parish assistance assignment activate queue refuses a different request', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async activateAssignment() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        return {
          live_email: false,
          emergency: false,
          open_requests: [],
          proposed_assignments: [],
          accepted_assignments: [{
            assignment_id: 'asg-aaaaaaaa',
            request_id: 'req-other',
            reason: 'Human coordinator assigned a verified priest. No availability promise.',
            state: 'ACCEPTED'
          }]
        };
      }
    }
  });
  const activated = shell.activateAssignment('asg-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await activated;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(assignmentReads, 1);
});

test('Parish assistance assignment activate queue keeps the assignment when the request is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async activateAssignment() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        return {
          live_email: false,
          emergency: false,
          open_requests: [],
          proposed_assignments: [],
          accepted_assignments: [{
            assignment_id: 'asg-aaaaaaaa',
            reason: 'Human coordinator assigned a verified priest. No availability promise.',
            state: 'ACCEPTED'
          }]
        };
      }
    }
  });
  const done = await shell.activateAssignment('asg-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Scheduler-active assignment/i);
  assert.equal(assignmentReads, 1);
});

test('Parish assistance assignment activate refuses a different reason', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async activateAssignment() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          reason: 'Sent by email.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        assignmentReads += 1;
        return {live_email: false, emergency: false, open_requests: [], proposed_assignments: [], accepted_assignments: []};
      }
    }
  });
  await shell.openAssignment('asg-aaaaaaaa');
  const before = assignmentReads;
  const activated = shell.activateAssignment('asg-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await activated;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(assignmentReads, before);
});

test('Parish assistance assignment activate reload refuses a different reason', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  let queueReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async getAssignment() {
        assignmentReads += 1;
        if (assignmentReads === 1) {
          return {
            assignment_id: 'asg-aaaaaaaa',
            request_id: 'req-aaaaaaaa',
            reason: 'Human coordinator assigned a verified priest. No availability promise.',
            state: 'ACCEPTED',
            live_email: false,
            emergency: false,
            in_service: false,
            full_notes: false
          };
        }
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          reason: 'Sent by email.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async activateAssignment() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        queueReads += 1;
        return {live_email: false, emergency: false, open_requests: [], proposed_assignments: [], accepted_assignments: []};
      }
    }
  });
  await shell.openAssignment('asg-aaaaaaaa');
  const before = assignmentReads;
  const activated = shell.activateAssignment('asg-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await activated;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(assignmentReads, before + 1);
  assert.equal(queueReads, 0);
});

test('Parish assistance assignment activate reload refuses a different request', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  let queueReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async activateAssignment() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'other-req',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        queueReads += 1;
        return {live_email: false, emergency: false, open_requests: [], proposed_assignments: [], accepted_assignments: []};
      }
    }
  });
  const activated = shell.activateAssignment('asg-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await activated;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(assignmentReads, 1);
  assert.equal(queueReads, 0);
});

test('Parish assistance assignment activate refuses a different assignment', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async activateAssignment() {
        return {
          assignment_id: 'other-asg',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async getAssignment() {
        reads += 1;
        return {assignment_id: 'asg-aaaaaaaa', state: 'ACCEPTED', assignment_phase: 'ACTIVE', scheduler_active: true, live_email: false, restricted_notes: true, notes_redacted: true};
      },
      async ministerQueue() {
        reads += 1;
        return {live_email: false, emergency: false, open_requests: [], proposed_assignments: [], accepted_assignments: []};
      }
    }
  });
  const activated = shell.activateAssignment('asg-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await activated;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance assignment activate reload refuses a different created time', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  let queueReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async activateAssignment() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          created_at: 1700000000,
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          created_at: 1700000001,
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        queueReads += 1;
        return {live_email: false, emergency: false, open_requests: [], proposed_assignments: [], accepted_assignments: []};
      }
    }
  });
  const activated = shell.activateAssignment('asg-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await activated;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(assignmentReads, 1);
  assert.equal(queueReads, 0);
});

test('Parish assistance assignment activate reload refuses a created time marked zero', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  let queueReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async activateAssignment() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          created_at: 0,
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          created_at: 120,
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        queueReads += 1;
        return {live_email: false, emergency: false, open_requests: [], proposed_assignments: [], accepted_assignments: []};
      }
    }
  });
  const activated = shell.activateAssignment('asg-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await activated;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(assignmentReads, 1);
  assert.equal(queueReads, 0);
});

test('Parish assistance assignment activate reload keeps the assignment when the created time is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async activateAssignment() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          created_at: 1700000000,
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        return {live_email: false, emergency: false, open_requests: [], proposed_assignments: [], accepted_assignments: []};
      }
    }
  });
  const activated = shell.activateAssignment('asg-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await activated;
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Scheduler-active assignment/i);
  assert.equal(assignmentReads, 1);
});

test('Parish assistance assignment activate reload refuses a different responder', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  let queueReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async activateAssignment() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_subject: 'member-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_subject: 'member-bbbbbbbb',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        queueReads += 1;
        return {live_email: false, emergency: false, open_requests: [], proposed_assignments: [], accepted_assignments: []};
      }
    }
  });
  const activated = shell.activateAssignment('asg-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await activated;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(assignmentReads, 1);
  assert.equal(queueReads, 0);
});

test('Parish assistance assignment activate reload keeps the assignment when the responder is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async activateAssignment() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_subject: 'member-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        return {live_email: false, emergency: false, open_requests: [], proposed_assignments: [], accepted_assignments: []};
      }
    }
  });
  const activated = shell.activateAssignment('asg-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await activated;
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Scheduler-active assignment/i);
  assert.equal(assignmentReads, 1);
});

test('Parish assistance assignment activate reload refuses a different responder role', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  let queueReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async activateAssignment() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_role: 'PRIEST',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_role: 'DEACON',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        queueReads += 1;
        return {live_email: false, emergency: false, open_requests: [], proposed_assignments: [], accepted_assignments: []};
      }
    }
  });
  const activated = shell.activateAssignment('asg-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await activated;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(assignmentReads, 1);
  assert.equal(queueReads, 0);
});

test('Parish assistance assignment activate reload keeps the assignment when the responder role is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async activateAssignment() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_role: 'PRIEST',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        return {live_email: false, emergency: false, open_requests: [], proposed_assignments: [], accepted_assignments: []};
      }
    }
  });
  const activated = shell.activateAssignment('asg-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await activated;
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Scheduler-active assignment/i);
  assert.equal(assignmentReads, 1);
});

test('Parish assistance assignment activate reload refuses a different assignment', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  let queueReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async activateAssignment() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'other-asg',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          faith_scope: 'CATHOLIC',
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        queueReads += 1;
        return {live_email: false, emergency: false, open_requests: [], proposed_assignments: [], accepted_assignments: []};
      }
    }
  });
  const activated = shell.activateAssignment('asg-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await activated;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(assignmentReads, 1);
  assert.equal(queueReads, 0);
});

test('Parish assistance assignment activate reload refuses a stopped scheduler', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async activateAssignment() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: true,
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async getAssignment() {
        reads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          state: 'ACCEPTED',
          assignment_phase: 'ACTIVE',
          scheduler_active: false,
          in_service: false,
          full_notes: false,
          live_email: false,
          emergency: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        reads += 1;
        return {live_email: false, emergency: false, open_requests: [], proposed_assignments: [], accepted_assignments: []};
      }
    }
  });
  const activated = shell.activateAssignment('asg-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await activated;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance assignment activate refuses an emergency', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async activateAssignment() {
        return {assignment_id: 'asg-aaaaaaaa', in_service: false, full_notes: false, live_email: false, emergency: true};
      },
      async getAssignment() {
        reads += 1;
        return {assignment_id: 'asg-aaaaaaaa', in_service: false, full_notes: false, live_email: false, emergency: false};
      },
      async ministerQueue() {
        reads += 1;
        return {live_email: false, emergency: false, open_requests: [], proposed_assignments: [], accepted_assignments: []};
      }
    }
  });
  const activated = shell.activateAssignment('asg-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await activated;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance assignment save refuses opened notes', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async assign() {
        return {assignment_id: 'asg-aaaaaaaa', live_email: false, emergency: false, in_service: false, full_notes: false, restricted_notes: false, notes_redacted: true};
      },
      async ministerQueue() {
        reads += 1;
        return {live_email: false, emergency: false, open_requests: [], proposed_assignments: [], accepted_assignments: []};
      },
      async getAssignment() {
        reads += 1;
        return {assignment_id: 'asg-aaaaaaaa', live_email: false, emergency: false, in_service: false, full_notes: false, restricted_notes: true, notes_redacted: true};
      }
    }
  });
  const saved = shell.assignOpen('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance assignment reload refuses unredacted notes', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  const shell = createParishAssistanceShell({
    session,
    client: {
      async assign() {
        return {assignment_id: 'asg-aaaaaaaa', live_email: false, emergency: false, in_service: false, full_notes: false, restricted_notes: true, notes_redacted: true};
      },
      async ministerQueue() {
        return {live_email: false, emergency: false, open_requests: [], proposed_assignments: [], accepted_assignments: []};
      },
      async getAssignment() {
        return {assignment_id: 'asg-aaaaaaaa', live_email: false, emergency: false, in_service: false, full_notes: false, restricted_notes: true, notes_redacted: false};
      }
    }
  });
  const saved = shell.assignOpen('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish assistance assignment save refuses live email on the queue', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async assign() {
        return {assignment_id: 'asg-aaaaaaaa', live_email: false, emergency: false, in_service: false, full_notes: false};
      },
      async ministerQueue() {
        return {
          open_requests: [],
          proposed_assignments: [],
          accepted_assignments: [{assignment_id: 'asg-aaaaaaaa', live_email: true, in_service: false, full_notes: false}],
          live_email: false,
          emergency: false
        };
      },
      async getAssignment() {
        reads += 1;
        return {assignment_id: 'asg-aaaaaaaa', live_email: false, emergency: false, in_service: false, full_notes: false};
      }
    }
  });
  const saved = shell.assignOpen('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance triage save refuses live email on the write', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async submitTriage() {
        return {triage_request_id: 'triage-aaaaaaaa', aid_promised: false, emergency: false, live_email: true};
      },
      async getTriage() {
        reads += 1;
        return {triage_request_id: 'triage-aaaaaaaa', aid_promised: false, emergency: false, live_email: false};
      }
    }
  });
  shell.setNotes('Food after the noon Mass.');
  const saved = shell.submitTriage();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, 0);
});

test('Parish assistance cancel event list refuses a different from-status', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'SUBMITTED',
          to_status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          note: 'Requester cancelled before assignment. No availability promise.',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: [{
            event_id: 'status-event-bbbbbbbb',
            to_status: 'CANCELLED',
            from_status: 'ASSIGNED',
            note: 'Requester cancelled before assignment. No availability promise.'
          }]
        };
      },
      async getStatusEvent() {
        reads += 1;
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'SUBMITTED',
          to_status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          note: 'Requester cancelled before assignment. No availability promise.',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, 0);
});

test('Parish assistance cancel event list keeps the cancellation when the from-status is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'SUBMITTED',
          to_status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          note: 'Requester cancelled before assignment. No availability promise.',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: [{
            event_id: 'status-event-bbbbbbbb',
            to_status: 'CANCELLED',
            note: 'Requester cancelled before assignment. No availability promise.'
          }]
        };
      },
      async getStatusEvent() {
        reads += 1;
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'SUBMITTED',
          to_status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          note: 'Requester cancelled before assignment. No availability promise.',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel event list refuses a different actor', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'SUBMITTED',
          to_status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          actor_subject: 'member-aaaaaaaa',
          note: 'Requester cancelled before assignment. No availability promise.',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: [{
            event_id: 'status-event-bbbbbbbb',
            to_status: 'CANCELLED',
            from_status: 'SUBMITTED',
            actor_subject: 'member-other',
            note: 'Requester cancelled before assignment. No availability promise.'
          }]
        };
      },
      async getStatusEvent() {
        reads += 1;
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'SUBMITTED',
          to_status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          actor_subject: 'member-aaaaaaaa',
          note: 'Requester cancelled before assignment. No availability promise.',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, 0);
});

test('Parish assistance cancel event list keeps the cancellation when the actor is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'SUBMITTED',
          to_status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          actor_subject: 'member-aaaaaaaa',
          note: 'Requester cancelled before assignment. No availability promise.',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: [{
            event_id: 'status-event-bbbbbbbb',
            to_status: 'CANCELLED',
            from_status: 'SUBMITTED',
            note: 'Requester cancelled before assignment. No availability promise.'
          }]
        };
      },
      async getStatusEvent() {
        reads += 1;
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'SUBMITTED',
          to_status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          actor_subject: 'member-aaaaaaaa',
          note: 'Requester cancelled before assignment. No availability promise.',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel event list refuses a different note', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'SUBMITTED',
          to_status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          note: 'Requester cancelled before assignment. No availability promise.',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: [{
            event_id: 'status-event-bbbbbbbb',
            to_status: 'CANCELLED',
            from_status: 'SUBMITTED',
            note: 'A different cancellation note.'
          }]
        };
      },
      async getStatusEvent() {
        reads += 1;
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'SUBMITTED',
          to_status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          note: 'Requester cancelled before assignment. No availability promise.',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, 0);
});

test('Parish assistance cancel event list keeps the cancellation when the note is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'SUBMITTED',
          to_status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          note: 'Requester cancelled before assignment. No availability promise.',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: [{
            event_id: 'status-event-bbbbbbbb',
            to_status: 'CANCELLED',
            from_status: 'SUBMITTED'
          }]
        };
      },
      async getStatusEvent() {
        reads += 1;
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'SUBMITTED',
          to_status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          note: 'Requester cancelled before assignment. No availability promise.',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel refuses a different event', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'SUBMITTED',
          to_status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getRequest() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: [{event_id: 'status-event-other', to_status: 'CANCELLED'}]
        };
      },
      async getStatusEvent() {
        reads += 1;
        return {event_id: 'status-event-bbbbbbbb', request_id: 'req-aaaaaaaa', to_status: 'CANCELLED', faith_scope: 'CATHOLIC', live_email: false, emergency: false, aid_promised: false};
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, 0);
});

test('Parish assistance cancel reload refuses a different event', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'SUBMITTED',
          to_status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'CANCELLED', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: [], status_events: []};
      },
      async getStatusEvent() {
        reads += 1;
        return {
          event_id: 'status-event-other',
          request_id: 'req-aaaaaaaa',
          from_status: 'SUBMITTED',
          to_status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel refuses a different note', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'SUBMITTED',
          to_status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          note: 'A different note.',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        reads += 1;
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'CANCELLED', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance cancel reload refuses a different note', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const note = 'Requester cancelled before assignment. No availability promise.';
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'SUBMITTED',
          to_status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          note,
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'CANCELLED', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: [], status_events: []};
      },
      async getStatusEvent() {
        reads += 1;
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'SUBMITTED',
          to_status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          note: 'A different note.',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel refuses a different request', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'other-req',
          from_status: 'SUBMITTED',
          to_status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        reads += 1;
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'CANCELLED', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance cancel request reload refuses a different request', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'SUBMITTED',
          to_status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'other-req', status: 'CANCELLED', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      },
      async getStatusEvent() {
        reads += 1;
        return {event_id: 'status-event-bbbbbbbb', request_id: 'req-aaaaaaaa', to_status: 'CANCELLED', faith_scope: 'CATHOLIC', live_email: false, emergency: false, aid_promised: false};
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel reload refuses a receipt faith scope', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          faith_scope: 'CATHOLIC',
          status: 'CANCELLED',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          faith_scope: 'ORTHODOX',
          status: 'CANCELLED',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel reload keeps the request when the receipt faith scope is empty', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          faith_scope: '',
          status: 'CANCELLED',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          faith_scope: 'ORTHODOX',
          status: 'CANCELLED',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel reload keeps the request when the receipt faith scope is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          faith_scope: 'CATHOLIC',
          status: 'CANCELLED',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel reload refuses a receipt status', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          status: 'SUBMITTED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel reload refuses a receipt status marked empty', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          status: '',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel reload keeps the request when the receipt status is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel reload refuses a receipt privacy level', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          privacy_level: 'PRIVATE',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          privacy_level: 'PUBLIC',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel reload refuses a receipt privacy level marked empty', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          privacy_level: '',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          privacy_level: 'PRIVATE',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel reload keeps the request when the receipt privacy level is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          privacy_level: 'PRIVATE',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel reload refuses a receipt authority note', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          authority_note: 'Asked by the parish office.',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          authority_note: 'A different note.',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel reload keeps the request when the receipt authority note is empty', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          authority_note: '',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          authority_note: 'Asked by the parish office.',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel reload keeps the request when the receipt authority note is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          authority_note: 'Asked by the parish office.',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel reload refuses a receipt summary', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          summary: 'A visit when a minister is free.',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          summary: 'A different note.',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel reload refuses a receipt summary marked empty', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          summary: '',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          summary: 'A visit when a minister is free.',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel reload keeps the request when the receipt summary is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          summary: 'A visit when a minister is free.',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel reload refuses a receipt for self flag', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          for_self: true,
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          for_self: false,
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel reload refuses a receipt for self flag marked false', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          for_self: false,
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          for_self: true,
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel reload keeps the request when the receipt for self flag is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          for_self: true,
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel reload refuses a receipt requester', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: 'ada@example.test',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: 'other@example.test',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel reload refuses a receipt requester marked empty', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: '',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: 'ada@example.test',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel reload keeps the request when the receipt requester is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: 'ada@example.test',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel reload refuses a receipt category', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          category_id: 'cat-aaaaaaaa',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          category_id: 'cat-other',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel reload refuses a receipt category marked empty', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          category_id: '',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          category_id: 'cat-aaaaaaaa',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel reload keeps the request when the receipt category is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          category_id: 'cat-aaaaaaaa',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel list refuses a receipt faith scope', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          faith_scope: 'CATHOLIC',
          status: 'CANCELLED',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            faith_scope: 'ORTHODOX',
            status: 'CANCELLED',
            live_email: false,
            emergency: false,
            aid_promised: false
          }],
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          faith_scope: 'CATHOLIC',
          status: 'CANCELLED',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance cancel list keeps the request when the receipt faith scope is empty', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          faith_scope: '',
          status: 'CANCELLED',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            faith_scope: 'ORTHODOX',
            status: 'CANCELLED',
            live_email: false,
            emergency: false,
            aid_promised: false
          }],
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          faith_scope: 'CATHOLIC',
          status: 'CANCELLED',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel list keeps the request when the receipt faith scope is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            faith_scope: 'CATHOLIC',
            status: 'CANCELLED',
            live_email: false,
            emergency: false,
            aid_promised: false
          }],
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          faith_scope: 'CATHOLIC',
          status: 'CANCELLED',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel list refuses a receipt status', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            status: 'SUBMITTED',
            live_email: false,
            emergency: false,
            aid_promised: false
          }],
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance cancel list refuses a receipt status marked empty', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          status: '',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            status: 'CANCELLED',
            live_email: false,
            emergency: false,
            aid_promised: false
          }],
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          status: '',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance cancel list keeps the request when the receipt status is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            status: 'CANCELLED',
            live_email: false,
            emergency: false,
            aid_promised: false
          }],
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel list refuses a receipt privacy level', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          privacy_level: 'PRIVATE',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            privacy_level: 'PUBLIC',
            status: 'CANCELLED',
            live_email: false,
            emergency: false,
            aid_promised: false
          }],
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          privacy_level: 'PRIVATE',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance cancel list refuses a receipt privacy level marked empty', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          privacy_level: '',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            privacy_level: 'PRIVATE',
            status: 'CANCELLED',
            live_email: false,
            emergency: false,
            aid_promised: false
          }],
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          privacy_level: '',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance cancel list keeps the request when the receipt privacy level is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            privacy_level: 'PRIVATE',
            status: 'CANCELLED',
            live_email: false,
            emergency: false,
            aid_promised: false
          }],
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          privacy_level: 'PRIVATE',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel list refuses a receipt authority note', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          authority_note: 'Asked by the parish office.',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            authority_note: 'A different note.',
            status: 'CANCELLED',
            live_email: false,
            emergency: false,
            aid_promised: false
          }],
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          authority_note: 'Asked by the parish office.',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance cancel list keeps the request when the receipt authority note is empty', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          authority_note: '',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            authority_note: 'Asked by the parish office.',
            status: 'CANCELLED',
            live_email: false,
            emergency: false,
            aid_promised: false
          }],
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          authority_note: '',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel list keeps the request when the receipt authority note is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            authority_note: 'Asked by the parish office.',
            status: 'CANCELLED',
            live_email: false,
            emergency: false,
            aid_promised: false
          }],
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          authority_note: 'Asked by the parish office.',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel list refuses a receipt summary', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          summary: 'A visit when a minister is free.',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            summary: 'A different note.',
            status: 'CANCELLED',
            live_email: false,
            emergency: false,
            aid_promised: false
          }],
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          summary: 'A visit when a minister is free.',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance cancel list refuses a receipt summary marked empty', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          summary: '',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            summary: 'A visit when a minister is free.',
            status: 'CANCELLED',
            live_email: false,
            emergency: false,
            aid_promised: false
          }],
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          summary: '',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance cancel list keeps the request when the receipt summary is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            summary: 'A visit when a minister is free.',
            status: 'CANCELLED',
            live_email: false,
            emergency: false,
            aid_promised: false
          }],
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          summary: 'A visit when a minister is free.',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel list refuses a receipt for self flag', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          for_self: true,
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            for_self: false,
            status: 'CANCELLED',
            live_email: false,
            emergency: false,
            aid_promised: false
          }],
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          for_self: true,
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance cancel list refuses a receipt for self flag marked false', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          for_self: false,
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            for_self: true,
            status: 'CANCELLED',
            live_email: false,
            emergency: false,
            aid_promised: false
          }],
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          for_self: false,
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance cancel list keeps the request when the receipt for self flag is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            for_self: true,
            status: 'CANCELLED',
            live_email: false,
            emergency: false,
            aid_promised: false
          }],
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          for_self: true,
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel list refuses a receipt requester', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: 'ada@example.test',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            requester_subject: 'other@example.test',
            status: 'CANCELLED',
            live_email: false,
            emergency: false,
            aid_promised: false
          }],
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: 'ada@example.test',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance cancel list refuses a receipt requester marked empty', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: '',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            requester_subject: 'ada@example.test',
            status: 'CANCELLED',
            live_email: false,
            emergency: false,
            aid_promised: false
          }],
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: '',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance cancel list keeps the request when the receipt requester is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            requester_subject: 'ada@example.test',
            status: 'CANCELLED',
            live_email: false,
            emergency: false,
            aid_promised: false
          }],
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          requester_subject: 'ada@example.test',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel list refuses a receipt category', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          category_id: 'cat-aaaaaaaa',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            category_id: 'cat-bbbbbbbb',
            status: 'CANCELLED',
            live_email: false,
            emergency: false,
            aid_promised: false
          }],
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          category_id: 'cat-aaaaaaaa',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance cancel list refuses a receipt category marked empty', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          category_id: '',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            category_id: 'cat-aaaaaaaa',
            status: 'CANCELLED',
            live_email: false,
            emergency: false,
            aid_promised: false
          }],
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          category_id: '',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance cancel list keeps the request when the receipt category is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            category_id: 'cat-aaaaaaaa',
            status: 'CANCELLED',
            live_email: false,
            emergency: false,
            aid_promised: false
          }],
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          category_id: 'cat-aaaaaaaa',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel list refuses a receipt created time', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          created_at: 1700000000,
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            created_at: 1700003600,
            status: 'CANCELLED',
            live_email: false,
            emergency: false,
            aid_promised: false
          }],
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          created_at: 1700000000,
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance cancel list refuses a receipt created time marked zero', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          created_at: 0,
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            created_at: 120,
            status: 'CANCELLED',
            live_email: false,
            emergency: false,
            aid_promised: false
          }],
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          created_at: 0,
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance cancel list keeps the request when the receipt created time is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {
          items: [{
            request_id: 'req-aaaaaaaa',
            created_at: 1700000000,
            status: 'CANCELLED',
            live_email: false,
            emergency: false,
            aid_promised: false
          }],
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          created_at: 1700000000,
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel reload refuses a receipt created time', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          created_at: 1700000000,
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          created_at: 1700003600,
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel reload refuses a receipt created time marked zero', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          created_at: 0,
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          created_at: 120,
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel reload keeps the request when the receipt created time is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          request_id: 'req-aaaaaaaa',
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'req-aaaaaaaa',
          created_at: 1700000000,
          status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: [],
          status_events: []
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel reload refuses a different actor', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'SUBMITTED',
          to_status: 'CANCELLED',
          actor_subject: 'member-aaaaaaaa',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'CANCELLED', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: [], status_events: []};
      },
      async getStatusEvent() {
        reads += 1;
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'SUBMITTED',
          to_status: 'CANCELLED',
          actor_subject: 'member-other',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel reload keeps the request when the actor is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'SUBMITTED',
          to_status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'CANCELLED', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: [], status_events: []};
      },
      async getStatusEvent() {
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'SUBMITTED',
          to_status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
});

test('Parish assistance cancel reload refuses a different prior status', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'SUBMITTED',
          to_status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'CANCELLED', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: [], status_events: []};
      },
      async getStatusEvent() {
        reads += 1;
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'ASSIGNED',
          to_status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel reload keeps the request when the prior status is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'SCHEDULED',
          to_status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'CANCELLED', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: [], status_events: []};
      },
      async getStatusEvent() {
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          to_status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      }
    }
  });
  const done = await shell.cancelRequest('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Request cancelled/i);
});

test('Parish assistance cancel reload refuses a different request', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'req-aaaaaaaa',
          from_status: 'SUBMITTED',
          to_status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'CANCELLED', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: [], status_events: []};
      },
      async getStatusEvent() {
        reads += 1;
        return {
          event_id: 'status-event-bbbbbbbb',
          request_id: 'other-req',
          from_status: 'SUBMITTED',
          to_status: 'CANCELLED',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /automated aid/i);
  assert.equal(reads, 1);
});

test('Parish assistance cancel refuses a status that cannot be cancelled', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {event_id: 'status-event-bbbbbbbb', from_status: 'COMPLETED', to_status: 'CANCELLED', faith_scope: 'CATHOLIC', live_email: false, emergency: false, aid_promised: false};
      },
      async listMine() {
        reads += 1;
        return {items: [], live_email: false, emergency: false, aid_promised: false};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'CANCELLED', live_email: false, emergency: false, aid_promised: false};
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance cancel refuses live email on the request list', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async recordStatus() {
        return {event_id: 'status-event-bbbbbbbb', live_email: false, emergency: false, aid_promised: false};
      },
      async listMine() {
        return {
          items: [{request_id: 'req-aaaaaaaa', status: 'CANCELLED', live_email: true}],
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'CANCELLED', live_email: false, emergency: false, aid_promised: false};
      }
    }
  });
  const cancelled = shell.cancelRequest('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await cancelled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance contact correction refuses a non-Catholic scope', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async correctContact() {
        return {request_id: 'req-aaaaaaaa', preferred_contact: 'IN_APP', contact_corrected: true, faith_scope: 'OTHER', live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', preferred_contact: 'IN_APP', contact_corrected: true, faith_scope: 'CATHOLIC', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  const corrected = shell.correctContact('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await corrected;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance contact reload refuses a non-Catholic scope', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async correctContact() {
        return {request_id: 'req-aaaaaaaa', preferred_contact: 'IN_APP', contact_corrected: true, faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', preferred_contact: 'IN_APP', contact_corrected: true, faith_scope: 'OTHER', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  const corrected = shell.correctContact('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await corrected;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance contact correction refuses a different request', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async correctContact() {
        return {request_id: 'other-req', preferred_contact: 'IN_APP', contact_corrected: true, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', preferred_contact: 'IN_APP', contact_corrected: true, live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  const corrected = shell.correctContact('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await corrected;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance contact reload refuses a different request', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async correctContact() {
        return {request_id: 'req-aaaaaaaa', preferred_contact: 'IN_APP', contact_corrected: true, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'other-req', status: 'OPEN', preferred_contact: 'IN_APP', contact_corrected: true, live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  const corrected = shell.correctContact('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await corrected;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance contact correction refuses an emailed channel', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async correctContact() {
        return {request_id: 'req-aaaaaaaa', preferred_contact: 'EMAIL', contact_corrected: true, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', preferred_contact: 'IN_APP', contact_corrected: true, live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  const corrected = shell.correctContact('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await corrected;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance contact reload refuses a dropped correction', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  const shell = createParishAssistanceShell({
    session,
    client: {
      async correctContact() {
        return {request_id: 'req-aaaaaaaa', preferred_contact: 'IN_APP', contact_corrected: true, live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', preferred_contact: 'IN_APP', contact_corrected: false, live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  const corrected = shell.correctContact('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await corrected;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
});

test('Parish assistance contact correction refuses an emergency', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async correctContact() {
        return {request_id: 'req-aaaaaaaa', preferred_contact: 'IN_APP', live_email: false, aid_promised: false, emergency: true};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  const corrected = shell.correctContact('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await corrected;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance contact reload refuses a different summary', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async correctContact() {
        return {request_id: 'req-aaaaaaaa', preferred_contact: 'IN_APP', contact_corrected: true, summary: 'Food box', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', preferred_contact: 'IN_APP', contact_corrected: true, summary: 'Other box', faith_scope: 'CATHOLIC', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  const corrected = shell.correctContact('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await corrected;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance contact reload allows an omitted summary', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async correctContact() {
        return {request_id: 'req-aaaaaaaa', preferred_contact: 'IN_APP', contact_corrected: true, summary: 'Food box', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', preferred_contact: 'IN_APP', contact_corrected: true, faith_scope: 'CATHOLIC', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  const done = await shell.correctContact('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Contact corrected/i);
  assert.equal(reads, 1);
});

test('Parish assistance contact reload refuses a different category', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async correctContact() {
        return {request_id: 'req-aaaaaaaa', preferred_contact: 'IN_APP', contact_corrected: true, category_id: 'cat-aaaaaaaa', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', preferred_contact: 'IN_APP', contact_corrected: true, category_id: 'cat-bbbbbbbb', faith_scope: 'CATHOLIC', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  const corrected = shell.correctContact('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await corrected;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance contact reload allows an omitted category', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async correctContact() {
        return {request_id: 'req-aaaaaaaa', preferred_contact: 'IN_APP', contact_corrected: true, category_id: 'cat-aaaaaaaa', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', preferred_contact: 'IN_APP', contact_corrected: true, faith_scope: 'CATHOLIC', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  const done = await shell.correctContact('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Contact corrected/i);
  assert.equal(reads, 1);
});

test('Parish assistance contact reload refuses a different requester', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async correctContact() {
        return {request_id: 'req-aaaaaaaa', preferred_contact: 'IN_APP', contact_corrected: true, requester_subject: 'subject-aaaaaaaa', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', preferred_contact: 'IN_APP', contact_corrected: true, requester_subject: 'subject-bbbbbbbb', faith_scope: 'CATHOLIC', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  const corrected = shell.correctContact('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await corrected;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance contact reload allows an omitted requester', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async correctContact() {
        return {request_id: 'req-aaaaaaaa', preferred_contact: 'IN_APP', contact_corrected: true, requester_subject: 'subject-aaaaaaaa', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', preferred_contact: 'IN_APP', contact_corrected: true, faith_scope: 'CATHOLIC', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  const done = await shell.correctContact('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Contact corrected/i);
  assert.equal(reads, 1);
});

test('Parish assistance contact reload refuses a different authority note', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async correctContact() {
        return {request_id: 'req-aaaaaaaa', preferred_contact: 'IN_APP', contact_corrected: true, authority_note: 'Seated role', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', preferred_contact: 'IN_APP', contact_corrected: true, authority_note: 'Standing role', faith_scope: 'CATHOLIC', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  const corrected = shell.correctContact('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await corrected;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance contact reload allows an omitted authority note', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async correctContact() {
        return {request_id: 'req-aaaaaaaa', preferred_contact: 'IN_APP', contact_corrected: true, authority_note: 'Seated role', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', preferred_contact: 'IN_APP', contact_corrected: true, faith_scope: 'CATHOLIC', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  const done = await shell.correctContact('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Contact corrected/i);
  assert.equal(reads, 1);
});

test('Parish assistance contact reload refuses a different for self', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async correctContact() {
        return {request_id: 'req-aaaaaaaa', preferred_contact: 'IN_APP', contact_corrected: true, for_self: false, faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', preferred_contact: 'IN_APP', contact_corrected: true, for_self: true, faith_scope: 'CATHOLIC', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  const corrected = shell.correctContact('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await corrected;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance contact reload allows an omitted for self', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async correctContact() {
        return {request_id: 'req-aaaaaaaa', preferred_contact: 'IN_APP', contact_corrected: true, for_self: false, faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', preferred_contact: 'IN_APP', contact_corrected: true, faith_scope: 'CATHOLIC', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  const done = await shell.correctContact('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Contact corrected/i);
  assert.equal(reads, 1);
});

test('Parish assistance contact reload refuses a different created time', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async correctContact() {
        return {request_id: 'req-aaaaaaaa', preferred_contact: 'IN_APP', contact_corrected: true, created_at: 0, faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', preferred_contact: 'IN_APP', contact_corrected: true, created_at: 120, faith_scope: 'CATHOLIC', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  const corrected = shell.correctContact('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await corrected;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance contact reload allows an omitted created time', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async correctContact() {
        return {request_id: 'req-aaaaaaaa', preferred_contact: 'IN_APP', contact_corrected: true, created_at: 0, faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', preferred_contact: 'IN_APP', contact_corrected: true, faith_scope: 'CATHOLIC', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  const done = await shell.correctContact('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Contact corrected/i);
  assert.equal(reads, 1);
});

test('Parish assistance contact reload refuses a different updated time', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async correctContact() {
        return {request_id: 'req-aaaaaaaa', preferred_contact: 'IN_APP', contact_corrected: true, updated_at: 0, faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', preferred_contact: 'IN_APP', contact_corrected: true, updated_at: 120, faith_scope: 'CATHOLIC', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  const corrected = shell.correctContact('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await corrected;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance contact reload allows an omitted updated time', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async correctContact() {
        return {request_id: 'req-aaaaaaaa', preferred_contact: 'IN_APP', contact_corrected: true, updated_at: 0, faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'OPEN', preferred_contact: 'IN_APP', contact_corrected: true, faith_scope: 'CATHOLIC', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  const done = await shell.correctContact('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Contact corrected/i);
  assert.equal(reads, 1);
});

test('Parish assistance contact reload refuses a different status', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async correctContact() {
        return {request_id: 'req-aaaaaaaa', preferred_contact: 'IN_APP', contact_corrected: true, status: 'OPEN', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', status: 'SUBMITTED', preferred_contact: 'IN_APP', contact_corrected: true, faith_scope: 'CATHOLIC', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  const corrected = shell.correctContact('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await corrected;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance contact reload allows an omitted status', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async correctContact() {
        return {request_id: 'req-aaaaaaaa', preferred_contact: 'IN_APP', contact_corrected: true, status: 'OPEN', faith_scope: 'CATHOLIC', live_email: false, aid_promised: false, emergency: false};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'req-aaaaaaaa', preferred_contact: 'IN_APP', contact_corrected: true, faith_scope: 'CATHOLIC', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  const done = await shell.correctContact('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Contact corrected/i);
  assert.equal(reads, 1);
});

test('Parish assistance on-behalf save refuses a different authority note', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'request-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: false,
          category_id: 'cat-aaaaaaaa',
          summary: 'A visit when a minister is free.',
          faith_scope: 'CATHOLIC',
          authority_note: 'A different note.',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        reads += 1;
        return {items: []};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: false, faith_scope: 'CATHOLIC', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  shell.setCategoryId('cat-aaaaaaaa');
  shell.setNotes('A visit when a minister is free.');
  const opened = shell.submitOnBehalf();
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance on-behalf list refuses a different authority note', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const note = 'FAMILY with DIRECT_PERMISSION. Requesting for another person with their consent. No live email. Not dispatched.';
  const shell = createParishAssistanceShell({
    session,
    client: {
      async createRequest() {
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: false, category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', faith_scope: 'CATHOLIC', authority_note: note, live_email: false, emergency: false, aid_promised: false};
      },
      async listMine() {
        return {items: [{request_id: 'request-aaaaaaaa', status: 'SUBMITTED', category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', faith_scope: 'CATHOLIC', authority_note: 'A different note.'}]};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: false, faith_scope: 'CATHOLIC', authority_note: note, live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  shell.setCategoryId('cat-aaaaaaaa');
  shell.setNotes('A visit when a minister is free.');
  const opened = shell.submitOnBehalf();
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance on-behalf reload refuses a different authority note', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const note = 'FAMILY with DIRECT_PERMISSION. Requesting for another person with their consent. No live email. Not dispatched.';
  const shell = createParishAssistanceShell({
    session,
    client: {
      async createRequest() {
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: false, category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', faith_scope: 'CATHOLIC', authority_note: note, live_email: false, emergency: false, aid_promised: false};
      },
      async listMine() {
        return {items: [{request_id: 'request-aaaaaaaa', status: 'SUBMITTED', category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', faith_scope: 'CATHOLIC', authority_note: note}]};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'request-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: false,
          category_id: 'cat-aaaaaaaa',
          summary: 'A visit when a minister is free.',
          faith_scope: 'CATHOLIC',
          authority_note: 'A different note.',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: []
        };
      }
    }
  });
  shell.setCategoryId('cat-aaaaaaaa');
  shell.setNotes('A visit when a minister is free.');
  const opened = shell.submitOnBehalf();
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance on-behalf save refuses a non-Catholic scope', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'request-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: false,
          category_id: 'cat-aaaaaaaa',
          summary: 'A visit when a minister is free.',
          faith_scope: 'OTHER',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        reads += 1;
        return {items: []};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: false, category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', faith_scope: 'CATHOLIC', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  shell.setCategoryId('cat-aaaaaaaa');
  shell.setNotes('A visit when a minister is free.');
  const opened = shell.submitOnBehalf();
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance on-behalf reload refuses a non-Catholic scope', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async createRequest() {
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: false, category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', faith_scope: 'CATHOLIC', live_email: false, emergency: false, aid_promised: false};
      },
      async listMine() {
        return {items: [{request_id: 'request-aaaaaaaa', status: 'SUBMITTED', category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', faith_scope: 'CATHOLIC'}]};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'request-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: false,
          category_id: 'cat-aaaaaaaa',
          summary: 'A visit when a minister is free.',
          faith_scope: 'OTHER',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: []
        };
      }
    }
  });
  shell.setCategoryId('cat-aaaaaaaa');
  shell.setNotes('A visit when a minister is free.');
  const opened = shell.submitOnBehalf();
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance on-behalf save refuses a different summary', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'request-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: false,
          category_id: 'cat-aaaaaaaa',
          summary: 'A different visit.',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        reads += 1;
        return {items: []};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: false, category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  shell.setCategoryId('cat-aaaaaaaa');
  shell.setNotes('A visit when a minister is free.');
  const opened = shell.submitOnBehalf();
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance on-behalf reload refuses a different summary', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async createRequest() {
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: false, category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', live_email: false, emergency: false, aid_promised: false};
      },
      async listMine() {
        return {items: [{request_id: 'request-aaaaaaaa', status: 'SUBMITTED', category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.'}]};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'request-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: false,
          category_id: 'cat-aaaaaaaa',
          summary: 'A different visit.',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: []
        };
      }
    }
  });
  shell.setCategoryId('cat-aaaaaaaa');
  shell.setNotes('A visit when a minister is free.');
  const opened = shell.submitOnBehalf();
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance on-behalf save refuses a different category', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'request-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: false,
          category_id: 'other-cat',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        reads += 1;
        return {items: []};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: false, category_id: 'cat-aaaaaaaa', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  shell.setCategoryId('cat-aaaaaaaa');
  shell.setNotes('A visit when a minister is free.');
  const opened = shell.submitOnBehalf();
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance on-behalf reload refuses a different category', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async createRequest() {
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: false, category_id: 'cat-aaaaaaaa', live_email: false, emergency: false, aid_promised: false};
      },
      async listMine() {
        return {items: [{request_id: 'request-aaaaaaaa', status: 'SUBMITTED', category_id: 'cat-aaaaaaaa'}]};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'request-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: false,
          category_id: 'other-cat',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: []
        };
      }
    }
  });
  shell.setCategoryId('cat-aaaaaaaa');
  shell.setNotes('A visit when a minister is free.');
  const opened = shell.submitOnBehalf();
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance request save refuses a non-Catholic scope', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'request-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: true,
          category_id: 'cat-aaaaaaaa',
          summary: 'A visit when a minister is free.',
          faith_scope: 'OTHER',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        reads += 1;
        return {items: []};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: true, category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', faith_scope: 'CATHOLIC', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  shell.setCategoryId('cat-aaaaaaaa');
  shell.setNotes('A visit when a minister is free.');
  const opened = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance request list refuses a receipt authority note', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'request-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: true,
          category_id: 'cat-aaaaaaaa',
          summary: 'A visit when a minister is free.',
          authority_note: 'Parish office asked.',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {
          items: [{
            request_id: 'request-aaaaaaaa',
            status: 'SUBMITTED',
            for_self: true,
            category_id: 'cat-aaaaaaaa',
            summary: 'A visit when a minister is free.',
            authority_note: 'A different note.',
            faith_scope: 'CATHOLIC',
            live_email: false,
            emergency: false,
            aid_promised: false
          }]
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'request-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: true,
          category_id: 'cat-aaaaaaaa',
          summary: 'A visit when a minister is free.',
          authority_note: 'Parish office asked.',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: []
        };
      }
    }
  });
  shell.setCategoryId('cat-aaaaaaaa');
  shell.setNotes('A visit when a minister is free.');
  const opened = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance request list keeps the request when the receipt authority note is empty', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'request-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: true,
          category_id: 'cat-aaaaaaaa',
          summary: 'A visit when a minister is free.',
          authority_note: '',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {
          items: [{
            request_id: 'request-aaaaaaaa',
            status: 'SUBMITTED',
            for_self: true,
            category_id: 'cat-aaaaaaaa',
            summary: 'A visit when a minister is free.',
            authority_note: 'Parish office asked.',
            faith_scope: 'CATHOLIC',
            live_email: false,
            emergency: false,
            aid_promised: false
          }]
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'request-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: true,
          category_id: 'cat-aaaaaaaa',
          summary: 'A visit when a minister is free.',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: []
        };
      }
    }
  });
  shell.setCategoryId('cat-aaaaaaaa');
  shell.setNotes('A visit when a minister is free.');
  const done = await shell.submitRequest();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Submitted for a human minister/i);
  assert.equal(reads, 1);
});

test('Parish assistance request list keeps the request when the receipt authority note is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'request-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: true,
          category_id: 'cat-aaaaaaaa',
          summary: 'A visit when a minister is free.',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {
          items: [{
            request_id: 'request-aaaaaaaa',
            status: 'SUBMITTED',
            for_self: true,
            category_id: 'cat-aaaaaaaa',
            summary: 'A visit when a minister is free.',
            authority_note: 'Parish office asked.',
            faith_scope: 'CATHOLIC',
            live_email: false,
            emergency: false,
            aid_promised: false
          }]
        };
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'request-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: true,
          category_id: 'cat-aaaaaaaa',
          summary: 'A visit when a minister is free.',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: []
        };
      }
    }
  });
  shell.setCategoryId('cat-aaaaaaaa');
  shell.setNotes('A visit when a minister is free.');
  const done = await shell.submitRequest();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Submitted for a human minister/i);
  assert.equal(reads, 1);
});

test('Parish assistance request list refuses a non-Catholic scope', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async createRequest() {
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: true, category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', faith_scope: 'CATHOLIC', live_email: false, emergency: false, aid_promised: false};
      },
      async listMine() {
        return {items: [{request_id: 'request-aaaaaaaa', status: 'SUBMITTED', category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', faith_scope: 'OTHER'}]};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: true, category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', faith_scope: 'CATHOLIC', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  shell.setCategoryId('cat-aaaaaaaa');
  shell.setNotes('A visit when a minister is free.');
  const opened = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance request reload refuses a different request', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async createRequest() {
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: true, category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', faith_scope: 'CATHOLIC', live_email: false, emergency: false, aid_promised: false};
      },
      async listMine() {
        return {items: []};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'request-other',
          status: 'SUBMITTED',
          for_self: true,
          category_id: 'cat-aaaaaaaa',
          summary: 'A visit when a minister is free.',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: []
        };
      }
    }
  });
  shell.setCategoryId('cat-aaaaaaaa');
  shell.setNotes('A visit when a minister is free.');
  const opened = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance request reload refuses a different authority note', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'request-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: true,
          category_id: 'cat-aaaaaaaa',
          summary: 'A visit when a minister is free.',
          faith_scope: 'CATHOLIC',
          authority_note: 'note-aaaaaaaa',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: []};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'request-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: true,
          category_id: 'cat-aaaaaaaa',
          summary: 'A visit when a minister is free.',
          faith_scope: 'CATHOLIC',
          authority_note: 'note-bbbbbbbb',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: []
        };
      }
    }
  });
  shell.setCategoryId('cat-aaaaaaaa');
  shell.setNotes('A visit when a minister is free.');
  const opened = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance request reload allows an omitted authority note', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'request-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: true,
          category_id: 'cat-aaaaaaaa',
          summary: 'A visit when a minister is free.',
          faith_scope: 'CATHOLIC',
          authority_note: 'note-aaaaaaaa',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        return {items: []};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'request-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: true,
          category_id: 'cat-aaaaaaaa',
          summary: 'A visit when a minister is free.',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: []
        };
      }
    }
  });
  shell.setCategoryId('cat-aaaaaaaa');
  shell.setNotes('A visit when a minister is free.');
  const done = await shell.submitRequest();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Submitted for a human minister/i);
  assert.equal(reads, 1);
});

test('Parish assistance request reload refuses a different requester', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async createRequest() {
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: true, category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', faith_scope: 'CATHOLIC', requester_subject: 'member-aaaaaaaa', live_email: false, emergency: false, aid_promised: false};
      },
      async listMine() {
        return {items: []};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'request-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: true,
          category_id: 'cat-aaaaaaaa',
          summary: 'A visit when a minister is free.',
          faith_scope: 'CATHOLIC',
          requester_subject: 'member-other',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: []
        };
      }
    }
  });
  shell.setCategoryId('cat-aaaaaaaa');
  shell.setNotes('A visit when a minister is free.');
  const opened = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance request reload keeps the request when the requester is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const shell = createParishAssistanceShell({
    session,
    client: {
      async createRequest() {
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: true, category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', faith_scope: 'CATHOLIC', requester_subject: 'member-aaaaaaaa', live_email: false, emergency: false, aid_promised: false};
      },
      async listMine() {
        return {items: [{request_id: 'request-aaaaaaaa', status: 'SUBMITTED', category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.'}]};
      },
      async getRequest() {
        return {
          request_id: 'request-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: true,
          category_id: 'cat-aaaaaaaa',
          summary: 'A visit when a minister is free.',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: []
        };
      }
    }
  });
  shell.setCategoryId('cat-aaaaaaaa');
  shell.setNotes('A visit when a minister is free.');
  const done = await shell.submitRequest();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Submitted for a human minister/i);
});

test('Parish assistance on-behalf reload refuses a different request', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async createRequest() {
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: false, category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', faith_scope: 'CATHOLIC', live_email: false, emergency: false, aid_promised: false};
      },
      async listMine() {
        return {items: []};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'request-other',
          status: 'SUBMITTED',
          for_self: false,
          category_id: 'cat-aaaaaaaa',
          summary: 'A visit when a minister is free.',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: []
        };
      }
    }
  });
  shell.setCategoryId('cat-aaaaaaaa');
  shell.setNotes('A visit when a minister is free.');
  const opened = shell.submitOnBehalf();
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance on-behalf list refuses a different for-self flag', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async createRequest() {
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: false, category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', faith_scope: 'CATHOLIC', requester_subject: 'member-aaaaaaaa', live_email: false, emergency: false, aid_promised: false};
      },
      async listMine() {
        return {items: [{request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: true, category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', requester_subject: 'member-aaaaaaaa'}]};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: false, category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', requester_subject: 'member-aaaaaaaa', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  shell.setCategoryId('cat-aaaaaaaa');
  shell.setNotes('A visit when a minister is free.');
  const opened = shell.submitOnBehalf();
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance on-behalf list keeps the request when for-self is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async createRequest() {
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: false, category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', faith_scope: 'CATHOLIC', requester_subject: 'member-aaaaaaaa', live_email: false, emergency: false, aid_promised: false};
      },
      async listMine() {
        return {items: [{request_id: 'request-aaaaaaaa', status: 'SUBMITTED', category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', requester_subject: 'member-aaaaaaaa'}]};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: false, category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', requester_subject: 'member-aaaaaaaa', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  shell.setCategoryId('cat-aaaaaaaa');
  shell.setNotes('A visit when a minister is free.');
  const done = await shell.submitOnBehalf();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Submitted on behalf of another person/i);
  assert.equal(reads, 1);
});

test('Parish assistance on-behalf list refuses a different requester', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async createRequest() {
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: false, category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', faith_scope: 'CATHOLIC', requester_subject: 'member-aaaaaaaa', live_email: false, emergency: false, aid_promised: false};
      },
      async listMine() {
        return {items: [{request_id: 'request-aaaaaaaa', status: 'SUBMITTED', category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', requester_subject: 'member-other'}]};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: false, category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', requester_subject: 'member-aaaaaaaa', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  shell.setCategoryId('cat-aaaaaaaa');
  shell.setNotes('A visit when a minister is free.');
  const opened = shell.submitOnBehalf();
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance on-behalf list keeps the request when the requester is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async createRequest() {
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: false, category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', faith_scope: 'CATHOLIC', requester_subject: 'member-aaaaaaaa', live_email: false, emergency: false, aid_promised: false};
      },
      async listMine() {
        return {items: [{request_id: 'request-aaaaaaaa', status: 'SUBMITTED', category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.'}]};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: false, category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', requester_subject: 'member-aaaaaaaa', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  shell.setCategoryId('cat-aaaaaaaa');
  shell.setNotes('A visit when a minister is free.');
  const done = await shell.submitOnBehalf();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Submitted on behalf of another person/i);
  assert.equal(reads, 1);
});

test('Parish assistance on-behalf reload refuses a different requester', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async createRequest() {
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: false, category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', faith_scope: 'CATHOLIC', requester_subject: 'member-aaaaaaaa', live_email: false, emergency: false, aid_promised: false};
      },
      async listMine() {
        return {items: []};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'request-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: false,
          category_id: 'cat-aaaaaaaa',
          summary: 'A visit when a minister is free.',
          faith_scope: 'CATHOLIC',
          requester_subject: 'member-other',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: []
        };
      }
    }
  });
  shell.setCategoryId('cat-aaaaaaaa');
  shell.setNotes('A visit when a minister is free.');
  const opened = shell.submitOnBehalf();
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance on-behalf reload keeps the request when the requester is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const shell = createParishAssistanceShell({
    session,
    client: {
      async createRequest() {
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: false, category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', faith_scope: 'CATHOLIC', requester_subject: 'member-aaaaaaaa', live_email: false, emergency: false, aid_promised: false};
      },
      async listMine() {
        return {items: [{request_id: 'request-aaaaaaaa', status: 'SUBMITTED', category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.'}]};
      },
      async getRequest() {
        return {
          request_id: 'request-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: false,
          category_id: 'cat-aaaaaaaa',
          summary: 'A visit when a minister is free.',
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: []
        };
      }
    }
  });
  shell.setCategoryId('cat-aaaaaaaa');
  shell.setNotes('A visit when a minister is free.');
  const done = await shell.submitOnBehalf();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Submitted on behalf of another person/i);
});

test('Parish assistance request reload refuses a non-Catholic scope', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async createRequest() {
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: true, category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', faith_scope: 'CATHOLIC', live_email: false, emergency: false, aid_promised: false};
      },
      async listMine() {
        return {items: [{request_id: 'request-aaaaaaaa', status: 'SUBMITTED', category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', faith_scope: 'CATHOLIC'}]};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'request-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: true,
          category_id: 'cat-aaaaaaaa',
          summary: 'A visit when a minister is free.',
          faith_scope: 'OTHER',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: []
        };
      }
    }
  });
  shell.setCategoryId('cat-aaaaaaaa');
  shell.setNotes('A visit when a minister is free.');
  const opened = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance request save refuses a different summary', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'request-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: true,
          category_id: 'cat-aaaaaaaa',
          summary: 'A different visit.',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        reads += 1;
        return {items: []};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: true, category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  shell.setCategoryId('cat-aaaaaaaa');
  shell.setNotes('A visit when a minister is free.');
  const opened = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance request list refuses a different for-self flag', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async createRequest() {
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: true, category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', faith_scope: 'CATHOLIC', requester_subject: 'member-aaaaaaaa', live_email: false, emergency: false, aid_promised: false};
      },
      async listMine() {
        return {items: [{request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: false, category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', requester_subject: 'member-aaaaaaaa'}]};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: true, category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', requester_subject: 'member-aaaaaaaa', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  shell.setCategoryId('cat-aaaaaaaa');
  shell.setNotes('A visit when a minister is free.');
  const opened = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance request list keeps the request when for-self is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async createRequest() {
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: true, category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', faith_scope: 'CATHOLIC', requester_subject: 'member-aaaaaaaa', live_email: false, emergency: false, aid_promised: false};
      },
      async listMine() {
        return {items: [{request_id: 'request-aaaaaaaa', status: 'SUBMITTED', category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', requester_subject: 'member-aaaaaaaa'}]};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: true, category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', requester_subject: 'member-aaaaaaaa', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  shell.setCategoryId('cat-aaaaaaaa');
  shell.setNotes('A visit when a minister is free.');
  const done = await shell.submitRequest();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Submitted for a human minister/i);
  assert.equal(reads, 1);
});

test('Parish assistance request list refuses a different requester', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async createRequest() {
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: true, category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', faith_scope: 'CATHOLIC', requester_subject: 'member-aaaaaaaa', live_email: false, emergency: false, aid_promised: false};
      },
      async listMine() {
        return {items: [{request_id: 'request-aaaaaaaa', status: 'SUBMITTED', category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', requester_subject: 'member-other'}]};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: true, category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', requester_subject: 'member-aaaaaaaa', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  shell.setCategoryId('cat-aaaaaaaa');
  shell.setNotes('A visit when a minister is free.');
  const opened = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance request list keeps the request when the requester is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async createRequest() {
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: true, category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', faith_scope: 'CATHOLIC', requester_subject: 'member-aaaaaaaa', live_email: false, emergency: false, aid_promised: false};
      },
      async listMine() {
        return {items: [{request_id: 'request-aaaaaaaa', status: 'SUBMITTED', category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.'}]};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: true, category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', requester_subject: 'member-aaaaaaaa', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  shell.setCategoryId('cat-aaaaaaaa');
  shell.setNotes('A visit when a minister is free.');
  const done = await shell.submitRequest();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Submitted for a human minister/i);
  assert.equal(reads, 1);
});

test('Parish assistance request list refuses a different summary', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async createRequest() {
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: true, category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', live_email: false, emergency: false, aid_promised: false};
      },
      async listMine() {
        return {items: [{request_id: 'request-aaaaaaaa', status: 'SUBMITTED', category_id: 'cat-aaaaaaaa', summary: 'A different visit.'}]};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: true, category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  shell.setCategoryId('cat-aaaaaaaa');
  shell.setNotes('A visit when a minister is free.');
  const opened = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance request reload refuses a different summary', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async createRequest() {
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: true, category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.', live_email: false, emergency: false, aid_promised: false};
      },
      async listMine() {
        return {items: [{request_id: 'request-aaaaaaaa', status: 'SUBMITTED', category_id: 'cat-aaaaaaaa', summary: 'A visit when a minister is free.'}]};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'request-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: true,
          category_id: 'cat-aaaaaaaa',
          summary: 'A different visit.',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: []
        };
      }
    }
  });
  shell.setCategoryId('cat-aaaaaaaa');
  shell.setNotes('A visit when a minister is free.');
  const opened = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance request save refuses a different category', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async createRequest() {
        return {
          request_id: 'request-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: true,
          category_id: 'other-cat',
          live_email: false,
          emergency: false,
          aid_promised: false
        };
      },
      async listMine() {
        reads += 1;
        return {items: []};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: true, category_id: 'cat-aaaaaaaa', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  shell.setCategoryId('cat-aaaaaaaa');
  shell.setNotes('A visit when a minister is free.');
  const opened = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance request list refuses a different category', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async createRequest() {
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: true, category_id: 'cat-aaaaaaaa', live_email: false, emergency: false, aid_promised: false};
      },
      async listMine() {
        return {items: [{request_id: 'request-aaaaaaaa', status: 'SUBMITTED', category_id: 'other-cat'}]};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: true, category_id: 'cat-aaaaaaaa', live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  shell.setCategoryId('cat-aaaaaaaa');
  shell.setNotes('A visit when a minister is free.');
  const opened = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance request reload refuses a different category', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async createRequest() {
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: true, category_id: 'cat-aaaaaaaa', live_email: false, emergency: false, aid_promised: false};
      },
      async listMine() {
        return {items: [{request_id: 'request-aaaaaaaa', status: 'SUBMITTED', category_id: 'cat-aaaaaaaa'}]};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'request-aaaaaaaa',
          status: 'SUBMITTED',
          for_self: true,
          category_id: 'other-cat',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: []
        };
      }
    }
  });
  shell.setCategoryId('cat-aaaaaaaa');
  shell.setNotes('A visit when a minister is free.');
  const opened = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance request save refuses a status that is not submitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async createRequest() {
        return {request_id: 'request-aaaaaaaa', status: 'ASSIGNED', for_self: true, live_email: false, emergency: false, aid_promised: false};
      },
      async listMine() {
        reads += 1;
        return {items: []};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: true, live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  shell.setCategoryId('cat-aaaaaaaa');
  shell.setNotes('A visit when a minister is free.');
  const opened = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance request reload refuses a request for someone else', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async createRequest() {
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: true, live_email: false, emergency: false, aid_promised: false};
      },
      async listMine() {
        return {items: [{request_id: 'request-aaaaaaaa', status: 'SUBMITTED'}]};
      },
      async getRequest() {
        reads += 1;
        return {request_id: 'request-aaaaaaaa', status: 'SUBMITTED', for_self: false, live_email: false, emergency: false, aid_promised: false, public_directory: false, notices: []};
      }
    }
  });
  shell.setCategoryId('cat-aaaaaaaa');
  shell.setNotes('A visit when a minister is free.');
  const opened = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 1);
});

test('Parish assistance request save refuses live email on the write', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  let reads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async createRequest() {
        return {request_id: 'request-aaaaaaaa', live_email: true, emergency: false, aid_promised: false};
      },
      async listMine() {
        reads += 1;
        return {items: []};
      },
      async getRequest() {
        reads += 1;
        return {
          request_id: 'request-aaaaaaaa',
          live_email: false,
          emergency: false,
          aid_promised: false,
          public_directory: false,
          notices: []
        };
      }
    }
  });
  shell.setCategoryId('cat-aaaaaaaa');
  shell.setNotes('A visit when a minister is free.');
  const opened = shell.submitRequest();
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(reads, 0);
});

test('Parish assistance schedule conflict screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Pat'});
  const shell = createParishAssistanceShell({
    session,
    client: {
      async listCategories() { return {items: []}; }
    }
  });
  const opened = shell.openScheduleConflict('');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'schedule-conflict');
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.equal(done.selectedScheduleConflict, null);
  assert.match(done.emptyLabel, /scheduler conflict first/i);
});

test('Parish assistance assignment reload refuses a different responder id', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async assign() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_id: 'resp-aaaaaaaa',
          responder_subject: 'member-aaaaaaaa',
          responder_role: 'PRIEST',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        return {live_email: false, emergency: false, open_requests: [], proposed_assignments: [], accepted_assignments: []};
      },
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_id: 'resp-bbbbbbbb',
          responder_subject: 'member-aaaaaaaa',
          responder_role: 'PRIEST',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      }
    }
  });
  const saved = shell.assignOpen('req-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(assignmentReads, 1);
});

test('Parish assistance assignment reload refuses an empty responder id', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async assign() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_id: '',
          responder_subject: 'member-aaaaaaaa',
          responder_role: 'PRIEST',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        return {live_email: false, emergency: false, open_requests: [], proposed_assignments: [], accepted_assignments: []};
      },
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_id: 'resp-aaaaaaaa',
          responder_subject: 'member-aaaaaaaa',
          responder_role: 'PRIEST',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      }
    }
  });
  const done = await shell.assignOpen('req-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(assignmentReads, 1);
});

test('Parish assistance assignment reload keeps the assignment when the responder id is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async assign() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_subject: 'member-aaaaaaaa',
          responder_role: 'PRIEST',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        return {
          live_email: false,
          emergency: false,
          open_requests: [],
          proposed_assignments: [{
            assignment_id: 'asg-aaaaaaaa',
            request_id: 'req-aaaaaaaa',
            responder_subject: 'member-aaaaaaaa',
            responder_role: 'PRIEST',
            reason: 'Human coordinator assigned a verified priest. No availability promise.',
            state: 'PROPOSED'
          }],
          accepted_assignments: []
        };
      },
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_id: 'resp-aaaaaaaa',
          responder_subject: 'member-aaaaaaaa',
          responder_role: 'PRIEST',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      }
    }
  });
  const done = await shell.assignOpen('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Email queued, not sent/i);
  assert.equal(assignmentReads, 1);
});

test('Parish assistance assignment reload refuses a different verification snapshot', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async assign() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_id: 'resp-aaaaaaaa',
          responder_subject: 'member-aaaaaaaa',
          responder_role: 'PRIEST',
          verification_snapshot_hash: 'hash-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        return {live_email: false, emergency: false, open_requests: [], proposed_assignments: [], accepted_assignments: []};
      },
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_id: 'resp-aaaaaaaa',
          responder_subject: 'member-aaaaaaaa',
          responder_role: 'PRIEST',
          verification_snapshot_hash: 'hash-bbbbbbbb',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      }
    }
  });
  const done = await shell.assignOpen('req-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(assignmentReads, 1);
});

test('Parish assistance assignment reload refuses an empty verification snapshot', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async assign() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_id: 'resp-aaaaaaaa',
          responder_subject: 'member-aaaaaaaa',
          responder_role: 'PRIEST',
          verification_snapshot_hash: '',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        return {live_email: false, emergency: false, open_requests: [], proposed_assignments: [], accepted_assignments: []};
      },
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_id: 'resp-aaaaaaaa',
          responder_subject: 'member-aaaaaaaa',
          responder_role: 'PRIEST',
          verification_snapshot_hash: 'hash-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      }
    }
  });
  const done = await shell.assignOpen('req-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(assignmentReads, 1);
});

test('Parish assistance assignment reload keeps the assignment when the verification snapshot is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async assign() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_id: 'resp-aaaaaaaa',
          responder_subject: 'member-aaaaaaaa',
          responder_role: 'PRIEST',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        return {
          live_email: false,
          emergency: false,
          open_requests: [],
          proposed_assignments: [{
            assignment_id: 'asg-aaaaaaaa',
            request_id: 'req-aaaaaaaa',
            responder_id: 'resp-aaaaaaaa',
            responder_subject: 'member-aaaaaaaa',
            responder_role: 'PRIEST',
            reason: 'Human coordinator assigned a verified priest. No availability promise.',
            state: 'PROPOSED'
          }],
          accepted_assignments: []
        };
      },
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_id: 'resp-aaaaaaaa',
          responder_subject: 'member-aaaaaaaa',
          responder_role: 'PRIEST',
          verification_snapshot_hash: 'hash-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      }
    }
  });
  const done = await shell.assignOpen('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Email queued, not sent/i);
  assert.equal(assignmentReads, 1);
});

test('Parish assistance assignment reload refuses a different content hash', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async assign() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_id: 'resp-aaaaaaaa',
          responder_subject: 'member-aaaaaaaa',
          responder_role: 'PRIEST',
          verification_snapshot_hash: 'hash-aaaaaaaa',
          content_hash: 'hash-cccccccc',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        return {live_email: false, emergency: false, open_requests: [], proposed_assignments: [], accepted_assignments: []};
      },
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_id: 'resp-aaaaaaaa',
          responder_subject: 'member-aaaaaaaa',
          responder_role: 'PRIEST',
          verification_snapshot_hash: 'hash-aaaaaaaa',
          content_hash: 'hash-dddddddd',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      }
    }
  });
  const done = await shell.assignOpen('req-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(assignmentReads, 1);
});

test('Parish assistance assignment reload refuses an empty content hash', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async assign() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_id: 'resp-aaaaaaaa',
          responder_subject: 'member-aaaaaaaa',
          responder_role: 'PRIEST',
          verification_snapshot_hash: 'hash-aaaaaaaa',
          content_hash: '',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        return {live_email: false, emergency: false, open_requests: [], proposed_assignments: [], accepted_assignments: []};
      },
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_id: 'resp-aaaaaaaa',
          responder_subject: 'member-aaaaaaaa',
          responder_role: 'PRIEST',
          verification_snapshot_hash: 'hash-aaaaaaaa',
          content_hash: 'hash-cccccccc',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      }
    }
  });
  const done = await shell.assignOpen('req-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live email/i);
  assert.equal(assignmentReads, 1);
});

test('Parish assistance assignment reload keeps the assignment when the content hash is omitted', async () => {
  const session = createLocalSession({appId: 'parish-assistance', storage: memoryStorage()});
  session.signIn({displayName: 'Ada'});
  let assignmentReads = 0;
  const shell = createParishAssistanceShell({
    session,
    client: {
      async assign() {
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_id: 'resp-aaaaaaaa',
          responder_subject: 'member-aaaaaaaa',
          responder_role: 'PRIEST',
          verification_snapshot_hash: 'hash-aaaaaaaa',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          faith_scope: 'CATHOLIC',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      },
      async ministerQueue() {
        return {
          live_email: false,
          emergency: false,
          open_requests: [],
          proposed_assignments: [{
            assignment_id: 'asg-aaaaaaaa',
            request_id: 'req-aaaaaaaa',
            responder_id: 'resp-aaaaaaaa',
            responder_subject: 'member-aaaaaaaa',
            responder_role: 'PRIEST',
            verification_snapshot_hash: 'hash-aaaaaaaa',
            reason: 'Human coordinator assigned a verified priest. No availability promise.',
            state: 'PROPOSED'
          }],
          accepted_assignments: []
        };
      },
      async getAssignment() {
        assignmentReads += 1;
        return {
          assignment_id: 'asg-aaaaaaaa',
          request_id: 'req-aaaaaaaa',
          responder_id: 'resp-aaaaaaaa',
          responder_subject: 'member-aaaaaaaa',
          responder_role: 'PRIEST',
          verification_snapshot_hash: 'hash-aaaaaaaa',
          content_hash: 'hash-cccccccc',
          reason: 'Human coordinator assigned a verified priest. No availability promise.',
          state: 'PROPOSED',
          assignment_phase: 'PROPOSED',
          scheduler_active: false,
          faith_scope: 'CATHOLIC',
          live_email: false,
          emergency: false,
          in_service: false,
          full_notes: false,
          restricted_notes: true,
          notes_redacted: true
        };
      }
    }
  });
  const done = await shell.assignOpen('req-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Email queued, not sent/i);
  assert.equal(assignmentReads, 1);
});
