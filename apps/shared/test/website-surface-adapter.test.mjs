import test from 'node:test';
import assert from 'node:assert/strict';
import {createJsonClient} from '../http-client.mjs';
import {
  WEBSITE_SURFACE_PATHS,
  attachWebsiteSurfaceAdapter,
  artisanPortfolioClosed,
  artisanRecognitionClosed,
  artisanSellingClosed,
  cartControlsClosed,
  familyMediaClosed,
  leftoverWebsiteClosed,
  assistanceTriageClosed,
  artisanBenefitsClosed,
  artisanSupportGrantsClosed,
  catholicCharitiesClosed,
  cyberCoachClosed,
  disabilityAccommodationClosed,
  ethicsProjectsClosed,
  factCheckerClosed,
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
  ociaPlansClosed,
  sacramentalSchedulingClosed,
  supportToolkitClosed,
  openClosedWebsiteSurface,
  privacyHealthClosed,
  sacramentalRecordsClosed,
  safeguardingClosed,
  technologyOfferingsClosed,
  tribunalCasesClosed,
  verifiedChecksClosed,
  volunteerApplicationsClosed,
  websiteMembersClosed,
  websiteOrdersClosed,
  LEFTOVER_ITEM_PATHS
} from '../website-surface-adapter.mjs';

function adapter() {
  let fetched = 0;
  const inner = createJsonClient({
    baseUrl: 'http://native.local',
    fetchImpl: async () => {
      fetched += 1;
      return new Response('{}', {status: 200});
    }
  });
  const json = (path, init) => inner.json(path, init);
  return {client: attachWebsiteSurfaceAdapter(json), fetched: () => fetched};
}

test('0173-0175 inspect overlays stay local and empty', async () => {
  const {client, fetched} = adapter();
  const family = await client.inspectFamilyMedia();
  const artisan = await client.inspectArtisanSelling();
  const cart = await client.inspectCartControls();
  assert.deepEqual(family, familyMediaClosed());
  assert.deepEqual(artisan, artisanSellingClosed());
  assert.deepEqual(cart, cartControlsClosed());
  assert.equal(family.file_bytes_stored, 0);
  assert.equal(family.live_storage, false);
  assert.equal(artisan.live_payment_executed, false);
  assert.equal(artisan.employment_mixed, false);
  assert.equal(cart.merge_performed, false);
  assert.equal(cart.hebrew_goods_invented, false);
  assert.equal(cart.reserved_units, 0);
  assert.equal(fetched(), 0);
  const opened = await openClosedWebsiteSurface('family-media', client);
  assert.equal(opened.empty, true);
  assert.equal(opened.route, 'family-media');
});

test('0173-0175 refuse adapters throw before fetch', async () => {
  const {client, fetched} = adapter();
  await assert.rejects(client.refuseFamilyMedia(), /0158-0176/);
  await assert.rejects(client.refuseFamilyOccasions(), /0158-0176/);
  await assert.rejects(client.refuseArtisanIndependent(), /0158-0176/);
  await assert.rejects(client.refuseArtisanCatalog(), /0158-0176/);
  await assert.rejects(client.refuseCartControls(), /0158-0176/);
  await assert.rejects(client.refuseCartReserve(), /0158-0176/);
  await assert.rejects(client.refuseCartQuote(), /0158-0176/);
  await assert.rejects(client.refuseCartReconcile(), /0158-0176/);
  assert.equal(fetched(), 0);
  assert.equal(WEBSITE_SURFACE_PATHS.familyMedia, '/api/app/family/media');
  assert.equal(WEBSITE_SURFACE_PATHS.artisanAgreements, '/api/app/artisan/independent-agreements');
  assert.equal(WEBSITE_SURFACE_PATHS.cartControls, '/api/app/cart/controls');
});

