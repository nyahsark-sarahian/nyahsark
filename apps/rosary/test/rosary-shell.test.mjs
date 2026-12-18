import test from 'node:test';
import assert from 'node:assert/strict';
import {createLocalSession, memoryStorage} from '../../shared/session.mjs';
import {createLocalNativeApi} from '../../shared/dev-api.mjs';
import {createRosaryApi} from '../src/client.mjs';
import {createRosaryShell, describeBead, TOTAL_BEADS} from '../src/shell.mjs';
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
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  const client = createRosaryApi({
    baseUrl: 'http://rosary.local',
    fetchImpl: (url, init) => api.handle(new Request(url, init)),
    getSubject: () => session.getSession()?.subject
  });
  const shell = createRosaryShell({session, client});
  return {api, shell, session, client};
}

function deferred() {
  let resolve;
  const promise = new Promise((ok) => { resolve = ok; });
  return {promise, resolve};
}

test('Rosary bead loop labels decades without hardware claims', () => {
  const intro = describeBead(0, 'Joyful');
  assert.equal(intro.prayerName, 'Sign of the Cross');
  assert.equal(intro.decadeName, 'Introduction');
  const firstDecade = describeBead(6, 'Joyful');
  assert.equal(firstDecade.prayerName, 'Our Father');
  assert.equal(firstDecade.decade, 1);
  assert.equal(firstDecade.mysteryTitle, 'The Annunciation');
  const luminous = describeBead(17, 'Luminous');
  assert.equal(luminous.decade, 2);
  assert.equal(luminous.mysteryTitle, 'The Wedding at Cana');
  const last = describeBead(TOTAL_BEADS, 'Sorrowful');
  assert.equal(last.decade, 5);
  assert.equal(last.mysteryTitle, 'The Crucifixion');
});

test('Rosary member prayer UI uses Worker sessions and never claims hardware', async () => {
  const {api, shell} = await live();
  try {
    assert.equal(shell.getView().phase, 'empty');
    assert.match(shell.getView().emptyLabel, /display name/i);
    const tooSoonAdvance = await shell.advanceBead();
    assert.equal(tooSoonAdvance.route, 'sign-in');
    assert.equal(tooSoonAdvance.phase, 'error');
    assert.match(tooSoonAdvance.error, /expired/i);
    const blank = await shell.signIn();
    assert.equal(blank.phase, 'error');
    assert.match(blank.error, /display name/i);
    shell.setDisplayName('Maria');
    const home = await shell.signIn();
    assert.equal(home.route, 'account');
    assert.equal(home.phase, 'success');
    const dashboard = await shell.refreshDashboard();
    assert.equal(dashboard.route, 'home');
    assert.equal(dashboard.phase, 'success');
    assert.equal(dashboard.prayer, null);
    assert.equal(dashboard.devices.length, 0);
    assert.ok(dashboard.capabilities.some((item) => item.model_code === 'sandbox-bead' && item.pairing_supported === true && item.lighting_supported === false && item.offline_prayer_supported === true));
    assert.equal(dashboard.capabilities.every((item) => item.hardware !== true && item.illuminated !== true && item.lighting !== true), true);
    assert.equal(dashboard.groups.length, 0);
    assert.ok(dashboard.openGroups.some((item) => item.public_slug === 'local-sandbox-circle' && item.group_kind === 'PARISH'));
    assert.equal(dashboard.reminders.local_hour, 8);
    assert.equal(dashboard.reminders.timezone, 'America/New_York');
    assert.equal(dashboard.reminders.channel, 'NONE');
    assert.equal(dashboard.reminders.live_email, false);
    assert.equal(dashboard.hardware.lighting, false);
    const sandboxLive = dashboard.liveSessions.find((item) => item.public_slug === 'local-sandbox-live');
    assert.equal(sandboxLive.mystery_set, 'JOYFUL');
    assert.equal(sandboxLive.participants, undefined);
    assert.equal(sandboxLive.participant_names, undefined);
    assert.equal(sandboxLive.individual_enumeration, false);
    assert.equal(home.account.storefront_inferred, false);
    assert.equal(home.hardware.available, false);
    const openedAccount = await shell.openAccount(home.account.account_id);
    assert.equal(openedAccount.route, 'account');
    assert.equal(openedAccount.account.account_id, home.account.account_id);
    assert.equal(openedAccount.account.hardware, false);
    assert.equal(openedAccount.account.illuminated, false);
    const emptyAccount = await shell.openAccount('');
    assert.equal(emptyAccount.route, 'account');
    assert.equal(emptyAccount.phase, 'empty');
    assert.match(emptyAccount.emptyLabel, /prayer account first/i);
    const missingAccount = await shell.openAccount('missing-account-0001');
    assert.equal(missingAccount.phase, 'error');
    await shell.refreshAccount();
    shell.selectMystery('Luminous');
    const started = await shell.startPray();
    assert.equal(started.route, 'pray');
    assert.equal(started.prayer.mystery_set, 'LUMINOUS');
    assert.equal(started.prayer.illuminated, false);
    assert.equal(started.prayer.bead_index, 0);
    assert.equal(started.beadGuide.prayerName, 'Sign of the Cross');
    assert.equal(started.beadGuide.decadeName, 'Introduction');
    assert.equal(started.canAdvance, true);
    assert.equal(started.canComplete, false);
    assert.equal(started.prayerComplete, false);
    assert.equal(started.canResume, true);
    assert.equal(started.offlineCheckpoint, true);
    const reloadedPray = await shell.reloadPray(started.prayer.session_id);
    assert.equal(reloadedPray.route, 'pray');
    assert.equal(reloadedPray.prayer.session_id, started.prayer.session_id);
    assert.equal(reloadedPray.prayer.bead_index, 0);
    assert.equal(reloadedPray.prayer.illuminated, false);
    const missingPray = await shell.reloadPray('missing-session-0001');
    assert.equal(missingPray.phase, 'error');
    const emptyPray = await shell.reloadPray('');
    assert.equal(emptyPray.route, 'pray');
    assert.equal(emptyPray.phase, 'empty');
    assert.match(emptyPray.emptyLabel, /prayer session first/i);
    await shell.reloadPray(started.prayer.session_id);
    const tooSoon = await shell.completePray();
    assert.equal(tooSoon.phase, 'error');
    assert.match(tooSoon.error, /incomplete/i);
    const advanced = await shell.advanceBead();
    assert.equal(advanced.prayer.bead_index, 1);
    const homeMid = shell.openHome();
    assert.match(homeMid.status, /in progress/i);
    const dashboardMid = await shell.refreshDashboard();
    assert.equal(dashboardMid.route, 'home');
    assert.equal(dashboardMid.prayer.session_id, started.prayer.session_id);
    assert.equal(dashboardMid.prayer.bead_index, 1);
    assert.equal(dashboardMid.canResume, true);
    const resumed = shell.resumePray();
    assert.equal(resumed.route, 'pray');
    assert.equal(resumed.prayer.bead_index, 1);
    assert.equal(resumed.canResume, true);
    for (let bead = advanced.prayer.bead_index; bead < TOTAL_BEADS; bead += 1) {
      await shell.advanceBead();
    }
    const lastBead = shell.getView();
    assert.equal(lastBead.prayer.bead_index, TOTAL_BEADS);
    assert.equal(lastBead.canAdvance, false);
    assert.equal(lastBead.canComplete, true);
    const completed = await shell.completePray();
    assert.equal(completed.phase, 'success');
    assert.equal(completed.prayer.status, 'COMPLETED');
    assert.equal(completed.prayerComplete, true);
    const homeDone = shell.openHome();
    assert.equal(homeDone.route, 'home');
    assert.equal(homeDone.canResume, false);
    assert.equal(homeDone.prayer.status, 'COMPLETED');
    const openedCompleted = await shell.reloadPray(homeDone.prayer.session_id);
    assert.equal(openedCompleted.route, 'pray');
    assert.equal(openedCompleted.prayer.status, 'COMPLETED');
    assert.equal(openedCompleted.prayer.session_id, completed.prayer.session_id);
    assert.equal(openedCompleted.prayer.illuminated, false);
    assert.equal(openedCompleted.prayer.hardware, false);
    assert.equal(completed.canAdvance, false);
    assert.equal(completed.canComplete, false);
    assert.equal(completed.hardware.lighting, false);
    const afterComplete = await shell.advanceBead();
    assert.equal(afterComplete.phase, 'error');
    assert.match(afterComplete.error, /already completed/i);
    const devices = await shell.openDevices();
    assert.equal(devices.route, 'devices');
    assert.equal(devices.phase, 'success');
    assert.equal(devices.devices.length, 0);
    assert.ok(devices.capabilities.some((item) => item.model_code === 'sandbox-bead' && item.pairing_supported && item.lighting_supported === false && item.offline_prayer_supported === true));
    assert.ok(devices.capabilities.every((item) => item.hardware !== true && item.illuminated !== true && item.lighting !== true));
    assert.equal(devices.hardware.available, false);
    assert.equal(devices.hardware.lighting, false);
    assert.match(devices.status, /Supported hardware matrix/i);
    const emptyDevice = await shell.openDevice('');
    assert.equal(emptyDevice.route, 'device');
    assert.equal(emptyDevice.phase, 'empty');
    assert.match(emptyDevice.emptyLabel, /recorded device/i);
    const missingDevice = await shell.openDevice('missing-device-0001');
    assert.equal(missingDevice.phase, 'error');
    const capabilities = await shell.openCapabilities();
    assert.equal(capabilities.route, 'capabilities');
    assert.equal(capabilities.phase, 'success');
    assert.ok(capabilities.capabilities.some((item) => item.pairing_supported && !item.lighting_supported));
    assert.equal(capabilities.hardware.lighting, false);
    const lightingOff = capabilities.capabilities.find((item) => item.pairing_supported && !item.lighting_supported);
    const openedCapability = await shell.openCapability(lightingOff.capability_id);
    assert.equal(openedCapability.route, 'capability');
    assert.equal(openedCapability.phase, 'success');
    assert.equal(openedCapability.selectedCapability.capability_id, lightingOff.capability_id);
    assert.equal(openedCapability.selectedCapability.hardware, false);
    assert.equal(openedCapability.selectedCapability.illuminated, false);
    assert.equal(lightingOff.model_code, 'sandbox-bead');
    assert.equal(lightingOff.offline_prayer_supported, true);
    assert.equal(openedCapability.selectedCapability.model_code, 'sandbox-bead');
    assert.equal(openedCapability.selectedCapability.offline_prayer_supported, true);
    const emptyCapability = await shell.openCapability('');
    assert.equal(emptyCapability.route, 'capability');
    assert.equal(emptyCapability.phase, 'empty');
    assert.match(emptyCapability.emptyLabel, /recorded capability/i);
    const missingCapability = await shell.openCapability('missing-capability-0001');
    assert.equal(missingCapability.phase, 'error');
    const reloaded = await shell.refreshAccount();
    assert.equal(reloaded.route, 'account');
    assert.equal(reloaded.account.account_id, home.account.account_id);
    assert.equal(reloaded.account.storefront_inferred, false);
    const paired = await shell.pairDevice();
    assert.equal(paired.phase, 'success');
    assert.equal(paired.route, 'device');
    assert.equal(paired.selectedDevice.hardware_claim_verified, false);
    assert.equal(paired.devices[0].hardware_claim_verified, false);
    assert.equal(paired.hardware.lighting, false);
    assert.equal(paired.hardware.illuminated, false);
    const openedDevice = await shell.openDevice(paired.selectedDevice.device_id);
    assert.equal(openedDevice.route, 'device');
    assert.equal(openedDevice.phase, 'success');
    assert.equal(openedDevice.selectedDevice.hardware_claim_verified, false);
    assert.equal(openedDevice.selectedDevice.lighting, false);
    assert.equal(openedDevice.selectedDevice.model_code, 'sandbox-bead');
    assert.equal(paired.devices[0].model_code, 'sandbox-bead');
    const deviceHome = await shell.refreshDashboard();
    assert.equal(deviceHome.route, 'home');
    assert.equal(deviceHome.devices[0].model_code, 'sandbox-bead');
    assert.equal(deviceHome.devices[0].lighting, false);
    const diagnostic = await shell.openDeviceDiagnostic(paired.selectedDevice.device_id);
    assert.equal(diagnostic.route, 'device-notice');
    assert.equal(diagnostic.selectedDeviceNotice.live_email, false);
    assert.equal(diagnostic.selectedDeviceNotice.channel, 'IN_APP_QUEUED');
    assert.match(diagnostic.status, /diagnostic/i);
    assert.match(diagnostic.status, /lighting unavailable/i);
    assert.equal(diagnostic.hardware.lighting, false);
    assert.equal(diagnostic.deviceNotices.length >= 1, true);
    assert.equal(diagnostic.deviceNotices[0].channel, 'IN_APP_QUEUED');
    assert.equal(diagnostic.deviceNotices[0].live_email, false);
    const notice = await shell.openDeviceNotice(diagnostic.deviceNotices[0].notice_id);
    assert.equal(notice.route, 'device-notice');
    assert.equal(notice.phase, 'success');
    assert.equal(notice.selectedDeviceNotice.live_email, false);
    assert.equal(notice.selectedDeviceNotice.hardware, false);
    assert.equal(notice.selectedDeviceNotice.channel, 'IN_APP_QUEUED');
    const blankNotice = await shell.openDeviceNotice('');
    assert.equal(blankNotice.phase, 'empty');
    assert.match(blankNotice.emptyLabel, /maintenance notice first/i);
    const lightingRefused = await shell.requestLighting(paired.selectedDevice.device_id);
    assert.equal(lightingRefused.phase, 'success');
    assert.equal(lightingRefused.selectedDevice.lighting, false);
    assert.match(lightingRefused.status, /lighting command refused/i);
    const claimRefused = await shell.refuseClaimProof(paired.selectedDevice.device_id);
    assert.equal(claimRefused.phase, 'success');
    assert.equal(claimRefused.selectedDevice.hardware_claim_verified, false);
    assert.match(claimRefused.status, /claim-proof refused/i);
    const refusedLight = await shell.refuseLightingPair();
    assert.equal(refusedLight.phase, 'error');
    assert.match(refusedLight.error, /lighting/i);
    const disconnected = await shell.disconnectDevice(paired.selectedDevice.device_id);
    assert.equal(disconnected.phase, 'success');
    assert.equal(disconnected.selectedDevice.connection_status, 'DISCONNECTED');
    assert.equal(disconnected.selectedDevice.paired, false);
    assert.equal(disconnected.hardware.lighting, false);
  } finally {
    api.close();
  }
});

test('Rosary groups, coordinated prayer, and reminders refuse live email', async () => {
  const {api, shell, session, client} = await live();
  try {
    shell.setDisplayName('Maria');
    await shell.signIn();
    const listed = await shell.openGroups();
    assert.equal(listed.phase, 'success');
    assert.equal(listed.groups.length, 0);
    assert.match(listed.emptyLabel, /prayer group/i);
    assert.ok(listed.openGroups.some((item) => item.public_slug === 'local-sandbox-circle' && item.group_kind === 'PARISH'));
    const joined = await shell.joinOpenGroup(listed.openGroups[0].group_id);
    assert.ok(joined.groups.some((item) => item.public_slug === 'local-sandbox-circle'));
    assert.equal(joined.route, 'group');
    assert.equal(joined.selectedGroup.public_slug, 'local-sandbox-circle');
    assert.equal(joined.selectedGroup.role, 'MEMBER');
    assert.equal(joined.selectedGroup.membership_status, 'ACTIVE');
    assert.equal(joined.hardware.available, false);
    const openedGroup = await shell.openGroup(joined.selectedGroup.group_id);
    assert.equal(openedGroup.route, 'group');
    assert.equal(openedGroup.phase, 'success');
    const left = await shell.leaveGroup(joined.selectedGroup.group_id);
    assert.equal(left.selectedGroup.membership_status, 'LEFT');
    assert.equal(left.groups.some((item) => item.group_id === joined.selectedGroup.group_id), false);
    assert.equal(left.hardware.available, false);
    const rejoined = await shell.joinOpenGroup(joined.selectedGroup.group_id);
    assert.equal(rejoined.selectedGroup.membership_status, 'ACTIVE');
    assert.ok(rejoined.groups.some((item) => item.group_id === joined.selectedGroup.group_id));
    const emptyGroup = await shell.openGroup('');
    assert.equal(emptyGroup.route, 'group');
    assert.equal(emptyGroup.phase, 'empty');
    assert.match(emptyGroup.emptyLabel, /prayer group/i);
    const missingGroup = await shell.openGroup('missing-group-0001');
    assert.equal(missingGroup.phase, 'error');
    shell.setGroupName('Local prayer circle');
    const created = await shell.createGroup();
    assert.equal(created.phase, 'success');
    assert.equal(created.route, 'group');
    assert.equal(created.selectedGroup.group_kind, 'PRIVATE');
    assert.equal(created.selectedGroup.role, 'OWNER');
    assert.equal(created.selectedGroup.membership_status, 'ACTIVE');
    const invited = await shell.inviteToGroup(created.selectedGroup.group_id);
    assert.equal(invited.groupInvites.length >= 1, true);
    const reopenedGroup = await shell.openGroup(created.selectedGroup.group_id);
    assert.equal(reopenedGroup.route, 'group');
    assert.ok(reopenedGroup.groupInvites.some((item) => item.invite_id === invited.groupInvites[0].invite_id));
    assert.equal(invited.groupInvites[0].live_email, false);
    assert.equal(invited.groupInvites[0].status, 'IN_APP_QUEUED');
    assert.match(invited.status, /no live email/i);
    assert.equal(invited.route, 'group-invite');
    assert.equal(invited.selectedGroupInvite.live_email, false);
    assert.equal(invited.selectedGroupInvite.hardware, false);
    const inviteInspect = await shell.openGroupInvite(invited.groupInvites[0].invite_id);
    assert.equal(inviteInspect.route, 'group-invite');
    assert.equal(inviteInspect.phase, 'success');
    assert.equal(inviteInspect.selectedGroupInvite.invite_id, invited.groupInvites[0].invite_id);
    assert.equal(inviteInspect.selectedGroupInvite.live_email, false);
    assert.equal(inviteInspect.selectedGroupInvite.hardware, false);
    const blankInvite = await shell.openGroupInvite('');
    assert.equal(blankInvite.phase, 'empty');
    assert.match(blankInvite.emptyLabel, /in-app invite first/i);
    const acceptedInvite = await shell.acceptGroupInvite(created.selectedGroup.group_id, invited.groupInvites[0].invite_id);
    assert.equal(acceptedInvite.groupInvites[0].status, 'ACCEPTED');
    assert.equal(acceptedInvite.groupInvites[0].live_email, false);
    assert.equal(acceptedInvite.route, 'group-invite');
    assert.equal(acceptedInvite.selectedGroupInvite.status, 'ACCEPTED');
    assert.equal(acceptedInvite.selectedGroupInvite.live_email, false);
    const secondInvite = await shell.inviteToGroup(created.selectedGroup.group_id);
    const queued = secondInvite.groupInvites.find((item) => item.status === 'IN_APP_QUEUED');
    const declinedInvite = await shell.declineGroupInvite(created.selectedGroup.group_id, queued.invite_id);
    assert.ok(declinedInvite.groupInvites.some((item) => item.status === 'DECLINED'));
    assert.equal(declinedInvite.groupInvites.every((item) => item.live_email === false), true);
    assert.equal(declinedInvite.route, 'group-invite');
    assert.equal(declinedInvite.selectedGroupInvite.status, 'DECLINED');
    assert.equal(declinedInvite.selectedGroupInvite.hardware, false);
    assert.ok(created.groups.some((item) => item.group_kind === 'PRIVATE'));
    assert.equal(created.hardware.available, false);
    const organization = await shell.createOrganizationGroup();
    assert.ok(organization.groups.some((item) => item.group_kind === 'ORGANIZATION'));
    assert.equal(organization.route, 'group');
    assert.equal(organization.selectedGroup.group_kind, 'ORGANIZATION');
    assert.equal(organization.hardware.available, false);
    const parishGroup = await shell.createParishGroup();
    assert.equal(parishGroup.selectedGroup.group_kind, 'PARISH');
    assert.ok(parishGroup.groups.some((item) => item.group_kind === 'PARISH'));
    assert.ok(parishGroup.openGroups.some((item) => item.group_id === parishGroup.selectedGroup.group_id));
    assert.equal(parishGroup.hardware.available, false);
    const reminders = await shell.openReminders();
    assert.equal(reminders.reminders.channel, 'NONE');
    assert.equal(reminders.reminders.delivery_guaranteed, false);
    assert.equal(reminders.reminders.local_hour, 8);
    assert.equal(reminders.reminders.timezone, 'America/New_York');
    assert.equal(reminders.reminders.quiet_hours_start, null);
    const saved = await shell.saveRemindersOff();
    assert.equal(saved.route, 'reminder');
    assert.equal(saved.reminders.enabled, false);
    assert.equal(saved.reminders.live_email, false);
    const openedReminder = await shell.openReminder(saved.reminders.preference_id);
    assert.equal(openedReminder.route, 'reminder');
    assert.equal(openedReminder.phase, 'success');
    assert.equal(openedReminder.reminders.preference_id, saved.reminders.preference_id);
    assert.equal(openedReminder.reminders.channel, 'NONE');
    const emptyReminder = await shell.openReminder('');
    assert.equal(emptyReminder.route, 'reminder');
    assert.equal(emptyReminder.phase, 'empty');
    assert.match(emptyReminder.emptyLabel, /reminder preference first/i);
    const missingReminder = await shell.openReminder('missing-reminder-0001');
    assert.equal(missingReminder.phase, 'error');
    await shell.openReminder(saved.reminders.preference_id);
    const quiet = await shell.saveQuietHours();
    assert.equal(quiet.route, 'reminder');
    assert.equal(quiet.reminders.quiet_hours_start, 22);
    assert.equal(quiet.reminders.quiet_hours_end, 6);
    assert.equal(quiet.reminders.local_hour, 8);
    const listedQuiet = await shell.openReminders();
    assert.equal(listedQuiet.reminders.quiet_hours_start, 22);
    assert.equal(listedQuiet.reminders.quiet_hours_end, 6);
    assert.equal(listedQuiet.reminders.timezone, 'America/New_York');
    assert.equal(quiet.reminders.channel, 'NONE');
    shell.selectReminderCadence('WEEKLY');
    const weekly = await shell.saveWeeklyReminders();
    assert.equal(weekly.route, 'reminder');
    assert.equal(weekly.reminders.cadence, 'WEEKLY');
    assert.equal(weekly.reminderCadence, 'WEEKLY');
    assert.equal(weekly.reminders.channel, 'NONE');
    assert.equal(weekly.reminders.enabled, false);
    assert.equal(weekly.reminders.live_email, false);
    const reloadedWeekly = await shell.openReminder(weekly.reminders.preference_id);
    assert.equal(reloadedWeekly.reminders.cadence, 'WEEKLY');
    const refused = await shell.refuseEmailReminder();
    assert.equal(refused.phase, 'error');
    assert.match(refused.error, /refus/i);
    const refusedPush = await shell.refusePushReminder();
    assert.equal(refusedPush.phase, 'error');
    assert.match(refusedPush.error, /refus/i);
    const liveListed = await shell.openLiveSessions();
    assert.equal(liveListed.route, 'live');
    assert.equal(liveListed.phase, 'success');
    const sandboxLive = liveListed.liveSessions.find((item) => item.public_slug === 'local-sandbox-live');
    assert.equal(sandboxLive.mystery_set, 'JOYFUL');
    assert.equal(sandboxLive.status, 'LIVE');
    assert.equal(sandboxLive.starts_at, 1900000000);
    assert.equal(liveListed.liveSessions[0].individual_enumeration, false);
    assert.equal(typeof liveListed.worldwideParticipantCount, 'number');
    assert.equal(liveListed.hardware.crucifix_counts, false);
    assert.match(liveListed.status, /crucifix counts unavailable/i);
    const peekedLive = await shell.openLiveSession(liveListed.liveSessions[0].session_id);
    assert.equal(peekedLive.route, 'live-session');
    assert.equal(peekedLive.selectedLiveSession.session_id, liveListed.liveSessions[0].session_id);
    assert.equal(peekedLive.joinedLiveIds.includes(liveListed.liveSessions[0].session_id), false);
    assert.equal(peekedLive.selectedLiveSession.starts_at, 1900000000);
    assert.equal(peekedLive.selectedLiveSession.status, 'LIVE');
    assert.equal(peekedLive.selectedLiveSession.participation_status, 'NONE');
    const joinedLive = await shell.joinLiveSession(liveListed.liveSessions[0].session_id);
    assert.equal(joinedLive.phase, 'success');
    assert.equal(joinedLive.route, 'live-session');
    assert.equal(joinedLive.selectedLiveSession.session_id, liveListed.liveSessions[0].session_id);
    assert.ok(joinedLive.selectedLiveSession.participant_count >= 1);
    assert.equal(joinedLive.selectedLiveSession.participation_status, 'JOINED');
    assert.equal(joinedLive.selectedLiveSession.starts_at, 1900000000);
    assert.ok(joinedLive.liveSessions[0].participant_count >= 1);
    assert.equal(joinedLive.hardware.available, false);
    assert.ok(joinedLive.joinedLiveIds.includes(liveListed.liveSessions[0].session_id));
    const openedLive = await shell.openLiveSession(liveListed.liveSessions[0].session_id);
    assert.equal(openedLive.route, 'live-session');
    assert.equal(openedLive.selectedLiveSession.session_id, liveListed.liveSessions[0].session_id);
    assert.equal(openedLive.selectedLiveSession.participation_status, 'JOINED');
    assert.ok(openedLive.joinedLiveIds.includes(liveListed.liveSessions[0].session_id));
    const resumedLive = createRosaryShell({session, client});
    const resumedList = await resumedLive.openLiveSessions();
    assert.equal(resumedList.route, 'live');
    assert.ok(resumedList.joinedLiveIds.includes(liveListed.liveSessions[0].session_id));
    assert.equal(resumedList.liveSessions.some((item) => item.participants || item.participant_names), false);
    const emptyLive = await shell.openLiveSession('');
    assert.equal(emptyLive.route, 'live-session');
    assert.equal(emptyLive.phase, 'empty');
    assert.match(emptyLive.emptyLabel, /coordinated prayer session/i);
    const missingLive = await shell.openLiveSession('missing-live-0001');
    assert.equal(missingLive.phase, 'error');
    const again = await shell.joinLiveSession(liveListed.liveSessions[0].session_id);
    assert.equal(again.phase, 'success');
    assert.equal(again.route, 'live-session');
    assert.match(again.status, /already joined/i);
    const leftLive = await shell.leaveLiveSession(liveListed.liveSessions[0].session_id);
    assert.equal(leftLive.phase, 'success');
    assert.equal(leftLive.selectedLiveSession.participation_status, 'LEFT');
    assert.equal(leftLive.joinedLiveIds.includes(liveListed.liveSessions[0].session_id), false);
    assert.equal(leftLive.hardware.available, false);
    const rejoinedLive = await shell.joinLiveSession(liveListed.liveSessions[0].session_id);
    assert.equal(rejoinedLive.selectedLiveSession.participation_status, 'JOINED');
    assert.ok(rejoinedLive.joinedLiveIds.includes(liveListed.liveSessions[0].session_id));
    const createdLive = await shell.createLiveSession();
    assert.equal(createdLive.phase, 'success');
    assert.equal(createdLive.route, 'live-session');
    assert.ok(createdLive.selectedLiveSession.session_id);
    assert.equal(createdLive.selectedLiveSession.individual_enumeration, false);
    assert.equal(createdLive.hardware.available, false);
    assert.ok(createdLive.liveSessions.some((item) => item.session_id === createdLive.selectedLiveSession.session_id));
  } finally {
    api.close();
  }
});

test('Rosary sign-in refuses an empty display name', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createAccount() {
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          display_name: '',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          storefront_inferred: false,
          hardware: false,
          illuminated: false,
          live_email: false
        };
      },
      async getAccount() {
        reads += 1;
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          display_name: 'Maria',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          storefront_inferred: false,
          hardware: false,
          illuminated: false,
          live_email: false
        };
      }
    }
  });
  shell.setDisplayName('Maria');
  const signed = shell.signIn();
  assert.equal(shell.getView().phase, 'loading');
  const done = await signed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 0);
});

test('Rosary sign-in keeps the account when the display name is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createAccount() {
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          storefront_inferred: false,
          hardware: false,
          illuminated: false,
          live_email: false
        };
      },
      async getAccount() {
        reads += 1;
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          display_name: 'Maria',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          storefront_inferred: false,
          hardware: false,
          illuminated: false,
          live_email: false
        };
      }
    }
  });
  shell.setDisplayName('Maria');
  const done = await shell.signIn();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Member prayer account/i);
  assert.equal(reads, 1);
});

test('Rosary sign-in reload refuses an empty display name', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createAccount() {
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          display_name: 'Maria',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          storefront_inferred: false,
          hardware: false,
          illuminated: false,
          live_email: false
        };
      },
      async getAccount() {
        reads += 1;
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          display_name: '',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          storefront_inferred: false,
          hardware: false,
          illuminated: false,
          live_email: false
        };
      }
    }
  });
  shell.setDisplayName('Maria');
  const signed = shell.signIn();
  assert.equal(shell.getView().phase, 'loading');
  const done = await signed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 1);
});

test('Rosary sign-in reload keeps the account when the display name is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createAccount() {
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          display_name: 'Maria',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          storefront_inferred: false,
          hardware: false,
          illuminated: false,
          live_email: false
        };
      },
      async getAccount() {
        reads += 1;
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          storefront_inferred: false,
          hardware: false,
          illuminated: false,
          live_email: false
        };
      }
    }
  });
  shell.setDisplayName('Maria');
  const done = await shell.signIn();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Member prayer account/i);
  assert.equal(reads, 1);
});

test('Rosary sign-in refuses an empty account status', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createAccount() {
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          display_name: 'Maria',
          status: '',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          storefront_inferred: false,
          hardware: false,
          illuminated: false,
          live_email: false
        };
      },
      async getAccount() {
        reads += 1;
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          display_name: 'Maria',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          storefront_inferred: false,
          hardware: false,
          illuminated: false,
          live_email: false
        };
      }
    }
  });
  const signed = shell.signIn();
  assert.equal(shell.getView().phase, 'loading');
  const done = await signed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 0);
});

test('Rosary sign-in keeps the account when the status is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createAccount() {
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          display_name: 'Maria',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          storefront_inferred: false,
          hardware: false,
          illuminated: false,
          live_email: false
        };
      },
      async getAccount() {
        reads += 1;
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          display_name: 'Maria',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          storefront_inferred: false,
          hardware: false,
          illuminated: false,
          live_email: false
        };
      }
    }
  });
  const done = await shell.signIn();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Member prayer account is local/i);
  assert.equal(reads, 1);
});

test('Rosary sign-in refuses an empty faith scope', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createAccount() {
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          display_name: 'Maria',
          status: 'ACTIVE',
          faith_scope: '',
          preferred_language: 'en',
          storefront_inferred: false,
          hardware: false,
          illuminated: false,
          live_email: false
        };
      },
      async getAccount() {
        reads += 1;
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          display_name: 'Maria',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          storefront_inferred: false,
          hardware: false,
          illuminated: false,
          live_email: false
        };
      }
    }
  });
  const signed = shell.signIn();
  assert.equal(shell.getView().phase, 'loading');
  const done = await signed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 0);
});

test('Rosary sign-in keeps the account when the faith scope is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createAccount() {
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          display_name: 'Maria',
          status: 'ACTIVE',
          preferred_language: 'en',
          storefront_inferred: false,
          hardware: false,
          illuminated: false,
          live_email: false
        };
      },
      async getAccount() {
        reads += 1;
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          display_name: 'Maria',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          storefront_inferred: false,
          hardware: false,
          illuminated: false,
          live_email: false
        };
      }
    }
  });
  const done = await shell.signIn();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Member prayer account is local/i);
  assert.equal(reads, 1);
});

test('Rosary sign-in refuses an empty preferred language', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createAccount() {
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          display_name: 'Maria',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: '',
          storefront_inferred: false,
          hardware: false,
          illuminated: false,
          live_email: false
        };
      },
      async getAccount() {
        reads += 1;
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          display_name: 'Maria',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          storefront_inferred: false,
          hardware: false,
          illuminated: false,
          live_email: false
        };
      }
    }
  });
  const signed = shell.signIn();
  assert.equal(shell.getView().phase, 'loading');
  const done = await signed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 0);
});

test('Rosary sign-in keeps the account when the preferred language is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createAccount() {
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          display_name: 'Maria',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          storefront_inferred: false,
          hardware: false,
          illuminated: false,
          live_email: false
        };
      },
      async getAccount() {
        reads += 1;
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          display_name: 'Maria',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          storefront_inferred: false,
          hardware: false,
          illuminated: false,
          live_email: false
        };
      }
    }
  });
  const done = await shell.signIn();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Member prayer account is local/i);
  assert.equal(reads, 1);
});

test('Rosary sign-in reload refuses an empty account status', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createAccount() {
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          display_name: 'Maria',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          storefront_inferred: false,
          hardware: false,
          illuminated: false,
          live_email: false
        };
      },
      async getAccount() {
        reads += 1;
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          display_name: 'Maria',
          status: '',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          storefront_inferred: false,
          hardware: false,
          illuminated: false,
          live_email: false
        };
      }
    }
  });
  const signed = shell.signIn();
  assert.equal(shell.getView().phase, 'loading');
  const done = await signed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 1);
});

test('Rosary sign-in reload keeps the account when the status is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createAccount() {
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          display_name: 'Maria',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          storefront_inferred: false,
          hardware: false,
          illuminated: false,
          live_email: false
        };
      },
      async getAccount() {
        reads += 1;
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          display_name: 'Maria',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          storefront_inferred: false,
          hardware: false,
          illuminated: false,
          live_email: false
        };
      }
    }
  });
  const done = await shell.signIn();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Member prayer account is local/i);
  assert.equal(reads, 1);
});

test('Rosary sign-in reload refuses an empty faith scope', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createAccount() {
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          display_name: 'Maria',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          storefront_inferred: false,
          hardware: false,
          illuminated: false,
          live_email: false
        };
      },
      async getAccount() {
        reads += 1;
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          display_name: 'Maria',
          status: 'ACTIVE',
          faith_scope: '',
          preferred_language: 'en',
          storefront_inferred: false,
          hardware: false,
          illuminated: false,
          live_email: false
        };
      }
    }
  });
  const signed = shell.signIn();
  assert.equal(shell.getView().phase, 'loading');
  const done = await signed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 1);
});

test('Rosary sign-in reload keeps the account when the faith scope is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createAccount() {
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          display_name: 'Maria',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          storefront_inferred: false,
          hardware: false,
          illuminated: false,
          live_email: false
        };
      },
      async getAccount() {
        reads += 1;
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          display_name: 'Maria',
          status: 'ACTIVE',
          preferred_language: 'en',
          storefront_inferred: false,
          hardware: false,
          illuminated: false,
          live_email: false
        };
      }
    }
  });
  const done = await shell.signIn();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Member prayer account is local/i);
  assert.equal(reads, 1);
});

test('Rosary sign-in reload refuses an empty preferred language', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createAccount() {
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          display_name: 'Maria',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          storefront_inferred: false,
          hardware: false,
          illuminated: false,
          live_email: false
        };
      },
      async getAccount() {
        reads += 1;
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          display_name: 'Maria',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: '',
          storefront_inferred: false,
          hardware: false,
          illuminated: false,
          live_email: false
        };
      }
    }
  });
  const signed = shell.signIn();
  assert.equal(shell.getView().phase, 'loading');
  const done = await signed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 1);
});

test('Rosary sign-in reload keeps the account when the preferred language is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createAccount() {
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          display_name: 'Maria',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          storefront_inferred: false,
          hardware: false,
          illuminated: false,
          live_email: false
        };
      },
      async getAccount() {
        reads += 1;
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          display_name: 'Maria',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          storefront_inferred: false,
          hardware: false,
          illuminated: false,
          live_email: false
        };
      }
    }
  });
  const done = await shell.signIn();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Member prayer account is local/i);
  assert.equal(reads, 1);
});

test('Rosary capabilities screen shows loading then success', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  const pending = deferred();
  const client = {
    async createAccount() { return {account_id: 'rosary-acc-aaaaaaaa', storefront_inferred: false}; },
    async listCapabilities() { return pending.promise; }
  };
  const shell = createRosaryShell({session, client});
  await shell.signIn();
  const listed = shell.openCapabilities();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'capabilities');
  pending.resolve({items: [], hardware: false, lighting: false, illuminated: false});
  const done = await listed;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /lighting-off capability/i);
});

test('Rosary capabilities list shows loading then error on a hardware claim', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  const pending = deferred();
  const client = {
    async createAccount() { return {display_name: 'Maria', storefront_inferred: false, hardware: false, illuminated: false}; },
    async listCapabilities() { return pending.promise; }
  };
  const shell = createRosaryShell({session, client});
  await shell.signIn();
  const listed = shell.openCapabilities();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'capabilities');
  pending.resolve({items: [], hardware: true, lighting: true, illuminated: true});
  const done = await listed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
});

test('Rosary groups screen shows loading then success', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  const pending = deferred();
  const client = {
    async createAccount() { return {account_id: 'rosary-acc-aaaaaaaa', storefront_inferred: false}; },
    async listGroups() { return pending.promise; },
    async listOpenGroups() { return {items: []}; }
  };
  const shell = createRosaryShell({session, client});
  await shell.signIn();
  const listed = shell.openGroups();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'groups');
  pending.resolve({items: []});
  const done = await listed;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /prayer group/i);
});

test('Rosary capability screen shows loading then error', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  const pending = deferred();
  const client = {
    async createAccount() { return {account_id: 'rosary-acc-aaaaaaaa', storefront_inferred: false}; },
    async getCapability() { return pending.promise; }
  };
  const shell = createRosaryShell({session, client});
  await shell.signIn();
  const opened = shell.openCapability('rosary-cap-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'capability');
  pending.resolve({capability_id: 'rosary-cap-aaaaaaaa', hardware: true, lighting: true, illuminated: true});
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
});

test('Rosary reminder screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  const pending = deferred();
  const client = {
    async createAccount() { return {account_id: 'rosary-acc-aaaaaaaa', storefront_inferred: false}; },
    async getReminder() { return pending.promise; }
  };
  const shell = createRosaryShell({session, client});
  await shell.signIn();
  const opened = shell.openReminder('rosary-rem-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'reminder');
  pending.resolve({preference_id: '', channel: 'NONE', enabled: false, live_email: false, delivery_guaranteed: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /reminder preference first/i);
});

test('Rosary account screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  const pending = deferred();
  const client = {
    async createAccount() { return {display_name: 'Maria', storefront_inferred: false, hardware: false, illuminated: false}; },
    async getAccount() { return pending.promise; }
  };
  const shell = createRosaryShell({session, client});
  await shell.signIn();
  const opened = shell.openAccount('rosary-acc-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'account');
  pending.resolve({account_id: '', storefront_inferred: false, hardware: false, illuminated: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /prayer account first/i);
});

test('Rosary expired session returns to sign-in', async () => {
  let now = 1_000;
  const session = createLocalSession({
    appId: 'rosary',
    storage: memoryStorage(),
    now: () => now,
    ttlMs: 1_000
  });
  session.signIn({displayName: 'Maria'});
  const client = {
    async createAccount() { return {display_name: 'Maria', storefront_inferred: false, hardware: false, illuminated: false}; },
    async getAccount() { throw new Error('Worker should not run after expiry'); }
  };
  const shell = createRosaryShell({session, client});
  await shell.signIn();
  now = 3_000;
  const expired = await shell.openAccount('rosary-acc-aaaaaaaa');
  assert.equal(expired.route, 'sign-in');
  assert.match(expired.error, /expired/i);
  assert.equal(expired.account, null);
  assert.equal(expired.displayName, '');
});

test('Rosary memorial handoff records an uncharged Offertory intent', async () => {
  const {api, shell} = await live();
  try {
    shell.setDisplayName('Maria');
    await shell.signIn();
    const empty = await shell.openMemorials();
    assert.equal(empty.route, 'memorials');
    const recorded = await shell.submitMemorial();
    assert.equal(recorded.route, 'memorial');
    assert.equal(recorded.phase, 'success');
    assert.equal(recorded.selectedMemorial.charged, false);
    assert.equal(recorded.selectedMemorial.memorial_handoff, true);
    assert.equal(recorded.selectedMemorial.dedication_consent_recorded, true);
    assert.equal(recorded.selectedMemorial.dedication_visibility, 'PRIVATE');
    const reloaded = await shell.openMemorial(recorded.selectedMemorial.memorial_id);
    assert.equal(reloaded.selectedMemorial.memorial_id, recorded.selectedMemorial.memorial_id);
    assert.equal(reloaded.selectedMemorial.amount_cents, recorded.selectedMemorial.amount_cents);
    assert.ok(Number(reloaded.selectedMemorial.amount_cents) >= 100);
    assert.equal(reloaded.selectedMemorial.currency_code, 'USD');
    assert.equal(reloaded.selectedMemorial.dedication_visibility, 'PRIVATE');
    const blank = await shell.openMemorial('');
    assert.equal(blank.phase, 'empty');
    const settings = await shell.openSettings();
    assert.equal(settings.route, 'settings');
    assert.equal(settings.settings.preferred_language, 'en');
    assert.equal(settings.settings.live_email, false);
    assert.equal(settings.settings.hebrew_yiddish_approved, false);
    const saved = await shell.saveSettings();
    assert.equal(saved.route, 'settings');
    assert.equal(saved.settings.reminders.channel, 'NONE');
    assert.equal(saved.settings.preferred_language, 'en');
    assert.equal(saved.settings.large_text, true);
    assert.equal(saved.settings.high_contrast, true);
    assert.equal(saved.settings.reduce_motion, true);
    assert.equal(saved.settings.hebrew_yiddish_approved, false);
    const reloadedSettings = await shell.openSettings();
    assert.equal(reloadedSettings.settings.account_id, saved.settings.account_id);
    const memorialCheckout = await shell.refuseMemorialCheckout();
    assert.equal(memorialCheckout.phase, 'error');
    assert.match(memorialCheckout.error, /0158-0176/);
    const orgFinance = await shell.refuseOrganizationFinance();
    assert.equal(orgFinance.phase, 'error');
    assert.match(orgFinance.error, /0158-0176/);
    const admin = await shell.openRosaryAdmin();
    assert.equal(admin.route, 'admin-rosary');
    assert.equal(admin.phase, 'empty');
    assert.equal(admin.adminRosary.module_admin_grant, false);
    assert.equal(admin.adminRosary.hardware, false);
    assert.equal(admin.adminRosary.live_email, false);
    const refusedAdmin = await shell.refuseRosaryAdmin();
    assert.equal(refusedAdmin.phase, 'error');
    assert.match(refusedAdmin.error, /module-administrator/i);
  } finally {
    api.close();
  }
});

test('Rosary live session screen refuses individual names', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  const client = {
    async createAccount() { return {account_id: 'rosary-acc-aaaaaaaa', storefront_inferred: false, hardware: false, illuminated: false}; },
    async getLiveSession() {
      return {
        session_id: 'live-aaaaaaaa',
        hardware: false,
        individual_enumeration: false,
        participant_names: ['Maria']
      };
    }
  };
  const shell = createRosaryShell({session, client});
  await shell.signIn();
  const refused = await shell.openLiveSession('live-aaaaaaaa');
  assert.equal(refused.phase, 'error');
  assert.match(refused.error, /enumeration/i);
});

test('Rosary phone preview and offline checkpoint stay local and hardware-off', async () => {
  const {api, shell} = await live();
  try {
    shell.setDisplayName('Maria');
    await shell.signIn();
    const preview = shell.openPhonePreview();
    assert.equal(preview.route, 'phone-preview');
    assert.equal(preview.phonePreview.capabilities.phonePreviewOnly, true);
    assert.equal(preview.phonePreview.capabilities.hardwareCommandAvailable, false);
    assert.equal(preview.phonePreview.capabilities.physicalLightOutputAvailable, false);
    const brighter = shell.setPhonePreviewDraft('brightness', 80);
    assert.equal(brighter.phonePreview.brightness, 80);
    const saved = shell.savePhonePreview('preview-save-local-0001');
    assert.equal(saved.phonePreview.savedLocally, true);
    assert.equal(saved.hardware.available, false);
    shell.selectMystery('Joyful');
    const started = await shell.startPray();
    const checkpoint = shell.checkpointOffline();
    assert.equal(checkpoint.route, 'pray');
    assert.equal(checkpoint.offlineCheckpoint, true);
    assert.equal(checkpoint.prayer.illuminated, false);
    assert.equal(checkpoint.live_email, false);
    const reconciled = await shell.reconcileOffline();
    assert.equal(reconciled.route, 'pray');
    assert.equal(reconciled.prayer.reconciled_offline, true);
    assert.equal(reconciled.prayer.session_id, started.prayer.session_id);
    assert.equal(reconciled.prayer.hardware, false);
    assert.equal(reconciled.prayer.illuminated, false);
  } finally {
    api.close();
  }
});

test('Rosary memorial screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  const pending = deferred();
  const client = {
    async createAccount() { return {account_id: 'rosary-acc-aaaaaaaa', storefront_inferred: false, hardware: false, illuminated: false}; },
    async getMemorial() { return pending.promise; }
  };
  const shell = createRosaryShell({session, client});
  await shell.signIn();
  const opened = shell.openMemorial('rosary-mem-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'memorial');
  pending.resolve({memorial_id: '', charged: false, live_email: false, hardware: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /memorial handoff first/i);
});

test('Rosary FamilyTies overlay is empty and refuses 0173-0175 paths', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  const pending = deferred();
  const client = {
    async createAccount() { return {account_id: 'rosary-acc-aaaaaaaa', storefront_inferred: false, hardware: false, illuminated: false}; },
    async inspectFamilyMedia() { return pending.promise; },
    async inspectArtisanSelling() {
      return {items: [], classification: 'INDEPENDENT', employment_mixed: false, classification_changed: false, live_payment_executed: false};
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
    async refuseFamilyMedia() { throw new Error('Native apps refuse website Worker paths from 0158-0176.'); },
    async refuseCartReconcile() { throw new Error('Native apps refuse website Worker paths from 0158-0176.'); },
    async refuseOrderSupport() { throw new Error('Native apps refuse website Worker paths from 0158-0176.'); },
    async refuseOrderItem() { throw new Error('Native apps refuse website Worker paths from 0158-0176.'); },
    async refuseOrderReturnReviews() { throw new Error('Native apps refuse website Worker paths from 0158-0176.'); },
    async refuseTechnologyOfferings() { throw new Error('Native apps refuse website Worker paths from 0158-0176.'); },
    async refusePrivacyPreferences() { throw new Error('Native apps refuse website Worker paths from 0158-0176.'); },
    async refuseOpsHealthRollbackGet() { throw new Error('Native apps refuse website Worker paths from 0158-0176.'); }
  };
  const shell = createRosaryShell({session, client});
  await shell.signIn();
  const opened = shell.openFamilyMedia();
  assert.equal(shell.getView().phase, 'loading');
  pending.resolve({items: [], file_bytes_stored: 0, live_storage: false, live_email: false, live_push_sent: false, listing_status_public: false});
  const family = await opened;
  assert.equal(family.route, 'family-media');
  assert.equal(family.phase, 'empty');
  assert.match(family.emptyLabel, /FamilyTies media is not on this native app/);
  const artisan = await shell.openArtisanSelling();
  assert.equal(artisan.phase, 'empty');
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
  const refused = await shell.refuseFamilyMedia();
  assert.equal(refused.phase, 'error');
  assert.match(refused.error, /0158-0176/);
  const reconcile = await shell.refuseCartReconcile();
  assert.equal(reconcile.phase, 'error');
  assert.match(reconcile.error, /0158-0176/);
  const refuseOrders = await shell.refuseOrderSupport();
  assert.equal(refuseOrders.phase, 'error');
  assert.match(refuseOrders.error, /0158-0176/);
  const refuseTech = await shell.refuseTechnologyOfferings();
  assert.equal(refuseTech.phase, 'error');
  assert.match(refuseTech.error, /0158-0176/);
  const refusePrivacy = await shell.refusePrivacyPreferences();
  assert.equal(refusePrivacy.phase, 'error');
  assert.match(refusePrivacy.error, /0158-0176/);
  const refuseOrderItem = await shell.refuseOrderItem();
  assert.equal(refuseOrderItem.phase, 'error');
  assert.match(refuseOrderItem.error, /0158-0176/);
  const refuseReturn = await shell.refuseOrderReturnReviews();
  assert.equal(refuseReturn.phase, 'error');
  assert.match(refuseReturn.error, /0158-0176/);
  const refuseRollbackGet = await shell.refuseOpsHealthRollbackGet();
  assert.equal(refuseRollbackGet.phase, 'error');
  assert.match(refuseRollbackGet.error, /0158-0176/);
});

test('Rosary live sessions screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  const pending = deferred();
  const client = {
    async createAccount() { return {account_id: 'rosary-acc-aaaaaaaa', storefront_inferred: false, hardware: false, illuminated: false}; },
    async listLiveSessions() { return pending.promise; }
  };
  const shell = createRosaryShell({session, client});
  await shell.signIn();
  const opened = shell.openLiveSessions();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'live');
  pending.resolve({items: [], worldwide_participant_count: 0});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /coordinated prayer session/i);
});

test('Rosary live-session screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  const pending = deferred();
  const client = {
    async createAccount() { return {account_id: 'rosary-acc-aaaaaaaa', storefront_inferred: false, hardware: false, illuminated: false}; },
    async getLiveSession() { return pending.promise; }
  };
  const shell = createRosaryShell({session, client});
  await shell.signIn();
  const opened = shell.openLiveSession('rosary-live-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'live-session');
  pending.resolve({session_id: '', hardware: false, individual_enumeration: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /coordinated prayer session first/i);
});

test('Rosary devices screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  const pending = deferred();
  const client = {
    async createAccount() { return {account_id: 'rosary-acc-aaaaaaaa', storefront_inferred: false, hardware: false, illuminated: false}; },
    async listDevices() { return pending.promise; }
  };
  const shell = createRosaryShell({session, client});
  await shell.signIn();
  const opened = shell.openDevices();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'devices');
  pending.resolve({items: [], hardware: false, lighting: false, illuminated: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /hardware matrix/i);
});

test('Rosary device screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  const pending = deferred();
  const client = {
    async createAccount() { return {account_id: 'rosary-acc-aaaaaaaa', storefront_inferred: false, hardware: false, illuminated: false}; },
    async getDevice() { return pending.promise; }
  };
  const shell = createRosaryShell({session, client});
  await shell.signIn();
  const opened = shell.openDevice('rosary-dev-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'device');
  pending.resolve({device_id: '', hardware: false, lighting: false, illuminated: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /recorded device first/i);
});

test('Rosary group screen shows loading then error on a live invite', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  const pending = deferred();
  const client = {
    async createAccount() { return {account_id: 'rosary-acc-aaaaaaaa', storefront_inferred: false, hardware: false, illuminated: false}; },
    async getGroup() { return {group_id: 'rosary-grp-aaaaaaaa', hardware: false, membership_status: 'ACTIVE'}; },
    async listGroupInvites() { return pending.promise; }
  };
  const shell = createRosaryShell({session, client});
  await shell.signIn();
  const opened = shell.openGroup('rosary-grp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'group');
  pending.resolve({
    live_email: false,
    hardware: false,
    items: [{invite_id: 'ros-invite-aaaaaaaa', live_email: true, hardware: false, channel: 'EMAIL'}]
  });
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
});

test('Rosary coordinated prayer refuses an empty status', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createLiveSession() {
        return {
          session_id: 'ros-live-aaaaaaaa',
          title: 'Local coordinated prayer',
          status: '',
          mystery_set: 'JOYFUL',
          participation_status: 'NONE',
          faith_scope: 'CATHOLIC'
        };
      },
      async listLiveSessions() {
        reads += 1;
        return {
          items: [{
            session_id: 'ros-live-aaaaaaaa',
            title: 'Local coordinated prayer',
            faith_scope: 'CATHOLIC'
          }]
        };
      },
      async getLiveSession() {
        return {
          session_id: 'ros-live-aaaaaaaa',
          title: 'Local coordinated prayer',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          participation_status: 'NONE',
          faith_scope: 'CATHOLIC'
        };
      }
    }
  });
  const created = shell.createLiveSession();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 0);
});

test('Rosary coordinated prayer keeps the session when the status is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createLiveSession() {
        return {
          session_id: 'ros-live-aaaaaaaa',
          title: 'Local coordinated prayer',
          mystery_set: 'JOYFUL',
          participation_status: 'NONE',
          faith_scope: 'CATHOLIC'
        };
      },
      async listLiveSessions() {
        reads += 1;
        return {
          items: [{
            session_id: 'ros-live-aaaaaaaa',
            title: 'Local coordinated prayer',
            faith_scope: 'CATHOLIC'
          }]
        };
      },
      async getLiveSession() {
        return {
          session_id: 'ros-live-aaaaaaaa',
          title: 'Local coordinated prayer',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          participation_status: 'NONE',
          faith_scope: 'CATHOLIC'
        };
      }
    }
  });
  const done = await shell.createLiveSession();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Coordinated prayer recorded/i);
  assert.equal(reads, 1);
});

test('Rosary coordinated prayer refuses an empty mystery', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createLiveSession() {
        return {
          session_id: 'ros-live-aaaaaaaa',
          title: 'Local coordinated prayer',
          status: 'LIVE',
          mystery_set: '',
          participation_status: 'NONE',
          faith_scope: 'CATHOLIC'
        };
      },
      async listLiveSessions() {
        reads += 1;
        return {
          items: [{
            session_id: 'ros-live-aaaaaaaa',
            title: 'Local coordinated prayer',
            faith_scope: 'CATHOLIC'
          }]
        };
      },
      async getLiveSession() {
        return {
          session_id: 'ros-live-aaaaaaaa',
          title: 'Local coordinated prayer',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          participation_status: 'NONE',
          faith_scope: 'CATHOLIC'
        };
      }
    }
  });
  const created = shell.createLiveSession();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 0);
});

test('Rosary coordinated prayer keeps the session when the mystery is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createLiveSession() {
        return {
          session_id: 'ros-live-aaaaaaaa',
          title: 'Local coordinated prayer',
          status: 'LIVE',
          participation_status: 'NONE',
          faith_scope: 'CATHOLIC'
        };
      },
      async listLiveSessions() {
        reads += 1;
        return {
          items: [{
            session_id: 'ros-live-aaaaaaaa',
            title: 'Local coordinated prayer',
            faith_scope: 'CATHOLIC'
          }]
        };
      },
      async getLiveSession() {
        return {
          session_id: 'ros-live-aaaaaaaa',
          title: 'Local coordinated prayer',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          participation_status: 'NONE',
          faith_scope: 'CATHOLIC'
        };
      }
    }
  });
  const done = await shell.createLiveSession();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Coordinated prayer recorded/i);
  assert.equal(reads, 1);
});

test('Rosary coordinated prayer refuses an empty participation status', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createLiveSession() {
        return {
          session_id: 'ros-live-aaaaaaaa',
          title: 'Local coordinated prayer',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          participation_status: '',
          faith_scope: 'CATHOLIC'
        };
      },
      async listLiveSessions() {
        reads += 1;
        return {
          items: [{
            session_id: 'ros-live-aaaaaaaa',
            title: 'Local coordinated prayer',
            faith_scope: 'CATHOLIC'
          }]
        };
      },
      async getLiveSession() {
        return {
          session_id: 'ros-live-aaaaaaaa',
          title: 'Local coordinated prayer',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          participation_status: 'NONE',
          faith_scope: 'CATHOLIC'
        };
      }
    }
  });
  const created = shell.createLiveSession();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 0);
});

test('Rosary coordinated prayer keeps the session when the participation status is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createLiveSession() {
        return {
          session_id: 'ros-live-aaaaaaaa',
          title: 'Local coordinated prayer',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          faith_scope: 'CATHOLIC'
        };
      },
      async listLiveSessions() {
        reads += 1;
        return {
          items: [{
            session_id: 'ros-live-aaaaaaaa',
            title: 'Local coordinated prayer',
            faith_scope: 'CATHOLIC'
          }]
        };
      },
      async getLiveSession() {
        return {
          session_id: 'ros-live-aaaaaaaa',
          title: 'Local coordinated prayer',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          participation_status: 'NONE',
          faith_scope: 'CATHOLIC'
        };
      }
    }
  });
  const done = await shell.createLiveSession();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Coordinated prayer recorded/i);
  assert.equal(reads, 1);
});

test('Rosary coordinated prayer refuses an empty faith scope', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createLiveSession(body) {
        return {
          session_id: 'live-aaaaaaaa',
          public_slug: 'local-coordinated-prayer',
          title: 'Local coordinated prayer',
          mystery_set: 'JOYFUL',
          status: 'LIVE',
          participation_status: 'NONE',
          starts_at: body.startsAt,
          participant_count: 0,
          individual_enumeration: false,
          faith_scope: '',
          hardware: false
        };
      },
      async listLiveSessions() {
        reads += 1;
        return {items: [], individual_enumeration: false, hardware: false};
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          title: 'Local coordinated prayer',
          mystery_set: 'JOYFUL',
          status: 'LIVE',
          participation_status: 'NONE',
          participant_count: 0,
          individual_enumeration: false,
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      }
    }
  });
  const created = shell.createLiveSession();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 0);
});

test('Rosary coordinated prayer keeps the session when the faith scope is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createLiveSession(body) {
        return {
          session_id: 'live-aaaaaaaa',
          public_slug: 'local-coordinated-prayer',
          title: 'Local coordinated prayer',
          mystery_set: 'JOYFUL',
          status: 'LIVE',
          participation_status: 'NONE',
          starts_at: body.startsAt,
          participant_count: 0,
          individual_enumeration: false,
          hardware: false
        };
      },
      async listLiveSessions() {
        reads += 1;
        return {items: [], individual_enumeration: false, hardware: false};
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          title: 'Local coordinated prayer',
          mystery_set: 'JOYFUL',
          status: 'LIVE',
          participation_status: 'NONE',
          participant_count: 0,
          individual_enumeration: false,
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      }
    }
  });
  const done = await shell.createLiveSession();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Coordinated prayer recorded/i);
  assert.equal(reads, 2);
});

test('Rosary coordinated prayer list refuses an empty faith scope', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createLiveSession(body) {
        return {
          session_id: 'live-aaaaaaaa',
          public_slug: 'local-coordinated-prayer',
          title: 'Local coordinated prayer',
          mystery_set: 'JOYFUL',
          status: 'LIVE',
          starts_at: body.startsAt,
          participant_count: 0,
          individual_enumeration: false,
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            public_slug: 'local-coordinated-prayer',
            title: 'Local coordinated prayer',
            mystery_set: 'JOYFUL',
            status: 'LIVE',
            participant_count: 0,
            individual_enumeration: false,
            faith_scope: '',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          title: 'Local coordinated prayer',
          mystery_set: 'JOYFUL',
          status: 'LIVE',
          participation_status: 'NONE',
          individual_enumeration: false,
          hardware: false
        };
      }
    }
  });
  const created = shell.createLiveSession();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 0);
});

test('Rosary coordinated prayer list keeps the session when the faith scope is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createLiveSession(body) {
        return {
          session_id: 'live-aaaaaaaa',
          public_slug: 'local-coordinated-prayer',
          title: 'Local coordinated prayer',
          mystery_set: 'JOYFUL',
          status: 'LIVE',
          starts_at: body.startsAt,
          participant_count: 0,
          individual_enumeration: false,
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            public_slug: 'local-coordinated-prayer',
            title: 'Local coordinated prayer',
            mystery_set: 'JOYFUL',
            status: 'LIVE',
            participant_count: 0,
            individual_enumeration: false,
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          title: 'Local coordinated prayer',
          mystery_set: 'JOYFUL',
          status: 'LIVE',
          participation_status: 'NONE',
          individual_enumeration: false,
          hardware: false
        };
      }
    }
  });
  const done = await shell.createLiveSession();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Coordinated prayer recorded/i);
  assert.equal(reads, 1);
});

test('Rosary coordinated prayer list refuses an empty status', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createLiveSession(body) {
        return {
          session_id: 'live-aaaaaaaa',
          public_slug: 'local-coordinated-prayer',
          title: 'Local coordinated prayer',
          mystery_set: 'JOYFUL',
          status: 'LIVE',
          starts_at: body.startsAt,
          participant_count: 0,
          individual_enumeration: false,
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            public_slug: 'local-coordinated-prayer',
            title: 'Local coordinated prayer',
            mystery_set: 'JOYFUL',
            status: '',
            participant_count: 0,
            individual_enumeration: false,
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          title: 'Local coordinated prayer',
          mystery_set: 'JOYFUL',
          status: 'LIVE',
          participation_status: 'NONE',
          individual_enumeration: false,
          hardware: false
        };
      }
    }
  });
  const created = shell.createLiveSession();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 0);
});

test('Rosary coordinated prayer list keeps the session when the status is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createLiveSession(body) {
        return {
          session_id: 'live-aaaaaaaa',
          public_slug: 'local-coordinated-prayer',
          title: 'Local coordinated prayer',
          mystery_set: 'JOYFUL',
          starts_at: body.startsAt,
          participant_count: 0,
          individual_enumeration: false,
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            public_slug: 'local-coordinated-prayer',
            title: 'Local coordinated prayer',
            mystery_set: 'JOYFUL',
            status: 'LIVE',
            participant_count: 0,
            individual_enumeration: false,
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          title: 'Local coordinated prayer',
          mystery_set: 'JOYFUL',
          status: 'LIVE',
          participation_status: 'NONE',
          individual_enumeration: false,
          hardware: false
        };
      }
    }
  });
  const done = await shell.createLiveSession();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Coordinated prayer recorded/i);
  assert.equal(reads, 1);
});

test('Rosary coordinated prayer list refuses an empty mystery set', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createLiveSession(body) {
        return {
          session_id: 'live-aaaaaaaa',
          public_slug: 'local-coordinated-prayer',
          title: 'Local coordinated prayer',
          mystery_set: 'JOYFUL',
          status: 'LIVE',
          starts_at: body.startsAt,
          participant_count: 0,
          individual_enumeration: false,
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            public_slug: 'local-coordinated-prayer',
            title: 'Local coordinated prayer',
            mystery_set: '',
            status: 'LIVE',
            participant_count: 0,
            individual_enumeration: false,
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          title: 'Local coordinated prayer',
          mystery_set: 'JOYFUL',
          status: 'LIVE',
          participation_status: 'NONE',
          individual_enumeration: false,
          hardware: false
        };
      }
    }
  });
  const created = shell.createLiveSession();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 0);
});

test('Rosary coordinated prayer list keeps the session when the mystery set is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createLiveSession(body) {
        return {
          session_id: 'live-aaaaaaaa',
          public_slug: 'local-coordinated-prayer',
          title: 'Local coordinated prayer',
          status: 'LIVE',
          starts_at: body.startsAt,
          participant_count: 0,
          individual_enumeration: false,
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            public_slug: 'local-coordinated-prayer',
            title: 'Local coordinated prayer',
            mystery_set: 'JOYFUL',
            status: 'LIVE',
            participant_count: 0,
            individual_enumeration: false,
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          title: 'Local coordinated prayer',
          mystery_set: 'JOYFUL',
          status: 'LIVE',
          participation_status: 'NONE',
          individual_enumeration: false,
          hardware: false
        };
      }
    }
  });
  const done = await shell.createLiveSession();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Coordinated prayer recorded/i);
  assert.equal(reads, 1);
});

test('Rosary coordinated prayer list refuses an empty title', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createLiveSession(body) {
        return {
          session_id: 'live-aaaaaaaa',
          public_slug: 'local-coordinated-prayer',
          title: 'Local coordinated prayer',
          mystery_set: 'JOYFUL',
          status: 'LIVE',
          starts_at: body.startsAt,
          participant_count: 0,
          individual_enumeration: false,
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            public_slug: 'local-coordinated-prayer',
            title: '',
            mystery_set: 'JOYFUL',
            status: 'LIVE',
            participant_count: 0,
            individual_enumeration: false,
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          title: 'Local coordinated prayer',
          mystery_set: 'JOYFUL',
          status: 'LIVE',
          participation_status: 'NONE',
          individual_enumeration: false,
          hardware: false
        };
      }
    }
  });
  const created = shell.createLiveSession();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 0);
});

test('Rosary coordinated prayer list keeps the session when the title is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createLiveSession(body) {
        return {
          session_id: 'live-aaaaaaaa',
          public_slug: 'local-coordinated-prayer',
          mystery_set: 'JOYFUL',
          status: 'LIVE',
          starts_at: body.startsAt,
          participant_count: 0,
          individual_enumeration: false,
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            public_slug: 'local-coordinated-prayer',
            title: 'Local coordinated prayer',
            mystery_set: 'JOYFUL',
            status: 'LIVE',
            participant_count: 0,
            individual_enumeration: false,
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          title: 'Local coordinated prayer',
          mystery_set: 'JOYFUL',
          status: 'LIVE',
          participation_status: 'NONE',
          individual_enumeration: false,
          hardware: false
        };
      }
    }
  });
  const done = await shell.createLiveSession();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Coordinated prayer recorded/i);
  assert.equal(reads, 1);
});

test('Rosary coordinated prayer list refuses a zero enumeration flag', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createLiveSession(body) {
        return {
          session_id: 'live-aaaaaaaa',
          public_slug: 'local-coordinated-prayer',
          title: 'Local coordinated prayer',
          mystery_set: 'JOYFUL',
          status: 'LIVE',
          starts_at: body.startsAt,
          participant_count: 0,
          individual_enumeration: false,
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            public_slug: 'local-coordinated-prayer',
            title: 'Local coordinated prayer',
            mystery_set: 'JOYFUL',
            status: 'LIVE',
            participant_count: 0,
            individual_enumeration: 0,
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          title: 'Local coordinated prayer',
          mystery_set: 'JOYFUL',
          status: 'LIVE',
          participation_status: 'NONE',
          individual_enumeration: false,
          hardware: false
        };
      }
    }
  });
  const created = shell.createLiveSession();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 0);
});

test('Rosary coordinated prayer list keeps the session when the enumeration flag is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createLiveSession(body) {
        return {
          session_id: 'live-aaaaaaaa',
          public_slug: 'local-coordinated-prayer',
          title: 'Local coordinated prayer',
          mystery_set: 'JOYFUL',
          status: 'LIVE',
          starts_at: body.startsAt,
          participant_count: 0,
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            public_slug: 'local-coordinated-prayer',
            title: 'Local coordinated prayer',
            mystery_set: 'JOYFUL',
            status: 'LIVE',
            participant_count: 0,
            individual_enumeration: false,
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          title: 'Local coordinated prayer',
          mystery_set: 'JOYFUL',
          status: 'LIVE',
          participation_status: 'NONE',
          individual_enumeration: false,
          hardware: false
        };
      }
    }
  });
  const done = await shell.createLiveSession();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Coordinated prayer recorded/i);
  assert.equal(reads, 1);
});

test('Rosary coordinated prayer refuses an empty session title', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let lists = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: '',
          participation_status: 'NONE',
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async listLiveSessions() {
        lists += 1;
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            mystery_set: 'JOYFUL',
            participation_status: 'NONE',
            faith_scope: 'CATHOLIC',
            individual_enumeration: false,
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async getLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          participation_status: 'NONE',
          hardware: false
        };
      }
    }
  });
  const created = shell.createLiveSession();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(lists, 0);
});

test('Rosary coordinated prayer keeps the session when the session title is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let lists = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          participation_status: 'NONE',
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async listLiveSessions() {
        lists += 1;
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            mystery_set: 'JOYFUL',
            title: 'Local coordinated prayer',
            participation_status: 'NONE',
            faith_scope: 'CATHOLIC',
            individual_enumeration: false,
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async getLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          participation_status: 'NONE',
          hardware: false
        };
      }
    }
  });
  const done = await shell.createLiveSession();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Coordinated prayer recorded/i);
  assert.equal(lists, 1);
});

test('Rosary coordinated prayer refuses a different session title', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Someone else',
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async listLiveSessions() {
        reads += 1;
        return {items: [], faith_scope: 'CATHOLIC', individual_enumeration: false, hardware: false};
      },
      async getLiveSession() {
        reads += 1;
        return {session_id: 'live-aaaaaaaa', status: 'LIVE', title: 'Local coordinated prayer', participation_status: 'NONE', hardware: false};
      }
    }
  });
  const created = shell.createLiveSession();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 0);
});

test('Rosary coordinated prayer refuses a different start time', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          starts_at: 1,
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async listLiveSessions() {
        reads += 1;
        return {items: [], faith_scope: 'CATHOLIC', individual_enumeration: false, hardware: false};
      },
      async getLiveSession() {
        reads += 1;
        return {session_id: 'live-aaaaaaaa', status: 'LIVE', title: 'Local coordinated prayer', participation_status: 'NONE', hardware: false};
      }
    }
  });
  const created = shell.createLiveSession();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 0);
});

test('Rosary coordinated prayer reload refuses an empty session title', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          participation_status: 'NONE',
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            mystery_set: 'JOYFUL',
            title: 'Local coordinated prayer',
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: '',
          participation_status: 'NONE',
          hardware: false
        };
      }
    }
  });
  const created = shell.createLiveSession();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 1);
});

test('Rosary coordinated prayer reload keeps the session when the saved title is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          participation_status: 'NONE',
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            mystery_set: 'JOYFUL',
            title: 'Local coordinated prayer',
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          participation_status: 'NONE',
          hardware: false
        };
      }
    }
  });
  const done = await shell.createLiveSession();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Coordinated prayer recorded/i);
  assert.equal(reads, 1);
});

test('Rosary coordinated prayer reload refuses an empty session id', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          participation_status: 'NONE',
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            mystery_set: 'JOYFUL',
            title: 'Local coordinated prayer',
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: '',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          participation_status: 'NONE',
          hardware: false
        };
      }
    }
  });
  const created = shell.createLiveSession();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 1);
});

test('Rosary coordinated prayer reload keeps the session when the saved session id is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          participation_status: 'NONE',
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            mystery_set: 'JOYFUL',
            title: 'Local coordinated prayer',
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          participation_status: 'NONE',
          hardware: false
        };
      }
    }
  });
  const done = await shell.createLiveSession();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Coordinated prayer recorded/i);
  assert.equal(reads, 1);
});

test('Rosary coordinated prayer reload refuses a different start time', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{session_id: 'live-aaaaaaaa', status: 'LIVE', mystery_set: 'JOYFUL', title: 'Local coordinated prayer', faith_scope: 'CATHOLIC'}],
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          starts_at: 1,
          participation_status: 'NONE',
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      }
    }
  });
  const created = shell.createLiveSession();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 1);
});

test('Rosary coordinated prayer list refuses an empty session title', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          participation_status: 'NONE',
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            mystery_set: 'JOYFUL',
            title: '',
            participation_status: 'NONE',
            faith_scope: 'CATHOLIC',
            individual_enumeration: false,
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          participation_status: 'NONE',
          hardware: false
        };
      }
    }
  });
  const created = shell.createLiveSession();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 0);
});

test('Rosary coordinated prayer list keeps the session when the session title is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          participation_status: 'NONE',
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            mystery_set: 'JOYFUL',
            participation_status: 'NONE',
            faith_scope: 'CATHOLIC',
            individual_enumeration: false,
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          participation_status: 'NONE',
          hardware: false
        };
      }
    }
  });
  const done = await shell.createLiveSession();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Coordinated prayer recorded/i);
  assert.equal(reads, 1);
});

test('Rosary coordinated prayer list refuses a different session title', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            mystery_set: 'JOYFUL',
            title: 'Someone else',
            faith_scope: 'CATHOLIC'
          }],
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {session_id: 'live-aaaaaaaa', status: 'LIVE', title: 'Local coordinated prayer', participation_status: 'NONE', hardware: false};
      }
    }
  });
  const created = shell.createLiveSession();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 0);
});

test('Rosary coordinated prayer refuses a joined creator on the write', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          participation_status: 'JOINED',
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async listLiveSessions() {
        reads += 1;
        return {items: [], faith_scope: 'CATHOLIC', individual_enumeration: false, hardware: false};
      },
      async getLiveSession() {
        reads += 1;
        return {session_id: 'live-aaaaaaaa', status: 'LIVE', participation_status: 'NONE', hardware: false};
      }
    }
  });
  const created = shell.createLiveSession();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 0);
});

test('Rosary coordinated prayer list refuses a joined creator', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          participation_status: 'NONE',
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            mystery_set: 'JOYFUL',
            title: 'Local coordinated prayer',
            participation_status: 'JOINED',
            faith_scope: 'CATHOLIC'
          }],
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {session_id: 'live-aaaaaaaa', status: 'LIVE', mystery_set: 'JOYFUL', participation_status: 'NONE', hardware: false};
      }
    }
  });
  const created = shell.createLiveSession();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 0);
});

test('Rosary coordinated prayer refuses a session that is not live', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'CLOSED',
          mystery_set: 'JOYFUL',
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async listLiveSessions() {
        reads += 1;
        return {items: [], faith_scope: 'CATHOLIC', individual_enumeration: false, hardware: false};
      },
      async getLiveSession() {
        reads += 1;
        return {session_id: 'live-aaaaaaaa', status: 'LIVE', participation_status: 'NONE', hardware: false};
      }
    }
  });
  const created = shell.createLiveSession();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 0);
});

test('Rosary coordinated prayer reload refuses a joined creator', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{session_id: 'live-aaaaaaaa', status: 'LIVE', mystery_set: 'JOYFUL', faith_scope: 'CATHOLIC'}],
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          participation_status: 'JOINED',
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      }
    }
  });
  const created = shell.createLiveSession();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 1);
});

test('Rosary coordinated prayer list refuses an empty slug', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          public_slug: 'local-coordinated-prayer',
          participation_status: 'NONE',
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            mystery_set: 'JOYFUL',
            title: 'Local coordinated prayer',
            public_slug: '',
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          public_slug: 'local-coordinated-prayer',
          participation_status: 'NONE',
          hardware: false
        };
      }
    }
  });
  const created = shell.createLiveSession();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 0);
});

test('Rosary coordinated prayer list keeps the session when the slug is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          public_slug: 'local-coordinated-prayer',
          participation_status: 'NONE',
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            mystery_set: 'JOYFUL',
            title: 'Local coordinated prayer',
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          public_slug: 'local-coordinated-prayer',
          participation_status: 'NONE',
          hardware: false
        };
      }
    }
  });
  const done = await shell.createLiveSession();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Coordinated prayer recorded/i);
  assert.equal(reads, 1);
});

test('Rosary coordinated prayer list refuses a different slug', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          public_slug: 'local-coordinated-prayer',
          participation_status: 'NONE',
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            mystery_set: 'JOYFUL',
            title: 'Local coordinated prayer',
            public_slug: 'someone-else',
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          public_slug: 'local-coordinated-prayer',
          participation_status: 'NONE',
          hardware: false
        };
      }
    }
  });
  const created = shell.createLiveSession();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 0);
});

test('Rosary coordinated prayer reload refuses an empty slug', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          public_slug: 'local-coordinated-prayer',
          participation_status: 'NONE',
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            mystery_set: 'JOYFUL',
            title: 'Local coordinated prayer',
            public_slug: 'local-coordinated-prayer',
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          public_slug: '',
          participation_status: 'NONE',
          hardware: false
        };
      }
    }
  });
  const created = shell.createLiveSession();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 1);
});

test('Rosary coordinated prayer reload keeps the session when the saved slug is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          public_slug: 'local-coordinated-prayer',
          participation_status: 'NONE',
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            mystery_set: 'JOYFUL',
            title: 'Local coordinated prayer',
            public_slug: 'local-coordinated-prayer',
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          participation_status: 'NONE',
          hardware: false
        };
      }
    }
  });
  const done = await shell.createLiveSession();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Coordinated prayer recorded/i);
  assert.equal(reads, 1);
});

test('Rosary coordinated prayer reload refuses a different slug', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          public_slug: 'local-coordinated-prayer',
          participation_status: 'NONE',
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            mystery_set: 'JOYFUL',
            title: 'Local coordinated prayer',
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          public_slug: 'someone-else',
          participation_status: 'NONE',
          hardware: false
        };
      }
    }
  });
  const created = shell.createLiveSession();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 1);
});

test('Rosary coordinated prayer list refuses a different count', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          public_slug: 'local-coordinated-prayer',
          participant_count: 0,
          participation_status: 'NONE',
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            mystery_set: 'JOYFUL',
            title: 'Local coordinated prayer',
            public_slug: 'local-coordinated-prayer',
            participant_count: 1,
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          public_slug: 'local-coordinated-prayer',
          participant_count: 0,
          participation_status: 'NONE',
          hardware: false
        };
      }
    }
  });
  const created = shell.createLiveSession();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 0);
});

test('Rosary coordinated prayer reload refuses a different count', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          public_slug: 'local-coordinated-prayer',
          participant_count: 0,
          participation_status: 'NONE',
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            mystery_set: 'JOYFUL',
            title: 'Local coordinated prayer',
            public_slug: 'local-coordinated-prayer',
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          public_slug: 'local-coordinated-prayer',
          participant_count: 1,
          participation_status: 'NONE',
          hardware: false
        };
      }
    }
  });
  const created = shell.createLiveSession();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 1);
});

test('Rosary coordinated prayer join refuses an empty allowed status', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: '',
          participation_status: 'JOINED',
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async listLiveSessions() {
        reads += 1;
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            participation_status: 'JOINED',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          participation_status: 'JOINED',
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      }
    }
  });
  const joined = shell.joinLiveSession('live-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await joined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 0);
});

test('Rosary coordinated prayer join keeps the session when the allowed status is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          participation_status: 'JOINED',
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async listLiveSessions() {
        reads += 1;
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            participation_status: 'JOINED',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          participation_status: 'JOINED',
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      }
    }
  });
  const done = await shell.joinLiveSession('live-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Joined coordinated prayer/i);
  assert.equal(reads, 1);
});

test('Rosary coordinated prayer join refuses an empty session id', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let lists = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinLiveSession() {
        return {session_id: '', status: 'LIVE', participation_status: 'JOINED', faith_scope: 'CATHOLIC', hardware: false};
      },
      async listLiveSessions() {
        lists += 1;
        return {items: [], faith_scope: 'CATHOLIC', hardware: false};
      },
      async getLiveSession() {
        return {session_id: 'live-aaaaaaaa', status: 'LIVE', participation_status: 'JOINED', hardware: false};
      }
    }
  });
  const joined = shell.joinLiveSession('live-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await joined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(lists, 0);
});

test('Rosary coordinated prayer join keeps the session when the session id is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let lists = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinLiveSession() {
        return {status: 'LIVE', participation_status: 'JOINED', faith_scope: 'CATHOLIC', hardware: false};
      },
      async listLiveSessions() {
        lists += 1;
        return {items: [], faith_scope: 'CATHOLIC', hardware: false};
      },
      async getLiveSession() {
        return {session_id: 'live-aaaaaaaa', status: 'LIVE', participation_status: 'JOINED', hardware: false};
      }
    }
  });
  const done = await shell.joinLiveSession('live-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Joined coordinated prayer/i);
  assert.equal(lists, 1);
});

test('Rosary coordinated prayer join refuses a different session', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinLiveSession() {
        return {session_id: 'live-bbbbbbbb', status: 'LIVE', participation_status: 'JOINED', faith_scope: 'CATHOLIC', hardware: false};
      },
      async listLiveSessions() {
        reads += 1;
        return {items: [], faith_scope: 'CATHOLIC', hardware: false};
      },
      async getLiveSession() {
        reads += 1;
        return {session_id: 'live-aaaaaaaa', status: 'LIVE', participation_status: 'JOINED', hardware: false};
      }
    }
  });
  const joined = shell.joinLiveSession('live-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await joined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 0);
});

test('Rosary coordinated prayer join reload refuses a different session', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinLiveSession() {
        return {session_id: 'live-aaaaaaaa', status: 'LIVE', participation_status: 'JOINED', faith_scope: 'CATHOLIC', hardware: false};
      },
      async listLiveSessions() {
        reads += 1;
        return {items: [], faith_scope: 'CATHOLIC', hardware: false};
      },
      async getLiveSession() {
        reads += 1;
        return {session_id: 'live-bbbbbbbb', status: 'LIVE', participation_status: 'JOINED', hardware: false};
      }
    }
  });
  const joined = shell.joinLiveSession('live-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await joined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 2);
});

test('Rosary coordinated prayer leave refuses a different session', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async leaveLiveSession() {
        return {session_id: 'live-bbbbbbbb', status: 'LIVE', participation_status: 'LEFT', faith_scope: 'CATHOLIC', hardware: false};
      },
      async listLiveSessions() {
        reads += 1;
        return {items: [], faith_scope: 'CATHOLIC', hardware: false};
      },
      async getLiveSession() {
        reads += 1;
        return {session_id: 'live-aaaaaaaa', status: 'LIVE', participation_status: 'LEFT', hardware: false};
      }
    }
  });
  const left = shell.leaveLiveSession('live-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await left;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 0);
});

test('Rosary coordinated prayer join refuses a left membership', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinLiveSession() {
        return {session_id: 'live-aaaaaaaa', status: 'LEFT', participation_status: 'LEFT', faith_scope: 'CATHOLIC', hardware: false};
      },
      async listLiveSessions() {
        reads += 1;
        return {items: [], faith_scope: 'CATHOLIC', hardware: false};
      },
      async getLiveSession() {
        reads += 1;
        return {session_id: 'live-aaaaaaaa', status: 'LIVE', participation_status: 'JOINED', hardware: false};
      }
    }
  });
  const joined = shell.joinLiveSession('live-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await joined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 0);
});

test('Rosary coordinated prayer leave list refuses a joined membership', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async leaveLiveSession() {
        return {session_id: 'live-aaaaaaaa', status: 'LIVE', participation_status: 'LEFT', faith_scope: 'CATHOLIC', hardware: false};
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            participation_status: 'JOINED',
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {session_id: 'live-aaaaaaaa', status: 'LIVE', participation_status: 'LEFT', hardware: false};
      }
    }
  });
  const left = shell.leaveLiveSession('live-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await left;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 0);
});

test('Rosary coordinated prayer leave list refuses a different mystery', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async leaveLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          participation_status: 'LEFT',
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            mystery_set: 'SORROWFUL',
            participation_status: 'LEFT',
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {session_id: 'live-aaaaaaaa', status: 'LIVE', mystery_set: 'JOYFUL', participation_status: 'LEFT', hardware: false};
      }
    }
  });
  const left = shell.leaveLiveSession('live-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await left;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 0);
});

test('Rosary coordinated prayer leave reload refuses a different mystery', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async leaveLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          participation_status: 'LEFT',
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            participation_status: 'LEFT',
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {session_id: 'live-aaaaaaaa', status: 'LIVE', mystery_set: 'SORROWFUL', participation_status: 'LEFT', hardware: false};
      }
    }
  });
  const left = shell.leaveLiveSession('live-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await left;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 1);
});

test('Rosary coordinated prayer leave list refuses a different title', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async leaveLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          participation_status: 'LEFT',
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            mystery_set: 'JOYFUL',
            title: 'Someone else',
            participation_status: 'LEFT',
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          participation_status: 'LEFT',
          hardware: false
        };
      }
    }
  });
  const left = shell.leaveLiveSession('live-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await left;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 0);
});

test('Rosary coordinated prayer leave reload refuses a different title', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async leaveLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          participation_status: 'LEFT',
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            mystery_set: 'JOYFUL',
            participation_status: 'LEFT',
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Someone else',
          participation_status: 'LEFT',
          hardware: false
        };
      }
    }
  });
  const left = shell.leaveLiveSession('live-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await left;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 1);
});

test('Rosary coordinated prayer leave list refuses a different start', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async leaveLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          starts_at: 1700000000,
          participation_status: 'LEFT',
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            mystery_set: 'JOYFUL',
            title: 'Local coordinated prayer',
            starts_at: 1700003600,
            participation_status: 'LEFT',
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          starts_at: 1700000000,
          participation_status: 'LEFT',
          hardware: false
        };
      }
    }
  });
  const left = shell.leaveLiveSession('live-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await left;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 0);
});

test('Rosary coordinated prayer leave reload refuses a different start', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async leaveLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          starts_at: 1700000000,
          participation_status: 'LEFT',
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            mystery_set: 'JOYFUL',
            title: 'Local coordinated prayer',
            participation_status: 'LEFT',
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          starts_at: 1700003600,
          participation_status: 'LEFT',
          hardware: false
        };
      }
    }
  });
  const left = shell.leaveLiveSession('live-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await left;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 1);
});

test('Rosary coordinated prayer leave list refuses a different count', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async leaveLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          starts_at: 1700000000,
          participant_count: 1,
          participation_status: 'LEFT',
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            mystery_set: 'JOYFUL',
            title: 'Local coordinated prayer',
            starts_at: 1700000000,
            participant_count: 2,
            participation_status: 'LEFT',
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          starts_at: 1700000000,
          participant_count: 1,
          participation_status: 'LEFT',
          hardware: false
        };
      }
    }
  });
  const left = shell.leaveLiveSession('live-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await left;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 0);
});

test('Rosary coordinated prayer leave reload refuses a different count', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async leaveLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          starts_at: 1700000000,
          participant_count: 1,
          participation_status: 'LEFT',
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            mystery_set: 'JOYFUL',
            title: 'Local coordinated prayer',
            starts_at: 1700000000,
            participation_status: 'LEFT',
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          starts_at: 1700000000,
          participant_count: 2,
          participation_status: 'LEFT',
          hardware: false
        };
      }
    }
  });
  const left = shell.leaveLiveSession('live-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await left;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 1);
});

test('Rosary coordinated prayer leave list refuses a different slug', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async leaveLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          starts_at: 1700000000,
          participant_count: 1,
          public_slug: 'local-coordinated-prayer',
          participation_status: 'LEFT',
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            mystery_set: 'JOYFUL',
            title: 'Local coordinated prayer',
            starts_at: 1700000000,
            participant_count: 1,
            public_slug: 'someone-else',
            participation_status: 'LEFT',
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          starts_at: 1700000000,
          participant_count: 1,
          public_slug: 'local-coordinated-prayer',
          participation_status: 'LEFT',
          hardware: false
        };
      }
    }
  });
  const left = shell.leaveLiveSession('live-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await left;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 0);
});

test('Rosary coordinated prayer leave reload refuses a different slug', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async leaveLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          starts_at: 1700000000,
          participant_count: 1,
          public_slug: 'local-coordinated-prayer',
          participation_status: 'LEFT',
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            mystery_set: 'JOYFUL',
            title: 'Local coordinated prayer',
            starts_at: 1700000000,
            participant_count: 1,
            participation_status: 'LEFT',
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          starts_at: 1700000000,
          participant_count: 1,
          public_slug: 'someone-else',
          participation_status: 'LEFT',
          hardware: false
        };
      }
    }
  });
  const left = shell.leaveLiveSession('live-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await left;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 1);
});

test('Rosary coordinated prayer join list refuses a left membership', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinLiveSession() {
        return {session_id: 'live-aaaaaaaa', status: 'LIVE', participation_status: 'JOINED', faith_scope: 'CATHOLIC', hardware: false};
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            participation_status: 'LEFT',
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {session_id: 'live-aaaaaaaa', status: 'LIVE', participation_status: 'JOINED', hardware: false};
      }
    }
  });
  const joined = shell.joinLiveSession('live-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await joined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 0);
});

test('Rosary coordinated prayer join list refuses an empty faith scope', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'JOINED',
          participation_status: 'JOINED',
          individual_enumeration: false,
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            participation_status: 'JOINED',
            individual_enumeration: false,
            faith_scope: '',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          participation_status: 'JOINED',
          individual_enumeration: false,
          hardware: false
        };
      }
    }
  });
  const joined = shell.joinLiveSession('live-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await joined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 0);
});

test('Rosary coordinated prayer join list keeps the session when the faith scope is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'JOINED',
          participation_status: 'JOINED',
          individual_enumeration: false,
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            participation_status: 'JOINED',
            individual_enumeration: false,
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          participation_status: 'JOINED',
          individual_enumeration: false,
          hardware: false
        };
      }
    }
  });
  const done = await shell.joinLiveSession('live-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Joined coordinated prayer/i);
  assert.equal(reads, 1);
});

test('Rosary coordinated prayer join list refuses a zero enumeration flag', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'JOINED',
          participation_status: 'JOINED',
          individual_enumeration: false,
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            participation_status: 'JOINED',
            individual_enumeration: 0,
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          participation_status: 'JOINED',
          individual_enumeration: false,
          hardware: false
        };
      }
    }
  });
  const joined = shell.joinLiveSession('live-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await joined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 0);
});

test('Rosary coordinated prayer join list keeps the session when the enumeration flag is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'JOINED',
          participation_status: 'JOINED',
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            participation_status: 'JOINED',
            individual_enumeration: false,
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          individual_enumeration: false,
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          participation_status: 'JOINED',
          individual_enumeration: false,
          hardware: false
        };
      }
    }
  });
  const done = await shell.joinLiveSession('live-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Joined coordinated prayer/i);
  assert.equal(reads, 1);
});

test('Rosary coordinated prayer join list refuses an empty mystery', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          participation_status: 'JOINED',
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            mystery_set: '',
            participation_status: 'JOINED',
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {session_id: 'live-aaaaaaaa', status: 'LIVE', participation_status: 'JOINED', hardware: false};
      }
    }
  });
  const joined = shell.joinLiveSession('live-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await joined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 0);
});

test('Rosary coordinated prayer join list keeps the session when the mystery is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          participation_status: 'JOINED',
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            participation_status: 'JOINED',
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {session_id: 'live-aaaaaaaa', status: 'LIVE', participation_status: 'JOINED', hardware: false};
      }
    }
  });
  const done = await shell.joinLiveSession('live-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Joined coordinated prayer/i);
  assert.equal(reads, 1);
});

test('Rosary coordinated prayer join list refuses a different mystery', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          participation_status: 'JOINED',
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            mystery_set: 'SORROWFUL',
            participation_status: 'JOINED',
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {session_id: 'live-aaaaaaaa', status: 'LIVE', mystery_set: 'JOYFUL', participation_status: 'JOINED', hardware: false};
      }
    }
  });
  const joined = shell.joinLiveSession('live-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await joined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 0);
});

test('Rosary coordinated prayer join reload refuses a different mystery', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          participation_status: 'JOINED',
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            participation_status: 'JOINED',
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {session_id: 'live-aaaaaaaa', status: 'LIVE', mystery_set: 'SORROWFUL', participation_status: 'JOINED', hardware: false};
      }
    }
  });
  const joined = shell.joinLiveSession('live-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await joined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 1);
});

test('Rosary coordinated prayer join list refuses a different title', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          participation_status: 'JOINED',
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            mystery_set: 'JOYFUL',
            title: 'Someone else',
            participation_status: 'JOINED',
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          participation_status: 'JOINED',
          hardware: false
        };
      }
    }
  });
  const joined = shell.joinLiveSession('live-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await joined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 0);
});

test('Rosary coordinated prayer join reload refuses a different title', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          participation_status: 'JOINED',
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            mystery_set: 'JOYFUL',
            participation_status: 'JOINED',
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Someone else',
          participation_status: 'JOINED',
          hardware: false
        };
      }
    }
  });
  const joined = shell.joinLiveSession('live-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await joined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 1);
});

test('Rosary coordinated prayer join list refuses a different start', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          starts_at: 1700000000,
          participation_status: 'JOINED',
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            mystery_set: 'JOYFUL',
            title: 'Local coordinated prayer',
            starts_at: 1700003600,
            participation_status: 'JOINED',
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          starts_at: 1700000000,
          participation_status: 'JOINED',
          hardware: false
        };
      }
    }
  });
  const joined = shell.joinLiveSession('live-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await joined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 0);
});

test('Rosary coordinated prayer join reload refuses a different start', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          starts_at: 1700000000,
          participation_status: 'JOINED',
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            mystery_set: 'JOYFUL',
            title: 'Local coordinated prayer',
            participation_status: 'JOINED',
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          starts_at: 1700003600,
          participation_status: 'JOINED',
          hardware: false
        };
      }
    }
  });
  const joined = shell.joinLiveSession('live-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await joined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 1);
});

test('Rosary coordinated prayer join list refuses a different count', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          starts_at: 1700000000,
          participant_count: 1,
          participation_status: 'JOINED',
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            mystery_set: 'JOYFUL',
            title: 'Local coordinated prayer',
            starts_at: 1700000000,
            participant_count: 2,
            participation_status: 'JOINED',
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          starts_at: 1700000000,
          participant_count: 1,
          participation_status: 'JOINED',
          hardware: false
        };
      }
    }
  });
  const joined = shell.joinLiveSession('live-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await joined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 0);
});

test('Rosary coordinated prayer join reload refuses a different count', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          starts_at: 1700000000,
          participant_count: 1,
          participation_status: 'JOINED',
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            mystery_set: 'JOYFUL',
            title: 'Local coordinated prayer',
            starts_at: 1700000000,
            participation_status: 'JOINED',
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          starts_at: 1700000000,
          participant_count: 2,
          participation_status: 'JOINED',
          hardware: false
        };
      }
    }
  });
  const joined = shell.joinLiveSession('live-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await joined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 1);
});

test('Rosary coordinated prayer join list refuses a different slug', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          starts_at: 1700000000,
          participant_count: 1,
          public_slug: 'local-coordinated-prayer',
          participation_status: 'JOINED',
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            mystery_set: 'JOYFUL',
            title: 'Local coordinated prayer',
            starts_at: 1700000000,
            participant_count: 1,
            public_slug: 'someone-else',
            participation_status: 'JOINED',
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          starts_at: 1700000000,
          participant_count: 1,
          public_slug: 'local-coordinated-prayer',
          participation_status: 'JOINED',
          hardware: false
        };
      }
    }
  });
  const joined = shell.joinLiveSession('live-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await joined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 0);
});

test('Rosary coordinated prayer join reload refuses a different slug', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          starts_at: 1700000000,
          participant_count: 1,
          public_slug: 'local-coordinated-prayer',
          participation_status: 'JOINED',
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async listLiveSessions() {
        return {
          items: [{
            session_id: 'live-aaaaaaaa',
            status: 'LIVE',
            mystery_set: 'JOYFUL',
            title: 'Local coordinated prayer',
            starts_at: 1700000000,
            participant_count: 1,
            participation_status: 'JOINED',
            faith_scope: 'CATHOLIC',
            hardware: false
          }],
          faith_scope: 'CATHOLIC',
          hardware: false
        };
      },
      async getLiveSession() {
        reads += 1;
        return {
          session_id: 'live-aaaaaaaa',
          status: 'LIVE',
          mystery_set: 'JOYFUL',
          title: 'Local coordinated prayer',
          starts_at: 1700000000,
          participant_count: 1,
          public_slug: 'someone-else',
          participation_status: 'JOINED',
          hardware: false
        };
      }
    }
  });
  const joined = shell.joinLiveSession('live-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await joined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 1);
});

test('Rosary coordinated prayer refuses live email on the write', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          individual_enumeration: false,
          hardware: false,
          live_email: true,
          participants: null,
          participant_names: null
        };
      },
      async listLiveSessions() {
        reads += 1;
        return {items: [], individual_enumeration: false, hardware: false, live_email: false};
      },
      async getLiveSession() {
        reads += 1;
        return {session_id: 'live-aaaaaaaa', individual_enumeration: false, hardware: false, live_email: false};
      }
    }
  });
  const created = shell.createLiveSession();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 0);
});

test('Rosary coordinated prayer refuses a lighting claim on the write', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createLiveSession() {
        return {
          session_id: 'live-aaaaaaaa',
          individual_enumeration: false,
          hardware: false,
          lighting: true,
          crucifix_counts: false,
          live_email: false,
          participants: null,
          participant_names: null
        };
      },
      async listLiveSessions() {
        reads += 1;
        return {items: [], individual_enumeration: false, hardware: false, lighting: false, live_email: false};
      },
      async getLiveSession() {
        reads += 1;
        return {session_id: 'live-aaaaaaaa', individual_enumeration: false, hardware: false, lighting: false, live_email: false};
      }
    }
  });
  const created = shell.createLiveSession();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware or enumeration/i);
  assert.equal(reads, 0);
});

test('Rosary memorial save refuses an empty dedication visibility', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createMemorial() {
        return {
          memorial_id: 'memorial-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          dedication_visibility: '',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          memorial_dedication: true,
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          visibility: 'NAMED',
          charged: false,
          payment_attempted: false,
          live_email: false,
          hardware: false
        };
      },
      async listMemorials() {
        reads += 1;
        return {items: [], memorial_handoff: true, charged: false, live_email: false, hardware: false};
      },
      async getMemorial() {
        reads += 1;
        return {
          memorial_id: 'memorial-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          charged: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.submitMemorial();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged memorial/i);
  assert.equal(reads, 0);
});

test('Rosary memorial save keeps the handoff when the dedication visibility is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createMemorial() {
        return {
          memorial_id: 'memorial-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          memorial_dedication: true,
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          visibility: 'NAMED',
          charged: false,
          payment_attempted: false,
          live_email: false,
          hardware: false
        };
      },
      async listMemorials() {
        reads += 1;
        return {items: [], memorial_handoff: true, charged: false, live_email: false, hardware: false};
      },
      async getMemorial() {
        reads += 1;
        return {
          memorial_id: 'memorial-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          charged: false,
          hardware: false
        };
      }
    }
  });
  const done = await shell.submitMemorial();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Dedication stays private/i);
  assert.equal(reads, 2);
});

test('Rosary memorial save refuses an empty status', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createMemorial() {
        return {
          memorial_id: 'memorial-aaaaaaaa',
          amount_cents: 100,
          status: '',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          memorial_dedication: true,
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          visibility: 'NAMED',
          charged: false,
          payment_attempted: false,
          live_email: false,
          hardware: false
        };
      },
      async listMemorials() {
        reads += 1;
        return {items: [], memorial_handoff: true, charged: false, live_email: false, hardware: false};
      },
      async getMemorial() {
        reads += 1;
        return {
          memorial_id: 'memorial-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          charged: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.submitMemorial();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged memorial/i);
  assert.equal(reads, 0);
});

test('Rosary memorial save keeps the handoff when the status is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createMemorial() {
        return {
          memorial_id: 'memorial-aaaaaaaa',
          amount_cents: 100,
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          memorial_dedication: true,
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          visibility: 'NAMED',
          charged: false,
          payment_attempted: false,
          live_email: false,
          hardware: false
        };
      },
      async listMemorials() {
        reads += 1;
        return {items: [], memorial_handoff: true, charged: false, live_email: false, hardware: false};
      },
      async getMemorial() {
        reads += 1;
        return {
          memorial_id: 'memorial-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          charged: false,
          hardware: false
        };
      }
    }
  });
  const done = await shell.submitMemorial();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Dedication stays private/i);
  assert.equal(reads, 2);
});

test('Rosary memorial save refuses an empty faith scope', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createMemorial() {
        return {
          memorial_id: 'memorial-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          memorial_dedication: true,
          faith_scope: '',
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          visibility: 'NAMED',
          charged: false,
          payment_attempted: false,
          live_email: false,
          hardware: false
        };
      },
      async listMemorials() {
        reads += 1;
        return {items: [], memorial_handoff: true, charged: false, live_email: false, hardware: false};
      },
      async getMemorial() {
        reads += 1;
        return {
          memorial_id: 'memorial-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          charged: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.submitMemorial();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged memorial/i);
  assert.equal(reads, 0);
});

test('Rosary memorial save keeps the handoff when the faith scope is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createMemorial() {
        return {
          memorial_id: 'memorial-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          memorial_dedication: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          visibility: 'NAMED',
          charged: false,
          payment_attempted: false,
          live_email: false,
          hardware: false
        };
      },
      async listMemorials() {
        reads += 1;
        return {items: [], memorial_handoff: true, charged: false, live_email: false, hardware: false};
      },
      async getMemorial() {
        reads += 1;
        return {
          memorial_id: 'memorial-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          charged: false,
          hardware: false
        };
      }
    }
  });
  const done = await shell.submitMemorial();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Dedication stays private/i);
  assert.equal(reads, 2);
});

test('Rosary memorial save refuses an empty currency', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createMemorial() {
        return {
          memorial_id: 'memorial-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          memorial_dedication: true,
          faith_scope: 'CATHOLIC',
          currency_code: '',
          cadence: 'ONE_TIME',
          visibility: 'NAMED',
          charged: false,
          payment_attempted: false,
          live_email: false,
          hardware: false
        };
      },
      async listMemorials() {
        reads += 1;
        return {items: [], memorial_handoff: true, charged: false, live_email: false, hardware: false};
      },
      async getMemorial() {
        reads += 1;
        return {
          memorial_id: 'memorial-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          charged: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.submitMemorial();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged memorial/i);
  assert.equal(reads, 0);
});

test('Rosary memorial save keeps the handoff when the currency is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createMemorial() {
        return {
          memorial_id: 'memorial-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          memorial_dedication: true,
          faith_scope: 'CATHOLIC',
          cadence: 'ONE_TIME',
          visibility: 'NAMED',
          charged: false,
          payment_attempted: false,
          live_email: false,
          hardware: false
        };
      },
      async listMemorials() {
        reads += 1;
        return {items: [], memorial_handoff: true, charged: false, live_email: false, hardware: false};
      },
      async getMemorial() {
        reads += 1;
        return {
          memorial_id: 'memorial-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          charged: false,
          hardware: false
        };
      }
    }
  });
  const done = await shell.submitMemorial();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Dedication stays private/i);
  assert.equal(reads, 2);
});

test('Rosary memorial save refuses a non-dollar handoff', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createMemorial() {
        return {
          memorial_id: 'memorial-aaaaaaaa',
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          memorial_dedication: true,
          faith_scope: 'CATHOLIC',
          currency_code: 'EUR',
          cadence: 'ONE_TIME',
          visibility: 'NAMED',
          charged: false,
          payment_attempted: false,
          live_email: false,
          hardware: false
        };
      },
      async listMemorials() {
        reads += 1;
        return {items: [], memorial_handoff: true, charged: false, live_email: false, hardware: false};
      },
      async getMemorial() {
        reads += 1;
        return {memorial_id: 'memorial-aaaaaaaa', status: 'INTENT_RECORDED', charged: false, hardware: false};
      }
    }
  });
  const saved = shell.submitMemorial();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged memorial/i);
  assert.equal(reads, 0);
});

test('Rosary memorial save refuses an empty cadence', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createMemorial() {
        return {
          memorial_id: 'memorial-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          memorial_dedication: true,
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: '',
          visibility: 'NAMED',
          charged: false,
          payment_attempted: false,
          live_email: false,
          hardware: false
        };
      },
      async listMemorials() {
        reads += 1;
        return {items: [], memorial_handoff: true, charged: false, live_email: false, hardware: false};
      },
      async getMemorial() {
        reads += 1;
        return {
          memorial_id: 'memorial-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          charged: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.submitMemorial();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged memorial/i);
  assert.equal(reads, 0);
});

test('Rosary memorial save keeps the handoff when the cadence is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createMemorial() {
        return {
          memorial_id: 'memorial-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          memorial_dedication: true,
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          visibility: 'NAMED',
          charged: false,
          payment_attempted: false,
          live_email: false,
          hardware: false
        };
      },
      async listMemorials() {
        reads += 1;
        return {items: [], memorial_handoff: true, charged: false, live_email: false, hardware: false};
      },
      async getMemorial() {
        reads += 1;
        return {
          memorial_id: 'memorial-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          charged: false,
          hardware: false
        };
      }
    }
  });
  const done = await shell.submitMemorial();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Dedication stays private/i);
  assert.equal(reads, 2);
});

test('Rosary memorial list refuses a repeating handoff', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createMemorial() {
        return {
          memorial_id: 'memorial-aaaaaaaa',
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          visibility: 'NAMED',
          charged: false,
          payment_attempted: false,
          live_email: false,
          hardware: false
        };
      },
      async listMemorials() {
        return {
          memorial_handoff: true,
          charged: false,
          live_email: false,
          hardware: false,
          items: [{
            memorial_id: 'memorial-aaaaaaaa',
            status: 'INTENT_RECORDED',
            dedication_visibility: 'PRIVATE',
            dedication_consent_recorded: true,
            memorial_handoff: true,
            currency_code: 'USD',
            cadence: 'MONTHLY',
            visibility: 'NAMED',
            charged: false,
            live_email: false,
            hardware: false
          }]
        };
      },
      async getMemorial() {
        reads += 1;
        return {memorial_id: 'memorial-aaaaaaaa', status: 'INTENT_RECORDED', currency_code: 'USD', charged: false, hardware: false};
      }
    }
  });
  const saved = shell.submitMemorial();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged memorial/i);
  assert.equal(reads, 0);
});

test('Rosary memorial save refuses a different amount', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createMemorial() {
        return {
          memorial_id: 'memorial-aaaaaaaa',
          intent_id: 'memorial-aaaaaaaa',
          amount_cents: 2500,
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          visibility: 'NAMED',
          charged: false,
          payment_attempted: false,
          live_email: false,
          hardware: false
        };
      },
      async listMemorials() {
        reads += 1;
        return {items: [], memorial_handoff: true, charged: false, live_email: false, hardware: false};
      },
      async getMemorial() {
        reads += 1;
        return {memorial_id: 'memorial-aaaaaaaa', amount_cents: 100, status: 'INTENT_RECORDED', dedication_visibility: 'PRIVATE', dedication_consent_recorded: true, memorial_handoff: true, currency_code: 'USD', cadence: 'ONE_TIME', visibility: 'NAMED', charged: false};
      }
    }
  });
  const saved = shell.submitMemorial();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged memorial/i);
  assert.equal(reads, 0);
});

test('Rosary memorial list refuses a different amount', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createMemorial() {
        return {
          memorial_id: 'memorial-aaaaaaaa',
          intent_id: 'memorial-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          visibility: 'NAMED',
          charged: false,
          payment_attempted: false,
          live_email: false,
          hardware: false
        };
      },
      async listMemorials() {
        return {
          memorial_handoff: true,
          charged: false,
          live_email: false,
          hardware: false,
          items: [{
            memorial_id: 'memorial-aaaaaaaa',
            intent_id: 'memorial-aaaaaaaa',
            amount_cents: 2500,
            status: 'INTENT_RECORDED',
            dedication_visibility: 'PRIVATE',
            dedication_consent_recorded: true,
            memorial_handoff: true,
            currency_code: 'USD',
            cadence: 'ONE_TIME',
            visibility: 'NAMED',
            charged: false,
            payment_attempted: false,
            live_email: false,
            hardware: false
          }]
        };
      },
      async getMemorial() {
        reads += 1;
        return {
          memorial_id: 'memorial-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          visibility: 'NAMED',
          charged: false
        };
      }
    }
  });
  const saved = shell.submitMemorial();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged memorial/i);
  assert.equal(reads, 0);
});

test('Rosary memorial reload refuses a different amount', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createMemorial() {
        return {
          memorial_id: 'memorial-aaaaaaaa',
          intent_id: 'memorial-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          visibility: 'NAMED',
          charged: false,
          payment_attempted: false,
          live_email: false,
          hardware: false
        };
      },
      async listMemorials() {
        return {items: [], memorial_handoff: true, charged: false, live_email: false, hardware: false};
      },
      async getMemorial() {
        reads += 1;
        return {
          memorial_id: 'memorial-aaaaaaaa',
          intent_id: 'memorial-aaaaaaaa',
          amount_cents: 2500,
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          visibility: 'NAMED',
          charged: false,
          payment_attempted: false,
          live_email: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.submitMemorial();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged memorial/i);
  assert.equal(reads, 1);
});

test('Rosary memorial list refuses a different donor reference', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createMemorial() {
        return {
          memorial_id: 'memorial-aaaaaaaa',
          intent_id: 'memorial-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          donor_reference: 'NA-DON-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          visibility: 'NAMED',
          charged: false,
          payment_attempted: false,
          live_email: false,
          hardware: false
        };
      },
      async listMemorials() {
        return {
          memorial_handoff: true,
          charged: false,
          live_email: false,
          hardware: false,
          items: [{
            memorial_id: 'memorial-aaaaaaaa',
            intent_id: 'memorial-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            donor_reference: 'NA-DON-bbbbbbbb',
            amount_cents: 100,
            status: 'INTENT_RECORDED',
            dedication_visibility: 'PRIVATE',
            dedication_consent_recorded: true,
            memorial_handoff: true,
            currency_code: 'USD',
            cadence: 'ONE_TIME',
            visibility: 'NAMED',
            charged: false,
            payment_attempted: false,
            live_email: false,
            hardware: false
          }]
        };
      },
      async getMemorial() {
        reads += 1;
        return {
          memorial_id: 'memorial-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          donor_reference: 'NA-DON-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          visibility: 'NAMED',
          charged: false
        };
      }
    }
  });
  const saved = shell.submitMemorial();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged memorial/i);
  assert.equal(reads, 0);
});

test('Rosary memorial list keeps the handoff when the donor reference is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createMemorial() {
        return {
          memorial_id: 'memorial-aaaaaaaa',
          intent_id: 'memorial-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          donor_reference: 'NA-DON-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          visibility: 'NAMED',
          charged: false,
          payment_attempted: false,
          live_email: false,
          hardware: false
        };
      },
      async listMemorials() {
        return {
          memorial_handoff: true,
          charged: false,
          live_email: false,
          hardware: false,
          items: [{
            memorial_id: 'memorial-aaaaaaaa',
            intent_id: 'memorial-aaaaaaaa',
            parish_id: 'parish-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 100,
            status: 'INTENT_RECORDED',
            dedication_visibility: 'PRIVATE',
            dedication_consent_recorded: true,
            memorial_handoff: true,
            currency_code: 'USD',
            cadence: 'ONE_TIME',
            visibility: 'NAMED',
            charged: false,
            payment_attempted: false,
            live_email: false,
            hardware: false
          }]
        };
      },
      async getMemorial() {
        reads += 1;
        return {
          memorial_id: 'memorial-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          donor_reference: 'NA-DON-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          visibility: 'NAMED',
          charged: false
        };
      }
    }
  });
  const done = await shell.submitMemorial();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Uncharged Offertory memorial handoff/i);
  assert.equal(reads, 1);
});

test('Rosary memorial list refuses a different parish', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createMemorial() {
        return {
          memorial_id: 'memorial-aaaaaaaa',
          intent_id: 'memorial-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          visibility: 'NAMED',
          charged: false,
          payment_attempted: false,
          live_email: false,
          hardware: false
        };
      },
      async listMemorials() {
        return {
          memorial_handoff: true,
          charged: false,
          live_email: false,
          hardware: false,
          items: [{
            memorial_id: 'memorial-aaaaaaaa',
            intent_id: 'memorial-aaaaaaaa',
            parish_id: 'parish-bbbbbbbb',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 100,
            status: 'INTENT_RECORDED',
            dedication_visibility: 'PRIVATE',
            dedication_consent_recorded: true,
            memorial_handoff: true,
            currency_code: 'USD',
            cadence: 'ONE_TIME',
            visibility: 'NAMED',
            charged: false,
            payment_attempted: false,
            live_email: false,
            hardware: false
          }]
        };
      },
      async getMemorial() {
        reads += 1;
        return {
          memorial_id: 'memorial-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          visibility: 'NAMED',
          charged: false
        };
      }
    }
  });
  const saved = shell.submitMemorial();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged memorial/i);
  assert.equal(reads, 0);
});

test('Rosary memorial list keeps the handoff when the parish is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createMemorial() {
        return {
          memorial_id: 'memorial-aaaaaaaa',
          intent_id: 'memorial-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          visibility: 'NAMED',
          charged: false,
          payment_attempted: false,
          live_email: false,
          hardware: false
        };
      },
      async listMemorials() {
        return {
          memorial_handoff: true,
          charged: false,
          live_email: false,
          hardware: false,
          items: [{
            memorial_id: 'memorial-aaaaaaaa',
            intent_id: 'memorial-aaaaaaaa',
            fund_id: 'fund-aaaaaaaa',
            amount_cents: 100,
            status: 'INTENT_RECORDED',
            dedication_visibility: 'PRIVATE',
            dedication_consent_recorded: true,
            memorial_handoff: true,
            currency_code: 'USD',
            cadence: 'ONE_TIME',
            visibility: 'NAMED',
            charged: false,
            payment_attempted: false,
            live_email: false,
            hardware: false
          }]
        };
      },
      async getMemorial() {
        reads += 1;
        return {
          memorial_id: 'memorial-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          visibility: 'NAMED',
          charged: false
        };
      }
    }
  });
  const done = await shell.submitMemorial();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Uncharged Offertory memorial handoff/i);
  assert.equal(reads, 1);
});

test('Rosary memorial list refuses a different fund', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createMemorial() {
        return {
          memorial_id: 'memorial-aaaaaaaa',
          intent_id: 'memorial-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          visibility: 'NAMED',
          charged: false,
          payment_attempted: false,
          live_email: false,
          hardware: false
        };
      },
      async listMemorials() {
        return {
          memorial_handoff: true,
          charged: false,
          live_email: false,
          hardware: false,
          items: [{
            memorial_id: 'memorial-aaaaaaaa',
            intent_id: 'memorial-aaaaaaaa',
            fund_id: 'fund-other',
            amount_cents: 100,
            status: 'INTENT_RECORDED',
            dedication_visibility: 'PRIVATE',
            dedication_consent_recorded: true,
            memorial_handoff: true,
            currency_code: 'USD',
            cadence: 'ONE_TIME',
            visibility: 'NAMED',
            charged: false,
            payment_attempted: false,
            live_email: false,
            hardware: false
          }]
        };
      },
      async getMemorial() {
        reads += 1;
        return {
          memorial_id: 'memorial-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          visibility: 'NAMED',
          charged: false
        };
      }
    }
  });
  const saved = shell.submitMemorial();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged memorial/i);
  assert.equal(reads, 0);
});

test('Rosary memorial reload refuses a different donor reference', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createMemorial() {
        return {
          memorial_id: 'memorial-aaaaaaaa',
          intent_id: 'memorial-aaaaaaaa',
          donor_reference: 'NA-DON-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          visibility: 'NAMED',
          charged: false,
          payment_attempted: false,
          live_email: false,
          hardware: false
        };
      },
      async listMemorials() {
        return {items: [], memorial_handoff: true, charged: false, live_email: false, hardware: false};
      },
      async getMemorial() {
        reads += 1;
        return {
          memorial_id: 'memorial-aaaaaaaa',
          intent_id: 'memorial-aaaaaaaa',
          donor_reference: 'NA-DON-bbbbbbbb',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          visibility: 'NAMED',
          charged: false,
          payment_attempted: false,
          live_email: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.submitMemorial();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged memorial/i);
  assert.equal(reads, 1);
});

test('Rosary memorial reload allows an omitted donor reference', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createMemorial() {
        return {
          memorial_id: 'memorial-aaaaaaaa',
          intent_id: 'memorial-aaaaaaaa',
          donor_reference: 'NA-DON-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          visibility: 'NAMED',
          charged: false,
          payment_attempted: false,
          live_email: false,
          hardware: false
        };
      },
      async listMemorials() {
        return {items: [], memorial_handoff: true, charged: false, live_email: false, hardware: false};
      },
      async getMemorial() {
        reads += 1;
        return {
          memorial_id: 'memorial-aaaaaaaa',
          intent_id: 'memorial-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          visibility: 'NAMED',
          charged: false,
          payment_attempted: false,
          live_email: false,
          hardware: false
        };
      }
    }
  });
  const done = await shell.submitMemorial();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /memorial handoff/i);
  assert.equal(reads, 1);
});

test('Rosary memorial reload refuses a different parish', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createMemorial() {
        return {
          memorial_id: 'memorial-aaaaaaaa',
          intent_id: 'memorial-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          visibility: 'NAMED',
          charged: false,
          payment_attempted: false,
          live_email: false,
          hardware: false
        };
      },
      async listMemorials() {
        return {items: [], memorial_handoff: true, charged: false, live_email: false, hardware: false};
      },
      async getMemorial() {
        reads += 1;
        return {
          memorial_id: 'memorial-aaaaaaaa',
          intent_id: 'memorial-aaaaaaaa',
          parish_id: 'parish-bbbbbbbb',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          visibility: 'NAMED',
          charged: false,
          payment_attempted: false,
          live_email: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.submitMemorial();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged memorial/i);
  assert.equal(reads, 1);
});

test('Rosary memorial reload allows an omitted parish', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createMemorial() {
        return {
          memorial_id: 'memorial-aaaaaaaa',
          intent_id: 'memorial-aaaaaaaa',
          parish_id: 'parish-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          visibility: 'NAMED',
          charged: false,
          payment_attempted: false,
          live_email: false,
          hardware: false
        };
      },
      async listMemorials() {
        return {items: [], memorial_handoff: true, charged: false, live_email: false, hardware: false};
      },
      async getMemorial() {
        reads += 1;
        return {
          memorial_id: 'memorial-aaaaaaaa',
          intent_id: 'memorial-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          visibility: 'NAMED',
          charged: false,
          payment_attempted: false,
          live_email: false,
          hardware: false
        };
      }
    }
  });
  const done = await shell.submitMemorial();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /memorial handoff/i);
  assert.equal(reads, 1);
});

test('Rosary memorial reload refuses a different fund', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createMemorial() {
        return {
          memorial_id: 'memorial-aaaaaaaa',
          intent_id: 'memorial-aaaaaaaa',
          fund_id: 'fund-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          visibility: 'NAMED',
          charged: false,
          payment_attempted: false,
          live_email: false,
          hardware: false
        };
      },
      async listMemorials() {
        return {items: [], memorial_handoff: true, charged: false, live_email: false, hardware: false};
      },
      async getMemorial() {
        reads += 1;
        return {
          memorial_id: 'memorial-aaaaaaaa',
          intent_id: 'memorial-aaaaaaaa',
          fund_id: 'fund-other',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          visibility: 'NAMED',
          charged: false,
          payment_attempted: false,
          live_email: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.submitMemorial();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged memorial/i);
  assert.equal(reads, 1);
});

test('Rosary memorial reload refuses a different handoff', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createMemorial() {
        return {
          memorial_id: 'memorial-aaaaaaaa',
          intent_id: 'memorial-aaaaaaaa',
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          visibility: 'NAMED',
          charged: false,
          payment_attempted: false,
          live_email: false,
          hardware: false
        };
      },
      async listMemorials() {
        return {items: [], memorial_handoff: true, charged: false, live_email: false, hardware: false};
      },
      async getMemorial() {
        reads += 1;
        return {
          memorial_id: 'memorial-other',
          intent_id: 'memorial-other',
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          visibility: 'NAMED',
          charged: false,
          payment_attempted: false,
          live_email: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.submitMemorial();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged memorial/i);
  assert.equal(reads, 1);
});

test('Rosary memorial save refuses an empty visibility', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createMemorial() {
        return {
          memorial_id: 'memorial-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          memorial_dedication: true,
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          visibility: '',
          charged: false,
          payment_attempted: false,
          live_email: false,
          hardware: false
        };
      },
      async listMemorials() {
        reads += 1;
        return {items: [], memorial_handoff: true, charged: false, live_email: false, hardware: false};
      },
      async getMemorial() {
        reads += 1;
        return {
          memorial_id: 'memorial-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          visibility: 'NAMED',
          charged: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.submitMemorial();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged memorial/i);
  assert.equal(reads, 0);
});

test('Rosary memorial save keeps the handoff when the visibility is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createMemorial() {
        return {
          memorial_id: 'memorial-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          memorial_dedication: true,
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          charged: false,
          payment_attempted: false,
          live_email: false,
          hardware: false
        };
      },
      async listMemorials() {
        reads += 1;
        return {items: [], memorial_handoff: true, charged: false, live_email: false, hardware: false};
      },
      async getMemorial() {
        reads += 1;
        return {
          memorial_id: 'memorial-aaaaaaaa',
          amount_cents: 100,
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          visibility: 'NAMED',
          charged: false,
          hardware: false
        };
      }
    }
  });
  const done = await shell.submitMemorial();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Dedication stays private/i);
  assert.equal(reads, 2);
});

test('Rosary memorial reload refuses an anonymous handoff', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createMemorial() {
        return {
          memorial_id: 'memorial-aaaaaaaa',
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          currency_code: 'USD',
          cadence: 'ONE_TIME',
          visibility: 'NAMED',
          charged: false,
          payment_attempted: false,
          live_email: false,
          hardware: false
        };
      },
      async listMemorials() {
        return {
          memorial_handoff: true,
          charged: false,
          live_email: false,
          hardware: false,
          items: [{
            memorial_id: 'memorial-aaaaaaaa',
            status: 'INTENT_RECORDED',
            dedication_visibility: 'PRIVATE',
            dedication_consent_recorded: true,
            memorial_handoff: true,
            currency_code: 'USD',
            cadence: 'ONE_TIME',
            visibility: 'NAMED',
            charged: false,
            live_email: false,
            hardware: false
          }]
        };
      },
      async getMemorial() {
        reads += 1;
        return {
          memorial_id: 'memorial-aaaaaaaa',
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          currency_code: 'USD',
          visibility: 'ANONYMOUS',
          charged: false,
          live_email: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.submitMemorial();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged memorial/i);
  assert.equal(reads, 1);
});

test('Rosary memorial save refuses an intent that was already settled', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createMemorial() {
        return {
          memorial_id: 'memorial-aaaaaaaa',
          status: 'SETTLED',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          charged: false,
          payment_attempted: false,
          live_email: false,
          hardware: false
        };
      },
      async listMemorials() {
        reads += 1;
        return {items: [], memorial_handoff: true, charged: false, live_email: false, hardware: false};
      },
      async getMemorial() {
        reads += 1;
        return {memorial_id: 'memorial-aaaaaaaa', status: 'INTENT_RECORDED', charged: false, hardware: false};
      }
    }
  });
  const saved = shell.submitMemorial();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged memorial/i);
  assert.equal(reads, 0);
});

test('Rosary memorial reload refuses a public dedication', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createMemorial() {
        return {
          memorial_id: 'memorial-aaaaaaaa',
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PRIVATE',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          faith_scope: 'CATHOLIC',
          charged: false,
          payment_attempted: false,
          live_email: false,
          hardware: false
        };
      },
      async listMemorials() {
        return {
          memorial_handoff: true,
          charged: false,
          live_email: false,
          hardware: false,
          items: [{
            memorial_id: 'memorial-aaaaaaaa',
            status: 'INTENT_RECORDED',
            dedication_visibility: 'PRIVATE',
            dedication_consent_recorded: true,
            memorial_handoff: true,
            charged: false,
            live_email: false,
            hardware: false
          }]
        };
      },
      async getMemorial() {
        reads += 1;
        return {
          memorial_id: 'memorial-aaaaaaaa',
          status: 'INTENT_RECORDED',
          dedication_visibility: 'PUBLIC',
          dedication_consent_recorded: true,
          memorial_handoff: true,
          charged: false,
          live_email: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.submitMemorial();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged memorial/i);
  assert.equal(reads, 1);
});

test('Rosary memorial save refuses live email on the memorial list', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createMemorial() {
        return {memorial_id: 'memorial-aaaaaaaa', charged: false, payment_attempted: false, live_email: false, hardware: false};
      },
      async listMemorials() {
        return {
          charged: false,
          live_email: false,
          hardware: false,
          items: [{memorial_id: 'memorial-aaaaaaaa', charged: false, live_email: true, hardware: false}]
        };
      },
      async getMemorial() {
        reads += 1;
        return {memorial_id: 'memorial-aaaaaaaa', charged: false, live_email: false, hardware: false};
      }
    }
  });
  const saved = shell.submitMemorial();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged memorial/i);
  assert.equal(reads, 0);
});

test('Rosary memorial save refuses a commerce checkout on the memorial list', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createMemorial() {
        return {memorial_id: 'memorial-aaaaaaaa', charged: false, payment_attempted: false, commerce_checkout: false, live_email: false, hardware: false};
      },
      async listMemorials() {
        return {
          charged: false,
          payment_attempted: false,
          commerce_checkout: false,
          live_email: false,
          hardware: false,
          items: [{
            memorial_id: 'memorial-aaaaaaaa',
            charged: false,
            payment_attempted: false,
            commerce_checkout: true,
            live_email: false,
            hardware: false
          }]
        };
      },
      async getMemorial() {
        reads += 1;
        return {memorial_id: 'memorial-aaaaaaaa', charged: false, payment_attempted: false, commerce_checkout: false, live_email: false, hardware: false};
      }
    }
  });
  const saved = shell.submitMemorial();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /charged memorial/i);
  assert.equal(reads, 0);
});

test('Rosary group accept refuses an empty invite id', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async acceptGroupInvite() {
        return {invite_id: '', group_id: 'rosary-grp-aaaaaaaa', status: 'ACCEPTED', live_email: false, hardware: false};
      },
      async listGroupInvites() {
        reads += 1;
        return {items: [], live_email: false, hardware: false};
      },
      async getGroup() {
        return {group_id: 'rosary-grp-aaaaaaaa', hardware: false, live_email: false};
      }
    }
  });
  const accepted = shell.acceptGroupInvite('rosary-grp-aaaaaaaa', 'ros-invite-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await accepted;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 0);
});

test('Rosary group accept keeps the invite when the invite id is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async acceptGroupInvite() {
        return {group_id: 'rosary-grp-aaaaaaaa', status: 'ACCEPTED', live_email: false, hardware: false};
      },
      async listGroupInvites() {
        reads += 1;
        return {items: [], live_email: false, hardware: false};
      },
      async getGroup() {
        return {group_id: 'rosary-grp-aaaaaaaa', hardware: false, live_email: false};
      }
    }
  });
  const done = await shell.acceptGroupInvite('rosary-grp-aaaaaaaa', 'ros-invite-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /invite accepted/i);
  assert.equal(reads, 1);
});

test('Rosary group accept refuses an empty group id', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async acceptGroupInvite() {
        return {invite_id: 'ros-invite-aaaaaaaa', group_id: '', status: 'ACCEPTED', live_email: false, hardware: false};
      },
      async listGroupInvites() {
        reads += 1;
        return {items: [], live_email: false, hardware: false};
      },
      async getGroup() {
        return {group_id: 'rosary-grp-aaaaaaaa', hardware: false, live_email: false};
      }
    }
  });
  const accepted = shell.acceptGroupInvite('rosary-grp-aaaaaaaa', 'ros-invite-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await accepted;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 0);
});

test('Rosary group accept keeps the invite when the group id is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async acceptGroupInvite() {
        return {invite_id: 'ros-invite-aaaaaaaa', status: 'ACCEPTED', live_email: false, hardware: false};
      },
      async listGroupInvites() {
        reads += 1;
        return {items: [], live_email: false, hardware: false};
      },
      async getGroup() {
        return {group_id: 'rosary-grp-aaaaaaaa', hardware: false, live_email: false};
      }
    }
  });
  const done = await shell.acceptGroupInvite('rosary-grp-aaaaaaaa', 'ros-invite-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /invite accepted/i);
  assert.equal(reads, 1);
});

test('Rosary group accept refuses an empty matched group id', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async acceptGroupInvite() {
        return {
          invite_id: 'ros-invite-aaaaaaaa',
          group_id: 'rosary-grp-aaaaaaaa',
          status: 'ACCEPTED',
          live_email: false,
          hardware: false,
          items: [{
            invite_id: 'ros-invite-aaaaaaaa',
            group_id: '',
            status: 'ACCEPTED',
            live_email: false,
            hardware: false
          }]
        };
      },
      async listGroupInvites() {
        reads += 1;
        return {items: [], live_email: false, hardware: false};
      },
      async getGroup() {
        return {group_id: 'rosary-grp-aaaaaaaa', hardware: false, live_email: false};
      }
    }
  });
  const accepted = shell.acceptGroupInvite('rosary-grp-aaaaaaaa', 'ros-invite-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await accepted;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 0);
});

test('Rosary group accept keeps the invite when the matched group id is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async acceptGroupInvite() {
        return {
          invite_id: 'ros-invite-aaaaaaaa',
          group_id: 'rosary-grp-aaaaaaaa',
          status: 'ACCEPTED',
          live_email: false,
          hardware: false,
          items: [{
            invite_id: 'ros-invite-aaaaaaaa',
            status: 'ACCEPTED',
            live_email: false,
            hardware: false
          }]
        };
      },
      async listGroupInvites() {
        reads += 1;
        return {items: [], live_email: false, hardware: false};
      },
      async getGroup() {
        return {group_id: 'rosary-grp-aaaaaaaa', hardware: false, live_email: false};
      }
    }
  });
  const done = await shell.acceptGroupInvite('rosary-grp-aaaaaaaa', 'ros-invite-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /invite accepted/i);
  assert.equal(reads, 1);
});

test('Rosary group accept refuses a different invite', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async acceptGroupInvite() {
        return {invite_id: 'ros-invite-bbbbbbbb', group_id: 'rosary-grp-aaaaaaaa', status: 'ACCEPTED', live_email: false, hardware: false};
      },
      async listGroupInvites() {
        reads += 1;
        return {items: [], live_email: false, hardware: false};
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-grp-aaaaaaaa', hardware: false, live_email: false};
      }
    }
  });
  const accepted = shell.acceptGroupInvite('rosary-grp-aaaaaaaa', 'ros-invite-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await accepted;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 0);
});

test('Rosary group accept list refuses a different group', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async acceptGroupInvite() {
        return {invite_id: 'ros-invite-aaaaaaaa', group_id: 'rosary-grp-aaaaaaaa', status: 'ACCEPTED', live_email: false, hardware: false};
      },
      async listGroupInvites() {
        return {
          items: [{invite_id: 'ros-invite-aaaaaaaa', group_id: 'rosary-grp-bbbbbbbb', status: 'ACCEPTED', live_email: false, hardware: false}],
          live_email: false,
          hardware: false
        };
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-grp-aaaaaaaa', hardware: false, live_email: false};
      }
    }
  });
  const accepted = shell.acceptGroupInvite('rosary-grp-aaaaaaaa', 'ros-invite-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await accepted;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 0);
});

test('Rosary group accept reload refuses an empty group id', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async acceptGroupInvite() {
        return {invite_id: 'ros-invite-aaaaaaaa', group_id: 'rosary-grp-aaaaaaaa', status: 'ACCEPTED', live_email: false, hardware: false};
      },
      async listGroupInvites() {
        return {
          items: [{invite_id: 'ros-invite-aaaaaaaa', group_id: 'rosary-grp-aaaaaaaa', status: 'ACCEPTED', live_email: false, hardware: false}],
          live_email: false,
          hardware: false
        };
      },
      async getGroup() {
        reads += 1;
        return {group_id: '', hardware: false, live_email: false};
      }
    }
  });
  const accepted = shell.acceptGroupInvite('rosary-grp-aaaaaaaa', 'ros-invite-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await accepted;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary group accept reload keeps the invite when the saved group id is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async acceptGroupInvite() {
        return {invite_id: 'ros-invite-aaaaaaaa', group_id: 'rosary-grp-aaaaaaaa', status: 'ACCEPTED', live_email: false, hardware: false};
      },
      async listGroupInvites() {
        return {
          items: [{invite_id: 'ros-invite-aaaaaaaa', group_id: 'rosary-grp-aaaaaaaa', status: 'ACCEPTED', live_email: false, hardware: false}],
          live_email: false,
          hardware: false
        };
      },
      async getGroup() {
        reads += 1;
        return {hardware: false, live_email: false};
      }
    }
  });
  const done = await shell.acceptGroupInvite('rosary-grp-aaaaaaaa', 'ros-invite-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /In-app group invite accepted/i);
  assert.equal(reads, 1);
});

test('Rosary group accept reload refuses a different group', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async acceptGroupInvite() {
        return {invite_id: 'ros-invite-aaaaaaaa', group_id: 'rosary-grp-aaaaaaaa', status: 'ACCEPTED', live_email: false, hardware: false};
      },
      async listGroupInvites() {
        return {
          items: [{invite_id: 'ros-invite-aaaaaaaa', group_id: 'rosary-grp-aaaaaaaa', status: 'ACCEPTED', live_email: false, hardware: false}],
          live_email: false,
          hardware: false
        };
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-grp-bbbbbbbb', hardware: false, live_email: false};
      }
    }
  });
  const accepted = shell.acceptGroupInvite('rosary-grp-aaaaaaaa', 'ros-invite-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await accepted;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary group accept list refuses an empty label', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async acceptGroupInvite() {
        return {
          invite_id: 'ros-invite-aaaaaaaa',
          group_id: 'rosary-grp-aaaaaaaa',
          status: 'ACCEPTED',
          invited_label: 'Local sandbox member',
          live_email: false,
          hardware: false
        };
      },
      async listGroupInvites() {
        return {
          items: [{
            invite_id: 'ros-invite-aaaaaaaa',
            group_id: 'rosary-grp-aaaaaaaa',
            status: 'ACCEPTED',
            invited_label: '',
            live_email: false,
            hardware: false
          }],
          live_email: false,
          hardware: false
        };
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-grp-aaaaaaaa', hardware: false, live_email: false};
      }
    }
  });
  const accepted = shell.acceptGroupInvite('rosary-grp-aaaaaaaa', 'ros-invite-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await accepted;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 0);
});

test('Rosary group accept list keeps the invite when the label is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async acceptGroupInvite() {
        return {
          invite_id: 'ros-invite-aaaaaaaa',
          group_id: 'rosary-grp-aaaaaaaa',
          status: 'ACCEPTED',
          invited_label: 'Local sandbox member',
          live_email: false,
          hardware: false
        };
      },
      async listGroupInvites() {
        return {
          items: [{
            invite_id: 'ros-invite-aaaaaaaa',
            group_id: 'rosary-grp-aaaaaaaa',
            status: 'ACCEPTED',
            live_email: false,
            hardware: false
          }],
          live_email: false,
          hardware: false
        };
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-grp-aaaaaaaa', hardware: false, live_email: false};
      }
    }
  });
  const done = await shell.acceptGroupInvite('rosary-grp-aaaaaaaa', 'ros-invite-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /In-app group invite accepted/i);
  assert.equal(reads, 1);
});

test('Rosary group accept list refuses a different label', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async acceptGroupInvite() {
        return {
          invite_id: 'ros-invite-aaaaaaaa',
          group_id: 'rosary-grp-aaaaaaaa',
          status: 'ACCEPTED',
          invited_label: 'Local sandbox member',
          live_email: false,
          hardware: false
        };
      },
      async listGroupInvites() {
        return {
          items: [{
            invite_id: 'ros-invite-aaaaaaaa',
            group_id: 'rosary-grp-aaaaaaaa',
            status: 'ACCEPTED',
            invited_label: 'Someone else',
            live_email: false,
            hardware: false
          }],
          live_email: false,
          hardware: false
        };
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-grp-aaaaaaaa', hardware: false, live_email: false};
      }
    }
  });
  const accepted = shell.acceptGroupInvite('rosary-grp-aaaaaaaa', 'ros-invite-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await accepted;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 0);
});

test('Rosary group decline list refuses an empty label', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async declineGroupInvite() {
        return {
          invite_id: 'ros-invite-aaaaaaaa',
          group_id: 'rosary-grp-aaaaaaaa',
          status: 'DECLINED',
          invited_label: 'Local sandbox member',
          live_email: false,
          hardware: false
        };
      },
      async listGroupInvites() {
        return {
          items: [{
            invite_id: 'ros-invite-aaaaaaaa',
            group_id: 'rosary-grp-aaaaaaaa',
            status: 'DECLINED',
            invited_label: '',
            live_email: false,
            hardware: false
          }],
          live_email: false,
          hardware: false
        };
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-grp-aaaaaaaa', hardware: false, live_email: false};
      }
    }
  });
  const declined = shell.declineGroupInvite('rosary-grp-aaaaaaaa', 'ros-invite-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await declined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 0);
});

test('Rosary group decline list keeps the invite when the label is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async declineGroupInvite() {
        return {
          invite_id: 'ros-invite-aaaaaaaa',
          group_id: 'rosary-grp-aaaaaaaa',
          status: 'DECLINED',
          invited_label: 'Local sandbox member',
          live_email: false,
          hardware: false
        };
      },
      async listGroupInvites() {
        return {
          items: [{
            invite_id: 'ros-invite-aaaaaaaa',
            group_id: 'rosary-grp-aaaaaaaa',
            status: 'DECLINED',
            live_email: false,
            hardware: false
          }],
          live_email: false,
          hardware: false
        };
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-grp-aaaaaaaa', hardware: false, live_email: false};
      }
    }
  });
  const done = await shell.declineGroupInvite('rosary-grp-aaaaaaaa', 'ros-invite-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /In-app group invite declined/i);
  assert.equal(reads, 1);
});

test('Rosary group decline list refuses a different label', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async declineGroupInvite() {
        return {
          invite_id: 'ros-invite-aaaaaaaa',
          group_id: 'rosary-grp-aaaaaaaa',
          status: 'DECLINED',
          invited_label: 'Local sandbox member',
          live_email: false,
          hardware: false
        };
      },
      async listGroupInvites() {
        return {
          items: [{
            invite_id: 'ros-invite-aaaaaaaa',
            group_id: 'rosary-grp-aaaaaaaa',
            status: 'DECLINED',
            invited_label: 'Someone else',
            live_email: false,
            hardware: false
          }],
          live_email: false,
          hardware: false
        };
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-grp-aaaaaaaa', hardware: false, live_email: false};
      }
    }
  });
  const declined = shell.declineGroupInvite('rosary-grp-aaaaaaaa', 'ros-invite-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await declined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 0);
});

test('Rosary group decline reload refuses an empty group id', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async declineGroupInvite() {
        return {invite_id: 'ros-invite-aaaaaaaa', group_id: 'rosary-grp-aaaaaaaa', status: 'DECLINED', live_email: false, hardware: false};
      },
      async listGroupInvites() {
        return {
          items: [{invite_id: 'ros-invite-aaaaaaaa', group_id: 'rosary-grp-aaaaaaaa', status: 'DECLINED', live_email: false, hardware: false}],
          live_email: false,
          hardware: false
        };
      },
      async getGroup() {
        reads += 1;
        return {group_id: '', hardware: false, live_email: false};
      }
    }
  });
  const declined = shell.declineGroupInvite('rosary-grp-aaaaaaaa', 'ros-invite-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await declined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary group decline reload keeps the invite when the saved group id is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async declineGroupInvite() {
        return {invite_id: 'ros-invite-aaaaaaaa', group_id: 'rosary-grp-aaaaaaaa', status: 'DECLINED', live_email: false, hardware: false};
      },
      async listGroupInvites() {
        return {
          items: [{invite_id: 'ros-invite-aaaaaaaa', group_id: 'rosary-grp-aaaaaaaa', status: 'DECLINED', live_email: false, hardware: false}],
          live_email: false,
          hardware: false
        };
      },
      async getGroup() {
        reads += 1;
        return {hardware: false, live_email: false};
      }
    }
  });
  const done = await shell.declineGroupInvite('rosary-grp-aaaaaaaa', 'ros-invite-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /In-app group invite declined/i);
  assert.equal(reads, 1);
});

test('Rosary group decline reload refuses a different group', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async declineGroupInvite() {
        return {invite_id: 'ros-invite-aaaaaaaa', group_id: 'rosary-grp-aaaaaaaa', status: 'DECLINED', live_email: false, hardware: false};
      },
      async listGroupInvites() {
        return {
          items: [{invite_id: 'ros-invite-aaaaaaaa', group_id: 'rosary-grp-aaaaaaaa', status: 'DECLINED', live_email: false, hardware: false}],
          live_email: false,
          hardware: false
        };
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-grp-bbbbbbbb', hardware: false, live_email: false};
      }
    }
  });
  const declined = shell.declineGroupInvite('rosary-grp-aaaaaaaa', 'ros-invite-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await declined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary group invite refuses an empty group id', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let lists = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroupInvite() {
        return {
          group_id: '',
          status: 'IN_APP_QUEUED',
          invited_label: 'Local prayer circle',
          live_email: false,
          hardware: false
        };
      },
      async listGroupInvites() {
        lists += 1;
        return {items: [], live_email: false, hardware: false};
      },
      async getGroup() {
        return {group_id: 'rosary-group-aaaaaaaa', hardware: false, live_email: false};
      }
    }
  });
  const invited = shell.inviteToGroup('rosary-group-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await invited;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(lists, 0);
});

test('Rosary group invite keeps the invite when the group id is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let lists = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroupInvite() {
        return {
          status: 'IN_APP_QUEUED',
          invited_label: 'Local prayer circle',
          live_email: false,
          hardware: false
        };
      },
      async listGroupInvites() {
        lists += 1;
        return {items: [], live_email: false, hardware: false};
      },
      async getGroup() {
        return {group_id: 'rosary-group-aaaaaaaa', hardware: false, live_email: false};
      }
    }
  });
  const done = await shell.inviteToGroup('rosary-group-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /In-app group invite queued/i);
  assert.equal(lists, 1);
});

test('Rosary group invite refuses a different group', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroupInvite() {
        return {invite_id: 'ros-invite-aaaaaaaa', group_id: 'rosary-grp-other', status: 'IN_APP_QUEUED', live_email: false, hardware: false};
      },
      async listGroupInvites() {
        reads += 1;
        return {items: [], live_email: false, hardware: false};
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-group-aaaaaaaa', hardware: false};
      }
    }
  });
  const invited = shell.inviteToGroup('rosary-group-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await invited;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 0);
});

test('Rosary group invite list refuses a different group', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroupInvite() {
        return {invite_id: 'ros-invite-aaaaaaaa', group_id: 'rosary-group-aaaaaaaa', status: 'IN_APP_QUEUED', live_email: false, hardware: false};
      },
      async listGroupInvites() {
        return {
          group_id: 'rosary-group-aaaaaaaa',
          items: [{invite_id: 'ros-invite-aaaaaaaa', group_id: 'rosary-grp-other', status: 'IN_APP_QUEUED', live_email: false, hardware: false}],
          live_email: false,
          hardware: false
        };
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-group-aaaaaaaa', hardware: false};
      }
    }
  });
  const invited = shell.inviteToGroup('rosary-group-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await invited;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 0);
});

test('Rosary group invite reload refuses an empty group id', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroupInvite() {
        return {
          invite_id: 'ros-invite-aaaaaaaa',
          group_id: 'rosary-group-aaaaaaaa',
          status: 'IN_APP_QUEUED',
          invited_label: 'Local prayer circle',
          live_email: false,
          hardware: false
        };
      },
      async listGroupInvites() {
        return {items: [], status: 'IN_APP_QUEUED', group_id: 'rosary-group-aaaaaaaa', live_email: false, hardware: false};
      },
      async getGroup() {
        reads += 1;
        return {group_id: '', hardware: false, live_email: false};
      }
    }
  });
  const invited = shell.inviteToGroup('rosary-group-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await invited;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary group invite reload keeps the invite when the group id is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroupInvite() {
        return {
          invite_id: 'ros-invite-aaaaaaaa',
          group_id: 'rosary-group-aaaaaaaa',
          status: 'IN_APP_QUEUED',
          invited_label: 'Local prayer circle',
          live_email: false,
          hardware: false
        };
      },
      async listGroupInvites() {
        return {items: [], status: 'IN_APP_QUEUED', group_id: 'rosary-group-aaaaaaaa', live_email: false, hardware: false};
      },
      async getGroup() {
        reads += 1;
        return {hardware: false, live_email: false};
      }
    }
  });
  const done = await shell.inviteToGroup('rosary-group-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /In-app group invite queued/i);
  assert.equal(reads, 1);
});

test('Rosary group invite reload refuses a different group', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroupInvite() {
        return {invite_id: 'ros-invite-aaaaaaaa', group_id: 'rosary-group-aaaaaaaa', status: 'IN_APP_QUEUED', live_email: false, hardware: false};
      },
      async listGroupInvites() {
        return {group_id: 'rosary-group-aaaaaaaa', items: [], live_email: false, hardware: false};
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-grp-other', hardware: false, live_email: false};
      }
    }
  });
  const invited = shell.inviteToGroup('rosary-group-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await invited;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary group invite refuses an empty invited label', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let lists = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroupInvite() {
        return {
          invite_id: 'ros-invite-aaaaaaaa',
          group_id: 'rosary-group-aaaaaaaa',
          status: 'IN_APP_QUEUED',
          invited_label: '',
          items: [{
            invite_id: 'ros-invite-aaaaaaaa',
            status: 'IN_APP_QUEUED',
            invited_label: 'Local prayer circle'
          }],
          live_email: false,
          hardware: false
        };
      },
      async listGroupInvites() {
        lists += 1;
        return {items: [], live_email: false, hardware: false};
      },
      async getGroup() {
        return {group_id: 'rosary-group-aaaaaaaa', hardware: false, live_email: false};
      }
    }
  });
  const invited = shell.inviteToGroup('rosary-group-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await invited;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(lists, 0);
});

test('Rosary group invite keeps the invite when the invited label is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let lists = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroupInvite() {
        return {
          invite_id: 'ros-invite-aaaaaaaa',
          group_id: 'rosary-group-aaaaaaaa',
          status: 'IN_APP_QUEUED',
          items: [{
            invite_id: 'ros-invite-aaaaaaaa',
            status: 'IN_APP_QUEUED',
            invited_label: 'Local prayer circle'
          }],
          live_email: false,
          hardware: false
        };
      },
      async listGroupInvites() {
        lists += 1;
        return {items: [], live_email: false, hardware: false};
      },
      async getGroup() {
        return {group_id: 'rosary-group-aaaaaaaa', hardware: false, live_email: false};
      }
    }
  });
  const done = await shell.inviteToGroup('rosary-group-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /In-app group invite queued/i);
  assert.equal(lists, 1);
});

test('Rosary group invite refuses an empty matched invited label', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let lists = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroupInvite() {
        return {
          invite_id: 'ros-invite-aaaaaaaa',
          group_id: 'rosary-group-aaaaaaaa',
          status: 'IN_APP_QUEUED',
          invited_label: 'Local prayer circle',
          items: [{
            invite_id: 'ros-invite-aaaaaaaa',
            status: 'IN_APP_QUEUED',
            invited_label: ''
          }],
          live_email: false,
          hardware: false
        };
      },
      async listGroupInvites() {
        lists += 1;
        return {items: [], live_email: false, hardware: false};
      },
      async getGroup() {
        return {group_id: 'rosary-group-aaaaaaaa', hardware: false, live_email: false};
      }
    }
  });
  const invited = shell.inviteToGroup('rosary-group-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await invited;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(lists, 0);
});

test('Rosary group invite keeps the invite when the matched invited label is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let lists = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroupInvite() {
        return {
          invite_id: 'ros-invite-aaaaaaaa',
          group_id: 'rosary-group-aaaaaaaa',
          status: 'IN_APP_QUEUED',
          invited_label: 'Local prayer circle',
          items: [{
            invite_id: 'ros-invite-aaaaaaaa',
            status: 'IN_APP_QUEUED'
          }],
          live_email: false,
          hardware: false
        };
      },
      async listGroupInvites() {
        lists += 1;
        return {items: [], live_email: false, hardware: false};
      },
      async getGroup() {
        return {group_id: 'rosary-group-aaaaaaaa', hardware: false, live_email: false};
      }
    }
  });
  const done = await shell.inviteToGroup('rosary-group-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /In-app group invite queued/i);
  assert.equal(lists, 1);
});

test('Rosary group invite refuses a different invited label', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroupInvite() {
        return {invite_id: 'ros-invite-aaaaaaaa', status: 'IN_APP_QUEUED', invited_label: 'Someone else', live_email: false, hardware: false};
      },
      async listGroupInvites() {
        reads += 1;
        return {items: [], live_email: false, hardware: false};
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-group-aaaaaaaa', hardware: false};
      }
    }
  });
  const invited = shell.inviteToGroup('rosary-group-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await invited;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 0);
});

test('Rosary group invite refuses an empty listed invited label', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroupInvite() {
        return {
          invite_id: 'ros-invite-aaaaaaaa',
          group_id: 'rosary-group-aaaaaaaa',
          status: 'IN_APP_QUEUED',
          invited_label: 'Local prayer circle',
          live_email: false,
          hardware: false
        };
      },
      async listGroupInvites() {
        return {
          status: 'IN_APP_QUEUED',
          group_id: 'rosary-group-aaaaaaaa',
          items: [{
            invite_id: 'ros-invite-aaaaaaaa',
            status: 'IN_APP_QUEUED',
            invited_label: '',
            live_email: false,
            hardware: false
          }],
          live_email: false,
          hardware: false
        };
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-group-aaaaaaaa', hardware: false, live_email: false};
      }
    }
  });
  const invited = shell.inviteToGroup('rosary-group-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await invited;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 0);
});

test('Rosary group invite keeps the invite when the listed invited label is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroupInvite() {
        return {
          invite_id: 'ros-invite-aaaaaaaa',
          group_id: 'rosary-group-aaaaaaaa',
          status: 'IN_APP_QUEUED',
          invited_label: 'Local prayer circle',
          live_email: false,
          hardware: false
        };
      },
      async listGroupInvites() {
        return {
          status: 'IN_APP_QUEUED',
          group_id: 'rosary-group-aaaaaaaa',
          items: [{
            invite_id: 'ros-invite-aaaaaaaa',
            status: 'IN_APP_QUEUED',
            live_email: false,
            hardware: false
          }],
          live_email: false,
          hardware: false
        };
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-group-aaaaaaaa', hardware: false, live_email: false};
      }
    }
  });
  const done = await shell.inviteToGroup('rosary-group-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /In-app group invite queued/i);
  assert.equal(reads, 1);
});

test('Rosary group invite reload refuses an empty found invited label', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  let saved = false;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroupInvite() {
        return {
          invite_id: 'ros-invite-aaaaaaaa',
          group_id: 'rosary-group-aaaaaaaa',
          status: 'IN_APP_QUEUED',
          get invited_label() {
            return saved ? '' : 'Local prayer circle';
          },
          live_email: false,
          hardware: false
        };
      },
      async listGroupInvites() {
        return {items: [], status: 'IN_APP_QUEUED', group_id: 'rosary-group-aaaaaaaa', live_email: false, hardware: false};
      },
      async getGroup() {
        reads += 1;
        saved = true;
        return {group_id: 'rosary-group-aaaaaaaa', hardware: false, live_email: false};
      }
    }
  });
  const invited = shell.inviteToGroup('rosary-group-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await invited;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary group invite reload keeps the invite when the found invited label is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroupInvite() {
        return {
          invite_id: 'ros-invite-aaaaaaaa',
          group_id: 'rosary-group-aaaaaaaa',
          status: 'IN_APP_QUEUED',
          live_email: false,
          hardware: false
        };
      },
      async listGroupInvites() {
        return {
          status: 'IN_APP_QUEUED',
          group_id: 'rosary-group-aaaaaaaa',
          items: [{
            invite_id: 'ros-invite-bbbbbbbb',
            status: 'IN_APP_QUEUED',
            live_email: false,
            hardware: false
          }],
          live_email: false,
          hardware: false
        };
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-group-aaaaaaaa', hardware: false, live_email: false};
      }
    }
  });
  const done = await shell.inviteToGroup('rosary-group-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /In-app group invite queued/i);
  assert.equal(reads, 1);
});

test('Rosary group invite reload refuses an empty found invite id', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  let seen = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroupInvite() {
        return {
          invite_id: 'ros-invite-aaaaaaaa',
          group_id: 'rosary-group-aaaaaaaa',
          status: 'IN_APP_QUEUED',
          invited_label: 'Local prayer circle',
          live_email: false,
          hardware: false
        };
      },
      async listGroupInvites() {
        return {
          status: 'IN_APP_QUEUED',
          group_id: 'rosary-group-aaaaaaaa',
          items: [{
            get invite_id() {
              seen += 1;
              return seen <= 4 ? 'ros-invite-aaaaaaaa' : '';
            },
            group_id: 'rosary-group-aaaaaaaa',
            status: 'IN_APP_QUEUED',
            invited_label: 'Local prayer circle',
            live_email: false,
            hardware: false
          }],
          live_email: false,
          hardware: false
        };
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-group-aaaaaaaa', hardware: false, live_email: false};
      }
    }
  });
  const invited = shell.inviteToGroup('rosary-group-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await invited;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary group invite reload keeps the invite when the found invite id is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroupInvite() {
        return {
          group_id: 'rosary-group-aaaaaaaa',
          status: 'IN_APP_QUEUED',
          invited_label: 'Local prayer circle',
          live_email: false,
          hardware: false
        };
      },
      async listGroupInvites() {
        return {items: [], status: 'IN_APP_QUEUED', group_id: 'rosary-group-aaaaaaaa', live_email: false, hardware: false};
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-group-aaaaaaaa', hardware: false, live_email: false};
      }
    }
  });
  const done = await shell.inviteToGroup('rosary-group-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /In-app group invite queued/i);
  assert.equal(reads, 1);
});

test('Rosary group invite reload refuses an empty found group id', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroupInvite() {
        return {
          group_id: 'rosary-group-aaaaaaaa',
          status: 'IN_APP_QUEUED',
          invited_label: 'Local prayer circle',
          live_email: false,
          hardware: false
        };
      },
      async listGroupInvites() {
        return {
          status: 'IN_APP_QUEUED',
          group_id: 'rosary-group-aaaaaaaa',
          items: [{
            group_id: '',
            status: 'IN_APP_QUEUED',
            invited_label: 'Local prayer circle',
            live_email: false,
            hardware: false
          }],
          live_email: false,
          hardware: false
        };
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-group-aaaaaaaa', hardware: false, live_email: false};
      }
    }
  });
  const invited = shell.inviteToGroup('rosary-group-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await invited;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary group invite reload keeps the invite when the found group id is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroupInvite() {
        return {
          group_id: 'rosary-group-aaaaaaaa',
          status: 'IN_APP_QUEUED',
          invited_label: 'Local prayer circle',
          live_email: false,
          hardware: false
        };
      },
      async listGroupInvites() {
        return {
          status: 'IN_APP_QUEUED',
          group_id: 'rosary-group-aaaaaaaa',
          items: [{
            status: 'IN_APP_QUEUED',
            invited_label: 'Local prayer circle',
            live_email: false,
            hardware: false
          }],
          live_email: false,
          hardware: false
        };
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-group-aaaaaaaa', hardware: false, live_email: false};
      }
    }
  });
  const done = await shell.inviteToGroup('rosary-group-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /In-app group invite queued/i);
  assert.equal(reads, 1);
});

test('Rosary group invite reload refuses a different invited label', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroupInvite() {
        return {invite_id: 'ros-invite-aaaaaaaa', status: 'IN_APP_QUEUED', invited_label: 'Local prayer circle', live_email: false, hardware: false};
      },
      async listGroupInvites() {
        return {
          items: [{invite_id: 'ros-invite-aaaaaaaa', status: 'IN_APP_QUEUED', invited_label: 'Someone else', live_email: false, hardware: false}],
          live_email: false,
          hardware: false
        };
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-group-aaaaaaaa', hardware: false};
      }
    }
  });
  const invited = shell.inviteToGroup('rosary-group-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await invited;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 0);
});

test('Rosary group invite refuses an empty status', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroupInvite() {
        return {
          invite_id: 'ros-invite-aaaaaaaa',
          group_id: 'rosary-group-aaaaaaaa',
          status: '',
          live_email: false,
          hardware: false
        };
      },
      async listGroupInvites() {
        reads += 1;
        return {items: [], live_email: false, hardware: false};
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-group-aaaaaaaa', hardware: false};
      }
    }
  });
  const invited = shell.inviteToGroup('rosary-group-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await invited;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 0);
});

test('Rosary group invite keeps the invite when the status is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroupInvite() {
        return {
          invite_id: 'ros-invite-aaaaaaaa',
          group_id: 'rosary-group-aaaaaaaa',
          live_email: false,
          hardware: false
        };
      },
      async listGroupInvites() {
        reads += 1;
        return {items: [], live_email: false, hardware: false};
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-group-aaaaaaaa', hardware: false};
      }
    }
  });
  const done = await shell.inviteToGroup('rosary-group-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /In-app group invite queued/i);
  assert.equal(reads, 2);
});

test('Rosary group invite refuses an empty matched status', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroupInvite() {
        return {
          invite_id: 'ros-invite-aaaaaaaa',
          group_id: 'rosary-group-aaaaaaaa',
          status: 'IN_APP_QUEUED',
          items: [{invite_id: 'ros-invite-aaaaaaaa', status: '', live_email: false, hardware: false}],
          live_email: false,
          hardware: false
        };
      },
      async listGroupInvites() {
        reads += 1;
        return {items: [], live_email: false, hardware: false};
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-group-aaaaaaaa', hardware: false};
      }
    }
  });
  const invited = shell.inviteToGroup('rosary-group-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await invited;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 0);
});

test('Rosary group invite keeps the invite when the matched status is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroupInvite() {
        return {
          invite_id: 'ros-invite-aaaaaaaa',
          group_id: 'rosary-group-aaaaaaaa',
          status: 'IN_APP_QUEUED',
          items: [{invite_id: 'ros-invite-aaaaaaaa', live_email: false, hardware: false}],
          live_email: false,
          hardware: false
        };
      },
      async listGroupInvites() {
        reads += 1;
        return {items: [], live_email: false, hardware: false};
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-group-aaaaaaaa', hardware: false};
      }
    }
  });
  const done = await shell.inviteToGroup('rosary-group-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /In-app group invite queued/i);
  assert.equal(reads, 2);
});

test('Rosary group invite refuses an invite that is already accepted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroupInvite() {
        return {invite_id: 'ros-invite-aaaaaaaa', status: 'ACCEPTED', live_email: false, hardware: false};
      },
      async listGroupInvites() {
        reads += 1;
        return {items: [], live_email: false, hardware: false};
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-group-aaaaaaaa', hardware: false};
      }
    }
  });
  const invited = shell.inviteToGroup('rosary-group-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await invited;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 0);
});

test('Rosary group invite reload refuses an invite that was declined', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroupInvite() {
        return {invite_id: 'ros-invite-aaaaaaaa', status: 'IN_APP_QUEUED', live_email: false, hardware: false};
      },
      async listGroupInvites() {
        return {
          items: [{invite_id: 'ros-invite-aaaaaaaa', status: 'DECLINED', live_email: false, hardware: false}],
          live_email: false,
          hardware: false
        };
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-group-aaaaaaaa', hardware: false};
      }
    }
  });
  const invited = shell.inviteToGroup('rosary-group-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await invited;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 0);
});

test('Rosary group invite refuses live email on the write list', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroupInvite() {
        return {
          invite_id: 'ros-invite-aaaaaaaa',
          live_email: false,
          hardware: false,
          items: [{invite_id: 'ros-invite-aaaaaaaa', live_email: true, hardware: false, status: 'IN_APP_QUEUED'}]
        };
      },
      async listGroupInvites() {
        reads += 1;
        return {items: [], live_email: false, hardware: false};
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-group-aaaaaaaa', hardware: false};
      }
    }
  });
  const invited = shell.inviteToGroup('rosary-group-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await invited;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 0);
});

test('Rosary group invite refuses live email on the saved group', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  const shell = createRosaryShell({
    session,
    client: {
      async createGroupInvite() {
        return {invite_id: 'ros-invite-aaaaaaaa', live_email: false, hardware: false, channel: 'IN_APP', status: 'IN_APP_QUEUED'};
      },
      async listGroupInvites() {
        return {items: [], live_email: false, hardware: false};
      },
      async getGroup() {
        return {group_id: 'rosary-group-aaaaaaaa', display_name: 'Local circle', hardware: false, live_email: true};
      }
    }
  });
  const invited = shell.inviteToGroup('rosary-group-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await invited;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(done.route, 'group');
});

test('Rosary device notice refuses a push channel on the write list', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let laterReads = 0;
  let queued = false;
  const shell = createRosaryShell({
    session,
    client: {
      async getDevice() {
        if (queued) laterReads += 1;
        return {
          device_id: 'ros-device-aaaaaaaa',
          hardware: false,
          lighting: false,
          illuminated: false,
          hardware_claim_verified: false,
          live_email: false,
          maintenance_notices: []
        };
      },
      async queueDeviceNotice() {
        queued = true;
        return {
          notice_id: 'ros-notice-aaaaaaaa',
          live_email: false,
          hardware: false,
          channel: 'IN_APP_QUEUED',
          kind: 'MAINTENANCE',
          delivery_guaranteed: false,
          status: 'QUEUED',
          items: [{notice_id: 'ros-notice-aaaaaaaa', live_email: false, hardware: false, channel: 'PUSH', status: 'QUEUED', kind: 'MAINTENANCE', delivery_guaranteed: false}]
        };
      }
    }
  });
  const opened = shell.openDeviceDiagnostic('ros-device-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(laterReads, 0);
});

test('Rosary device notice reload refuses a push channel', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let laterReads = 0;
  let queued = false;
  const shell = createRosaryShell({
    session,
    client: {
      async getDevice() {
        if (queued) laterReads += 1;
        return {
          device_id: 'ros-device-aaaaaaaa',
          hardware: false,
          lighting: false,
          illuminated: false,
          hardware_claim_verified: false,
          live_email: false,
          maintenance_notices: [{
            notice_id: 'ros-notice-aaaaaaaa',
            status: 'QUEUED',
            kind: 'MAINTENANCE',
            channel: 'PUSH',
            live_email: false,
            hardware: false,
            delivery_guaranteed: false
          }]
        };
      },
      async queueDeviceNotice() {
        queued = true;
        return {
          notice_id: 'ros-notice-aaaaaaaa',
          live_email: false,
          hardware: false,
          channel: 'IN_APP_QUEUED',
          kind: 'MAINTENANCE',
          delivery_guaranteed: false,
          status: 'QUEUED'
        };
      }
    }
  });
  const opened = shell.openDeviceDiagnostic('ros-device-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(laterReads, 1);
});

test('Rosary device notice refuses an empty queue status', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let laterReads = 0;
  let queued = false;
  const shell = createRosaryShell({
    session,
    client: {
      async getDevice() {
        if (queued) laterReads += 1;
        return {
          device_id: 'ros-device-aaaaaaaa',
          hardware: false,
          lighting: false,
          illuminated: false,
          hardware_claim_verified: false,
          live_email: false,
          connection_status: 'REGISTERED',
          maintenance_notices: []
        };
      },
      async queueDeviceNotice() {
        queued = true;
        return {
          notice_id: 'ros-notice-aaaaaaaa',
          live_email: false,
          hardware: false,
          channel: 'IN_APP_QUEUED',
          kind: 'MAINTENANCE',
          status: '',
          delivery_guaranteed: false
        };
      }
    }
  });
  const opened = shell.openDeviceDiagnostic('ros-device-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(laterReads, 0);
});

test('Rosary device notice keeps the notice when the queue status is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let laterReads = 0;
  let queued = false;
  const shell = createRosaryShell({
    session,
    client: {
      async getDevice() {
        if (queued) laterReads += 1;
        return {
          device_id: 'ros-device-aaaaaaaa',
          hardware: false,
          lighting: false,
          illuminated: false,
          hardware_claim_verified: false,
          live_email: false,
          connection_status: 'REGISTERED',
          maintenance_notices: []
        };
      },
      async queueDeviceNotice() {
        queued = true;
        return {
          notice_id: 'ros-notice-aaaaaaaa',
          live_email: false,
          hardware: false,
          channel: 'IN_APP_QUEUED',
          kind: 'MAINTENANCE',
          delivery_guaranteed: false
        };
      }
    }
  });
  const done = await shell.openDeviceDiagnostic('ros-device-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Maintenance notice queued/i);
  assert.equal(laterReads, 1);
});

test('Rosary device notice refuses an empty maintenance kind', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let laterReads = 0;
  let queued = false;
  const shell = createRosaryShell({
    session,
    client: {
      async getDevice() {
        if (queued) laterReads += 1;
        return {
          device_id: 'ros-device-aaaaaaaa',
          hardware: false,
          lighting: false,
          illuminated: false,
          hardware_claim_verified: false,
          live_email: false,
          connection_status: 'REGISTERED',
          maintenance_notices: []
        };
      },
      async queueDeviceNotice() {
        queued = true;
        return {
          notice_id: 'ros-notice-aaaaaaaa',
          live_email: false,
          hardware: false,
          channel: 'IN_APP_QUEUED',
          kind: '',
          status: 'QUEUED',
          delivery_guaranteed: false
        };
      }
    }
  });
  const opened = shell.openDeviceDiagnostic('ros-device-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(laterReads, 0);
});

test('Rosary device notice keeps the notice when the maintenance kind is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let laterReads = 0;
  let queued = false;
  const shell = createRosaryShell({
    session,
    client: {
      async getDevice() {
        if (queued) laterReads += 1;
        return {
          device_id: 'ros-device-aaaaaaaa',
          hardware: false,
          lighting: false,
          illuminated: false,
          hardware_claim_verified: false,
          live_email: false,
          connection_status: 'REGISTERED',
          maintenance_notices: []
        };
      },
      async queueDeviceNotice() {
        queued = true;
        return {
          notice_id: 'ros-notice-aaaaaaaa',
          live_email: false,
          hardware: false,
          channel: 'IN_APP_QUEUED',
          status: 'QUEUED',
          delivery_guaranteed: false
        };
      }
    }
  });
  const done = await shell.openDeviceDiagnostic('ros-device-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Maintenance notice queued/i);
  assert.equal(laterReads, 1);
});

test('Rosary device notice refuses an empty listed status', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let laterReads = 0;
  let queued = false;
  const shell = createRosaryShell({
    session,
    client: {
      async getDevice() {
        if (queued) laterReads += 1;
        return {
          device_id: 'ros-device-aaaaaaaa',
          hardware: false,
          lighting: false,
          illuminated: false,
          hardware_claim_verified: false,
          live_email: false,
          connection_status: 'REGISTERED',
          maintenance_notices: []
        };
      },
      async queueDeviceNotice() {
        queued = true;
        return {
          notice_id: 'ros-notice-aaaaaaaa',
          live_email: false,
          hardware: false,
          channel: 'IN_APP_QUEUED',
          kind: 'MAINTENANCE',
          status: 'QUEUED',
          delivery_guaranteed: false,
          items: [{
            notice_id: 'ros-notice-bbbbbbbb',
            live_email: false,
            hardware: false,
            channel: 'IN_APP_QUEUED',
            kind: 'MAINTENANCE',
            status: '',
            delivery_guaranteed: false
          }]
        };
      }
    }
  });
  const opened = shell.openDeviceDiagnostic('ros-device-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(laterReads, 0);
});

test('Rosary device notice keeps the notice when the listed status is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let laterReads = 0;
  let queued = false;
  const shell = createRosaryShell({
    session,
    client: {
      async getDevice() {
        if (queued) laterReads += 1;
        return {
          device_id: 'ros-device-aaaaaaaa',
          hardware: false,
          lighting: false,
          illuminated: false,
          hardware_claim_verified: false,
          live_email: false,
          connection_status: 'REGISTERED',
          maintenance_notices: []
        };
      },
      async queueDeviceNotice() {
        queued = true;
        return {
          notice_id: 'ros-notice-aaaaaaaa',
          live_email: false,
          hardware: false,
          channel: 'IN_APP_QUEUED',
          kind: 'MAINTENANCE',
          status: 'QUEUED',
          delivery_guaranteed: false,
          items: [{
            notice_id: 'ros-notice-bbbbbbbb',
            live_email: false,
            hardware: false,
            channel: 'IN_APP_QUEUED',
            kind: 'MAINTENANCE',
            delivery_guaranteed: false
          }]
        };
      }
    }
  });
  const done = await shell.openDeviceDiagnostic('ros-device-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Maintenance notice queued/i);
  assert.equal(laterReads, 1);
});

test('Rosary device notice refuses an empty listed kind', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let laterReads = 0;
  let queued = false;
  const shell = createRosaryShell({
    session,
    client: {
      async getDevice() {
        if (queued) laterReads += 1;
        return {
          device_id: 'ros-device-aaaaaaaa',
          hardware: false,
          lighting: false,
          illuminated: false,
          hardware_claim_verified: false,
          live_email: false,
          connection_status: 'REGISTERED',
          maintenance_notices: []
        };
      },
      async queueDeviceNotice() {
        queued = true;
        return {
          notice_id: 'ros-notice-aaaaaaaa',
          live_email: false,
          hardware: false,
          channel: 'IN_APP_QUEUED',
          kind: 'MAINTENANCE',
          status: 'QUEUED',
          delivery_guaranteed: false,
          items: [{
            notice_id: 'ros-notice-bbbbbbbb',
            live_email: false,
            hardware: false,
            channel: 'IN_APP_QUEUED',
            kind: '',
            status: 'QUEUED',
            delivery_guaranteed: false
          }]
        };
      }
    }
  });
  const opened = shell.openDeviceDiagnostic('ros-device-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(laterReads, 0);
});

test('Rosary device notice keeps the notice when the listed kind is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let laterReads = 0;
  let queued = false;
  const shell = createRosaryShell({
    session,
    client: {
      async getDevice() {
        if (queued) laterReads += 1;
        return {
          device_id: 'ros-device-aaaaaaaa',
          hardware: false,
          lighting: false,
          illuminated: false,
          hardware_claim_verified: false,
          live_email: false,
          connection_status: 'REGISTERED',
          maintenance_notices: []
        };
      },
      async queueDeviceNotice() {
        queued = true;
        return {
          notice_id: 'ros-notice-aaaaaaaa',
          live_email: false,
          hardware: false,
          channel: 'IN_APP_QUEUED',
          kind: 'MAINTENANCE',
          status: 'QUEUED',
          delivery_guaranteed: false,
          items: [{
            notice_id: 'ros-notice-bbbbbbbb',
            live_email: false,
            hardware: false,
            channel: 'IN_APP_QUEUED',
            status: 'QUEUED',
            delivery_guaranteed: false
          }]
        };
      }
    }
  });
  const done = await shell.openDeviceDiagnostic('ros-device-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Maintenance notice queued/i);
  assert.equal(laterReads, 1);
});

test('Rosary device notice refuses an empty listed channel', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let laterReads = 0;
  let queued = false;
  const shell = createRosaryShell({
    session,
    client: {
      async getDevice() {
        if (queued) laterReads += 1;
        return {
          device_id: 'ros-device-aaaaaaaa',
          hardware: false,
          lighting: false,
          illuminated: false,
          hardware_claim_verified: false,
          live_email: false,
          connection_status: 'REGISTERED',
          maintenance_notices: []
        };
      },
      async queueDeviceNotice() {
        queued = true;
        return {
          notice_id: 'ros-notice-aaaaaaaa',
          live_email: false,
          hardware: false,
          channel: 'IN_APP_QUEUED',
          kind: 'MAINTENANCE',
          status: 'QUEUED',
          delivery_guaranteed: false,
          items: [{
            notice_id: 'ros-notice-bbbbbbbb',
            live_email: false,
            hardware: false,
            channel: '',
            kind: 'MAINTENANCE',
            status: 'QUEUED',
            delivery_guaranteed: false
          }]
        };
      }
    }
  });
  const opened = shell.openDeviceDiagnostic('ros-device-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(laterReads, 0);
});

test('Rosary device notice keeps the notice when the listed channel is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let laterReads = 0;
  let queued = false;
  const shell = createRosaryShell({
    session,
    client: {
      async getDevice() {
        if (queued) laterReads += 1;
        return {
          device_id: 'ros-device-aaaaaaaa',
          hardware: false,
          lighting: false,
          illuminated: false,
          hardware_claim_verified: false,
          live_email: false,
          connection_status: 'REGISTERED',
          maintenance_notices: []
        };
      },
      async queueDeviceNotice() {
        queued = true;
        return {
          notice_id: 'ros-notice-aaaaaaaa',
          live_email: false,
          hardware: false,
          channel: 'IN_APP_QUEUED',
          kind: 'MAINTENANCE',
          status: 'QUEUED',
          delivery_guaranteed: false,
          items: [{
            notice_id: 'ros-notice-bbbbbbbb',
            live_email: false,
            hardware: false,
            kind: 'MAINTENANCE',
            status: 'QUEUED',
            delivery_guaranteed: false
          }]
        };
      }
    }
  });
  const done = await shell.openDeviceDiagnostic('ros-device-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Maintenance notice queued/i);
  assert.equal(laterReads, 1);
});

test('Rosary device notice reload refuses an empty recorded status', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let laterReads = 0;
  let queued = false;
  const shell = createRosaryShell({
    session,
    client: {
      async getDevice() {
        if (queued) {
          laterReads += 1;
          return {
            device_id: 'ros-device-aaaaaaaa',
            hardware: false,
            lighting: false,
            illuminated: false,
            hardware_claim_verified: false,
            live_email: false,
            connection_status: 'REGISTERED',
            maintenance_notices: [{
              notice_id: 'ros-notice-aaaaaaaa',
              live_email: false,
              hardware: false,
              channel: 'IN_APP_QUEUED',
              kind: 'MAINTENANCE',
              status: '',
              delivery_guaranteed: false
            }]
          };
        }
        return {
          device_id: 'ros-device-aaaaaaaa',
          hardware: false,
          lighting: false,
          illuminated: false,
          hardware_claim_verified: false,
          live_email: false,
          connection_status: 'REGISTERED',
          maintenance_notices: []
        };
      },
      async queueDeviceNotice() {
        queued = true;
        return {
          notice_id: 'ros-notice-aaaaaaaa',
          live_email: false,
          hardware: false,
          channel: 'IN_APP_QUEUED',
          kind: 'MAINTENANCE',
          status: 'QUEUED',
          delivery_guaranteed: false
        };
      }
    }
  });
  const opened = shell.openDeviceDiagnostic('ros-device-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(laterReads, 1);
});

test('Rosary device notice reload keeps the notice when the recorded status is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let laterReads = 0;
  let queued = false;
  const shell = createRosaryShell({
    session,
    client: {
      async getDevice() {
        if (queued) {
          laterReads += 1;
          return {
            device_id: 'ros-device-aaaaaaaa',
            hardware: false,
            lighting: false,
            illuminated: false,
            hardware_claim_verified: false,
            live_email: false,
            connection_status: 'REGISTERED',
            maintenance_notices: [{
              notice_id: 'ros-notice-aaaaaaaa',
              live_email: false,
              hardware: false,
              channel: 'IN_APP_QUEUED',
              kind: 'MAINTENANCE',
              delivery_guaranteed: false
            }]
          };
        }
        return {
          device_id: 'ros-device-aaaaaaaa',
          hardware: false,
          lighting: false,
          illuminated: false,
          hardware_claim_verified: false,
          live_email: false,
          connection_status: 'REGISTERED',
          maintenance_notices: []
        };
      },
      async queueDeviceNotice() {
        queued = true;
        return {
          notice_id: 'ros-notice-aaaaaaaa',
          live_email: false,
          hardware: false,
          channel: 'IN_APP_QUEUED',
          kind: 'MAINTENANCE',
          status: 'QUEUED',
          delivery_guaranteed: false
        };
      }
    }
  });
  const done = await shell.openDeviceDiagnostic('ros-device-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Maintenance notice queued/i);
  assert.equal(laterReads, 1);
});

test('Rosary device notice reload refuses an empty recorded kind', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let laterReads = 0;
  let queued = false;
  const shell = createRosaryShell({
    session,
    client: {
      async getDevice() {
        if (queued) {
          laterReads += 1;
          return {
            device_id: 'ros-device-aaaaaaaa',
            hardware: false,
            lighting: false,
            illuminated: false,
            hardware_claim_verified: false,
            live_email: false,
            connection_status: 'REGISTERED',
            maintenance_notices: [{
              notice_id: 'ros-notice-aaaaaaaa',
              live_email: false,
              hardware: false,
              channel: 'IN_APP_QUEUED',
              kind: '',
              status: 'QUEUED',
              delivery_guaranteed: false
            }]
          };
        }
        return {
          device_id: 'ros-device-aaaaaaaa',
          hardware: false,
          lighting: false,
          illuminated: false,
          hardware_claim_verified: false,
          live_email: false,
          connection_status: 'REGISTERED',
          maintenance_notices: []
        };
      },
      async queueDeviceNotice() {
        queued = true;
        return {
          notice_id: 'ros-notice-aaaaaaaa',
          live_email: false,
          hardware: false,
          channel: 'IN_APP_QUEUED',
          kind: 'MAINTENANCE',
          status: 'QUEUED',
          delivery_guaranteed: false
        };
      }
    }
  });
  const opened = shell.openDeviceDiagnostic('ros-device-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(laterReads, 1);
});

test('Rosary device notice reload keeps the notice when the recorded kind is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let laterReads = 0;
  let queued = false;
  const shell = createRosaryShell({
    session,
    client: {
      async getDevice() {
        if (queued) {
          laterReads += 1;
          return {
            device_id: 'ros-device-aaaaaaaa',
            hardware: false,
            lighting: false,
            illuminated: false,
            hardware_claim_verified: false,
            live_email: false,
            connection_status: 'REGISTERED',
            maintenance_notices: [{
              notice_id: 'ros-notice-aaaaaaaa',
              live_email: false,
              hardware: false,
              channel: 'IN_APP_QUEUED',
              status: 'QUEUED',
              delivery_guaranteed: false
            }]
          };
        }
        return {
          device_id: 'ros-device-aaaaaaaa',
          hardware: false,
          lighting: false,
          illuminated: false,
          hardware_claim_verified: false,
          live_email: false,
          connection_status: 'REGISTERED',
          maintenance_notices: []
        };
      },
      async queueDeviceNotice() {
        queued = true;
        return {
          notice_id: 'ros-notice-aaaaaaaa',
          live_email: false,
          hardware: false,
          channel: 'IN_APP_QUEUED',
          kind: 'MAINTENANCE',
          status: 'QUEUED',
          delivery_guaranteed: false
        };
      }
    }
  });
  const done = await shell.openDeviceDiagnostic('ros-device-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Maintenance notice queued/i);
  assert.equal(laterReads, 1);
});

test('Rosary device notice reload refuses an empty recorded channel', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let laterReads = 0;
  let queued = false;
  const shell = createRosaryShell({
    session,
    client: {
      async getDevice() {
        if (queued) {
          laterReads += 1;
          return {
            device_id: 'ros-device-aaaaaaaa',
            hardware: false,
            lighting: false,
            illuminated: false,
            hardware_claim_verified: false,
            live_email: false,
            connection_status: 'REGISTERED',
            maintenance_notices: [{
              notice_id: 'ros-notice-aaaaaaaa',
              live_email: false,
              hardware: false,
              channel: '',
              kind: 'MAINTENANCE',
              status: 'QUEUED',
              delivery_guaranteed: false
            }]
          };
        }
        return {
          device_id: 'ros-device-aaaaaaaa',
          hardware: false,
          lighting: false,
          illuminated: false,
          hardware_claim_verified: false,
          live_email: false,
          connection_status: 'REGISTERED',
          maintenance_notices: []
        };
      },
      async queueDeviceNotice() {
        queued = true;
        return {
          notice_id: 'ros-notice-aaaaaaaa',
          live_email: false,
          hardware: false,
          channel: 'IN_APP_QUEUED',
          kind: 'MAINTENANCE',
          status: 'QUEUED',
          delivery_guaranteed: false
        };
      }
    }
  });
  const opened = shell.openDeviceDiagnostic('ros-device-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(laterReads, 1);
});

test('Rosary device notice reload keeps the notice when the recorded channel is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let laterReads = 0;
  let queued = false;
  const shell = createRosaryShell({
    session,
    client: {
      async getDevice() {
        if (queued) {
          laterReads += 1;
          return {
            device_id: 'ros-device-aaaaaaaa',
            hardware: false,
            lighting: false,
            illuminated: false,
            hardware_claim_verified: false,
            live_email: false,
            connection_status: 'REGISTERED',
            maintenance_notices: [{
              notice_id: 'ros-notice-aaaaaaaa',
              live_email: false,
              hardware: false,
              kind: 'MAINTENANCE',
              status: 'QUEUED',
              delivery_guaranteed: false
            }]
          };
        }
        return {
          device_id: 'ros-device-aaaaaaaa',
          hardware: false,
          lighting: false,
          illuminated: false,
          hardware_claim_verified: false,
          live_email: false,
          connection_status: 'REGISTERED',
          maintenance_notices: []
        };
      },
      async queueDeviceNotice() {
        queued = true;
        return {
          notice_id: 'ros-notice-aaaaaaaa',
          live_email: false,
          hardware: false,
          channel: 'IN_APP_QUEUED',
          kind: 'MAINTENANCE',
          status: 'QUEUED',
          delivery_guaranteed: false
        };
      }
    }
  });
  const done = await shell.openDeviceDiagnostic('ros-device-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Maintenance notice queued/i);
  assert.equal(laterReads, 1);
});

test('Rosary device notice refuses a notice that was already sent', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let laterReads = 0;
  let queued = false;
  const shell = createRosaryShell({
    session,
    client: {
      async getDevice() {
        if (queued) laterReads += 1;
        return {
          device_id: 'ros-device-aaaaaaaa',
          hardware: false,
          lighting: false,
          illuminated: false,
          hardware_claim_verified: false,
          live_email: false,
          maintenance_notices: []
        };
      },
      async queueDeviceNotice() {
        queued = true;
        return {
          notice_id: 'ros-notice-aaaaaaaa',
          live_email: false,
          hardware: false,
          channel: 'IN_APP_QUEUED',
          kind: 'MAINTENANCE',
          delivery_guaranteed: false,
          status: 'DELIVERED'
        };
      }
    }
  });
  const opened = shell.openDeviceDiagnostic('ros-device-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(laterReads, 0);
});

test('Rosary device notice reload refuses a notice that left the queue', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let laterReads = 0;
  let queued = false;
  const shell = createRosaryShell({
    session,
    client: {
      async getDevice() {
        if (queued) laterReads += 1;
        return {
          device_id: 'ros-device-aaaaaaaa',
          hardware: false,
          lighting: false,
          illuminated: false,
          hardware_claim_verified: false,
          live_email: false,
          maintenance_notices: [{
            notice_id: 'ros-notice-aaaaaaaa',
            status: 'DELIVERED',
            kind: 'MAINTENANCE',
            channel: 'IN_APP_QUEUED',
            live_email: false,
            hardware: false
          }]
        };
      },
      async queueDeviceNotice() {
        queued = true;
        return {
          notice_id: 'ros-notice-aaaaaaaa',
          live_email: false,
          hardware: false,
          channel: 'IN_APP_QUEUED',
          kind: 'MAINTENANCE',
          delivery_guaranteed: false,
          status: 'QUEUED'
        };
      }
    }
  });
  const opened = shell.openDeviceDiagnostic('ros-device-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(laterReads, 1);
});

test('Rosary device notice refuses live email before the notice is queued', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let writes = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async getDevice() {
        return {
          device_id: 'ros-device-aaaaaaaa',
          hardware: false,
          lighting: false,
          illuminated: false,
          hardware_claim_verified: false,
          live_email: true
        };
      },
      async queueDeviceNotice() {
        writes += 1;
        return {notice_id: 'ros-notice-aaaaaaaa', live_email: false, channel: 'IN_APP_QUEUED', delivery_guaranteed: false};
      }
    }
  });
  const opened = shell.openDeviceDiagnostic('ros-device-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(writes, 0);
});

test('Rosary device notice refuses live email on the notice list', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let laterReads = 0;
  let queued = false;
  const shell = createRosaryShell({
    session,
    client: {
      async getDevice() {
        if (queued) laterReads += 1;
        return {
          device_id: 'ros-device-aaaaaaaa',
          hardware: false,
          lighting: false,
          illuminated: false,
          hardware_claim_verified: false,
          live_email: false,
          maintenance_notices: []
        };
      },
      async queueDeviceNotice() {
        queued = true;
        return {
          notice_id: 'ros-notice-aaaaaaaa',
          live_email: false,
          hardware: false,
          channel: 'IN_APP_QUEUED',
          delivery_guaranteed: false,
          status: 'QUEUED',
          items: [{notice_id: 'ros-notice-aaaaaaaa', live_email: true, channel: 'IN_APP_QUEUED', status: 'QUEUED'}]
        };
      }
    }
  });
  const opened = shell.openDeviceDiagnostic('ros-device-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(laterReads, 0);
});

test('Rosary device disconnect refuses an empty connection status', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async disconnectDevice() {
        return {
          device_id: 'ros-device-aaaaaaaa',
          connection_status: '',
          paired: false,
          hardware: false,
          lighting: false,
          illuminated: false,
          hardware_claim_verified: false,
          live_email: false
        };
      },
      async listDevices() {
        reads += 1;
        return {items: [], hardware: false, lighting: false, illuminated: false, live_email: false};
      },
      async getDevice() {
        return {
          device_id: 'ros-device-aaaaaaaa',
          connection_status: 'DISCONNECTED',
          paired: false,
          hardware: false,
          lighting: false,
          illuminated: false,
          hardware_claim_verified: false,
          live_email: false
        };
      }
    }
  });
  const disconnected = shell.disconnectDevice('ros-device-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await disconnected;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 0);
});

test('Rosary device disconnect keeps the device when the connection status is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async disconnectDevice() {
        return {
          device_id: 'ros-device-aaaaaaaa',
          paired: false,
          hardware: false,
          lighting: false,
          illuminated: false,
          hardware_claim_verified: false,
          live_email: false
        };
      },
      async listDevices() {
        reads += 1;
        return {items: [], hardware: false, lighting: false, illuminated: false, live_email: false};
      },
      async getDevice() {
        return {
          device_id: 'ros-device-aaaaaaaa',
          connection_status: 'DISCONNECTED',
          paired: false,
          hardware: false,
          lighting: false,
          illuminated: false,
          hardware_claim_verified: false,
          live_email: false
        };
      }
    }
  });
  const done = await shell.disconnectDevice('ros-device-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Device disconnected/i);
  assert.equal(reads, 1);
});

test('Rosary device disconnect refuses an empty listed status', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async disconnectDevice() {
        return {
          device_id: 'ros-device-aaaaaaaa',
          connection_status: 'DISCONNECTED',
          paired: false,
          hardware: false,
          lighting: false,
          illuminated: false,
          hardware_claim_verified: false,
          live_email: false
        };
      },
      async listDevices() {
        return {
          items: [{
            device_id: 'ros-device-aaaaaaaa',
            connection_status: '',
            paired: false,
            hardware: false,
            lighting: false,
            illuminated: false,
            hardware_claim_verified: false,
            live_email: false
          }],
          hardware: false,
          lighting: false,
          illuminated: false,
          live_email: false
        };
      },
      async getDevice() {
        reads += 1;
        return {
          device_id: 'ros-device-aaaaaaaa',
          connection_status: 'DISCONNECTED',
          paired: false,
          hardware: false,
          lighting: false,
          illuminated: false,
          hardware_claim_verified: false,
          live_email: false
        };
      }
    }
  });
  const disconnected = shell.disconnectDevice('ros-device-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await disconnected;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 0);
});

test('Rosary device disconnect keeps the device when the listed status is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async disconnectDevice() {
        return {
          device_id: 'ros-device-aaaaaaaa',
          connection_status: 'DISCONNECTED',
          paired: false,
          hardware: false,
          lighting: false,
          illuminated: false,
          hardware_claim_verified: false,
          live_email: false
        };
      },
      async listDevices() {
        return {
          items: [{
            device_id: 'ros-device-aaaaaaaa',
            paired: false,
            hardware: false,
            lighting: false,
            illuminated: false,
            hardware_claim_verified: false,
            live_email: false
          }],
          hardware: false,
          lighting: false,
          illuminated: false,
          live_email: false
        };
      },
      async getDevice() {
        reads += 1;
        return {
          device_id: 'ros-device-aaaaaaaa',
          connection_status: 'DISCONNECTED',
          paired: false,
          hardware: false,
          lighting: false,
          illuminated: false,
          hardware_claim_verified: false,
          live_email: false
        };
      }
    }
  });
  const done = await shell.disconnectDevice('ros-device-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Device disconnected/i);
  assert.equal(reads, 1);
});

test('Rosary device disconnect reload refuses an empty connection status', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async disconnectDevice() {
        return {
          device_id: 'ros-device-aaaaaaaa',
          connection_status: 'DISCONNECTED',
          paired: false,
          hardware: false,
          lighting: false,
          illuminated: false,
          hardware_claim_verified: false,
          live_email: false
        };
      },
      async listDevices() {
        return {
          items: [{
            device_id: 'ros-device-aaaaaaaa',
            connection_status: 'DISCONNECTED',
            paired: false,
            hardware: false,
            lighting: false,
            illuminated: false,
            hardware_claim_verified: false,
            live_email: false
          }],
          hardware: false,
          lighting: false,
          illuminated: false,
          live_email: false
        };
      },
      async getDevice() {
        reads += 1;
        return {
          device_id: 'ros-device-aaaaaaaa',
          connection_status: '',
          paired: false,
          hardware: false,
          lighting: false,
          illuminated: false,
          hardware_claim_verified: false,
          live_email: false
        };
      }
    }
  });
  const disconnected = shell.disconnectDevice('ros-device-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await disconnected;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 1);
});

test('Rosary device disconnect reload keeps the device when the connection status is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async disconnectDevice() {
        return {
          device_id: 'ros-device-aaaaaaaa',
          connection_status: 'DISCONNECTED',
          paired: false,
          hardware: false,
          lighting: false,
          illuminated: false,
          hardware_claim_verified: false,
          live_email: false
        };
      },
      async listDevices() {
        return {
          items: [{
            device_id: 'ros-device-aaaaaaaa',
            connection_status: 'DISCONNECTED',
            paired: false,
            hardware: false,
            lighting: false,
            illuminated: false,
            hardware_claim_verified: false,
            live_email: false
          }],
          hardware: false,
          lighting: false,
          illuminated: false,
          live_email: false
        };
      },
      async getDevice() {
        reads += 1;
        return {
          device_id: 'ros-device-aaaaaaaa',
          paired: false,
          hardware: false,
          lighting: false,
          illuminated: false,
          hardware_claim_verified: false,
          live_email: false
        };
      }
    }
  });
  const done = await shell.disconnectDevice('ros-device-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Device disconnected/i);
  assert.equal(reads, 1);
});

test('Rosary device disconnect refuses a device that stays connected', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async disconnectDevice() {
        return {
          device_id: 'ros-device-aaaaaaaa',
          connection_status: 'CONNECTED',
          paired: true,
          hardware: false,
          lighting: false,
          illuminated: false,
          hardware_claim_verified: false,
          live_email: false
        };
      },
      async listDevices() {
        reads += 1;
        return {items: [], hardware: false, lighting: false, illuminated: false};
      },
      async getDevice() {
        reads += 1;
        return {device_id: 'ros-device-aaaaaaaa', connection_status: 'DISCONNECTED', paired: false, hardware: false};
      }
    }
  });
  const disconnected = shell.disconnectDevice('ros-device-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await disconnected;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 0);
});

test('Rosary device disconnect reload refuses a device that stays paired', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async disconnectDevice() {
        return {
          device_id: 'ros-device-aaaaaaaa',
          connection_status: 'DISCONNECTED',
          paired: false,
          hardware: false,
          lighting: false,
          illuminated: false,
          hardware_claim_verified: false,
          live_email: false
        };
      },
      async listDevices() {
        return {
          items: [{device_id: 'ros-device-aaaaaaaa', connection_status: 'DISCONNECTED', paired: false, hardware: false}],
          hardware: false,
          lighting: false,
          illuminated: false
        };
      },
      async getDevice() {
        reads += 1;
        return {
          device_id: 'ros-device-aaaaaaaa',
          connection_status: 'DISCONNECTED',
          paired: true,
          hardware: false,
          lighting: false,
          illuminated: false,
          live_email: false
        };
      }
    }
  });
  const disconnected = shell.disconnectDevice('ros-device-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await disconnected;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 1);
});

test('Rosary lighting refusal refuses a verified hardware claim', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async requestLighting() {
        return {
          device_id: 'ros-device-aaaaaaaa',
          lighting: false,
          lighting_command_accepted: false,
          hardware: false,
          illuminated: false,
          hardware_claim_verified: true,
          live_email: false
        };
      },
      async getDevice() {
        reads += 1;
        return {device_id: 'ros-device-aaaaaaaa', hardware: false, lighting: false, illuminated: false, live_email: false};
      }
    }
  });
  const refused = shell.requestLighting('ros-device-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await refused;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 0);
});

test('Rosary claim-proof refusal refuses live email on the write', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async refuseClaimProof() {
        return {
          device_id: 'ros-device-aaaaaaaa',
          hardware_claim_verified: false,
          proof_accepted: false,
          hardware: false,
          lighting: false,
          illuminated: false,
          live_email: true
        };
      },
      async getDevice() {
        reads += 1;
        return {device_id: 'ros-device-aaaaaaaa', hardware: false, lighting: false, illuminated: false, live_email: false};
      }
    }
  });
  const refused = shell.refuseClaimProof('ros-device-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await refused;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 0);
});

test('Rosary device pairing refuses a device that is already connected', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async listCapabilities() {
        return {
          items: [{capability_id: 'rosary-cap-aaaaaaaa', pairing_supported: true, lighting_supported: false}],
          hardware: false,
          lighting: false,
          illuminated: false
        };
      },
      async registerDevice() {
        return {
          device_id: 'rosary-dev-aaaaaaaa',
          connection_status: 'CONNECTED',
          pairing_supported: true,
          lighting_supported: false,
          hardware: false,
          lighting: false,
          illuminated: false,
          hardware_claim_verified: false,
          live_email: false
        };
      },
      async listDevices() {
        reads += 1;
        return {items: [], hardware: false, lighting: false, illuminated: false};
      },
      async getDevice() {
        reads += 1;
        return {device_id: 'rosary-dev-aaaaaaaa', connection_status: 'REGISTERED', hardware: false};
      }
    }
  });
  const paired = shell.pairDevice();
  assert.equal(shell.getView().phase, 'loading');
  const done = await paired;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 0);
});

test('Rosary device reload refuses a lighting-on capability', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async listCapabilities() {
        return {
          items: [{capability_id: 'rosary-cap-aaaaaaaa', pairing_supported: true, lighting_supported: false}],
          hardware: false,
          lighting: false,
          illuminated: false
        };
      },
      async registerDevice() {
        return {
          device_id: 'rosary-dev-aaaaaaaa',
          connection_status: 'REGISTERED',
          pairing_supported: true,
          lighting_supported: false,
          hardware: false,
          lighting: false,
          illuminated: false,
          hardware_claim_verified: false,
          live_email: false
        };
      },
      async listDevices() {
        return {
          items: [{
            device_id: 'rosary-dev-aaaaaaaa',
            connection_status: 'REGISTERED',
            pairing_supported: true,
            lighting_supported: false,
            hardware: false
          }],
          hardware: false,
          lighting: false,
          illuminated: false
        };
      },
      async getDevice() {
        reads += 1;
        return {
          device_id: 'rosary-dev-aaaaaaaa',
          connection_status: 'REGISTERED',
          pairing_supported: true,
          lighting_supported: true,
          hardware: false,
          lighting: false,
          illuminated: false,
          hardware_claim_verified: false,
          live_email: false
        };
      }
    }
  });
  const paired = shell.pairDevice();
  assert.equal(shell.getView().phase, 'loading');
  const done = await paired;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 1);
});

test('Rosary device pairing refuses hardware on the capability list', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let writes = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async listCapabilities() {
        return {
          hardware: true,
          lighting: false,
          illuminated: false,
          live_email: false,
          items: [{capability_id: 'cap-aaaaaaaa', pairing_supported: true, lighting_supported: false, hardware: false}]
        };
      },
      async registerDevice() {
        writes += 1;
        return {device_id: 'ros-device-aaaaaaaa', hardware: false, lighting: false, illuminated: false, live_email: false};
      }
    }
  });
  const paired = shell.pairDevice();
  assert.equal(shell.getView().phase, 'loading');
  const done = await paired;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(writes, 0);
});

test('Rosary device pairing refuses hardware on the write', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async listCapabilities() {
        return {
          items: [{capability_id: 'rosary-cap-aaaaaaaa', pairing_supported: true, lighting_supported: false}],
          hardware: false,
          lighting: false,
          illuminated: false
        };
      },
      async registerDevice() {
        return {
          device_id: 'rosary-dev-aaaaaaaa',
          hardware: true,
          lighting: false,
          illuminated: false,
          hardware_claim_verified: false,
          live_email: false
        };
      },
      async listDevices() {
        reads += 1;
        return {items: [], hardware: false, lighting: false, illuminated: false};
      },
      async getDevice() {
        reads += 1;
        return {device_id: 'rosary-dev-aaaaaaaa', hardware: false, lighting: false, illuminated: false, hardware_claim_verified: false};
      }
    }
  });
  const paired = shell.pairDevice();
  assert.equal(shell.getView().phase, 'loading');
  const done = await paired;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 0);
});

test('Rosary group join refuses an empty role', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: '',
          status: 'ACTIVE',
          group_kind: 'PARISH',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          membership_status: 'ACTIVE',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  const joined = shell.joinOpenGroup('rosary-grp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await joined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary group join keeps the group when the role is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          status: 'ACTIVE',
          group_kind: 'PARISH',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          membership_status: 'ACTIVE',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  const done = await shell.joinOpenGroup('rosary-grp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /parish prayer group/i);
  assert.equal(reads, 2);
});

test('Rosary group join refuses an empty group id', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let lists = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinGroup() {
        return {
          group_id: '',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          status: 'ACTIVE',
          group_kind: 'PARISH',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        lists += 1;
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            role: 'MEMBER',
            status: 'ACTIVE',
            group_kind: 'PARISH',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          membership_status: 'ACTIVE',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  const joined = shell.joinOpenGroup('rosary-grp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await joined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(lists, 0);
});

test('Rosary group join keeps the group when the group id is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let lists = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinGroup() {
        return {
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          status: 'ACTIVE',
          group_kind: 'PARISH',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        lists += 1;
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            role: 'MEMBER',
            status: 'ACTIVE',
            group_kind: 'PARISH',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          membership_status: 'ACTIVE',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  const done = await shell.joinOpenGroup('rosary-grp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /parish prayer group/i);
  assert.equal(lists, 1);
});

test('Rosary group join list refuses an empty membership id', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          status: 'ACTIVE',
          group_kind: 'PARISH',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: '',
            role: 'MEMBER',
            status: 'ACTIVE',
            group_kind: 'PARISH',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          membership_status: 'ACTIVE',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  const joined = shell.joinOpenGroup('rosary-grp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await joined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary group join list keeps the group when the membership id is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          status: 'ACTIVE',
          group_kind: 'PARISH',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            role: 'MEMBER',
            status: 'ACTIVE',
            group_kind: 'PARISH',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          membership_status: 'ACTIVE',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  const done = await shell.joinOpenGroup('rosary-grp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /parish prayer group/i);
  assert.equal(reads, 1);
});

test('Rosary group join reload refuses an empty group id', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          status: 'ACTIVE',
          group_kind: 'PARISH',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            role: 'MEMBER',
            status: 'ACTIVE',
            group_kind: 'PARISH',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: '',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          membership_status: 'ACTIVE',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  const joined = shell.joinOpenGroup('rosary-grp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await joined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 1);
});

test('Rosary group join reload keeps the group when the group id is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          status: 'ACTIVE',
          group_kind: 'PARISH',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            role: 'MEMBER',
            status: 'ACTIVE',
            group_kind: 'PARISH',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          membership_status: 'ACTIVE',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  const done = await shell.joinOpenGroup('rosary-grp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /parish prayer group/i);
  assert.equal(reads, 1);
});

test('Rosary group join reload refuses an empty membership id', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          status: 'ACTIVE',
          group_kind: 'PARISH',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            role: 'MEMBER',
            status: 'ACTIVE',
            group_kind: 'PARISH',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: '',
          role: 'MEMBER',
          membership_status: 'ACTIVE',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  const joined = shell.joinOpenGroup('rosary-grp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await joined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 1);
});

test('Rosary group join reload keeps the group when the membership id is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          status: 'ACTIVE',
          group_kind: 'PARISH',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            role: 'MEMBER',
            status: 'ACTIVE',
            group_kind: 'PARISH',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          role: 'MEMBER',
          membership_status: 'ACTIVE',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  const done = await shell.joinOpenGroup('rosary-grp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /parish prayer group/i);
  assert.equal(reads, 1);
});

test('Rosary group join refuses a different group', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinGroup() {
        return {group_id: 'rosary-grp-bbbbbbbb', membership_id: 'rosary-gm-aaaaaaaa', role: 'MEMBER', status: 'ACTIVE', group_kind: 'PARISH', hardware: false, live_email: false};
      },
      async listGroups() {
        reads += 1;
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-grp-aaaaaaaa', role: 'MEMBER', membership_status: 'ACTIVE', group_kind: 'PARISH', hardware: false};
      }
    }
  });
  const joined = shell.joinOpenGroup('rosary-grp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await joined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary group join list refuses an empty faith scope', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          status: 'ACTIVE',
          group_kind: 'PARISH',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            role: 'MEMBER',
            group_kind: 'PARISH',
            status: 'ACTIVE',
            faith_scope: '',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-grp-aaaaaaaa', role: 'MEMBER', membership_status: 'ACTIVE', group_kind: 'PARISH', hardware: false};
      }
    }
  });
  const joined = shell.joinOpenGroup('rosary-grp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await joined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary group join list keeps the group when the faith scope is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          status: 'ACTIVE',
          group_kind: 'PARISH',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            role: 'MEMBER',
            group_kind: 'PARISH',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          membership_status: 'ACTIVE',
          group_kind: 'PARISH',
          hardware: false
        };
      }
    }
  });
  const done = await shell.joinOpenGroup('rosary-grp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /parish prayer group/i);
  assert.equal(reads, 1);
});

test('Rosary group join list refuses an empty status', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          status: 'ACTIVE',
          group_kind: 'PARISH',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            role: 'MEMBER',
            group_kind: 'PARISH',
            status: '',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-grp-aaaaaaaa', role: 'MEMBER', membership_status: 'ACTIVE', group_kind: 'PARISH', hardware: false};
      }
    }
  });
  const joined = shell.joinOpenGroup('rosary-grp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await joined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary group join list keeps the group when the status is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          group_kind: 'PARISH',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            role: 'MEMBER',
            group_kind: 'PARISH',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          membership_status: 'ACTIVE',
          group_kind: 'PARISH',
          hardware: false
        };
      }
    }
  });
  const done = await shell.joinOpenGroup('rosary-grp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /parish prayer group/i);
  assert.equal(reads, 1);
});

test('Rosary group join list refuses a blank member role', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          status: 'ACTIVE',
          group_kind: 'PARISH',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            role: '',
            group_kind: 'PARISH',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          membership_status: 'ACTIVE',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  const joined = shell.joinOpenGroup('rosary-grp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await joined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary group join list refuses a blank parish kind', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            role: 'MEMBER',
            group_kind: '',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          membership_status: 'ACTIVE',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  const joined = shell.joinOpenGroup('rosary-grp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await joined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary group join list refuses an empty role', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          status: 'ACTIVE',
          group_kind: 'PARISH',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            role: '',
            group_kind: 'PARISH',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-grp-aaaaaaaa', role: 'MEMBER', membership_status: 'ACTIVE', group_kind: 'PARISH', hardware: false};
      }
    }
  });
  const joined = shell.joinOpenGroup('rosary-grp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await joined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary group join list keeps the group when the role is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          status: 'ACTIVE',
          group_kind: 'PARISH',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            role: 'MEMBER',
            group_kind: 'PARISH',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          membership_status: 'ACTIVE',
          group_kind: 'PARISH',
          hardware: false
        };
      }
    }
  });
  const done = await shell.joinOpenGroup('rosary-grp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /parish prayer group/i);
  assert.equal(reads, 1);
});

test('Rosary group join list refuses an empty group kind', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          status: 'ACTIVE',
          group_kind: 'PARISH',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            role: 'MEMBER',
            group_kind: '',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-grp-aaaaaaaa', role: 'MEMBER', membership_status: 'ACTIVE', group_kind: 'PARISH', hardware: false};
      }
    }
  });
  const joined = shell.joinOpenGroup('rosary-grp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await joined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary group join list keeps the group when the group kind is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            role: 'MEMBER',
            group_kind: 'PARISH',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          membership_status: 'ACTIVE',
          group_kind: 'PARISH',
          hardware: false
        };
      }
    }
  });
  const done = await shell.joinOpenGroup('rosary-grp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /parish prayer group/i);
  assert.equal(reads, 1);
});

test('Rosary group join list refuses a different membership', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinGroup() {
        return {group_id: 'rosary-grp-aaaaaaaa', membership_id: 'rosary-gm-aaaaaaaa', role: 'MEMBER', status: 'ACTIVE', group_kind: 'PARISH', hardware: false, live_email: false};
      },
      async listGroups() {
        return {items: [{group_id: 'rosary-grp-aaaaaaaa', membership_id: 'rosary-gm-bbbbbbbb', role: 'MEMBER', group_kind: 'PARISH', status: 'ACTIVE', hardware: false}]};
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-grp-aaaaaaaa', role: 'MEMBER', membership_status: 'ACTIVE', group_kind: 'PARISH', hardware: false};
      }
    }
  });
  const joined = shell.joinOpenGroup('rosary-grp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await joined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary group join reload refuses an empty membership status', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          status: 'ACTIVE',
          group_kind: 'PARISH',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            role: 'MEMBER',
            group_kind: 'PARISH',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          membership_status: '',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  const joined = shell.joinOpenGroup('rosary-grp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await joined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 2);
});

test('Rosary group join reload keeps the group when the membership status is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          status: 'ACTIVE',
          group_kind: 'PARISH',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            role: 'MEMBER',
            group_kind: 'PARISH',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  const done = await shell.joinOpenGroup('rosary-grp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /parish prayer group/i);
  assert.equal(reads, 2);
});

test('Rosary group join reload refuses an empty role', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          status: 'ACTIVE',
          group_kind: 'PARISH',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            role: 'MEMBER',
            group_kind: 'PARISH',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: '',
          membership_status: 'ACTIVE',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  const joined = shell.joinOpenGroup('rosary-grp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await joined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 2);
});

test('Rosary group join reload keeps the group when the role is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          status: 'ACTIVE',
          group_kind: 'PARISH',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            role: 'MEMBER',
            group_kind: 'PARISH',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          membership_status: 'ACTIVE',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  const done = await shell.joinOpenGroup('rosary-grp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /parish prayer group/i);
  assert.equal(reads, 2);
});

test('Rosary group join reload refuses an empty group kind', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          status: 'ACTIVE',
          group_kind: 'PARISH',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            role: 'MEMBER',
            group_kind: 'PARISH',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          membership_status: 'ACTIVE',
          group_kind: '',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  const joined = shell.joinOpenGroup('rosary-grp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await joined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 2);
});

test('Rosary group join reload keeps the group when the group kind is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          status: 'ACTIVE',
          group_kind: 'PARISH',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            role: 'MEMBER',
            group_kind: 'PARISH',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  const done = await shell.joinOpenGroup('rosary-grp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /parish prayer group/i);
  assert.equal(reads, 2);
});

test('Rosary group join reload refuses a different group', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinGroup() {
        return {group_id: 'rosary-grp-aaaaaaaa', membership_id: 'rosary-gm-aaaaaaaa', role: 'MEMBER', status: 'ACTIVE', group_kind: 'PARISH', hardware: false, live_email: false};
      },
      async listGroups() {
        return {items: [{group_id: 'rosary-grp-aaaaaaaa', membership_id: 'rosary-gm-aaaaaaaa', role: 'MEMBER', group_kind: 'PARISH', status: 'ACTIVE', hardware: false}]};
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-grp-bbbbbbbb', membership_id: 'rosary-gm-aaaaaaaa', role: 'MEMBER', membership_status: 'ACTIVE', group_kind: 'PARISH', status: 'ACTIVE', hardware: false};
      }
    }
  });
  const joined = shell.joinOpenGroup('rosary-grp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await joined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 1);
});

test('Rosary group leave reload refuses an empty membership status', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async leaveGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          membership_status: 'LEFT',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          membership_status: '',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  const left = shell.leaveGroup('rosary-grp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await left;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 2);
});

test('Rosary group leave reload keeps the group when the membership status is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async leaveGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          membership_status: 'LEFT',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  const done = await shell.leaveGroup('rosary-grp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Left this prayer group/i);
  assert.equal(reads, 2);
});

test('Rosary group leave reload refuses a different membership', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async leaveGroup() {
        return {group_id: 'rosary-grp-aaaaaaaa', membership_id: 'rosary-gm-aaaaaaaa', status: 'ACTIVE', membership_status: 'LEFT', hardware: false, live_email: false};
      },
      async listGroups() {
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-grp-aaaaaaaa', membership_id: 'rosary-gm-bbbbbbbb', status: 'ACTIVE', membership_status: 'LEFT', hardware: false};
      }
    }
  });
  const left = shell.leaveGroup('rosary-grp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await left;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 1);
});

test('Rosary group join refuses an empty group kind', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          group_kind: '',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          membership_status: 'ACTIVE',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  const joined = shell.joinOpenGroup('rosary-grp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await joined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary group join keeps the group when the group kind is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          membership_status: 'ACTIVE',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  const done = await shell.joinOpenGroup('rosary-grp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /parish prayer group/i);
  assert.equal(reads, 2);
});

test('Rosary group join refuses a private group kind', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinGroup() {
        return {group_id: 'rosary-grp-aaaaaaaa', role: 'MEMBER', status: 'ACTIVE', group_kind: 'PRIVATE', hardware: false, live_email: false};
      },
      async listGroups() {
        reads += 1;
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-grp-aaaaaaaa', role: 'MEMBER', membership_status: 'ACTIVE', group_kind: 'PARISH', hardware: false};
      }
    }
  });
  const joined = shell.joinOpenGroup('rosary-grp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await joined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary group join list refuses an owner role', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinGroup() {
        return {group_id: 'rosary-grp-aaaaaaaa', role: 'MEMBER', status: 'ACTIVE', group_kind: 'PARISH', hardware: false, live_email: false};
      },
      async listGroups() {
        return {items: [{group_id: 'rosary-grp-aaaaaaaa', role: 'OWNER', group_kind: 'PARISH', status: 'ACTIVE', hardware: false}]};
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-grp-aaaaaaaa', role: 'MEMBER', membership_status: 'ACTIVE', group_kind: 'PARISH', hardware: false};
      }
    }
  });
  const joined = shell.joinOpenGroup('rosary-grp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await joined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary group join list refuses an empty membership status', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          status: 'ACTIVE',
          group_kind: 'PARISH',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            role: 'MEMBER',
            membership_status: '',
            group_kind: 'PARISH',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          membership_status: 'ACTIVE',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  const joined = shell.joinOpenGroup('rosary-grp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await joined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary group join list keeps the group when the membership status is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          status: 'ACTIVE',
          group_kind: 'PARISH',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            role: 'MEMBER',
            group_kind: 'PARISH',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          role: 'MEMBER',
          membership_status: 'ACTIVE',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  const done = await shell.joinOpenGroup('rosary-grp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /parish prayer group/i);
  assert.equal(reads, 1);
});

test('Rosary group join list refuses a membership that is not active', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinGroup() {
        return {group_id: 'rosary-grp-aaaaaaaa', membership_id: 'rosary-gm-aaaaaaaa', role: 'MEMBER', status: 'ACTIVE', group_kind: 'PARISH', hardware: false, live_email: false};
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            role: 'MEMBER',
            group_kind: 'PARISH',
            membership_status: 'LEFT',
            status: 'ACTIVE',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-grp-aaaaaaaa', membership_id: 'rosary-gm-aaaaaaaa', role: 'MEMBER', membership_status: 'ACTIVE', group_kind: 'PARISH', hardware: false};
      }
    }
  });
  const joined = shell.joinOpenGroup('rosary-grp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await joined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary group join refuses hardware on the write', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async joinGroup() {
        return {group_id: 'rosary-grp-aaaaaaaa', hardware: true, live_email: false};
      },
      async listGroups() {
        reads += 1;
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-grp-aaaaaaaa', hardware: false, live_email: false};
      }
    }
  });
  const joined = shell.joinOpenGroup('rosary-grp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await joined;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary group list item refuses an empty faith scope', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          display_name: 'Evening circle',
          public_slug: 'evening-circle',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            group_kind: 'PRIVATE',
            status: 'ACTIVE',
            display_name: 'Evening circle',
            public_slug: 'evening-circle',
            role: 'OWNER',
            faith_scope: '',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          display_name: 'Evening circle',
          public_slug: 'evening-circle',
          membership_status: 'ACTIVE',
          role: 'OWNER',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 1);
});

test('Rosary group list item keeps the group when the faith scope is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          display_name: 'Evening circle',
          public_slug: 'evening-circle',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            group_kind: 'PRIVATE',
            status: 'ACTIVE',
            display_name: 'Evening circle',
            public_slug: 'evening-circle',
            role: 'OWNER',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          display_name: 'Evening circle',
          public_slug: 'evening-circle',
          membership_status: 'ACTIVE',
          role: 'OWNER',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Private group created/i);
  assert.equal(reads, 2);
});

test('Rosary group create list refuses an empty faith scope', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          display_name: 'Evening circle',
          public_slug: 'evening-circle',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            group_kind: 'PRIVATE',
            status: 'ACTIVE',
            display_name: 'Evening circle',
            public_slug: 'evening-circle',
            role: 'OWNER',
            faith_scope: '',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          display_name: 'Evening circle',
          public_slug: 'evening-circle',
          membership_status: 'ACTIVE',
          role: 'OWNER',
          hardware: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary group create list keeps the group when the faith scope is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          display_name: 'Evening circle',
          public_slug: 'evening-circle',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            group_kind: 'PRIVATE',
            status: 'ACTIVE',
            display_name: 'Evening circle',
            public_slug: 'evening-circle',
            role: 'OWNER',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          display_name: 'Evening circle',
          public_slug: 'evening-circle',
          membership_status: 'ACTIVE',
          role: 'OWNER',
          hardware: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Private group created/i);
  assert.equal(reads, 1);
});

test('Rosary group create list refuses an empty role', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          display_name: 'Evening circle',
          public_slug: 'evening-circle',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            group_kind: 'PRIVATE',
            status: 'ACTIVE',
            display_name: 'Evening circle',
            public_slug: 'evening-circle',
            role: '',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          display_name: 'Evening circle',
          public_slug: 'evening-circle',
          membership_status: 'ACTIVE',
          role: 'OWNER',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 1);
});

test('Rosary group create list keeps the group when the role is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          display_name: 'Evening circle',
          public_slug: 'evening-circle',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            group_kind: 'PRIVATE',
            status: 'ACTIVE',
            display_name: 'Evening circle',
            public_slug: 'evening-circle',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          display_name: 'Evening circle',
          public_slug: 'evening-circle',
          membership_status: 'ACTIVE',
          role: 'OWNER',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Private group created/i);
  assert.equal(reads, 2);
});

test('Rosary group create list refuses an empty membership status', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          display_name: 'Evening circle',
          public_slug: 'evening-circle',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            group_kind: 'PRIVATE',
            status: 'ACTIVE',
            display_name: 'Evening circle',
            public_slug: 'evening-circle',
            role: 'OWNER',
            membership_status: '',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          display_name: 'Evening circle',
          public_slug: 'evening-circle',
          membership_status: 'ACTIVE',
          role: 'OWNER',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 1);
});

test('Rosary group create list keeps the group when the membership status is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          display_name: 'Evening circle',
          public_slug: 'evening-circle',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            group_kind: 'PRIVATE',
            status: 'ACTIVE',
            display_name: 'Evening circle',
            public_slug: 'evening-circle',
            role: 'OWNER',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          display_name: 'Evening circle',
          public_slug: 'evening-circle',
          membership_status: 'ACTIVE',
          role: 'OWNER',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Private group created/i);
  assert.equal(reads, 2);
});

test('Rosary group reload refuses an empty membership status', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          display_name: 'Evening circle',
          public_slug: 'evening-circle',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            group_kind: 'PRIVATE',
            status: 'ACTIVE',
            display_name: 'Evening circle',
            public_slug: 'evening-circle',
            role: 'OWNER',
            membership_status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          display_name: 'Evening circle',
          public_slug: 'evening-circle',
          membership_status: '',
          role: 'OWNER',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 2);
});

test('Rosary group reload keeps the group when the membership status is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          display_name: 'Evening circle',
          public_slug: 'evening-circle',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            group_kind: 'PRIVATE',
            status: 'ACTIVE',
            display_name: 'Evening circle',
            public_slug: 'evening-circle',
            role: 'OWNER',
            membership_status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          display_name: 'Evening circle',
          public_slug: 'evening-circle',
          role: 'OWNER',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Private group created/i);
  assert.equal(reads, 2);
});

test('Rosary group reload refuses an empty role', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          display_name: 'Evening circle',
          public_slug: 'evening-circle',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            group_kind: 'PRIVATE',
            status: 'ACTIVE',
            display_name: 'Evening circle',
            public_slug: 'evening-circle',
            role: 'OWNER',
            membership_status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          display_name: 'Evening circle',
          public_slug: 'evening-circle',
          membership_status: 'ACTIVE',
          role: '',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 2);
});

test('Rosary group reload keeps the group when the role is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          display_name: 'Evening circle',
          public_slug: 'evening-circle',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            group_kind: 'PRIVATE',
            status: 'ACTIVE',
            display_name: 'Evening circle',
            public_slug: 'evening-circle',
            role: 'OWNER',
            membership_status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          display_name: 'Evening circle',
          public_slug: 'evening-circle',
          membership_status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Private group created/i);
  assert.equal(reads, 2);
});

test('Rosary group create refuses an empty status', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          group_kind: 'PRIVATE',
          status: '',
          display_name: 'Evening circle',
          public_slug: 'evening-circle',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          group_kind: 'PRIVATE',
          display_name: 'Evening circle',
          public_slug: 'evening-circle',
          membership_status: 'ACTIVE',
          role: 'OWNER',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary group create keeps the group when the status is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          group_kind: 'PRIVATE',
          display_name: 'Evening circle',
          public_slug: 'evening-circle',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          group_kind: 'PRIVATE',
          display_name: 'Evening circle',
          public_slug: 'evening-circle',
          membership_status: 'ACTIVE',
          role: 'OWNER',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Private group created/i);
  assert.equal(reads, 2);
});

test('Rosary group list item refuses an empty status', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          group_kind: 'PRIVATE',
          display_name: 'Evening circle',
          public_slug: 'evening-circle',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            group_kind: 'PRIVATE',
            status: '',
            display_name: 'Evening circle',
            public_slug: 'evening-circle',
            role: 'OWNER',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          display_name: 'Evening circle',
          public_slug: 'evening-circle',
          membership_status: 'ACTIVE',
          role: 'OWNER',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 1);
});

test('Rosary group list item keeps the group when the status is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          group_kind: 'PRIVATE',
          display_name: 'Evening circle',
          public_slug: 'evening-circle',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            group_kind: 'PRIVATE',
            display_name: 'Evening circle',
            public_slug: 'evening-circle',
            role: 'OWNER',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          display_name: 'Evening circle',
          public_slug: 'evening-circle',
          membership_status: 'ACTIVE',
          role: 'OWNER',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Private group created/i);
  assert.equal(reads, 2);
});

test('Rosary group create refuses an empty faith scope', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          display_name: 'Evening circle',
          public_slug: 'evening-circle',
          faith_scope: '',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          display_name: 'Evening circle',
          public_slug: 'evening-circle',
          membership_status: 'ACTIVE',
          role: 'OWNER',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary group create keeps the group when the faith scope is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          display_name: 'Evening circle',
          public_slug: 'evening-circle',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          display_name: 'Evening circle',
          public_slug: 'evening-circle',
          membership_status: 'ACTIVE',
          role: 'OWNER',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Private group created/i);
  assert.equal(reads, 2);
});

test('Rosary group create list refuses an empty status', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          display_name: 'Evening circle',
          public_slug: 'evening-circle',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            group_kind: 'PRIVATE',
            status: '',
            display_name: 'Evening circle',
            public_slug: 'evening-circle',
            role: 'OWNER',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          display_name: 'Evening circle',
          public_slug: 'evening-circle',
          membership_status: 'ACTIVE',
          role: 'OWNER',
          hardware: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary group create list keeps the group when the status is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          group_kind: 'PRIVATE',
          display_name: 'Evening circle',
          public_slug: 'evening-circle',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            group_kind: 'PRIVATE',
            status: 'ACTIVE',
            display_name: 'Evening circle',
            public_slug: 'evening-circle',
            role: 'OWNER',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          display_name: 'Evening circle',
          public_slug: 'evening-circle',
          membership_status: 'ACTIVE',
          role: 'OWNER',
          hardware: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Private group created/i);
  assert.equal(reads, 1);
});

test('Rosary group create list refuses an empty group kind', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          display_name: 'Evening circle',
          public_slug: 'evening-circle',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            group_kind: '',
            status: 'ACTIVE',
            display_name: 'Evening circle',
            public_slug: 'evening-circle',
            role: 'OWNER',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          display_name: 'Evening circle',
          public_slug: 'evening-circle',
          membership_status: 'ACTIVE',
          role: 'OWNER',
          hardware: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary group create list keeps the group when the group kind is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          status: 'ACTIVE',
          display_name: 'Evening circle',
          public_slug: 'evening-circle',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            group_kind: 'PRIVATE',
            status: 'ACTIVE',
            display_name: 'Evening circle',
            public_slug: 'evening-circle',
            role: 'OWNER',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          display_name: 'Evening circle',
          public_slug: 'evening-circle',
          membership_status: 'ACTIVE',
          role: 'OWNER',
          hardware: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Private group created/i);
  assert.equal(reads, 1);
});

test('Rosary group create refuses a different group name', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {group_id: 'rosary-grp-aaaaaaaa', group_kind: 'PRIVATE', status: 'ACTIVE', display_name: 'Morning circle', hardware: false, live_email: false};
      },
      async listGroups() {
        reads += 1;
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-grp-aaaaaaaa', group_kind: 'PRIVATE', status: 'ACTIVE', display_name: 'Evening circle', hardware: false, membership_status: 'ACTIVE', role: 'OWNER'};
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary group list refuses a different group name', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {group_id: 'rosary-grp-aaaaaaaa', group_kind: 'PRIVATE', status: 'ACTIVE', display_name: 'Evening circle', hardware: false, live_email: false};
      },
      async listGroups() {
        return {
          items: [{group_id: 'rosary-grp-aaaaaaaa', group_kind: 'PRIVATE', display_name: 'Morning circle', hardware: false}]
        };
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-grp-aaaaaaaa', group_kind: 'PRIVATE', status: 'ACTIVE', display_name: 'Evening circle', hardware: false, membership_status: 'ACTIVE', role: 'OWNER'};
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary group create refuses a non-Catholic group', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {group_id: 'rosary-grp-aaaaaaaa', group_kind: 'PRIVATE', status: 'ACTIVE', faith_scope: 'OTHER', hardware: false, live_email: false};
      },
      async listGroups() {
        reads += 1;
        return {items: [], faith_scope: 'CATHOLIC'};
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-grp-aaaaaaaa', group_kind: 'PRIVATE', status: 'ACTIVE', faith_scope: 'CATHOLIC', hardware: false};
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary group reload refuses a non-Catholic group', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {group_id: 'rosary-grp-aaaaaaaa', group_kind: 'PRIVATE', status: 'ACTIVE', faith_scope: 'CATHOLIC', hardware: false, live_email: false};
      },
      async listGroups() {
        return {
          faith_scope: 'CATHOLIC',
          items: [{group_id: 'rosary-grp-aaaaaaaa', group_kind: 'PRIVATE', status: 'ACTIVE', faith_scope: 'CATHOLIC', hardware: false}]
        };
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-grp-aaaaaaaa', group_kind: 'PRIVATE', status: 'ACTIVE', membership_status: 'ACTIVE', role: 'OWNER', faith_scope: 'OTHER', hardware: false, live_email: false};
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 1);
});

test('Rosary group create refuses a parish kind on a private group', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {group_id: 'rosary-grp-aaaaaaaa', group_kind: 'PARISH', status: 'ACTIVE', hardware: false, live_email: false};
      },
      async listGroups() {
        reads += 1;
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-grp-aaaaaaaa', group_kind: 'PRIVATE', status: 'ACTIVE', membership_status: 'ACTIVE', role: 'OWNER', hardware: false};
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary group create list refuses an empty membership id', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle',
          display_name: 'Evening circle',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: '',
            public_slug: 'evening-circle',
            display_name: 'Evening circle',
            group_kind: 'PRIVATE',
            status: 'ACTIVE',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle',
          display_name: 'Evening circle',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          membership_status: 'ACTIVE',
          role: 'OWNER',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary group create list keeps the group when the membership id is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle',
          display_name: 'Evening circle',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            public_slug: 'evening-circle',
            display_name: 'Evening circle',
            group_kind: 'PRIVATE',
            status: 'ACTIVE',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle',
          display_name: 'Evening circle',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          membership_status: 'ACTIVE',
          role: 'OWNER',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Private group created/i);
  assert.equal(reads, 1);
});

test('Rosary group create list refuses a different membership', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {group_id: 'rosary-grp-aaaaaaaa', membership_id: 'rosary-gm-aaaaaaaa', group_kind: 'PRIVATE', status: 'ACTIVE', hardware: false, live_email: false};
      },
      async listGroups() {
        return {items: [{group_id: 'rosary-grp-aaaaaaaa', membership_id: 'rosary-gm-bbbbbbbb', group_kind: 'PRIVATE', status: 'ACTIVE', hardware: false}]};
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-grp-aaaaaaaa', membership_id: 'rosary-gm-aaaaaaaa', group_kind: 'PRIVATE', status: 'ACTIVE', membership_status: 'ACTIVE', role: 'OWNER', hardware: false};
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary group create list refuses a different role', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {group_id: 'rosary-grp-aaaaaaaa', membership_id: 'rosary-gm-aaaaaaaa', group_kind: 'PRIVATE', status: 'ACTIVE', hardware: false, live_email: false};
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            group_kind: 'PRIVATE',
            role: 'MEMBER',
            status: 'ACTIVE',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-grp-aaaaaaaa', membership_id: 'rosary-gm-aaaaaaaa', group_kind: 'PRIVATE', status: 'ACTIVE', membership_status: 'ACTIVE', role: 'OWNER', hardware: false};
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary group create list refuses a membership that is not active', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {group_id: 'rosary-grp-aaaaaaaa', membership_id: 'rosary-gm-aaaaaaaa', group_kind: 'PRIVATE', status: 'ACTIVE', hardware: false, live_email: false};
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            group_kind: 'PRIVATE',
            role: 'OWNER',
            membership_status: 'LEFT',
            status: 'ACTIVE',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-grp-aaaaaaaa', membership_id: 'rosary-gm-aaaaaaaa', group_kind: 'PRIVATE', status: 'ACTIVE', membership_status: 'ACTIVE', role: 'OWNER', hardware: false};
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary group create refuses an empty slug', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let lists = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: '',
          display_name: 'Evening circle',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        lists += 1;
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle',
            display_name: 'Evening circle',
            group_kind: 'PRIVATE',
            status: 'ACTIVE',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle',
          display_name: 'Evening circle',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          membership_status: 'ACTIVE',
          role: 'OWNER',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(lists, 0);
});

test('Rosary group create keeps the group when the slug is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let lists = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          display_name: 'Evening circle',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        lists += 1;
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle',
            display_name: 'Evening circle',
            group_kind: 'PRIVATE',
            status: 'ACTIVE',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle',
          display_name: 'Evening circle',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          membership_status: 'ACTIVE',
          role: 'OWNER',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Private group created/i);
  assert.equal(lists, 1);
});

test('Rosary group create list refuses an empty slug', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle',
          display_name: 'Evening circle',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: '',
            display_name: 'Evening circle',
            group_kind: 'PRIVATE',
            status: 'ACTIVE',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle',
          display_name: 'Evening circle',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          membership_status: 'ACTIVE',
          role: 'OWNER',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary group create list keeps the group when the slug is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle',
          display_name: 'Evening circle',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            display_name: 'Evening circle',
            group_kind: 'PRIVATE',
            status: 'ACTIVE',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle',
          display_name: 'Evening circle',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          membership_status: 'ACTIVE',
          role: 'OWNER',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Private group created/i);
  assert.equal(reads, 1);
});

test('Rosary group create refuses a different slug', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-other',
          display_name: 'Evening circle',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-grp-aaaaaaaa', public_slug: 'evening-circle', group_kind: 'PRIVATE', status: 'ACTIVE', membership_status: 'ACTIVE', role: 'OWNER', hardware: false};
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary group create reload refuses an empty slug', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle',
          display_name: 'Evening circle',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle',
            display_name: 'Evening circle',
            group_kind: 'PRIVATE',
            status: 'ACTIVE',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: '',
          display_name: 'Evening circle',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          membership_status: 'ACTIVE',
          role: 'OWNER',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 1);
});

test('Rosary group create reload keeps the group when the slug is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle',
          display_name: 'Evening circle',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle',
            display_name: 'Evening circle',
            group_kind: 'PRIVATE',
            status: 'ACTIVE',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          display_name: 'Evening circle',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          membership_status: 'ACTIVE',
          role: 'OWNER',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Private group created/i);
  assert.equal(reads, 1);
});

test('Rosary group create reload refuses a different slug', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle',
          display_name: 'Evening circle',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-other',
          display_name: 'Evening circle',
          group_kind: 'PRIVATE',
          status: 'ACTIVE',
          membership_status: 'ACTIVE',
          role: 'OWNER',
          hardware: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 1);
});

test('Rosary organization group reload refuses an empty membership status', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-org',
            display_name: 'Evening circle org',
            group_kind: 'ORGANIZATION',
            role: 'OWNER',
            membership_status: 'ACTIVE',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          role: 'OWNER',
          membership_status: '',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createOrganizationGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 2);
});

test('Rosary organization group reload keeps the group when the membership status is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-org',
            display_name: 'Evening circle org',
            group_kind: 'ORGANIZATION',
            role: 'OWNER',
            membership_status: 'ACTIVE',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          role: 'OWNER',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createOrganizationGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Organization group created/i);
  assert.equal(reads, 2);
});

test('Rosary organization group reload refuses an empty role', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-org',
            display_name: 'Evening circle org',
            group_kind: 'ORGANIZATION',
            role: 'OWNER',
            membership_status: 'ACTIVE',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          role: '',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createOrganizationGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 2);
});

test('Rosary organization group reload keeps the group when the role is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-org',
            display_name: 'Evening circle org',
            group_kind: 'ORGANIZATION',
            role: 'OWNER',
            membership_status: 'ACTIVE',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createOrganizationGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Organization group created/i);
  assert.equal(reads, 2);
});

test('Rosary organization group create list refuses an empty membership status', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-org',
            display_name: 'Evening circle org',
            group_kind: 'ORGANIZATION',
            role: 'OWNER',
            membership_status: '',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createOrganizationGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 1);
});

test('Rosary organization group create list keeps the group when the membership status is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-org',
            display_name: 'Evening circle org',
            group_kind: 'ORGANIZATION',
            role: 'OWNER',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createOrganizationGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Organization group created/i);
  assert.equal(reads, 2);
});

test('Rosary organization group create list refuses a membership that is not active', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          status: 'ACTIVE',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            group_kind: 'ORGANIZATION',
            role: 'OWNER',
            membership_status: 'LEFT',
            status: 'ACTIVE',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          hardware: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createOrganizationGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary organization group create list refuses an empty role', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-org',
            display_name: 'Evening circle org',
            group_kind: 'ORGANIZATION',
            role: '',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createOrganizationGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 1);
});

test('Rosary organization group create list keeps the group when the role is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-org',
            display_name: 'Evening circle org',
            group_kind: 'ORGANIZATION',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createOrganizationGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Organization group created/i);
  assert.equal(reads, 2);
});

test('Rosary organization group create list refuses a different role', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          status: 'ACTIVE',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            group_kind: 'ORGANIZATION',
            role: 'MEMBER',
            status: 'ACTIVE',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          hardware: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createOrganizationGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary organization group create list refuses an empty faith scope', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-org',
            display_name: 'Evening circle org',
            group_kind: 'ORGANIZATION',
            role: 'OWNER',
            status: 'ACTIVE',
            faith_scope: '',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          hardware: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createOrganizationGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary organization group create list keeps the group when the faith scope is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          status: 'ACTIVE',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-org',
            display_name: 'Evening circle org',
            group_kind: 'ORGANIZATION',
            role: 'OWNER',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          hardware: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createOrganizationGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Organization group created/i);
  assert.equal(reads, 1);
});

test('Rosary organization group create list refuses an empty status', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-org',
            display_name: 'Evening circle org',
            group_kind: 'ORGANIZATION',
            role: 'OWNER',
            status: '',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          hardware: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createOrganizationGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary organization group create list keeps the group when the status is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-org',
            display_name: 'Evening circle org',
            group_kind: 'ORGANIZATION',
            role: 'OWNER',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          hardware: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createOrganizationGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Organization group created/i);
  assert.equal(reads, 1);
});

test('Rosary organization group create list refuses an empty group kind', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-org',
            display_name: 'Evening circle org',
            group_kind: '',
            role: 'OWNER',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          hardware: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createOrganizationGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary organization group create list keeps the group when the group kind is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-org',
            display_name: 'Evening circle org',
            group_kind: 'ORGANIZATION',
            role: 'OWNER',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          hardware: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createOrganizationGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Organization group created/i);
  assert.equal(reads, 1);
});

test('Rosary organization group create refuses an empty slug', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let lists = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: '',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        lists += 1;
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-org',
            display_name: 'Evening circle org',
            group_kind: 'ORGANIZATION',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createOrganizationGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(lists, 0);
});

test('Rosary organization group create keeps the group when the slug is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let lists = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        lists += 1;
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-org',
            display_name: 'Evening circle org',
            group_kind: 'ORGANIZATION',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createOrganizationGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Organization group created/i);
  assert.equal(lists, 1);
});

test('Rosary organization group create list refuses an empty slug', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: '',
            display_name: 'Evening circle org',
            group_kind: 'ORGANIZATION',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createOrganizationGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary organization group create list keeps the group when the slug is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            display_name: 'Evening circle org',
            group_kind: 'ORGANIZATION',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createOrganizationGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Organization group created/i);
  assert.equal(reads, 1);
});

test('Rosary organization group create list refuses an empty membership id', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: '',
            public_slug: 'evening-circle-org',
            display_name: 'Evening circle org',
            group_kind: 'ORGANIZATION',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createOrganizationGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary organization group create list keeps the group when the membership id is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            public_slug: 'evening-circle-org',
            display_name: 'Evening circle org',
            group_kind: 'ORGANIZATION',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createOrganizationGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Organization group created/i);
  assert.equal(reads, 1);
});

test('Rosary organization group create reload refuses an empty group id', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-org',
            display_name: 'Evening circle org',
            group_kind: 'ORGANIZATION',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: '',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createOrganizationGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 1);
});

test('Rosary organization group create reload keeps the group when the group id is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-org',
            display_name: 'Evening circle org',
            group_kind: 'ORGANIZATION',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createOrganizationGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Organization group created/i);
  assert.equal(reads, 1);
});

test('Rosary organization group create reload refuses an empty membership id', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-org',
            display_name: 'Evening circle org',
            group_kind: 'ORGANIZATION',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: '',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createOrganizationGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 1);
});

test('Rosary organization group create reload keeps the group when the membership id is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-org',
            display_name: 'Evening circle org',
            group_kind: 'ORGANIZATION',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createOrganizationGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Organization group created/i);
  assert.equal(reads, 1);
});

test('Rosary organization group create reload refuses an empty slug', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-org',
            display_name: 'Evening circle org',
            group_kind: 'ORGANIZATION',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: '',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createOrganizationGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 1);
});

test('Rosary organization group create reload keeps the group when the slug is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-org',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-org',
            display_name: 'Evening circle org',
            group_kind: 'ORGANIZATION',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createOrganizationGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Organization group created/i);
  assert.equal(reads, 1);
});

test('Rosary organization group create refuses a different slug', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          public_slug: 'evening-circle',
          display_name: 'Evening circle org',
          group_kind: 'ORGANIZATION',
          status: 'ACTIVE',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-grp-aaaaaaaa', public_slug: 'evening-circle-org', group_kind: 'ORGANIZATION', status: 'ACTIVE', membership_status: 'ACTIVE', role: 'OWNER', hardware: false};
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createOrganizationGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary parish group create refuses an empty slug', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let lists = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: '',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        lists += 1;
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async listOpenGroups() {
        return {items: []};
      },
      async getGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createParishGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(lists, 0);
});

test('Rosary parish group create keeps the group when the slug is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let lists = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        lists += 1;
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async listOpenGroups() {
        return {items: []};
      },
      async getGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createParishGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Parish group created/i);
  assert.equal(lists, 1);
});

test('Rosary parish group create list refuses an empty slug', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: '',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async listOpenGroups() {
        reads += 1;
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createParishGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary parish group create list keeps the group when the slug is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async listOpenGroups() {
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createParishGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Parish group created/i);
  assert.equal(reads, 1);
});

test('Rosary parish group create list refuses an empty faith scope', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            role: 'OWNER',
            status: 'ACTIVE',
            faith_scope: '',
            hardware: false
          }]
        };
      },
      async listOpenGroups() {
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          hardware: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createParishGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary parish group create list keeps the group when the faith scope is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            role: 'OWNER',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async listOpenGroups() {
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          hardware: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createParishGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Parish group created/i);
  assert.equal(reads, 1);
});

test('Rosary parish group create list refuses an empty status', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            role: 'OWNER',
            status: '',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async listOpenGroups() {
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          hardware: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createParishGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary parish group create list keeps the group when the status is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            role: 'OWNER',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async listOpenGroups() {
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          hardware: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createParishGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Parish group created/i);
  assert.equal(reads, 1);
});

test('Rosary parish group create refuses an empty group kind', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: '',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            role: 'OWNER',
            membership_status: 'ACTIVE',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async listOpenGroups() {
        return {items: []};
      },
      async getGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          hardware: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createParishGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary parish group create keeps the group when the group kind is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            role: 'OWNER',
            membership_status: 'ACTIVE',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async listOpenGroups() {
        return {items: []};
      },
      async getGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          hardware: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createParishGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Parish group created/i);
  assert.equal(reads, 1);
});

test('Rosary parish group create list refuses an empty group kind', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: '',
            role: 'OWNER',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async listOpenGroups() {
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          hardware: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createParishGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary parish group create list keeps the group when the group kind is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            role: 'OWNER',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async listOpenGroups() {
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          hardware: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createParishGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Parish group created/i);
  assert.equal(reads, 1);
});

test('Rosary parish group create list refuses an empty role', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            role: '',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async listOpenGroups() {
        reads += 1;
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createParishGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary parish group create list keeps the group when the role is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async listOpenGroups() {
        reads += 1;
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createParishGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Parish group created/i);
  assert.equal(reads, 2);
});

test('Rosary parish group create list refuses a different role', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            role: 'MEMBER',
            status: 'ACTIVE',
            hardware: false
          }]
        };
      },
      async listOpenGroups() {
        reads += 1;
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          hardware: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createParishGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary parish group create list refuses an empty membership status', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            role: 'OWNER',
            membership_status: '',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async listOpenGroups() {
        reads += 1;
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createParishGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary parish group create list keeps the group when the membership status is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            role: 'OWNER',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async listOpenGroups() {
        reads += 1;
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createParishGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Parish group created/i);
  assert.equal(reads, 2);
});

test('Rosary parish group create list refuses a membership that is not active', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            role: 'OWNER',
            membership_status: 'LEFT',
            status: 'ACTIVE',
            hardware: false
          }]
        };
      },
      async listOpenGroups() {
        reads += 1;
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          hardware: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createParishGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary parish group create list refuses an empty membership id', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let opens = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: '',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async listOpenGroups() {
        opens += 1;
        return {items: []};
      },
      async getGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createParishGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(opens, 0);
});

test('Rosary parish group create list keeps the group when the membership id is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let opens = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async listOpenGroups() {
        opens += 1;
        return {items: []};
      },
      async getGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createParishGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Parish group created/i);
  assert.equal(opens, 1);
});

test('Rosary parish group create open list refuses an empty slug', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async listOpenGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: '',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createParishGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary parish group create open list keeps the group when the slug is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async listOpenGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createParishGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Parish group created/i);
  assert.equal(reads, 1);
});

test('Rosary parish group create open list refuses an empty membership id', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async listOpenGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: '',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            role: 'OWNER',
            membership_status: 'ACTIVE',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createParishGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary parish group create open list keeps the group when the membership id is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async listOpenGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            role: 'OWNER',
            membership_status: 'ACTIVE',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createParishGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Parish group created/i);
  assert.equal(reads, 1);
});

test('Rosary parish group create reload refuses an empty group id', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async listOpenGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            role: 'OWNER',
            membership_status: 'ACTIVE',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: '',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createParishGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 1);
});

test('Rosary parish group create reload keeps the group when the group id is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async listOpenGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            role: 'OWNER',
            membership_status: 'ACTIVE',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createParishGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Parish group created/i);
  assert.equal(reads, 1);
});

test('Rosary parish group create reload refuses an empty membership id', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async listOpenGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            role: 'OWNER',
            membership_status: 'ACTIVE',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: '',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createParishGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 1);
});

test('Rosary parish group create reload keeps the group when the membership id is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async listOpenGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            role: 'OWNER',
            membership_status: 'ACTIVE',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createParishGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Parish group created/i);
  assert.equal(reads, 1);
});

test('Rosary parish group create reload refuses an empty slug', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async listOpenGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            role: 'OWNER',
            membership_status: 'ACTIVE',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: '',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createParishGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 1);
});

test('Rosary parish group create reload keeps the group when the slug is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async listOpenGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            role: 'OWNER',
            membership_status: 'ACTIVE',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createParishGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Parish group created/i);
  assert.equal(reads, 1);
});

test('Rosary parish group create open list refuses a different slug', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {items: []};
      },
      async listOpenGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            public_slug: 'evening-other',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            status: 'ACTIVE',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          membership_status: 'ACTIVE',
          role: 'OWNER',
          hardware: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createParishGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary parish group create refuses an empty group name', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: '',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            role: 'OWNER',
            membership_status: 'ACTIVE',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async listOpenGroups() {
        return {items: []};
      },
      async getGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          hardware: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createParishGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary parish group create keeps the group when the group name is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            role: 'OWNER',
            membership_status: 'ACTIVE',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async listOpenGroups() {
        return {items: []};
      },
      async getGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          hardware: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createParishGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Parish group created/i);
  assert.equal(reads, 1);
});

test('Rosary parish group create open list refuses a different name', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {items: []};
      },
      async listOpenGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Morning circle parish',
            group_kind: 'PARISH',
            status: 'ACTIVE',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          membership_status: 'ACTIVE',
          role: 'OWNER',
          hardware: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createParishGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary parish group create open list refuses a different membership', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {items: []};
      },
      async listOpenGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-bbbbbbbb',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            status: 'ACTIVE',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          membership_status: 'ACTIVE',
          role: 'OWNER',
          hardware: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createParishGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary parish group create open list refuses a different kind', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {items: []};
      },
      async listOpenGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'ORGANIZATION',
            status: 'ACTIVE',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          membership_status: 'ACTIVE',
          role: 'OWNER',
          hardware: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createParishGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary parish group create open list refuses an empty role', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {items: []};
      },
      async listOpenGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            role: '',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createParishGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary parish group create open list keeps the group when the role is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {items: []};
      },
      async listOpenGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createParishGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Parish group created/i);
  assert.equal(reads, 1);
});

test('Rosary parish group create open list refuses a different role', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {items: []};
      },
      async listOpenGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            role: 'MEMBER',
            status: 'ACTIVE',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          role: 'OWNER',
          status: 'ACTIVE',
          membership_status: 'ACTIVE',
          hardware: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createParishGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary parish group create open list refuses an empty membership status', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {items: []};
      },
      async listOpenGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            role: 'OWNER',
            membership_status: '',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createParishGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary parish group create open list keeps the group when the membership status is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {items: []};
      },
      async listOpenGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            role: 'OWNER',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createParishGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Parish group created/i);
  assert.equal(reads, 1);
});

test('Rosary parish group create open list refuses a membership that is not active', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {items: []};
      },
      async listOpenGroups() {
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            role: 'OWNER',
            membership_status: 'LEFT',
            status: 'ACTIVE',
            hardware: false,
            live_email: false
          }]
        };
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          role: 'OWNER',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          hardware: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createParishGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary parish group reload refuses an empty membership status', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            role: 'OWNER',
            membership_status: 'ACTIVE',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async listOpenGroups() {
        reads += 1;
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          role: 'OWNER',
          membership_status: '',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createParishGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 3);
});

test('Rosary parish group reload keeps the group when the membership status is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            role: 'OWNER',
            membership_status: 'ACTIVE',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async listOpenGroups() {
        reads += 1;
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          role: 'OWNER',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createParishGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Parish group created/i);
  assert.equal(reads, 3);
});

test('Rosary parish group reload refuses an empty role', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            role: 'OWNER',
            membership_status: 'ACTIVE',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async listOpenGroups() {
        reads += 1;
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          role: '',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createParishGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 3);
});

test('Rosary parish group reload keeps the group when the role is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {
          items: [{
            group_id: 'rosary-grp-aaaaaaaa',
            membership_id: 'rosary-gm-aaaaaaaa',
            public_slug: 'evening-circle-parish',
            display_name: 'Evening circle parish',
            group_kind: 'PARISH',
            role: 'OWNER',
            membership_status: 'ACTIVE',
            status: 'ACTIVE',
            faith_scope: 'CATHOLIC',
            hardware: false
          }]
        };
      },
      async listOpenGroups() {
        reads += 1;
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          membership_status: 'ACTIVE',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const done = await shell.createParishGroup();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Parish group created/i);
  assert.equal(reads, 3);
});

test('Rosary parish group create reload refuses a different slug', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-circle-parish',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {items: []};
      },
      async listOpenGroups() {
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'evening-other',
          display_name: 'Evening circle parish',
          group_kind: 'PARISH',
          status: 'ACTIVE',
          membership_status: 'ACTIVE',
          role: 'OWNER',
          hardware: false
        };
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createParishGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 1);
});

test('Rosary group create reload refuses a different group', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {group_id: 'rosary-grp-aaaaaaaa', membership_id: 'rosary-gm-aaaaaaaa', group_kind: 'PRIVATE', status: 'ACTIVE', hardware: false, live_email: false};
      },
      async listGroups() {
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-grp-bbbbbbbb', membership_id: 'rosary-gm-aaaaaaaa', group_kind: 'PRIVATE', status: 'ACTIVE', membership_status: 'ACTIVE', role: 'OWNER', hardware: false};
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 1);
});

test('Rosary group create reload refuses a different membership', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {group_id: 'rosary-grp-aaaaaaaa', membership_id: 'rosary-gm-aaaaaaaa', group_kind: 'PRIVATE', status: 'ACTIVE', hardware: false, live_email: false};
      },
      async listGroups() {
        return {items: [{group_id: 'rosary-grp-aaaaaaaa', membership_id: 'rosary-gm-aaaaaaaa', group_kind: 'PRIVATE', status: 'ACTIVE', hardware: false}]};
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-grp-aaaaaaaa', membership_id: 'rosary-gm-bbbbbbbb', group_kind: 'PRIVATE', status: 'ACTIVE', membership_status: 'ACTIVE', role: 'OWNER', hardware: false};
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 1);
});

test('Rosary group create reload refuses a member role', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createGroup() {
        return {group_id: 'rosary-grp-aaaaaaaa', group_kind: 'PRIVATE', status: 'ACTIVE', hardware: false, live_email: false};
      },
      async listGroups() {
        return {items: [{group_id: 'rosary-grp-aaaaaaaa', group_kind: 'PRIVATE', status: 'ACTIVE', hardware: false}]};
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-grp-aaaaaaaa', group_kind: 'PRIVATE', status: 'ACTIVE', membership_status: 'ACTIVE', role: 'MEMBER', hardware: false};
      }
    }
  });
  shell.setGroupName('Evening circle');
  const created = shell.createGroup();
  assert.equal(shell.getView().phase, 'loading');
  const done = await created;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 1);
});

test('Rosary group leave refuses an empty group id', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let lists = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async leaveGroup() {
        return {
          group_id: '',
          membership_status: 'LEFT',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        lists += 1;
        return {items: []};
      },
      async getGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_status: 'LEFT',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  const left = shell.leaveGroup('rosary-grp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await left;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(lists, 0);
});

test('Rosary group leave keeps the group when the group id is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let lists = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async leaveGroup() {
        return {
          membership_status: 'LEFT',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        lists += 1;
        return {items: []};
      },
      async getGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_status: 'LEFT',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  const done = await shell.leaveGroup('rosary-grp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Left this prayer group/i);
  assert.equal(lists, 1);
});

test('Rosary group leave reload refuses an empty group id', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async leaveGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_status: 'LEFT',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: '',
          membership_status: 'LEFT',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  const left = shell.leaveGroup('rosary-grp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await left;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 1);
});

test('Rosary group leave reload keeps the group when the group id is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async leaveGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_status: 'LEFT',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {
          membership_status: 'LEFT',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  const done = await shell.leaveGroup('rosary-grp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Left this prayer group/i);
  assert.equal(reads, 1);
});

test('Rosary group leave reload refuses an empty membership id', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async leaveGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'local-circle',
          membership_status: 'LEFT',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: '',
          public_slug: 'local-circle',
          membership_status: 'LEFT',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  const left = shell.leaveGroup('rosary-grp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await left;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 1);
});

test('Rosary group leave reload keeps the group when the membership id is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async leaveGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'local-circle',
          membership_status: 'LEFT',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          public_slug: 'local-circle',
          membership_status: 'LEFT',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  const done = await shell.leaveGroup('rosary-grp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Left this prayer group/i);
  assert.equal(reads, 1);
});

test('Rosary group leave reload refuses an empty slug', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async leaveGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'local-circle',
          membership_status: 'LEFT',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: '',
          membership_status: 'LEFT',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  const left = shell.leaveGroup('rosary-grp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await left;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 1);
});

test('Rosary group leave reload keeps the group when the slug is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async leaveGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'local-circle',
          membership_status: 'LEFT',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          membership_status: 'LEFT',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  const done = await shell.leaveGroup('rosary-grp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Left this prayer group/i);
  assert.equal(reads, 1);
});

test('Rosary group leave reload refuses an empty display name', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async leaveGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'local-circle',
          display_name: 'Local circle',
          group_kind: 'PRIVATE',
          membership_status: 'LEFT',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'local-circle',
          display_name: '',
          group_kind: 'PRIVATE',
          membership_status: 'LEFT',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  const left = shell.leaveGroup('rosary-grp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await left;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 1);
});

test('Rosary group leave reload keeps the group when the display name is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async leaveGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'local-circle',
          display_name: 'Local circle',
          group_kind: 'PRIVATE',
          membership_status: 'LEFT',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'local-circle',
          group_kind: 'PRIVATE',
          membership_status: 'LEFT',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  const done = await shell.leaveGroup('rosary-grp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Left this prayer group/i);
  assert.equal(reads, 1);
});

test('Rosary group leave reload refuses an empty group kind', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async leaveGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'local-circle',
          display_name: 'Local circle',
          group_kind: 'PRIVATE',
          membership_status: 'LEFT',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'local-circle',
          display_name: 'Local circle',
          group_kind: '',
          membership_status: 'LEFT',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  const left = shell.leaveGroup('rosary-grp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await left;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 1);
});

test('Rosary group leave reload keeps the group when the group kind is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async leaveGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'local-circle',
          display_name: 'Local circle',
          group_kind: 'PRIVATE',
          membership_status: 'LEFT',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_id: 'rosary-gm-aaaaaaaa',
          public_slug: 'local-circle',
          display_name: 'Local circle',
          membership_status: 'LEFT',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  const done = await shell.leaveGroup('rosary-grp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Left this prayer group/i);
  assert.equal(reads, 1);
});

test('Rosary group leave refuses a different group', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async leaveGroup() {
        return {group_id: 'rosary-grp-bbbbbbbb', status: 'ACTIVE', membership_status: 'LEFT', hardware: false, live_email: false};
      },
      async listGroups() {
        reads += 1;
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-grp-aaaaaaaa', status: 'ACTIVE', membership_status: 'LEFT', hardware: false};
      }
    }
  });
  const left = shell.leaveGroup('rosary-grp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await left;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary group leave reload refuses a different kind', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async leaveGroup() {
        return {group_id: 'rosary-grp-aaaaaaaa', public_slug: 'local-circle', display_name: 'Local circle', group_kind: 'PRIVATE', status: 'ACTIVE', membership_status: 'LEFT', hardware: false, live_email: false, faith_scope: 'CATHOLIC'};
      },
      async listGroups() {
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-grp-aaaaaaaa', public_slug: 'local-circle', display_name: 'Local circle', group_kind: 'PARISH', status: 'ACTIVE', membership_status: 'LEFT', hardware: false, faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.leaveGroup('rosary-grp-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 1);
});

test('Rosary group leave reload allows an omitted kind', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async leaveGroup() {
        return {group_id: 'rosary-grp-aaaaaaaa', public_slug: 'local-circle', display_name: 'Local circle', group_kind: 'PRIVATE', status: 'ACTIVE', membership_status: 'LEFT', hardware: false, live_email: false, faith_scope: 'CATHOLIC'};
      },
      async listGroups() {
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-grp-aaaaaaaa', public_slug: 'local-circle', display_name: 'Local circle', status: 'ACTIVE', membership_status: 'LEFT', hardware: false, faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.leaveGroup('rosary-grp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Left this prayer group/i);
  assert.equal(reads, 1);
});

test('Rosary group leave reload refuses a different name', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async leaveGroup() {
        return {group_id: 'rosary-grp-aaaaaaaa', public_slug: 'local-circle', display_name: 'Local circle', status: 'ACTIVE', membership_status: 'LEFT', hardware: false, live_email: false, faith_scope: 'CATHOLIC'};
      },
      async listGroups() {
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-grp-aaaaaaaa', public_slug: 'local-circle', display_name: 'Other circle', status: 'ACTIVE', membership_status: 'LEFT', hardware: false, faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.leaveGroup('rosary-grp-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 1);
});

test('Rosary group leave reload allows an omitted name', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async leaveGroup() {
        return {group_id: 'rosary-grp-aaaaaaaa', public_slug: 'local-circle', display_name: 'Local circle', status: 'ACTIVE', membership_status: 'LEFT', hardware: false, live_email: false, faith_scope: 'CATHOLIC'};
      },
      async listGroups() {
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-grp-aaaaaaaa', public_slug: 'local-circle', status: 'ACTIVE', membership_status: 'LEFT', hardware: false, faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.leaveGroup('rosary-grp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Left this prayer group/i);
  assert.equal(reads, 1);
});

test('Rosary group leave reload refuses a different slug', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async leaveGroup() {
        return {group_id: 'rosary-grp-aaaaaaaa', public_slug: 'local-circle', status: 'ACTIVE', membership_status: 'LEFT', hardware: false, live_email: false, faith_scope: 'CATHOLIC'};
      },
      async listGroups() {
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-grp-aaaaaaaa', public_slug: 'other-circle', status: 'ACTIVE', membership_status: 'LEFT', hardware: false, faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.leaveGroup('rosary-grp-aaaaaaaa');
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 1);
});

test('Rosary group leave reload allows an omitted slug', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async leaveGroup() {
        return {group_id: 'rosary-grp-aaaaaaaa', public_slug: 'local-circle', status: 'ACTIVE', membership_status: 'LEFT', hardware: false, live_email: false, faith_scope: 'CATHOLIC'};
      },
      async listGroups() {
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-grp-aaaaaaaa', status: 'ACTIVE', membership_status: 'LEFT', hardware: false, faith_scope: 'CATHOLIC'};
      }
    }
  });
  const done = await shell.leaveGroup('rosary-grp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Left this prayer group/i);
  assert.equal(reads, 1);
});

test('Rosary group leave reload refuses a different group', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async leaveGroup() {
        return {group_id: 'rosary-grp-aaaaaaaa', status: 'ACTIVE', membership_status: 'LEFT', hardware: false, live_email: false};
      },
      async listGroups() {
        reads += 1;
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-grp-bbbbbbbb', status: 'ACTIVE', membership_status: 'LEFT', hardware: false};
      }
    }
  });
  const left = shell.leaveGroup('rosary-grp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await left;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 2);
});

test('Rosary group leave refuses an empty membership status', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async leaveGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_status: '',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_status: 'LEFT',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  const left = shell.leaveGroup('rosary-grp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await left;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary group leave keeps the group when the membership status is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async leaveGroup() {
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      },
      async listGroups() {
        reads += 1;
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {
          group_id: 'rosary-grp-aaaaaaaa',
          membership_status: 'LEFT',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          hardware: false,
          live_email: false
        };
      }
    }
  });
  const done = await shell.leaveGroup('rosary-grp-aaaaaaaa');
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Left this prayer group/i);
  assert.equal(reads, 2);
});

test('Rosary group leave refuses a membership that stays active', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async leaveGroup() {
        return {group_id: 'rosary-grp-aaaaaaaa', status: 'ACTIVE', membership_status: 'ACTIVE', hardware: false, live_email: false};
      },
      async listGroups() {
        reads += 1;
        return {items: []};
      },
      async getGroup() {
        reads += 1;
        return {group_id: 'rosary-grp-aaaaaaaa', status: 'ACTIVE', membership_status: 'LEFT', hardware: false};
      }
    }
  });
  const left = shell.leaveGroup('rosary-grp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  const done = await left;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware pairing/i);
  assert.equal(reads, 0);
});

test('Rosary group screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  const pending = deferred();
  const client = {
    async createAccount() { return {account_id: 'rosary-acc-aaaaaaaa', storefront_inferred: false, hardware: false, illuminated: false}; },
    async getGroup() { return pending.promise; }
  };
  const shell = createRosaryShell({session, client});
  await shell.signIn();
  const opened = shell.openGroup('rosary-grp-aaaaaaaa');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'group');
  pending.resolve({group_id: '', hardware: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /prayer group first/i);
});

test('Rosary memorials screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  const pending = deferred();
  const client = {
    async createAccount() { return {account_id: 'rosary-acc-aaaaaaaa', storefront_inferred: false, hardware: false, illuminated: false}; },
    async listMemorials() { return pending.promise; }
  };
  const shell = createRosaryShell({session, client});
  await shell.signIn();
  const opened = shell.openMemorials();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'memorials');
  pending.resolve({items: [], charged: false, live_email: false, hardware: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /memorial handoff is recorded/i);
});

test('Rosary admin screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  const pending = deferred();
  const client = {
    async createAccount() { return {account_id: 'rosary-acc-aaaaaaaa', storefront_inferred: false, hardware: false, illuminated: false}; },
    async getRosaryAdmin() { return pending.promise; }
  };
  const shell = createRosaryShell({session, client});
  await shell.signIn();
  const opened = shell.openRosaryAdmin();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'admin-rosary');
  pending.resolve({capabilities: [], content: [], audit: [], module_admin_grant: false, live_email: false, hardware: false});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /separate owner or module-administrator/i);
});

test('Rosary admin screen shows loading then error on module-admin grant', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  const pending = deferred();
  const client = {
    async createAccount() { return {account_id: 'rosary-acc-aaaaaaaa', storefront_inferred: false, hardware: false, illuminated: false}; },
    async getRosaryAdmin() { return pending.promise; }
  };
  const shell = createRosaryShell({session, client});
  await shell.signIn();
  const opened = shell.openRosaryAdmin();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'admin-rosary');
  pending.resolve({capabilities: [], content: [], audit: [], module_admin_grant: true, live_email: false, hardware: false});
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /module-administrator/i);
});

test('Rosary refuse admin grant shows loading then error', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  const pending = deferred();
  const client = {
    async createAccount() { return {account_id: 'rosary-acc-aaaaaaaa', storefront_inferred: false, hardware: false, illuminated: false}; },
    async refuseRosaryAdmin() {
      await pending.promise;
      throw new Error('Rosary admin requires a separate owner or module-administrator grant.');
    }
  };
  const shell = createRosaryShell({session, client});
  await shell.signIn();
  const opened = shell.refuseRosaryAdmin();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'admin-rosary');
  pending.resolve();
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /module-administrator/i);
});

test('Rosary settings screen refuses an empty reminder channel', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async getSettings() {
        reads += 1;
        return {
          account_id: 'account-aaaaaaaa',
          preferred_language: 'en',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false,
          hebrew_yiddish_approved: false,
          reminders: {channel: ''}
        };
      }
    }
  });
  const opened = shell.openSettings();
  assert.equal(shell.getView().phase, 'loading');
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary settings screen keeps the language when the reminder channel is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async getSettings() {
        reads += 1;
        return {
          account_id: 'account-aaaaaaaa',
          preferred_language: 'en',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false,
          hebrew_yiddish_approved: false,
          reminders: {preference_id: 'rosary-rem-aaaaaaaa'}
        };
      }
    }
  });
  const done = await shell.openSettings();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Reminder delivery stays off/i);
  assert.equal(reads, 1);
});

test('Rosary settings screen shows loading then empty', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  const pending = deferred();
  const client = {
    async createAccount() { return {account_id: 'rosary-acc-aaaaaaaa', storefront_inferred: false, hardware: false, illuminated: false}; },
    async getSettings() { return pending.promise; }
  };
  const shell = createRosaryShell({session, client});
  await shell.signIn();
  const opened = shell.openSettings();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'settings');
  pending.resolve({live_email: false, delivery_guaranteed: false, hardware: false, hebrew_yiddish_approved: false, reminders: {channel: 'NONE'}});
  const done = await opened;
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /language and reminder preferences/i);
});

test('Rosary settings save shows loading then empty', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  const pending = deferred();
  const client = {
    async createAccount() { return {account_id: 'rosary-acc-aaaaaaaa', storefront_inferred: false, hardware: false, illuminated: false}; },
    saveSettings() { return pending.promise; },
    async getSettings() {
      return {live_email: false, delivery_guaranteed: false, hardware: false, hebrew_yiddish_approved: false, reminders: {channel: 'NONE'}};
    }
  };
  const shell = createRosaryShell({session, client});
  await shell.signIn();
  const opened = shell.saveSettings();
  assert.equal(shell.getView().phase, 'loading');
  pending.resolve({live_email: false, delivery_guaranteed: false, hardware: false, hebrew_yiddish_approved: false, reminders: {channel: 'NONE'}});
  const done = await opened;
  assert.equal(done.route, 'settings');
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /language and reminder preferences/i);
});

test('Rosary settings save refuses a non-English member', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveSettings() {
        return {
          account_id: 'ros-account-aaaaaaaa',
          preferred_language: 'he',
          faith_scope: 'CATHOLIC',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false,
          hebrew_yiddish_approved: false,
          reminders: {channel: 'NONE', enabled: false}
        };
      },
      async getSettings() {
        reads += 1;
        return {
          account_id: 'ros-account-aaaaaaaa',
          preferred_language: 'en',
          reminders: {channel: 'NONE', enabled: false}
        };
      }
    }
  });
  const saved = shell.saveSettings();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 0);
});

test('Rosary settings save refuses an empty language', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveSettings() {
        return {
          account_id: 'ros-account-aaaaaaaa',
          preferred_language: '',
          faith_scope: 'CATHOLIC',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false,
          hebrew_yiddish_approved: false,
          reminders: {channel: 'NONE', enabled: false}
        };
      },
      async getSettings() {
        reads += 1;
        return {
          account_id: 'ros-account-aaaaaaaa',
          preferred_language: 'en',
          faith_scope: 'CATHOLIC',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false,
          hebrew_yiddish_approved: false,
          reminders: {channel: 'NONE', enabled: false}
        };
      }
    }
  });
  const saved = shell.saveSettings();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 0);
});

test('Rosary settings save keeps the language when it is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveSettings() {
        return {
          account_id: 'ros-account-aaaaaaaa',
          faith_scope: 'CATHOLIC',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false,
          hebrew_yiddish_approved: false,
          reminders: {channel: 'NONE', enabled: false}
        };
      },
      async getSettings() {
        reads += 1;
        return {
          account_id: 'ros-account-aaaaaaaa',
          preferred_language: 'en',
          faith_scope: 'CATHOLIC',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false,
          hebrew_yiddish_approved: false,
          reminders: {channel: 'NONE', enabled: false}
        };
      }
    }
  });
  const done = await shell.saveSettings();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Language en saved/i);
  assert.equal(reads, 1);
});

test('Rosary settings save refuses an empty faith scope', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveSettings() {
        return {
          account_id: 'ros-account-aaaaaaaa',
          preferred_language: 'en',
          faith_scope: '',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false,
          hebrew_yiddish_approved: false,
          reminders: {channel: 'NONE', enabled: false}
        };
      },
      async getSettings() {
        reads += 1;
        return {
          account_id: 'ros-account-aaaaaaaa',
          preferred_language: 'en',
          faith_scope: 'CATHOLIC',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false,
          hebrew_yiddish_approved: false,
          reminders: {channel: 'NONE', enabled: false}
        };
      }
    }
  });
  const saved = shell.saveSettings();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 0);
});

test('Rosary settings save keeps the faith scope when it is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveSettings() {
        return {
          account_id: 'ros-account-aaaaaaaa',
          preferred_language: 'en',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false,
          hebrew_yiddish_approved: false,
          reminders: {channel: 'NONE', enabled: false}
        };
      },
      async getSettings() {
        reads += 1;
        return {
          account_id: 'ros-account-aaaaaaaa',
          preferred_language: 'en',
          faith_scope: 'CATHOLIC',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false,
          hebrew_yiddish_approved: false,
          reminders: {channel: 'NONE', enabled: false}
        };
      }
    }
  });
  const done = await shell.saveSettings();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Language en saved/i);
  assert.equal(reads, 1);
});

test('Rosary settings reload refuses a different account', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveSettings() {
        return {
          account_id: 'ros-account-aaaaaaaa',
          preferred_language: 'en',
          faith_scope: 'CATHOLIC',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false,
          hebrew_yiddish_approved: false,
          reminders: {preference_id: 'ros-pref-aaaaaaaa', channel: 'NONE', enabled: false}
        };
      },
      async getSettings() {
        reads += 1;
        return {
          account_id: 'ros-account-other',
          preferred_language: 'en',
          faith_scope: 'CATHOLIC',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false,
          hebrew_yiddish_approved: false,
          reminders: {preference_id: 'ros-pref-other', channel: 'NONE', enabled: false}
        };
      }
    }
  });
  const saved = shell.saveSettings();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary settings reload refuses a dropped large-text choice', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveSettings() {
        return {
          account_id: 'ros-account-aaaaaaaa',
          preferred_language: 'en',
          faith_scope: 'CATHOLIC',
          large_text: true,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false,
          hebrew_yiddish_approved: false,
          reminders: {channel: 'NONE', enabled: false}
        };
      },
      async getSettings() {
        reads += 1;
        return {
          account_id: 'ros-account-aaaaaaaa',
          preferred_language: 'en',
          faith_scope: 'CATHOLIC',
          large_text: false,
          high_contrast: true,
          reduce_motion: true,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false,
          hebrew_yiddish_approved: false,
          reminders: {channel: 'NONE', enabled: false}
        };
      }
    }
  });
  const saved = shell.saveSettings();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary settings save refuses a live reminder on the reload', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  const shell = createRosaryShell({
    session,
    client: {
      async saveSettings() {
        return {
          account_id: 'ros-account-aaaaaaaa',
          preferred_language: 'en',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false,
          hebrew_yiddish_approved: false,
          reminders: {channel: 'NONE', enabled: false}
        };
      },
      async getSettings() {
        return {
          account_id: 'ros-account-aaaaaaaa',
          preferred_language: 'en',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false,
          hebrew_yiddish_approved: false,
          reminders: {channel: 'EMAIL', enabled: false}
        };
      }
    }
  });
  const saved = shell.saveSettings();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
});

test('Rosary settings save refuses skipping dual entry', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  const client = {
    async createAccount() { return {account_id: 'rosary-acc-aaaaaaaa', storefront_inferred: false, hardware: false, illuminated: false}; },
    async saveSettings() {
      return {
        live_email: false,
        delivery_guaranteed: false,
        hardware: false,
        hebrew_yiddish_approved: false,
        skip_selector: true,
        reminders: {channel: 'NONE'}
      };
    }
  };
  const shell = createRosaryShell({session, client});
  await shell.signIn();
  const done = await shell.saveSettings();
  assert.equal(done.phase, 'error');
  assert.match(done.error, /skipping dual entry/);
});

test('Rosary Catholic-only overlay and local session stub stay fail-closed', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  const client = {
    async createAccount() { return {account_id: 'rosary-acc-aaaaaaaa', storefront_inferred: false, hardware: false, illuminated: false}; }
  };
  const shell = createRosaryShell({session, client});
  await shell.signIn();
  const catholic = await shell.openCatholicOnly();
  assert.equal(catholic.route, 'native-catholic');
  assert.equal(catholic.phase, 'empty');
  assert.equal(catholic.nativeUx.catholic.faith_scope, 'CATHOLIC');
  assert.equal(catholic.nativeUx.catholic.jewish_root, false);
  const localSession = await shell.openLocalSession();
  assert.equal(localSession.route, 'native-session');
  assert.equal(localSession.phase, 'empty');
  assert.equal(localSession.nativeUx.session.stub, true);
  assert.equal(localSession.nativeUx.session.website_auth, false);
  const jewish = await shell.refuseJewishRoot();
  assert.equal(jewish.phase, 'error');
  assert.match(jewish.error, /Hebrew\/Jewish root/);
  const identity = await shell.refuseWebsiteIdentity();
  assert.equal(identity.phase, 'error');
  assert.match(identity.error, /website identity/);
  const signedOut = shell.signOut();
  assert.equal(signedOut.phase, 'empty');
  assert.equal(signedOut.session, null);
  assert.equal(signedOut.nativeUx.catholic.faith_scope, 'CATHOLIC');
  assert.equal(signedOut.nativeUx.session.identity_worker, false);
});

test('Rosary privacy, session timeout, and mixed catalog stay fail-closed', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  const client = {
    async createAccount() { return {account_id: 'rosary-acc-aaaaaaaa', storefront_inferred: false, hardware: false, illuminated: false}; }
  };
  const shell = createRosaryShell({session, client});
  await shell.signIn();
  const privacy = await shell.openPrivacyPreference();
  assert.equal(privacy.route, 'native-privacy');
  assert.equal(privacy.phase, 'empty');
  assert.equal(privacy.nativeUx.privacy.privacy_level, 'PRIVATE');
  const timeout = await shell.openSessionTimeout();
  assert.equal(timeout.phase, 'empty');
  assert.equal(timeout.nativeUx.timeout.identity_refresh, false);
  const catalog = await shell.openCatholicCatalog();
  assert.equal(catalog.nativeUx.catalog.faith_scope, 'CATHOLIC');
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

test('Rosary queued notices and keyboard focus stay fail-closed', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  const client = {
    async createAccount() { return {account_id: 'rosary-acc-aaaaaaaa', storefront_inferred: false, hardware: false, illuminated: false}; }
  };
  const shell = createRosaryShell({session, client});
  await shell.signIn();
  const notices = await shell.openQueuedNotice();
  assert.equal(notices.phase, 'empty');
  assert.equal(notices.nativeUx.notices.live_push_sent, false);
  const keyboard = await shell.openKeyboardFocus();
  assert.equal(keyboard.nativeUx.keyboard.keyboard_focus, true);
  const push = await shell.refuseLivePush();
  assert.equal(push.phase, 'error');
  assert.match(push.error, /live push/);
  const capture = await shell.refuseLiveKeyboardCapture();
  assert.equal(capture.phase, 'error');
  assert.match(capture.error, /live keyboard capture/);
});

test('Rosary capture consent, photo bytes, and vault bytes stay fail-closed', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  const client = {
    async createAccount() { return {account_id: 'rosary-acc-aaaaaaaa', storefront_inferred: false, hardware: false, illuminated: false}; }
  };
  const shell = createRosaryShell({session, client});
  await shell.signIn();
  const consent = await shell.openCaptureConsent();
  assert.equal(consent.phase, 'empty');
  assert.equal(consent.nativeUx.capture.consent_local, true);
  const photo = await shell.openPhotoBytes();
  assert.equal(photo.nativeUx.photo.camera_roll_upload, false);
  const vault = await shell.openVaultBytes();
  assert.equal(vault.nativeUx.vault.object_key_exposed, false);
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

test('Rosary location, contacts, and clipboard stay fail-closed', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  const client = {
    async createAccount() { return {account_id: 'rosary-acc-aaaaaaaa', storefront_inferred: false, hardware: false, illuminated: false}; }
  };
  const shell = createRosaryShell({session, client});
  await shell.signIn();
  const location = await shell.openLocation();
  assert.equal(location.phase, 'empty');
  assert.equal(location.nativeUx.location.precise_location, false);
  const contacts = await shell.openContacts();
  assert.equal(contacts.nativeUx.contacts.address_book, false);
  const clipboard = await shell.openClipboard();
  assert.equal(clipboard.nativeUx.clipboard.clipboard_write, false);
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

test('Rosary biometric, advertising ID, and background fetch stay fail-closed', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  const client = {
    async createAccount() { return {account_id: 'rosary-acc-aaaaaaaa', storefront_inferred: false, hardware: false, illuminated: false}; }
  };
  const shell = createRosaryShell({session, client});
  await shell.signIn();
  const biometric = await shell.openBiometric();
  assert.equal(biometric.phase, 'empty');
  assert.equal(biometric.nativeUx.biometric.live_identity_check, false);
  const advertising = await shell.openAdvertisingId();
  assert.equal(advertising.nativeUx.advertising.tracking, false);
  const background = await shell.openBackgroundFetch();
  assert.equal(background.nativeUx.background.live_push_sent, false);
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

test('Rosary calendar, SMS, and sensors stay fail-closed', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  const client = {
    async createAccount() { return {account_id: 'rosary-acc-aaaaaaaa', storefront_inferred: false, hardware: false, illuminated: false}; }
  };
  const shell = createRosaryShell({session, client});
  await shell.signIn();
  const calendar = await shell.openCalendar();
  assert.equal(calendar.phase, 'empty');
  assert.equal(calendar.nativeUx.calendar.live_sync, false);
  const sms = await shell.openSms();
  assert.equal(sms.nativeUx.sms.sms, false);
  const sensors = await shell.openSensors();
  assert.equal(sensors.nativeUx.sensors.motion, false);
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

test('Rosary NFC, Bluetooth, and nearby devices stay fail-closed', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  const client = {
    async createAccount() { return {account_id: 'rosary-acc-aaaaaaaa', storefront_inferred: false, hardware: false, illuminated: false}; }
  };
  const shell = createRosaryShell({session, client});
  await shell.signIn();
  const nfc = await shell.openNfc();
  assert.equal(nfc.phase, 'empty');
  assert.equal(nfc.nativeUx.nfc.tag_read, false);
  const bluetooth = await shell.openBluetooth();
  assert.equal(bluetooth.nativeUx.bluetooth.scan, false);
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

test('Rosary screen capture, USB, and Wi-Fi Direct stay fail-closed', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  const client = {
    async createAccount() { return {account_id: 'rosary-acc-aaaaaaaa', storefront_inferred: false, hardware: false, illuminated: false}; }
  };
  const shell = createRosaryShell({session, client});
  await shell.signIn();
  const screen = await shell.openScreenCapture();
  assert.equal(screen.phase, 'empty');
  assert.equal(screen.nativeUx.screen.live_stream, false);
  const usb = await shell.openUsb();
  assert.equal(usb.nativeUx.usb.usb, false);
  const wifi = await shell.openWifi();
  assert.equal(wifi.nativeUx.wifi.local_radio, false);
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

test('Rosary bilingual grant and live WCAG stay refused', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  const client = {
    async createAccount() { return {account_id: 'rosary-acc-aaaaaaaa', storefront_inferred: false, hardware: false, illuminated: false}; }
  };
  const shell = createRosaryShell({session, client});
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

test('Rosary artisan overlay shows loading then empty', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  const pending = deferred();
  const client = {
    async createAccount() { return {account_id: 'rosary-acc-aaaaaaaa', storefront_inferred: false, hardware: false, illuminated: false}; },
    async inspectArtisanSelling() { return pending.promise; }
  };
  const shell = createRosaryShell({session, client});
  await shell.signIn();
  const opened = shell.openArtisanSelling();
  assert.equal(shell.getView().phase, 'loading');
  pending.resolve({items: [], classification: 'INDEPENDENT', employment_mixed: false, classification_changed: false, live_payment_executed: false});
  const done = await opened;
  assert.equal(done.route, 'artisan-selling');
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /Independent artisan selling is not on this native app/);
});

test('Rosary cart overlay shows loading then empty', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  const pending = deferred();
  const client = {
    async createAccount() { return {account_id: 'rosary-acc-aaaaaaaa', storefront_inferred: false, hardware: false, illuminated: false}; },
    async inspectCartControls() { return pending.promise; }
  };
  const shell = createRosaryShell({session, client});
  await shell.signIn();
  const opened = shell.openCartControls();
  assert.equal(shell.getView().phase, 'loading');
  pending.resolve({items: [], merge_performed: false, hebrew_goods_invented: false, live_payment_executed: false, reserved_units: 0});
  const done = await opened;
  assert.equal(done.route, 'cart-controls');
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /Catholic cart and stock controls stay on the website Worker/);
});

test('Rosary devices screen shows loading then error on hardware claim', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  const pending = deferred();
  const client = {
    async createAccount() { return {account_id: 'rosary-acc-aaaaaaaa', storefront_inferred: false, hardware: false, illuminated: false}; },
    async listDevices() { return pending.promise; }
  };
  const shell = createRosaryShell({session, client});
  await shell.signIn();
  const opened = shell.openDevices();
  assert.equal(shell.getView().phase, 'loading');
  pending.resolve({items: [], hardware: true, lighting: true, illuminated: true});
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
});

test('Rosary account create refuses a later content version', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createAccount() {
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          display_name: 'Maria',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          content_version: 2,
          storefront_inferred: false,
          hardware: false,
          illuminated: false
        };
      },
      async getAccount() {
        reads += 1;
        return {account_id: 'rosary-acc-aaaaaaaa', display_name: 'Maria', status: 'ACTIVE', content_version: 1, hardware: false};
      }
    }
  });
  shell.setDisplayName('Maria');
  const signed = shell.signIn();
  assert.equal(shell.getView().phase, 'loading');
  const done = await signed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 0);
});

test('Rosary account reload refuses an empty account id', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createAccount() {
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          display_name: 'Maria',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          content_version: 1,
          storefront_inferred: false,
          hardware: false,
          illuminated: false,
          live_email: false
        };
      },
      async getAccount() {
        reads += 1;
        return {
          account_id: '',
          display_name: 'Maria',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          content_version: 1,
          storefront_inferred: false,
          hardware: false,
          illuminated: false,
          live_email: false
        };
      }
    }
  });
  shell.setDisplayName('Maria');
  const signed = shell.signIn();
  assert.equal(shell.getView().phase, 'loading');
  const done = await signed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 1);
});

test('Rosary account reload keeps the account when the account id is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createAccount() {
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          display_name: 'Maria',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          content_version: 1,
          storefront_inferred: false,
          hardware: false,
          illuminated: false,
          live_email: false
        };
      },
      async getAccount() {
        reads += 1;
        return {
          display_name: 'Maria',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          content_version: 1,
          storefront_inferred: false,
          hardware: false,
          illuminated: false,
          live_email: false
        };
      }
    }
  });
  shell.setDisplayName('Maria');
  const done = await shell.signIn();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Member prayer account/i);
  assert.equal(reads, 1);
});

test('Rosary account reload refuses an empty account subject', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createAccount() {
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          account_subject: 'member-aaaaaaaa',
          display_name: 'Maria',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          content_version: 1,
          storefront_inferred: false,
          hardware: false,
          illuminated: false,
          live_email: false
        };
      },
      async getAccount() {
        reads += 1;
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          account_subject: '',
          display_name: 'Maria',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          content_version: 1,
          storefront_inferred: false,
          hardware: false,
          illuminated: false,
          live_email: false
        };
      }
    }
  });
  shell.setDisplayName('Maria');
  const signed = shell.signIn();
  assert.equal(shell.getView().phase, 'loading');
  const done = await signed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 1);
});

test('Rosary account reload refuses a different account', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createAccount() {
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          display_name: 'Maria',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          content_version: 1,
          storefront_inferred: false,
          hardware: false,
          illuminated: false
        };
      },
      async getAccount() {
        reads += 1;
        return {
          account_id: 'rosary-acc-other',
          display_name: 'Maria',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          content_version: 1,
          storefront_inferred: false,
          hardware: false,
          illuminated: false
        };
      }
    }
  });
  shell.setDisplayName('Maria');
  const signed = shell.signIn();
  assert.equal(shell.getView().phase, 'loading');
  const done = await signed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 1);
});

test('Rosary account reload refuses a different account subject', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createAccount() {
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          account_subject: 'member-aaaaaaaa',
          display_name: 'Maria',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          content_version: 1,
          storefront_inferred: false,
          hardware: false,
          illuminated: false
        };
      },
      async getAccount() {
        reads += 1;
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          account_subject: 'member-bbbbbbbb',
          display_name: 'Maria',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          content_version: 1,
          storefront_inferred: false,
          hardware: false,
          illuminated: false
        };
      }
    }
  });
  shell.setDisplayName('Maria');
  const signed = shell.signIn();
  assert.equal(shell.getView().phase, 'loading');
  const done = await signed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 1);
});

test('Rosary account reload keeps the account when the account subject is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  const shell = createRosaryShell({
    session,
    client: {
      async createAccount() {
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          account_subject: 'member-aaaaaaaa',
          display_name: 'Maria',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          content_version: 1,
          storefront_inferred: false,
          hardware: false,
          illuminated: false
        };
      },
      async getAccount() {
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          display_name: 'Maria',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          content_version: 1,
          storefront_inferred: false,
          hardware: false,
          illuminated: false
        };
      }
    }
  });
  shell.setDisplayName('Maria');
  const done = await shell.signIn();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Member prayer account is local/i);
});

test('Rosary account reload refuses a later content version', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createAccount() {
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          display_name: 'Maria',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          content_version: 1,
          storefront_inferred: false,
          hardware: false,
          illuminated: false
        };
      },
      async getAccount() {
        reads += 1;
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          display_name: 'Maria',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          content_version: 3,
          storefront_inferred: false,
          hardware: false,
          illuminated: false
        };
      }
    }
  });
  shell.setDisplayName('Maria');
  const signed = shell.signIn();
  assert.equal(shell.getView().phase, 'loading');
  const done = await signed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 1);
});

test('Rosary account create refuses a different display name', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createAccount() {
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          display_name: 'Someone else',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          storefront_inferred: false,
          hardware: false,
          illuminated: false
        };
      },
      async getAccount() {
        reads += 1;
        return {account_id: 'rosary-acc-aaaaaaaa', display_name: 'Maria', status: 'ACTIVE', faith_scope: 'CATHOLIC', preferred_language: 'en', hardware: false};
      }
    }
  });
  shell.setDisplayName('Maria');
  const signed = shell.signIn();
  assert.equal(shell.getView().phase, 'loading');
  const done = await signed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 0);
});

test('Rosary account reload refuses a different display name', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createAccount() {
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          display_name: 'Maria',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          storefront_inferred: false,
          hardware: false,
          illuminated: false
        };
      },
      async getAccount() {
        reads += 1;
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          display_name: 'Someone else',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          storefront_inferred: false,
          hardware: false,
          illuminated: false
        };
      }
    }
  });
  shell.setDisplayName('Maria');
  const signed = shell.signIn();
  assert.equal(shell.getView().phase, 'loading');
  const done = await signed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 1);
});

test('Rosary account create refuses a suspended member', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createAccount() {
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'SUSPENDED',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          storefront_inferred: false,
          hardware: false,
          illuminated: false
        };
      },
      async getAccount() {
        reads += 1;
        return {account_id: 'rosary-acc-aaaaaaaa', status: 'ACTIVE', faith_scope: 'CATHOLIC', preferred_language: 'en', hardware: false};
      }
    }
  });
  const signed = shell.signIn();
  assert.equal(shell.getView().phase, 'loading');
  const done = await signed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 0);
});

test('Rosary account reload refuses a non-Catholic scope', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createAccount() {
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          faith_scope: 'CATHOLIC',
          preferred_language: 'en',
          storefront_inferred: false,
          hardware: false,
          illuminated: false
        };
      },
      async getAccount() {
        reads += 1;
        return {
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          faith_scope: 'OTHER',
          preferred_language: 'en',
          storefront_inferred: false,
          hardware: false,
          illuminated: false
        };
      }
    }
  });
  const signed = shell.signIn();
  assert.equal(shell.getView().phase, 'loading');
  const done = await signed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 1);
});

test('Rosary account reload shows loading then error on a hardware claim', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  const pending = deferred();
  const client = {
    async createAccount() {
      return {storefront_inferred: false, hardware: false, illuminated: false};
    },
    async me() {
      return {account_id: 'rosary-acc-aaaaaaaa', storefront_inferred: false, hardware: false, illuminated: false};
    },
    async getAccount() { return pending.promise; }
  };
  const shell = createRosaryShell({session, client});
  shell.setDisplayName('Maria');
  const signed = await shell.signIn();
  assert.equal(signed.route, 'home');
  const opened = shell.refreshAccount();
  assert.equal(shell.getView().phase, 'loading');
  pending.resolve({account_id: 'rosary-acc-aaaaaaaa', storefront_inferred: false, hardware: true, illuminated: false});
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
});

test('Rosary reminders screen shows loading then error on live email', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  const pending = deferred();
  const client = {
    async createAccount() { return {account_id: 'rosary-acc-aaaaaaaa', storefront_inferred: false, hardware: false, illuminated: false}; },
    async getReminders() { return pending.promise; }
  };
  const shell = createRosaryShell({session, client});
  await shell.signIn();
  const opened = shell.openReminders();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'reminders');
  pending.resolve({preference_id: 'rosary-rem-aaaaaaaa', channel: 'EMAIL', enabled: true, live_email: true, delivery_guaranteed: false});
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
});

test('Rosary prayer start refuses a missing offline checkpoint', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: false,
          content_version: 1
        };
      },
      async getPrayer() {
        reads += 1;
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, hardware: false, offline_checkpoint: true, content_version: 1};
      }
    }
  });
  const started = shell.startPray();
  assert.equal(shell.getView().phase, 'loading');
  const done = await started;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 0);
});

test('Rosary prayer start reload refuses a later content version', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1
        };
      },
      async getPrayer() {
        reads += 1;
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 2
        };
      }
    }
  });
  const started = shell.startPray();
  assert.equal(shell.getView().phase, 'loading');
  const done = await started;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 1);
});

test('Rosary prayer start refuses an empty status', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          status: '',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          offline_checkpoint: true,
          content_version: 1,
          illuminated: false,
          hardware: false,
          live_email: false
        };
      },
      async getPrayer() {
        reads += 1;
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          offline_checkpoint: true,
          content_version: 1,
          illuminated: false,
          hardware: false,
          live_email: false
        };
      }
    }
  });
  const started = shell.startPray();
  assert.equal(shell.getView().phase, 'loading');
  const done = await started;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 0);
});

test('Rosary prayer start keeps the session when the status is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          offline_checkpoint: true,
          content_version: 1,
          illuminated: false,
          hardware: false,
          live_email: false
        };
      },
      async getPrayer() {
        reads += 1;
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          offline_checkpoint: true,
          content_version: 1,
          illuminated: false,
          hardware: false,
          live_email: false
        };
      }
    }
  });
  const done = await shell.startPray();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Joyful/i);
  assert.equal(reads, 1);
});

test('Rosary prayer start refuses an empty mystery', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: '',
          bead_index: 0,
          offline_checkpoint: true,
          content_version: 1,
          illuminated: false,
          hardware: false,
          live_email: false
        };
      },
      async getPrayer() {
        reads += 1;
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          offline_checkpoint: true,
          content_version: 1,
          illuminated: false,
          hardware: false,
          live_email: false
        };
      }
    }
  });
  const started = shell.startPray();
  assert.equal(shell.getView().phase, 'loading');
  const done = await started;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 0);
});

test('Rosary prayer start keeps the session when the mystery is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          status: 'ACTIVE',
          bead_index: 0,
          offline_checkpoint: true,
          content_version: 1,
          illuminated: false,
          hardware: false,
          live_email: false
        };
      },
      async getPrayer() {
        reads += 1;
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          offline_checkpoint: true,
          content_version: 1,
          illuminated: false,
          hardware: false,
          live_email: false
        };
      }
    }
  });
  const done = await shell.startPray();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Joyful/i);
  assert.equal(reads, 1);
});

test('Rosary prayer start refuses a session that is already completed', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          status: 'COMPLETED',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false
        };
      },
      async getPrayer() {
        reads += 1;
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, hardware: false};
      }
    }
  });
  const started = shell.startPray();
  assert.equal(shell.getView().phase, 'loading');
  const done = await started;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 0);
});

test('Rosary prayer start reload refuses an empty session id', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          live_email: false,
          offline_checkpoint: true,
          content_version: 1
        };
      },
      async getPrayer() {
        reads += 1;
        return {
          session_id: '',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          live_email: false,
          offline_checkpoint: true,
          content_version: 1
        };
      }
    }
  });
  const started = shell.startPray();
  assert.equal(shell.getView().phase, 'loading');
  const done = await started;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 1);
});

test('Rosary prayer start reload keeps the session when the session id is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          live_email: false,
          offline_checkpoint: true,
          content_version: 1
        };
      },
      async getPrayer() {
        reads += 1;
        return {
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          live_email: false,
          offline_checkpoint: true,
          content_version: 1
        };
      }
    }
  });
  const done = await shell.startPray();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Joyful/i);
  assert.equal(reads, 1);
});

test('Rosary prayer start reload refuses an empty account id', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          live_email: false,
          offline_checkpoint: true,
          content_version: 1
        };
      },
      async getPrayer() {
        reads += 1;
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: '',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          live_email: false,
          offline_checkpoint: true,
          content_version: 1
        };
      }
    }
  });
  const started = shell.startPray();
  assert.equal(shell.getView().phase, 'loading');
  const done = await started;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 1);
});

test('Rosary prayer start reload refuses a different account', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1
        };
      },
      async getPrayer() {
        reads += 1;
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-bbbbbbbb',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1
        };
      }
    }
  });
  const done = await shell.startPray();
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 1);
});

test('Rosary prayer start reload allows an omitted account', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1
        };
      },
      async getPrayer() {
        reads += 1;
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1
        };
      }
    }
  });
  const done = await shell.startPray();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /No hardware/i);
  assert.equal(reads, 1);
});

test('Rosary prayer start reload refuses a different created time', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1,
          created_at: 1700000000
        };
      },
      async getPrayer() {
        reads += 1;
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1,
          created_at: 1700000001
        };
      }
    }
  });
  const done = await shell.startPray();
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 1);
});

test('Rosary prayer start reload refuses a zero created time', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1,
          created_at: 0
        };
      },
      async getPrayer() {
        reads += 1;
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1,
          created_at: 1
        };
      }
    }
  });
  const done = await shell.startPray();
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 1);
});

test('Rosary prayer start reload keeps the session when the created time is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1
        };
      },
      async getPrayer() {
        reads += 1;
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1,
          created_at: 1700000000
        };
      }
    }
  });
  const done = await shell.startPray();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /No hardware/i);
  assert.equal(reads, 1);
});

test('Rosary prayer start reload refuses a different privacy scope', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1,
          created_at: 1700000000,
          privacy_scope: 'PRIVATE'
        };
      },
      async getPrayer() {
        reads += 1;
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1,
          created_at: 1700000000,
          privacy_scope: 'PUBLIC'
        };
      }
    }
  });
  const done = await shell.startPray();
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 1);
});

test('Rosary prayer start reload refuses an empty privacy scope', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1,
          created_at: 1700000000,
          privacy_scope: ''
        };
      },
      async getPrayer() {
        reads += 1;
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1,
          created_at: 1700000000,
          privacy_scope: 'PRIVATE'
        };
      }
    }
  });
  const done = await shell.startPray();
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 1);
});

test('Rosary prayer start reload keeps the session when the privacy scope is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1,
          created_at: 1700000000
        };
      },
      async getPrayer() {
        reads += 1;
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1,
          created_at: 1700000000,
          privacy_scope: 'PRIVATE'
        };
      }
    }
  });
  const done = await shell.startPray();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /No hardware/i);
  assert.equal(reads, 1);
});

test('Rosary prayer start reload refuses a different faith scope', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1,
          created_at: 1700000000,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC'
        };
      },
      async getPrayer() {
        reads += 1;
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1,
          created_at: 1700000000,
          privacy_scope: 'PRIVATE',
          faith_scope: 'ORTHODOX'
        };
      }
    }
  });
  const done = await shell.startPray();
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 1);
});

test('Rosary prayer start reload refuses an empty faith scope', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1,
          created_at: 1700000000,
          privacy_scope: 'PRIVATE',
          faith_scope: ''
        };
      },
      async getPrayer() {
        reads += 1;
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1,
          created_at: 1700000000,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC'
        };
      }
    }
  });
  const done = await shell.startPray();
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 1);
});

test('Rosary prayer start reload keeps the session when the faith scope is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1,
          created_at: 1700000000,
          privacy_scope: 'PRIVATE'
        };
      },
      async getPrayer() {
        reads += 1;
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1,
          created_at: 1700000000,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC'
        };
      }
    }
  });
  const done = await shell.startPray();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /No hardware/i);
  assert.equal(reads, 1);
});

test('Rosary prayer start reload refuses a different hardware control flag', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1,
          created_at: 1700000000,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          hardware_control: false
        };
      },
      async getPrayer() {
        reads += 1;
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1,
          created_at: 1700000000,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          hardware_control: true
        };
      }
    }
  });
  const done = await shell.startPray();
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 1);
});

test('Rosary prayer start reload keeps the session when the hardware control flag is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1,
          created_at: 1700000000,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC'
        };
      },
      async getPrayer() {
        reads += 1;
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1,
          created_at: 1700000000,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          hardware_control: false
        };
      }
    }
  });
  const done = await shell.startPray();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /No hardware/i);
  assert.equal(reads, 1);
});

test('Rosary prayer start reload refuses a different notification delivery flag', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1,
          created_at: 1700000000,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          hardware_control: false,
          notification_delivery: false
        };
      },
      async getPrayer() {
        reads += 1;
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1,
          created_at: 1700000000,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          hardware_control: false,
          notification_delivery: true
        };
      }
    }
  });
  const done = await shell.startPray();
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 1);
});

test('Rosary prayer start reload keeps the session when the notification delivery flag is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1,
          created_at: 1700000000,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          hardware_control: false
        };
      },
      async getPrayer() {
        reads += 1;
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1,
          created_at: 1700000000,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          hardware_control: false,
          notification_delivery: false
        };
      }
    }
  });
  const done = await shell.startPray();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /No hardware/i);
  assert.equal(reads, 1);
});

test('Rosary prayer start reload refuses a different shared flag', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1,
          created_at: 1700000000,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          hardware_control: false,
          notification_delivery: false,
          shared: false
        };
      },
      async getPrayer() {
        reads += 1;
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1,
          created_at: 1700000000,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          hardware_control: false,
          notification_delivery: false,
          shared: true
        };
      }
    }
  });
  const done = await shell.startPray();
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 1);
});

test('Rosary prayer start reload keeps the session when the shared flag is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1,
          created_at: 1700000000,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          hardware_control: false,
          notification_delivery: false
        };
      },
      async getPrayer() {
        reads += 1;
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1,
          created_at: 1700000000,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          hardware_control: false,
          notification_delivery: false,
          shared: false
        };
      }
    }
  });
  const done = await shell.startPray();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /No hardware/i);
  assert.equal(reads, 1);
});

test('Rosary prayer start reload refuses a different group session flag', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1,
          created_at: 1700000000,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          hardware_control: false,
          notification_delivery: false,
          shared: false,
          group_session: false
        };
      },
      async getPrayer() {
        reads += 1;
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1,
          created_at: 1700000000,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          hardware_control: false,
          notification_delivery: false,
          shared: false,
          group_session: true
        };
      }
    }
  });
  const done = await shell.startPray();
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 1);
});

test('Rosary prayer start reload keeps the session when the group session flag is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1,
          created_at: 1700000000,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          hardware_control: false,
          notification_delivery: false,
          shared: false
        };
      },
      async getPrayer() {
        reads += 1;
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1,
          created_at: 1700000000,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          hardware_control: false,
          notification_delivery: false,
          shared: false,
          group_session: false
        };
      }
    }
  });
  const done = await shell.startPray();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /No hardware/i);
  assert.equal(reads, 1);
});

test('Rosary prayer start reload refuses a different donation flag', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1,
          created_at: 1700000000,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          hardware_control: false,
          notification_delivery: false,
          shared: false,
          group_session: false,
          donation: false
        };
      },
      async getPrayer() {
        reads += 1;
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1,
          created_at: 1700000000,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          hardware_control: false,
          notification_delivery: false,
          shared: false,
          group_session: false,
          donation: true
        };
      }
    }
  });
  const done = await shell.startPray();
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 1);
});

test('Rosary prayer start reload keeps the session when the donation flag is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1,
          created_at: 1700000000,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          hardware_control: false,
          notification_delivery: false,
          shared: false,
          group_session: false
        };
      },
      async getPrayer() {
        reads += 1;
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1,
          created_at: 1700000000,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          hardware_control: false,
          notification_delivery: false,
          shared: false,
          group_session: false,
          donation: false
        };
      }
    }
  });
  const done = await shell.startPray();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /No hardware/i);
  assert.equal(reads, 1);
});

test('Rosary prayer start reload refuses a different clergy action flag', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1,
          created_at: 1700000000,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          hardware_control: false,
          notification_delivery: false,
          shared: false,
          group_session: false,
          donation: false,
          clergy_action: false
        };
      },
      async getPrayer() {
        reads += 1;
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1,
          created_at: 1700000000,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          hardware_control: false,
          notification_delivery: false,
          shared: false,
          group_session: false,
          donation: false,
          clergy_action: true
        };
      }
    }
  });
  const done = await shell.startPray();
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 1);
});

test('Rosary prayer start reload keeps the session when the clergy action flag is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1,
          created_at: 1700000000,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          hardware_control: false,
          notification_delivery: false,
          shared: false,
          group_session: false,
          donation: false
        };
      },
      async getPrayer() {
        reads += 1;
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1,
          created_at: 1700000000,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          hardware_control: false,
          notification_delivery: false,
          shared: false,
          group_session: false,
          donation: false,
          clergy_action: false
        };
      }
    }
  });
  const done = await shell.startPray();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /No hardware/i);
  assert.equal(reads, 1);
});

test('Rosary prayer start reload refuses a different remote progress flag', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1,
          created_at: 1700000000,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          hardware_control: false,
          notification_delivery: false,
          shared: false,
          group_session: false,
          donation: false,
          clergy_action: false,
          remote_progress_writes: false
        };
      },
      async getPrayer() {
        reads += 1;
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1,
          created_at: 1700000000,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          hardware_control: false,
          notification_delivery: false,
          shared: false,
          group_session: false,
          donation: false,
          clergy_action: false,
          remote_progress_writes: true
        };
      }
    }
  });
  const done = await shell.startPray();
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 1);
});

test('Rosary prayer start reload keeps the session when the remote progress flag is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1,
          created_at: 1700000000,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          hardware_control: false,
          notification_delivery: false,
          shared: false,
          group_session: false,
          donation: false,
          clergy_action: false
        };
      },
      async getPrayer() {
        reads += 1;
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          account_id: 'rosary-acc-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false,
          offline_checkpoint: true,
          content_version: 1,
          created_at: 1700000000,
          privacy_scope: 'PRIVATE',
          faith_scope: 'CATHOLIC',
          hardware_control: false,
          notification_delivery: false,
          shared: false,
          group_session: false,
          donation: false,
          clergy_action: false,
          remote_progress_writes: false
        };
      }
    }
  });
  const done = await shell.startPray();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /No hardware/i);
  assert.equal(reads, 1);
});

test('Rosary prayer start reload refuses a different mystery', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'JOYFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false
        };
      },
      async getPrayer() {
        reads += 1;
        return {
          session_id: 'rosary-pry-aaaaaaaa',
          status: 'ACTIVE',
          mystery_set: 'SORROWFUL',
          bead_index: 0,
          illuminated: false,
          hardware: false
        };
      }
    }
  });
  const started = shell.startPray();
  assert.equal(shell.getView().phase, 'loading');
  const done = await started;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 1);
});

test('Rosary prayer start shows loading then error on hardware claim', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  const pending = deferred();
  const client = {
    async createAccount() { return {account_id: 'rosary-acc-aaaaaaaa', storefront_inferred: false, hardware: false, illuminated: false}; },
    async startPrayer() { return pending.promise; }
  };
  const shell = createRosaryShell({session, client});
  await shell.signIn();
  const opened = shell.startPray();
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'pray');
  pending.resolve({session_id: 'rosary-pry-aaaaaaaa', illuminated: true, hardware: true});
  const done = await opened;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
});

test('Rosary offline reconcile refuses a moved bead', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1};
      },
      async getPrayer() {
        reads += 1;
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1};
      },
      async reconcilePrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', hardware: false, illuminated: false, live_email: false, offline_checkpoint: true, reconciled_offline: true, content_version: 1, bead_index: 3, mystery_set: 'JOYFUL'};
      }
    }
  });
  await shell.startPray();
  assert.equal(reads, 1);
  const reconciled = shell.reconcileOffline();
  const done = await reconciled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 1);
});

test('Rosary offline reconcile reload refuses a changed mystery', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1};
      },
      async getPrayer() {
        reads += 1;
        return reads === 1
          ? {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1}
          : {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'SORROWFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, reconciled_offline: true, content_version: 1};
      },
      async reconcilePrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', hardware: false, illuminated: false, live_email: false, offline_checkpoint: true, reconciled_offline: true, content_version: 1, bead_index: 0, mystery_set: 'JOYFUL'};
      }
    }
  });
  await shell.startPray();
  assert.equal(reads, 1);
  const reconciled = shell.reconcileOffline();
  const done = await reconciled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 2);
});

test('Rosary offline reconcile refuses a changed content version', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1};
      },
      async getPrayer() {
        reads += 1;
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1};
      },
      async reconcilePrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', hardware: false, illuminated: false, live_email: false, offline_checkpoint: true, reconciled_offline: true, content_version: 4};
      }
    }
  });
  await shell.startPray();
  assert.equal(reads, 1);
  const reconciled = shell.reconcileOffline();
  const done = await reconciled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 1);
});

test('Rosary offline reconcile reload refuses a receipt status', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1};
      },
      async getPrayer() {
        reads += 1;
        return reads === 1
          ? {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1}
          : {session_id: 'rosary-pry-aaaaaaaa', status: 'PAUSED', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, reconciled_offline: true, content_version: 1};
      },
      async reconcilePrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', hardware: false, illuminated: false, live_email: false, offline_checkpoint: true, reconciled_offline: true, content_version: 1, bead_index: 0, mystery_set: 'JOYFUL'};
      }
    }
  });
  await shell.startPray();
  assert.equal(reads, 1);
  const done = await shell.reconcileOffline();
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 2);
});

test('Rosary offline reconcile reload keeps the session when the receipt status is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1};
      },
      async getPrayer() {
        reads += 1;
        return reads === 1
          ? {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1}
          : {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, reconciled_offline: true, content_version: 1};
      },
      async reconcilePrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', hardware: false, illuminated: false, live_email: false, offline_checkpoint: true, reconciled_offline: true, content_version: 1, bead_index: 0, mystery_set: 'JOYFUL'};
      }
    }
  });
  await shell.startPray();
  assert.equal(reads, 1);
  const done = await shell.reconcileOffline();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Offline checkpoint reconciled/i);
  assert.equal(reads, 2);
});

test('Rosary offline reconcile reload refuses a different account', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1};
      },
      async getPrayer() {
        reads += 1;
        return reads === 1
          ? {session_id: 'rosary-pry-aaaaaaaa', account_id: 'rosary-acc-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1}
          : {session_id: 'rosary-pry-aaaaaaaa', account_id: 'rosary-acc-bbbbbbbb', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, reconciled_offline: true, content_version: 1};
      },
      async reconcilePrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', account_id: 'rosary-acc-aaaaaaaa', hardware: false, illuminated: false, live_email: false, offline_checkpoint: true, reconciled_offline: true, content_version: 1, bead_index: 0, mystery_set: 'JOYFUL'};
      }
    }
  });
  await shell.startPray();
  assert.equal(reads, 1);
  const done = await shell.reconcileOffline();
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 2);
});

test('Rosary offline reconcile reload allows an omitted account', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1};
      },
      async getPrayer() {
        reads += 1;
        return reads === 1
          ? {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1}
          : {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, reconciled_offline: true, content_version: 1};
      },
      async reconcilePrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', account_id: 'rosary-acc-aaaaaaaa', hardware: false, illuminated: false, live_email: false, offline_checkpoint: true, reconciled_offline: true, content_version: 1, bead_index: 0, mystery_set: 'JOYFUL'};
      }
    }
  });
  await shell.startPray();
  assert.equal(reads, 1);
  const done = await shell.reconcileOffline();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Offline checkpoint reconciled/i);
  assert.equal(reads, 2);
});

test('Rosary offline reconcile reload refuses a changed content version', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1};
      },
      async getPrayer() {
        reads += 1;
        return reads === 1
          ? {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1}
          : {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, reconciled_offline: true, content_version: 4};
      },
      async reconcilePrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', hardware: false, illuminated: false, live_email: false, offline_checkpoint: true, reconciled_offline: true, content_version: 1};
      }
    }
  });
  await shell.startPray();
  assert.equal(reads, 1);
  const reconciled = shell.reconcileOffline();
  const done = await reconciled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 2);
});

test('Rosary offline reconcile refuses a dropped checkpoint', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1};
      },
      async getPrayer() {
        reads += 1;
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1, reconciled_offline: false};
      },
      async reconcilePrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', hardware: false, illuminated: false, live_email: false, offline_checkpoint: false, reconciled_offline: true};
      }
    }
  });
  await shell.startPray();
  assert.equal(reads, 1);
  const reconciled = shell.reconcileOffline();
  assert.equal(shell.getView().phase, 'loading');
  const done = await reconciled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 1);
});

test('Rosary offline reconcile reload refuses a checkpoint that did not reconcile', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1};
      },
      async getPrayer() {
        reads += 1;
        return reads === 1
          ? {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1}
          : {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1, reconciled_offline: false};
      },
      async reconcilePrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', hardware: false, illuminated: false, live_email: false, offline_checkpoint: true, reconciled_offline: true};
      }
    }
  });
  await shell.startPray();
  assert.equal(reads, 1);
  const reconciled = shell.reconcileOffline();
  const done = await reconciled;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 2);
});

test('Rosary prayer complete refuses an empty session id', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 1};
      },
      async getPrayer() {
        reads += 1;
        return reads === 1
          ? {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 1}
          : {session_id: 'rosary-pry-aaaaaaaa', status: 'COMPLETED', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 2};
      },
      async completePrayer() {
        return {session_id: '', status: 'COMPLETED', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 2};
      }
    }
  });
  await shell.startPray();
  assert.equal(reads, 1);
  const completed = shell.completePray();
  assert.equal(shell.getView().phase, 'loading');
  const done = await completed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 1);
});

test('Rosary prayer complete keeps the session when the session id is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 1};
      },
      async getPrayer() {
        reads += 1;
        return reads === 1
          ? {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 1}
          : {session_id: 'rosary-pry-aaaaaaaa', status: 'COMPLETED', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 2};
      },
      async completePrayer() {
        return {status: 'COMPLETED', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 2};
      }
    }
  });
  await shell.startPray();
  assert.equal(reads, 1);
  const done = await shell.completePray();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Prayer completed/i);
  assert.equal(reads, 2);
});

test('Rosary prayer complete reload refuses an empty session id', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 1};
      },
      async getPrayer() {
        reads += 1;
        return reads === 1
          ? {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 1}
          : {session_id: '', status: 'COMPLETED', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 2};
      },
      async completePrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'COMPLETED', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 2};
      }
    }
  });
  await shell.startPray();
  assert.equal(reads, 1);
  const completed = shell.completePray();
  assert.equal(shell.getView().phase, 'loading');
  const done = await completed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 2);
});

test('Rosary prayer complete reload keeps the session when the session id is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 1};
      },
      async getPrayer() {
        reads += 1;
        return reads === 1
          ? {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 1}
          : {status: 'COMPLETED', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 2};
      },
      async completePrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'COMPLETED', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 2};
      }
    }
  });
  await shell.startPray();
  assert.equal(reads, 1);
  const done = await shell.completePray();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Prayer completed/i);
  assert.equal(reads, 2);
});

test('Rosary prayer complete refuses an empty mystery', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 1};
      },
      async getPrayer() {
        reads += 1;
        return reads === 1
          ? {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 1}
          : {session_id: 'rosary-pry-aaaaaaaa', status: 'COMPLETED', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 2};
      },
      async completePrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'COMPLETED', mystery_set: '', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 2};
      }
    }
  });
  await shell.startPray();
  assert.equal(reads, 1);
  const completed = shell.completePray();
  assert.equal(shell.getView().phase, 'loading');
  const done = await completed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 1);
});

test('Rosary prayer complete keeps the prayer when the mystery is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 1};
      },
      async getPrayer() {
        reads += 1;
        return reads === 1
          ? {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 1}
          : {session_id: 'rosary-pry-aaaaaaaa', status: 'COMPLETED', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 2};
      },
      async completePrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'COMPLETED', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 2};
      }
    }
  });
  await shell.startPray();
  assert.equal(reads, 1);
  const done = await shell.completePray();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Prayer completed/i);
  assert.equal(reads, 2);
});

test('Rosary prayer complete reload refuses an empty mystery', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 1};
      },
      async getPrayer() {
        reads += 1;
        return reads === 1
          ? {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 1}
          : {session_id: 'rosary-pry-aaaaaaaa', status: 'COMPLETED', mystery_set: '', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 2};
      },
      async completePrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'COMPLETED', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 2};
      }
    }
  });
  await shell.startPray();
  assert.equal(reads, 1);
  const completed = shell.completePray();
  assert.equal(shell.getView().phase, 'loading');
  const done = await completed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 2);
});

test('Rosary prayer complete reload keeps the prayer when the mystery is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 1};
      },
      async getPrayer() {
        reads += 1;
        return reads === 1
          ? {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 1}
          : {session_id: 'rosary-pry-aaaaaaaa', status: 'COMPLETED', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 2};
      },
      async completePrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'COMPLETED', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 2};
      }
    }
  });
  await shell.startPray();
  assert.equal(reads, 1);
  const done = await shell.completePray();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Prayer completed/i);
  assert.equal(reads, 2);
});

test('Rosary prayer complete refuses a moved bead', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1};
      },
      async getPrayer() {
        reads += 1;
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1};
      },
      async completePrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'COMPLETED', mystery_set: 'JOYFUL', bead_index: 10, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 2};
      }
    }
  });
  await shell.startPray();
  assert.equal(reads, 1);
  const completed = shell.completePray();
  const done = await completed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 1);
});

test('Rosary prayer complete reload refuses an empty account id', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 1};
      },
      async getPrayer() {
        reads += 1;
        return reads === 1
          ? {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 1}
          : {session_id: 'rosary-pry-aaaaaaaa', account_id: '', status: 'COMPLETED', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 2};
      },
      async completePrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', account_id: 'rosary-acc-aaaaaaaa', status: 'COMPLETED', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 2};
      }
    }
  });
  await shell.startPray();
  assert.equal(reads, 1);
  const completed = shell.completePray();
  assert.equal(shell.getView().phase, 'loading');
  const done = await completed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 2);
});

test('Rosary prayer complete reload refuses a different account', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1};
      },
      async getPrayer() {
        reads += 1;
        return reads === 1
          ? {session_id: 'rosary-pry-aaaaaaaa', account_id: 'rosary-acc-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1}
          : {session_id: 'rosary-pry-aaaaaaaa', account_id: 'rosary-acc-bbbbbbbb', status: 'COMPLETED', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 2};
      },
      async completePrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', account_id: 'rosary-acc-aaaaaaaa', status: 'COMPLETED', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 2};
      }
    }
  });
  await shell.startPray();
  assert.equal(reads, 1);
  const done = await shell.completePray();
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 2);
});

test('Rosary prayer complete reload allows an omitted account', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1};
      },
      async getPrayer() {
        reads += 1;
        return reads === 1
          ? {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1}
          : {session_id: 'rosary-pry-aaaaaaaa', status: 'COMPLETED', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 2};
      },
      async completePrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', account_id: 'rosary-acc-aaaaaaaa', status: 'COMPLETED', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 2};
      }
    }
  });
  await shell.startPray();
  assert.equal(reads, 1);
  const done = await shell.completePray();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Prayer completed/i);
  assert.equal(reads, 2);
});

test('Rosary prayer complete reload refuses a moved bead', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1};
      },
      async getPrayer() {
        reads += 1;
        return reads === 1
          ? {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1}
          : {session_id: 'rosary-pry-aaaaaaaa', status: 'COMPLETED', mystery_set: 'JOYFUL', bead_index: 10, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 2};
      },
      async completePrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'COMPLETED', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 2};
      }
    }
  });
  await shell.startPray();
  assert.equal(reads, 1);
  const completed = shell.completePray();
  const done = await completed;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 2);
});

test('Rosary bead advance refuses a skipped content version', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1};
      },
      async getPrayer() {
        reads += 1;
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1};
      },
      async advancePrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 1, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 4};
      }
    }
  });
  await shell.startPray();
  assert.equal(reads, 1);
  const advanced = shell.advanceBead();
  const done = await advanced;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 1);
});

test('Rosary bead advance reload refuses an empty account id', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 1};
      },
      async getPrayer() {
        reads += 1;
        return reads === 1
          ? {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 1}
          : {session_id: 'rosary-pry-aaaaaaaa', account_id: '', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 1, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 2};
      },
      async advancePrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', account_id: 'rosary-acc-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 1, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 2};
      }
    }
  });
  await shell.startPray();
  assert.equal(reads, 1);
  const advanced = shell.advanceBead();
  assert.equal(shell.getView().phase, 'loading');
  const done = await advanced;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 2);
});

test('Rosary bead advance reload refuses a different account', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1};
      },
      async getPrayer() {
        reads += 1;
        return reads === 1
          ? {session_id: 'rosary-pry-aaaaaaaa', account_id: 'rosary-acc-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1}
          : {session_id: 'rosary-pry-aaaaaaaa', account_id: 'rosary-acc-bbbbbbbb', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 1, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 2};
      },
      async advancePrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', account_id: 'rosary-acc-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 1, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 2};
      }
    }
  });
  await shell.startPray();
  assert.equal(reads, 1);
  const done = await shell.advanceBead();
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 2);
});

test('Rosary bead advance reload allows an omitted account', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1};
      },
      async getPrayer() {
        reads += 1;
        return reads === 1
          ? {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1}
          : {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 1, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 2};
      },
      async advancePrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', account_id: 'rosary-acc-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 1, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 2};
      }
    }
  });
  await shell.startPray();
  assert.equal(reads, 1);
  const done = await shell.advanceBead();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Bead 1/);
  assert.equal(reads, 2);
});

test('Rosary bead advance reload refuses a skipped content version', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1};
      },
      async getPrayer() {
        reads += 1;
        return reads === 1
          ? {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1}
          : {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 1, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 4};
      },
      async advancePrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 1, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 2};
      }
    }
  });
  await shell.startPray();
  assert.equal(reads, 1);
  const advanced = shell.advanceBead();
  const done = await advanced;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 2);
});

test('Rosary bead advance refuses an empty mystery', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 1};
      },
      async getPrayer() {
        reads += 1;
        return reads === 1
          ? {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 1}
          : {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 1, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 2};
      },
      async advancePrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: '', bead_index: 1, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 2};
      }
    }
  });
  await shell.startPray();
  assert.equal(reads, 1);
  const advanced = shell.advanceBead();
  assert.equal(shell.getView().phase, 'loading');
  const done = await advanced;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 1);
});

test('Rosary bead advance keeps the bead when the mystery is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 1};
      },
      async getPrayer() {
        reads += 1;
        return reads === 1
          ? {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 1}
          : {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 1, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 2};
      },
      async advancePrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', bead_index: 1, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 2};
      }
    }
  });
  await shell.startPray();
  assert.equal(reads, 1);
  const done = await shell.advanceBead();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Bead 1/);
  assert.equal(reads, 2);
});

test('Rosary bead advance reload refuses an empty mystery', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 1};
      },
      async getPrayer() {
        reads += 1;
        return reads === 1
          ? {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 1}
          : {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: '', bead_index: 1, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 2};
      },
      async advancePrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 1, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 2};
      }
    }
  });
  await shell.startPray();
  assert.equal(reads, 1);
  const advanced = shell.advanceBead();
  assert.equal(shell.getView().phase, 'loading');
  const done = await advanced;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 2);
});

test('Rosary bead advance reload keeps the bead when the mystery is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 1};
      },
      async getPrayer() {
        reads += 1;
        return reads === 1
          ? {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 1}
          : {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', bead_index: 1, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 2};
      },
      async advancePrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 1, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 2};
      }
    }
  });
  await shell.startPray();
  assert.equal(reads, 1);
  const done = await shell.advanceBead();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Bead 1/);
  assert.equal(reads, 2);
});

test('Rosary bead advance refuses a changed mystery', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1};
      },
      async getPrayer() {
        reads += 1;
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1};
      },
      async advancePrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'SORROWFUL', bead_index: 1, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 2};
      }
    }
  });
  await shell.startPray();
  assert.equal(reads, 1);
  const advanced = shell.advanceBead();
  const done = await advanced;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 1);
});

test('Rosary bead advance reload refuses a changed mystery', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1};
      },
      async getPrayer() {
        reads += 1;
        return reads === 1
          ? {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1}
          : {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'GLORIOUS', bead_index: 1, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 2};
      },
      async advancePrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 1, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 2};
      }
    }
  });
  await shell.startPray();
  assert.equal(reads, 1);
  const advanced = shell.advanceBead();
  const done = await advanced;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 2);
});

test('Rosary bead advance refuses a skipped bead', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1};
      },
      async getPrayer() {
        reads += 1;
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1};
      },
      async advancePrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', bead_index: 3, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 2};
      }
    }
  });
  await shell.startPray();
  assert.equal(reads, 1);
  const advanced = shell.advanceBead();
  const done = await advanced;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 1);
});

test('Rosary bead advance reload refuses a skipped bead', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1};
      },
      async getPrayer() {
        reads += 1;
        return reads === 1
          ? {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1}
          : {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 4, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 2};
      },
      async advancePrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', bead_index: 1, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 2};
      }
    }
  });
  await shell.startPray();
  assert.equal(reads, 1);
  const advanced = shell.advanceBead();
  const done = await advanced;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 2);
});

test('Rosary bead advance refuses an empty prayer session', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 1};
      },
      async getPrayer() {
        reads += 1;
        return reads === 1
          ? {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 1}
          : {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 1, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 2};
      },
      async advancePrayer() {
        return {session_id: '', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 1, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 2};
      }
    }
  });
  await shell.startPray();
  assert.equal(reads, 1);
  const advanced = shell.advanceBead();
  assert.equal(shell.getView().phase, 'loading');
  const done = await advanced;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 1);
});

test('Rosary bead advance keeps the session when the prayer session is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 1};
      },
      async getPrayer() {
        reads += 1;
        return reads === 1
          ? {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 1}
          : {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 1, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 2};
      },
      async advancePrayer() {
        return {status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 1, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 2};
      }
    }
  });
  await shell.startPray();
  assert.equal(reads, 1);
  const done = await shell.advanceBead();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Bead 1/);
  assert.equal(reads, 2);
});

test('Rosary bead advance reload refuses an empty prayer session', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 1};
      },
      async getPrayer() {
        reads += 1;
        return reads === 1
          ? {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 1}
          : {session_id: '', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 1, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 2};
      },
      async advancePrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 1, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 2};
      }
    }
  });
  await shell.startPray();
  assert.equal(reads, 1);
  const advanced = shell.advanceBead();
  assert.equal(shell.getView().phase, 'loading');
  const done = await advanced;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 2);
});

test('Rosary bead advance reload keeps the session when the prayer session is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 1};
      },
      async getPrayer() {
        reads += 1;
        return reads === 1
          ? {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 1}
          : {status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 1, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 2};
      },
      async advancePrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 1, illuminated: false, hardware: false, live_email: false, offline_checkpoint: true, content_version: 2};
      }
    }
  });
  await shell.startPray();
  assert.equal(reads, 1);
  const done = await shell.advanceBead();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Bead 1/);
  assert.equal(reads, 2);
});

test('Rosary bead advance refuses a different prayer session', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1};
      },
      async getPrayer() {
        reads += 1;
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1};
      },
      async advancePrayer() {
        return {session_id: 'rosary-pry-bbbbbbbb', status: 'ACTIVE', bead_index: 1, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 2};
      }
    }
  });
  await shell.startPray();
  assert.equal(reads, 1);
  const advanced = shell.advanceBead();
  const done = await advanced;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 1);
});

test('Rosary bead advance reload refuses a different prayer session', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1};
      },
      async getPrayer() {
        reads += 1;
        return reads === 1
          ? {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1}
          : {session_id: 'rosary-pry-bbbbbbbb', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 1, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 2};
      },
      async advancePrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', bead_index: 1, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 2};
      }
    }
  });
  await shell.startPray();
  assert.equal(reads, 1);
  const advanced = shell.advanceBead();
  const done = await advanced;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 2);
});

test('Rosary bead advance refuses a dropped offline checkpoint', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1};
      },
      async getPrayer() {
        reads += 1;
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1};
      },
      async advancePrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', bead_index: 1, illuminated: false, hardware: false, offline_checkpoint: false, content_version: 2};
      }
    }
  });
  await shell.startPray();
  assert.equal(reads, 1);
  const advanced = shell.advanceBead();
  assert.equal(shell.getView().phase, 'loading');
  const done = await advanced;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 1);
});

test('Rosary bead advance reload refuses a stale content version', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async startPrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1};
      },
      async getPrayer() {
        reads += 1;
        return reads === 1
          ? {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 0, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1}
          : {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', mystery_set: 'JOYFUL', bead_index: 1, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 1};
      },
      async advancePrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', bead_index: 1, illuminated: false, hardware: false, offline_checkpoint: true, content_version: 2};
      }
    }
  });
  await shell.startPray();
  assert.equal(reads, 1);
  const advanced = shell.advanceBead();
  const done = await advanced;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /hardware lighting/i);
  assert.equal(reads, 2);
});

test('Rosary bead advance refuses a lighting claim on the write', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let prayerReads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async createAccount() {
        return {account_id: 'rosary-acc-aaaaaaaa', storefront_inferred: false, hardware: false, illuminated: false};
      },
      async startPrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', illuminated: false, hardware: false, live_email: false};
      },
      async getPrayer() {
        prayerReads += 1;
        return {session_id: 'rosary-pry-aaaaaaaa', status: 'ACTIVE', bead_index: 0, illuminated: false, hardware: false, live_email: false};
      },
      async advancePrayer() {
        return {session_id: 'rosary-pry-aaaaaaaa', illuminated: true, hardware: false, live_email: false, bead_index: 1};
      }
    }
  });
  await shell.signIn();
  await shell.startPray();
  assert.equal(prayerReads, 1);
  const advanced = shell.advanceBead();
  assert.equal(shell.getView().phase, 'loading');
  const advancedDone = await advanced;
  assert.equal(advancedDone.phase, 'error');
  assert.match(advancedDone.error, /hardware lighting/i);
  assert.equal(prayerReads, 1);
});

test('Rosary shipped screens show loading then error on live flags', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  const cases = [
    ['openLiveSessions', null, 'listLiveSessions', {items: [], individual_enumeration: true, crucifix_counts: false}, /individual enumeration/i],
    ['openLiveSession', 'live-aaaaaaaa', 'getLiveSession', {session_id: 'live-aaaaaaaa', individual_enumeration: true, hardware: false}, /hardware or enumeration/i],
    ['openGroup', 'group-aaaaaaaa', 'getGroup', {group_id: 'group-aaaaaaaa', hardware: true}, /hardware pairing/i],
    ['openDevice', 'device-aaaaaaaa', 'getDevice', {device_id: 'device-aaaaaaaa', hardware: true, lighting: false, illuminated: false, hardware_claim_verified: false}, /hardware lighting/i],
    ['openMemorials', null, 'listMemorials', {items: [], charged: true, live_email: false, hardware: false}, /charged memorial/i],
    ['openMemorial', 'memorial-aaaaaaaa', 'getMemorial', {memorial_id: 'memorial-aaaaaaaa', charged: true, live_email: false, hardware: false}, /charged memorial/i],
    ['openReminder', 'reminder-aaaaaaaa', 'getReminder', {preference_id: 'reminder-aaaaaaaa', live_email: true, delivery_guaranteed: false, enabled: false, channel: 'NONE'}, /live reminder/i],
    ['openAccount', 'rosary-acc-aaaaaaaa', 'getAccount', {account_id: 'rosary-acc-aaaaaaaa', storefront_inferred: false, hardware: true, illuminated: false}, /hardware lighting/i],
    ['openSettings', null, 'getSettings', {live_email: true, delivery_guaranteed: false, hardware: false, hebrew_yiddish_approved: false, reminders: {channel: 'NONE'}}, /live reminder/i]
  ];
  for (const [open, arg, stub, payload, error] of cases) {
    const pending = deferred();
    const client = {
      async createAccount() { return {display_name: 'Maria', storefront_inferred: false, hardware: false, illuminated: false}; },
      [stub]() { return pending.promise; }
    };
    const shell = createRosaryShell({session, client});
    await shell.signIn();
    const opened = arg == null ? shell[open]() : shell[open](arg);
    assert.equal(shell.getView().phase, 'loading');
    pending.resolve(payload);
    const done = await opened;
    assert.equal(done.phase, 'error');
    assert.match(done.error, error, open);
  }
});

test('Rosary 0168-0176 website overlays show loading then empty', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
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
    const shell = createRosaryShell({session, client});
    const opened = shell[open]();
    assert.equal(shell.getView().phase, 'loading');
    pending.resolve(payload);
    const done = await opened;
    assert.equal(done.route, route);
    assert.equal(done.phase, 'empty');
    assert.match(done.emptyLabel, empty);
  }
});

test('Rosary admin rows have a dedicated fail-closed inspect', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  const client = {
    async createAccount() { return {account_id: 'rosary-acc-aaaaaaaa', storefront_inferred: false, hardware: false, illuminated: false}; },
    async getRosaryAdmin() {
      return {
        capabilities: [{capability_id: 'cap-aaaaaaaa', label: 'Lighting off', hardware: false, live_email: false, module_admin_grant: false}],
        content: [],
        audit: [],
        module_admin_grant: false,
        live_email: false,
        hardware: false
      };
    }
  };
  const shell = createRosaryShell({session, client});
  await shell.signIn();
  const blank = shell.openAdminCapability('');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'admin-capability');
  const emptyInspect = await blank;
  assert.equal(emptyInspect.phase, 'empty');
  assert.equal(emptyInspect.selectedAdminCapability, null);
  await shell.openRosaryAdmin();
  const row = await shell.openAdminCapability('cap-aaaaaaaa');
  assert.equal(row.route, 'admin-capability');
  assert.equal(row.phase, 'success');
  assert.equal(row.selectedAdminCapability.hardware, false);
  assert.equal(row.selectedAdminCapability.live_email, false);
  const content = shell.openAdminContent('');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'admin-content');
  const emptyContent = await content;
  assert.equal(emptyContent.phase, 'empty');
  assert.match(emptyContent.emptyLabel, /content row first/i);
  const audit = shell.openAdminAudit('');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'admin-audit');
  const emptyAudit = await audit;
  assert.equal(emptyAudit.phase, 'empty');
  assert.match(emptyAudit.emptyLabel, /audit row first/i);
});

test('Rosary English accessibility and offline overlays show loading then empty', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  const pending = deferred();
  const client = {
    async createAccount() { return {account_id: 'rosary-acc-aaaaaaaa', storefront_inferred: false, hardware: false, illuminated: false}; },
    inspectNativeAccessibility: () => pending.promise
  };
  const shell = createRosaryShell({session, client});
  await shell.signIn();
  const opened = shell.openNativeAccessibility();
  assert.equal(shell.getView().phase, 'loading');
  pending.resolve({items: [], large_text: true, high_contrast: true, reduce_motion: true, skip_link_local: true, keyboard_focus: true, live_wcag_claimed: false, live_email: false, website_privacy_api: false});
  const done = await opened;
  assert.equal(done.route, 'native-accessibility');
  assert.equal(done.phase, 'empty');
  assert.match(done.emptyLabel, /not a live WCAG/);
  const offline = await shell.openNativeOffline();
  assert.equal(offline.route, 'native-offline');
  assert.equal(offline.phase, 'empty');
  const english = await shell.openNativeEnglish();
  assert.equal(english.nativeUx.english.rosary_name, 'Sarahian Rosary');
  assert.equal(english.nativeUx.english.hebrew_yiddish_approved, false);
});

test('Rosary invite and notice inspects stay empty until a closed row is chosen', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  const client = {
    async createAccount() { return {account_id: 'rosary-acc-aaaaaaaa', storefront_inferred: false, hardware: false, illuminated: false}; },
    async getGroup() { return {group_id: 'rosary-grp-aaaaaaaa', hardware: false, membership_status: 'ACTIVE'}; },
    async listGroupInvites() {
      return {
        items: [{invite_id: 'ros-invite-aaaaaaaa', invited_label: 'Local sandbox member', status: 'IN_APP_QUEUED', live_email: false, hardware: false}],
        live_email: false,
        hardware: false
      };
    },
    async getDevice() {
      return {
        device_id: 'rosary-dev-aaaaaaaa',
        hardware: false,
        lighting: false,
        illuminated: false,
        hardware_claim_verified: false,
        live_email: false,
        maintenance_notices: [{notice_id: 'ros-notice-aaaaaaaa', kind: 'MAINTENANCE', channel: 'IN_APP_QUEUED', status: 'QUEUED', live_email: false, hardware: false, delivery_guaranteed: false}]
      };
    }
  };
  const shell = createRosaryShell({session, client});
  await shell.signIn();
  await shell.openGroup('rosary-grp-aaaaaaaa');
  const blankInvite = shell.openGroupInvite('');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'group-invite');
  const emptyInvite = await blankInvite;
  assert.equal(emptyInvite.phase, 'empty');
  assert.equal(emptyInvite.selectedGroupInvite, null);
  const invite = await shell.openGroupInvite('ros-invite-aaaaaaaa');
  assert.equal(invite.phase, 'success');
  assert.equal(invite.selectedGroupInvite.live_email, false);
  await shell.openDevice('rosary-dev-aaaaaaaa');
  const blankNotice = shell.openDeviceNotice('');
  assert.equal(shell.getView().phase, 'loading');
  assert.equal(shell.getView().route, 'device-notice');
  const emptyNotice = await blankNotice;
  assert.equal(emptyNotice.phase, 'empty');
  assert.equal(emptyNotice.selectedDeviceNotice, null);
  const notice = await shell.openDeviceNotice('ros-notice-aaaaaaaa');
  assert.equal(notice.route, 'device-notice');
  assert.equal(notice.phase, 'success');
  assert.equal(notice.selectedDeviceNotice.delivery_guaranteed, false);
  assert.equal(notice.selectedDeviceNotice.live_email, false);
});

test('Rosary quiet hours save refuses a moved start', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          quiet_hours_start: 21,
          quiet_hours_end: 6,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {preference_id: 'rosary-rem-aaaaaaaa', channel: 'NONE', enabled: false, timezone: 'America/New_York', local_hour: 8, quiet_hours_start: 22, quiet_hours_end: 6};
      }
    }
  });
  const saved = shell.saveQuietHours();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 0);
});

test('Rosary quiet hours reload refuses an empty channel', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          quiet_hours_start: 22,
          quiet_hours_end: 6,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: '',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          quiet_hours_start: 22,
          quiet_hours_end: 6,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveQuietHours();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary quiet hours reload keeps the preference when the channel is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          quiet_hours_start: 22,
          quiet_hours_end: 6,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          quiet_hours_start: 22,
          quiet_hours_end: 6,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const done = await shell.saveQuietHours();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Quiet hours saved/i);
  assert.equal(reads, 1);
});

test('Rosary quiet hours reload refuses an empty timezone', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          quiet_hours_start: 22,
          quiet_hours_end: 6,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: '',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          quiet_hours_start: 22,
          quiet_hours_end: 6,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveQuietHours();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary quiet hours reload keeps the preference when the timezone is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          quiet_hours_start: 22,
          quiet_hours_end: 6,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          quiet_hours_start: 22,
          quiet_hours_end: 6,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const done = await shell.saveQuietHours();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Quiet hours saved/i);
  assert.equal(reads, 1);
});

test('Rosary quiet hours reload refuses an empty hour', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          quiet_hours_start: 22,
          quiet_hours_end: 6,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: '',
          cadence: 'CUSTOM_OFF',
          quiet_hours_start: 22,
          quiet_hours_end: 6,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveQuietHours();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary quiet hours reload keeps the preference when the hour is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          cadence: 'CUSTOM_OFF',
          quiet_hours_start: 22,
          quiet_hours_end: 6,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          quiet_hours_start: 22,
          quiet_hours_end: 6,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const done = await shell.saveQuietHours();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Quiet hours saved/i);
  assert.equal(reads, 1);
});

test('Rosary quiet hours save refuses an empty cadence', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: '',
          quiet_hours_start: 22,
          quiet_hours_end: 6,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          quiet_hours_start: 22,
          quiet_hours_end: 6,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveQuietHours();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 0);
});

test('Rosary quiet hours save keeps the preference when the cadence is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          quiet_hours_start: 22,
          quiet_hours_end: 6,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          quiet_hours_start: 22,
          quiet_hours_end: 6,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const done = await shell.saveQuietHours();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Quiet hours saved/i);
  assert.equal(reads, 1);
});

test('Rosary quiet hours reload refuses an empty cadence when the save omits it', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          quiet_hours_start: 22,
          quiet_hours_end: 6,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: '',
          quiet_hours_start: 22,
          quiet_hours_end: 6,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveQuietHours();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary quiet hours reload refuses an empty cadence', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          quiet_hours_start: 22,
          quiet_hours_end: 6,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: '',
          quiet_hours_start: 22,
          quiet_hours_end: 6,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveQuietHours();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary quiet hours reload keeps the preference when the cadence is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          quiet_hours_start: 22,
          quiet_hours_end: 6,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          quiet_hours_start: 22,
          quiet_hours_end: 6,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const done = await shell.saveQuietHours();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Quiet hours saved/i);
  assert.equal(reads, 1);
});

test('Rosary quiet hours reload refuses a different content version', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          quiet_hours_start: 22,
          quiet_hours_end: 6,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 2,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          quiet_hours_start: 22,
          quiet_hours_end: 6,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveQuietHours();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary quiet hours reload refuses a content version marked zero', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 0,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          quiet_hours_start: 22,
          quiet_hours_end: 6,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          quiet_hours_start: 22,
          quiet_hours_end: 6,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveQuietHours();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary quiet hours reload keeps the preference when the content version is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          quiet_hours_start: 22,
          quiet_hours_end: 6,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          quiet_hours_start: 22,
          quiet_hours_end: 6,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const done = await shell.saveQuietHours();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Quiet hours saved with delivery off/i);
  assert.equal(reads, 1);
});

test('Rosary quiet hours reload refuses an empty preference id', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          quiet_hours_start: 22,
          quiet_hours_end: 6,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: '',
          account_id: 'account-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          quiet_hours_start: 22,
          quiet_hours_end: 6,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveQuietHours();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary quiet hours reload keeps the preference when the preference id is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          quiet_hours_start: 22,
          quiet_hours_end: 6,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          account_id: 'account-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          quiet_hours_start: 22,
          quiet_hours_end: 6,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const done = await shell.saveQuietHours();
  assert.equal(done.phase, 'empty');
  assert.match(done.status, /Quiet hours saved with delivery off/i);
  assert.equal(reads, 1);
});

test('Rosary quiet hours reload refuses an empty account id', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          quiet_hours_start: 22,
          quiet_hours_end: 6,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: '',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          quiet_hours_start: 22,
          quiet_hours_end: 6,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveQuietHours();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary quiet hours reload refuses a different account', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          quiet_hours_start: 22,
          quiet_hours_end: 6,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-bbbbbbbb',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          quiet_hours_start: 22,
          quiet_hours_end: 6,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveQuietHours();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary quiet hours reload keeps the preference when the account is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          quiet_hours_start: 22,
          quiet_hours_end: 6,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          quiet_hours_start: 22,
          quiet_hours_end: 6,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const done = await shell.saveQuietHours();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Quiet hours saved with delivery off/i);
  assert.equal(reads, 1);
});

test('Rosary quiet hours reload refuses a moved end', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          quiet_hours_start: 22,
          quiet_hours_end: 6,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          quiet_hours_start: 22,
          quiet_hours_end: 7,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveQuietHours();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary weekly reminder save refuses an empty cadence', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: '',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: '',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveWeeklyReminders();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 0);
});

test('Rosary weekly reminder save keeps the schedule when the cadence is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const done = await shell.saveWeeklyReminders();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Weekly reminder schedule saved/i);
  assert.equal(reads, 1);
});

test('Rosary weekly reminder save refuses a different cadence', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'DAILY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {preference_id: 'rosary-rem-aaaaaaaa', channel: 'NONE', enabled: false, timezone: 'America/New_York', local_hour: 8, cadence: 'WEEKLY'};
      }
    }
  });
  const saved = shell.saveWeeklyReminders();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 0);
});

test('Rosary weekly reminder reload refuses a different quiet hour end', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          quiet_hours_start: 22,
          quiet_hours_end: 6,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          quiet_hours_start: 22,
          quiet_hours_end: 7,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveWeeklyReminders();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary weekly reminder reload refuses a quiet hour end marked zero', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          quiet_hours_start: 22,
          quiet_hours_end: 0,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          quiet_hours_start: 22,
          quiet_hours_end: 6,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveWeeklyReminders();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary weekly reminder reload keeps the preference when the quiet hour end is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          quiet_hours_start: 22,
          quiet_hours_end: 6,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          quiet_hours_start: 22,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const done = await shell.saveWeeklyReminders();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Weekly reminder schedule saved with delivery off/i);
  assert.equal(reads, 1);
});

test('Rosary weekly reminder reload refuses a different quiet hour start', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          quiet_hours_start: 22,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          quiet_hours_start: 21,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveWeeklyReminders();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary weekly reminder reload refuses a quiet hour start marked zero', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          quiet_hours_start: 0,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          quiet_hours_start: 22,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveWeeklyReminders();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary weekly reminder reload keeps the preference when the quiet hour start is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          quiet_hours_start: 22,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const done = await shell.saveWeeklyReminders();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Weekly reminder schedule saved with delivery off/i);
  assert.equal(reads, 1);
});

test('Rosary weekly reminder reload refuses an empty channel', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: '',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveWeeklyReminders();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary weekly reminder reload keeps the schedule when the channel is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const done = await shell.saveWeeklyReminders();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Weekly reminder schedule saved/i);
  assert.equal(reads, 1);
});

test('Rosary weekly reminder reload refuses an empty timezone', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: '',
          local_hour: 8,
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveWeeklyReminders();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary weekly reminder reload keeps the schedule when the timezone is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          local_hour: 8,
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const done = await shell.saveWeeklyReminders();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Weekly reminder schedule saved/i);
  assert.equal(reads, 1);
});

test('Rosary weekly reminder reload refuses an empty hour', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: '',
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveWeeklyReminders();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary weekly reminder reload keeps the schedule when the hour is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const done = await shell.saveWeeklyReminders();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Weekly reminder schedule saved/i);
  assert.equal(reads, 1);
});

test('Rosary weekly reminder reload refuses a blank cadence', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: '',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveWeeklyReminders();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary weekly reminder reload refuses an empty cadence', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: '',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveWeeklyReminders();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary weekly reminder reload keeps the schedule when the cadence is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const done = await shell.saveWeeklyReminders();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Weekly reminder schedule saved/i);
  assert.equal(reads, 1);
});

test('Rosary weekly reminder reload refuses a different content version', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 2,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveWeeklyReminders();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary weekly reminder reload refuses a content version marked zero', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 0,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveWeeklyReminders();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary weekly reminder reload keeps the preference when the content version is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const done = await shell.saveWeeklyReminders();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Weekly reminder schedule saved with delivery off/i);
  assert.equal(reads, 1);
});

test('Rosary weekly reminder reload refuses an empty preference id', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: '',
          account_id: 'account-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveWeeklyReminders();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary weekly reminder reload keeps the schedule when the preference id is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          account_id: 'account-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const done = await shell.saveWeeklyReminders();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Weekly reminder schedule saved/i);
  assert.equal(reads, 1);
});

test('Rosary weekly reminder reload refuses an empty account id', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: '',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveWeeklyReminders();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary weekly reminder reload refuses a different account', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-bbbbbbbb',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveWeeklyReminders();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary weekly reminder reload keeps the preference when the account is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const done = await shell.saveWeeklyReminders();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Weekly reminder schedule saved with delivery off/i);
  assert.equal(reads, 1);
});

test('Rosary weekly reminder reload refuses a different cadence', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'DAILY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveWeeklyReminders();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary reminder reload refuses a different quiet hour end', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          quiet_hours_start: 22,
          quiet_hours_end: 6,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          quiet_hours_start: 22,
          quiet_hours_end: 7,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveRemindersOff();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary reminder reload refuses a quiet hour end marked zero', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          quiet_hours_start: 22,
          quiet_hours_end: 0,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          quiet_hours_start: 22,
          quiet_hours_end: 6,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveRemindersOff();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary reminder reload keeps the preference when the quiet hour end is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          quiet_hours_start: 22,
          quiet_hours_end: 6,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          quiet_hours_start: 22,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const done = await shell.saveRemindersOff();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Preferences saved with delivery off/i);
  assert.equal(reads, 1);
});

test('Rosary reminder reload refuses a different quiet hour start', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          quiet_hours_start: 22,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          quiet_hours_start: 21,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveRemindersOff();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary reminder reload refuses a quiet hour start marked zero', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          quiet_hours_start: 0,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          quiet_hours_start: 22,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveRemindersOff();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary reminder reload keeps the preference when the quiet hour start is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          quiet_hours_start: 22,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const done = await shell.saveRemindersOff();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Preferences saved with delivery off/i);
  assert.equal(reads, 1);
});

test('Rosary reminder save refuses an empty channel', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: '',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: '',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveRemindersOff();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 0);
});

test('Rosary reminder save keeps the preference when the channel is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const done = await shell.saveRemindersOff();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Preferences saved with delivery off/i);
  assert.equal(reads, 1);
});

test('Rosary reminder reload refuses an empty channel', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: '',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveRemindersOff();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary reminder reload keeps the preference when the channel is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const done = await shell.saveRemindersOff();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /delivery off/i);
  assert.equal(reads, 1);
});

test('Rosary reminder save refuses an empty timezone', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: '',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveRemindersOff();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 0);
});

test('Rosary reminder save keeps the preference when the timezone is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const done = await shell.saveRemindersOff();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Preferences saved with delivery off/i);
  assert.equal(reads, 1);
});

test('Rosary reminder reload refuses an empty timezone', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: '',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveRemindersOff();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary reminder reload keeps the preference when the timezone is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const done = await shell.saveRemindersOff();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /delivery off/i);
  assert.equal(reads, 1);
});

test('Rosary reminder reload refuses an empty hour', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: '',
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveRemindersOff();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary reminder reload keeps the preference when the hour is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const done = await shell.saveRemindersOff();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /delivery off/i);
  assert.equal(reads, 1);
});

test('Rosary reminder save refuses an empty cadence', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: '',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveRemindersOff();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 0);
});

test('Rosary reminder save keeps the preference when the cadence is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const done = await shell.saveRemindersOff();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /delivery off/i);
  assert.equal(reads, 1);
});

test('Rosary reminder reload refuses an empty cadence when the save omits it', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: '',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveRemindersOff();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary reminder reload refuses an empty cadence', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: '',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveRemindersOff();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary reminder reload keeps the preference when the cadence is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const done = await shell.saveRemindersOff();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /delivery off/i);
  assert.equal(reads, 1);
});

test('Rosary reminder reload refuses a different content version', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 2,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveRemindersOff();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary reminder reload refuses a content version marked zero', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 0,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveRemindersOff();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary reminder reload keeps the preference when the content version is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          content_version: 1,
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const done = await shell.saveRemindersOff();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Preferences saved with delivery off/i);
  assert.equal(reads, 1);
});

test('Rosary reminder reload refuses an empty preference id', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: '',
          account_id: 'account-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveRemindersOff();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary reminder reload keeps the preference when the preference id is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          account_id: 'account-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const done = await shell.saveRemindersOff();
  assert.equal(done.phase, 'empty');
  assert.match(done.status, /Preferences saved with delivery off/i);
  assert.equal(reads, 1);
});

test('Rosary reminder reload refuses an empty account id', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: '',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveRemindersOff();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary reminder reload refuses a different account', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-bbbbbbbb',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveRemindersOff();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary reminder reload keeps the preference when the account is omitted', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          account_id: 'account-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const done = await shell.saveRemindersOff();
  assert.equal(done.phase, 'success');
  assert.match(done.status, /Preferences saved with delivery off/i);
  assert.equal(reads, 1);
});

test('Rosary reminder reload refuses a different preference', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-other',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveRemindersOff();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary reminder save refuses a weekly cadence while delivery is off', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {preference_id: 'rosary-rem-aaaaaaaa', channel: 'NONE', enabled: false, timezone: 'America/New_York', local_hour: 8, cadence: 'CUSTOM_OFF'};
      }
    }
  });
  const saved = shell.saveRemindersOff();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 0);
});

test('Rosary reminder reload refuses a weekly cadence while delivery is off', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'CUSTOM_OFF',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          cadence: 'WEEKLY',
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveRemindersOff();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary reminder save refuses a moved timezone', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'UTC',
          local_hour: 8,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {preference_id: 'rosary-rem-aaaaaaaa', channel: 'NONE', enabled: false, timezone: 'America/New_York', local_hour: 8};
      }
    }
  });
  const saved = shell.saveRemindersOff();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 0);
});

test('Rosary reminder reload refuses a moved hour', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  let reads = 0;
  const shell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 8,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      },
      async getReminder() {
        reads += 1;
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          channel: 'NONE',
          enabled: false,
          timezone: 'America/New_York',
          local_hour: 9,
          live_email: false,
          delivery_guaranteed: false,
          hardware: false
        };
      }
    }
  });
  const saved = shell.saveRemindersOff();
  assert.equal(shell.getView().phase, 'loading');
  const done = await saved;
  assert.equal(done.phase, 'error');
  assert.match(done.error, /live reminder/i);
  assert.equal(reads, 1);
});

test('Rosary invite, notice, and reminder saves show loading then error', async () => {
  const session = createLocalSession({appId: 'rosary', storage: memoryStorage()});
  session.signIn({displayName: 'Maria'});
  const invitePending = deferred();
  const inviteShell = createRosaryShell({
    session,
    client: {
      async createGroupInvite() {
        return {invite_id: 'ros-invite-aaaaaaaa', live_email: false, hardware: false, channel: 'IN_APP_QUEUED'};
      },
      async listGroupInvites() { return invitePending.promise; }
    }
  });
  const invited = inviteShell.inviteToGroup('rosary-grp-aaaaaaaa');
  assert.equal(inviteShell.getView().phase, 'loading');
  invitePending.resolve({live_email: true, hardware: false, items: []});
  const inviteDone = await invited;
  assert.equal(inviteDone.phase, 'error');
  assert.match(inviteDone.error, /live reminder/i);

  let deviceReads = 0;
  const noticePending = deferred();
  const noticeShell = createRosaryShell({
    session,
    client: {
      async getDevice() {
        deviceReads += 1;
        if (deviceReads === 1) {
          return {
            device_id: 'rosary-dev-aaaaaaaa',
            hardware: false,
            lighting: false,
            illuminated: false,
            hardware_claim_verified: false,
            live_email: false,
            maintenance_notices: []
          };
        }
        return noticePending.promise;
      },
      async queueDeviceNotice() {
        return {notice_id: 'ros-notice-aaaaaaaa', channel: 'IN_APP_QUEUED', live_email: false, delivery_guaranteed: false};
      }
    }
  });
  await noticeShell.openDevice('rosary-dev-aaaaaaaa');
  const diagnostic = noticeShell.openDeviceDiagnostic('rosary-dev-aaaaaaaa');
  assert.equal(noticeShell.getView().phase, 'loading');
  noticePending.resolve({
    device_id: 'rosary-dev-aaaaaaaa',
    hardware: false,
    lighting: false,
    illuminated: false,
    hardware_claim_verified: false,
    live_email: false,
    connection_status: 'UNKNOWN',
    maintenance_notices: [{
      notice_id: 'ros-notice-aaaaaaaa',
      live_email: true,
      hardware: false,
      delivery_guaranteed: false,
      channel: 'IN_APP_QUEUED',
      status: 'QUEUED'
    }]
  });
  const noticeDone = await diagnostic;
  assert.equal(noticeDone.phase, 'error');
  assert.match(noticeDone.error, /live reminder/i);

  const reminderPending = deferred();
  const reminderShell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {preference_id: 'rosary-rem-aaaaaaaa', channel: 'NONE', enabled: false, live_email: false, delivery_guaranteed: false};
      },
      async getReminder() { return reminderPending.promise; }
    }
  });
  let reminderReads = 0;
  const writeShell = createRosaryShell({
    session,
    client: {
      async saveReminders() {
        return {
          preference_id: 'rosary-rem-aaaaaaaa',
          live_email: true,
          enabled: false,
          channel: 'NONE',
          delivery_guaranteed: false
        };
      },
      async getReminder() {
        reminderReads += 1;
        return {preference_id: 'rosary-rem-aaaaaaaa', live_email: false, enabled: false, channel: 'NONE', delivery_guaranteed: false};
      }
    }
  });
  const refusedWrite = writeShell.saveRemindersOff();
  assert.equal(writeShell.getView().phase, 'loading');
  const writeDone = await refusedWrite;
  assert.equal(writeDone.phase, 'error');
  assert.match(writeDone.error, /live reminder/i);
  assert.equal(reminderReads, 0);

  const saved = reminderShell.saveRemindersOff();
  assert.equal(reminderShell.getView().phase, 'loading');
  reminderPending.resolve({
    preference_id: 'rosary-rem-aaaaaaaa',
    channel: 'EMAIL',
    enabled: true,
    live_email: true,
    delivery_guaranteed: false
  });
  const reminderDone = await saved;
  assert.equal(reminderDone.phase, 'error');
  assert.match(reminderDone.error, /live reminder/i);

  const inviteInspectPending = deferred();
  let inviteReads = 0;
  const inviteInspectShell = createRosaryShell({
    session,
    client: {
      async getGroup() { return {group_id: 'rosary-grp-aaaaaaaa', hardware: false, membership_status: 'ACTIVE'}; },
      async listGroupInvites() {
        inviteReads += 1;
        if (inviteReads === 1) {
          return {
            live_email: false,
            hardware: false,
            items: [{invite_id: 'ros-invite-aaaaaaaa', live_email: false, hardware: false, channel: 'IN_APP_QUEUED'}]
          };
        }
        return inviteInspectPending.promise;
      }
    }
  });
  const openedGroup = await inviteInspectShell.openGroup('rosary-grp-aaaaaaaa');
  assert.equal(openedGroup.route, 'group');
  assert.equal(openedGroup.groupInvites.length, 1);
  const inviteInspect = inviteInspectShell.openGroupInvite('ros-invite-aaaaaaaa');
  assert.equal(inviteInspectShell.getView().phase, 'loading');
  assert.equal(inviteInspectShell.getView().route, 'group-invite');
  inviteInspectPending.resolve({
    live_email: false,
    hardware: false,
    items: [{invite_id: 'ros-invite-aaaaaaaa', live_email: true, hardware: false, channel: 'IN_APP_QUEUED'}]
  });
  const inviteInspectDone = await inviteInspect;
  assert.equal(inviteInspectDone.phase, 'error');
  assert.match(inviteInspectDone.error, /live reminder/i);

  let noticeReads = 0;
  const noticeInspectPending = deferred();
  const noticeInspectShell = createRosaryShell({
    session,
    client: {
      async getDevice() {
        noticeReads += 1;
        if (noticeReads === 1) {
          return {
            device_id: 'rosary-dev-aaaaaaaa',
            hardware: false,
            lighting: false,
            illuminated: false,
            hardware_claim_verified: false,
            live_email: false,
            maintenance_notices: []
          };
        }
        return noticeInspectPending.promise;
      }
    }
  });
  await noticeInspectShell.openDevice('rosary-dev-aaaaaaaa');
  const noticeInspect = noticeInspectShell.openDeviceNotice('ros-notice-aaaaaaaa');
  assert.equal(noticeInspectShell.getView().phase, 'loading');
  assert.equal(noticeInspectShell.getView().route, 'device-notice');
  noticeInspectPending.resolve({
    device_id: 'rosary-dev-aaaaaaaa',
    hardware: false,
    lighting: false,
    illuminated: false,
    hardware_claim_verified: false,
    live_email: false,
    maintenance_notices: [{
      notice_id: 'ros-notice-aaaaaaaa',
      live_email: true,
      hardware: false,
      delivery_guaranteed: false,
      channel: 'IN_APP_QUEUED',
      status: 'QUEUED'
    }]
  });
  const noticeInspectDone = await noticeInspect;
  assert.equal(noticeInspectDone.phase, 'error');
  assert.match(noticeInspectDone.error, /live reminder/i);
});
