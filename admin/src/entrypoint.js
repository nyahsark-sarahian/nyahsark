import revisionedSchema from '../migrations/0003_revisioned_catalog.sql';
import commandSchema from '../migrations/0004_settings_commands.sql';
import complianceSchema from '../migrations/0005_listing_compliance.sql';
import governanceSchema from '../migrations/0006_ai_governance.sql';
import storefrontSchema from '../migrations/0007_storefront_attribution.sql';
import storefrontWorkflowSchema from '../migrations/0008_storefront_publication_workflow.sql';
import storefrontMembershipAuthoringSchema from '../migrations/0009_storefront_membership_authoring.sql';
import storefrontMembershipLifecycleSchema from '../migrations/0010_storefront_membership_lifecycle.sql';
import storefrontMembershipOrderingSchema from '../migrations/0011_storefront_membership_ordering.sql';
import storefrontMembershipSeoSchema from '../migrations/0012_storefront_membership_seo.sql';
import storefrontMembershipRepublishSchema from '../migrations/0013_storefront_membership_republish.sql';
import storefrontCommerceAttributionSchema from '../migrations/0014_storefront_commerce_attribution.sql';
import storefrontServerCartSchema from '../migrations/0015_storefront_server_carts.sql';
import storefrontCartQuoteOrderIntentSchema from '../migrations/0016_storefront_cart_quote_order_intent.sql';
import storefrontSubjectTagSchema from '../migrations/0017_storefront_subject_tags.sql';
import artisanApplicationSchema from '../migrations/0018_inclusive_artisan_applications.sql';
import artisanParticipantSchema from '../migrations/0019_inclusive_artisan_profiles.sql';
import artisanAssignmentSchema from '../migrations/0020_inclusive_artisan_assignments.sql';
import artisanTimeSchema from '../migrations/0021_inclusive_artisan_time.sql';
import artisanEarningsSchema from '../migrations/0022_inclusive_artisan_earnings.sql';
import artisanSubmissionSchema from '../migrations/0023_inclusive_artisan_submissions.sql';
import artisanCoachingSchema from '../migrations/0024_inclusive_artisan_coaching.sql';
import offertoryParishSchema from '../migrations/0025_offertory_parish_directory.sql';
import offertoryHomeParishSchema from '../migrations/0026_offertory_home_parish.sql';
import artisanScheduleSchema from '../migrations/0027_inclusive_artisan_schedules.sql';
import artisanCatalogBridgeSchema from '../migrations/0028_inclusive_artisan_catalog_bridge.sql';
import artisanSkillAssessmentSchema from '../migrations/0029_inclusive_artisan_skills.sql';
import offertoryDonationIntentSchema from '../migrations/0030_offertory_donation_intents.sql';
import artisanAssignmentAbilitySchema from '../migrations/0031_inclusive_artisan_assignment_ability.sql';
import rosaryAccountSchema from '../migrations/0032_rosary_accounts.sql';
import artisanInstructionSchema from '../migrations/0033_inclusive_artisan_assignment_instructions.sql';
import rosaryDeviceSchema from '../migrations/0034_rosary_devices.sql';
import rosaryPrayerSchema from '../migrations/0035_rosary_prayer_sessions.sql';
import myworksProfileSchema from '../migrations/0036_myworks_profiles.sql';
import rosaryReminderSchema from '../migrations/0037_rosary_reminders.sql';
import myworksPastoralRequestSchema from '../migrations/0038_myworks_pastoral_requests.sql';
import myworksChurchSchema from '../migrations/0039_myworks_participating_churches.sql';
import familyInvitationSchema from '../migrations/0040_family_invitations.sql';
import familyPeopleSchema from '../migrations/0041_family_people.sql';
import myworksPrayerIntentionSchema from '../migrations/0042_myworks_prayer_intentions.sql';
import familyCalendarSchema from '../migrations/0043_family_calendar.sql';
import myworksMercySchema from '../migrations/0044_myworks_mercy_opportunities.sql';
import familyForumSchema from '../migrations/0045_family_forum.sql';
import rosaryGroupSchema from '../migrations/0046_rosary_groups.sql';
import rosaryCoordinatedSchema from '../migrations/0047_rosary_coordinated_sessions.sql';
import parishAssistanceCategorySchema from '../migrations/0048_parish_assistance_categories.sql';
import parishAssistanceRequestSchema from '../migrations/0049_parish_assistance_requests.sql';
import vaultProjectSchema from '../migrations/0050_vault_projects.sql';
import vaultFolderSchema from '../migrations/0051_vault_folders.sql';
import vaultDocumentSchema from '../migrations/0052_vault_documents.sql';
import vaultSearchSchema from '../migrations/0053_vault_search.sql';
import vaultIpSchema from '../migrations/0054_vault_ip_records.sql';
import vaultApprovalSchema from '../migrations/0055_vault_approvals.sql';
import vaultArchiveSchema from '../migrations/0056_vault_archives_backups.sql';
import parishAssignmentSchema from '../migrations/0057_parish_request_assignments.sql';
import parishAppointmentSchema from '../migrations/0058_parish_appointments.sql';
import parishNotificationSchema from '../migrations/0059_parish_notifications.sql';
import parishStatusSchema from '../migrations/0060_parish_request_status_events.sql';
import verifiedCommsSchema from '../migrations/0061_verified_communications.sql';
import familyArchiveSchema from '../migrations/0062_family_archive_records.sql';
import familyReunionSchema from '../migrations/0063_family_reunions.sql';
import myworksLearnSchema from '../migrations/0064_myworks_learn_testimonies.sql';
import familyExpenseSchema from '../migrations/0065_family_reunion_expenses.sql';
import parishAccessibilitySchema from '../migrations/0066_parish_accessibility.sql';
import familyGovernanceSchema from '../migrations/0067_family_governance.sql';
import safeguardingSchema from '../migrations/0068_safeguarding_portal.sql';
import sacramentalRecordsSchema from '../migrations/0069_sacramental_records.sql';
import charityNavigatorSchema from '../migrations/0070_catholic_charity_navigator.sql';
import cyberCoachSchema from '../migrations/0071_cyber_coach.sql';
import supportToolkitSchema from '../migrations/0072_support_toolkit.sql';
import volunteerComplianceSchema from '../migrations/0073_volunteer_compliance.sql';
import factCheckerSchema from '../migrations/0074_catholic_fact_checker.sql';
import ethicsResearchSchema from '../migrations/0075_catholic_ethics_research.sql';
import sacramentalSchedulingSchema from '../migrations/0076_sacramental_scheduling.sql';
import tribunalTrackerSchema from '../migrations/0077_tribunal_tracker.sql';
import translationSchema from '../migrations/0078_ecclesiastical_translation.sql';
import healthcareEthicsSchema from '../migrations/0079_catholic_healthcare_ethics.sql';
import seekerOciaSchema from '../migrations/0080_catholic_seeker_ocia.sql';
import assistanceTriageSchema from '../migrations/0081_parish_assistance_triage.sql';
import disabilityAccommodationSchema from '../migrations/0082_disability_accommodation.sql';
import financialIntegritySchema from '../migrations/0083_church_financial_integrity.sql';
import ecumenicalResearchSchema from '../migrations/0084_ecumenical_research.sql';
import catholicAiLiteracySchema from '../migrations/0085_catholic_ai_literacy.sql';
import religiousInstituteKnowledgeSchema from '../migrations/0086_religious_institute_knowledge.sql';
import churchCrisisSchema from '../migrations/0087_church_crisis_coordination.sql';
import clergyAdminSchema from '../migrations/0088_clergy_administrative_assistant.sql';
import seminaryFormationSchema from '../migrations/0089_seminary_formation_companion.sql';
import ecclesiasticalArchiveVerificationSchema from '../migrations/0090_ecclesiastical_archive_verification.sql';
import catholicHeritageSchema from '../migrations/0091_catholic_heritage_preservation.sql';
import curialDraftingSchema from '../migrations/0092_curial_drafting_workbench.sql';
import archiveRightsSchema from '../migrations/0093_religious_archive_rights.sql';
import appointmentDossierSchema from '../migrations/0094_ecclesiastical_appointment_dossiers.sql';
import synodalConsultationSchema from '../migrations/0095_synodal_consultation.sql';
import canonLawSchema from '../migrations/0096_canon_law_research.sql';
import homilyResearchSchema from '../migrations/0097_homily_research.sql';
import liturgicalRubricsSchema from '../migrations/0098_liturgical_rubrics.sql';
import sacredMusicSchema from '../migrations/0099_sacred_music.sql';
import spiritualFormationJournalSchema from '../migrations/0100_spiritual_formation_journal.sql';
import catholicEvangelizationSchema from '../migrations/0101_catholic_evangelization_assistant.sql';
import catholicVocationResourcesSchema from '../migrations/0102_catholic_vocation_resources.sql';
import eucharisticAdorationSchema from '../migrations/0103_eucharistic_adoration_scheduler.sql';
import churchFacilitiesSchema from '../migrations/0104_church_facilities_management.sql';
import historicalManuscriptSchema from '../migrations/0105_historical_manuscript_transcription.sql';
import catholicLanguagePreservationSchema from '../migrations/0106_catholic_language_preservation.sql';
import artisanVideoProgressSchema from '../migrations/0107_inclusive_artisan_videos_progress.sql';
import artisanSkillsProgramSchema from '../migrations/0108_inclusive_artisan_skills_programs.sql';
import artisanSupportSurfaceSchema from '../migrations/0109_inclusive_artisan_support_surfaces.sql';
import artisanEnablingControlSchema from '../migrations/0110_inclusive_artisan_enabling_controls.sql';
import catalogProductKindSchema from '../migrations/0111_catholic_product_kinds.sql';
import storefrontQuoteProofSchema from '../migrations/0112_storefront_quote_proofs.sql';
import storefrontStockMtoSchema from '../migrations/0113_storefront_stock_mto_capacity.sql';
import storefrontOrderSupportSchema from '../migrations/0114_storefront_order_support_refunds.sql';
import storefrontModuleBoundarySchema from '../migrations/0115_storefront_module_boundaries.sql';
import storefrontCheckoutContextSchema from '../migrations/0116_storefront_checkout_context.sql';
import quoteProofCheckoutBindSchema from '../migrations/0117_storefront_quote_proof_checkout_bind.sql';
import catalogProductKindVariantSchema from '../migrations/0118_catholic_product_kind_variants.sql';
import apparelOptionSchema from '../migrations/0119_catholic_apparel_options.sql';
import engravingConstraintSchema from '../migrations/0120_catholic_engraving_constraints.sql';
import mtoDelaySchema from '../migrations/0121_catholic_mto_delay_notices.sql';
import mtoDelayAckSchema from '../migrations/0122_catholic_mto_delay_acknowledgements.sql';
import offertoryRecurringSchema from '../migrations/0123_offertory_recurring_giving_plans.sql';
import offertoryCampaignSchema from '../migrations/0124_offertory_campaigns.sql';
import offertoryParishContentSchema from '../migrations/0125_offertory_parish_content.sql';
import offertoryGivingBudgetSchema from '../migrations/0126_offertory_giving_budgets.sql';
import offertoryAnonymousGivingSchema from '../migrations/0127_offertory_anonymous_confirmations.sql';
import memberIdentitySchema from '../migrations/0128_member_identity.sql';
import websiteJourneySchema from '../migrations/0129_website_persona_journeys.sql';
import offertoryTravelSchema from '../migrations/0130_offertory_travel_visits.sql';
import offertoryPastoralSchema from '../migrations/0136_offertory_pastoral_resources.sql';
import storefrontPublicSupportSchema from '../migrations/0137_storefront_public_support_case_commands.sql';
import artisanCatalogPublishSchema from '../migrations/0138_artisan_catalog_publish_sandbox.sql';
import offertoryPrivacyPreferenceSchema from '../migrations/0139_offertory_privacy_preferences.sql';
import offertoryDonorSupportSchema from '../migrations/0140_offertory_donor_support_cases.sql';
import artisanBenefitsSchema from '../migrations/0141_artisan_benefits_resources.sql';
import offertoryParishBeneficiarySchema from '../migrations/0142_offertory_parish_beneficiary_verification.sql';
import offertoryParishFinanceAdminSchema from '../migrations/0143_offertory_parish_finance_admin.sql';
import offertoryTransactionIntegritySchema from '../migrations/0144_offertory_transaction_integrity.sql';
import offertoryPastoralWorkflowSchema from '../migrations/0145_offertory_pastoral_workflow.sql';
import offertoryParishContentModerationSchema from '../migrations/0146_offertory_parish_content_moderation.sql';
import offertoryPolicyOversightSchema from '../migrations/0147_offertory_policy_oversight.sql';
import storefrontCartRetentionSchema from '../migrations/0148_storefront_cart_retention.sql';
import rosaryReminderDeliverySchema from '../migrations/0149_rosary_reminder_delivery_queue.sql';
import familytiesTvPairingSchema from '../migrations/0150_familyties_tv_device_pairing.sql';
import parishAssistanceTaxonomySchema from '../migrations/0151_parish_assistance_taxonomy_v2.sql';
import familytiesTvRoomSchema from '../migrations/0152_familyties_tv_rooms.sql';
import parishTaxonomyIntakeSchema from '../migrations/0153_parish_assistance_taxonomy_intake.sql';
import myworksVolunteerReviewSchema from '../migrations/0154_myworks_volunteer_review.sql';
import rosaryMemorialDonationSchema from '../migrations/0155_rosary_memorial_donation_sandbox.sql';
import familytiesTvMediaSchema from '../migrations/0156_familyties_tv_media_grants.sql';
import parishResponderSchema from '../migrations/0157_parish_assistance_responder_credentials.sql';
import parishRoutingSchema from '../migrations/0158_parish_assistance_routing.sql';
import parishSchedulingSchema from '../migrations/0159_parish_assistance_scheduling.sql';
import rosaryOrganizationRoleSchema from '../migrations/0160_rosary_organization_role_grants.sql';
import familytiesTvPrivacySchema from '../migrations/0161_familyties_tv_privacy_captions.sql';
import storefrontListShellSchema from '../migrations/0162_storefront_list_shell_projections.sql';
import myworksOpportunityPublicSchema from '../migrations/0163_myworks_opportunity_public_list.sql';
import adminPasswordResetSchema from '../migrations/0164_admin_password_resets.sql';
import reconciliationReadinessSchema from '../migrations/0165_reconciliation_readiness.sql';
import sensitiveDataReadinessSchema from '../migrations/0166_sensitive_data_reconciliation_readiness.sql';
import customerReturnReviewSchema from '../migrations/0167_commerce_customer_return_reviews.sql';
import customerSupportThreadSchema from '../migrations/0168_commerce_member_support_thread.sql';
import technologyOfferingSchema from '../migrations/0169_commerce_technology_offerings.sql';
import staffOrderAdminSchema from '../migrations/0170_commerce_staff_order_admin.sql';
import snapshotConfirmationSchema from '../migrations/0171_commerce_snapshot_order_confirmations.sql';
import snapshotShipmentSchema from '../migrations/0172_commerce_snapshot_order_shipments.sql';
import familyMediaSchema from '../migrations/0173_family_media_metadata.sql';
import artisanIndependentSellingSchema from '../migrations/0174_artisan_independent_selling.sql';
import commerceCartControlSchema from '../migrations/0175_commerce_cart_stock_reconciliation.sql';
import commercePrivacyHealthSchema from '../migrations/0176_commerce_privacy_health.sql';
import {handleMemberAppRequest} from './member-identity-http.js';
import {memberAppEnvironment} from './member-managed-auth.js';
import {expireAbandonedStorefrontCarts} from './storefront-cart-retention-service.js';
import {
  enqueueRosaryReminderDelivery,
  runRosaryReminderDelivery
} from './rosary-reminder-delivery-service.js';
import {
  approveFamilyTvPairChallenge,
  createFamilyTvPairChallenge,
  getFamilyTvPairChallengeStatus,
  revokeFamilyTvReceiverGrant
} from './familyties-tv-pairing-service.js';
import {
  admitFamilyTvRoomHousehold,
  closeFamilyTvRoom,
  createFamilyTvRoom,
  getFamilyTvRoomSnapshot,
  inviteFamilyTvRoomHousehold,
  lockFamilyTvRoom,
  removeFamilyTvRoomHousehold,
  requestFamilyTvRoomJoin
} from './familyties-tv-room-service.js';
import {
  issueFamilyTvMediaGrant,
  revokeFamilyTvMediaGrant,
  setFamilyTvMediaAudioRoute
} from './familyties-tv-media-service.js';
import {
  getPublishedParishAssistanceTaxonomy,
  publishParishAssistanceTaxonomy
} from './parish-assistance-taxonomy-service.js';
import {
  createParishAssistanceDelegation,
  createParishTaxonomyIntakeDraft,
  getParishTaxonomyIntake,
  revokeParishAssistanceDelegation,
  submitParishTaxonomyIntake
} from './parish-assistance-taxonomy-intake-service.js';
import {
  assignMyWorksVolunteer,
  previewMyWorksCharityGift,
  reviewMyWorksVolunteerEligibility,
  withdrawMyWorksVolunteerInterest
} from './myworks-volunteer-review-service.js';
import {
  confirmRosaryMemorialSandboxDonation,
  createRosaryMemorialCampaign,
  getRosaryMemorialDonationStatus,
  publishRosaryMemorialCampaign,
  requestRosaryMemorialRefundReview,
  startRosaryMemorialSandboxCheckout
} from './rosary-memorial-donation-service.js';
import {
  recordParishResponderDisposition,
  revokeParishResponderCredential,
  verifyParishResponderCredential
} from './parish-assistance-responder-service.js';
import {
  confirmParishRoutingAssignment,
  listParishRoutingQueue,
  proposeParishRoutingAssignment,
  reassignParishRoutingAssignment
} from './parish-assistance-routing-service.js';
import {
  acceptParishTaxonomyAppointment,
  proposeParishTaxonomyAppointment
} from './parish-assistance-scheduling-service.js';
import {
  getRosaryOrganizationFinanceSummary,
  grantRosaryOrganizationRole,
  registerRosaryOrganization,
  revokeRosaryOrganizationRole
} from './rosary-organization-role-service.js';
import {
  getFamilyTvRoomPrivacy,
  previewFamilyTvRoomRecording,
  publishFamilyTvRoomCaption,
  setFamilyTvRoomPrivacy
} from './familyties-tv-privacy-service.js';
import {
  getStorefrontListShell,
  publishStorefrontListShell,
  withdrawStorefrontListShell
} from './storefront-list-shell-service.js';
import {
  listCatholicTechnologyOfferings,
  publishCatholicTechnologyOffering
} from './storefront-technology-offering-service.js';
import {
  exportCatholicStaffOrders,
  getCatholicStaffOrder,
  listCatholicStaffOrderAudit,
  listCatholicStaffOrders,
  updateCatholicStaffFulfillment
} from './storefront-staff-order-admin-service.js';
import {
  queueCatholicSnapshotConfirmation,
  retryCatholicSnapshotConfirmation
} from './storefront-snapshot-confirmation-service.js';
import {createCatholicSnapshotShipment} from './storefront-snapshot-shipment-service.js';
import {
  getMyWorksOpportunityPublic,
  listMyWorksOpportunityPublic,
  publishMyWorksOpportunityPublic,
  withdrawMyWorksOpportunityPublic
} from './myworks-opportunity-public-service.js';
import {
  decideCatholicReturnReview,
  getCatholicCustomerOperation,
  getCatholicCustomerOrder,
  listCatholicReturnReviews,
  requestCatholicReturnReview,
  seedCatholicCustomerOrder
} from './storefront-customer-order-service.js';
import {parseSessionCookie, verifyMemberRequest} from './member-identity-service.js';
import {
  attachOffertoryParishContentSource,
  grantOffertoryParishPublisher,
  publishOffertoryParishPostAsPublisher,
  queueOffertoryParishSafeNotice,
  withdrawOffertoryParishPostAsPublisher
} from './offertory-parish-content-moderation-service.js';
import {
  approveOffertoryPolicyRecord,
  createOffertoryPolicyRecord,
  listOffertoryPolicyRecords,
  retireOffertoryPolicyRecord
} from './offertory-policy-oversight-service.js';
import {
  approveOffertoryDonationRefund,
  ingestOffertoryProviderEvent,
  reconcileOffertorySettlement,
  requestOffertoryDonationRefund
} from './offertory-transaction-integrity-service.js';
import {
  acknowledgeOffertoryPastoralAssignment,
  assignOffertoryPastoralRequest,
  closeOffertoryPastoralRequest,
  escalateOffertoryPastoralRequest,
  grantOffertoryPastoralRole,
  postOffertoryPastoralMessage,
  triageOffertoryPastoralRequest
} from './offertory-pastoral-workflow-service.js';
import {
  createArtisanBenefitsReferral,
  createArtisanBenefitsResource,
  listArtisanBenefitsResources
} from './artisan-benefits-service.js';
import {
  approveOffertoryParishBeneficiary,
  createOffertoryParishBeneficiary,
  markOffertoryParishGivingEligible
} from './offertory-parish-beneficiary-service.js';
import {
  addOffertoryDonorSupportMessage,
  getOffertoryDonorSupportCase,
  openOffertoryDonorSupportCase,
  resolveOffertoryDonorSupportCase
} from './offertory-donor-support-service.js';
import {makeVerifier} from './verifier.js';
import {adminSubjects} from './admin-subjects.js';
import {
  assertAdminPasswordResetCleared,
  completeAdminPasswordReset,
  ensureAdminPasswordResetSchema,
  getAdminPasswordReset,
  observeAdminPasswordReset,
  resetAdminPasswordResetSchemaForTest
} from './admin-password-reset.js';
import {ensureSchema} from './schema.js';
import {
  initializeCatholicStorefront as runCatholicStorefrontInitialization
} from './storefront-backfill.js';
import {assertCommerceOriginDataReady, reconcileCommerceOrigins} from './commerce-origin-backfill.js';
import {
  RECONCILIATION_DOMAINS,
  readReconciliationReadinessWithProof,
  reconcileDomainIfNeeded,
  refreshReconciliationReadinessAfter
} from './reconciliation-readiness.js';
import {reconcileSensitiveDataAtRest} from './sensitive-data-migration.js';
import {
  catholicCatalogSearch,
  CATHOLIC_PUBLIC_SCOPE,
  publicCatalogScope,
  storefrontCatalogSearch
} from './catalog-scope.js';
import {STOREFRONT_PREVIEW_ROUTES, assertPreviewRouteAgreement, getStorefrontCatalogPreview} from './storefront-catalog-preview.js';
import {executeStorefrontMembershipAuthoring} from './storefront-membership-authoring-service.js';
import {executeStorefrontMembershipLifecycle} from './storefront-membership-lifecycle-service.js';
import {executeStorefrontMembershipSeo} from './storefront-membership-seo-service.js';
import {executeStorefrontSubjectTags} from './storefront-subject-tag-service.js';
import {enforceArtisanApplicationAbuse, submitArtisanApplication} from './artisan-application-service.js';
import {createArtisanParticipantProfile} from './artisan-participant-service.js';
import {
  createArtisanAssignment,
  linkArtisanAssignmentAbility,
  listArtisanAssignments,
  respondToArtisanAssignment
} from './artisan-assignment-service.js';
import {createArtisanTimeEntry} from './artisan-time-service.js';
import {
  approveArtisanEarningsEntry,
  createArtisanAgreement,
  createArtisanEarningsEntry,
  listArtisanEarnings,
  markArtisanEarningsPaid,
  reviewArtisanEarnings
} from './artisan-earnings-service.js';
import {createArtisanSubmission, listArtisanSubmissions, reviewArtisanSubmission} from './artisan-submission-service.js';
import {acknowledgeArtisanHelpRequest, createArtisanHelpRequest} from './artisan-coaching-service.js';
import {createOffertoryParish, getPublicOffertoryParish, listPublicOffertoryParishes} from './offertory-parish-service.js';
import {
  clearOffertoryHomeParish,
  getOffertoryHomeParish,
  listOffertorySavedParishes,
  removeOffertorySavedParish,
  saveOffertoryParish,
  setOffertoryHomeParish
} from './offertory-home-parish-service.js';
import {createArtisanScheduleEntry, listArtisanSchedules, requestArtisanScheduleChange} from './artisan-schedule-service.js';
import {
  advanceArtisanCatalogPublication,
  clearArtisanArtifactRights,
  createArtisanArtifact,
  createArtisanCatalogPublication,
  createArtisanSandboxOrder,
  listPublishedArtisanCatalogProducts
} from './artisan-catalog-bridge-service.js';
import {
  createArtisanSkillAssessment,
  listArtisanSkillAssessments,
  submitArtisanSkillAssessment
} from './artisan-skill-assessment-service.js';
import {
  closeOffertoryFund,
  createOffertoryDonationIntent,
  createOffertoryFund,
  getOffertoryParishFinanceReport,
  listOffertoryDonationIntents
} from './offertory-donation-intent-service.js';
import {
  createAnonymousOffertoryDonationIntent,
  getAnnualContributionStatement,
  getPublicDonationConfirmation,
  listPublicOffertoryFunds
} from './offertory-anonymous-giving-service.js';
import {
  changeOffertoryRecurringPlan,
  createOffertoryRecurringPlan,
  listOffertoryRecurringPlans
} from './offertory-recurring-plan-service.js';
import {
  changeOffertoryCampaign,
  createOffertoryCampaign,
  listOffertoryCampaigns,
  listPublicOffertoryCampaigns
} from './offertory-campaign-service.js';
import {
  changeParishPost,
  changeParishServiceTime,
  createParishPost,
  createParishServiceTime,
  getPublicParishPosts,
  getPublicParishSchedule,
  listParishContent
} from './offertory-parish-content-service.js';
import {getOffertoryGivingBudget, setOffertoryGivingBudget} from './offertory-giving-budget-service.js';
import {
  listTravelVisits,
  recordTravelVisit,
  removeTravelVisit,
  searchTravelParishes
} from './offertory-travel-service.js';
import {
  createPastoralResource,
  getPublicPastoralResource,
  listPastoralRequests,
  listPublicPastoralResources,
  publishPastoralResource,
  queueUnchargedMemorialGift,
  submitPastoralRequest
} from './offertory-pastoral-resource-service.js';
import {createRosaryAccount, getRosaryAccount} from './rosary-account-service.js';
import {
  createArtisanInstructionPack,
  getArtisanInstructionPack,
  publishArtisanInstructionPack
} from './artisan-instruction-service.js';
import {
  authorizeArtisanVideoDownload,
  grantArtisanVideoAccess,
  publishArtisanInstructionalVideo,
  recordArtisanWorkProgress
} from './artisan-video-progress-service.js';
import {
  addArtisanSkillsModule,
  enrollArtisanSkillsParticipant,
  publishArtisanSkillsProgram,
  recordArtisanSkillsModuleProgress
} from './artisan-skills-program-service.js';
import {
  addArtisanPortfolioItem,
  grantArtisanSupportAccess,
  offerArtisanRecognition,
  publishArtisanBenefitsResource,
  revokeArtisanSupportAccess,
  sendArtisanSupportMessage,
  setArtisanPortfolioConsent,
  setArtisanRecognitionConsent
} from './artisan-support-surface-service.js';
import {
  approveArtisanAssignmentTemplate,
  reconcileArtisanSettlement,
  reportArtisanPrivacyIncident,
  reserveArtisanMaterial
} from './artisan-enabling-controls-service.js';
import {
  assignCatalogMembershipProductKind,
  listCatalogMembershipsByProductKind
} from './catalog-product-kind-service.js';
import {
  listCatalogProductKindVariants,
  upsertCatalogProductKindVariant
} from './catalog-product-kind-variant-service.js';
import {
  listApparelOptions,
  resolveApparelOptionCompatibility,
  upsertApparelOption
} from './storefront-apparel-option-service.js';
import {
  upsertEngravingConstraintProfile,
  validateEngravingText
} from './storefront-engraving-constraint-service.js';
import {
  acknowledgeMtoDelayNotice,
  listOpenMtoDelayTasks,
  recordMtoPromiseDelay
} from './storefront-mto-delay-service.js';
import {
  approveStorefrontQuoteProof,
  getStorefrontQuoteProof,
  priceStorefrontQuoteProof,
  submitStorefrontQuoteProof
} from './storefront-quote-proof-service.js';
import {
  expireMtoReservation,
  getMembershipLeadTimeEstimate,
  listMtoProductionQueue,
  releaseMtoReservation,
  reserveMtoCapacity,
  setMembershipStockPolicy,
  upsertMtoCapacitySlot,
  upsertMtoMaterialPool
} from './storefront-stock-mto-service.js';
import {bindApprovedQuoteProofToCheckout} from './storefront-quote-proof-checkout-service.js';
import {
  addCatholicMemberSupportMessage,
  addSupportCaseMessage,
  approveOrderRefund,
  createOrderShipment,
  getCatholicAdminSupportCase,
  getCatholicOrderShipmentStatus,
  getPublicSupportCase,
  listCatholicSupportCases,
  openCatholicMemberSupportCase,
  openPublicSupportCaseIntake,
  publicSupportIntakeContract,
  publicShipmentStatusContract,
  listCatholicOrderShipments,
  openSupportCase,
  queueOrderConfirmation,
  requestOrderRefund,
  resolveCatholicSupportCase
} from './storefront-order-support-service.js';
import {
  assertArtisanPublicationTarget,
  assertCatholicMarketplaceGate,
  assertOffertoryBoundary,
  listModuleBoundaries
} from './storefront-module-boundary-service.js';
import {
  assertCartSwitchPreservation,
  buildCheckoutContext,
  upsertCheckoutShippingOption,
  upsertCheckoutTaxProfile
} from './storefront-checkout-context-service.js';
import {getStorefrontProductPresentation} from './storefront-product-presentation-service.js';
import {
  createRosarySupportedCapability,
  listRosaryDevices,
  registerRosaryDevice
} from './rosary-device-service.js';
import {
  advanceRosaryPrayerSession,
  completeRosaryPrayerSession,
  startRosaryPrayerSession
} from './rosary-prayer-service.js';
import {createMyWorksProfile, getMyWorksProfile} from './myworks-profile-service.js';
import {getRosaryReminderPreferences, upsertRosaryReminderPreferences} from './rosary-reminder-service.js';
import {
  createMyWorksPastoralRequest,
  getMyWorksPastoralRequest,
  listMyWorksPastoralRequests
} from './myworks-pastoral-request-service.js';
import {
  createMyWorksParticipatingChurch,
  getPublicMyWorksChurch,
  listPublicMyWorksChurches
} from './myworks-church-service.js';
import {
  acceptFamilyInvitation,
  createFamilyInvitation,
  createFamilySpace,
  listFamilySpacesForSubject
} from './family-invitation-service.js';
import {
  createFamilyPerson,
  createFamilyRelationship,
  getFamilyTree
} from './family-people-service.js';
import {
  createMyWorksPrayerIntention,
  listMyWorksPrayerIntentions
} from './myworks-prayer-intention-service.js';
import {
  createFamilyCalendarEvent,
  createFamilyEventRsvp,
  listFamilyCalendarEvents
} from './family-calendar-service.js';
import {
  createMyWorksMercyOpportunity,
  createMyWorksVolunteerSignup,
  listMyWorksMercyOpportunities
} from './myworks-mercy-opportunity-service.js';
import {
  createMyWorksEducationalResource,
  createMyWorksTestimony,
  listMyWorksEducationalResources,
  searchMyWorksTestimonies
} from './myworks-learn-service.js';
import {
  createFamilyPost,
  createFamilyPostComment,
  listFamilyPosts
} from './family-forum-service.js';
import {
  createFamilyArchiveRecord,
  listFamilyArchiveRecords
} from './family-archive-service.js';
import {
  createFamilyReunion,
  proposeFamilyReunionLocation,
  rsvpFamilyReunion,
  voteFamilyReunionLocation
} from './family-reunion-service.js';
import {
  distributeFamilyReunionExpense,
  listFamilyReunionExpenses,
  recordFamilyReunionExpense
} from './family-reunion-expense-service.js';
import {
  castFamilyBallotVote,
  openFamilyBallot,
  submitFamilyProposal
} from './family-governance-service.js';
import {
  createRosaryGroup,
  joinRosaryGroup,
  listRosaryGroupsForAccount
} from './rosary-group-service.js';
import {
  createRosaryCoordinatedSession,
  joinRosaryCoordinatedSession,
  listLiveRosaryParticipation
} from './rosary-coordinated-session-service.js';
import {
  createParishServiceCategory,
  listParishServiceCategories
} from './parish-assistance-category-service.js';
import {
  createParishAssistanceRequest,
  getParishAssistanceRequest
} from './parish-assistance-request-service.js';
import {
  assignParishAssistanceRequest,
  decideParishAssignment,
  listParishAssignmentsForRequest,
  registerParishVerifiedResponder
} from './parish-assistance-assignment-service.js';
import {
  confirmParishAppointment,
  getParishAppointment,
  proposeParishAppointment
} from './parish-assistance-appointment-service.js';
import {
  listParishNotificationDeliveries,
  recordParishNotificationDelivery
} from './parish-assistance-notification-service.js';
import {
  listParishRequestStatusEvents,
  recordParishRequestStatus
} from './parish-assistance-status-service.js';
import {
  checkVerifiedCommunication,
  openImpersonationReview,
  registerVerifiedAnnouncement
} from './verified-communications-service.js';
import {
  getAccessibleMedia,
  listAccessibilityFactsForParish,
  publishAccessibilityFact,
  publishAccessibleMedia,
  submitAccommodationRequest as submitParishAccommodationRequest
} from './parish-accessibility-service.js';
import {
  listSafeguardingResources,
  publishSafeguardingResource,
  recordSafeguardingReferral,
  submitSafeguardingReport
} from './safeguarding-service.js';
import {
  getSacramentalRecordRequest,
  locateSacramentalCustodians,
  publishSacramentalCustodian,
  submitSacramentalRecordRequest
} from './sacramental-records-service.js';
import {
  compareCatholicCharities,
  listCatholicCharities,
  listCharityPrograms,
  publishCatholicCharity,
  publishCharityProgram,
  submitCharityAssistanceInquiry
} from './catholic-charity-navigator-service.js';
import {
  getCyberCheck,
  listCyberLearningModules,
  publishCyberGuidance,
  publishCyberLearningModule,
  submitCyberCheck
} from './cyber-coach-service.js';
import {
  listPctCommunicationGuides,
  listPctResources,
  publishPctCommunicationGuide,
  publishPctResource,
  submitPctSupportRequest
} from './support-toolkit-service.js';
import {
  completeVolunteerTraining,
  publishVolunteerTraining,
  queueVolunteerRenewalNotification,
  registerVolunteer
} from './volunteer-compliance-service.js';
import {
  listAuthoritySources,
  publishAuthoritySource,
  recordFactReview,
  submitFactClaim
} from './catholic-fact-checker-service.js';
import {
  compareEthicsTeachings,
  createEthicsProject,
  listMagisterialDocuments,
  publishMagisterialDocument
} from './catholic-ethics-research-service.js';
import {
  acceptSacramentalOffer,
  offerSacramentalSlot,
  publishSacramentOffering,
  recordPreparationItem,
  submitSacramentalAppointmentRequest
} from './sacramental-scheduling-service.js';
import {
  getTribunalCaseStatus,
  grantTribunalCaseAccess,
  openTribunalCase,
  recordTribunalStatus,
  submitTribunalDocument
} from './tribunal-tracker-service.js';
import {
  compareTranslationTerminology,
  flagTranslationIssue,
  openTranslationProject,
  registerTranslationSource,
  resolveTranslationIssue
} from './ecclesiastical-translation-service.js';
import {
  createHealthEthicsProject,
  listHealthcareDirectives,
  publishHealthcareDirective,
  recordHealthEthicsFinding
} from './catholic-healthcare-ethics-service.js';
import {
  clearFormationPlan,
  createFormationPlan,
  listFormationTopics,
  listOciaPrograms,
  publishFormationTopic,
  publishOciaProgram,
  submitOciaInquiry
} from './catholic-seeker-ocia-service.js';
import {
  createAssistanceReferral,
  decideAssistanceReferral,
  publishMinistryProfile,
  recordTriageDecision,
  submitAssistanceTriageRequest
} from './parish-assistance-triage-service.js';
import {
  appealAccommodationDecision,
  createAccessibilityProfile,
  listAdaptedResources,
  publishAdaptedResource,
  recordAccommodationPlan,
  submitAccommodationRequest as submitDisabilityAccommodationRequest
} from './disability-accommodation-service.js';
import {
  createFinancialReport,
  flagFinancialAnomaly,
  getDesignatedFundActivity,
  importFinancialBatch,
  registerDesignatedFund,
  resolveFinancialAnomaly
} from './church-financial-integrity-service.js';
import {
  listEcumenicalSources,
  openEcumenicalProject,
  publishEcumenicalSource,
  recordEcumenicalReview
} from './ecumenical-research-service.js';
import {
  publishAiLiteracyCourse,
  publishAiLiteracyExercise,
  publishAiLiteracyLesson,
  submitAiLiteracyAttempt
} from './catholic-ai-literacy-service.js';
import {
  createArchiveCollection,
  createArchiveRecord,
  getArchiveRecord,
  recordPreservationEvent,
  registerReligiousInstitute,
  searchInstituteKnowledge,
  submitKnowledgeContribution
} from './religious-institute-knowledge-service.js';
import {
  assignCrisisTask,
  declareCrisisIncident,
  queueAuthorizedCrisisAlert,
  submitCrisisReport
} from './church-crisis-coordination-service.js';
import {
  acceptClergyAppointmentOffer,
  createClergyCorrespondence,
  createClergyCorrespondenceDraft,
  createClergyOfficeTask,
  listClergyCorrespondence,
  offerClergyAppointmentTime,
  registerClergyOffice,
  requestClergyAppointment
} from './clergy-administrative-assistant-service.js';
import {
  assignSeminaryFormationWork,
  enrollSeminaryLearner,
  publishSeminaryProgram,
  publishSeminaryResearchResource,
  publishSeminaryStudyModule,
  recordSeminaryFormationReview,
  searchSeminaryResearch,
  submitSeminaryAssignment
} from './seminary-formation-companion-service.js';
import {
  classifyArchiveInconsistency,
  createArchiveInconsistency,
  createTranscriptionSegment,
  publishArchiveDocument,
  registerEcclesiasticalArchive,
  searchArchiveDocuments,
  verifyTranscriptionSegment
} from './ecclesiastical-archive-verification-service.js';
import {
  addHeritageInventoryEntry,
  listHeritageSites,
  openHeritageInventoryRun,
  registerHeritageArtifact,
  registerHeritageSite,
  reportPreservationNeed,
  transitionPreservationNeed
} from './catholic-heritage-preservation-service.js';
import {
  addCurialDraftRevision,
  createCurialCheckFinding,
  createCurialDraft,
  openCurialMatter,
  publishCurialPrecedent,
  resolveCurialCheckFinding,
  searchCurialPrecedents
} from './curial-drafting-workbench-service.js';
import {
  addArchiveLicenseTerm,
  addArchiveOwnershipEvidence,
  addArchivePermissionMessage,
  assertArchiveOwnership,
  decideArchivePermissionRequest,
  openArchivePermissionRequest,
  registerArchiveLicense,
  registerArchiveRightsWork,
  reviewArchiveOwnershipAssertion,
  runArchiveUseCheck
} from './religious-archive-rights-service.js';
import {
  addAppointmentDossierDocument,
  approveAppointmentRequirementSet,
  grantAppointmentDossierAccess,
  listAppointmentReviewQueue,
  openAppointmentDossier,
  openAppointmentReviewStage,
  recordAppointmentRequirementFinding,
  transitionAppointmentReviewStage
} from './ecclesiastical-appointment-dossiers-service.js';
import {
  approveSynodSynthesis,
  createSynodSynthesis,
  grantSynodParticipation,
  listSynodMaterials,
  openSynodConsultation,
  publishSynodMaterial,
  recordSynodMaterialProgress,
  submitSynodResponse,
  withdrawSynodResponse
} from './synodal-consultation-service.js';
import {
  addCanonProvision,
  createCanonIssueFlag,
  disposeCanonIssueFlag,
  listCanonJurisprudence,
  openCanonResearchMatter,
  publishCanonJurisprudence,
  publishCanonSource,
  searchCanonLaw
} from './canon-law-research-service.js';
import {
  addHomilyPatristicPassage,
  addHomilyScripturePassage,
  createHomilyResearchPacket,
  publishHomilyPatristicWork,
  publishHomilyScriptureEdition,
  reviewHomilyContextEntry,
  searchHomilyPatristics,
  searchHomilyScripture
} from './homily-research-service.js';
import {
  addLiturgyPlanItem,
  addLiturgyRubricPassage,
  approveLiturgyCelebrationPlan,
  confirmLiturgyApplicability,
  createLiturgyCelebrationPlan,
  publishLiturgyNorm,
  runLiturgyApplicability,
  searchLiturgyNorms
} from './liturgical-rubrics-service.js';
import {
  catalogSacredMusicWork,
  createSacredMusicPlan,
  createSacredMusicRehearsalResource,
  openSacredMusicEnsemble,
  scheduleSacredMusicRehearsal
} from './sacred-music-service.js';
import {
  addFormationReadingItem,
  checkinFormationGoal,
  createEncryptedFormationEntry,
  createFormationGoal,
  pauseOrCompleteFormationGoal,
  sealFormationEntry,
  updateFormationReadingProgress
} from './spiritual-formation-journal-service.js';
import {
  createEvangelResearchPacket,
  openEvangelResearchQuestion,
  publishEvangelFormationResource,
  publishEvangelResearchPacket,
  registerEvangelPastoralContact,
  submitEvangelAssistanceReferral
} from './catholic-evangelization-assistant-service.js';
import {
  acknowledgeVocationInquiry,
  publishVocationPath,
  registerReligiousCommunity,
  registerVocationDirector,
  submitVocationInquiry
} from './catholic-vocation-resources-service.js';
import {
  acceptAdorationSubstitute,
  openAdorationSchedule,
  queueAdorationReminder,
  requestAdorationSubstitute,
  reserveAdorationHour,
  setAdorationReminderPreference
} from './eucharistic-adoration-scheduler-service.js';
import {
  ingestFacilitiesMeterReading,
  openFacilitiesWorkOrder,
  registerFacilitiesMeter,
  submitFacilitiesMaintenanceReport,
  transitionFacilitiesWorkOrder
} from './church-facilities-management-service.js';
import {
  captureManuscriptPage,
  createManuscriptTranslation,
  ingestManuscriptWork,
  recordManuscriptTranscription,
  verifyManuscriptTranscription
} from './historical-manuscript-transcription-service.js';
import {
  preserveLanguageResource,
  publishLanguageResourceAccess,
  reviewLanguageContribution,
  submitLanguageContribution
} from './catholic-language-preservation-service.js';
import {
  addVaultMembership,
  createVaultProject,
  listVaultProjectsForSubject
} from './vault-project-service.js';
import {createVaultFolder, listVaultFolders} from './vault-folder-service.js';
import {
  createVaultDocument,
  getVaultDocument,
  submitVaultDocumentVersion
} from './vault-document-service.js';
import {indexVaultDocumentForSearch, searchVaultDocuments} from './vault-search-service.js';
import {createVaultIpRecord, listVaultIpRecords} from './vault-ip-service.js';
import {
  decideVaultApprovalRun,
  listVaultApprovalRuns,
  openVaultApprovalRun
} from './vault-approval-service.js';
import {
  archiveVaultDocument,
  recordVaultBackupManifest,
  restoreVaultDocument,
  verifyVaultBackupManifest
} from './vault-archive-service.js';
import {reconcileStorefrontSeoBaselines} from './storefront-seo-backfill.js';
import {
  executeStorefrontMembershipOrder,
  getStorefrontMembershipOrder
} from './storefront-membership-ordering-service.js';
import {executeStorefrontPublicationCommand} from './storefront-publication-service.js';
import {
  archiveArtwork,
  allocateUpload,
  commitSuccessfulUpload,
  failUpload,
  getAdminArtwork,
  getManagedMedia,
  getPublicArtwork,
  getStorefrontManagedMedia,
  getStorefrontPublicArtwork,
  listAdminArtworks,
  listPublicCatalog,
  listStorefrontPublicCatalog,
  mediaCapabilities,
  previewDraft,
  publishArtwork,
  reconcileBaseline,
  restoreArtwork,
  saveDraftBatch,
  saveStoreOrder
} from './catalog.js';
import {
  beginStorefrontCheckout,
  checkoutPublicContract,
  createStorefrontQuote,
  getOrder,
  getSettings,
  handlePaymentWebhook,
  listOrders,
  recoverStorefrontCheckoutStatus,
  saveSettings,
  updateTracking
} from './commerce.js';
import {
  addStorefrontCartLine,
  getOrCreateStorefrontGuestCart,
  getStorefrontGuestCart,
  removeStorefrontCartLine,
  setStorefrontCartLineQuantity
} from './storefront-cart-service.js';
import {createStorefrontCartQuote} from './storefront-cart-commerce-service.js';
import {sanitizeImage, MEDIA_LIMITS} from './media.js';
import {aiAssistCapabilities, generateListingAssistance} from './ai-assist.js';
import {reserveComplianceAssistance} from './ai-compliance-workflow.js';
import {deterministicPolicyPreflight, dispatchDraftCopyIfAllowed} from './ai-policy-gate.js';
import {
  AiBudgetError,
  failAiInferenceBudget,
  getAiBudgetStatus,
  reconcileAiInferenceBudget,
  reserveAiInferenceBudget
} from './ai-budget.js';
import {getListingPriceGuidance} from './pricing-service.js';
import {savePricingPreference, saveReviewEscalation} from './listing-governance.js';
import {
  POLICY_VERSION,
  getActiveAssessment,
  runDeterministicAssessment,
  saveAssessment,
  saveAiSuggestion,
  saveHumanReview
} from './compliance.js';
import {
  HttpError,
  STRICT_TRANSPORT_SECURITY,
  d1DailyCapacityHttpError,
  json,
  noStoreHeaders,
  publicJson,
  readJson,
  requireOrigin,
  routeError
} from './http.js';
import {createD1InitializationCapacityBreaker} from './d1-initialization-breaker.js';
import {
  assertCommerceAllowed,
  assertPublicationAllowed,
  calibrationMode,
  verifyCalibrationPublicationGuards
} from './calibration.js';

const ADMIN_ASSETS = new Set([
  '/admin.html',
  '/recovery.html',
  '/styles.css',
  '/admin.js',
  '/storefront-preview.js',
  '/common.js',
  '/session.js',
  '/supabase.js',
  '/nyahs-ark-logo.svg',
  '/auth/password-signin.js',
  '/auth/email-only-login.js',
  '/auth/response-boundary.js',
  '/auth/upload-boundary.js',
  '/auth/request-recovery.js',
  '/auth/recovery.js'
]);
const PUBLIC_ID = /^[a-z0-9][a-z0-9-]{0,79}$/;
const OPAQUE_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,159}$/;
const PUBLICATION_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const PUBLICATION_BODY_FIELDS = new Set([
  'request_id',
  'action',
  'expected_state',
  'expected_content_version',
  'expected_content_hash',
  'expected_seo_version',
  'expected_seo_hash',
  'artwork_revision_id',
  'artwork_revision_hash',
  'note',
  'approval_ref'
]);
const LIFECYCLE_BODY_FIELDS = new Set([
  'request_id',
  'action',
  'expected_state',
  'expected_content_version',
  'expected_content_hash',
  'note'
]);
const MEMBERSHIP_ORDER_BODY_FIELDS = new Set([
  'request_id',
  'expected_version',
  'ordered_membership_ids',
  'note'
]);
const SUBJECT_TAG_BODY_FIELDS = new Set([
  'request_id',
  'expected_content_version',
  'expected_content_hash',
  'tags'
]);
const MEMBERSHIP_SEO_BODY_FIELDS = new Set([
  'request_id',
  'expected_membership_content_version',
  'expected_membership_content_hash',
  'expected_seo_version',
  'expected_seo_hash',
  'seo_title',
  'meta_description',
  'note'
]);
const MEMBERSHIP_CREATE_BODY_FIELDS = new Set([
  'request_id',
  'artwork_id',
  'storefront_slug',
  'public_title',
  'public_description',
  'taxonomy_label',
  'offered_for_sale',
  'locale',
  'direction',
  'media'
]);
const MEMBERSHIP_UPDATE_BODY_FIELDS = new Set([
  'request_id',
  'expected_content_version',
  'expected_content_hash',
  'storefront_slug',
  'public_title',
  'public_description',
  'taxonomy_label',
  'offered_for_sale',
  'locale',
  'direction',
  'media'
]);
const MEMBERSHIP_MEDIA_BODY_FIELDS = new Set([
  'media_asset_id',
  'alt_text',
  'locale',
  'direction',
  'sort_order',
  'is_primary'
]);
const SAFE_LEGACY_PHOTO = /^\/art-00[1-9]-[1-4]\.jpg$/;
const WRITE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);
const initializationCapacityBreaker = createD1InitializationCapacityBreaker();
let initialized;

function reportPublicationBindingMismatches(report, logger = console) {
  const mismatchCount = Number(report?.mismatch_count);
  if (!Number.isSafeInteger(mismatchCount) || mismatchCount < 1) return null;
  const stableIds = [...new Set((Array.isArray(report?.mismatched) ? report.mismatched : [])
    .map((row) => String(row?.stable_id || ''))
    .filter((value) => PUBLIC_ID.test(value)))]
    .slice(0, 20);
  const signal = Object.freeze({
    mismatch_count: Math.min(mismatchCount, 1_000_000),
    stable_ids: stableIds,
    truncated: mismatchCount > stableIds.length
  });
  if (typeof logger?.warn === 'function') {
    logger.warn('nyahsark_publication_binding_mismatch', JSON.stringify(signal));
  }
  return signal;
}

async function initializeCatholicStorefront(database) {
  const result = await runCatholicStorefrontInitialization(
    database,
    () => reconcileBaseline(database),
    {includeReconciliationReadiness: true}
  );
  reportPublicationBindingMismatches(result.publication_bindings);
  return result;
}

function exactOrigin(value, label) {
  let url;
  try { url = new URL(value); } catch { throw Error(`${label} is invalid`); }
  if (url.protocol !== 'https:' || url.origin !== value || url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
    throw Error(`${label} is invalid`);
  }
  return url.origin;
}

function resetEntrypointReadinessForTest() {
  initialized = undefined;
  initializationCapacityBreaker.reset();
  resetAdminPasswordResetSchemaForTest();
}

async function ready(env) {
  if (!env.DB) throw Error('Database binding is unavailable');
  if (!initialized) {
    initialized = initializationCapacityBreaker.run(async () => {
      const schemaReadinessProof = await ensureSchema(
        env.DB,
        revisionedSchema,
        commandSchema,
        complianceSchema,
        governanceSchema,
        storefrontSchema,
        storefrontWorkflowSchema,
        storefrontMembershipAuthoringSchema,
        storefrontMembershipLifecycleSchema,
        storefrontMembershipOrderingSchema,
        storefrontMembershipSeoSchema,
        storefrontMembershipRepublishSchema,
        storefrontCommerceAttributionSchema,
        storefrontServerCartSchema,
        storefrontCartQuoteOrderIntentSchema,
        storefrontSubjectTagSchema,
        artisanApplicationSchema,
        artisanParticipantSchema,
        artisanAssignmentSchema,
        artisanTimeSchema,
        artisanEarningsSchema,
        artisanSubmissionSchema,
        artisanCoachingSchema,
        offertoryParishSchema,
        offertoryHomeParishSchema,
        artisanScheduleSchema,
        artisanCatalogBridgeSchema,
        artisanSkillAssessmentSchema,
        offertoryDonationIntentSchema,
        artisanAssignmentAbilitySchema,
        rosaryAccountSchema,
        artisanInstructionSchema,
        rosaryDeviceSchema,
        rosaryPrayerSchema,
        myworksProfileSchema,
        rosaryReminderSchema,
        myworksPastoralRequestSchema,
        myworksChurchSchema,
        familyInvitationSchema,
        familyPeopleSchema,
        myworksPrayerIntentionSchema,
        familyCalendarSchema,
        myworksMercySchema,
        familyForumSchema,
        rosaryGroupSchema,
        rosaryCoordinatedSchema,
        parishAssistanceCategorySchema,
        parishAssistanceRequestSchema,
        vaultProjectSchema,
        vaultFolderSchema,
        vaultDocumentSchema,
        vaultSearchSchema,
        vaultIpSchema,
        vaultApprovalSchema,
        vaultArchiveSchema,
        parishAssignmentSchema,
        parishAppointmentSchema,
        parishNotificationSchema,
        parishStatusSchema,
        verifiedCommsSchema,
        familyArchiveSchema,
        familyReunionSchema,
        myworksLearnSchema,
        familyExpenseSchema,
        parishAccessibilitySchema,
        familyGovernanceSchema,
        safeguardingSchema,
        sacramentalRecordsSchema,
        charityNavigatorSchema,
        cyberCoachSchema,
        supportToolkitSchema,
        volunteerComplianceSchema,
        factCheckerSchema,
        ethicsResearchSchema,
        sacramentalSchedulingSchema,
        tribunalTrackerSchema,
        translationSchema,
        healthcareEthicsSchema,
        seekerOciaSchema,
        assistanceTriageSchema,
        disabilityAccommodationSchema,
        financialIntegritySchema,
        ecumenicalResearchSchema,
        catholicAiLiteracySchema,
        religiousInstituteKnowledgeSchema,
        churchCrisisSchema,
        clergyAdminSchema,
        seminaryFormationSchema,
        ecclesiasticalArchiveVerificationSchema,
        catholicHeritageSchema,
        curialDraftingSchema,
        archiveRightsSchema,
        appointmentDossierSchema,
        synodalConsultationSchema,
        canonLawSchema,
        homilyResearchSchema,
        liturgicalRubricsSchema,
        sacredMusicSchema,
        spiritualFormationJournalSchema,
        catholicEvangelizationSchema,
        catholicVocationResourcesSchema,
        eucharisticAdorationSchema,
        churchFacilitiesSchema,
        historicalManuscriptSchema,
        catholicLanguagePreservationSchema,
        artisanVideoProgressSchema,
        artisanSkillsProgramSchema,
        artisanSupportSurfaceSchema,
        artisanEnablingControlSchema,
        catalogProductKindSchema,
        storefrontQuoteProofSchema,
        storefrontStockMtoSchema,
        storefrontOrderSupportSchema,
        storefrontModuleBoundarySchema,
        storefrontCheckoutContextSchema,
        quoteProofCheckoutBindSchema,
        catalogProductKindVariantSchema,
        apparelOptionSchema,
        engravingConstraintSchema,
        mtoDelaySchema,
        mtoDelayAckSchema,
        offertoryRecurringSchema,
        offertoryCampaignSchema,
        offertoryParishContentSchema,
        offertoryGivingBudgetSchema,
        offertoryAnonymousGivingSchema,
        memberIdentitySchema,
        websiteJourneySchema,
        offertoryTravelSchema,
        offertoryPastoralSchema,
        storefrontPublicSupportSchema,
        artisanCatalogPublishSchema,
        offertoryPrivacyPreferenceSchema,
        offertoryDonorSupportSchema,
        artisanBenefitsSchema,
        offertoryParishBeneficiarySchema,
        offertoryParishFinanceAdminSchema,
        offertoryTransactionIntegritySchema,
        offertoryPastoralWorkflowSchema,
        offertoryParishContentModerationSchema,
        offertoryPolicyOversightSchema,
        storefrontCartRetentionSchema,
        rosaryReminderDeliverySchema,
        familytiesTvPairingSchema,
        parishAssistanceTaxonomySchema,
        familytiesTvRoomSchema,
        parishTaxonomyIntakeSchema,
        myworksVolunteerReviewSchema,
        rosaryMemorialDonationSchema,
        familytiesTvMediaSchema,
        parishResponderSchema,
        parishRoutingSchema,
        parishSchedulingSchema,
        rosaryOrganizationRoleSchema,
        familytiesTvPrivacySchema,
        storefrontListShellSchema,
        myworksOpportunityPublicSchema,
        reconciliationReadinessSchema,
        sensitiveDataReadinessSchema,
        customerReturnReviewSchema,
        customerSupportThreadSchema,
        technologyOfferingSchema,
        staffOrderAdminSchema,
        snapshotConfirmationSchema,
        snapshotShipmentSchema,
        familyMediaSchema,
        artisanIndependentSellingSchema,
        commerceCartControlSchema,
        commercePrivacyHealthSchema
      );
      await ensureAdminPasswordResetSchema(env.DB, adminPasswordResetSchema, schemaReadinessProof);
      const calibration = calibrationMode(env);
      let catholicInitialization;
      if (calibration) {
        await verifyCalibrationPublicationGuards(env.DB);
      } else {
        catholicInitialization = await initializeCatholicStorefront(env.DB);
      }
      const reconcileCommerce = async () => {
        if (calibration) await assertCommerceOriginDataReady(env.DB);
        else await reconcileCommerceOrigins(env.DB);
      };
      let reconciliationReadiness = await readReconciliationReadinessWithProof(
        env.DB,
        catholicInitialization?.reconciliation_readiness_proof
      );
      const commerceReconciliation = await reconcileDomainIfNeeded(
        env.DB,
        reconciliationReadiness,
        RECONCILIATION_DOMAINS.COMMERCE_ORIGIN_ATTRIBUTION,
        reconcileCommerce
      );
      reconciliationReadiness = await refreshReconciliationReadinessAfter(
        env.DB,
        reconciliationReadiness,
        commerceReconciliation
      );
      const sensitiveReconciliation = await reconcileDomainIfNeeded(
        env.DB,
        reconciliationReadiness,
        RECONCILIATION_DOMAINS.SENSITIVE_DATA_AT_REST,
        async () => {
          await reconcileSensitiveDataAtRest(env.DB, env, {fullScanProof: true});
        }
      );
      reconciliationReadiness = await refreshReconciliationReadinessAfter(
        env.DB,
        reconciliationReadiness,
        sensitiveReconciliation
      );
      // Sensitive-data repair can update legacy orders, atomically
      // invalidating commerce evidence. Only that repair path needs a fresh
      // snapshot and a post-encryption commerce proof.
      if (sensitiveReconciliation.reconciled) {
        await reconcileDomainIfNeeded(
          env.DB,
          reconciliationReadiness,
          RECONCILIATION_DOMAINS.COMMERCE_ORIGIN_ATTRIBUTION,
          reconcileCommerce
        );
      }
      await reconcileDomainIfNeeded(
        env.DB,
        reconciliationReadiness,
        RECONCILIATION_DOMAINS.STOREFRONT_SEO_BASELINE,
        async () => {
          await reconcileStorefrontSeoBaselines(env.DB);
        }
      );
    }).catch((error) => {
      initialized = undefined;
      throw error;
    });
  }
  await initialized;
}

function numberParameter(url, name, minimum = 1, maximum = 1_000_000) {
  const value = url.searchParams.get(name);
  if (value == null || value === '') return undefined;
  if (!/^\d+$/.test(value)) throw new HttpError(400, `${name} is invalid`);
  const number = Number(value);
  if (!Number.isSafeInteger(number) || number < minimum || number > maximum) throw new HttpError(400, `${name} is invalid`);
  return number;
}

function pathIdentifier(pathname, pattern) {
  const match = pattern.exec(pathname);
  if (!match) return null;
  let value;
  try { value = decodeURIComponent(match[1]); } catch { throw new HttpError(404, 'Not found'); }
  if (!OPAQUE_ID.test(value)) throw new HttpError(404, 'Not found');
  return value;
}

function publicationCommandRoute(url) {
  if (url.href !== `${url.origin}${url.pathname}`) return null;
  const match = /^\/api\/admin\/storefronts\/(catholic-christian|hebrew-jewish)\/memberships\/([^/]+)\/publication-commands$/.exec(url.pathname);
  if (!match) return null;
  let membershipId;
  try { membershipId = decodeURIComponent(match[2]); } catch { throw new HttpError(404, 'Not found'); }
  if (!PUBLICATION_ID.test(membershipId)) throw new HttpError(404, 'Not found');
  return {
    storefrontKey: match[1] === 'catholic-christian' ? 'CATHOLIC_CHRISTIAN' : 'HEBREW_JEWISH',
    membershipId
  };
}

function membershipLifecycleRoute(url) {
  if (url.href !== `${url.origin}${url.pathname}`) return null;
  const match = /^\/api\/admin\/storefronts\/(catholic-christian|hebrew-jewish)\/memberships\/([^/]+)\/lifecycle-commands$/.exec(url.pathname);
  if (!match) return null;
  let membershipId;
  try { membershipId = decodeURIComponent(match[2]); } catch { throw new HttpError(404, 'Not found'); }
  if (!PUBLICATION_ID.test(membershipId)) throw new HttpError(404, 'Not found');
  return {
    storefrontKey: match[1] === 'catholic-christian' ? 'CATHOLIC_CHRISTIAN' : 'HEBREW_JEWISH',
    membershipId
  };
}

function storefrontMembershipOrderRoute(url) {
  const match = /^\/api\/admin\/storefronts\/(catholic-christian|hebrew-jewish)\/(membership-order|membership-order-commands)$/.exec(url.pathname);
  if (!match) return null;
  return {
    storefrontKey: match[1] === 'catholic-christian' ? 'CATHOLIC_CHRISTIAN' : 'HEBREW_JEWISH',
    action: match[2] === 'membership-order' ? 'READ' : 'WRITE'
  };
}

function storefrontMembershipAuthoringRoute(url) {
  if (url.href !== `${url.origin}${url.pathname}`) return null;
  const create = /^\/api\/admin\/storefronts\/(catholic-christian|hebrew-jewish)\/catalog-memberships$/.exec(url.pathname);
  if (create) {
    return {
      action: 'CREATE',
      storefrontKey: create[1] === 'catholic-christian' ? 'CATHOLIC_CHRISTIAN' : 'HEBREW_JEWISH'
    };
  }
  const update = /^\/api\/admin\/storefronts\/(catholic-christian|hebrew-jewish)\/catalog-memberships\/([^/]+)$/.exec(url.pathname);
  if (!update) return null;
  let membershipId;
  try { membershipId = decodeURIComponent(update[2]); } catch { throw new HttpError(404, 'Not found'); }
  if (!PUBLICATION_ID.test(membershipId)) throw new HttpError(404, 'Not found');
  return {
    action: 'UPDATE',
    storefrontKey: update[1] === 'catholic-christian' ? 'CATHOLIC_CHRISTIAN' : 'HEBREW_JEWISH',
    membershipId
  };
}

function storefrontMembershipSeoRoute(url) {
  if (url.href !== `${url.origin}${url.pathname}`) return null;
  const match = /^\/api\/admin\/storefronts\/(catholic-christian|hebrew-jewish)\/catalog-memberships\/([^/]+)\/seo$/.exec(url.pathname);
  if (!match) return null;
  let membershipId;
  try { membershipId = decodeURIComponent(match[2]); } catch { throw new HttpError(404, 'Not found'); }
  if (!PUBLICATION_ID.test(membershipId)) throw new HttpError(404, 'Not found');
  return {
    storefrontKey: match[1] === 'catholic-christian' ? 'CATHOLIC_CHRISTIAN' : 'HEBREW_JEWISH',
    membershipId
  };
}

function storefrontMembershipAuthoringBody(body, action) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'Membership authoring body must be a JSON object');
  }
  const allowed = action === 'CREATE' ? MEMBERSHIP_CREATE_BODY_FIELDS : MEMBERSHIP_UPDATE_BODY_FIELDS;
  if (Object.keys(body).some((key) => !allowed.has(key))) {
    throw new HttpError(400, 'Membership authoring body contains a field that is not allowed');
  }
  if (!Array.isArray(body.media)) return body;
  const media = body.media.map((item) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      throw new HttpError(400, 'Membership media must contain JSON objects');
    }
    if (Object.keys(item).some((key) => !MEMBERSHIP_MEDIA_BODY_FIELDS.has(key))) {
      throw new HttpError(400, 'Membership media contains a field that is not allowed');
    }
    return {
      mediaAssetId: item.media_asset_id,
      altText: item.alt_text,
      locale: item.locale,
      direction: item.direction,
      sortOrder: item.sort_order,
      isPrimary: item.is_primary
    };
  });
  return {...body, media};
}

function publicationCommandBody(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'Publication command must be a JSON object');
  }
  for (const key of Object.keys(body)) {
    if (!PUBLICATION_BODY_FIELDS.has(key)) throw new HttpError(400, `Publication command field ${key} is not allowed`);
  }
  return body;
}

function subjectTagBody(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Subject tag body must be a JSON object');
  for (const key of Object.keys(body)) {
    if (!SUBJECT_TAG_BODY_FIELDS.has(key)) throw new HttpError(400, `Subject tag field ${key} is not allowed`);
  }
  if (!Array.isArray(body.tags) || body.tags.some((tag) => typeof tag !== 'string')) throw new HttpError(400, 'Subject tags are invalid');
  return body;
}

function storefrontSubjectTagRoute(url) {
  if (url.href !== `${url.origin}${url.pathname}`) return null;
  const match = /^\/api\/admin\/storefronts\/(catholic-christian|hebrew-jewish)\/catalog-memberships\/([^/]+)\/subject-tags$/.exec(url.pathname);
  if (!match) return null;
  let membershipId;
  try { membershipId = decodeURIComponent(match[2]); } catch { throw new HttpError(404, 'Not found'); }
  if (!PUBLICATION_ID.test(membershipId)) throw new HttpError(404, 'Not found');
  return {
    storefrontKey: match[1] === 'catholic-christian' ? 'CATHOLIC_CHRISTIAN' : 'HEBREW_JEWISH',
    membershipId
  };
}

function membershipSeoBody(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'SEO metadata body must be a JSON object');
  }
  for (const key of Object.keys(body)) {
    if (!MEMBERSHIP_SEO_BODY_FIELDS.has(key)) throw new HttpError(400, `SEO metadata field ${key} is not allowed`);
  }
  return body;
}

function membershipLifecycleBody(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'Lifecycle command must be a JSON object');
  }
  for (const key of Object.keys(body)) {
    if (!LIFECYCLE_BODY_FIELDS.has(key)) throw new HttpError(400, `Lifecycle command field ${key} is not allowed`);
  }
  return body;
}

function membershipOrderBody(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'Order command must be a JSON object');
  }
  for (const key of Object.keys(body)) {
    if (!MEMBERSHIP_ORDER_BODY_FIELDS.has(key)) throw new HttpError(400, `Order command field ${key} is not allowed`);
  }
  return body;
}

function membershipOrderSearch(url) {
  const allowed = new Set(['page','page_size','order_version']);
  for (const key of url.searchParams.keys()) {
    if (!allowed.has(key) || url.searchParams.getAll(key).length !== 1) throw new HttpError(404, 'Storefront order not found');
  }
}

function requirePublicationJson(request) {
  const mediaType = (request.headers.get('content-type') || '').split(';', 1)[0].trim().toLowerCase();
  if (mediaType !== 'application/json') throw new HttpError(415, 'JSON required');
}

function securityHeaders(env, contentType) {
  const supabase = new URL(env.SUPABASE_URL).origin;
  return {
    ...noStoreHeaders,
    'Content-Type': contentType,
    'Content-Security-Policy': `default-src 'none'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; script-src 'self'; style-src 'self'; img-src 'self' blob: ${exactOrigin(env.STOREFRONT_ORIGIN, 'Storefront origin')}; connect-src 'self' ${supabase}; font-src 'self'; worker-src 'none'; manifest-src 'none'`,
    'Permissions-Policy': 'camera=(), geolocation=(), microphone=(), payment=(), usb=()',
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Cross-Origin-Resource-Policy': 'same-origin',
    'X-Frame-Options': 'DENY',
    'X-Robots-Tag': 'noindex, nofollow'
  };
}

async function adminAsset(request, env, pathname) {
  if (!env.ASSETS?.fetch || !['GET', 'HEAD'].includes(request.method)) return null;
  let asset = pathname;
  if (asset === '/') asset = '/admin.html';
  if (asset === '/auth/recovery' || asset === '/auth/recovery/') asset = '/recovery.html';
  if (!ADMIN_ASSETS.has(asset)) return null;
  const target = new URL(asset, request.url);
  const response = await env.ASSETS.fetch(new Request(target, {method: request.method, headers: {Accept: request.headers.get('Accept') || '*/*'}}));
  if (!response.ok) return new Response('Not found', {status: 404, headers: securityHeaders(env, 'text/plain; charset=utf-8')});
  const type = response.headers.get('content-type') || (asset.endsWith('.css') ? 'text/css; charset=utf-8' : asset.endsWith('.js') ? 'text/javascript; charset=utf-8' : 'text/html; charset=utf-8');
  return new Response(request.method === 'HEAD' ? null : response.body, {status: response.status, headers: securityHeaders(env, type)});
}

function configScript(request, env) {
  if (!['GET', 'HEAD'].includes(request.method)) throw new HttpError(405, 'Method not allowed');
  const config = {
    url: new URL(env.SUPABASE_URL).origin,
    publishableKey: env.SUPABASE_PUBLISHABLE_KEY,
    subjects: adminSubjects(env),
    adminOrigin: exactOrigin(env.ADMIN_ORIGIN, 'Administrator origin')
  };
  const body = `window.NYAH_PUBLIC_CONFIG=Object.freeze(${JSON.stringify(config).replaceAll('<', '\\u003c')});\n`;
  return new Response(request.method === 'HEAD' ? null : body, {headers: securityHeaders(env, 'text/javascript; charset=utf-8')});
}

function mediaResponse(media, {isPublic = false, storefrontScope = null} = {}) {
  if (!media?.body || media.content_type !== 'image/webp') throw new HttpError(404, 'Photo not found');
  const headers = {
    'Content-Type': 'image/webp',
    'Content-Length': String(media.body.byteLength),
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'; sandbox",
    'Cross-Origin-Resource-Policy': 'same-origin',
    'Strict-Transport-Security': STRICT_TRANSPORT_SECURITY,
    'Cache-Control': storefrontScope ? 'no-store, no-transform' : isPublic ? 'public, max-age=300, must-revalidate' : 'private, no-store, no-transform'
  };
  if (storefrontScope) headers['X-Storefront-Scope'] = storefrontScope;
  return new Response(media.body, {headers});
}

async function cancelMessageBody(body) {
  try { await body?.cancel?.(); } catch { /* The rejected message already owns cleanup. */ }
}

async function readRequestBytes(request, maximum) {
  const declaredText = request.headers.get('content-length');
  if (declaredText !== null) {
    if (!/^\d+$/.test(declaredText)) {
      await cancelMessageBody(request.body);
      throw new HttpError(400, 'Photo body is invalid');
    }
    const declared = Number(declaredText);
    if (!Number.isSafeInteger(declared) || declared > maximum) {
      await cancelMessageBody(request.body);
      throw new HttpError(413, 'Photo must be no larger than 5 MiB');
    }
  }
  if (!request.body || typeof request.body.getReader !== 'function') throw new HttpError(400, 'Photo is required');
  const reader = request.body.getReader();
  const chunks = [];
  let size = 0;
  try {
    while (true) {
      const {done, value} = await reader.read();
      if (done) break;
      if (!(value instanceof Uint8Array)) throw new HttpError(400, 'Photo body is invalid');
      size += value.byteLength;
      if (!Number.isSafeInteger(size) || size > maximum) {
        throw new HttpError(413, 'Photo must be no larger than 5 MiB');
      }
      chunks.push(value);
    }
  } catch (error) {
    try { await reader.cancel(); } catch { /* The stream may already be closed. */ }
    if (error instanceof HttpError) throw error;
    throw new HttpError(400, 'Photo body is invalid');
  } finally {
    try { reader.releaseLock(); } catch { /* The stream may already be released. */ }
  }
  if (!size) throw new HttpError(400, 'Photo is required');
  const output = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    output.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return output;
}

async function readLegacyPhoto(media, env) {
  if (!SAFE_LEGACY_PHOTO.test(media?.legacy_path || '')) throw new HttpError(404, 'Photo not found');
  const target = new URL(media.legacy_path, exactOrigin(env.STOREFRONT_ORIGIN, 'Storefront origin'));
  let response;
  try {
    response = await fetch(target, {
      headers: {Accept: 'image/jpeg'},
      redirect: 'error',
      signal: typeof AbortSignal?.timeout === 'function' ? AbortSignal.timeout(15_000) : undefined
    });
  } catch {
    throw new HttpError(404, 'Photo not found');
  }
  const mediaType = response.headers.get('content-type')?.split(';', 1)[0].trim().toLowerCase();
  if (!response.ok || mediaType !== 'image/jpeg') {
    await cancelMessageBody(response.body);
    throw new HttpError(404, 'Photo not found');
  }
  try {
    return await readRequestBytes(response, MEDIA_LIMITS.inputBytes);
  } catch {
    throw new HttpError(404, 'Photo not found');
  }
}

async function legacyPrivateMedia(media, env) {
  const body = await readLegacyPhoto(media, env);
  return new Response(body, {headers: {
    ...noStoreHeaders,
    'Content-Type': 'image/jpeg',
    'Content-Length': String(body.byteLength),
    'Content-Security-Policy': "default-src 'none'; sandbox",
    'Cross-Origin-Resource-Policy': 'same-origin'
  }});
}

function requireCurrentVersion(body, artwork) {
  if (!Number.isSafeInteger(body?.expected_version)) throw new HttpError(400, 'Expected version is required');
  if (body.expected_version !== artwork.version) {
    throw new HttpError(409, 'Draft changed in another session', {code: 'HEAD_CONFLICT', current_version: artwork.version});
  }
  if (artwork.state === 'archived') throw new HttpError(409, 'Restore this artwork before using Listing Copilot', {code: 'ARTWORK_ARCHIVED'});
}

function aiActionIdentifier(body, purpose) {
  const supplied = body?.request_id;
  if (typeof supplied !== 'string' || supplied.length < 8 || supplied.length > 100 || !OPAQUE_ID.test(supplied)) {
    throw new HttpError(400, 'AI request identifier is required');
  }
  return `copilot:${purpose}:${supplied}`;
}

function budgetHttpError(error) {
  return error instanceof AiBudgetError
    ? new HttpError(error.status, error.message, {code: error.code})
    : error;
}

async function sanitizedAssistanceImage(env, photo) {
  const media = await getManagedMedia(env.DB, photo.asset_id, 'display');
  if (media.body && media.content_type === 'image/webp') {
    return {asset_id: photo.asset_id, bytes: new Uint8Array(media.body)};
  }
  const raw = await readLegacyPhoto(media, env);
  const processed = await sanitizeImage(env.IMAGE_TRANSFORM, raw, 'image/jpeg', env.IMAGE_TRANSFORM_QUALIFIED);
  const display = processed.objects.find((item) => item.role === 'display' && item.contentType === 'image/webp');
  if (!display?.bytes) throw new HttpError(503, 'A sanitized display photo could not be prepared');
  return {asset_id: photo.asset_id, bytes: display.bytes};
}

async function assistanceImages(env, artwork, allPhotos) {
  const photos = Array.isArray(artwork.draft?.photos) ? artwork.draft.photos : [];
  const main = photos.find((item) => item.is_main === true && item.asset_id);
  if (!main) throw new HttpError(400, 'Save a main photo before using Listing Copilot', {fields: {photos: ['A saved main photo is required.']}});
  const selected = allPhotos ? [main, ...photos.filter((item) => item.asset_id && item.asset_id !== main.asset_id)] : [main];
  return Promise.all(selected.map((photo) => sanitizedAssistanceImage(env, photo)));
}

async function assertUnchangedArtwork(env, original) {
  const current = await getAdminArtwork(env.DB, original.id);
  if (current.version !== original.version || current.working_revision_id !== original.working_revision_id) {
    throw new HttpError(409, 'Draft changed while Listing Copilot was working', {code: 'HEAD_CONFLICT', current_version: current.version});
  }
  return current;
}

async function assertSupportedActivePolicy(database) {
  const active = await database.prepare(`SELECT id FROM catalog_policy_versions
    WHERE status='active' ORDER BY activated_at DESC,id DESC LIMIT 1`).first();
  if (active?.id !== POLICY_VERSION) {
    throw new HttpError(503, 'Canonical listing review is unavailable during a policy update', {code: 'POLICY_VERSION_UNAVAILABLE'});
  }
}

async function prepareAssistance(env, artwork, actor, {allPhotos = false, actionId} = {}) {
  if (!aiAssistCapabilities(env).enabled) {
    throw new HttpError(503, 'AI listing assistance is not configured', {code: 'AI_ASSIST_UNAVAILABLE'});
  }
  const images = await assistanceImages(env, artwork, allPhotos);
  let reservation;
  try {
    reservation = await reserveAiInferenceBudget(env.DB, {
      actionId: actionId || `copilot:internal:${crypto.randomUUID()}`,
      imageCount: images.length,
      modelId: env.AI_ASSIST_MODEL,
      actor
    }, {env});
  } catch (error) {
    throw budgetHttpError(error);
  }
  // A replayed identifier may represent an in-flight or already billed call.
  // Never dispatch it again without a fresh user action identifier.
  if (reservation.reused) {
    throw new HttpError(409, 'This Listing Copilot action was already submitted; start a new action to try again', {code: 'AI_ACTION_REPLAY'});
  }
  return {images, reservation};
}

async function prepareComplianceAssistance(env, artwork, actor, {allPhotos = false, actionId} = {}) {
  if (!aiAssistCapabilities(env).enabled) {
    throw new HttpError(503, 'AI listing assistance is not configured', {code: 'AI_ASSIST_UNAVAILABLE'});
  }
  const images = await assistanceImages(env, artwork, allPhotos);
  const reservation = await reserveComplianceAssistance(env, artwork, actor, {
    imageCount: images.length,
    actionId
  });
  return {images, reservation};
}

async function generateAndSaveAssistance(env, artwork, actor, {allPhotos = false, actionId, prepared} = {}) {
  const work = prepared || await prepareAssistance(env, artwork, actor, {allPhotos, actionId});
  const {images, reservation} = work;
  let results;
  try {
    results = await Promise.all(images.map((image) => generateListingAssistance(env, {
      image,
      draft: artwork.draft,
      disclosures: artwork.draft.compliance
    })));
  } catch (error) {
    try {
      await failAiInferenceBudget(env.DB, {
        reservationId: reservation.reservation_id,
        errorCode: error?.details?.code || 'workers_ai_failed'
      });
    } catch (reconciliationError) {
      throw budgetHttpError(reconciliationError);
    }
    throw error;
  }
  try {
    await reconcileAiInferenceBudget(env.DB, {
      reservationId: reservation.reservation_id,
      state: 'completed',
      actualCostMicrousd: reservation.estimated_cost_microusd,
      usage: {billing_basis: 'conservative_pre_dispatch_estimate', image_count: images.length}
    });
  } catch (error) {
    throw budgetHttpError(error);
  }
  await assertUnchangedArtwork(env, artwork);
  const primary = results[0];
  const suggestions = {
    ...primary.suggestions,
    alt_texts: results.flatMap((result) => result.suggestions.alt_texts)
  };
  const observations = results.flatMap((result, index) => result.observations.map((item) => ({...item, asset_id: images[index].asset_id})));
  const uncertainties = [...new Set(results.flatMap((result) => result.uncertainties))];
  const saved = await saveAiSuggestion(env.DB, {
    artworkId: artwork.id,
    revisionId: artwork.working_revision_id,
    assetIds: images.map((image) => image.asset_id),
    promptVersion: primary.prompt_version,
    model: primary.model,
    suggestions,
    observations,
    uncertainties
  }, actor);
  await assertUnchangedArtwork(env, artwork);
  return {
    assistance: {...primary, suggestions, observations, uncertainties},
    saved
  };
}

function adminListShape(result) {
  return {
    ...result,
    pagination: {
      page: result.page,
      page_size: result.page_size,
      total: result.total,
      total_pages: result.pages,
      showing_from: result.showing_from,
      showing_to: result.showing_to
    },
    counts: {...result.counts, draft: result.counts?.draft ?? result.counts?.drafts ?? 0}
  };
}

function saveBatchShape(result) {
  return {
    ...result,
    results: result.results.map((item) => ({
      ...item,
      id: item.artwork_id ?? item.id,
      version: item.saved_version ?? item.version,
      field_errors: item.field_errors ?? item.details?.fields ?? null
    }))
  };
}

async function publicApi(request, env, url) {
  if (url.origin !== exactOrigin(env.STOREFRONT_ORIGIN, 'Storefront origin')) throw new HttpError(404, 'Not found');
  if (request.method === 'POST' && ['/api/cart/quote', '/api/checkout'].includes(url.pathname)) {
    assertCommerceAllowed(env);
  }
  await ready(env);
  const memberResponse = await handleMemberAppRequest(request, memberAppEnvironment(env), url);
  if (memberResponse) return memberResponse;
  const scopedCatalog = /^\/api\/storefronts\/(catholic-christian|hebrew-jewish)\/catalog$/.exec(url.pathname);
  if (request.method === 'GET' && scopedCatalog) {
    if (storefrontCatalogSearch(url) == null) throw new HttpError(404, 'Catalog not found');
    const scope = publicCatalogScope(scopedCatalog[1]);
    const result = await listStorefrontPublicCatalog(env.DB, scope.slug, {
      page: numberParameter(url, 'page'),
      page_size: numberParameter(url, 'page_size', 1, 48),
      q: url.searchParams.get('q') || '',
      category: url.searchParams.get('category') || '',
      availability: url.searchParams.get('availability') || 'all',
      sort: url.searchParams.get('sort') || 'store',
      price_min: url.searchParams.get('price_min') || '',
      price_max: url.searchParams.get('price_max') || '',
      subject: url.searchParams.get('subject') || '',
      order_version: numberParameter(url, 'order_version', 0, Number.MAX_SAFE_INTEGER)
    });
    return publicJson({...result, pagination: {page: result.page, page_size: result.page_size, total: result.total, pages: result.pages}}, 200, {'X-Storefront-Scope': scope.storefront_key});
  }
  const scopedDetail = /^\/api\/storefronts\/(catholic-christian|hebrew-jewish)\/catalog\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && scopedDetail) {
    if (storefrontCatalogSearch(url) == null) throw new HttpError(404, 'Catalog not found');
    const scope = publicCatalogScope(scopedDetail[1]);
    let id;
    try { id = decodeURIComponent(scopedDetail[2]); } catch { throw new HttpError(404, 'Artwork not found'); }
    if (!PUBLIC_ID.test(id)) throw new HttpError(404, 'Artwork not found');
    return publicJson({item: await getStorefrontPublicArtwork(env.DB, scope.slug, id)}, 200, {'X-Storefront-Scope': scope.storefront_key});
  }
  const scopedPresentation = /^\/api\/storefronts\/(catholic-christian|hebrew-jewish)\/products\/([^/]+)\/presentation$/.exec(url.pathname);
  if (request.method === 'GET' && scopedPresentation) {
    if (url.search) throw new HttpError(404, 'Not found');
    const scope = publicCatalogScope(scopedPresentation[1]);
    let slug;
    try { slug = decodeURIComponent(scopedPresentation[2]); } catch { throw new HttpError(404, 'Product not found'); }
    return publicJson(
      await getStorefrontProductPresentation(env.DB, {storefrontKey: scope.storefront_key, slug}),
      200,
      {'X-Storefront-Scope': scope.storefront_key}
    );
  }
  const scopedMedia = /^\/catalog-media\/(catholic-christian|hebrew-jewish)\/([^/]+)\/(display|thumb)$/.exec(url.pathname);
  if (request.method === 'GET' && scopedMedia) {
    if (url.search) throw new HttpError(404, 'Photo not found');
    const scope = publicCatalogScope(scopedMedia[1]);
    let id;
    try { id = decodeURIComponent(scopedMedia[2]); } catch { throw new HttpError(404, 'Photo not found'); }
    if (!OPAQUE_ID.test(id)) throw new HttpError(404, 'Photo not found');
    const result = await getStorefrontManagedMedia(env.DB, scope.slug, id, scopedMedia[3] === 'thumb' ? 'thumbnail' : 'display');
    return mediaResponse(result, {isPublic: true, storefrontScope: scope.storefront_key});
  }
  if (request.method === 'GET' && url.pathname === '/api/catalog') {
    if (catholicCatalogSearch(url) == null) throw new HttpError(404, 'Catalog not found');
    const result = await listPublicCatalog(env.DB, {
      page: numberParameter(url, 'page'),
      page_size: numberParameter(url, 'page_size', 1, 48),
      q: url.searchParams.get('q') || '',
      category: url.searchParams.get('category') || '',
      availability: url.searchParams.get('availability') || 'all',
      sort: url.searchParams.get('sort') || 'store',
      price_min: url.searchParams.get('price_min') || '',
      price_max: url.searchParams.get('price_max') || '',
      subject: url.searchParams.get('subject') || ''
    });
    return publicJson({...result, pagination: {page: result.page, page_size: result.page_size, total: result.total, pages: result.pages}}, 200, {'X-Storefront-Scope': CATHOLIC_PUBLIC_SCOPE});
  }
  const detail = /^\/api\/catalog\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && detail) {
    if (catholicCatalogSearch(url) == null) throw new HttpError(404, 'Catalog not found');
    const id = decodeURIComponent(detail[1]);
    if (!PUBLIC_ID.test(id)) throw new HttpError(404, 'Artwork not found');
    return publicJson({item: await getPublicArtwork(env.DB, id)}, 200, {'X-Storefront-Scope': CATHOLIC_PUBLIC_SCOPE});
  }
  const media = /^\/catalog-media\/([^/]+)\/(display|thumb)$/.exec(url.pathname);
  if (request.method === 'GET' && media) {
    const id = decodeURIComponent(media[1]);
    if (!OPAQUE_ID.test(id)) throw new HttpError(404, 'Photo not found');
    const result = await getManagedMedia(env.DB, id, media[2] === 'thumb' ? 'thumbnail' : 'display', {publicOnly: true});
    return mediaResponse(result, {isPublic: true, storefrontScope: CATHOLIC_PUBLIC_SCOPE});
  }
  const cartOpen = /^\/api\/storefronts\/(catholic-christian|hebrew-jewish)\/cart$/.exec(url.pathname);
  if (request.method === 'POST' && cartOpen) {
    if (url.search) throw new HttpError(404, 'Not found');
    const scope = publicCatalogScope(cartOpen[1]);
    const capability = request.headers.get('X-Nyahsark-Cart-Capability');
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Cart body must be a JSON object');
    if (Object.keys(body).some((key) => key !== 'idempotency_key')) throw new HttpError(400, 'Cart field is not allowed');
    const result = await getOrCreateStorefrontGuestCart(env.DB, scope.storefront_key, capability, {
      now: Math.floor(Date.now() / 1000),
      activeTtlSeconds: 86_400,
      expirationPolicyVersion: 'guest-cart-fixed-v1',
      idempotencyKey: body.idempotency_key
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': scope.storefront_key});
  }
  const cartRead = /^\/api\/storefronts\/(catholic-christian|hebrew-jewish)\/cart\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && cartRead) {
    if (url.search) throw new HttpError(404, 'Not found');
    const scope = publicCatalogScope(cartRead[1]);
    let cartId;
    try { cartId = decodeURIComponent(cartRead[2]); } catch { throw new HttpError(404, 'Cart not found'); }
    if (!PUBLICATION_ID.test(cartId)) throw new HttpError(404, 'Cart not found');
    const capability = request.headers.get('X-Nyahsark-Cart-Capability');
    const result = await getStorefrontGuestCart(env.DB, scope.storefront_key, capability, cartId, {
      now: Math.floor(Date.now() / 1000)
    });
    return publicJson(result, 200, {'X-Storefront-Scope': scope.storefront_key});
  }
  const cartLine = /^\/api\/storefronts\/(catholic-christian|hebrew-jewish)\/cart\/([^/]+)\/lines$/.exec(url.pathname);
  if (request.method === 'POST' && cartLine) {
    if (url.search) throw new HttpError(404, 'Not found');
    const scope = publicCatalogScope(cartLine[1]);
    let cartId;
    try { cartId = decodeURIComponent(cartLine[2]); } catch { throw new HttpError(404, 'Cart not found'); }
    if (!PUBLICATION_ID.test(cartId)) throw new HttpError(404, 'Cart not found');
    const capability = request.headers.get('X-Nyahsark-Cart-Capability');
    const body = await readJson(request, 16 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Cart line body must be a JSON object');
    const allowed = new Set([
      'idempotency_key', 'expected_version', 'line_id', 'artwork_id', 'membership_id',
      'membership_content_version', 'membership_content_hash', 'artwork_revision_id',
      'artwork_revision_hash', 'configuration_id', 'quantity'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Cart line field is not allowed');
    const result = await addStorefrontCartLine(env.DB, scope.storefront_key, capability, cartId, {
      idempotencyKey: body.idempotency_key,
      expectedVersion: body.expected_version,
      lineId: body.line_id,
      artworkId: body.artwork_id,
      membershipId: body.membership_id,
      membershipContentVersion: body.membership_content_version,
      membershipContentHash: body.membership_content_hash,
      artworkRevisionId: body.artwork_revision_id,
      artworkRevisionHash: body.artwork_revision_hash,
      configurationId: body.configuration_id,
      quantity: body.quantity
    }, {now: Math.floor(Date.now() / 1000)});
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': scope.storefront_key});
  }
  const cartQuantity = /^\/api\/storefronts\/(catholic-christian|hebrew-jewish)\/cart\/([^/]+)\/lines\/([^/]+)\/quantity$/.exec(url.pathname);
  if (request.method === 'POST' && cartQuantity) {
    if (url.search) throw new HttpError(404, 'Not found');
    const scope = publicCatalogScope(cartQuantity[1]);
    let cartId;
    let lineId;
    try {
      cartId = decodeURIComponent(cartQuantity[2]);
      lineId = decodeURIComponent(cartQuantity[3]);
    } catch { throw new HttpError(404, 'Cart not found'); }
    if (!PUBLICATION_ID.test(cartId) || !PUBLICATION_ID.test(lineId)) throw new HttpError(404, 'Cart not found');
    const capability = request.headers.get('X-Nyahsark-Cart-Capability');
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Cart quantity body must be a JSON object');
    if (Object.keys(body).some((key) => !['idempotency_key', 'expected_version', 'quantity'].includes(key))) {
      throw new HttpError(400, 'Cart quantity field is not allowed');
    }
    const result = await setStorefrontCartLineQuantity(env.DB, scope.storefront_key, capability, cartId, {
      idempotencyKey: body.idempotency_key,
      expectedVersion: body.expected_version,
      lineId,
      quantity: body.quantity
    }, {now: Math.floor(Date.now() / 1000)});
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': scope.storefront_key});
  }
  const cartRemove = /^\/api\/storefronts\/(catholic-christian|hebrew-jewish)\/cart\/([^/]+)\/lines\/([^/]+)\/remove$/.exec(url.pathname);
  if (request.method === 'POST' && cartRemove) {
    if (url.search) throw new HttpError(404, 'Not found');
    const scope = publicCatalogScope(cartRemove[1]);
    let cartId;
    let lineId;
    try {
      cartId = decodeURIComponent(cartRemove[2]);
      lineId = decodeURIComponent(cartRemove[3]);
    } catch { throw new HttpError(404, 'Cart not found'); }
    if (!PUBLICATION_ID.test(cartId) || !PUBLICATION_ID.test(lineId)) throw new HttpError(404, 'Cart not found');
    const capability = request.headers.get('X-Nyahsark-Cart-Capability');
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Cart remove body must be a JSON object');
    if (Object.keys(body).some((key) => !['idempotency_key', 'expected_version'].includes(key))) {
      throw new HttpError(400, 'Cart remove field is not allowed');
    }
    const result = await removeStorefrontCartLine(env.DB, scope.storefront_key, capability, cartId, {
      idempotencyKey: body.idempotency_key,
      expectedVersion: body.expected_version,
      lineId
    }, {now: Math.floor(Date.now() / 1000)});
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': scope.storefront_key});
  }
  const cartQuote = /^\/api\/storefronts\/(catholic-christian|hebrew-jewish)\/cart\/([^/]+)\/quote$/.exec(url.pathname);
  if (request.method === 'POST' && cartQuote) {
    if (url.search) throw new HttpError(404, 'Not found');
    const scope = publicCatalogScope(cartQuote[1]);
    let cartId;
    try { cartId = decodeURIComponent(cartQuote[2]); } catch { throw new HttpError(404, 'Cart not found'); }
    if (!PUBLICATION_ID.test(cartId)) throw new HttpError(404, 'Cart not found');
    const capability = request.headers.get('X-Nyahsark-Cart-Capability');
    const body = await readJson(request, 16 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Cart quote body must be a JSON object');
    const allowed = new Set(['idempotency_key', 'expected_version', 'delivery_address', 'shipping_service_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Cart quote field is not allowed');
    const result = await createStorefrontCartQuote(env.DB, scope.storefront_key, capability, {
      cartId,
      expectedVersion: body.expected_version,
      idempotencyKey: body.idempotency_key,
      deliveryAddress: body.delivery_address,
      shippingServiceId: body.shipping_service_id
    }, env, {now: Math.floor(Date.now() / 1000)});
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': scope.storefront_key});
  }
  if (request.method === 'POST' && url.pathname === '/api/artisans/applications') {
    if (url.search) throw new HttpError(404, 'Not found');
    requireOrigin(request, env.STOREFRONT_ORIGIN);
    const body = await readJson(request, 16 * 1024);
    const silenced = await enforceArtisanApplicationAbuse(request, env, env.DB, body);
    if (silenced) return publicJson(silenced, 200);
    const result = await submitArtisanApplication(env.DB, body, env);
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/offertory/parishes') {
    const allowed = new Set(['q', 'country']);
    if ([...url.searchParams.keys()].some((key) => !allowed.has(key))) throw new HttpError(404, 'Not found');
    return publicJson(await listPublicOffertoryParishes(env.DB, {
      query: url.searchParams.get('q') || '',
      countryCode: url.searchParams.get('country') || ''
    }), 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  const offertoryParish = /^\/api\/offertory\/parishes\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && offertoryParish) {
    if (url.search) throw new HttpError(404, 'Not found');
    let slug;
    try { slug = decodeURIComponent(offertoryParish[1]); } catch { throw new HttpError(404, 'Parish not found'); }
    return publicJson(await getPublicOffertoryParish(env.DB, slug), 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  const offertoryCampaigns = /^\/api\/offertory\/parishes\/([^/]+)\/campaigns$/.exec(url.pathname);
  if (request.method === 'GET' && offertoryCampaigns) {
    if (url.search) throw new HttpError(404, 'Not found');
    let slug;
    try { slug = decodeURIComponent(offertoryCampaigns[1]); } catch { throw new HttpError(404, 'Parish not found'); }
    return publicJson(await listPublicOffertoryCampaigns(env.DB, slug), 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  const offertorySchedule = /^\/api\/offertory\/parishes\/([^/]+)\/schedule$/.exec(url.pathname);
  if (request.method === 'GET' && offertorySchedule) {
    if (url.search) throw new HttpError(404, 'Not found');
    let slug;
    try { slug = decodeURIComponent(offertorySchedule[1]); } catch { throw new HttpError(404, 'Parish not found'); }
    return publicJson(await getPublicParishSchedule(env.DB, slug), 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  const offertoryPosts = /^\/api\/offertory\/parishes\/([^/]+)\/posts$/.exec(url.pathname);
  if (request.method === 'GET' && offertoryPosts) {
    if ([...url.searchParams.keys()].some((key) => key !== 'from')) throw new HttpError(404, 'Not found');
    let slug;
    try { slug = decodeURIComponent(offertoryPosts[1]); } catch { throw new HttpError(404, 'Parish not found'); }
    return publicJson(await getPublicParishPosts(env.DB, slug, {from: url.searchParams.get('from') || ''}), 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  const offertoryFunds = /^\/api\/offertory\/parishes\/([^/]+)\/funds$/.exec(url.pathname);
  if (request.method === 'GET' && offertoryFunds) {
    if (url.search) throw new HttpError(404, 'Not found');
    let slug;
    try { slug = decodeURIComponent(offertoryFunds[1]); } catch { throw new HttpError(404, 'Parish not found'); }
    return publicJson(await listPublicOffertoryFunds(env.DB, slug), 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  if (request.method === 'GET' && url.pathname === '/api/offertory/travel') {
    const allowed = new Set(['country', 'q']);
    if ([...url.searchParams.keys()].some((key) => !allowed.has(key))) throw new HttpError(404, 'Not found');
    return publicJson(await searchTravelParishes(env.DB, {
      countryCode: url.searchParams.get('country') || '',
      query: url.searchParams.get('q') || ''
    }), 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  if (request.method === 'POST' && url.pathname === '/api/offertory/travel-visits') {
    if (url.search) throw new HttpError(404, 'Not found');
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Travel visit body must be a JSON object');
    const allowed = new Set(['request_id', 'parish_id', 'donor_reference', 'visited_on', 'visit_country_code', 'note']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Travel visit field is not allowed');
    const result = await recordTravelVisit(env.DB, {
      requestId: body.request_id,
      parishId: body.parish_id,
      donorReference: body.donor_reference,
      visitedOn: body.visited_on,
      visitCountryCode: body.visit_country_code,
      note: body.note
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  if (request.method === 'GET' && url.pathname === '/api/offertory/travel-visits') {
    if ([...url.searchParams.keys()].some((key) => key !== 'donor_reference')) throw new HttpError(404, 'Not found');
    return publicJson(await listTravelVisits(env.DB, {
      donorReference: url.searchParams.get('donor_reference') || ''
    }), 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  if (request.method === 'POST' && url.pathname === '/api/offertory/travel-visits/remove') {
    if (url.search) throw new HttpError(404, 'Not found');
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Travel visit remove body must be a JSON object');
    const allowed = new Set(['request_id', 'visit_id', 'expected_version', 'donor_reference']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Travel visit remove field is not allowed');
    const result = await removeTravelVisit(env.DB, {
      requestId: body.request_id,
      visitId: body.visit_id,
      expectedVersion: body.expected_version,
      donorReference: body.donor_reference
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  if (request.method === 'GET' && url.pathname === '/api/offertory/resources') {
    const allowed = new Set(['category']);
    if ([...url.searchParams.keys()].some((key) => !allowed.has(key))) throw new HttpError(404, 'Not found');
    return publicJson(await listPublicPastoralResources(env.DB, {
      category: url.searchParams.get('category') || ''
    }), 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  const offertoryResource = /^\/api\/offertory\/resources\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && offertoryResource) {
    if (url.search) throw new HttpError(404, 'Not found');
    let slug;
    try { slug = decodeURIComponent(offertoryResource[1]); } catch { throw new HttpError(404, 'Resource not found'); }
    return publicJson(await getPublicPastoralResource(env.DB, slug), 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  if (request.method === 'POST' && url.pathname === '/api/offertory/pastoral-requests') {
    if (url.search) throw new HttpError(404, 'Not found');
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Pastoral request body must be a JSON object');
    const allowed = new Set(['request_id', 'parish_id', 'request_kind', 'summary', 'preferred_contact', 'donor_reference', 'anonymous_token']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Pastoral request field is not allowed');
    const result = await submitPastoralRequest(env.DB, {
      requestId: body.request_id,
      parishId: body.parish_id,
      requestKind: body.request_kind,
      summary: body.summary,
      preferredContact: body.preferred_contact,
      donorReference: body.donor_reference,
      anonymousToken: body.anonymous_token
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  if (request.method === 'GET' && url.pathname === '/api/offertory/pastoral-requests') {
    const allowed = new Set(['donor_reference', 'anonymous_token']);
    if ([...url.searchParams.keys()].some((key) => !allowed.has(key))) throw new HttpError(404, 'Not found');
    return publicJson(await listPastoralRequests(env.DB, {
      donorReference: url.searchParams.get('donor_reference') || undefined,
      anonymousToken: url.searchParams.get('anonymous_token') || undefined
    }), 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  if (request.method === 'POST' && url.pathname === '/api/offertory/memorial-gifts') {
    if (url.search) throw new HttpError(404, 'Not found');
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Memorial gift body must be a JSON object');
    const allowed = new Set(['request_id', 'parish_id', 'resource_id', 'memorial_name', 'amount_cents', 'donor_reference']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Memorial gift field is not allowed');
    const result = await queueUnchargedMemorialGift(env.DB, {
      requestId: body.request_id,
      parishId: body.parish_id,
      resourceId: body.resource_id,
      memorialName: body.memorial_name,
      amountCents: body.amount_cents,
      donorReference: body.donor_reference
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  if (request.method === 'POST' && url.pathname === '/api/offertory/donation-intents') {
    if (url.search) throw new HttpError(404, 'Not found');
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Donation intent body must be a JSON object');
    const allowed = new Set(['request_id', 'fund_id', 'amount_cents']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Donation intent field is not allowed');
    const result = await createAnonymousOffertoryDonationIntent(env.DB, {
      requestId: body.request_id,
      fundId: body.fund_id,
      amountCents: body.amount_cents
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  const offertoryConfirmation = /^\/api\/offertory\/confirmations\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && offertoryConfirmation) {
    if (url.search) throw new HttpError(404, 'Not found');
    let reference;
    try { reference = decodeURIComponent(offertoryConfirmation[1]); } catch { throw new HttpError(404, 'Confirmation not found'); }
    return publicJson(await getPublicDonationConfirmation(env.DB, reference), 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  const offertoryStatement = /^\/api\/offertory\/statements\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && offertoryStatement) {
    if ([...url.searchParams.keys()].some((key) => key !== 'year')) throw new HttpError(404, 'Not found');
    let reference;
    try { reference = decodeURIComponent(offertoryStatement[1]); } catch { throw new HttpError(404, 'Statement not found'); }
    return publicJson(await getAnnualContributionStatement(env.DB, reference, url.searchParams.get('year') || ''), 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  if (request.method === 'GET' && url.pathname === '/api/orders/tracking') {
    const allowed = new Set(['order_ref', 'tracking_reference']);
    if ([...url.searchParams.keys()].some((key) => !allowed.has(key))) throw new HttpError(404, 'Not found');
    return publicJson(publicShipmentStatusContract(await getCatholicOrderShipmentStatus(env.DB, {
      orderRef: url.searchParams.get('order_ref') || '',
      trackingReference: url.searchParams.get('tracking_reference') || ''
    })), 200, {'X-Storefront-Scope': CATHOLIC_PUBLIC_SCOPE});
  }
  if (request.method === 'POST' && url.pathname === '/api/orders/tracking') {
    if (url.search) throw new HttpError(404, 'Not found');
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Shipment status body must be a JSON object');
    const keys = Object.keys(body);
    if (keys.length !== 2 || !Object.hasOwn(body, 'order_ref') || !Object.hasOwn(body, 'tracking_reference')) {
      throw new HttpError(400, 'Shipment status fields are invalid');
    }
    return publicJson(publicShipmentStatusContract(await getCatholicOrderShipmentStatus(env.DB, {
      orderRef: body.order_ref,
      trackingReference: body.tracking_reference
    })), 200, {'X-Storefront-Scope': CATHOLIC_PUBLIC_SCOPE});
  }
  if (request.method === 'POST' && url.pathname === '/api/orders/support-cases') {
    if (url.search) throw new HttpError(404, 'Not found');
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Support case body must be a JSON object');
    const keys = Object.keys(body);
    const allowed = new Set(['request_id', 'order_ref', 'tracking_reference', 'subject_summary', 'body_summary']);
    if (keys.length !== allowed.size || keys.some((key) => !allowed.has(key))) {
      throw new HttpError(400, 'Support case fields are invalid');
    }
    const result = await openPublicSupportCaseIntake(env.DB, {
      requestId: body.request_id,
      orderRef: body.order_ref,
      trackingReference: body.tracking_reference,
      subjectSummary: body.subject_summary,
      bodySummary: body.body_summary
    });
    return publicJson(
      publicSupportIntakeContract(result, body.request_id),
      result.idempotent ? 200 : 201,
      {'X-Storefront-Scope': CATHOLIC_PUBLIC_SCOPE}
    );
  }
  if (request.method === 'GET' && url.pathname === '/api/orders/support-cases') {
    const allowed = new Set(['case_id', 'order_ref', 'tracking_reference']);
    if ([...url.searchParams.keys()].some((key) => !allowed.has(key))) throw new HttpError(404, 'Not found');
    return publicJson(await getPublicSupportCase(env.DB, {
      caseId: url.searchParams.get('case_id') || '',
      orderRef: url.searchParams.get('order_ref') || '',
      trackingReference: url.searchParams.get('tracking_reference') || ''
    }), 200, {'X-Storefront-Scope': CATHOLIC_PUBLIC_SCOPE});
  }
  if (request.method === 'GET' && url.pathname === '/api/catholic/artisan-products') {
    if ([...url.searchParams.keys()].length) throw new HttpError(404, 'Not found');
    return publicJson(
      await listPublishedArtisanCatalogProducts(env.DB, 'CATHOLIC_CHRISTIAN'),
      200,
      {'X-Storefront-Scope': CATHOLIC_PUBLIC_SCOPE}
    );
  }
  if (request.method === 'POST' && url.pathname === '/api/offertory/support/cases') {
    if (url.search) throw new HttpError(404, 'Not found');
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Support case body must be a JSON object');
    const allowed = new Set([
      'request_id', 'account_subject', 'category', 'subject_summary', 'details_summary',
      'donation_reference', 'receipt_version', 'erase_financial_record', 'storefront_key'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Support case field is not allowed');
    const accountSubject = body.account_subject || '';
    const result = await openOffertoryDonorSupportCase(env.DB, {
      requestId: body.request_id,
      accountSubject,
      category: body.category,
      subjectSummary: body.subject_summary,
      detailsSummary: body.details_summary,
      donationReference: body.donation_reference,
      receiptVersion: body.receipt_version,
      eraseFinancialRecord: body.erase_financial_record,
      storefrontKey: body.storefront_key
    }, {
      subject: accountSubject,
      ownerSubject: accountSubject
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  if (request.method === 'GET' && url.pathname === '/api/offertory/support/cases') {
    const allowed = new Set(['case_id', 'account_subject']);
    if ([...url.searchParams.keys()].some((key) => !allowed.has(key))) throw new HttpError(404, 'Not found');
    const accountSubject = url.searchParams.get('account_subject') || '';
    return publicJson(await getOffertoryDonorSupportCase(env.DB, {
      caseId: url.searchParams.get('case_id') || '',
      accountSubject
    }, {
      subject: accountSubject,
      ownerSubject: accountSubject
    }), 200, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  if (request.method === 'POST' && url.pathname === '/api/offertory/support/cases/messages') {
    if (url.search) throw new HttpError(404, 'Not found');
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Support message body must be a JSON object');
    const allowed = new Set(['request_id', 'case_id', 'account_subject', 'body_summary', 'storefront_key']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Support message field is not allowed');
    const accountSubject = body.account_subject || '';
    const result = await addOffertoryDonorSupportMessage(env.DB, {
      requestId: body.request_id,
      caseId: body.case_id,
      accountSubject,
      bodySummary: body.body_summary,
      storefrontKey: body.storefront_key
    }, {
      subject: accountSubject,
      ownerSubject: accountSubject
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Offertory-Scope': 'CATHOLIC'});
  }
  if (request.method === 'POST' && url.pathname === '/api/cart/quote') {
    return publicJson(await createStorefrontQuote(env.DB, CATHOLIC_PUBLIC_SCOPE, await readJson(request, 64 * 1024), env));
  }
  if (request.method === 'POST' && url.pathname === '/api/checkout') {
    const result = await beginStorefrontCheckout(env.DB, CATHOLIC_PUBLIC_SCOPE, await readJson(request, 64 * 1024), env);
    return publicJson(checkoutPublicContract(result), 200, {'X-Storefront-Scope': CATHOLIC_PUBLIC_SCOPE});
  }
  if (request.method === 'POST' && url.pathname === '/api/checkout/status') {
    if (url.search) throw new HttpError(404, 'Not found');
    return publicJson(await recoverStorefrontCheckoutStatus(
      env.DB,
      CATHOLIC_PUBLIC_SCOPE,
      await readJson(request, 8 * 1024),
      env
    ), 200, {'X-Storefront-Scope': CATHOLIC_PUBLIC_SCOPE});
  }
  const listShellGet = /^\/api\/storefronts\/(catholic-christian|hebrew-jewish)\/list-shell$/.exec(url.pathname);
  if (request.method === 'GET' && listShellGet) {
    if (url.search) throw new HttpError(404, 'Not found');
    const scope = publicCatalogScope(listShellGet[1]);
    return publicJson(await getStorefrontListShell(env.DB, listShellGet[1]), 200, {
      'X-Storefront-Scope': scope.storefront_key
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/catholic/technology-offerings') {
    if (url.search) throw new HttpError(404, 'Not found');
    return publicJson(await listCatholicTechnologyOfferings(env.DB), 200, {
      'X-Storefront-Scope': CATHOLIC_PUBLIC_SCOPE
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/hebrew/technology-offerings') {
    throw new HttpError(403, 'Hebrew/Jewish technology offerings are not available');
  }
  if (request.method === 'GET' && url.pathname === '/api/myworks/opportunities') {
    const allowed = new Set(['work_category', 'limit']);
    if ([...url.searchParams.keys()].some((key) => !allowed.has(key))) throw new HttpError(404, 'Not found');
    return publicJson(await listMyWorksOpportunityPublic(env.DB, {
      workCategory: url.searchParams.get('work_category') || undefined,
      limit: numberParameter(url, 'limit', 1, 100)
    }), 200, {'X-Faith-Scope': 'CATHOLIC'});
  }
  const myworksPublicDetail = /^\/api\/myworks\/opportunities\/([^/]+)$/.exec(url.pathname);
  if (request.method === 'GET' && myworksPublicDetail) {
    if (url.search) throw new HttpError(404, 'Not found');
    let slug;
    try { slug = decodeURIComponent(myworksPublicDetail[1]); } catch { throw new HttpError(404, 'Opportunity not found'); }
    return publicJson(await getMyWorksOpportunityPublic(env.DB, slug), 200, {'X-Faith-Scope': 'CATHOLIC'});
  }
  async function memberActor() {
    const principal = await verifyMemberRequest(env.DB, {
      authorization: request.headers.get('Authorization') || '',
      cookieToken: parseSessionCookie(request.headers.get('Cookie') || '')
    }, memberAppEnvironment(env));
    return {subject: principal.subject, ownerSubject: env.SARAH_AUTH_SUB};
  }
  const customerOrder = /^\/api\/customer\/orders\/([^/]+)(?:\/(return-reviews))?$/.exec(url.pathname);
  if (customerOrder) {
    let orderRef;
    try { orderRef = decodeURIComponent(customerOrder[1]); } catch { throw new HttpError(404, 'Order not found'); }
    if (!PUBLICATION_ID.test(orderRef) && !/^[A-Za-z0-9][A-Za-z0-9._:-]{3,79}$/.test(orderRef)) {
      throw new HttpError(404, 'Order not found');
    }
    if (request.method === 'GET' && !customerOrder[2]) {
      if (url.search) throw new HttpError(404, 'Not found');
      return publicJson(await getCatholicCustomerOrder(env.DB, orderRef, await memberActor()), 200, {
        'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
      });
    }
    if (request.method === 'POST' && customerOrder[2] === 'return-reviews') {
      if (url.search) throw new HttpError(404, 'Not found');
      requirePublicationJson(request);
      const body = await readJson(request, 8 * 1024);
      if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Return review body must be a JSON object');
      const allowed = new Set(['request_id', 'expected_version', 'resolution', 'details', 'idempotency_key', 'live_refund_executed', 'ai_determination']);
      if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Return review field is not allowed');
      const result = await requestCatholicReturnReview(env.DB, {
        requestId: body.request_id || body.idempotency_key,
        orderRef,
        expectedVersion: body.expected_version,
        resolution: body.resolution,
        details: body.details,
        liveRefundExecuted: body.live_refund_executed,
        aiDetermination: body.ai_determination
      }, await memberActor());
      return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
    }
    throw new HttpError(404, 'Not found');
  }
  if (url.pathname === '/api/customer/operations/status') {
    if (request.method === 'GET') {
      if ([...url.searchParams.keys()].some((key) => key !== 'operation_reference')) throw new HttpError(404, 'Not found');
      const operationReference = url.searchParams.get('operation_reference');
      if (!operationReference) throw new HttpError(404, 'Not found');
      return publicJson(await getCatholicCustomerOperation(env.DB, operationReference, await memberActor()), 200, {
        'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
      });
    }
    if (request.method === 'POST') {
      if (url.search) throw new HttpError(404, 'Not found');
      requirePublicationJson(request);
      const body = await readJson(request, 8 * 1024);
      if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Operation status body must be a JSON object');
      const allowed = new Set(['operation_reference', 'order_reference', 'idempotency_key', 'request_id']);
      if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Operation status field is not allowed');
      return publicJson(await getCatholicCustomerOperation(env.DB, body.operation_reference, await memberActor()), 200, {
        'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
      });
    }
  }
  throw new HttpError(404, 'Not found');
}

async function adminApi(request, env, url) {
  if (url.origin !== exactOrigin(env.ADMIN_ORIGIN, 'Administrator origin')) throw new HttpError(404, 'Not found');
  const identity = await makeVerifier(env)(request);
  if (WRITE_METHODS.has(request.method)) requireOrigin(request, env.ADMIN_ORIGIN);
  await ensureAdminPasswordResetSchema(env.DB, adminPasswordResetSchema);
  const passwordStatus = request.method === 'GET' && url.pathname === '/api/admin/auth/password-change/status' && !url.search;
  const passwordComplete = request.method === 'POST' && url.pathname === '/api/admin/auth/password-change/complete' && !url.search;
  const reset = await getAdminPasswordReset(env.DB, identity.subject);
  if (passwordStatus) {
    if (reset.required) await observeAdminPasswordReset(env.DB, identity.subject, identity.updatedAt);
    return json({password_change_required: reset.required});
  }
  if (passwordComplete) {
    const body = await readJson(request, 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body) || Object.keys(body).length) {
      throw new HttpError(400, 'Password change completion body must be empty');
    }
    return json(await completeAdminPasswordReset(env.DB, identity.subject, identity.updatedAt));
  }
  assertAdminPasswordResetCleared(reset);
  await ready(env);
  const actor = `admin:${identity.subject}`;

  if (request.method === 'GET' && url.pathname === '/api/admin/capabilities') {
    let budget;
    try { budget = await getAiBudgetStatus(env.DB, env); }
    catch (error) { throw budgetHttpError(error); }
    return json({
      media: mediaCapabilities(env.IMAGE_TRANSFORM_QUALIFIED),
      ai: {...aiAssistCapabilities(env), budget},
      compliance: {policy_version: POLICY_VERSION, deterministic_enforcement: true, human_review: true, priest_escalation: true}
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/capabilities/probe') {
    const type = (request.headers.get('content-type') || '').toLowerCase().split(';')[0].trim();
    const bytes = await readRequestBytes(request, MEDIA_LIMITS.inputBytes);
    const processed = await sanitizeImage(env.IMAGE_TRANSFORM, bytes, type, 'yes');
    return json({qualified: true, input: processed.input, output_roles: processed.objects.map((item) => item.role)});
  }
  const membershipOrderRoute = storefrontMembershipOrderRoute(url);
  if (membershipOrderRoute) {
    if (membershipOrderRoute.action === 'READ') {
      if (request.method !== 'GET') throw new HttpError(404, 'Not found');
      membershipOrderSearch(url);
      return json(await getStorefrontMembershipOrder(env.DB, {
        storefrontKey: membershipOrderRoute.storefrontKey,
        page: numberParameter(url, 'page') ?? 1,
        pageSize: numberParameter(url, 'page_size', 1, 500) ?? 100,
        orderVersion: numberParameter(url, 'order_version', 0, Number.MAX_SAFE_INTEGER)
      }, {
        subject: identity.subject,
        ownerSubject: env.SARAH_AUTH_SUB
      }));
    }
    if (request.method !== 'POST' || url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = membershipOrderBody(await readJson(request, 1024 * 1024));
    const result = await executeStorefrontMembershipOrder(env.DB, {
      storefrontKey: membershipOrderRoute.storefrontKey,
      requestId: body.request_id,
      expectedVersion: body.expected_version,
      orderedMembershipIds: body.ordered_membership_ids,
      note: body.note
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  const catalogPreview = STOREFRONT_PREVIEW_ROUTES[url.pathname];
  if (
    url.pathname === '/api/admin/storefronts/catholic-christian/catalog-preview' ||
    url.pathname === '/api/admin/storefronts/hebrew-jewish/catalog-preview' ||
    (url.pathname.startsWith('/api/admin/storefronts/') && url.pathname.endsWith('/catalog-preview'))
  ) {
    if (request.method !== 'GET' || !catalogPreview) throw new HttpError(404, 'Storefront not found');
    assertPreviewRouteAgreement(url.searchParams, catalogPreview);
    return json(await getStorefrontCatalogPreview(env.DB, catalogPreview.storefront_key, {page: numberParameter(url, 'page') ?? 1}));
  }
  const membershipSeoRoute = storefrontMembershipSeoRoute(url);
  if (membershipSeoRoute) {
    if (request.method !== 'PUT') throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = membershipSeoBody(await readJson(request, 8 * 1024));
    const result = await executeStorefrontMembershipSeo(env.DB, {
      storefrontKey: membershipSeoRoute.storefrontKey,
      membershipId: membershipSeoRoute.membershipId,
      requestId: body.request_id,
      expectedMembershipContentVersion: body.expected_membership_content_version,
      expectedMembershipContentHash: body.expected_membership_content_hash,
      expectedSeoVersion: body.expected_seo_version,
      expectedSeoHash: body.expected_seo_hash,
      seoTitle: body.seo_title,
      metaDescription: body.meta_description,
      note: body.note
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  const subjectTagRoute = storefrontSubjectTagRoute(url);
  if (subjectTagRoute) {
    if (request.method !== 'PUT') throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = subjectTagBody(await readJson(request, 8 * 1024));
    const result = await executeStorefrontSubjectTags(env.DB, {
      storefrontKey: subjectTagRoute.storefrontKey,
      membershipId: subjectTagRoute.membershipId,
      requestId: body.request_id,
      expectedContentVersion: body.expected_content_version,
      expectedContentHash: body.expected_content_hash,
      tags: body.tags
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  const membershipAuthoringRoute = storefrontMembershipAuthoringRoute(url);
  if (membershipAuthoringRoute) {
    if (
      (membershipAuthoringRoute.action === 'CREATE' && request.method !== 'POST') ||
      (membershipAuthoringRoute.action === 'UPDATE' && request.method !== 'PUT')
    ) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = storefrontMembershipAuthoringBody(await readJson(request, 32 * 1024), membershipAuthoringRoute.action);
    const input = {
      action: membershipAuthoringRoute.action,
      storefrontKey: membershipAuthoringRoute.storefrontKey,
      requestId: body.request_id,
      storefrontSlug: body.storefront_slug,
      publicTitle: body.public_title,
      publicDescription: body.public_description,
      taxonomyLabel: body.taxonomy_label,
      offeredForSale: body.offered_for_sale,
      locale: body.locale,
      direction: body.direction,
      media: body.media
    };
    if (membershipAuthoringRoute.action === 'CREATE') {
      input.artworkId = body.artwork_id;
    } else {
      input.membershipId = membershipAuthoringRoute.membershipId;
      input.expectedContentVersion = body.expected_content_version;
      input.expectedContentHash = body.expected_content_hash;
    }
    const result = await executeStorefrontMembershipAuthoring(env.DB, input, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, membershipAuthoringRoute.action === 'CREATE' && !result.idempotent ? 201 : 200);
  }
  const publicationRoute = publicationCommandRoute(url);
  if (publicationRoute) {
    if (request.method !== 'POST') throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = publicationCommandBody(await readJson(request, 16 * 1024));
    if (body.action === 'PUBLISH' || body.action === 'REPUBLISH') assertPublicationAllowed(env);
    const result = await executeStorefrontPublicationCommand(env.DB, {
      storefrontKey: publicationRoute.storefrontKey,
      membershipId: publicationRoute.membershipId,
      action: body.action,
      expectedState: body.expected_state,
      expectedContentVersion: body.expected_content_version,
      expectedContentHash: body.expected_content_hash,
      expectedSeoVersion: body.expected_seo_version,
      expectedSeoHash: body.expected_seo_hash,
      artworkRevisionId: body.artwork_revision_id,
      artworkRevisionHash: body.artwork_revision_hash,
      requestId: body.request_id,
      note: body.note,
      approvalRef: body.approval_ref
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  const lifecycleRoute = membershipLifecycleRoute(url);
  if (lifecycleRoute) {
    if (request.method !== 'POST') throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = membershipLifecycleBody(await readJson(request, 16 * 1024));
    const result = await executeStorefrontMembershipLifecycle(env.DB, {
      storefrontKey: lifecycleRoute.storefrontKey,
      membershipId: lifecycleRoute.membershipId,
      action: body.action,
      expectedState: body.expected_state,
      expectedContentVersion: body.expected_content_version,
      expectedContentHash: body.expected_content_hash,
      requestId: body.request_id,
      note: body.note
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/artworks') {
    return json(adminListShape(await listAdminArtworks(env.DB, {
      page: numberParameter(url, 'page'),
      q: url.searchParams.get('q') || '',
      status: url.searchParams.get('status') || 'all'
    })));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/artwork-drafts:batch') {
    return json(saveBatchShape(await saveDraftBatch(env.DB, await readJson(request), actor)));
  }
  const adminArtwork = pathIdentifier(url.pathname, /^\/api\/admin\/artworks\/([^/]+)$/);
  if (request.method === 'GET' && adminArtwork) return json({artwork: await getAdminArtwork(env.DB, adminArtwork)});
  const assistDraft = pathIdentifier(url.pathname, /^\/api\/admin\/artworks\/([^/]+)\/assist\/draft-copy$/);
  if (request.method === 'POST' && assistDraft) {
    const body = await readJson(request, 32 * 1024);
    const artwork = await getAdminArtwork(env.DB, assistDraft);
    requireCurrentVersion(body, artwork);
    const {assistance} = await dispatchDraftCopyIfAllowed(artwork.draft, () => generateAndSaveAssistance(env, artwork, actor, {
      allPhotos: true,
      actionId: aiActionIdentifier(body, 'draft-copy')
    }));
    return json({
      suggestion: {
        ...assistance.suggestions,
        observations: assistance.observations,
        uncertainties: assistance.uncertainties
      },
      observations: assistance.observations,
      uncertainties: assistance.uncertainties,
      prompt_version: assistance.prompt_version,
      message: 'Editable wording suggestions are ready. Nothing was saved to the listing or published.'
    });
  }
  const assistPrice = pathIdentifier(url.pathname, /^\/api\/admin\/artworks\/([^/]+)\/assist\/price$/);
  if (request.method === 'POST' && assistPrice) {
    const body = await readJson(request, 32 * 1024);
    const artwork = await getAdminArtwork(env.DB, assistPrice);
    requireCurrentVersion(body, artwork);
    const pricingPreference = await savePricingPreference(env.DB, {
      artwork_id: artwork.id,
      seller_floor_cents: body.seller_floor_cents
    }, actor);
    const guidance = await getListingPriceGuidance(env.DB, {
      artwork_id: artwork.id,
      revision_id: artwork.working_revision_id
    });
    await assertUnchangedArtwork(env, artwork);
    return json({...guidance, pricing_preference: pricingPreference, message: 'Advisory price guidance is ready. The seller floor was saved. No price was changed or published.'});
  }
  const assessCompliance = pathIdentifier(url.pathname, /^\/api\/admin\/artworks\/([^/]+)\/compliance\/assess$/);
  if (request.method === 'POST' && assessCompliance) {
    const body = await readJson(request, 32 * 1024);
    const artwork = await getAdminArtwork(env.DB, assessCompliance);
    requireCurrentVersion(body, artwork);
    await assertSupportedActivePolicy(env.DB);
    const preflight = deterministicPolicyPreflight(artwork.draft);
    if (preflight.decision === 'block') {
      const assessment = await runDeterministicAssessment(env.DB, {
        artwork_id: artwork.id,
        revision_id: artwork.working_revision_id,
        offered_for_sale: artwork.draft.offered_for_sale,
        disclosures: artwork.draft.compliance,
        observations: [],
        source: 'deterministic'
      }, actor);
      await assertSupportedActivePolicy(env.DB);
      await assertUnchangedArtwork(env, artwork);
      return json({
        assessment,
        suggestion: null,
        ai_observations_used: 0,
        message: 'Canonical listing review recorded a deterministic sale block from the saved listing facts. Workers AI was not invoked.'
      });
    }
    const capabilities = aiAssistCapabilities(env);
    let observations = [];
    let suggestion = null;
    let model = null;
    let promptVersion = null;
    if (artwork.draft.offered_for_sale && capabilities.enabled) {
      let aiAttemptStarted = false;
      try {
        const prepared = await prepareComplianceAssistance(env, artwork, actor, {
          allPhotos: true,
          actionId: aiActionIdentifier(body, 'compliance')
        });
        aiAttemptStarted = true;
        const {assistance} = await generateAndSaveAssistance(env, artwork, actor, {
          allPhotos: true,
          prepared
        });
        observations = assistance.observations;
        suggestion = {
          ...assistance.suggestions,
          observations: assistance.observations,
          uncertainties: assistance.uncertainties
        };
        model = assistance.model;
        promptVersion = assistance.prompt_version;
      } catch (error) {
        if (aiAttemptStarted && error?.details?.code !== 'HEAD_CONFLICT') {
          await saveAssessment(env.DB, {
            artwork_id: artwork.id,
            revision_id: artwork.working_revision_id,
            policy_version: POLICY_VERSION,
            decision: 'error',
            source: 'ai_assisted',
            reason_codes: ['visual_analysis_unavailable'],
            messages: ['Visual analysis could not be completed. Sale publication remains unavailable until a new assessment succeeds.'],
            citations: []
          }, actor);
        }
        throw error;
      }
    }
    await assertSupportedActivePolicy(env.DB);
    const assessment = await runDeterministicAssessment(env.DB, {
      artwork_id: artwork.id,
      revision_id: artwork.working_revision_id,
      offered_for_sale: artwork.draft.offered_for_sale,
      disclosures: artwork.draft.compliance,
      observations,
      source: model ? 'ai_assisted' : 'deterministic',
      model_id: model,
      prompt_version: promptVersion
    }, actor);
    await assertSupportedActivePolicy(env.DB);
    await assertUnchangedArtwork(env, artwork);
    return json({
      assessment,
      suggestion,
      ai_observations_used: observations.length,
      message: capabilities.enabled && artwork.draft.offered_for_sale
        ? 'Canonical listing review completed using all saved photographs and seller disclosures.'
        : 'Canonical listing review completed from the saved seller disclosures.'
    });
  }
  const reviewCompliance = pathIdentifier(url.pathname, /^\/api\/admin\/artworks\/([^/]+)\/compliance\/review$/);
  if (request.method === 'POST' && reviewCompliance) {
    const body = await readJson(request, 32 * 1024);
    const artwork = await getAdminArtwork(env.DB, reviewCompliance);
    requireCurrentVersion(body, artwork);
    const note = typeof body.note === 'string' ? body.note.trim() : '';
    if (note.length < 8 || note.length > 2000) throw new HttpError(400, 'A review note of 8 to 2,000 characters is required');
    if (!['approve', 'block', 'request_information'].includes(body.decision)) throw new HttpError(400, 'Review decision is invalid');
    await assertSupportedActivePolicy(env.DB);
    const current = await getActiveAssessment(env.DB, artwork.working_revision_id);
    if (!current) throw new HttpError(409, 'Run canonical listing review before recording a human decision', {code: 'ASSESSMENT_REQUIRED'});
    await assertUnchangedArtwork(env, artwork);
    await assertSupportedActivePolicy(env.DB);
    const assessment = await saveHumanReview(env.DB, {
      assessment_id: current.id,
      decision: body.decision,
      note
    }, actor);
    await assertSupportedActivePolicy(env.DB);
    await assertUnchangedArtwork(env, artwork);
    return json({assessment, message: 'Human review decision recorded in the immutable audit history.'});
  }
  const escalateCompliance = pathIdentifier(url.pathname, /^\/api\/admin\/artworks\/([^/]+)\/compliance\/escalate$/);
  if (request.method === 'POST' && escalateCompliance) {
    const body = await readJson(request, 32 * 1024);
    const artwork = await getAdminArtwork(env.DB, escalateCompliance);
    requireCurrentVersion(body, artwork);
    await assertSupportedActivePolicy(env.DB);
    const current = await getActiveAssessment(env.DB, artwork.working_revision_id);
    if (!current) throw new HttpError(409, 'Run canonical listing review before recording a consultation', {code: 'ASSESSMENT_REQUIRED'});
    await assertUnchangedArtwork(env, artwork);
    const result = await saveReviewEscalation(env.DB, {
      assessment_id: current.id,
      stage: body.stage,
      outcome: body.outcome,
      reviewer_role: body.reviewer_role,
      note: body.note
    }, actor);
    await assertSupportedActivePolicy(env.DB);
    await assertUnchangedArtwork(env, artwork);
    return json({...result, message: 'Human consultation recorded in the immutable compliance history.'});
  }
  const preview = pathIdentifier(url.pathname, /^\/api\/admin\/artworks\/([^/]+)\/preview$/);
  if (request.method === 'POST' && preview) {
    const body = await readJson(request);
    return json(await previewDraft(env.DB, preview, body.draft));
  }
  const publish = pathIdentifier(url.pathname, /^\/api\/admin\/artworks\/([^/]+)\/publish$/);
  if (request.method === 'POST' && publish) {
    assertPublicationAllowed(env);
    return json({artwork: await publishArtwork(env.DB, publish, await readJson(request), actor), message: 'Artwork published.'});
  }
  const archive = pathIdentifier(url.pathname, /^\/api\/admin\/artworks\/([^/]+)\/archive$/);
  if (request.method === 'POST' && archive) {
    const body = await readJson(request);
    return json({artwork: await archiveArtwork(env.DB, archive, body.expected_version, actor)});
  }
  const restore = pathIdentifier(url.pathname, /^\/api\/admin\/artworks\/([^/]+)\/restore$/);
  if (request.method === 'POST' && restore) {
    const body = await readJson(request);
    return json({artwork: await restoreArtwork(env.DB, restore, body.expected_version, actor)});
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/store-order') {
    const result = await saveStoreOrder(env.DB, await readJson(request), actor);
    return json({...result, order_version: result.version});
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/uploads') {
    if (env.IMAGE_TRANSFORM_QUALIFIED !== 'yes') throw new HttpError(503, 'Photo processing is not available');
    const body = await readJson(request, 32 * 1024);
    if (!MEDIA_LIMITS.supportedMimeTypes.includes(String(body.content_type || '').toLowerCase())) throw new HttpError(415, 'Supported photo types are JPEG, PNG, WebP, HEIC, and HEIF');
    if (!Number.isSafeInteger(body.byte_size) || body.byte_size < 1 || body.byte_size > MEDIA_LIMITS.inputBytes) {
      throw new HttpError(413, 'Photo must be no larger than 5 MiB');
    }
    if (typeof body.filename !== 'string' || !body.filename || body.filename.length > 255) throw new HttpError(400, 'Photo filename is invalid');
    const result = await allocateUpload(env.DB, body);
    return json({...result, upload_url: `/api/admin/uploads/${result.upload_id}`}, result.state === 'allocated' ? 201 : 200);
  }
  const upload = pathIdentifier(url.pathname, /^\/api\/admin\/uploads\/([^/]+)$/);
  if (request.method === 'PUT' && upload) {
    const type = (request.headers.get('content-type') || '').toLowerCase().split(';')[0].trim();
    const bytes = await readRequestBytes(request, MEDIA_LIMITS.inputBytes);
    try {
      const processed = await sanitizeImage(env.IMAGE_TRANSFORM, bytes, type, env.IMAGE_TRANSFORM_QUALIFIED);
      const committed = await commitSuccessfulUpload(env.DB, upload, processed, actor);
      const owner = await env.DB.prepare('SELECT artwork_id FROM catalog_media_assets WHERE id=?').bind(committed.asset_id).first();
      if (!owner?.artwork_id) throw new HttpError(500, 'Uploaded photo owner could not be confirmed');
      return json({...committed, version: committed.saved_version, artwork: await getAdminArtwork(env.DB, owner.artwork_id)});
    } catch (error) {
      try { await failUpload(env.DB, upload, error?.status ? `HTTP_${error.status}` : 'PROCESSING_FAILED'); } catch {}
      throw error;
    }
  }
  const privateMedia = /^\/api\/admin\/media\/([^/]+)\/(master|display|thumb|thumbnail)$/.exec(url.pathname);
  if (request.method === 'GET' && privateMedia) {
    const id = decodeURIComponent(privateMedia[1]);
    if (!OPAQUE_ID.test(id)) throw new HttpError(404, 'Photo not found');
    const role = privateMedia[2] === 'thumb' ? 'thumbnail' : privateMedia[2];
    const result = await getManagedMedia(env.DB, id, role);
    return result.legacy_path ? legacyPrivateMedia(result, env) : mediaResponse(result);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/artisans/participants') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 16 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Participant body must be a JSON object');
    const allowed = new Set([
      'request_id', 'display_name', 'preferred_language', 'communication_preference',
      'accessibility_preferences', 'account_subject'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Participant field is not allowed');
    const result = await createArtisanParticipantProfile(env.DB, {
      requestId: body.request_id,
      displayName: body.display_name,
      preferredLanguage: body.preferred_language,
      communicationPreference: body.communication_preference,
      accessibilityPreferences: body.accessibility_preferences,
      accountSubject: body.account_subject
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/artisans/assignments') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 16 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Assignment body must be a JSON object');
    const allowed = new Set(['request_id', 'participant_id', 'title', 'summary']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Assignment field is not allowed');
    const result = await createArtisanAssignment(env.DB, {
      requestId: body.request_id,
      participantId: body.participant_id,
      title: body.title,
      summary: body.summary
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/artisans/assignments') {
    if ([...url.searchParams.keys()].some((key) => key !== 'participant_id')) throw new HttpError(404, 'Not found');
    const participantId = url.searchParams.get('participant_id');
    if (!participantId || !PUBLICATION_ID.test(participantId)) throw new HttpError(404, 'Not found');
    return json(await listArtisanAssignments(env.DB, participantId));
  }
  const assignmentAbility = /^\/api\/admin\/artisans\/assignments\/([^/]+)\/ability$/.exec(url.pathname);
  if (request.method === 'POST' && assignmentAbility) {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    let assignmentId;
    try { assignmentId = decodeURIComponent(assignmentAbility[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(assignmentId)) throw new HttpError(404, 'Not found');
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Assignment ability body must be a JSON object');
    const allowed = new Set([
      'request_id', 'assessment_id', 'motor_requirement', 'attention_requirement',
      'communication_requirement', 'selection_rationale'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Assignment ability field is not allowed');
    const result = await linkArtisanAssignmentAbility(env.DB, {
      requestId: body.request_id,
      assignmentId,
      assessmentId: body.assessment_id,
      motorRequirement: body.motor_requirement,
      attentionRequirement: body.attention_requirement,
      communicationRequirement: body.communication_requirement,
      selectionRationale: body.selection_rationale
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/artisans/time-entries') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 16 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Time entry body must be a JSON object');
    const allowed = new Set([
      'request_id', 'participant_id', 'assignment_id', 'started_at', 'ended_at', 'break_seconds', 'note'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Time entry field is not allowed');
    const result = await createArtisanTimeEntry(env.DB, {
      requestId: body.request_id,
      participantId: body.participant_id,
      assignmentId: body.assignment_id,
      startedAt: body.started_at,
      endedAt: body.ended_at,
      breakSeconds: body.break_seconds,
      note: body.note
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/artisans/agreements') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 16 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Agreement body must be a JSON object');
    const allowed = new Set([
      'request_id', 'participant_id', 'agreement_type', 'label', 'currency', 'rate_cents', 'effective_from'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Agreement field is not allowed');
    const result = await createArtisanAgreement(env.DB, {
      requestId: body.request_id,
      participantId: body.participant_id,
      agreementType: body.agreement_type,
      label: body.label,
      currency: body.currency,
      rateCents: body.rate_cents,
      effectiveFrom: body.effective_from
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/artisans/earnings') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 16 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Earnings body must be a JSON object');
    const allowed = new Set([
      'request_id', 'participant_id', 'agreement_id', 'source_type', 'source_id', 'amount_cents', 'plain_status'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Earnings field is not allowed');
    const result = await createArtisanEarningsEntry(env.DB, {
      requestId: body.request_id,
      participantId: body.participant_id,
      agreementId: body.agreement_id,
      sourceType: body.source_type,
      sourceId: body.source_id,
      amountCents: body.amount_cents,
      plainStatus: body.plain_status
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  const earningsList = /^\/api\/admin\/artisans\/participants\/([^/]+)\/earnings$/.exec(url.pathname);
  if (request.method === 'GET' && earningsList) {
    if (url.search) throw new HttpError(404, 'Not found');
    let participantId;
    try { participantId = decodeURIComponent(earningsList[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(participantId)) throw new HttpError(404, 'Not found');
    return json(await listArtisanEarnings(env.DB, participantId));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/artisans/earnings/approve') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Earnings approve body must be a JSON object');
    const allowed = new Set(['request_id', 'earnings_id', 'plain_status']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Earnings approve field is not allowed');
    const result = await approveArtisanEarningsEntry(env.DB, {
      requestId: body.request_id,
      earningsId: body.earnings_id,
      plainStatus: body.plain_status
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/artisans/earnings/mark-paid') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Earnings paid body must be a JSON object');
    const allowed = new Set(['request_id', 'earnings_id', 'payment_evidence_date', 'plain_status']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Earnings paid field is not allowed');
    const result = await markArtisanEarningsPaid(env.DB, {
      requestId: body.request_id,
      earningsId: body.earnings_id,
      paymentEvidenceDate: body.payment_evidence_date,
      plainStatus: body.plain_status
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/artisans/earnings') {
    const allowed = new Set(['participant_id', 'period_start', 'period_end']);
    if ([...url.searchParams.keys()].some((key) => !allowed.has(key))) throw new HttpError(404, 'Not found');
    const periodStartRaw = url.searchParams.get('period_start');
    const periodEndRaw = url.searchParams.get('period_end');
    return publicJson(await reviewArtisanEarnings(env.DB, {
      participantId: url.searchParams.get('participant_id') || '',
      periodStart: periodStartRaw == null || periodStartRaw === '' ? undefined : Number(periodStartRaw),
      periodEnd: periodEndRaw == null || periodEndRaw === '' ? undefined : Number(periodEndRaw)
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    }), 200);
  }
  if (request.method === 'GET' && url.pathname === '/api/artisans/benefits/resources') {
    if ([...url.searchParams.keys()].some((key) => key !== 'jurisdiction')) throw new HttpError(404, 'Not found');
    return publicJson(await listArtisanBenefitsResources(env.DB, url.searchParams.get('jurisdiction') || ''), 200);
  }
  if (request.method === 'POST' && url.pathname === '/api/artisans/benefits/referrals') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Benefits referral body must be a JSON object');
    const allowed = new Set(['request_id', 'participant_id', 'resource_id', 'counselor_label', 'eligibility_decided']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Benefits referral field is not allowed');
    const result = await createArtisanBenefitsReferral(env.DB, {
      requestId: body.request_id,
      participantId: body.participant_id,
      resourceId: body.resource_id,
      counselorLabel: body.counselor_label,
      eligibilityDecided: body.eligibility_decided
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/artisans/benefits/resources') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Benefits resource body must be a JSON object');
    const allowed = new Set([
      'request_id', 'jurisdiction_label', 'jurisdiction_code', 'title', 'summary', 'source_label',
      'source_date_utc', 'counselor_referral_label', 'counselor_label', 'eligibility_certainty', 'certainty_claim'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Benefits resource field is not allowed');
    const result = await createArtisanBenefitsResource(env.DB, {
      requestId: body.request_id,
      jurisdictionLabel: body.jurisdiction_label || body.jurisdiction_code,
      title: body.title,
      summary: body.summary,
      sourceLabel: body.source_label,
      sourceDateUtc: body.source_date_utc,
      counselorReferralLabel: body.counselor_referral_label || body.counselor_label,
      eligibilityCertainty: body.eligibility_certainty,
      certaintyClaim: body.certainty_claim
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/artisans/submissions') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 16 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Submission body must be a JSON object');
    const allowed = new Set(['request_id', 'assignment_id', 'note', 'assisted', 'media_object_key']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Submission field is not allowed');
    const result = await createArtisanSubmission(env.DB, {
      requestId: body.request_id,
      assignmentId: body.assignment_id,
      note: body.note,
      assisted: body.assisted,
      mediaObjectKey: body.media_object_key
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/artisans/submissions') {
    const status = url.searchParams.get('status');
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) throw new HttpError(404, 'Not found');
    return json(await listArtisanSubmissions(env.DB, {status: status || undefined}));
  }
  const submissionReview = /^\/api\/admin\/artisans\/submissions\/([^/]+)\/review$/.exec(url.pathname);
  if (request.method === 'POST' && submissionReview) {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    let submissionId;
    try { submissionId = decodeURIComponent(submissionReview[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(submissionId)) throw new HttpError(404, 'Not found');
    const body = await readJson(request, 16 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Review body must be a JSON object');
    const allowed = new Set(['request_id', 'decision', 'feedback', 'rubric_version']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Review field is not allowed');
    const result = await reviewArtisanSubmission(env.DB, {
      requestId: body.request_id,
      submissionId,
      decision: body.decision,
      feedback: body.feedback,
      rubricVersion: body.rubric_version
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/offertory/parishes') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 16 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Parish body must be a JSON object');
    const allowed = new Set([
      'request_id', 'public_slug', 'display_name', 'city', 'region', 'country_code',
      'directory_status', 'source_label', 'source_as_of'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Parish field is not allowed');
    const result = await createOffertoryParish(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      displayName: body.display_name,
      city: body.city,
      region: body.region,
      countryCode: body.country_code,
      directoryStatus: body.directory_status,
      sourceLabel: body.source_label,
      sourceAsOf: body.source_as_of
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/offertory/home-parish') {
    if ([...url.searchParams.keys()].some((key) => key !== 'account_subject')) throw new HttpError(404, 'Not found');
    const accountSubject = url.searchParams.get('account_subject') || identity.subject;
    return json(await getOffertoryHomeParish(env.DB, accountSubject));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/offertory/home-parish') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Home parish body must be a JSON object');
    const allowed = new Set(['request_id', 'account_subject', 'parish_id', 'privacy_visibility']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Home parish field is not allowed');
    const result = await setOffertoryHomeParish(env.DB, {
      requestId: body.request_id,
      accountSubject: body.account_subject,
      parishId: body.parish_id,
      privacyVisibility: body.privacy_visibility
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/offertory/home-parish/clear') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Home parish clear body must be a JSON object');
    const allowed = new Set(['request_id', 'account_subject']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Home parish clear field is not allowed');
    const result = await clearOffertoryHomeParish(env.DB, {
      requestId: body.request_id,
      accountSubject: body.account_subject
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/offertory/saved-parishes') {
    if ([...url.searchParams.keys()].some((key) => key !== 'account_subject')) throw new HttpError(404, 'Not found');
    const accountSubject = url.searchParams.get('account_subject') || identity.subject;
    return json(await listOffertorySavedParishes(env.DB, accountSubject));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/offertory/saved-parishes') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Saved parish body must be a JSON object');
    const allowed = new Set(['request_id', 'account_subject', 'parish_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Saved parish field is not allowed');
    const result = await saveOffertoryParish(env.DB, {
      requestId: body.request_id,
      accountSubject: body.account_subject,
      parishId: body.parish_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/offertory/saved-parishes/remove') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Saved parish remove body must be a JSON object');
    const allowed = new Set(['request_id', 'account_subject', 'parish_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Saved parish remove field is not allowed');
    const result = await removeOffertorySavedParish(env.DB, {
      requestId: body.request_id,
      accountSubject: body.account_subject,
      parishId: body.parish_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/offertory/funds') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Fund body must be a JSON object');
    const allowed = new Set(['request_id', 'parish_id', 'public_code', 'display_name']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Fund field is not allowed');
    const result = await createOffertoryFund(env.DB, {
      requestId: body.request_id,
      parishId: body.parish_id,
      publicCode: body.public_code,
      displayName: body.display_name
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/offertory/funds/close') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Close fund body must be a JSON object');
    const allowed = new Set(['request_id', 'fund_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Close fund field is not allowed');
    const result = await closeOffertoryFund(env.DB, {
      requestId: body.request_id,
      fundId: body.fund_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/offertory/parish-finance-reports') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Finance report body must be a JSON object');
    const allowed = new Set(['request_id', 'parish_id', 'include_donor_subjects']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Finance report field is not allowed');
    const result = await getOffertoryParishFinanceReport(env.DB, {
      requestId: body.request_id,
      parishId: body.parish_id,
      includeDonorSubjects: body.include_donor_subjects
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/offertory/provider-events') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Provider event body must be a JSON object');
    const allowed = new Set([
      'request_id', 'parish_id', 'provider_event_id', 'donation_intent_id', 'event_type',
      'amount_cents', 'currency_code', 'provider_account_ref', 'occurred_at'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Provider event field is not allowed');
    const result = await ingestOffertoryProviderEvent(env.DB, {
      requestId: body.request_id,
      parishId: body.parish_id,
      providerEventId: body.provider_event_id,
      donationIntentId: body.donation_intent_id,
      eventType: body.event_type,
      amountCents: body.amount_cents,
      currencyCode: body.currency_code,
      providerAccountRef: body.provider_account_ref,
      occurredAt: body.occurred_at
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/offertory/settlements/reconcile') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Settlement body must be a JSON object');
    const allowed = new Set(['request_id', 'parish_id', 'provider_account_ref', 'expected_net_cents', 'actual_net_cents']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Settlement field is not allowed');
    const result = await reconcileOffertorySettlement(env.DB, {
      requestId: body.request_id,
      parishId: body.parish_id,
      providerAccountRef: body.provider_account_ref,
      expectedNetCents: body.expected_net_cents,
      actualNetCents: body.actual_net_cents
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/offertory/refunds') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Refund body must be a JSON object');
    const allowed = new Set(['request_id', 'donation_intent_id', 'requested_cents', 'reason_summary']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Refund field is not allowed');
    const result = await requestOffertoryDonationRefund(env.DB, {
      requestId: body.request_id,
      donationIntentId: body.donation_intent_id,
      requestedCents: body.requested_cents,
      reasonSummary: body.reason_summary
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/offertory/refunds/approve') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Refund approve body must be a JSON object');
    const allowed = new Set(['request_id', 'refund_id', 'approved_cents']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Refund approve field is not allowed');
    const result = await approveOffertoryDonationRefund(env.DB, {
      requestId: body.request_id,
      refundId: body.refund_id,
      approvedCents: body.approved_cents
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/offertory/pastoral/roles') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Pastoral role body must be a JSON object');
    const allowed = new Set(['request_id', 'subject', 'role', 'parish_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Pastoral role field is not allowed');
    const result = await grantOffertoryPastoralRole(env.DB, {
      requestId: body.request_id,
      subject: body.subject,
      role: body.role,
      parishId: body.parish_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/offertory/pastoral/triage') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Pastoral triage body must be a JSON object');
    const allowed = new Set(['request_id', 'pastoral_request_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Pastoral triage field is not allowed');
    const result = await triageOffertoryPastoralRequest(env.DB, {
      requestId: body.request_id,
      pastoralRequestId: body.pastoral_request_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/offertory/pastoral/assign') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Pastoral assign body must be a JSON object');
    const allowed = new Set(['request_id', 'pastoral_request_id', 'assignee_subject']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Pastoral assign field is not allowed');
    const result = await assignOffertoryPastoralRequest(env.DB, {
      requestId: body.request_id,
      pastoralRequestId: body.pastoral_request_id,
      assigneeSubject: body.assignee_subject
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/offertory/pastoral/acknowledge') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Pastoral acknowledge body must be a JSON object');
    const allowed = new Set(['request_id', 'assignment_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Pastoral acknowledge field is not allowed');
    const result = await acknowledgeOffertoryPastoralAssignment(env.DB, {
      requestId: body.request_id,
      assignmentId: body.assignment_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/offertory/pastoral/escalate') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Pastoral escalate body must be a JSON object');
    const allowed = new Set(['request_id', 'pastoral_request_id', 'route_label', 'urgency']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Pastoral escalate field is not allowed');
    const result = await escalateOffertoryPastoralRequest(env.DB, {
      requestId: body.request_id,
      pastoralRequestId: body.pastoral_request_id,
      routeLabel: body.route_label,
      urgency: body.urgency
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/offertory/pastoral/messages') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Pastoral message body must be a JSON object');
    const allowed = new Set(['request_id', 'pastoral_request_id', 'body']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Pastoral message field is not allowed');
    const result = await postOffertoryPastoralMessage(env.DB, {
      requestId: body.request_id,
      pastoralRequestId: body.pastoral_request_id,
      body: body.body
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/offertory/pastoral/close') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Pastoral close body must be a JSON object');
    const allowed = new Set(['request_id', 'pastoral_request_id', 'closure_status']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Pastoral close field is not allowed');
    const result = await closeOffertoryPastoralRequest(env.DB, {
      requestId: body.request_id,
      pastoralRequestId: body.pastoral_request_id,
      closureStatus: body.closure_status
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/offertory/content/publishers') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Publisher body must be a JSON object');
    const allowed = new Set(['request_id', 'parish_id', 'subject']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Publisher field is not allowed');
    const result = await grantOffertoryParishPublisher(env.DB, {
      requestId: body.request_id,
      parishId: body.parish_id,
      subject: body.subject
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/offertory/content/sources') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Content source body must be a JSON object');
    const allowed = new Set(['request_id', 'parish_id', 'entity_type', 'entity_id', 'source_label', 'source_as_of', 'next_review_at']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Content source field is not allowed');
    const result = await attachOffertoryParishContentSource(env.DB, {
      requestId: body.request_id,
      parishId: body.parish_id,
      entityType: body.entity_type,
      entityId: body.entity_id,
      sourceLabel: body.source_label,
      sourceAsOf: body.source_as_of,
      nextReviewAt: body.next_review_at
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/offertory/content/posts/publish') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Publish body must be a JSON object');
    const allowed = new Set(['request_id', 'post_id', 'expected_version']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Publish field is not allowed');
    const result = await publishOffertoryParishPostAsPublisher(env.DB, {
      requestId: body.request_id,
      postId: body.post_id,
      expectedVersion: body.expected_version
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/offertory/content/posts/withdraw') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Withdraw body must be a JSON object');
    const allowed = new Set(['request_id', 'post_id', 'expected_version']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Withdraw field is not allowed');
    const result = await withdrawOffertoryParishPostAsPublisher(env.DB, {
      requestId: body.request_id,
      postId: body.post_id,
      expectedVersion: body.expected_version
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/offertory/content/safe-notices') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Safe notice body must be a JSON object');
    const allowed = new Set(['request_id', 'parish_id', 'topic', 'title', 'body']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Safe notice field is not allowed');
    const result = await queueOffertoryParishSafeNotice(env.DB, {
      requestId: body.request_id,
      parishId: body.parish_id,
      topic: body.topic,
      title: body.title,
      body: body.body
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/offertory/policies') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Policy body must be a JSON object');
    const allowed = new Set(['request_id', 'policy_kind', 'public_code', 'title', 'summary', 'jurisdiction_code']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Policy field is not allowed');
    const result = await createOffertoryPolicyRecord(env.DB, {
      requestId: body.request_id,
      policyKind: body.policy_kind,
      publicCode: body.public_code,
      title: body.title,
      summary: body.summary,
      jurisdictionCode: body.jurisdiction_code
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/offertory/policies') {
    if ([...url.searchParams.keys()].some((key) => key !== 'policy_kind')) throw new HttpError(404, 'Not found');
    return json(await listOffertoryPolicyRecords(env.DB, {
      policyKind: url.searchParams.get('policy_kind') || ''
    }));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/offertory/policies/approve') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Policy approve body must be a JSON object');
    const allowed = new Set(['request_id', 'policy_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Policy approve field is not allowed');
    const result = await approveOffertoryPolicyRecord(env.DB, {
      requestId: body.request_id,
      policyId: body.policy_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/offertory/policies/retire') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Policy retire body must be a JSON object');
    const allowed = new Set(['request_id', 'policy_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Policy retire field is not allowed');
    const result = await retireOffertoryPolicyRecord(env.DB, {
      requestId: body.request_id,
      policyId: body.policy_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/commerce/carts/expire-abandoned') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Cart retention body must be a JSON object');
    const allowed = new Set(['request_id', 'storefront_key', 'as_of']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Cart retention field is not allowed');
    const result = await expireAbandonedStorefrontCarts(env.DB, {
      requestId: body.request_id,
      storefrontKey: body.storefront_key,
      asOf: body.as_of
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/offertory/donation-intents') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Donation intent body must be a JSON object');
    const allowed = new Set(['request_id', 'fund_id', 'donor_subject', 'amount_cents']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Donation intent field is not allowed');
    const result = await createOffertoryDonationIntent(env.DB, {
      requestId: body.request_id,
      fundId: body.fund_id,
      donorSubject: body.donor_subject,
      amountCents: body.amount_cents
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/offertory/donation-intents') {
    if ([...url.searchParams.keys()].some((key) => key !== 'donor_subject')) throw new HttpError(404, 'Not found');
    const donorSubject = url.searchParams.get('donor_subject') || identity.subject;
    return json(await listOffertoryDonationIntents(env.DB, donorSubject));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/offertory/recurring-plans') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Recurring plan body must be a JSON object');
    const allowed = new Set(['request_id', 'fund_id', 'donor_subject', 'amount_cents', 'cadence', 'weekday', 'month_day', 'start_date']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Recurring plan field is not allowed');
    const result = await createOffertoryRecurringPlan(env.DB, {
      requestId: body.request_id,
      fundId: body.fund_id,
      donorSubject: body.donor_subject,
      amountCents: body.amount_cents,
      cadence: body.cadence,
      weekday: body.weekday,
      monthDay: body.month_day,
      startDate: body.start_date
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/offertory/recurring-plans/change') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Recurring plan change body must be a JSON object');
    const allowed = new Set(['request_id', 'plan_id', 'expected_version', 'action', 'amount_cents', 'weekday', 'month_day', 'effective_from']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Recurring plan change field is not allowed');
    const result = await changeOffertoryRecurringPlan(env.DB, {
      requestId: body.request_id,
      planId: body.plan_id,
      expectedVersion: body.expected_version,
      action: body.action,
      amountCents: body.amount_cents,
      weekday: body.weekday,
      monthDay: body.month_day,
      effectiveFrom: body.effective_from
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/offertory/recurring-plans') {
    if ([...url.searchParams.keys()].some((key) => key !== 'donor_subject')) throw new HttpError(404, 'Not found');
    const donorSubject = url.searchParams.get('donor_subject') || identity.subject;
    return json(await listOffertoryRecurringPlans(env.DB, donorSubject));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/offertory/campaigns') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Campaign body must be a JSON object');
    const allowed = new Set(['request_id', 'fund_id', 'public_code', 'title', 'goal_cents']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Campaign field is not allowed');
    const result = await createOffertoryCampaign(env.DB, {
      requestId: body.request_id,
      fundId: body.fund_id,
      publicCode: body.public_code,
      title: body.title,
      goalCents: body.goal_cents
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/offertory/campaigns/change') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Campaign change body must be a JSON object');
    const allowed = new Set(['request_id', 'campaign_id', 'expected_version', 'action', 'goal_cents']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Campaign change field is not allowed');
    const result = await changeOffertoryCampaign(env.DB, {
      requestId: body.request_id,
      campaignId: body.campaign_id,
      expectedVersion: body.expected_version,
      action: body.action,
      goalCents: body.goal_cents
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/offertory/campaigns') {
    if ([...url.searchParams.keys()].some((key) => key !== 'parish_id')) throw new HttpError(404, 'Not found');
    return json(await listOffertoryCampaigns(env.DB, url.searchParams.get('parish_id') || ''));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/offertory/service-times') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Service time body must be a JSON object');
    const allowed = new Set(['request_id', 'parish_id', 'kind', 'weekday', 'start_minute', 'duration_minutes', 'language_code', 'location_note']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Service time field is not allowed');
    const result = await createParishServiceTime(env.DB, {
      requestId: body.request_id, parishId: body.parish_id, kind: body.kind, weekday: body.weekday,
      startMinute: body.start_minute, durationMinutes: body.duration_minutes,
      languageCode: body.language_code, locationNote: body.location_note
    }, {subject: identity.subject, ownerSubject: env.SARAH_AUTH_SUB});
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/offertory/service-times/change') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Service time change body must be a JSON object');
    const allowed = new Set(['request_id', 'service_time_id', 'expected_version', 'action', 'weekday', 'start_minute', 'duration_minutes', 'location_note']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Service time change field is not allowed');
    const result = await changeParishServiceTime(env.DB, {
      requestId: body.request_id, serviceTimeId: body.service_time_id, expectedVersion: body.expected_version,
      action: body.action, weekday: body.weekday, startMinute: body.start_minute,
      durationMinutes: body.duration_minutes, locationNote: body.location_note
    }, {subject: identity.subject, ownerSubject: env.SARAH_AUTH_SUB});
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/offertory/posts') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Post body must be a JSON object');
    const allowed = new Set(['request_id', 'parish_id', 'post_type', 'title', 'body', 'event_date', 'start_minute']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Post field is not allowed');
    const result = await createParishPost(env.DB, {
      requestId: body.request_id, parishId: body.parish_id, postType: body.post_type, title: body.title,
      body: body.body, eventDate: body.event_date, startMinute: body.start_minute
    }, {subject: identity.subject, ownerSubject: env.SARAH_AUTH_SUB});
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/offertory/posts/change') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Post change body must be a JSON object');
    const allowed = new Set(['request_id', 'post_id', 'expected_version', 'action', 'title', 'body', 'event_date', 'start_minute']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Post change field is not allowed');
    const result = await changeParishPost(env.DB, {
      requestId: body.request_id, postId: body.post_id, expectedVersion: body.expected_version, action: body.action,
      title: body.title, body: body.body, eventDate: body.event_date, startMinute: body.start_minute
    }, {subject: identity.subject, ownerSubject: env.SARAH_AUTH_SUB});
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/offertory/parish-content') {
    if ([...url.searchParams.keys()].some((key) => key !== 'parish_id')) throw new HttpError(404, 'Not found');
    return json(await listParishContent(env.DB, url.searchParams.get('parish_id') || ''));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/offertory/giving-budgets') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Giving budget body must be a JSON object');
    const allowed = new Set(['request_id', 'donor_subject', 'budget_year', 'annual_budget_cents', 'expected_version']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Giving budget field is not allowed');
    const result = await setOffertoryGivingBudget(env.DB, {
      requestId: body.request_id, donorSubject: body.donor_subject, budgetYear: body.budget_year,
      annualBudgetCents: body.annual_budget_cents, expectedVersion: body.expected_version
    }, {subject: identity.subject, ownerSubject: env.SARAH_AUTH_SUB});
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/offertory/giving-budgets') {
    if ([...url.searchParams.keys()].some((key) => key !== 'donor_subject' && key !== 'year')) throw new HttpError(404, 'Not found');
    const yearText = url.searchParams.get('year') || '';
    const year = /^\d{4}$/.test(yearText) ? Number(yearText) : NaN;
    return json(await getOffertoryGivingBudget(
      env.DB, url.searchParams.get('donor_subject') || identity.subject, year,
      {subject: identity.subject, ownerSubject: env.SARAH_AUTH_SUB}
    ));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/offertory/travel-visits') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Travel visit body must be a JSON object');
    const allowed = new Set(['request_id', 'parish_id', 'account_subject', 'visited_on', 'visit_country_code', 'note']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Travel visit field is not allowed');
    const result = await recordTravelVisit(env.DB, {
      requestId: body.request_id,
      parishId: body.parish_id,
      accountSubject: body.account_subject,
      visitedOn: body.visited_on,
      visitCountryCode: body.visit_country_code,
      note: body.note
    }, {subject: identity.subject, ownerSubject: env.SARAH_AUTH_SUB});
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/offertory/travel-visits') {
    if ([...url.searchParams.keys()].some((key) => key !== 'account_subject')) throw new HttpError(404, 'Not found');
    return json(await listTravelVisits(env.DB, {
      accountSubject: url.searchParams.get('account_subject') || identity.subject
    }, {subject: identity.subject, ownerSubject: env.SARAH_AUTH_SUB}));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/offertory/travel-visits/remove') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Travel visit remove body must be a JSON object');
    const allowed = new Set(['request_id', 'visit_id', 'expected_version', 'account_subject']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Travel visit remove field is not allowed');
    const result = await removeTravelVisit(env.DB, {
      requestId: body.request_id,
      visitId: body.visit_id,
      expectedVersion: body.expected_version,
      accountSubject: body.account_subject
    }, {subject: identity.subject, ownerSubject: env.SARAH_AUTH_SUB});
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/offertory/parish-beneficiaries') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Beneficiary body must be a JSON object');
    const allowed = new Set([
      'request_id', 'parish_id', 'legal_name', 'country_code', 'currency_code',
      'provider_account_ref', 'storefront_key'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Beneficiary field is not allowed');
    const result = await createOffertoryParishBeneficiary(env.DB, {
      requestId: body.request_id,
      parishId: body.parish_id,
      legalName: body.legal_name,
      countryCode: body.country_code,
      currencyCode: body.currency_code,
      providerAccountRef: body.provider_account_ref,
      storefrontKey: body.storefront_key
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/offertory/parish-beneficiaries/approve') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Approve body must be a JSON object');
    const allowed = new Set(['request_id', 'beneficiary_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Approve field is not allowed');
    const result = await approveOffertoryParishBeneficiary(env.DB, {
      requestId: body.request_id,
      beneficiaryId: body.beneficiary_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/offertory/parish-beneficiaries/mark-giving-eligible') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Giving-eligible body must be a JSON object');
    const allowed = new Set(['request_id', 'parish_id', 'live_provider_onboarded']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Giving-eligible field is not allowed');
    const result = await markOffertoryParishGivingEligible(env.DB, {
      requestId: body.request_id,
      parishId: body.parish_id,
      liveProviderOnboarded: body.live_provider_onboarded
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/offertory/support/cases/resolve') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Resolve body must be a JSON object');
    const allowed = new Set(['request_id', 'case_id', 'resolution_summary', 'corrected_receipt_version', 'erase_financial_record']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Resolve field is not allowed');
    const result = await resolveOffertoryDonorSupportCase(env.DB, {
      requestId: body.request_id,
      caseId: body.case_id,
      resolutionSummary: body.resolution_summary,
      correctedReceiptVersion: body.corrected_receipt_version,
      eraseFinancialRecord: body.erase_financial_record
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/offertory/resources') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 16 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Pastoral resource body must be a JSON object');
    const allowed = new Set(['request_id', 'category', 'public_slug', 'title', 'summary', 'body']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Pastoral resource field is not allowed');
    const result = await createPastoralResource(env.DB, {
      requestId: body.request_id,
      category: body.category,
      publicSlug: body.public_slug,
      title: body.title,
      summary: body.summary,
      body: body.body
    }, {subject: identity.subject, ownerSubject: env.SARAH_AUTH_SUB});
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/offertory/resources/publish') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Pastoral resource publish body must be a JSON object');
    const allowed = new Set(['request_id', 'resource_id', 'expected_version']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Pastoral resource publish field is not allowed');
    const result = await publishPastoralResource(env.DB, {
      requestId: body.request_id,
      resourceId: body.resource_id,
      expectedVersion: body.expected_version
    }, {subject: identity.subject, ownerSubject: env.SARAH_AUTH_SUB});
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/rosary/accounts') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Rosary account body must be a JSON object');
    const allowed = new Set(['request_id', 'account_subject', 'display_name', 'preferred_language']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Rosary account field is not allowed');
    const result = await createRosaryAccount(env.DB, {
      requestId: body.request_id,
      accountSubject: body.account_subject,
      displayName: body.display_name,
      preferredLanguage: body.preferred_language
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/rosary/accounts/me') {
    if ([...url.searchParams.keys()].some((key) => key !== 'account_subject')) throw new HttpError(404, 'Not found');
    const accountSubject = url.searchParams.get('account_subject') || identity.subject;
    return json(await getRosaryAccount(env.DB, accountSubject));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/artisans/instruction-packs') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 32 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Instruction pack body must be a JSON object');
    const allowed = new Set(['request_id', 'assignment_id', 'format', 'title', 'steps']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Instruction pack field is not allowed');
    const result = await createArtisanInstructionPack(env.DB, {
      requestId: body.request_id,
      assignmentId: body.assignment_id,
      format: body.format,
      title: body.title,
      steps: Array.isArray(body.steps)
        ? body.steps.map((step) => ({body: step?.body, visualHint: step?.visual_hint}))
        : body.steps
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/artisans/instruction-packs') {
    if ([...url.searchParams.keys()].some((key) => key !== 'assignment_id')) throw new HttpError(404, 'Not found');
    const assignmentId = url.searchParams.get('assignment_id');
    if (!assignmentId || !PUBLICATION_ID.test(assignmentId)) throw new HttpError(404, 'Not found');
    return json(await getArtisanInstructionPack(env.DB, assignmentId));
  }
  const instructionPublish = /^\/api\/admin\/artisans\/instruction-packs\/([^/]+)\/publish$/.exec(url.pathname);
  if (request.method === 'POST' && instructionPublish) {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    let packId;
    try { packId = decodeURIComponent(instructionPublish[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(packId)) throw new HttpError(404, 'Not found');
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Instruction publish body must be a JSON object');
    if (Object.keys(body).some((key) => key !== 'request_id')) throw new HttpError(400, 'Instruction publish field is not allowed');
    const result = await publishArtisanInstructionPack(env.DB, {
      requestId: body.request_id,
      packId
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/artisans/instructional-videos') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Instructional video body must be a JSON object');
    const allowed = new Set([
      'request_id', 'assignment_id', 'title', 'object_key', 'accessibility_caption', 'ability_match_label'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Instructional video field is not allowed');
    const result = await publishArtisanInstructionalVideo(env.DB, {
      requestId: body.request_id,
      assignmentId: body.assignment_id,
      title: body.title,
      objectKey: body.object_key,
      accessibilityCaption: body.accessibility_caption,
      abilityMatchLabel: body.ability_match_label
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/artisans/instructional-videos/grants') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Instructional video grant body must be a JSON object');
    const allowed = new Set(['request_id', 'video_id', 'participant_subject']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Instructional video grant field is not allowed');
    const result = await grantArtisanVideoAccess(env.DB, {
      requestId: body.request_id,
      videoId: body.video_id,
      participantSubject: body.participant_subject
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/artisans/instructional-videos/download-authorization') {
    if ([...url.searchParams.keys()].some((key) => key !== 'video_id')) throw new HttpError(404, 'Not found');
    const videoId = url.searchParams.get('video_id');
    if (!videoId || !PUBLICATION_ID.test(videoId)) throw new HttpError(404, 'Not found');
    return json(await authorizeArtisanVideoDownload(env.DB, videoId, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    }));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/artisans/work-progress') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Work progress body must be a JSON object');
    const allowed = new Set(['request_id', 'assignment_id', 'progress_percent', 'note_summary']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Work progress field is not allowed');
    const result = await recordArtisanWorkProgress(env.DB, {
      requestId: body.request_id,
      assignmentId: body.assignment_id,
      progressPercent: body.progress_percent,
      noteSummary: body.note_summary
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/artisans/skills-programs') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Skills program body must be a JSON object');
    const allowed = new Set(['request_id', 'title', 'summary', 'accessibility_notes']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Skills program field is not allowed');
    const result = await publishArtisanSkillsProgram(env.DB, {
      requestId: body.request_id,
      title: body.title,
      summary: body.summary,
      accessibilityNotes: body.accessibility_notes
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/artisans/skills-modules') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Skills module body must be a JSON object');
    const allowed = new Set([
      'request_id', 'program_id', 'title', 'body_summary', 'step_order', 'optional_milestone_label'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Skills module field is not allowed');
    const result = await addArtisanSkillsModule(env.DB, {
      requestId: body.request_id,
      programId: body.program_id,
      title: body.title,
      bodySummary: body.body_summary,
      stepOrder: body.step_order,
      optionalMilestoneLabel: body.optional_milestone_label
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/artisans/skills-enrollments') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Skills enrollment body must be a JSON object');
    const allowed = new Set(['request_id', 'program_id', 'participant_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Skills enrollment field is not allowed');
    const result = await enrollArtisanSkillsParticipant(env.DB, {
      requestId: body.request_id,
      programId: body.program_id,
      participantId: body.participant_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/artisans/skills-module-progress') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Skills module progress body must be a JSON object');
    const allowed = new Set(['request_id', 'enrollment_id', 'module_id', 'status', 'review_note', 'grade_score']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Skills module progress field is not allowed');
    const result = await recordArtisanSkillsModuleProgress(env.DB, {
      requestId: body.request_id,
      enrollmentId: body.enrollment_id,
      moduleId: body.module_id,
      status: body.status,
      reviewNote: body.review_note,
      gradeScore: body.grade_score
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/artisans/benefits-resources') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Benefits resource body must be a JSON object');
    const allowed = new Set([
      'request_id', 'title', 'jurisdiction_label', 'source_label', 'source_date_utc',
      'summary', 'counselor_referral_label', 'certainty_claim'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Benefits resource field is not allowed');
    const result = await publishArtisanBenefitsResource(env.DB, {
      requestId: body.request_id,
      title: body.title,
      jurisdictionLabel: body.jurisdiction_label,
      sourceLabel: body.source_label,
      sourceDateUtc: body.source_date_utc,
      summary: body.summary,
      counselorReferralLabel: body.counselor_referral_label,
      certaintyClaim: body.certainty_claim
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/artisans/support-grants') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Support grant body must be a JSON object');
    const allowed = new Set(['request_id', 'participant_id', 'support_subject']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Support grant field is not allowed');
    const result = await grantArtisanSupportAccess(env.DB, {
      requestId: body.request_id,
      participantId: body.participant_id,
      supportSubject: body.support_subject
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/artisans/support-grants/revoke') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Support grant revoke body must be a JSON object');
    const allowed = new Set(['request_id', 'grant_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Support grant revoke field is not allowed');
    const result = await revokeArtisanSupportAccess(env.DB, {
      requestId: body.request_id,
      grantId: body.grant_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/artisans/assignment-templates') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Assignment template body must be a JSON object');
    const allowed = new Set([
      'request_id', 'title', 'content_classification', 'steps_summary', 'kit_items_summary', 'accommodations_summary'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Assignment template field is not allowed');
    const result = await approveArtisanAssignmentTemplate(env.DB, {
      requestId: body.request_id,
      title: body.title,
      contentClassification: body.content_classification,
      stepsSummary: body.steps_summary,
      kitItemsSummary: body.kit_items_summary,
      accommodationsSummary: body.accommodations_summary
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/artisans/material-reservations') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Material reservation body must be a JSON object');
    const allowed = new Set(['request_id', 'template_id', 'assignment_id', 'sku_label', 'quantity']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Material reservation field is not allowed');
    const result = await reserveArtisanMaterial(env.DB, {
      requestId: body.request_id,
      templateId: body.template_id,
      assignmentId: body.assignment_id,
      skuLabel: body.sku_label,
      quantity: body.quantity
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/artisans/settlement-reconciliations') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Settlement reconciliation body must be a JSON object');
    const allowed = new Set([
      'request_id', 'participant_id', 'agreement_id', 'period_label', 'gross_cents', 'adjustment_cents', 'export_duplicate_guard'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Settlement reconciliation field is not allowed');
    const result = await reconcileArtisanSettlement(env.DB, {
      requestId: body.request_id,
      participantId: body.participant_id,
      agreementId: body.agreement_id,
      periodLabel: body.period_label,
      grossCents: body.gross_cents,
      adjustmentCents: body.adjustment_cents,
      exportDuplicateGuard: body.export_duplicate_guard
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/artisans/privacy-incidents') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Privacy incident body must be a JSON object');
    const allowed = new Set(['request_id', 'participant_id', 'summary']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Privacy incident field is not allowed');
    const result = await reportArtisanPrivacyIncident(env.DB, {
      requestId: body.request_id,
      participantId: body.participant_id,
      summary: body.summary
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catalog/product-kinds') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Product kind body must be a JSON object');
    const allowed = new Set(['request_id', 'membership_id', 'kind_code']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Product kind field is not allowed');
    const result = await assignCatalogMembershipProductKind(env.DB, {
      requestId: body.request_id,
      membershipId: body.membership_id,
      kindCode: body.kind_code
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/catalog/product-kinds') {
    if ([...url.searchParams.keys()].some((key) => key !== 'kind_code')) throw new HttpError(404, 'Not found');
    const kindCode = url.searchParams.get('kind_code');
    if (!kindCode) throw new HttpError(404, 'Not found');
    return json(await listCatalogMembershipsByProductKind(env.DB, kindCode));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catalog/product-kind-variants') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Product-kind variant body must be a JSON object');
    const allowed = new Set([
      'request_id', 'kind_code', 'variant_code', 'label', 'size_label', 'material_label', 'sku_descriptor', 'enabled'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Product-kind variant field is not allowed');
    const result = await upsertCatalogProductKindVariant(env.DB, {
      requestId: body.request_id,
      kindCode: body.kind_code,
      variantCode: body.variant_code,
      label: body.label,
      sizeLabel: body.size_label,
      materialLabel: body.material_label,
      skuDescriptor: body.sku_descriptor,
      enabled: body.enabled
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/catalog/product-kind-variants') {
    if ([...url.searchParams.keys()].some((key) => key !== 'kind_code')) throw new HttpError(404, 'Not found');
    const kindCode = url.searchParams.get('kind_code');
    if (!kindCode) throw new HttpError(404, 'Not found');
    return json(await listCatalogProductKindVariants(env.DB, kindCode));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/commerce/apparel-options') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Apparel option body must be a JSON object');
    const allowed = new Set(['request_id', 'option_code', 'size_code', 'color_code', 'label', 'enabled']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Apparel option field is not allowed');
    const result = await upsertApparelOption(env.DB, {
      requestId: body.request_id,
      optionCode: body.option_code,
      sizeCode: body.size_code,
      colorCode: body.color_code,
      label: body.label,
      enabled: body.enabled
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/commerce/apparel-options') {
    if ([...url.searchParams.keys()].length) throw new HttpError(404, 'Not found');
    return json(await listApparelOptions(env.DB));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/commerce/apparel-options/resolve') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Apparel resolve body must be a JSON object');
    const allowed = new Set(['size_code', 'color_code']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Apparel resolve field is not allowed');
    return json(await resolveApparelOptionCompatibility(env.DB, {
      sizeCode: body.size_code,
      colorCode: body.color_code
    }));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/commerce/mto/delays') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'MTO delay body must be a JSON object');
    const allowed = new Set(['request_id', 'reservation_id', 'new_promise_date', 'reason_code']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'MTO delay field is not allowed');
    const result = await recordMtoPromiseDelay(env.DB, {
      requestId: body.request_id,
      reservationId: body.reservation_id,
      newPromiseDate: body.new_promise_date,
      reasonCode: body.reason_code
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/commerce/mto/delays/acknowledge') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'MTO acknowledge body must be a JSON object');
    const allowed = new Set(['request_id', 'notice_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'MTO acknowledge field is not allowed');
    const result = await acknowledgeMtoDelayNotice(env.DB, {
      requestId: body.request_id,
      noticeId: body.notice_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/commerce/mto/delays/open') {
    if (url.search) throw new HttpError(404, 'Not found');
    return json(await listOpenMtoDelayTasks(env.DB));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/commerce/engraving-constraints') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Engraving constraint body must be a JSON object');
    const allowed = new Set(['request_id', 'profile_code', 'label', 'max_chars', 'allowed_charset', 'enabled']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Engraving constraint field is not allowed');
    const result = await upsertEngravingConstraintProfile(env.DB, {
      requestId: body.request_id,
      profileCode: body.profile_code,
      label: body.label,
      maxChars: body.max_chars,
      allowedCharset: body.allowed_charset,
      enabled: body.enabled
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/commerce/engraving-constraints/validate') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Engraving validate body must be a JSON object');
    const allowed = new Set(['request_id', 'profile_code', 'text']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Engraving validate field is not allowed');
    const result = await validateEngravingText(env.DB, {
      requestId: body.request_id,
      profileCode: body.profile_code,
      text: body.text
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/commerce/quote-proofs') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Quote proof body must be a JSON object');
    const allowed = new Set([
      'request_id', 'membership_id', 'proof_kind', 'configuration',
      'personalization_text', 'attachment_object_key', 'cemetery_restriction_ack'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Quote proof field is not allowed');
    const result = await submitStorefrontQuoteProof(env.DB, {
      requestId: body.request_id,
      membershipId: body.membership_id,
      proofKind: body.proof_kind,
      configuration: body.configuration,
      personalizationText: body.personalization_text,
      attachmentObjectKey: body.attachment_object_key,
      cemeteryRestrictionAck: body.cemetery_restriction_ack
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/commerce/quote-proofs/price') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Quote proof pricing body must be a JSON object');
    const allowed = new Set(['request_id', 'proof_id', 'priced_cents', 'lead_time_days']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Quote proof pricing field is not allowed');
    const result = await priceStorefrontQuoteProof(env.DB, {
      requestId: body.request_id,
      proofId: body.proof_id,
      pricedCents: body.priced_cents,
      leadTimeDays: body.lead_time_days
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/commerce/quote-proofs/approve') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Quote proof approval body must be a JSON object');
    const allowed = new Set(['request_id', 'proof_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Quote proof approval field is not allowed');
    const result = await approveStorefrontQuoteProof(env.DB, {
      requestId: body.request_id,
      proofId: body.proof_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname.startsWith('/api/admin/commerce/quote-proofs/')) {
    if (url.search) throw new HttpError(404, 'Not found');
    const proofId = url.pathname.slice('/api/admin/commerce/quote-proofs/'.length);
    if (!proofId || proofId.includes('/')) throw new HttpError(404, 'Not found');
    return json(await getStorefrontQuoteProof(env.DB, proofId));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/commerce/stock-policies') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Stock policy body must be a JSON object');
    const allowed = new Set(['request_id', 'membership_id', 'stock_policy', 'lead_time_days_estimate']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Stock policy field is not allowed');
    const result = await setMembershipStockPolicy(env.DB, {
      requestId: body.request_id,
      membershipId: body.membership_id,
      stockPolicy: body.stock_policy,
      leadTimeDaysEstimate: body.lead_time_days_estimate
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/commerce/mto/materials') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'MTO material body must be a JSON object');
    const allowed = new Set(['request_id', 'material_code', 'on_hand_units']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'MTO material field is not allowed');
    const result = await upsertMtoMaterialPool(env.DB, {
      requestId: body.request_id,
      materialCode: body.material_code,
      onHandUnits: body.on_hand_units
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/commerce/mto/capacity') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'MTO capacity body must be a JSON object');
    const allowed = new Set(['request_id', 'work_date', 'capacity_units']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'MTO capacity field is not allowed');
    const result = await upsertMtoCapacitySlot(env.DB, {
      requestId: body.request_id,
      workDate: body.work_date,
      capacityUnits: body.capacity_units
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/commerce/mto/reservations') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'MTO reservation body must be a JSON object');
    const allowed = new Set([
      'request_id', 'membership_id', 'material_pool_id', 'capacity_slot_id', 'material_units', 'capacity_units'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'MTO reservation field is not allowed');
    const result = await reserveMtoCapacity(env.DB, {
      requestId: body.request_id,
      membershipId: body.membership_id,
      materialPoolId: body.material_pool_id,
      capacitySlotId: body.capacity_slot_id,
      materialUnits: body.material_units,
      capacityUnits: body.capacity_units
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/commerce/mto/reservations/release') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'MTO release body must be a JSON object');
    const allowed = new Set(['request_id', 'reservation_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'MTO release field is not allowed');
    const result = await releaseMtoReservation(env.DB, {
      requestId: body.request_id,
      reservationId: body.reservation_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/commerce/mto/reservations/expire') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'MTO expire body must be a JSON object');
    const allowed = new Set(['request_id', 'reservation_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'MTO expire field is not allowed');
    const result = await expireMtoReservation(env.DB, {
      requestId: body.request_id,
      reservationId: body.reservation_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/commerce/mto/queue') {
    if ([...url.searchParams.keys()].some((key) => key !== 'work_date')) throw new HttpError(404, 'Not found');
    return json(await listMtoProductionQueue(env.DB, {
      workDate: url.searchParams.get('work_date') || null
    }));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/commerce/quote-proofs/bind-checkout') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Quote-proof bind body must be a JSON object');
    const allowed = new Set(['request_id', 'proof_id', 'checkout_context_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Quote-proof bind field is not allowed');
    const result = await bindApprovedQuoteProofToCheckout(env.DB, {
      requestId: body.request_id,
      proofId: body.proof_id,
      checkoutContextId: body.checkout_context_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname.startsWith('/api/admin/commerce/lead-times/')) {
    if (url.search) throw new HttpError(404, 'Not found');
    const membershipId = url.pathname.slice('/api/admin/commerce/lead-times/'.length);
    if (!membershipId || membershipId.includes('/')) throw new HttpError(404, 'Not found');
    return json(await getMembershipLeadTimeEstimate(env.DB, membershipId));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/commerce/order-confirmations') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Confirmation body must be a JSON object');
    const allowed = new Set(['request_id', 'order_ref']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Confirmation field is not allowed');
    const result = await queueOrderConfirmation(env.DB, {
      requestId: body.request_id,
      orderRef: body.order_ref
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/commerce/order-confirmations/snapshot') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Snapshot confirmation body must be a JSON object');
    const allowed = new Set(['request_id', 'order_ref', 'storefront_key', 'live_email_sent']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Snapshot confirmation field is not allowed');
    const result = await queueCatholicSnapshotConfirmation(env.DB, {
      requestId: body.request_id,
      orderRef: body.order_ref,
      storefrontKey: body.storefront_key,
      liveEmailSent: body.live_email_sent
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/commerce/order-confirmations/retry') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Confirmation retry body must be a JSON object');
    const allowed = new Set(['request_id', 'order_ref', 'storefront_key', 'live_email_sent']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Confirmation retry field is not allowed');
    const result = await retryCatholicSnapshotConfirmation(env.DB, {
      requestId: body.request_id,
      orderRef: body.order_ref,
      storefrontKey: body.storefront_key,
      liveEmailSent: body.live_email_sent
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/commerce/order-shipments/snapshot') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Snapshot shipment body must be a JSON object');
    const allowed = new Set([
      'request_id', 'order_ref', 'carrier_code', 'tracking_reference',
      'storefront_key', 'live_carrier_tracking', 'carrier_api_called'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Snapshot shipment field is not allowed');
    const result = await createCatholicSnapshotShipment(env.DB, {
      requestId: body.request_id,
      orderRef: body.order_ref,
      carrierCode: body.carrier_code,
      trackingReference: body.tracking_reference,
      storefrontKey: body.storefront_key,
      liveCarrierTracking: body.live_carrier_tracking,
      carrierApiCalled: body.carrier_api_called
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/commerce/support-cases') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Support case body must be a JSON object');
    const allowed = new Set(['request_id', 'order_ref', 'subject_summary']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Support case field is not allowed');
    const result = await openSupportCase(env.DB, {
      requestId: body.request_id,
      orderRef: body.order_ref,
      subjectSummary: body.subject_summary
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/commerce/support-cases/messages') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Support message body must be a JSON object');
    const allowed = new Set(['request_id', 'case_id', 'author_role', 'body_summary']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Support message field is not allowed');
    const result = await addSupportCaseMessage(env.DB, {
      requestId: body.request_id,
      caseId: body.case_id,
      authorRole: body.author_role,
      bodySummary: body.body_summary
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/commerce/refunds') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Refund body must be a JSON object');
    const allowed = new Set(['request_id', 'order_ref', 'captured_total_cents', 'requested_cents', 'reason_summary']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Refund field is not allowed');
    const result = await requestOrderRefund(env.DB, {
      requestId: body.request_id,
      orderRef: body.order_ref,
      capturedTotalCents: body.captured_total_cents,
      requestedCents: body.requested_cents,
      reasonSummary: body.reason_summary
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/commerce/refunds/approve') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Refund approval body must be a JSON object');
    const allowed = new Set(['request_id', 'refund_id', 'approved_cents']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Refund approval field is not allowed');
    const result = await approveOrderRefund(env.DB, {
      requestId: body.request_id,
      refundId: body.refund_id,
      approvedCents: body.approved_cents
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/commerce/shipments') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Shipment body must be a JSON object');
    const allowed = new Set(['request_id', 'order_ref', 'carrier_code', 'tracking_reference']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Shipment field is not allowed');
    const result = await createOrderShipment(env.DB, {
      requestId: body.request_id,
      orderRef: body.order_ref,
      carrierCode: body.carrier_code,
      trackingReference: body.tracking_reference
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/commerce/shipments') {
    if ([...url.searchParams.keys()].some((key) => key !== 'order_ref')) throw new HttpError(404, 'Not found');
    return json(await listCatholicOrderShipments(env.DB, url.searchParams.get('order_ref') || '', {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    }));
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/commerce/module-boundaries') {
    if (url.search) throw new HttpError(404, 'Not found');
    return json(await listModuleBoundaries(env.DB));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/commerce/module-boundaries/artisan-targets') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Artisan target body must be a JSON object');
    const allowed = new Set(['request_id', 'artifact_id', 'catholic_target', 'hebrew_target', 'infer_faith_from_artisan']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Artisan target field is not allowed');
    const result = await assertArtisanPublicationTarget(env.DB, {
      requestId: body.request_id,
      artifactId: body.artifact_id,
      catholicTarget: body.catholic_target,
      hebrewTarget: body.hebrew_target,
      inferFaithFromArtisan: body.infer_faith_from_artisan
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/commerce/module-boundaries/marketplace-gate') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Marketplace gate body must be a JSON object');
    const allowed = new Set(['request_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Marketplace gate field is not allowed');
    const result = await assertCatholicMarketplaceGate(env.DB, {
      requestId: body.request_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.dependency_gated ? 409 : (result.idempotent ? 200 : 201));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/commerce/module-boundaries/offertory') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Offertory boundary body must be a JSON object');
    const allowed = new Set(['request_id', 'storefront_key', 'include_donor_data']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Offertory boundary field is not allowed');
    const result = await assertOffertoryBoundary(env.DB, {
      requestId: body.request_id,
      storefrontKey: body.storefront_key,
      includeDonorData: body.include_donor_data
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/commerce/checkout/shipping-options') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Shipping option body must be a JSON object');
    const allowed = new Set(['request_id', 'storefront_key', 'option_code', 'label', 'amount_cents']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Shipping option field is not allowed');
    const result = await upsertCheckoutShippingOption(env.DB, {
      requestId: body.request_id,
      storefrontKey: body.storefront_key,
      optionCode: body.option_code,
      label: body.label,
      amountCents: body.amount_cents
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/commerce/checkout/tax-profiles') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Tax profile body must be a JSON object');
    const allowed = new Set(['request_id', 'storefront_key', 'region_code', 'rate_bps']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Tax profile field is not allowed');
    const result = await upsertCheckoutTaxProfile(env.DB, {
      requestId: body.request_id,
      storefrontKey: body.storefront_key,
      regionCode: body.region_code,
      rateBps: body.rate_bps
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/commerce/checkout/contexts') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Checkout context body must be a JSON object');
    const allowed = new Set([
      'request_id', 'storefront_key', 'cart_capability_digest', 'shipping_option_id', 'tax_profile_id', 'merchandise_cents'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Checkout context field is not allowed');
    const result = await buildCheckoutContext(env.DB, {
      requestId: body.request_id,
      storefrontKey: body.storefront_key,
      cartCapabilityDigest: body.cart_capability_digest,
      shippingOptionId: body.shipping_option_id,
      taxProfileId: body.tax_profile_id,
      merchandiseCents: body.merchandise_cents
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/commerce/checkout/cart-switch') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Cart switch body must be a JSON object');
    const allowed = new Set([
      'request_id', 'from_storefront_key', 'to_storefront_key', 'merge_requested', 'discard_other_cart'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Cart switch field is not allowed');
    const result = await assertCartSwitchPreservation(env.DB, {
      requestId: body.request_id,
      fromStorefrontKey: body.from_storefront_key,
      toStorefrontKey: body.to_storefront_key,
      mergeRequested: body.merge_requested,
      discardOtherCart: body.discard_other_cart
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/artisans/support-messages') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Support message body must be a JSON object');
    const allowed = new Set(['request_id', 'grant_id', 'body_summary']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Support message field is not allowed');
    const result = await sendArtisanSupportMessage(env.DB, {
      requestId: body.request_id,
      grantId: body.grant_id,
      bodySummary: body.body_summary
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/artisans/portfolio-items') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Portfolio item body must be a JSON object');
    const allowed = new Set(['request_id', 'participant_id', 'title', 'object_key']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Portfolio item field is not allowed');
    const result = await addArtisanPortfolioItem(env.DB, {
      requestId: body.request_id,
      participantId: body.participant_id,
      title: body.title,
      objectKey: body.object_key
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/artisans/portfolio-consent') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Portfolio consent body must be a JSON object');
    const allowed = new Set(['request_id', 'item_id', 'public_consent', 'storefront_target']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Portfolio consent field is not allowed');
    const result = await setArtisanPortfolioConsent(env.DB, {
      requestId: body.request_id,
      itemId: body.item_id,
      publicConsent: body.public_consent,
      storefrontTarget: body.storefront_target
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/artisans/recognitions') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Recognition body must be a JSON object');
    const allowed = new Set(['request_id', 'participant_id', 'title', 'body_summary', 'comparison_rank']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Recognition field is not allowed');
    const result = await offerArtisanRecognition(env.DB, {
      requestId: body.request_id,
      participantId: body.participant_id,
      title: body.title,
      bodySummary: body.body_summary,
      comparisonRank: body.comparison_rank
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/artisans/recognition-consent') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Recognition consent body must be a JSON object');
    const allowed = new Set(['request_id', 'recognition_id', 'public_share_consent']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Recognition consent field is not allowed');
    const result = await setArtisanRecognitionConsent(env.DB, {
      requestId: body.request_id,
      recognitionId: body.recognition_id,
      publicShareConsent: body.public_share_consent
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/rosary/capabilities') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Rosary capability body must be a JSON object');
    const allowed = new Set([
      'request_id', 'model_code', 'display_name', 'firmware_min', 'transport',
      'pairing_supported', 'lighting_supported', 'offline_prayer_supported'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Rosary capability field is not allowed');
    const result = await createRosarySupportedCapability(env.DB, {
      requestId: body.request_id,
      modelCode: body.model_code,
      displayName: body.display_name,
      firmwareMin: body.firmware_min,
      transport: body.transport,
      pairingSupported: body.pairing_supported,
      lightingSupported: body.lighting_supported,
      offlinePrayerSupported: body.offline_prayer_supported
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/rosary/devices') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Rosary device body must be a JSON object');
    const allowed = new Set(['request_id', 'account_id', 'capability_id', 'public_label', 'serial_token']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Rosary device field is not allowed');
    const result = await registerRosaryDevice(env.DB, {
      requestId: body.request_id,
      accountId: body.account_id,
      capabilityId: body.capability_id,
      publicLabel: body.public_label,
      serialToken: body.serial_token
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/rosary/devices') {
    if ([...url.searchParams.keys()].some((key) => key !== 'account_id')) throw new HttpError(404, 'Not found');
    const accountId = url.searchParams.get('account_id');
    if (!accountId || !PUBLICATION_ID.test(accountId)) throw new HttpError(404, 'Not found');
    return json(await listRosaryDevices(env.DB, accountId));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/rosary/prayer-sessions') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Prayer session body must be a JSON object');
    const allowed = new Set(['request_id', 'account_id', 'mystery_set', 'illuminated', 'offline_checkpoint']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Prayer session field is not allowed');
    const result = await startRosaryPrayerSession(env.DB, {
      requestId: body.request_id,
      accountId: body.account_id,
      mysterySet: body.mystery_set,
      illuminated: body.illuminated,
      offlineCheckpoint: body.offline_checkpoint
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  const prayerAdvance = /^\/api\/admin\/rosary\/prayer-sessions\/([^/]+)\/advance$/.exec(url.pathname);
  if (request.method === 'POST' && prayerAdvance) {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    let sessionId;
    try { sessionId = decodeURIComponent(prayerAdvance[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(sessionId)) throw new HttpError(404, 'Not found');
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Prayer advance body must be a JSON object');
    if (Object.keys(body).some((key) => key !== 'request_id')) throw new HttpError(400, 'Prayer advance field is not allowed');
    const result = await advanceRosaryPrayerSession(env.DB, {
      requestId: body.request_id,
      sessionId
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  const prayerComplete = /^\/api\/admin\/rosary\/prayer-sessions\/([^/]+)\/complete$/.exec(url.pathname);
  if (request.method === 'POST' && prayerComplete) {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    let sessionId;
    try { sessionId = decodeURIComponent(prayerComplete[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(sessionId)) throw new HttpError(404, 'Not found');
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Prayer complete body must be a JSON object');
    if (Object.keys(body).some((key) => key !== 'request_id')) throw new HttpError(400, 'Prayer complete field is not allowed');
    const result = await completeRosaryPrayerSession(env.DB, {
      requestId: body.request_id,
      sessionId
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/myworks/opportunities') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'MyWorks opportunity body must be a JSON object');
    const allowed = new Set([
      'request_id', 'public_slug', 'title', 'work_category', 'summary', 'capacity'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'MyWorks opportunity field is not allowed');
    const result = await createMyWorksMercyOpportunity(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      workCategory: body.work_category,
      summary: body.summary,
      capacity: body.capacity
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/myworks/opportunities') {
    const allowed = new Set(['work_category', 'limit']);
    if ([...url.searchParams.keys()].some((key) => !allowed.has(key))) throw new HttpError(404, 'Not found');
    return json(await listMyWorksMercyOpportunities(env.DB, {
      workCategory: url.searchParams.get('work_category') || undefined,
      limit: numberParameter(url, 'limit', 1, 100)
    }));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/myworks/opportunities/publish-public') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'MyWorks public publish body must be a JSON object');
    const allowed = new Set(['request_id', 'opportunity_id', 'ai_eligibility_determination']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'MyWorks public publish field is not allowed');
    const result = await publishMyWorksOpportunityPublic(env.DB, {
      requestId: body.request_id,
      opportunityId: body.opportunity_id,
      aiEligibilityDetermination: body.ai_eligibility_determination
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/myworks/opportunities/withdraw-public') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'MyWorks public withdraw body must be a JSON object');
    const allowed = new Set(['request_id', 'opportunity_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'MyWorks public withdraw field is not allowed');
    const result = await withdrawMyWorksOpportunityPublic(env.DB, {
      requestId: body.request_id,
      opportunityId: body.opportunity_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/myworks/resources') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'MyWorks resource body must be a JSON object');
    const allowed = new Set(['request_id', 'public_slug', 'title', 'summary', 'resource_kind']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'MyWorks resource field is not allowed');
    const result = await createMyWorksEducationalResource(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      summary: body.summary,
      resourceKind: body.resource_kind
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/myworks/resources') {
    if ([...url.searchParams.keys()].length) throw new HttpError(404, 'Not found');
    return json(await listMyWorksEducationalResources(env.DB));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/myworks/testimonies') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'MyWorks testimony body must be a JSON object');
    const allowed = new Set(['request_id', 'public_slug', 'title', 'subject_tags', 'speaker_role', 'media_ref']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'MyWorks testimony field is not allowed');
    const result = await createMyWorksTestimony(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      subjectTags: body.subject_tags,
      speakerRole: body.speaker_role,
      mediaRef: body.media_ref
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/myworks/testimonies') {
    if ([...url.searchParams.keys()].some((key) => key !== 'q')) throw new HttpError(404, 'Not found');
    const q = url.searchParams.get('q');
    if (!q) throw new HttpError(400, 'Subject query is required');
    return json(await searchMyWorksTestimonies(env.DB, q));
  }
  const myworksSignupPost = url.pathname.match(/^\/api\/admin\/myworks\/opportunities\/([^/]+)\/signups$/);
  if (request.method === 'POST' && myworksSignupPost) {
    if (url.search) throw new HttpError(404, 'Not found');
    let opportunityId;
    try { opportunityId = decodeURIComponent(myworksSignupPost[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(opportunityId)) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'MyWorks signup body must be a JSON object');
    const allowed = new Set(['request_id', 'volunteer_subject', 'accommodation_note']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'MyWorks signup field is not allowed');
    const result = await createMyWorksVolunteerSignup(env.DB, {
      requestId: body.request_id,
      opportunityId,
      volunteerSubject: body.volunteer_subject,
      accommodationNote: body.accommodation_note
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/myworks/intentions') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'MyWorks intention body must be a JSON object');
    const allowed = new Set([
      'request_id', 'owner_subject', 'intention_text', 'privacy_scope', 'consent_recorded'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'MyWorks intention field is not allowed');
    const result = await createMyWorksPrayerIntention(env.DB, {
      requestId: body.request_id,
      ownerSubject: body.owner_subject,
      intentionText: body.intention_text,
      privacyScope: body.privacy_scope,
      consentRecorded: body.consent_recorded
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/myworks/intentions') {
    if ([...url.searchParams.keys()].some((key) => key !== 'owner_subject')) throw new HttpError(404, 'Not found');
    const ownerSubject = url.searchParams.get('owner_subject') || identity.subject;
    return json(await listMyWorksPrayerIntentions(env.DB, ownerSubject, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    }));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/myworks/profiles') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'MyWorks profile body must be a JSON object');
    const allowed = new Set(['request_id', 'account_subject', 'display_name', 'preferred_language', 'privacy_level']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'MyWorks profile field is not allowed');
    const result = await createMyWorksProfile(env.DB, {
      requestId: body.request_id,
      accountSubject: body.account_subject,
      displayName: body.display_name,
      preferredLanguage: body.preferred_language,
      privacyLevel: body.privacy_level
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/myworks/profiles/me') {
    if ([...url.searchParams.keys()].some((key) => key !== 'account_subject')) throw new HttpError(404, 'Not found');
    const accountSubject = url.searchParams.get('account_subject') || identity.subject;
    return json(await getMyWorksProfile(env.DB, accountSubject));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/myworks/churches') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'MyWorks church body must be a JSON object');
    const allowed = new Set([
      'request_id', 'public_slug', 'display_name', 'city', 'region', 'country_code',
      'directory_status', 'source_label', 'source_as_of'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'MyWorks church field is not allowed');
    const result = await createMyWorksParticipatingChurch(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      displayName: body.display_name,
      city: body.city,
      region: body.region,
      countryCode: body.country_code,
      directoryStatus: body.directory_status,
      sourceLabel: body.source_label,
      sourceAsOf: body.source_as_of
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/myworks/churches') {
    const allowed = new Set(['city', 'region', 'country_code', 'limit']);
    if ([...url.searchParams.keys()].some((key) => !allowed.has(key))) throw new HttpError(404, 'Not found');
    return json(await listPublicMyWorksChurches(env.DB, {
      city: url.searchParams.get('city') || undefined,
      region: url.searchParams.get('region') || undefined,
      countryCode: url.searchParams.get('country_code') || undefined,
      limit: numberParameter(url, 'limit', 1, 100)
    }));
  }
  const myworksChurchGet = url.pathname.match(/^\/api\/admin\/myworks\/churches\/([^/]+)$/);
  if (request.method === 'GET' && myworksChurchGet) {
    if (url.search) throw new HttpError(404, 'Not found');
    let churchKey;
    try { churchKey = decodeURIComponent(myworksChurchGet[1]); } catch { throw new HttpError(404, 'Not found'); }
    return json(await getPublicMyWorksChurch(env.DB, churchKey));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/myworks/requests') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'MyWorks request body must be a JSON object');
    const allowed = new Set([
      'request_id', 'requester_subject', 'category', 'for_self', 'authority_note', 'summary'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'MyWorks request field is not allowed');
    const result = await createMyWorksPastoralRequest(env.DB, {
      requestId: body.request_id,
      requesterSubject: body.requester_subject,
      category: body.category,
      forSelf: body.for_self,
      authorityNote: body.authority_note,
      summary: body.summary
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/myworks/requests') {
    if ([...url.searchParams.keys()].some((key) => key !== 'requester_subject')) throw new HttpError(404, 'Not found');
    const requesterSubject = url.searchParams.get('requester_subject') || identity.subject;
    return json(await listMyWorksPastoralRequests(env.DB, requesterSubject, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    }));
  }
  const myworksRequestGet = url.pathname.match(/^\/api\/admin\/myworks\/requests\/([^/]+)$/);
  if (request.method === 'GET' && myworksRequestGet) {
    if (url.search) throw new HttpError(404, 'Not found');
    let requestRecordId;
    try { requestRecordId = decodeURIComponent(myworksRequestGet[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(requestRecordId)) throw new HttpError(404, 'Not found');
    return json(await getMyWorksPastoralRequest(env.DB, requestRecordId, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    }));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/families') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Family body must be a JSON object');
    const allowed = new Set(['request_id', 'creator_subject', 'display_name']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Family field is not allowed');
    const result = await createFamilySpace(env.DB, {
      requestId: body.request_id,
      creatorSubject: body.creator_subject,
      displayName: body.display_name
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/families') {
    if ([...url.searchParams.keys()].some((key) => key !== 'account_subject')) throw new HttpError(404, 'Not found');
    const accountSubject = url.searchParams.get('account_subject') || identity.subject;
    return json(await listFamilySpacesForSubject(env.DB, accountSubject, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    }));
  }
  const familyInvitePost = url.pathname.match(/^\/api\/admin\/families\/([^/]+)\/invitations$/);
  if (request.method === 'POST' && familyInvitePost) {
    if (url.search) throw new HttpError(404, 'Not found');
    let familyId;
    try { familyId = decodeURIComponent(familyInvitePost[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(familyId)) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Family invitation body must be a JSON object');
    const allowed = new Set(['request_id', 'inviter_subject', 'invitee_subject', 'invitation_token', 'expires_at']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Family invitation field is not allowed');
    const result = await createFamilyInvitation(env.DB, {
      requestId: body.request_id,
      familyId,
      inviterSubject: body.inviter_subject,
      inviteeSubject: body.invitee_subject,
      invitationToken: body.invitation_token,
      expiresAt: body.expires_at
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/family-invitations/accept') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Family invitation accept body must be a JSON object');
    const allowed = new Set(['request_id', 'invitation_token', 'acceptor_subject']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Family invitation accept field is not allowed');
    const result = await acceptFamilyInvitation(env.DB, {
      requestId: body.request_id,
      invitationToken: body.invitation_token,
      acceptorSubject: body.acceptor_subject
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  const familyArchivePath = url.pathname.match(/^\/api\/admin\/families\/([^/]+)\/archive$/);
  if (request.method === 'POST' && familyArchivePath) {
    if (url.search) throw new HttpError(404, 'Not found');
    let familyId;
    try { familyId = decodeURIComponent(familyArchivePath[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(familyId)) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Family archive body must be a JSON object');
    const allowed = new Set([
      'request_id', 'person_id', 'record_type', 'title', 'object_key', 'note', 'uploaded_by_subject'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Family archive field is not allowed');
    const result = await createFamilyArchiveRecord(env.DB, {
      requestId: body.request_id,
      familyId,
      personId: body.person_id,
      recordType: body.record_type,
      title: body.title,
      objectKey: body.object_key,
      note: body.note,
      uploadedBySubject: body.uploaded_by_subject
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && familyArchivePath) {
    if ([...url.searchParams.keys()].some((key) => key !== 'record_type')) throw new HttpError(404, 'Not found');
    let familyId;
    try { familyId = decodeURIComponent(familyArchivePath[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(familyId)) throw new HttpError(404, 'Not found');
    return json(await listFamilyArchiveRecords(env.DB, familyId, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    }, {recordType: url.searchParams.get('record_type') || undefined}));
  }
  const familyReunionPost = url.pathname.match(/^\/api\/admin\/families\/([^/]+)\/reunions$/);
  if (request.method === 'POST' && familyReunionPost) {
    if (url.search) throw new HttpError(404, 'Not found');
    let familyId;
    try { familyId = decodeURIComponent(familyReunionPost[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(familyId)) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Family reunion body must be a JSON object');
    const allowed = new Set(['request_id', 'title', 'created_by_subject']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Family reunion field is not allowed');
    const result = await createFamilyReunion(env.DB, {
      requestId: body.request_id,
      familyId,
      title: body.title,
      createdBySubject: body.created_by_subject
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  const familyReunionPropose = url.pathname.match(/^\/api\/admin\/family-reunions\/([^/]+)\/locations$/);
  if (request.method === 'POST' && familyReunionPropose) {
    if (url.search) throw new HttpError(404, 'Not found');
    let reunionId;
    try { reunionId = decodeURIComponent(familyReunionPropose[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(reunionId)) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Family reunion location body must be a JSON object');
    const allowed = new Set(['request_id', 'location_label', 'proposed_by_subject']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Family reunion location field is not allowed');
    const result = await proposeFamilyReunionLocation(env.DB, {
      requestId: body.request_id,
      reunionId,
      locationLabel: body.location_label,
      proposedBySubject: body.proposed_by_subject
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  const familyReunionVote = url.pathname.match(/^\/api\/admin\/family-reunion-locations\/([^/]+)\/votes$/);
  if (request.method === 'POST' && familyReunionVote) {
    if (url.search) throw new HttpError(404, 'Not found');
    let proposalId;
    try { proposalId = decodeURIComponent(familyReunionVote[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(proposalId)) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Family reunion vote body must be a JSON object');
    const allowed = new Set(['request_id', 'vote_value', 'voter_subject']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Family reunion vote field is not allowed');
    const result = await voteFamilyReunionLocation(env.DB, {
      requestId: body.request_id,
      proposalId,
      voteValue: body.vote_value,
      voterSubject: body.voter_subject
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  const familyReunionRsvp = url.pathname.match(/^\/api\/admin\/family-reunions\/([^/]+)\/rsvps$/);
  if (request.method === 'POST' && familyReunionRsvp) {
    if (url.search) throw new HttpError(404, 'Not found');
    let reunionId;
    try { reunionId = decodeURIComponent(familyReunionRsvp[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(reunionId)) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Family reunion RSVP body must be a JSON object');
    const allowed = new Set(['request_id', 'response', 'guest_count', 'account_subject']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Family reunion RSVP field is not allowed');
    const result = await rsvpFamilyReunion(env.DB, {
      requestId: body.request_id,
      reunionId,
      response: body.response,
      guestCount: body.guest_count,
      accountSubject: body.account_subject
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  const familyReunionExpensePost = url.pathname.match(/^\/api\/admin\/family-reunions\/([^/]+)\/expenses$/);
  if (request.method === 'POST' && familyReunionExpensePost) {
    if (url.search) throw new HttpError(404, 'Not found');
    let reunionId;
    try { reunionId = decodeURIComponent(familyReunionExpensePost[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(reunionId)) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Family reunion expense body must be a JSON object');
    const allowed = new Set(['request_id', 'label', 'amount_cents', 'currency_code', 'recorded_by_subject']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Family reunion expense field is not allowed');
    const result = await recordFamilyReunionExpense(env.DB, {
      requestId: body.request_id,
      reunionId,
      label: body.label,
      amountCents: body.amount_cents,
      currencyCode: body.currency_code,
      recordedBySubject: body.recorded_by_subject
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && familyReunionExpensePost) {
    if ([...url.searchParams.keys()].length) throw new HttpError(404, 'Not found');
    let reunionId;
    try { reunionId = decodeURIComponent(familyReunionExpensePost[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(reunionId)) throw new HttpError(404, 'Not found');
    return json(await listFamilyReunionExpenses(env.DB, reunionId, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    }));
  }
  const familyReunionExpenseDistribute = url.pathname.match(/^\/api\/admin\/family-reunion-expenses\/([^/]+)\/distribute$/);
  if (request.method === 'POST' && familyReunionExpenseDistribute) {
    if (url.search) throw new HttpError(404, 'Not found');
    let expenseId;
    try { expenseId = decodeURIComponent(familyReunionExpenseDistribute[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(expenseId)) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Family reunion expense distribute body must be a JSON object');
    const allowed = new Set(['request_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Family reunion expense distribute field is not allowed');
    const result = await distributeFamilyReunionExpense(env.DB, {
      requestId: body.request_id,
      expenseId
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  const familyProposalPost = url.pathname.match(/^\/api\/admin\/families\/([^/]+)\/proposals$/);
  if (request.method === 'POST' && familyProposalPost) {
    if (url.search) throw new HttpError(404, 'Not found');
    let familyId;
    try { familyId = decodeURIComponent(familyProposalPost[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(familyId)) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Family proposal body must be a JSON object');
    const allowed = new Set(['request_id', 'title', 'body_summary', 'submitted_by_subject']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Family proposal field is not allowed');
    const result = await submitFamilyProposal(env.DB, {
      requestId: body.request_id,
      familyId,
      title: body.title,
      bodySummary: body.body_summary,
      submittedBySubject: body.submitted_by_subject
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  const familyBallotPost = url.pathname.match(/^\/api\/admin\/families\/([^/]+)\/ballots$/);
  if (request.method === 'POST' && familyBallotPost) {
    if (url.search) throw new HttpError(404, 'Not found');
    let familyId;
    try { familyId = decodeURIComponent(familyBallotPost[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(familyId)) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Family ballot body must be a JSON object');
    const allowed = new Set(['request_id', 'title', 'proposal_ids', 'opens_at', 'closes_at']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Family ballot field is not allowed');
    const result = await openFamilyBallot(env.DB, {
      requestId: body.request_id,
      familyId,
      title: body.title,
      proposalIds: body.proposal_ids,
      opensAt: body.opens_at,
      closesAt: body.closes_at
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  const familyBallotVotePost = url.pathname.match(/^\/api\/admin\/family-ballots\/([^/]+)\/votes$/);
  if (request.method === 'POST' && familyBallotVotePost) {
    if (url.search) throw new HttpError(404, 'Not found');
    let ballotId;
    try { ballotId = decodeURIComponent(familyBallotVotePost[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(ballotId)) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Family ballot vote body must be a JSON object');
    const allowed = new Set(['request_id', 'proposal_id', 'vote_value', 'voter_subject']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Family ballot vote field is not allowed');
    const result = await castFamilyBallotVote(env.DB, {
      requestId: body.request_id,
      ballotId,
      proposalId: body.proposal_id,
      voteValue: body.vote_value,
      voterSubject: body.voter_subject
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  const familyPeoplePost = url.pathname.match(/^\/api\/admin\/families\/([^/]+)\/people$/);
  if (request.method === 'POST' && familyPeoplePost) {
    if (url.search) throw new HttpError(404, 'Not found');
    let familyId;
    try { familyId = decodeURIComponent(familyPeoplePost[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(familyId)) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Family person body must be a JSON object');
    const allowed = new Set([
      'request_id', 'actor_subject', 'display_name', 'living_status', 'privacy_level',
      'linked_account_subject', 'notes'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Family person field is not allowed');
    const result = await createFamilyPerson(env.DB, {
      requestId: body.request_id,
      familyId,
      actorSubject: body.actor_subject,
      displayName: body.display_name,
      livingStatus: body.living_status,
      privacyLevel: body.privacy_level,
      linkedAccountSubject: body.linked_account_subject,
      notes: body.notes
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  const familyRelPost = url.pathname.match(/^\/api\/admin\/families\/([^/]+)\/relationships$/);
  if (request.method === 'POST' && familyRelPost) {
    if (url.search) throw new HttpError(404, 'Not found');
    let familyId;
    try { familyId = decodeURIComponent(familyRelPost[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(familyId)) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Family relationship body must be a JSON object');
    const allowed = new Set([
      'request_id', 'actor_subject', 'person_a_id', 'person_b_id', 'relationship_type'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Family relationship field is not allowed');
    const result = await createFamilyRelationship(env.DB, {
      requestId: body.request_id,
      familyId,
      actorSubject: body.actor_subject,
      personAId: body.person_a_id,
      personBId: body.person_b_id,
      relationshipType: body.relationship_type
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  const familyTreeGet = url.pathname.match(/^\/api\/admin\/families\/([^/]+)\/tree$/);
  if (request.method === 'GET' && familyTreeGet) {
    if (url.search) throw new HttpError(404, 'Not found');
    let familyId;
    try { familyId = decodeURIComponent(familyTreeGet[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(familyId)) throw new HttpError(404, 'Not found');
    return json(await getFamilyTree(env.DB, familyId, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    }));
  }
  const familyEventsPost = url.pathname.match(/^\/api\/admin\/families\/([^/]+)\/events$/);
  if (request.method === 'POST' && familyEventsPost) {
    if (url.search) throw new HttpError(404, 'Not found');
    let familyId;
    try { familyId = decodeURIComponent(familyEventsPost[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(familyId)) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Family event body must be a JSON object');
    const allowed = new Set(['request_id', 'actor_subject', 'title', 'starts_at', 'timezone']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Family event field is not allowed');
    const result = await createFamilyCalendarEvent(env.DB, {
      requestId: body.request_id,
      familyId,
      actorSubject: body.actor_subject,
      title: body.title,
      startsAt: body.starts_at,
      timezone: body.timezone
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && familyEventsPost) {
    if (url.search) throw new HttpError(404, 'Not found');
    let familyId;
    try { familyId = decodeURIComponent(familyEventsPost[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(familyId)) throw new HttpError(404, 'Not found');
    return json(await listFamilyCalendarEvents(env.DB, familyId, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    }));
  }
  const familyPostsPath = url.pathname.match(/^\/api\/admin\/families\/([^/]+)\/posts$/);
  if (request.method === 'POST' && familyPostsPath) {
    if (url.search) throw new HttpError(404, 'Not found');
    let familyId;
    try { familyId = decodeURIComponent(familyPostsPath[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(familyId)) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 16 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Family post body must be a JSON object');
    const allowed = new Set(['request_id', 'author_subject', 'post_kind', 'title', 'body_text']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Family post field is not allowed');
    const result = await createFamilyPost(env.DB, {
      requestId: body.request_id,
      familyId,
      authorSubject: body.author_subject,
      postKind: body.post_kind,
      title: body.title,
      bodyText: body.body_text
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && familyPostsPath) {
    if (url.search) throw new HttpError(404, 'Not found');
    let familyId;
    try { familyId = decodeURIComponent(familyPostsPath[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(familyId)) throw new HttpError(404, 'Not found');
    return json(await listFamilyPosts(env.DB, familyId, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    }));
  }
  const familyCommentPost = url.pathname.match(/^\/api\/admin\/families\/([^/]+)\/posts\/([^/]+)\/comments$/);
  if (request.method === 'POST' && familyCommentPost) {
    if (url.search) throw new HttpError(404, 'Not found');
    let familyId;
    let postId;
    try {
      familyId = decodeURIComponent(familyCommentPost[1]);
      postId = decodeURIComponent(familyCommentPost[2]);
    } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(familyId) || !PUBLICATION_ID.test(postId)) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Family comment body must be a JSON object');
    const allowed = new Set(['request_id', 'author_subject', 'body_text']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Family comment field is not allowed');
    const result = await createFamilyPostComment(env.DB, {
      requestId: body.request_id,
      familyId,
      postId,
      authorSubject: body.author_subject,
      bodyText: body.body_text
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  const familyRsvpPost = url.pathname.match(/^\/api\/admin\/families\/([^/]+)\/events\/([^/]+)\/rsvps$/);
  if (request.method === 'POST' && familyRsvpPost) {
    if (url.search) throw new HttpError(404, 'Not found');
    let familyId;
    let eventId;
    try {
      familyId = decodeURIComponent(familyRsvpPost[1]);
      eventId = decodeURIComponent(familyRsvpPost[2]);
    } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(familyId) || !PUBLICATION_ID.test(eventId)) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Family RSVP body must be a JSON object');
    const allowed = new Set(['request_id', 'account_subject', 'response']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Family RSVP field is not allowed');
    const result = await createFamilyEventRsvp(env.DB, {
      requestId: body.request_id,
      familyId,
      eventId,
      accountSubject: body.account_subject,
      response: body.response
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/vault/projects') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Vault project body must be a JSON object');
    const allowed = new Set(['request_id', 'owner_subject', 'public_slug', 'display_name']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Vault project field is not allowed');
    const result = await createVaultProject(env.DB, {
      requestId: body.request_id,
      ownerSubject: body.owner_subject,
      publicSlug: body.public_slug,
      displayName: body.display_name
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/vault/projects') {
    if ([...url.searchParams.keys()].some((key) => key !== 'account_subject')) throw new HttpError(404, 'Not found');
    const accountSubject = url.searchParams.get('account_subject') || identity.subject;
    return json(await listVaultProjectsForSubject(env.DB, accountSubject, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    }));
  }
  const vaultFoldersPath = url.pathname.match(/^\/api\/admin\/vault\/projects\/([^/]+)\/folders$/);
  if (request.method === 'POST' && vaultFoldersPath) {
    if (url.search) throw new HttpError(404, 'Not found');
    let projectId;
    try { projectId = decodeURIComponent(vaultFoldersPath[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(projectId)) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Vault folder body must be a JSON object');
    const allowed = new Set(['request_id', 'actor_subject', 'parent_id', 'display_name']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Vault folder field is not allowed');
    const result = await createVaultFolder(env.DB, {
      requestId: body.request_id,
      projectId,
      actorSubject: body.actor_subject,
      parentId: body.parent_id,
      displayName: body.display_name
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && vaultFoldersPath) {
    if (url.search) throw new HttpError(404, 'Not found');
    let projectId;
    try { projectId = decodeURIComponent(vaultFoldersPath[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(projectId)) throw new HttpError(404, 'Not found');
    return json(await listVaultFolders(env.DB, projectId, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    }));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/vault/documents') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Vault document body must be a JSON object');
    const allowed = new Set([
      'request_id', 'project_id', 'folder_id', 'title', 'object_key', 'mime_type', 'byte_size', 'uploaded_by_subject'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Vault document field is not allowed');
    const result = await createVaultDocument(env.DB, {
      requestId: body.request_id,
      projectId: body.project_id,
      folderId: body.folder_id,
      title: body.title,
      objectKey: body.object_key,
      mimeType: body.mime_type,
      byteSize: body.byte_size,
      uploadedBySubject: body.uploaded_by_subject
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  const vaultDocumentGet = url.pathname.match(/^\/api\/admin\/vault\/documents\/([^/]+)$/);
  if (request.method === 'GET' && vaultDocumentGet) {
    if (url.search) throw new HttpError(404, 'Not found');
    let documentId;
    try { documentId = decodeURIComponent(vaultDocumentGet[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(documentId)) throw new HttpError(404, 'Not found');
    return json(await getVaultDocument(env.DB, documentId, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    }));
  }
  const vaultDocumentSubmit = url.pathname.match(/^\/api\/admin\/vault\/documents\/([^/]+)\/submit$/);
  if (request.method === 'POST' && vaultDocumentSubmit) {
    if (url.search) throw new HttpError(404, 'Not found');
    let documentId;
    try { documentId = decodeURIComponent(vaultDocumentSubmit[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(documentId)) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Vault document submit body must be a JSON object');
    const allowed = new Set(['request_id', 'actor_subject']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Vault document submit field is not allowed');
    const result = await submitVaultDocumentVersion(env.DB, {
      requestId: body.request_id,
      documentId,
      actorSubject: body.actor_subject
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/vault/search/index') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Vault search index body must be a JSON object');
    const allowed = new Set(['request_id', 'document_id', 'actor_subject']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Vault search index field is not allowed');
    const result = await indexVaultDocumentForSearch(env.DB, {
      requestId: body.request_id,
      documentId: body.document_id,
      actorSubject: body.actor_subject
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/vault/search') {
    if ([...url.searchParams.keys()].some((key) => key !== 'project_id' && key !== 'q')) throw new HttpError(404, 'Not found');
    const projectId = url.searchParams.get('project_id');
    const q = url.searchParams.get('q');
    if (!projectId || !PUBLICATION_ID.test(projectId)) throw new HttpError(404, 'Not found');
    return json(await searchVaultDocuments(env.DB, projectId, q, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    }));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/vault/ip-records') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Vault IP body must be a JSON object');
    const allowed = new Set([
      'request_id', 'document_id', 'ip_type', 'custodian_subject', 'jurisdiction', 'evidence_ref'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Vault IP field is not allowed');
    const result = await createVaultIpRecord(env.DB, {
      requestId: body.request_id,
      documentId: body.document_id,
      ipType: body.ip_type,
      custodianSubject: body.custodian_subject,
      jurisdiction: body.jurisdiction,
      evidenceRef: body.evidence_ref
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/vault/ip-records') {
    if ([...url.searchParams.keys()].some((key) => key !== 'project_id' && key !== 'ip_type')) throw new HttpError(404, 'Not found');
    const projectId = url.searchParams.get('project_id');
    if (!projectId || !PUBLICATION_ID.test(projectId)) throw new HttpError(404, 'Not found');
    return json(await listVaultIpRecords(env.DB, projectId, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    }, {ipType: url.searchParams.get('ip_type') || undefined}));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/vault/approval-runs') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Vault approval body must be a JSON object');
    const allowed = new Set(['request_id', 'document_id', 'assigned_reviewer_subject', 'actor_subject']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Vault approval field is not allowed');
    const result = await openVaultApprovalRun(env.DB, {
      requestId: body.request_id,
      documentId: body.document_id,
      assignedReviewerSubject: body.assigned_reviewer_subject,
      actorSubject: body.actor_subject
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/vault/approval-runs') {
    if ([...url.searchParams.keys()].some((key) => key !== 'project_id')) throw new HttpError(404, 'Not found');
    const projectId = url.searchParams.get('project_id');
    if (!projectId || !PUBLICATION_ID.test(projectId)) throw new HttpError(404, 'Not found');
    return json(await listVaultApprovalRuns(env.DB, projectId, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    }));
  }
  const vaultApprovalDecide = url.pathname.match(/^\/api\/admin\/vault\/approval-runs\/([^/]+)\/decisions$/);
  if (request.method === 'POST' && vaultApprovalDecide) {
    if (url.search) throw new HttpError(404, 'Not found');
    let runId;
    try { runId = decodeURIComponent(vaultApprovalDecide[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(runId)) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Vault approval decision body must be a JSON object');
    const allowed = new Set(['request_id', 'decision', 'reason', 'decided_by_subject']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Vault approval decision field is not allowed');
    const result = await decideVaultApprovalRun(env.DB, {
      requestId: body.request_id,
      runId,
      decision: body.decision,
      reason: body.reason,
      decidedBySubject: body.decided_by_subject
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  const vaultDocumentArchive = url.pathname.match(/^\/api\/admin\/vault\/documents\/([^/]+)\/archive$/);
  if (request.method === 'POST' && vaultDocumentArchive) {
    if (url.search) throw new HttpError(404, 'Not found');
    let documentId;
    try { documentId = decodeURIComponent(vaultDocumentArchive[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(documentId)) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Vault archive body must be a JSON object');
    const allowed = new Set(['request_id', 'reason', 'authority_subject']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Vault archive field is not allowed');
    const result = await archiveVaultDocument(env.DB, {
      requestId: body.request_id,
      documentId,
      reason: body.reason,
      authoritySubject: body.authority_subject
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  const vaultDocumentRestore = url.pathname.match(/^\/api\/admin\/vault\/documents\/([^/]+)\/restore$/);
  if (request.method === 'POST' && vaultDocumentRestore) {
    if (url.search) throw new HttpError(404, 'Not found');
    let documentId;
    try { documentId = decodeURIComponent(vaultDocumentRestore[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(documentId)) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Vault restore body must be a JSON object');
    const allowed = new Set(['request_id', 'reason', 'authority_subject']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Vault restore field is not allowed');
    const result = await restoreVaultDocument(env.DB, {
      requestId: body.request_id,
      documentId,
      reason: body.reason,
      authoritySubject: body.authority_subject
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/vault/backups') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Vault backup body must be a JSON object');
    const allowed = new Set(['request_id', 'project_id', 'manifest_ref', 'object_count', 'actor_subject']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Vault backup field is not allowed');
    const result = await recordVaultBackupManifest(env.DB, {
      requestId: body.request_id,
      projectId: body.project_id,
      manifestRef: body.manifest_ref,
      objectCount: body.object_count,
      actorSubject: body.actor_subject
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  const vaultBackupVerify = url.pathname.match(/^\/api\/admin\/vault\/backups\/([^/]+)\/verify$/);
  if (request.method === 'POST' && vaultBackupVerify) {
    if (url.search) throw new HttpError(404, 'Not found');
    let backupId;
    try { backupId = decodeURIComponent(vaultBackupVerify[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(backupId)) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Vault backup verify body must be a JSON object');
    const allowed = new Set(['request_id', 'actor_subject']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Vault backup verify field is not allowed');
    const result = await verifyVaultBackupManifest(env.DB, {
      requestId: body.request_id,
      backupId,
      actorSubject: body.actor_subject
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  const vaultMemberPost = url.pathname.match(/^\/api\/admin\/vault\/projects\/([^/]+)\/memberships$/);
  if (request.method === 'POST' && vaultMemberPost) {
    if (url.search) throw new HttpError(404, 'Not found');
    let projectId;
    try { projectId = decodeURIComponent(vaultMemberPost[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(projectId)) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Vault membership body must be a JSON object');
    const allowed = new Set(['request_id', 'account_subject', 'role', 'actor_subject']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Vault membership field is not allowed');
    const result = await addVaultMembership(env.DB, {
      requestId: body.request_id,
      projectId,
      accountSubject: body.account_subject,
      role: body.role,
      actorSubject: body.actor_subject
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/parish-assistance/categories') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Parish category body must be a JSON object');
    const allowed = new Set(['request_id', 'public_code', 'display_name', 'parent_id', 'sort_order']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Parish category field is not allowed');
    const result = await createParishServiceCategory(env.DB, {
      requestId: body.request_id,
      publicCode: body.public_code,
      displayName: body.display_name,
      parentId: body.parent_id,
      sortOrder: body.sort_order
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/parish-assistance/categories') {
    if ([...url.searchParams.keys()].length) throw new HttpError(404, 'Not found');
    return json(await listParishServiceCategories(env.DB));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/parish-assistance/requests') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Parish assistance request body must be a JSON object');
    const allowed = new Set([
      'request_id', 'category_id', 'requester_subject', 'for_self', 'authority_note', 'summary'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Parish assistance request field is not allowed');
    const result = await createParishAssistanceRequest(env.DB, {
      requestId: body.request_id,
      categoryId: body.category_id,
      requesterSubject: body.requester_subject,
      forSelf: body.for_self,
      authorityNote: body.authority_note,
      summary: body.summary
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  const parishReqGet = url.pathname.match(/^\/api\/admin\/parish-assistance\/requests\/([^/]+)$/);
  if (request.method === 'GET' && parishReqGet) {
    if (url.search) throw new HttpError(404, 'Not found');
    let requestRecordId;
    try { requestRecordId = decodeURIComponent(parishReqGet[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(requestRecordId)) throw new HttpError(404, 'Not found');
    return json(await getParishAssistanceRequest(env.DB, requestRecordId, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    }));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/parish-assistance/responders') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Parish responder body must be a JSON object');
    const allowed = new Set(['request_id', 'account_subject', 'role', 'organization_label']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Parish responder field is not allowed');
    const result = await registerParishVerifiedResponder(env.DB, {
      requestId: body.request_id,
      accountSubject: body.account_subject,
      role: body.role,
      organizationLabel: body.organization_label
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  const parishAssignPost = url.pathname.match(/^\/api\/admin\/parish-assistance\/requests\/([^/]+)\/assignments$/);
  if (request.method === 'POST' && parishAssignPost) {
    if (url.search) throw new HttpError(404, 'Not found');
    let assistanceRequestId;
    try { assistanceRequestId = decodeURIComponent(parishAssignPost[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(assistanceRequestId)) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Parish assignment body must be a JSON object');
    const allowed = new Set(['request_id', 'responder_id', 'reason']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Parish assignment field is not allowed');
    const result = await assignParishAssistanceRequest(env.DB, {
      requestId: body.request_id,
      assistanceRequestId,
      responderId: body.responder_id,
      reason: body.reason
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && parishAssignPost) {
    if (url.search) throw new HttpError(404, 'Not found');
    let assistanceRequestId;
    try { assistanceRequestId = decodeURIComponent(parishAssignPost[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(assistanceRequestId)) throw new HttpError(404, 'Not found');
    return json(await listParishAssignmentsForRequest(env.DB, assistanceRequestId, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    }));
  }
  const parishAssignDecide = url.pathname.match(/^\/api\/admin\/parish-assistance\/assignments\/([^/]+)\/decision$/);
  if (request.method === 'POST' && parishAssignDecide) {
    if (url.search) throw new HttpError(404, 'Not found');
    let assignmentId;
    try { assignmentId = decodeURIComponent(parishAssignDecide[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(assignmentId)) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Parish assignment decision body must be a JSON object');
    const allowed = new Set(['request_id', 'decision']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Parish assignment decision field is not allowed');
    const result = await decideParishAssignment(env.DB, {
      requestId: body.request_id,
      assignmentId,
      decision: body.decision
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  const parishApptPropose = url.pathname.match(/^\/api\/admin\/parish-assistance\/requests\/([^/]+)\/appointments$/);
  if (request.method === 'POST' && parishApptPropose) {
    if (url.search) throw new HttpError(404, 'Not found');
    let assistanceRequestId;
    try { assistanceRequestId = decodeURIComponent(parishApptPropose[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(assistanceRequestId)) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Parish appointment body must be a JSON object');
    const allowed = new Set([
      'request_id', 'assignment_id', 'starts_at', 'ends_at', 'timezone', 'contact_mode', 'actor_subject'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Parish appointment field is not allowed');
    const result = await proposeParishAppointment(env.DB, {
      requestId: body.request_id,
      assistanceRequestId,
      assignmentId: body.assignment_id,
      startsAt: body.starts_at,
      endsAt: body.ends_at,
      timezone: body.timezone,
      contactMode: body.contact_mode,
      actorSubject: body.actor_subject
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  const parishApptGet = url.pathname.match(/^\/api\/admin\/parish-assistance\/appointments\/([^/]+)$/);
  if (request.method === 'GET' && parishApptGet) {
    if (url.search) throw new HttpError(404, 'Not found');
    let appointmentId;
    try { appointmentId = decodeURIComponent(parishApptGet[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(appointmentId)) throw new HttpError(404, 'Not found');
    return json(await getParishAppointment(env.DB, appointmentId, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    }));
  }
  const parishApptConfirm = url.pathname.match(/^\/api\/admin\/parish-assistance\/appointments\/([^/]+)\/confirm$/);
  if (request.method === 'POST' && parishApptConfirm) {
    if (url.search) throw new HttpError(404, 'Not found');
    let appointmentId;
    try { appointmentId = decodeURIComponent(parishApptConfirm[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(appointmentId)) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Parish appointment confirm body must be a JSON object');
    const allowed = new Set(['request_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Parish appointment confirm field is not allowed');
    const result = await confirmParishAppointment(env.DB, {
      requestId: body.request_id,
      appointmentId
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  const parishNotifyPost = url.pathname.match(/^\/api\/admin\/parish-assistance\/requests\/([^/]+)\/notifications$/);
  if (request.method === 'POST' && parishNotifyPost) {
    if (url.search) throw new HttpError(404, 'Not found');
    let assistanceRequestId;
    try { assistanceRequestId = decodeURIComponent(parishNotifyPost[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(assistanceRequestId)) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Parish notification body must be a JSON object');
    const allowed = new Set([
      'request_id', 'recipient_subject', 'channel', 'template_code', 'safe_copy', 'assignment_id', 'appointment_id'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Parish notification field is not allowed');
    const result = await recordParishNotificationDelivery(env.DB, {
      requestId: body.request_id,
      assistanceRequestId,
      recipientSubject: body.recipient_subject,
      channel: body.channel,
      templateCode: body.template_code,
      safeCopy: body.safe_copy,
      assignmentId: body.assignment_id,
      appointmentId: body.appointment_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && parishNotifyPost) {
    if (url.search) throw new HttpError(404, 'Not found');
    let assistanceRequestId;
    try { assistanceRequestId = decodeURIComponent(parishNotifyPost[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(assistanceRequestId)) throw new HttpError(404, 'Not found');
    return json(await listParishNotificationDeliveries(env.DB, assistanceRequestId, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    }));
  }
  const parishStatusPath = url.pathname.match(/^\/api\/admin\/parish-assistance\/requests\/([^/]+)\/status-events$/);
  if (request.method === 'POST' && parishStatusPath) {
    if (url.search) throw new HttpError(404, 'Not found');
    let assistanceRequestId;
    try { assistanceRequestId = decodeURIComponent(parishStatusPath[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(assistanceRequestId)) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Parish status body must be a JSON object');
    const allowed = new Set(['request_id', 'to_status', 'note', 'actor_subject']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Parish status field is not allowed');
    const result = await recordParishRequestStatus(env.DB, {
      requestId: body.request_id,
      assistanceRequestId,
      toStatus: body.to_status,
      note: body.note,
      actorSubject: body.actor_subject
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && parishStatusPath) {
    if (url.search) throw new HttpError(404, 'Not found');
    let assistanceRequestId;
    try { assistanceRequestId = decodeURIComponent(parishStatusPath[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(assistanceRequestId)) throw new HttpError(404, 'Not found');
    return json(await listParishRequestStatusEvents(env.DB, assistanceRequestId, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    }));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/verified-communications/announcements') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Verified announcement body must be a JSON object');
    const allowed = new Set([
      'request_id', 'issuer_subject', 'public_code', 'title', 'body_text', 'channel_label'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Verified announcement field is not allowed');
    const result = await registerVerifiedAnnouncement(env.DB, {
      requestId: body.request_id,
      issuerSubject: body.issuer_subject,
      publicCode: body.public_code,
      title: body.title,
      bodyText: body.body_text,
      channelLabel: body.channel_label
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/verified-communications/check') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Verification check body must be a JSON object');
    const allowed = new Set(['request_id', 'submitted_code', 'checker_subject']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Verification check field is not allowed');
    const result = await checkVerifiedCommunication(env.DB, {
      requestId: body.request_id,
      submittedCode: body.submitted_code,
      checkerSubject: body.checker_subject
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/verified-communications/reviews') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Impersonation review body must be a JSON object');
    const allowed = new Set(['request_id', 'check_id', 'suspicion_class', 'note', 'reviewer_subject']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Impersonation review field is not allowed');
    const result = await openImpersonationReview(env.DB, {
      requestId: body.request_id,
      checkId: body.check_id,
      suspicionClass: body.suspicion_class,
      note: body.note,
      reviewerSubject: body.reviewer_subject
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/parish-accessibility/facts') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Accessibility fact body must be a JSON object');
    const allowed = new Set([
      'request_id', 'parish_public_id', 'feature_category', 'fact_summary', 'limitations_note', 'verified_on_date'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Accessibility fact field is not allowed');
    const result = await publishAccessibilityFact(env.DB, {
      requestId: body.request_id,
      parishPublicId: body.parish_public_id,
      featureCategory: body.feature_category,
      factSummary: body.fact_summary,
      limitationsNote: body.limitations_note,
      verifiedOnDate: body.verified_on_date
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  const parishAccessibilityFactsGet = url.pathname.match(/^\/api\/admin\/parish-accessibility\/parishes\/([^/]+)\/facts$/);
  if (request.method === 'GET' && parishAccessibilityFactsGet) {
    if ([...url.searchParams.keys()].length) throw new HttpError(404, 'Not found');
    let parishPublicId;
    try { parishPublicId = decodeURIComponent(parishAccessibilityFactsGet[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(parishPublicId)) throw new HttpError(404, 'Not found');
    return json(await listAccessibilityFactsForParish(env.DB, parishPublicId));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/parish-accessibility/media') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Accessible media body must be a JSON object');
    const allowed = new Set([
      'request_id', 'media_public_id', 'title', 'language_tag', 'caption_status', 'transcript_status', 'media_ref'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Accessible media field is not allowed');
    const result = await publishAccessibleMedia(env.DB, {
      requestId: body.request_id,
      mediaPublicId: body.media_public_id,
      title: body.title,
      languageTag: body.language_tag,
      captionStatus: body.caption_status,
      transcriptStatus: body.transcript_status,
      mediaRef: body.media_ref
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  const parishAccessibilityMediaGet = url.pathname.match(/^\/api\/admin\/parish-accessibility\/media\/([^/]+)$/);
  if (request.method === 'GET' && parishAccessibilityMediaGet) {
    if ([...url.searchParams.keys()].length) throw new HttpError(404, 'Not found');
    let mediaPublicId;
    try { mediaPublicId = decodeURIComponent(parishAccessibilityMediaGet[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(mediaPublicId)) throw new HttpError(404, 'Not found');
    return json(await getAccessibleMedia(env.DB, mediaPublicId));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/parish-accessibility/accommodation-requests') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Accommodation request body must be a JSON object');
    const allowed = new Set([
      'request_id', 'parish_public_id', 'requester_subject', 'need_summary', 'preferred_contact', 'consent_version'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Accommodation request field is not allowed');
    const result = await submitParishAccommodationRequest(env.DB, {
      requestId: body.request_id,
      parishPublicId: body.parish_public_id,
      requesterSubject: body.requester_subject,
      needSummary: body.need_summary,
      preferredContact: body.preferred_contact,
      consentVersion: body.consent_version
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/safeguarding/reports') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Safeguarding report body must be a JSON object');
    const allowed = new Set([
      'request_id', 'jurisdiction_code', 'concern_category', 'immediate_danger_indicated', 'anonymous',
      'concern_summary', 'safe_contact', 'consent_version', 'reporter_subject'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Safeguarding report field is not allowed');
    const result = await submitSafeguardingReport(env.DB, {
      requestId: body.request_id,
      jurisdictionCode: body.jurisdiction_code,
      concernCategory: body.concern_category,
      immediateDangerIndicated: body.immediate_danger_indicated,
      anonymous: body.anonymous,
      concernSummary: body.concern_summary,
      safeContact: body.safe_contact,
      consentVersion: body.consent_version,
      reporterSubject: body.reporter_subject
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/safeguarding/resources') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Safeguarding resource body must be a JSON object');
    const allowed = new Set([
      'request_id', 'public_slug', 'title', 'audience', 'jurisdiction_code', 'summary', 'resource_url'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Safeguarding resource field is not allowed');
    const result = await publishSafeguardingResource(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      audience: body.audience,
      jurisdictionCode: body.jurisdiction_code,
      summary: body.summary,
      resourceUrl: body.resource_url
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/safeguarding/resources') {
    if ([...url.searchParams.keys()].some((key) => key !== 'jurisdiction_code')) throw new HttpError(404, 'Not found');
    return json(await listSafeguardingResources(env.DB, {
      jurisdictionCode: url.searchParams.get('jurisdiction_code') || undefined
    }));
  }
  const safeguardingReferralPost = url.pathname.match(/^\/api\/admin\/safeguarding\/reports\/([^/]+)\/referrals$/);
  if (request.method === 'POST' && safeguardingReferralPost) {
    if (url.search) throw new HttpError(404, 'Not found');
    let reportId;
    try { reportId = decodeURIComponent(safeguardingReferralPost[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(reportId)) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Safeguarding referral body must be a JSON object');
    const allowed = new Set(['request_id', 'partner_label', 'referral_note', 'referred_by_subject']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Safeguarding referral field is not allowed');
    const result = await recordSafeguardingReferral(env.DB, {
      requestId: body.request_id,
      reportId,
      partnerLabel: body.partner_label,
      referralNote: body.referral_note,
      referredBySubject: body.referred_by_subject
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/sacramental-records/custodians') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Sacramental custodian body must be a JSON object');
    const allowed = new Set([
      'request_id', 'public_slug', 'display_name', 'diocese_label', 'region_code', 'register_coverage', 'contact_summary'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Sacramental custodian field is not allowed');
    const result = await publishSacramentalCustodian(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      displayName: body.display_name,
      dioceseLabel: body.diocese_label,
      regionCode: body.region_code,
      registerCoverage: body.register_coverage,
      contactSummary: body.contact_summary
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/sacramental-records/custodians') {
    const allowed = new Set(['region_code', 'register_coverage']);
    if ([...url.searchParams.keys()].some((key) => !allowed.has(key))) throw new HttpError(404, 'Not found');
    return json(await locateSacramentalCustodians(env.DB, {
      regionCode: url.searchParams.get('region_code') || undefined,
      registerCoverage: url.searchParams.get('register_coverage') || undefined
    }));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/sacramental-records/requests') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Sacramental request body must be a JSON object');
    const allowed = new Set([
      'request_id', 'requester_subject', 'custodian_id', 'certificate_type', 'subject_given_name',
      'subject_family_name', 'event_year', 'purpose_summary', 'authority_basis', 'consent_version'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Sacramental request field is not allowed');
    const result = await submitSacramentalRecordRequest(env.DB, {
      requestId: body.request_id,
      requesterSubject: body.requester_subject,
      custodianId: body.custodian_id,
      certificateType: body.certificate_type,
      subjectGivenName: body.subject_given_name,
      subjectFamilyName: body.subject_family_name,
      eventYear: body.event_year,
      purposeSummary: body.purpose_summary,
      authorityBasis: body.authority_basis,
      consentVersion: body.consent_version
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  const sacramentalRequestGet = url.pathname.match(/^\/api\/admin\/sacramental-records\/requests\/([^/]+)$/);
  if (request.method === 'GET' && sacramentalRequestGet) {
    if ([...url.searchParams.keys()].length) throw new HttpError(404, 'Not found');
    let recordRequestId;
    try { recordRequestId = decodeURIComponent(sacramentalRequestGet[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(recordRequestId)) throw new HttpError(404, 'Not found');
    return json(await getSacramentalRecordRequest(env.DB, recordRequestId, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    }));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic-charities') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Catholic charity body must be a JSON object');
    const allowed = new Set([
      'request_id', 'public_slug', 'display_name', 'mission_summary', 'focus_area', 'region_code'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Catholic charity field is not allowed');
    const result = await publishCatholicCharity(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      displayName: body.display_name,
      missionSummary: body.mission_summary,
      focusArea: body.focus_area,
      regionCode: body.region_code
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/catholic-charities') {
    const allowed = new Set(['focus_area', 'region_code']);
    if ([...url.searchParams.keys()].some((key) => !allowed.has(key))) throw new HttpError(404, 'Not found');
    return json(await listCatholicCharities(env.DB, {
      focusArea: url.searchParams.get('focus_area') || undefined,
      regionCode: url.searchParams.get('region_code') || undefined
    }));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic-charities/programs') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Charity program body must be a JSON object');
    const allowed = new Set(['request_id', 'charity_id', 'public_slug', 'title', 'program_kind', 'summary']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Charity program field is not allowed');
    const result = await publishCharityProgram(env.DB, {
      requestId: body.request_id,
      charityId: body.charity_id,
      publicSlug: body.public_slug,
      title: body.title,
      programKind: body.program_kind,
      summary: body.summary
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/catholic-charities/programs') {
    if ([...url.searchParams.keys()].some((key) => key !== 'program_kind')) throw new HttpError(404, 'Not found');
    return json(await listCharityPrograms(env.DB, {
      programKind: url.searchParams.get('program_kind') || undefined
    }));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic-charities/compare') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Charity compare body must be a JSON object');
    const allowed = new Set(['request_id', 'charity_ids', 'requester_subject']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Charity compare field is not allowed');
    const result = await compareCatholicCharities(env.DB, {
      requestId: body.request_id,
      charityIds: body.charity_ids,
      requesterSubject: body.requester_subject
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic-charities/assistance-inquiries') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Charity inquiry body must be a JSON object');
    const allowed = new Set([
      'request_id', 'requester_subject', 'charity_id', 'program_id', 'need_summary', 'preferred_contact'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Charity inquiry field is not allowed');
    const result = await submitCharityAssistanceInquiry(env.DB, {
      requestId: body.request_id,
      requesterSubject: body.requester_subject,
      charityId: body.charity_id,
      programId: body.program_id,
      needSummary: body.need_summary,
      preferredContact: body.preferred_contact
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/cyber-coach/learning-modules') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Cyber learning module body must be a JSON object');
    const allowed = new Set(['request_id', 'public_slug', 'title', 'summary', 'topic']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Cyber learning module field is not allowed');
    const result = await publishCyberLearningModule(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      summary: body.summary,
      topic: body.topic
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/cyber-coach/learning-modules') {
    if ([...url.searchParams.keys()].length) throw new HttpError(404, 'Not found');
    return json(await listCyberLearningModules(env.DB));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/cyber-coach/guidance') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Cyber guidance body must be a JSON object');
    const allowed = new Set(['request_id', 'public_slug', 'title', 'risk_level', 'guidance_body']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Cyber guidance field is not allowed');
    const result = await publishCyberGuidance(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      riskLevel: body.risk_level,
      guidanceBody: body.guidance_body
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/cyber-coach/checks') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Cyber check body must be a JSON object');
    const allowed = new Set(['request_id', 'requester_subject', 'channel', 'redacted_excerpt']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Cyber check field is not allowed');
    const result = await submitCyberCheck(env.DB, {
      requestId: body.request_id,
      requesterSubject: body.requester_subject,
      channel: body.channel,
      redactedExcerpt: body.redacted_excerpt
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  const cyberCheckGet = url.pathname.match(/^\/api\/admin\/cyber-coach\/checks\/([^/]+)$/);
  if (request.method === 'GET' && cyberCheckGet) {
    if ([...url.searchParams.keys()].length) throw new HttpError(404, 'Not found');
    let checkId;
    try { checkId = decodeURIComponent(cyberCheckGet[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(checkId)) throw new HttpError(404, 'Not found');
    return json(await getCyberCheck(env.DB, checkId, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    }));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/support-toolkit/resources') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Support toolkit resource body must be a JSON object');
    const allowed = new Set(['request_id', 'public_slug', 'title', 'summary', 'resource_kind', 'discreet_mode']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Support toolkit resource field is not allowed');
    const result = await publishPctResource(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      summary: body.summary,
      resourceKind: body.resource_kind,
      discreetMode: body.discreet_mode
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/support-toolkit/resources') {
    if ([...url.searchParams.keys()].some((key) => key !== 'discreet_only')) throw new HttpError(404, 'Not found');
    return json(await listPctResources(env.DB, {
      discreetOnly: url.searchParams.get('discreet_only') === '1'
    }));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/support-toolkit/communication-guides') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Communication guide body must be a JSON object');
    const allowed = new Set(['request_id', 'public_slug', 'title', 'summary', 'guide_body']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Communication guide field is not allowed');
    const result = await publishPctCommunicationGuide(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      summary: body.summary,
      guideBody: body.guide_body
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/support-toolkit/communication-guides') {
    if ([...url.searchParams.keys()].length) throw new HttpError(404, 'Not found');
    return json(await listPctCommunicationGuides(env.DB));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/support-toolkit/support-requests') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Support request body must be a JSON object');
    const allowed = new Set([
      'request_id', 'anonymous', 'requester_subject', 'region_code', 'need_summary', 'preferred_contact'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Support request field is not allowed');
    const result = await submitPctSupportRequest(env.DB, {
      requestId: body.request_id,
      anonymous: body.anonymous,
      requesterSubject: body.requester_subject,
      regionCode: body.region_code,
      needSummary: body.need_summary,
      preferredContact: body.preferred_contact
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/volunteer/applications') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Volunteer application body must be a JSON object');
    const allowed = new Set(['request_id', 'applicant_subject', 'parish_label', 'role_interest']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Volunteer application field is not allowed');
    const result = await registerVolunteer(env.DB, {
      requestId: body.request_id,
      applicantSubject: body.applicant_subject,
      parishLabel: body.parish_label,
      roleInterest: body.role_interest
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/volunteer/training-modules') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Volunteer training body must be a JSON object');
    const allowed = new Set(['request_id', 'public_slug', 'title', 'required', 'renew_every_days']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Volunteer training field is not allowed');
    const result = await publishVolunteerTraining(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      required: body.required,
      renewEveryDays: body.renew_every_days
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  const volunteerTrainingComplete = url.pathname.match(/^\/api\/admin\/volunteer\/training\/([^/]+)\/progress$/);
  if (request.method === 'POST' && volunteerTrainingComplete) {
    if (url.search) throw new HttpError(404, 'Not found');
    let trainingModuleId;
    try { trainingModuleId = decodeURIComponent(volunteerTrainingComplete[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(trainingModuleId)) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Volunteer training progress body must be a JSON object');
    const allowed = new Set(['request_id', 'applicant_subject']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Volunteer training progress field is not allowed');
    const result = await completeVolunteerTraining(env.DB, {
      requestId: body.request_id,
      trainingModuleId,
      applicantSubject: body.applicant_subject
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/volunteer/renewal-notifications') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Volunteer renewal notification body must be a JSON object');
    const allowed = new Set(['request_id', 'applicant_subject', 'training_module_id', 'channel']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Volunteer renewal notification field is not allowed');
    const result = await queueVolunteerRenewalNotification(env.DB, {
      requestId: body.request_id,
      applicantSubject: body.applicant_subject,
      trainingModuleId: body.training_module_id,
      channel: body.channel
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic-tools/fact-checker/claims') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Fact claim body must be a JSON object');
    const allowed = new Set(['request_id', 'submitter_subject', 'claim_text', 'context_note']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Fact claim field is not allowed');
    const result = await submitFactClaim(env.DB, {
      requestId: body.request_id,
      submitterSubject: body.submitter_subject,
      claimText: body.claim_text,
      contextNote: body.context_note
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic-tools/fact-checker/authority-sources') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Authority source body must be a JSON object');
    const allowed = new Set([
      'request_id', 'public_slug', 'title', 'edition_label', 'locator', 'provenance_summary'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Authority source field is not allowed');
    const result = await publishAuthoritySource(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      editionLabel: body.edition_label,
      locator: body.locator,
      provenanceSummary: body.provenance_summary
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/catholic-tools/fact-checker/authority-sources') {
    if ([...url.searchParams.keys()].some((key) => key !== 'q')) throw new HttpError(404, 'Not found');
    return json(await listAuthoritySources(env.DB, url.searchParams.get('q') || ''));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic-tools/fact-checker/reviews') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Fact review body must be a JSON object');
    const allowed = new Set([
      'request_id', 'claim_id', 'reviewer_subject', 'evidence_stance', 'authority_source_id',
      'decision_summary', 'uncertainty_note'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Fact review field is not allowed');
    const result = await recordFactReview(env.DB, {
      requestId: body.request_id,
      claimId: body.claim_id,
      reviewerSubject: body.reviewer_subject,
      evidenceStance: body.evidence_stance,
      authoritySourceId: body.authority_source_id,
      decisionSummary: body.decision_summary,
      uncertaintyNote: body.uncertainty_note
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic-tools/ethics/projects') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Ethics project body must be a JSON object');
    const allowed = new Set(['request_id', 'owner_subject', 'title', 'question_summary', 'boundary_note']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Ethics project field is not allowed');
    const result = await createEthicsProject(env.DB, {
      requestId: body.request_id,
      ownerSubject: body.owner_subject,
      title: body.title,
      questionSummary: body.question_summary,
      boundaryNote: body.boundary_note
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic-tools/ethics/documents') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Magisterial document body must be a JSON object');
    const allowed = new Set([
      'request_id', 'public_slug', 'title', 'authority_level', 'edition_label', 'locator'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Magisterial document field is not allowed');
    const result = await publishMagisterialDocument(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      authorityLevel: body.authority_level,
      editionLabel: body.edition_label,
      locator: body.locator
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/catholic-tools/ethics/documents') {
    if ([...url.searchParams.keys()].some((key) => key !== 'q')) throw new HttpError(404, 'Not found');
    return json(await listMagisterialDocuments(env.DB, url.searchParams.get('q') || ''));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic-tools/ethics/comparisons') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Ethics comparison body must be a JSON object');
    const allowed = new Set([
      'request_id', 'project_id', 'created_by_subject', 'document_ids', 'comparison_summary', 'unresolved_conflict'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Ethics comparison field is not allowed');
    const result = await compareEthicsTeachings(env.DB, {
      requestId: body.request_id,
      projectId: body.project_id,
      createdBySubject: body.created_by_subject,
      documentIds: body.document_ids,
      comparisonSummary: body.comparison_summary,
      unresolvedConflict: body.unresolved_conflict
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/sacraments/offerings') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Sacrament offering body must be a JSON object');
    const allowed = new Set([
      'request_id', 'parish_id', 'public_slug', 'sacrament_type', 'title',
      'preparation_version', 'preparation_summary', 'capacity_per_slot'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Sacrament offering field is not allowed');
    const result = await publishSacramentOffering(env.DB, {
      requestId: body.request_id,
      parishId: body.parish_id,
      publicSlug: body.public_slug,
      sacramentType: body.sacrament_type,
      title: body.title,
      preparationVersion: body.preparation_version,
      preparationSummary: body.preparation_summary,
      capacityPerSlot: body.capacity_per_slot
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/sacraments/requests') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Sacramental request body must be a JSON object');
    const allowed = new Set([
      'request_id', 'offering_id', 'requester_subject', 'candidate_given_name',
      'candidate_family_name', 'preference_window', 'authority_basis'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Sacramental request field is not allowed');
    const result = await submitSacramentalAppointmentRequest(env.DB, {
      requestId: body.request_id,
      offeringId: body.offering_id,
      requesterSubject: body.requester_subject,
      candidateGivenName: body.candidate_given_name,
      candidateFamilyName: body.candidate_family_name,
      preferenceWindow: body.preference_window,
      authorityBasis: body.authority_basis
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/sacraments/preparation') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Preparation body must be a JSON object');
    const allowed = new Set(['request_id', 'appointment_request_id', 'item_code', 'status']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Preparation field is not allowed');
    const result = await recordPreparationItem(env.DB, {
      requestId: body.request_id,
      appointmentRequestId: body.appointment_request_id,
      itemCode: body.item_code,
      status: body.status
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/sacraments/offers') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Sacramental offer body must be a JSON object');
    const allowed = new Set(['request_id', 'appointment_request_id', 'slot_start_at', 'expires_at']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Sacramental offer field is not allowed');
    const result = await offerSacramentalSlot(env.DB, {
      requestId: body.request_id,
      appointmentRequestId: body.appointment_request_id,
      slotStartAt: body.slot_start_at,
      expiresAt: body.expires_at
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/sacraments/accept') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Sacramental accept body must be a JSON object');
    const allowed = new Set(['request_id', 'offer_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Sacramental accept field is not allowed');
    const result = await acceptSacramentalOffer(env.DB, {
      requestId: body.request_id,
      offerId: body.offer_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/tribunal/cases') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Tribunal case body must be a JSON object');
    const allowed = new Set(['request_id', 'tribunal_id', 'public_ref', 'case_type', 'disclosure_label']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Tribunal case field is not allowed');
    const result = await openTribunalCase(env.DB, {
      requestId: body.request_id,
      tribunalId: body.tribunal_id,
      publicRef: body.public_ref,
      caseType: body.case_type,
      disclosureLabel: body.disclosure_label
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/tribunal/grants') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Tribunal grant body must be a JSON object');
    const allowed = new Set(['request_id', 'case_id', 'subject', 'role']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Tribunal grant field is not allowed');
    const result = await grantTribunalCaseAccess(env.DB, {
      requestId: body.request_id,
      caseId: body.case_id,
      subject: body.subject,
      role: body.role
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/tribunal/documents') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Tribunal document body must be a JSON object');
    const allowed = new Set([
      'request_id', 'case_id', 'uploaded_by_subject', 'document_type', 'file_name',
      'content_checksum', 'version_label'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Tribunal document field is not allowed');
    const result = await submitTribunalDocument(env.DB, {
      requestId: body.request_id,
      caseId: body.case_id,
      uploadedBySubject: body.uploaded_by_subject,
      documentType: body.document_type,
      fileName: body.file_name,
      contentChecksum: body.content_checksum,
      versionLabel: body.version_label
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  {
    const caseMatch = url.pathname.match(/^\/api\/admin\/catholic\/tribunal\/cases\/([A-Za-z0-9][A-Za-z0-9._:-]{7,79})$/);
    if (request.method === 'GET' && caseMatch) {
      if (url.search) throw new HttpError(404, 'Not found');
      return json(await getTribunalCaseStatus(env.DB, caseMatch[1], {
        subject: identity.subject,
        ownerSubject: env.SARAH_AUTH_SUB
      }));
    }
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/tribunal/status') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Tribunal status body must be a JSON object');
    const allowed = new Set(['request_id', 'case_id', 'procedural_status', 'disclosure_label']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Tribunal status field is not allowed');
    const result = await recordTribunalStatus(env.DB, {
      requestId: body.request_id,
      caseId: body.case_id,
      proceduralStatus: body.procedural_status,
      disclosureLabel: body.disclosure_label
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/translation/sources') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Translation source body must be a JSON object');
    const allowed = new Set([
      'request_id', 'public_slug', 'title', 'source_language', 'rights_status', 'content_checksum'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Translation source field is not allowed');
    const result = await registerTranslationSource(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      sourceLanguage: body.source_language,
      rightsStatus: body.rights_status,
      contentChecksum: body.content_checksum
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/translation/projects') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 16 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Translation project body must be a JSON object');
    const allowed = new Set([
      'request_id', 'source_document_id', 'owner_subject', 'target_language', 'title',
      'expected_source_checksum', 'machine_draft', 'segments'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Translation project field is not allowed');
    const result = await openTranslationProject(env.DB, {
      requestId: body.request_id,
      sourceDocumentId: body.source_document_id,
      ownerSubject: body.owner_subject,
      targetLanguage: body.target_language,
      title: body.title,
      expectedSourceChecksum: body.expected_source_checksum,
      machineDraft: body.machine_draft,
      segments: Array.isArray(body.segments)
        ? body.segments.map((segment) => ({
          sourceText: segment?.source_text,
          targetText: segment?.target_text
        }))
        : body.segments
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/translation/terminology') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Terminology body must be a JSON object');
    const allowed = new Set([
      'request_id', 'source_term', 'target_term', 'termbase_version', 'context_note', 'risk_level', 'resolved'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Terminology field is not allowed');
    const result = await compareTranslationTerminology(env.DB, {
      requestId: body.request_id,
      sourceTerm: body.source_term,
      targetTerm: body.target_term,
      termbaseVersion: body.termbase_version,
      contextNote: body.context_note,
      riskLevel: body.risk_level,
      resolved: body.resolved
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/translation/issues') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Translation issue body must be a JSON object');
    const allowed = new Set(['request_id', 'project_id', 'segment_id', 'issue_type', 'summary', 'risk_level']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Translation issue field is not allowed');
    const result = await flagTranslationIssue(env.DB, {
      requestId: body.request_id,
      projectId: body.project_id,
      segmentId: body.segment_id,
      issueType: body.issue_type,
      summary: body.summary,
      riskLevel: body.risk_level
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/translation/issues/resolve') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Translation resolve body must be a JSON object');
    const allowed = new Set(['request_id', 'issue_id', 'approve_project']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Translation resolve field is not allowed');
    const result = await resolveTranslationIssue(env.DB, {
      requestId: body.request_id,
      issueId: body.issue_id,
      approveProject: body.approve_project
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic-tools/healthcare-ethics/projects') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Healthcare ethics project body must be a JSON object');
    const allowed = new Set(['request_id', 'owner_subject', 'title', 'question_summary', 'boundary_note']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Healthcare ethics project field is not allowed');
    const result = await createHealthEthicsProject(env.DB, {
      requestId: body.request_id,
      ownerSubject: body.owner_subject,
      title: body.title,
      questionSummary: body.question_summary,
      boundaryNote: body.boundary_note
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic-tools/healthcare-ethics/directives') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Healthcare directive body must be a JSON object');
    const allowed = new Set([
      'request_id', 'public_slug', 'title', 'issuer_label', 'jurisdiction_code',
      'edition_label', 'effective_from', 'effective_to', 'content_checksum'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Healthcare directive field is not allowed');
    const result = await publishHealthcareDirective(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      issuerLabel: body.issuer_label,
      jurisdictionCode: body.jurisdiction_code,
      editionLabel: body.edition_label,
      effectiveFrom: body.effective_from,
      effectiveTo: body.effective_to,
      contentChecksum: body.content_checksum
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/catholic-tools/healthcare-ethics/directives') {
    if ([...url.searchParams.keys()].some((key) => key !== 'jurisdiction_code' && key !== 'as_of')) {
      throw new HttpError(404, 'Not found');
    }
    return json(await listHealthcareDirectives(env.DB, {
      jurisdictionCode: url.searchParams.get('jurisdiction_code') || '',
      asOf: url.searchParams.get('as_of') || undefined
    }));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic-tools/healthcare-ethics/findings') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Healthcare ethics finding body must be a JSON object');
    const allowed = new Set([
      'request_id', 'project_id', 'directive_id', 'teaching_citation',
      'finding_summary', 'uncertainty_note', 'unresolved_review'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Healthcare ethics finding field is not allowed');
    const result = await recordHealthEthicsFinding(env.DB, {
      requestId: body.request_id,
      projectId: body.project_id,
      directiveId: body.directive_id,
      teachingCitation: body.teaching_citation,
      findingSummary: body.finding_summary,
      uncertaintyNote: body.uncertainty_note,
      unresolvedReview: body.unresolved_review
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/learn/topics') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Formation topic body must be a JSON object');
    const allowed = new Set([
      'request_id', 'public_slug', 'title', 'summary', 'sources_summary', 'accessibility_formats'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Formation topic field is not allowed');
    const result = await publishFormationTopic(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      summary: body.summary,
      sourcesSummary: body.sources_summary,
      accessibilityFormats: body.accessibility_formats
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/catholic/learn/topics') {
    if (url.search) throw new HttpError(404, 'Not found');
    return json(await listFormationTopics(env.DB));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/ocia/programs') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'OCIA program body must be a JSON object');
    const allowed = new Set([
      'request_id', 'public_slug', 'parish_label', 'region_code', 'schedule_summary',
      'accessibility_summary', 'contact_summary', 'verified_at'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'OCIA program field is not allowed');
    const result = await publishOciaProgram(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      parishLabel: body.parish_label,
      regionCode: body.region_code,
      scheduleSummary: body.schedule_summary,
      accessibilitySummary: body.accessibility_summary,
      contactSummary: body.contact_summary,
      verifiedAt: body.verified_at
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/catholic/ocia/programs') {
    if ([...url.searchParams.keys()].some((key) => key !== 'region_code')) throw new HttpError(404, 'Not found');
    return json(await listOciaPrograms(env.DB, {regionCode: url.searchParams.get('region_code') || ''}));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/formation-plans') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Formation plan body must be a JSON object');
    const allowed = new Set([
      'request_id', 'owner_subject', 'title', 'language_preference', 'accessibility_needs', 'interests'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Formation plan field is not allowed');
    const result = await createFormationPlan(env.DB, {
      requestId: body.request_id,
      ownerSubject: body.owner_subject,
      title: body.title,
      languagePreference: body.language_preference,
      accessibilityNeeds: body.accessibility_needs,
      interests: body.interests
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/formation-plans/clear') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Formation plan clear body must be a JSON object');
    const allowed = new Set(['request_id', 'plan_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Formation plan clear field is not allowed');
    const result = await clearFormationPlan(env.DB, {
      requestId: body.request_id,
      planId: body.plan_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/ocia/inquiries') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'OCIA inquiry body must be a JSON object');
    const allowed = new Set([
      'request_id', 'program_id', 'plan_id', 'requester_subject', 'consent', 'consent_version', 'message_summary'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'OCIA inquiry field is not allowed');
    const result = await submitOciaInquiry(env.DB, {
      requestId: body.request_id,
      programId: body.program_id,
      planId: body.plan_id,
      requesterSubject: body.requester_subject,
      consent: body.consent,
      consentVersion: body.consent_version,
      messageSummary: body.message_summary
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/assistance/requests') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Assistance triage request body must be a JSON object');
    const allowed = new Set([
      'request_id', 'parish_id', 'requester_subject', 'need_summary', 'safe_contact_preference', 'risk_screen'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Assistance triage request field is not allowed');
    const result = await submitAssistanceTriageRequest(env.DB, {
      requestId: body.request_id,
      parishId: body.parish_id,
      requesterSubject: body.requester_subject,
      needSummary: body.need_summary,
      safeContactPreference: body.safe_contact_preference,
      riskScreen: body.risk_screen
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/assistance/ministries') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Ministry profile body must be a JSON object');
    const allowed = new Set([
      'request_id', 'public_slug', 'parish_id', 'display_name', 'service_area', 'capacity_note', 'verified_at'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Ministry profile field is not allowed');
    const result = await publishMinistryProfile(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      parishId: body.parish_id,
      displayName: body.display_name,
      serviceArea: body.service_area,
      capacityNote: body.capacity_note,
      verifiedAt: body.verified_at
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/assistance/triage') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Triage decision body must be a JSON object');
    const allowed = new Set(['request_id', 'triage_request_id', 'ministry_id', 'rationale', 'autonomous']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Triage decision field is not allowed');
    const result = await recordTriageDecision(env.DB, {
      requestId: body.request_id,
      triageRequestId: body.triage_request_id,
      ministryId: body.ministry_id,
      rationale: body.rationale,
      autonomous: body.autonomous
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/assistance/referrals') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Assistance referral body must be a JSON object');
    const allowed = new Set([
      'request_id', 'triage_request_id', 'ministry_id', 'consent_version', 'shared_fields'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Assistance referral field is not allowed');
    const result = await createAssistanceReferral(env.DB, {
      requestId: body.request_id,
      triageRequestId: body.triage_request_id,
      ministryId: body.ministry_id,
      consentVersion: body.consent_version,
      sharedFields: body.shared_fields
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/assistance/referrals/decide') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Assistance referral decision body must be a JSON object');
    const allowed = new Set(['request_id', 'referral_id', 'decision']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Assistance referral decision field is not allowed');
    const result = await decideAssistanceReferral(env.DB, {
      requestId: body.request_id,
      referralId: body.referral_id,
      decision: body.decision
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/accessibility/profiles') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Accessibility profile body must be a JSON object');
    const allowed = new Set([
      'request_id', 'owner_subject', 'preferences_summary', 'barriers_summary', 'consent', 'consent_version'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Accessibility profile field is not allowed');
    const result = await createAccessibilityProfile(env.DB, {
      requestId: body.request_id,
      ownerSubject: body.owner_subject,
      preferencesSummary: body.preferences_summary,
      barriersSummary: body.barriers_summary,
      consent: body.consent,
      consentVersion: body.consent_version
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/accessibility/requests') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Accommodation request body must be a JSON object');
    const allowed = new Set([
      'request_id', 'profile_id', 'owner_subject', 'org_id', 'request_summary'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Accommodation request field is not allowed');
    const result = await submitDisabilityAccommodationRequest(env.DB, {
      requestId: body.request_id,
      profileId: body.profile_id,
      ownerSubject: body.owner_subject,
      orgId: body.org_id,
      requestSummary: body.request_summary
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/accessibility/plans') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Accommodation plan body must be a JSON object');
    const allowed = new Set([
      'request_id', 'accommodation_request_id', 'decision', 'reason_summary',
      'delivery_owner_subject', 'timeline_summary', 'autonomous'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Accommodation plan field is not allowed');
    const result = await recordAccommodationPlan(env.DB, {
      requestId: body.request_id,
      accommodationRequestId: body.accommodation_request_id,
      decision: body.decision,
      reasonSummary: body.reason_summary,
      deliveryOwnerSubject: body.delivery_owner_subject,
      timelineSummary: body.timeline_summary,
      autonomous: body.autonomous
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/accessibility/appeals') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Accommodation appeal body must be a JSON object');
    const allowed = new Set(['request_id', 'accommodation_request_id', 'reason_summary']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Accommodation appeal field is not allowed');
    const result = await appealAccommodationDecision(env.DB, {
      requestId: body.request_id,
      accommodationRequestId: body.accommodation_request_id,
      reasonSummary: body.reason_summary
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/accessibility/resources') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Adapted resource body must be a JSON object');
    const allowed = new Set([
      'request_id', 'public_slug', 'title', 'topic_label', 'format_label',
      'accessibility_metadata', 'version_label', 'rights_status'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Adapted resource field is not allowed');
    const result = await publishAdaptedResource(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      topicLabel: body.topic_label,
      formatLabel: body.format_label,
      accessibilityMetadata: body.accessibility_metadata,
      versionLabel: body.version_label,
      rightsStatus: body.rights_status
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/catholic/accessibility/resources') {
    if ([...url.searchParams.keys()].some((key) => key !== 'format_label')) throw new HttpError(404, 'Not found');
    return json(await listAdaptedResources(env.DB, {formatLabel: url.searchParams.get('format_label') || ''}));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/finance-integrity/batches') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 32 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Financial batch body must be a JSON object');
    const allowed = new Set(['request_id', 'org_id', 'period_label', 'source_checksum', 'transactions']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Financial batch field is not allowed');
    const result = await importFinancialBatch(env.DB, {
      requestId: body.request_id,
      orgId: body.org_id,
      periodLabel: body.period_label,
      sourceChecksum: body.source_checksum,
      transactions: Array.isArray(body.transactions)
        ? body.transactions.map((row) => ({
          direction: row?.direction,
          amountCents: row?.amount_cents,
          memo: row?.memo,
          fundId: row?.fund_id
        }))
        : body.transactions
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/finance-integrity/reports') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Financial report body must be a JSON object');
    const allowed = new Set(['request_id', 'batch_id', 'expected_inflow_cents', 'expected_outflow_cents']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Financial report field is not allowed');
    const result = await createFinancialReport(env.DB, {
      requestId: body.request_id,
      batchId: body.batch_id,
      expectedInflowCents: body.expected_inflow_cents,
      expectedOutflowCents: body.expected_outflow_cents
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/finance-integrity/anomalies') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Financial anomaly body must be a JSON object');
    const allowed = new Set(['request_id', 'transaction_id', 'rule_version', 'rationale']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Financial anomaly field is not allowed');
    const result = await flagFinancialAnomaly(env.DB, {
      requestId: body.request_id,
      transactionId: body.transaction_id,
      ruleVersion: body.rule_version,
      rationale: body.rationale
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/finance-integrity/anomalies/resolve') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Financial anomaly resolve body must be a JSON object');
    const allowed = new Set(['request_id', 'anomaly_id', 'decision', 'explanation']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Financial anomaly resolve field is not allowed');
    const result = await resolveFinancialAnomaly(env.DB, {
      requestId: body.request_id,
      anomalyId: body.anomaly_id,
      decision: body.decision,
      explanation: body.explanation
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/finance-integrity/funds') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Designated fund body must be a JSON object');
    const allowed = new Set([
      'request_id', 'org_id', 'public_slug', 'title', 'restriction_version', 'restriction_summary'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Designated fund field is not allowed');
    const result = await registerDesignatedFund(env.DB, {
      requestId: body.request_id,
      orgId: body.org_id,
      publicSlug: body.public_slug,
      title: body.title,
      restrictionVersion: body.restriction_version,
      restrictionSummary: body.restriction_summary
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  {
    const fundMatch = url.pathname.match(/^\/api\/admin\/catholic\/finance-integrity\/funds\/([A-Za-z0-9][A-Za-z0-9._:-]{7,79})$/);
    if (request.method === 'GET' && fundMatch) {
      if (url.search) throw new HttpError(404, 'Not found');
      return json(await getDesignatedFundActivity(env.DB, fundMatch[1], {
        subject: identity.subject,
        ownerSubject: env.SARAH_AUTH_SUB
      }));
    }
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic-tools/ecumenical-research/projects') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Ecumenical project body must be a JSON object');
    const allowed = new Set(['request_id', 'owner_subject', 'title', 'topic_summary', 'traditions']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Ecumenical project field is not allowed');
    const result = await openEcumenicalProject(env.DB, {
      requestId: body.request_id,
      ownerSubject: body.owner_subject,
      title: body.title,
      topicSummary: body.topic_summary,
      traditions: body.traditions
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic-tools/ecumenical-research/sources') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Ecumenical source body must be a JSON object');
    const allowed = new Set([
      'request_id', 'public_slug', 'tradition_label', 'title', 'issuer_label',
      'edition_label', 'locator', 'verified'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Ecumenical source field is not allowed');
    const result = await publishEcumenicalSource(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      traditionLabel: body.tradition_label,
      title: body.title,
      issuerLabel: body.issuer_label,
      editionLabel: body.edition_label,
      locator: body.locator,
      verified: body.verified
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/catholic-tools/ecumenical-research/sources') {
    if ([...url.searchParams.keys()].some((key) => key !== 'tradition_label' && key !== 'q')) {
      throw new HttpError(404, 'Not found');
    }
    return json(await listEcumenicalSources(env.DB, {
      traditionLabel: url.searchParams.get('tradition_label') || '',
      q: url.searchParams.get('q') || ''
    }));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic-tools/ecumenical-research/reviews') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Ecumenical review body must be a JSON object');
    const allowed = new Set([
      'request_id', 'project_id', 'reviewer_subject', 'tradition_scope', 'decision', 'rationale'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Ecumenical review field is not allowed');
    const result = await recordEcumenicalReview(env.DB, {
      requestId: body.request_id,
      projectId: body.project_id,
      reviewerSubject: body.reviewer_subject,
      traditionScope: body.tradition_scope,
      decision: body.decision,
      rationale: body.rationale
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/ai-literacy/courses') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'AI literacy course body must be a JSON object');
    const allowed = new Set([
      'request_id', 'public_slug', 'title', 'objectives_summary', 'sources_summary'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'AI literacy course field is not allowed');
    const result = await publishAiLiteracyCourse(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      objectivesSummary: body.objectives_summary,
      sourcesSummary: body.sources_summary
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/ai-literacy/lessons') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'AI literacy lesson body must be a JSON object');
    const allowed = new Set([
      'request_id', 'course_id', 'lesson_order', 'title', 'content_summary', 'ethical_limits_summary'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'AI literacy lesson field is not allowed');
    const result = await publishAiLiteracyLesson(env.DB, {
      requestId: body.request_id,
      courseId: body.course_id,
      lessonOrder: body.lesson_order,
      title: body.title,
      contentSummary: body.content_summary,
      ethicalLimitsSummary: body.ethical_limits_summary
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/ai-literacy/exercises') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'AI literacy exercise body must be a JSON object');
    const allowed = new Set([
      'request_id', 'lesson_id', 'title', 'scenario_summary'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'AI literacy exercise field is not allowed');
    const result = await publishAiLiteracyExercise(env.DB, {
      requestId: body.request_id,
      lessonId: body.lesson_id,
      title: body.title,
      scenarioSummary: body.scenario_summary
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/ai-literacy/attempts') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'AI literacy attempt body must be a JSON object');
    const allowed = new Set([
      'request_id', 'exercise_id', 'learner_subject', 'critique_summary',
      'uncertainty_note', 'recognized_fabricated_citation'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'AI literacy attempt field is not allowed');
    const result = await submitAiLiteracyAttempt(env.DB, {
      requestId: body.request_id,
      exerciseId: body.exercise_id,
      learnerSubject: body.learner_subject,
      critiqueSummary: body.critique_summary,
      uncertaintyNote: body.uncertainty_note,
      recognizedFabricatedCitation: body.recognized_fabricated_citation
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/institutes') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Religious institute body must be a JSON object');
    const allowed = new Set(['request_id', 'public_slug', 'name', 'community_label']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Religious institute field is not allowed');
    const result = await registerReligiousInstitute(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      name: body.name,
      communityLabel: body.community_label
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/institutes/collections') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Archive collection body must be a JSON object');
    const allowed = new Set(['request_id', 'institute_id', 'title', 'scope_note', 'access_class']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Archive collection field is not allowed');
    const result = await createArchiveCollection(env.DB, {
      requestId: body.request_id,
      instituteId: body.institute_id,
      title: body.title,
      scopeNote: body.scope_note,
      accessClass: body.access_class
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/institutes/records') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Archive record body must be a JSON object');
    const allowed = new Set([
      'request_id', 'institute_id', 'collection_id', 'public_identifier',
      'title', 'provenance_summary', 'access_class', 'approved'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Archive record field is not allowed');
    const result = await createArchiveRecord(env.DB, {
      requestId: body.request_id,
      instituteId: body.institute_id,
      collectionId: body.collection_id,
      publicIdentifier: body.public_identifier,
      title: body.title,
      provenanceSummary: body.provenance_summary,
      accessClass: body.access_class,
      approved: body.approved
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/catholic/institutes/knowledge/search') {
    if ([...url.searchParams.keys()].some((key) => key !== 'institute_id' && key !== 'q' && key !== 'authorized')) {
      throw new HttpError(404, 'Not found');
    }
    return json(await searchInstituteKnowledge(env.DB, {
      instituteId: url.searchParams.get('institute_id') || '',
      q: url.searchParams.get('q') || '',
      authorized: url.searchParams.get('authorized') === '1' && identity.subject === env.SARAH_AUTH_SUB
    }));
  }
  {
    const recordMatch = url.pathname.match(/^\/api\/admin\/catholic\/institutes\/records\/([A-Za-z0-9][A-Za-z0-9._:-]{7,79})$/);
    if (request.method === 'GET' && recordMatch) {
      if ([...url.searchParams.keys()].some((key) => key !== 'institute_id' && key !== 'authorized')) {
        throw new HttpError(404, 'Not found');
      }
      return json(await getArchiveRecord(env.DB, {
        instituteId: url.searchParams.get('institute_id') || '',
        recordId: recordMatch[1],
        authorized: url.searchParams.get('authorized') === '1' && identity.subject === env.SARAH_AUTH_SUB
      }));
    }
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/institutes/contributions') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Knowledge contribution body must be a JSON object');
    const allowed = new Set([
      'request_id', 'institute_id', 'contributor_subject', 'title', 'summary', 'consent_version', 'self_publish'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Knowledge contribution field is not allowed');
    const result = await submitKnowledgeContribution(env.DB, {
      requestId: body.request_id,
      instituteId: body.institute_id,
      contributorSubject: body.contributor_subject,
      title: body.title,
      summary: body.summary,
      consentVersion: body.consent_version,
      selfPublish: body.self_publish
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/institutes/preservation-events') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Preservation event body must be a JSON object');
    const allowed = new Set([
      'request_id', 'contribution_id', 'event_type', 'before_checksum', 'after_checksum'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Preservation event field is not allowed');
    const result = await recordPreservationEvent(env.DB, {
      requestId: body.request_id,
      contributionId: body.contribution_id,
      eventType: body.event_type,
      beforeChecksum: body.before_checksum,
      afterChecksum: body.after_checksum
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/crisis/reports') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Crisis report body must be a JSON object');
    const allowed = new Set([
      'request_id', 'organization_label', 'category', 'factual_summary', 'imminent_danger'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Crisis report field is not allowed');
    const result = await submitCrisisReport(env.DB, {
      requestId: body.request_id,
      organizationLabel: body.organization_label,
      category: body.category,
      factualSummary: body.factual_summary,
      imminentDanger: body.imminent_danger
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/crisis/incidents') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Crisis incident body must be a JSON object');
    const allowed = new Set([
      'request_id', 'report_id', 'mode', 'severity', 'commander_subject'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Crisis incident field is not allowed');
    const result = await declareCrisisIncident(env.DB, {
      requestId: body.request_id,
      reportId: body.report_id,
      mode: body.mode,
      severity: body.severity,
      commanderSubject: body.commander_subject
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/crisis/alerts') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Crisis alert body must be a JSON object');
    const allowed = new Set([
      'request_id', 'incident_id', 'message_summary', 'audience_summary',
      'approved', 'approved_by_subject', 'automation_send', 'force_real_audience'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Crisis alert field is not allowed');
    const result = await queueAuthorizedCrisisAlert(env.DB, {
      requestId: body.request_id,
      incidentId: body.incident_id,
      messageSummary: body.message_summary,
      audienceSummary: body.audience_summary,
      approved: body.approved,
      approvedBySubject: body.approved_by_subject,
      automationSend: body.automation_send,
      forceRealAudience: body.force_real_audience
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/crisis/tasks') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Crisis task body must be a JSON object');
    const allowed = new Set([
      'request_id', 'incident_id', 'assignee_subject', 'instruction_summary'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Crisis task field is not allowed');
    const result = await assignCrisisTask(env.DB, {
      requestId: body.request_id,
      incidentId: body.incident_id,
      assigneeSubject: body.assignee_subject,
      instructionSummary: body.instruction_summary
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/clergy-office') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Clergy office body must be a JSON object');
    const allowed = new Set(['request_id', 'public_slug', 'name', 'principal_subject']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Clergy office field is not allowed');
    const result = await registerClergyOffice(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      name: body.name,
      principalSubject: body.principal_subject
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/clergy-office/appointments') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Clergy appointment body must be a JSON object');
    const allowed = new Set([
      'request_id', 'office_id', 'requester_subject', 'request_type', 'preferred_window_summary'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Clergy appointment field is not allowed');
    const result = await requestClergyAppointment(env.DB, {
      requestId: body.request_id,
      officeId: body.office_id,
      requesterSubject: body.requester_subject,
      requestType: body.request_type,
      preferredWindowSummary: body.preferred_window_summary
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/clergy-office/offers') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Clergy offer body must be a JSON object');
    const allowed = new Set([
      'request_id', 'appointment_request_id', 'starts_at', 'ends_at', 'expires_at'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Clergy offer field is not allowed');
    const result = await offerClergyAppointmentTime(env.DB, {
      requestId: body.request_id,
      appointmentRequestId: body.appointment_request_id,
      startsAt: body.starts_at,
      endsAt: body.ends_at,
      expiresAt: body.expires_at
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/clergy-office/offers/accept') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Clergy offer acceptance body must be a JSON object');
    const allowed = new Set(['request_id', 'offer_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Clergy offer acceptance field is not allowed');
    const result = await acceptClergyAppointmentOffer(env.DB, {
      requestId: body.request_id,
      offerId: body.offer_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/clergy-office/correspondence') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Clergy correspondence body must be a JSON object');
    const allowed = new Set([
      'request_id', 'office_id', 'subject_summary', 'confidentiality', 'assignee_subject'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Clergy correspondence field is not allowed');
    const result = await createClergyCorrespondence(env.DB, {
      requestId: body.request_id,
      officeId: body.office_id,
      subjectSummary: body.subject_summary,
      confidentiality: body.confidentiality,
      assigneeSubject: body.assignee_subject
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/catholic/clergy-office/correspondence') {
    if ([...url.searchParams.keys()].some((key) => key !== 'office_id' && key !== 'confidentiality_grant')) {
      throw new HttpError(404, 'Not found');
    }
    return json(await listClergyCorrespondence(env.DB, {
      officeId: url.searchParams.get('office_id') || '',
      confidentialityGrant: url.searchParams.get('confidentiality_grant') || 'GENERAL'
    }));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/clergy-office/drafts') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Clergy draft body must be a JSON object');
    const allowed = new Set([
      'request_id', 'correspondence_id', 'author_subject', 'template_version', 'draft_summary', 'autonomous_send'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Clergy draft field is not allowed');
    const result = await createClergyCorrespondenceDraft(env.DB, {
      requestId: body.request_id,
      correspondenceId: body.correspondence_id,
      authorSubject: body.author_subject,
      templateVersion: body.template_version,
      draftSummary: body.draft_summary,
      autonomousSend: body.autonomous_send
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/clergy-office/tasks') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Clergy task body must be a JSON object');
    const allowed = new Set([
      'request_id', 'office_id', 'owner_subject', 'title', 'recurrence_rule'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Clergy task field is not allowed');
    const result = await createClergyOfficeTask(env.DB, {
      requestId: body.request_id,
      officeId: body.office_id,
      ownerSubject: body.owner_subject,
      title: body.title,
      recurrenceRule: body.recurrence_rule
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/seminary/programs') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Seminary program body must be a JSON object');
    const allowed = new Set([
      'request_id', 'public_slug', 'title', 'curriculum_summary', 'vocation_score'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Seminary program field is not allowed');
    const result = await publishSeminaryProgram(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      curriculumSummary: body.curriculum_summary,
      vocationScore: body.vocation_score
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/seminary/enrollments') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Seminary enrollment body must be a JSON object');
    const allowed = new Set(['request_id', 'program_id', 'learner_subject']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Seminary enrollment field is not allowed');
    const result = await enrollSeminaryLearner(env.DB, {
      requestId: body.request_id,
      programId: body.program_id,
      learnerSubject: body.learner_subject
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/seminary/modules') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Seminary module body must be a JSON object');
    const allowed = new Set([
      'request_id', 'program_id', 'module_order', 'title', 'readings_summary', 'due_at'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Seminary module field is not allowed');
    const result = await publishSeminaryStudyModule(env.DB, {
      requestId: body.request_id,
      programId: body.program_id,
      moduleOrder: body.module_order,
      title: body.title,
      readingsSummary: body.readings_summary,
      dueAt: body.due_at
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/seminary/assignments') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Seminary assignment body must be a JSON object');
    const allowed = new Set([
      'request_id', 'enrollment_id', 'formator_subject', 'title', 'instructions_summary'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Seminary assignment field is not allowed');
    const result = await assignSeminaryFormationWork(env.DB, {
      requestId: body.request_id,
      enrollmentId: body.enrollment_id,
      formatorSubject: body.formator_subject,
      title: body.title,
      instructionsSummary: body.instructions_summary
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/seminary/submissions') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Seminary submission body must be a JSON object');
    const allowed = new Set([
      'request_id', 'assignment_id', 'learner_subject', 'evidence_summary'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Seminary submission field is not allowed');
    const result = await submitSeminaryAssignment(env.DB, {
      requestId: body.request_id,
      assignmentId: body.assignment_id,
      learnerSubject: body.learner_subject,
      evidenceSummary: body.evidence_summary
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/seminary/reviews') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Seminary review body must be a JSON object');
    const allowed = new Set([
      'request_id', 'assignment_id', 'reviewer_subject', 'feedback_summary', 'ai_completed'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Seminary review field is not allowed');
    const result = await recordSeminaryFormationReview(env.DB, {
      requestId: body.request_id,
      assignmentId: body.assignment_id,
      reviewerSubject: body.reviewer_subject,
      feedbackSummary: body.feedback_summary,
      aiCompleted: body.ai_completed
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/seminary/research') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Seminary research body must be a JSON object');
    const allowed = new Set([
      'request_id', 'public_slug', 'title', 'citation', 'license_status', 'access_class'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Seminary research field is not allowed');
    const result = await publishSeminaryResearchResource(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      citation: body.citation,
      licenseStatus: body.license_status,
      accessClass: body.access_class
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/catholic/seminary/research') {
    if ([...url.searchParams.keys()].some((key) => key !== 'q' && key !== 'authorized')) {
      throw new HttpError(404, 'Not found');
    }
    return json(await searchSeminaryResearch(env.DB, {
      q: url.searchParams.get('q') || '',
      authorized: url.searchParams.get('authorized') === '1' && identity.subject === env.SARAH_AUTH_SUB
    }));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/archives') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Archive body must be a JSON object');
    const allowed = new Set(['request_id', 'public_slug', 'title', 'holding_summary']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Archive field is not allowed');
    const result = await registerEcclesiasticalArchive(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      holdingSummary: body.holding_summary
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/archives/documents') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Archive document body must be a JSON object');
    const allowed = new Set([
      'request_id', 'archive_id', 'public_reference', 'title', 'provenance_summary',
      'access_class', 'source_image_hash', 'verified'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Archive document field is not allowed');
    const result = await publishArchiveDocument(env.DB, {
      requestId: body.request_id,
      archiveId: body.archive_id,
      publicReference: body.public_reference,
      title: body.title,
      provenanceSummary: body.provenance_summary,
      accessClass: body.access_class,
      sourceImageHash: body.source_image_hash,
      verified: body.verified
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/catholic/archives/documents') {
    if ([...url.searchParams.keys()].some((key) => key !== 'archive_id' && key !== 'q' && key !== 'authorized')) {
      throw new HttpError(404, 'Not found');
    }
    return json(await searchArchiveDocuments(env.DB, {
      archiveId: url.searchParams.get('archive_id') || '',
      q: url.searchParams.get('q') || '',
      authorized: url.searchParams.get('authorized') === '1' && identity.subject === env.SARAH_AUTH_SUB
    }));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/archives/transcriptions') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Transcription body must be a JSON object');
    const allowed = new Set([
      'request_id', 'document_id', 'region_label', 'method_label', 'text_summary',
      'uncertainty_note', 'source_image_hash'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Transcription field is not allowed');
    const result = await createTranscriptionSegment(env.DB, {
      requestId: body.request_id,
      documentId: body.document_id,
      regionLabel: body.region_label,
      methodLabel: body.method_label,
      textSummary: body.text_summary,
      uncertaintyNote: body.uncertainty_note,
      sourceImageHash: body.source_image_hash
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/archives/transcriptions/verify') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Transcription verification body must be a JSON object');
    const allowed = new Set([
      'request_id', 'segment_id', 'human_verified', 'reviewer_subject', 'rationale'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Transcription verification field is not allowed');
    const result = await verifyTranscriptionSegment(env.DB, {
      requestId: body.request_id,
      segmentId: body.segment_id,
      humanVerified: body.human_verified,
      reviewerSubject: body.reviewer_subject,
      rationale: body.rationale
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/archives/inconsistencies') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Archive inconsistency body must be a JSON object');
    const allowed = new Set([
      'request_id', 'document_id', 'left_assertion_summary', 'right_assertion_summary',
      'uncertainty_note', 'presented_as_fact'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Archive inconsistency field is not allowed');
    const result = await createArchiveInconsistency(env.DB, {
      requestId: body.request_id,
      documentId: body.document_id,
      leftAssertionSummary: body.left_assertion_summary,
      rightAssertionSummary: body.right_assertion_summary,
      uncertaintyNote: body.uncertainty_note,
      presentedAsFact: body.presented_as_fact
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/archives/inconsistencies/classify') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Archive inconsistency classification body must be a JSON object');
    const allowed = new Set([
      'request_id', 'inconsistency_id', 'decision', 'reviewer_subject', 'rationale'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Archive inconsistency classification field is not allowed');
    const result = await classifyArchiveInconsistency(env.DB, {
      requestId: body.request_id,
      inconsistencyId: body.inconsistency_id,
      decision: body.decision,
      reviewerSubject: body.reviewer_subject,
      rationale: body.rationale
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/heritage/sites') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Heritage site body must be a JSON object');
    const allowed = new Set([
      'request_id', 'public_slug', 'title', 'site_type', 'provenance_summary',
      'location_class', 'public_location_summary', 'restricted_location_note', 'status', 'verified'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Heritage site field is not allowed');
    const result = await registerHeritageSite(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      siteType: body.site_type,
      provenanceSummary: body.provenance_summary,
      locationClass: body.location_class,
      publicLocationSummary: body.public_location_summary,
      restrictedLocationNote: body.restricted_location_note,
      status: body.status,
      verified: body.verified
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/catholic/heritage/sites') {
    if ([...url.searchParams.keys()].some((key) => key !== 'authorized')) {
      throw new HttpError(404, 'Not found');
    }
    return json(await listHeritageSites(env.DB, {
      authorized: url.searchParams.get('authorized') === '1' && identity.subject === env.SARAH_AUTH_SUB
    }));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/heritage/artifacts') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Heritage artifact body must be a JSON object');
    const allowed = new Set([
      'request_id', 'site_id', 'public_slug', 'title', 'custody_summary', 'status', 'verified'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Heritage artifact field is not allowed');
    const result = await registerHeritageArtifact(env.DB, {
      requestId: body.request_id,
      siteId: body.site_id,
      publicSlug: body.public_slug,
      title: body.title,
      custodySummary: body.custody_summary,
      status: body.status,
      verified: body.verified
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/heritage/needs') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Heritage need body must be a JSON object');
    const allowed = new Set([
      'request_id', 'site_id', 'artifact_id', 'reporter_subject', 'need_summary', 'treatment_by_model'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Heritage need field is not allowed');
    const result = await reportPreservationNeed(env.DB, {
      requestId: body.request_id,
      siteId: body.site_id,
      artifactId: body.artifact_id,
      reporterSubject: body.reporter_subject,
      needSummary: body.need_summary,
      treatmentByModel: body.treatment_by_model
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/heritage/needs/transition') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Heritage need transition body must be a JSON object');
    const allowed = new Set([
      'request_id', 'need_id', 'to_status', 'actor_subject', 'rationale', 'treatment_by_model'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Heritage need transition field is not allowed');
    const result = await transitionPreservationNeed(env.DB, {
      requestId: body.request_id,
      needId: body.need_id,
      toStatus: body.to_status,
      actorSubject: body.actor_subject,
      rationale: body.rationale,
      treatmentByModel: body.treatment_by_model
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/heritage/inventories') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Heritage inventory body must be a JSON object');
    const allowed = new Set(['request_id', 'site_id', 'run_label', 'snapshot_at']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Heritage inventory field is not allowed');
    const result = await openHeritageInventoryRun(env.DB, {
      requestId: body.request_id,
      siteId: body.site_id,
      runLabel: body.run_label,
      snapshotAt: body.snapshot_at
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/heritage/inventories/entries') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Heritage inventory entry body must be a JSON object');
    const allowed = new Set([
      'request_id', 'run_id', 'artifact_id', 'custody_state', 'note_summary'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Heritage inventory entry field is not allowed');
    const result = await addHeritageInventoryEntry(env.DB, {
      requestId: body.request_id,
      runId: body.run_id,
      artifactId: body.artifact_id,
      custodyState: body.custody_state,
      noteSummary: body.note_summary
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/curia/matters') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Curial matter body must be a JSON object');
    const allowed = new Set(['request_id', 'public_slug', 'title', 'jurisdiction_label']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Curial matter field is not allowed');
    const result = await openCurialMatter(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      jurisdictionLabel: body.jurisdiction_label
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/curia/drafts') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Curial draft body must be a JSON object');
    const allowed = new Set([
      'request_id', 'matter_id', 'title', 'body_summary', 'author_subject', 'represented_as_issued'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Curial draft field is not allowed');
    const result = await createCurialDraft(env.DB, {
      requestId: body.request_id,
      matterId: body.matter_id,
      title: body.title,
      bodySummary: body.body_summary,
      authorSubject: body.author_subject,
      representedAsIssued: body.represented_as_issued
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/curia/drafts/revisions') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Curial revision body must be a JSON object');
    const allowed = new Set([
      'request_id', 'draft_id', 'body_summary', 'author_subject', 'represented_as_issued'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Curial revision field is not allowed');
    const result = await addCurialDraftRevision(env.DB, {
      requestId: body.request_id,
      draftId: body.draft_id,
      bodySummary: body.body_summary,
      authorSubject: body.author_subject,
      representedAsIssued: body.represented_as_issued
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/curia/precedents') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Curial precedent body must be a JSON object');
    const allowed = new Set([
      'request_id', 'public_slug', 'title', 'issuer_label', 'jurisdiction_label',
      'effective_status', 'snippet_summary', 'binding_determination'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Curial precedent field is not allowed');
    const result = await publishCurialPrecedent(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      issuerLabel: body.issuer_label,
      jurisdictionLabel: body.jurisdiction_label,
      effectiveStatus: body.effective_status,
      snippetSummary: body.snippet_summary,
      bindingDetermination: body.binding_determination
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/catholic/curia/precedents') {
    if ([...url.searchParams.keys()].some((key) => key !== 'q')) {
      throw new HttpError(404, 'Not found');
    }
    return json(await searchCurialPrecedents(env.DB, {
      q: url.searchParams.get('q') || ''
    }));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/curia/checks') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Curial check body must be a JSON object');
    const allowed = new Set([
      'request_id', 'draft_id', 'finding_type', 'finding_summary', 'evidence_summary'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Curial check field is not allowed');
    const result = await createCurialCheckFinding(env.DB, {
      requestId: body.request_id,
      draftId: body.draft_id,
      findingType: body.finding_type,
      findingSummary: body.finding_summary,
      evidenceSummary: body.evidence_summary
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/curia/checks/resolve') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Curial check resolution body must be a JSON object');
    const allowed = new Set(['request_id', 'finding_id', 'status']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Curial check resolution field is not allowed');
    const result = await resolveCurialCheckFinding(env.DB, {
      requestId: body.request_id,
      findingId: body.finding_id,
      status: body.status
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/archive-rights/works') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Archive rights work body must be a JSON object');
    const allowed = new Set(['request_id', 'public_slug', 'title', 'work_type', 'creator_label']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Archive rights work field is not allowed');
    const result = await registerArchiveRightsWork(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      workType: body.work_type,
      creatorLabel: body.creator_label
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/archive-rights/ownership') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Archive ownership body must be a JSON object');
    const allowed = new Set([
      'request_id', 'work_id', 'candidate_owner_label', 'right_type', 'basis_summary', 'legal_ownership_claimed'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Archive ownership field is not allowed');
    const result = await assertArchiveOwnership(env.DB, {
      requestId: body.request_id,
      workId: body.work_id,
      candidateOwnerLabel: body.candidate_owner_label,
      rightType: body.right_type,
      basisSummary: body.basis_summary,
      legalOwnershipClaimed: body.legal_ownership_claimed
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/archive-rights/ownership/evidence') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Archive ownership evidence body must be a JSON object');
    const allowed = new Set([
      'request_id', 'assertion_id', 'evidence_summary', 'source_citation', 'reliability_note'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Archive ownership evidence field is not allowed');
    const result = await addArchiveOwnershipEvidence(env.DB, {
      requestId: body.request_id,
      assertionId: body.assertion_id,
      evidenceSummary: body.evidence_summary,
      sourceCitation: body.source_citation,
      reliabilityNote: body.reliability_note
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/archive-rights/ownership/review') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Archive ownership review body must be a JSON object');
    const allowed = new Set(['request_id', 'assertion_id', 'status', 'legal_ownership_claimed']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Archive ownership review field is not allowed');
    const result = await reviewArchiveOwnershipAssertion(env.DB, {
      requestId: body.request_id,
      assertionId: body.assertion_id,
      status: body.status,
      legalOwnershipClaimed: body.legal_ownership_claimed
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/archive-rights/requests') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Archive permission request body must be a JSON object');
    const allowed = new Set([
      'request_id', 'work_id', 'requester_subject', 'intended_use_summary',
      'territory_label', 'term_label', 'media_label', 'audience_label'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Archive permission request field is not allowed');
    const result = await openArchivePermissionRequest(env.DB, {
      requestId: body.request_id,
      workId: body.work_id,
      requesterSubject: body.requester_subject,
      intendedUseSummary: body.intended_use_summary,
      territoryLabel: body.territory_label,
      termLabel: body.term_label,
      mediaLabel: body.media_label,
      audienceLabel: body.audience_label
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/archive-rights/requests/messages') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Archive permission message body must be a JSON object');
    const allowed = new Set([
      'request_id', 'permission_request_id', 'author_subject', 'message_summary'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Archive permission message field is not allowed');
    const result = await addArchivePermissionMessage(env.DB, {
      requestId: body.request_id,
      permissionRequestId: body.permission_request_id,
      authorSubject: body.author_subject,
      messageSummary: body.message_summary
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/archive-rights/requests/decide') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Archive permission decision body must be a JSON object');
    const allowed = new Set(['request_id', 'permission_request_id', 'status']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Archive permission decision field is not allowed');
    const result = await decideArchivePermissionRequest(env.DB, {
      requestId: body.request_id,
      permissionRequestId: body.permission_request_id,
      status: body.status
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/archive-rights/licenses') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Archive license body must be a JSON object');
    const allowed = new Set(['request_id', 'work_id', 'title', 'party_label', 'status']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Archive license field is not allowed');
    const result = await registerArchiveLicense(env.DB, {
      requestId: body.request_id,
      workId: body.work_id,
      title: body.title,
      partyLabel: body.party_label,
      status: body.status
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/archive-rights/licenses/terms') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Archive license term body must be a JSON object');
    const allowed = new Set([
      'request_id', 'license_id', 'term_summary', 'restriction_class', 'clause_citation'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Archive license term field is not allowed');
    const result = await addArchiveLicenseTerm(env.DB, {
      requestId: body.request_id,
      licenseId: body.license_id,
      termSummary: body.term_summary,
      restrictionClass: body.restriction_class,
      clauseCitation: body.clause_citation
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/archive-rights/use-checks') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Archive use check body must be a JSON object');
    const allowed = new Set([
      'request_id', 'license_id', 'proposed_use_summary', 'legal_guarantee'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Archive use check field is not allowed');
    const result = await runArchiveUseCheck(env.DB, {
      requestId: body.request_id,
      licenseId: body.license_id,
      proposedUseSummary: body.proposed_use_summary,
      legalGuarantee: body.legal_guarantee
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/appointments/dossiers') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Appointment dossier body must be a JSON object');
    const allowed = new Set([
      'request_id', 'opaque_reference', 'purpose_summary', 'process_type_label',
      'classification_label', 'competent_authority_label', 'suitability_scored'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Appointment dossier field is not allowed');
    const result = await openAppointmentDossier(env.DB, {
      requestId: body.request_id,
      opaqueReference: body.opaque_reference,
      purposeSummary: body.purpose_summary,
      processTypeLabel: body.process_type_label,
      classificationLabel: body.classification_label,
      competentAuthorityLabel: body.competent_authority_label,
      suitabilityScored: body.suitability_scored
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/appointments/dossiers/documents') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Appointment document body must be a JSON object');
    const allowed = new Set([
      'request_id', 'dossier_id', 'document_class', 'provenance_summary', 'object_key', 'status'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Appointment document field is not allowed');
    const result = await addAppointmentDossierDocument(env.DB, {
      requestId: body.request_id,
      dossierId: body.dossier_id,
      documentClass: body.document_class,
      provenanceSummary: body.provenance_summary,
      objectKey: body.object_key,
      status: body.status
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/appointments/dossiers/grants') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Appointment grant body must be a JSON object');
    const allowed = new Set(['request_id', 'dossier_id', 'grantee_subject', 'grant_scope']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Appointment grant field is not allowed');
    const result = await grantAppointmentDossierAccess(env.DB, {
      requestId: body.request_id,
      dossierId: body.dossier_id,
      granteeSubject: body.grantee_subject,
      grantScope: body.grant_scope
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/appointments/requirement-sets') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Requirement set body must be a JSON object');
    const allowed = new Set([
      'request_id', 'public_slug', 'title', 'process_type_label', 'human_approved'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Requirement set field is not allowed');
    const result = await approveAppointmentRequirementSet(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      processTypeLabel: body.process_type_label,
      humanApproved: body.human_approved
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/appointments/requirements/findings') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Requirement finding body must be a JSON object');
    const allowed = new Set([
      'request_id', 'dossier_id', 'requirement_set_id', 'document_class',
      'finding_status', 'evidence_summary', 'suitability_inferred'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Requirement finding field is not allowed');
    const result = await recordAppointmentRequirementFinding(env.DB, {
      requestId: body.request_id,
      dossierId: body.dossier_id,
      requirementSetId: body.requirement_set_id,
      documentClass: body.document_class,
      findingStatus: body.finding_status,
      evidenceSummary: body.evidence_summary,
      suitabilityInferred: body.suitability_inferred
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/appointments/reviews/stages') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Review stage body must be a JSON object');
    const allowed = new Set([
      'request_id', 'dossier_id', 'stage_label', 'due_at_label', 'assignee_subject', 'conclusion_exposed'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Review stage field is not allowed');
    const result = await openAppointmentReviewStage(env.DB, {
      requestId: body.request_id,
      dossierId: body.dossier_id,
      stageLabel: body.stage_label,
      dueAtLabel: body.due_at_label,
      assigneeSubject: body.assignee_subject,
      conclusionExposed: body.conclusion_exposed
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/appointments/reviews/transitions') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Review transition body must be a JSON object');
    const allowed = new Set([
      'request_id', 'stage_id', 'to_status', 'actor_subject', 'reason_summary', 'conclusion_exposed'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Review transition field is not allowed');
    const result = await transitionAppointmentReviewStage(env.DB, {
      requestId: body.request_id,
      stageId: body.stage_id,
      toStatus: body.to_status,
      actorSubject: body.actor_subject,
      reasonSummary: body.reason_summary,
      conclusionExposed: body.conclusion_exposed
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/catholic/appointments/reviews') {
    if ([...url.searchParams.keys()].some((key) => key !== 'assignee_subject')) {
      throw new HttpError(404, 'Not found');
    }
    return json(await listAppointmentReviewQueue(env.DB, {
      assigneeSubject: url.searchParams.get('assignee_subject') || ''
    }));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/synod/consultations') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Synod consultation body must be a JSON object');
    const allowed = new Set([
      'request_id', 'public_slug', 'title', 'purpose_summary', 'participation_mode'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Synod consultation field is not allowed');
    const result = await openSynodConsultation(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      purposeSummary: body.purpose_summary,
      participationMode: body.participation_mode
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/synod/grants') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Synod grant body must be a JSON object');
    const allowed = new Set(['request_id', 'consultation_id', 'participant_subject']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Synod grant field is not allowed');
    const result = await grantSynodParticipation(env.DB, {
      requestId: body.request_id,
      consultationId: body.consultation_id,
      participantSubject: body.participant_subject
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/synod/responses') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Synod response body must be a JSON object');
    const allowed = new Set([
      'request_id', 'consultation_id', 'participant_subject', 'answer_summary', 'privacy_choice'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Synod response field is not allowed');
    const result = await submitSynodResponse(env.DB, {
      requestId: body.request_id,
      consultationId: body.consultation_id,
      participantSubject: body.participant_subject,
      answerSummary: body.answer_summary,
      privacyChoice: body.privacy_choice
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/synod/responses/withdraw') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Synod withdrawal body must be a JSON object');
    const allowed = new Set(['request_id', 'response_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Synod withdrawal field is not allowed');
    const result = await withdrawSynodResponse(env.DB, {
      requestId: body.request_id,
      responseId: body.response_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/synod/materials') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Synod material body must be a JSON object');
    const allowed = new Set([
      'request_id', 'consultation_id', 'public_slug', 'title', 'source_label',
      'language_tag', 'body_summary', 'status'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Synod material field is not allowed');
    const result = await publishSynodMaterial(env.DB, {
      requestId: body.request_id,
      consultationId: body.consultation_id,
      publicSlug: body.public_slug,
      title: body.title,
      sourceLabel: body.source_label,
      languageTag: body.language_tag,
      bodySummary: body.body_summary,
      status: body.status
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/catholic/synod/materials') {
    if ([...url.searchParams.keys()].some((key) => key !== 'consultation_id')) {
      throw new HttpError(404, 'Not found');
    }
    return json(await listSynodMaterials(env.DB, {
      consultationId: url.searchParams.get('consultation_id') || ''
    }));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/synod/materials/progress') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Synod material progress body must be a JSON object');
    const allowed = new Set([
      'request_id', 'material_id', 'participant_subject', 'progress_percent'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Synod material progress field is not allowed');
    const result = await recordSynodMaterialProgress(env.DB, {
      requestId: body.request_id,
      materialId: body.material_id,
      participantSubject: body.participant_subject,
      progressPercent: body.progress_percent
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/synod/synthesis') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Synod synthesis body must be a JSON object');
    const allowed = new Set([
      'request_id', 'consultation_id', 'method_summary', 'coverage_summary',
      'minority_themes_summary', 'theme_label', 'theme_summary', 'source_link_summary',
      'ai_final_conclusion', 'human_approved'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Synod synthesis field is not allowed');
    const result = await createSynodSynthesis(env.DB, {
      requestId: body.request_id,
      consultationId: body.consultation_id,
      methodSummary: body.method_summary,
      coverageSummary: body.coverage_summary,
      minorityThemesSummary: body.minority_themes_summary,
      themeLabel: body.theme_label,
      themeSummary: body.theme_summary,
      sourceLinkSummary: body.source_link_summary,
      aiFinalConclusion: body.ai_final_conclusion,
      humanApproved: body.human_approved
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/synod/synthesis/approve') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Synod synthesis approval body must be a JSON object');
    const allowed = new Set([
      'request_id', 'synthesis_run_id', 'human_approved', 'ai_final_conclusion'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Synod synthesis approval field is not allowed');
    const result = await approveSynodSynthesis(env.DB, {
      requestId: body.request_id,
      synthesisRunId: body.synthesis_run_id,
      humanApproved: body.human_approved,
      aiFinalConclusion: body.ai_final_conclusion
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/canon-law/sources') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Canon source body must be a JSON object');
    const allowed = new Set([
      'request_id', 'public_slug', 'title', 'jurisdiction_label', 'version_label'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Canon source field is not allowed');
    const result = await publishCanonSource(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      jurisdictionLabel: body.jurisdiction_label,
      versionLabel: body.version_label
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/canon-law/provisions') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Canon provision body must be a JSON object');
    const allowed = new Set([
      'request_id', 'source_id', 'citation_label', 'topic_label', 'snippet_summary'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Canon provision field is not allowed');
    const result = await addCanonProvision(env.DB, {
      requestId: body.request_id,
      sourceId: body.source_id,
      citationLabel: body.citation_label,
      topicLabel: body.topic_label,
      snippetSummary: body.snippet_summary
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/canon-law/search') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Canon search body must be a JSON object');
    const allowed = new Set([
      'request_id', 'q', 'query_text', 'jurisdiction_label', 'as_of_label'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Canon search field is not allowed');
    const result = await searchCanonLaw(env.DB, {
      requestId: body.request_id,
      q: body.q || body.query_text,
      jurisdictionLabel: body.jurisdiction_label,
      asOfLabel: body.as_of_label
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/canon-law/jurisprudence') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Canon jurisprudence body must be a JSON object');
    const allowed = new Set([
      'request_id', 'public_slug', 'tribunal_label', 'decision_date_label',
      'procedural_posture', 'stable_locator', 'treatment_summary', 'access_class'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Canon jurisprudence field is not allowed');
    const result = await publishCanonJurisprudence(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      tribunalLabel: body.tribunal_label,
      decisionDateLabel: body.decision_date_label,
      proceduralPosture: body.procedural_posture,
      stableLocator: body.stable_locator,
      treatmentSummary: body.treatment_summary,
      accessClass: body.access_class
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/catholic/canon-law/jurisprudence') {
    if ([...url.searchParams.keys()].some((key) => key !== 'include_private')) {
      throw new HttpError(404, 'Not found');
    }
    return json(await listCanonJurisprudence(env.DB, {
      includePrivate: url.searchParams.get('include_private') === '1'
    }));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/canon-law/matters') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Canon matter body must be a JSON object');
    const allowed = new Set([
      'request_id', 'public_slug', 'title', 'document_version_label'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Canon matter field is not allowed');
    const result = await openCanonResearchMatter(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      documentVersionLabel: body.document_version_label
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/canon-law/issues') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Canon issue body must be a JSON object');
    const allowed = new Set([
      'request_id', 'matter_id', 'issue_summary', 'evidence_summary', 'is_finding'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Canon issue field is not allowed');
    const result = await createCanonIssueFlag(env.DB, {
      requestId: body.request_id,
      matterId: body.matter_id,
      issueSummary: body.issue_summary,
      evidenceSummary: body.evidence_summary,
      isFinding: body.is_finding
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/canon-law/issues/dispose') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Canon issue disposition body must be a JSON object');
    const allowed = new Set(['request_id', 'flag_id', 'status', 'is_finding']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Canon issue disposition field is not allowed');
    const result = await disposeCanonIssueFlag(env.DB, {
      requestId: body.request_id,
      flagId: body.flag_id,
      status: body.status,
      isFinding: body.is_finding
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/homily-research/editions') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Homily edition body must be a JSON object');
    const allowed = new Set(['request_id', 'public_slug', 'title', 'language_tag']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Homily edition field is not allowed');
    const result = await publishHomilyScriptureEdition(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      languageTag: body.language_tag
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/homily-research/scripture') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Homily scripture body must be a JSON object');
    const allowed = new Set([
      'request_id', 'edition_id', 'citation_label', 'lectionary_label',
      'verse_text', 'source_link', 'invented_or_conflated'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Homily scripture field is not allowed');
    const result = await addHomilyScripturePassage(env.DB, {
      requestId: body.request_id,
      editionId: body.edition_id,
      citationLabel: body.citation_label,
      lectionaryLabel: body.lectionary_label,
      verseText: body.verse_text,
      sourceLink: body.source_link,
      inventedOrConflated: body.invented_or_conflated
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/catholic/homily-research/scripture') {
    if ([...url.searchParams.keys()].some((key) => key !== 'q')) {
      throw new HttpError(404, 'Not found');
    }
    return json(await searchHomilyScripture(env.DB, {
      q: url.searchParams.get('q') || ''
    }));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/homily-research/patristics/works') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Homily patristic work body must be a JSON object');
    const allowed = new Set([
      'request_id', 'public_slug', 'author_label', 'title', 'edition_label', 'translator_label', 'rights_class'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Homily patristic work field is not allowed');
    const result = await publishHomilyPatristicWork(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      authorLabel: body.author_label,
      title: body.title,
      editionLabel: body.edition_label,
      translatorLabel: body.translator_label,
      rightsClass: body.rights_class
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/homily-research/patristics/passages') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Homily patristic passage body must be a JSON object');
    const allowed = new Set([
      'request_id', 'work_id', 'locator_label', 'theme_label', 'passage_summary', 'qualification_note'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Homily patristic passage field is not allowed');
    const result = await addHomilyPatristicPassage(env.DB, {
      requestId: body.request_id,
      workId: body.work_id,
      locatorLabel: body.locator_label,
      themeLabel: body.theme_label,
      passageSummary: body.passage_summary,
      qualificationNote: body.qualification_note
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/catholic/homily-research/patristics') {
    if ([...url.searchParams.keys()].some((key) => key !== 'q')) {
      throw new HttpError(404, 'Not found');
    }
    return json(await searchHomilyPatristics(env.DB, {
      q: url.searchParams.get('q') || ''
    }));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/homily-research/context') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Homily context body must be a JSON object');
    const allowed = new Set([
      'request_id', 'public_slug', 'title', 'context_summary', 'source_citation',
      'limitations_summary', 'presented_as_doctrine', 'human_reviewed'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Homily context field is not allowed');
    const result = await reviewHomilyContextEntry(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      contextSummary: body.context_summary,
      sourceCitation: body.source_citation,
      limitationsSummary: body.limitations_summary,
      presentedAsDoctrine: body.presented_as_doctrine,
      humanReviewed: body.human_reviewed
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/homily-research/packets') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Homily packet body must be a JSON object');
    const allowed = new Set([
      'request_id', 'public_slug', 'title', 'scripture_passage_id',
      'patristic_passage_id', 'context_entry_id', 'presented_as_doctrine'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Homily packet field is not allowed');
    const result = await createHomilyResearchPacket(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      scripturePassageId: body.scripture_passage_id,
      patristicPassageId: body.patristic_passage_id,
      contextEntryId: body.context_entry_id,
      presentedAsDoctrine: body.presented_as_doctrine
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/liturgy/rubrics/norms') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Liturgy norm body must be a JSON object');
    const allowed = new Set([
      'request_id', 'public_slug', 'title', 'celebration_label', 'rite_label',
      'jurisdiction_label', 'edition_label', 'authority_label', 'effective_status'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Liturgy norm field is not allowed');
    const result = await publishLiturgyNorm(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      celebrationLabel: body.celebration_label,
      riteLabel: body.rite_label,
      jurisdictionLabel: body.jurisdiction_label,
      editionLabel: body.edition_label,
      authorityLabel: body.authority_label,
      effectiveStatus: body.effective_status
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/liturgy/rubrics/passages') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Liturgy rubric passage body must be a JSON object');
    const allowed = new Set([
      'request_id', 'norm_id', 'locator_label', 'passage_summary', 'limitations_summary'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Liturgy rubric passage field is not allowed');
    const result = await addLiturgyRubricPassage(env.DB, {
      requestId: body.request_id,
      normId: body.norm_id,
      locatorLabel: body.locator_label,
      passageSummary: body.passage_summary,
      limitationsSummary: body.limitations_summary
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/catholic/liturgy/rubrics/search') {
    const allowed = new Set(['celebration_label', 'rite_label', 'jurisdiction_label']);
    if ([...url.searchParams.keys()].some((key) => !allowed.has(key))) {
      throw new HttpError(404, 'Not found');
    }
    return json(await searchLiturgyNorms(env.DB, {
      celebrationLabel: url.searchParams.get('celebration_label') || '',
      riteLabel: url.searchParams.get('rite_label') || '',
      jurisdictionLabel: url.searchParams.get('jurisdiction_label') || ''
    }));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/liturgy/rubrics/applicability') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Liturgy applicability body must be a JSON object');
    const allowed = new Set([
      'request_id', 'celebration_label', 'rite_label', 'jurisdiction_label', 'date_label', 'silent_jurisdiction'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Liturgy applicability field is not allowed');
    const result = await runLiturgyApplicability(env.DB, {
      requestId: body.request_id,
      celebrationLabel: body.celebration_label,
      riteLabel: body.rite_label,
      jurisdictionLabel: body.jurisdiction_label,
      dateLabel: body.date_label,
      silentJurisdiction: body.silent_jurisdiction
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/liturgy/rubrics/applicability/confirm') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Liturgy applicability confirmation body must be a JSON object');
    const allowed = new Set(['request_id', 'applicability_run_id', 'human_confirmed']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Liturgy applicability confirmation field is not allowed');
    const result = await confirmLiturgyApplicability(env.DB, {
      requestId: body.request_id,
      applicabilityRunId: body.applicability_run_id,
      humanConfirmed: body.human_confirmed
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/liturgy/celebrations') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Liturgy celebration plan body must be a JSON object');
    const allowed = new Set([
      'request_id', 'public_slug', 'title', 'celebration_label', 'validity_guaranteed'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Liturgy celebration plan field is not allowed');
    const result = await createLiturgyCelebrationPlan(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      celebrationLabel: body.celebration_label,
      validityGuaranteed: body.validity_guaranteed
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/liturgy/celebrations/items') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Liturgy plan item body must be a JSON object');
    const allowed = new Set(['request_id', 'plan_id', 'item_summary', 'assignee_subject']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Liturgy plan item field is not allowed');
    const result = await addLiturgyPlanItem(env.DB, {
      requestId: body.request_id,
      planId: body.plan_id,
      itemSummary: body.item_summary,
      assigneeSubject: body.assignee_subject
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/liturgy/celebrations/approve') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Liturgy plan approval body must be a JSON object');
    const allowed = new Set(['request_id', 'plan_id', 'validity_guaranteed']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Liturgy plan approval field is not allowed');
    const result = await approveLiturgyCelebrationPlan(env.DB, {
      requestId: body.request_id,
      planId: body.plan_id,
      validityGuaranteed: body.validity_guaranteed
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/sacred-music/works') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Sacred music work body must be a JSON object');
    const allowed = new Set([
      'request_id', 'public_slug', 'title', 'composer_label', 'edition_label',
      'rights_status', 'liturgical_approval'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Sacred music work field is not allowed');
    const result = await catalogSacredMusicWork(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      composerLabel: body.composer_label,
      editionLabel: body.edition_label,
      rightsStatus: body.rights_status,
      liturgicalApproval: body.liturgical_approval
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/sacred-music/plans') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Sacred music plan body must be a JSON object');
    const allowed = new Set([
      'request_id', 'public_slug', 'title', 'celebration_label', 'work_id'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Sacred music plan field is not allowed');
    const result = await createSacredMusicPlan(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      celebrationLabel: body.celebration_label,
      workId: body.work_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/sacred-music/rehearsal-resources') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Sacred music rehearsal resource body must be a JSON object');
    const allowed = new Set([
      'request_id', 'plan_id', 'resource_type', 'rights_authorized',
      'accessible_alternative', 'watermark_or_expiry_note', 'human_reviewed'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Sacred music rehearsal resource field is not allowed');
    const result = await createSacredMusicRehearsalResource(env.DB, {
      requestId: body.request_id,
      planId: body.plan_id,
      resourceType: body.resource_type,
      rightsAuthorized: body.rights_authorized,
      accessibleAlternative: body.accessible_alternative,
      watermarkOrExpiryNote: body.watermark_or_expiry_note,
      humanReviewed: body.human_reviewed
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/sacred-music/ensembles') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Sacred music ensemble body must be a JSON object');
    const allowed = new Set(['request_id', 'public_slug', 'title', 'public_roster']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Sacred music ensemble field is not allowed');
    const result = await openSacredMusicEnsemble(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      publicRoster: body.public_roster
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/sacred-music/rehearsals') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Sacred music rehearsal body must be a JSON object');
    const allowed = new Set([
      'request_id', 'ensemble_id', 'plan_id', 'schedule_label',
      'assigned_part_label', 'performance_scored'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Sacred music rehearsal field is not allowed');
    const result = await scheduleSacredMusicRehearsal(env.DB, {
      requestId: body.request_id,
      ensembleId: body.ensemble_id,
      planId: body.plan_id,
      scheduleLabel: body.schedule_label,
      assignedPartLabel: body.assigned_part_label,
      performanceScored: body.performance_scored
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/formation-journal/entries') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Formation journal entry body must be a JSON object');
    const allowed = new Set(['request_id', 'ciphertext_blob', 'key_envelope', 'plaintext', 'plain_text', 'cleartext']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Formation journal entry field is not allowed');
    const result = await createEncryptedFormationEntry(env.DB, {
      requestId: body.request_id,
      ciphertextBlob: body.ciphertext_blob,
      keyEnvelope: body.key_envelope,
      plaintext: body.plaintext,
      plainText: body.plain_text,
      cleartext: body.cleartext
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/formation-journal/entries/seal') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Formation journal seal body must be a JSON object');
    const allowed = new Set(['request_id', 'entry_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Formation journal seal field is not allowed');
    const result = await sealFormationEntry(env.DB, {
      requestId: body.request_id,
      entryId: body.entry_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/formation-journal/reading') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Formation reading body must be a JSON object');
    const allowed = new Set([
      'request_id', 'title', 'source_label', 'private_note_summary', 'public_metadata_leaked'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Formation reading field is not allowed');
    const result = await addFormationReadingItem(env.DB, {
      requestId: body.request_id,
      title: body.title,
      sourceLabel: body.source_label,
      privateNoteSummary: body.private_note_summary,
      publicMetadataLeaked: body.public_metadata_leaked
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/formation-journal/reading/progress') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Formation reading progress body must be a JSON object');
    const allowed = new Set(['request_id', 'reading_item_id', 'progress_percent']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Formation reading progress field is not allowed');
    const result = await updateFormationReadingProgress(env.DB, {
      requestId: body.request_id,
      readingItemId: body.reading_item_id,
      progressPercent: body.progress_percent
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/formation-journal/goals') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Formation goal body must be a JSON object');
    const allowed = new Set([
      'request_id', 'title', 'goal_summary', 'spiritual_state', 'inferred_state', 'rank', 'punitive_streak'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Formation goal field is not allowed');
    const result = await createFormationGoal(env.DB, {
      requestId: body.request_id,
      title: body.title,
      goalSummary: body.goal_summary,
      spiritualState: body.spiritual_state,
      inferredState: body.inferred_state,
      rank: body.rank,
      punitiveStreak: body.punitive_streak
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/formation-journal/goals/checkins') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Formation goal check-in body must be a JSON object');
    const allowed = new Set(['request_id', 'goal_id', 'checkin_summary']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Formation goal check-in field is not allowed');
    const result = await checkinFormationGoal(env.DB, {
      requestId: body.request_id,
      goalId: body.goal_id,
      checkinSummary: body.checkin_summary
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/formation-journal/goals/status') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Formation goal status body must be a JSON object');
    const allowed = new Set(['request_id', 'goal_id', 'status']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Formation goal status field is not allowed');
    const result = await pauseOrCompleteFormationGoal(env.DB, {
      requestId: body.request_id,
      goalId: body.goal_id,
      status: body.status
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/evangelization/resources') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Evangelization resource body must be a JSON object');
    const allowed = new Set([
      'request_id', 'public_slug', 'title', 'audience_label', 'language_label',
      'accessibility_label', 'source_label', 'dated_label', 'ranking_inferred'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Evangelization resource field is not allowed');
    const result = await publishEvangelFormationResource(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      audienceLabel: body.audience_label,
      languageLabel: body.language_label,
      accessibilityLabel: body.accessibility_label,
      sourceLabel: body.source_label,
      datedLabel: body.dated_label,
      rankingInferred: body.ranking_inferred
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/evangelization/research/questions') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Evangelization research question body must be a JSON object');
    const allowed = new Set(['request_id', 'public_slug', 'question_text']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Evangelization research question field is not allowed');
    const result = await openEvangelResearchQuestion(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      questionText: body.question_text
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/evangelization/research/packets') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Evangelization research packet body must be a JSON object');
    const allowed = new Set([
      'request_id', 'question_id', 'cited_source_label', 'competing_qualification',
      'contextual_qualification', 'fabricated_answer'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Evangelization research packet field is not allowed');
    const result = await createEvangelResearchPacket(env.DB, {
      requestId: body.request_id,
      questionId: body.question_id,
      citedSourceLabel: body.cited_source_label,
      competingQualification: body.competing_qualification,
      contextualQualification: body.contextual_qualification,
      fabricatedAnswer: body.fabricated_answer
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/evangelization/research/packets/publish') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Evangelization research publish body must be a JSON object');
    const allowed = new Set(['request_id', 'packet_id', 'human_reviewed']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Evangelization research publish field is not allowed');
    const result = await publishEvangelResearchPacket(env.DB, {
      requestId: body.request_id,
      packetId: body.packet_id,
      humanReviewed: body.human_reviewed
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/evangelization/pastoral-contacts') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Pastoral contact body must be a JSON object');
    const allowed = new Set([
      'request_id', 'public_slug', 'display_name', 'contact_channel', 'verified', 'nonemergency_warning'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Pastoral contact field is not allowed');
    const result = await registerEvangelPastoralContact(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      displayName: body.display_name,
      contactChannel: body.contact_channel,
      verified: body.verified,
      nonemergencyWarning: body.nonemergency_warning
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/evangelization/assistance-referrals') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Assistance referral body must be a JSON object');
    const allowed = new Set([
      'request_id', 'contact_id', 'consented_summary', 'consent_given', 'giving_or_purchase_involved'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Assistance referral field is not allowed');
    const result = await submitEvangelAssistanceReferral(env.DB, {
      requestId: body.request_id,
      contactId: body.contact_id,
      consentedSummary: body.consented_summary,
      consentGiven: body.consent_given,
      givingOrPurchaseInvolved: body.giving_or_purchase_involved
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/vocations/paths') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Vocation path body must be a JSON object');
    const allowed = new Set([
      'request_id', 'public_slug', 'title', 'source_label', 'dated_label',
      'language_label', 'accessibility_label', 'human_reviewed', 'suitability_recommendation'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Vocation path field is not allowed');
    const result = await publishVocationPath(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      sourceLabel: body.source_label,
      datedLabel: body.dated_label,
      languageLabel: body.language_label,
      accessibilityLabel: body.accessibility_label,
      humanReviewed: body.human_reviewed,
      suitabilityRecommendation: body.suitability_recommendation
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/vocations/communities') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Religious community body must be a JSON object');
    const allowed = new Set([
      'request_id', 'public_slug', 'identity_label', 'charism_label', 'location_label',
      'eligibility_information', 'verification_status', 'honest_gaps_label'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Religious community field is not allowed');
    const result = await registerReligiousCommunity(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      identityLabel: body.identity_label,
      charismLabel: body.charism_label,
      locationLabel: body.location_label,
      eligibilityInformation: body.eligibility_information,
      verificationStatus: body.verification_status,
      honestGapsLabel: body.honest_gaps_label
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/vocations/directors') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Vocation director body must be a JSON object');
    const allowed = new Set([
      'request_id', 'community_id', 'public_slug', 'display_name', 'contact_channel', 'verified'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Vocation director field is not allowed');
    const result = await registerVocationDirector(env.DB, {
      requestId: body.request_id,
      communityId: body.community_id,
      publicSlug: body.public_slug,
      displayName: body.display_name,
      contactChannel: body.contact_channel,
      verified: body.verified
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/vocations/inquiries') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Vocation inquiry body must be a JSON object');
    const allowed = new Set([
      'request_id', 'director_id', 'consented_summary', 'consent_given', 'promise_made', 'safeguarding_note'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Vocation inquiry field is not allowed');
    const result = await submitVocationInquiry(env.DB, {
      requestId: body.request_id,
      directorId: body.director_id,
      consentedSummary: body.consented_summary,
      consentGiven: body.consent_given,
      promiseMade: body.promise_made,
      safeguardingNote: body.safeguarding_note
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/vocations/inquiries/acknowledge') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Vocation inquiry acknowledgment body must be a JSON object');
    const allowed = new Set(['request_id', 'inquiry_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Vocation inquiry acknowledgment field is not allowed');
    const result = await acknowledgeVocationInquiry(env.DB, {
      requestId: body.request_id,
      inquiryId: body.inquiry_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/adoration/schedules') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Adoration schedule body must be a JSON object');
    const allowed = new Set(['request_id', 'public_slug', 'title', 'hour_label', 'timezone_label', 'capacity']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Adoration schedule field is not allowed');
    const result = await openAdorationSchedule(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      hourLabel: body.hour_label,
      timezoneLabel: body.timezone_label,
      capacity: body.capacity
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/adoration/reservations') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Adoration reservation body must be a JSON object');
    const allowed = new Set(['request_id', 'schedule_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Adoration reservation field is not allowed');
    const result = await reserveAdorationHour(env.DB, {
      requestId: body.request_id,
      scheduleId: body.schedule_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/adoration/reminder-preferences') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Adoration reminder preference body must be a JSON object');
    const allowed = new Set([
      'request_id', 'channel_label', 'timing_label', 'timezone_label', 'consent_given', 'opted_out'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Adoration reminder preference field is not allowed');
    const result = await setAdorationReminderPreference(env.DB, {
      requestId: body.request_id,
      channelLabel: body.channel_label,
      timingLabel: body.timing_label,
      timezoneLabel: body.timezone_label,
      consentGiven: body.consent_given,
      optedOut: body.opted_out
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/adoration/reminders') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Adoration reminder body must be a JSON object');
    const allowed = new Set(['request_id', 'commitment_id', 'preference_id', 'generic_message']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Adoration reminder field is not allowed');
    const result = await queueAdorationReminder(env.DB, {
      requestId: body.request_id,
      commitmentId: body.commitment_id,
      preferenceId: body.preference_id,
      genericMessage: body.generic_message
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/adoration/substitutes') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Adoration substitute request body must be a JSON object');
    const allowed = new Set(['request_id', 'commitment_id', 'public_identity_exposed']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Adoration substitute request field is not allowed');
    const result = await requestAdorationSubstitute(env.DB, {
      requestId: body.request_id,
      commitmentId: body.commitment_id,
      publicIdentityExposed: body.public_identity_exposed
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/adoration/substitutes/accept') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Adoration substitute accept body must be a JSON object');
    const allowed = new Set(['request_id', 'substitute_request_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Adoration substitute accept field is not allowed');
    const result = await acceptAdorationSubstitute(env.DB, {
      requestId: body.request_id,
      substituteRequestId: body.substitute_request_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/facilities/reports') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Facilities report body must be a JSON object');
    const allowed = new Set([
      'request_id', 'public_slug', 'site_label', 'asset_label', 'category_label',
      'description_text', 'urgency_label', 'safety_notice'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Facilities report field is not allowed');
    const result = await submitFacilitiesMaintenanceReport(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      siteLabel: body.site_label,
      assetLabel: body.asset_label,
      categoryLabel: body.category_label,
      descriptionText: body.description_text,
      urgencyLabel: body.urgency_label,
      safetyNotice: body.safety_notice
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/facilities/work-orders') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Facilities work order body must be a JSON object');
    const allowed = new Set([
      'request_id', 'report_id', 'assignee_label', 'estimate_label', 'parts_label',
      'inspection_evidence', 'authorization_approved'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Facilities work order field is not allowed');
    const result = await openFacilitiesWorkOrder(env.DB, {
      requestId: body.request_id,
      reportId: body.report_id,
      assigneeLabel: body.assignee_label,
      estimateLabel: body.estimate_label,
      partsLabel: body.parts_label,
      inspectionEvidence: body.inspection_evidence,
      authorizationApproved: body.authorization_approved
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/facilities/work-orders/transitions') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Facilities work order transition body must be a JSON object');
    const allowed = new Set(['request_id', 'work_order_id', 'to_status', 'note_text']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Facilities work order transition field is not allowed');
    const result = await transitionFacilitiesWorkOrder(env.DB, {
      requestId: body.request_id,
      workOrderId: body.work_order_id,
      toStatus: body.to_status,
      noteText: body.note_text
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/facilities/meters') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Facilities meter body must be a JSON object');
    const allowed = new Set([
      'request_id', 'public_slug', 'meter_label', 'source_label', 'interval_label',
      'baseline_label', 'surveillance_or_control'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Facilities meter field is not allowed');
    const result = await registerFacilitiesMeter(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      meterLabel: body.meter_label,
      sourceLabel: body.source_label,
      intervalLabel: body.interval_label,
      baselineLabel: body.baseline_label,
      surveillanceOrControl: body.surveillance_or_control
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/facilities/meter-readings') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Facilities meter reading body must be a JSON object');
    const allowed = new Set([
      'request_id', 'meter_id', 'reading_value', 'quality_label', 'anomaly_flagged', 'human_reviewed'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Facilities meter reading field is not allowed');
    const result = await ingestFacilitiesMeterReading(env.DB, {
      requestId: body.request_id,
      meterId: body.meter_id,
      readingValue: body.reading_value,
      qualityLabel: body.quality_label,
      anomalyFlagged: body.anomaly_flagged,
      humanReviewed: body.human_reviewed
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/manuscripts') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Manuscript body must be a JSON object');
    const allowed = new Set([
      'request_id', 'public_slug', 'title', 'rights_label', 'provenance_label', 'source_altered'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Manuscript field is not allowed');
    const result = await ingestManuscriptWork(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      rightsLabel: body.rights_label,
      provenanceLabel: body.provenance_label,
      sourceAltered: body.source_altered
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/manuscripts/pages') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Manuscript page body must be a JSON object');
    const allowed = new Set([
      'request_id', 'manuscript_id', 'page_order', 'color_label', 'scale_label', 'image_hash'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Manuscript page field is not allowed');
    const result = await captureManuscriptPage(env.DB, {
      requestId: body.request_id,
      manuscriptId: body.manuscript_id,
      pageOrder: body.page_order,
      colorLabel: body.color_label,
      scaleLabel: body.scale_label,
      imageHash: body.image_hash
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/manuscripts/transcriptions') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Manuscript transcription body must be a JSON object');
    const allowed = new Set([
      'request_id', 'page_id', 'diplomatic_text', 'normalized_text', 'uncertainty_note', 'machine_suggestion_only'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Manuscript transcription field is not allowed');
    const result = await recordManuscriptTranscription(env.DB, {
      requestId: body.request_id,
      pageId: body.page_id,
      diplomaticText: body.diplomatic_text,
      normalizedText: body.normalized_text,
      uncertaintyNote: body.uncertainty_note,
      machineSuggestionOnly: body.machine_suggestion_only
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/manuscripts/transcriptions/verify') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Manuscript transcription verify body must be a JSON object');
    const allowed = new Set(['request_id', 'transcription_id', 'human_verified']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Manuscript transcription verify field is not allowed');
    const result = await verifyManuscriptTranscription(env.DB, {
      requestId: body.request_id,
      transcriptionId: body.transcription_id,
      humanVerified: body.human_verified
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/manuscripts/translations') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Manuscript translation body must be a JSON object');
    const allowed = new Set([
      'request_id', 'transcription_id', 'language_label', 'translation_text',
      'uncertainty_note', 'illegible_claim', 'human_reviewed'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Manuscript translation field is not allowed');
    const result = await createManuscriptTranslation(env.DB, {
      requestId: body.request_id,
      transcriptionId: body.transcription_id,
      languageLabel: body.language_label,
      translationText: body.translation_text,
      uncertaintyNote: body.uncertainty_note,
      illegibleClaim: body.illegible_claim,
      humanReviewed: body.human_reviewed
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/languages/resources') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Language resource body must be a JSON object');
    const allowed = new Set([
      'request_id', 'public_slug', 'title', 'language_code', 'dialect_label', 'provenance_label',
      'rights_label', 'speaker_consent', 'classification_label', 'sensitivity_label',
      'source_altered', 'public_default'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Language resource field is not allowed');
    const result = await preserveLanguageResource(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      languageCode: body.language_code,
      dialectLabel: body.dialect_label,
      provenanceLabel: body.provenance_label,
      rightsLabel: body.rights_label,
      speakerConsent: body.speaker_consent,
      classificationLabel: body.classification_label,
      sensitivityLabel: body.sensitivity_label,
      sourceAltered: body.source_altered,
      publicDefault: body.public_default
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/languages/publications') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Language publication body must be a JSON object');
    const allowed = new Set([
      'request_id', 'resource_id', 'script_label', 'transcript_or_captions',
      'coverage_honesty_note', 'access_mode'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Language publication field is not allowed');
    const result = await publishLanguageResourceAccess(env.DB, {
      requestId: body.request_id,
      resourceId: body.resource_id,
      scriptLabel: body.script_label,
      transcriptOrCaptions: body.transcript_or_captions,
      coverageHonestyNote: body.coverage_honesty_note,
      accessMode: body.access_mode
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/languages/contributions') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Language contribution body must be a JSON object');
    const allowed = new Set([
      'request_id', 'public_slug', 'material_summary', 'authority_label',
      'provenance_label', 'consent_given', 'desired_access_label'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Language contribution field is not allowed');
    const result = await submitLanguageContribution(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      materialSummary: body.material_summary,
      authorityLabel: body.authority_label,
      provenanceLabel: body.provenance_label,
      consentGiven: body.consent_given,
      desiredAccessLabel: body.desired_access_label
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/catholic/languages/contributions/reviews') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Language contribution review body must be a JSON object');
    const allowed = new Set([
      'request_id', 'contribution_id', 'decision', 'rights_reviewed',
      'fluent_language_reviewed', 'community_reviewed', 'note_text'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Language contribution review field is not allowed');
    const result = await reviewLanguageContribution(env.DB, {
      requestId: body.request_id,
      contributionId: body.contribution_id,
      decision: body.decision,
      rightsReviewed: body.rights_reviewed,
      fluentLanguageReviewed: body.fluent_language_reviewed,
      communityReviewed: body.community_reviewed,
      noteText: body.note_text
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/rosary/coordinated-sessions') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Coordinated session body must be a JSON object');
    const allowed = new Set(['request_id', 'public_slug', 'title', 'mystery_set', 'starts_at']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Coordinated session field is not allowed');
    const result = await createRosaryCoordinatedSession(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      mysterySet: body.mystery_set,
      startsAt: body.starts_at
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/rosary/coordinated-sessions') {
    if ([...url.searchParams.keys()].length) throw new HttpError(404, 'Not found');
    return json(await listLiveRosaryParticipation(env.DB));
  }
  const rosaryLiveJoin = url.pathname.match(/^\/api\/admin\/rosary\/coordinated-sessions\/([^/]+)\/join$/);
  if (request.method === 'POST' && rosaryLiveJoin) {
    if (url.search) throw new HttpError(404, 'Not found');
    let sessionId;
    try { sessionId = decodeURIComponent(rosaryLiveJoin[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(sessionId)) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Coordinated join body must be a JSON object');
    const allowed = new Set(['request_id', 'account_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Coordinated join field is not allowed');
    const result = await joinRosaryCoordinatedSession(env.DB, {
      requestId: body.request_id,
      sessionId,
      accountId: body.account_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/rosary/groups') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Rosary group body must be a JSON object');
    const allowed = new Set([
      'request_id', 'creator_account_id', 'public_slug', 'display_name', 'group_kind'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Rosary group field is not allowed');
    const result = await createRosaryGroup(env.DB, {
      requestId: body.request_id,
      creatorAccountId: body.creator_account_id,
      publicSlug: body.public_slug,
      displayName: body.display_name,
      groupKind: body.group_kind
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/rosary/groups') {
    if ([...url.searchParams.keys()].some((key) => key !== 'account_id')) throw new HttpError(404, 'Not found');
    const accountId = url.searchParams.get('account_id');
    if (!accountId || !PUBLICATION_ID.test(accountId)) throw new HttpError(404, 'Not found');
    return json(await listRosaryGroupsForAccount(env.DB, accountId, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    }));
  }
  const rosaryGroupJoin = url.pathname.match(/^\/api\/admin\/rosary\/groups\/([^/]+)\/join$/);
  if (request.method === 'POST' && rosaryGroupJoin) {
    if (url.search) throw new HttpError(404, 'Not found');
    let groupId;
    try { groupId = decodeURIComponent(rosaryGroupJoin[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(groupId)) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Rosary group join body must be a JSON object');
    const allowed = new Set(['request_id', 'account_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Rosary group join field is not allowed');
    const result = await joinRosaryGroup(env.DB, {
      requestId: body.request_id,
      groupId,
      accountId: body.account_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'PUT' && url.pathname === '/api/admin/rosary/reminders') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Reminder body must be a JSON object');
    const allowed = new Set([
      'request_id', 'account_id', 'enabled', 'cadence', 'local_hour', 'timezone', 'channel',
      'quiet_hours_start', 'quiet_hours_end'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Reminder field is not allowed');
    const result = await upsertRosaryReminderPreferences(env.DB, {
      requestId: body.request_id,
      accountId: body.account_id,
      enabled: body.enabled,
      cadence: body.cadence,
      localHour: body.local_hour,
      timezone: body.timezone,
      channel: body.channel,
      quietHoursStart: body.quiet_hours_start,
      quietHoursEnd: body.quiet_hours_end
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/rosary/reminders') {
    if ([...url.searchParams.keys()].some((key) => key !== 'account_id')) throw new HttpError(404, 'Not found');
    const accountId = url.searchParams.get('account_id');
    if (!accountId || !PUBLICATION_ID.test(accountId)) throw new HttpError(404, 'Not found');
    return json(await getRosaryReminderPreferences(env.DB, accountId));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/rosary/reminders/enqueue') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Reminder enqueue body must be a JSON object');
    const allowed = new Set(['request_id', 'preference_id', 'scheduled_for', 'local_hour']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Reminder enqueue field is not allowed');
    const result = await enqueueRosaryReminderDelivery(env.DB, {
      requestId: body.request_id,
      preferenceId: body.preference_id,
      scheduledFor: body.scheduled_for,
      localHour: body.local_hour
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/rosary/reminders/delivery-runs') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Reminder delivery body must be a JSON object');
    const allowed = new Set(['request_id', 'job_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Reminder delivery field is not allowed');
    const result = await runRosaryReminderDelivery(env.DB, {
      requestId: body.request_id,
      jobId: body.job_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/family/tv/challenges') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'TV challenge body must be a JSON object');
    const allowed = new Set(['request_id', 'family_space_id', 'device_label', 'display_code', 'now']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'TV challenge field is not allowed');
    const result = await createFamilyTvPairChallenge(env.DB, {
      requestId: body.request_id,
      familySpaceId: body.family_space_id,
      deviceLabel: body.device_label,
      displayCode: body.display_code,
      now: body.now
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/family/tv/challenges/approve') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'TV approve body must be a JSON object');
    const allowed = new Set(['request_id', 'display_code', 'now']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'TV approve field is not allowed');
    const result = await approveFamilyTvPairChallenge(env.DB, {
      requestId: body.request_id,
      displayCode: body.display_code,
      now: body.now
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/family/tv/challenges/status') {
    if ([...url.searchParams.keys()].some((key) => key !== 'challenge_id')) throw new HttpError(404, 'Not found');
    const challengeId = url.searchParams.get('challenge_id');
    if (!challengeId || !PUBLICATION_ID.test(challengeId)) throw new HttpError(404, 'Not found');
    return json(await getFamilyTvPairChallengeStatus(env.DB, challengeId, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    }));
  }
  if (request.method === 'POST' && url.pathname === '/api/family/tv/grants/revoke') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'TV revoke body must be a JSON object');
    const allowed = new Set(['request_id', 'grant_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'TV revoke field is not allowed');
    const result = await revokeFamilyTvReceiverGrant(env.DB, {
      requestId: body.request_id,
      grantId: body.grant_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/parish-assistance/taxonomy') {
    if (url.search) throw new HttpError(404, 'Not found');
    return json(await getPublishedParishAssistanceTaxonomy(env.DB));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/parish-assistance/taxonomy/publish') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Taxonomy body must be a JSON object');
    const allowed = new Set(['request_id', 'version_label']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Taxonomy field is not allowed');
    const result = await publishParishAssistanceTaxonomy(env.DB, {
      requestId: body.request_id,
      versionLabel: body.version_label
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/family/tv/rooms') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'TV room body must be a JSON object');
    const allowed = new Set(['request_id', 'family_space_id', 'title', 'scheduled_for']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'TV room field is not allowed');
    const result = await createFamilyTvRoom(env.DB, {
      requestId: body.request_id,
      familySpaceId: body.family_space_id,
      title: body.title,
      scheduledFor: body.scheduled_for
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/family/tv/rooms/invite') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'TV invite body must be a JSON object');
    const allowed = new Set(['request_id', 'room_id', 'household_family_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'TV invite field is not allowed');
    const result = await inviteFamilyTvRoomHousehold(env.DB, {
      requestId: body.request_id,
      roomId: body.room_id,
      householdFamilyId: body.household_family_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/family/tv/rooms/join') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'TV join body must be a JSON object');
    const allowed = new Set(['request_id', 'room_id', 'household_family_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'TV join field is not allowed');
    const result = await requestFamilyTvRoomJoin(env.DB, {
      requestId: body.request_id,
      roomId: body.room_id,
      householdFamilyId: body.household_family_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/family/tv/rooms/admit') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'TV admit body must be a JSON object');
    const allowed = new Set(['request_id', 'room_id', 'household_family_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'TV admit field is not allowed');
    const result = await admitFamilyTvRoomHousehold(env.DB, {
      requestId: body.request_id,
      roomId: body.room_id,
      householdFamilyId: body.household_family_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/family/tv/rooms/remove') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'TV remove body must be a JSON object');
    const allowed = new Set(['request_id', 'room_id', 'household_family_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'TV remove field is not allowed');
    const result = await removeFamilyTvRoomHousehold(env.DB, {
      requestId: body.request_id,
      roomId: body.room_id,
      householdFamilyId: body.household_family_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/family/tv/rooms/lock') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'TV lock body must be a JSON object');
    const allowed = new Set(['request_id', 'room_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'TV lock field is not allowed');
    const result = await lockFamilyTvRoom(env.DB, {
      requestId: body.request_id,
      roomId: body.room_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/family/tv/rooms/close') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'TV close body must be a JSON object');
    const allowed = new Set(['request_id', 'room_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'TV close field is not allowed');
    const result = await closeFamilyTvRoom(env.DB, {
      requestId: body.request_id,
      roomId: body.room_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/family/tv/rooms/snapshot') {
    if ([...url.searchParams.keys()].some((key) => key !== 'room_id')) throw new HttpError(404, 'Not found');
    const roomId = url.searchParams.get('room_id');
    if (!roomId || !PUBLICATION_ID.test(roomId)) throw new HttpError(404, 'Not found');
    return json(await getFamilyTvRoomSnapshot(env.DB, roomId, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    }));
  }
  if (request.method === 'POST' && url.pathname === '/api/parish-assistance/delegations') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Delegation body must be a JSON object');
    const allowed = new Set(['request_id', 'grantor_subject', 'delegate_subject', 'subject_label', 'expires_at', 'now']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Delegation field is not allowed');
    const result = await createParishAssistanceDelegation(env.DB, {
      requestId: body.request_id,
      grantorSubject: body.grantor_subject,
      delegateSubject: body.delegate_subject,
      subjectLabel: body.subject_label,
      expiresAt: body.expires_at,
      now: body.now
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/parish-assistance/delegations/revoke') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Delegation revoke body must be a JSON object');
    const allowed = new Set(['request_id', 'delegation_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Delegation revoke field is not allowed');
    const result = await revokeParishAssistanceDelegation(env.DB, {
      requestId: body.request_id,
      delegationId: body.delegation_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/parish-assistance/intake/drafts') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Intake draft body must be a JSON object');
    const allowed = new Set([
      'request_id', 'taxonomy_category_id', 'requester_subject', 'subject_subject', 'for_self',
      'delegation_id', 'summary', 'preferred_contact_window', 'client_eligibility_claimed', 'now'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Intake draft field is not allowed');
    const result = await createParishTaxonomyIntakeDraft(env.DB, {
      requestId: body.request_id,
      taxonomyCategoryId: body.taxonomy_category_id,
      requesterSubject: body.requester_subject,
      subjectSubject: body.subject_subject,
      forSelf: body.for_self,
      delegationId: body.delegation_id,
      summary: body.summary,
      preferredContactWindow: body.preferred_contact_window,
      clientEligibilityClaimed: body.client_eligibility_claimed,
      now: body.now
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/parish-assistance/intake/submit') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Intake submit body must be a JSON object');
    const allowed = new Set(['request_id', 'intake_request_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Intake submit field is not allowed');
    const result = await submitParishTaxonomyIntake(env.DB, {
      requestId: body.request_id,
      intakeRequestId: body.intake_request_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/parish-assistance/intake') {
    if ([...url.searchParams.keys()].some((key) => key !== 'intake_request_id')) throw new HttpError(404, 'Not found');
    const intakeRequestId = url.searchParams.get('intake_request_id');
    if (!intakeRequestId || !PUBLICATION_ID.test(intakeRequestId)) throw new HttpError(404, 'Not found');
    return json(await getParishTaxonomyIntake(env.DB, intakeRequestId, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    }));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/myworks/volunteers/review') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Volunteer review body must be a JSON object');
    const allowed = new Set(['request_id', 'signup_id', 'decision', 'note', 'ai_eligibility_determination']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Volunteer review field is not allowed');
    const result = await reviewMyWorksVolunteerEligibility(env.DB, {
      requestId: body.request_id,
      signupId: body.signup_id,
      decision: body.decision,
      note: body.note,
      aiEligibilityDetermination: body.ai_eligibility_determination
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/myworks/volunteers/assign') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Volunteer assign body must be a JSON object');
    const allowed = new Set(['request_id', 'signup_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Volunteer assign field is not allowed');
    const result = await assignMyWorksVolunteer(env.DB, {
      requestId: body.request_id,
      signupId: body.signup_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/myworks/volunteers/withdraw') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Volunteer withdraw body must be a JSON object');
    const allowed = new Set(['request_id', 'signup_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Volunteer withdraw field is not allowed');
    const result = await withdrawMyWorksVolunteerInterest(env.DB, {
      requestId: body.request_id,
      signupId: body.signup_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/myworks/charity-gifts/preview') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Charity gift body must be a JSON object');
    const allowed = new Set(['request_id', 'opportunity_id', 'donor_subject', 'amount_minor', 'currency']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Charity gift field is not allowed');
    const result = await previewMyWorksCharityGift(env.DB, {
      requestId: body.request_id,
      opportunityId: body.opportunity_id,
      donorSubject: body.donor_subject,
      amountMinor: body.amount_minor,
      currency: body.currency
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/rosary/memorial/campaigns') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Memorial campaign body must be a JSON object');
    const allowed = new Set(['request_id', 'organization_id', 'public_slug', 'title', 'beneficiary_label', 'purpose']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Memorial campaign field is not allowed');
    const result = await createRosaryMemorialCampaign(env.DB, {
      requestId: body.request_id,
      organizationId: body.organization_id,
      publicSlug: body.public_slug,
      title: body.title,
      beneficiaryLabel: body.beneficiary_label,
      purpose: body.purpose
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/rosary/memorial/campaigns/publish') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Memorial publish body must be a JSON object');
    const allowed = new Set(['request_id', 'campaign_id', 'organization_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Memorial publish field is not allowed');
    const result = await publishRosaryMemorialCampaign(env.DB, {
      requestId: body.request_id,
      campaignId: body.campaign_id,
      organizationId: body.organization_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/rosary/memorial/checkout') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Memorial checkout body must be a JSON object');
    const allowed = new Set(['request_id', 'campaign_id', 'organization_id', 'donor_subject', 'amount_minor', 'currency', 'charge_for_prayer']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Memorial checkout field is not allowed');
    const result = await startRosaryMemorialSandboxCheckout(env.DB, {
      requestId: body.request_id,
      campaignId: body.campaign_id,
      organizationId: body.organization_id,
      donorSubject: body.donor_subject,
      amountMinor: body.amount_minor,
      currency: body.currency,
      chargeForPrayer: body.charge_for_prayer
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/rosary/memorial/confirm') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Memorial confirm body must be a JSON object');
    const allowed = new Set(['request_id', 'donation_id', 'provider_ref']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Memorial confirm field is not allowed');
    const result = await confirmRosaryMemorialSandboxDonation(env.DB, {
      requestId: body.request_id,
      donationId: body.donation_id,
      providerRef: body.provider_ref
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/rosary/memorial/refund-review') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Memorial refund body must be a JSON object');
    const allowed = new Set(['request_id', 'donation_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Memorial refund field is not allowed');
    const result = await requestRosaryMemorialRefundReview(env.DB, {
      requestId: body.request_id,
      donationId: body.donation_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/rosary/memorial/donations/status') {
    if ([...url.searchParams.keys()].some((key) => key !== 'donation_id')) throw new HttpError(404, 'Not found');
    const donationId = url.searchParams.get('donation_id');
    if (!donationId || !PUBLICATION_ID.test(donationId)) throw new HttpError(404, 'Not found');
    return json(await getRosaryMemorialDonationStatus(env.DB, donationId));
  }
  if (request.method === 'POST' && url.pathname === '/api/family/tv/media/grants') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'TV media grant body must be a JSON object');
    const allowed = new Set(['request_id', 'room_id', 'membership_id', 'endpoint_role', 'audio_route', 'source_room_id', 'now']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'TV media grant field is not allowed');
    const result = await issueFamilyTvMediaGrant(env.DB, {
      requestId: body.request_id,
      roomId: body.room_id,
      membershipId: body.membership_id,
      endpointRole: body.endpoint_role,
      audioRoute: body.audio_route,
      sourceRoomId: body.source_room_id,
      now: body.now
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/family/tv/media/audio-route') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'TV audio route body must be a JSON object');
    const allowed = new Set(['request_id', 'grant_id', 'audio_route']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'TV audio route field is not allowed');
    const result = await setFamilyTvMediaAudioRoute(env.DB, {
      requestId: body.request_id,
      grantId: body.grant_id,
      audioRoute: body.audio_route
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/family/tv/media/revoke') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'TV media revoke body must be a JSON object');
    const allowed = new Set(['request_id', 'grant_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'TV media revoke field is not allowed');
    const result = await revokeFamilyTvMediaGrant(env.DB, {
      requestId: body.request_id,
      grantId: body.grant_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/parish-assistance/responders/verify') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Responder verify body must be a JSON object');
    const allowed = new Set(['request_id', 'responder_subject', 'role_code', 'jurisdiction_label', 'expires_at', 'now']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Responder verify field is not allowed');
    const result = await verifyParishResponderCredential(env.DB, {
      requestId: body.request_id,
      responderSubject: body.responder_subject,
      roleCode: body.role_code,
      jurisdictionLabel: body.jurisdiction_label,
      expiresAt: body.expires_at,
      now: body.now
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/parish-assistance/responders/revoke') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Responder revoke body must be a JSON object');
    const allowed = new Set(['request_id', 'credential_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Responder revoke field is not allowed');
    const result = await revokeParishResponderCredential(env.DB, {
      requestId: body.request_id,
      credentialId: body.credential_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/parish-assistance/responders/disposition') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Responder disposition body must be a JSON object');
    const allowed = new Set([
      'request_id', 'intake_request_id', 'credential_id', 'disposition', 'note',
      'automatic_assignment', 'confessional_content', 'now'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Responder disposition field is not allowed');
    const result = await recordParishResponderDisposition(env.DB, {
      requestId: body.request_id,
      intakeRequestId: body.intake_request_id,
      credentialId: body.credential_id,
      disposition: body.disposition,
      note: body.note,
      automaticAssignment: body.automatic_assignment,
      confessionalContent: body.confessional_content,
      now: body.now
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/parish-assistance/routing/queue') {
    if (url.search) throw new HttpError(404, 'Not found');
    return json(await listParishRoutingQueue(env.DB));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/parish-assistance/routing/propose') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Routing propose body must be a JSON object');
    const allowed = new Set(['request_id', 'intake_request_id', 'credential_id', 'automatic_assignment', 'now']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Routing propose field is not allowed');
    const result = await proposeParishRoutingAssignment(env.DB, {
      requestId: body.request_id,
      intakeRequestId: body.intake_request_id,
      credentialId: body.credential_id,
      automaticAssignment: body.automatic_assignment,
      now: body.now
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/parish-assistance/routing/confirm') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Routing confirm body must be a JSON object');
    const allowed = new Set(['request_id', 'proposal_id', 'expected_version', 'now']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Routing confirm field is not allowed');
    const result = await confirmParishRoutingAssignment(env.DB, {
      requestId: body.request_id,
      proposalId: body.proposal_id,
      expectedVersion: body.expected_version,
      now: body.now
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/parish-assistance/routing/reassign') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Routing reassign body must be a JSON object');
    const allowed = new Set(['request_id', 'intake_request_id', 'credential_id', 'reason', 'now']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Routing reassign field is not allowed');
    const result = await reassignParishRoutingAssignment(env.DB, {
      requestId: body.request_id,
      intakeRequestId: body.intake_request_id,
      credentialId: body.credential_id,
      reason: body.reason,
      now: body.now
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/parish-assistance/scheduling/propose') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Schedule propose body must be a JSON object');
    const allowed = new Set(['request_id', 'intake_request_id', 'proposed_start_at', 'timezone']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Schedule propose field is not allowed');
    const result = await proposeParishTaxonomyAppointment(env.DB, {
      requestId: body.request_id,
      intakeRequestId: body.intake_request_id,
      proposedStartAt: body.proposed_start_at,
      timezone: body.timezone
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/parish-assistance/scheduling/accept') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Schedule accept body must be a JSON object');
    const allowed = new Set(['request_id', 'appointment_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Schedule accept field is not allowed');
    const result = await acceptParishTaxonomyAppointment(env.DB, {
      requestId: body.request_id,
      appointmentId: body.appointment_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/rosary/organizations') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Organization body must be a JSON object');
    const allowed = new Set([
      'request_id', 'founder_account_id', 'public_slug', 'display_name', 'sandbox_balance_minor', 'currency'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Organization field is not allowed');
    const result = await registerRosaryOrganization(env.DB, {
      requestId: body.request_id,
      founderAccountId: body.founder_account_id,
      publicSlug: body.public_slug,
      displayName: body.display_name,
      sandboxBalanceMinor: body.sandbox_balance_minor,
      currency: body.currency
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/rosary/organizations/grants') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Organization grant body must be a JSON object');
    const allowed = new Set(['request_id', 'organization_id', 'account_id', 'role_code']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Organization grant field is not allowed');
    const result = await grantRosaryOrganizationRole(env.DB, {
      requestId: body.request_id,
      organizationId: body.organization_id,
      accountId: body.account_id,
      roleCode: body.role_code
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/rosary/organizations/grants/revoke') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Organization revoke body must be a JSON object');
    const allowed = new Set(['request_id', 'grant_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Organization revoke field is not allowed');
    const result = await revokeRosaryOrganizationRole(env.DB, {
      requestId: body.request_id,
      grantId: body.grant_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/rosary/organizations/finance-summary') {
    if ([...url.searchParams.keys()].some((key) => !['organization_id', 'account_id'].includes(key))) {
      throw new HttpError(404, 'Not found');
    }
    const organizationId = url.searchParams.get('organization_id');
    const accountId = url.searchParams.get('account_id');
    if (!organizationId || !PUBLICATION_ID.test(organizationId) || !accountId || !PUBLICATION_ID.test(accountId)) {
      throw new HttpError(404, 'Not found');
    }
    return json(await getRosaryOrganizationFinanceSummary(env.DB, {
      organizationId,
      accountId
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    }));
  }
  if (request.method === 'POST' && url.pathname === '/api/family/tv/rooms/privacy') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'TV privacy body must be a JSON object');
    const allowed = new Set([
      'request_id', 'room_id', 'captions_enabled', 'recording_consent_required',
      'recording_active', 'recording_default_off', 'live_recording'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'TV privacy field is not allowed');
    const result = await setFamilyTvRoomPrivacy(env.DB, {
      requestId: body.request_id,
      roomId: body.room_id,
      captionsEnabled: body.captions_enabled,
      recordingConsentRequired: body.recording_consent_required,
      recordingActive: body.recording_active,
      recordingDefaultOff: body.recording_default_off,
      liveRecording: body.live_recording
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/family/tv/rooms/privacy') {
    if ([...url.searchParams.keys()].some((key) => key !== 'room_id')) throw new HttpError(404, 'Not found');
    const roomId = url.searchParams.get('room_id');
    if (!roomId || !PUBLICATION_ID.test(roomId)) throw new HttpError(404, 'Not found');
    return json(await getFamilyTvRoomPrivacy(env.DB, roomId, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    }));
  }
  if (request.method === 'POST' && url.pathname === '/api/family/tv/rooms/captions') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'TV caption body must be a JSON object');
    const allowed = new Set(['request_id', 'room_id', 'language_code', 'label', 'track_ref', 'media_bytes']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'TV caption field is not allowed');
    const result = await publishFamilyTvRoomCaption(env.DB, {
      requestId: body.request_id,
      roomId: body.room_id,
      languageCode: body.language_code,
      label: body.label,
      trackRef: body.track_ref,
      mediaBytes: body.media_bytes
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/family/tv/rooms/recording/preview') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'TV recording preview body must be a JSON object');
    const allowed = new Set(['request_id', 'room_id', 'execute_live_recording']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'TV recording preview field is not allowed');
    const result = await previewFamilyTvRoomRecording(env.DB, {
      requestId: body.request_id,
      roomId: body.room_id,
      executeLiveRecording: body.execute_live_recording
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  const listShellPublish = /^\/api\/admin\/storefronts\/(catholic-christian|hebrew-jewish)\/list-shell\/publish$/.exec(url.pathname);
  if (request.method === 'POST' && listShellPublish) {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'List shell body must be a JSON object');
    const allowed = new Set([
      'request_id', 'locale_note', 'empty_catalog_allowed', 'cart_merge_allowed', 'merge_requested',
      'discard_other_cart', 'invent_inventory', 'catalog_items_invented', 'proposed_copy_production_approved'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'List shell field is not allowed');
    const result = await publishStorefrontListShell(env.DB, {
      requestId: body.request_id,
      storefrontSlug: listShellPublish[1],
      localeNote: body.locale_note,
      emptyCatalogAllowed: body.empty_catalog_allowed,
      cartMergeAllowed: body.cart_merge_allowed,
      mergeRequested: body.merge_requested,
      discardOtherCart: body.discard_other_cart,
      inventInventory: body.invent_inventory,
      catalogItemsInvented: body.catalog_items_invented,
      proposedCopyProductionApproved: body.proposed_copy_production_approved
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  const listShellWithdraw = /^\/api\/admin\/storefronts\/(catholic-christian|hebrew-jewish)\/list-shell\/withdraw$/.exec(url.pathname);
  if (request.method === 'POST' && listShellWithdraw) {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'List shell withdraw body must be a JSON object');
    const allowed = new Set(['request_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'List shell withdraw field is not allowed');
    const result = await withdrawStorefrontListShell(env.DB, {
      requestId: body.request_id,
      storefrontSlug: listShellWithdraw[1]
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/commerce/customer-orders') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 16 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Customer order body must be a JSON object');
    const allowed = new Set([
      'request_id', 'order_ref', 'customer_subject', 'storefront_key', 'version', 'financial_state',
      'fulfillment_state', 'currency', 'merchandise_subtotal_cents', 'shipping_cents', 'tax_cents',
      'total_cents', 'lines', 'recipient_name_masked', 'recipient_email_masked', 'recipient_locality',
      'recipient_region', 'recipient_country', 'shipment_state', 'seller_display_name', 'return_eligible',
      'live_refund_executed', 'live_email_sent'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Customer order field is not allowed');
    const result = await seedCatholicCustomerOrder(env.DB, {
      requestId: body.request_id,
      orderRef: body.order_ref,
      customerSubject: body.customer_subject,
      storefrontKey: body.storefront_key,
      version: body.version,
      financialState: body.financial_state,
      fulfillmentState: body.fulfillment_state,
      currency: body.currency,
      merchandiseSubtotalCents: body.merchandise_subtotal_cents,
      shippingCents: body.shipping_cents,
      taxCents: body.tax_cents,
      totalCents: body.total_cents,
      lines: body.lines,
      recipientNameMasked: body.recipient_name_masked,
      recipientEmailMasked: body.recipient_email_masked,
      recipientLocality: body.recipient_locality,
      recipientRegion: body.recipient_region,
      recipientCountry: body.recipient_country,
      shipmentState: body.shipment_state,
      sellerDisplayName: body.seller_display_name,
      returnEligible: body.return_eligible,
      liveRefundExecuted: body.live_refund_executed,
      liveEmailSent: body.live_email_sent
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/commerce/return-reviews') {
    if (url.search) throw new HttpError(404, 'Not found');
    return json(await listCatholicReturnReviews(env.DB, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    }));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/commerce/return-reviews/decide') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Return review decision body must be a JSON object');
    const allowed = new Set(['request_id', 'review_id', 'decision', 'decision_note', 'execute_refund', 'live_refund_executed']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Return review decision field is not allowed');
    const result = await decideCatholicReturnReview(env.DB, {
      requestId: body.request_id,
      reviewId: body.review_id,
      decision: body.decision,
      decisionNote: body.decision_note,
      executeRefund: body.execute_refund,
      liveRefundExecuted: body.live_refund_executed
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/commerce/support-cases') {
    if (url.search) throw new HttpError(404, 'Not found');
    return json(await listCatholicSupportCases(env.DB, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    }));
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/commerce/support-cases/item') {
    if ([...url.searchParams.keys()].length !== 1 || !url.searchParams.has('case_id')) throw new HttpError(404, 'Not found');
    return json(await getCatholicAdminSupportCase(env.DB, url.searchParams.get('case_id'), {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    }));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/commerce/support-cases/resolve') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Support resolve body must be a JSON object');
    const allowed = new Set(['request_id', 'case_id', 'resolution_note', 'live_email_sent', 'execute_refund', 'live_refund_executed']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Support resolve field is not allowed');
    const result = await resolveCatholicSupportCase(env.DB, {
      requestId: body.request_id,
      caseId: body.case_id,
      resolutionNote: body.resolution_note,
      liveEmailSent: body.live_email_sent,
      executeRefund: body.execute_refund,
      liveRefundExecuted: body.live_refund_executed
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/commerce/technology-offerings') {
    if (url.search) throw new HttpError(404, 'Not found');
    return json(await listCatholicTechnologyOfferings(env.DB, {
      includeGated: true,
      storefrontKey: 'CATHOLIC_CHRISTIAN'
    }));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/commerce/technology-offerings') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Technology offering body must be a JSON object');
    const allowed = new Set([
      'request_id', 'slug', 'title', 'summary', 'href', 'concept_code', 'availability',
      'storefront_key', 'live_email_sent', 'live_payment_executed'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Technology offering field is not allowed');
    const result = await publishCatholicTechnologyOffering(env.DB, {
      requestId: body.request_id,
      slug: body.slug,
      title: body.title,
      summary: body.summary,
      href: body.href,
      conceptCode: body.concept_code,
      availability: body.availability,
      storefrontKey: body.storefront_key,
      liveEmailSent: body.live_email_sent,
      livePaymentExecuted: body.live_payment_executed
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/commerce/staff-orders') {
    const keys = [...url.searchParams.keys()];
    if (keys.some((key) => key !== 'storefront_key' && key !== 'fulfillment_state')) throw new HttpError(404, 'Not found');
    return json(await listCatholicStaffOrders(env.DB, {
      storefrontKey: url.searchParams.get('storefront_key') || 'CATHOLIC_CHRISTIAN',
      fulfillmentState: url.searchParams.get('fulfillment_state') || undefined
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    }));
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/commerce/staff-orders/item') {
    if ([...url.searchParams.keys()].length !== 1 || !url.searchParams.has('order_ref')) throw new HttpError(404, 'Not found');
    return json(await getCatholicStaffOrder(env.DB, url.searchParams.get('order_ref'), {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    }));
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/commerce/staff-orders/audit') {
    if ([...url.searchParams.keys()].length !== 1 || !url.searchParams.has('order_ref')) throw new HttpError(404, 'Not found');
    return json(await listCatholicStaffOrderAudit(env.DB, url.searchParams.get('order_ref'), {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    }));
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/commerce/staff-orders/fulfillment') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Staff fulfillment body must be a JSON object');
    const allowed = new Set([
      'request_id', 'order_ref', 'expected_version', 'fulfillment_state', 'note', 'staff_role',
      'storefront_key', 'target_storefront_key', 'storefront_moved', 'live_email_sent',
      'live_refund_executed', 'execute_refund'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Staff fulfillment field is not allowed');
    const result = await updateCatholicStaffFulfillment(env.DB, {
      requestId: body.request_id,
      orderRef: body.order_ref,
      expectedVersion: body.expected_version,
      fulfillmentState: body.fulfillment_state,
      note: body.note,
      staffRole: body.staff_role,
      storefrontKey: body.storefront_key,
      targetStorefrontKey: body.target_storefront_key,
      storefrontMoved: body.storefront_moved,
      liveEmailSent: body.live_email_sent,
      liveRefundExecuted: body.live_refund_executed,
      executeRefund: body.execute_refund
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/commerce/staff-orders/export') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Staff export body must be a JSON object');
    const allowed = new Set([
      'request_id', 'storefront_key', 'fulfillment_state', 'staff_role',
      'target_storefront_key', 'storefront_moved', 'live_email_sent',
      'live_refund_executed', 'execute_refund'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Staff export field is not allowed');
    const result = await exportCatholicStaffOrders(env.DB, {
      requestId: body.request_id,
      storefrontKey: body.storefront_key,
      fulfillmentState: body.fulfillment_state,
      staffRole: body.staff_role,
      targetStorefrontKey: body.target_storefront_key,
      storefrontMoved: body.storefront_moved,
      liveEmailSent: body.live_email_sent,
      liveRefundExecuted: body.live_refund_executed,
      executeRefund: body.execute_refund
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/artisans/schedules') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 16 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Schedule body must be a JSON object');
    const allowed = new Set([
      'request_id', 'participant_id', 'timezone', 'starts_at', 'ends_at', 'category', 'note'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Schedule field is not allowed');
    const result = await createArtisanScheduleEntry(env.DB, {
      requestId: body.request_id,
      participantId: body.participant_id,
      timezone: body.timezone,
      startsAt: body.starts_at,
      endsAt: body.ends_at,
      category: body.category,
      note: body.note
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/artisans/schedules') {
    if ([...url.searchParams.keys()].some((key) => key !== 'participant_id')) throw new HttpError(404, 'Not found');
    const participantId = url.searchParams.get('participant_id');
    if (!participantId || !PUBLICATION_ID.test(participantId)) throw new HttpError(404, 'Not found');
    return json(await listArtisanSchedules(env.DB, participantId));
  }
  const scheduleChange = /^\/api\/admin\/artisans\/schedules\/([^/]+)\/change-request$/.exec(url.pathname);
  if (request.method === 'POST' && scheduleChange) {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    let scheduleId;
    try { scheduleId = decodeURIComponent(scheduleChange[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(scheduleId)) throw new HttpError(404, 'Not found');
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Schedule change body must be a JSON object');
    const allowed = new Set(['request_id', 'proposed_starts_at', 'proposed_ends_at', 'reason']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Schedule change field is not allowed');
    const result = await requestArtisanScheduleChange(env.DB, {
      requestId: body.request_id,
      scheduleId,
      proposedStartsAt: body.proposed_starts_at,
      proposedEndsAt: body.proposed_ends_at,
      reason: body.reason
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/artisans/artifacts') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Artifact body must be a JSON object');
    const allowed = new Set(['request_id', 'submission_id', 'title']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Artifact field is not allowed');
    const result = await createArtisanArtifact(env.DB, {
      requestId: body.request_id,
      submissionId: body.submission_id,
      title: body.title
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/artisans/catalog-publications') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Catalog publication body must be a JSON object');
    const allowed = new Set(['request_id', 'artifact_id', 'storefront_key', 'content_classification', 'public_title']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Catalog publication field is not allowed');
    const result = await createArtisanCatalogPublication(env.DB, {
      requestId: body.request_id,
      artifactId: body.artifact_id,
      storefrontKey: body.storefront_key,
      contentClassification: body.content_classification,
      publicTitle: body.public_title
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/artisans/artifacts/rights-clear') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Rights body must be a JSON object');
    const allowed = new Set(['request_id', 'artifact_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Rights field is not allowed');
    const result = await clearArtisanArtifactRights(env.DB, {
      requestId: body.request_id,
      artifactId: body.artifact_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/artisans/catalog-publications/advance') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Advance body must be a JSON object');
    const allowed = new Set(['request_id', 'publication_id']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Advance field is not allowed');
    const result = await advanceArtisanCatalogPublication(env.DB, {
      requestId: body.request_id,
      publicationId: body.publication_id
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/artisans/catalog-sandbox-orders') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Sandbox order body must be a JSON object');
    const allowed = new Set(['request_id', 'publication_id', 'amount_cents']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Sandbox order field is not allowed');
    const result = await createArtisanSandboxOrder(env.DB, {
      requestId: body.request_id,
      publicationId: body.publication_id,
      amountCents: body.amount_cents
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/artisans/skill-assessments') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 16 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Skill assessment body must be a JSON object');
    const allowed = new Set([
      'request_id', 'participant_id', 'motor_level', 'attention_level', 'communication_level',
      'fine_motor_notes', 'accommodations'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Skill assessment field is not allowed');
    const result = await createArtisanSkillAssessment(env.DB, {
      requestId: body.request_id,
      participantId: body.participant_id,
      motorLevel: body.motor_level,
      attentionLevel: body.attention_level,
      communicationLevel: body.communication_level,
      fineMotorNotes: body.fine_motor_notes,
      accommodations: body.accommodations
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/artisans/skill-assessments') {
    if ([...url.searchParams.keys()].some((key) => key !== 'participant_id')) throw new HttpError(404, 'Not found');
    const participantId = url.searchParams.get('participant_id');
    if (!participantId || !PUBLICATION_ID.test(participantId)) throw new HttpError(404, 'Not found');
    return json(await listArtisanSkillAssessments(env.DB, participantId));
  }
  const skillSubmit = /^\/api\/admin\/artisans\/skill-assessments\/([^/]+)\/submit$/.exec(url.pathname);
  if (request.method === 'POST' && skillSubmit) {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    let assessmentId;
    try { assessmentId = decodeURIComponent(skillSubmit[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(assessmentId)) throw new HttpError(404, 'Not found');
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Skill assessment submit body must be a JSON object');
    if (Object.keys(body).some((key) => key !== 'request_id')) throw new HttpError(400, 'Skill assessment submit field is not allowed');
    const result = await submitArtisanSkillAssessment(env.DB, {
      requestId: body.request_id,
      assessmentId
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/admin/artisans/help-requests') {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    const body = await readJson(request, 16 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Help request body must be a JSON object');
    const allowed = new Set(['request_id', 'participant_id', 'assignment_id', 'channel', 'summary']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Help request field is not allowed');
    const result = await createArtisanHelpRequest(env.DB, {
      requestId: body.request_id,
      participantId: body.participant_id,
      assignmentId: body.assignment_id,
      channel: body.channel,
      summary: body.summary
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  const helpAck = /^\/api\/admin\/artisans\/help-requests\/([^/]+)\/acknowledge$/.exec(url.pathname);
  if (request.method === 'POST' && helpAck) {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    let helpId;
    try { helpId = decodeURIComponent(helpAck[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(helpId)) throw new HttpError(404, 'Not found');
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Help acknowledgment must be a JSON object');
    if (Object.keys(body).some((key) => key !== 'request_id')) throw new HttpError(400, 'Help acknowledgment field is not allowed');
    const result = await acknowledgeArtisanHelpRequest(env.DB, {
      requestId: body.request_id,
      helpId
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  const assignmentResponse = /^\/api\/admin\/artisans\/assignments\/([^/]+)\/response$/.exec(url.pathname);
  if (request.method === 'POST' && assignmentResponse) {
    if (url.search) throw new HttpError(404, 'Not found');
    requirePublicationJson(request);
    let assignmentId;
    try { assignmentId = decodeURIComponent(assignmentResponse[1]); } catch { throw new HttpError(404, 'Not found'); }
    if (!PUBLICATION_ID.test(assignmentId)) throw new HttpError(404, 'Not found');
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Assignment response must be a JSON object');
    if (Object.keys(body).some((key) => !['request_id', 'action'].includes(key))) throw new HttpError(400, 'Assignment response field is not allowed');
    const result = await respondToArtisanAssignment(env.DB, {
      requestId: body.request_id,
      assignmentId,
      action: body.action
    }, {
      subject: identity.subject,
      ownerSubject: env.SARAH_AUTH_SUB
    });
    return json(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/settings') return json(await getSettings(env.DB, env));
  if (request.method === 'PUT' && url.pathname === '/api/admin/settings') {
    const body = await readJson(request);
    return json(await saveSettings(env.DB, body, actor, env));
  }
  if (request.method === 'GET' && url.pathname === '/api/admin/orders') {
    const requestedStorefront = url.searchParams.get('storefront');
    const storefrontKey = requestedStorefront == null || requestedStorefront === '' ? undefined : {
      'catholic-christian': 'CATHOLIC_CHRISTIAN',
      'hebrew-jewish': 'HEBREW_JEWISH'
    }[requestedStorefront];
    if (requestedStorefront && !storefrontKey) throw new HttpError(404, 'Not found');
    const result = await listOrders(env.DB, {
      page: numberParameter(url, 'page'),
      status: url.searchParams.get('status') || undefined,
      storefront_key: storefrontKey
    }, env);
    return json(result);
  }
  const tracking = pathIdentifier(url.pathname, /^\/api\/admin\/orders\/([^/]+)\/tracking$/);
  if (request.method === 'POST' && tracking) {
    const body = await readJson(request, 32 * 1024);
    const existing = await getOrder(env.DB, tracking, env);
    const trackingReference = body.tracking_reference ?? body.tracking ?? null;
    const fulfillmentStatus = body.fulfillment_status || (trackingReference ? 'shipped' : existing.fulfillment_status);
    return json({order: await updateTracking(env.DB, tracking, {fulfillment_status: fulfillmentStatus, tracking_reference: trackingReference}, actor, env)});
  }
  throw new HttpError(404, 'Not found');
}

async function dispatch(request, env) {
  if (env.STAGING_ENABLED !== 'yes') throw new HttpError(503, 'Administrator staging is disabled');
  const url = new URL(request.url);
  if (url.pathname === '/health' && request.method === 'GET' && [env.ADMIN_ORIGIN, env.STOREFRONT_ORIGIN].includes(url.origin)) {
    return publicJson({ok: true, service: 'nyahsark-catalog'});
  }
  if (url.pathname === '/api/payment/webhook' && request.method === 'POST' && url.origin === env.ADMIN_ORIGIN) {
    await ready(env);
    return publicJson(await handlePaymentWebhook(env.DB, request, env));
  }
  if (url.pathname.startsWith('/api/admin/')) return adminApi(request, env, url);
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/catalog-media/')) return publicApi(request, env, url);
  if (url.origin !== exactOrigin(env.ADMIN_ORIGIN, 'Administrator origin')) throw new HttpError(404, 'Not found');
  if (url.pathname === '/config.js') return configScript(request, env);
  const asset = await adminAsset(request, env, url.pathname);
  if (asset) return asset;
  throw new HttpError(404, 'Not found');
}

function requestRouteError(request, env, error) {
  const response = routeError(error);
  try {
    const url = new URL(request.url);
    const catholicOrderRoute = (
      request.method === 'POST'
      && url.pathname === '/api/orders/support-cases'
      && !url.search
    ) || (
      ['GET', 'POST'].includes(request.method)
      && url.pathname === '/api/orders/tracking'
    );
    if (catholicOrderRoute && url.origin === env.STOREFRONT_ORIGIN) {
      const headers = new Headers(response.headers);
      headers.set('X-Storefront-Scope', CATHOLIC_PUBLIC_SCOPE);
      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers
      });
    }
  } catch {
    // Invalid request URLs retain the ordinary route-error boundary.
  }
  return response;
}

export default {
  async fetch(request, env) {
    try {
      return await dispatch(request, env);
    } catch (error) {
      const capacityError = d1DailyCapacityHttpError(error);
      if (capacityError) {
        console.warn('nyahsark_d1_daily_capacity_exhausted');
        return requestRouteError(request, env, capacityError);
      }
      if (!(error instanceof HttpError) && !Number.isInteger(error?.status)) {
        console.error('nyahsark_worker_failure', String(error?.name || 'Error').slice(0, 80), String(error?.message || error).slice(0, 500));
      }
      return requestRouteError(request, env, error);
    }
  }
};

export {
  dispatch,
  readRequestBytes as readRequestBytesForTest,
  reportPublicationBindingMismatches,
  resetEntrypointReadinessForTest
};