test('closed website surfaces refuse live flags without a Worker call', async () => {
  await assert.rejects(openClosedWebsiteSurface('family-media', {
    inspectFamilyMedia: async () => ({...familyMediaClosed(), live_storage: true})
  }), /FamilyTies live media/);
  await assert.rejects(openClosedWebsiteSurface('artisan-selling', {
    inspectArtisanSelling: async () => ({...artisanSellingClosed(), live_payment_executed: true})
  }), /artisan live selling/);
  await assert.rejects(openClosedWebsiteSurface('cart-controls', {
    inspectCartControls: async () => ({...cartControlsClosed(), merge_performed: true})
  }), /website cart stock/);
  await assert.rejects(openClosedWebsiteSurface('website-orders', {
    inspectWebsiteOrders: async () => ({...websiteOrdersClosed(), live_email: true})
  }), /website order care/);
  await assert.rejects(openClosedWebsiteSurface('website-orders', {
    inspectWebsiteOrders: async () => ({...websiteOrdersClosed(), return_review_processed: true})
  }), /website order care/);
  await assert.rejects(openClosedWebsiteSurface('technology-offerings', {
    inspectTechnologyOfferings: async () => ({...technologyOfferingsClosed(), native_apps_listed: true})
  }), /technology offerings/);
  await assert.rejects(openClosedWebsiteSurface('artisan-recognition', {
    inspectArtisanRecognition: async () => ({...artisanRecognitionClosed(), ranking_public: true})
  }), /artisan recognition/);
  await assert.rejects(openClosedWebsiteSurface('artisan-portfolio', {
    inspectArtisanPortfolio: async () => ({...artisanPortfolioClosed(), live_storage: true})
  }), /artisan portfolio storage/);
  await assert.rejects(openClosedWebsiteSurface('privacy-health', {
    inspectPrivacyHealth: async () => ({...privacyHealthClosed(), skip_selector: true})
  }), /privacy health/);
  await assert.rejects(openClosedWebsiteSurface('leftover-website', {
    inspectLeftoverWebsite: async () => ({...leftoverWebsiteClosed(), checkout_executed: true})
  }), /leftover website APIs after 0176/);
  await assert.rejects(openClosedWebsiteSurface('website-safeguarding', {
    inspectSafeguarding: async () => ({...safeguardingClosed(), report_sent: true})
  }), /website safeguarding/);
  await assert.rejects(openClosedWebsiteSurface('website-volunteer', {
    inspectVolunteerApplications: async () => ({...volunteerApplicationsClosed(), volunteer_dispatched: true})
  }), /website volunteer dispatch/);
  await assert.rejects(openClosedWebsiteSurface('website-verified', {
    inspectVerifiedChecks: async () => ({...verifiedChecksClosed(), kyc_executed: true})
  }), /website verified checks/);
  await assert.rejects(openClosedWebsiteSurface('website-sacramental', {
    inspectSacramentalRecords: async () => ({...sacramentalRecordsClosed(), record_released: true})
  }), /website sacramental records/);
  await assert.rejects(openClosedWebsiteSurface('website-tribunal', {
    inspectTribunalCases: async () => ({...tribunalCasesClosed(), filing_sent: true})
  }), /website tribunal cases/);
  await assert.rejects(openClosedWebsiteSurface('website-ocia', {
    inspectOciaPlans: async () => ({...ociaPlansClosed(), inquiry_sent: true})
  }), /website OCIA plans/);
  await assert.rejects(openClosedWebsiteSurface('website-scheduling', {
    inspectSacramentalScheduling: async () => ({...sacramentalSchedulingClosed(), offering_booked: true})
  }), /website sacramental scheduling/);
  await assert.rejects(openClosedWebsiteSurface('website-fact-checker', {
    inspectFactChecker: async () => ({...factCheckerClosed(), verdict_published: true})
  }), /website fact-checker claims/);
  await assert.rejects(openClosedWebsiteSurface('website-ethics', {
    inspectEthicsProjects: async () => ({...ethicsProjectsClosed(), comparison_published: true})
  }), /website ethics projects/);
  await assert.rejects(openClosedWebsiteSurface('website-triage', {
    inspectAssistanceTriage: async () => ({...assistanceTriageClosed(), aid_promised: true})
  }), /website assistance triage/);
  await assert.rejects(openClosedWebsiteSurface('website-disability', {
    inspectDisabilityAccommodation: async () => ({...disabilityAccommodationClosed(), accommodation_promised: true})
  }), /website disability accommodation/);
  await assert.rejects(openClosedWebsiteSurface('website-support', {
    inspectSupportToolkit: async () => ({...supportToolkitClosed(), request_sent: true})
  }), /website support toolkit/);
  await assert.rejects(openClosedWebsiteSurface('website-charities', {
    inspectCatholicCharities: async () => ({...catholicCharitiesClosed(), donation_executed: true})
  }), /website catholic charities/);
  await assert.rejects(openClosedWebsiteSurface('website-cyber-coach', {
    inspectCyberCoach: async () => ({...cyberCoachClosed(), check_executed: true})
  }), /website cyber coach/);
  await assert.rejects(openClosedWebsiteSurface('website-parish-accessibility', {
    inspectParishAccessibility: async () => ({...parishAccessibilityClosed(), live_wcag_claimed: true})
  }), /website parish accessibility/);
  await assert.rejects(openClosedWebsiteSurface('website-artisan-benefits', {
    inspectArtisanBenefits: async () => ({...artisanBenefitsClosed(), payment_executed: true})
  }), /website artisan benefits/);
  await assert.rejects(openClosedWebsiteSurface('website-artisan-support', {
    inspectArtisanSupport: async () => ({...artisanSupportGrantsClosed(), grant_paid: true})
  }), /website artisan support grants/);
  await assert.rejects(openClosedWebsiteSurface('website-family-calendar', {
    inspectFamilyCalendar: async () => ({...familyCalendarClosed(), live_sync: true})
  }), /website family calendar/);
  await assert.rejects(openClosedWebsiteSurface('website-family-reunions', {
    inspectFamilyReunions: async () => ({...familyReunionsClosed(), invitation_sent: true})
  }), /website family reunions/);
  await assert.rejects(openClosedWebsiteSurface('website-family-ballots', {
    inspectFamilyBallots: async () => ({...familyBallotsClosed(), ballot_cast: true})
  }), /website family ballots/);
  await assert.rejects(openClosedWebsiteSurface('website-members', {
    inspectWebsiteMembers: async () => ({...websiteMembersClosed(), identity_changed: true})
  }), /website member identity/);
  await assert.rejects(openClosedWebsiteSurface('website-password', {
    inspectPasswordChange: async () => ({...passwordChangeClosed(), password_changed: true})
  }), /website password change/);
  await assert.rejects(openClosedWebsiteSurface('website-healthcare', {
    inspectHealthcareEthics: async () => ({...healthcareEthicsClosed(), finding_published: true})
  }), /website healthcare ethics/);
  await assert.rejects(openClosedWebsiteSurface('website-translation', {
    inspectTranslationProjects: async () => ({...translationProjectsClosed(), translation_published: true})
  }), /website translation projects/);
  await assert.rejects(openClosedWebsiteSurface('website-formation', {
    inspectFormationJournal: async () => ({...formationJournalClosed(), entry_sealed: true})
  }), /website formation journal/);
  await assert.rejects(openClosedWebsiteSurface('website-ai-literacy', {
    inspectAiLiteracy: async () => ({...aiLiteracyClosed(), certificate_issued: true})
  }), /website AI literacy/);
  await assert.rejects(openClosedWebsiteSurface('website-ecumenical', {
    inspectEcumenicalResearch: async () => ({...ecumenicalResearchClosed(), review_published: true})
  }), /website ecumenical research/);
  await assert.rejects(openClosedWebsiteSurface('website-canon-law', {
    inspectCanonLaw: async () => ({...canonLawClosed(), decision_issued: true})
  }), /website canon law/);
  await assert.rejects(openClosedWebsiteSurface('website-vocation', {
    inspectVocationInquiries: async () => ({...vocationInquiriesClosed(), inquiry_sent: true})
  }), /website vocation inquiries/);
  await assert.rejects(openClosedWebsiteSurface('website-evangelization', {
    inspectEvangelization: async () => ({...evangelizationReferralsClosed(), referral_sent: true})
  }), /website evangelization referrals/);
  await assert.rejects(openClosedWebsiteSurface('website-financial', {
    inspectFinancialIntegrity: async () => ({...financialIntegrityClosed(), report_published: true})
  }), /website financial integrity/);
  await assert.rejects(openClosedWebsiteSurface('website-marketplace', {
    inspectMarketplaceListings: async () => ({...marketplaceListingsClosed(), listing_published: true})
  }), /website marketplace listings/);
  await assert.rejects(openClosedWebsiteSurface('website-family-invitations', {
    inspectFamilyInvitations: async () => ({...familyInvitationsClosed(), invitation_sent: true})
  }), /website family invitations/);
  await assert.rejects(openClosedWebsiteSurface('website-family-households', {
    inspectFamilyHouseholds: async () => ({...familyHouseholdsClosed(), membership_changed: true})
  }), /website family households/);
  await assert.rejects(openClosedWebsiteSurface('website-family-memorials', {
    inspectFamilyMemorials: async () => ({...familyMemorialsClosed(), memorial_published: true})
  }), /website family memorials/);
  await assert.rejects(openClosedWebsiteSurface('website-family-archive', {
    inspectFamilyArchive: async () => ({...familyArchiveClosed(), record_released: true})
  }), /website family archive/);
  await assert.rejects(openClosedWebsiteSurface('website-family-forum', {
    inspectFamilyForum: async () => ({...familyForumClosed(), post_published: true})
  }), /website family forum/);
  await assert.rejects(openClosedWebsiteSurface('website-family-timelines', {
    inspectFamilyTimelines: async () => ({...familyTimelinesClosed(), timeline_published: true})
  }), /website family timelines/);
  await assert.rejects(openClosedWebsiteSurface('website-family-tree', {
    inspectFamilyTree: async () => ({...familyTreeClosed(), relationship_changed: true})
  }), /website family tree/);
  await assert.rejects(openClosedWebsiteSurface('website-family-people', {
    inspectFamilyPeople: async () => ({...familyPeopleClosed(), person_published: true})
  }), /website family people/);
  await assert.rejects(openClosedWebsiteSurface('website-vault-documents', {
    inspectVaultDocuments: async () => ({...vaultDocumentsClosed(), upload_accepted: true, file_bytes_stored: 12})
  }), /website vault documents/);
  await assert.rejects(openClosedWebsiteSurface('website-artisan-workspace', {
    inspectArtisanWorkspace: async () => ({...artisanWorkspaceClosed(), assignment_dispatched: true})
  }), /website artisan workspace/);
  await assert.rejects(openClosedWebsiteSurface('website-artisan-assignments', {
    inspectArtisanAssignments: async () => ({...artisanAssignmentsClosed(), assignment_dispatched: true})
  }), /website artisan assignments/);
  await assert.rejects(openClosedWebsiteSurface('website-artisan-skills', {
    inspectArtisanSkills: async () => ({...artisanSkillsClosed(), enrollment_sent: true})
  }), /website artisan skills/);
  await assert.rejects(openClosedWebsiteSurface('website-clergy-office', {
    inspectClergyOffice: async () => ({...clergyOfficesClosed(), appointment_sent: true})
  }), /website clergy office/);
  await assert.rejects(openClosedWebsiteSurface('website-seminary', {
    inspectSeminaryPrograms: async () => ({...seminaryProgramsClosed(), enrollment_sent: true})
  }), /seminary formation./);
  await assert.rejects(openClosedWebsiteSurface('website-sacred-music', {
    inspectSacredMusic: async () => ({...sacredMusicPlansClosed(), plan_published: true})
  }), /sacred music./);
  await assert.rejects(openClosedWebsiteSurface('website-homily', {
    inspectHomilyPackets: async () => ({...homilyPacketsClosed(), packet_published: true})
  }), /homily research./);
  await assert.rejects(openClosedWebsiteSurface('website-rubrics', {
    inspectLiturgicalPlans: async () => ({...liturgicalPlansClosed(), plan_approved: true})
  }), /liturgical rubrics./);
  await assert.rejects(openClosedWebsiteSurface('website-institute', {
    inspectInstituteCollections: async () => ({...instituteCollectionsClosed(), record_published: true})
  }), /institute knowledge./);
  await assert.rejects(openClosedWebsiteSurface('website-heritage', {
    inspectHeritageSites: async () => ({...heritageSitesClosed(), site_published: true})
  }), /heritage preservation./);
  await assert.rejects(openClosedWebsiteSurface('website-adoration', {
    inspectAdorationSchedules: async () => ({...adorationSchedulesClosed(), commitment_booked: true})
  }), /adoration schedules./);
  await assert.rejects(openClosedWebsiteSurface('website-facilities', {
    inspectFacilitiesOrders: async () => ({...facilitiesOrdersClosed(), work_dispatched: true})
  }), /facilities work./);
  await assert.rejects(openClosedWebsiteSurface('website-synod', {
    inspectSynodalConsultations: async () => ({...synodalConsultationsClosed(), response_sent: true})
  }), /synodal consultation./);
  await assert.rejects(openClosedWebsiteSurface('website-crisis', {
    inspectCrisisIncidents: async () => ({...crisisIncidentsClosed(), alert_sent: true})
  }), /crisis coordination./);
  await assert.rejects(openClosedWebsiteSurface('website-curial', {
    inspectCurialDrafts: async () => ({...curialDraftsClosed(), draft_published: true})
  }), /curial drafting./);
  await assert.rejects(openClosedWebsiteSurface('website-dossiers', {
    inspectAppointmentDossiers: async () => ({...appointmentDossiersClosed(), finding_published: true})
  }), /appointment dossiers./);
  await assert.rejects(openClosedWebsiteSurface('website-vault-folders', {
    inspectVaultFolders: async () => ({...vaultFoldersClosed(), upload_accepted: true})
  }), /vault folders./);
  await assert.rejects(openClosedWebsiteSurface('website-artisan-abilities', {
    inspectArtisanAbilities: async () => ({...artisanAbilitiesClosed(), ability_used: true})
  }), /artisan abilities./);
  await assert.rejects(openClosedWebsiteSurface('website-artisan-helps', {
    inspectArtisanHelps: async () => ({...artisanHelpsClosed(), help_sent: true})
  }), /artisan helps./);
  await assert.rejects(openClosedWebsiteSurface('website-artisan-schedules', {
    inspectArtisanSchedules: async () => ({...artisanSchedulesClosed(), schedule_changed: true})
  }), /artisan schedules./);
  await assert.rejects(openClosedWebsiteSurface('website-artisan-submissions', {
    inspectArtisanSubmissions: async () => ({...artisanSubmissionsClosed(), submission_sent: true})
  }), /artisan submissions./);
  await assert.rejects(openClosedWebsiteSurface('website-artisan-times', {
    inspectArtisanTimes: async () => ({...artisanTimesClosed(), time_submitted: true})
  }), /artisan times./);
  await assert.rejects(openClosedWebsiteSurface('website-charity-programs', {
    inspectCharityPrograms: async () => ({...charityProgramsClosed(), inquiry_sent: true})
  }), /charity programs./);
  await assert.rejects(openClosedWebsiteSurface('website-accessibility-facts', {
    inspectAccessibilityFacts: async () => ({...accessibilityFactsClosed(), live_wcag_claimed: true})
  }), /accessibility facts./);
  await assert.rejects(openClosedWebsiteSurface('website-volunteer-completions', {
    inspectVolunteerCompletions: async () => ({...volunteerCompletionsClosed(), completion_sent: true})
  }), /volunteer completions./);
  await assert.rejects(openClosedWebsiteSurface('website-announcements', {
    inspectVerifiedAnnouncements: async () => ({...verifiedAnnouncementsClosed(), announcement_sent: true})
  }), /verified announcements./);
  await assert.rejects(openClosedWebsiteSurface('website-support-guides', {
    inspectSupportGuides: async () => ({...supportGuidesClosed(), request_sent: true})
  }), /support guides./);
  await assert.rejects(openClosedWebsiteSurface('website-ocia-programs', {
    inspectOciaPrograms: async () => ({...ociaProgramsClosed(), inquiry_sent: true})
  }), /OCIA programs./);
  await assert.rejects(openClosedWebsiteSurface('website-language', {
    inspectLanguageResources: async () => ({...languageResourcesClosed(), publication_sent: true})
  }), /language resources./);
  await assert.rejects(openClosedWebsiteSurface('website-manuscripts', {
    inspectManuscriptWorks: async () => ({...manuscriptWorksClosed(), transcription_published: true})
  }), /manuscript works./);
  await assert.rejects(openClosedWebsiteSurface('website-sacred-works', {
    inspectSacredWorks: async () => ({...sacredWorksClosed(), work_published: true})
  }), /sacred music works./);
  await assert.rejects(openClosedWebsiteSurface('website-homily-works', {
    inspectHomilyWorks: async () => ({...homilyWorksClosed(), work_published: true})
  }), /homily works./);
  await assert.rejects(openClosedWebsiteSurface('website-safeguarding-resources', {
    inspectSafeguardingResources: async () => ({...safeguardingResourcesClosed(), referral_sent: true})
  }), /safeguarding resources./);
  await assert.rejects(openClosedWebsiteSurface('website-verified-reviews', {
    inspectVerifiedReviews: async () => ({...verifiedReviewsClosed(), review_published: true})
  }), /verified reviews./);
  await assert.rejects(openClosedWebsiteSurface('website-charity-comparisons', {
    inspectCharityComparisons: async () => ({...charityComparisonsClosed(), comparison_published: true})
  }), /charity comparisons./);
  await assert.rejects(openClosedWebsiteSurface('website-ethics-documents', {
    inspectEthicsDocuments: async () => ({...ethicsDocumentsClosed(), document_published: true})
  }), /ethics documents./);
  await assert.rejects(openClosedWebsiteSurface('website-fact-sources', {
    inspectFactSources: async () => ({...factSourcesClosed(), verdict_published: true})
  }), /fact-checker sources./);
  await assert.rejects(openClosedWebsiteSurface('website-tribunal-documents', {
    inspectTribunalDocuments: async () => ({...tribunalDocumentsClosed(), filing_sent: true})
  }), /tribunal documents./);
  await assert.rejects(openClosedWebsiteSurface('website-heritage-artifacts', {
    inspectHeritageArtifacts: async () => ({...heritageArtifactsClosed(), artifact_published: true})
  }), /heritage artifacts./);
  await assert.rejects(openClosedWebsiteSurface('website-institute-records', {
    inspectInstituteRecords: async () => ({...instituteRecordsClosed(), record_published: true})
  }), /institute records./);
  await assert.rejects(openClosedWebsiteSurface('website-adoration-preferences', {
    inspectAdorationPreferences: async () => ({...adorationPreferencesClosed(), commitment_booked: true})
  }), /adoration preferences./);
  await assert.rejects(openClosedWebsiteSurface('website-facilities-meters', {
    inspectFacilitiesMeters: async () => ({...facilitiesMetersClosed(), reading_submitted: true})
  }), /facilities meters./);
  await assert.rejects(openClosedWebsiteSurface('website-formation-goals', {
    inspectFormationGoals: async () => ({...formationGoalsClosed(), goal_sealed: true})
  }), /formation goals./);
  await assert.rejects(openClosedWebsiteSurface('website-healthcare-findings', {
    inspectHealthcareFindings: async () => ({...healthcareFindingsClosed(), finding_published: true})
  }), /healthcare findings./);
  await assert.rejects(openClosedWebsiteSurface('website-archive-rights', {
    inspectArchiveRightsWorks: async () => ({...archiveRightsWorksClosed(), license_granted: true})
  }), /archive-rights works./);
  await assert.rejects(openClosedWebsiteSurface('website-volunteer-notices', {
    inspectVolunteerNotifications: async () => ({...volunteerNotificationsClosed(), notice_sent: true})
  }), /volunteer notifications./);
  await assert.rejects(openClosedWebsiteSurface('website-contractor-listings', {
    inspectContractorListings: async () => ({...contractorListingsClosed(), listing_published: true})
  }), /contractor listings./);
  await assert.rejects(openClosedWebsiteSurface('website-adoration-commitments', {
    inspectAdorationCommitments: async () => ({...adorationCommitmentsClosed(), commitment_booked: true})
  }), /adoration commitments./);
  await assert.rejects(openClosedWebsiteSurface('website-accessibility-requests', {
    inspectAccessibilityRequests: async () => ({...accessibilityRequestsClosed(), accommodation_promised: true})
  }), /accessibility requests./);
  await assert.rejects(openClosedWebsiteSurface('website-clergy-appointments', {
    inspectClergyAppointments: async () => ({...clergyAppointmentsClosed(), appointment_sent: true})
  }), /clergy appointments./);
  await assert.rejects(openClosedWebsiteSurface('website-crisis-alerts', {
    inspectCrisisAlerts: async () => ({...crisisAlertsClosed(), alert_sent: true})
  }), /crisis alerts./);
  await assert.rejects(openClosedWebsiteSurface('website-cyber-checks', {
    inspectCyberChecks: async () => ({...cyberChecksClosed(), check_executed: true})
  }), /cyber checks./);
  await assert.rejects(openClosedWebsiteSurface('website-disability-plans', {
    inspectDisabilityPlans: async () => ({...disabilityPlansClosed(), plan_published: true})
  }), /disability plans./);
  await assert.rejects(openClosedWebsiteSurface('website-evangelization-resources', {
    inspectEvangelizationResources: async () => ({...evangelizationResourcesClosed(), resource_sent: true})
  }), /evangelization resources./);
  await assert.rejects(openClosedWebsiteSurface('website-formation-checkins', {
    inspectFormationCheckins: async () => ({...formationCheckinsClosed(), checkin_sent: true})
  }), /formation check-ins./);
  await assert.rejects(openClosedWebsiteSurface('website-healthcare-directives', {
    inspectHealthcareDirectives: async () => ({...healthcareDirectivesClosed(), directive_published: true})
  }), /healthcare directives./);
  await assert.rejects(openClosedWebsiteSurface('website-safeguarding-referrals', {
    inspectSafeguardingReferrals: async () => ({...safeguardingReferralsClosed(), referral_sent: true})
  }), /safeguarding referrals./);
  await assert.rejects(openClosedWebsiteSurface('website-seminary-assignments', {
    inspectSeminaryAssignments: async () => ({...seminaryAssignmentsClosed(), assignment_dispatched: true})
  }), /seminary assignments./);
  await assert.rejects(openClosedWebsiteSurface('website-vocation-paths', {
    inspectVocationPaths: async () => ({...vocationPathsClosed(), inquiry_sent: true})
  }), /vocation paths./);
  await assert.rejects(openClosedWebsiteSurface('website-adoration-offers', {
    inspectAdorationOffers: async () => ({...adorationOffersClosed(), offer_accepted: true})
  }), /adoration offers./);
  await assert.rejects(openClosedWebsiteSurface('website-adoration-reminders', {
    inspectAdorationReminders: async () => ({...adorationRemindersClosed(), reminder_sent: true})
  }), /adoration reminders./);
  await assert.rejects(openClosedWebsiteSurface('website-archive-licenses', {
    inspectArchiveRightsLicenses: async () => ({...archiveRightsLicensesClosed(), license_granted: true})
  }), /archive-rights licenses./);
  await assert.rejects(openClosedWebsiteSurface('website-artisan-assessments', {
    inspectArtisanAssessments: async () => ({...artisanAssessmentsClosed(), assessment_sent: true})
  }), /artisan assessments./);
  await assert.rejects(openClosedWebsiteSurface('website-assistance-referrals', {
    inspectAssistanceReferrals: async () => ({...assistanceReferralsClosed(), referral_sent: true})
  }), /assistance referrals./);
  await assert.rejects(openClosedWebsiteSurface('website-charity-inquiries', {
    inspectCharityInquiries: async () => ({...charityInquiriesClosed(), inquiry_sent: true})
  }), /charity inquiries./);
  await assert.rejects(openClosedWebsiteSurface('website-contractor-artists', {
    inspectContractorArtists: async () => ({...contractorArtistsClosed(), profile_published: true})
  }), /contractor artists./);
  await assert.rejects(openClosedWebsiteSurface('website-crisis-reports', {
    inspectCrisisReports: async () => ({...crisisReportsClosed(), report_sent: true})
  }), /crisis reports./);
  await assert.rejects(openClosedWebsiteSurface('website-facilities-readings', {
    inspectFacilitiesReadings: async () => ({...facilitiesReadingsClosed(), reading_submitted: true})
  }), /facilities readings./);
  await assert.rejects(openClosedWebsiteSurface('website-family-comments', {
    inspectFamilyComments: async () => ({...familyCommentsClosed(), comment_published: true})
  }), /family comments./);
  await assert.rejects(openClosedWebsiteSurface('website-financial-reports', {
    inspectFinancialReports: async () => ({...financialReportsClosed(), report_published: true})
  }), /financial reports./);
  await assert.rejects(openClosedWebsiteSurface('website-ocia-inquiries', {
    inspectOciaInquiries: async () => ({...ociaInquiriesClosed(), inquiry_sent: true})
  }), /OCIA inquiries./);
  await assert.rejects(openClosedWebsiteSurface('website-adoration-substitutes', {
    inspectAdorationSubstitutes: async () => ({...adorationSubstitutesClosed(), substitute_booked: true})
  }), /adoration substitutes./);
  await assert.rejects(openClosedWebsiteSurface('website-ai-lessons', {
    inspectAiLessons: async () => ({...aiLessonsClosed(), certificate_issued: true})
  }), /AI literacy lessons./);
  await assert.rejects(openClosedWebsiteSurface('website-appointment-findings', {
    inspectAppointmentFindings: async () => ({...appointmentFindingsClosed(), finding_published: true})
  }), /appointment findings./);
  await assert.rejects(openClosedWebsiteSurface('website-archive-terms', {
    inspectArchiveRightsTerms: async () => ({...archiveRightsTermsClosed(), term_accepted: true})
  }), /archive-rights terms./);
  await assert.rejects(openClosedWebsiteSurface('website-artisan-modules', {
    inspectArtisanModules: async () => ({...artisanModulesClosed(), module_published: true})
  }), /artisan skill modules./);
  await assert.rejects(openClosedWebsiteSurface('website-canon-sources', {
    inspectCanonSources: async () => ({...canonSourcesClosed(), source_published: true})
  }), /canon law sources./);
  await assert.rejects(openClosedWebsiteSurface('website-clergy-tasks', {
    inspectClergyTasks: async () => ({...clergyTasksClosed(), task_sent: true})
  }), /clergy tasks./);
  await assert.rejects(openClosedWebsiteSurface('website-contractor-availability', {
    inspectContractorAvailabilities: async () => ({...contractorAvailabilitiesClosed(), availability_published: true})
  }), /contractor availability./);
  await assert.rejects(openClosedWebsiteSurface('website-disability-resources', {
    inspectDisabilityResources: async () => ({...disabilityResourcesClosed(), resource_sent: true})
  }), /disability resources./);
  await assert.rejects(openClosedWebsiteSurface('website-family-proposals', {
    inspectFamilyProposals: async () => ({...familyProposalsClosed(), proposal_sent: true})
  }), /family proposals./);
  await assert.rejects(openClosedWebsiteSurface('website-formation-progress', {
    inspectFormationProgress: async () => ({...formationProgressClosed(), progress_published: true})
  }), /formation progress./);
  await assert.rejects(openClosedWebsiteSurface('website-vault-approvals', {
    inspectVaultApprovals: async () => ({...vaultApprovalsClosed(), approval_sent: true})
  }), /vault approvals./);
  await assert.rejects(openClosedWebsiteSurface('website-accessibility-parishes', {
    inspectAccessibilityParishes: async () => ({...accessibilityParishesClosed(), parish_published: true})
  }), /accessibility parishes./);
  await assert.rejects(openClosedWebsiteSurface('website-ai-exercises', {
    inspectAiExercises: async () => ({...aiExercisesClosed(), exercise_submitted: true})
  }), /AI literacy exercises./);
  await assert.rejects(openClosedWebsiteSurface('website-appointment-stages', {
    inspectAppointmentStages: async () => ({...appointmentStagesClosed(), stage_advanced: true})
  }), /appointment stages./);
  await assert.rejects(openClosedWebsiteSurface('website-archive-permissions', {
    inspectArchiveRightsPermissions: async () => ({...archiveRightsPermissionsClosed(), permission_granted: true})
  }), /archive-rights permissions./);
  await assert.rejects(openClosedWebsiteSurface('website-artisan-enrollments', {
    inspectArtisanEnrollments: async () => ({...artisanEnrollmentsClosed(), enrollment_sent: true})
  }), /artisan enrollments./);
  await assert.rejects(openClosedWebsiteSurface('website-canon-provisions', {
    inspectCanonProvisions: async () => ({...canonProvisionsClosed(), provision_published: true})
  }), /canon law provisions./);
  await assert.rejects(openClosedWebsiteSurface('website-clergy-drafts', {
    inspectClergyDrafts: async () => ({...clergyDraftsClosed(), draft_sent: true})
  }), /clergy drafts./);
  await assert.rejects(openClosedWebsiteSurface('website-contractor-protections', {
    inspectContractorProtections: async () => ({...contractorProtectionsClosed(), protection_published: true})
  }), /contractor protections./);
  await assert.rejects(openClosedWebsiteSurface('website-crisis-tasks', {
    inspectCrisisTasks: async () => ({...crisisTasksClosed(), task_dispatched: true})
  }), /crisis tasks./);
  await assert.rejects(openClosedWebsiteSurface('website-ecumenical-sources', {
    inspectEcumenicalSources: async () => ({...ecumenicalSourcesClosed(), source_published: true})
  }), /ecumenical sources./);
  await assert.rejects(openClosedWebsiteSurface('website-ethics-comparisons', {
    inspectEthicsComparisons: async () => ({...ethicsComparisonsClosed(), comparison_published: true})
  }), /ethics comparisons./);
  await assert.rejects(openClosedWebsiteSurface('website-family-relationships', {
    inspectFamilyRelationships: async () => ({...familyRelationshipsClosed(), relationship_changed: true})
  }), /family relationships./);
  await assert.rejects(openClosedWebsiteSurface('website-curial-findings', {
    inspectCurialFindings: async () => ({...curialFindingsClosed(), finding_published: true})
  }), /curial findings./);
  await assert.rejects(openClosedWebsiteSurface('website-evangelization-packets', {
    inspectEvangelizationPackets: async () => ({...evangelizationPacketsClosed(), packet_sent: true})
  }), /evangelization packets./);
  await assert.rejects(openClosedWebsiteSurface('website-facilities-reports', {
    inspectFacilitiesReports: async () => ({...facilitiesReportsClosed(), report_published: true})
  }), /facilities reports./);
  await assert.rejects(openClosedWebsiteSurface('website-heritage-needs', {
    inspectHeritageNeeds: async () => ({...heritageNeedsClosed(), need_published: true})
  }), /heritage needs./);
  await assert.rejects(openClosedWebsiteSurface('website-homily-passages', {
    inspectHomilyPassages: async () => ({...homilyPassagesClosed(), passage_published: true})
  }), /homily passages./);
  await assert.rejects(openClosedWebsiteSurface('website-institute-contributions', {
    inspectInstituteContributions: async () => ({...instituteContributionsClosed(), contribution_published: true})
  }), /institute contributions./);
  await assert.rejects(openClosedWebsiteSurface('website-liturgical-norms', {
    inspectLiturgicalNorms: async () => ({...liturgicalNormsClosed(), norm_published: true})
  }), /liturgical norms./);
  await assert.rejects(openClosedWebsiteSurface('website-sacramental-offerings', {
    inspectSacramentalOfferings: async () => ({...sacramentalOfferingsClosed(), offering_booked: true})
  }), /sacramental offerings./);
  await assert.rejects(openClosedWebsiteSurface('website-sacred-ensembles', {
    inspectSacredEnsembles: async () => ({...sacredEnsemblesClosed(), ensemble_published: true})
  }), /sacred music ensembles./);
  await assert.rejects(openClosedWebsiteSurface('website-seminary-modules', {
    inspectSeminaryModules: async () => ({...seminaryModulesClosed(), module_published: true})
  }), /seminary modules./);
  await assert.rejects(openClosedWebsiteSurface('website-synodal-responses', {
    inspectSynodalResponses: async () => ({...synodalResponsesClosed(), response_sent: true})
  }), /synodal responses./);
  await assert.rejects(openClosedWebsiteSurface('website-translation-terms', {
    inspectTranslationTerms: async () => ({...translationTermsClosed(), term_published: true})
  }), /translation terms./);
  await assert.rejects(openClosedWebsiteSurface('website-accessibility-captions', {
    inspectAccessibilityCaptions: async () => ({...accessibilityCaptionsClosed(), caption_published: true})
  }), /accessibility captions./);
  await assert.rejects(openClosedWebsiteSurface('website-ai-attempts', {
    inspectAiAttempts: async () => ({...aiAttemptsClosed(), attempt_submitted: true})
  }), /AI literacy attempts./);
  await assert.rejects(openClosedWebsiteSurface('website-appointment-grants', {
    inspectAppointmentGrants: async () => ({...appointmentGrantsClosed(), grant_sent: true})
  }), /appointment grants./);
  await assert.rejects(openClosedWebsiteSurface('website-archive-assertions', {
    inspectArchiveAssertions: async () => ({...archiveAssertionsClosed(), assertion_published: true})
  }), /archive-rights assertions./);
  await assert.rejects(openClosedWebsiteSurface('website-artisan-instructions', {
    inspectArtisanInstructions: async () => ({...artisanInstructionsClosed(), instruction_sent: true})
  }), /artisan instructions./);
  await assert.rejects(openClosedWebsiteSurface('website-assistance-ministries', {
    inspectAssistanceMinistries: async () => ({...assistanceMinistriesClosed(), ministry_assigned: true})
  }), /assistance ministries./);
  await assert.rejects(openClosedWebsiteSurface('website-canon-flags', {
    inspectCanonFlags: async () => ({...canonFlagsClosed(), flag_published: true})
  }), /canon law flags./);
  await assert.rejects(openClosedWebsiteSurface('website-clergy-offers', {
    inspectClergyOffers: async () => ({...clergyOffersClosed(), offer_sent: true})
  }), /clergy offers./);
  await assert.rejects(openClosedWebsiteSurface('website-contractor-customizations', {
    inspectContractorCustomizations: async () => ({...contractorCustomizationsClosed(), customization_published: true})
  }), /contractor customizations./);
  await assert.rejects(openClosedWebsiteSurface('website-curial-matters', {
    inspectCurialMatters: async () => ({...curialMattersClosed(), matter_published: true})
  }), /curial matters./);
  await assert.rejects(openClosedWebsiteSurface('website-disability-appeals', {
    inspectDisabilityAppeals: async () => ({...disabilityAppealsClosed(), appeal_sent: true})
  }), /disability appeals./);
  await assert.rejects(openClosedWebsiteSurface('website-ecumenical-reviews', {
    inspectEcumenicalReviews: async () => ({...ecumenicalReviewsClosed(), review_published: true})
  }), /ecumenical reviews./);
  await assert.rejects(openClosedWebsiteSurface('website-appointment-requirements', {
    inspectAppointmentRequirementSets: async () => ({...appointmentRequirementSetsClosed(), requirement_published: true})
  }), /appointment requirement sets./);
  await assert.rejects(openClosedWebsiteSurface('website-appointment-transitions', {
    inspectAppointmentTransitions: async () => ({...appointmentTransitionsClosed(), transition_recorded: true})
  }), /appointment transitions./);
  await assert.rejects(openClosedWebsiteSurface('website-archive-checks', {
    inspectArchiveChecks: async () => ({...archiveChecksClosed(), check_recorded: true})
  }), /archive-rights checks./);
  await assert.rejects(openClosedWebsiteSurface('website-archive-messages', {
    inspectArchiveMessages: async () => ({...archiveMessagesClosed(), message_sent: true})
  }), /archive-rights messages./);
  await assert.rejects(openClosedWebsiteSurface('website-verification-gaps', {
    inspectVerificationInconsistencies: async () => ({...verificationInconsistenciesClosed(), finding_published: true})
  }), /archive verification gaps./);
  await assert.rejects(openClosedWebsiteSurface('website-artisan-progress', {
    inspectArtisanSkillProgress: async () => ({...artisanSkillProgressClosed(), progress_published: true})
  }), /artisan skill progress./);
  await assert.rejects(openClosedWebsiteSurface('website-artisan-support-messages', {
    inspectArtisanSupportMessages: async () => ({...artisanSupportMessagesClosed(), message_sent: true})
  }), /artisan support messages./);
  await assert.rejects(openClosedWebsiteSurface('website-assistance-decisions', {
    inspectAssistanceDecisions: async () => ({...assistanceDecisionsClosed(), decision_issued: true})
  }), /assistance decisions./);
  await assert.rejects(openClosedWebsiteSurface('website-disability-profiles', {
    inspectDisabilityProfiles: async () => ({...disabilityProfilesClosed(), profile_published: true})
  }), /disability profiles./);
  await assert.rejects(openClosedWebsiteSurface('website-evangelization-contacts', {
    inspectEvangelizationContacts: async () => ({...evangelizationContactsClosed(), contact_sent: true})
  }), /evangelization contacts./);
  await assert.rejects(openClosedWebsiteSurface('website-fact-reviews', {
    inspectFactReviews: async () => ({...factReviewsClosed(), verdict_published: true})
  }), /fact-checker reviews./);
  await assert.rejects(openClosedWebsiteSurface('website-family-members', {
    inspectFamilyHouseholdMembers: async () => ({...familyHouseholdMembersClosed(), membership_changed: true})
  }), /family household members./);
  await assert.rejects(openClosedWebsiteSurface('website-curial-precedents', {
    inspectCurialPrecedents: async () => ({...curialPrecedentsClosed(), precedent_published: true})
  }), /curial precedents./);
  await assert.rejects(openClosedWebsiteSurface('website-curial-revisions', {
    inspectCurialRevisions: async () => ({...curialRevisionsClosed(), revision_published: true})
  }), /curial revisions./);
  await assert.rejects(openClosedWebsiteSurface('website-evangelization-questions', {
    inspectEvangelizationQuestions: async () => ({...evangelizationQuestionsClosed(), question_sent: true})
  }), /evangelization questions./);
  await assert.rejects(openClosedWebsiteSurface('website-facilities-transitions', {
    inspectFacilitiesTransitions: async () => ({...facilitiesTransitionsClosed(), transition_recorded: true})
  }), /facilities transitions./);
  await assert.rejects(openClosedWebsiteSurface('website-family-memories', {
    inspectFamilyMemories: async () => ({...familyMemoriesClosed(), memory_published: true})
  }), /family memories./);
  await assert.rejects(openClosedWebsiteSurface('website-reunion-expenses', {
    inspectReunionExpenses: async () => ({...reunionExpensesClosed(), expense_recorded: true})
  }), /reunion expenses./);
  await assert.rejects(openClosedWebsiteSurface('website-reunion-locations', {
    inspectReunionLocations: async () => ({...reunionLocationsClosed(), location_published: true})
  }), /reunion locations./);
  await assert.rejects(openClosedWebsiteSurface('website-financial-anomalies', {
    inspectFinancialAnomalies: async () => ({...financialAnomaliesClosed(), anomaly_published: true})
  }), /financial anomalies./);
  await assert.rejects(openClosedWebsiteSurface('website-financial-funds', {
    inspectFinancialFunds: async () => ({...financialFundsClosed(), fund_changed: true})
  }), /financial funds./);
  await assert.rejects(openClosedWebsiteSurface('website-formation-status', {
    inspectFormationJournalStatus: async () => ({...formationJournalStatusClosed(), status_published: true})
  }), /formation status./);
  await assert.rejects(openClosedWebsiteSurface('website-heritage-entries', {
    inspectHeritageEntries: async () => ({...heritageEntriesClosed(), entry_published: true})
  }), /heritage entries./);
  await assert.rejects(openClosedWebsiteSurface('website-homily-editions', {
    inspectHomilyEditions: async () => ({...homilyEditionsClosed(), edition_published: true})
  }), /homily editions./);
  await assert.rejects(openClosedWebsiteSurface('website-verification-segments', {
    inspectVerificationSegments: async () => ({...verificationSegmentsClosed(), segment_published: true})
  }), /archive verification segments./);
  await assert.rejects(openClosedWebsiteSurface('website-heritage-inventories', {
    inspectHeritageInventories: async () => ({...heritageInventoriesClosed(), inventory_published: true})
  }), /heritage inventories./);
  await assert.rejects(openClosedWebsiteSurface('website-patristic-passages', {
    inspectPatristicPassages: async () => ({...patristicPassagesClosed(), passage_published: true})
  }), /patristic passages./);
  await assert.rejects(openClosedWebsiteSurface('website-institute-lists', {
    inspectInstituteLists: async () => ({...instituteListsClosed(), institute_published: true})
  }), /institute lists./);
  await assert.rejects(openClosedWebsiteSurface('website-language-contributions', {
    inspectLanguageContributions: async () => ({...languageContributionsClosed(), contribution_published: true})
  }), /language contributions./);
  await assert.rejects(openClosedWebsiteSurface('website-language-publications', {
    inspectLanguagePublications: async () => ({...languagePublicationsClosed(), publication_sent: true})
  }), /language publications./);
  await assert.rejects(openClosedWebsiteSurface('website-language-reviews', {
    inspectLanguageReviews: async () => ({...languageReviewsClosed(), review_published: true})
  }), /language reviews./);
  await assert.rejects(openClosedWebsiteSurface('website-liturgical-items', {
    inspectLiturgicalItems: async () => ({...liturgicalItemsClosed(), item_published: true})
  }), /liturgical items./);
  await assert.rejects(openClosedWebsiteSurface('website-liturgical-passages', {
    inspectLiturgicalPassages: async () => ({...liturgicalPassagesClosed(), passage_published: true})
  }), /liturgical passages./);
  await assert.rejects(openClosedWebsiteSurface('website-myworks-churches', {
    inspectWebsiteMyworksChurches: async () => ({...websiteMyworksChurchesClosed(), directory_published: true})
  }), /MyWorks churches./);
  await assert.rejects(openClosedWebsiteSurface('website-myworks-intentions', {
    inspectWebsiteMyworksIntentions: async () => ({...websiteMyworksIntentionsClosed(), intention_submitted: true})
  }), /MyWorks intentions./);
  await assert.rejects(openClosedWebsiteSurface('website-myworks-opportunities', {
    inspectWebsiteMyworksOpportunities: async () => ({...websiteMyworksOpportunitiesClosed(), signup_sent: true})
  }), /MyWorks opportunities./);
  await assert.rejects(openClosedWebsiteSurface('website-ocia-topics', {
    inspectOciaTopics: async () => ({...ociaTopicsClosed(), topic_published: true})
  }), /OCIA topics./);
  await assert.rejects(openClosedWebsiteSurface('website-privacy-preferences', {
    inspectWebsitePrivacyPreferences: async () => ({...websitePrivacyPreferencesClosed(), preference_saved: true})
  }), /privacy preferences./);
  await assert.rejects(openClosedWebsiteSurface('website-parish-status-events', {
    inspectWebsiteParishStatusEvents: async () => ({...websiteParishStatusEventsClosed(), event_published: true})
  }), /parish status events./);
  await assert.rejects(openClosedWebsiteSurface('website-sacramental-custodians', {
    inspectSacramentalCustodians: async () => ({...sacramentalCustodiansClosed(), custodian_assigned: true})
  }), /sacramental custodians./);
  await assert.rejects(openClosedWebsiteSurface('website-sacramental-offers', {
    inspectSacramentalOffers: async () => ({...sacramentalOffersClosed(), offer_accepted: true})
  }), /sacramental offers./);
  await assert.rejects(openClosedWebsiteSurface('website-sacred-rehearsals', {
    inspectSacredRehearsals: async () => ({...sacredRehearsalsClosed(), rehearsal_scheduled: true})
  }), /sacred music rehearsals./);
  await assert.rejects(openClosedWebsiteSurface('website-sacred-resources', {
    inspectSacredMusicResources: async () => ({...sacredMusicResourcesClosed(), resource_published: true})
  }), /sacred music resources./);
  await assert.rejects(openClosedWebsiteSurface('website-seminary-enrollments', {
    inspectSeminaryEnrollments: async () => ({...seminaryEnrollmentsClosed(), enrollment_sent: true})
  }), /seminary enrollments./);
  await assert.rejects(openClosedWebsiteSurface('website-seminary-resources', {
    inspectSeminaryFormationResources: async () => ({...seminaryFormationResourcesClosed(), resource_published: true})
  }), /seminary resources./);
  await assert.rejects(openClosedWebsiteSurface('website-seminary-reviews', {
    inspectSeminaryReviews: async () => ({...seminaryReviewsClosed(), review_published: true})
  }), /seminary reviews./);
  await assert.rejects(openClosedWebsiteSurface('website-seminary-submissions', {
    inspectSeminarySubmissions: async () => ({...seminarySubmissionsClosed(), submission_sent: true})
  }), /seminary submissions./);
  await assert.rejects(openClosedWebsiteSurface('website-support-resources', {
    inspectSupportToolkitResources: async () => ({...supportToolkitResourcesClosed(), request_sent: true})
  }), /support resources./);
  await assert.rejects(openClosedWebsiteSurface('website-synodal-grants', {
    inspectSynodalGrants: async () => ({...synodalGrantsClosed(), grant_sent: true})
  }), /synodal grants./);
  await assert.rejects(openClosedWebsiteSurface('website-synodal-materials', {
    inspectSynodalMaterials: async () => ({...synodalMaterialsClosed(), material_published: true})
  }), /synodal materials./);
  await assert.rejects(openClosedWebsiteSurface('website-synodal-progress', {
    inspectSynodalConsultationProgress: async () => ({...synodalConsultationProgressClosed(), progress_published: true})
  }), /synodal progress./);
  await assert.rejects(openClosedWebsiteSurface('website-synodal-synthesis', {
    inspectSynodalSynthesis: async () => ({...synodalSynthesisClosed(), synthesis_published: true})
  }), /synodal synthesis./);
  await assert.rejects(openClosedWebsiteSurface('website-translation-issues', {
    inspectTranslationIssues: async () => ({...translationIssuesClosed(), issue_published: true})
  }), /translation issues./);
  await assert.rejects(openClosedWebsiteSurface('website-translation-sources', {
    inspectTranslationSources: async () => ({...translationSourcesClosed(), source_published: true})
  }), /translation sources./);
  await assert.rejects(openClosedWebsiteSurface('website-tribunal-events', {
    inspectTribunalCaseEvents: async () => ({...tribunalCaseEventsClosed(), event_recorded: true})
  }), /tribunal events./);
  await assert.rejects(openClosedWebsiteSurface('website-tribunal-grants', {
    inspectTribunalGrants: async () => ({...tribunalGrantsClosed(), grant_sent: true})
  }), /tribunal grants./);
  await assert.rejects(openClosedWebsiteSurface('website-vault-ip-records', {
    inspectVaultIpRecords: async () => ({...vaultIpRecordsClosed(), record_listed: true})
  }), /vault IP records./);
  await assert.rejects(openClosedWebsiteSurface('website-vocation-communities', {
    inspectVocationCommunities: async () => ({...vocationCommunitiesClosed(), community_published: true})
  }), /vocation communities./);
  await assert.rejects(openClosedWebsiteSurface('website-vocation-directors', {
    inspectVocationDirectors: async () => ({...vocationDirectorsClosed(), inquiry_sent: true})
  }), /vocation directors./);
});

test('0167-0176 and artisan recognition/portfolio inspect stay local and refuse before fetch', async () => {
  const {client, fetched} = adapter();
  const orders = await client.inspectWebsiteOrders();
  const tech = await client.inspectTechnologyOfferings();
  const recognition = await client.inspectArtisanRecognition();
  const portfolio = await client.inspectArtisanPortfolio();
  const privacy = await client.inspectPrivacyHealth();
  assert.deepEqual(orders, websiteOrdersClosed());
  assert.equal(tech.native_apps_listed, false);
  assert.equal(recognition.ranking_public, false);
  assert.equal(portfolio.file_uploaded, false);
  assert.equal(privacy.skip_selector, false);
  assert.equal(privacy.religious_profiling, false);
  await assert.rejects(client.refuseOrderSupport(), /0158-0176/);
  await assert.rejects(client.refuseOrderSupportCreate(), /0158-0176/);
  await assert.rejects(client.refuseOrderConfirmation(), /0158-0176/);
  await assert.rejects(client.refuseOrderShipment(), /0158-0176/);
  await assert.rejects(client.refuseStaffOrders(), /0158-0176/);
  await assert.rejects(client.refuseTechnologyOfferings(), /0158-0176/);
  await assert.rejects(client.refuseArtisanRecognition(), /0158-0176/);
  await assert.rejects(client.refuseArtisanRecognitionConsent(), /0158-0176/);
  await assert.rejects(client.refuseArtisanPortfolio(), /0158-0176/);
  await assert.rejects(client.refuseArtisanPortfolioConsent(), /0158-0176/);
  await assert.rejects(client.refusePrivacyPreferences(), /0158-0176/);
  await assert.rejects(client.refusePrivacyAccessibility(), /0158-0176/);
  await assert.rejects(client.refusePrivacyRevoke(), /0158-0176/);
  await assert.rejects(client.refuseOpsHealth(), /0158-0176/);
  await assert.rejects(client.refuseOpsHealthSnapshots(), /0158-0176/);
  await assert.rejects(client.refuseOpsHealthAlerts(), /0158-0176/);
  await assert.rejects(client.refuseOpsHealthAlert(), /0158-0176/);
  await assert.rejects(client.refuseOpsHealthRollback(), /0158-0176/);
  await assert.rejects(client.refuseMemberOrders(), /0158-0176/);
  await assert.rejects(client.refuseOrderItem(), /0158-0176/);
  await assert.rejects(client.refuseOrderOperation(), /0158-0176/);
  await assert.rejects(client.refuseOrderReturnReviews(), /0158-0176/);
  await assert.rejects(client.refuseAdminArtisanRecognitions(), /0158-0176/);
  await assert.rejects(client.refuseAdminArtisanRecognitionConsent(), /0158-0176/);
  await assert.rejects(client.refuseAdminArtisanPortfolioItems(), /0158-0176/);
  await assert.rejects(client.refuseAdminArtisanPortfolioConsent(), /0158-0176/);
  await assert.rejects(client.refuseAdminArtisanPrivacyIncidents(), /0158-0176/);
  await assert.rejects(client.refuseOpsHealthRollbackGet(), /0158-0176/);
  assert.equal(fetched(), 0);
  assert.equal(WEBSITE_SURFACE_PATHS.orderSupportCase, '/api/app/orders/support-case');
  assert.equal(WEBSITE_SURFACE_PATHS.orderItem, '/api/app/orders/item');
  assert.equal(WEBSITE_SURFACE_PATHS.orderOperation, '/api/app/orders/operation');
  assert.equal(WEBSITE_SURFACE_PATHS.orderReturnReviews, '/api/app/orders/return-reviews');
  assert.equal(WEBSITE_SURFACE_PATHS.artisanRecognitions, '/api/app/artisan/recognitions');
  assert.equal(WEBSITE_SURFACE_PATHS.artisanPortfolio, '/api/app/artisan/portfolio');
  assert.equal(WEBSITE_SURFACE_PATHS.adminArtisanRecognitions, '/api/admin/artisans/recognitions');
  assert.equal(WEBSITE_SURFACE_PATHS.adminArtisanPortfolioItems, '/api/admin/artisans/portfolio-items');
  assert.equal(WEBSITE_SURFACE_PATHS.adminArtisanPrivacyIncidents, '/api/admin/artisans/privacy-incidents');
  assert.equal(WEBSITE_SURFACE_PATHS.safeguardingReports, '/api/app/safeguarding/reports');
  assert.equal(WEBSITE_SURFACE_PATHS.volunteerApplications, '/api/app/volunteer/applications');
  assert.equal(WEBSITE_SURFACE_PATHS.verifiedChecks, '/api/app/verified/checks');
  assert.equal(WEBSITE_SURFACE_PATHS.sacramentalRecords, '/api/app/sacramental-records/requests');
  assert.equal(WEBSITE_SURFACE_PATHS.tribunalCases, '/api/app/tribunal/cases');
  assert.equal(WEBSITE_SURFACE_PATHS.ociaPlans, '/api/app/ocia/plans');
  assert.equal(WEBSITE_SURFACE_PATHS.privacyPreferences, '/api/app/privacy/preferences');
  assert.equal(WEBSITE_SURFACE_PATHS.privacyAccessibility, '/api/app/privacy/accessibility');
  assert.equal(WEBSITE_SURFACE_PATHS.opsHealthRollback, '/api/app/ops-health/rollback-smoke');
  assert.equal(WEBSITE_SURFACE_PATHS.memberOrders, '/api/app/orders');
});

test('local leftover /api/app and /api/admin routes after 0176 refuse before fetch', async () => {
  const leftover = [
    WEBSITE_SURFACE_PATHS.websiteOffertorySavedParishes,
    WEBSITE_SURFACE_PATHS.websiteOffertoryHomeParish,
    WEBSITE_SURFACE_PATHS.websiteOffertoryPastoral,
    WEBSITE_SURFACE_PATHS.websiteRosaryAccount,
    WEBSITE_SURFACE_PATHS.websiteRosarySessions,
    WEBSITE_SURFACE_PATHS.websiteParishCategories,
    WEBSITE_SURFACE_PATHS.websiteParishRequests,
    WEBSITE_SURFACE_PATHS.websiteMyworksProfile,
    WEBSITE_SURFACE_PATHS.websiteMyworksRequests,
    WEBSITE_SURFACE_PATHS.websiteMyworksVolunteer,
    WEBSITE_SURFACE_PATHS.appCatalog,
    WEBSITE_SURFACE_PATHS.appCatalogItem,
    WEBSITE_SURFACE_PATHS.appSession,
    WEBSITE_SURFACE_PATHS.appHome,
    WEBSITE_SURFACE_PATHS.appBootstrap,
    WEBSITE_SURFACE_PATHS.appCheckouts,
    WEBSITE_SURFACE_PATHS.appCartLines,
    WEBSITE_SURFACE_PATHS.appCartQuote,
    WEBSITE_SURFACE_PATHS.appCartSwitch,
    WEBSITE_SURFACE_PATHS.contractorApplications,
    WEBSITE_SURFACE_PATHS.contractorStorefronts,
    WEBSITE_SURFACE_PATHS.adminOffertoryParishes,
    WEBSITE_SURFACE_PATHS.adminOffertoryRefunds,
    WEBSITE_SURFACE_PATHS.adminArtisanAssignments,
    WEBSITE_SURFACE_PATHS.hebrewCatalogPreview,
    WEBSITE_SURFACE_PATHS.catholicCatalogPreview
  ];
  const {client, fetched} = adapter();
  assert.equal(leftoverWebsiteClosed().checkout_executed, false);
  assert.equal(leftoverWebsiteClosed().hebrew_goods_invented, false);
  const opened = await openClosedWebsiteSurface('leftover-website', client);
  assert.equal(opened.empty, true);
  assert.equal(opened.route, 'leftover-website');
  await assert.rejects(client.refuseWebsiteOffertory(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteOffertoryHome(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteOffertoryPastoral(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteRosary(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteRosarySessions(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteParish(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteParishRequests(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteMyworks(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteMyworksRequests(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteMyworksVolunteer(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteCatalog(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteCatalogItem(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteSession(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteHome(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteBootstrap(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteCheckouts(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteCartLines(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteCartQuote(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteCartSwitch(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteContractor(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteContractorStorefronts(), /0158-0176/);
  await assert.rejects(client.refuseAdminOffertory(), /0158-0176/);
  await assert.rejects(client.refuseAdminOffertoryRefunds(), /0158-0176/);
  await assert.rejects(client.refuseAdminArtisanAssignments(), /0158-0176/);
  await assert.rejects(client.refuseHebrewCatalogPreview(), /0158-0176/);
  await assert.rejects(client.refuseCatholicCatalogPreview(), /0158-0176/);
  const safeguarding = await client.inspectSafeguarding();
  const volunteer = await client.inspectVolunteerApplications();
  const verified = await client.inspectVerifiedChecks();
  const sacramental = await client.inspectSacramentalRecords();
  const tribunal = await client.inspectTribunalCases();
  const ocia = await client.inspectOciaPlans();
  assert.deepEqual(safeguarding, safeguardingClosed());
  assert.equal(volunteer.volunteer_dispatched, false);
  assert.equal(verified.kyc_executed, false);
  assert.equal(sacramental.record_released, false);
  assert.equal(tribunal.filing_sent, false);
  assert.equal(ocia.inquiry_sent, false);
  assert.equal((await client.inspectSacramentalScheduling()).offering_booked, false);
  assert.equal((await client.inspectFactChecker()).verdict_published, false);
  assert.equal((await client.inspectEthicsProjects()).comparison_published, false);
  assert.equal((await client.inspectAssistanceTriage()).aid_promised, false);
  assert.equal((await client.inspectDisabilityAccommodation()).accommodation_promised, false);
  assert.equal((await client.inspectSupportToolkit()).request_sent, false);
  assert.equal((await client.inspectCatholicCharities()).donation_executed, false);
  assert.equal((await client.inspectCyberCoach()).check_executed, false);
  assert.equal((await client.inspectParishAccessibility()).live_wcag_claimed, false);
  assert.equal((await client.inspectArtisanBenefits()).payment_executed, false);
  assert.equal((await client.inspectArtisanSupport()).grant_paid, false);
  assert.equal((await client.inspectFamilyCalendar()).live_sync, false);
  assert.equal((await client.inspectFamilyReunions()).invitation_sent, false);
  assert.equal((await client.inspectFamilyBallots()).ballot_cast, false);
  assert.equal((await client.inspectWebsiteMembers()).identity_changed, false);
  assert.equal((await client.inspectPasswordChange()).password_changed, false);
  assert.equal((await client.inspectHealthcareEthics()).finding_published, false);
  assert.equal((await client.inspectTranslationProjects()).translation_published, false);
  assert.equal((await client.inspectFormationJournal()).entry_sealed, false);
  assert.equal((await client.inspectAiLiteracy()).certificate_issued, false);
  assert.equal((await client.inspectEcumenicalResearch()).review_published, false);
  assert.equal((await client.inspectCanonLaw()).decision_issued, false);
  assert.equal((await client.inspectVocationInquiries()).inquiry_sent, false);
  assert.equal((await client.inspectEvangelization()).referral_sent, false);
  assert.equal((await client.inspectFinancialIntegrity()).report_published, false);
  assert.equal((await client.inspectMarketplaceListings()).listing_published, false);
  assert.equal((await client.inspectMarketplaceListings()).native_apps_listed, false);
  assert.equal((await client.inspectMarketplaceListings()).hebrew_goods_invented, false);
  assert.equal((await client.inspectFamilyInvitations()).invitation_sent, false);
  assert.equal((await client.inspectFamilyHouseholds()).membership_changed, false);
  assert.equal((await client.inspectFamilyMemorials()).memorial_published, false);
  assert.equal((await client.inspectFamilyArchive()).record_released, false);
  assert.equal((await client.inspectFamilyForum()).post_published, false);
  assert.equal((await client.inspectFamilyTimelines()).timeline_published, false);
  assert.equal((await client.inspectFamilyTree()).relationship_changed, false);
  assert.equal((await client.inspectFamilyPeople()).person_published, false);
  assert.equal((await client.inspectVaultDocuments()).file_bytes_stored, 0);
  assert.equal((await client.inspectVaultDocuments()).upload_accepted, false);
  assert.equal((await client.inspectVaultDocuments()).bytes_downloaded, false);
  assert.equal((await client.inspectArtisanWorkspace()).assignment_dispatched, false);
  assert.equal((await client.inspectArtisanAssignments()).assignment_dispatched, false);
  assert.equal((await client.inspectArtisanSkills()).enrollment_sent, false);
  assert.equal((await client.inspectClergyOffice()).appointment_sent, false);
  assert.equal((await client.inspectSeminaryPrograms()).enrollment_sent, false);
  assert.equal((await client.inspectSacredMusic()).plan_published, false);
  assert.equal((await client.inspectHomilyPackets()).packet_published, false);
  assert.equal((await client.inspectLiturgicalPlans()).plan_approved, false);
  assert.equal((await client.inspectInstituteCollections()).record_published, false);
  assert.equal((await client.inspectHeritageSites()).site_published, false);
  assert.equal((await client.inspectAdorationSchedules()).commitment_booked, false);
  assert.equal((await client.inspectFacilitiesOrders()).work_dispatched, false);
  assert.equal((await client.inspectSynodalConsultations()).response_sent, false);
  assert.equal((await client.inspectCrisisIncidents()).alert_sent, false);
  assert.equal((await client.inspectCurialDrafts()).draft_published, false);
  assert.equal((await client.inspectAppointmentDossiers()).finding_published, false);
  assert.equal((await client.inspectVaultFolders()).upload_accepted, false);
  assert.equal((await client.inspectArtisanAbilities()).ability_used, false);
  assert.equal((await client.inspectArtisanHelps()).help_sent, false);
  assert.equal((await client.inspectArtisanSchedules()).schedule_changed, false);
  assert.equal((await client.inspectArtisanSubmissions()).submission_sent, false);
  assert.equal((await client.inspectArtisanTimes()).time_submitted, false);
  assert.equal((await client.inspectCharityPrograms()).inquiry_sent, false);
  assert.equal((await client.inspectAccessibilityFacts()).live_wcag_claimed, false);
  assert.equal((await client.inspectVolunteerCompletions()).completion_sent, false);
  assert.equal((await client.inspectVerifiedAnnouncements()).announcement_sent, false);
  assert.equal((await client.inspectSupportGuides()).request_sent, false);
  assert.equal((await client.inspectOciaPrograms()).inquiry_sent, false);
  assert.equal((await client.inspectLanguageResources()).publication_sent, false);
  assert.equal((await client.inspectManuscriptWorks()).transcription_published, false);
  assert.equal((await client.inspectSacredWorks()).work_published, false);
  assert.equal((await client.inspectHomilyWorks()).work_published, false);
  assert.equal((await client.inspectSafeguardingResources()).referral_sent, false);
  assert.equal((await client.inspectVerifiedReviews()).review_published, false);
  assert.equal((await client.inspectCharityComparisons()).comparison_published, false);
  assert.equal((await client.inspectEthicsDocuments()).document_published, false);
  assert.equal((await client.inspectFactSources()).verdict_published, false);
  assert.equal((await client.inspectTribunalDocuments()).filing_sent, false);
  assert.equal((await client.inspectHeritageArtifacts()).artifact_published, false);
  assert.equal((await client.inspectInstituteRecords()).record_published, false);
  assert.equal((await client.inspectAdorationPreferences()).commitment_booked, false);
  assert.equal((await client.inspectFacilitiesMeters()).reading_submitted, false);
  assert.equal((await client.inspectFormationGoals()).goal_sealed, false);
  assert.equal((await client.inspectHealthcareFindings()).finding_published, false);
  assert.equal((await client.inspectArchiveRightsWorks()).license_granted, false);
  assert.equal((await client.inspectVolunteerNotifications()).notice_sent, false);
  assert.equal((await client.inspectContractorListings()).listing_published, false);
  assert.equal((await client.inspectAdorationCommitments()).commitment_booked, false);
  assert.equal((await client.inspectAccessibilityRequests()).accommodation_promised, false);
  assert.equal((await client.inspectClergyAppointments()).appointment_sent, false);
  assert.equal((await client.inspectCrisisAlerts()).alert_sent, false);
  assert.equal((await client.inspectCyberChecks()).check_executed, false);
  assert.equal((await client.inspectDisabilityPlans()).plan_published, false);
  assert.equal((await client.inspectEvangelizationResources()).resource_sent, false);
  assert.equal((await client.inspectFormationCheckins()).checkin_sent, false);
  assert.equal((await client.inspectHealthcareDirectives()).directive_published, false);
  assert.equal((await client.inspectSafeguardingReferrals()).referral_sent, false);
  assert.equal((await client.inspectSeminaryAssignments()).assignment_dispatched, false);
  assert.equal((await client.inspectVocationPaths()).inquiry_sent, false);
  assert.equal((await client.inspectAdorationOffers()).offer_accepted, false);
  assert.equal((await client.inspectAdorationReminders()).reminder_sent, false);
  assert.equal((await client.inspectArchiveRightsLicenses()).license_granted, false);
  assert.equal((await client.inspectArtisanAssessments()).assessment_sent, false);
  assert.equal((await client.inspectAssistanceReferrals()).referral_sent, false);
  assert.equal((await client.inspectCharityInquiries()).inquiry_sent, false);
  assert.equal((await client.inspectContractorArtists()).profile_published, false);
  assert.equal((await client.inspectCrisisReports()).report_sent, false);
  assert.equal((await client.inspectFacilitiesReadings()).reading_submitted, false);
  assert.equal((await client.inspectFamilyComments()).comment_published, false);
  assert.equal((await client.inspectFinancialReports()).report_published, false);
  assert.equal((await client.inspectOciaInquiries()).inquiry_sent, false);
  assert.equal((await client.inspectAdorationSubstitutes()).substitute_booked, false);
  assert.equal((await client.inspectAiLessons()).certificate_issued, false);
  assert.equal((await client.inspectAppointmentFindings()).finding_published, false);
  assert.equal((await client.inspectArchiveRightsTerms()).term_accepted, false);
  assert.equal((await client.inspectArtisanModules()).module_published, false);
  assert.equal((await client.inspectCanonSources()).source_published, false);
  assert.equal((await client.inspectClergyTasks()).task_sent, false);
  assert.equal((await client.inspectContractorAvailabilities()).availability_published, false);
  assert.equal((await client.inspectDisabilityResources()).resource_sent, false);
  assert.equal((await client.inspectFamilyProposals()).proposal_sent, false);
  assert.equal((await client.inspectFormationProgress()).progress_published, false);
  assert.equal((await client.inspectVaultApprovals()).approval_sent, false);
  assert.equal((await client.inspectAccessibilityParishes()).parish_published, false);
  assert.equal((await client.inspectAiExercises()).exercise_submitted, false);
  assert.equal((await client.inspectAppointmentStages()).stage_advanced, false);
  assert.equal((await client.inspectArchiveRightsPermissions()).permission_granted, false);
  assert.equal((await client.inspectArtisanEnrollments()).enrollment_sent, false);
  assert.equal((await client.inspectCanonProvisions()).provision_published, false);
  assert.equal((await client.inspectClergyDrafts()).draft_sent, false);
  assert.equal((await client.inspectContractorProtections()).protection_published, false);
  assert.equal((await client.inspectCrisisTasks()).task_dispatched, false);
  assert.equal((await client.inspectEcumenicalSources()).source_published, false);
  assert.equal((await client.inspectEthicsComparisons()).comparison_published, false);
  assert.equal((await client.inspectFamilyRelationships()).relationship_changed, false);
  assert.equal((await client.inspectCurialFindings()).finding_published, false);
  assert.equal((await client.inspectEvangelizationPackets()).packet_sent, false);
  assert.equal((await client.inspectFacilitiesReports()).report_published, false);
  assert.equal((await client.inspectHeritageNeeds()).need_published, false);
  assert.equal((await client.inspectHomilyPassages()).passage_published, false);
  assert.equal((await client.inspectInstituteContributions()).contribution_published, false);
  assert.equal((await client.inspectLiturgicalNorms()).norm_published, false);
  assert.equal((await client.inspectSacramentalOfferings()).offering_booked, false);
  assert.equal((await client.inspectSacredEnsembles()).ensemble_published, false);
  assert.equal((await client.inspectSeminaryModules()).module_published, false);
  assert.equal((await client.inspectSynodalResponses()).response_sent, false);
  assert.equal((await client.inspectTranslationTerms()).term_published, false);
  assert.equal((await client.inspectAccessibilityCaptions()).caption_published, false);
  assert.equal((await client.inspectAiAttempts()).attempt_submitted, false);
  assert.equal((await client.inspectAppointmentGrants()).grant_sent, false);
  assert.equal((await client.inspectArchiveAssertions()).assertion_published, false);
  assert.equal((await client.inspectArtisanInstructions()).instruction_sent, false);
  assert.equal((await client.inspectAssistanceMinistries()).ministry_assigned, false);
  assert.equal((await client.inspectCanonFlags()).flag_published, false);
  assert.equal((await client.inspectClergyOffers()).offer_sent, false);
  assert.equal((await client.inspectContractorCustomizations()).customization_published, false);
  assert.equal((await client.inspectCurialMatters()).matter_published, false);
  assert.equal((await client.inspectDisabilityAppeals()).appeal_sent, false);
  assert.equal((await client.inspectEcumenicalReviews()).review_published, false);
  assert.equal((await client.inspectAppointmentRequirementSets()).requirement_published, false);
  assert.equal((await client.inspectAppointmentTransitions()).transition_recorded, false);
  assert.equal((await client.inspectArchiveChecks()).check_recorded, false);
  assert.equal((await client.inspectArchiveMessages()).message_sent, false);
  assert.equal((await client.inspectVerificationInconsistencies()).finding_published, false);
  assert.equal((await client.inspectArtisanSkillProgress()).progress_published, false);
  assert.equal((await client.inspectArtisanSupportMessages()).message_sent, false);
  assert.equal((await client.inspectAssistanceDecisions()).decision_issued, false);
  assert.equal((await client.inspectDisabilityProfiles()).profile_published, false);
  assert.equal((await client.inspectEvangelizationContacts()).contact_sent, false);
  assert.equal((await client.inspectFactReviews()).verdict_published, false);
  assert.equal((await client.inspectFamilyHouseholdMembers()).membership_changed, false);
  assert.equal((await client.inspectCurialPrecedents()).precedent_published, false);
  assert.equal((await client.inspectCurialRevisions()).revision_published, false);
  assert.equal((await client.inspectEvangelizationQuestions()).question_sent, false);
  assert.equal((await client.inspectFacilitiesTransitions()).transition_recorded, false);
  assert.equal((await client.inspectFamilyMemories()).memory_published, false);
  assert.equal((await client.inspectReunionExpenses()).expense_recorded, false);
  assert.equal((await client.inspectReunionLocations()).location_published, false);
  assert.equal((await client.inspectFinancialAnomalies()).anomaly_published, false);
  assert.equal((await client.inspectFinancialFunds()).fund_changed, false);
  assert.equal((await client.inspectFormationJournalStatus()).status_published, false);
  assert.equal((await client.inspectHeritageEntries()).entry_published, false);
  assert.equal((await client.inspectHomilyEditions()).edition_published, false);
  assert.equal((await client.inspectVerificationSegments()).segment_published, false);
  assert.equal((await client.inspectHeritageInventories()).inventory_published, false);
  assert.equal((await client.inspectPatristicPassages()).passage_published, false);
  assert.equal((await client.inspectInstituteLists()).institute_published, false);
  assert.equal((await client.inspectLanguageContributions()).contribution_published, false);
  assert.equal((await client.inspectLanguagePublications()).publication_sent, false);
  assert.equal((await client.inspectLanguageReviews()).review_published, false);
  assert.equal((await client.inspectLiturgicalItems()).item_published, false);
  assert.equal((await client.inspectLiturgicalPassages()).passage_published, false);
  assert.equal((await client.inspectWebsiteMyworksChurches()).directory_published, false);
  assert.equal((await client.inspectWebsiteMyworksIntentions()).intention_submitted, false);
  assert.equal((await client.inspectWebsiteMyworksOpportunities()).signup_sent, false);
  assert.equal((await client.inspectOciaTopics()).topic_published, false);
  assert.equal((await client.inspectWebsitePrivacyPreferences()).preference_saved, false);
  assert.equal((await client.inspectWebsiteParishStatusEvents()).event_published, false);
  assert.equal((await client.inspectSacramentalCustodians()).custodian_assigned, false);
  assert.equal((await client.inspectSacramentalOffers()).offer_accepted, false);
  assert.equal((await client.inspectSacredRehearsals()).rehearsal_scheduled, false);
  assert.equal((await client.inspectSacredMusicResources()).resource_published, false);
  assert.equal((await client.inspectSeminaryEnrollments()).enrollment_sent, false);
  assert.equal((await client.inspectSeminaryFormationResources()).resource_published, false);
  assert.equal((await client.inspectSeminaryReviews()).review_published, false);
  assert.equal((await client.inspectSeminarySubmissions()).submission_sent, false);
  assert.equal((await client.inspectSupportToolkitResources()).request_sent, false);
  assert.equal((await client.inspectSynodalGrants()).grant_sent, false);
  assert.equal((await client.inspectSynodalMaterials()).material_published, false);
  assert.equal((await client.inspectSynodalConsultationProgress()).progress_published, false);
  assert.equal((await client.inspectSynodalSynthesis()).synthesis_published, false);
  assert.equal((await client.inspectTranslationIssues()).issue_published, false);
  assert.equal((await client.inspectTranslationSources()).source_published, false);
  assert.equal((await client.inspectTribunalCaseEvents()).event_recorded, false);
  assert.equal((await client.inspectTribunalGrants()).grant_sent, false);
  assert.equal((await client.inspectVaultIpRecords()).record_listed, false);
  assert.equal((await client.inspectVocationCommunities()).community_published, false);
  assert.equal((await client.inspectVocationDirectors()).inquiry_sent, false);
  assert.equal((await client.inspectSynodalGrants()).live_payment_executed, false);
  assert.equal((await client.inspectSynodalMaterials()).file_bytes_stored, 0);
  assert.equal((await client.inspectTribunalGrants()).live_payment_executed, false);
  assert.equal((await client.inspectVaultIpRecords()).file_bytes_stored, 0);
  assert.equal((await client.inspectVaultIpRecords()).bytes_downloaded, false);
  assert.equal((await client.inspectVocationCommunities()).inquiry_sent, false);
  assert.equal((await client.inspectOciaTopics()).inquiry_sent, false);
  assert.equal((await client.inspectWebsiteParishStatusEvents()).notice_sent, false);
  assert.equal((await client.inspectSacredMusicResources()).file_bytes_stored, 0);
  assert.equal((await client.inspectSeminaryFormationResources()).bytes_downloaded, false);
  assert.equal((await client.inspectVerificationSegments()).file_bytes_stored, 0);
  assert.equal((await client.inspectHeritageInventories()).bytes_downloaded, false);
  assert.equal((await client.inspectWebsiteMyworksChurches()).native_apps_listed, false);
  assert.equal((await client.inspectWebsiteMyworksIntentions()).native_apps_listed, false);
  assert.equal((await client.inspectWebsiteMyworksOpportunities()).dispatch, false);
  assert.equal((await client.inspectFacilitiesTransitions()).work_dispatched, false);
  assert.equal((await client.inspectFamilyMemories()).file_bytes_stored, 0);
  assert.equal((await client.inspectReunionExpenses()).live_payment_executed, false);
  assert.equal((await client.inspectFinancialFunds()).live_payment_executed, false);
  assert.equal((await client.inspectHeritageEntries()).bytes_downloaded, false);
  assert.equal((await client.inspectArchiveChecks()).file_bytes_stored, 0);
  assert.equal((await client.inspectArchiveMessages()).bytes_downloaded, false);
  assert.equal((await client.inspectVerificationInconsistencies()).upload_accepted, false);
  assert.equal((await client.inspectAssistanceDecisions()).aid_promised, false);
  assert.equal((await client.inspectDisabilityProfiles()).accommodation_promised, false);
  assert.equal((await client.inspectAccessibilityCaptions()).file_bytes_stored, 0);
  assert.equal((await client.inspectAccessibilityCaptions()).live_wcag_claimed, false);
  assert.equal((await client.inspectAiAttempts()).certificate_issued, false);
  assert.equal((await client.inspectArchiveAssertions()).bytes_downloaded, false);
  assert.equal((await client.inspectAssistanceMinistries()).aid_promised, false);
  assert.equal((await client.inspectContractorCustomizations()).kyc_executed, false);
  assert.equal((await client.inspectDisabilityAppeals()).accommodation_promised, false);
  assert.equal((await client.inspectFacilitiesReports()).work_dispatched, false);
  assert.equal((await client.inspectHeritageNeeds()).file_bytes_stored, 0);
  assert.equal((await client.inspectHeritageNeeds()).bytes_downloaded, false);
  assert.equal((await client.inspectSeminaryModules()).enrollment_sent, false);
  assert.equal((await client.inspectAccessibilityParishes()).live_wcag_claimed, false);
  assert.equal((await client.inspectAiExercises()).certificate_issued, false);
  assert.equal((await client.inspectArchiveRightsPermissions()).file_bytes_stored, 0);
  assert.equal((await client.inspectContractorProtections()).kyc_executed, false);
  assert.equal((await client.inspectCrisisTasks()).dispatch, false);
  assert.equal((await client.inspectArchiveRightsTerms()).file_bytes_stored, 0);
  assert.equal((await client.inspectVaultApprovals()).bytes_downloaded, false);
  assert.equal((await client.inspectContractorAvailabilities()).kyc_executed, false);
  assert.equal((await client.inspectContractorAvailabilities()).native_apps_listed, false);
  assert.equal((await client.inspectDisabilityResources()).accommodation_promised, false);
  assert.equal((await client.inspectArchiveRightsLicenses()).file_bytes_stored, 0);
  assert.equal((await client.inspectAssistanceReferrals()).aid_promised, false);
  assert.equal((await client.inspectCharityInquiries()).donation_executed, false);
  assert.equal((await client.inspectContractorArtists()).kyc_executed, false);
  assert.equal((await client.inspectContractorArtists()).native_apps_listed, false);
  assert.equal((await client.inspectCrisisReports()).dispatch, false);
  assert.equal((await client.inspectFinancialReports()).live_payment_executed, false);
  assert.equal((await client.inspectCrisisAlerts()).dispatch, false);
  assert.equal((await client.inspectArchiveRightsWorks()).file_bytes_stored, 0);
  assert.equal((await client.inspectContractorListings()).kyc_executed, false);
  assert.equal((await client.inspectContractorListings()).native_apps_listed, false);
  assert.equal((await client.inspectManuscriptWorks()).file_bytes_stored, 0);
  assert.equal((await client.inspectHeritageArtifacts()).file_bytes_stored, 0);
  assert.equal((await client.inspectVaultFolders()).file_bytes_stored, 0);
  assert.equal((await openClosedWebsiteSurface('website-charities', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-cyber-coach', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-parish-accessibility', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-artisan-benefits', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-artisan-support', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-family-calendar', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-family-reunions', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-family-ballots', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-members', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-password', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-healthcare', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-translation', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-formation', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-ai-literacy', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-ecumenical', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-canon-law', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-vocation', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-evangelization', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-financial', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-marketplace', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-family-invitations', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-family-households', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-family-memorials', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-family-archive', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-family-forum', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-family-timelines', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-family-tree', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-family-people', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-vault-documents', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-artisan-workspace', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-artisan-assignments', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-artisan-skills', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-clergy-office', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-seminary', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-sacred-music', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-homily', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-rubrics', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-institute', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-heritage', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-adoration', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-facilities', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-synod', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-crisis', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-curial', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-dossiers', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-vault-folders', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-artisan-abilities', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-artisan-helps', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-artisan-schedules', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-artisan-submissions', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-artisan-times', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-charity-programs', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-accessibility-facts', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-volunteer-completions', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-announcements', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-support-guides', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-ocia-programs', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-language', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-manuscripts', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-sacred-works', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-homily-works', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-safeguarding-resources', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-verified-reviews', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-charity-comparisons', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-ethics-documents', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-fact-sources', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-tribunal-documents', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-heritage-artifacts', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-institute-records', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-adoration-preferences', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-facilities-meters', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-formation-goals', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-healthcare-findings', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-archive-rights', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-volunteer-notices', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-contractor-listings', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-adoration-commitments', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-accessibility-requests', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-clergy-appointments', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-crisis-alerts', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-cyber-checks', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-disability-plans', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-evangelization-resources', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-formation-checkins', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-healthcare-directives', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-safeguarding-referrals', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-seminary-assignments', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-vocation-paths', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-adoration-offers', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-adoration-reminders', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-archive-licenses', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-artisan-assessments', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-assistance-referrals', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-charity-inquiries', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-contractor-artists', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-crisis-reports', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-facilities-readings', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-family-comments', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-financial-reports', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-ocia-inquiries', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-adoration-substitutes', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-ai-lessons', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-appointment-findings', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-archive-terms', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-artisan-modules', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-canon-sources', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-clergy-tasks', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-contractor-availability', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-disability-resources', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-family-proposals', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-formation-progress', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-vault-approvals', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-accessibility-parishes', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-ai-exercises', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-appointment-stages', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-archive-permissions', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-artisan-enrollments', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-canon-provisions', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-clergy-drafts', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-contractor-protections', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-crisis-tasks', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-ecumenical-sources', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-ethics-comparisons', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-family-relationships', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-curial-findings', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-evangelization-packets', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-facilities-reports', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-heritage-needs', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-homily-passages', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-institute-contributions', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-liturgical-norms', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-sacramental-offerings', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-sacred-ensembles', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-seminary-modules', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-synodal-responses', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-translation-terms', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-accessibility-captions', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-ai-attempts', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-appointment-grants', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-archive-assertions', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-artisan-instructions', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-assistance-ministries', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-canon-flags', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-clergy-offers', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-contractor-customizations', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-curial-matters', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-disability-appeals', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-ecumenical-reviews', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-appointment-requirements', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-appointment-transitions', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-archive-checks', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-archive-messages', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-verification-gaps', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-artisan-progress', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-artisan-support-messages', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-assistance-decisions', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-disability-profiles', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-evangelization-contacts', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-fact-reviews', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-family-members', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-curial-precedents', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-curial-revisions', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-evangelization-questions', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-facilities-transitions', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-family-memories', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-reunion-expenses', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-reunion-locations', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-financial-anomalies', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-financial-funds', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-formation-status', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-heritage-entries', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-homily-editions', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-verification-segments', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-heritage-inventories', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-patristic-passages', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-institute-lists', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-language-contributions', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-language-publications', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-language-reviews', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-liturgical-items', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-liturgical-passages', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-myworks-churches', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-myworks-intentions', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-myworks-opportunities', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-ocia-topics', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-privacy-preferences', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-parish-status-events', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-sacramental-custodians', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-sacramental-offers', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-sacred-rehearsals', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-sacred-resources', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-seminary-enrollments', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-seminary-resources', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-seminary-reviews', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-seminary-submissions', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-support-resources', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-synodal-grants', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-synodal-materials', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-synodal-progress', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-synodal-synthesis', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-translation-issues', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-translation-sources', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-tribunal-events', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-tribunal-grants', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-vault-ip-records', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-vocation-communities', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-vocation-directors', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-scheduling', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-fact-checker', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-ethics', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-triage', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-disability', client)).empty, true);
  assert.equal((await openClosedWebsiteSurface('website-support', client)).empty, true);
  const openedSafeguarding = await openClosedWebsiteSurface('website-safeguarding', client);
  assert.equal(openedSafeguarding.empty, true);
  assert.equal(openedSafeguarding.route, 'website-safeguarding');
  await assert.rejects(client.refuseWebsiteSafeguarding(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteVolunteer(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteVerified(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteSacramental(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteSacramentalScheduling(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteFactChecker(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteEthics(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteTribunal(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteOcia(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteAssistanceTriage(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteDisability(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteSupportToolkit(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteCatholicCharities(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteCyberCoach(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteAccessibilityParish(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteArtisanBenefits(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteArtisanSupport(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteFamilyCalendar(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteFamilyReunions(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteFamilyBallots(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteMembers(), /0158-0176/);
  await assert.rejects(client.refuseWebsitePasswordChange(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteHealthcareEthics(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteTranslation(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteFormationJournal(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteAiLiteracy(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteEcumenical(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteCanonLaw(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteVocation(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteEvangelization(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteFinancialIntegrity(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteMarketplace(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteFamilyInvitations(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteFamilyHouseholds(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteFamilyMemorials(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteFamilyArchive(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteFamilyForum(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteFamilyTimelines(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteFamilyTree(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteFamilyPeople(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteVaultDocuments(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteArtisanWorkspace(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteArtisanAssignments(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteArtisanSkills(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteClergyOffice(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteSeminary(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteSacredMusic(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteHomily(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteRubrics(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteInstitute(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteHeritage(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteAdoration(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteFacilities(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteSynod(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteCrisis(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteCurial(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteDossiers(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteVaultFolders(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteArtisanAbilities(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteArtisanHelps(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteArtisanSchedules(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteArtisanSubmissions(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteArtisanTimes(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteCharityPrograms(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteAccessibilityFacts(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteVolunteerCompletions(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteAnnouncements(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteSupportGuides(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteOciaPrograms(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteLanguage(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteManuscripts(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteSacredWorks(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteHomilyWorks(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteSafeguardingResources(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteVerifiedReviews(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteCharityComparisons(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteEthicsDocuments(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteFactSources(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteTribunalDocuments(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteHeritageArtifacts(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteInstituteRecords(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteAdorationPreferences(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteFacilitiesMeters(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteFormationGoals(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteHealthcareFindings(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteArchiveRights(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteVolunteerNotifications(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteContractorListings(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteAdorationCommitments(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteAccessibilityRequests(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteClergyAppointments(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteCrisisAlerts(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteCyberChecks(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteDisabilityPlans(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteEvangelizationResources(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteFormationCheckins(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteHealthcareDirectives(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteSafeguardingReferrals(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteSeminaryAssignments(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteVocationPaths(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteAdorationOffers(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteAdorationReminders(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteArchiveLicenses(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteArtisanAssessments(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteAssistanceReferrals(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteCharityInquiries(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteContractorArtists(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteCrisisReports(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteFacilitiesReadings(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteFamilyComments(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteFinancialReports(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteOciaInquiries(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteAdorationSubstitutes(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteAiLessons(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteAppointmentFindings(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteArchiveTerms(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteArtisanModules(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteCanonSources(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteClergyTasks(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteContractorAvailabilities(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteDisabilityResources(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteFamilyProposals(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteFormationProgress(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteVaultApprovals(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteAccessibilityParishes(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteAiExercises(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteAppointmentStages(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteArchivePermissions(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteArtisanEnrollments(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteCanonProvisions(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteClergyDrafts(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteContractorProtections(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteCrisisTasks(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteEcumenicalSources(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteEthicsComparisons(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteFamilyRelationships(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteCurialFindings(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteEvangelizationPackets(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteFacilitiesReports(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteHeritageNeeds(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteHomilyPassages(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteInstituteContributions(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteLiturgicalNorms(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteSacramentalOfferings(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteSacredEnsembles(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteSeminaryModules(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteSynodalResponses(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteTranslationTerms(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteAccessibilityCaptions(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteAiAttempts(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteAppointmentGrants(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteArchiveAssertions(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteArtisanInstructions(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteAssistanceMinistries(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteCanonFlags(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteClergyOffers(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteContractorCustomizations(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteCurialMatters(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteDisabilityAppeals(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteEcumenicalReviews(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteAppointmentRequirements(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteAppointmentTransitions(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteArchiveChecks(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteArchiveMessages(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteVerificationGaps(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteArtisanProgress(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteArtisanSupportMessages(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteAssistanceDecisions(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteDisabilityProfiles(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteEvangelizationContacts(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteFactReviews(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteFamilyMembers(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteCurialPrecedents(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteCurialRevisions(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteEvangelizationQuestions(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteFacilitiesTransitions(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteFamilyMemories(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteReunionExpenses(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteReunionLocations(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteFinancialAnomalies(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteFinancialFunds(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteFormationStatus(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteHeritageEntries(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteHomilyEditions(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteVerificationSegments(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteHeritageInventories(), /0158-0176/);
  await assert.rejects(client.refuseWebsitePatristicPassages(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteInstituteLists(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteLanguageContributions(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteLanguagePublications(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteLanguageReviews(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteLiturgicalItems(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteLiturgicalPassages(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteMyworksChurches(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteMyworksIntentions(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteMyworksOpportunities(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteOciaTopics(), /0158-0176/);
  await assert.rejects(client.refuseWebsitePrivacyPreferences(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteParishStatusEvents(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteSacramentalCustodians(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteSacramentalOffers(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteSacredRehearsals(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteSacredResources(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteSeminaryEnrollments(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteSeminaryResources(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteSeminaryReviews(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteSeminarySubmissions(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteSupportResources(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteSynodalGrants(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteSynodalMaterials(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteSynodalProgress(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteSynodalSynthesis(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteTranslationIssues(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteTranslationSources(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteTribunalEvents(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteTribunalGrants(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteVaultIpRecords(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteVocationCommunities(), /0158-0176/);
  await assert.rejects(client.refuseWebsiteVocationDirectors(), /0158-0176/);
  assert.equal(fetched(), 0);
  assert.deepEqual(leftover, [
    '/api/app/offertory/saved-parishes',
    '/api/app/offertory/home-parish',
    '/api/app/offertory/pastoral-requests',
    '/api/app/rosary/account',
    '/api/app/rosary/prayer-sessions',
    '/api/app/parish-assistance/categories',
    '/api/app/parish-assistance/requests',
    '/api/app/myworks/profile',
    '/api/app/myworks/requests',
    '/api/app/myworks/volunteer-signups',
    '/api/app/catalog',
    '/api/app/catalog/item',
    '/api/app/session',
    '/api/app/home',
    '/api/app/bootstrap',
    '/api/app/checkouts',
    '/api/app/cart/lines',
    '/api/app/cart/quote',
    '/api/app/cart/switch',
    '/api/app/contractor/applications',
    '/api/app/contractor/storefronts',
    '/api/admin/offertory/parishes',
    '/api/admin/offertory/refunds',
    '/api/admin/artisans/assignments',
    '/api/admin/storefronts/hebrew-jewish/catalog-preview',
    '/api/admin/storefronts/catholic-christian/catalog-preview'
  ]);
});

test('origin leftover /api/app and /api/admin routes after 0176 refuse before fetch', async () => {
  const leftover = [
    WEBSITE_SURFACE_PATHS.orderItem,
    WEBSITE_SURFACE_PATHS.orderOperation,
    WEBSITE_SURFACE_PATHS.orderReturnReviews,
    WEBSITE_SURFACE_PATHS.adminArtisanRecognitions,
    WEBSITE_SURFACE_PATHS.adminArtisanRecognitionConsent,
    WEBSITE_SURFACE_PATHS.adminArtisanPortfolioItems,
    WEBSITE_SURFACE_PATHS.adminArtisanPortfolioConsent,
    WEBSITE_SURFACE_PATHS.adminArtisanPrivacyIncidents
  ];
  const {client, fetched} = adapter();
  assert.equal(websiteOrdersClosed().return_review_processed, false);
  await assert.rejects(client.refuseOrderItem(), /0158-0176/);
  await assert.rejects(client.refuseOrderOperation(), /0158-0176/);
  await assert.rejects(client.refuseOrderReturnReviews(), /0158-0176/);
  await assert.rejects(client.refuseAdminArtisanRecognitions(), /0158-0176/);
  await assert.rejects(client.refuseAdminArtisanRecognitionConsent(), /0158-0176/);
  await assert.rejects(client.refuseAdminArtisanPortfolioItems(), /0158-0176/);
  await assert.rejects(client.refuseAdminArtisanPortfolioConsent(), /0158-0176/);
  await assert.rejects(client.refuseAdminArtisanPrivacyIncidents(), /0158-0176/);
  await assert.rejects(client.refuseOpsHealthRollbackGet(), /0158-0176/);
  assert.equal(fetched(), 0);
  assert.deepEqual(leftover, [
    '/api/app/orders/item',
    '/api/app/orders/operation',
    '/api/app/orders/return-reviews',
    '/api/admin/artisans/recognitions',
    '/api/admin/artisans/recognition-consent',
    '/api/admin/artisans/portfolio-items',
    '/api/admin/artisans/portfolio-consent',
    '/api/admin/artisans/privacy-incidents'
  ]);
});

test('leftover non-collection /api/app item paths refuse before fetch from one table', async () => {
  const {client, fetched} = adapter();
  assert.ok(LEFTOVER_ITEM_PATHS.length > 200);
  assert.equal(new Set(LEFTOVER_ITEM_PATHS).size, LEFTOVER_ITEM_PATHS.length);
  const fileBytes = /manuscript-transcription\/(?!works\/command$|works\/recorded$|work$|pages\/command$|transcriptions\/command$|transcriptions\/recorded$|translation$|translations\/command$|translations\/recorded$|verify\/command$)|vault\/(?:archives|archive|backups(?!\/command$|\/verify$|\/recorded$)|backup(?!s\/command$|s\/verify$|s\/recorded$)|documents(?!\/command$)|document(?!s\/command$|\/submit$|\/archive$|\/restore$))|\/download|appointment-dossiers\/documents?$|archive-verification\/(archives|archive|documents|document)$/;
  for (const path of LEFTOVER_ITEM_PATHS) {
    assert.match(path, /^\/api\/app\//);
    assert.doesNotMatch(path, fileBytes);
    assert.equal(Object.values(WEBSITE_SURFACE_PATHS).includes(path), false);
  }
  for (const path of [
    '/api/app/artisan/helps/acknowledge',
    '/api/app/artisan/agreements',
    '/api/app/artisan/earnings',
    '/api/app/artisan/earnings/approve',
    '/api/app/artisan/earnings/item',
    '/api/app/artisan/earnings/ledger',
    '/api/app/artisan/templates',
    '/api/app/artisan/template',
    '/api/app/artisan/materials',
    '/api/app/artisan/material',
    '/api/app/artisan/incidents',
    '/api/app/artisan/incident',
    '/api/app/artisan/inquiry',
    '/api/app/artisan/applications',
    '/api/app/artisan/application',
    '/api/app/artisan/assignments/owner-decision',
    '/api/app/artisan/artifacts',
    '/api/app/artisan/artifacts/publications',
    '/api/app/artisan/artifacts/publications/approve',
    '/api/app/artisan/artifacts/publications/catalog-approve',
    '/api/app/artisan/artifacts/publications/content-review',
    '/api/app/artisan/artifacts/rights-clear',
    '/api/app/artisan/settlements',
    '/api/app/artisan/settlement',
    '/api/app/contractor/community-merchandise',
    '/api/app/contractor/community-merchandise/item',
    '/api/app/contractor/applications/command',
    '/api/app/contractor/availabilities/command',
    '/api/app/contractor/customizations/command',
    '/api/app/contractor/listings/command',
    '/api/app/contractor/storefronts/command',
    '/api/app/verified/checks/command',
    '/api/app/verified/announcements/command',
    '/api/app/accessibility/facts/command',
    '/api/app/accessibility/media',
    '/api/app/accessibility/media/command',
    '/api/app/accessibility/requests/command',
    '/api/app/safeguarding/reports/command',
    '/api/app/safeguarding/referrals/command',
    '/api/app/safeguarding/resources/command',
    '/api/app/sacramental-records/custodians/command',
    '/api/app/sacramental-records/requests/command',
    '/api/app/catholic-charities/command',
    '/api/app/catholic-charities/programs/command',
    '/api/app/catholic-charities/comparisons/command',
    '/api/app/catholic-charities/inquiries/command',
    '/api/app/cyber-coach/guidance/command',
    '/api/app/cyber-coach/modules/command',
    '/api/app/cyber-coach/checks/command',
    '/api/app/support-toolkit/resources/command',
    '/api/app/support-toolkit/guides/command',
    '/api/app/support-toolkit/requests/command',
    '/api/app/volunteer/applications/command',
    '/api/app/volunteer/completions/command',
    '/api/app/volunteer/training/command',
    '/api/app/volunteer/notifications/command',
    '/api/app/fact-checker/claims/command',
    '/api/app/fact-checker/reviews/command',
    '/api/app/fact-checker/sources/command',
    '/api/app/ethics/documents/command',
    '/api/app/ethics/projects/command',
    '/api/app/ethics/comparisons/command',
    '/api/app/sacramental-scheduling/offerings/command',
    '/api/app/sacramental-scheduling/preparation/command',
    '/api/app/sacramental-scheduling/requests/command',
    '/api/app/sacramental-scheduling/offers/command',
    '/api/app/sacramental-scheduling/accept/command',
    '/api/app/tribunal/cases/command',
    '/api/app/tribunal/grants/command',
    '/api/app/tribunal/documents/command',
    '/api/app/tribunal/events/command',
    '/api/app/translation/projects/command',
    '/api/app/translation/sources/command',
    '/api/app/translation/terms/command',
    '/api/app/translation/issues/command',
    '/api/app/translation/resolve/command',
    '/api/app/healthcare-ethics/projects/command',
    '/api/app/healthcare-ethics/directives/command',
    '/api/app/healthcare-ethics/findings/command',
    '/api/app/ocia/topics/command',
    '/api/app/ocia/plans/command',
    '/api/app/ocia/programs/command',
    '/api/app/ocia/inquiries/command',
    '/api/app/assistance-triage/requests/command',
    '/api/app/assistance-triage/ministries/command',
    '/api/app/assistance-triage/decisions/command',
    '/api/app/assistance-triage/referrals/command',
    '/api/app/assistance-triage/referrals/decide/command',
    '/api/app/disability-accommodation/profiles/command',
    '/api/app/disability-accommodation/requests/command',
    '/api/app/disability-accommodation/plans/command',
    '/api/app/disability-accommodation/appeals/command',
    '/api/app/disability-accommodation/resources/command',
    '/api/app/financial-integrity/funds/command',
    '/api/app/financial-integrity/batches/command',
    '/api/app/financial-integrity/reports/command',
    '/api/app/financial-integrity/anomalies/command',
    '/api/app/financial-integrity/anomalies/resolve/command',
    '/api/app/ecumenical-research/projects/command',
    '/api/app/ecumenical-research/sources/command',
    '/api/app/ecumenical-research/reviews/command',
    '/api/app/ai-literacy/courses/command',
    '/api/app/ai-literacy/lessons/command',
    '/api/app/ai-literacy/exercises/command',
    '/api/app/ai-literacy/attempts/command',
    '/api/app/institute-knowledge/institutes/command',
    '/api/app/institute-knowledge/collections/command',
    '/api/app/institute-knowledge/records/command',
    '/api/app/institute-knowledge/records/restricted/command',
    '/api/app/institute-knowledge/contributions/command',
    '/api/app/institute-knowledge/preservation/command',
    '/api/app/crisis-coordination/reports/command',
    '/api/app/crisis-coordination/incidents/command',
    '/api/app/crisis-coordination/alerts/command',
    '/api/app/crisis-coordination/tasks/command',
    '/api/app/clergy-office/offices/command',
    '/api/app/clergy-office/appointments/command',
    '/api/app/clergy-office/offers/command',
    '/api/app/clergy-office/accept/command',
    '/api/app/clergy-office/correspondence/command',
    '/api/app/clergy-office/drafts/command',
    '/api/app/clergy-office/tasks/command',
    '/api/app/seminary-formation/programs/command',
    '/api/app/seminary-formation/enrollments/command',
    '/api/app/seminary-formation/modules/command',
    '/api/app/seminary-formation/assignments/command',
    '/api/app/seminary-formation/submissions/command',
    '/api/app/seminary-formation/reviews/command',
    '/api/app/seminary-formation/resources/command',
    '/api/app/archive-verification/archives/command',
    '/api/app/archive-verification/documents/command',
    '/api/app/archive-verification/segments/command',
    '/api/app/archive-verification/verify/command',
    '/api/app/archive-verification/inconsistencies/command',
    '/api/app/archive-verification/classify/command',
    '/api/app/heritage-preservation/sites/command',
    '/api/app/heritage-preservation/artifacts/command',
    '/api/app/heritage-preservation/needs/command',
    '/api/app/heritage-preservation/transition/command',
    '/api/app/heritage-preservation/inventories/command',
    '/api/app/heritage-preservation/entries/command',
    '/api/app/curial-drafting/matters/command',
    '/api/app/curial-drafting/drafts/command',
    '/api/app/curial-drafting/revisions/command',
    '/api/app/curial-drafting/precedents/command',
    '/api/app/curial-drafting/findings/command',
    '/api/app/curial-drafting/resolve/command',
    '/api/app/archive-rights/works/command',
    '/api/app/archive-rights/assertions/command',
    '/api/app/archive-rights/evidence/command',
    '/api/app/archive-rights/review/command',
    '/api/app/archive-rights/permissions/command',
    '/api/app/archive-rights/messages/command',
    '/api/app/archive-rights/decide/command',
    '/api/app/archive-rights/licenses/command',
    '/api/app/archive-rights/terms/command',
    '/api/app/archive-rights/checks/command',
    '/api/app/appointment-dossiers/dossiers/command',
    '/api/app/appointment-dossiers/documents/command',
    '/api/app/appointment-dossiers/grants/command',
    '/api/app/appointment-dossiers/requirement-sets/command',
    '/api/app/appointment-dossiers/findings/command',
    '/api/app/appointment-dossiers/stages/command',
    '/api/app/appointment-dossiers/transitions/command',
    '/api/app/synodal-consultation/consultations/command',
    '/api/app/synodal-consultation/grants/command',
    '/api/app/synodal-consultation/responses/command',
    '/api/app/synodal-consultation/withdraw/command',
    '/api/app/synodal-consultation/materials/command',
    '/api/app/synodal-consultation/progress/command',
    '/api/app/synodal-consultation/synthesis/command',
    '/api/app/synodal-consultation/approve/command',
    '/api/app/canon-law/sources/command',
    '/api/app/canon-law/provisions/command',
    '/api/app/canon-law/search/command',
    '/api/app/canon-law/jurisprudence/command',
    '/api/app/canon-law/matters/command',
    '/api/app/canon-law/flags/command',
    '/api/app/canon-law/dispose/command',
    '/api/app/homily-research/editions/command',
    '/api/app/homily-research/passages/command',
    '/api/app/homily-research/works/command',
    '/api/app/homily-research/patristic-passages/command',
    '/api/app/homily-research/context/command',
    '/api/app/homily-research/packets/command',
    '/api/app/liturgical-rubrics/norms/command',
    '/api/app/liturgical-rubrics/passages/command',
    '/api/app/liturgical-rubrics/applicability/command',
    '/api/app/liturgical-rubrics/confirm/command',
    '/api/app/liturgical-rubrics/plans/command',
    '/api/app/liturgical-rubrics/items/command',
    '/api/app/liturgical-rubrics/approve/command',
    '/api/app/sacred-music/works/command',
    '/api/app/sacred-music/plans/command',
    '/api/app/sacred-music/resources/command',
    '/api/app/sacred-music/ensembles/command',
    '/api/app/sacred-music/rehearsals/command',
    '/api/app/formation-journal/entries/command',
    '/api/app/formation-journal/seal/command',
    '/api/app/formation-journal/reading/command',
    '/api/app/formation-journal/progress/command',
    '/api/app/formation-journal/goals/command',
    '/api/app/formation-journal/checkins/command',
    '/api/app/formation-journal/status/command',
    '/api/app/evangelization/resources/command',
    '/api/app/evangelization/questions/command',
    '/api/app/evangelization/packets/command',
    '/api/app/evangelization/publish/command',
    '/api/app/evangelization/contacts/command',
    '/api/app/evangelization/referrals/command',
    '/api/app/vocation-resources/paths/command',
    '/api/app/vocation-resources/communities/command',
    '/api/app/vocation-resources/directors/command',
    '/api/app/vocation-resources/inquiries/command',
    '/api/app/vocation-resources/acknowledge/command',
    '/api/app/adoration-scheduler/schedules/command',
    '/api/app/adoration-scheduler/commitments/command',
    '/api/app/adoration-scheduler/preferences/command',
    '/api/app/adoration-scheduler/reminders/command',
    '/api/app/adoration-scheduler/substitutes/command',
    '/api/app/adoration-scheduler/offers/command',
    '/api/app/facilities-management/reports/command',
    '/api/app/facilities-management/work-orders/command',
    '/api/app/facilities-management/transitions/command',
    '/api/app/facilities-management/meters/command',
    '/api/app/facilities-management/readings/command',
    '/api/app/manuscript-transcription/works/command',
    '/api/app/manuscript-transcription/pages/command',
    '/api/app/manuscript-transcription/transcriptions/command',
    '/api/app/manuscript-transcription/verify/command',
    '/api/app/manuscript-transcription/translations/command',
    '/api/app/language-preservation/resources/command',
    '/api/app/language-preservation/contributions/command',
    '/api/app/language-preservation/publications/command',
    '/api/app/language-preservation/reviews/command',
    '/api/app/privacy/preferences/command',
    '/api/app/privacy/preferences/revoke/command',
    '/api/app/ops-health/snapshots/command',
    '/api/app/ops-health/alerts/command',
    '/api/app/ops-health/rollback-smoke/command',
    '/api/app/verified/reviews/command',
    '/api/app/artisan/progress',
    '/api/app/artisan/progress/item',
    '/api/app/artisan/submissions/queue',
    '/api/app/artisan/support-grants/revoke',
    '/api/app/artisan/reviews',
    '/api/app/artisan/review',
    '/api/app/artisan/benefits/referrals',
    '/api/app/artisan/benefits/referral',
    '/api/app/orders/engraving',
    '/api/app/orders/engraving/profile',
    '/api/app/orders/engraving/preview',
    '/api/app/orders/engraving/validate',
    '/api/app/orders/engraving/validate/command',
    '/api/app/artisan/assessments/submit/command',
    '/api/app/artisan/instructions/publish/command',
    '/api/app/artisan/schedules/changes/command',
    '/api/app/artisan/helps/acknowledge/command',
    '/api/app/artisan/support-grants/revoke/command',
    '/api/app/artisan/artifacts/rights-clear/command',
    '/api/app/ocia/plans/clear/command',
    '/api/app/orders/staff/fulfillment/command',
    '/api/app/orders/staff/export/command',
    '/api/app/orders/support-cases/messages/command',
    '/api/app/cart/controls/reserve/command',
    '/api/app/cart/controls/quote/command',
    '/api/app/cart/controls/event/command',
    '/api/app/cart/controls/recovery/command',
    '/api/app/cart/controls/reconcile/command',
    '/api/app/cart/lines/quantity/command',
    '/api/app/checkout/command',
    '/api/app/marketplace/interest/command',
    '/api/app/cart/controls/command',
    '/api/app/orders/product-kinds/command',
    '/api/app/orders/variants/command',
    '/api/app/orders/return-reviews/command',
    '/api/app/orders/shipments/command',
    '/api/app/catalog/list-shell/command',
    '/api/app/myworks/resources/command',
    '/api/app/myworks/requests/command',
    '/api/app/myworks/request/cancel/command',
    '/api/app/offertory/saved-parishes/command',
    '/api/app/offertory/home-parish/command',
    '/api/app/offertory/home-parish/clear/command',
    '/api/app/offertory/saved-parishes/remove/command',
    '/api/app/offertory/privacy-preferences/command',
    '/api/app/offertory/privacy-preferences/revoke/command',
    '/api/app/members/command',
    '/api/app/session/command',
    '/api/app/bootstrap/command',
    '/api/app/password-change/command',
    '/api/app/session/sign-out/command',
    '/api/app/myworks/volunteer-signups/command',
    '/api/app/myworks/volunteer-signup/cancel/command',
    '/api/app/rosary/prayer-sessions/command',
    '/api/app/parish-assistance/requests/command',
    '/api/app/parish-assistance/request/cancel/command',
    '/api/app/myworks/profile/command',
    '/api/app/myworks/intentions/command',
    '/api/app/artisan/assignments/decline/command',
    '/api/app/artisan/assignments/help/command',
    '/api/app/ops-health/calibration',
    '/api/app/orders/ai-assist/capabilities',
    '/api/app/orders/ai-budget',
    '/api/app/orders/ai-budget/fail',
    '/api/app/orders/ai-budget/month',
    '/api/app/orders/ai-budget/policy',
    '/api/app/orders/apparel',
    '/api/app/orders/apparel/option',
    '/api/app/orders/apparel/check',
    '/api/app/orders/archive',
    '/api/app/orders/archive/draft',
    '/api/app/orders/archive/list',
    '/api/app/orders/archive/preview',
    '/api/app/orders/archive/restore',
    '/api/app/orders/assessments',
    '/api/app/orders/assessments/active',
    '/api/app/orders/assessments/review',
    '/api/app/orders/holds',
    '/api/app/orders/lead-times',
    '/api/app/orders/lead-time',
    '/api/app/orders/product-kinds',
    '/api/app/orders/product-kind',
    '/api/app/orders/variants',
    '/api/app/orders/variant',
    '/api/app/orders/boundaries',
    '/api/app/orders/boundary',
    '/api/app/orders/checkout-contexts',
    '/api/app/orders/commerce-storefront',
    '/api/app/orders/confirmations',
    '/api/app/orders/confirmations/retry',
    '/api/app/orders/boundaries/catholic-only',
    '/api/app/orders/boundaries/marketplace',
    '/api/app/orders/boundaries/publication-target',
    '/api/app/orders/boundaries/publication-targets',
    '/api/app/orders/reconciliation',
    '/api/app/orders/return-reviews/decision',
    '/api/app/orders/review-escalations',
    '/api/app/orders/shipment-records',
    '/api/app/orders/shipment-status',
    '/api/app/orders/shipments',
    '/api/app/orders/shipping-options',
    '/api/app/orders/snapshots',
    '/api/app/orders/staff',
    '/api/app/orders/staff/audit',
    '/api/app/orders/staff/export',
    '/api/app/orders/staff/fulfillment',
    '/api/app/orders/staff/item',
    '/api/app/orders/stock-policies',
    '/api/app/orders/store-order',
    '/api/app/orders/support-cases/item',
    '/api/app/orders/support-cases/open',
    '/api/app/orders/support-cases/resolve',
    '/api/app/orders/support-cases/shipment-cases',
    '/api/app/orders/support-cases/shipment-intake',
    '/api/app/orders/support-cases/shipment-lookup',
    '/api/app/orders/support-cases/shipment-messages',
    '/api/app/orders/support-cases/staff-notes',
    '/api/app/orders/tax-profiles',
    '/api/app/orders/delay',
    '/api/app/orders/delays',
    '/api/app/orders/delays/acknowledge',
    '/api/app/orders/disclosures',
    '/api/app/orders/draft-check',
    '/api/app/orders/proof',
    '/api/app/orders/proofs',
    '/api/app/orders/proofs/approve',
    '/api/app/orders/proofs/bind',
    '/api/app/orders/proofs/price',
    '/api/app/orders/queue',
    '/api/app/orders/queue/expire',
    '/api/app/orders/queue/item',
    '/api/app/orders/queue/release',
    '/api/app/orders/material',
    '/api/app/orders/materials',
    '/api/app/orders/work-date',
    '/api/app/orders/work-dates',
    '/api/app/catalog/legacy-count',
    '/api/app/catalog/legacy-item',
    '/api/app/catalog/lifecycle',
    '/api/app/catalog/list-shell',
    '/api/app/catalog/list-shell/withdraw',
    '/api/app/catalog/membership-count',
    '/api/app/catalog/order',
    '/api/app/catalog/public-scope',
    '/api/app/catalog/search-scope',
    '/api/app/catalog/seo',
    '/api/app/catalog/tags',
    '/api/app/cart/retention',
    '/api/app/cart/retention/run',
    '/api/app/cart/switch/checks',
    '/api/app/family/archive/by-type',
    '/api/app/family/reunions/expenses/ledger',
    '/api/app/family/tv/media/audio-route',
    '/api/app/family/tv/media/grants',
    '/api/app/family/tv/media/revoke',
    '/api/app/family/tv/pairing',
    '/api/app/family/tv/pairing/approve',
    '/api/app/family/tv/pairing/revoke',
    '/api/app/family/tv/pairing/status',
    '/api/app/family/tv/rooms',
    '/api/app/family/tv/rooms/admit',
    '/api/app/family/tv/rooms/captions',
    '/api/app/family/tv/rooms/close',
    '/api/app/family/tv/rooms/invite',
    '/api/app/family/tv/rooms/join',
    '/api/app/family/tv/rooms/lock',
    '/api/app/family/tv/rooms/privacy',
    '/api/app/family/tv/rooms/recording-preview',
    '/api/app/family/tv/rooms/remove',
    '/api/app/family/tv/rooms/snapshot',
    '/api/app/financial-integrity/fund/activity',
    '/api/app/myworks/resources',
    '/api/app/session/auth-readiness',
    '/api/app/vault/approvals/command',
    '/api/app/vault/backups/command',
    '/api/app/vault/backups/verify',
    '/api/app/vault/document/archive',
    '/api/app/vault/document/restore',
    '/api/app/vault/document/submit',
    '/api/app/vault/documents/command',
    '/api/app/vault/folders/command',
    '/api/app/artisan/assignments/owner-decline/command',
    '/api/app/artisan/assignments/owner-help/command',
    '/api/app/offertory/donation-intents/command',
    '/api/app/offertory/memorial-gifts/command',
    '/api/app/offertory/travel-visits/command',
    '/api/app/offertory/travel-visits/remove/command',
    '/api/app/offertory/support/cases/command',
    '/api/app/offertory/support/cases/messages/command',
    '/api/app/offertory/pastoral-requests/command',
    '/api/app/offertory/pastoral-request/cancel/command',
    '/api/app/session/denied/command',
    '/api/app/cart/open/command',
    '/api/app/cart/lines/add/command',
    '/api/app/cart/lines/set-quantity/command',
    '/api/app/cart/lines/remove/command',
    '/api/app/session/sign-in/audit',
    '/api/app/session/sign-out/audit',
    '/api/app/password-change/audit',
    '/api/app/members/audit',
    '/api/app/bootstrap/audit',
    '/api/app/cart/lines/recorded',
    '/api/app/contractor/applications/recorded',
    '/api/app/contractor/storefronts/recorded',
    '/api/app/contractor/listings/recorded',
    '/api/app/contractor/customizations/recorded',
    '/api/app/contractor/availabilities/recorded',
    '/api/app/parish-assistance/request/cancel/recorded',
    '/api/app/artisan/reviews/recorded',
    '/api/app/artisan/schedules/changes/recorded',
    '/api/app/sacramental-scheduling/requests/recorded',
    '/api/app/sacramental-scheduling/offers/recorded',
    '/api/app/assistance-triage/decisions/recorded',
    '/api/app/assistance-triage/referrals/recorded',
    '/api/app/disability-accommodation/plans/recorded',
    '/api/app/clergy-office/offers/recorded',
    '/api/app/archive-rights/messages/recorded',
    '/api/app/adoration-scheduler/offers/recorded',
    '/api/app/orders/store-order/recorded',
    '/api/app/orders/archive/recorded',
    '/api/app/orders/archive/restore/recorded',
    '/api/app/catalog/seo/recorded',
    '/api/app/orders/staff/fulfillment/recorded',
    '/api/app/orders/staff/export/recorded',
    '/api/app/tribunal/events/recorded',
    '/api/app/institute-knowledge/preservation/recorded',
    '/api/app/family/calendar/recorded',
    '/api/app/family/rsvp/recorded',
    '/api/app/cart/controls/event/recorded',
    '/api/app/cart/controls/recovery/recorded',
    '/api/app/cart/controls/recorded',
    '/api/app/cart/controls/reserve/recorded',
    '/api/app/cart/controls/reconcile/recorded',
    '/api/app/cart/retention/recorded',
    '/api/app/cart/retention/mark/recorded',
    '/api/app/family/space/recorded',
    '/api/app/family/space/membership/recorded',
    '/api/app/family/invitations/recorded',
    '/api/app/family/reunions/recorded',
    '/api/app/family/reunions/locations/recorded',
    '/api/app/family/reunions/votes/recorded',
    '/api/app/family/reunions/rsvp/recorded',
    '/api/app/family/reunions/expenses/recorded',
    '/api/app/family/reunions/expenses/shares/recorded',
    '/api/app/family/proposals/recorded',
    '/api/app/family/ballots/recorded',
    '/api/app/family/ballots/links/recorded',
    '/api/app/family/ballots/votes/recorded',
    '/api/app/family/occasions/recorded',
    '/api/app/family/archive/recorded',
    '/api/app/family/media/recorded',
    '/api/app/family/people/recorded',
    '/api/app/family/relationships/recorded',
    '/api/app/family/forum/recorded',
    '/api/app/family/comments/recorded',
    '/api/app/family/tv/rooms/recorded',
    '/api/app/family/tv/rooms/membership/recorded',
    '/api/app/family/tv/rooms/privacy/recorded',
    '/api/app/family/tv/rooms/captions/recorded',
    '/api/app/family/tv/rooms/recording-preview/recorded',
    '/api/app/family/tv/media/grants/recorded',
    '/api/app/artisan/assignments/recorded',
    '/api/app/artisan/times/recorded',
    '/api/app/artisan/artifacts/recorded',
    '/api/app/artisan/helps/recorded',
    '/api/app/artisan/schedules/recorded',
    '/api/app/artisan/assessments/recorded',
    '/api/app/artisan/instructions/recorded',
    '/api/app/artisan/instructions/steps/recorded',
    '/api/app/artisan/abilities/recorded',
    '/api/app/artisan/skills/programs/recorded',
    '/api/app/artisan/skills/modules/recorded',
    '/api/app/artisan/skills/enrollments/recorded',
    '/api/app/artisan/skills/progress/recorded',
    '/api/app/artisan/independent-agreements/recorded',
    '/api/app/artisan/recognitions/recorded',
    '/api/app/artisan/portfolio/recorded',
    '/api/app/artisan/benefits/referrals/recorded',
    '/api/app/artisan/support-grants/recorded',
    '/api/app/artisan/support-messages/recorded',
    '/api/app/artisan/agreements/recorded',
    '/api/app/artisan/earnings/recorded',
    '/api/app/artisan/templates/recorded',
    '/api/app/artisan/materials/recorded',
    '/api/app/artisan/incidents/recorded',
    '/api/app/artisan/settlements/recorded',
    '/api/app/artisan/progress/recorded',
    '/api/app/accessibility/facts/recorded',
    '/api/app/accessibility/media/recorded',
    '/api/app/accessibility/requests/recorded',
    '/api/app/safeguarding/reports/recorded',
    '/api/app/safeguarding/resources/recorded',
    '/api/app/sacramental-records/custodians/recorded',
    '/api/app/sacramental-records/requests/recorded',
    '/api/app/catholic-charities/recorded',
    '/api/app/catholic-charities/programs/recorded',
    '/api/app/catholic-charities/comparisons/recorded',
    '/api/app/catholic-charities/inquiries/recorded',
    '/api/app/cyber-coach/modules/recorded',
    '/api/app/cyber-coach/guidance/recorded',
    '/api/app/support-toolkit/resources/recorded',
    '/api/app/support-toolkit/guides/recorded',
    '/api/app/support-toolkit/requests/recorded',
    '/api/app/volunteer/training/recorded',
    '/api/app/volunteer/applications/recorded',
    '/api/app/volunteer/notifications/recorded',
    '/api/app/cyber-coach/checks/recorded',
    '/api/app/fact-checker/claims/recorded',
    '/api/app/fact-checker/sources/recorded',
    '/api/app/ethics/projects/recorded',
    '/api/app/ethics/documents/recorded',
    '/api/app/ethics/comparisons/recorded',
    '/api/app/sacramental-scheduling/appointment-requests/recorded',
    '/api/app/sacramental-scheduling/offerings/recorded',
    '/api/app/tribunal/cases/recorded',
    '/api/app/tribunal/grants/recorded',
    '/api/app/tribunal/documents/recorded',
    '/api/app/translation/sources/recorded',
    '/api/app/translation/terms/recorded',
    '/api/app/healthcare-ethics/projects/recorded',
    '/api/app/healthcare-ethics/directives/recorded',
    '/api/app/ocia/topics/recorded',
    '/api/app/ocia/programs/recorded',
    '/api/app/ocia/plans/recorded',
    '/api/app/ocia/inquiries/recorded',
    '/api/app/assistance-triage/ministries/recorded',
    '/api/app/assistance-triage/requests/recorded',
    '/api/app/disability-accommodation/profiles/recorded',
    '/api/app/disability-accommodation/resources/recorded',
    '/api/app/financial-integrity/funds/recorded',
    '/api/app/financial-integrity/anomalies/recorded',
    '/api/app/ecumenical-research/projects/recorded',
    '/api/app/ecumenical-research/sources/recorded',
    '/api/app/ai-literacy/courses/recorded',
    '/api/app/ai-literacy/lessons/recorded',
    '/api/app/ai-literacy/exercises/recorded',
    '/api/app/ai-literacy/attempts/recorded',
    '/api/app/institute-knowledge/institutes/recorded',
    '/api/app/institute-knowledge/collections/recorded',
    '/api/app/institute-knowledge/records/recorded',
    '/api/app/institute-knowledge/contributions/recorded',
    '/api/app/crisis-coordination/reports/recorded',
    '/api/app/language-preservation/resources/recorded',
    '/api/app/manuscript-transcription/translation',
    '/api/app/language-preservation/contributions/recorded',
    '/api/app/manuscript-transcription/works/recorded',
    '/api/app/manuscript-transcription/work',
    '/api/app/facilities-management/reports/recorded',
    '/api/app/facilities-management/meters/recorded',
    '/api/app/facilities-management/readings/recorded',
    '/api/app/adoration-scheduler/schedules/recorded',
    '/api/app/adoration-scheduler/commitments/recorded',
    '/api/app/adoration-scheduler/preferences/recorded',
    '/api/app/adoration-scheduler/reminders/recorded',
    '/api/app/adoration-scheduler/substitutes/recorded',
    '/api/app/manuscript-transcription/translations/recorded',
    '/api/app/manuscript-transcription/transcriptions/recorded',
    '/api/app/disability-accommodation/requests/recorded',
    '/api/app/sacred-music/works/recorded',
    '/api/app/sacred-music/plans/recorded',
    '/api/app/sacred-music/resources/recorded',
    '/api/app/sacred-music/ensembles/recorded',
    '/api/app/sacred-music/rehearsals/recorded',
    '/api/app/formation-journal/entries/recorded',
    '/api/app/formation-journal/reading/recorded',
    '/api/app/formation-journal/goals/recorded',
    '/api/app/evangelization/questions/recorded',
    '/api/app/evangelization/contacts/recorded',
    '/api/app/evangelization/referrals/recorded',
    '/api/app/vocation-resources/paths/recorded',
    '/api/app/vocation-resources/communities/recorded',
    '/api/app/vocation-resources/directors/recorded',
    '/api/app/vocation-resources/inquiries/recorded',
    '/api/app/clergy-office/offices/recorded',
    '/api/app/clergy-office/appointments/recorded',
    '/api/app/clergy-office/correspondence/recorded',
    '/api/app/clergy-office/tasks/recorded',
    '/api/app/seminary-formation/programs/recorded',
    '/api/app/seminary-formation/enrollments/recorded',
    '/api/app/seminary-formation/modules/recorded',
    '/api/app/seminary-formation/assignments/recorded',
    '/api/app/seminary-formation/resources/recorded',
    '/api/app/archive-verification/archives/recorded',
    '/api/app/archive-verification/documents/recorded',
    '/api/app/archive-verification/segments/recorded',
    '/api/app/heritage-preservation/sites/recorded',
    '/api/app/heritage-preservation/artifacts/recorded',
    '/api/app/heritage-preservation/needs/recorded',
    '/api/app/heritage-preservation/inventories/recorded',
    '/api/app/heritage-preservation/entries/recorded',
    '/api/app/curial-drafting/matters/recorded',
    '/api/app/curial-drafting/precedents/recorded',
    '/api/app/archive-rights/works/recorded',
    '/api/app/archive-rights/licenses/recorded',
    '/api/app/archive-rights/terms/recorded',
    '/api/app/archive-rights/checks/recorded',
    '/api/app/appointment-dossiers/dossiers/recorded',
    '/api/app/appointment-dossiers/grants/recorded',
    '/api/app/appointment-dossiers/requirement-sets/recorded',
    '/api/app/synodal-consultation/consultations/recorded',
    '/api/app/synodal-consultation/grants/recorded',
    '/api/app/synodal-consultation/responses/recorded',
    '/api/app/synodal-consultation/materials/recorded',
    '/api/app/canon-law/sources/recorded',
    '/api/app/canon-law/provisions/recorded',
    '/api/app/canon-law/search/recorded',
    '/api/app/canon-law/jurisprudence/recorded',
    '/api/app/canon-law/matters/recorded',
    '/api/app/canon-law/flags/recorded',
    '/api/app/homily-research/editions/recorded',
    '/api/app/homily-research/passages/recorded',
    '/api/app/homily-research/works/recorded',
    '/api/app/homily-research/patristic-passages/recorded',
    '/api/app/homily-research/context/recorded',
    '/api/app/homily-research/packets/recorded',
    '/api/app/liturgical-rubrics/norms/recorded',
    '/api/app/liturgical-rubrics/passages/recorded',
    '/api/app/liturgical-rubrics/applicability/recorded',
    '/api/app/liturgical-rubrics/plans/recorded',
    '/api/app/liturgical-rubrics/items/recorded',
    '/api/app/formation-journal/checkins/recorded',
    '/api/app/evangelization/resources/recorded',
    '/api/app/ops-health/snapshots/recorded',
    '/api/app/ops-health/alerts/recorded',
    '/api/app/ops-health/rollback-smoke/recorded',
    '/api/app/curial-drafting/revisions/recorded',
    '/api/app/vault/folders/recorded',
    '/api/app/vault/backups/recorded',
    '/api/app/parish-assistance/requests/recorded',
    '/api/app/vault/ip/records/recorded',
    '/api/app/archive-rights/evidence/recorded',
    '/api/app/myworks/resources/recorded',
    '/api/app/verified/announcements/recorded',
    '/api/app/verified/checks/recorded',
    '/api/app/verified/reviews/recorded',
    '/api/app/family/household/calendar/recorded',
    '/api/app/family/household/memories/recorded',
    '/api/app/curial-drafting/findings/recorded',
    '/api/app/family/timeline/recorded',
    '/api/app/archive-rights/permissions/recorded',
    '/api/app/artisan/benefits/recorded',
    '/api/app/artisan/profile/recorded',
    '/api/app/rosary/coordinated-sessions/command',
    '/api/app/rosary/coordinated-sessions/recorded',
    '/api/app/artisan/videos/command',
    '/api/app/artisan/videos/recorded',
    '/api/app/artisan/videos/grants/command',
    '/api/app/artisan/videos/grants/recorded',
    '/api/app/myworks/participating-churches/command',
    '/api/app/myworks/participating-churches/recorded',
    '/api/app/rosary/accounts/command',
    '/api/app/rosary/accounts/recorded',
    '/api/app/rosary/organizations/grants/command',
    '/api/app/rosary/organizations/grants/recorded',
    '/api/app/parish-assistance/delegations/command',
    '/api/app/parish-assistance/delegations/recorded',
    '/api/app/myworks/volunteer-reviews/command',
    '/api/app/myworks/volunteer-reviews/recorded',
    '/api/app/myworks/mercy-opportunities/command',
    '/api/app/myworks/mercy-opportunities/recorded',
    '/api/app/ops-health/rollback-smoke/latest',
    '/api/app/ops-health/status/flags',
    '/api/app/family/household/open',
    '/api/app/artisan/workspace/open'
  ]) {
    assert.equal(LEFTOVER_ITEM_PATHS.includes(path), true);
  }
  await assert.rejects(client.refuseLeftoverItemPaths(), /0158-0176/);
  assert.equal(fetched(), 0);
});
