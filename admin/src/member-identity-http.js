import {timingSafeEqual} from 'node:crypto';
import {HttpError, publicJson, readJson, requireOrigin, routeError} from './http.js';
import {getDesignatedFundActivity} from './church-financial-integrity-service.js';
import {managedMemberAuthReadiness} from './member-managed-auth.js';
import {acknowledgeArtisanHelpRequest} from './artisan-coaching-service.js';
import {enforceArtisanApplicationAbuse, submitArtisanApplication} from './artisan-application-service.js';
import {createArtisanAssignment, respondToArtisanAssignment} from './artisan-assignment-service.js';
import {createFamilySpace} from './family-invitation-service.js';
import {listFamilyArchiveRecords} from './family-archive-service.js';
import {listFamilyReunionExpenses} from './family-reunion-expense-service.js';
import {validateEngravingText} from './storefront-engraving-constraint-service.js';
import {readReconciliationReadiness} from './reconciliation-readiness.js';
import {assertCommerceAllowed, assertPublicationAllowed} from './calibration.js';
import {exactExecutableCommerceStorefront} from './storefront-commerce-authority.js';
import {aiAssistCapabilities} from './ai-assist.js';
import {publicCatalogScope, catholicCatalogSearch} from './catalog-scope.js';
import {CATHOLIC_STOREFRONT_ID, listStorefrontMemberships} from './storefront.js';
import {listReviewEscalations, saveReviewEscalation} from './listing-governance.js';
import {getActiveAssessment, getAssessment, getRevisionDisclosures, saveHumanReview} from './compliance.js';
import {aiBudgetPolicy, failAiInferenceBudget, getAiBudgetStatus, utcBudgetMonth} from './ai-budget.js';
import {archiveArtwork, getAdminArtwork, getNonPublicLegacyArtwork, listAdminArtworks, listNonPublicLegacyCatalog, previewDraft, restoreArtwork, saveDraftBatch, saveStoreOrder, validateDraftSnapshot} from './catalog.js';
import {calibrationMode} from './calibration.js';
import {
  admitFamilyTvRoomHousehold,
  createFamilyTvRoom,
  getFamilyTvRoomSnapshot,
  inviteFamilyTvRoomHousehold,
  closeFamilyTvRoom,
  lockFamilyTvRoom,
  removeFamilyTvRoomHousehold,
  requestFamilyTvRoomJoin
} from './familyties-tv-room-service.js';
import {
  getFamilyTvRoomPrivacy,
  previewFamilyTvRoomRecording,
  publishFamilyTvRoomCaption,
  setFamilyTvRoomPrivacy
} from './familyties-tv-privacy-service.js';
import {
  approveFamilyTvPairChallenge,
  createFamilyTvPairChallenge,
  getFamilyTvPairChallengeStatus,
  revokeFamilyTvReceiverGrant
} from './familyties-tv-pairing-service.js';
import {
  issueFamilyTvMediaGrant,
  revokeFamilyTvMediaGrant,
  setFamilyTvMediaAudioRoute
} from './familyties-tv-media-service.js';
import {
  createMyWorksEducationalResource,
  listMyWorksEducationalResources
} from './myworks-learn-service.js';
import {
  bootstrapOwner,
  changeMemberPassword,
  createMemberWithRole,
  getAppHome,
  parseSessionCookie,
  revokeMemberSession,
  signInLocal,
  verifyMemberRequest
} from './member-identity-service.js';
import {
  acceptMemberFamilyInvitation,
  addMemberCatholicCartLine,
  archiveMemberVaultDocument,
  createMemberVaultIpRecord,
  decideMemberVaultApproval,
  getMemberVaultApproval,
  getMemberVaultBackup,
  getMemberVaultIpRecord,
  getMemberVaultSearchHit,
  indexMemberVaultSearch,
  listMemberVaultApprovals,
  listMemberVaultBackups,
  listMemberVaultIpRecords,
  listMemberVaultSearch,
  openMemberVaultApproval,
  recordMemberVaultBackup,
  restoreMemberVaultDocument,
  verifyMemberVaultBackup,
  createMemberArtisanAssessment,
  createMemberArtisanHelpRequest,
  createMemberArtisanInstructionPack,
  createMemberArtisanProfile,
  assignMemberArtisanIndependentCatalog,
  createMemberArtisanIndependentArrangement,
  getMemberArtisanIndependentArrangement,
  listMemberArtisanIndependentArrangements,
  getMemberArtisanRecognition,
  listMemberArtisanRecognitions,
  offerMemberArtisanRecognition,
  setMemberArtisanRecognitionConsent,
  addMemberArtisanPortfolioItem,
  getMemberArtisanPortfolioItem,
  listMemberArtisanPortfolio,
  setMemberArtisanPortfolioConsent,
  addMemberArtisanSkillsModule,
  enrollMemberArtisanSkills,
  linkMemberArtisanAbility,
  publishMemberArtisanInstructionPack,
  publishMemberArtisanSkillsProgram,
  recordMemberArtisanSkillsProgress,
  requestMemberArtisanScheduleChange,
  createMemberArtisanScheduleEntry,
  createMemberArtisanSubmission,
  createMemberArtisanTimeEntry,
  createMemberFamilyInvitation,
  createMemberFamilyArchiveRecord,
  createMemberFamilyMedia,
  enqueueMemberFamilyOccasionNotice,
  getMemberFamilyMedia,
  getMemberFamilyOccasionNotice,
  listMemberFamilyMedia,
  listMemberFamilyOccasionNotices,
  createMemberFamilyCalendarEvent,
  createMemberFamilyHouseholdCalendarEvent,
  createMemberFamilyHouseholdMemory,
  createMemberFamilyTimelineEvent,
  createMemberFamilyComment,
  createMemberFamilyPerson,
  createMemberFamilyPost,
  createMemberFamilyRelationship,
  createMemberFamilyReunion,
  createMemberFamilyRsvp,
  createMemberMarketplaceInterest,
  createMemberMarketplaceListing,
  createMemberVaultDocument,
  createMemberVaultFolder,
  declineMemberFamilyInvitation,
  distributeMemberFamilyReunionExpense,
  getMemberArtisanAbility,
  getMemberArtisanAssessment,
  getMemberArtisanAssignment,
  getMemberArtisanHelpRequest,
  getMemberArtisanInstructionPack,
  getMemberArtisanProfile,
  getMemberArtisanSchedule,
  getMemberArtisanScheduleChange,
  getMemberArtisanSkillsEnrollment,
  getMemberArtisanSkillsModule,
  getMemberArtisanSkillsProgram,
  getMemberArtisanSkillsProgress,
  getMemberArtisanSubmission,
  getMemberArtisanTimeEntry,
  getMemberArtisanWorkspace,
  getMemberCartControl,
  getMemberCartSwitchPolicy,
  getMemberCatholicCart,
  getMemberCatholicCartLine,
  getMemberCatholicCatalogItem,
  getMemberFamilyArchiveRecord,
  getMemberFamilyBallot,
  getMemberFamilyBallotVote,
  getMemberFamilyCalendar,
  getMemberFamilyComment,
  getMemberFamilyEvent,
  getMemberFamilyForum,
  getMemberFamilyInvitation,
  getMemberFamilyMemorial,
  getMemberFamilyPerson,
  getMemberFamilyPost,
  getMemberFamilyProposal,
  getMemberFamilyRelationship,
  getMemberFamilyReunion,
  getMemberFamilyReunionExpense,
  getMemberFamilyReunionProposal,
  getMemberFamilyReunionRsvp,
  getMemberFamilyReunionVote,
  getMemberFamilyRsvp,
  getMemberFamilyHousehold,
  getMemberFamilySpace,
  getMemberFamilyTimeline,
  getMemberFamilyTree,
  getMemberMarketplace,
  getMemberMarketplaceInterest,
  getMemberMarketplaceListing,
  getMemberSandboxCheckout,
  getMemberVaultArchive,
  getMemberVaultDocument,
  getMemberVaultDocumentVersion,
  getMemberVaultFolder,
  getMemberVaultProject,
  listMemberArtisanAbilities,
  listMemberArtisanAssessments,
  listMemberArtisanAssignments,
  listMemberArtisanHelpRequests,
  listMemberArtisanInstructionPacks,
  listMemberArtisanScheduleChanges,
  listMemberArtisanSchedules,
  listMemberArtisanSkillsEnrollments,
  listMemberArtisanSkillsModules,
  listMemberArtisanSkillsPrograms,
  listMemberArtisanSkillsProgress,
  listMemberArtisanSubmissions,
  listMemberArtisanReviews,
  getMemberArtisanReview,
  reviewMemberArtisanSubmission,
  listMemberArtisanTimeEntries,
  listMemberFamilyArchiveRecords,
  listMemberFamilyHouseholdCalendar,
  listMemberFamilyHouseholdMembers,
  listMemberFamilyHouseholdMemories,
  listMemberFamilyHouseholds,
  listMemberFamilyBallots,
  listMemberFamilyInvitations,
  listMemberFamilyMemorials,
  listMemberFamilyProposals,
  listMemberFamilyReunionExpenses,
  listMemberFamilyReunions,
  listMemberFamilyTimelines,
  listMemberMarketplaceListings,
  listMemberVaultArchives,
  listMemberVaultDocumentVersions,
  listMemberVaultDocuments,
  listMemberVaultFolders,
  listMemberCatholicCatalog,
  listMemberFamily,
  listMemberSandboxCheckouts,
  listMemberVault,
  memberJourneyCards,
  openMemberFamilyBallot,
  proposeMemberFamilyReunionLocation,
  recordMemberFamilyReunionExpense,
  quoteMemberCatholicCart,
  quoteMemberCatholicConfiguration,
  listMemberCartControls,
  recordMemberCartControlEvent,
  recordMemberCartControlRecovery,
  reserveMemberCatholicSharedStock,
  runMemberStorefrontReconciliation,
  seedMemberCatholicSharedSku,
  getMemberPrivacyPreferences,
  getMemberPrivacyAccessibility,
  setMemberPrivacyPreferences,
  revokeMemberPrivacyPreferences,
  getMemberOpsHealthStatus,
  recordMemberOpsHealthSnapshot,
  recordMemberOpsHealthAlert,
  listMemberOpsHealthAlerts,
  getMemberOpsHealthAlert,
  recordMemberRollbackSmoke,
  getMemberRollbackSmoke,
  listMemberArtisanBenefits,
  listMemberArtisanBenefitsReferrals,
  getMemberArtisanBenefitsReferral,
  createMemberArtisanBenefitsReferral,
  getMemberArtisanBenefit,
  publishMemberArtisanBenefit,
  listMemberArtisanSupportGrants,
  getMemberArtisanSupportGrant,
  grantMemberArtisanSupportAccess,
  revokeMemberArtisanSupportAccess,
  listMemberArtisanSupportMessages,
  getMemberArtisanSupportMessage,
  sendMemberArtisanSupportMessage,
  listMemberArtisanEarnings,
  getMemberArtisanEarnings,
  createMemberArtisanAgreement,
  createMemberArtisanEarnings,
  listMemberArtisanTemplates,
  getMemberArtisanTemplate,
  approveMemberArtisanTemplate,
  listMemberArtisanMaterials,
  getMemberArtisanMaterial,
  reserveMemberArtisanMaterial,
  listMemberArtisanIncidents,
  getMemberArtisanIncident,
  reportMemberArtisanIncident,
  listMemberArtisanApplications,
  getMemberArtisanApplication,
  reviewMemberArtisanApplication,
  listMemberArtisanSettlements,
  getMemberArtisanSettlement,
  reconcileMemberArtisanSettlement,
  listMemberArtisanProgress,
  getMemberArtisanProgress,
  recordMemberArtisanProgress,
  removeMemberCatholicCartLine,
  respondMemberArtisanAssignment,
  rsvpMemberFamilyReunion,
  submitMemberFamilyProposal,
  sandboxMemberCheckout,
  setMemberCatholicCartLineQuantity,
  submitMemberArtisanAssessment,
  submitMemberVaultDocumentVersion,
  voteMemberFamilyBallot,
  voteMemberFamilyReunionLocation,
  applyMemberContractorQualification,
  checkMemberVerifiedCommunication,
  getMemberAccessibleMedia,
  getMemberAccessibilityFact,
  getMemberAccommodationRequest,
  getMemberVerifiedAnnouncement,
  listMemberAccessibilityFacts,
  listMemberAccessibilityParishes,
  listMemberAccessibleMediaCatalog,
  listMemberAccommodationRequests,
  listMemberSafeguardingReferrals,
  listMemberSafeguardingReports,
  listMemberSafeguardingResources,
  listMemberVerifiedAnnouncements,
  publishMemberAccessibleMedia,
  publishMemberAccessibilityFact,
  publishMemberSafeguardingResource,
  recordMemberSafeguardingReferral,
  registerMemberVerifiedAnnouncement,
  submitMemberAccommodationRequest,
  submitMemberSafeguardingReport,
  getMemberSafeguardingReferral,
  getMemberSafeguardingReport,
  getMemberSafeguardingResource,
  getMemberSacramentalCustodian,
  getMemberSacramentalRecordRequest,
  listMemberSacramentalCustodians,
  listMemberSacramentalRecordRequests,
  publishMemberSacramentalCustodian,
  submitMemberSacramentalRecordRequest,
  compareMemberCatholicCharities,
  getMemberCatholicCharity,
  getMemberCharityComparison,
  getMemberCharityInquiry,
  getMemberCharityProgram,
  listMemberCatholicCharities,
  listMemberCharityComparisons,
  listMemberCharityInquiries,
  listMemberCharityPrograms,
  publishMemberCatholicCharity,
  publishMemberCharityProgram,
  submitMemberCharityInquiry,
  getMemberCyberCheck,
  getMemberCyberGuidance,
  getMemberCyberModule,
  listMemberCyberChecks,
  listMemberCyberGuidance,
  listMemberCyberModules,
  publishMemberCyberGuidance,
  publishMemberCyberModule,
  submitMemberCyberCheck,
  getMemberToolkitGuide,
  getMemberToolkitRequest,
  getMemberToolkitResource,
  listMemberToolkitGuides,
  listMemberToolkitRequests,
  listMemberToolkitResources,
  publishMemberToolkitGuide,
  publishMemberToolkitResource,
  submitMemberToolkitRequest,
  completeMemberVolunteerTraining,
  getMemberVolunteerApplication,
  getMemberVolunteerCompletion,
  getMemberVolunteerNotification,
  getMemberVolunteerTraining,
  listMemberVolunteerApplications,
  listMemberVolunteerCompletions,
  listMemberVolunteerNotifications,
  listMemberVolunteerTraining,
  publishMemberVolunteerTraining,
  queueMemberVolunteerRenewal,
  registerMemberVolunteer,
  getMemberFactClaim,
  getMemberFactReview,
  getMemberFactSource,
  listMemberFactClaims,
  listMemberFactReviews,
  listMemberFactSources,
  publishMemberFactSource,
  recordMemberFactReview,
  submitMemberFactClaim,
  compareMemberEthicsTeachings,
  createMemberEthicsProject,
  getMemberEthicsComparison,
  getMemberEthicsDocument,
  getMemberEthicsProject,
  listMemberEthicsComparisons,
  listMemberEthicsDocuments,
  listMemberEthicsProjects,
  publishMemberEthicsDocument,
  acceptMemberSchedulingOffer,
  getMemberSchedulingOffer,
  getMemberSchedulingOffering,
  getMemberSchedulingPreparation,
  getMemberSchedulingRequest,
  listMemberSchedulingOffers,
  listMemberSchedulingOfferings,
  listMemberSchedulingPreparation,
  listMemberSchedulingRequests,
  offerMemberSchedulingSlot,
  publishMemberSchedulingOffering,
  recordMemberSchedulingPreparation,
  submitMemberSchedulingRequest,
  getMemberTribunalCase,
  getMemberTribunalDocument,
  getMemberTribunalEvent,
  getMemberTribunalGrant,
  grantMemberTribunalAccess,
  listMemberTribunalCases,
  listMemberTribunalDocuments,
  listMemberTribunalEvents,
  listMemberTribunalGrants,
  openMemberTribunalCase,
  recordMemberTribunalEvent,
  submitMemberTribunalDocument,
  compareMemberTranslationTerm,
  flagMemberTranslationIssue,
  getMemberTranslationIssue,
  getMemberTranslationProject,
  getMemberTranslationSegment,
  getMemberTranslationSource,
  getMemberTranslationTerm,
  listMemberTranslationIssues,
  listMemberTranslationProjects,
  listMemberTranslationSources,
  listMemberTranslationTerms,
  openMemberTranslationProject,
  registerMemberTranslationSource,
  resolveMemberTranslationIssue,
  createMemberHealthProject,
  getMemberHealthDirective,
  getMemberHealthFinding,
  getMemberHealthProject,
  listMemberHealthDirectives,
  listMemberHealthFindings,
  listMemberHealthProjects,
  publishMemberHealthDirective,
  recordMemberHealthFinding,
  clearMemberOciaPlan,
  createMemberOciaPlan,
  getMemberOciaInquiry,
  getMemberOciaPlan,
  getMemberOciaProgram,
  getMemberOciaTopic,
  listMemberOciaInquiries,
  listMemberOciaPlans,
  listMemberOciaPrograms,
  listMemberOciaTopics,
  publishMemberOciaProgram,
  publishMemberOciaTopic,
  submitMemberOciaInquiry,
  createMemberTriageReferral,
  decideMemberTriageReferral,
  getMemberTriageDecision,
  getMemberTriageMinistry,
  getMemberTriageReferral,
  getMemberTriageRequest,
  listMemberTriageDecisions,
  listMemberTriageMinistries,
  listMemberTriageReferrals,
  listMemberTriageRequests,
  publishMemberTriageMinistry,
  recordMemberTriageDecision,
  submitMemberTriageRequest,
  appealMemberAccommodateDecision,
  createMemberAccommodateProfile,
  getMemberAccommodatePlan,
  getMemberAccommodateProfile,
  getMemberAccommodateRequest,
  getMemberAccommodateResource,
  listMemberAccommodatePlans,
  listMemberAccommodateProfiles,
  listMemberAccommodateRequests,
  listMemberAccommodateResources,
  publishMemberAccommodateResource,
  recordMemberAccommodatePlan,
  submitMemberAccommodateRequest,
  createMemberFinanceReport,
  flagMemberFinanceAnomaly,
  getMemberFinanceAnomaly,
  getMemberFinanceBatch,
  getMemberFinanceFund,
  getMemberFinanceReport,
  importMemberFinanceBatch,
  listMemberFinanceAnomalies,
  listMemberFinanceBatches,
  listMemberFinanceFunds,
  listMemberFinanceReports,
  registerMemberFinanceFund,
  resolveMemberFinanceAnomaly,
  getMemberEcumenicalProject,
  getMemberEcumenicalReview,
  getMemberEcumenicalSource,
  listMemberEcumenicalProjects,
  listMemberEcumenicalReviews,
  listMemberEcumenicalSources,
  openMemberEcumenicalProject,
  publishMemberEcumenicalSource,
  recordMemberEcumenicalReview,
  getMemberLiteracyAttempt,
  getMemberLiteracyCourse,
  getMemberLiteracyExercise,
  getMemberLiteracyLesson,
  listMemberLiteracyAttempts,
  listMemberLiteracyCourses,
  listMemberLiteracyExercises,
  listMemberLiteracyLessons,
  publishMemberLiteracyCourse,
  publishMemberLiteracyExercise,
  publishMemberLiteracyLesson,
  submitMemberLiteracyAttempt,
  createMemberInstituteCollection,
  createMemberInstituteRecord,
  getMemberInstitute,
  getMemberInstituteCollection,
  getMemberInstituteContribution,
  getMemberInstituteEvent,
  getMemberInstituteRecord,
  listMemberInstituteCollections,
  listMemberInstituteContributions,
  listMemberInstituteEvents,
  listMemberInstituteRecords,
  listMemberInstitutes,
  recordMemberInstituteEvent,
  registerMemberInstitute,
  submitMemberInstituteContribution,
  assignMemberCrisisTask,
  declareMemberCrisisIncident,
  getMemberCrisisAlert,
  getMemberCrisisIncident,
  getMemberCrisisReport,
  getMemberCrisisTask,
  listMemberCrisisAlerts,
  listMemberCrisisIncidents,
  listMemberCrisisReports,
  listMemberCrisisTasks,
  queueMemberCrisisAlert,
  submitMemberCrisisReport,
  acceptMemberClergyOffer,
  createMemberClergyCorrespondence,
  createMemberClergyDraft,
  createMemberClergyTask,
  getMemberClergyAppointment,
  getMemberClergyCorrespondence,
  getMemberClergyDraft,
  getMemberClergyOffer,
  getMemberClergyOffice,
  getMemberClergyTask,
  listMemberClergyAppointments,
  listMemberClergyCorrespondence,
  listMemberClergyDrafts,
  listMemberClergyOffers,
  listMemberClergyOffices,
  listMemberClergyTasks,
  offerMemberClergyTime,
  registerMemberClergyOffice,
  submitMemberClergyAppointment,
  assignMemberSeminaryWork,
  enrollMemberSeminaryLearner,
  getMemberSeminaryAssignment,
  getMemberSeminaryEnrollment,
  getMemberSeminaryModule,
  getMemberSeminaryProgram,
  getMemberSeminaryResource,
  getMemberSeminaryReview,
  getMemberSeminarySubmission,
  listMemberSeminaryAssignments,
  listMemberSeminaryEnrollments,
  listMemberSeminaryModules,
  listMemberSeminaryPrograms,
  listMemberSeminaryResources,
  listMemberSeminaryReviews,
  listMemberSeminarySubmissions,
  publishMemberSeminaryModule,
  publishMemberSeminaryProgram,
  publishMemberSeminaryResource,
  recordMemberSeminaryReview,
  submitMemberSeminaryAssignment,
  classifyMemberArchiveInconsistency,
  createMemberArchiveInconsistency,
  createMemberArchiveSegment,
  getMemberArchive,
  getMemberArchiveDocument,
  getMemberArchiveInconsistency,
  getMemberArchiveReview,
  getMemberArchiveSegment,
  listMemberArchiveDocuments,
  listMemberArchiveInconsistencies,
  listMemberArchives,
  listMemberArchiveSegments,
  publishMemberArchiveDocument,
  registerMemberArchive,
  verifyMemberArchiveSegment,
  addMemberHeritageEntry,
  getMemberHeritageArtifact,
  getMemberHeritageEntry,
  getMemberHeritageInventory,
  getMemberHeritageNeed,
  getMemberHeritageSite,
  getMemberHeritageTransition,
  listMemberHeritageArtifacts,
  listMemberHeritageEntries,
  listMemberHeritageInventories,
  listMemberHeritageNeeds,
  listMemberHeritageSites,
  openMemberHeritageInventory,
  registerMemberHeritageArtifact,
  registerMemberHeritageSite,
  reportMemberHeritageNeed,
  transitionMemberHeritageNeed,
  addMemberCurialRevision,
  createMemberCurialDraft,
  createMemberCurialFinding,
  getMemberCurialDraft,
  getMemberCurialFinding,
  getMemberCurialMatter,
  getMemberCurialPrecedent,
  getMemberCurialRevision,
  listMemberCurialDrafts,
  listMemberCurialFindings,
  listMemberCurialMatters,
  listMemberCurialPrecedents,
  listMemberCurialRevisions,
  openMemberCurialMatter,
  publishMemberCurialPrecedent,
  resolveMemberCurialFinding,
  addMemberRightsEvidence,
  addMemberRightsMessage,
  addMemberRightsTerm,
  assertMemberRightsOwnership,
  decideMemberRightsPermission,
  getMemberRightsAssertion,
  getMemberRightsCheck,
  getMemberRightsEvidence,
  getMemberRightsLicense,
  getMemberRightsMessage,
  getMemberRightsPermission,
  getMemberRightsTerm,
  getMemberRightsWork,
  listMemberRightsAssertions,
  listMemberRightsChecks,
  listMemberRightsEvidence,
  listMemberRightsLicenses,
  listMemberRightsMessages,
  listMemberRightsPermissions,
  listMemberRightsTerms,
  listMemberRightsWorks,
  openMemberRightsPermission,
  registerMemberRightsLicense,
  registerMemberRightsWork,
  reviewMemberRightsAssertion,
  runMemberRightsCheck,
  addMemberAppointmentDocument,
  approveMemberAppointmentRequirementSet,
  getMemberAppointmentDocument,
  getMemberAppointmentDossier,
  getMemberAppointmentFinding,
  getMemberAppointmentGrant,
  getMemberAppointmentRequirementSet,
  getMemberAppointmentStage,
  getMemberAppointmentTransition,
  grantMemberAppointmentAccess,
  listMemberAppointmentDocuments,
  listMemberAppointmentDossiers,
  listMemberAppointmentFindings,
  listMemberAppointmentGrants,
  listMemberAppointmentQueue,
  listMemberAppointmentRequirementSets,
  listMemberAppointmentStages,
  listMemberAppointmentTransitions,
  openMemberAppointmentDossier,
  openMemberAppointmentStage,
  recordMemberAppointmentFinding,
  transitionMemberAppointmentStage,
  approveMemberSynodSynthesis,
  createMemberSynodSynthesis,
  getMemberSynodConsultation,
  getMemberSynodGrant,
  getMemberSynodMaterial,
  getMemberSynodProgress,
  getMemberSynodResponse,
  getMemberSynodSynthesis,
  grantMemberSynodParticipation,
  listMemberSynodConsultations,
  listMemberSynodGrants,
  listMemberSynodMaterials,
  listMemberSynodProgress,
  listMemberSynodResponses,
  listMemberSynodSynthesis,
  openMemberSynodConsultation,
  publishMemberSynodMaterial,
  recordMemberSynodProgress,
  submitMemberSynodResponse,
  withdrawMemberSynodResponse,
  addMemberCanonProvision,
  createMemberCanonFlag,
  disposeMemberCanonFlag,
  getMemberCanonFlag,
  getMemberCanonJurisprudence,
  getMemberCanonMatter,
  getMemberCanonProvision,
  getMemberCanonSearchRun,
  getMemberCanonSource,
  listMemberCanonFlags,
  listMemberCanonJurisprudence,
  listMemberCanonMatters,
  listMemberCanonProvisions,
  listMemberCanonSearchRuns,
  listMemberCanonSources,
  openMemberCanonMatter,
  publishMemberCanonJurisprudence,
  publishMemberCanonSource,
  searchMemberCanonLaw,
  addMemberHomilyPatristicPassage,
  addMemberHomilyScripturePassage,
  createMemberHomilyPacket,
  getMemberHomilyContext,
  getMemberHomilyEdition,
  getMemberHomilyPacket,
  getMemberHomilyPatristicPassage,
  getMemberHomilyScripturePassage,
  getMemberHomilyWork,
  listMemberHomilyContext,
  listMemberHomilyEditions,
  listMemberHomilyPackets,
  listMemberHomilyPatristicPassages,
  listMemberHomilyScripturePassages,
  listMemberHomilyWorks,
  publishMemberHomilyEdition,
  publishMemberHomilyWork,
  reviewMemberHomilyContext,
  searchMemberHomilyPatristics,
  searchMemberHomilyScripture,
  addMemberLiturgyItem,
  addMemberLiturgyPassage,
  approveMemberLiturgyPlan,
  confirmMemberLiturgyApplicability,
  createMemberLiturgyPlan,
  getMemberLiturgyItem,
  getMemberLiturgyNorm,
  getMemberLiturgyPassage,
  getMemberLiturgyPlan,
  getMemberLiturgyRun,
  listMemberLiturgyItems,
  listMemberLiturgyNorms,
  listMemberLiturgyPassages,
  listMemberLiturgyPlans,
  listMemberLiturgyRuns,
  publishMemberLiturgyNorm,
  runMemberLiturgyApplicability,
  searchMemberLiturgyNorms,
  catalogMemberSacredMusicWork,
  createMemberSacredMusicPlan,
  createMemberSacredMusicResource,
  getMemberSacredMusicEnsemble,
  getMemberSacredMusicPlan,
  getMemberSacredMusicRehearsal,
  getMemberSacredMusicResource,
  getMemberSacredMusicWork,
  listMemberSacredMusicEnsembles,
  listMemberSacredMusicPlans,
  listMemberSacredMusicRehearsals,
  listMemberSacredMusicResources,
  listMemberSacredMusicWorks,
  openMemberSacredMusicEnsemble,
  scheduleMemberSacredMusicRehearsal,
  addMemberJournalReadingItem,
  checkinMemberJournalGoal,
  createMemberJournalEntry,
  createMemberJournalGoal,
  getMemberJournalCheckin,
  getMemberJournalEntry,
  getMemberJournalGoal,
  getMemberJournalProgress,
  getMemberJournalReadingItem,
  listMemberJournalCheckins,
  listMemberJournalEntries,
  listMemberJournalGoals,
  listMemberJournalProgress,
  listMemberJournalReading,
  sealMemberJournalEntry,
  updateMemberJournalGoalStatus,
  updateMemberJournalProgress,
  createMemberEvangelPacket,
  getMemberEvangelContact,
  getMemberEvangelPacket,
  getMemberEvangelQuestion,
  getMemberEvangelReferral,
  getMemberEvangelResource,
  listMemberEvangelContacts,
  listMemberEvangelPackets,
  listMemberEvangelQuestions,
  listMemberEvangelReferrals,
  listMemberEvangelResources,
  openMemberEvangelQuestion,
  publishMemberEvangelPacket,
  publishMemberEvangelResource,
  registerMemberEvangelContact,
  submitMemberEvangelReferral,
  acknowledgeMemberVocationInquiry,
  getMemberVocationCommunity,
  getMemberVocationDirector,
  getMemberVocationInquiry,
  getMemberVocationPath,
  listMemberVocationCommunities,
  listMemberVocationDirectors,
  listMemberVocationInquiries,
  listMemberVocationPaths,
  publishMemberVocationPath,
  registerMemberVocationCommunity,
  registerMemberVocationDirector,
  submitMemberVocationInquiry,
  acceptMemberAdorationSubstitute,
  getMemberAdorationCommitment,
  getMemberAdorationOffer,
  getMemberAdorationPreference,
  getMemberAdorationReminder,
  getMemberAdorationSchedule,
  getMemberAdorationSubstitute,
  listMemberAdorationCommitments,
  listMemberAdorationOffers,
  listMemberAdorationPreferences,
  listMemberAdorationReminders,
  listMemberAdorationSchedules,
  listMemberAdorationSubstitutes,
  openMemberAdorationSchedule,
  queueMemberAdorationReminder,
  requestMemberAdorationSubstitute,
  reserveMemberAdorationHour,
  setMemberAdorationPreference,
  getMemberFacilitiesMeter,
  getMemberFacilitiesReading,
  getMemberFacilitiesReport,
  getMemberFacilitiesTransition,
  getMemberFacilitiesWorkOrder,
  ingestMemberFacilitiesReading,
  listMemberFacilitiesMeters,
  listMemberFacilitiesReadings,
  listMemberFacilitiesReports,
  listMemberFacilitiesTransitions,
  listMemberFacilitiesWorkOrders,
  openMemberFacilitiesWorkOrder,
  registerMemberFacilitiesMeter,
  submitMemberFacilitiesReport,
  transitionMemberFacilitiesWorkOrder,
  captureMemberManuscriptPage,
  createMemberManuscriptTranslation,
  getMemberManuscriptPage,
  getMemberManuscriptTranscription,
  getMemberManuscriptTranslation,
  getMemberManuscriptWork,
  ingestMemberManuscriptWork,
  listMemberManuscriptPages,
  listMemberManuscriptTranscriptions,
  listMemberManuscriptTranslations,
  listMemberManuscriptWorks,
  recordMemberManuscriptTranscription,
  verifyMemberManuscriptTranscription,
  getMemberLanguageContribution,
  getMemberLanguagePublication,
  getMemberLanguageResource,
  getMemberLanguageReview,
  listMemberLanguageContributions,
  listMemberLanguagePublications,
  listMemberLanguageResources,
  listMemberLanguageReviews,
  preserveMemberLanguageResource,
  publishMemberLanguageResourceAccess,
  reviewMemberLanguageContribution,
  submitMemberLanguageContribution,
  createMemberContractorAvailability,
  createMemberContractorCustomization,
  createMemberContractorListing,
  createMemberContractorStorefront,
  getMemberContractorAvailability,
  getMemberContractorCatalogItem,
  getMemberContractorCustomization,
  getMemberContractorListing,
  getMemberContractorProtections,
  getMemberContractorQualification,
  getMemberContractorSeller,
  getMemberContractorStorefront,
  getMemberVerifiedCheck,
  getMemberVerifiedReview,
  listMemberContractorAvailability,
  listMemberContractorCatalog,
  listMemberContractorCommunityMerchandise,
  getMemberContractorCommunityMerchandise,
  listMemberContractorCustomizations,
  listMemberContractorListings,
  listMemberContractorQualifications,
  listMemberContractorStorefronts,
  listMemberVerifiedChecks,
  listMemberVerifiedReviews,
  openMemberVerifiedReview,
  searchMemberContractorArtists,
  getMemberEngravingProfile,
  listMemberEngravingProfiles,
  previewMemberEngravingText,
  saveMemberEngravingProfile,
  checkMemberApparelOption,
  getMemberApparelOption,
  listMemberApparelOptions,
  saveMemberApparelOption,
  getMemberLeadTime,
  listMemberLeadTimes,
  saveMemberLeadTime,
  getMemberProductKind,
  listMemberProductKinds,
  saveMemberProductKind,
  getMemberProductKindVariant,
  listMemberProductKindVariants,
  saveMemberProductKindVariant,
  checkMemberMarketplaceGate,
  checkMemberOffertoryBoundary,
  getMemberPublicationTarget,
  listMemberPublicationTargets,
  saveMemberPublicationTarget,
  getMemberModuleBoundary,
  listMemberModuleBoundaries,
  expireMemberCartRetention,
  getMemberCartRetention,
  listMemberCartRetention,
  listMemberCartSwitchChecks,
  recordMemberCartSwitchCheck,
  acknowledgeMemberMtoDelay,
  getMemberMtoDelay,
  listMemberMtoDelays,
  recordMemberMtoDelay,
  getMemberQuoteProof,
  listMemberQuoteProofs,
  saveMemberQuoteProof,
  getMemberMtoQueueItem,
  listMemberMtoQueue,
  releaseMemberMtoReservation,
  expireMemberMtoReservation,
  getMemberMaterialCode,
  getMemberWorkDate,
  listMemberMaterialCodes,
  listMemberWorkDates,
  listMemberSubjectTags,
  saveMemberSubjectTags
} from './website-journey-service.js';
import {createMyWorksProfile, getMyWorksProfile} from './myworks-profile-service.js';
import {
  cancelMyWorksPastoralRequest,
  createMyWorksPastoralRequest,
  getMyWorksPastoralRequest,
  listMyWorksPastoralRequests
} from './myworks-pastoral-request-service.js';
import {
  createMyWorksPrayerIntention,
  getPrivateMyWorksPrayerIntention,
  listPrivateMyWorksPrayerIntentions
} from './myworks-prayer-intention-service.js';
import {getPublicMyWorksChurch, listPublicMyWorksChurches} from './myworks-church-service.js';
import {
  getMyWorksOpportunityPublic,
  listMyWorksOpportunityPublic
} from './myworks-opportunity-public-service.js';
import {
  createPrivateMyWorksVolunteerSignup,
  getPrivateMyWorksVolunteerSignup,
  listPrivateMyWorksVolunteerSignups
} from './myworks-mercy-opportunity-service.js';
import {cancelPrivateMyWorksVolunteerSignup} from './myworks-volunteer-review-service.js';
import {
  clearOffertoryHomeParish,
  getOffertoryHomeParish,
  listOffertorySavedParishes,
  removeOffertorySavedParish,
  saveOffertoryParish,
  setOffertoryHomeParish
} from './offertory-home-parish-service.js';
import {
  getOffertoryPrivacyPreferences,
  revokeOffertoryPrivacyConsents,
  updateOffertoryPrivacyPreferences
} from './offertory-privacy-preferences-service.js';
import {
  cancelPastoralRequest as cancelMemberOffertoryPastoralRequest,
  getPastoralRequest as getMemberOffertoryPastoralRequest,
  listPastoralRequests as listMemberOffertoryPastoralRequests,
  submitPastoralRequest as submitMemberOffertoryPastoralRequest
} from './offertory-pastoral-resource-service.js';
import {getRosaryAccount} from './rosary-account-service.js';
import {
  getPrivateRosaryPrayerSession,
  listPrivateRosaryPrayerSessions,
  startPrivateRosaryPrayerSession
} from './rosary-prayer-service.js';
import {listParishServiceCategories} from './parish-assistance-category-service.js';
import {
  cancelParishAssistanceRequest,
  createParishAssistanceRequest,
  getParishAssistanceRequest,
  listParishAssistanceRequests
} from './parish-assistance-request-service.js';
import {listPrivateParishRequestStatusEvents} from './parish-assistance-status-service.js';
import {
  getCatholicCustomerOperation,
  getCatholicCustomerOrder,
  decideCatholicReturnReview,
  listCatholicReturnReviews,
  requestCatholicReturnReview,
  seedCatholicCustomerOrder
} from './storefront-customer-order-service.js';
import {
  addCatholicMemberSupportMessage,
  addSupportCaseMessage,
  getCatholicAdminSupportCase,
  getCatholicMemberSupportCase,
  listCatholicSupportCases,
  listCatholicOrderShipments,
  createOrderShipment,
  getCatholicOrderShipmentStatus,
  publicShipmentStatusContract,
  getPublicSupportCase,
  openCatholicMemberSupportCase,
  openPublicSupportCase,
  openPublicSupportCaseIntake,
  openSupportCase,
  addPublicSupportCaseMessage,
  resolveCatholicSupportCase
} from './storefront-order-support-service.js';
import {
  listCatholicTechnologyOfferings,
  publishCatholicTechnologyOffering
} from './storefront-technology-offering-service.js';
import {
  getStorefrontListShell,
  publishStorefrontListShell,
  withdrawStorefrontListShell
} from './storefront-list-shell-service.js';
import {
  executeStorefrontMembershipOrder,
  getStorefrontMembershipOrder
} from './storefront-membership-ordering-service.js';
import {executeStorefrontMembershipLifecycle} from './storefront-membership-lifecycle-service.js';
import {executeStorefrontMembershipSeo} from './storefront-membership-seo-service.js';
import {approveStorefrontQuoteProof, priceStorefrontQuoteProof} from './storefront-quote-proof-service.js';
import {bindApprovedQuoteProofToCheckout} from './storefront-quote-proof-checkout-service.js';
import {buildCheckoutContext, upsertCheckoutShippingOption, upsertCheckoutTaxProfile} from './storefront-checkout-context-service.js';
import {approveArtisanEarningsEntry, listArtisanEarnings} from './artisan-earnings-service.js';
import {listArtisanSubmissions} from './artisan-submission-service.js';
import {reserveMtoCapacity, setMembershipStockPolicy, upsertMtoCapacitySlot, upsertMtoMaterialPool} from './storefront-stock-mto-service.js';
import {advanceArtisanCatalogPublication, clearArtisanArtifactRights, createArtisanArtifact, createArtisanCatalogPublication} from './artisan-catalog-bridge-service.js';
import {
  exportCatholicStaffOrders,
  getCatholicStaffOrder,
  listCatholicStaffOrderAudit,
  listCatholicStaffOrders,
  updateCatholicStaffFulfillment
} from './storefront-staff-order-admin-service.js';
import {
  getCatholicMemberOrderConfirmation,
  queueCatholicSnapshotConfirmation,
  retryCatholicSnapshotConfirmation
} from './storefront-snapshot-confirmation-service.js';
import {
  createCatholicSnapshotShipment,
  getCatholicMemberOrderShipment
} from './storefront-snapshot-shipment-service.js';

const WRITE = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);
const MEMBER_PATHS = new Set([
  '/api/app/session',
  '/api/app/session/auth-readiness',
  '/api/app/home',
  '/api/app/bootstrap',
  '/api/app/members',
  '/api/app/password-change',
  '/api/app/offertory/saved-parishes',
  '/api/app/offertory/saved-parish',
  '/api/app/offertory/saved-parishes/remove',
  '/api/app/offertory/home-parish',
  '/api/app/offertory/home-parish/clear',
  '/api/app/offertory/pastoral-requests',
  '/api/app/offertory/pastoral-request',
  '/api/app/offertory/pastoral-request/cancel',
  '/api/app/offertory/privacy-preferences',
  '/api/app/offertory/privacy-preferences/revoke',
  '/api/app/rosary/account',
  '/api/app/rosary/prayer-sessions',
  '/api/app/rosary/prayer-session',
  '/api/app/parish-assistance/categories',
  '/api/app/parish-assistance/requests',
  '/api/app/parish-assistance/request',
  '/api/app/parish-assistance/request/status-events',
  '/api/app/parish-assistance/request/cancel',
  '/api/app/myworks/profile',
  '/api/app/myworks/profile/detail',
  '/api/app/myworks/requests',
  '/api/app/myworks/request',
  '/api/app/myworks/request/cancel',
  '/api/app/myworks/intentions',
  '/api/app/myworks/intention',
  '/api/app/myworks/resources',
  '/api/app/myworks/churches',
  '/api/app/myworks/church',
  '/api/app/myworks/opportunities',
  '/api/app/myworks/opportunity',
  '/api/app/myworks/volunteer-signups',
  '/api/app/myworks/volunteer-signup',
  '/api/app/myworks/volunteer-signup/cancel',
  '/api/app/cart',
  '/api/app/cart/lines',
  '/api/app/cart/lines/quantity',
  '/api/app/cart/lines/remove',
  '/api/app/cart/quote',
  '/api/app/cart/switch',
  '/api/app/cart/switch/checks',
  '/api/app/cart/controls',
  '/api/app/cart/controls/item',
  '/api/app/cart/controls/reserve',
  '/api/app/cart/controls/quote',
  '/api/app/cart/controls/event',
  '/api/app/cart/controls/recovery',
  '/api/app/cart/controls/reconcile',
  '/api/app/cart/retention',
  '/api/app/cart/retention/run',
  '/api/app/privacy/preferences',
  '/api/app/privacy/preferences/revoke',
  '/api/app/privacy/accessibility',
  '/api/app/ops-health/status',
  '/api/app/ops-health/calibration',
  '/api/app/ops-health/snapshots',
  '/api/app/ops-health/alerts',
  '/api/app/ops-health/alert',
  '/api/app/ops-health/rollback-smoke',
  '/api/app/catalog',
  '/api/app/catalog/legacy-count',
  '/api/app/catalog/legacy-item',
  '/api/app/catalog/public-scope',
  '/api/app/catalog/membership-count',
  '/api/app/catalog/search-scope',
  '/api/app/orders/commerce-storefront',
  '/api/app/catalog/item',
  '/api/app/catalog/tags',
  '/api/app/catalog/list-shell',
  '/api/app/catalog/list-shell/withdraw',
  '/api/app/catalog/order',
  '/api/app/catalog/lifecycle',
  '/api/app/catalog/seo',
  '/api/app/checkouts',
  '/api/app/checkout',
  '/api/app/orders/item',
  '/api/app/orders/return-reviews',
  '/api/app/orders/return-reviews/decision',
  '/api/app/orders/operation',
  '/api/app/orders/support-case',
  '/api/app/orders/support-cases',
  '/api/app/orders/support-cases/item',
  '/api/app/orders/support-cases/messages',
  '/api/app/orders/support-cases/staff-notes',
  '/api/app/orders/support-cases/open',
  '/api/app/orders/support-cases/shipment-messages',
  '/api/app/orders/support-cases/shipment-cases',
  '/api/app/orders/support-cases/shipment-intake',
  '/api/app/orders/support-cases/shipment-lookup',
  '/api/app/orders/support-cases/resolve',
  '/api/app/orders/staff',
  '/api/app/orders/staff/item',
  '/api/app/orders/staff/audit',
  '/api/app/orders/staff/fulfillment',
  '/api/app/orders/staff/export',
  '/api/app/orders/confirmation',
  '/api/app/orders/confirmations',
  '/api/app/orders/confirmations/retry',
  '/api/app/orders/shipment',
  '/api/app/orders/shipments',
  '/api/app/orders/shipment-records',
  '/api/app/orders/shipment-status',
  '/api/app/orders/snapshots',
  '/api/app/orders/engraving',
  '/api/app/orders/engraving/profile',
  '/api/app/orders/engraving/preview',
  '/api/app/orders/engraving/validate',
  '/api/app/orders/review-escalations',
  '/api/app/orders/assessments',
  '/api/app/orders/assessments/active',
  '/api/app/orders/assessments/review',
  '/api/app/orders/disclosures',
  '/api/app/orders/archive',
  '/api/app/orders/archive/restore',
  '/api/app/orders/archive/preview',
  '/api/app/orders/archive/list',
  '/api/app/orders/archive/draft',
  '/api/app/orders/reconciliation',
  '/api/app/orders/store-order',
  '/api/app/orders/draft-check',
  '/api/app/orders/ai-budget',
  '/api/app/orders/ai-budget/policy',
  '/api/app/orders/ai-budget/month',
  '/api/app/orders/ai-assist/capabilities',
  '/api/app/orders/ai-budget/fail',
  '/api/app/orders/apparel',
  '/api/app/orders/apparel/option',
  '/api/app/orders/apparel/check',
  '/api/app/orders/lead-times',
  '/api/app/orders/lead-time',
  '/api/app/orders/product-kinds',
  '/api/app/orders/product-kind',
  '/api/app/orders/variants',
  '/api/app/orders/variant',
  '/api/app/orders/boundaries',
  '/api/app/orders/boundary',
  '/api/app/orders/boundaries/catholic-only',
  '/api/app/orders/boundaries/marketplace',
  '/api/app/orders/boundaries/publication-targets',
  '/api/app/orders/boundaries/publication-target',
  '/api/app/orders/delays',
  '/api/app/orders/delay',
  '/api/app/orders/delays/acknowledge',
  '/api/app/orders/proofs',
  '/api/app/orders/proofs/price',
  '/api/app/orders/proofs/approve',
  '/api/app/orders/proofs/bind',
  '/api/app/orders/shipping-options',
  '/api/app/orders/tax-profiles',
  '/api/app/orders/checkout-contexts',
  '/api/app/orders/proof',
  '/api/app/orders/queue',
  '/api/app/orders/queue/item',
  '/api/app/orders/queue/release',
  '/api/app/orders/queue/expire',
  '/api/app/orders/materials',
  '/api/app/orders/material',
  '/api/app/orders/work-dates',
  '/api/app/orders/holds',
  '/api/app/orders/stock-policies',
  '/api/app/orders/work-date',
  '/api/app/technology-offerings',
  '/api/app/family',
  '/api/app/family/invitations',
  '/api/app/family/invitation',
  '/api/app/family/invitations/accept',
  '/api/app/family/invitations/decline',
  '/api/app/family/tree',
  '/api/app/family/calendar',
  '/api/app/family/households',
  '/api/app/family/household',
  '/api/app/family/household/calendar',
  '/api/app/family/household/members',
  '/api/app/family/household/memories',
  '/api/app/family/event',
  '/api/app/family/person',
  '/api/app/family/post',
  '/api/app/family/space',
  '/api/app/family/tv/rooms',
  '/api/app/family/tv/rooms/snapshot',
  '/api/app/family/tv/rooms/invite',
  '/api/app/family/tv/rooms/join',
  '/api/app/family/tv/rooms/admit',
  '/api/app/family/tv/rooms/lock',
  '/api/app/family/tv/rooms/close',
  '/api/app/family/tv/rooms/remove',
  '/api/app/family/tv/rooms/privacy',
  '/api/app/family/tv/rooms/captions',
  '/api/app/family/tv/rooms/recording-preview',
  '/api/app/family/tv/pairing',
  '/api/app/family/tv/pairing/approve',
  '/api/app/family/tv/pairing/revoke',
  '/api/app/family/tv/pairing/status',
  '/api/app/family/tv/media/grants',
  '/api/app/family/tv/media/audio-route',
  '/api/app/family/tv/media/revoke',
  '/api/app/family/relationship',
  '/api/app/family/comment',
  '/api/app/family/people',
  '/api/app/family/relationships',
  '/api/app/family/forum',
  '/api/app/family/comments',
  '/api/app/family/rsvp',
  '/api/app/family/reunions',
  '/api/app/family/reunion',
  '/api/app/family/reunions/locations',
  '/api/app/family/reunions/location',
  '/api/app/family/reunions/votes',
  '/api/app/family/reunions/vote',
  '/api/app/family/reunions/rsvp',
  '/api/app/family/reunions/expenses',
  '/api/app/family/reunions/expenses/ledger',
  '/api/app/family/reunions/expense',
  '/api/app/family/reunions/expenses/distribute',
  '/api/app/family/proposals',
  '/api/app/family/proposal',
  '/api/app/family/archive',
  '/api/app/family/archive/record',
  '/api/app/family/archive/by-type',
  '/api/app/family/media',
  '/api/app/family/media/item',
  '/api/app/family/occasions',
  '/api/app/family/occasions/item',
  '/api/app/family/memorials',
  '/api/app/family/memorial',
  '/api/app/family/timelines',
  '/api/app/family/timeline',
  '/api/app/family/ballots',
  '/api/app/family/ballot',
  '/api/app/family/ballots/votes',
  '/api/app/family/ballots/vote',
  '/api/app/artisan/workspace',
  '/api/app/artisan/assignments',
  '/api/app/artisan/assignments/respond',
  '/api/app/artisan/assignments/owner-decision',
  '/api/app/artisan/times',
  '/api/app/artisan/submissions',
  '/api/app/artisan/submissions/queue',
  '/api/app/artisan/submission',
  '/api/app/artisan/reviews',
  '/api/app/artisan/artifacts',
  '/api/app/artisan/artifacts/publications',
  '/api/app/artisan/artifacts/publications/content-review',
  '/api/app/artisan/artifacts/publications/approve',
  '/api/app/artisan/artifacts/publications/catalog-approve',
  '/api/app/artisan/artifacts/rights-clear',
  '/api/app/artisan/review',
  '/api/app/artisan/assignment',
  '/api/app/artisan/time',
  '/api/app/artisan/helps',
  '/api/app/artisan/helps/acknowledge',
  '/api/app/artisan/help',
  '/api/app/artisan/schedules',
  '/api/app/artisan/schedule',
  '/api/app/artisan/schedules/changes',
  '/api/app/artisan/schedules/change',
  '/api/app/artisan/profile',
  '/api/app/artisan/assessments',
  '/api/app/artisan/assessment',
  '/api/app/artisan/abilities',
  '/api/app/artisan/ability',
  '/api/app/artisan/instructions',
  '/api/app/artisan/instruction',
  '/api/app/artisan/assessments/submit',
  '/api/app/artisan/instructions/publish',
  '/api/app/artisan/skills/programs',
  '/api/app/artisan/skills/program',
  '/api/app/artisan/skills/enrollments',
  '/api/app/artisan/skills/enrollment',
  '/api/app/artisan/skills/modules',
  '/api/app/artisan/skills/module',
  '/api/app/artisan/skills/progress',
  '/api/app/artisan/skills/progress/item',
  '/api/app/artisan/independent-agreements',
  '/api/app/artisan/independent-agreement',
  '/api/app/artisan/independent-agreements/catalog',
  '/api/app/artisan/recognitions',
  '/api/app/artisan/recognition',
  '/api/app/artisan/recognitions/consent',
  '/api/app/artisan/portfolio',
  '/api/app/artisan/portfolio/item',
  '/api/app/artisan/portfolio/consent',
  '/api/app/artisan/benefits',
  '/api/app/artisan/benefit',
  '/api/app/artisan/benefits/referrals',
  '/api/app/artisan/benefits/referral',
  '/api/app/artisan/support-grants',
  '/api/app/artisan/support-grants/revoke',
  '/api/app/artisan/support-grant',
  '/api/app/artisan/support-messages',
  '/api/app/artisan/support-message',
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
  '/api/app/artisan/applications',
  '/api/app/artisan/application',
  '/api/app/artisan/inquiry',
  '/api/app/artisan/settlements',
  '/api/app/artisan/settlement',
  '/api/app/artisan/progress',
  '/api/app/artisan/progress/item',
  '/api/app/marketplace',
  '/api/app/marketplace/listings',
  '/api/app/marketplace/listing',
  '/api/app/marketplace/interest',
  '/api/app/vault',
  '/api/app/vault/folders',
  '/api/app/vault/documents',
  '/api/app/vault/folder',
  '/api/app/vault/document',
  '/api/app/vault/document/versions',
  '/api/app/vault/document/version',
  '/api/app/vault/document/submit',
  '/api/app/vault/document/archive',
  '/api/app/vault/document/restore',
  '/api/app/vault/archives',
  '/api/app/vault/archive',
  '/api/app/vault/backups',
  '/api/app/vault/backup',
  '/api/app/vault/backups/verify',
  '/api/app/vault/approvals',
  '/api/app/vault/approval',
  '/api/app/vault/approvals/decide',
  '/api/app/vault/search',
  '/api/app/vault/search/index',
  '/api/app/vault/search/hit',
  '/api/app/vault/ip',
  '/api/app/vault/ip/records',
  '/api/app/vault/ip/record',
  '/api/app/vault/project',
  '/api/app/contractor/applications',
  '/api/app/contractor/application',
  '/api/app/contractor/storefronts',
  '/api/app/contractor/storefront',
  '/api/app/contractor/listings',
  '/api/app/contractor/listing',
  '/api/app/contractor/customizations',
  '/api/app/contractor/customization',
  '/api/app/contractor/availabilities',
  '/api/app/contractor/availability',
  '/api/app/contractor/catalog',
  '/api/app/contractor/catalog/item',
  '/api/app/contractor/community-merchandise',
  '/api/app/contractor/community-merchandise/item',
  '/api/app/contractor/artists',
  '/api/app/contractor/seller',
  '/api/app/contractor/protections',
  '/api/app/verified/checks',
  '/api/app/verified/check',
  '/api/app/verified/reviews',
  '/api/app/verified/review',
  '/api/app/verified/announcements',
  '/api/app/verified/announcement',
  '/api/app/accessibility/parish',
  '/api/app/accessibility/facts',
  '/api/app/accessibility/fact',
  '/api/app/accessibility/media',
  '/api/app/accessibility/requests',
  '/api/app/accessibility/request',
  '/api/app/accessibility/parishes',
  '/api/app/accessibility/captions',
  '/api/app/safeguarding/reports',
  '/api/app/safeguarding/report',
  '/api/app/safeguarding/resources',
  '/api/app/safeguarding/resource',
  '/api/app/safeguarding/referrals',
  '/api/app/safeguarding/referral',
  '/api/app/sacramental-records/custodians',
  '/api/app/sacramental-records/custodian',
  '/api/app/sacramental-records/requests',
  '/api/app/sacramental-records/request',
  '/api/app/catholic-charities',
  '/api/app/catholic-charities/charity',
  '/api/app/catholic-charities/programs',
  '/api/app/catholic-charities/program',
  '/api/app/catholic-charities/comparisons',
  '/api/app/catholic-charities/comparison',
  '/api/app/catholic-charities/inquiries',
  '/api/app/catholic-charities/inquiry',
  '/api/app/cyber-coach/modules',
  '/api/app/cyber-coach/module',
  '/api/app/cyber-coach/guidance',
  '/api/app/cyber-coach/guide',
  '/api/app/cyber-coach/checks',
  '/api/app/cyber-coach/check',
  '/api/app/support-toolkit/resources',
  '/api/app/support-toolkit/resource',
  '/api/app/support-toolkit/guides',
  '/api/app/support-toolkit/guide',
  '/api/app/support-toolkit/requests',
  '/api/app/support-toolkit/request',
  '/api/app/volunteer/applications',
  '/api/app/volunteer/application',
  '/api/app/volunteer/training',
  '/api/app/volunteer/module',
  '/api/app/volunteer/completions',
  '/api/app/volunteer/completion',
  '/api/app/volunteer/notifications',
  '/api/app/volunteer/notification',
  '/api/app/fact-checker/claims',
  '/api/app/fact-checker/claim',
  '/api/app/fact-checker/sources',
  '/api/app/fact-checker/source',
  '/api/app/fact-checker/reviews',
  '/api/app/fact-checker/review',
  '/api/app/ethics/projects',
  '/api/app/ethics/project',
  '/api/app/ethics/documents',
  '/api/app/ethics/document',
  '/api/app/ethics/comparisons',
  '/api/app/ethics/comparison',
  '/api/app/sacramental-scheduling/requests',
  '/api/app/sacramental-scheduling/request',
  '/api/app/sacramental-scheduling/offerings',
  '/api/app/sacramental-scheduling/offering',
  '/api/app/sacramental-scheduling/preparation',
  '/api/app/sacramental-scheduling/item',
  '/api/app/sacramental-scheduling/offers',
  '/api/app/sacramental-scheduling/offer',
  '/api/app/sacramental-scheduling/accept',
  '/api/app/tribunal/cases',
  '/api/app/tribunal/case',
  '/api/app/tribunal/grants',
  '/api/app/tribunal/grant',
  '/api/app/tribunal/documents',
  '/api/app/tribunal/document',
  '/api/app/tribunal/events',
  '/api/app/tribunal/event',
  '/api/app/translation/sources',
  '/api/app/translation/source',
  '/api/app/translation/projects',
  '/api/app/translation/project',
  '/api/app/translation/segment',
  '/api/app/translation/terms',
  '/api/app/translation/term',
  '/api/app/translation/issues',
  '/api/app/translation/issue',
  '/api/app/translation/resolve',
  '/api/app/healthcare-ethics/projects',
  '/api/app/healthcare-ethics/project',
  '/api/app/healthcare-ethics/directives',
  '/api/app/healthcare-ethics/directive',
  '/api/app/healthcare-ethics/findings',
  '/api/app/healthcare-ethics/finding',
  '/api/app/ocia/topics',
  '/api/app/ocia/topic',
  '/api/app/ocia/programs',
  '/api/app/ocia/program',
  '/api/app/ocia/plans',
  '/api/app/ocia/plan',
  '/api/app/ocia/plans/clear',
  '/api/app/ocia/inquiries',
  '/api/app/ocia/inquiry',
  '/api/app/assistance-triage/requests',
  '/api/app/assistance-triage/request',
  '/api/app/assistance-triage/ministries',
  '/api/app/assistance-triage/ministry',
  '/api/app/assistance-triage/decisions',
  '/api/app/assistance-triage/decision',
  '/api/app/assistance-triage/referrals',
  '/api/app/assistance-triage/referral',
  '/api/app/assistance-triage/referrals/decide',
  '/api/app/disability-accommodation/profiles',
  '/api/app/disability-accommodation/profile',
  '/api/app/disability-accommodation/requests',
  '/api/app/disability-accommodation/request',
  '/api/app/disability-accommodation/plans',
  '/api/app/disability-accommodation/plan',
  '/api/app/disability-accommodation/appeals',
  '/api/app/disability-accommodation/resources',
  '/api/app/disability-accommodation/resource',
  '/api/app/financial-integrity/batches',
  '/api/app/financial-integrity/batch',
  '/api/app/financial-integrity/reports',
  '/api/app/financial-integrity/report',
  '/api/app/financial-integrity/anomalies',
  '/api/app/financial-integrity/anomaly',
  '/api/app/financial-integrity/anomalies/resolve',
  '/api/app/financial-integrity/funds',
  '/api/app/financial-integrity/fund',
  '/api/app/financial-integrity/fund/activity',
  '/api/app/ecumenical-research/projects',
  '/api/app/ecumenical-research/project',
  '/api/app/ecumenical-research/sources',
  '/api/app/ecumenical-research/source',
  '/api/app/ecumenical-research/reviews',
  '/api/app/ecumenical-research/review',
  '/api/app/ai-literacy/courses',
  '/api/app/ai-literacy/course',
  '/api/app/ai-literacy/lessons',
  '/api/app/ai-literacy/lesson',
  '/api/app/ai-literacy/exercises',
  '/api/app/ai-literacy/exercise',
  '/api/app/ai-literacy/attempts',
  '/api/app/ai-literacy/attempt',
  '/api/app/institute-knowledge/institutes',
  '/api/app/institute-knowledge/institute',
  '/api/app/institute-knowledge/collections',
  '/api/app/institute-knowledge/collection',
  '/api/app/institute-knowledge/records',
  '/api/app/institute-knowledge/record',
  '/api/app/institute-knowledge/contributions',
  '/api/app/institute-knowledge/contribution',
  '/api/app/institute-knowledge/preservation',
  '/api/app/institute-knowledge/event',
  '/api/app/crisis-coordination/reports',
  '/api/app/crisis-coordination/report',
  '/api/app/crisis-coordination/incidents',
  '/api/app/crisis-coordination/incident',
  '/api/app/crisis-coordination/alerts',
  '/api/app/crisis-coordination/alert',
  '/api/app/crisis-coordination/tasks',
  '/api/app/crisis-coordination/task',
  '/api/app/clergy-office/offices',
  '/api/app/clergy-office/office',
  '/api/app/clergy-office/appointments',
  '/api/app/clergy-office/appointment',
  '/api/app/clergy-office/offers',
  '/api/app/clergy-office/offer',
  '/api/app/clergy-office/accept',
  '/api/app/clergy-office/correspondence',
  '/api/app/clergy-office/item',
  '/api/app/clergy-office/drafts',
  '/api/app/clergy-office/draft',
  '/api/app/clergy-office/tasks',
  '/api/app/clergy-office/task',
  '/api/app/seminary-formation/programs',
  '/api/app/seminary-formation/program',
  '/api/app/seminary-formation/enrollments',
  '/api/app/seminary-formation/enrollment',
  '/api/app/seminary-formation/modules',
  '/api/app/seminary-formation/module',
  '/api/app/seminary-formation/assignments',
  '/api/app/seminary-formation/assignment',
  '/api/app/seminary-formation/submissions',
  '/api/app/seminary-formation/submission',
  '/api/app/seminary-formation/reviews',
  '/api/app/seminary-formation/review',
  '/api/app/seminary-formation/resources',
  '/api/app/seminary-formation/resource',
  '/api/app/archive-verification/archives',
  '/api/app/archive-verification/archive',
  '/api/app/archive-verification/documents',
  '/api/app/archive-verification/document',
  '/api/app/archive-verification/segments',
  '/api/app/archive-verification/segment',
  '/api/app/archive-verification/verify',
  '/api/app/archive-verification/review',
  '/api/app/archive-verification/inconsistencies',
  '/api/app/archive-verification/inconsistency',
  '/api/app/archive-verification/classify',
  '/api/app/heritage-preservation/sites',
  '/api/app/heritage-preservation/site',
  '/api/app/heritage-preservation/artifacts',
  '/api/app/heritage-preservation/artifact',
  '/api/app/heritage-preservation/needs',
  '/api/app/heritage-preservation/need',
  '/api/app/heritage-preservation/transition',
  '/api/app/heritage-preservation/inventories',
  '/api/app/heritage-preservation/inventory',
  '/api/app/heritage-preservation/entries',
  '/api/app/heritage-preservation/entry',
  '/api/app/curial-drafting/matters',
  '/api/app/curial-drafting/matter',
  '/api/app/curial-drafting/drafts',
  '/api/app/curial-drafting/draft',
  '/api/app/curial-drafting/revisions',
  '/api/app/curial-drafting/revision',
  '/api/app/curial-drafting/precedents',
  '/api/app/curial-drafting/precedent',
  '/api/app/curial-drafting/findings',
  '/api/app/curial-drafting/finding',
  '/api/app/curial-drafting/resolve',
  '/api/app/archive-rights/works',
  '/api/app/archive-rights/work',
  '/api/app/archive-rights/assertions',
  '/api/app/archive-rights/assertion',
  '/api/app/archive-rights/evidence',
  '/api/app/archive-rights/record',
  '/api/app/archive-rights/review',
  '/api/app/archive-rights/permissions',
  '/api/app/archive-rights/permission',
  '/api/app/archive-rights/messages',
  '/api/app/archive-rights/message',
  '/api/app/archive-rights/decide',
  '/api/app/archive-rights/licenses',
  '/api/app/archive-rights/license',
  '/api/app/archive-rights/terms',
  '/api/app/archive-rights/term',
  '/api/app/archive-rights/checks',
  '/api/app/archive-rights/check',
  '/api/app/appointment-dossiers/dossiers',
  '/api/app/appointment-dossiers/dossier',
  '/api/app/appointment-dossiers/documents',
  '/api/app/appointment-dossiers/document',
  '/api/app/appointment-dossiers/grants',
  '/api/app/appointment-dossiers/grant',
  '/api/app/appointment-dossiers/requirement-sets',
  '/api/app/appointment-dossiers/requirement-set',
  '/api/app/appointment-dossiers/findings',
  '/api/app/appointment-dossiers/finding',
  '/api/app/appointment-dossiers/stages',
  '/api/app/appointment-dossiers/stage',
  '/api/app/appointment-dossiers/transitions',
  '/api/app/appointment-dossiers/transition',
  '/api/app/appointment-dossiers/queue',
  '/api/app/synodal-consultation/consultations',
  '/api/app/synodal-consultation/consultation',
  '/api/app/synodal-consultation/grants',
  '/api/app/synodal-consultation/grant',
  '/api/app/synodal-consultation/responses',
  '/api/app/synodal-consultation/response',
  '/api/app/synodal-consultation/withdraw',
  '/api/app/synodal-consultation/materials',
  '/api/app/synodal-consultation/material',
  '/api/app/synodal-consultation/progress',
  '/api/app/synodal-consultation/progress-record',
  '/api/app/synodal-consultation/synthesis',
  '/api/app/synodal-consultation/synthesis-run',
  '/api/app/synodal-consultation/approve',
  '/api/app/canon-law/sources',
  '/api/app/canon-law/source',
  '/api/app/canon-law/provisions',
  '/api/app/canon-law/provision',
  '/api/app/canon-law/search',
  '/api/app/canon-law/search-run',
  '/api/app/canon-law/jurisprudence',
  '/api/app/canon-law/decision',
  '/api/app/canon-law/matters',
  '/api/app/canon-law/matter',
  '/api/app/canon-law/flags',
  '/api/app/canon-law/flag',
  '/api/app/canon-law/dispose',
  '/api/app/homily-research/editions',
  '/api/app/homily-research/edition',
  '/api/app/homily-research/passages',
  '/api/app/homily-research/passage',
  '/api/app/homily-research/scripture-search',
  '/api/app/homily-research/works',
  '/api/app/homily-research/work',
  '/api/app/homily-research/patristic-passages',
  '/api/app/homily-research/patristic-passage',
  '/api/app/homily-research/patristics-search',
  '/api/app/homily-research/context',
  '/api/app/homily-research/context-entry',
  '/api/app/homily-research/packets',
  '/api/app/homily-research/packet',
  '/api/app/liturgical-rubrics/norms',
  '/api/app/liturgical-rubrics/norm',
  '/api/app/liturgical-rubrics/passages',
  '/api/app/liturgical-rubrics/passage',
  '/api/app/liturgical-rubrics/search',
  '/api/app/liturgical-rubrics/applicability',
  '/api/app/liturgical-rubrics/run',
  '/api/app/liturgical-rubrics/confirm',
  '/api/app/liturgical-rubrics/plans',
  '/api/app/liturgical-rubrics/plan',
  '/api/app/liturgical-rubrics/items',
  '/api/app/liturgical-rubrics/item',
  '/api/app/liturgical-rubrics/approve',
  '/api/app/sacred-music/works',
  '/api/app/sacred-music/work',
  '/api/app/sacred-music/plans',
  '/api/app/sacred-music/plan',
  '/api/app/sacred-music/resources',
  '/api/app/sacred-music/resource',
  '/api/app/sacred-music/ensembles',
  '/api/app/sacred-music/ensemble',
  '/api/app/sacred-music/rehearsals',
  '/api/app/sacred-music/rehearsal',
  '/api/app/formation-journal/entries',
  '/api/app/formation-journal/entry',
  '/api/app/formation-journal/seal',
  '/api/app/formation-journal/reading',
  '/api/app/formation-journal/reading-item',
  '/api/app/formation-journal/progress',
  '/api/app/formation-journal/progress-record',
  '/api/app/formation-journal/goals',
  '/api/app/formation-journal/goal',
  '/api/app/formation-journal/checkins',
  '/api/app/formation-journal/checkin',
  '/api/app/formation-journal/status',
  '/api/app/evangelization/resources',
  '/api/app/evangelization/resource',
  '/api/app/evangelization/questions',
  '/api/app/evangelization/question',
  '/api/app/evangelization/packets',
  '/api/app/evangelization/packet',
  '/api/app/evangelization/publish',
  '/api/app/evangelization/contacts',
  '/api/app/evangelization/contact',
  '/api/app/evangelization/referrals',
  '/api/app/evangelization/referral',
  '/api/app/vocation-resources/paths',
  '/api/app/vocation-resources/path',
  '/api/app/vocation-resources/communities',
  '/api/app/vocation-resources/community',
  '/api/app/vocation-resources/directors',
  '/api/app/vocation-resources/director',
  '/api/app/vocation-resources/inquiries',
  '/api/app/vocation-resources/inquiry',
  '/api/app/vocation-resources/acknowledge',
  '/api/app/adoration-scheduler/schedules',
  '/api/app/adoration-scheduler/schedule',
  '/api/app/adoration-scheduler/commitments',
  '/api/app/adoration-scheduler/commitment',
  '/api/app/adoration-scheduler/preferences',
  '/api/app/adoration-scheduler/preference',
  '/api/app/adoration-scheduler/reminders',
  '/api/app/adoration-scheduler/reminder',
  '/api/app/adoration-scheduler/substitutes',
  '/api/app/adoration-scheduler/substitute',
  '/api/app/adoration-scheduler/offers',
  '/api/app/adoration-scheduler/offer',
  '/api/app/facilities-management/reports',
  '/api/app/facilities-management/report',
  '/api/app/facilities-management/work-orders',
  '/api/app/facilities-management/work-order',
  '/api/app/facilities-management/transitions',
  '/api/app/facilities-management/transition',
  '/api/app/facilities-management/meters',
  '/api/app/facilities-management/meter',
  '/api/app/facilities-management/readings',
  '/api/app/facilities-management/reading',
  '/api/app/manuscript-transcription/works',
  '/api/app/manuscript-transcription/work',
  '/api/app/manuscript-transcription/pages',
  '/api/app/manuscript-transcription/page',
  '/api/app/manuscript-transcription/transcriptions',
  '/api/app/manuscript-transcription/transcription',
  '/api/app/manuscript-transcription/verify',
  '/api/app/manuscript-transcription/translations',
  '/api/app/manuscript-transcription/translation',
  '/api/app/language-preservation/resources',
  '/api/app/language-preservation/resource',
  '/api/app/language-preservation/publications',
  '/api/app/language-preservation/publication',
  '/api/app/language-preservation/contributions',
  '/api/app/language-preservation/contribution',
  '/api/app/language-preservation/reviews',
  '/api/app/language-preservation/review'
]);
const SEARCH_PATHS = new Set([
  '/api/app/home',
  '/api/app/session',
  '/api/app/rosary/prayer-session',
  '/api/app/offertory/saved-parish',
  '/api/app/offertory/pastoral-request',
  '/api/app/myworks/profile/detail',
  '/api/app/myworks/request',
  '/api/app/myworks/intention',
  '/api/app/myworks/churches',
  '/api/app/myworks/church',
  '/api/app/myworks/opportunities',
  '/api/app/myworks/opportunity',
  '/api/app/myworks/volunteer-signup',
  '/api/app/parish-assistance/request',
  '/api/app/parish-assistance/request/status-events',
  '/api/app/family/tree',
  '/api/app/family/calendar',
  '/api/app/family/households',
  '/api/app/family/household',
  '/api/app/family/household/calendar',
  '/api/app/family/household/members',
  '/api/app/family/household/memories',
  '/api/app/family/forum',
  '/api/app/family/invitation',
  '/api/app/family/invitations/accept',
  '/api/app/family/person',
  '/api/app/family/people',
  '/api/app/family/event',
  '/api/app/family/post',
  '/api/app/family/space',
  '/api/app/family/tv/rooms',
  '/api/app/family/tv/rooms/snapshot',
  '/api/app/family/tv/rooms/invite',
  '/api/app/family/tv/rooms/join',
  '/api/app/family/tv/rooms/admit',
  '/api/app/family/tv/rooms/lock',
  '/api/app/family/tv/rooms/close',
  '/api/app/family/tv/rooms/remove',
  '/api/app/family/tv/rooms/privacy',
  '/api/app/family/tv/rooms/captions',
  '/api/app/family/tv/rooms/recording-preview',
  '/api/app/family/tv/pairing',
  '/api/app/family/tv/pairing/approve',
  '/api/app/family/tv/pairing/revoke',
  '/api/app/family/tv/media/grants',
  '/api/app/family/tv/media/audio-route',
  '/api/app/family/tv/media/revoke',
  '/api/app/family/tv/pairing/status',
  '/api/app/family/relationship',
  '/api/app/family/comment',
  '/api/app/family/comments',
  '/api/app/family/rsvp',
  '/api/app/family/reunions',
  '/api/app/family/reunion',
  '/api/app/family/reunions/locations',
  '/api/app/family/reunions/location',
  '/api/app/family/reunions/votes',
  '/api/app/family/reunions/vote',
  '/api/app/family/reunions/rsvp',
  '/api/app/family/reunions/expenses',
  '/api/app/family/reunions/expenses/ledger',
  '/api/app/family/reunions/expense',
  '/api/app/family/reunions/expenses/distribute',
  '/api/app/family/proposals',
  '/api/app/family/proposal',
  '/api/app/family/archive',
  '/api/app/family/archive/record',
  '/api/app/family/archive/by-type',
  '/api/app/family/media',
  '/api/app/family/media/item',
  '/api/app/family/occasions',
  '/api/app/family/occasions/item',
  '/api/app/family/memorials',
  '/api/app/family/memorial',
  '/api/app/family/timelines',
  '/api/app/family/timeline',
  '/api/app/family/ballots',
  '/api/app/family/ballot',
  '/api/app/family/ballots/votes',
  '/api/app/family/ballots/vote',
  '/api/app/family/invitations',
  '/api/app/family/invitations/decline',
  '/api/app/marketplace',
  '/api/app/marketplace/listings',
  '/api/app/marketplace/listing',
  '/api/app/marketplace/interest',
  '/api/app/catalog',
  '/api/app/catalog/legacy-count',
  '/api/app/catalog/legacy-item',
  '/api/app/catalog/public-scope',
  '/api/app/catalog/membership-count',
  '/api/app/catalog/search-scope',
  '/api/app/orders/commerce-storefront',
  '/api/app/catalog/item',
  '/api/app/catalog/tags',
  '/api/app/catalog/order',
  '/api/app/checkout',
  '/api/app/orders/item',
  '/api/app/orders/operation',
  '/api/app/orders/support-case',
  '/api/app/orders/support-cases/item',
  '/api/app/orders/staff/item',
  '/api/app/orders/staff/audit',
  '/api/app/orders/confirmation',
  '/api/app/orders/shipment',
  '/api/app/orders/shipments',
  '/api/app/orders/engraving',
  '/api/app/orders/engraving/profile',
  '/api/app/orders/review-escalations',
  '/api/app/orders/assessments',
  '/api/app/orders/assessments/active',
  '/api/app/orders/assessments/review',
  '/api/app/orders/disclosures',
  '/api/app/orders/archive',
  '/api/app/orders/archive/preview',
  '/api/app/orders/archive/list',
  '/api/app/orders/archive/restore',
  '/api/app/orders/archive/draft',
  '/api/app/orders/reconciliation',
  '/api/app/orders/draft-check',
  '/api/app/orders/store-order',
  '/api/app/orders/ai-budget/fail',
  '/api/app/orders/ai-budget',
  '/api/app/orders/ai-budget/policy',
  '/api/app/orders/apparel',
  '/api/app/orders/apparel/option',
  '/api/app/orders/lead-time',
  '/api/app/orders/product-kind',
  '/api/app/orders/variants',
  '/api/app/orders/variant',
  '/api/app/orders/boundary',
  '/api/app/orders/boundaries/marketplace',
  '/api/app/orders/boundaries/publication-target',
  '/api/app/orders/delays',
  '/api/app/orders/delays/acknowledge',
  '/api/app/orders/delay',
  '/api/app/orders/proofs',
  '/api/app/orders/proofs/price',
  '/api/app/orders/proofs/approve',
  '/api/app/orders/proofs/bind',
  '/api/app/orders/shipping-options',
  '/api/app/orders/tax-profiles',
  '/api/app/orders/checkout-contexts',
  '/api/app/orders/holds',
  '/api/app/orders/queue/release',
  '/api/app/orders/materials',
  '/api/app/orders/work-dates',
  '/api/app/orders/stock-policies',
  '/api/app/orders/return-reviews/decision',
  '/api/app/orders/support-cases',
  '/api/app/orders/support-cases/resolve',
  '/api/app/orders/support-cases/staff-notes',
  '/api/app/orders/support-cases/open',
  '/api/app/orders/support-cases/shipment-messages',
  '/api/app/orders/support-cases/shipment-cases',
  '/api/app/orders/support-cases/shipment-intake',
  '/api/app/orders/shipment-records',
  '/api/app/orders/snapshots',
  '/api/app/orders/confirmations',
  '/api/app/orders/confirmations/retry',
  '/api/app/catalog/list-shell/withdraw',
  '/api/app/catalog/lifecycle',
  '/api/app/catalog/seo',
  '/api/app/orders/proof',
  '/api/app/orders/queue/item',
  '/api/app/orders/material',
  '/api/app/orders/work-date',
  '/api/app/technology-offerings',
  '/api/app/cart',
  '/api/app/cart/quote',
  '/api/app/cart/lines',
  '/api/app/cart/controls/item',
  '/api/app/cart/retention',
  '/api/app/cart/retention/run',
  '/api/app/cart/switch/checks',
  '/api/app/ops-health/alert',
  '/api/app/artisan/submission',
  '/api/app/artisan/review',
  '/api/app/artisan/assignment',
  '/api/app/artisan/assignments',
  '/api/app/artisan/time',
  '/api/app/artisan/times',
  '/api/app/artisan/submissions',
  '/api/app/artisan/submissions/queue',
  '/api/app/artisan/help',
  '/api/app/artisan/schedule',
  '/api/app/artisan/schedules/change',
  '/api/app/artisan/assessment',
  '/api/app/artisan/ability',
  '/api/app/artisan/instruction',
  '/api/app/artisan/skills/program',
  '/api/app/artisan/skills/enrollment',
  '/api/app/artisan/skills/module',
  '/api/app/artisan/skills/progress/item',
  '/api/app/artisan/independent-agreement',
  '/api/app/artisan/recognition',
  '/api/app/artisan/portfolio/item',
  '/api/app/artisan/benefit',
  '/api/app/artisan/benefits/referral',
  '/api/app/artisan/support-grant',
  '/api/app/artisan/support-message',
  '/api/app/artisan/earnings/item',
  '/api/app/artisan/earnings/ledger',
  '/api/app/artisan/template',
  '/api/app/artisan/material',
  '/api/app/artisan/incident',
  '/api/app/artisan/application',
  '/api/app/artisan/settlement',
  '/api/app/artisan/progress/item',
  '/api/app/vault/folder',
  '/api/app/vault/folders',
  '/api/app/vault/document',
  '/api/app/vault/documents',
  '/api/app/vault/document/versions',
  '/api/app/vault/document/version',
  '/api/app/vault/archive',
  '/api/app/vault/backup',
  '/api/app/vault/approval',
  '/api/app/vault/search',
  '/api/app/vault/search/hit',
  '/api/app/vault/ip',
  '/api/app/vault/ip/record',
  '/api/app/vault/project',
  '/api/app/contractor/application',
  '/api/app/contractor/storefront',
  '/api/app/contractor/listing',
  '/api/app/contractor/customization',
  '/api/app/contractor/availability',
  '/api/app/contractor/catalog',
  '/api/app/contractor/catalog/item',
  '/api/app/contractor/community-merchandise',
  '/api/app/contractor/community-merchandise/item',
  '/api/app/contractor/artists',
  '/api/app/contractor/seller',
  '/api/app/contractor/protections',
  '/api/app/verified/check',
  '/api/app/verified/review',
  '/api/app/verified/announcement',
  '/api/app/accessibility/parish',
  '/api/app/accessibility/fact',
  '/api/app/accessibility/media',
  '/api/app/accessibility/request',
  '/api/app/accessibility/parishes',
  '/api/app/accessibility/captions',
  '/api/app/safeguarding/report',
  '/api/app/safeguarding/resources',
  '/api/app/safeguarding/resource',
  '/api/app/safeguarding/referral',
  '/api/app/sacramental-records/custodians',
  '/api/app/sacramental-records/custodian',
  '/api/app/sacramental-records/request',
  '/api/app/catholic-charities',
  '/api/app/catholic-charities/charity',
  '/api/app/catholic-charities/programs',
  '/api/app/catholic-charities/program',
  '/api/app/catholic-charities/comparison',
  '/api/app/catholic-charities/inquiry',
  '/api/app/cyber-coach/modules',
  '/api/app/cyber-coach/module',
  '/api/app/cyber-coach/guidance',
  '/api/app/cyber-coach/guide',
  '/api/app/cyber-coach/check',
  '/api/app/support-toolkit/resources',
  '/api/app/support-toolkit/resource',
  '/api/app/support-toolkit/guides',
  '/api/app/support-toolkit/guide',
  '/api/app/support-toolkit/request',
  '/api/app/volunteer/application',
  '/api/app/volunteer/training',
  '/api/app/volunteer/module',
  '/api/app/volunteer/completion',
  '/api/app/volunteer/notification',
  '/api/app/fact-checker/claim',
  '/api/app/fact-checker/sources',
  '/api/app/fact-checker/source',
  '/api/app/fact-checker/review',
  '/api/app/ethics/project',
  '/api/app/ethics/documents',
  '/api/app/ethics/document',
  '/api/app/ethics/comparison',
  '/api/app/sacramental-scheduling/request',
  '/api/app/sacramental-scheduling/offerings',
  '/api/app/sacramental-scheduling/offering',
  '/api/app/sacramental-scheduling/item',
  '/api/app/sacramental-scheduling/offer',
  '/api/app/tribunal/case',
  '/api/app/tribunal/grant',
  '/api/app/tribunal/document',
  '/api/app/tribunal/event',
  '/api/app/translation/source',
  '/api/app/translation/sources',
  '/api/app/translation/project',
  '/api/app/translation/segment',
  '/api/app/translation/term',
  '/api/app/translation/terms',
  '/api/app/translation/issue',
  '/api/app/healthcare-ethics/project',
  '/api/app/healthcare-ethics/directive',
  '/api/app/healthcare-ethics/directives',
  '/api/app/healthcare-ethics/finding',
  '/api/app/ocia/topic',
  '/api/app/ocia/topics',
  '/api/app/ocia/program',
  '/api/app/ocia/programs',
  '/api/app/ocia/plan',
  '/api/app/ocia/inquiry',
  '/api/app/assistance-triage/request',
  '/api/app/assistance-triage/ministry',
  '/api/app/assistance-triage/ministries',
  '/api/app/assistance-triage/decision',
  '/api/app/assistance-triage/referral',
  '/api/app/disability-accommodation/profile',
  '/api/app/disability-accommodation/request',
  '/api/app/disability-accommodation/plan',
  '/api/app/disability-accommodation/resource',
  '/api/app/disability-accommodation/resources',
  '/api/app/financial-integrity/batch',
  '/api/app/financial-integrity/report',
  '/api/app/financial-integrity/anomaly',
  '/api/app/financial-integrity/fund',
  '/api/app/financial-integrity/fund/activity',
  '/api/app/financial-integrity/funds',
  '/api/app/ecumenical-research/project',
  '/api/app/ecumenical-research/source',
  '/api/app/ecumenical-research/sources',
  '/api/app/ecumenical-research/review',
  '/api/app/ai-literacy/course',
  '/api/app/ai-literacy/lesson',
  '/api/app/ai-literacy/exercise',
  '/api/app/ai-literacy/attempt',
  '/api/app/institute-knowledge/institute',
  '/api/app/institute-knowledge/collection',
  '/api/app/institute-knowledge/records',
  '/api/app/institute-knowledge/record',
  '/api/app/institute-knowledge/contribution',
  '/api/app/institute-knowledge/event',
  '/api/app/crisis-coordination/report',
  '/api/app/crisis-coordination/incident',
  '/api/app/crisis-coordination/alert',
  '/api/app/crisis-coordination/task',
  '/api/app/clergy-office/office',
  '/api/app/clergy-office/appointment',
  '/api/app/clergy-office/offer',
  '/api/app/clergy-office/item',
  '/api/app/clergy-office/draft',
  '/api/app/clergy-office/task',
  '/api/app/seminary-formation/program',
  '/api/app/seminary-formation/enrollment',
  '/api/app/seminary-formation/module',
  '/api/app/seminary-formation/assignment',
  '/api/app/seminary-formation/submission',
  '/api/app/seminary-formation/review',
  '/api/app/seminary-formation/resources',
  '/api/app/seminary-formation/resource',
  '/api/app/archive-verification/archive',
  '/api/app/archive-verification/documents',
  '/api/app/archive-verification/document',
  '/api/app/archive-verification/segment',
  '/api/app/archive-verification/review',
  '/api/app/archive-verification/inconsistency',
  '/api/app/heritage-preservation/site',
  '/api/app/heritage-preservation/artifact',
  '/api/app/heritage-preservation/need',
  '/api/app/heritage-preservation/transition',
  '/api/app/heritage-preservation/inventory',
  '/api/app/heritage-preservation/entry',
  '/api/app/curial-drafting/matter',
  '/api/app/curial-drafting/draft',
  '/api/app/curial-drafting/revision',
  '/api/app/curial-drafting/precedents',
  '/api/app/curial-drafting/precedent',
  '/api/app/curial-drafting/finding',
  '/api/app/archive-rights/work',
  '/api/app/archive-rights/assertion',
  '/api/app/archive-rights/record',
  '/api/app/archive-rights/permission',
  '/api/app/archive-rights/message',
  '/api/app/archive-rights/license',
  '/api/app/archive-rights/term',
  '/api/app/archive-rights/check',
  '/api/app/appointment-dossiers/dossier',
  '/api/app/appointment-dossiers/document',
  '/api/app/appointment-dossiers/grant',
  '/api/app/appointment-dossiers/requirement-set',
  '/api/app/appointment-dossiers/finding',
  '/api/app/appointment-dossiers/stage',
  '/api/app/appointment-dossiers/transition',
  '/api/app/synodal-consultation/consultation',
  '/api/app/synodal-consultation/grant',
  '/api/app/synodal-consultation/response',
  '/api/app/synodal-consultation/material',
  '/api/app/synodal-consultation/progress-record',
  '/api/app/synodal-consultation/synthesis-run',
  '/api/app/canon-law/source',
  '/api/app/canon-law/provision',
  '/api/app/canon-law/search-run',
  '/api/app/canon-law/decision',
  '/api/app/canon-law/matter',
  '/api/app/canon-law/flag',
  '/api/app/homily-research/edition',
  '/api/app/homily-research/passage',
  '/api/app/homily-research/scripture-search',
  '/api/app/homily-research/work',
  '/api/app/homily-research/patristic-passage',
  '/api/app/homily-research/patristics-search',
  '/api/app/homily-research/context-entry',
  '/api/app/homily-research/packet',
  '/api/app/liturgical-rubrics/norm',
  '/api/app/liturgical-rubrics/passage',
  '/api/app/liturgical-rubrics/search',
  '/api/app/liturgical-rubrics/run',
  '/api/app/liturgical-rubrics/plan',
  '/api/app/liturgical-rubrics/item',
  '/api/app/sacred-music/work',
  '/api/app/sacred-music/plan',
  '/api/app/sacred-music/resource',
  '/api/app/sacred-music/ensemble',
  '/api/app/sacred-music/rehearsal',
  '/api/app/formation-journal/entry',
  '/api/app/formation-journal/reading-item',
  '/api/app/formation-journal/progress-record',
  '/api/app/formation-journal/goal',
  '/api/app/formation-journal/checkin',
  '/api/app/evangelization/resource',
  '/api/app/evangelization/question',
  '/api/app/evangelization/packet',
  '/api/app/evangelization/contact',
  '/api/app/evangelization/referral',
  '/api/app/vocation-resources/path',
  '/api/app/vocation-resources/community',
  '/api/app/vocation-resources/director',
  '/api/app/vocation-resources/inquiry',
  '/api/app/adoration-scheduler/schedule',
  '/api/app/adoration-scheduler/commitment',
  '/api/app/adoration-scheduler/preference',
  '/api/app/adoration-scheduler/reminder',
  '/api/app/adoration-scheduler/substitute',
  '/api/app/adoration-scheduler/offer',
  '/api/app/facilities-management/report',
  '/api/app/facilities-management/work-order',
  '/api/app/facilities-management/transition',
  '/api/app/facilities-management/meter',
  '/api/app/facilities-management/reading',
  '/api/app/manuscript-transcription/work',
  '/api/app/manuscript-transcription/page',
  '/api/app/manuscript-transcription/transcription',
  '/api/app/manuscript-transcription/translation',
  '/api/app/language-preservation/resource',
  '/api/app/language-preservation/publication',
  '/api/app/language-preservation/contribution',
  '/api/app/language-preservation/review'
]);
const STOREFRONT_QUERY_PATHS = new Set([
  '/api/app/orders/review-escalations',
  '/api/app/orders/assessments',
  '/api/app/orders/assessments/active',
  '/api/app/orders/assessments/review',
  '/api/app/orders/disclosures',
  '/api/app/orders/archive',
  '/api/app/orders/archive/preview',
  '/api/app/orders/archive/list',
  '/api/app/orders/archive/restore',
  '/api/app/orders/archive/draft',
  '/api/app/orders/reconciliation',
  '/api/app/orders/draft-check',
  '/api/app/orders/store-order',
  '/api/app/orders/ai-budget/fail',
  '/api/app/orders/ai-budget',
  '/api/app/orders/ai-budget/policy',
  '/api/app/artisan/earnings/ledger',
  '/api/app/artisan/submissions/queue',
  '/api/app/family/archive/by-type',
  '/api/app/family/reunions/expenses/ledger',
  '/api/app/family/tv/rooms/snapshot',
  '/api/app/family/tv/rooms/privacy',
  '/api/app/family/tv/pairing/status',
  '/api/app/marketplace/listing',
  '/api/app/marketplace/interest',
  '/api/app/marketplace/listings',
  '/api/app/marketplace',
  '/api/app/cart/lines',
  '/api/app/cart',
  '/api/app/cart/quote',
  '/api/app/catalog',
  '/api/app/catalog/legacy-count',
  '/api/app/catalog/legacy-item',
  '/api/app/catalog/membership-count',
  '/api/app/catalog/search-scope',
  '/api/app/orders/commerce-storefront',
  '/api/app/catalog/item',
  '/api/app/catalog/tags',
  '/api/app/catalog/order',
  '/api/app/orders/shipments',
  '/api/app/contractor/application',
  '/api/app/contractor/storefront',
  '/api/app/contractor/listing',
  '/api/app/contractor/customization',
  '/api/app/contractor/availability',
  '/api/app/contractor/catalog',
  '/api/app/contractor/catalog/item',
  '/api/app/contractor/community-merchandise',
  '/api/app/contractor/community-merchandise/item',
  '/api/app/contractor/artists',
  '/api/app/contractor/seller',
  '/api/app/contractor/protections',
  '/api/app/verified/check',
  '/api/app/verified/review',
  '/api/app/verified/announcement',
  '/api/app/accessibility/parish',
  '/api/app/accessibility/fact',
  '/api/app/accessibility/media',
  '/api/app/accessibility/request',
  '/api/app/accessibility/parishes',
  '/api/app/accessibility/captions',
  '/api/app/safeguarding/report',
  '/api/app/safeguarding/resources',
  '/api/app/safeguarding/resource',
  '/api/app/safeguarding/referral',
  '/api/app/sacramental-records/custodians',
  '/api/app/sacramental-records/custodian',
  '/api/app/sacramental-records/request',
  '/api/app/catholic-charities',
  '/api/app/catholic-charities/charity',
  '/api/app/catholic-charities/programs',
  '/api/app/catholic-charities/program',
  '/api/app/catholic-charities/comparison',
  '/api/app/catholic-charities/inquiry',
  '/api/app/cyber-coach/modules',
  '/api/app/cyber-coach/module',
  '/api/app/cyber-coach/guidance',
  '/api/app/cyber-coach/guide',
  '/api/app/cyber-coach/check',
  '/api/app/support-toolkit/resources',
  '/api/app/support-toolkit/resource',
  '/api/app/support-toolkit/guides',
  '/api/app/support-toolkit/guide',
  '/api/app/support-toolkit/request',
  '/api/app/volunteer/application',
  '/api/app/volunteer/training',
  '/api/app/volunteer/module',
  '/api/app/volunteer/completion',
  '/api/app/volunteer/notification',
  '/api/app/fact-checker/claim',
  '/api/app/fact-checker/sources',
  '/api/app/fact-checker/source',
  '/api/app/fact-checker/review',
  '/api/app/ethics/project',
  '/api/app/ethics/documents',
  '/api/app/ethics/document',
  '/api/app/ethics/comparison',
  '/api/app/sacramental-scheduling/request',
  '/api/app/sacramental-scheduling/offerings',
  '/api/app/sacramental-scheduling/offering',
  '/api/app/sacramental-scheduling/item',
  '/api/app/sacramental-scheduling/offer',
  '/api/app/tribunal/case',
  '/api/app/tribunal/grant',
  '/api/app/tribunal/document',
  '/api/app/tribunal/event',
  '/api/app/translation/source',
  '/api/app/translation/sources',
  '/api/app/translation/project',
  '/api/app/translation/segment',
  '/api/app/translation/term',
  '/api/app/translation/terms',
  '/api/app/translation/issue',
  '/api/app/healthcare-ethics/project',
  '/api/app/healthcare-ethics/directive',
  '/api/app/healthcare-ethics/directives',
  '/api/app/healthcare-ethics/finding',
  '/api/app/ocia/topic',
  '/api/app/ocia/topics',
  '/api/app/ocia/program',
  '/api/app/ocia/programs',
  '/api/app/ocia/plan',
  '/api/app/ocia/inquiry',
  '/api/app/assistance-triage/request',
  '/api/app/assistance-triage/ministry',
  '/api/app/assistance-triage/ministries',
  '/api/app/assistance-triage/decision',
  '/api/app/assistance-triage/referral',
  '/api/app/disability-accommodation/profile',
  '/api/app/disability-accommodation/request',
  '/api/app/disability-accommodation/plan',
  '/api/app/disability-accommodation/resource',
  '/api/app/disability-accommodation/resources',
  '/api/app/financial-integrity/batch',
  '/api/app/financial-integrity/report',
  '/api/app/financial-integrity/anomaly',
  '/api/app/financial-integrity/fund',
  '/api/app/financial-integrity/fund/activity',
  '/api/app/financial-integrity/funds',
  '/api/app/ecumenical-research/project',
  '/api/app/ecumenical-research/source',
  '/api/app/ecumenical-research/sources',
  '/api/app/ecumenical-research/review',
  '/api/app/ai-literacy/course',
  '/api/app/ai-literacy/lesson',
  '/api/app/ai-literacy/exercise',
  '/api/app/ai-literacy/attempt',
  '/api/app/institute-knowledge/institute',
  '/api/app/institute-knowledge/collection',
  '/api/app/institute-knowledge/records',
  '/api/app/institute-knowledge/record',
  '/api/app/institute-knowledge/contribution',
  '/api/app/institute-knowledge/event',
  '/api/app/crisis-coordination/report',
  '/api/app/crisis-coordination/incident',
  '/api/app/crisis-coordination/alert',
  '/api/app/crisis-coordination/task',
  '/api/app/clergy-office/office',
  '/api/app/clergy-office/appointment',
  '/api/app/clergy-office/offer',
  '/api/app/clergy-office/item',
  '/api/app/clergy-office/draft',
  '/api/app/clergy-office/task',
  '/api/app/seminary-formation/program',
  '/api/app/seminary-formation/enrollment',
  '/api/app/seminary-formation/module',
  '/api/app/seminary-formation/assignment',
  '/api/app/seminary-formation/submission',
  '/api/app/seminary-formation/review',
  '/api/app/seminary-formation/resources',
  '/api/app/seminary-formation/resource',
  '/api/app/archive-verification/archive',
  '/api/app/archive-verification/documents',
  '/api/app/archive-verification/document',
  '/api/app/archive-verification/segment',
  '/api/app/archive-verification/review',
  '/api/app/archive-verification/inconsistency',
  '/api/app/heritage-preservation/site',
  '/api/app/heritage-preservation/artifact',
  '/api/app/heritage-preservation/need',
  '/api/app/heritage-preservation/transition',
  '/api/app/heritage-preservation/inventory',
  '/api/app/heritage-preservation/entry',
  '/api/app/curial-drafting/matter',
  '/api/app/curial-drafting/draft',
  '/api/app/curial-drafting/revision',
  '/api/app/curial-drafting/precedents',
  '/api/app/curial-drafting/precedent',
  '/api/app/curial-drafting/finding',
  '/api/app/archive-rights/work',
  '/api/app/archive-rights/assertion',
  '/api/app/archive-rights/record',
  '/api/app/archive-rights/permission',
  '/api/app/archive-rights/message',
  '/api/app/archive-rights/license',
  '/api/app/archive-rights/term',
  '/api/app/archive-rights/check',
  '/api/app/appointment-dossiers/dossier',
  '/api/app/appointment-dossiers/document',
  '/api/app/appointment-dossiers/grant',
  '/api/app/appointment-dossiers/requirement-set',
  '/api/app/appointment-dossiers/finding',
  '/api/app/appointment-dossiers/stage',
  '/api/app/appointment-dossiers/transition',
  '/api/app/synodal-consultation/consultation',
  '/api/app/synodal-consultation/grant',
  '/api/app/synodal-consultation/response',
  '/api/app/synodal-consultation/material',
  '/api/app/synodal-consultation/progress-record',
  '/api/app/synodal-consultation/synthesis-run',
  '/api/app/canon-law/source',
  '/api/app/canon-law/provision',
  '/api/app/canon-law/search-run',
  '/api/app/canon-law/decision',
  '/api/app/canon-law/matter',
  '/api/app/canon-law/flag',
  '/api/app/homily-research/edition',
  '/api/app/homily-research/passage',
  '/api/app/homily-research/scripture-search',
  '/api/app/homily-research/work',
  '/api/app/homily-research/patristic-passage',
  '/api/app/homily-research/patristics-search',
  '/api/app/homily-research/context-entry',
  '/api/app/homily-research/packet',
  '/api/app/liturgical-rubrics/norm',
  '/api/app/liturgical-rubrics/passage',
  '/api/app/liturgical-rubrics/search',
  '/api/app/liturgical-rubrics/run',
  '/api/app/liturgical-rubrics/plan',
  '/api/app/liturgical-rubrics/item',
  '/api/app/sacred-music/work',
  '/api/app/sacred-music/plan',
  '/api/app/sacred-music/resource',
  '/api/app/sacred-music/ensemble',
  '/api/app/sacred-music/rehearsal',
  '/api/app/formation-journal/entry',
  '/api/app/formation-journal/reading-item',
  '/api/app/formation-journal/progress-record',
  '/api/app/formation-journal/goal',
  '/api/app/formation-journal/checkin',
  '/api/app/evangelization/resource',
  '/api/app/evangelization/question',
  '/api/app/evangelization/packet',
  '/api/app/evangelization/contact',
  '/api/app/evangelization/referral',
  '/api/app/vocation-resources/path',
  '/api/app/vocation-resources/community',
  '/api/app/vocation-resources/director',
  '/api/app/vocation-resources/inquiry',
  '/api/app/adoration-scheduler/schedule',
  '/api/app/adoration-scheduler/commitment',
  '/api/app/adoration-scheduler/preference',
  '/api/app/adoration-scheduler/reminder',
  '/api/app/adoration-scheduler/substitute',
  '/api/app/adoration-scheduler/offer',
  '/api/app/facilities-management/report',
  '/api/app/facilities-management/work-order',
  '/api/app/facilities-management/transition',
  '/api/app/facilities-management/meter',
  '/api/app/facilities-management/reading',
  '/api/app/manuscript-transcription/work',
  '/api/app/manuscript-transcription/page',
  '/api/app/manuscript-transcription/transcription',
  '/api/app/manuscript-transcription/translation',
  '/api/app/language-preservation/resource',
  '/api/app/language-preservation/publication',
  '/api/app/language-preservation/contribution',
  '/api/app/language-preservation/review'
]);

const FAMILY_HOUSEHOLD_QUERY_PATHS = new Set([
  '/api/app/family/households',
  '/api/app/family/household',
  '/api/app/family/household/calendar',
  '/api/app/family/household/members',
  '/api/app/family/household/memories'
]);

function requireCanonicalFamilyHouseholdQuery(url) {
  if (!FAMILY_HOUSEHOLD_QUERY_PATHS.has(url.pathname)) return;
  if (
    (url.pathname === '/api/app/family/household/calendar' || url.pathname === '/api/app/family/household/memories')
    && url.searchParams.has('request_id')
  ) return;
  const paged = url.pathname !== '/api/app/family/household';
  const allowed = new Set(paged
    ? ['family_id', ...(url.pathname === '/api/app/family/households' ? [] : ['household_id']), 'page', 'page_size']
    : ['family_id', 'household_id']);
  for (const key of url.searchParams.keys()) {
    if (!allowed.has(key) || url.searchParams.getAll(key).length !== 1) throw new HttpError(404, 'Not found');
  }
}

const MYWORKS_QUERY_KEYS = new Map([
  ['/api/app/myworks/profile/detail', new Set(['profile_id'])],
  ['/api/app/myworks/request', new Set(['request_id'])],
  ['/api/app/myworks/intention', new Set(['intention_id'])],
  ['/api/app/myworks/churches', new Set(['city', 'region', 'country'])],
  ['/api/app/myworks/church', new Set(['slug'])],
  ['/api/app/myworks/opportunities', new Set(['work_category', 'limit'])],
  ['/api/app/myworks/opportunity', new Set(['opportunity_id', 'public_slug'])],
  ['/api/app/myworks/volunteer-signup', new Set(['signup_id'])]
]);

function requireCanonicalMyWorksQuery(url) {
  const allowed = MYWORKS_QUERY_KEYS.get(url.pathname);
  if (!allowed) return;
  for (const key of url.searchParams.keys()) {
    const values = url.searchParams.getAll(key);
    if (!allowed.has(key) || values.length !== 1 || !values[0].trim()) {
      throw new HttpError(404, 'Not found');
    }
  }
  if (url.pathname === '/api/app/myworks/profile/detail' && !url.searchParams.has('profile_id')) {
    throw new HttpError(404, 'Not found');
  }
  if (url.pathname === '/api/app/myworks/request' && !url.searchParams.has('request_id')) {
    throw new HttpError(404, 'Not found');
  }
  if (url.pathname === '/api/app/myworks/intention') {
    const intentionId = url.searchParams.get('intention_id');
    if (!url.searchParams.has('intention_id')
      || !/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(intentionId || '')) {
      throw new HttpError(404, 'Not found');
    }
  }
  if (url.pathname === '/api/app/myworks/church' && !url.searchParams.has('slug')) {
    throw new HttpError(404, 'Not found');
  }
  if (url.pathname === '/api/app/myworks/opportunity') {
    const identifierCount = Number(url.searchParams.has('opportunity_id'))
      + Number(url.searchParams.has('public_slug'));
    if (identifierCount !== 1) throw new HttpError(404, 'Not found');
  }
  if (url.pathname === '/api/app/myworks/volunteer-signup') {
    const signupId = url.searchParams.get('signup_id');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(signupId || '')) {
      throw new HttpError(404, 'Not found');
    }
  }
}

const PARISH_ASSISTANCE_MEMBER_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;

function requireCanonicalParishAssistanceQuery(url) {
  if (url.pathname !== '/api/app/parish-assistance/request'
    && url.pathname !== '/api/app/parish-assistance/request/status-events') return;
  const keys = [...url.searchParams.keys()];
  const requestId = url.searchParams.get('request_id');
  if (keys.length !== 1
    || keys[0] !== 'request_id'
    || url.searchParams.getAll('request_id').length !== 1
    || !PARISH_ASSISTANCE_MEMBER_ID.test(requestId || '')) {
    throw new HttpError(404, 'Not found');
  }
}

const ROSARY_MEMBER_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;

function requireCanonicalRosaryQuery(url) {
  if (url.pathname !== '/api/app/rosary/prayer-session') return;
  const keys = [...url.searchParams.keys()];
  const sessionId = url.searchParams.get('session_id');
  if (keys.length !== 1
    || keys[0] !== 'session_id'
    || url.searchParams.getAll('session_id').length !== 1
    || !ROSARY_MEMBER_ID.test(sessionId || '')) {
    throw new HttpError(404, 'Not found');
  }
}

function exactMemberBody(body, allowed, required = allowed) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'Request body is invalid');
  }
  const allowedKeys = new Set(allowed);
  const keys = Object.keys(body);
  if (keys.some((key) => !allowedKeys.has(key)) || required.some((key) => !keys.includes(key))) {
    throw new HttpError(400, 'Request body is invalid');
  }
  return body;
}

function exactProvisioningBody(body, {role = false} = {}) {
  const exact = exactMemberBody(
    body,
    ['request_id', 'handle', 'password', 'provider_subject', ...(role ? ['role'] : [])],
    ['request_id', 'handle', ...(role ? ['role'] : [])]
  );
  const managed = exact.provider_subject != null;
  const hasPassword = Object.hasOwn(exact, 'password');
  if (managed === hasPassword) throw new HttpError(400, 'Request body is invalid');
  return exact;
}

const OFFERTORY_MEMBER_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;

function requireCanonicalOffertoryQuery(url) {
  if (url.pathname === '/api/app/offertory/saved-parish') {
    const keys = [...url.searchParams.keys()];
    const parishId = url.searchParams.get('parish_id');
    if (keys.length !== 1
      || keys[0] !== 'parish_id'
      || url.searchParams.getAll('parish_id').length !== 1
      || !OFFERTORY_MEMBER_ID.test(parishId || '')) {
      throw new HttpError(404, 'Not found');
    }
    return;
  }
  if (url.pathname === '/api/app/offertory/pastoral-request') {
    const keys = [...url.searchParams.keys()];
    const pastoralRequestId = url.searchParams.get('pastoral_request_id');
    if (keys.length !== 1
      || keys[0] !== 'pastoral_request_id'
      || url.searchParams.getAll('pastoral_request_id').length !== 1
      || !OFFERTORY_MEMBER_ID.test(pastoralRequestId || '')) {
      throw new HttpError(404, 'Not found');
    }
  }
}

async function getMemberOffertorySavedParish(database, accountSubject, parishId) {
  const row = await database.prepare(
    `SELECT s.parish_id,s.is_home,s.created_at,
            p.public_slug,p.display_name,p.city,p.region,p.country_code,p.directory_status
     FROM offertory_saved_parishes s
     JOIN offertory_parishes p ON p.id=s.parish_id
     WHERE s.account_subject=? AND s.parish_id=?
     LIMIT 1`
  ).bind(accountSubject, parishId).first();
  if (!row) throw new HttpError(404, 'Saved parish not found');
  return {
    parish_id: row.parish_id,
    is_home: Number(row.is_home) === 1,
    public_slug: row.public_slug,
    display_name: row.display_name,
    city: row.city,
    region: row.region,
    country_code: row.country_code,
    directory_status: row.directory_status,
    created_at: Number(row.created_at),
    faith_scope: 'CATHOLIC',
    grants_staff_access: false,
    canonical_registration: false
  };
}

function myWorksListLimit(value) {
  if (value == null) return undefined;
  if (!/^[1-9][0-9]{0,2}$/.test(value)) throw new HttpError(404, 'Not found');
  const limit = Number(value);
  if (limit > 100) throw new HttpError(404, 'Not found');
  return limit;
}

function myWorksHumanRouting(payload) {
  return {
    ...payload,
    dispatch: false,
    routing: 'HUMAN',
    immediate_availability_promised: false
  };
}

function myWorksPrivateIntentionProjection(payload) {
  const {content_hash: _contentHash, ...safe} = payload;
  return {
    ...safe,
    privacy_scope: 'PRIVATE',
    moderation_state: 'PRIVATE_ONLY',
    dispatch: false,
    published: false,
    shared: false,
    moderation_requested: false,
    ai_processing: false,
    clergy_review_requested: false
  };
}

function parishAssistanceMemberProjection(payload) {
  return {
    ...payload,
    privacy_level: 'PRIVATE',
    dispatch: false,
    routing: 'HUMAN',
    live_routing_enabled: false,
    automatic_assignment: false,
    emergency_services_dispatched: false,
    immediate_availability_promised: false
  };
}

function offertoryPastoralMemberProjection(payload) {
  const project = (item) => ({
    ...item,
    privacy_visibility: 'PRIVATE',
    human_follow_up_only: true,
    routing: 'HUMAN',
    dispatch: false,
    automatic_assignment: false,
    clergy_assignment_promised: false,
    emergency_services_dispatched: false,
    immediate_availability_promised: false,
    payment_fields: false,
    donation_prerequisite: false
  });
  if (Array.isArray(payload?.items)) {
    return {...payload, privacy_visibility: 'PRIVATE', items: payload.items.map(project)};
  }
  return project(payload);
}

function offertoryPrivacyMemberProjection(payload) {
  const {
    account_subject: _accountSubject,
    content_hash: _contentHash,
    directory_enforced: _directoryEnforced,
    marketing_enforced: _marketingEnforced,
    export_enforced: _exportEnforced,
    ...safe
  } = payload || {};
  return {
    ...safe,
    exists: payload?.exists === false ? false : true,
    privacy_visibility: 'PRIVATE',
    directory_display: false,
    marketing_opt_in: false,
    export_consent: false,
    faith_scope: 'CATHOLIC',
    live_email_enabled: false,
    live_email_sent: false,
    directory_enforced: false,
    marketing_enforced: false,
    export_enforced: false,
    email_delivery_enabled: false
  };
}

const NATIVE_BEARER_WRITE_PATHS = new Set([
  '/api/app/myworks/profile',
  '/api/app/myworks/requests',
  '/api/app/myworks/request/cancel',
  '/api/app/myworks/intentions',
  '/api/app/myworks/volunteer-signups',
  '/api/app/myworks/volunteer-signup/cancel',
  '/api/app/offertory/saved-parishes',
  '/api/app/offertory/saved-parishes/remove',
  '/api/app/offertory/home-parish',
  '/api/app/offertory/home-parish/clear',
  '/api/app/offertory/pastoral-requests',
  '/api/app/offertory/pastoral-request/cancel',
  '/api/app/offertory/privacy-preferences',
  '/api/app/offertory/privacy-preferences/revoke',
  '/api/app/parish-assistance/requests',
  '/api/app/parish-assistance/request/cancel',
  '/api/app/family/household/calendar',
  '/api/app/family/household/memories',
  '/api/app/rosary/prayer-sessions'
]);

function isNativeBearerWrite(request, url) {
  return request.method === 'POST'
    && NATIVE_BEARER_WRITE_PATHS.has(url.pathname)
    && /^Bearer [A-Za-z0-9._-]{1,16000}$/.test(request.headers.get('Authorization') || '');
}

function equalSecret(provided, expected) {
  const left = Buffer.from(String(provided || ''), 'utf8');
  const right = Buffer.from(String(expected || ''), 'utf8');
  if (left.length !== right.length || !left.length) {
    const dummy = Buffer.alloc(32, 0);
    timingSafeEqual(dummy, dummy);
    return false;
  }
  return timingSafeEqual(left, right);
}

function sessionCookie(token, maxAge) {
  return `nyahsark_member_session=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${maxAge}`;
}

function clearCookie() {
  return 'nyahsark_member_session=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0';
}

function credentials(request) {
  return {
    authorization: request.headers.get('Authorization') || '',
    cookieToken: parseSessionCookie(request.headers.get('Cookie') || ''),
    requestedRole: new URL(request.url).searchParams.get('role'),
    headers: {
      'x-nyahsark-role': request.headers.get('X-Nyahsark-Role') || ''
    }
  };
}

async function dispatchMember(request, env, url) {
  if (url.search && !SEARCH_PATHS.has(url.pathname)) {
    throw new HttpError(404, 'Not found');
  }
  requireCanonicalFamilyHouseholdQuery(url);
  requireCanonicalMyWorksQuery(url);
  requireCanonicalOffertoryQuery(url);
  requireCanonicalParishAssistanceQuery(url);
  requireCanonicalRosaryQuery(url);
  if (url.searchParams.has('storefront') || url.searchParams.has('storefront_key') || url.searchParams.has('role')) {
    if (url.pathname !== '/api/app/home'
      && url.pathname !== '/api/app/session'
      && !STOREFRONT_QUERY_PATHS.has(url.pathname)) {
      throw new HttpError(404, 'Not found');
    }
  }
  if (STOREFRONT_QUERY_PATHS.has(url.pathname) && url.searchParams.has('role')) {
    throw new HttpError(404, 'Not found');
  }
  if (WRITE.has(request.method) && !isNativeBearerWrite(request, url)) {
    requireOrigin(request, env.STOREFRONT_ORIGIN);
  }
  if (request.method === 'POST' && url.pathname === '/api/app/bootstrap') {
    const secret = env?.MEMBER_BOOTSTRAP_SECRET;
    if (typeof secret !== 'string' || secret.length < 32) throw new HttpError(503, 'Member bootstrap secret is missing');
    if (!equalSecret(request.headers.get('X-Nyahsark-Bootstrap'), secret)) {
      throw new HttpError(401, 'Authentication required');
    }
    const body = exactProvisioningBody(await readJson(request, 8 * 1024));
    const result = await bootstrapOwner(env.DB, {
      requestId: body.request_id,
      handle: body.handle,
      password: body.password,
      providerSubject: body.provider_subject
    }, env);
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/app/session') {
    const body = await readJson(request, 8 * 1024);
    const result = await signInLocal(env.DB, {
      requestId: body.request_id,
      handle: body.handle,
      password: body.password
    }, env);
    const maxAge = Math.max(1, Number(result.expires_at) - Math.floor(Date.now() / 1000));
    return publicJson(result, result.idempotent ? 200 : 201, {
      'Set-Cookie': sessionCookie(result.token, maxAge)
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/session') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson({
      handle: principal.handle,
      account_subject: principal.subject,
      roles: principal.roles,
      source: principal.source,
      must_change_password: principal.mustChangePassword
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/session/auth-readiness') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const readiness = managedMemberAuthReadiness(env);
    return publicJson({
      configured: readiness.configured === true,
      state: readiness.state,
      reason: typeof readiness.reason === 'string' ? readiness.reason : null,
      issuer_revealed: false,
      payment_executed: false,
      live_email_sent: false,
      catalog_published: false,
      faith_inferred: false,
      theology_decided: false
    });
  }
  if (request.method === 'DELETE' && url.pathname === '/api/app/session') {
    const token = bearerTokenOrCookie(request);
    const body = await readJson(request, 8 * 1024).catch(() => ({}));
    const result = await revokeMemberSession(env.DB, {
      requestId: body.request_id || `member-signout-${Date.now()}`,
      token
    }, env);
    return publicJson(result, 200, {'Set-Cookie': clearCookie()});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/password-change') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await changeMemberPassword(env.DB, {
      requestId: body.request_id,
      currentPassword: body.current_password,
      nextPassword: body.next_password
    }, principal, env);
    return publicJson(result);
  }
  if (request.method === 'POST' && url.pathname === '/api/app/members') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = exactProvisioningBody(await readJson(request, 8 * 1024), {role: true});
    const result = await createMemberWithRole(env.DB, {
      requestId: body.request_id,
      handle: body.handle,
      password: body.password,
      role: body.role,
      providerSubject: body.provider_subject
    }, principal, env);
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/home') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const home = await getAppHome(env.DB, principal);
    return publicJson({...home, journeys: memberJourneyCards(principal)});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/offertory/saved-parishes') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listOffertorySavedParishes(env.DB, principal.subject));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/offertory/saved-parish') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberOffertorySavedParish(
      env.DB,
      principal.subject,
      url.searchParams.get('parish_id')
    ));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/offertory/saved-parishes') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = exactMemberBody(await readJson(request, 8 * 1024), ['request_id', 'parish_id']);
    const result = await saveOffertoryParish(env.DB, {
      requestId: body.request_id,
      parishId: body.parish_id
    }, principal);
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/app/offertory/saved-parishes/remove') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = exactMemberBody(await readJson(request, 8 * 1024), ['request_id', 'parish_id']);
    const result = await removeOffertorySavedParish(env.DB, {
      requestId: body.request_id,
      parishId: body.parish_id
    }, principal);
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/offertory/home-parish') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getOffertoryHomeParish(env.DB, principal.subject));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/offertory/home-parish') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = exactMemberBody(await readJson(request, 8 * 1024), ['request_id', 'parish_id']);
    const result = await setOffertoryHomeParish(env.DB, {
      requestId: body.request_id,
      parishId: body.parish_id,
      privacyVisibility: 'PRIVATE'
    }, principal);
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/app/offertory/home-parish/clear') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = exactMemberBody(await readJson(request, 8 * 1024), ['request_id']);
    const result = await clearOffertoryHomeParish(env.DB, {
      requestId: body.request_id
    }, principal);
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/app/offertory/pastoral-requests') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = exactMemberBody(
      await readJson(request, 8 * 1024),
      ['request_id', 'request_kind', 'summary']
    );
    const result = await submitMemberOffertoryPastoralRequest(env.DB, {
      requestId: body.request_id,
      requestKind: body.request_kind,
      summary: body.summary,
      preferredContact: 'IN_APP'
    }, {subject: principal.subject, ownerSubject: principal.subject});
    return publicJson(offertoryPastoralMemberProjection(result), result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/offertory/pastoral-requests') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const result = await listMemberOffertoryPastoralRequests(
      env.DB,
      {},
      {subject: principal.subject, ownerSubject: principal.subject}
    );
    return publicJson(offertoryPastoralMemberProjection(result));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/offertory/pastoral-request') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const result = await getMemberOffertoryPastoralRequest(
      env.DB,
      url.searchParams.get('pastoral_request_id'),
      {subject: principal.subject, ownerSubject: principal.subject}
    );
    return publicJson(offertoryPastoralMemberProjection(result));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/offertory/pastoral-request/cancel') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = exactMemberBody(
      await readJson(request, 8 * 1024),
      ['request_id', 'pastoral_request_id']
    );
    const result = await cancelMemberOffertoryPastoralRequest(env.DB, {
      requestId: body.request_id,
      pastoralRequestId: body.pastoral_request_id
    }, {subject: principal.subject, ownerSubject: principal.subject});
    return publicJson(offertoryPastoralMemberProjection(result), result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/offertory/privacy-preferences') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const result = await getOffertoryPrivacyPreferences(
      env.DB,
      principal.subject,
      {subject: principal.subject, ownerSubject: principal.subject}
    );
    return publicJson(offertoryPrivacyMemberProjection(result));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/offertory/privacy-preferences') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = exactMemberBody(
      await readJson(request, 8 * 1024),
      ['request_id', 'expected_version']
    );
    if (!Number.isInteger(body.expected_version) || body.expected_version < 0) {
      throw new HttpError(400, 'Request body is invalid');
    }
    const result = await updateOffertoryPrivacyPreferences(env.DB, {
      requestId: body.request_id,
      accountSubject: principal.subject,
      privacyVisibility: 'PRIVATE',
      channelPreference: 'IN_APP',
      directoryDisplay: false,
      marketingOptIn: false,
      exportConsent: false,
      consentVersion: 'offertory-privacy-v1',
      expectedVersion: body.expected_version,
      storefrontKey: 'CATHOLIC_CHRISTIAN',
      faithScope: 'CATHOLIC'
    }, {subject: principal.subject, ownerSubject: principal.subject});
    return publicJson(offertoryPrivacyMemberProjection(result), result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/app/offertory/privacy-preferences/revoke') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = exactMemberBody(await readJson(request, 8 * 1024), ['request_id']);
    const result = await revokeOffertoryPrivacyConsents(env.DB, {
      requestId: body.request_id,
      accountSubject: principal.subject,
      storefrontKey: 'CATHOLIC_CHRISTIAN',
      faithScope: 'CATHOLIC'
    }, {subject: principal.subject, ownerSubject: principal.subject});
    return publicJson(offertoryPrivacyMemberProjection(result), result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/rosary/account') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getRosaryAccount(env.DB, principal.subject));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/rosary/prayer-sessions') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = exactMemberBody(
      await readJson(request, 8 * 1024),
      ['request_id', 'mystery_set']
    );
    const result = await startPrivateRosaryPrayerSession(env.DB, {
      requestId: body.request_id,
      mysterySet: body.mystery_set
    }, {subject: principal.subject});
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/rosary/prayer-sessions') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listPrivateRosaryPrayerSessions(env.DB, {subject: principal.subject}));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/rosary/prayer-session') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getPrivateRosaryPrayerSession(
      env.DB,
      url.searchParams.get('session_id'),
      {subject: principal.subject}
    ));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/parish-assistance/categories') {
    await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listParishServiceCategories(env.DB));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/parish-assistance/requests') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = exactMemberBody(
      await readJson(request, 8 * 1024),
      ['request_id', 'category_id', 'summary', 'for_self', 'authority_note'],
      ['request_id', 'category_id', 'summary', 'for_self']
    );
    if (typeof body.for_self !== 'boolean'
      || (body.for_self && Object.prototype.hasOwnProperty.call(body, 'authority_note'))
      || (!body.for_self && !Object.prototype.hasOwnProperty.call(body, 'authority_note'))) {
      throw new HttpError(400, 'Request body is invalid');
    }
    const result = await createParishAssistanceRequest(env.DB, {
      requestId: body.request_id,
      categoryId: body.category_id,
      requesterSubject: principal.subject,
      summary: body.summary,
      forSelf: body.for_self,
      authorityNote: body.authority_note
    }, {
      subject: principal.subject,
      ownerSubject: principal.subject
    });
    return publicJson(parishAssistanceMemberProjection(result), result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/parish-assistance/requests') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const listed = await listParishAssistanceRequests(env.DB, principal.subject, {
      subject: principal.subject
    });
    return publicJson({
      ...parishAssistanceMemberProjection(listed),
      items: listed.items.map(parishAssistanceMemberProjection)
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/parish-assistance/request') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(parishAssistanceMemberProjection(await getParishAssistanceRequest(
      env.DB,
      url.searchParams.get('request_id'),
      {subject: principal.subject}
    )));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/parish-assistance/request/status-events') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listPrivateParishRequestStatusEvents(
      env.DB,
      url.searchParams.get('request_id'),
      {subject: principal.subject}
    ));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/parish-assistance/request/cancel') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = exactMemberBody(
      await readJson(request, 8 * 1024),
      ['request_id', 'assistance_request_id']
    );
    const result = await cancelParishAssistanceRequest(env.DB, {
      requestId: body.request_id,
      assistanceRequestId: body.assistance_request_id
    }, {subject: principal.subject});
    return publicJson(parishAssistanceMemberProjection(result), result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/app/myworks/profile') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = exactMemberBody(await readJson(request, 8 * 1024), ['request_id', 'display_name']);
    const result = await createMyWorksProfile(env.DB, {
      requestId: body.request_id,
      displayName: body.display_name,
      accountSubject: principal.subject
    }, principal);
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/myworks/profile') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMyWorksProfile(env.DB, principal.subject));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/myworks/profile/detail') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const profile = await getMyWorksProfile(env.DB, principal.subject);
    if (profile.profile_id !== url.searchParams.get('profile_id')) throw new HttpError(404, 'MyWorks profile not found');
    return publicJson(profile);
  }
  if (request.method === 'POST' && url.pathname === '/api/app/myworks/requests') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = exactMemberBody(
      await readJson(request, 8 * 1024),
      ['request_id', 'category', 'summary', 'for_self', 'authority_note'],
      ['request_id', 'category', 'summary', 'for_self']
    );
    if (typeof body.for_self !== 'boolean'
      || (body.for_self && Object.prototype.hasOwnProperty.call(body, 'authority_note'))) {
      throw new HttpError(400, 'Request body is invalid');
    }
    const result = await createMyWorksPastoralRequest(env.DB, {
      requestId: body.request_id,
      category: body.category,
      summary: body.summary,
      forSelf: body.for_self,
      authorityNote: body.authority_note
    }, {subject: principal.subject});
    return publicJson(myWorksHumanRouting(result), result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/myworks/requests') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const listed = await listMyWorksPastoralRequests(
      env.DB,
      principal.subject,
      {subject: principal.subject}
    );
    return publicJson({
      ...listed,
      dispatch: false,
      routing: 'HUMAN',
      items: listed.items.map(myWorksHumanRouting)
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/myworks/request') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(myWorksHumanRouting(await getMyWorksPastoralRequest(
      env.DB,
      url.searchParams.get('request_id'),
      {subject: principal.subject}
    )));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/myworks/request/cancel') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = exactMemberBody(
      await readJson(request, 8 * 1024),
      ['request_id', 'assistance_request_id']
    );
    const result = await cancelMyWorksPastoralRequest(env.DB, {
      requestId: body.request_id,
      assistanceRequestId: body.assistance_request_id
    }, {subject: principal.subject});
    return publicJson(myWorksHumanRouting(result), result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/app/myworks/intentions') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = exactMemberBody(
      await readJson(request, 8 * 1024),
      ['request_id', 'intention_text']
    );
    const result = await createMyWorksPrayerIntention(env.DB, {
      requestId: body.request_id,
      intentionText: body.intention_text,
      ownerSubject: principal.subject,
      privacyScope: 'PRIVATE',
      consentRecorded: true
    }, {
      subject: principal.subject,
      ownerSubject: principal.subject
    });
    return publicJson(
      myWorksPrivateIntentionProjection(result),
      result.idempotent ? 200 : 201
    );
  }
  if (request.method === 'POST' && url.pathname === '/api/app/myworks/resources') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Educational resource body must be a JSON object');
    const allowed = new Set([
      'request_id', 'public_slug', 'title', 'summary', 'resource_kind',
      'storefront_key', 'storefront', 'live_email_sent'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Educational resource field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish educational resources are not available');
    }
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    if (body.resource_kind !== 'ARTICLE' && body.resource_kind !== 'GUIDE') {
      throw new HttpError(400, 'Media files stay off');
    }
    const result = await createMyWorksEducationalResource(env.DB, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      summary: body.summary,
      resourceKind: body.resource_kind
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      resource_id: result.resource_id,
      public_slug: result.public_slug,
      title: result.title,
      summary: result.summary,
      resource_kind: result.resource_kind,
      status: result.status,
      faith_scope: 'CATHOLIC',
      media_attached: false,
      doctrine_answered: false,
      live_email_sent: false,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/myworks/resources') {
    if (url.search) throw new HttpError(404, 'Not found');
    await verifyMemberRequest(env.DB, credentials(request), env);
    const listed = await listMyWorksEducationalResources(env.DB);
    return publicJson({
      state: listed.items.length ? 'ready' : 'empty',
      faith_scope: 'CATHOLIC',
      media_attached: false,
      doctrine_answered: false,
      live_email_sent: false,
      items: listed.items
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/myworks/intentions') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const listed = await listPrivateMyWorksPrayerIntentions(
      env.DB,
      principal.subject,
      {subject: principal.subject}
    );
    return publicJson({
      ...myWorksPrivateIntentionProjection(listed),
      items: listed.items.map(myWorksPrivateIntentionProjection)
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/myworks/intention') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(myWorksPrivateIntentionProjection(await getPrivateMyWorksPrayerIntention(
      env.DB,
      url.searchParams.get('intention_id'),
      principal.subject,
      {subject: principal.subject}
    )));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/myworks/churches') {
    await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listPublicMyWorksChurches(env.DB, {
      city: url.searchParams.get('city') || undefined,
      region: url.searchParams.get('region') || undefined,
      countryCode: url.searchParams.get('country') || undefined
    }));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/myworks/church') {
    await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getPublicMyWorksChurch(env.DB, url.searchParams.get('slug')));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/myworks/opportunities') {
    await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMyWorksOpportunityPublic(env.DB, {
      workCategory: url.searchParams.get('work_category') || undefined,
      limit: myWorksListLimit(url.searchParams.get('limit'))
    }));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/myworks/opportunity') {
    await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMyWorksOpportunityPublic(
      env.DB,
      url.searchParams.get('opportunity_id') || url.searchParams.get('public_slug')
    ));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/myworks/volunteer-signups') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = exactMemberBody(
      await readJson(request, 8 * 1024),
      ['request_id', 'opportunity_id']
    );
    const result = await createPrivateMyWorksVolunteerSignup(env.DB, {
      requestId: body.request_id,
      opportunityId: body.opportunity_id
    }, {subject: principal.subject});
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/myworks/volunteer-signups') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listPrivateMyWorksVolunteerSignups(env.DB, {
      subject: principal.subject
    }));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/myworks/volunteer-signup') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getPrivateMyWorksVolunteerSignup(
      env.DB,
      url.searchParams.get('signup_id'),
      {subject: principal.subject}
    ));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/myworks/volunteer-signup/cancel') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = exactMemberBody(
      await readJson(request, 8 * 1024),
      ['request_id', 'signup_id']
    );
    const result = await cancelPrivateMyWorksVolunteerSignup(env.DB, {
      requestId: body.request_id,
      signupId: body.signup_id
    }, {subject: principal.subject});
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/cart') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberCatholicCart(
      env.DB,
      principal,
      env,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/cart/lines') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberCatholicCartLine(
      env.DB,
      principal,
      env,
      url.searchParams.get('line_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/cart/lines') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await addMemberCatholicCartLine(env.DB, principal, env, {
      requestId: body.request_id,
      membershipId: body.membership_id,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/cart/lines/quantity') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    return publicJson(await setMemberCatholicCartLineQuantity(env.DB, principal, env, {
      requestId: body.request_id,
      lineId: body.line_id,
      quantity: body.quantity,
      storefrontKey: body.storefront_key || body.storefront
    }), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/cart/lines/remove') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    return publicJson(await removeMemberCatholicCartLine(env.DB, principal, env, {
      requestId: body.request_id,
      lineId: body.line_id
    }), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/catalog') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberCatholicCatalog(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/catalog/legacy-count') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['storefront_key', 'storefront', 'payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    const storefrontKey = url.searchParams.get('storefront_key') || url.searchParams.get('storefront');
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish goods are not available');
    }
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    const listed = await listNonPublicLegacyCatalog(env.DB, {page: 1, page_size: 1});
    return publicJson({
      item_count: Number(listed.total),
      page_count: Number(listed.pages),
      state: Number(listed.total) > 0 ? 'ready' : 'empty',
      catalog_published: false,
      payment_executed: false,
      live_email_sent: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/catalog/legacy-item') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['stable_id', 'storefront_key', 'storefront', 'payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    const storefrontKey = url.searchParams.get('storefront_key') || url.searchParams.get('storefront');
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish goods are not available');
    }
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    const stableId = url.searchParams.get('stable_id');
    if (!stableId || url.searchParams.getAll('stable_id').length !== 1 || !/^[A-Za-z0-9][A-Za-z0-9._:-]{7,159}$/.test(stableId)) {
      throw new HttpError(400, 'Artwork is invalid');
    }
    const artwork = await getNonPublicLegacyArtwork(env.DB, stableId);
    return publicJson({
      found: true,
      offered_for_sale: artwork.offered_for_sale === true,
      sale_ready: artwork.sale_ready === true,
      catalog_published: false,
      payment_executed: false,
      live_email_sent: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/catalog/public-scope') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['slug', 'payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    const slug = url.searchParams.get('slug');
    if (!slug || url.searchParams.getAll('slug').length !== 1) throw new HttpError(400, 'Catalog scope is required');
    if (!/^[a-z][a-z-]{2,40}$/.test(slug)) throw new HttpError(404, 'Not found');
    const scope = publicCatalogScope(slug);
    if (!scope) throw new HttpError(404, 'Not found');
    if (scope.storefront_key !== 'CATHOLIC_CHRISTIAN' || scope.storefront_id !== CATHOLIC_STOREFRONT_ID) {
      throw new HttpError(403, 'Hebrew/Jewish goods are not available');
    }
    return publicJson({
      slug: 'catholic-christian',
      storefront_key: 'CATHOLIC_CHRISTIAN',
      recognized: true,
      catalog_published: false,
      payment_executed: false,
      live_email_sent: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/catalog/membership-count') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['storefront_key', 'storefront', 'payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (url.searchParams.has('storefront_key') && url.searchParams.has('storefront')) throw new HttpError(404, 'Not found');
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    const storefrontKey = url.searchParams.get('storefront_key') || url.searchParams.get('storefront');
    if (!storefrontKey || url.searchParams.getAll(url.searchParams.has('storefront_key') ? 'storefront_key' : 'storefront').length !== 1) {
      throw new HttpError(400, 'Storefront is required');
    }
    if (storefrontKey === 'HEBREW_JEWISH' || storefrontKey === 'hebrew-jewish') {
      throw new HttpError(403, 'Hebrew/Jewish goods are not available');
    }
    if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') throw new HttpError(404, 'Not found');
    let rows;
    try {
      rows = await listStorefrontMemberships(env.DB, 'CATHOLIC_CHRISTIAN');
    } catch (error) {
      if (error?.code === 'STOREFRONT_GRANT_DENIED') throw new HttpError(403, 'Hebrew/Jewish goods are not available');
      throw error;
    }
    if (!Array.isArray(rows)) throw new HttpError(503, 'Catalog memberships are temporarily unavailable');
    return publicJson({
      storefront_key: 'CATHOLIC_CHRISTIAN',
      membership_count: rows.length,
      state: rows.length ? 'ready' : 'empty',
      catalog_published: false,
      payment_executed: false,
      live_email_sent: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/catalog/search-scope') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['storefront_key', 'storefront', 'faith', 'religion', 'payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (url.searchParams.has('storefront_key') && url.searchParams.has('storefront')) throw new HttpError(404, 'Not found');
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    const storefrontKey = url.searchParams.get('storefront_key') || url.searchParams.get('storefront');
    const storefrontName = url.searchParams.has('storefront_key') ? 'storefront_key' : 'storefront';
    if (!storefrontKey || url.searchParams.getAll(storefrontName).length !== 1) throw new HttpError(400, 'Storefront is required');
    for (const name of ['faith', 'religion']) {
      if (url.searchParams.getAll(name).length > 1) throw new HttpError(404, 'Not found');
      const value = url.searchParams.get(name);
      if (value !== null && !/^[A-Za-z][A-Za-z-]{0,40}$/.test(value)) throw new HttpError(404, 'Not found');
    }
    const search = catholicCatalogSearch(url);
    if (search === null) {
      if (storefrontKey === 'HEBREW_JEWISH' || storefrontKey === 'hebrew-jewish') {
        throw new HttpError(403, 'Hebrew/Jewish goods are not available');
      }
      throw new HttpError(404, 'Not found');
    }
    if (search !== '') throw new HttpError(404, 'Not found');
    return publicJson({
      storefront_key: 'CATHOLIC_CHRISTIAN',
      scope_accepted: true,
      catalog_published: false,
      payment_executed: false,
      live_email_sent: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/catalog/tags') {
    const requestId = url.searchParams.get('request_id');
    if (requestId) {
      const principal = await verifyMemberRequest(env.DB, credentials(request), env);
      if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
      const allowed = new Set(['request_id', 'payment_executed', 'live_payment_executed', 'live_email_sent']);
      for (const key of url.searchParams.keys()) {
        if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
        if (!allowed.has(key)) throw new HttpError(404, 'Not found');
      }
      if (
        url.searchParams.get('payment_executed') === 'true'
        || url.searchParams.get('live_payment_executed') === 'true'
        || url.searchParams.get('live_email_sent') === 'true'
      ) {
        throw new HttpError(400, 'Payment and live email stay off');
      }
      if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
      if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
      const listed = await env.DB.prepare(
        `SELECT command.tag_count, storefront.storefront_key
         FROM catalog_subject_tag_commands command
         JOIN commerce_storefronts storefront
           ON storefront.id=command.storefront_id AND storefront.storefront_key='CATHOLIC_CHRISTIAN'
         WHERE command.request_id=?`
      ).bind(requestId).all();
      const rows = listed?.results ?? [];
      const tagCount = Number(rows[0]?.tag_count);
      if (
        rows.length !== 1
        || rows[0].storefront_key !== 'CATHOLIC_CHRISTIAN'
        || !Number.isSafeInteger(tagCount)
        || tagCount < 0
      ) {
        throw new HttpError(404, 'Subject labels not found');
      }
      return publicJson({
        found: true,
        storefront_key: 'CATHOLIC_CHRISTIAN',
        tag_count: tagCount,
        hebrew_inventory: false,
        catalog_published: false,
        payment_executed: false,
        live_payment_executed: false,
        live_email_sent: false,
        faith_inferred: false,
        theology_decided: false
      }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
    }
    const keys = [...url.searchParams.keys()];
    const allowed = new Set(['membership_id', 'storefront_key', 'storefront']);
    if (!keys.includes('membership_id') || keys.some((key) => !allowed.has(key) || url.searchParams.getAll(key).length !== 1)) {
      throw new HttpError(404, 'Not found');
    }
    if (url.searchParams.has('storefront_key') && url.searchParams.has('storefront')) {
      throw new HttpError(404, 'Not found');
    }
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberSubjectTags(
      env.DB,
      principal,
      url.searchParams.get('membership_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/catalog/tags') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Subject tag body must be a JSON object');
    const allowed = new Set(['request_id', 'membership_id', 'tags', 'storefront_key', 'storefront', 'payment_executed']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Subject tag field is not allowed');
    const result = await saveMemberSubjectTags(env.DB, principal, {
      requestId: body.request_id,
      membershipId: body.membership_id,
      tags: body.tags,
      paymentExecuted: body.payment_executed,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/catalog/list-shell') {
    if (url.search) throw new HttpError(404, 'Not found');
    await verifyMemberRequest(env.DB, credentials(request), env);
    const shell = await getStorefrontListShell(env.DB, 'CATHOLIC_CHRISTIAN');
    return publicJson({
      storefront_key: 'CATHOLIC_CHRISTIAN',
      status: shell.status,
      published: shell.published === true,
      empty_catalog_allowed: shell.empty_catalog_allowed !== false,
      cart_merge_forbidden: true,
      other_cart_preserved: true,
      invent_inventory_forbidden: true,
      proposed_copy_production_approved: false,
      catalog_items_invented: false,
      live_payment_executed: false,
      locale_note: shell.locale_note
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/catalog/list-shell') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'List shell body must be a JSON object');
    const allowed = new Set([
      'request_id', 'storefront_key', 'storefront', 'locale_note', 'empty_catalog_allowed',
      'cart_merge_allowed', 'merge_requested', 'discard_other_cart', 'invent_inventory',
      'catalog_items_invented', 'proposed_copy_production_approved', 'live_payment_executed'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'List shell field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront || 'CATHOLIC_CHRISTIAN';
    if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish catalog goods are not available');
    }
    if (body.empty_catalog_allowed === false) throw new HttpError(400, 'Empty catalog honesty stays on');
    if (body.live_payment_executed === true) throw new HttpError(400, 'Live payment stays off');
    const result = await publishStorefrontListShell(env.DB, {
      requestId: body.request_id,
      storefrontKey: 'CATHOLIC_CHRISTIAN',
      localeNote: body.locale_note,
      emptyCatalogAllowed: true,
      cartMergeAllowed: body.cart_merge_allowed,
      mergeRequested: body.merge_requested,
      discardOtherCart: body.discard_other_cart,
      inventInventory: body.invent_inventory,
      catalogItemsInvented: body.catalog_items_invented,
      proposedCopyProductionApproved: body.proposed_copy_production_approved
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      storefront_key: 'CATHOLIC_CHRISTIAN',
      status: result.status,
      published: true,
      empty_catalog_allowed: true,
      cart_merge_forbidden: true,
      other_cart_preserved: true,
      invent_inventory_forbidden: true,
      proposed_copy_production_approved: false,
      catalog_items_invented: false,
      live_payment_executed: false,
      locale_note: result.locale_note,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/catalog/list-shell/withdraw') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (
      url.searchParams.get('payment_executed') === 'true'
      || url.searchParams.get('live_payment_executed') === 'true'
      || url.searchParams.get('live_email_sent') === 'true'
    ) {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT result_json FROM storefront_list_shell_commands
       WHERE action='WITHDRAW_SHELL' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    if (!saved || typeof saved !== 'object' || saved.status !== 'WITHDRAWN' || saved.storefront_key !== 'CATHOLIC_CHRISTIAN') {
      throw new HttpError(404, 'List shell withdrawal not found');
    }
    return publicJson({
      found: true,
      storefront_key: 'CATHOLIC_CHRISTIAN',
      status: 'WITHDRAWN',
      published: false,
      empty_catalog_allowed: saved.empty_catalog_allowed !== false,
      cart_merge_forbidden: true,
      other_cart_preserved: true,
      invent_inventory_forbidden: true,
      proposed_copy_production_approved: false,
      catalog_items_invented: false,
      catalog_published: false,
      live_payment_executed: false,
      live_email_sent: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/catalog/list-shell/withdraw') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'List shell body must be a JSON object');
    const allowed = new Set(['request_id', 'storefront_key', 'storefront', 'live_payment_executed']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'List shell field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront || 'CATHOLIC_CHRISTIAN';
    if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish catalog goods are not available');
    }
    if (body.live_payment_executed === true) throw new HttpError(400, 'Live payment stays off');
    const result = await withdrawStorefrontListShell(env.DB, {
      requestId: body.request_id,
      storefrontKey: 'CATHOLIC_CHRISTIAN'
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      storefront_key: 'CATHOLIC_CHRISTIAN',
      status: result.status,
      published: false,
      empty_catalog_allowed: true,
      cart_merge_forbidden: true,
      other_cart_preserved: true,
      invent_inventory_forbidden: true,
      proposed_copy_production_approved: false,
      catalog_items_invented: false,
      live_payment_executed: false,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/catalog/order') {
    const requestId = url.searchParams.get('request_id');
    if (requestId) {
      const principal = await verifyMemberRequest(env.DB, credentials(request), env);
      if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
      const allowed = new Set(['request_id', 'payment_executed', 'live_payment_executed', 'live_email_sent']);
      for (const key of url.searchParams.keys()) {
        if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
        if (!allowed.has(key)) throw new HttpError(404, 'Not found');
      }
      if (
        url.searchParams.get('payment_executed') === 'true'
        || url.searchParams.get('live_payment_executed') === 'true'
        || url.searchParams.get('live_email_sent') === 'true'
      ) {
        throw new HttpError(400, 'Payment and live email stay off');
      }
      if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
      if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
      const prior = await env.DB.prepare(
        `SELECT event.event_kind, event.from_version, event.to_version, storefront.storefront_key
         FROM catalog_storefront_membership_order_commands command
         JOIN catalog_storefront_membership_order_events event
           ON event.command_id=command.id AND event.event_kind='REORDERED'
         JOIN commerce_storefronts storefront
           ON storefront.id=command.storefront_id AND storefront.storefront_key='CATHOLIC_CHRISTIAN'
         WHERE command.id=?`
      ).bind(requestId).first();
      const fromVersion = Number(prior?.from_version);
      const toVersion = Number(prior?.to_version);
      if (
        !prior
        || prior.event_kind !== 'REORDERED'
        || prior.storefront_key !== 'CATHOLIC_CHRISTIAN'
        || !Number.isSafeInteger(fromVersion)
        || !Number.isSafeInteger(toVersion)
        || toVersion !== fromVersion + 1
      ) {
        throw new HttpError(404, 'Catalog order move not found');
      }
      return publicJson({
        found: true,
        storefront_key: 'CATHOLIC_CHRISTIAN',
        reordered: true,
        order_version: toVersion,
        payment_executed: false,
        hebrew_goods_invented: false,
        catalog_published: false,
        live_payment_executed: false,
        live_email_sent: false,
        faith_inferred: false,
        theology_decided: false
      }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
    }
    const keys = [...url.searchParams.keys()];
    const allowed = new Set(['page', 'storefront_key', 'storefront']);
    if (url.searchParams.has('storefront_key') && url.searchParams.has('storefront')) {
      throw new HttpError(404, 'Not found');
    }
    if (keys.some((key) => !allowed.has(key) || url.searchParams.getAll(key).length !== 1)) {
      throw new HttpError(404, 'Not found');
    }
    const pageText = url.searchParams.get('page');
    if (pageText != null && !/^[1-9][0-9]{0,5}$/.test(pageText)) throw new HttpError(404, 'Not found');
    const storefrontKey = url.searchParams.get('storefront_key') || url.searchParams.get('storefront') || 'CATHOLIC_CHRISTIAN';
    if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish catalog goods are not available');
    }
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const order = await getStorefrontMembershipOrder(env.DB, {
      storefrontKey: 'CATHOLIC_CHRISTIAN',
      page: pageText == null ? 1 : Number(pageText),
      pageSize: 20
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      storefront_key: 'CATHOLIC_CHRISTIAN',
      order_version: order.order_version,
      page: order.page,
      page_size: order.page_size,
      total: order.total,
      pages: order.pages,
      payment_executed: false,
      hebrew_goods_invented: false,
      items: order.items.map((item) => ({
        membership_id: item.membership_id,
        store_position: item.store_position,
        public_title: item.public_title,
        publication_state: item.publication_state
      }))
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/catalog/order') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Catalog order body must be a JSON object');
    const allowed = new Set([
      'request_id', 'expected_version', 'membership_id', 'place_before', 'note',
      'storefront_key', 'storefront', 'live_payment_executed'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Catalog order field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront || 'CATHOLIC_CHRISTIAN';
    if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish catalog goods are not available');
    }
    if (body.live_payment_executed === true) throw new HttpError(400, 'Live payment stays off');
    const idPattern = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
    if (typeof body.membership_id !== 'string' || !idPattern.test(body.membership_id)) {
      throw new HttpError(400, 'Membership is invalid');
    }
    if (typeof body.place_before !== 'string' || !idPattern.test(body.place_before)) {
      throw new HttpError(400, 'Place-before membership is invalid');
    }
    if (body.membership_id === body.place_before) throw new HttpError(400, 'Catalog order move is invalid');
    const actor = {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    };
    const ids = [];
    let version = null;
    let page = 1;
    let pages = 1;
    do {
      const listed = await getStorefrontMembershipOrder(env.DB, {
        storefrontKey: 'CATHOLIC_CHRISTIAN',
        page,
        pageSize: 500
      }, actor);
      version = listed.order_version;
      pages = listed.pages;
      ids.push(...listed.items.map((item) => item.membership_id));
      page += 1;
    } while (page <= pages && page <= 10);
    if (!Number.isInteger(body.expected_version) || body.expected_version !== version) {
      throw new HttpError(409, 'Storefront order changed');
    }
    const from = ids.indexOf(body.membership_id);
    const before = ids.indexOf(body.place_before);
    if (from < 0 || before < 0) throw new HttpError(404, 'Membership not found');
    ids.splice(from, 1);
    ids.splice(ids.indexOf(body.place_before), 0, body.membership_id);
    const moved = await executeStorefrontMembershipOrder(env.DB, {
      storefrontKey: 'CATHOLIC_CHRISTIAN',
      requestId: body.request_id,
      expectedVersion: body.expected_version,
      orderedMembershipIds: ids,
      note: body.note
    }, actor);
    return publicJson({
      storefront_key: 'CATHOLIC_CHRISTIAN',
      order_version: moved.order_version,
      moved_membership_id: body.membership_id,
      placed_before: body.place_before,
      payment_executed: false,
      hebrew_goods_invented: false,
      idempotent: moved.idempotent === true
    }, moved.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/catalog/lifecycle') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (
      url.searchParams.get('payment_executed') === 'true'
      || url.searchParams.get('live_payment_executed') === 'true'
      || url.searchParams.get('live_email_sent') === 'true'
    ) {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT command.action, command.target_state, storefront.storefront_key
       FROM catalog_membership_lifecycle_commands command
       JOIN commerce_storefronts storefront
         ON storefront.id=command.storefront_id AND storefront.storefront_key='CATHOLIC_CHRISTIAN'
       WHERE command.id=?`
    ).bind(requestId).first();
    const action = prior?.action;
    const toState = prior?.target_state;
    const archive = action === 'ARCHIVE' && toState === 'ARCHIVED';
    const restore = action === 'RESTORE' && (toState === 'DRAFT' || toState === 'UNPUBLISHED');
    if (!prior || prior.storefront_key !== 'CATHOLIC_CHRISTIAN' || (!archive && !restore)) {
      throw new HttpError(404, 'Catalog lifecycle not found');
    }
    return publicJson({
      found: true,
      storefront_key: 'CATHOLIC_CHRISTIAN',
      action,
      to_state: toState,
      catalog_published: false,
      payment_executed: false,
      hebrew_goods_invented: false,
      live_payment_executed: false,
      live_email_sent: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/catalog/lifecycle') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Lifecycle body must be a JSON object');
    const allowed = new Set([
      'request_id', 'membership_id', 'action', 'expected_state', 'expected_content_version',
      'expected_content_hash', 'note', 'storefront_key', 'storefront', 'live_payment_executed'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Lifecycle field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront || 'CATHOLIC_CHRISTIAN';
    if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish catalog goods are not available');
    }
    if (body.live_payment_executed === true) throw new HttpError(400, 'Live payment stays off');
    if (body.action !== 'ARCHIVE' && body.action !== 'RESTORE') throw new HttpError(400, 'Lifecycle action is invalid');
    const result = await executeStorefrontMembershipLifecycle(env.DB, {
      storefrontKey: 'CATHOLIC_CHRISTIAN',
      membershipId: body.membership_id,
      action: body.action,
      expectedState: body.expected_state,
      expectedContentVersion: body.expected_content_version,
      expectedContentHash: body.expected_content_hash,
      requestId: body.request_id,
      note: body.note
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      membership_id: result.membership_id,
      storefront_key: 'CATHOLIC_CHRISTIAN',
      action: result.action,
      from_state: result.from_state,
      to_state: result.to_state,
      content_version: result.content_version,
      payment_executed: false,
      hebrew_goods_invented: false,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/catalog/seo') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (
      url.searchParams.get('payment_executed') === 'true'
      || url.searchParams.get('live_payment_executed') === 'true'
      || url.searchParams.get('live_email_sent') === 'true'
    ) {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT command.action, command.target_seo_version, storefront.storefront_key
       FROM catalog_membership_seo_commands command
       JOIN commerce_storefronts storefront
         ON storefront.id=command.storefront_id AND storefront.storefront_key='CATHOLIC_CHRISTIAN'
       WHERE command.id=?`
    ).bind(requestId).first();
    const action = prior?.action;
    const seoVersion = Number(prior?.target_seo_version);
    const recorded = (action === 'CREATE' || action === 'UPDATE') && Number.isSafeInteger(seoVersion) && seoVersion >= 1;
    if (!prior || prior.storefront_key !== 'CATHOLIC_CHRISTIAN' || !recorded) {
      throw new HttpError(404, 'Catalog search text not found');
    }
    return publicJson({
      found: true,
      storefront_key: 'CATHOLIC_CHRISTIAN',
      action,
      seo_version: seoVersion,
      catalog_published: false,
      payment_executed: false,
      hebrew_goods_invented: false,
      live_payment_executed: false,
      live_email_sent: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/catalog/seo') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'SEO body must be a JSON object');
    const allowed = new Set([
      'request_id', 'membership_id', 'expected_content_version', 'expected_content_hash',
      'expected_seo_version', 'expected_seo_hash',
      'seo_title', 'meta_description', 'storefront_key', 'storefront', 'live_payment_executed'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'SEO field is not allowed');
    const hasSeoVersion = Object.hasOwn(body, 'expected_seo_version') && body.expected_seo_version != null;
    const hasSeoHash = Object.hasOwn(body, 'expected_seo_hash') && body.expected_seo_hash != null;
    if (hasSeoVersion !== hasSeoHash) throw new HttpError(400, 'SEO version context is invalid');
    const storefrontKey = body.storefront_key || body.storefront || 'CATHOLIC_CHRISTIAN';
    if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish catalog goods are not available');
    }
    if (body.live_payment_executed === true) throw new HttpError(400, 'Live payment stays off');
    const saved = await executeStorefrontMembershipSeo(env.DB, {
      storefrontKey: 'CATHOLIC_CHRISTIAN',
      membershipId: body.membership_id,
      requestId: body.request_id,
      expectedMembershipContentVersion: body.expected_content_version,
      expectedMembershipContentHash: body.expected_content_hash,
      expectedSeoVersion: hasSeoVersion ? body.expected_seo_version : null,
      expectedSeoHash: hasSeoHash ? body.expected_seo_hash : null,
      seoTitle: body.seo_title,
      metaDescription: body.meta_description
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      membership_id: saved.membership_id,
      storefront_key: 'CATHOLIC_CHRISTIAN',
      seo_version: saved.seo_version,
      seo_hash: saved.seo_hash,
      payment_executed: false,
      hebrew_goods_invented: false,
      idempotent: saved.idempotent === true
    }, saved.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/catalog/item') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberCatholicCatalogItem(
      env.DB,
      principal,
      url.searchParams.get('membership_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/cart/quote') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await quoteMemberCatholicCart(
      env.DB,
      principal,
      env,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/cart/quote') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    await readJson(request, 8 * 1024).catch(() => ({}));
    return publicJson(await quoteMemberCatholicCart(env.DB, principal, env), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/checkouts') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberSandboxCheckouts(env.DB, principal), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/checkout') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await sandboxMemberCheckout(env.DB, principal, env, {
      requestId: body.request_id,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/checkout') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberSandboxCheckout(env.DB, principal, url.searchParams.get('checkout_id')), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/item') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getCatholicCustomerOrder(env.DB, url.searchParams.get('order_ref'), {
      subject: principal.subject,
      ownerSubject: env.ownerSubject || env.SARAH_AUTH_SUB
    }), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/return-reviews') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Return review body must be a JSON object');
    const allowed = new Set([
      'request_id', 'order_ref', 'expected_version', 'resolution', 'details',
      'idempotency_key', 'live_refund_executed', 'ai_determination'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Return review field is not allowed');
    const result = await requestCatholicReturnReview(env.DB, {
      requestId: body.request_id || body.idempotency_key,
      orderRef: body.order_ref,
      expectedVersion: body.expected_version,
      resolution: body.resolution,
      details: body.details,
      liveRefundExecuted: body.live_refund_executed,
      aiDetermination: body.ai_determination
    }, {subject: principal.subject});
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/return-reviews') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const listed = await listCatholicReturnReviews(env.DB, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      state: listed.items.length ? 'ready' : 'empty',
      live_refund_executed: false,
      live_email_sent: false,
      items: listed.items.map((item) => ({
        review_id: item.review_id,
        order_reference: item.order_reference,
        state: item.state,
        resolution: item.resolution,
        operation_reference: item.operation_reference,
        pending_not_paid: item.pending_not_paid,
        decision_note: item.decision_note,
        live_refund_executed: false,
        live_email_sent: false
      }))
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/return-reviews/decision') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT result_json FROM commerce_customer_order_commands
       WHERE action='DECIDE_RETURN_REVIEW' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    if (!saved || typeof saved !== 'object') throw new HttpError(404, 'Return decision not found');
    const decisions = new Set(['UNDER_REVIEW', 'NEEDS_INFORMATION', 'APPROVED', 'DECLINED', 'CANCELLED']);
    return publicJson({
      found: true,
      state: decisions.has(saved.state) ? saved.state : 'unavailable',
      live_refund_executed: false,
      live_email_sent: false,
      payment_executed: false,
      catalog_published: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/return-reviews/decision') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Return decision body must be a JSON object');
    const allowed = new Set([
      'request_id', 'review_id', 'decision', 'decision_note',
      'live_refund_executed', 'execute_refund', 'live_email_sent'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Return decision field is not allowed');
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    const result = await decideCatholicReturnReview(env.DB, {
      requestId: body.request_id,
      reviewId: body.review_id,
      decision: body.decision,
      decisionNote: body.decision_note,
      liveRefundExecuted: body.live_refund_executed,
      executeRefund: body.execute_refund,
      liveEmailSent: body.live_email_sent
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      review_id: result.review_id,
      order_reference: result.order_reference,
      state: result.state,
      live_refund_executed: false,
      live_email_sent: false,
      idempotent: result.idempotent
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/operation') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getCatholicCustomerOperation(env.DB, url.searchParams.get('operation_reference'), {
      subject: principal.subject,
      ownerSubject: env.ownerSubject || env.SARAH_AUTH_SUB
    }), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/support-case') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getCatholicMemberSupportCase(env.DB, url.searchParams.get('order_ref'), {
      subject: principal.subject
    }), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/confirmation') {
    if ([...url.searchParams.keys()].length !== 1 || !url.searchParams.has('order_ref')) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const confirmation = await getCatholicMemberOrderConfirmation(env.DB, url.searchParams.get('order_ref'), {
      subject: principal.subject
    });
    return publicJson({
      status: confirmation.status,
      order_reference: confirmation.order_reference,
      storefront_key: 'CATHOLIC_CHRISTIAN',
      confirmation_id: confirmation.confirmation_id || null,
      delivery_channel: confirmation.delivery_channel || null,
      payload_summary: confirmation.payload_summary || null,
      live_email_sent: false,
      payment_executed: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/confirmations') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT result_json FROM commerce_snapshot_confirmation_commands
       WHERE action='QUEUE_SNAPSHOT_CONFIRMATION' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    if (
      !saved || typeof saved !== 'object' || saved.status !== 'QUEUED'
      || saved.delivery_channel !== 'EMAIL_OUTBOX' || saved.storefront_key !== 'CATHOLIC_CHRISTIAN'
      || Object.hasOwn(saved, 'duplicated')
    ) throw new HttpError(404, 'Confirmation not found');
    return publicJson({
      found: true,
      storefront_key: 'CATHOLIC_CHRISTIAN',
      delivery_channel: 'EMAIL_OUTBOX',
      status: 'QUEUED',
      live_email_sent: false,
      payment_executed: false,
      catalog_published: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/confirmations') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Confirmation body must be a JSON object');
    const allowed = new Set(['request_id', 'order_ref', 'storefront_key', 'storefront', 'live_email_sent']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Confirmation field is not allowed');
    const result = await queueCatholicSnapshotConfirmation(env.DB, {
      requestId: body.request_id,
      orderRef: body.order_ref,
      storefrontKey: body.storefront_key || body.storefront,
      liveEmailSent: body.live_email_sent
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      confirmation_id: result.confirmation_id,
      order_reference: result.order_reference,
      storefront_key: 'CATHOLIC_CHRISTIAN',
      delivery_channel: result.delivery_channel,
      status: result.status,
      live_email_sent: false,
      payment_executed: false,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/confirmations/retry') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT result_json FROM commerce_snapshot_confirmation_commands
       WHERE action='RETRY_SNAPSHOT_CONFIRMATION' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    if (
      !saved || typeof saved !== 'object' || saved.status !== 'RETRY_QUEUED'
      || saved.duplicated !== false || saved.delivery_channel !== 'EMAIL_OUTBOX'
      || saved.storefront_key !== 'CATHOLIC_CHRISTIAN'
    ) throw new HttpError(404, 'Confirmation retry not found');
    return publicJson({
      found: true,
      storefront_key: 'CATHOLIC_CHRISTIAN',
      delivery_channel: 'EMAIL_OUTBOX',
      status: 'RETRY_QUEUED',
      duplicated: false,
      live_email_sent: false,
      payment_executed: false,
      catalog_published: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/confirmations/retry') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Confirmation body must be a JSON object');
    const allowed = new Set(['request_id', 'order_ref', 'storefront_key', 'storefront', 'live_email_sent']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Confirmation field is not allowed');
    const result = await retryCatholicSnapshotConfirmation(env.DB, {
      requestId: body.request_id,
      orderRef: body.order_ref,
      storefrontKey: body.storefront_key || body.storefront,
      liveEmailSent: body.live_email_sent
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      confirmation_id: result.confirmation_id,
      order_reference: result.order_reference,
      storefront_key: 'CATHOLIC_CHRISTIAN',
      delivery_channel: result.delivery_channel,
      status: result.status,
      live_email_sent: false,
      payment_executed: false,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/shipment') {
    if ([...url.searchParams.keys()].length !== 1 || !url.searchParams.has('order_ref')) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getCatholicMemberOrderShipment(env.DB, url.searchParams.get('order_ref'), {
      subject: principal.subject
    }), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/shipments') {
    const keys = [...url.searchParams.keys()];
    const allowed = new Set(['order_ref', 'storefront_key', 'storefront']);
    if (
      !url.searchParams.has('order_ref') ||
      url.searchParams.getAll('order_ref').length !== 1 ||
      keys.some((key) => !allowed.has(key) || url.searchParams.getAll(key).length !== 1) ||
      (url.searchParams.has('storefront_key') && url.searchParams.has('storefront'))
    ) throw new HttpError(404, 'Not found');
    const storefrontKey = url.searchParams.get('storefront_key') || url.searchParams.get('storefront');
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish shipments are not available');
    }
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const listed = await listCatholicOrderShipments(env.DB, url.searchParams.get('order_ref'), {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      order_reference: listed.order_ref,
      storefront_key: 'CATHOLIC_CHRISTIAN',
      carrier_api_called: false,
      live_carrier_tracking: false,
      payment_executed: false,
      items: (listed.items || []).map((item) => {
        const tail = Array.from(String(item.tracking_reference || '')).slice(-4).join('');
        return {
          shipment_id: item.shipment_id,
          carrier_code: item.carrier_code,
          status: item.status,
          tracking_reference_masked: `••••${tail}`
        };
      })
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/shipments') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Shipment body must be a JSON object');
    const allowed = new Set([
      'request_id', 'order_ref', 'carrier_code', 'tracking_reference',
      'storefront_key', 'storefront', 'live_carrier_tracking', 'carrier_api_called'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Shipment field is not allowed');
    const result = await createCatholicSnapshotShipment(env.DB, {
      requestId: body.request_id,
      orderRef: body.order_ref,
      carrierCode: body.carrier_code,
      trackingReference: body.tracking_reference,
      storefrontKey: body.storefront_key || body.storefront,
      liveCarrierTracking: body.live_carrier_tracking,
      carrierApiCalled: body.carrier_api_called
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      shipment_id: result.shipment_id,
      order_reference: result.order_reference,
      storefront_key: 'CATHOLIC_CHRISTIAN',
      carrier_code: result.carrier_code,
      tracking_reference_masked: result.tracking_reference_masked,
      status: result.status,
      carrier_api_called: false,
      live_carrier_tracking: false,
      idempotent: result.idempotent
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/shipment-records') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT result_json FROM commerce_order_support_commands
       WHERE action='CREATE_SHIPMENT' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    if (!saved || typeof saved !== 'object' || typeof saved.tracking_reference !== 'string' || saved.tracking_reference.length < 4) {
      throw new HttpError(404, 'Shipment record not found');
    }
    const tracked = Array.from(saved.tracking_reference);
    const carrierCode = typeof saved.carrier_code === 'string' && /^[A-Za-z0-9][A-Za-z0-9._-]{1,39}$/.test(saved.carrier_code)
      ? saved.carrier_code
      : 'unavailable';
    return publicJson({
      found: true,
      status: saved.status === 'CREATED' ? 'CREATED' : 'unavailable',
      carrier_code: carrierCode,
      tracking_reference_masked: tracked.length <= 4 ? '••••' : `••••${tracked.slice(-4).join('')}`,
      faith_scope: saved.faith_scope === 'CATHOLIC' ? 'CATHOLIC' : 'unavailable',
      carrier_api_called: false,
      live_carrier_tracking: false,
      live_email_sent: false,
      live_refund_executed: false,
      payment_executed: false,
      catalog_published: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/shipment-records') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Shipment record body must be a JSON object');
    const allowed = new Set([
      'request_id', 'order_ref', 'carrier_code', 'tracking_reference',
      'storefront_key', 'storefront', 'live_carrier_tracking', 'carrier_api_called',
      'payment_executed', 'live_email_sent', 'live_refund_executed', 'execute_refund'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Shipment record field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish shipments are not available');
    }
    if (body.live_carrier_tracking === true || body.carrier_api_called === true) {
      throw new HttpError(400, 'Live carrier tracking stays off');
    }
    if (body.payment_executed === true || body.live_refund_executed === true || body.execute_refund === true) {
      throw new HttpError(400, 'Refund stays off');
    }
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    const invented = new Set(['UNKNOWN', 'TBD', 'N/A', 'NA', 'PENDING', 'PLACEHOLDER', 'TEST', '0000', 'NONE']);
    if (typeof body.tracking_reference === 'string') {
      const normalized = body.tracking_reference.trim().toUpperCase();
      if (invented.has(normalized) || /^0+$/.test(normalized)) {
        throw new HttpError(400, 'Tracking reference must be recorded, not invented');
      }
    }
    if (!principal.roles.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const result = await createOrderShipment(env.DB, {
      requestId: body.request_id,
      orderRef: body.order_ref,
      carrierCode: body.carrier_code,
      trackingReference: body.tracking_reference
    }, {
      subject: principal.subject,
      ownerSubject: principal.subject
    });
    const tracked = Array.from(String(result.tracking_reference || ''));
    return publicJson({
      shipment_id: result.shipment_id,
      order_ref: result.order_ref,
      carrier_code: result.carrier_code,
      status: result.status,
      tracking_reference_masked: tracked.length <= 4 ? '••••' : `••••${tracked.slice(-4).join('')}`,
      faith_scope: 'CATHOLIC',
      carrier_api_called: false,
      live_carrier_tracking: false,
      live_email_sent: false,
      live_refund_executed: false,
      payment_executed: false,
      catalog_published: false,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/shipment-status') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Shipment status body must be a JSON object');
    const allowed = new Set([
      'order_ref', 'tracking_reference', 'storefront_key', 'storefront',
      'live_carrier_tracking', 'carrier_api_called', 'payment_executed',
      'live_email_sent', 'live_refund_executed', 'execute_refund'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Shipment status field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish shipments are not available');
    }
    if (body.live_carrier_tracking === true || body.carrier_api_called === true) {
      throw new HttpError(400, 'Live carrier tracking stays off');
    }
    if (body.payment_executed === true || body.live_refund_executed === true || body.execute_refund === true) {
      throw new HttpError(400, 'Refund stays off');
    }
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    const invented = new Set(['UNKNOWN', 'TBD', 'N/A', 'NA', 'PENDING', 'PLACEHOLDER', 'TEST', '0000', 'NONE']);
    if (typeof body.tracking_reference === 'string') {
      const normalized = body.tracking_reference.trim().toUpperCase();
      if (invented.has(normalized) || /^0+$/.test(normalized)) {
        throw new HttpError(400, 'Tracking reference must be recorded, not invented');
      }
    }
    if (!principal.roles.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const projected = publicShipmentStatusContract(await getCatholicOrderShipmentStatus(env.DB, {
      orderRef: body.order_ref,
      trackingReference: body.tracking_reference
    }));
    return publicJson({
      order_ref: projected.order_reference,
      carrier_code: projected.carrier_code,
      status: projected.status,
      tracking_reference_masked: projected.tracking_reference_masked,
      faith_scope: 'CATHOLIC',
      carrier_api_called: false,
      live_carrier_tracking: false,
      live_email_sent: false,
      live_refund_executed: false,
      payment_executed: false,
      catalog_published: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/snapshots') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT result_json FROM commerce_customer_order_commands
       WHERE action='SEED_ORDER' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    if (
      !saved || typeof saved !== 'object' || saved.financial_state !== 'PENDING'
      || saved.paid !== false || saved.pending_not_paid !== true
      || saved.storefront_key !== 'CATHOLIC_CHRISTIAN'
    ) throw new HttpError(404, 'Pending order not found');
    const version = Number.isInteger(saved.version) && saved.version >= 1 && saved.version <= 100 ? saved.version : 1;
    return publicJson({
      found: true,
      storefront_key: 'CATHOLIC_CHRISTIAN',
      version,
      financial_state: 'PENDING',
      paid: false,
      pending_not_paid: true,
      live_email_sent: false,
      live_refund_executed: false,
      payment_executed: false,
      catalog_published: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/snapshots') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Order snapshot body must be a JSON object');
    const allowed = new Set([
      'request_id', 'order_ref', 'customer_subject', 'line_title', 'quantity',
      'storefront_key', 'storefront', 'live_email_sent', 'live_refund_executed', 'financial_state'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Order snapshot field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish customer orders are not available');
    }
    if (body.live_email_sent === true || body.live_refund_executed === true) {
      throw new HttpError(400, 'Live refund and email stay off');
    }
    if (body.financial_state && String(body.financial_state).toUpperCase() !== 'PENDING') {
      throw new HttpError(400, 'Live payment stays off');
    }
    const result = await seedCatholicCustomerOrder(env.DB, {
      requestId: body.request_id,
      orderRef: body.order_ref,
      customerSubject: body.customer_subject,
      storefrontKey: 'CATHOLIC_CHRISTIAN',
      currency: 'USD',
      financialState: 'PENDING',
      fulfillmentState: 'PROCESSING',
      merchandiseSubtotalCents: 0,
      shippingCents: 0,
      taxCents: 0,
      totalCents: 0,
      lines: [{
        title: body.line_title,
        configuration_label: 'Plain',
        seller_display_name: 'Studio',
        quantity: body.quantity,
        line_total_cents: 0
      }]
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      order_reference: result.order_reference,
      storefront_key: 'CATHOLIC_CHRISTIAN',
      version: result.version,
      financial_state: result.financial_state,
      paid: false,
      pending_not_paid: true,
      live_email_sent: false,
      live_refund_executed: false,
      payment_executed: false,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/engraving') {
    const requestId = url.searchParams.get('request_id');
    if (requestId) {
      const principal = await verifyMemberRequest(env.DB, credentials(request), env);
      if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
      const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent']);
      for (const key of url.searchParams.keys()) {
        if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
        if (!allowed.has(key)) throw new HttpError(404, 'Not found');
      }
      if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
        throw new HttpError(400, 'Payment and live email stay off');
      }
      if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
      if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
      const prior = await env.DB.prepare(
        `SELECT result_json FROM commerce_engraving_constraint_commands
         WHERE action='UPSERT_ENGRAVING_PROFILE' AND request_id=?`
      ).bind(requestId).first();
      let saved = null;
      try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
      if (!saved || typeof saved !== 'object') throw new HttpError(404, 'Engraving limit not found');
      const charsets = new Set(['LATIN_BASIC', 'LATIN_EXTENDED', 'DIGITS_SPACE_PUNCT']);
      const profileCode = typeof saved.profile_code === 'string' && /^[A-Za-z0-9][A-Za-z0-9_-]{1,63}$/.test(saved.profile_code) ? saved.profile_code : 'unavailable';
      const maxChars = Number.isInteger(saved.max_chars) && saved.max_chars >= 1 && saved.max_chars <= 200 ? saved.max_chars : 0;
      return publicJson({
        found: true,
        profile_code: profileCode,
        max_chars: maxChars,
        allowed_charset: charsets.has(saved.allowed_charset) ? saved.allowed_charset : 'unavailable',
        enabled: saved.enabled === true,
        faith_scope: saved.faith_scope === 'CATHOLIC' ? 'CATHOLIC' : 'unavailable',
        order_placed: false,
        photo_uploaded: false,
        payment_executed: false,
        catalog_published: false,
        faith_inferred: false,
        theology_decided: false
      }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
    }
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberEngravingProfiles(env.DB, principal, {
      storefrontKey: url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    }), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/engraving/profile') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberEngravingProfile(
      env.DB,
      principal,
      url.searchParams.get('profile_code'),
      {storefrontKey: url.searchParams.get('storefront_key') || url.searchParams.get('storefront')}
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/engraving') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await saveMemberEngravingProfile(env.DB, principal, {
      requestId: body.request_id,
      profileCode: body.profile_code,
      label: body.label,
      maxChars: body.max_chars,
      allowedCharset: body.allowed_charset,
      enabled: body.enabled,
      paymentExecuted: body.payment_executed,
      price: body.price,
      photo: body.photo,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/engraving/preview') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await previewMemberEngravingText(env.DB, principal, {
      requestId: body.request_id,
      profileCode: body.profile_code,
      text: body.text,
      paymentExecuted: body.payment_executed,
      price: body.price,
      photo: body.photo,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/engraving/validate') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Engraving validation body must be a JSON object');
    const allowed = new Set([
      'request_id', 'profile_code', 'text', 'storefront_key', 'storefront',
      'payment_executed', 'live_payment_executed', 'live_email_sent'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Engraving validation field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish goods are not available');
    }
    if (body.payment_executed === true || body.live_payment_executed === true) throw new HttpError(400, 'Payment stays off');
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    const result = await validateEngravingText(env.DB, {
      requestId: body.request_id,
      profileCode: body.profile_code,
      text: body.text
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles?.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      profile_code: result.profile_code,
      status: result.status,
      max_chars: result.max_chars,
      allowed_charset: result.allowed_charset,
      character_count: result.character_count,
      faith_scope: 'CATHOLIC',
      payment_executed: false,
      order_placed: false,
      catalog_published: false,
      live_email_sent: false,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (url.pathname === '/api/app/orders/review-escalations' && (request.method === 'GET' || request.method === 'POST')) {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const reviewId = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
    const refuseReviewStorefront = (storefrontKey) => {
      if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
        throw new HttpError(403, 'Hebrew/Jewish goods are not available');
      }
    };
    const projectReviewEscalation = (row, idempotent = false) => ({
      escalation_id: row.escalation_id || row.id,
      assessment_id: row.assessment_id,
      stage: row.stage,
      outcome: row.outcome,
      reviewer_role: row.reviewer_role,
      catalog_published: false,
      payment_executed: false,
      live_email_sent: false,
      faith_inferred: false,
      idempotent
    });
    if (request.method === 'GET') {
      const allowed = new Set(['assessment_id', 'request_id', 'storefront_key', 'storefront', 'payment_executed', 'live_email_sent']);
      for (const key of url.searchParams.keys()) {
        if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
        if (!allowed.has(key)) throw new HttpError(404, 'Not found');
      }
      refuseReviewStorefront(url.searchParams.get('storefront_key') || url.searchParams.get('storefront'));
      if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
        throw new HttpError(400, 'Payment and live email stay off');
      }
      const requestId = url.searchParams.get('request_id');
      if (requestId) {
        if (url.searchParams.get('assessment_id') || url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
        if (!reviewId.test(requestId)) throw new HttpError(404, 'Not found');
        const prior = await env.DB.prepare(
          `SELECT details_json FROM catalog_audit_events
           WHERE action='member_review_escalation_command' AND json_extract(details_json,'$.request_id')=?
           ORDER BY id DESC LIMIT 1`
        ).bind(requestId).first();
        let saved = null;
        try { saved = prior?.details_json ? JSON.parse(prior.details_json) : null; } catch { saved = null; }
        if (!saved?.projection || typeof saved.projection !== 'object') throw new HttpError(404, 'Consultation not found');
        return publicJson({
          found: true,
          stage: saved.projection.stage === 'seller_clarification' ? 'seller_clarification' : 'unavailable',
          outcome: saved.projection.outcome === 'requested' ? 'requested' : 'unavailable',
          catalog_published: false,
          payment_executed: false,
          live_email_sent: false,
          faith_inferred: false,
          theology_decided: false
        }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
      }
      const assessmentId = url.searchParams.get('assessment_id');
      if (!assessmentId) throw new HttpError(400, 'Assessment is required');
      if (!reviewId.test(assessmentId)) throw new HttpError(400, 'Assessment is invalid');
      const assessment = await env.DB.prepare('SELECT id FROM catalog_compliance_assessments WHERE id=?').bind(assessmentId).first();
      if (!assessment) throw new HttpError(404, 'Assessment not found');
      const rows = await listReviewEscalations(env.DB, assessmentId);
      return publicJson({
        assessment_id: assessmentId,
        state: rows.length ? 'ready' : 'empty',
        items: rows.map((row) => projectReviewEscalation(row)),
        catalog_published: false,
        payment_executed: false,
        live_email_sent: false,
        faith_inferred: false
      }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
    }
    if (url.search) throw new HttpError(404, 'Not found');
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Review escalation body must be a JSON object');
    const allowed = new Set([
      'request_id', 'assessment_id', 'stage', 'outcome', 'reviewer_role', 'note',
      'storefront_key', 'storefront', 'payment_executed', 'live_email_sent'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Review escalation field is not allowed');
    refuseReviewStorefront(body.storefront_key || body.storefront);
    if (body.payment_executed === true) throw new HttpError(400, 'Payment stays off');
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    if (typeof body.request_id !== 'string' || !reviewId.test(body.request_id)) throw new HttpError(400, 'Request is invalid');
    if (typeof body.assessment_id !== 'string' || !reviewId.test(body.assessment_id)) throw new HttpError(400, 'Assessment is invalid');
    const requestHash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify({
      request_id: body.request_id,
      assessment_id: body.assessment_id,
      stage: body.stage,
      outcome: body.outcome,
      reviewer_role: body.reviewer_role,
      note: body.note,
      actor: principal.subject
    }))))].map((byte) => byte.toString(16).padStart(2, '0')).join('');
    const prior = await env.DB.prepare(
      `SELECT details_json FROM catalog_audit_events
       WHERE action='member_review_escalation_command' AND json_extract(details_json,'$.request_id')=?
       ORDER BY id DESC LIMIT 1`
    ).bind(body.request_id).first();
    if (prior?.details_json) {
      const saved = JSON.parse(prior.details_json);
      if (saved.request_hash !== requestHash) throw new HttpError(409, 'Review escalation retry conflicts with the original request');
      return publicJson({...saved.projection, idempotent: true}, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
    }
    const saved = await saveReviewEscalation(env.DB, {
      assessment_id: body.assessment_id,
      stage: body.stage,
      outcome: body.outcome,
      reviewer_role: body.reviewer_role,
      note: body.note
    }, principal.subject);
    const projection = projectReviewEscalation(saved.escalation, false);
    const artwork = await env.DB.prepare('SELECT artwork_id FROM catalog_compliance_assessments WHERE id=?').bind(body.assessment_id).first();
    await env.DB.prepare(
      `INSERT INTO catalog_audit_events(artwork_id,actor,action,details_json)
       VALUES(?,?,'member_review_escalation_command',?)`
    ).bind(artwork.artwork_id, principal.subject, JSON.stringify({
      request_id: body.request_id,
      request_hash: requestHash,
      projection
    })).run();
    return publicJson(projection, 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/assessments') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['revision_id', 'storefront_key', 'storefront', 'payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    const storefrontKey = url.searchParams.get('storefront_key') || url.searchParams.get('storefront');
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish goods are not available');
    }
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    const revisionId = url.searchParams.get('revision_id');
    if (!revisionId) throw new HttpError(400, 'Revision is required');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(revisionId)) throw new HttpError(400, 'Revision is invalid');
    const row = await getAssessment(env.DB, revisionId);
    if (!row) throw new HttpError(404, 'Assessment not found');
    return publicJson({
      assessment_id: row.id,
      revision_id: row.revision_id,
      decision: row.decision,
      effective_decision: row.effective_decision,
      source: row.source,
      state: 'ready',
      catalog_published: false,
      payment_executed: false,
      live_email_sent: false,
      faith_inferred: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/assessments/active') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['revision_id', 'storefront_key', 'storefront', 'payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    const storefrontKey = url.searchParams.get('storefront_key') || url.searchParams.get('storefront');
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish goods are not available');
    }
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    const revisionId = url.searchParams.get('revision_id');
    if (!revisionId) throw new HttpError(400, 'Revision is required');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(revisionId)) throw new HttpError(400, 'Revision is invalid');
    const row = await getActiveAssessment(env.DB, revisionId);
    if (!row) throw new HttpError(404, 'Assessment not found');
    return publicJson({
      assessment_id: row.id,
      revision_id: row.revision_id,
      decision: row.decision,
      effective_decision: row.effective_decision,
      source: row.source,
      active_policy: true,
      catalog_published: false,
      payment_executed: false,
      live_email_sent: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/assessments/review') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    const requestId = url.searchParams.get('request_id');
    if (!requestId || url.searchParams.getAll('request_id').length !== 1) throw new HttpError(400, 'Request is required');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT details_json FROM catalog_audit_events
       WHERE action='member_assessment_review_command' AND json_extract(details_json,'$.request_id')=?
       ORDER BY id DESC LIMIT 1`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.details_json ? JSON.parse(prior.details_json) : null; } catch { saved = null; }
    if (!saved?.projection || typeof saved.projection !== 'object') throw new HttpError(404, 'Review not found');
    return publicJson({
      found: true,
      decision: saved.projection.decision === 'review' ? 'review' : 'unavailable',
      effective_decision: saved.projection.effective_decision === 'request_information' ? 'request_information' : 'unavailable',
      catalog_published: false,
      payment_executed: false,
      live_email_sent: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/assessments/review') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Assessment review body must be a JSON object');
    const allowed = new Set([
      'request_id', 'assessment_id', 'decision', 'note',
      'storefront_key', 'storefront', 'payment_executed', 'live_email_sent'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Assessment review field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish goods are not available');
    }
    if (body.payment_executed === true) throw new HttpError(400, 'Payment stays off');
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    if (body.decision === 'approve') throw new HttpError(409, 'Approval stays off this route');
    if (body.decision !== 'request_information') throw new HttpError(400, 'Review decision is invalid');
    const reviewId = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
    if (typeof body.request_id !== 'string' || !reviewId.test(body.request_id)) throw new HttpError(400, 'Request is invalid');
    if (typeof body.assessment_id !== 'string' || !reviewId.test(body.assessment_id)) throw new HttpError(400, 'Assessment is invalid');
    const requestHash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify({
      request_id: body.request_id,
      assessment_id: body.assessment_id,
      decision: body.decision,
      note: body.note,
      actor: principal.subject
    }))))].map((byte) => byte.toString(16).padStart(2, '0')).join('');
    const prior = await env.DB.prepare(
      `SELECT details_json FROM catalog_audit_events
       WHERE action='member_assessment_review_command' AND json_extract(details_json,'$.request_id')=?
       ORDER BY id DESC LIMIT 1`
    ).bind(body.request_id).first();
    if (prior?.details_json) {
      const saved = JSON.parse(prior.details_json);
      if (saved.request_hash !== requestHash) throw new HttpError(409, 'Assessment review retry conflicts with the original request');
      return publicJson({...saved.projection, idempotent: true}, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
    }
    const result = await saveHumanReview(env.DB, {
      assessment_id: body.assessment_id,
      decision: body.decision,
      note: body.note
    }, principal.subject);
    const projection = {
      assessment_id: result.id,
      revision_id: result.revision_id,
      decision: result.decision,
      effective_decision: result.effective_decision,
      source: result.source,
      catalog_published: false,
      payment_executed: false,
      live_email_sent: false,
      faith_inferred: false,
      idempotent: false
    };
    await env.DB.prepare(
      `INSERT INTO catalog_audit_events(artwork_id,actor,action,details_json)
       VALUES(?,?,'member_assessment_review_command',?)`
    ).bind(result.artwork_id, principal.subject, JSON.stringify({
      request_id: body.request_id,
      request_hash: requestHash,
      projection
    })).run();
    return publicJson(projection, 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/disclosures') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['revision_id', 'storefront_key', 'storefront', 'payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    const storefrontKey = url.searchParams.get('storefront_key') || url.searchParams.get('storefront');
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish goods are not available');
    }
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    const revisionId = url.searchParams.get('revision_id');
    if (!revisionId) throw new HttpError(400, 'Revision is required');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(revisionId)) throw new HttpError(400, 'Revision is invalid');
    const revision = await env.DB.prepare('SELECT id FROM catalog_artwork_revisions WHERE id=?').bind(revisionId).first();
    if (!revision) throw new HttpError(404, 'Revision not found');
    const row = await getRevisionDisclosures(env.DB, revisionId);
    if (!row?.exists) throw new HttpError(404, 'Disclosure not recorded');
    return publicJson({
      revision_id: row.revision_id,
      object_kind: row.object_kind,
      blessed_or_dedicated: row.blessed_or_dedicated,
      purported_relic: row.purported_relic,
      contains_human_material: row.contains_human_material,
      provenance_known: row.provenance_known,
      ecclesiastical_owner: row.ecclesiastical_owner,
      authenticity_document: row.authenticity_document,
      spiritual_benefit_priced: row.spiritual_benefit_priced,
      seller_attested: row.seller_attested === true,
      state: 'ready',
      catalog_published: false,
      payment_executed: false,
      live_email_sent: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (url.pathname === '/api/app/orders/archive' && (request.method === 'GET' || request.method === 'POST')) {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const archiveId = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
    const projectArchive = (row, idempotent = false) => ({
      artwork_id: row.id || row.artwork_id,
      state: row.state,
      catalog_published: false,
      payment_executed: false,
      live_email_sent: false,
      faith_inferred: false,
      idempotent
    });
    if (request.method === 'GET') {
      const allowed = new Set(['artwork_id', 'request_id', 'storefront_key', 'storefront', 'payment_executed', 'live_email_sent']);
      for (const key of url.searchParams.keys()) {
        if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
        if (!allowed.has(key)) throw new HttpError(404, 'Not found');
      }
      const storefrontKey = url.searchParams.get('storefront_key') || url.searchParams.get('storefront');
      if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
        throw new HttpError(403, 'Hebrew/Jewish goods are not available');
      }
      if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
        throw new HttpError(400, 'Payment and live email stay off');
      }
      const requestId = url.searchParams.get('request_id');
      if (requestId) {
        if (url.searchParams.get('artwork_id') || url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
        if (!archiveId.test(requestId)) throw new HttpError(404, 'Not found');
        const prior = await env.DB.prepare(
          `SELECT details_json FROM catalog_audit_events
           WHERE action='member_artwork_archive_command' AND json_extract(details_json,'$.request_id')=?
           ORDER BY id DESC LIMIT 1`
        ).bind(requestId).first();
        let saved = null;
        try { saved = prior?.details_json ? JSON.parse(prior.details_json) : null; } catch { saved = null; }
        if (!saved?.projection || typeof saved.projection !== 'object') throw new HttpError(404, 'Archive not found');
        return publicJson({
          found: true,
          state: saved.projection.state === 'archived' ? 'archived' : 'unavailable',
          catalog_published: false,
          payment_executed: false,
          live_email_sent: false,
          faith_inferred: false,
          theology_decided: false
        }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
      }
      const artworkId = url.searchParams.get('artwork_id');
      if (!artworkId) throw new HttpError(400, 'Artwork is required');
      if (!archiveId.test(artworkId)) throw new HttpError(400, 'Artwork is invalid');
      return publicJson(projectArchive(await getAdminArtwork(env.DB, artworkId)), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
    }
    if (url.search) throw new HttpError(404, 'Not found');
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Archive body must be a JSON object');
    const allowed = new Set([
      'request_id', 'artwork_id', 'expected_version',
      'storefront_key', 'storefront', 'payment_executed', 'live_email_sent'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Archive field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish goods are not available');
    }
    if (body.payment_executed === true) throw new HttpError(400, 'Payment stays off');
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    if (typeof body.request_id !== 'string' || !archiveId.test(body.request_id)) throw new HttpError(400, 'Request is invalid');
    if (typeof body.artwork_id !== 'string' || !archiveId.test(body.artwork_id)) throw new HttpError(400, 'Artwork is invalid');
    if (!Number.isSafeInteger(body.expected_version)) throw new HttpError(400, 'Expected version is invalid');
    const requestHash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify({
      request_id: body.request_id,
      artwork_id: body.artwork_id,
      expected_version: body.expected_version,
      actor: principal.subject
    }))))].map((byte) => byte.toString(16).padStart(2, '0')).join('');
    const prior = await env.DB.prepare(
      `SELECT details_json FROM catalog_audit_events
       WHERE action='member_artwork_archive_command' AND json_extract(details_json,'$.request_id')=?
       ORDER BY id DESC LIMIT 1`
    ).bind(body.request_id).first();
    if (prior?.details_json) {
      const saved = JSON.parse(prior.details_json);
      if (saved.request_hash !== requestHash) throw new HttpError(409, 'Archive retry conflicts with the original request');
      return publicJson({...saved.projection, idempotent: true}, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
    }
    const archived = await archiveArtwork(env.DB, body.artwork_id, body.expected_version, principal.subject);
    const projection = projectArchive(archived, false);
    await env.DB.prepare(
      `INSERT INTO catalog_audit_events(artwork_id,actor,action,details_json)
       VALUES(?,?,'member_artwork_archive_command',?)`
    ).bind(archived.id, principal.subject, JSON.stringify({
      request_id: body.request_id,
      request_hash: requestHash,
      projection
    })).run();
    return publicJson(projection, 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/archive/restore') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    const requestId = url.searchParams.get('request_id');
    if (!requestId || url.searchParams.getAll('request_id').length !== 1) throw new HttpError(400, 'Request is required');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT details_json FROM catalog_audit_events
       WHERE action='member_artwork_restore_command' AND json_extract(details_json,'$.request_id')=?
       ORDER BY id DESC LIMIT 1`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.details_json ? JSON.parse(prior.details_json) : null; } catch { saved = null; }
    if (!saved?.projection || typeof saved.projection !== 'object') throw new HttpError(404, 'Restore not found');
    return publicJson({
      found: true,
      state: saved.projection.state === 'draft' ? 'draft' : 'unavailable',
      catalog_published: false,
      payment_executed: false,
      live_email_sent: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/archive/restore') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Restore body must be a JSON object');
    const allowed = new Set([
      'request_id', 'artwork_id', 'expected_version',
      'storefront_key', 'storefront', 'payment_executed', 'live_email_sent'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Restore field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish goods are not available');
    }
    if (body.payment_executed === true) throw new HttpError(400, 'Payment stays off');
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    const restoreId = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
    if (typeof body.request_id !== 'string' || !restoreId.test(body.request_id)) throw new HttpError(400, 'Request is invalid');
    if (typeof body.artwork_id !== 'string' || !restoreId.test(body.artwork_id)) throw new HttpError(400, 'Artwork is invalid');
    if (!Number.isSafeInteger(body.expected_version)) throw new HttpError(400, 'Expected version is invalid');
    const requestHash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify({
      request_id: body.request_id,
      artwork_id: body.artwork_id,
      expected_version: body.expected_version,
      actor: principal.subject
    }))))].map((byte) => byte.toString(16).padStart(2, '0')).join('');
    const prior = await env.DB.prepare(
      `SELECT details_json FROM catalog_audit_events
       WHERE action='member_artwork_restore_command' AND json_extract(details_json,'$.request_id')=?
       ORDER BY id DESC LIMIT 1`
    ).bind(body.request_id).first();
    if (prior?.details_json) {
      const saved = JSON.parse(prior.details_json);
      if (saved.request_hash !== requestHash) throw new HttpError(409, 'Restore retry conflicts with the original request');
      return publicJson({...saved.projection, idempotent: true}, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
    }
    const restored = await restoreArtwork(env.DB, body.artwork_id, body.expected_version, principal.subject);
    const projection = {
      artwork_id: restored.id,
      state: restored.state,
      catalog_published: false,
      payment_executed: false,
      live_email_sent: false,
      faith_inferred: false,
      idempotent: false
    };
    await env.DB.prepare(
      `INSERT INTO catalog_audit_events(artwork_id,actor,action,details_json)
       VALUES(?,?,'member_artwork_restore_command',?)`
    ).bind(restored.id, principal.subject, JSON.stringify({
      request_id: body.request_id,
      request_hash: requestHash,
      projection
    })).run();
    return publicJson(projection, 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/archive/draft') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    const requestId = url.searchParams.get('request_id');
    if (!requestId || url.searchParams.getAll('request_id').length !== 1) throw new HttpError(400, 'Request is required');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT details_json FROM catalog_audit_events
       WHERE action='member_draft_save_command' AND json_extract(details_json,'$.request_id')=?
       ORDER BY id DESC LIMIT 1`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.details_json ? JSON.parse(prior.details_json) : null; } catch { saved = null; }
    if (!saved?.projection || typeof saved.projection !== 'object') throw new HttpError(404, 'Draft not found');
    return publicJson({
      found: true,
      saved_version: Number.isSafeInteger(saved.projection.saved_version) ? saved.projection.saved_version : 0,
      state: saved.projection.state === 'draft' ? 'draft' : 'unavailable',
      catalog_published: false,
      payment_executed: false,
      live_email_sent: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/archive/draft') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Draft body must be a JSON object');
    for (const key of ['photo', 'file', 'object_key', 'photos', 'base_price_cents', 'offered_for_sale', 'items', 'draft']) {
      if (key in body) throw new HttpError(400, 'Draft sale, price, and photo fields stay off');
    }
    const allowed = new Set([
      'request_id', 'client_id', 'title',
      'storefront_key', 'storefront', 'payment_executed', 'live_email_sent'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Draft field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish goods are not available');
    }
    if (body.payment_executed === true) throw new HttpError(400, 'Payment stays off');
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    const draftId = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
    if (typeof body.request_id !== 'string' || !draftId.test(body.request_id)) throw new HttpError(400, 'Request is invalid');
    if (typeof body.client_id !== 'string' || !draftId.test(body.client_id)) throw new HttpError(400, 'Client is invalid');
    if (typeof body.title !== 'string' || !body.title.trim() || body.title.length > 160) throw new HttpError(400, 'Title is invalid');
    const requestHash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify({
      request_id: body.request_id,
      client_id: body.client_id,
      title: body.title,
      actor: principal.subject
    }))))].map((byte) => byte.toString(16).padStart(2, '0')).join('');
    const prior = await env.DB.prepare(
      `SELECT details_json FROM catalog_audit_events
       WHERE action='member_draft_save_command' AND json_extract(details_json,'$.request_id')=?
       ORDER BY id DESC LIMIT 1`
    ).bind(body.request_id).first();
    if (prior?.details_json) {
      const saved = JSON.parse(prior.details_json);
      if (saved.request_hash !== requestHash) throw new HttpError(409, 'Draft retry conflicts with the original request');
      return publicJson({...saved.projection, idempotent: true}, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
    }
    const saved = await saveDraftBatch(env.DB, {
      items: [{
        client_id: body.client_id,
        draft: {title: body.title, description: '', offered_for_sale: false}
      }]
    }, principal.subject);
    const row = saved.results?.[0];
    if (!row?.success) throw new HttpError(row?.status || 400, row?.error || 'Draft could not be saved');
    const opened = await getAdminArtwork(env.DB, row.artwork_id);
    const projection = {
      artwork_id: opened.id,
      saved_version: row.saved_version,
      state: opened.state,
      catalog_published: false,
      payment_executed: false,
      live_email_sent: false,
      faith_inferred: false,
      theology_decided: false,
      idempotent: false
    };
    await env.DB.prepare(
      `INSERT INTO catalog_audit_events(artwork_id,actor,action,details_json)
       VALUES(?,?,'member_draft_save_command',?)`
    ).bind(opened.id, principal.subject, JSON.stringify({
      request_id: body.request_id,
      request_hash: requestHash,
      projection
    })).run();
    return publicJson(projection, 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/reconciliation') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['storefront_key', 'storefront', 'payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    const storefrontKey = url.searchParams.get('storefront_key') || url.searchParams.get('storefront');
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish goods are not available');
    }
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    const readiness = await readReconciliationReadiness(env.DB);
    return publicJson({
      commerce_origin_ready: readiness['commerce-origin-attribution'] === true,
      seo_baseline_ready: readiness['storefront-seo-baseline'] === true,
      sensitive_data_ready: readiness['sensitive-data-at-rest'] === true,
      catalog_published: false,
      payment_executed: false,
      live_email_sent: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/store-order') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    const requestId = url.searchParams.get('request_id');
    if (!requestId || url.searchParams.getAll('request_id').length !== 1) throw new HttpError(400, 'Request is required');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT details_json FROM catalog_audit_events
       WHERE action='member_store_order_command' AND json_extract(details_json,'$.request_id')=?
       ORDER BY id DESC LIMIT 1`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.details_json ? JSON.parse(prior.details_json) : null; } catch { saved = null; }
    if (!saved?.projection || typeof saved.projection !== 'object') throw new HttpError(404, 'Store order not found');
    const version = saved.projection.version;
    const itemCount = saved.projection.item_count;
    return publicJson({
      found: true,
      saved: saved.projection.saved === true,
      version: Number.isSafeInteger(version) && version >= 0 ? version : 0,
      item_count: Number.isSafeInteger(itemCount) && itemCount >= 0 ? itemCount : 0,
      catalog_published: false,
      payment_executed: false,
      live_email_sent: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/store-order') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Store order body must be a JSON object');
    for (const key of ['photo', 'file', 'object_key', 'base_price_cents', 'moves']) {
      if (key in body) throw new HttpError(400, 'Store order price and photo fields stay off');
    }
    const allowed = new Set([
      'request_id', 'expected_version', 'ordered_artwork_ids',
      'storefront_key', 'storefront', 'payment_executed', 'live_email_sent'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Store order field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish goods are not available');
    }
    if (body.payment_executed === true) throw new HttpError(400, 'Payment stays off');
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    const orderId = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
    if (typeof body.request_id !== 'string' || !orderId.test(body.request_id)) throw new HttpError(400, 'Request is invalid');
    if (!Number.isSafeInteger(body.expected_version) || body.expected_version < 0) throw new HttpError(400, 'Expected version is invalid');
    if (!Array.isArray(body.ordered_artwork_ids) || body.ordered_artwork_ids.length > 200) throw new HttpError(400, 'Store order is invalid');
    if (body.ordered_artwork_ids.some((id) => typeof id !== 'string' || !id || id.length > 160)) throw new HttpError(400, 'Store order is invalid');
    const requestHash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify({
      request_id: body.request_id,
      expected_version: body.expected_version,
      ordered_artwork_ids: body.ordered_artwork_ids,
      actor: principal.subject
    }))))].map((byte) => byte.toString(16).padStart(2, '0')).join('');
    const prior = await env.DB.prepare(
      `SELECT details_json FROM catalog_audit_events
       WHERE action='member_store_order_command' AND json_extract(details_json,'$.request_id')=?
       ORDER BY id DESC LIMIT 1`
    ).bind(body.request_id).first();
    if (prior?.details_json) {
      const saved = JSON.parse(prior.details_json);
      if (saved.request_hash !== requestHash) throw new HttpError(409, 'Store order retry conflicts with the original request');
      return publicJson({...saved.projection, idempotent: true}, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
    }
    const saved = await saveStoreOrder(env.DB, {
      expected_version: body.expected_version,
      ordered_artwork_ids: body.ordered_artwork_ids
    }, principal.subject);
    const projection = {
      saved: saved.saved === true,
      version: saved.version,
      item_count: body.ordered_artwork_ids.length,
      catalog_published: false,
      payment_executed: false,
      live_email_sent: false,
      faith_inferred: false,
      theology_decided: false,
      idempotent: false
    };
    await env.DB.prepare(
      `INSERT INTO catalog_audit_events(artwork_id,actor,action,details_json)
       VALUES(NULL,?,'member_store_order_command',?)`
    ).bind(principal.subject, JSON.stringify({
      request_id: body.request_id,
      request_hash: requestHash,
      projection
    })).run();
    return publicJson(projection, 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/draft-check') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    const requestId = url.searchParams.get('request_id');
    if (!requestId || url.searchParams.getAll('request_id').length !== 1) throw new HttpError(400, 'Request is required');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT details_json FROM catalog_audit_events
       WHERE action='member_draft_check_command' AND json_extract(details_json,'$.request_id')=?
       ORDER BY id DESC LIMIT 1`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.details_json ? JSON.parse(prior.details_json) : null; } catch { saved = null; }
    if (!saved?.projection || typeof saved.projection !== 'object') throw new HttpError(404, 'Draft check not found');
    return publicJson({
      found: true,
      valid: saved.projection.valid === true,
      offered_for_sale: saved.projection.offered_for_sale === true,
      field_error_count: 0,
      catalog_published: false,
      payment_executed: false,
      live_email_sent: false,
      faith_inferred: false,
      theology_decided: false,
      photo_accepted: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/draft-check') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Draft check body must be a JSON object');
    for (const key of ['photo', 'photos', 'file', 'object_key', 'title', 'description', 'base_price_cents']) {
      if (key in body) throw new HttpError(400, 'Draft copy, price, and photo fields stay off');
    }
    const allowed = new Set([
      'request_id', 'offered_for_sale',
      'storefront_key', 'storefront', 'payment_executed', 'live_email_sent'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Draft check field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish goods are not available');
    }
    if (body.payment_executed === true) throw new HttpError(400, 'Payment stays off');
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    const draftId = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
    if (typeof body.request_id !== 'string' || !draftId.test(body.request_id)) throw new HttpError(400, 'Request is invalid');
    if (typeof body.offered_for_sale !== 'boolean') throw new HttpError(400, 'Choose display only or offered for sale');
    const requestHash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify({
      request_id: body.request_id,
      offered_for_sale: body.offered_for_sale,
      actor: principal.subject
    }))))].map((byte) => byte.toString(16).padStart(2, '0')).join('');
    const prior = await env.DB.prepare(
      `SELECT details_json FROM catalog_audit_events
       WHERE action='member_draft_check_command' AND json_extract(details_json,'$.request_id')=?
       ORDER BY id DESC LIMIT 1`
    ).bind(body.request_id).first();
    if (prior?.details_json) {
      const saved = JSON.parse(prior.details_json);
      if (saved.request_hash !== requestHash) throw new HttpError(409, 'Draft check retry conflicts with the original request');
      return publicJson({...saved.projection, idempotent: true}, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
    }
    const checked = validateDraftSnapshot({offered_for_sale: body.offered_for_sale});
    const projection = {
      valid: true,
      offered_for_sale: checked.offered_for_sale === true,
      field_error_count: 0,
      catalog_published: false,
      payment_executed: false,
      live_email_sent: false,
      faith_inferred: false,
      theology_decided: false,
      photo_accepted: false,
      idempotent: false
    };
    await env.DB.prepare(
      `INSERT INTO catalog_audit_events(artwork_id,actor,action,details_json)
       VALUES(NULL,?,'member_draft_check_command',?)`
    ).bind(principal.subject, JSON.stringify({
      request_id: body.request_id,
      request_hash: requestHash,
      projection
    })).run();
    return publicJson(projection, 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/ai-budget') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['storefront_key', 'storefront', 'payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    const storefrontKey = url.searchParams.get('storefront_key') || url.searchParams.get('storefront');
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish goods are not available');
    }
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    const status = await getAiBudgetStatus(env.DB, env);
    return publicJson({
      month_utc: status.month_utc,
      monthly_image_cap: status.monthly_image_cap,
      max_images_per_action: status.max_images_per_action,
      attempted_images: status.attempted_images,
      remaining_images: status.remaining_images,
      exhausted: status.exhausted === true,
      catalog_published: false,
      payment_executed: false,
      live_email_sent: false,
      file_uploaded: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/ai-budget/policy') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['storefront_key', 'storefront', 'payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    const storefrontKey = url.searchParams.get('storefront_key') || url.searchParams.get('storefront');
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish goods are not available');
    }
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    const policy = aiBudgetPolicy(env);
    return publicJson({
      monthly_image_cap: policy.monthlyImageCap,
      max_images_per_action: policy.maxImagesPerAction,
      model_called: false,
      catalog_published: false,
      payment_executed: false,
      live_email_sent: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/ai-budget/month') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    return publicJson({
      month_utc: utcBudgetMonth(),
      model_called: false,
      catalog_published: false,
      payment_executed: false,
      live_email_sent: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/ai-assist/capabilities') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const capabilities = aiAssistCapabilities(env);
    return publicJson({
      enabled: capabilities.enabled === true,
      binding_configured: capabilities.binding_configured === true,
      model_configured: capabilities.model_configured === true,
      gateway_configured: capabilities.gateway_configured === true,
      json_schema_requested: capabilities.json_schema_requested === true,
      prompt_version: capabilities.prompt_version === 'listing-copilot-v4' ? 'listing-copilot-v4' : 'unavailable',
      model_called: false,
      catalog_published: false,
      payment_executed: false,
      live_email_sent: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/ai-budget/fail') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    const requestId = url.searchParams.get('request_id');
    if (!requestId || url.searchParams.getAll('request_id').length !== 1) throw new HttpError(400, 'Request is required');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT details_json FROM catalog_audit_events
       WHERE action='member_ai_budget_fail_command' AND json_extract(details_json,'$.request_id')=?
       ORDER BY id DESC LIMIT 1`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.details_json ? JSON.parse(prior.details_json) : null; } catch { saved = null; }
    if (!saved?.projection || typeof saved.projection !== 'object') throw new HttpError(404, 'Image request not found');
    return publicJson({
      found: true,
      state: saved.projection.state === 'failed' ? 'failed' : 'unavailable',
      model_called: false,
      file_uploaded: false,
      catalog_published: false,
      payment_executed: false,
      live_email_sent: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/ai-budget/fail') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Image request body must be a JSON object');
    for (const key of ['photo', 'file', 'object_key', 'actual_cost_cents', 'actual_cost_microusd', 'estimated_cost_microusd', 'usage']) {
      if (key in body) throw new HttpError(400, 'Image request cost and photo fields stay off');
    }
    const allowed = new Set(['request_id', 'reservation_id', 'storefront_key', 'storefront', 'payment_executed', 'live_email_sent']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Image request field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish goods are not available');
    }
    if (body.payment_executed === true) throw new HttpError(400, 'Payment stays off');
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    const budgetId = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
    if (typeof body.request_id !== 'string' || !budgetId.test(body.request_id)) throw new HttpError(400, 'Request is invalid');
    if (typeof body.reservation_id !== 'string' || !budgetId.test(body.reservation_id)) throw new HttpError(400, 'Reservation is invalid');
    const requestHash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify({
      request_id: body.request_id,
      reservation_id: body.reservation_id,
      actor: principal.subject
    }))))].map((byte) => byte.toString(16).padStart(2, '0')).join('');
    const prior = await env.DB.prepare(
      `SELECT details_json FROM catalog_audit_events
       WHERE action='member_ai_budget_fail_command' AND json_extract(details_json,'$.request_id')=?
       ORDER BY id DESC LIMIT 1`
    ).bind(body.request_id).first();
    if (prior?.details_json) {
      const saved = JSON.parse(prior.details_json);
      if (saved.request_hash !== requestHash) throw new HttpError(409, 'Image request retry conflicts with the original request');
      return publicJson({...saved.projection, idempotent: true}, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
    }
    const failed = await failAiInferenceBudget(env.DB, {reservationId: body.reservation_id});
    const projection = {
      reservation_id: failed.reservation_id,
      state: failed.state,
      model_called: false,
      file_uploaded: false,
      catalog_published: false,
      payment_executed: false,
      live_email_sent: false,
      faith_inferred: false,
      theology_decided: false,
      idempotent: failed.reused === true
    };
    await env.DB.prepare(
      `INSERT INTO catalog_audit_events(artwork_id,actor,action,details_json)
       VALUES(NULL,?,'member_ai_budget_fail_command',?)`
    ).bind(principal.subject, JSON.stringify({
      request_id: body.request_id,
      request_hash: requestHash,
      projection
    })).run();
    return publicJson(projection, projection.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/archive/preview') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const previewId = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
    const allowed = new Set(['artwork_id', 'storefront_key', 'storefront', 'payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    const storefrontKey = url.searchParams.get('storefront_key') || url.searchParams.get('storefront');
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish goods are not available');
    }
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    const artworkId = url.searchParams.get('artwork_id');
    if (!artworkId) throw new HttpError(400, 'Artwork is required');
    if (!previewId.test(artworkId)) throw new HttpError(400, 'Artwork is invalid');
    const preview = await previewDraft(env.DB, artworkId);
    return publicJson({
      artwork_id: preview.artwork_id,
      state: preview.state,
      can_publish: preview.can_publish === true,
      catalog_published: false,
      payment_executed: false,
      live_email_sent: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/archive/list') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['status', 'q', 'storefront_key', 'storefront', 'payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    const storefrontKey = url.searchParams.get('storefront_key') || url.searchParams.get('storefront');
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish goods are not available');
    }
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    const status = url.searchParams.get('status');
    if (status !== 'draft' && status !== 'archived') throw new HttpError(400, 'Draft list status is invalid');
    const q = url.searchParams.get('q');
    if (q !== null && !/^[A-Za-z0-9][A-Za-z0-9 .'_-]{0,159}$/.test(q)) throw new HttpError(400, 'Draft search is invalid');
    const listed = await listAdminArtworks(env.DB, {status, q: q || ''});
    const items = listed.items.map((item) => ({artwork_id: item.id, state: item.state}));
    return publicJson({
      status,
      page: listed.page,
      match_count: items.length,
      items,
      catalog_published: false,
      payment_executed: false,
      live_email_sent: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/apparel') {
    const requestId = url.searchParams.get('request_id');
    if (requestId) {
      const principal = await verifyMemberRequest(env.DB, credentials(request), env);
      if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
      const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent']);
      for (const key of url.searchParams.keys()) {
        if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
        if (!allowed.has(key)) throw new HttpError(404, 'Not found');
      }
      if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
        throw new HttpError(400, 'Payment and live email stay off');
      }
      if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
      if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
      const prior = await env.DB.prepare(
        `SELECT result_json FROM commerce_apparel_option_commands
         WHERE action='UPSERT_APPAREL_OPTION' AND request_id=?`
      ).bind(requestId).first();
      let saved = null;
      try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
      if (!saved || typeof saved !== 'object') throw new HttpError(404, 'Apparel size not found');
      const optionCode = typeof saved.option_code === 'string' && /^[a-z0-9][a-z0-9-]{7,63}$/.test(saved.option_code) ? saved.option_code : 'unavailable';
      const sizeCode = typeof saved.size_code === 'string' && /^[A-Z0-9]{1,8}$/.test(saved.size_code) ? saved.size_code : 'unavailable';
      const colorCode = typeof saved.color_code === 'string' && /^[a-z0-9-]{1,32}$/.test(saved.color_code) ? saved.color_code : 'unavailable';
      return publicJson({
        found: true,
        option_code: optionCode,
        size_code: sizeCode,
        color_code: colorCode,
        enabled: saved.enabled === true,
        faith_scope: saved.faith_scope === 'CATHOLIC' ? 'CATHOLIC' : 'unavailable',
        photo_uploaded: false,
        order_placed: false,
        payment_executed: false,
        catalog_published: false,
        faith_inferred: false,
        theology_decided: false
      }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
    }
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberApparelOptions(env.DB, principal, {
      storefrontKey: url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    }), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/apparel/option') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberApparelOption(
      env.DB,
      principal,
      url.searchParams.get('option_code'),
      {storefrontKey: url.searchParams.get('storefront_key') || url.searchParams.get('storefront')}
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/apparel') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await saveMemberApparelOption(env.DB, principal, {
      requestId: body.request_id,
      optionCode: body.option_code,
      sizeCode: body.size_code,
      colorCode: body.color_code,
      label: body.label,
      enabled: body.enabled,
      paymentExecuted: body.payment_executed,
      price: body.price,
      photo: body.photo,
      stock: body.stock,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/apparel/check') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await checkMemberApparelOption(env.DB, principal, {
      sizeCode: body.size_code,
      colorCode: body.color_code,
      paymentExecuted: body.payment_executed,
      price: body.price,
      photo: body.photo,
      stock: body.stock,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/lead-times') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberLeadTimes(env.DB, principal, {
      storefrontKey: url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    }), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/lead-time') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberLeadTime(
      env.DB,
      principal,
      url.searchParams.get('membership_id'),
      {storefrontKey: url.searchParams.get('storefront_key') || url.searchParams.get('storefront')}
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/lead-times') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await saveMemberLeadTime(env.DB, principal, {
      requestId: body.request_id,
      membershipId: body.membership_id,
      stockPolicy: body.stock_policy,
      leadTimeDaysEstimate: body.lead_time_days_estimate,
      paymentExecuted: body.payment_executed,
      price: body.price,
      photo: body.photo,
      tracking: body.tracking,
      carrier: body.carrier,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/product-kinds') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberProductKinds(env.DB, principal, {
      storefrontKey: url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    }), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/product-kind') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberProductKind(
      env.DB,
      principal,
      url.searchParams.get('membership_id'),
      {storefrontKey: url.searchParams.get('storefront_key') || url.searchParams.get('storefront')}
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/product-kinds') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await saveMemberProductKind(env.DB, principal, {
      requestId: body.request_id,
      membershipId: body.membership_id,
      kindCode: body.kind_code,
      paymentExecuted: body.payment_executed,
      price: body.price,
      photo: body.photo,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/variants') {
    const keys = [...url.searchParams.keys()];
    if (keys.length !== 1 || keys[0] !== 'kind_code' || url.searchParams.getAll('kind_code').length !== 1) {
      throw new HttpError(404, 'Not found');
    }
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberProductKindVariants(
      env.DB,
      principal,
      url.searchParams.get('kind_code'),
      {storefrontKey: url.searchParams.get('storefront_key') || url.searchParams.get('storefront')}
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/variant') {
    const keys = [...url.searchParams.keys()];
    if (keys.length !== 1 || keys[0] !== 'variant_id' || url.searchParams.getAll('variant_id').length !== 1) {
      throw new HttpError(404, 'Not found');
    }
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberProductKindVariant(
      env.DB,
      principal,
      url.searchParams.get('variant_id'),
      {}
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/variants') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await saveMemberProductKindVariant(env.DB, principal, {
      requestId: body.request_id,
      kindCode: body.kind_code,
      variantCode: body.variant_code,
      label: body.label,
      sizeLabel: body.size_label,
      materialLabel: body.material_label,
      skuDescriptor: body.sku_descriptor,
      enabled: body.enabled,
      paymentExecuted: body.payment_executed,
      price: body.price,
      photo: body.photo,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/boundaries') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberModuleBoundaries(env.DB, principal), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/commerce-storefront') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['storefront_key', 'storefront', 'payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (url.searchParams.has('storefront_key') && url.searchParams.has('storefront')) throw new HttpError(404, 'Not found');
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    const storefrontKey = url.searchParams.get('storefront_key') || url.searchParams.get('storefront');
    if (!storefrontKey || url.searchParams.getAll(url.searchParams.has('storefront_key') ? 'storefront_key' : 'storefront').length !== 1) {
      throw new HttpError(400, 'Storefront is required');
    }
    const storefrontId = exactExecutableCommerceStorefront(storefrontKey);
    if (typeof storefrontId !== 'string' || !storefrontId) throw new HttpError(404, 'Storefront not found');
    assertPublicationAllowed(env);
    assertCommerceAllowed(env);
    return publicJson({
      storefront_key: 'CATHOLIC_CHRISTIAN',
      executable: true,
      publication_blocked_by_calibration: false,
      commerce_blocked_by_calibration: false,
      order_created: false,
      payment_executed: false,
      provider_called: false,
      catalog_published: false,
      live_email_sent: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/boundary') {
    const keys = [...url.searchParams.keys()];
    if (keys.length !== 1 || keys[0] !== 'boundary_code' || url.searchParams.getAll('boundary_code').length !== 1) {
      throw new HttpError(404, 'Not found');
    }
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberModuleBoundary(
      env.DB,
      principal,
      url.searchParams.get('boundary_code')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/boundaries/catholic-only') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    const result = await checkMemberOffertoryBoundary(env.DB, principal, {
      requestId: body.request_id,
      includeDonorData: body.include_donor_data,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/boundaries/marketplace') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    const requestId = url.searchParams.get('request_id');
    if (!requestId || url.searchParams.getAll('request_id').length !== 1) throw new HttpError(400, 'Request is required');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT result_json FROM commerce_module_boundary_commands
       WHERE action='ASSERT_MARKETPLACE_GATE' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    if (!saved || typeof saved !== 'object') throw new HttpError(404, 'Marketplace gate not found');
    return publicJson({
      found: true,
      boundary_code: saved.boundary_code === 'CATHOLIC_MARKETPLACE_NO7' ? 'CATHOLIC_MARKETPLACE_NO7' : 'unavailable',
      status: saved.status === 'DEPENDENCY_GATED' ? 'DEPENDENCY_GATED' : 'unavailable',
      dependency_gated: saved.status === 'DEPENDENCY_GATED',
      executable: false,
      seller_registration_allowed: false,
      listing_published: false,
      catalog_published: false,
      payment_executed: false,
      live_email_sent: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/boundaries/marketplace') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    const result = await checkMemberMarketplaceGate(env.DB, principal, {
      requestId: body.request_id,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/boundaries/publication-targets') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberPublicationTargets(env.DB, principal), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/boundaries/publication-target') {
    const requestId = url.searchParams.get('request_id');
    if (requestId) {
      const principal = await verifyMemberRequest(env.DB, credentials(request), env);
      if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
      const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent']);
      for (const key of url.searchParams.keys()) {
        if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
        if (!allowed.has(key)) throw new HttpError(404, 'Not found');
      }
      if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
        throw new HttpError(400, 'Payment and live email stay off');
      }
      if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
      if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
      const prior = await env.DB.prepare(
        `SELECT result_json FROM commerce_module_boundary_commands
         WHERE action='ASSERT_ARTISAN_TARGET' AND request_id=?`
      ).bind(requestId).first();
      let saved = null;
      try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
      if (!saved || typeof saved !== 'object') throw new HttpError(404, 'Publication target not found');
      return publicJson({
        found: true,
        catholic_target: saved.catholic_target === true,
        hebrew_target: false,
        catholic_approval_state: saved.catholic_approval_state === 'PENDING' ? 'PENDING' : 'unavailable',
        separate_approvals_required: true,
        faith_inferred: false,
        listing_published: false,
        catalog_published: false,
        payment_executed: false,
        live_email_sent: false,
        theology_decided: false
      }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
    }
    const keys = [...url.searchParams.keys()];
    if (keys.length !== 1 || keys[0] !== 'artifact_id' || url.searchParams.getAll('artifact_id').length !== 1) {
      throw new HttpError(404, 'Not found');
    }
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberPublicationTarget(
      env.DB,
      principal,
      url.searchParams.get('artifact_id')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/boundaries/publication-target') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Publication target body must be a JSON object');
    const allowed = new Set([
      'request_id', 'artifact_id', 'catholic_target', 'hebrew_target', 'infer_faith_from_artisan'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Publication target field is not allowed');
    const result = await saveMemberPublicationTarget(env.DB, principal, {
      requestId: body.request_id,
      artifactId: body.artifact_id,
      catholicTarget: body.catholic_target,
      hebrewTarget: body.hebrew_target,
      inferFaithFromArtisan: body.infer_faith_from_artisan
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/delays') {
    const requestId = url.searchParams.get('request_id');
    if (requestId) {
      const principal = await verifyMemberRequest(env.DB, credentials(request), env);
      if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
      const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent']);
      for (const key of url.searchParams.keys()) {
        if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
        if (!allowed.has(key)) throw new HttpError(404, 'Not found');
      }
      if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
        throw new HttpError(400, 'Payment and live email stay off');
      }
      if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
      if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
      const prior = await env.DB.prepare(
        `SELECT result_json FROM commerce_mto_delay_commands
         WHERE action='RECORD_PROMISE_DELAY' AND request_id=?`
      ).bind(requestId).first();
      let saved = null;
      try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
      if (!saved || typeof saved !== 'object') throw new HttpError(404, 'Delay notice not found');
      const reasons = new Set(['MATERIAL_DELAY', 'CAPACITY_SHIFT', 'QUALITY_HOLD', 'CARRIER_DELAY']);
      const datePattern = /^\d{4}-\d{2}-\d{2}$/;
      return publicJson({
        found: true,
        previous_promise_date: typeof saved.previous_promise_date === 'string' && datePattern.test(saved.previous_promise_date) ? saved.previous_promise_date : 'unavailable',
        new_promise_date: typeof saved.new_promise_date === 'string' && datePattern.test(saved.new_promise_date) ? saved.new_promise_date : 'unavailable',
        reason_code: reasons.has(saved.reason_code) ? saved.reason_code : 'unavailable',
        staff_task_status: saved.staff_task_status === 'OPEN' || saved.staff_task_status === 'ACKNOWLEDGED' ? saved.staff_task_status : 'unavailable',
        faith_scope: saved.faith_scope === 'CATHOLIC' ? 'CATHOLIC' : 'unavailable',
        customer_notified: false,
        money_moved: false,
        live_email_sent: false,
        payment_executed: false,
        catalog_published: false,
        faith_inferred: false,
        theology_decided: false
      }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
    }
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberMtoDelays(env.DB, principal, {
      storefrontKey: url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    }), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/delay') {
    const keys = [...url.searchParams.keys()];
    if (keys.length !== 1 || keys[0] !== 'notice_id' || url.searchParams.getAll('notice_id').length !== 1) {
      throw new HttpError(404, 'Not found');
    }
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberMtoDelay(
      env.DB,
      principal,
      url.searchParams.get('notice_id')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/delays') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    const result = await recordMemberMtoDelay(env.DB, principal, {
      requestId: body.request_id,
      reservationId: body.reservation_id,
      newPromiseDate: body.new_promise_date,
      reasonCode: body.reason_code,
      customerNotified: body.customer_notified,
      liveEmailSent: body.live_email_sent,
      moneyMoved: body.money_moved,
      paymentExecuted: body.payment_executed,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/delays/acknowledge') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT result_json FROM commerce_mto_delay_ack_commands
       WHERE action='ACKNOWLEDGE_PROMISE_DELAY' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    if (!saved || typeof saved !== 'object') throw new HttpError(404, 'Delay acknowledgement not found');
    return publicJson({
      found: true,
      staff_task_status: saved.staff_task_status === 'ACKNOWLEDGED' ? 'ACKNOWLEDGED' : 'unavailable',
      faith_scope: saved.faith_scope === 'CATHOLIC' ? 'CATHOLIC' : 'unavailable',
      customer_notified: false,
      money_moved: false,
      live_email_sent: false,
      payment_executed: false,
      catalog_published: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/delays/acknowledge') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    const result = await acknowledgeMemberMtoDelay(env.DB, principal, {
      requestId: body.request_id,
      noticeId: body.notice_id,
      customerNotified: body.customer_notified,
      liveEmailSent: body.live_email_sent,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/proofs') {
    const requestId = url.searchParams.get('request_id');
    if (requestId) {
      const principal = await verifyMemberRequest(env.DB, credentials(request), env);
      if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
      const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent']);
      for (const key of url.searchParams.keys()) {
        if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
        if (!allowed.has(key)) throw new HttpError(404, 'Not found');
      }
      if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
        throw new HttpError(400, 'Payment and live email stay off');
      }
      if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
      if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
      const prior = await env.DB.prepare(
        `SELECT result_json FROM commerce_quote_proof_commands
         WHERE action='SUBMIT_PROOF' AND request_id=?`
      ).bind(requestId).first();
      let saved = null;
      try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
      if (!saved || typeof saved !== 'object') throw new HttpError(404, 'Quote proof not found');
      const kinds = new Set(['CUSTOM_ARTWORK', 'PERSONALIZED_GIFT', 'APPAREL', 'ENGRAVING', 'MEMORIAL_MARKER']);
      return publicJson({
        found: true,
        proof_kind: kinds.has(saved.proof_kind) ? saved.proof_kind : 'unavailable',
        status: saved.status === 'SUBMITTED' ? 'SUBMITTED' : 'unavailable',
        faith_scope: saved.faith_scope === 'CATHOLIC' ? 'CATHOLIC' : 'unavailable',
        cemetery_restriction_ack: saved.cemetery_restriction_ack === true,
        checkout_allowed: false,
        price_selected: false,
        photo_uploaded: false,
        order_placed: false,
        payment_executed: false,
        live_email_sent: false,
        catalog_published: false,
        faith_inferred: false,
        theology_decided: false
      }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
    }
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberQuoteProofs(env.DB, principal, {
      storefrontKey: url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    }), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/proof') {
    const keys = [...url.searchParams.keys()];
    if (keys.length !== 1 || keys[0] !== 'proof_id' || url.searchParams.getAll('proof_id').length !== 1) {
      throw new HttpError(404, 'Not found');
    }
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberQuoteProof(
      env.DB,
      principal,
      url.searchParams.get('proof_id')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/proofs') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await saveMemberQuoteProof(env.DB, principal, {
      requestId: body.request_id,
      membershipId: body.membership_id,
      proofKind: body.proof_kind,
      configuration: body.configuration,
      personalizationText: body.personalization_text,
      cemeteryRestrictionAck: body.cemetery_restriction_ack,
      price: body.price,
      pricedCents: body.priced_cents,
      paymentExecuted: body.payment_executed,
      photo: body.photo,
      file: body.file,
      attachmentObjectKey: body.attachment_object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/proofs/price') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT result_json FROM commerce_quote_proof_commands
       WHERE action='PRICE_PROOF' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    if (!saved || typeof saved !== 'object') throw new HttpError(404, 'Quote proof price not found');
    const leadTime = Number.isInteger(saved.lead_time_days) && saved.lead_time_days >= 0 && saved.lead_time_days <= 365 ? saved.lead_time_days : 0;
    return publicJson({
      found: true,
      status: saved.status === 'PRICED' ? 'PRICED' : 'unavailable',
      lead_time_days: leadTime,
      faith_scope: saved.faith_scope === 'CATHOLIC' ? 'CATHOLIC' : 'unavailable',
      checkout_allowed: false,
      price_returned: false,
      photo_uploaded: false,
      order_placed: false,
      payment_executed: false,
      live_email_sent: false,
      catalog_published: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/proofs/price') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Quote proof price body must be a JSON object');
    const allowed = new Set([
      'request_id', 'proof_id', 'priced_cents', 'lead_time_days',
      'storefront_key', 'storefront', 'payment_executed', 'live_email_sent'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Quote proof price field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish quote proofs are not available');
    }
    if (body.payment_executed === true) throw new HttpError(400, 'Payment stays off');
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    const result = await priceStorefrontQuoteProof(env.DB, {
      requestId: body.request_id,
      proofId: body.proof_id,
      pricedCents: body.priced_cents,
      leadTimeDays: body.lead_time_days
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      proof_id: result.proof_id,
      status: result.status,
      lead_time_days: result.lead_time_days,
      expires_at: result.expires_at,
      checkout_allowed: false,
      price_returned: false,
      payment_executed: false,
      photo_uploaded: false,
      order_placed: false,
      live_email_sent: false,
      faith_scope: 'CATHOLIC',
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/proofs/approve') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT result_json FROM commerce_quote_proof_commands
       WHERE action='APPROVE_PROOF' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    if (!saved || typeof saved !== 'object') throw new HttpError(404, 'Quote proof approval not found');
    const leadTime = Number.isInteger(saved.lead_time_days) && saved.lead_time_days >= 0 && saved.lead_time_days <= 365 ? saved.lead_time_days : 0;
    return publicJson({
      found: true,
      status: saved.status === 'APPROVED' ? 'APPROVED' : 'unavailable',
      lead_time_days: leadTime,
      faith_scope: saved.faith_scope === 'CATHOLIC' ? 'CATHOLIC' : 'unavailable',
      checkout_allowed: saved.checkout_allowed === true,
      price_returned: false,
      photo_uploaded: false,
      order_placed: false,
      payment_executed: false,
      live_email_sent: false,
      catalog_published: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/proofs/approve') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Quote proof approval body must be a JSON object');
    const allowed = new Set([
      'request_id', 'proof_id', 'storefront_key', 'storefront', 'payment_executed', 'live_email_sent'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Quote proof approval field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish quote proofs are not available');
    }
    if (body.payment_executed === true) throw new HttpError(400, 'Payment stays off');
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    const result = await approveStorefrontQuoteProof(env.DB, {
      requestId: body.request_id,
      proofId: body.proof_id
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      proof_id: result.proof_id,
      status: result.status,
      lead_time_days: result.lead_time_days,
      expires_at: result.expires_at,
      checkout_allowed: result.checkout_allowed === true,
      price_returned: false,
      payment_executed: false,
      photo_uploaded: false,
      order_placed: false,
      live_email_sent: false,
      faith_scope: 'CATHOLIC',
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/proofs/bind') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT result_json FROM commerce_quote_proof_checkout_commands
       WHERE action='BIND_PROOF_CHECKOUT' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    if (!saved || typeof saved !== 'object') throw new HttpError(404, 'Quote proof binding not found');
    return publicJson({
      found: true,
      status: saved.status === 'BOUND' ? 'BOUND' : 'unavailable',
      faith_scope: saved.faith_scope === 'CATHOLIC' ? 'CATHOLIC' : 'unavailable',
      payment_executed: false,
      price_returned: false,
      order_placed: false,
      live_email_sent: false,
      catalog_published: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/proofs/bind') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Quote proof bind body must be a JSON object');
    const allowed = new Set([
      'request_id', 'proof_id', 'checkout_context_id',
      'storefront_key', 'storefront', 'payment_executed', 'live_email_sent'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Quote proof bind field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish quote proofs are not available');
    }
    if (body.payment_executed === true) throw new HttpError(400, 'Payment stays off');
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    const result = await bindApprovedQuoteProofToCheckout(env.DB, {
      requestId: body.request_id,
      proofId: body.proof_id,
      checkoutContextId: body.checkout_context_id
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      bind_id: result.bind_id,
      proof_id: result.proof_id,
      checkout_context_id: result.checkout_context_id,
      status: result.status,
      payment_executed: false,
      price_returned: false,
      order_placed: false,
      live_email_sent: false,
      faith_scope: 'CATHOLIC',
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/shipping-options') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT result_json FROM commerce_checkout_context_commands
       WHERE action='UPSERT_SHIPPING_OPTION' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    if (!saved || typeof saved !== 'object') throw new HttpError(404, 'Shipping option not found');
    const optionCode = typeof saved.option_code === 'string' && /^[A-Za-z0-9][A-Za-z0-9_-]{1,39}$/.test(saved.option_code) ? saved.option_code : 'unavailable';
    return publicJson({
      found: true,
      option_code: optionCode,
      storefront_key: saved.storefront_key === 'CATHOLIC_CHRISTIAN' ? 'CATHOLIC_CHRISTIAN' : 'unavailable',
      amount_returned: false,
      payment_executed: false,
      live_email_sent: false,
      catalog_published: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/shipping-options') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Shipping option body must be a JSON object');
    const allowed = new Set([
      'request_id', 'option_code', 'label', 'amount_cents',
      'storefront_key', 'storefront', 'payment_executed', 'live_email_sent'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Shipping option field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront || 'CATHOLIC_CHRISTIAN';
    if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish checkout shipping is not available');
    }
    if (body.payment_executed === true) throw new HttpError(400, 'Payment stays off');
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    const result = await upsertCheckoutShippingOption(env.DB, {
      requestId: body.request_id,
      storefrontKey: 'CATHOLIC_CHRISTIAN',
      optionCode: body.option_code,
      label: body.label,
      amountCents: body.amount_cents
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      shipping_option_id: result.shipping_option_id,
      option_code: result.option_code,
      label: result.label,
      storefront_key: 'CATHOLIC_CHRISTIAN',
      amount_returned: false,
      payment_executed: false,
      live_email_sent: false,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/tax-profiles') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT result_json FROM commerce_checkout_context_commands
       WHERE action='UPSERT_TAX_PROFILE' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    if (!saved || typeof saved !== 'object') throw new HttpError(404, 'Tax profile not found');
    const regionCode = typeof saved.region_code === 'string' && /^[A-Za-z0-9][A-Za-z0-9._-]{1,15}$/.test(saved.region_code) ? saved.region_code : 'unavailable';
    return publicJson({
      found: true,
      region_code: regionCode,
      storefront_key: saved.storefront_key === 'CATHOLIC_CHRISTIAN' ? 'CATHOLIC_CHRISTIAN' : 'unavailable',
      rate_returned: false,
      payment_executed: false,
      live_email_sent: false,
      catalog_published: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/tax-profiles') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Tax profile body must be a JSON object');
    const allowed = new Set([
      'request_id', 'region_code', 'rate_bps',
      'storefront_key', 'storefront', 'payment_executed', 'live_email_sent'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Tax profile field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront || 'CATHOLIC_CHRISTIAN';
    if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish checkout tax is not available');
    }
    if (body.payment_executed === true) throw new HttpError(400, 'Payment stays off');
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    const result = await upsertCheckoutTaxProfile(env.DB, {
      requestId: body.request_id,
      storefrontKey: 'CATHOLIC_CHRISTIAN',
      regionCode: body.region_code,
      rateBps: body.rate_bps
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      tax_profile_id: result.tax_profile_id,
      region_code: result.region_code,
      storefront_key: 'CATHOLIC_CHRISTIAN',
      rate_returned: false,
      payment_executed: false,
      live_email_sent: false,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/checkout-contexts') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT result_json FROM commerce_checkout_context_commands
       WHERE action='BUILD_CHECKOUT_CONTEXT' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    if (!saved || typeof saved !== 'object') throw new HttpError(404, 'Checkout context not found');
    return publicJson({
      found: true,
      status: saved.status === 'OPEN' ? 'OPEN' : 'unavailable',
      storefront_key: saved.storefront_key === 'CATHOLIC_CHRISTIAN' ? 'CATHOLIC_CHRISTIAN' : 'unavailable',
      cents_returned: false,
      monetary_execution_allowed: false,
      payment_executed: false,
      live_email_sent: false,
      catalog_published: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/checkout-contexts') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Checkout context body must be a JSON object');
    const allowed = new Set([
      'request_id', 'cart_capability_digest', 'shipping_option_id', 'tax_profile_id', 'merchandise_cents',
      'storefront_key', 'storefront', 'payment_executed', 'live_email_sent'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Checkout context field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront || 'CATHOLIC_CHRISTIAN';
    if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish checkout is not available');
    }
    if (body.payment_executed === true) throw new HttpError(400, 'Payment stays off');
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    const result = await buildCheckoutContext(env.DB, {
      requestId: body.request_id,
      storefrontKey: 'CATHOLIC_CHRISTIAN',
      cartCapabilityDigest: body.cart_capability_digest,
      shippingOptionId: body.shipping_option_id,
      taxProfileId: body.tax_profile_id,
      merchandiseCents: body.merchandise_cents
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      checkout_context_id: result.checkout_context_id,
      storefront_key: 'CATHOLIC_CHRISTIAN',
      status: result.status,
      payment_executed: false,
      cents_returned: false,
      live_email_sent: false,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/queue') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberMtoQueue(env.DB, principal, {
      storefrontKey: url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    }), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/queue/item') {
    const keys = [...url.searchParams.keys()];
    if (keys.length !== 1 || keys[0] !== 'reservation_id' || url.searchParams.getAll('reservation_id').length !== 1) {
      throw new HttpError(404, 'Not found');
    }
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberMtoQueueItem(
      env.DB,
      principal,
      url.searchParams.get('reservation_id')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/queue/release') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT result_json FROM commerce_mto_commands
       WHERE action='RELEASE_MTO' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    if (!saved || typeof saved !== 'object') throw new HttpError(404, 'Release not found');
    return publicJson({
      found: true,
      status: saved.status === 'RELEASED' ? 'RELEASED' : 'unavailable',
      faith_scope: saved.faith_scope === 'CATHOLIC' ? 'CATHOLIC' : 'unavailable',
      counts_hidden: true,
      money_moved: false,
      catalog_published: false,
      payment_executed: false,
      live_email_sent: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/queue/release') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    const result = await releaseMemberMtoReservation(env.DB, principal, {
      requestId: body.request_id,
      reservationId: body.reservation_id,
      paymentExecuted: body.payment_executed,
      moneyMoved: body.money_moved,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/queue/expire') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    const result = await expireMemberMtoReservation(env.DB, principal, {
      requestId: body.request_id,
      reservationId: body.reservation_id,
      paymentExecuted: body.payment_executed,
      moneyMoved: body.money_moved,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/materials') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Material body must be a JSON object');
    const allowed = new Set([
      'request_id', 'material_code', 'on_hand_units',
      'storefront_key', 'storefront', 'payment_executed', 'live_email_sent'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Material field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish goods are not available');
    }
    if (body.payment_executed === true) throw new HttpError(400, 'Payment stays off');
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    const result = await upsertMtoMaterialPool(env.DB, {
      requestId: body.request_id,
      materialCode: body.material_code,
      onHandUnits: body.on_hand_units
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      material_pool_id: result.material_pool_id,
      material_code: result.material_code,
      faith_scope: 'CATHOLIC',
      counts_hidden: true,
      catalog_published: false,
      payment_executed: false,
      live_email_sent: false,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/materials') {
    const requestId = url.searchParams.get('request_id');
    if (requestId) {
      const principal = await verifyMemberRequest(env.DB, credentials(request), env);
      if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
      const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent']);
      for (const key of url.searchParams.keys()) {
        if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
        if (!allowed.has(key)) throw new HttpError(404, 'Not found');
      }
      if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
        throw new HttpError(400, 'Payment and live email stay off');
      }
      if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
      if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
      const prior = await env.DB.prepare(
        `SELECT result_json FROM commerce_mto_commands
         WHERE action='UPSERT_MATERIAL_POOL' AND request_id=?`
      ).bind(requestId).first();
      let saved = null;
      try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
      if (!saved || typeof saved !== 'object') throw new HttpError(404, 'Material pool not found');
      const materialCode = typeof saved.material_code === 'string' && /^[A-Za-z0-9][A-Za-z0-9._-]{1,39}$/.test(saved.material_code) ? saved.material_code : 'unavailable';
      return publicJson({
        found: true,
        material_code: materialCode,
        faith_scope: saved.faith_scope === 'CATHOLIC' ? 'CATHOLIC' : 'unavailable',
        counts_hidden: true,
        catalog_published: false,
        payment_executed: false,
        live_email_sent: false,
        faith_inferred: false,
        theology_decided: false
      }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
    }
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberMaterialCodes(env.DB, principal, {
      storefrontKey: url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    }), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/material') {
    const keys = [...url.searchParams.keys()];
    if (keys.length !== 1 || keys[0] !== 'material_code' || url.searchParams.getAll('material_code').length !== 1) {
      throw new HttpError(404, 'Not found');
    }
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberMaterialCode(
      env.DB,
      principal,
      url.searchParams.get('material_code')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/work-dates') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Work date body must be a JSON object');
    const allowed = new Set([
      'request_id', 'work_date', 'capacity_units',
      'storefront_key', 'storefront', 'payment_executed', 'live_email_sent'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Work date field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish goods are not available');
    }
    if (body.payment_executed === true) throw new HttpError(400, 'Payment stays off');
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    const result = await upsertMtoCapacitySlot(env.DB, {
      requestId: body.request_id,
      workDate: body.work_date,
      capacityUnits: body.capacity_units
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      capacity_slot_id: result.capacity_slot_id,
      work_date: result.work_date,
      faith_scope: 'CATHOLIC',
      counts_hidden: true,
      catalog_published: false,
      payment_executed: false,
      live_email_sent: false,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/holds') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT result_json FROM commerce_mto_commands
       WHERE action='RESERVE_MTO' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    if (!saved || typeof saved !== 'object') throw new HttpError(404, 'Hold not found');
    const promiseDate = typeof saved.promise_date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(saved.promise_date) ? saved.promise_date : 'unavailable';
    return publicJson({
      found: true,
      promise_date: promiseDate,
      status: saved.status === 'ACTIVE' ? 'ACTIVE' : 'unavailable',
      estimate_kind: saved.estimate_kind === 'MANUFACTURING_ESTIMATE' ? 'MANUFACTURING_ESTIMATE' : 'unavailable',
      faith_scope: saved.faith_scope === 'CATHOLIC' ? 'CATHOLIC' : 'unavailable',
      counts_hidden: true,
      catalog_published: false,
      payment_executed: false,
      live_email_sent: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/holds') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Hold body must be a JSON object');
    const allowed = new Set([
      'request_id', 'membership_id', 'material_pool_id', 'capacity_slot_id',
      'material_units', 'capacity_units',
      'storefront_key', 'storefront', 'payment_executed', 'live_email_sent'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Hold field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish goods are not available');
    }
    if (body.payment_executed === true) throw new HttpError(400, 'Payment stays off');
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    const result = await reserveMtoCapacity(env.DB, {
      requestId: body.request_id,
      membershipId: body.membership_id,
      materialPoolId: body.material_pool_id,
      capacitySlotId: body.capacity_slot_id,
      materialUnits: body.material_units,
      capacityUnits: body.capacity_units
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      reservation_id: result.reservation_id,
      promise_date: result.promise_date,
      status: result.status,
      estimate_kind: result.estimate_kind,
      faith_scope: 'CATHOLIC',
      counts_hidden: true,
      catalog_published: false,
      payment_executed: false,
      live_email_sent: false,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/stock-policies') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT result_json FROM commerce_mto_commands
       WHERE action='SET_STOCK_POLICY' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    if (!saved || typeof saved !== 'object') throw new HttpError(404, 'Stock policy not found');
    const policies = new Set(['STOCKED', 'MADE_TO_ORDER', 'QUOTE_REQUIRED']);
    const stockPolicy = policies.has(saved.stock_policy) ? saved.stock_policy : 'unavailable';
    return publicJson({
      found: true,
      stock_policy: stockPolicy,
      estimate_kind: stockPolicy === 'MADE_TO_ORDER' ? 'MANUFACTURING_ESTIMATE' : 'NOT_APPLICABLE',
      guaranteed: false,
      faith_scope: saved.faith_scope === 'CATHOLIC' ? 'CATHOLIC' : 'unavailable',
      counts_hidden: true,
      catalog_published: false,
      payment_executed: false,
      live_email_sent: false,
      shipment_created: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/stock-policies') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Stock policy body must be a JSON object');
    const allowed = new Set([
      'request_id', 'membership_id', 'stock_policy', 'lead_time_days_estimate',
      'storefront_key', 'storefront', 'payment_executed', 'live_email_sent'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Stock policy field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish goods are not available');
    }
    if (body.payment_executed === true) throw new HttpError(400, 'Payment stays off');
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    const result = await setMembershipStockPolicy(env.DB, {
      requestId: body.request_id,
      membershipId: body.membership_id,
      stockPolicy: body.stock_policy,
      leadTimeDaysEstimate: body.lead_time_days_estimate
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      membership_id: result.membership_id,
      stock_policy: result.stock_policy,
      lead_time_days_estimate: result.lead_time_days_estimate,
      estimate_kind: result.stock_policy === 'MADE_TO_ORDER' ? 'MANUFACTURING_ESTIMATE' : 'NOT_APPLICABLE',
      guaranteed: false,
      faith_scope: 'CATHOLIC',
      counts_hidden: true,
      catalog_published: false,
      payment_executed: false,
      live_email_sent: false,
      shipment_created: false,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/work-dates') {
    const requestId = url.searchParams.get('request_id');
    if (requestId) {
      const principal = await verifyMemberRequest(env.DB, credentials(request), env);
      if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
      const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent']);
      for (const key of url.searchParams.keys()) {
        if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
        if (!allowed.has(key)) throw new HttpError(404, 'Not found');
      }
      if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
        throw new HttpError(400, 'Payment and live email stay off');
      }
      if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
      if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
      const prior = await env.DB.prepare(
        `SELECT result_json FROM commerce_mto_commands
         WHERE action='UPSERT_CAPACITY_SLOT' AND request_id=?`
      ).bind(requestId).first();
      let saved = null;
      try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
      if (!saved || typeof saved !== 'object') throw new HttpError(404, 'Work date not found');
      const workDate = typeof saved.work_date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(saved.work_date) ? saved.work_date : 'unavailable';
      return publicJson({
        found: true,
        work_date: workDate,
        faith_scope: saved.faith_scope === 'CATHOLIC' ? 'CATHOLIC' : 'unavailable',
        counts_hidden: true,
        catalog_published: false,
        payment_executed: false,
        live_email_sent: false,
        faith_inferred: false,
        theology_decided: false
      }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
    }
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberWorkDates(env.DB, principal, {
      storefrontKey: url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    }), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/work-date') {
    const keys = [...url.searchParams.keys()];
    if (keys.length !== 1 || keys[0] !== 'work_date' || url.searchParams.getAll('work_date').length !== 1) {
      throw new HttpError(404, 'Not found');
    }
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberWorkDate(
      env.DB,
      principal,
      url.searchParams.get('work_date')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/support-cases') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Support case body must be a JSON object');
    const allowed = new Set([
      'request_id', 'order_ref', 'subject_summary', 'body_summary',
      'live_email_sent', 'live_refund_executed', 'execute_refund'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Support case field is not allowed');
    const result = await openCatholicMemberSupportCase(env.DB, {
      requestId: body.request_id,
      orderRef: body.order_ref,
      subjectSummary: body.subject_summary,
      bodySummary: body.body_summary,
      liveEmailSent: body.live_email_sent,
      liveRefundExecuted: body.live_refund_executed,
      executeRefund: body.execute_refund
    }, {subject: principal.subject});
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/support-cases/messages') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Support message body must be a JSON object');
    const allowed = new Set([
      'request_id', 'order_ref', 'body_summary',
      'live_email_sent', 'live_refund_executed', 'execute_refund'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Support message field is not allowed');
    const result = await addCatholicMemberSupportMessage(env.DB, {
      requestId: body.request_id,
      orderRef: body.order_ref,
      bodySummary: body.body_summary,
      liveEmailSent: body.live_email_sent,
      liveRefundExecuted: body.live_refund_executed,
      executeRefund: body.execute_refund
    }, {subject: principal.subject});
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/support-cases/open') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT result_json FROM commerce_order_support_commands
       WHERE action='OPEN_SUPPORT_CASE' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    if (!saved || typeof saved !== 'object') throw new HttpError(404, 'Owner support case not found');
    return publicJson({
      found: true,
      status: saved.status === 'OPEN' ? 'OPEN' : 'unavailable',
      faith_scope: saved.faith_scope === 'CATHOLIC' ? 'CATHOLIC' : 'unavailable',
      customer_message_added: false,
      live_email_sent: false,
      live_refund_executed: false,
      payment_executed: false,
      catalog_published: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/support-cases/open') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Support case body must be a JSON object');
    const allowed = new Set([
      'request_id', 'order_ref', 'subject_summary', 'storefront_key', 'storefront',
      'live_email_sent', 'live_refund_executed'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Support case field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish customer orders are not available');
    }
    if (body.live_email_sent === true || body.live_refund_executed === true) {
      throw new HttpError(400, 'Live refund and email stay off');
    }
    const result = await openSupportCase(env.DB, {
      requestId: body.request_id,
      orderRef: body.order_ref,
      subjectSummary: body.subject_summary
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      case_id: result.case_id,
      order_ref: result.order_ref,
      status: result.status,
      subject_summary: result.subject_summary,
      faith_scope: 'CATHOLIC',
      customer_message_added: false,
      live_email_sent: false,
      live_refund_executed: false,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/support-cases/shipment-messages') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT result_json FROM commerce_order_support_commands
       WHERE action='ADD_PUBLIC_SUPPORT_MESSAGE' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    if (!saved || typeof saved !== 'object' || saved.author_role !== 'CUSTOMER') throw new HttpError(404, 'Shipment message not found');
    return publicJson({
      found: true,
      author_role: 'CUSTOMER',
      live_email_sent: false,
      live_refund_executed: false,
      payment_executed: false,
      catalog_published: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/support-cases/shipment-messages') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Support message body must be a JSON object');
    const allowed = new Set([
      'request_id', 'case_id', 'order_ref', 'tracking_reference', 'body_summary',
      'storefront_key', 'storefront', 'payment_executed', 'live_email_sent', 'live_refund_executed', 'execute_refund'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Support message field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish customer orders are not available');
    }
    if (body.payment_executed === true || body.live_refund_executed === true || body.execute_refund === true) {
      throw new HttpError(400, 'Refund stays off');
    }
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    if (!principal.roles.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const result = await addPublicSupportCaseMessage(env.DB, {
      requestId: body.request_id,
      caseId: body.case_id,
      orderRef: body.order_ref,
      trackingReference: body.tracking_reference,
      bodySummary: body.body_summary
    });
    return publicJson({
      message_id: result.message_id,
      case_id: result.case_id,
      author_role: 'CUSTOMER',
      body_summary: result.body_summary,
      faith_scope: 'CATHOLIC',
      live_email_sent: false,
      live_refund_executed: false,
      payment_executed: false,
      catalog_published: false,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/support-cases/shipment-cases') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT result_json FROM commerce_order_support_commands
       WHERE action='OPEN_PUBLIC_SUPPORT_CASE' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    if (
      !saved || typeof saved !== 'object' || saved.faith_scope !== 'CATHOLIC'
      || typeof saved.subject_summary !== 'string' || saved.operation_id || saved.initial_message_received === true
    ) throw new HttpError(404, 'Shipment case not found');
    return publicJson({
      found: true,
      status: saved.status === 'OPEN' ? 'OPEN' : 'unavailable',
      faith_scope: 'CATHOLIC',
      live_email_sent: false,
      live_refund_executed: false,
      payment_executed: false,
      catalog_published: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/support-cases/shipment-cases') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Support case body must be a JSON object');
    const allowed = new Set([
      'request_id', 'order_ref', 'tracking_reference', 'subject_summary',
      'storefront_key', 'storefront', 'payment_executed', 'live_email_sent', 'live_refund_executed', 'execute_refund'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Support case field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish customer orders are not available');
    }
    if (body.payment_executed === true || body.live_refund_executed === true || body.execute_refund === true) {
      throw new HttpError(400, 'Refund stays off');
    }
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    if (!principal.roles.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const result = await openPublicSupportCase(env.DB, {
      requestId: body.request_id,
      orderRef: body.order_ref,
      trackingReference: body.tracking_reference,
      subjectSummary: body.subject_summary
    });
    return publicJson({
      case_id: result.case_id,
      order_ref: result.order_ref,
      status: result.status,
      subject_summary: result.subject_summary,
      faith_scope: 'CATHOLIC',
      live_email_sent: false,
      live_refund_executed: false,
      payment_executed: false,
      catalog_published: false,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/support-cases/shipment-intake') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT result_json FROM commerce_order_support_commands
       WHERE action='OPEN_PUBLIC_SUPPORT_CASE' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    if (
      !saved || typeof saved !== 'object' || saved.initial_message_received !== true
      || typeof saved.operation_id !== 'string' || saved.faith_scope || typeof saved.subject_summary === 'string'
    ) throw new HttpError(404, 'Shipment intake not found');
    return publicJson({
      found: true,
      status: saved.status === 'OPEN' ? 'OPEN' : 'unavailable',
      initial_message_received: true,
      live_email_sent: false,
      live_refund_executed: false,
      payment_executed: false,
      catalog_published: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/support-cases/shipment-intake') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Support intake body must be a JSON object');
    const allowed = new Set([
      'request_id', 'order_ref', 'tracking_reference', 'subject_summary', 'body_summary',
      'storefront_key', 'storefront', 'payment_executed', 'live_email_sent', 'live_refund_executed', 'execute_refund'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Support intake field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish customer orders are not available');
    }
    if (body.payment_executed === true || body.live_refund_executed === true || body.execute_refund === true) {
      throw new HttpError(400, 'Refund stays off');
    }
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    if (!principal.roles.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const result = await openPublicSupportCaseIntake(env.DB, {
      requestId: body.request_id,
      orderRef: body.order_ref,
      trackingReference: body.tracking_reference,
      subjectSummary: body.subject_summary,
      bodySummary: body.body_summary
    });
    return publicJson({
      case_id: result.case_id,
      operation_id: result.operation_id,
      order_ref: body.order_ref,
      status: result.status,
      initial_message_received: result.initial_message_received === true,
      faith_scope: 'CATHOLIC',
      live_email_sent: false,
      live_refund_executed: false,
      payment_executed: false,
      catalog_published: false,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/support-cases/shipment-lookup') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Support lookup body must be a JSON object');
    const allowed = new Set([
      'case_id', 'order_ref', 'tracking_reference', 'storefront_key', 'storefront',
      'live_carrier_tracking', 'carrier_api_called', 'payment_executed',
      'live_email_sent', 'live_refund_executed', 'execute_refund'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Support lookup field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish customer orders are not available');
    }
    if (body.live_carrier_tracking === true || body.carrier_api_called === true) {
      throw new HttpError(400, 'Live carrier tracking stays off');
    }
    if (body.payment_executed === true || body.live_refund_executed === true || body.execute_refund === true) {
      throw new HttpError(400, 'Refund stays off');
    }
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    const invented = new Set(['UNKNOWN', 'TBD', 'N/A', 'NA', 'PENDING', 'PLACEHOLDER', 'TEST', '0000', 'NONE']);
    if (typeof body.tracking_reference === 'string') {
      const normalized = body.tracking_reference.trim().toUpperCase();
      if (invented.has(normalized) || /^0+$/.test(normalized)) {
        throw new HttpError(400, 'Tracking reference must be recorded, not invented');
      }
    }
    if (!principal.roles.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const result = await getPublicSupportCase(env.DB, {
      caseId: body.case_id,
      orderRef: body.order_ref,
      trackingReference: body.tracking_reference
    });
    return publicJson({
      case_id: result.case_id,
      order_ref: result.order_ref,
      status: result.status,
      subject_summary: result.subject_summary,
      faith_scope: 'CATHOLIC',
      live_email_sent: false,
      live_refund_executed: false,
      payment_executed: false,
      carrier_api_called: false,
      catalog_published: false,
      messages: (result.messages || []).map((message) => ({
        message_id: message.message_id,
        author_role: message.author_role,
        body_summary: message.body_summary
      }))
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/support-cases/staff-notes') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT result_json FROM commerce_order_support_commands
       WHERE action='ADD_SUPPORT_MESSAGE' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    if (!saved || typeof saved !== 'object' || saved.author_role !== 'STAFF') throw new HttpError(404, 'Staff note not found');
    return publicJson({
      found: true,
      author_role: 'STAFF',
      live_email_sent: false,
      live_refund_executed: false,
      payment_executed: false,
      catalog_published: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/support-cases/staff-notes') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Staff note body must be a JSON object');
    const allowed = new Set([
      'request_id', 'case_id', 'body_summary', 'storefront_key', 'storefront',
      'live_email_sent', 'live_refund_executed'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Staff note field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish customer orders are not available');
    }
    if (body.live_email_sent === true || body.live_refund_executed === true) {
      throw new HttpError(400, 'Live refund and email stay off');
    }
    const result = await addSupportCaseMessage(env.DB, {
      requestId: body.request_id,
      caseId: body.case_id,
      authorRole: 'STAFF',
      bodySummary: body.body_summary
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      message_id: result.message_id,
      case_id: result.case_id,
      author_role: 'STAFF',
      body_summary: result.body_summary,
      live_email_sent: false,
      live_refund_executed: false,
      payment_executed: false,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/support-cases') {
    const requestId = url.searchParams.get('request_id');
    if (requestId) {
      const principal = await verifyMemberRequest(env.DB, credentials(request), env);
      if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
      const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent']);
      for (const key of url.searchParams.keys()) {
        if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
        if (!allowed.has(key)) throw new HttpError(404, 'Not found');
      }
      if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
        throw new HttpError(400, 'Payment and live email stay off');
      }
      if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
      if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
      const prior = await env.DB.prepare(
        `SELECT result_json FROM commerce_order_support_commands
         WHERE action='OPEN_MEMBER_SUPPORT_CASE' AND request_id=?`
      ).bind(requestId).first();
      let saved = null;
      try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
      if (!saved || typeof saved !== 'object') throw new HttpError(404, 'Support case not found');
      const statuses = new Set(['OPEN', 'ASSIGNED', 'AWAITING_CUSTOMER', 'RESOLVED']);
      return publicJson({
        found: true,
        status: statuses.has(saved.status) ? saved.status : 'unavailable',
        initial_message_received: saved.initial_message_received === true,
        faith_scope: saved.faith_scope === 'CATHOLIC' ? 'CATHOLIC' : 'unavailable',
        live_email_sent: false,
        live_refund_executed: false,
        payment_executed: false,
        catalog_published: false,
        faith_inferred: false,
        theology_decided: false
      }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
    }
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const listed = await listCatholicSupportCases(env.DB, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      state: listed.items.length ? 'ready' : 'empty',
      faith_scope: 'CATHOLIC',
      live_email_sent: false,
      live_refund_executed: false,
      items: listed.items.map((item) => ({
        case_id: item.case_id,
        order_ref: item.order_ref,
        status: item.status,
        subject_summary: item.subject_summary,
        live_email_sent: false,
        live_refund_executed: false
      }))
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/support-cases/item') {
    const keys = [...url.searchParams.keys()];
    if (keys.length !== 1 || keys[0] !== 'case_id' || url.searchParams.getAll('case_id').length !== 1) {
      throw new HttpError(404, 'Not found');
    }
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const detail = await getCatholicAdminSupportCase(env.DB, url.searchParams.get('case_id'), {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      case_id: detail.case_id,
      order_ref: detail.order_ref,
      status: detail.status,
      subject_summary: detail.subject_summary,
      faith_scope: 'CATHOLIC',
      live_email_sent: false,
      live_refund_executed: false,
      messages: detail.messages
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/support-cases/resolve') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT result_json FROM commerce_order_support_commands
       WHERE action='RESOLVE_SUPPORT_CASE' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    if (!saved || typeof saved !== 'object') throw new HttpError(404, 'Support resolution not found');
    return publicJson({
      found: true,
      status: saved.status === 'RESOLVED' ? 'RESOLVED' : 'unavailable',
      faith_scope: saved.faith_scope === 'CATHOLIC' ? 'CATHOLIC' : 'unavailable',
      live_email_sent: false,
      live_refund_executed: false,
      payment_executed: false,
      catalog_published: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/support-cases/resolve') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Support resolve body must be a JSON object');
    const allowed = new Set([
      'request_id', 'case_id', 'resolution_note', 'storefront_key', 'storefront',
      'live_email_sent', 'live_refund_executed', 'execute_refund'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Support resolve field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish customer orders are not available');
    }
    const result = await resolveCatholicSupportCase(env.DB, {
      requestId: body.request_id,
      caseId: body.case_id,
      resolutionNote: body.resolution_note,
      liveEmailSent: body.live_email_sent,
      liveRefundExecuted: body.live_refund_executed,
      executeRefund: body.execute_refund
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      case_id: result.case_id,
      order_ref: result.order_ref,
      status: result.status,
      faith_scope: 'CATHOLIC',
      live_email_sent: false,
      live_refund_executed: false,
      idempotent: result.idempotent
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/staff') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const listed = await listCatholicStaffOrders(env.DB, {}, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      state: listed.items.length ? 'ready' : 'empty',
      storefront_key: 'CATHOLIC_CHRISTIAN',
      hebrew_orders_invented: false,
      live_refund_executed: false,
      live_email_sent: false,
      items: listed.items.map((item) => ({
        order_reference: item.order_reference,
        version: item.version,
        fulfillment_state: item.fulfillment_state,
        pending_not_paid: item.pending_not_paid,
        live_refund_executed: false,
        live_email_sent: false,
        storefront_moved: false
      }))
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/staff/item') {
    const keys = [...url.searchParams.keys()];
    if (keys.length !== 1 || keys[0] !== 'order_ref' || url.searchParams.getAll('order_ref').length !== 1) {
      throw new HttpError(404, 'Not found');
    }
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const detail = await getCatholicStaffOrder(env.DB, url.searchParams.get('order_ref'), {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      order_reference: detail.order_reference,
      version: detail.version,
      fulfillment_state: detail.fulfillment_state,
      pending_not_paid: detail.pending_not_paid,
      live_refund_executed: false,
      live_email_sent: false,
      storefront_moved: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/orders/staff/audit') {
    const keys = [...url.searchParams.keys()];
    if (keys.length !== 1 || keys[0] !== 'order_ref' || url.searchParams.getAll('order_ref').length !== 1) {
      throw new HttpError(404, 'Not found');
    }
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const audit = await listCatholicStaffOrderAudit(env.DB, url.searchParams.get('order_ref'), {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      order_reference: audit.order_reference,
      storefront_key: 'CATHOLIC_CHRISTIAN',
      live_refund_executed: false,
      live_email_sent: false,
      items: audit.items.map((item) => ({
        audit_id: item.audit_id,
        action: item.action,
        from_fulfillment: item.from_fulfillment,
        to_fulfillment: item.to_fulfillment,
        staff_role: item.staff_role,
        storefront_moved: false,
        live_refund_executed: false,
        live_email_sent: false
      }))
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/staff/fulfillment') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Fulfillment body must be a JSON object');
    const allowed = new Set([
      'request_id', 'order_ref', 'expected_version', 'fulfillment_state', 'note', 'staff_role',
      'storefront_key', 'storefront', 'target_storefront_key', 'storefront_moved',
      'live_email_sent', 'live_refund_executed', 'execute_refund'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Fulfillment field is not allowed');
    const result = await updateCatholicStaffFulfillment(env.DB, {
      requestId: body.request_id,
      orderRef: body.order_ref,
      expectedVersion: body.expected_version,
      fulfillmentState: body.fulfillment_state,
      note: body.note,
      staffRole: body.staff_role,
      storefrontKey: body.storefront_key || body.storefront,
      targetStorefrontKey: body.target_storefront_key,
      storefrontMoved: body.storefront_moved,
      liveEmailSent: body.live_email_sent,
      liveRefundExecuted: body.live_refund_executed,
      executeRefund: body.execute_refund
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      order_reference: result.order_reference,
      version: result.version,
      fulfillment_state: result.fulfillment_state,
      previous_fulfillment_state: result.previous_fulfillment_state,
      storefront_moved: false,
      live_refund_executed: false,
      live_email_sent: false,
      idempotent: result.idempotent
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/orders/staff/export') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Export body must be a JSON object');
    const allowed = new Set([
      'request_id', 'staff_role', 'storefront_key', 'storefront', 'target_storefront_key',
      'storefront_moved', 'live_email_sent', 'live_refund_executed', 'execute_refund'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Export field is not allowed');
    const result = await exportCatholicStaffOrders(env.DB, {
      requestId: body.request_id,
      staffRole: body.staff_role,
      storefrontKey: body.storefront_key || body.storefront,
      targetStorefrontKey: body.target_storefront_key,
      storefrontMoved: body.storefront_moved,
      liveEmailSent: body.live_email_sent,
      liveRefundExecuted: body.live_refund_executed,
      executeRefund: body.execute_refund
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      storefront_key: 'CATHOLIC_CHRISTIAN',
      hebrew_orders_invented: false,
      item_count: result.item_count,
      items: (result.items || []).map((item) => ({
        order_reference: item.order_reference,
        version: item.version,
        fulfillment_state: item.fulfillment_state,
        pending_not_paid: item.pending_not_paid
      })),
      live_refund_executed: false,
      live_email_sent: false,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/technology-offerings') {
    const requestId = url.searchParams.get('request_id');
    if (requestId) {
      const principal = await verifyMemberRequest(env.DB, credentials(request), env);
      if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
      const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent']);
      for (const key of url.searchParams.keys()) {
        if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
        if (!allowed.has(key)) throw new HttpError(404, 'Not found');
      }
      if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
        throw new HttpError(400, 'Payment and live email stay off');
      }
      if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
      if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
      const prior = await env.DB.prepare(
        `SELECT result_json FROM commerce_technology_offering_commands
         WHERE action='PUBLISH_TECHNOLOGY_OFFERING' AND request_id=?`
      ).bind(requestId).first();
      let saved = null;
      try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
      if (!saved || typeof saved !== 'object') throw new HttpError(404, 'Technology offering not found');
      const availabilities = new Set(['LIVE_LOCAL', 'DEPENDENCY_GATED']);
      const slug = typeof saved.slug === 'string' && /^[a-z0-9][a-z0-9-]{3,79}$/.test(saved.slug) ? saved.slug : 'unavailable';
      return publicJson({
        found: true,
        slug,
        availability: availabilities.has(saved.availability) ? saved.availability : 'unavailable',
        live_presented: saved.live_presented === true,
        faith_scope: saved.faith_scope === 'CATHOLIC' ? 'CATHOLIC' : 'unavailable',
        native_app_listed: false,
        catalog_published: false,
        live_email_sent: false,
        live_payment_executed: false,
        faith_inferred: false,
        theology_decided: false
      }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
    }
    if (url.search) throw new HttpError(404, 'Not found');
    await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listCatholicTechnologyOfferings(env.DB), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/technology-offerings') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Offering body must be a JSON object');
    const allowed = new Set([
      'request_id', 'slug', 'title', 'summary', 'href', 'concept_code', 'availability',
      'storefront_key', 'storefront', 'live_email_sent', 'live_payment_executed'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Offering field is not allowed');
    const blockedConcepts = new Set(['01', '02', '03', '08', 'GATED-01', 'GATED-02', 'GATED-03', 'GATED-08']);
    if (blockedConcepts.has(body.concept_code)) {
      throw new HttpError(403, 'That concept is not listed on this website');
    }
    const href = typeof body.href === 'string' ? body.href : '';
    const blockedHref = ['/offertory', '/rosary', '/parish-assistance', '/myworks', '/app/offertory', '/app/rosary', '/app/parish-assistance', '/app/myworks'];
    if (blockedHref.some((prefix) => href === prefix || href.startsWith(`${prefix}/`))) {
      throw new HttpError(400, 'That path is not listed as a live offering');
    }
    const result = await publishCatholicTechnologyOffering(env.DB, {
      requestId: body.request_id,
      slug: body.slug,
      title: body.title,
      summary: body.summary,
      href: body.href,
      conceptCode: body.concept_code,
      availability: body.availability,
      storefrontKey: body.storefront_key || body.storefront,
      liveEmailSent: body.live_email_sent,
      livePaymentExecuted: body.live_payment_executed
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      offering_id: result.offering_id,
      slug: result.slug,
      availability: result.availability,
      live_presented: result.live_presented,
      native_app_listed: false,
      faith_scope: 'CATHOLIC',
      storefront_key: 'CATHOLIC_CHRISTIAN',
      live_email_sent: false,
      live_payment_executed: false,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/invitations') {
    if (url.searchParams.has('request_id')) {
      const requestId = url.searchParams.get('request_id');
      const principal = await verifyMemberRequest(env.DB, credentials(request), env);
      if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
      const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent', 'faith_inferred']);
      for (const key of url.searchParams.keys()) {
        if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
        if (!allowed.has(key)) throw new HttpError(404, 'Not found');
      }
      if (
        url.searchParams.get('payment_executed') === 'true'
        || url.searchParams.get('live_email_sent') === 'true'
        || url.searchParams.get('faith_inferred') === 'true'
      ) {
        throw new HttpError(400, 'Payment, live email, and inferred faith stay off');
      }
      if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
      if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
      const prior = await env.DB.prepare(
        `SELECT action, result_json FROM family_invitation_commands
         WHERE action='CREATE_INVITATION' AND request_id=?`
      ).bind(requestId).first();
      let saved = null;
      try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
      if (
        !saved
        || typeof saved !== 'object'
        || prior.action !== 'CREATE_INVITATION'
        || saved.status !== 'PENDING'
        || saved.role !== 'MEMBER'
        || saved.invitation_only !== true
        || typeof saved.invitation_token !== 'string'
        || saved.invitation_token.length < 8
      ) {
        throw new HttpError(404, 'Family invitation not found');
      }
      return publicJson({
        found: true,
        status: 'PENDING',
        role: 'MEMBER',
        invitation_only: true,
        faith_inferred: false,
        photo_attached: false,
        live_email_sent: false,
        payment_executed: false,
        catalog_published: false,
        theology_decided: false
      }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
    }
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberFamilyInvitations(env.DB, principal));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/rsvp') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberFamilyRsvp(env.DB, principal, url.searchParams.get('rsvp_id')));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberFamily(env.DB, principal));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/family/invitations') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberFamilyInvitation(env.DB, principal, {
      requestId: body.request_id,
      familyId: body.family_id,
      inviteeHandle: body.invitee_handle
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/invitations/accept') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent', 'faith_inferred']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (
      url.searchParams.get('payment_executed') === 'true'
      || url.searchParams.get('live_email_sent') === 'true'
      || url.searchParams.get('faith_inferred') === 'true'
    ) {
      throw new HttpError(400, 'Payment, live email, and inferred faith stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT action, result_json FROM family_invitation_commands
       WHERE action='ACCEPT_INVITATION' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    if (
      !saved
      || typeof saved !== 'object'
      || prior.action !== 'ACCEPT_INVITATION'
      || saved.status !== 'ACCEPTED'
      || saved.role !== 'MEMBER'
      || saved.invitation_only !== true
    ) {
      throw new HttpError(404, 'Family invitation acceptance not found');
    }
    return publicJson({
      found: true,
      status: 'ACCEPTED',
      role: 'MEMBER',
      invitation_only: true,
      live_email_sent: false,
      payment_executed: false,
      faith_inferred: false,
      catalog_published: false,
      theology_decided: false
    }, 200);
  }
  if (request.method === 'POST' && url.pathname === '/api/app/family/invitations/accept') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await acceptMemberFamilyInvitation(env.DB, principal, {
      requestId: body.request_id,
      invitationToken: body.invitation_token,
      invitationId: body.invitation_id
    });
    return publicJson(result, result.idempotent ? 200 : 200);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/invitations/decline') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent', 'faith_inferred']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (
      url.searchParams.get('payment_executed') === 'true'
      || url.searchParams.get('live_email_sent') === 'true'
      || url.searchParams.get('faith_inferred') === 'true'
    ) {
      throw new HttpError(400, 'Payment, live email, and inferred faith stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT action, result_json FROM family_invitation_decline_commands
       WHERE action='DECLINE_INVITATION' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    if (
      !saved
      || typeof saved !== 'object'
      || prior.action !== 'DECLINE_INVITATION'
      || saved.status !== 'DECLINED'
      || saved.invitation_only !== true
    ) {
      throw new HttpError(404, 'Family invitation decline not found');
    }
    return publicJson({
      found: true,
      status: 'DECLINED',
      invitation_only: true,
      faith_inferred: false,
      photo_attached: false,
      live_email_sent: false,
      payment_executed: false,
      catalog_published: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/family/invitations/decline') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await declineMemberFamilyInvitation(env.DB, principal, {
      requestId: body.request_id,
      invitationId: body.invitation_id
    });
    return publicJson(result, result.idempotent ? 200 : 200);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/invitation') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberFamilyInvitation(env.DB, principal, url.searchParams.get('invitation_id')));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/person') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberFamilyPerson(env.DB, principal, url.searchParams.get('person_id')));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/event') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberFamilyEvent(env.DB, principal, url.searchParams.get('event_id')));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/post') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberFamilyPost(env.DB, principal, url.searchParams.get('post_id')));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/space') {
    const requestId = url.searchParams.get('request_id');
    if (requestId) {
      const principal = await verifyMemberRequest(env.DB, credentials(request), env);
      if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
      const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent', 'faith_inferred']);
      for (const key of url.searchParams.keys()) {
        if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
        if (!allowed.has(key)) throw new HttpError(404, 'Not found');
      }
      if (
        url.searchParams.get('payment_executed') === 'true'
        || url.searchParams.get('live_email_sent') === 'true'
        || url.searchParams.get('faith_inferred') === 'true'
      ) {
        throw new HttpError(400, 'Payment, live email, and inferred faith stay off');
      }
      if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
      if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
      const prior = await env.DB.prepare(
        `SELECT action, result_json FROM family_invitation_commands
         WHERE action='CREATE_FAMILY' AND request_id=?`
      ).bind(requestId).first();
      let saved = null;
      try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
      if (
        !saved
        || typeof saved !== 'object'
        || prior.action !== 'CREATE_FAMILY'
        || saved.status !== 'ACTIVE'
        || saved.invitation_only !== true
        || saved.faith_inferred === true
      ) {
        throw new HttpError(404, 'Family space not found');
      }
      return publicJson({
        found: true,
        status: 'ACTIVE',
        invitation_only: true,
        faith_inferred: false,
        live_email_sent: false,
        payment_executed: false,
        catalog_published: false,
        theology_decided: false
      }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
    }
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberFamilySpace(env.DB, principal, url.searchParams.get('family_id')));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/tv/rooms/snapshot') {
    const allowed = new Set(['room_id', 'storefront', 'storefront_key']);
    for (const key of url.searchParams.keys()) {
      if (!allowed.has(key) || url.searchParams.getAll(key).length !== 1) throw new HttpError(404, 'Not found');
    }
    if (url.searchParams.has('storefront') && url.searchParams.has('storefront_key')) {
      throw new HttpError(404, 'Not found');
    }
    const storefrontKey = url.searchParams.get('storefront_key') || url.searchParams.get('storefront');
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish family rooms are not available');
    }
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const result = await getFamilyTvRoomSnapshot(env.DB, url.searchParams.get('room_id'), {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      room_id: result.room_id,
      family_id: result.host_family_space_id,
      title: result.title,
      status: result.status,
      max_households: result.max_households,
      admitted_count: result.admitted_count,
      synthetic_media: result.synthetic_media === true,
      live_sfu_bound: false,
      public_discovery: false,
      photo_attached: false,
      live_email_sent: false,
      memberships: result.memberships.map((row) => ({
        membership_id: row.membership_id,
        family_id: row.household_family_id,
        status: row.status,
        seat_number: row.seat_number
      }))
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/tv/rooms') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent', 'live_sfu_bound']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (
      url.searchParams.get('payment_executed') === 'true'
      || url.searchParams.get('live_email_sent') === 'true'
      || url.searchParams.get('live_sfu_bound') === 'true'
    ) {
      throw new HttpError(400, 'Payment, live email, and live video stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT action, result_json FROM family_tv_room_commands
       WHERE action='CREATE_ROOM' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    if (
      !saved
      || typeof saved !== 'object'
      || prior.action !== 'CREATE_ROOM'
      || saved.status !== 'OPEN'
      || saved.synthetic_media !== true
      || saved.live_sfu_bound === true
      || saved.public_discovery === true
    ) {
      throw new HttpError(404, 'TV room not found');
    }
    return publicJson({
      found: true,
      status: 'OPEN',
      synthetic_media: true,
      live_sfu_bound: false,
      public_discovery: false,
      photo_attached: false,
      live_email_sent: false,
      payment_executed: false,
      faith_inferred: false,
      catalog_published: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/family/tv/rooms') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'TV room body must be a JSON object');
    const allowed = new Set([
      'request_id', 'family_id', 'title', 'storefront_key', 'storefront',
      'live_email_sent', 'live_sfu_bound'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'TV room field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish family rooms are not available');
    }
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    if (body.live_sfu_bound === true) throw new HttpError(400, 'Live video stays off');
    const result = await createFamilyTvRoom(env.DB, {
      requestId: body.request_id,
      familySpaceId: body.family_id,
      title: body.title
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      room_id: result.room_id,
      family_id: result.host_family_space_id,
      title: result.title,
      status: result.status,
      max_households: result.max_households,
      admitted_count: result.admitted_count,
      synthetic_media: true,
      live_sfu_bound: false,
      public_discovery: false,
      photo_attached: false,
      live_email_sent: false,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/tv/rooms/invite') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent', 'live_sfu_bound']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (
      url.searchParams.get('payment_executed') === 'true'
      || url.searchParams.get('live_email_sent') === 'true'
      || url.searchParams.get('live_sfu_bound') === 'true'
    ) {
      throw new HttpError(400, 'Payment, live email, and live video stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT action, result_json FROM family_tv_room_commands
       WHERE action='INVITE_HOUSEHOLD' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    if (
      !saved
      || typeof saved !== 'object'
      || prior.action !== 'INVITE_HOUSEHOLD'
      || saved.status !== 'INVITED'
    ) {
      throw new HttpError(404, 'TV invite not found');
    }
    return publicJson({
      found: true,
      status: 'INVITED',
      live_sfu_bound: false,
      photo_attached: false,
      live_email_sent: false,
      payment_executed: false,
      faith_inferred: false,
      catalog_published: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/family/tv/rooms/invite') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'TV invite body must be a JSON object');
    const allowed = new Set([
      'request_id', 'room_id', 'family_id', 'storefront_key', 'storefront',
      'live_email_sent', 'live_sfu_bound'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'TV invite field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish family rooms are not available');
    }
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    if (body.live_sfu_bound === true) throw new HttpError(400, 'Live video stays off');
    const result = await inviteFamilyTvRoomHousehold(env.DB, {
      requestId: body.request_id,
      roomId: body.room_id,
      householdFamilyId: body.family_id
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      room_id: result.room_id,
      membership_id: result.membership_id,
      family_id: result.household_family_id,
      status: result.status,
      live_sfu_bound: false,
      photo_attached: false,
      live_email_sent: false,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/tv/rooms/join') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent', 'live_sfu_bound']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (
      url.searchParams.get('payment_executed') === 'true'
      || url.searchParams.get('live_email_sent') === 'true'
      || url.searchParams.get('live_sfu_bound') === 'true'
    ) {
      throw new HttpError(400, 'Payment, live email, and live video stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT action, result_json FROM family_tv_room_commands
       WHERE action='REQUEST_JOIN' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    if (
      !saved
      || typeof saved !== 'object'
      || prior.action !== 'REQUEST_JOIN'
      || saved.status !== 'WAITING'
    ) {
      throw new HttpError(404, 'TV join not found');
    }
    return publicJson({
      found: true,
      status: 'WAITING',
      live_sfu_bound: false,
      photo_attached: false,
      live_email_sent: false,
      payment_executed: false,
      faith_inferred: false,
      catalog_published: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/family/tv/rooms/join') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'TV join body must be a JSON object');
    const allowed = new Set([
      'request_id', 'room_id', 'family_id', 'storefront_key', 'storefront',
      'live_email_sent', 'live_sfu_bound'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'TV join field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish family rooms are not available');
    }
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    if (body.live_sfu_bound === true) throw new HttpError(400, 'Live video stays off');
    const result = await requestFamilyTvRoomJoin(env.DB, {
      requestId: body.request_id,
      roomId: body.room_id,
      householdFamilyId: body.family_id
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      room_id: result.room_id,
      membership_id: result.membership_id,
      family_id: result.household_family_id,
      status: result.status,
      live_sfu_bound: false,
      photo_attached: false,
      live_email_sent: false,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/tv/rooms/admit') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent', 'live_sfu_bound']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (
      url.searchParams.get('payment_executed') === 'true'
      || url.searchParams.get('live_email_sent') === 'true'
      || url.searchParams.get('live_sfu_bound') === 'true'
    ) {
      throw new HttpError(400, 'Payment, live email, and live video stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT action, result_json FROM family_tv_room_commands
       WHERE action='ADMIT_HOUSEHOLD' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    if (
      !saved
      || typeof saved !== 'object'
      || prior.action !== 'ADMIT_HOUSEHOLD'
      || saved.status !== 'ADMITTED'
      || saved.media_token_issued !== false
      || saved.live_sfu_bound === true
    ) {
      throw new HttpError(404, 'TV admission not found');
    }
    return publicJson({
      found: true,
      status: 'ADMITTED',
      media_token_issued: false,
      live_sfu_bound: false,
      photo_attached: false,
      live_email_sent: false,
      payment_executed: false,
      faith_inferred: false,
      catalog_published: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/family/tv/rooms/admit') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'TV admission body must be a JSON object');
    const allowed = new Set([
      'request_id', 'room_id', 'family_id', 'storefront_key', 'storefront',
      'live_email_sent', 'live_sfu_bound'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'TV admission field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish family rooms are not available');
    }
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    if (body.live_sfu_bound === true) throw new HttpError(400, 'Live video stays off');
    const result = await admitFamilyTvRoomHousehold(env.DB, {
      requestId: body.request_id,
      roomId: body.room_id,
      householdFamilyId: body.family_id
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      room_id: result.room_id,
      membership_id: result.membership_id,
      family_id: result.household_family_id,
      status: result.status,
      seat_number: result.seat_number,
      admitted_count: result.admitted_count,
      media_token_issued: false,
      live_sfu_bound: false,
      photo_attached: false,
      live_email_sent: false,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/tv/rooms/lock') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent', 'live_sfu_bound']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (
      url.searchParams.get('payment_executed') === 'true'
      || url.searchParams.get('live_email_sent') === 'true'
      || url.searchParams.get('live_sfu_bound') === 'true'
    ) {
      throw new HttpError(400, 'Payment, live email, and live video stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT action, result_json FROM family_tv_room_commands
       WHERE action='LOCK_ROOM' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    if (
      !saved
      || typeof saved !== 'object'
      || prior.action !== 'LOCK_ROOM'
      || saved.status !== 'LOCKED'
      || saved.live_sfu_bound === true
    ) {
      throw new HttpError(404, 'TV lock not found');
    }
    return publicJson({
      found: true,
      status: 'LOCKED',
      joins_accepted: false,
      live_sfu_bound: false,
      photo_attached: false,
      live_email_sent: false,
      payment_executed: false,
      faith_inferred: false,
      catalog_published: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/family/tv/rooms/lock') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'TV lock body must be a JSON object');
    const allowed = new Set([
      'request_id', 'room_id', 'storefront_key', 'storefront',
      'live_email_sent', 'live_sfu_bound'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'TV lock field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish family rooms are not available');
    }
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    if (body.live_sfu_bound === true) throw new HttpError(400, 'Live video stays off');
    const result = await lockFamilyTvRoom(env.DB, {
      requestId: body.request_id,
      roomId: body.room_id
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      room_id: result.room_id,
      status: result.status,
      joins_accepted: false,
      live_sfu_bound: false,
      photo_attached: false,
      live_email_sent: false,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/tv/rooms/close') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent', 'live_sfu_bound']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (
      url.searchParams.get('payment_executed') === 'true'
      || url.searchParams.get('live_email_sent') === 'true'
      || url.searchParams.get('live_sfu_bound') === 'true'
    ) {
      throw new HttpError(400, 'Payment, live email, and live video stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT action, result_json FROM family_tv_room_commands
       WHERE action='CLOSE_ROOM' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    if (
      !saved
      || typeof saved !== 'object'
      || prior.action !== 'CLOSE_ROOM'
      || saved.status !== 'CLOSED'
      || saved.media_revoked !== true
      || saved.live_sfu_bound === true
    ) {
      throw new HttpError(404, 'TV close not found');
    }
    return publicJson({
      found: true,
      status: 'CLOSED',
      media_revoked: true,
      joins_accepted: false,
      live_sfu_bound: false,
      photo_attached: false,
      live_email_sent: false,
      payment_executed: false,
      faith_inferred: false,
      catalog_published: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/family/tv/rooms/close') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'TV close body must be a JSON object');
    const allowed = new Set([
      'request_id', 'room_id', 'storefront_key', 'storefront',
      'live_email_sent', 'live_sfu_bound'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'TV close field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish family rooms are not available');
    }
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    if (body.live_sfu_bound === true) throw new HttpError(400, 'Live video stays off');
    const result = await closeFamilyTvRoom(env.DB, {
      requestId: body.request_id,
      roomId: body.room_id
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      room_id: result.room_id,
      status: result.status,
      joins_accepted: false,
      live_sfu_bound: false,
      photo_attached: false,
      live_email_sent: false,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/tv/rooms/remove') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent', 'live_sfu_bound']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (
      url.searchParams.get('payment_executed') === 'true'
      || url.searchParams.get('live_email_sent') === 'true'
      || url.searchParams.get('live_sfu_bound') === 'true'
    ) {
      throw new HttpError(400, 'Payment, live email, and live video stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT action, result_json FROM family_tv_room_commands
       WHERE action='REMOVE_HOUSEHOLD' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    if (
      !saved
      || typeof saved !== 'object'
      || prior.action !== 'REMOVE_HOUSEHOLD'
      || saved.status !== 'REMOVED'
      || saved.media_revoked !== true
      || saved.live_sfu_bound === true
    ) {
      throw new HttpError(404, 'TV removal not found');
    }
    return publicJson({
      found: true,
      status: 'REMOVED',
      media_revoked: true,
      joins_accepted: false,
      live_sfu_bound: false,
      photo_attached: false,
      live_email_sent: false,
      payment_executed: false,
      faith_inferred: false,
      catalog_published: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/family/tv/rooms/remove') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'TV removal body must be a JSON object');
    const allowed = new Set([
      'request_id', 'room_id', 'family_id', 'storefront_key', 'storefront',
      'live_email_sent', 'live_sfu_bound'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'TV removal field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish family rooms are not available');
    }
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    if (body.live_sfu_bound === true) throw new HttpError(400, 'Live video stays off');
    const result = await removeFamilyTvRoomHousehold(env.DB, {
      requestId: body.request_id,
      roomId: body.room_id,
      householdFamilyId: body.family_id
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      room_id: result.room_id,
      membership_id: result.membership_id,
      family_id: result.household_family_id,
      status: result.status,
      seat_number: null,
      joins_accepted: false,
      live_sfu_bound: false,
      photo_attached: false,
      live_email_sent: false,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/tv/rooms/privacy') {
    if (url.searchParams.has('request_id')) {
      const requestId = url.searchParams.get('request_id');
      const principal = await verifyMemberRequest(env.DB, credentials(request), env);
      if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
      const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent', 'live_recording']);
      for (const key of url.searchParams.keys()) {
        if (key === 'photo' || key === 'file' || key === 'object_key' || key === 'room_id') {
          throw new HttpError(400, key === 'room_id' ? 'Use the room lookup or the request lookup' : 'Photos and files stay off');
        }
        if (!allowed.has(key)) throw new HttpError(404, 'Not found');
      }
      if (
        url.searchParams.get('payment_executed') === 'true'
        || url.searchParams.get('live_email_sent') === 'true'
        || url.searchParams.get('live_recording') === 'true'
      ) {
        throw new HttpError(400, 'Payment, live email, and live recording stay off');
      }
      if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
      if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
      const prior = await env.DB.prepare(
        `SELECT action, result_json FROM family_tv_privacy_commands
         WHERE action='SET_PRIVACY' AND request_id=?`
      ).bind(requestId).first();
      let saved = null;
      try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
      if (
        !saved
        || typeof saved !== 'object'
        || prior.action !== 'SET_PRIVACY'
        || saved.recording_default_off !== true
        || saved.recording_active !== false
        || saved.live_recording_executed !== false
        || typeof saved.captions_enabled !== 'boolean'
        || typeof saved.recording_consent_required !== 'boolean'
      ) {
        throw new HttpError(404, 'TV privacy not found');
      }
      return publicJson({
        found: true,
        captions_enabled: saved.captions_enabled,
        recording_consent_required: saved.recording_consent_required,
        recording_default_off: true,
        recording_active: false,
        live_recording_executed: false,
        photo_attached: false,
        live_email_sent: false,
        payment_executed: false,
        faith_inferred: false,
        catalog_published: false,
        theology_decided: false
      }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
    }
    const allowed = new Set(['room_id', 'storefront', 'storefront_key']);
    for (const key of url.searchParams.keys()) {
      if (!allowed.has(key) || url.searchParams.getAll(key).length !== 1) throw new HttpError(404, 'Not found');
    }
    if (url.searchParams.has('storefront') && url.searchParams.has('storefront_key')) {
      throw new HttpError(404, 'Not found');
    }
    const storefrontKey = url.searchParams.get('storefront_key') || url.searchParams.get('storefront');
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish family rooms are not available');
    }
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const result = await getFamilyTvRoomPrivacy(env.DB, url.searchParams.get('room_id'), {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      room_id: result.room_id,
      captions_enabled: result.privacy.captions_enabled === true,
      recording_consent_required: result.privacy.recording_consent_required === true,
      recording_default_off: result.privacy.recording_default_off === true,
      recording_active: false,
      live_recording_executed: false,
      photo_attached: false,
      live_email_sent: false,
      captions: result.captions.map((row) => ({
        caption_track_id: row.caption_track_id,
        language_code: row.language_code,
        label: row.label,
        status: row.status
      }))
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/family/tv/rooms/privacy') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'TV privacy body must be a JSON object');
    const allowed = new Set([
      'request_id', 'room_id', 'captions_enabled', 'storefront_key', 'storefront',
      'live_email_sent', 'live_recording', 'recording_active'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'TV privacy field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish family rooms are not available');
    }
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    if (body.live_recording === true || body.recording_active === true) {
      throw new HttpError(400, 'Live recording stays off');
    }
    const result = await setFamilyTvRoomPrivacy(env.DB, {
      requestId: body.request_id,
      roomId: body.room_id,
      captionsEnabled: body.captions_enabled !== false
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      room_id: result.room_id,
      captions_enabled: result.captions_enabled === true,
      recording_consent_required: result.recording_consent_required === true,
      recording_default_off: true,
      recording_active: false,
      live_recording_executed: false,
      photo_attached: false,
      live_email_sent: false,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/tv/rooms/captions') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent', 'media_bytes']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (
      url.searchParams.get('payment_executed') === 'true'
      || url.searchParams.get('live_email_sent') === 'true'
      || url.searchParams.get('media_bytes') === 'true'
    ) {
      throw new HttpError(400, 'Payment, live email, and caption media stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT action, result_json FROM family_tv_privacy_commands
       WHERE action='PUBLISH_CAPTION' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    if (
      !saved
      || typeof saved !== 'object'
      || prior.action !== 'PUBLISH_CAPTION'
      || saved.status !== 'PUBLISHED'
      || saved.media_bytes_stored !== false
      || typeof saved.language_code !== 'string'
      || !/^[a-z]{2,16}$/.test(saved.language_code)
    ) {
      throw new HttpError(404, 'TV caption not found');
    }
    return publicJson({
      found: true,
      status: 'PUBLISHED',
      language_code: saved.language_code,
      media_bytes_stored: false,
      photo_attached: false,
      live_email_sent: false,
      payment_executed: false,
      faith_inferred: false,
      catalog_published: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/family/tv/rooms/captions') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'TV caption body must be a JSON object');
    const allowed = new Set([
      'request_id', 'room_id', 'language_code', 'label', 'track_ref',
      'storefront_key', 'storefront', 'live_email_sent', 'media_bytes'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'TV caption field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish family rooms are not available');
    }
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    if (body.media_bytes === true) throw new HttpError(400, 'Caption media bytes are not stored');
    const result = await publishFamilyTvRoomCaption(env.DB, {
      requestId: body.request_id,
      roomId: body.room_id,
      languageCode: body.language_code,
      label: body.label,
      trackRef: body.track_ref,
      mediaBytes: false
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      caption_track_id: result.caption_track_id,
      room_id: result.room_id,
      language_code: result.language_code,
      label: result.label,
      status: result.status,
      media_bytes_stored: false,
      photo_attached: false,
      live_email_sent: false,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/tv/rooms/recording-preview') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent', 'execute_live_recording']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (
      url.searchParams.get('payment_executed') === 'true'
      || url.searchParams.get('live_email_sent') === 'true'
      || url.searchParams.get('execute_live_recording') === 'true'
    ) {
      throw new HttpError(400, 'Payment, live email, and live recording stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT action, result_json FROM family_tv_privacy_commands
       WHERE action='RECORDING_PREVIEW' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    if (
      !saved
      || typeof saved !== 'object'
      || prior.action !== 'RECORDING_PREVIEW'
      || saved.status !== 'PREVIEW_ONLY'
      || saved.recording_default_off !== true
      || saved.live_recording_executed !== false
    ) {
      throw new HttpError(404, 'TV recording preview not found');
    }
    return publicJson({
      found: true,
      status: 'PREVIEW_ONLY',
      recording_default_off: true,
      live_recording_executed: false,
      media_bytes_stored: false,
      photo_attached: false,
      live_email_sent: false,
      payment_executed: false,
      faith_inferred: false,
      catalog_published: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/family/tv/rooms/recording-preview') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'TV preview body must be a JSON object');
    const allowed = new Set([
      'request_id', 'room_id', 'storefront_key', 'storefront',
      'live_email_sent', 'execute_live_recording'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'TV preview field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish family rooms are not available');
    }
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    if (body.execute_live_recording === true) throw new HttpError(400, 'Live recording stays off');
    const result = await previewFamilyTvRoomRecording(env.DB, {
      requestId: body.request_id,
      roomId: body.room_id,
      executeLiveRecording: false
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      preview_id: result.preview_id,
      room_id: result.room_id,
      status: result.status,
      recording_default_off: true,
      live_recording_executed: false,
      media_bytes_stored: false,
      photo_attached: false,
      live_email_sent: false,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/tv/pairing') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent', 'live_sfu_bound']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key' || key === 'display_code') {
        throw new HttpError(400, 'Photos, files, and pairing codes stay off');
      }
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (
      url.searchParams.get('payment_executed') === 'true'
      || url.searchParams.get('live_email_sent') === 'true'
      || url.searchParams.get('live_sfu_bound') === 'true'
    ) {
      throw new HttpError(400, 'Payment, live email, and live video stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT action, result_json FROM family_tv_pairing_commands
       WHERE action='CREATE_CHALLENGE' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    if (
      !saved
      || typeof saved !== 'object'
      || prior.action !== 'CREATE_CHALLENGE'
      || saved.status !== 'OPEN'
      || saved.ttl_seconds !== 120
      || saved.display_code != null
    ) {
      throw new HttpError(404, 'TV pairing challenge not found');
    }
    return publicJson({
      found: true,
      status: 'OPEN',
      ttl_seconds: 120,
      pairing_code_returned: false,
      live_sfu_bound: false,
      photo_attached: false,
      live_email_sent: false,
      payment_executed: false,
      faith_inferred: false,
      catalog_published: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/family/tv/pairing') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'TV pairing body must be a JSON object');
    const allowed = new Set([
      'request_id', 'family_id', 'device_label', 'display_code',
      'storefront_key', 'storefront', 'live_email_sent'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'TV pairing field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish family rooms are not available');
    }
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    const result = await createFamilyTvPairChallenge(env.DB, {
      requestId: body.request_id,
      familySpaceId: body.family_id,
      deviceLabel: body.device_label,
      displayCode: body.display_code
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      challenge_id: result.challenge_id,
      device_id: result.device_id,
      family_id: result.family_space_id,
      device_label: result.device_label,
      status: result.status,
      expires_at: result.expires_at,
      ttl_seconds: result.ttl_seconds,
      pairing_code_returned: false,
      live_sfu_bound: false,
      photo_attached: false,
      live_email_sent: false,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/tv/pairing/approve') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent', 'live_sfu_bound']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key' || key === 'display_code') {
        throw new HttpError(400, 'Photos, files, and pairing codes stay off');
      }
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (
      url.searchParams.get('payment_executed') === 'true'
      || url.searchParams.get('live_email_sent') === 'true'
      || url.searchParams.get('live_sfu_bound') === 'true'
    ) {
      throw new HttpError(400, 'Payment, live email, and live video stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT action, result_json FROM family_tv_pairing_commands
       WHERE action='APPROVE' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    if (
      !saved
      || typeof saved !== 'object'
      || prior.action !== 'APPROVE'
      || saved.status !== 'APPROVED'
      || saved.scope !== 'TV_RECEIVER'
      || saved.unrestricted_admin !== false
      || saved.display_code != null
    ) {
      throw new HttpError(404, 'TV pairing approval not found');
    }
    return publicJson({
      found: true,
      status: 'APPROVED',
      scope: 'TV_RECEIVER',
      unrestricted_admin: false,
      pairing_code_returned: false,
      live_sfu_bound: false,
      photo_attached: false,
      live_email_sent: false,
      payment_executed: false,
      faith_inferred: false,
      catalog_published: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/family/tv/pairing/approve') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'TV pairing approval body must be a JSON object');
    const allowed = new Set([
      'request_id', 'display_code', 'storefront_key', 'storefront', 'live_email_sent'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'TV pairing approval field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish family rooms are not available');
    }
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    const result = await approveFamilyTvPairChallenge(env.DB, {
      requestId: body.request_id,
      displayCode: body.display_code
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      challenge_id: result.challenge_id,
      device_id: result.device_id,
      family_id: result.family_space_id,
      grant_id: result.grant_id,
      scope: result.scope,
      status: result.status,
      grant_expires_at: result.grant_expires_at,
      unrestricted_admin: false,
      pairing_code_returned: false,
      live_sfu_bound: false,
      photo_attached: false,
      live_email_sent: false,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/tv/pairing/revoke') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent', 'live_sfu_bound']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (
      url.searchParams.get('payment_executed') === 'true'
      || url.searchParams.get('live_email_sent') === 'true'
      || url.searchParams.get('live_sfu_bound') === 'true'
    ) {
      throw new HttpError(400, 'Payment, live email, and live video stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT action, result_json FROM family_tv_pairing_commands
       WHERE action='REVOKE' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    if (
      !saved
      || typeof saved !== 'object'
      || prior.action !== 'REVOKE'
      || saved.status !== 'REVOKED'
    ) {
      throw new HttpError(404, 'TV pairing revocation not found');
    }
    return publicJson({
      found: true,
      status: 'REVOKED',
      unrestricted_admin: false,
      live_sfu_bound: false,
      photo_attached: false,
      live_email_sent: false,
      payment_executed: false,
      faith_inferred: false,
      catalog_published: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/family/tv/pairing/revoke') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'TV grant revocation body must be a JSON object');
    const allowed = new Set([
      'request_id', 'grant_id', 'storefront_key', 'storefront', 'live_email_sent'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'TV grant revocation field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish family rooms are not available');
    }
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    const result = await revokeFamilyTvReceiverGrant(env.DB, {
      requestId: body.request_id,
      grantId: body.grant_id
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      grant_id: result.grant_id,
      device_id: result.device_id,
      family_id: result.family_space_id,
      status: result.status,
      unrestricted_admin: false,
      live_sfu_bound: false,
      photo_attached: false,
      live_email_sent: false,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/tv/pairing/status') {
    const allowed = new Set(['challenge_id', 'storefront', 'storefront_key']);
    for (const key of url.searchParams.keys()) {
      if (!allowed.has(key) || url.searchParams.getAll(key).length !== 1) throw new HttpError(404, 'Not found');
    }
    if (url.searchParams.has('storefront') && url.searchParams.has('storefront_key')) {
      throw new HttpError(404, 'Not found');
    }
    const storefrontKey = url.searchParams.get('storefront_key') || url.searchParams.get('storefront');
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish family rooms are not available');
    }
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const result = await getFamilyTvPairChallengeStatus(env.DB, url.searchParams.get('challenge_id'), {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      challenge_id: result.challenge_id,
      family_id: result.family_space_id,
      device_id: result.device_id,
      expires_at: result.expires_at,
      status: result.status,
      pairing_code_returned: false,
      unrestricted_admin: false,
      live_sfu_bound: false,
      photo_attached: false,
      live_email_sent: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/tv/media/grants') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent', 'live_sfu_bound']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key' || key === 'token_material') {
        throw new HttpError(400, 'Photos, files, and media tokens stay off');
      }
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (
      url.searchParams.get('payment_executed') === 'true'
      || url.searchParams.get('live_email_sent') === 'true'
      || url.searchParams.get('live_sfu_bound') === 'true'
    ) {
      throw new HttpError(400, 'Payment, live email, and live video stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT action, result_json FROM family_tv_media_commands
       WHERE action='ISSUE_MEDIA_GRANT' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    const roles = new Set(['PHONE_PUBLISHER', 'TV_RECEIVER']);
    const routes = new Set(['TV_OUTPUT', 'PHONE_HEADSET', 'AUDIO_ONLY']);
    if (
      !saved
      || typeof saved !== 'object'
      || prior.action !== 'ISSUE_MEDIA_GRANT'
      || saved.status !== 'ACTIVE'
      || saved.live_sfu_bound !== false
      || saved.token_issued !== false
      || saved.token_material != null
      || !roles.has(saved.endpoint_role)
      || !routes.has(saved.audio_route)
    ) {
      throw new HttpError(404, 'TV media grant not found');
    }
    return publicJson({
      found: true,
      status: 'ACTIVE',
      endpoint_role: saved.endpoint_role,
      audio_route: saved.audio_route,
      live_sfu_bound: false,
      token_issued: false,
      unrestricted_admin: false,
      photo_attached: false,
      live_email_sent: false,
      payment_executed: false,
      faith_inferred: false,
      catalog_published: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/family/tv/media/grants') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'TV media grant body must be a JSON object');
    const allowed = new Set([
      'request_id', 'room_id', 'membership_id', 'endpoint_role', 'audio_route',
      'storefront_key', 'storefront', 'live_email_sent', 'live_sfu_bound'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'TV media grant field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish family rooms are not available');
    }
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    if (body.live_sfu_bound === true) throw new HttpError(400, 'Live video stays off');
    const result = await issueFamilyTvMediaGrant(env.DB, {
      requestId: body.request_id,
      roomId: body.room_id,
      membershipId: body.membership_id,
      endpointRole: body.endpoint_role,
      audioRoute: body.audio_route
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      grant_id: result.grant_id,
      room_id: result.room_id,
      membership_id: result.membership_id,
      endpoint_role: result.endpoint_role,
      audio_route: result.audio_route,
      status: result.status,
      expires_at: result.expires_at,
      live_sfu_bound: false,
      token_issued: false,
      unrestricted_admin: false,
      photo_attached: false,
      live_email_sent: false,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/tv/media/audio-route') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent', 'live_sfu_bound']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key' || key === 'token_material') {
        throw new HttpError(400, 'Photos, files, and media tokens stay off');
      }
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (
      url.searchParams.get('payment_executed') === 'true'
      || url.searchParams.get('live_email_sent') === 'true'
      || url.searchParams.get('live_sfu_bound') === 'true'
    ) {
      throw new HttpError(400, 'Payment, live email, and live video stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT action, result_json FROM family_tv_media_commands
       WHERE action='SET_AUDIO_ROUTE' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    const routes = new Set(['TV_OUTPUT', 'PHONE_HEADSET', 'AUDIO_ONLY']);
    if (
      !saved
      || typeof saved !== 'object'
      || prior.action !== 'SET_AUDIO_ROUTE'
      || saved.live_sfu_bound !== false
      || !routes.has(saved.audio_route)
    ) {
      throw new HttpError(404, 'TV audio route not found');
    }
    return publicJson({
      found: true,
      audio_route: saved.audio_route,
      live_sfu_bound: false,
      token_issued: false,
      unrestricted_admin: false,
      photo_attached: false,
      live_email_sent: false,
      payment_executed: false,
      faith_inferred: false,
      catalog_published: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/family/tv/media/audio-route') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'TV audio route body must be a JSON object');
    const allowed = new Set([
      'request_id', 'grant_id', 'audio_route', 'storefront_key', 'storefront',
      'live_email_sent', 'live_sfu_bound'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'TV audio route field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish family rooms are not available');
    }
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    if (body.live_sfu_bound === true) throw new HttpError(400, 'Live video stays off');
    const result = await setFamilyTvMediaAudioRoute(env.DB, {
      requestId: body.request_id,
      grantId: body.grant_id,
      audioRoute: body.audio_route
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      grant_id: result.grant_id,
      room_id: result.room_id,
      audio_route: result.audio_route,
      live_sfu_bound: false,
      token_issued: false,
      unrestricted_admin: false,
      photo_attached: false,
      live_email_sent: false,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/tv/media/revoke') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent', 'live_sfu_bound']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key' || key === 'token_material') {
        throw new HttpError(400, 'Photos, files, and media tokens stay off');
      }
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (
      url.searchParams.get('payment_executed') === 'true'
      || url.searchParams.get('live_email_sent') === 'true'
      || url.searchParams.get('live_sfu_bound') === 'true'
    ) {
      throw new HttpError(400, 'Payment, live email, and live video stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT action, result_json FROM family_tv_media_commands
       WHERE action='REVOKE_MEDIA_GRANT' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    if (
      !saved
      || typeof saved !== 'object'
      || prior.action !== 'REVOKE_MEDIA_GRANT'
      || saved.status !== 'REVOKED'
      || saved.publisher_stopped !== true
      || saved.live_sfu_bound !== false
    ) {
      throw new HttpError(404, 'TV media revocation not found');
    }
    return publicJson({
      found: true,
      status: 'REVOKED',
      publisher_stopped: true,
      live_sfu_bound: false,
      token_issued: false,
      unrestricted_admin: false,
      photo_attached: false,
      live_email_sent: false,
      payment_executed: false,
      faith_inferred: false,
      catalog_published: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/family/tv/media/revoke') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'TV media revocation body must be a JSON object');
    const allowed = new Set([
      'request_id', 'grant_id', 'storefront_key', 'storefront', 'live_email_sent', 'live_sfu_bound'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'TV media revocation field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish family rooms are not available');
    }
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    if (body.live_sfu_bound === true) throw new HttpError(400, 'Live video stays off');
    const result = await revokeFamilyTvMediaGrant(env.DB, {
      requestId: body.request_id,
      grantId: body.grant_id
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      grant_id: result.grant_id,
      room_id: result.room_id,
      status: result.status,
      publisher_stopped: result.publisher_stopped === true,
      live_sfu_bound: false,
      token_issued: false,
      unrestricted_admin: false,
      photo_attached: false,
      live_email_sent: false,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/family/space') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Family space body must be a JSON object');
    const allowed = new Set(['request_id', 'display_name', 'storefront_key', 'storefront', 'live_email_sent']);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Family space field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish family spaces are not available');
    }
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    const result = await createFamilySpace(env.DB, {
      requestId: body.request_id,
      displayName: body.display_name,
      creatorSubject: principal.subject
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      family_id: result.family_id,
      display_name: result.display_name,
      status: result.status,
      invitation_only: true,
      faith_inferred: false,
      live_email_sent: false,
      payment_executed: false,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/households') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberFamilyHouseholds(
      env.DB,
      principal,
      url.searchParams.get('family_id'),
      {page: url.searchParams.get('page'), pageSize: url.searchParams.get('page_size')}
    ));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/household') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberFamilyHousehold(
      env.DB,
      principal,
      url.searchParams.get('family_id'),
      url.searchParams.get('household_id')
    ));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/household/calendar') {
    if (url.searchParams.has('request_id')) {
      const requestId = url.searchParams.get('request_id');
      const principal = await verifyMemberRequest(env.DB, credentials(request), env);
      if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
      const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent', 'faith_inferred']);
      for (const key of url.searchParams.keys()) {
        if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
        if (!allowed.has(key)) throw new HttpError(404, 'Not found');
      }
      if (
        url.searchParams.get('payment_executed') === 'true'
        || url.searchParams.get('live_email_sent') === 'true'
        || url.searchParams.get('faith_inferred') === 'true'
      ) {
        throw new HttpError(400, 'Payment, live email, and inferred faith stay off');
      }
      if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
      if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
      const prior = await env.DB.prepare(
        `SELECT action, result_json FROM family_calendar_commands
         WHERE action='CREATE_EVENT' AND request_id=?`
      ).bind(requestId).first();
      let saved = null;
      try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
      if (
        !saved
        || typeof saved !== 'object'
        || prior.action !== 'CREATE_EVENT'
        || saved.scope_kind !== 'HOUSEHOLD'
        || saved.status !== 'SCHEDULED'
        || saved.visibility !== 'FAMILY_ONLY'
        || saved.faith_inferred !== false
        || typeof saved.title !== 'string'
        || saved.title.length < 1
        || !Number.isSafeInteger(saved.starts_at)
        || saved.starts_at < 0
        || typeof saved.timezone !== 'string'
        || saved.timezone.length < 1
      ) {
        throw new HttpError(404, 'Household event not found');
      }
      return publicJson({
        found: true,
        status: 'SCHEDULED',
        visibility: 'FAMILY_ONLY',
        scope_kind: 'HOUSEHOLD',
        privacy_visibility: 'PRIVATE',
        public: false,
        notification_sent: false,
        invitation_sent: false,
        faith_inferred: false,
        photo_attached: false,
        live_email_sent: false,
        payment_executed: false,
        catalog_published: false,
        theology_decided: false
      }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
    }
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberFamilyHouseholdCalendar(
      env.DB,
      principal,
      url.searchParams.get('family_id'),
      url.searchParams.get('household_id'),
      {page: url.searchParams.get('page'), pageSize: url.searchParams.get('page_size')}
    ));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/family/household/calendar') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = exactMemberBody(
      await readJson(request, 8 * 1024),
      ['request_id', 'family_id', 'household_id', 'title', 'starts_at', 'timezone']
    );
    const result = await createMemberFamilyHouseholdCalendarEvent(env.DB, principal, {
      requestId: body.request_id,
      familyId: body.family_id,
      householdId: body.household_id,
      title: body.title,
      startsAt: body.starts_at,
      timezone: body.timezone
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/household/members') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberFamilyHouseholdMembers(
      env.DB,
      principal,
      url.searchParams.get('family_id'),
      url.searchParams.get('household_id'),
      {page: url.searchParams.get('page'), pageSize: url.searchParams.get('page_size')}
    ));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/household/memories') {
    if (url.searchParams.has('request_id')) {
      const requestId = url.searchParams.get('request_id');
      const principal = await verifyMemberRequest(env.DB, credentials(request), env);
      if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
      const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent', 'faith_inferred']);
      for (const key of url.searchParams.keys()) {
        if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
        if (!allowed.has(key)) throw new HttpError(404, 'Not found');
      }
      if (
        url.searchParams.get('payment_executed') === 'true'
        || url.searchParams.get('live_email_sent') === 'true'
        || url.searchParams.get('faith_inferred') === 'true'
      ) {
        throw new HttpError(400, 'Payment, live email, and inferred faith stay off');
      }
      if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
      if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
      const prior = await env.DB.prepare(
        `SELECT action, result_json FROM family_archive_commands
         WHERE action='CREATE_RECORD' AND request_id=?`
      ).bind(requestId).first();
      let saved = null;
      try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
      if (
        !saved
        || typeof saved !== 'object'
        || prior.action !== 'CREATE_RECORD'
        || saved.scope_kind !== 'HOUSEHOLD'
        || saved.person_id != null
        || saved.record_type !== 'ACCOMPLISHMENT'
        || saved.object_key != null
        || saved.status !== 'ACTIVE'
        || typeof saved.title !== 'string'
        || saved.title.length < 1
        || typeof saved.note !== 'string'
        || saved.note.length < 1
      ) {
        throw new HttpError(404, 'Household memory not found');
      }
      return publicJson({
        found: true,
        record_type: 'ACCOMPLISHMENT',
        status: 'ACTIVE',
        scope_kind: 'HOUSEHOLD',
        metadata_only: true,
        privacy_visibility: 'PRIVATE',
        public: false,
        file_uploaded: false,
        live_storage: false,
        notification_sent: false,
        invitation_sent: false,
        faith_inferred: false,
        photo_attached: false,
        live_email_sent: false,
        payment_executed: false,
        catalog_published: false,
        theology_decided: false
      }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
    }
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberFamilyHouseholdMemories(
      env.DB,
      principal,
      url.searchParams.get('family_id'),
      url.searchParams.get('household_id'),
      {page: url.searchParams.get('page'), pageSize: url.searchParams.get('page_size')}
    ));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/family/household/memories') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = exactMemberBody(
      await readJson(request, 8 * 1024),
      ['request_id', 'family_id', 'household_id', 'title', 'note']
    );
    const result = await createMemberFamilyHouseholdMemory(env.DB, principal, {
      requestId: body.request_id,
      familyId: body.family_id,
      householdId: body.household_id,
      title: body.title,
      note: body.note
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/relationship') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberFamilyRelationship(env.DB, principal, url.searchParams.get('relationship_id')));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/comment') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberFamilyComment(env.DB, principal, url.searchParams.get('comment_id')));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/tree') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberFamilyTree(env.DB, principal, url.searchParams.get('family_id')));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/calendar') {
    if (url.searchParams.has('request_id')) {
      const requestId = url.searchParams.get('request_id');
      const principal = await verifyMemberRequest(env.DB, credentials(request), env);
      if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
      const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent', 'faith_inferred']);
      for (const key of url.searchParams.keys()) {
        if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
        if (!allowed.has(key)) throw new HttpError(404, 'Not found');
      }
      if (
        url.searchParams.get('payment_executed') === 'true'
        || url.searchParams.get('live_email_sent') === 'true'
        || url.searchParams.get('faith_inferred') === 'true'
      ) {
        throw new HttpError(400, 'Payment, live email, and inferred faith stay off');
      }
      if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
      if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
      const prior = await env.DB.prepare(
        `SELECT action, result_json FROM family_calendar_commands
         WHERE action='CREATE_EVENT' AND request_id=?`
      ).bind(requestId).first();
      let saved = null;
      try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
      if (
        !saved
        || typeof saved !== 'object'
        || prior.action !== 'CREATE_EVENT'
        || saved.status !== 'SCHEDULED'
        || saved.visibility !== 'FAMILY_ONLY'
        || saved.faith_inferred !== false
        || saved.scope_kind != null
        || typeof saved.title !== 'string'
        || saved.title.length < 1
      ) {
        throw new HttpError(404, 'Family event not found');
      }
      return publicJson({
        found: true,
        status: 'SCHEDULED',
        visibility: 'FAMILY_ONLY',
        faith_inferred: false,
        photo_attached: false,
        live_email_sent: false,
        payment_executed: false,
        catalog_published: false,
        theology_decided: false
      }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
    }
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberFamilyCalendar(env.DB, principal, url.searchParams.get('family_id')));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/people') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent', 'faith_inferred']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (
      url.searchParams.get('payment_executed') === 'true'
      || url.searchParams.get('live_email_sent') === 'true'
      || url.searchParams.get('faith_inferred') === 'true'
    ) {
      throw new HttpError(400, 'Payment, live email, and inferred faith stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT action, result_json FROM family_people_commands
       WHERE action='CREATE_PERSON' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    if (
      !saved
      || typeof saved !== 'object'
      || prior.action !== 'CREATE_PERSON'
      || saved.living_status !== 'UNKNOWN'
      || saved.privacy_level !== 'FAMILY_ONLY'
      || saved.faith_inferred !== false
      || saved.content_version !== 1
      || typeof saved.display_name !== 'string'
      || saved.display_name.length < 1
    ) {
      throw new HttpError(404, 'Family person not found');
    }
    return publicJson({
      found: true,
      living_status: 'UNKNOWN',
      privacy_level: 'FAMILY_ONLY',
      faith_inferred: false,
      photo_attached: false,
      live_email_sent: false,
      payment_executed: false,
      catalog_published: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/family/people') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberFamilyPerson(env.DB, principal, {
      requestId: body.request_id,
      familyId: body.family_id,
      displayName: body.display_name,
      livingStatus: body.living_status,
      privacyLevel: body.privacy_level
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/app/family/relationships') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberFamilyRelationship(env.DB, principal, {
      requestId: body.request_id,
      familyId: body.family_id,
      personAId: body.person_a_id,
      personBId: body.person_b_id,
      relationshipType: body.relationship_type
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/app/family/calendar') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberFamilyCalendarEvent(env.DB, principal, {
      requestId: body.request_id,
      familyId: body.family_id,
      title: body.title,
      startsAt: body.starts_at,
      timezone: body.timezone
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/forum') {
    if (url.searchParams.has('request_id')) {
      const requestId = url.searchParams.get('request_id');
      const principal = await verifyMemberRequest(env.DB, credentials(request), env);
      if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
      const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent', 'faith_inferred']);
      for (const key of url.searchParams.keys()) {
        if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
        if (!allowed.has(key)) throw new HttpError(404, 'Not found');
      }
      if (
        url.searchParams.get('payment_executed') === 'true'
        || url.searchParams.get('live_email_sent') === 'true'
        || url.searchParams.get('faith_inferred') === 'true'
      ) {
        throw new HttpError(400, 'Payment, live email, and inferred faith stay off');
      }
      if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
      if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
      const prior = await env.DB.prepare(
        `SELECT action, result_json FROM family_forum_commands
         WHERE action='CREATE_POST' AND request_id=?`
      ).bind(requestId).first();
      let saved = null;
      try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
      if (
        !saved
        || typeof saved !== 'object'
        || prior.action !== 'CREATE_POST'
        || saved.post_kind !== 'DISCUSSION'
        || saved.visibility !== 'FAMILY_ONLY'
        || saved.moderation_state !== 'VISIBLE'
        || saved.faith_inferred !== false
        || typeof saved.title !== 'string'
        || saved.title.length < 1
      ) {
        throw new HttpError(404, 'Family post not found');
      }
      return publicJson({
        found: true,
        post_kind: 'DISCUSSION',
        visibility: 'FAMILY_ONLY',
        moderation_state: 'VISIBLE',
        faith_inferred: false,
        photo_attached: false,
        live_email_sent: false,
        payment_executed: false,
        catalog_published: false,
        theology_decided: false
      }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
    }
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberFamilyForum(env.DB, principal, url.searchParams.get('family_id')));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/family/forum') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberFamilyPost(env.DB, principal, {
      requestId: body.request_id,
      familyId: body.family_id,
      title: body.title,
      bodyText: body.body_text,
      postKind: body.post_kind
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/comments') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent', 'faith_inferred']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (
      url.searchParams.get('payment_executed') === 'true'
      || url.searchParams.get('live_email_sent') === 'true'
      || url.searchParams.get('faith_inferred') === 'true'
    ) {
      throw new HttpError(400, 'Payment, live email, and inferred faith stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT action, result_json FROM family_forum_commands
       WHERE action='CREATE_COMMENT' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    if (
      !saved
      || typeof saved !== 'object'
      || prior.action !== 'CREATE_COMMENT'
      || saved.moderation_state !== 'VISIBLE'
      || typeof saved.body_text !== 'string'
      || saved.body_text.length < 1
    ) {
      throw new HttpError(404, 'Family comment not found');
    }
    return publicJson({
      found: true,
      moderation_state: 'VISIBLE',
      faith_inferred: false,
      photo_attached: false,
      live_email_sent: false,
      payment_executed: false,
      catalog_published: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/family/comments') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberFamilyComment(env.DB, principal, {
      requestId: body.request_id,
      familyId: body.family_id,
      postId: body.post_id,
      bodyText: body.body_text
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/app/family/rsvp') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberFamilyRsvp(env.DB, principal, {
      requestId: body.request_id,
      familyId: body.family_id,
      eventId: body.event_id,
      response: body.response
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/reunions') {
    if (url.searchParams.has('request_id')) {
      const requestId = url.searchParams.get('request_id');
      const principal = await verifyMemberRequest(env.DB, credentials(request), env);
      if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
      const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent', 'faith_inferred']);
      for (const key of url.searchParams.keys()) {
        if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
        if (!allowed.has(key)) throw new HttpError(404, 'Not found');
      }
      if (
        url.searchParams.get('payment_executed') === 'true'
        || url.searchParams.get('live_email_sent') === 'true'
        || url.searchParams.get('faith_inferred') === 'true'
      ) {
        throw new HttpError(400, 'Payment, live email, and inferred faith stay off');
      }
      if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
      if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
      const prior = await env.DB.prepare(
        `SELECT action, result_json FROM family_reunion_commands
         WHERE action='CREATE_REUNION' AND request_id=?`
      ).bind(requestId).first();
      let saved = null;
      try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
      if (
        !saved
        || typeof saved !== 'object'
        || prior.action !== 'CREATE_REUNION'
        || saved.status !== 'PLANNING'
        || typeof saved.title !== 'string'
        || saved.title.length < 1
      ) {
        throw new HttpError(404, 'Family reunion not found');
      }
      return publicJson({
        found: true,
        status: 'PLANNING',
        faith_inferred: false,
        photo_attached: false,
        live_email_sent: false,
        payment_executed: false,
        catalog_published: false,
        theology_decided: false
      }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
    }
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberFamilyReunions(env.DB, principal, url.searchParams.get('family_id')));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/reunion') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberFamilyReunion(env.DB, principal, url.searchParams.get('reunion_id')));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/family/reunions') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberFamilyReunion(env.DB, principal, {
      requestId: body.request_id,
      familyId: body.family_id,
      title: body.title
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/reunions/location') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberFamilyReunionProposal(env.DB, principal, url.searchParams.get('proposal_id')));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/reunions/locations') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent', 'faith_inferred']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (
      url.searchParams.get('payment_executed') === 'true'
      || url.searchParams.get('live_email_sent') === 'true'
      || url.searchParams.get('faith_inferred') === 'true'
    ) {
      throw new HttpError(400, 'Payment, live email, and inferred faith stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT action, result_json FROM family_reunion_commands
       WHERE action='PROPOSE_LOCATION' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    if (
      !saved
      || typeof saved !== 'object'
      || prior.action !== 'PROPOSE_LOCATION'
      || saved.status !== 'OPEN'
      || typeof saved.location_label !== 'string'
      || saved.location_label.length < 1
    ) {
      throw new HttpError(404, 'Family reunion location not found');
    }
    return publicJson({
      found: true,
      status: 'OPEN',
      faith_inferred: false,
      photo_attached: false,
      live_email_sent: false,
      payment_executed: false,
      catalog_published: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/family/reunions/locations') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await proposeMemberFamilyReunionLocation(env.DB, principal, {
      requestId: body.request_id,
      reunionId: body.reunion_id,
      locationLabel: body.location_label
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/reunions/vote') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberFamilyReunionVote(env.DB, principal, url.searchParams.get('vote_id')));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/reunions/votes') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent', 'faith_inferred']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (
      url.searchParams.get('payment_executed') === 'true'
      || url.searchParams.get('live_email_sent') === 'true'
      || url.searchParams.get('faith_inferred') === 'true'
    ) {
      throw new HttpError(400, 'Payment, live email, and inferred faith stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT action, result_json FROM family_reunion_commands
       WHERE action='VOTE' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    if (
      !saved
      || typeof saved !== 'object'
      || prior.action !== 'VOTE'
      || saved.vote_value !== 'FOR'
      || typeof saved.voter_subject !== 'string'
      || saved.voter_subject.length < 8
    ) {
      throw new HttpError(404, 'Family reunion vote not found');
    }
    return publicJson({
      found: true,
      vote_value: 'FOR',
      faith_inferred: false,
      photo_attached: false,
      live_email_sent: false,
      payment_executed: false,
      catalog_published: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/family/reunions/votes') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await voteMemberFamilyReunionLocation(env.DB, principal, {
      requestId: body.request_id,
      proposalId: body.proposal_id,
      voteValue: body.vote_value
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/reunions/rsvp') {
    if (url.searchParams.has('request_id')) {
      const requestId = url.searchParams.get('request_id');
      const principal = await verifyMemberRequest(env.DB, credentials(request), env);
      if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
      const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent', 'faith_inferred']);
      for (const key of url.searchParams.keys()) {
        if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
        if (!allowed.has(key)) throw new HttpError(404, 'Not found');
      }
      if (
        url.searchParams.get('payment_executed') === 'true'
        || url.searchParams.get('live_email_sent') === 'true'
        || url.searchParams.get('faith_inferred') === 'true'
      ) {
        throw new HttpError(400, 'Payment, live email, and inferred faith stay off');
      }
      if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
      if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
      const prior = await env.DB.prepare(
        `SELECT action, result_json FROM family_reunion_commands
         WHERE action='RSVP' AND request_id=?`
      ).bind(requestId).first();
      let saved = null;
      try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
      if (
        !saved
        || typeof saved !== 'object'
        || prior.action !== 'RSVP'
        || saved.response !== 'YES'
        || saved.guest_count !== 1
        || typeof saved.account_subject !== 'string'
        || saved.account_subject.length < 8
      ) {
        throw new HttpError(404, 'Family reunion RSVP not found');
      }
      return publicJson({
        found: true,
        response: 'YES',
        guest_count: 1,
        faith_inferred: false,
        photo_attached: false,
        live_email_sent: false,
        payment_executed: false,
        catalog_published: false,
        theology_decided: false
      }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
    }
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberFamilyReunionRsvp(env.DB, principal, url.searchParams.get('rsvp_id')));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/family/reunions/rsvp') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await rsvpMemberFamilyReunion(env.DB, principal, {
      requestId: body.request_id,
      reunionId: body.reunion_id,
      response: body.response,
      guestCount: body.guest_count
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/reunions/expenses/ledger') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const allowed = new Set([
      'reunion_id', 'storefront_key', 'storefront',
      'live_email_sent', 'payment_executed', 'live_payment_executed'
    ]);
    for (const key of url.searchParams.keys()) {
      if (!allowed.has(key) || url.searchParams.getAll(key).length !== 1) throw new HttpError(404, 'Not found');
    }
    if (url.searchParams.get('live_email_sent') === 'true') throw new HttpError(400, 'Live email stays off');
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_payment_executed') === 'true') {
      throw new HttpError(400, 'Payment stays off');
    }
    const storefrontKey = url.searchParams.get('storefront_key') || url.searchParams.get('storefront');
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish family records are not available');
    }
    const reunionId = url.searchParams.get('reunion_id');
    if (!reunionId) throw new HttpError(400, 'Reunion is invalid');
    const listed = await listFamilyReunionExpenses(env.DB, reunionId, {
      subject: principal.subject,
      ownerSubject: principal.roles?.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      reunion_id: reunionId,
      state: listed.items.length ? 'ready' : 'empty',
      cents_hidden: true,
      charged: false,
      live_payment: false,
      payment_moved: false,
      faith_inferred: false,
      items: listed.items.map((item) => ({
        expense_id: item.expense_id,
        label: item.label,
        status: item.status
      }))
    }, 200);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/reunions/expenses') {
    if (url.searchParams.has('request_id')) {
      const requestId = url.searchParams.get('request_id');
      const principal = await verifyMemberRequest(env.DB, credentials(request), env);
      if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
      const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent', 'faith_inferred']);
      for (const key of url.searchParams.keys()) {
        if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
        if (!allowed.has(key)) throw new HttpError(404, 'Not found');
      }
      if (
        url.searchParams.get('payment_executed') === 'true'
        || url.searchParams.get('live_email_sent') === 'true'
        || url.searchParams.get('faith_inferred') === 'true'
      ) {
        throw new HttpError(400, 'Payment, live email, and inferred faith stay off');
      }
      if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
      if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
      const prior = await env.DB.prepare(
        `SELECT action, result_json FROM family_reunion_expense_commands
         WHERE action='RECORD_EXPENSE' AND request_id=?`
      ).bind(requestId).first();
      let saved = null;
      try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
      if (
        !saved
        || typeof saved !== 'object'
        || prior.action !== 'RECORD_EXPENSE'
        || saved.status !== 'RECORDED'
        || !Number.isSafeInteger(saved.amount_cents)
        || saved.amount_cents < 1
        || typeof saved.currency_code !== 'string'
        || !/^[A-Z]{3}$/.test(saved.currency_code)
        || typeof saved.label !== 'string'
        || saved.label.length < 1
      ) {
        throw new HttpError(404, 'Family reunion expense not found');
      }
      return publicJson({
        found: true,
        status: 'RECORDED',
        amount_cents: saved.amount_cents,
        currency_code: saved.currency_code,
        charged: false,
        faith_inferred: false,
        photo_attached: false,
        live_email_sent: false,
        payment_executed: false,
        payment_moved: false,
        catalog_published: false,
        theology_decided: false
      }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
    }
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberFamilyReunionExpenses(env.DB, principal, url.searchParams.get('reunion_id')));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/reunions/expense') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberFamilyReunionExpense(env.DB, principal, url.searchParams.get('expense_id')));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/family/reunions/expenses') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await recordMemberFamilyReunionExpense(env.DB, principal, {
      requestId: body.request_id,
      reunionId: body.reunion_id,
      label: body.label,
      amountCents: body.amount_cents,
      currencyCode: body.currency_code
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/reunions/expenses/distribute') {
    const requestId = url.searchParams.get('request_id');
    if (!requestId) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent', 'faith_inferred']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (
      url.searchParams.get('payment_executed') === 'true'
      || url.searchParams.get('live_email_sent') === 'true'
      || url.searchParams.get('faith_inferred') === 'true'
    ) {
      throw new HttpError(400, 'Payment, live email, and inferred faith stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT action, result_json FROM family_reunion_expense_commands
       WHERE action='DISTRIBUTE_EXPENSE' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    if (
      !saved
      || typeof saved !== 'object'
      || prior.action !== 'DISTRIBUTE_EXPENSE'
      || saved.status !== 'DISTRIBUTED'
      || !Number.isSafeInteger(saved.amount_cents)
      || saved.amount_cents < 1
      || typeof saved.currency_code !== 'string'
      || !/^[A-Z]{3}$/.test(saved.currency_code)
      || !Array.isArray(saved.shares)
      || saved.shares.length < 1
    ) {
      throw new HttpError(404, 'Family reunion expense distribution not found');
    }
    return publicJson({
      found: true,
      status: 'DISTRIBUTED',
      share_count: saved.shares.length,
      amount_cents: saved.amount_cents,
      currency_code: saved.currency_code,
      charged: false,
      faith_inferred: false,
      photo_attached: false,
      live_email_sent: false,
      payment_executed: false,
      payment_moved: false,
      catalog_published: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/family/reunions/expenses/distribute') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await distributeMemberFamilyReunionExpense(env.DB, principal, {
      requestId: body.request_id,
      expenseId: body.expense_id
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/proposals') {
    if (url.searchParams.has('request_id')) {
      const requestId = url.searchParams.get('request_id');
      const principal = await verifyMemberRequest(env.DB, credentials(request), env);
      if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
      const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent', 'faith_inferred']);
      for (const key of url.searchParams.keys()) {
        if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
        if (!allowed.has(key)) throw new HttpError(404, 'Not found');
      }
      if (
        url.searchParams.get('payment_executed') === 'true'
        || url.searchParams.get('live_email_sent') === 'true'
        || url.searchParams.get('faith_inferred') === 'true'
      ) {
        throw new HttpError(400, 'Payment, live email, and inferred faith stay off');
      }
      if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
      if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
      const prior = await env.DB.prepare(
        `SELECT action, result_json FROM family_governance_commands
         WHERE action='SUBMIT_PROPOSAL' AND request_id=?`
      ).bind(requestId).first();
      let saved = null;
      try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
      if (
        !saved
        || typeof saved !== 'object'
        || prior.action !== 'SUBMIT_PROPOSAL'
        || saved.status !== 'OPEN'
        || typeof saved.title !== 'string'
        || saved.title.length < 1
      ) {
        throw new HttpError(404, 'Family proposal not found');
      }
      return publicJson({
        found: true,
        status: 'OPEN',
        faith_inferred: false,
        photo_attached: false,
        live_email_sent: false,
        payment_executed: false,
        catalog_published: false,
        theology_decided: false
      }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
    }
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberFamilyProposals(env.DB, principal, url.searchParams.get('family_id')));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/proposal') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberFamilyProposal(env.DB, principal, url.searchParams.get('proposal_id')));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/family/proposals') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await submitMemberFamilyProposal(env.DB, principal, {
      requestId: body.request_id,
      familyId: body.family_id,
      title: body.title,
      bodySummary: body.body_summary
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/archive/by-type') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (url.searchParams.has('object_key') || url.searchParams.has('photo') || url.searchParams.has('file')) {
      throw new HttpError(400, 'Photos and files stay off');
    }
    const allowed = new Set([
      'family_id', 'record_type', 'storefront_key', 'storefront',
      'live_email_sent', 'payment_executed', 'live_payment_executed'
    ]);
    for (const key of url.searchParams.keys()) {
      if (!allowed.has(key) || url.searchParams.getAll(key).length !== 1) throw new HttpError(404, 'Not found');
    }
    if (url.searchParams.get('live_email_sent') === 'true') throw new HttpError(400, 'Live email stays off');
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_payment_executed') === 'true') {
      throw new HttpError(400, 'Payment stays off');
    }
    const storefrontKey = url.searchParams.get('storefront_key') || url.searchParams.get('storefront');
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish family records are not available');
    }
    const familyId = url.searchParams.get('family_id');
    const recordType = url.searchParams.get('record_type');
    if (!familyId) throw new HttpError(400, 'Family is invalid');
    if (!recordType) throw new HttpError(400, 'Record type is invalid');
    if (recordType === 'PHOTO' || recordType === 'VIDEO') throw new HttpError(400, 'Photos and files stay off');
    if (!['BIRTH', 'MARRIAGE', 'DEATH', 'DIPLOMA', 'CERTIFICATE', 'ACCOMPLISHMENT'].includes(recordType)) {
      throw new HttpError(400, 'Record type is invalid');
    }
    const listed = await listFamilyArchiveRecords(env.DB, familyId, {
      subject: principal.subject,
      ownerSubject: principal.roles?.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    }, {recordType});
    return publicJson({
      family_id: listed.family_id,
      record_type: recordType,
      state: listed.items.length ? 'ready' : 'empty',
      file_uploaded: false,
      live_storage: false,
      faith_inferred: false,
      items: listed.items.map((item) => ({
        record_id: item.record_id,
        person_id: item.person_id,
        record_type: item.record_type,
        title: item.title,
        note: item.note,
        status: item.status,
        self: item.uploaded_by_subject === principal.subject
      }))
    }, 200);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/archive') {
    if (url.searchParams.has('request_id')) {
      const requestId = url.searchParams.get('request_id');
      const principal = await verifyMemberRequest(env.DB, credentials(request), env);
      if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
      const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent', 'faith_inferred']);
      for (const key of url.searchParams.keys()) {
        if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
        if (!allowed.has(key)) throw new HttpError(404, 'Not found');
      }
      if (
        url.searchParams.get('payment_executed') === 'true'
        || url.searchParams.get('live_email_sent') === 'true'
        || url.searchParams.get('faith_inferred') === 'true'
      ) {
        throw new HttpError(400, 'Payment, live email, and inferred faith stay off');
      }
      if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
      if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
      const prior = await env.DB.prepare(
        `SELECT action, result_json FROM family_archive_commands
         WHERE action='CREATE_RECORD' AND request_id=?`
      ).bind(requestId).first();
      let saved = null;
      try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
      const recordTypes = new Set(['BIRTH', 'MARRIAGE', 'DEATH', 'DIPLOMA', 'CERTIFICATE', 'ACCOMPLISHMENT', 'OTHER']);
      if (
        !saved
        || typeof saved !== 'object'
        || prior.action !== 'CREATE_RECORD'
        || saved.scope_kind != null
        || saved.status !== 'ACTIVE'
        || !recordTypes.has(saved.record_type)
        || saved.object_key != null
        || typeof saved.title !== 'string'
        || saved.title.length < 1
      ) {
        throw new HttpError(404, 'Family archive record not found');
      }
      return publicJson({
        found: true,
        record_type: saved.record_type,
        status: 'ACTIVE',
        file_uploaded: false,
        live_storage: false,
        faith_inferred: false,
        photo_attached: false,
        live_email_sent: false,
        payment_executed: false,
        catalog_published: false,
        theology_decided: false
      }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
    }
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberFamilyArchiveRecords(env.DB, principal, url.searchParams.get('family_id')));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/archive/record') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberFamilyArchiveRecord(env.DB, principal, url.searchParams.get('record_id')));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/family/archive') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberFamilyArchiveRecord(env.DB, principal, {
      requestId: body.request_id,
      familyId: body.family_id,
      personId: body.person_id,
      recordType: body.record_type,
      title: body.title,
      note: body.note
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/media') {
    if (url.searchParams.has('request_id')) {
      const requestId = url.searchParams.get('request_id');
      const principal = await verifyMemberRequest(env.DB, credentials(request), env);
      if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
      const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent', 'faith_inferred']);
      for (const key of url.searchParams.keys()) {
        if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
        if (!allowed.has(key)) throw new HttpError(404, 'Not found');
      }
      if (
        url.searchParams.get('payment_executed') === 'true'
        || url.searchParams.get('live_email_sent') === 'true'
        || url.searchParams.get('faith_inferred') === 'true'
      ) {
        throw new HttpError(400, 'Payment, live email, and inferred faith stay off');
      }
      if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
      if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
      const prior = await env.DB.prepare(
        `SELECT action, result_json FROM family_media_commands
         WHERE action='CREATE_MEDIA' AND request_id=?`
      ).bind(requestId).first();
      let saved = null;
      try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
      const kinds = new Set(['PHOTO', 'VIDEO', 'YOUTUBE_UNLISTED', 'YOUTUBE_PRIVATE']);
      const youtube = saved?.media_kind === 'YOUTUBE_UNLISTED' || saved?.media_kind === 'YOUTUBE_PRIVATE';
      const listingOk = youtube
        ? saved?.listing_status === (saved.media_kind === 'YOUTUBE_UNLISTED' ? 'UNLISTED' : 'PRIVATE')
          && typeof saved.youtube_video_id === 'string'
          && /^[A-Za-z0-9_-]{11}$/.test(saved.youtube_video_id)
          && saved.embed_src === `https://www.youtube-nocookie.com/embed/${saved.youtube_video_id}`
        : saved?.listing_status === 'NONE' && saved?.youtube_video_id == null && saved?.embed_src == null;
      if (
        !saved
        || typeof saved !== 'object'
        || prior.action !== 'CREATE_MEDIA'
        || saved.status !== 'ACTIVE'
        || !kinds.has(saved.media_kind)
        || saved.listing_status === 'PUBLIC'
        || !listingOk
        || saved.object_key != null
        || saved.file_bytes_stored !== false
        || saved.live_storage !== false
        || typeof saved.title !== 'string'
        || saved.title.length < 1
      ) {
        throw new HttpError(404, 'Family media not found');
      }
      return publicJson({
        found: true,
        media_kind: saved.media_kind,
        listing_status: saved.listing_status,
        status: 'ACTIVE',
        file_uploaded: false,
        live_storage: false,
        faith_inferred: false,
        photo_attached: false,
        live_email_sent: false,
        payment_executed: false,
        catalog_published: false,
        theology_decided: false
      }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
    }
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberFamilyMedia(env.DB, principal, url.searchParams.get('family_id')));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/media/item') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberFamilyMedia(env.DB, principal, url.searchParams.get('media_id')));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/family/media') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberFamilyMedia(env.DB, principal, {
      requestId: body.request_id,
      familyId: body.family_id,
      personId: body.person_id,
      mediaKind: body.media_kind,
      title: body.title,
      note: body.note,
      youtubeVideoId: body.youtube_video_id || body.youtube_url,
      listingStatus: body.listing_status,
      storefrontKey: body.storefront_key || body.storefront,
      file: body.file,
      bytes: body.bytes,
      liveStorage: body.live_storage
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/occasions') {
    if (url.searchParams.has('request_id')) {
      const requestId = url.searchParams.get('request_id');
      const principal = await verifyMemberRequest(env.DB, credentials(request), env);
      if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
      const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent', 'faith_inferred']);
      for (const key of url.searchParams.keys()) {
        if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
        if (!allowed.has(key)) throw new HttpError(404, 'Not found');
      }
      if (
        url.searchParams.get('payment_executed') === 'true'
        || url.searchParams.get('live_email_sent') === 'true'
        || url.searchParams.get('faith_inferred') === 'true'
      ) {
        throw new HttpError(400, 'Payment, live email, and inferred faith stay off');
      }
      if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
      if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
      const prior = await env.DB.prepare(
        `SELECT action, result_json FROM family_occasion_notice_commands
         WHERE action='ENQUEUE_NOTICE' AND request_id=?`
      ).bind(requestId).first();
      let saved = null;
      try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
      if (
        !saved
        || typeof saved !== 'object'
        || prior.action !== 'ENQUEUE_NOTICE'
        || saved.status !== 'QUEUED'
        || saved.channel !== 'IN_APP'
        || !['BIRTHDAY', 'ANNIVERSARY'].includes(saved.occasion_kind)
        || typeof saved.occurs_on !== 'string'
        || !/^\d{4}-\d{2}-\d{2}$/.test(saved.occurs_on)
        || saved.live_email_sent !== false
        || saved.live_push_sent !== false
      ) {
        throw new HttpError(404, 'Family occasion notice not found');
      }
      return publicJson({
        found: true,
        occasion_kind: saved.occasion_kind,
        occurs_on: saved.occurs_on,
        channel: 'IN_APP',
        status: 'QUEUED',
        live_email_sent: false,
        live_push_sent: false,
        faith_inferred: false,
        photo_attached: false,
        payment_executed: false,
        catalog_published: false,
        theology_decided: false
      }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
    }
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberFamilyOccasionNotices(env.DB, principal, url.searchParams.get('family_id')));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/occasions/item') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberFamilyOccasionNotice(env.DB, principal, url.searchParams.get('notice_id')));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/family/occasions') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await enqueueMemberFamilyOccasionNotice(env.DB, principal, {
      requestId: body.request_id,
      familyId: body.family_id,
      personId: body.person_id,
      occasionKind: body.occasion_kind,
      occursOn: body.occurs_on,
      channel: body.channel,
      liveEmailSent: body.live_email_sent,
      livePushSent: body.live_push_sent,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/memorials') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberFamilyMemorials(env.DB, principal, url.searchParams.get('family_id')));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/memorial') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberFamilyMemorial(env.DB, principal, url.searchParams.get('person_id')));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/timelines') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberFamilyTimelines(env.DB, principal, url.searchParams.get('family_id')));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/timeline') {
    if (url.searchParams.has('request_id')) {
      const requestId = url.searchParams.get('request_id');
      const principal = await verifyMemberRequest(env.DB, credentials(request), env);
      if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
      const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent', 'faith_inferred']);
      for (const key of url.searchParams.keys()) {
        if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
        if (!allowed.has(key)) throw new HttpError(404, 'Not found');
      }
      if (
        url.searchParams.get('payment_executed') === 'true'
        || url.searchParams.get('live_email_sent') === 'true'
        || url.searchParams.get('faith_inferred') === 'true'
      ) {
        throw new HttpError(400, 'Payment, live email, and inferred faith stay off');
      }
      if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
      if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
      const prior = await env.DB.prepare(
        `SELECT action, result_json FROM family_archive_commands
         WHERE action='CREATE_RECORD' AND request_id=?`
      ).bind(requestId).first();
      let saved = null;
      try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
      const recordTypes = new Set(['BIRTH', 'MARRIAGE', 'DEATH', 'DIPLOMA', 'CERTIFICATE', 'ACCOMPLISHMENT', 'OTHER']);
      if (
        !saved
        || typeof saved !== 'object'
        || prior.action !== 'CREATE_RECORD'
        || saved.scope_kind != null
        || saved.status !== 'ACTIVE'
        || !recordTypes.has(saved.record_type)
        || typeof saved.person_id !== 'string'
        || !/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(saved.person_id)
        || saved.object_key != null
        || typeof saved.title !== 'string'
        || saved.title.length < 1
      ) {
        throw new HttpError(404, 'Family timeline event not found');
      }
      return publicJson({
        found: true,
        record_type: saved.record_type,
        status: 'ACTIVE',
        file_uploaded: false,
        live_storage: false,
        faith_inferred: false,
        photo_attached: false,
        live_email_sent: false,
        payment_executed: false,
        catalog_published: false,
        theology_decided: false
      }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
    }
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberFamilyTimeline(env.DB, principal, url.searchParams.get('person_id')));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/family/timeline') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberFamilyTimelineEvent(env.DB, principal, {
      requestId: body.request_id,
      familyId: body.family_id,
      personId: body.person_id,
      recordType: body.record_type,
      title: body.title,
      note: body.note
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/ballots') {
    if (url.searchParams.has('request_id')) {
      const requestId = url.searchParams.get('request_id');
      const principal = await verifyMemberRequest(env.DB, credentials(request), env);
      if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
      const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent', 'faith_inferred']);
      for (const key of url.searchParams.keys()) {
        if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
        if (!allowed.has(key)) throw new HttpError(404, 'Not found');
      }
      if (
        url.searchParams.get('payment_executed') === 'true'
        || url.searchParams.get('live_email_sent') === 'true'
        || url.searchParams.get('faith_inferred') === 'true'
      ) {
        throw new HttpError(400, 'Payment, live email, and inferred faith stay off');
      }
      if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
      if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
      const prior = await env.DB.prepare(
        `SELECT action, result_json FROM family_governance_commands
         WHERE action='OPEN_BALLOT' AND request_id=?`
      ).bind(requestId).first();
      let saved = null;
      try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
      const opensAt = Number(saved?.opens_at);
      const closesAt = Number(saved?.closes_at);
      const sixMonth = Number.isFinite(opensAt)
        && Number.isFinite(closesAt)
        && (closesAt - opensAt) >= (15552000 - 86400)
        && (closesAt - opensAt) <= (15552000 + 86400);
      if (
        !saved
        || typeof saved !== 'object'
        || prior.action !== 'OPEN_BALLOT'
        || saved.status !== 'OPEN'
        || typeof saved.title !== 'string'
        || saved.title.length < 1
        || !Array.isArray(saved.proposal_ids)
        || saved.proposal_ids.length < 1
        || !sixMonth
      ) {
        throw new HttpError(404, 'Family ballot not found');
      }
      return publicJson({
        found: true,
        status: 'OPEN',
        six_month: true,
        faith_inferred: false,
        photo_attached: false,
        live_email_sent: false,
        payment_executed: false,
        catalog_published: false,
        theology_decided: false
      }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
    }
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberFamilyBallots(env.DB, principal, url.searchParams.get('family_id')));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/ballot') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberFamilyBallot(env.DB, principal, url.searchParams.get('ballot_id')));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/family/ballots') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await openMemberFamilyBallot(env.DB, principal, {
      requestId: body.request_id,
      familyId: body.family_id,
      title: body.title,
      proposalIds: body.proposal_ids
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/ballots/vote') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberFamilyBallotVote(env.DB, principal, url.searchParams.get('vote_id')));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/family/ballots/votes') {
    const requestId = url.searchParams.get('request_id');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    if (!requestId) throw new HttpError(404, 'Not found');
    const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent', 'faith_inferred']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    if (
      url.searchParams.get('payment_executed') === 'true'
      || url.searchParams.get('live_email_sent') === 'true'
      || url.searchParams.get('faith_inferred') === 'true'
    ) {
      throw new HttpError(400, 'Payment, live email, and inferred faith stay off');
    }
    if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
    const prior = await env.DB.prepare(
      `SELECT action, result_json FROM family_governance_commands
       WHERE action='CAST_VOTE' AND request_id=?`
    ).bind(requestId).first();
    let saved = null;
    try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
    if (
      !saved
      || typeof saved !== 'object'
      || prior.action !== 'CAST_VOTE'
      || !['FOR', 'AGAINST', 'ABSTAIN'].includes(saved.vote_value)
    ) {
      throw new HttpError(404, 'Family ballot vote not found');
    }
    return publicJson({
      found: true,
      vote_value: saved.vote_value,
      faith_inferred: false,
      photo_attached: false,
      live_email_sent: false,
      payment_executed: false,
      catalog_published: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/family/ballots/votes') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await voteMemberFamilyBallot(env.DB, principal, {
      requestId: body.request_id,
      ballotId: body.ballot_id,
      proposalId: body.proposal_id,
      voteValue: body.vote_value
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/cart/switch') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberCartSwitchPolicy(env.DB, principal), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/cart/switch/checks') {
    const requestId = url.searchParams.get('request_id');
    if (requestId) {
      const principal = await verifyMemberRequest(env.DB, credentials(request), env);
      if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
      const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent']);
      for (const key of url.searchParams.keys()) {
        if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
        if (!allowed.has(key)) throw new HttpError(404, 'Not found');
      }
      if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
        throw new HttpError(400, 'Payment and live email stay off');
      }
      if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
      if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
      const prior = await env.DB.prepare(
        `SELECT result_json FROM commerce_checkout_context_commands
         WHERE action='ASSERT_CART_SWITCH' AND request_id=?`
      ).bind(requestId).first();
      let saved = null;
      try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
      if (!saved || typeof saved !== 'object') throw new HttpError(404, 'Switch check not found');
      const storefront = (value) => value === 'CATHOLIC_CHRISTIAN' || value === 'HEBREW_JEWISH' ? value : 'unavailable';
      return publicJson({
        found: true,
        from_storefront_key: storefront(saved.from_storefront_key),
        to_storefront_key: storefront(saved.to_storefront_key),
        other_cart_preserved: saved.other_cart_preserved === true,
        merge_performed: false,
        discard_performed: false,
        hebrew_inventory: false,
        goods_invented: false,
        payment_executed: false,
        live_email_sent: false,
        catalog_published: false,
        faith_inferred: false,
        theology_decided: false
      }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
    }
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberCartSwitchChecks(env.DB, principal), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/cart/switch/checks') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    const result = await recordMemberCartSwitchCheck(env.DB, principal, {
      requestId: body.request_id,
      fromStorefrontKey: body.from_storefront_key,
      toStorefrontKey: body.to_storefront_key,
      mergeRequested: body.merge_requested,
      discardOtherCart: body.discard_other_cart,
      paymentExecuted: body.payment_executed
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/cart/controls') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberCartControls(env.DB, principal), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/cart/controls/item') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberCartControl(
      env.DB,
      principal,
      url.searchParams.get('control_id')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/cart/controls') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await seedMemberCatholicSharedSku(env.DB, principal, {
      requestId: body.request_id,
      skuCode: body.sku_code,
      onHandUnits: body.on_hand_units,
      livePaymentExecuted: body.live_payment_executed,
      liveRefundExecuted: body.live_refund_executed,
      liveEmailSent: body.live_email_sent,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/cart/controls/reserve') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await reserveMemberCatholicSharedStock(env.DB, principal, {
      requestId: body.request_id,
      skuId: body.sku_id,
      quantity: body.quantity,
      livePaymentExecuted: body.live_payment_executed,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/cart/controls/quote') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await quoteMemberCatholicConfiguration(env.DB, principal, {
      requestId: body.request_id,
      skuId: body.sku_id,
      configurationLabel: body.configuration_label,
      merchandiseCents: body.merchandise_cents,
      livePaymentExecuted: body.live_payment_executed,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/cart/controls/event') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await recordMemberCartControlEvent(env.DB, principal, {
      requestId: body.request_id,
      reservationId: body.reservation_id,
      kind: body.kind,
      providerEventKey: body.provider_event_key,
      livePaymentExecuted: body.live_payment_executed,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/cart/controls/recovery') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await recordMemberCartControlRecovery(env.DB, principal, {
      requestId: body.request_id,
      reservationId: body.reservation_id,
      kind: body.kind,
      providerEventKey: body.provider_event_key,
      livePaymentExecuted: body.live_payment_executed,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/cart/controls/reconcile') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await runMemberStorefrontReconciliation(env.DB, principal, {
      requestId: body.request_id,
      storefrontKey: body.storefront_key || body.storefront,
      livePaymentExecuted: body.live_payment_executed,
      liveRefundExecuted: body.live_refund_executed
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/cart/retention') {
    const requestId = url.searchParams.get('request_id');
    if (requestId) {
      const principal = await verifyMemberRequest(env.DB, credentials(request), env);
      if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
      const allowed = new Set(['request_id', 'payment_executed', 'live_email_sent']);
      for (const key of url.searchParams.keys()) {
        if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
        if (!allowed.has(key)) throw new HttpError(404, 'Not found');
      }
      if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
        throw new HttpError(400, 'Payment and live email stay off');
      }
      if (url.searchParams.getAll('request_id').length !== 1) throw new HttpError(404, 'Not found');
      if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) throw new HttpError(404, 'Not found');
      const prior = await env.DB.prepare(
        `SELECT result_json FROM commerce_cart_retention_commands
         WHERE action='EXPIRE_ABANDONED' AND request_id=?`
      ).bind(requestId).first();
      let saved = null;
      try { saved = prior?.result_json ? JSON.parse(prior.result_json) : null; } catch { saved = null; }
      if (!saved || typeof saved !== 'object') throw new HttpError(404, 'Retention mark not found');
      return publicJson({
        found: true,
        storefront_key: saved.storefront_key === 'CATHOLIC_CHRISTIAN' ? 'CATHOLIC_CHRISTIAN' : 'unavailable',
        expired_count: Number.isSafeInteger(saved.expired_count) ? saved.expired_count : 0,
        other_storefront_touched: false,
        rows_deleted: false,
        carts_merged: false,
        payment_executed: false,
        live_email_sent: false,
        catalog_published: false,
        faith_inferred: false,
        theology_decided: false
      }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
    }
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberCartRetention(env.DB, principal, {
      storefrontKey: url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    }), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/cart/retention/run') {
    const keys = [...url.searchParams.keys()];
    if (keys.length !== 1 || keys[0] !== 'run_id' || url.searchParams.getAll('run_id').length !== 1) {
      throw new HttpError(404, 'Not found');
    }
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberCartRetention(
      env.DB,
      principal,
      url.searchParams.get('run_id')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/cart/retention') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    const result = await expireMemberCartRetention(env.DB, principal, {
      requestId: body.request_id,
      asOf: body.as_of,
      paymentExecuted: body.payment_executed,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/privacy/preferences') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberPrivacyPreferences(env.DB, principal), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/privacy/accessibility') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(getMemberPrivacyAccessibility(principal), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/privacy/preferences') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await setMemberPrivacyPreferences(env.DB, principal, {
      requestId: body.request_id,
      marketingOptIn: body.marketing_opt_in,
      directoryOptIn: body.directory_opt_in,
      reducedMotionPref: body.reduced_motion_pref,
      lastStorefrontPreference: body.last_storefront_preference,
      skipSelector: body.skip_selector,
      religion: body.religion,
      faith: body.faith,
      denomination: body.denomination,
      religiousAffiliation: body.religious_affiliation,
      religious_affiliation: body.religious_affiliation,
      liveEmailSent: body.live_email_sent,
      photo: body.photo,
      image: body.image,
      file: body.file,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/privacy/preferences/revoke') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await revokeMemberPrivacyPreferences(env.DB, principal, {
      requestId: body.request_id,
      liveEmailSent: body.live_email_sent,
      skipSelector: body.skip_selector,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/ops-health/status') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberOpsHealthStatus(env.DB, principal), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/ops-health/calibration') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    let enabled = false;
    try {
      enabled = calibrationMode(env) === true;
    } catch {
      throw new HttpError(400, 'Calibration mode is invalid');
    }
    return publicJson({
      calibration_mode: enabled,
      publication_blocked_by_calibration: enabled,
      checkout_blocked_by_calibration: enabled,
      catalog_published: false,
      payment_executed: false,
      live_email_sent: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/ops-health/snapshots') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await recordMemberOpsHealthSnapshot(env.DB, principal, {
      requestId: body.request_id,
      status: body.status,
      summary: body.summary,
      liveDeployExecuted: body.live_deploy_executed,
      liveEmailSent: body.live_email_sent,
      livePaymentExecuted: body.live_payment_executed,
      catholicOnlyRoot: body.catholic_only_root,
      religiousProfiling: body.religious_profiling,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/ops-health/alerts') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberOpsHealthAlerts(env.DB, principal), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/ops-health/alert') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberOpsHealthAlert(
      env.DB,
      principal,
      url.searchParams.get('alert_id')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/ops-health/alerts') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await recordMemberOpsHealthAlert(env.DB, principal, {
      requestId: body.request_id,
      kind: body.kind,
      summary: body.summary,
      liveEmailSent: body.live_email_sent,
      liveDeployExecuted: body.live_deploy_executed,
      religiousProfiling: body.religious_profiling,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/ops-health/rollback-smoke') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberRollbackSmoke(env.DB, principal), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/ops-health/rollback-smoke') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await recordMemberRollbackSmoke(env.DB, principal, {
      requestId: body.request_id,
      summary: body.summary,
      catholicOnlyRoot: body.catholic_only_root,
      liveDeployExecuted: body.live_deploy_executed,
      liveEmailSent: body.live_email_sent,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/workspace') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberArtisanWorkspace(env.DB, principal));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/assignments') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberArtisanAssignments(env.DB, principal));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/assignments') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Assignment offer body must be a JSON object');
    const allowed = new Set([
      'request_id', 'participant_id', 'title', 'summary', 'storefront_key', 'storefront',
      'live_email_sent', 'live_payment_executed'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Assignment offer field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish artisan goods are not available');
    }
    if (body.live_email_sent === true || body.live_payment_executed === true) {
      throw new HttpError(400, 'Live email and payment stay off');
    }
    const result = await createArtisanAssignment(env.DB, {
      requestId: body.request_id,
      participantId: body.participant_id,
      title: body.title,
      summary: body.summary
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      assignment_id: result.assignment_id,
      title: result.title,
      status: result.status,
      support_needed: false,
      live_email_sent: false,
      live_payment_executed: false,
      payment_executed: false,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/times') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberArtisanTimeEntries(env.DB, principal));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/times') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberArtisanTimeEntry(env.DB, principal, {
      requestId: body.request_id,
      assignmentId: body.assignment_id,
      startedAt: body.started_at,
      endedAt: body.ended_at,
      breakSeconds: body.break_seconds,
      note: body.note
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/assignments/respond') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await respondMemberArtisanAssignment(env.DB, principal, {
      requestId: body.request_id,
      assignmentId: body.assignment_id,
      action: body.action
    });
    return publicJson(result, result.idempotent ? 200 : 200);
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/assignments/owner-decision') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Assignment decision body must be a JSON object');
    const allowed = new Set([
      'request_id', 'assignment_id', 'action', 'storefront_key', 'storefront',
      'live_email_sent', 'live_payment_executed', 'payment_executed', 'live_payroll_executed'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Assignment decision field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish artisan goods are not available');
    }
    if (body.live_payment_executed === true || body.payment_executed === true || body.live_payroll_executed === true) {
      throw new HttpError(400, 'Payment stays off');
    }
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    if (!principal.roles.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const result = await respondToArtisanAssignment(env.DB, {
      requestId: body.request_id,
      assignmentId: body.assignment_id,
      action: body.action
    }, {
      subject: principal.subject,
      ownerSubject: principal.subject
    });
    return publicJson({
      assignment_id: result.assignment_id,
      title: result.title,
      status: result.status,
      support_needed: result.support_needed === true,
      faith_scope: 'CATHOLIC',
      live_email_sent: false,
      live_payment_executed: false,
      live_payroll_executed: false,
      payment_executed: false,
      catalog_published: false,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/submissions/queue') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const allowed = new Set([
      'status', 'storefront_key', 'storefront', 'live_email_sent', 'payment_executed', 'live_payment_executed'
    ]);
    for (const key of url.searchParams.keys()) {
      if (!allowed.has(key) || url.searchParams.getAll(key).length !== 1) throw new HttpError(404, 'Not found');
    }
    const storefrontKey = url.searchParams.get('storefront_key') || url.searchParams.get('storefront');
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish artisan goods are not available');
    }
    if (url.searchParams.get('live_email_sent') === 'true') throw new HttpError(400, 'Live email stays off');
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_payment_executed') === 'true') {
      throw new HttpError(400, 'Payment stays off');
    }
    const status = url.searchParams.get('status');
    if (!status) throw new HttpError(400, 'Status is invalid');
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const listed = await listArtisanSubmissions(env.DB, {status});
    return publicJson({
      state: listed.items.length ? 'ready' : 'empty',
      status,
      file_uploaded: false,
      catalog_published: false,
      live_email_sent: false,
      payment_executed: false,
      faith_scope: 'CATHOLIC',
      items: listed.items.map((item) => ({
        submission_id: item.submission_id,
        assignment_id: item.assignment_id,
        version: item.version,
        status: item.status,
        note: item.note,
        assisted: item.assisted === true
      }))
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/submissions') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberArtisanSubmissions(env.DB, principal));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/submissions') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberArtisanSubmission(env.DB, principal, {
      requestId: body.request_id,
      assignmentId: body.assignment_id,
      note: body.note,
      assisted: body.assisted
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/submission') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberArtisanSubmission(env.DB, principal, url.searchParams.get('submission_id')));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/reviews') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberArtisanReviews(env.DB, principal, {
      storefrontKey: url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    }));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/review') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberArtisanReview(
      env.DB,
      principal,
      url.searchParams.get('review_id'),
      {storefrontKey: url.searchParams.get('storefront_key') || url.searchParams.get('storefront')}
    ));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/reviews') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await reviewMemberArtisanSubmission(env.DB, principal, {
      requestId: body.request_id,
      submissionId: body.submission_id,
      decision: body.decision,
      feedback: body.feedback,
      rubricVersion: body.rubric_version,
      mediaObjectKey: body.media_object_key,
      photo: body.photo,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/artifacts') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Artifact body must be a JSON object');
    const allowed = new Set([
      'request_id', 'submission_id', 'title',
      'storefront_key', 'storefront', 'payment_executed', 'live_email_sent'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Artifact field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish artisan goods are not available');
    }
    if (body.payment_executed === true) throw new HttpError(400, 'Payment stays off');
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    const result = await createArtisanArtifact(env.DB, {
      requestId: body.request_id,
      submissionId: body.submission_id,
      title: body.title
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      artifact_id: result.artifact_id,
      submission_id: result.submission_id,
      title: result.title,
      rights_status: result.rights_status,
      consent_status: result.consent_status,
      catalog_unassigned: result.catalog_unassigned === true,
      catalog_published: false,
      payment_executed: false,
      live_email_sent: false,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/artifacts/publications') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Catalog draft body must be a JSON object');
    const allowed = new Set([
      'request_id', 'artifact_id', 'public_title', 'content_classification',
      'storefront_key', 'storefront', 'payment_executed', 'live_email_sent'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Catalog draft field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish artisan goods are not available');
    }
    if (body.content_classification === 'JEWISH_RELIGIOUS_CULTURAL') {
      throw new HttpError(400, 'Jewish religious content stays off this draft');
    }
    if (body.payment_executed === true) throw new HttpError(400, 'Payment stays off');
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    const result = await createArtisanCatalogPublication(env.DB, {
      requestId: body.request_id,
      artifactId: body.artifact_id,
      storefrontKey: 'CATHOLIC_CHRISTIAN',
      contentClassification: body.content_classification,
      publicTitle: body.public_title
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      publication_id: result.publication_id,
      artifact_id: result.artifact_id,
      storefront_key: 'CATHOLIC_CHRISTIAN',
      status: 'DRAFT',
      content_classification: result.content_classification,
      published: false,
      dual_default: false,
      catalog_published: false,
      payment_executed: false,
      live_email_sent: false,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/artifacts/publications/content-review') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Content review body must be a JSON object');
    const allowed = new Set([
      'request_id', 'publication_id', 'storefront_key', 'storefront', 'payment_executed', 'live_email_sent'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Content review field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish artisan goods are not available');
    }
    if (body.payment_executed === true) throw new HttpError(400, 'Payment stays off');
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    const publication = await env.DB.prepare(
      `SELECT id,status,storefront_key,content_classification
       FROM artisan_catalog_publications WHERE id=?`
    ).bind(body.publication_id).first();
    if (!publication) throw new HttpError(404, 'Publication not found');
    if (publication.storefront_key !== 'CATHOLIC_CHRISTIAN') {
      throw new HttpError(403, 'Hebrew/Jewish artisan goods are not available');
    }
    if (publication.content_classification === 'JEWISH_RELIGIOUS_CULTURAL') {
      throw new HttpError(400, 'Jewish religious content stays off this review');
    }
    const reviewPayload = (result, idempotent) => publicJson({
      publication_id: result.publication_id,
      artifact_id: result.artifact_id,
      storefront_key: 'CATHOLIC_CHRISTIAN',
      status: 'CONTENT_REVIEW',
      published: false,
      catalog_published: false,
      disability_exposed: false,
      faith_inferred: false,
      payment_executed: false,
      live_email_sent: false,
      idempotent
    }, idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
    if (publication.status !== 'DRAFT') {
      const prior = await env.DB.prepare(
        `SELECT action,result_json FROM artisan_catalog_bridge_commands WHERE request_id=?`
      ).bind(body.request_id).first();
      if (prior?.action === 'ADVANCE_PUBLICATION' && publication.status === 'CONTENT_REVIEW') {
        const stored = JSON.parse(prior.result_json);
        if (stored.publication_id === publication.id && stored.status === 'CONTENT_REVIEW' && stored.published !== true) {
          return reviewPayload(stored, true);
        }
      }
      throw new HttpError(409, 'Only a draft can move to content review');
    }
    const actor = {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    };
    const result = await advanceArtisanCatalogPublication(env.DB, {
      requestId: body.request_id,
      publicationId: body.publication_id
    }, actor);
    if (result.status !== 'CONTENT_REVIEW' || result.published === true) {
      throw new HttpError(409, 'Publication stays unpublished');
    }
    return reviewPayload(result, result.idempotent === true);
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/artifacts/publications/approve') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Approval body must be a JSON object');
    const allowed = new Set([
      'request_id', 'publication_id', 'storefront_key', 'storefront', 'payment_executed', 'live_email_sent'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Approval field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish artisan goods are not available');
    }
    if (body.payment_executed === true) throw new HttpError(400, 'Payment stays off');
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    const publication = await env.DB.prepare(
      `SELECT id,status,storefront_key,content_classification
       FROM artisan_catalog_publications WHERE id=?`
    ).bind(body.publication_id).first();
    if (!publication) throw new HttpError(404, 'Publication not found');
    if (publication.storefront_key !== 'CATHOLIC_CHRISTIAN') {
      throw new HttpError(403, 'Hebrew/Jewish artisan goods are not available');
    }
    if (publication.content_classification === 'JEWISH_RELIGIOUS_CULTURAL') {
      throw new HttpError(400, 'Jewish religious content stays off this approval');
    }
    const approvalPayload = (result, idempotent) => publicJson({
      publication_id: result.publication_id,
      artifact_id: result.artifact_id,
      storefront_key: 'CATHOLIC_CHRISTIAN',
      status: 'APPROVED',
      published: false,
      catalog_published: false,
      disability_exposed: false,
      faith_inferred: false,
      payment_executed: false,
      live_email_sent: false,
      idempotent
    }, idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
    if (publication.status !== 'CONTENT_REVIEW') {
      const prior = await env.DB.prepare(
        `SELECT action,result_json FROM artisan_catalog_bridge_commands WHERE request_id=?`
      ).bind(body.request_id).first();
      if (prior?.action === 'ADVANCE_PUBLICATION' && publication.status === 'APPROVED') {
        const stored = JSON.parse(prior.result_json);
        if (stored.publication_id === publication.id && stored.status === 'APPROVED' && stored.published !== true) {
          return approvalPayload(stored, true);
        }
      }
      throw new HttpError(409, 'Only content review can be approved');
    }
    const actor = {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    };
    const result = await advanceArtisanCatalogPublication(env.DB, {
      requestId: body.request_id,
      publicationId: body.publication_id
    }, actor);
    if (result.status !== 'APPROVED' || result.published === true) {
      throw new HttpError(409, 'Publication stays unpublished');
    }
    return approvalPayload(result, result.idempotent === true);
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/artifacts/publications/catalog-approve') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Catalog approval body must be a JSON object');
    const allowed = new Set([
      'request_id', 'publication_id', 'storefront_key', 'storefront', 'payment_executed', 'live_email_sent'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Catalog approval field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish artisan goods are not available');
    }
    if (body.payment_executed === true) throw new HttpError(400, 'Payment stays off');
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    const publication = await env.DB.prepare(
      `SELECT id,status,storefront_key,content_classification
       FROM artisan_catalog_publications WHERE id=?`
    ).bind(body.publication_id).first();
    if (!publication) throw new HttpError(404, 'Publication not found');
    if (publication.storefront_key !== 'CATHOLIC_CHRISTIAN') {
      throw new HttpError(403, 'Hebrew/Jewish artisan goods are not available');
    }
    if (publication.content_classification === 'JEWISH_RELIGIOUS_CULTURAL') {
      throw new HttpError(400, 'Jewish religious content stays off this catalog approval');
    }
    const catalogPayload = (result, idempotent) => publicJson({
      publication_id: result.publication_id,
      artifact_id: result.artifact_id,
      storefront_key: 'CATHOLIC_CHRISTIAN',
      status: 'CATALOG_APPROVED',
      published: false,
      catalog_published: false,
      disability_exposed: false,
      faith_inferred: false,
      payment_executed: false,
      live_email_sent: false,
      idempotent
    }, idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
    if (publication.status !== 'APPROVED') {
      const prior = await env.DB.prepare(
        `SELECT action,result_json FROM artisan_catalog_bridge_commands WHERE request_id=?`
      ).bind(body.request_id).first();
      if (prior?.action === 'ADVANCE_PUBLICATION' && publication.status === 'CATALOG_APPROVED') {
        const stored = JSON.parse(prior.result_json);
        if (stored.publication_id === publication.id && stored.status === 'CATALOG_APPROVED' && stored.published !== true) {
          return catalogPayload(stored, true);
        }
      }
      throw new HttpError(409, 'Only an approved row can be catalog-approved');
    }
    const actor = {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    };
    const result = await advanceArtisanCatalogPublication(env.DB, {
      requestId: body.request_id,
      publicationId: body.publication_id
    }, actor);
    if (result.status !== 'CATALOG_APPROVED' || result.published === true) {
      throw new HttpError(409, 'Publication stays unpublished');
    }
    return catalogPayload(result, result.idempotent === true);
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/artifacts/rights-clear') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Artifact rights body must be a JSON object');
    const allowed = new Set([
      'request_id', 'artifact_id', 'storefront_key', 'storefront', 'payment_executed', 'live_email_sent'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Artifact rights field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish artisan goods are not available');
    }
    if (body.payment_executed === true) throw new HttpError(400, 'Payment stays off');
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    const result = await clearArtisanArtifactRights(env.DB, {
      requestId: body.request_id,
      artifactId: body.artifact_id
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      artifact_id: result.artifact_id,
      rights_status: result.rights_status,
      consent_status: result.consent_status,
      disability_exposed: false,
      faith_inferred: false,
      catalog_published: false,
      payment_executed: false,
      live_email_sent: false,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/assignment') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberArtisanAssignment(env.DB, principal, url.searchParams.get('assignment_id')));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/time') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberArtisanTimeEntry(env.DB, principal, url.searchParams.get('time_entry_id')));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/helps') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberArtisanHelpRequests(env.DB, principal));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/helps') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberArtisanHelpRequest(env.DB, principal, {
      requestId: body.request_id,
      assignmentId: body.assignment_id,
      channel: body.channel,
      summary: body.summary
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/helps/acknowledge') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Help acknowledgment body must be a JSON object');
    const allowed = new Set([
      'request_id', 'help_id', 'storefront_key', 'storefront',
      'live_email_sent', 'live_sms_sent', 'emergency_dispatch'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Help acknowledgment field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish artisan goods are not available');
    }
    if (body.live_email_sent === true || body.live_sms_sent === true) {
      throw new HttpError(400, 'Live email and text messages stay off');
    }
    if (body.emergency_dispatch === true) throw new HttpError(400, 'Emergency dispatch stays off');
    const result = await acknowledgeArtisanHelpRequest(env.DB, {
      requestId: body.request_id,
      helpId: body.help_id
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      help_id: result.help_id,
      status: result.status,
      emergency_guarantee: false,
      live_email_sent: false,
      live_sms_sent: false,
      payment_executed: false,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/help') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberArtisanHelpRequest(env.DB, principal, url.searchParams.get('help_id')));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/schedules') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberArtisanSchedules(env.DB, principal));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/schedules') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberArtisanScheduleEntry(env.DB, principal, {
      requestId: body.request_id,
      timezone: body.timezone,
      startsAt: body.starts_at,
      endsAt: body.ends_at,
      category: body.category,
      note: body.note
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/schedule') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberArtisanSchedule(env.DB, principal, url.searchParams.get('schedule_id')));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/schedules/changes') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberArtisanScheduleChanges(env.DB, principal));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/schedules/changes') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await requestMemberArtisanScheduleChange(env.DB, principal, {
      requestId: body.request_id,
      scheduleId: body.schedule_id,
      proposedStartsAt: body.proposed_starts_at,
      proposedEndsAt: body.proposed_ends_at,
      reason: body.reason
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/schedules/change') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberArtisanScheduleChange(env.DB, principal, url.searchParams.get('change_id')));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/profile') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberArtisanProfile(env.DB, principal));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/profile') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberArtisanProfile(env.DB, principal, {
      requestId: body.request_id,
      displayName: body.display_name,
      preferredLanguage: body.preferred_language,
      communicationPreference: body.communication_preference,
      accessibilityPreferences: body.accessibility_preferences
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/assessments') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberArtisanAssessments(env.DB, principal));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/assessments') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberArtisanAssessment(env.DB, principal, {
      requestId: body.request_id,
      motorLevel: body.motor_level,
      attentionLevel: body.attention_level,
      communicationLevel: body.communication_level,
      fineMotorNotes: body.fine_motor_notes,
      accommodations: body.accommodations
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/assessment') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberArtisanAssessment(env.DB, principal, url.searchParams.get('assessment_id')));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/assessments/submit') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await submitMemberArtisanAssessment(env.DB, principal, {
      requestId: body.request_id,
      assessmentId: body.assessment_id
    });
    return publicJson(result, 200);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/instructions') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberArtisanInstructionPacks(env.DB, principal));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/instructions') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 16 * 1024);
    const result = await createMemberArtisanInstructionPack(env.DB, principal, {
      requestId: body.request_id,
      assignmentId: body.assignment_id,
      format: body.format,
      title: body.title,
      steps: body.steps
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/instruction') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberArtisanInstructionPack(env.DB, principal, url.searchParams.get('pack_id')));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/instructions/publish') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await publishMemberArtisanInstructionPack(env.DB, principal, {
      requestId: body.request_id,
      packId: body.pack_id
    });
    return publicJson(result, 200);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/abilities') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberArtisanAbilities(env.DB, principal));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/abilities') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await linkMemberArtisanAbility(env.DB, principal, {
      requestId: body.request_id,
      assignmentId: body.assignment_id,
      assessmentId: body.assessment_id,
      motorRequirement: body.motor_requirement,
      attentionRequirement: body.attention_requirement,
      communicationRequirement: body.communication_requirement,
      selectionRationale: body.selection_rationale
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/ability') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberArtisanAbility(env.DB, principal, url.searchParams.get('assignment_id')));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/skills/programs') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberArtisanSkillsPrograms(env.DB, principal));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/skills/programs') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await publishMemberArtisanSkillsProgram(env.DB, principal, {
      requestId: body.request_id,
      title: body.title,
      summary: body.summary,
      accessibilityNotes: body.accessibility_notes
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/skills/program') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberArtisanSkillsProgram(env.DB, principal, url.searchParams.get('program_id')));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/skills/enrollments') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberArtisanSkillsEnrollments(env.DB, principal));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/skills/enrollments') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await enrollMemberArtisanSkills(env.DB, principal, {
      requestId: body.request_id,
      programId: body.program_id
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/skills/enrollment') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberArtisanSkillsEnrollment(env.DB, principal, url.searchParams.get('enrollment_id')));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/skills/modules') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberArtisanSkillsModules(env.DB, principal));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/skills/modules') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await addMemberArtisanSkillsModule(env.DB, principal, {
      requestId: body.request_id,
      programId: body.program_id,
      stepOrder: body.step_order,
      title: body.title,
      bodySummary: body.body_summary,
      optionalMilestoneLabel: body.optional_milestone_label
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/skills/module') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberArtisanSkillsModule(env.DB, principal, url.searchParams.get('module_id')));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/skills/progress') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberArtisanSkillsProgress(env.DB, principal));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/skills/progress') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await recordMemberArtisanSkillsProgress(env.DB, principal, {
      requestId: body.request_id,
      enrollmentId: body.enrollment_id,
      moduleId: body.module_id,
      status: body.status,
      reviewNote: body.review_note,
      gradeScore: body.grade_score
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/skills/progress/item') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberArtisanSkillsProgress(env.DB, principal, url.searchParams.get('progress_id')));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/independent-agreements') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberArtisanIndependentArrangements(env.DB, principal));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/independent-agreement') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberArtisanIndependentArrangement(env.DB, principal, url.searchParams.get('arrangement_id')));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/independent-agreements') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberArtisanIndependentArrangement(env.DB, principal, {
      requestId: body.request_id,
      classification: body.classification,
      label: body.label,
      livePaymentExecuted: body.live_payment_executed,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/independent-agreements/catalog') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await assignMemberArtisanIndependentCatalog(env.DB, principal, {
      requestId: body.request_id,
      arrangementId: body.arrangement_id,
      classification: body.classification,
      livePaymentExecuted: body.live_payment_executed,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/recognitions') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberArtisanRecognitions(env.DB, principal, {
      storefrontKey: url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    }));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/recognition') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberArtisanRecognition(
      env.DB,
      principal,
      url.searchParams.get('recognition_id'),
      {storefrontKey: url.searchParams.get('storefront_key') || url.searchParams.get('storefront')}
    ));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/recognitions') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await offerMemberArtisanRecognition(env.DB, principal, {
      requestId: body.request_id,
      participantId: body.participant_id,
      title: body.title,
      bodySummary: body.body_summary,
      comparisonRank: body.comparison_rank,
      liveEmailSent: body.live_email_sent,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/recognitions/consent') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await setMemberArtisanRecognitionConsent(env.DB, principal, {
      requestId: body.request_id,
      recognitionId: body.recognition_id,
      publicShareConsent: body.public_share_consent,
      liveEmailSent: body.live_email_sent,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/portfolio') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberArtisanPortfolio(env.DB, principal, {
      storefrontKey: url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    }));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/portfolio/item') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberArtisanPortfolioItem(
      env.DB,
      principal,
      url.searchParams.get('item_id'),
      {storefrontKey: url.searchParams.get('storefront_key') || url.searchParams.get('storefront')}
    ));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/portfolio') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await addMemberArtisanPortfolioItem(env.DB, principal, {
      requestId: body.request_id,
      participantId: body.participant_id,
      title: body.title,
      objectKey: body.object_key,
      liveEmailSent: body.live_email_sent,
      liveStorage: body.live_storage,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/portfolio/consent') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await setMemberArtisanPortfolioConsent(env.DB, principal, {
      requestId: body.request_id,
      itemId: body.item_id,
      publicConsent: body.public_consent,
      storefrontTarget: body.storefront_target,
      liveEmailSent: body.live_email_sent,
      liveStorage: body.live_storage,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/benefits') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberArtisanBenefits(env.DB, principal, {
      storefrontKey: url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    }));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/benefit') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberArtisanBenefit(
      env.DB,
      principal,
      url.searchParams.get('resource_id'),
      {storefrontKey: url.searchParams.get('storefront_key') || url.searchParams.get('storefront')}
    ));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/benefits') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await publishMemberArtisanBenefit(env.DB, principal, {
      requestId: body.request_id,
      title: body.title,
      jurisdictionLabel: body.jurisdiction_label,
      sourceLabel: body.source_label,
      sourceDateUtc: body.source_date_utc,
      summary: body.summary,
      counselorReferralLabel: body.counselor_referral_label,
      certaintyClaim: body.certainty_claim,
      liveEmailSent: body.live_email_sent,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/benefits/referrals') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberArtisanBenefitsReferrals(env.DB, principal, {
      storefrontKey: url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    }));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/benefits/referral') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberArtisanBenefitsReferral(
      env.DB,
      principal,
      url.searchParams.get('referral_id'),
      {storefrontKey: url.searchParams.get('storefront_key') || url.searchParams.get('storefront')}
    ));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/benefits/referrals') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberArtisanBenefitsReferral(env.DB, principal, {
      requestId: body.request_id,
      participantId: body.participant_id,
      resourceId: body.resource_id,
      counselorLabel: body.counselor_label,
      eligibilityDecided: body.eligibility_decided,
      liveEmailSent: body.live_email_sent,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/support-grants') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberArtisanSupportGrants(env.DB, principal, {
      storefrontKey: url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    }));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/support-grant') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberArtisanSupportGrant(
      env.DB,
      principal,
      url.searchParams.get('grant_id'),
      {storefrontKey: url.searchParams.get('storefront_key') || url.searchParams.get('storefront')}
    ));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/support-grants') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await grantMemberArtisanSupportAccess(env.DB, principal, {
      requestId: body.request_id,
      participantId: body.participant_id,
      supportSubject: body.support_subject,
      liveEmailSent: body.live_email_sent,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/support-grants/revoke') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await revokeMemberArtisanSupportAccess(env.DB, principal, {
      requestId: body.request_id,
      grantId: body.grant_id,
      liveEmailSent: body.live_email_sent,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/support-messages') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberArtisanSupportMessages(env.DB, principal, {
      storefrontKey: url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    }));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/support-message') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberArtisanSupportMessage(
      env.DB,
      principal,
      url.searchParams.get('message_id'),
      {storefrontKey: url.searchParams.get('storefront_key') || url.searchParams.get('storefront')}
    ));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/support-messages') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await sendMemberArtisanSupportMessage(env.DB, principal, {
      requestId: body.request_id,
      grantId: body.grant_id,
      bodySummary: body.body_summary,
      liveEmailSent: body.live_email_sent,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/earnings') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberArtisanEarnings(env.DB, principal, {
      storefrontKey: url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    }));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/earnings/ledger') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const allowed = new Set([
      'participant_id', 'storefront_key', 'storefront',
      'live_payroll_executed', 'payment_executed', 'live_payment_executed', 'live_email_sent'
    ]);
    for (const key of url.searchParams.keys()) {
      if (!allowed.has(key) || url.searchParams.getAll(key).length !== 1) throw new HttpError(404, 'Not found');
    }
    const participantId = url.searchParams.get('participant_id');
    if (typeof participantId !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(participantId)) {
      throw new HttpError(400, 'Participant is invalid');
    }
    const storefrontKey = url.searchParams.get('storefront_key') || url.searchParams.get('storefront');
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish artisan goods are not available');
    }
    if (url.searchParams.get('live_payroll_executed') === 'true'
      || url.searchParams.get('payment_executed') === 'true'
      || url.searchParams.get('live_payment_executed') === 'true') {
      throw new HttpError(400, 'Payment stays off');
    }
    if (url.searchParams.get('live_email_sent') === 'true') throw new HttpError(400, 'Live email stays off');
    const participant = await env.DB.prepare(
      'SELECT id, account_subject FROM artisan_participants WHERE id=?'
    ).bind(participantId).first();
    if (!participant) throw new HttpError(404, 'Participant not found');
    const isOwner = principal.roles?.includes('OWNER_SUPERADMIN');
    if (!isOwner && participant.account_subject !== principal.subject) {
      throw new HttpError(403, 'Participant authorization required');
    }
    const listed = await listArtisanEarnings(env.DB, participantId);
    return publicJson({
      participant_id: participantId,
      state: listed.items.length ? 'ready' : 'empty',
      cents_hidden: true,
      verified_paid: false,
      live_payroll_executed: false,
      payment_executed: false,
      live_email_sent: false,
      catalog_published: false,
      mark_paid: false,
      faith_scope: 'CATHOLIC',
      items: listed.items.map((item) => ({
        earnings_id: item.earnings_id,
        agreement_type: item.agreement_type,
        source_type: item.source_type,
        status: item.status,
        plain_status: item.plain_status,
        verified_paid: false,
        live_payroll_executed: false,
        payment_executed: false
      }))
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/earnings/item') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberArtisanEarnings(
      env.DB,
      principal,
      url.searchParams.get('earnings_id'),
      {storefrontKey: url.searchParams.get('storefront_key') || url.searchParams.get('storefront')}
    ));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/agreements') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberArtisanAgreement(env.DB, principal, {
      requestId: body.request_id,
      participantId: body.participant_id,
      agreementType: body.agreement_type,
      label: body.label,
      currency: body.currency,
      rateCents: body.rate_cents,
      effectiveFrom: body.effective_from,
      livePayrollExecuted: body.live_payroll_executed,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/earnings') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberArtisanEarnings(env.DB, principal, {
      requestId: body.request_id,
      participantId: body.participant_id,
      agreementId: body.agreement_id,
      sourceType: body.source_type,
      sourceId: body.source_id,
      amountCents: body.amount_cents,
      plainStatus: body.plain_status,
      livePayrollExecuted: body.live_payroll_executed,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/earnings/approve') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 4 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Earnings approval body must be a JSON object');
    const allowed = new Set([
      'request_id', 'earnings_id', 'plain_status',
      'storefront_key', 'storefront', 'payment_executed', 'live_payroll_executed', 'live_email_sent'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Earnings approval field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish goods are not available');
    }
    if (body.payment_executed === true || body.live_payroll_executed === true) throw new HttpError(400, 'Payroll stays off');
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    const result = await approveArtisanEarningsEntry(env.DB, {
      requestId: body.request_id,
      earningsId: body.earnings_id,
      plainStatus: body.plain_status
    }, {
      subject: principal.subject,
      ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
    });
    return publicJson({
      earnings_id: result.earnings_id,
      status: result.status,
      plain_status: result.plain_status,
      verified_paid: false,
      live_payroll_executed: false,
      payment_executed: false,
      live_email_sent: false,
      catalog_published: false,
      cents_hidden: true,
      idempotent: result.idempotent === true
    }, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/templates') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberArtisanTemplates(env.DB, principal, {
      storefrontKey: url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    }));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/template') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberArtisanTemplate(
      env.DB,
      principal,
      url.searchParams.get('template_id'),
      {storefrontKey: url.searchParams.get('storefront_key') || url.searchParams.get('storefront')}
    ));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/templates') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await approveMemberArtisanTemplate(env.DB, principal, {
      requestId: body.request_id,
      title: body.title,
      contentClassification: body.content_classification,
      stepsSummary: body.steps_summary,
      kitItemsSummary: body.kit_items_summary,
      accommodationsSummary: body.accommodations_summary,
      liveEmailSent: body.live_email_sent,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/materials') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberArtisanMaterials(env.DB, principal, {
      storefrontKey: url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    }));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/material') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberArtisanMaterial(
      env.DB,
      principal,
      url.searchParams.get('reservation_id'),
      {storefrontKey: url.searchParams.get('storefront_key') || url.searchParams.get('storefront')}
    ));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/materials') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await reserveMemberArtisanMaterial(env.DB, principal, {
      requestId: body.request_id,
      templateId: body.template_id,
      skuLabel: body.sku_label,
      quantity: body.quantity,
      assignmentId: body.assignment_id,
      liveEmailSent: body.live_email_sent,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/incidents') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberArtisanIncidents(env.DB, principal, {
      storefrontKey: url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    }));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/incident') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberArtisanIncident(
      env.DB,
      principal,
      url.searchParams.get('incident_id'),
      {storefrontKey: url.searchParams.get('storefront_key') || url.searchParams.get('storefront')}
    ));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/incidents') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await reportMemberArtisanIncident(env.DB, principal, {
      requestId: body.request_id,
      participantId: body.participant_id,
      summary: body.summary,
      liveEmailSent: body.live_email_sent,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/inquiry') {
    if (url.search) throw new HttpError(404, 'Not found');
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Inquiry body must be a JSON object');
    for (const key of ['photo', 'file', 'object_key', 'accommodations_note', 'base_price_cents']) {
      if (key in body) throw new HttpError(400, 'Inquiry notes, prices, and photos stay off');
    }
    const allowed = new Set([
      'request_id', 'contact', 'preferred_language', 'communication_preference', 'interests',
      'consent_version', 'website', 'storefront_key', 'storefront', 'payment_executed', 'live_email_sent'
    ]);
    if (Object.keys(body).some((key) => !allowed.has(key))) throw new HttpError(400, 'Inquiry field is not allowed');
    const storefrontKey = body.storefront_key || body.storefront;
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish goods are not available');
    }
    if (body.payment_executed === true) throw new HttpError(400, 'Payment stays off');
    if (body.live_email_sent === true) throw new HttpError(400, 'Live email stays off');
    const inquiryId = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
    if (typeof body.request_id !== 'string' || !inquiryId.test(body.request_id)) throw new HttpError(400, 'Request is invalid');
    if (typeof body.contact !== 'string' || body.contact.trim().length < 3 || body.contact.trim().length > 320) {
      throw new HttpError(400, 'Contact is invalid');
    }
    if (body.preferred_language != null && (typeof body.preferred_language !== 'string' || body.preferred_language.length > 16)) {
      throw new HttpError(400, 'Preferred language is invalid');
    }
    if (!['email', 'phone', 'assisted'].includes(body.communication_preference)) {
      throw new HttpError(400, 'Communication preference is invalid');
    }
    if (body.consent_version !== 'artisan-inquiry-consent-v1') throw new HttpError(400, 'Consent version is invalid');
    if (body.interests != null && (!Array.isArray(body.interests) || body.interests.length > 12 || body.interests.some((item) => typeof item !== 'string' || item.length > 80))) {
      throw new HttpError(400, 'Interests are invalid');
    }
    if (body.website != null && typeof body.website !== 'string') throw new HttpError(400, 'Inquiry field is not allowed');
    const silenced = await enforceArtisanApplicationAbuse(request, env, env.DB, body);
    const received = silenced || await submitArtisanApplication(env.DB, body, env);
    const projection = {
      application_id: received.application_id,
      status: received.status,
      created_at: received.created_at,
      idempotent: received.idempotent === true,
      contact_revealed: false,
      live_email_sent: false,
      payment_executed: false,
      catalog_published: false,
      identity_verified: false,
      faith_inferred: false,
      theology_decided: false
    };
    return publicJson(projection, projection.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/applications') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberArtisanApplications(env.DB, principal, {
      storefrontKey: url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    }));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/application') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberArtisanApplication(
      env.DB,
      principal,
      url.searchParams.get('application_id'),
      {storefrontKey: url.searchParams.get('storefront_key') || url.searchParams.get('storefront')}
    ));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/applications') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await reviewMemberArtisanApplication(env.DB, principal, {
      requestId: body.request_id,
      applicationId: body.application_id,
      status: body.status,
      note: body.note,
      liveEmailSent: body.live_email_sent,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/settlements') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberArtisanSettlements(env.DB, principal, {
      storefrontKey: url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    }));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/settlement') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberArtisanSettlement(
      env.DB,
      principal,
      url.searchParams.get('reconciliation_id'),
      {storefrontKey: url.searchParams.get('storefront_key') || url.searchParams.get('storefront')}
    ));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/settlements') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await reconcileMemberArtisanSettlement(env.DB, principal, {
      requestId: body.request_id,
      participantId: body.participant_id,
      agreementId: body.agreement_id,
      periodLabel: body.period_label,
      grossCents: body.gross_cents,
      adjustmentCents: body.adjustment_cents,
      exportDuplicateGuard: body.export_duplicate_guard,
      livePaymentExecuted: body.live_payment_executed,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/progress') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberArtisanProgress(env.DB, principal, {
      storefrontKey: url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    }));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/artisan/progress/item') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberArtisanProgress(
      env.DB,
      principal,
      url.searchParams.get('progress_id'),
      {storefrontKey: url.searchParams.get('storefront_key') || url.searchParams.get('storefront')}
    ));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/artisan/progress') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await recordMemberArtisanProgress(env.DB, principal, {
      requestId: body.request_id,
      assignmentId: body.assignment_id,
      progressPercent: body.progress_percent,
      noteSummary: body.note_summary,
      publicRanking: body.public_ranking,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/marketplace') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberMarketplace(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/marketplace/listings') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberMarketplaceListings(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/marketplace/listings') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberMarketplaceListing(env.DB, principal, {
      requestId: body.request_id,
      title: body.title,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/marketplace/listing') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberMarketplaceListing(
      env.DB,
      principal,
      url.searchParams.get('listing_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/marketplace/interest') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberMarketplaceInterest(
      env.DB,
      principal,
      url.searchParams.get('interest_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/marketplace/interest') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberMarketplaceInterest(env.DB, principal, {
      requestId: body.request_id,
      listingId: body.listing_id,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/vault') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberVault(env.DB, principal));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/vault/project') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberVaultProject(env.DB, principal, url.searchParams.get('project_id')));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/vault/folders') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberVaultFolders(env.DB, principal, url.searchParams.get('project_id')));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/vault/documents') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberVaultDocuments(env.DB, principal, url.searchParams.get('project_id')));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/vault/document/version') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberVaultDocumentVersion(env.DB, principal, url.searchParams.get('version_id')));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/vault/folder') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberVaultFolder(env.DB, principal, url.searchParams.get('folder_id')));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/vault/document') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberVaultDocument(env.DB, principal, url.searchParams.get('document_id')));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/vault/document/versions') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberVaultDocumentVersions(env.DB, principal, url.searchParams.get('document_id')));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/vault/folders') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberVaultFolder(env.DB, principal, {
      requestId: body.request_id,
      projectId: body.project_id,
      displayName: body.display_name
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/app/vault/documents') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberVaultDocument(env.DB, principal, {
      requestId: body.request_id,
      projectId: body.project_id,
      folderId: body.folder_id,
      title: body.title
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/app/vault/document/submit') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    return publicJson(await submitMemberVaultDocumentVersion(env.DB, principal, {
      requestId: body.request_id,
      documentId: body.document_id
    }));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/vault/archives') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberVaultArchives(env.DB, principal));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/vault/archive') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberVaultArchive(env.DB, principal, url.searchParams.get('archive_id')));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/vault/document/archive') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await archiveMemberVaultDocument(env.DB, principal, {
      requestId: body.request_id,
      documentId: body.document_id,
      reason: body.reason
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/app/vault/document/restore') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await restoreMemberVaultDocument(env.DB, principal, {
      requestId: body.request_id,
      documentId: body.document_id,
      reason: body.reason
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/vault/backups') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberVaultBackups(env.DB, principal));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/vault/backup') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberVaultBackup(env.DB, principal, url.searchParams.get('backup_id')));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/vault/backups') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await recordMemberVaultBackup(env.DB, principal, {
      requestId: body.request_id,
      projectId: body.project_id,
      manifestRef: body.manifest_ref,
      objectCount: body.object_count
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/vault/approvals') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberVaultApprovals(env.DB, principal));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/vault/approval') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberVaultApproval(env.DB, principal, url.searchParams.get('run_id')));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/vault/approvals') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await openMemberVaultApproval(env.DB, principal, {
      requestId: body.request_id,
      documentId: body.document_id
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'POST' && url.pathname === '/api/app/vault/backups/verify') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await verifyMemberVaultBackup(env.DB, principal, {
      requestId: body.request_id,
      backupId: body.backup_id
    });
    return publicJson(result, 200);
  }
  if (request.method === 'POST' && url.pathname === '/api/app/vault/approvals/decide') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await decideMemberVaultApproval(env.DB, principal, {
      requestId: body.request_id,
      runId: body.run_id,
      decision: body.decision,
      reason: body.reason
    });
    return publicJson(result, 200);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/vault/search') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberVaultSearch(
      env.DB,
      principal,
      url.searchParams.get('project_id'),
      url.searchParams.get('q')
    ));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/vault/search/hit') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberVaultSearchHit(env.DB, principal, url.searchParams.get('search_id')));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/vault/search/index') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await indexMemberVaultSearch(env.DB, principal, {
      requestId: body.request_id,
      documentId: body.document_id
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/vault/ip') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberVaultIpRecords(env.DB, principal, url.searchParams.get('project_id')));
  }
  if (request.method === 'GET' && url.pathname === '/api/app/vault/ip/record') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberVaultIpRecord(env.DB, principal, url.searchParams.get('record_id')));
  }
  if (request.method === 'POST' && url.pathname === '/api/app/vault/ip/records') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberVaultIpRecord(env.DB, principal, {
      requestId: body.request_id,
      documentId: body.document_id,
      ipType: body.ip_type,
      evidenceRef: body.evidence_ref,
      jurisdiction: body.jurisdiction
    });
    return publicJson(result, result.idempotent ? 200 : 201);
  }
  if (request.method === 'GET' && url.pathname === '/api/app/contractor/applications') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberContractorQualifications(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/contractor/application') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberContractorQualification(
      env.DB,
      principal,
      url.searchParams.get('application_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/contractor/applications') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await applyMemberContractorQualification(env.DB, principal, {
      requestId: body.request_id,
      displayName: body.display_name,
      sellerType: body.seller_type,
      catholicAttestation: body.catholic_attestation,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/contractor/storefronts') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberContractorStorefronts(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/contractor/storefront') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberContractorStorefront(
      env.DB,
      principal,
      url.searchParams.get('storefront_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/contractor/storefronts') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberContractorStorefront(env.DB, principal, {
      requestId: body.request_id,
      applicationId: body.application_id,
      displayName: body.display_name,
      slug: body.slug,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/contractor/listings') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberContractorListings(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/contractor/listing') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberContractorListing(
      env.DB,
      principal,
      url.searchParams.get('listing_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/contractor/listings') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberContractorListing(env.DB, principal, {
      requestId: body.request_id,
      storefrontId: body.storefront_id,
      title: body.title,
      body: body.body || body.description,
      description: body.description,
      price: body.price,
      amount: body.amount,
      cents: body.cents,
      photo: body.photo,
      photos: body.photos,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/contractor/customizations') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberContractorCustomizations(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/contractor/customization') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberContractorCustomization(
      env.DB,
      principal,
      url.searchParams.get('customization_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/contractor/customizations') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberContractorCustomization(env.DB, principal, {
      requestId: body.request_id,
      listingId: body.listing_id,
      summary: body.summary || body.body,
      leadTimeDays: body.lead_time_days,
      price: body.price,
      amount: body.amount,
      cents: body.cents,
      photo: body.photo,
      photos: body.photos,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/contractor/availabilities') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberContractorAvailability(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/contractor/availability') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberContractorAvailability(
      env.DB,
      principal,
      url.searchParams.get('availability_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/contractor/availabilities') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberContractorAvailability(env.DB, principal, {
      requestId: body.request_id,
      listingId: body.listing_id,
      availabilityStatus: body.availability_status,
      note: body.note,
      price: body.price,
      amount: body.amount,
      cents: body.cents,
      photo: body.photo,
      photos: body.photos,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      quantity: body.quantity,
      stock: body.stock,
      inventory: body.inventory,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/contractor/catalog') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberContractorCatalog(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/contractor/catalog/item') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberContractorCatalogItem(
      env.DB,
      principal,
      url.searchParams.get('listing_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/contractor/community-merchandise') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberContractorCommunityMerchandise(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/contractor/community-merchandise/item') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberContractorCommunityMerchandise(
      env.DB,
      principal,
      url.searchParams.get('listing_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/contractor/artists') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await searchMemberContractorArtists(
      env.DB,
      principal,
      url.searchParams.get('q'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/contractor/seller') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberContractorSeller(
      env.DB,
      principal,
      url.searchParams.get('storefront_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/contractor/protections') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberContractorProtections(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/verified/checks') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberVerifiedChecks(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/verified/check') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberVerifiedCheck(
      env.DB,
      principal,
      url.searchParams.get('check_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/verified/checks') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await checkMemberVerifiedCommunication(env.DB, principal, {
      requestId: body.request_id,
      submittedCode: body.submitted_code,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/verified/reviews') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberVerifiedReviews(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/verified/review') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberVerifiedReview(
      env.DB,
      principal,
      url.searchParams.get('review_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/verified/reviews') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await openMemberVerifiedReview(env.DB, principal, {
      requestId: body.request_id,
      checkId: body.check_id,
      suspicionClass: body.suspicion_class,
      note: body.note,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/verified/announcements') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberVerifiedAnnouncements(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/verified/announcement') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberVerifiedAnnouncement(
      env.DB,
      principal,
      url.searchParams.get('announcement_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/verified/announcements') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await registerMemberVerifiedAnnouncement(env.DB, principal, {
      requestId: body.request_id,
      publicCode: body.public_code,
      title: body.title,
      bodyText: body.body_text,
      channelLabel: body.channel_label,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/accessibility/parish') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberAccessibilityFacts(
      env.DB,
      principal,
      url.searchParams.get('parish_public_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/accessibility/fact') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberAccessibilityFact(
      env.DB,
      principal,
      url.searchParams.get('fact_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/accessibility/facts') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await publishMemberAccessibilityFact(env.DB, principal, {
      requestId: body.request_id,
      parishPublicId: body.parish_public_id,
      featureCategory: body.feature_category,
      factSummary: body.fact_summary,
      limitationsNote: body.limitations_note,
      verifiedOnDate: body.verified_on_date,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/accessibility/media') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberAccessibleMedia(
      env.DB,
      principal,
      url.searchParams.get('media_public_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/accessibility/media') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await publishMemberAccessibleMedia(env.DB, principal, {
      requestId: body.request_id,
      mediaPublicId: body.media_public_id,
      title: body.title,
      languageTag: body.language_tag,
      captionStatus: body.caption_status,
      transcriptStatus: body.transcript_status,
      mediaRef: body.media_ref,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/accessibility/requests') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberAccommodationRequests(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/accessibility/request') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberAccommodationRequest(
      env.DB,
      principal,
      url.searchParams.get('accommodation_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/accessibility/requests') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await submitMemberAccommodationRequest(env.DB, principal, {
      requestId: body.request_id,
      parishPublicId: body.parish_public_id,
      needSummary: body.need_summary,
      preferredContact: body.preferred_contact,
      consentVersion: body.consent_version,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/accessibility/parishes') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberAccessibilityParishes(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/accessibility/captions') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberAccessibleMediaCatalog(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/safeguarding/reports') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberSafeguardingReports(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/safeguarding/report') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberSafeguardingReport(
      env.DB,
      principal,
      url.searchParams.get('report_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/safeguarding/reports') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await submitMemberSafeguardingReport(env.DB, principal, {
      requestId: body.request_id,
      jurisdictionCode: body.jurisdiction_code,
      concernCategory: body.concern_category,
      immediateDangerIndicated: body.immediate_danger_indicated,
      anonymous: body.anonymous,
      concernSummary: body.concern_summary,
      safeContact: body.safe_contact,
      consentVersion: body.consent_version,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/safeguarding/resources') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberSafeguardingResources(
      env.DB,
      principal,
      url.searchParams.get('jurisdiction_code'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/safeguarding/resource') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberSafeguardingResource(
      env.DB,
      principal,
      url.searchParams.get('resource_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/safeguarding/resources') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await publishMemberSafeguardingResource(env.DB, principal, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      audience: body.audience,
      jurisdictionCode: body.jurisdiction_code,
      summary: body.summary,
      resourceUrl: body.resource_url,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/safeguarding/referrals') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberSafeguardingReferrals(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/safeguarding/referral') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberSafeguardingReferral(
      env.DB,
      principal,
      url.searchParams.get('referral_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/safeguarding/referrals') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await recordMemberSafeguardingReferral(env.DB, principal, {
      requestId: body.request_id,
      reportId: body.report_id,
      partnerLabel: body.partner_label,
      referralNote: body.referral_note,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/sacramental-records/custodians') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberSacramentalCustodians(
      env.DB,
      principal,
      url.searchParams.get('region_code'),
      url.searchParams.get('register_coverage'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/sacramental-records/custodian') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberSacramentalCustodian(
      env.DB,
      principal,
      url.searchParams.get('custodian_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/sacramental-records/custodians') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await publishMemberSacramentalCustodian(env.DB, principal, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      displayName: body.display_name,
      dioceseLabel: body.diocese_label,
      regionCode: body.region_code,
      registerCoverage: body.register_coverage,
      contactSummary: body.contact_summary,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/sacramental-records/requests') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberSacramentalRecordRequests(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/sacramental-records/request') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberSacramentalRecordRequest(
      env.DB,
      principal,
      url.searchParams.get('record_request_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/sacramental-records/requests') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await submitMemberSacramentalRecordRequest(env.DB, principal, {
      requestId: body.request_id,
      custodianId: body.custodian_id,
      certificateType: body.certificate_type,
      subjectGivenName: body.subject_given_name,
      subjectFamilyName: body.subject_family_name,
      eventYear: body.event_year,
      purposeSummary: body.purpose_summary,
      authorityBasis: body.authority_basis,
      consentVersion: body.consent_version,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/catholic-charities') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberCatholicCharities(
      env.DB,
      principal,
      url.searchParams.get('focus_area'),
      url.searchParams.get('region_code'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/catholic-charities/charity') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberCatholicCharity(
      env.DB,
      principal,
      url.searchParams.get('charity_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/catholic-charities') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await publishMemberCatholicCharity(env.DB, principal, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      displayName: body.display_name,
      missionSummary: body.mission_summary,
      focusArea: body.focus_area,
      regionCode: body.region_code,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/catholic-charities/programs') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberCharityPrograms(
      env.DB,
      principal,
      url.searchParams.get('program_kind'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/catholic-charities/program') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberCharityProgram(
      env.DB,
      principal,
      url.searchParams.get('program_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/catholic-charities/programs') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await publishMemberCharityProgram(env.DB, principal, {
      requestId: body.request_id,
      charityId: body.charity_id,
      publicSlug: body.public_slug,
      title: body.title,
      programKind: body.program_kind,
      summary: body.summary,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/catholic-charities/comparisons') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberCharityComparisons(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/catholic-charities/comparison') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberCharityComparison(
      env.DB,
      principal,
      url.searchParams.get('comparison_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/catholic-charities/comparisons') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await compareMemberCatholicCharities(env.DB, principal, {
      requestId: body.request_id,
      charityIds: body.charity_ids,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/catholic-charities/inquiries') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberCharityInquiries(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/catholic-charities/inquiry') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberCharityInquiry(
      env.DB,
      principal,
      url.searchParams.get('inquiry_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/catholic-charities/inquiries') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await submitMemberCharityInquiry(env.DB, principal, {
      requestId: body.request_id,
      charityId: body.charity_id,
      programId: body.program_id,
      needSummary: body.need_summary,
      preferredContact: body.preferred_contact,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/cyber-coach/modules') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberCyberModules(
      env.DB,
      principal,
      url.searchParams.get('topic'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/cyber-coach/module') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberCyberModule(
      env.DB,
      principal,
      url.searchParams.get('module_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/cyber-coach/modules') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await publishMemberCyberModule(env.DB, principal, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      summary: body.summary,
      topic: body.topic,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/cyber-coach/guidance') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberCyberGuidance(
      env.DB,
      principal,
      url.searchParams.get('risk_level'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/cyber-coach/guide') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberCyberGuidance(
      env.DB,
      principal,
      url.searchParams.get('guidance_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/cyber-coach/guidance') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await publishMemberCyberGuidance(env.DB, principal, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      riskLevel: body.risk_level,
      guidanceBody: body.guidance_body,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/cyber-coach/checks') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberCyberChecks(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/cyber-coach/check') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberCyberCheck(
      env.DB,
      principal,
      url.searchParams.get('check_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/cyber-coach/checks') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await submitMemberCyberCheck(env.DB, principal, {
      requestId: body.request_id,
      channel: body.channel,
      redactedExcerpt: body.redacted_excerpt,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/support-toolkit/resources') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberToolkitResources(
      env.DB,
      principal,
      url.searchParams.get('resource_kind'),
      url.searchParams.get('discreet') === '1',
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/support-toolkit/resource') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberToolkitResource(
      env.DB,
      principal,
      url.searchParams.get('resource_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/support-toolkit/resources') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await publishMemberToolkitResource(env.DB, principal, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      summary: body.summary,
      resourceKind: body.resource_kind,
      discreetMode: body.discreet_mode,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/support-toolkit/guides') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberToolkitGuides(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/support-toolkit/guide') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberToolkitGuide(
      env.DB,
      principal,
      url.searchParams.get('guide_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/support-toolkit/guides') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await publishMemberToolkitGuide(env.DB, principal, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      summary: body.summary,
      guideBody: body.guide_body,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/support-toolkit/requests') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberToolkitRequests(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/support-toolkit/request') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberToolkitRequest(
      env.DB,
      principal,
      url.searchParams.get('support_request_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/support-toolkit/requests') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await submitMemberToolkitRequest(env.DB, principal, {
      requestId: body.request_id,
      anonymous: body.anonymous,
      regionCode: body.region_code,
      needSummary: body.need_summary,
      preferredContact: body.preferred_contact,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/volunteer/applications') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberVolunteerApplications(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/volunteer/application') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberVolunteerApplication(
      env.DB,
      principal,
      url.searchParams.get('application_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/volunteer/applications') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await registerMemberVolunteer(env.DB, principal, {
      requestId: body.request_id,
      parishLabel: body.parish_label,
      roleInterest: body.role_interest,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/volunteer/training') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberVolunteerTraining(
      env.DB,
      principal,
      url.searchParams.get('required') === '1',
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/volunteer/module') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberVolunteerTraining(
      env.DB,
      principal,
      url.searchParams.get('training_module_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/volunteer/training') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await publishMemberVolunteerTraining(env.DB, principal, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      required: body.required,
      renewEveryDays: body.renew_every_days,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/volunteer/completions') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberVolunteerCompletions(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/volunteer/completion') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberVolunteerCompletion(
      env.DB,
      principal,
      url.searchParams.get('completion_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/volunteer/completions') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await completeMemberVolunteerTraining(env.DB, principal, {
      requestId: body.request_id,
      trainingModuleId: body.training_module_id,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/volunteer/notifications') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberVolunteerNotifications(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/volunteer/notification') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberVolunteerNotification(
      env.DB,
      principal,
      url.searchParams.get('notification_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/volunteer/notifications') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await queueMemberVolunteerRenewal(env.DB, principal, {
      requestId: body.request_id,
      trainingModuleId: body.training_module_id,
      channel: body.channel,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/fact-checker/claims') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberFactClaims(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/fact-checker/claim') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberFactClaim(
      env.DB,
      principal,
      url.searchParams.get('claim_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/fact-checker/claims') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await submitMemberFactClaim(env.DB, principal, {
      requestId: body.request_id,
      claimText: body.claim_text,
      contextNote: body.context_note,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/fact-checker/sources') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberFactSources(
      env.DB,
      principal,
      url.searchParams.get('q'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/fact-checker/source') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberFactSource(
      env.DB,
      principal,
      url.searchParams.get('authority_source_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/fact-checker/sources') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await publishMemberFactSource(env.DB, principal, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      editionLabel: body.edition_label,
      locator: body.locator,
      provenanceSummary: body.provenance_summary,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/fact-checker/reviews') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberFactReviews(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/fact-checker/review') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberFactReview(
      env.DB,
      principal,
      url.searchParams.get('review_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/fact-checker/reviews') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await recordMemberFactReview(env.DB, principal, {
      requestId: body.request_id,
      claimId: body.claim_id,
      evidenceStance: body.evidence_stance,
      authoritySourceId: body.authority_source_id,
      decisionSummary: body.decision_summary,
      uncertaintyNote: body.uncertainty_note,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/ethics/projects') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberEthicsProjects(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/ethics/project') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberEthicsProject(
      env.DB,
      principal,
      url.searchParams.get('project_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/ethics/projects') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberEthicsProject(env.DB, principal, {
      requestId: body.request_id,
      title: body.title,
      questionSummary: body.question_summary,
      boundaryNote: body.boundary_note,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/ethics/documents') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberEthicsDocuments(
      env.DB,
      principal,
      url.searchParams.get('q'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/ethics/document') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberEthicsDocument(
      env.DB,
      principal,
      url.searchParams.get('document_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/ethics/documents') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await publishMemberEthicsDocument(env.DB, principal, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      authorityLevel: body.authority_level,
      editionLabel: body.edition_label,
      locator: body.locator,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/ethics/comparisons') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberEthicsComparisons(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/ethics/comparison') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberEthicsComparison(
      env.DB,
      principal,
      url.searchParams.get('comparison_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/ethics/comparisons') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await compareMemberEthicsTeachings(env.DB, principal, {
      requestId: body.request_id,
      projectId: body.project_id,
      documentIds: body.document_ids,
      comparisonSummary: body.comparison_summary,
      unresolvedConflict: body.unresolved_conflict,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/sacramental-scheduling/requests') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberSchedulingRequests(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/sacramental-scheduling/request') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberSchedulingRequest(
      env.DB,
      principal,
      url.searchParams.get('appointment_request_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/sacramental-scheduling/requests') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await submitMemberSchedulingRequest(env.DB, principal, {
      requestId: body.request_id,
      offeringId: body.offering_id,
      candidateGivenName: body.candidate_given_name,
      candidateFamilyName: body.candidate_family_name,
      preferenceWindow: body.preference_window,
      authorityBasis: body.authority_basis,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/sacramental-scheduling/offerings') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberSchedulingOfferings(
      env.DB,
      principal,
      url.searchParams.get('q'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/sacramental-scheduling/offering') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberSchedulingOffering(
      env.DB,
      principal,
      url.searchParams.get('offering_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/sacramental-scheduling/offerings') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await publishMemberSchedulingOffering(env.DB, principal, {
      requestId: body.request_id,
      parishId: body.parish_id,
      publicSlug: body.public_slug,
      sacramentType: body.sacrament_type,
      title: body.title,
      preparationVersion: body.preparation_version,
      preparationSummary: body.preparation_summary,
      capacityPerSlot: body.capacity_per_slot,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/sacramental-scheduling/preparation') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberSchedulingPreparation(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/sacramental-scheduling/item') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberSchedulingPreparation(
      env.DB,
      principal,
      url.searchParams.get('preparation_item_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/sacramental-scheduling/preparation') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await recordMemberSchedulingPreparation(env.DB, principal, {
      requestId: body.request_id,
      appointmentRequestId: body.appointment_request_id,
      itemCode: body.item_code,
      status: body.status,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/sacramental-scheduling/offers') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberSchedulingOffers(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/sacramental-scheduling/offer') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberSchedulingOffer(
      env.DB,
      principal,
      url.searchParams.get('offer_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/sacramental-scheduling/offers') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await offerMemberSchedulingSlot(env.DB, principal, {
      requestId: body.request_id,
      appointmentRequestId: body.appointment_request_id,
      slotStartAt: body.slot_start_at,
      expiresAt: body.expires_at,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/sacramental-scheduling/accept') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await acceptMemberSchedulingOffer(env.DB, principal, {
      requestId: body.request_id,
      offerId: body.offer_id,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/tribunal/cases') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberTribunalCases(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/tribunal/case') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberTribunalCase(
      env.DB,
      principal,
      url.searchParams.get('case_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/tribunal/cases') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await openMemberTribunalCase(env.DB, principal, {
      requestId: body.request_id,
      tribunalId: body.tribunal_id,
      publicRef: body.public_ref,
      caseType: body.case_type,
      disclosureLabel: body.disclosure_label,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/tribunal/grants') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberTribunalGrants(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/tribunal/grant') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberTribunalGrant(
      env.DB,
      principal,
      url.searchParams.get('grant_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/tribunal/grants') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await grantMemberTribunalAccess(env.DB, principal, {
      requestId: body.request_id,
      caseId: body.case_id,
      granteeSubject: body.grantee_subject,
      role: body.role,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/tribunal/documents') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberTribunalDocuments(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/tribunal/document') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberTribunalDocument(
      env.DB,
      principal,
      url.searchParams.get('document_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/tribunal/documents') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await submitMemberTribunalDocument(env.DB, principal, {
      requestId: body.request_id,
      caseId: body.case_id,
      documentType: body.document_type,
      fileName: body.file_name,
      contentChecksum: body.content_checksum,
      versionLabel: body.version_label,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/tribunal/events') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberTribunalEvents(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/tribunal/event') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberTribunalEvent(
      env.DB,
      principal,
      url.searchParams.get('event_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/tribunal/events') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await recordMemberTribunalEvent(env.DB, principal, {
      requestId: body.request_id,
      caseId: body.case_id,
      proceduralStatus: body.procedural_status,
      disclosureLabel: body.disclosure_label,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/translation/sources') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberTranslationSources(
      env.DB,
      principal,
      url.searchParams.get('q'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/translation/source') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberTranslationSource(
      env.DB,
      principal,
      url.searchParams.get('source_document_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/translation/sources') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await registerMemberTranslationSource(env.DB, principal, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      sourceLanguage: body.source_language,
      rightsStatus: body.rights_status,
      contentChecksum: body.content_checksum,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/translation/projects') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberTranslationProjects(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/translation/project') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberTranslationProject(
      env.DB,
      principal,
      url.searchParams.get('project_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/translation/projects') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await openMemberTranslationProject(env.DB, principal, {
      requestId: body.request_id,
      sourceDocumentId: body.source_document_id,
      targetLanguage: body.target_language,
      title: body.title,
      expectedSourceChecksum: body.expected_source_checksum,
      segments: body.segments,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/translation/segment') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberTranslationSegment(
      env.DB,
      principal,
      url.searchParams.get('segment_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/translation/terms') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberTranslationTerms(
      env.DB,
      principal,
      url.searchParams.get('q'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/translation/term') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberTranslationTerm(
      env.DB,
      principal,
      url.searchParams.get('terminology_entry_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/translation/terms') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await compareMemberTranslationTerm(env.DB, principal, {
      requestId: body.request_id,
      sourceTerm: body.source_term,
      targetTerm: body.target_term,
      termbaseVersion: body.termbase_version,
      contextNote: body.context_note,
      riskLevel: body.risk_level,
      resolved: body.resolved,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/translation/issues') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberTranslationIssues(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/translation/issue') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberTranslationIssue(
      env.DB,
      principal,
      url.searchParams.get('issue_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/translation/issues') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await flagMemberTranslationIssue(env.DB, principal, {
      requestId: body.request_id,
      projectId: body.project_id,
      segmentId: body.segment_id,
      issueType: body.issue_type,
      summary: body.summary,
      riskLevel: body.risk_level,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/translation/resolve') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await resolveMemberTranslationIssue(env.DB, principal, {
      requestId: body.request_id,
      issueId: body.issue_id,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/healthcare-ethics/projects') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberHealthProjects(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/healthcare-ethics/project') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberHealthProject(
      env.DB,
      principal,
      url.searchParams.get('project_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/healthcare-ethics/projects') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberHealthProject(env.DB, principal, {
      requestId: body.request_id,
      title: body.title,
      questionSummary: body.question_summary,
      boundaryNote: body.boundary_note,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/healthcare-ethics/directives') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberHealthDirectives(
      env.DB,
      principal,
      url.searchParams.get('q'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/healthcare-ethics/directive') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberHealthDirective(
      env.DB,
      principal,
      url.searchParams.get('directive_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/healthcare-ethics/directives') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await publishMemberHealthDirective(env.DB, principal, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      issuerLabel: body.issuer_label,
      jurisdictionCode: body.jurisdiction_code,
      editionLabel: body.edition_label,
      effectiveFrom: body.effective_from,
      effectiveTo: body.effective_to,
      contentChecksum: body.content_checksum,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/healthcare-ethics/findings') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberHealthFindings(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/healthcare-ethics/finding') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberHealthFinding(
      env.DB,
      principal,
      url.searchParams.get('finding_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/healthcare-ethics/findings') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await recordMemberHealthFinding(env.DB, principal, {
      requestId: body.request_id,
      projectId: body.project_id,
      directiveId: body.directive_id,
      teachingCitation: body.teaching_citation,
      findingSummary: body.finding_summary,
      uncertaintyNote: body.uncertainty_note,
      unresolvedReview: body.unresolved_review,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/ocia/topics') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberOciaTopics(
      env.DB,
      principal,
      url.searchParams.get('q'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/ocia/topic') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberOciaTopic(
      env.DB,
      principal,
      url.searchParams.get('topic_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/ocia/topics') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await publishMemberOciaTopic(env.DB, principal, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      summary: body.summary,
      sourcesSummary: body.sources_summary,
      accessibilityFormats: body.accessibility_formats,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/ocia/programs') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberOciaPrograms(
      env.DB,
      principal,
      url.searchParams.get('q'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/ocia/program') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberOciaProgram(
      env.DB,
      principal,
      url.searchParams.get('program_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/ocia/programs') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await publishMemberOciaProgram(env.DB, principal, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      parishLabel: body.parish_label,
      regionCode: body.region_code,
      scheduleSummary: body.schedule_summary,
      accessibilitySummary: body.accessibility_summary,
      contactSummary: body.contact_summary,
      verifiedAt: body.verified_at,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/ocia/plans') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberOciaPlans(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/ocia/plan') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberOciaPlan(
      env.DB,
      principal,
      url.searchParams.get('plan_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/ocia/plans') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberOciaPlan(env.DB, principal, {
      requestId: body.request_id,
      title: body.title,
      languagePreference: body.language_preference,
      accessibilityNeeds: body.accessibility_needs,
      interests: body.interests,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/ocia/plans/clear') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await clearMemberOciaPlan(env.DB, principal, {
      requestId: body.request_id,
      planId: body.plan_id,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/ocia/inquiries') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberOciaInquiries(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/ocia/inquiry') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberOciaInquiry(
      env.DB,
      principal,
      url.searchParams.get('inquiry_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/ocia/inquiries') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await submitMemberOciaInquiry(env.DB, principal, {
      requestId: body.request_id,
      programId: body.program_id,
      planId: body.plan_id,
      consent: body.consent,
      consentVersion: body.consent_version,
      messageSummary: body.message_summary,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/assistance-triage/requests') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberTriageRequests(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/assistance-triage/request') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberTriageRequest(
      env.DB,
      principal,
      url.searchParams.get('triage_request_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/assistance-triage/requests') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await submitMemberTriageRequest(env.DB, principal, {
      requestId: body.request_id,
      parishId: body.parish_id,
      needSummary: body.need_summary,
      safeContactPreference: body.safe_contact_preference,
      riskScreen: body.risk_screen,
      preferred_contact: body.preferred_contact,
      channel: body.channel,
      email: body.email,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/assistance-triage/ministries') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberTriageMinistries(
      env.DB,
      principal,
      url.searchParams.get('q'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/assistance-triage/ministry') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberTriageMinistry(
      env.DB,
      principal,
      url.searchParams.get('ministry_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/assistance-triage/ministries') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await publishMemberTriageMinistry(env.DB, principal, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      parishId: body.parish_id,
      displayName: body.display_name,
      serviceArea: body.service_area,
      capacityNote: body.capacity_note,
      verifiedAt: body.verified_at,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/assistance-triage/decisions') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberTriageDecisions(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/assistance-triage/decision') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberTriageDecision(
      env.DB,
      principal,
      url.searchParams.get('decision_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/assistance-triage/decisions') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await recordMemberTriageDecision(env.DB, principal, {
      requestId: body.request_id,
      triageRequestId: body.triage_request_id,
      ministryId: body.ministry_id,
      rationale: body.rationale,
      autonomous: body.autonomous,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/assistance-triage/referrals') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberTriageReferrals(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/assistance-triage/referral') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberTriageReferral(
      env.DB,
      principal,
      url.searchParams.get('referral_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/assistance-triage/referrals') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberTriageReferral(env.DB, principal, {
      requestId: body.request_id,
      triageRequestId: body.triage_request_id,
      ministryId: body.ministry_id,
      consentVersion: body.consent_version,
      sharedFields: body.shared_fields,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/assistance-triage/referrals/decide') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await decideMemberTriageReferral(env.DB, principal, {
      requestId: body.request_id,
      referralId: body.referral_id,
      decision: body.decision,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/disability-accommodation/profiles') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberAccommodateProfiles(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/disability-accommodation/profile') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberAccommodateProfile(
      env.DB,
      principal,
      url.searchParams.get('profile_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/disability-accommodation/profiles') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberAccommodateProfile(env.DB, principal, {
      requestId: body.request_id,
      preferencesSummary: body.preferences_summary,
      barriersSummary: body.barriers_summary,
      consent: body.consent,
      consentVersion: body.consent_version,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/disability-accommodation/requests') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberAccommodateRequests(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/disability-accommodation/request') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberAccommodateRequest(
      env.DB,
      principal,
      url.searchParams.get('accommodation_request_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/disability-accommodation/requests') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await submitMemberAccommodateRequest(env.DB, principal, {
      requestId: body.request_id,
      profileId: body.profile_id,
      orgId: body.org_id,
      requestSummary: body.request_summary,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/disability-accommodation/plans') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberAccommodatePlans(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/disability-accommodation/plan') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberAccommodatePlan(
      env.DB,
      principal,
      url.searchParams.get('plan_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/disability-accommodation/plans') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await recordMemberAccommodatePlan(env.DB, principal, {
      requestId: body.request_id,
      accommodationRequestId: body.accommodation_request_id,
      decision: body.decision,
      reasonSummary: body.reason_summary,
      timelineSummary: body.timeline_summary,
      autonomous: body.autonomous,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/disability-accommodation/appeals') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await appealMemberAccommodateDecision(env.DB, principal, {
      requestId: body.request_id,
      accommodationRequestId: body.accommodation_request_id,
      reasonSummary: body.reason_summary,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/disability-accommodation/resources') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberAccommodateResources(
      env.DB,
      principal,
      url.searchParams.get('q'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/disability-accommodation/resource') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberAccommodateResource(
      env.DB,
      principal,
      url.searchParams.get('resource_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/disability-accommodation/resources') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await publishMemberAccommodateResource(env.DB, principal, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      topicLabel: body.topic_label,
      formatLabel: body.format_label,
      accessibilityMetadata: body.accessibility_metadata,
      versionLabel: body.version_label,
      rightsStatus: body.rights_status,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/financial-integrity/batches') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberFinanceBatches(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/financial-integrity/batch') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberFinanceBatch(
      env.DB,
      principal,
      url.searchParams.get('batch_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/financial-integrity/batches') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await importMemberFinanceBatch(env.DB, principal, {
      requestId: body.request_id,
      orgId: body.org_id,
      periodLabel: body.period_label,
      sourceChecksum: body.source_checksum,
      transactions: body.transactions,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/financial-integrity/reports') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberFinanceReports(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/financial-integrity/report') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberFinanceReport(
      env.DB,
      principal,
      url.searchParams.get('report_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/financial-integrity/reports') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberFinanceReport(env.DB, principal, {
      requestId: body.request_id,
      batchId: body.batch_id,
      expectedInflowCents: body.expected_inflow_cents,
      expectedOutflowCents: body.expected_outflow_cents,
      autonomous: body.autonomous,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/financial-integrity/anomalies') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberFinanceAnomalies(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/financial-integrity/anomaly') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberFinanceAnomaly(
      env.DB,
      principal,
      url.searchParams.get('anomaly_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/financial-integrity/anomalies') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await flagMemberFinanceAnomaly(env.DB, principal, {
      requestId: body.request_id,
      transactionId: body.transaction_id,
      ruleVersion: body.rule_version,
      rationale: body.rationale,
      autonomous: body.autonomous,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/financial-integrity/anomalies/resolve') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await resolveMemberFinanceAnomaly(env.DB, principal, {
      requestId: body.request_id,
      anomalyId: body.anomaly_id,
      decision: body.decision,
      explanation: body.explanation,
      autonomous: body.autonomous,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/financial-integrity/funds') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberFinanceFunds(
      env.DB,
      principal,
      url.searchParams.get('q'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/financial-integrity/fund') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberFinanceFund(
      env.DB,
      principal,
      url.searchParams.get('fund_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/financial-integrity/fund/activity') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    if (!principal.roles?.includes('OWNER_SUPERADMIN')) throw new HttpError(403, 'Owner authorization required');
    const allowed = new Set(['fund_id', 'storefront_key', 'storefront', 'payment_executed', 'live_email_sent']);
    for (const key of url.searchParams.keys()) {
      if (key === 'photo' || key === 'file' || key === 'object_key') throw new HttpError(400, 'Photos and files stay off');
      if (!allowed.has(key)) throw new HttpError(404, 'Not found');
    }
    const storefrontKey = url.searchParams.get('storefront_key') || url.searchParams.get('storefront');
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
      throw new HttpError(403, 'Hebrew/Jewish goods are not available');
    }
    if (url.searchParams.get('payment_executed') === 'true' || url.searchParams.get('live_email_sent') === 'true') {
      throw new HttpError(400, 'Payment and live email stay off');
    }
    const fundId = url.searchParams.get('fund_id');
    if (typeof fundId !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(fundId)) {
      throw new HttpError(400, 'Fund is invalid');
    }
    const activity = await getDesignatedFundActivity(env.DB, fundId, {
      subject: principal.subject,
      ownerSubject: principal.subject
    });
    return publicJson({
      fund_id: activity.fund_id,
      status: activity.status,
      activity_count: activity.activity.length,
      mismatch_review_required: activity.mismatch_review_required === true,
      silent_move_allowed: false,
      payment_executed: false,
      catalog_published: false,
      live_email_sent: false,
      faith_inferred: false,
      theology_decided: false
    }, 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/financial-integrity/funds') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await registerMemberFinanceFund(env.DB, principal, {
      requestId: body.request_id,
      orgId: body.org_id,
      publicSlug: body.public_slug,
      title: body.title,
      restrictionVersion: body.restriction_version,
      restrictionSummary: body.restriction_summary,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/ecumenical-research/projects') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberEcumenicalProjects(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/ecumenical-research/project') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberEcumenicalProject(
      env.DB,
      principal,
      url.searchParams.get('project_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/ecumenical-research/projects') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await openMemberEcumenicalProject(env.DB, principal, {
      requestId: body.request_id,
      title: body.title,
      topicSummary: body.topic_summary,
      traditions: body.traditions,
      autonomous: body.autonomous,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/ecumenical-research/sources') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberEcumenicalSources(
      env.DB,
      principal,
      url.searchParams.get('q'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/ecumenical-research/source') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberEcumenicalSource(
      env.DB,
      principal,
      url.searchParams.get('source_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/ecumenical-research/sources') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await publishMemberEcumenicalSource(env.DB, principal, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      traditionLabel: body.tradition_label,
      title: body.title,
      issuerLabel: body.issuer_label,
      editionLabel: body.edition_label,
      locator: body.locator,
      verified: body.verified,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/ecumenical-research/reviews') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberEcumenicalReviews(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/ecumenical-research/review') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberEcumenicalReview(
      env.DB,
      principal,
      url.searchParams.get('review_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/ecumenical-research/reviews') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await recordMemberEcumenicalReview(env.DB, principal, {
      requestId: body.request_id,
      projectId: body.project_id,
      traditionScope: body.tradition_scope,
      decision: body.decision,
      rationale: body.rationale,
      autonomous: body.autonomous,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/ai-literacy/courses') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberLiteracyCourses(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/ai-literacy/course') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberLiteracyCourse(
      env.DB,
      principal,
      url.searchParams.get('course_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/ai-literacy/courses') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await publishMemberLiteracyCourse(env.DB, principal, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      title: body.title,
      objectivesSummary: body.objectives_summary,
      sourcesSummary: body.sources_summary,
      autonomous: body.autonomous,
      conformityScore: body.conformity_score,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/ai-literacy/lessons') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberLiteracyLessons(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/ai-literacy/lesson') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberLiteracyLesson(
      env.DB,
      principal,
      url.searchParams.get('lesson_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/ai-literacy/lessons') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await publishMemberLiteracyLesson(env.DB, principal, {
      requestId: body.request_id,
      courseId: body.course_id,
      lessonOrder: body.lesson_order,
      title: body.title,
      contentSummary: body.content_summary,
      ethicalLimitsSummary: body.ethical_limits_summary,
      autonomous: body.autonomous,
      conformityScore: body.conformity_score,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/ai-literacy/exercises') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberLiteracyExercises(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/ai-literacy/exercise') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberLiteracyExercise(
      env.DB,
      principal,
      url.searchParams.get('exercise_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/ai-literacy/exercises') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await publishMemberLiteracyExercise(env.DB, principal, {
      requestId: body.request_id,
      lessonId: body.lesson_id,
      title: body.title,
      scenarioSummary: body.scenario_summary,
      syntheticOnly: body.synthetic_only,
      autonomous: body.autonomous,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/ai-literacy/attempts') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberLiteracyAttempts(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/ai-literacy/attempt') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberLiteracyAttempt(
      env.DB,
      principal,
      url.searchParams.get('attempt_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/ai-literacy/attempts') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await submitMemberLiteracyAttempt(env.DB, principal, {
      requestId: body.request_id,
      exerciseId: body.exercise_id,
      critiqueSummary: body.critique_summary,
      uncertaintyNote: body.uncertainty_note,
      recognizedFabricatedCitation: body.recognized_fabricated_citation,
      autonomous: body.autonomous,
      conformityScore: body.conformity_score,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/institute-knowledge/institutes') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberInstitutes(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/institute-knowledge/institute') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberInstitute(
      env.DB,
      principal,
      url.searchParams.get('institute_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/institute-knowledge/institutes') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await registerMemberInstitute(env.DB, principal, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      name: body.name,
      communityLabel: body.community_label,
      autonomous: body.autonomous,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/institute-knowledge/collections') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberInstituteCollections(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/institute-knowledge/collection') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberInstituteCollection(
      env.DB,
      principal,
      url.searchParams.get('collection_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/institute-knowledge/collections') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberInstituteCollection(env.DB, principal, {
      requestId: body.request_id,
      instituteId: body.institute_id,
      title: body.title,
      scopeNote: body.scope_note,
      accessClass: body.access_class,
      autonomous: body.autonomous,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/institute-knowledge/records') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberInstituteRecords(
      env.DB,
      principal,
      {
        q: url.searchParams.get('q'),
        instituteId: url.searchParams.get('institute_id')
      },
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/institute-knowledge/record') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberInstituteRecord(
      env.DB,
      principal,
      url.searchParams.get('record_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/institute-knowledge/records') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberInstituteRecord(env.DB, principal, {
      requestId: body.request_id,
      instituteId: body.institute_id,
      collectionId: body.collection_id,
      publicIdentifier: body.public_identifier,
      title: body.title,
      provenanceSummary: body.provenance_summary,
      accessClass: body.access_class,
      approved: body.approved,
      autonomous: body.autonomous,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/institute-knowledge/contributions') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberInstituteContributions(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/institute-knowledge/contribution') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberInstituteContribution(
      env.DB,
      principal,
      url.searchParams.get('contribution_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/institute-knowledge/contributions') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await submitMemberInstituteContribution(env.DB, principal, {
      requestId: body.request_id,
      instituteId: body.institute_id,
      title: body.title,
      summary: body.summary,
      consentVersion: body.consent_version,
      selfPublish: body.self_publish,
      autonomous: body.autonomous,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/institute-knowledge/preservation') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberInstituteEvents(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/institute-knowledge/event') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberInstituteEvent(
      env.DB,
      principal,
      url.searchParams.get('event_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/institute-knowledge/preservation') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await recordMemberInstituteEvent(env.DB, principal, {
      requestId: body.request_id,
      contributionId: body.contribution_id,
      eventType: body.event_type,
      beforeChecksum: body.before_checksum,
      afterChecksum: body.after_checksum,
      autonomous: body.autonomous,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/crisis-coordination/reports') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberCrisisReports(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/crisis-coordination/report') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberCrisisReport(
      env.DB,
      principal,
      url.searchParams.get('report_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/crisis-coordination/reports') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await submitMemberCrisisReport(env.DB, principal, {
      requestId: body.request_id,
      organizationLabel: body.organization_label,
      category: body.category,
      factualSummary: body.factual_summary,
      imminentDanger: body.imminent_danger,
      autonomous: body.autonomous,
      emergencyDispatch: body.emergency_dispatch,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      preferred_contact: body.preferred_contact,
      channel: body.channel,
      email: body.email,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/crisis-coordination/incidents') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberCrisisIncidents(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/crisis-coordination/incident') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberCrisisIncident(
      env.DB,
      principal,
      url.searchParams.get('incident_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/crisis-coordination/incidents') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await declareMemberCrisisIncident(env.DB, principal, {
      requestId: body.request_id,
      reportId: body.report_id,
      mode: body.mode,
      severity: body.severity,
      autonomous: body.autonomous,
      emergencyDispatch: body.emergency_dispatch,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/crisis-coordination/alerts') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberCrisisAlerts(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/crisis-coordination/alert') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberCrisisAlert(
      env.DB,
      principal,
      url.searchParams.get('alert_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/crisis-coordination/alerts') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await queueMemberCrisisAlert(env.DB, principal, {
      requestId: body.request_id,
      incidentId: body.incident_id,
      messageSummary: body.message_summary,
      audienceSummary: body.audience_summary,
      approved: body.approved,
      forceRealAudience: body.force_real_audience,
      automationSend: body.automation_send,
      autonomous: body.autonomous,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      preferred_contact: body.preferred_contact,
      channel: body.channel,
      email: body.email,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/crisis-coordination/tasks') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberCrisisTasks(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/crisis-coordination/task') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberCrisisTask(
      env.DB,
      principal,
      url.searchParams.get('task_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/crisis-coordination/tasks') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await assignMemberCrisisTask(env.DB, principal, {
      requestId: body.request_id,
      incidentId: body.incident_id,
      assigneeSubject: body.assignee_subject,
      instructionSummary: body.instruction_summary,
      autonomous: body.autonomous,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/clergy-office/offices') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberClergyOffices(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/clergy-office/office') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberClergyOffice(
      env.DB,
      principal,
      url.searchParams.get('office_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/clergy-office/offices') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await registerMemberClergyOffice(env.DB, principal, {
      requestId: body.request_id,
      publicSlug: body.public_slug,
      name: body.name,
      autonomous: body.autonomous,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/clergy-office/appointments') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberClergyAppointments(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/clergy-office/appointment') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberClergyAppointment(
      env.DB,
      principal,
      url.searchParams.get('appointment_request_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/clergy-office/appointments') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await submitMemberClergyAppointment(env.DB, principal, {
      requestId: body.request_id,
      officeId: body.office_id,
      requestType: body.request_type,
      preferredWindowSummary: body.preferred_window_summary,
      autonomous: body.autonomous,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      preferred_contact: body.preferred_contact,
      channel: body.channel,
      email: body.email,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/clergy-office/offers') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberClergyOffers(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/clergy-office/offer') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberClergyOffer(
      env.DB,
      principal,
      url.searchParams.get('offer_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/clergy-office/offers') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await offerMemberClergyTime(env.DB, principal, {
      requestId: body.request_id,
      appointmentRequestId: body.appointment_request_id,
      startsAt: body.starts_at,
      endsAt: body.ends_at,
      expiresAt: body.expires_at,
      autonomous: body.autonomous,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/clergy-office/accept') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await acceptMemberClergyOffer(env.DB, principal, {
      requestId: body.request_id,
      offerId: body.offer_id,
      autonomous: body.autonomous,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/clergy-office/correspondence') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberClergyCorrespondence(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/clergy-office/item') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberClergyCorrespondence(
      env.DB,
      principal,
      url.searchParams.get('correspondence_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/clergy-office/correspondence') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberClergyCorrespondence(env.DB, principal, {
      requestId: body.request_id,
      officeId: body.office_id,
      subjectSummary: body.subject_summary,
      confidentiality: body.confidentiality,
      assigneeSubject: body.assignee_subject,
      autonomous: body.autonomous,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      preferred_contact: body.preferred_contact,
      channel: body.channel,
      email: body.email,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/clergy-office/drafts') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberClergyDrafts(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/clergy-office/draft') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberClergyDraft(
      env.DB,
      principal,
      url.searchParams.get('draft_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/clergy-office/drafts') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberClergyDraft(env.DB, principal, {
      requestId: body.request_id,
      correspondenceId: body.correspondence_id,
      templateVersion: body.template_version,
      draftSummary: body.draft_summary,
      autonomousSend: body.autonomous_send,
      autonomous: body.autonomous,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      preferred_contact: body.preferred_contact,
      channel: body.channel,
      email: body.email,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/clergy-office/tasks') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberClergyTasks(
      env.DB,
      principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/clergy-office/task') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberClergyTask(
      env.DB,
      principal,
      url.searchParams.get('task_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'POST' && url.pathname === '/api/app/clergy-office/tasks') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberClergyTask(env.DB, principal, {
      requestId: body.request_id,
      officeId: body.office_id,
      title: body.title,
      recurrenceRule: body.recurrence_rule,
      autonomous: body.autonomous,
      photo: body.photo,
      image: body.image,
      file: body.file,
      object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {
      'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'
    });
  }
  if (request.method === 'GET' && url.pathname === '/api/app/seminary-formation/programs') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberSeminaryPrograms(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/seminary-formation/program') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberSeminaryProgram(
      env.DB, principal, url.searchParams.get('program_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/seminary-formation/programs') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await publishMemberSeminaryProgram(env.DB, principal, {
      requestId: body.request_id, publicSlug: body.public_slug, title: body.title,
      curriculumSummary: body.curriculum_summary, vocationScore: body.vocation_score,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/seminary-formation/enrollments') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberSeminaryEnrollments(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/seminary-formation/enrollment') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberSeminaryEnrollment(
      env.DB, principal, url.searchParams.get('enrollment_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/seminary-formation/enrollments') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await enrollMemberSeminaryLearner(env.DB, principal, {
      requestId: body.request_id, programId: body.program_id, learnerSubject: body.learner_subject,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/seminary-formation/modules') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberSeminaryModules(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/seminary-formation/module') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberSeminaryModule(
      env.DB, principal, url.searchParams.get('module_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/seminary-formation/modules') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await publishMemberSeminaryModule(env.DB, principal, {
      requestId: body.request_id, programId: body.program_id, moduleOrder: body.module_order,
      title: body.title, readingsSummary: body.readings_summary, dueAt: body.due_at,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/seminary-formation/assignments') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberSeminaryAssignments(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/seminary-formation/assignment') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberSeminaryAssignment(
      env.DB, principal, url.searchParams.get('assignment_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/seminary-formation/assignments') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await assignMemberSeminaryWork(env.DB, principal, {
      requestId: body.request_id, enrollmentId: body.enrollment_id, formatorSubject: body.formator_subject,
      title: body.title, instructionsSummary: body.instructions_summary,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/seminary-formation/submissions') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberSeminarySubmissions(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/seminary-formation/submission') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberSeminarySubmission(
      env.DB, principal, url.searchParams.get('submission_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/seminary-formation/submissions') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await submitMemberSeminaryAssignment(env.DB, principal, {
      requestId: body.request_id, assignmentId: body.assignment_id, evidenceSummary: body.evidence_summary,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/seminary-formation/reviews') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberSeminaryReviews(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/seminary-formation/review') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberSeminaryReview(
      env.DB, principal, url.searchParams.get('review_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/seminary-formation/reviews') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await recordMemberSeminaryReview(env.DB, principal, {
      requestId: body.request_id, assignmentId: body.assignment_id, feedbackSummary: body.feedback_summary,
      aiCompleted: body.ai_completed, autonomous: body.autonomous, photo: body.photo,
      image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/seminary-formation/resources') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberSeminaryResources(
      env.DB, principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront'),
      url.searchParams.get('q')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/seminary-formation/resource') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberSeminaryResource(
      env.DB, principal, url.searchParams.get('resource_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/seminary-formation/resources') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await publishMemberSeminaryResource(env.DB, principal, {
      requestId: body.request_id, publicSlug: body.public_slug, title: body.title, citation: body.citation,
      licenseStatus: body.license_status, accessClass: body.access_class,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/archive-verification/archives') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberArchives(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/archive-verification/archive') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberArchive(
      env.DB, principal, url.searchParams.get('archive_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/archive-verification/archives') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await registerMemberArchive(env.DB, principal, {
      requestId: body.request_id, publicSlug: body.public_slug, title: body.title,
      holdingSummary: body.holding_summary, autonomous: body.autonomous, photo: body.photo,
      image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/archive-verification/documents') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberArchiveDocuments(
      env.DB, principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront'),
      url.searchParams.get('archive_id'),
      url.searchParams.get('q')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/archive-verification/document') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberArchiveDocument(
      env.DB, principal, url.searchParams.get('document_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/archive-verification/documents') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await publishMemberArchiveDocument(env.DB, principal, {
      requestId: body.request_id, archiveId: body.archive_id, publicReference: body.public_reference,
      title: body.title, provenanceSummary: body.provenance_summary, accessClass: body.access_class,
      sourceImageHash: body.source_image_hash, verified: body.verified, autonomous: body.autonomous,
      photo: body.photo, image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/archive-verification/segments') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberArchiveSegments(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/archive-verification/segment') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberArchiveSegment(
      env.DB, principal, url.searchParams.get('segment_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/archive-verification/segments') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberArchiveSegment(env.DB, principal, {
      requestId: body.request_id, documentId: body.document_id, regionLabel: body.region_label,
      methodLabel: body.method_label, textSummary: body.text_summary,
      uncertaintyNote: body.uncertainty_note, sourceImageHash: body.source_image_hash,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/archive-verification/review') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberArchiveReview(
      env.DB, principal, url.searchParams.get('review_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/archive-verification/verify') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await verifyMemberArchiveSegment(env.DB, principal, {
      requestId: body.request_id, segmentId: body.segment_id, rationale: body.rationale,
      humanVerified: body.human_verified, autonomous: body.autonomous, photo: body.photo,
      image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/archive-verification/inconsistencies') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberArchiveInconsistencies(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/archive-verification/inconsistency') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberArchiveInconsistency(
      env.DB, principal, url.searchParams.get('inconsistency_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/archive-verification/inconsistencies') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberArchiveInconsistency(env.DB, principal, {
      requestId: body.request_id, documentId: body.document_id,
      leftAssertionSummary: body.left_assertion_summary, rightAssertionSummary: body.right_assertion_summary,
      uncertaintyNote: body.uncertainty_note, presentedAsFact: body.presented_as_fact,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/archive-verification/classify') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await classifyMemberArchiveInconsistency(env.DB, principal, {
      requestId: body.request_id, inconsistencyId: body.inconsistency_id, decision: body.decision,
      rationale: body.rationale, autonomous: body.autonomous, photo: body.photo, image: body.image,
      file: body.file, object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/heritage-preservation/sites') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberHeritageSites(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/heritage-preservation/site') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberHeritageSite(
      env.DB, principal, url.searchParams.get('site_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/heritage-preservation/sites') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await registerMemberHeritageSite(env.DB, principal, {
      requestId: body.request_id, publicSlug: body.public_slug, title: body.title,
      siteType: body.site_type, provenanceSummary: body.provenance_summary,
      locationClass: body.location_class, publicLocationSummary: body.public_location_summary,
      restrictedLocationNote: body.restricted_location_note, status: body.status,
      verified: body.verified, treatmentByModel: body.treatment_by_model,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/heritage-preservation/artifacts') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberHeritageArtifacts(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/heritage-preservation/artifact') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberHeritageArtifact(
      env.DB, principal, url.searchParams.get('artifact_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/heritage-preservation/artifacts') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await registerMemberHeritageArtifact(env.DB, principal, {
      requestId: body.request_id, siteId: body.site_id, publicSlug: body.public_slug,
      title: body.title, custodySummary: body.custody_summary, status: body.status,
      verified: body.verified, autonomous: body.autonomous, photo: body.photo,
      image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/heritage-preservation/needs') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberHeritageNeeds(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/heritage-preservation/need') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberHeritageNeed(
      env.DB, principal, url.searchParams.get('need_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/heritage-preservation/needs') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await reportMemberHeritageNeed(env.DB, principal, {
      requestId: body.request_id, siteId: body.site_id, artifactId: body.artifact_id,
      needSummary: body.need_summary, treatmentByModel: body.treatment_by_model,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/heritage-preservation/transition') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberHeritageTransition(
      env.DB, principal, url.searchParams.get('transition_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/heritage-preservation/transition') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await transitionMemberHeritageNeed(env.DB, principal, {
      requestId: body.request_id, needId: body.need_id, toStatus: body.to_status,
      rationale: body.rationale, treatmentByModel: body.treatment_by_model,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/heritage-preservation/inventories') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberHeritageInventories(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/heritage-preservation/inventory') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberHeritageInventory(
      env.DB, principal, url.searchParams.get('run_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/heritage-preservation/inventories') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await openMemberHeritageInventory(env.DB, principal, {
      requestId: body.request_id, siteId: body.site_id, runLabel: body.run_label,
      snapshotAt: body.snapshot_at, autonomous: body.autonomous, photo: body.photo,
      image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/heritage-preservation/entries') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberHeritageEntries(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/heritage-preservation/entry') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberHeritageEntry(
      env.DB, principal, url.searchParams.get('entry_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/heritage-preservation/entries') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await addMemberHeritageEntry(env.DB, principal, {
      requestId: body.request_id, runId: body.run_id, artifactId: body.artifact_id,
      custodyState: body.custody_state, noteSummary: body.note_summary,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/curial-drafting/matters') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberCurialMatters(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/curial-drafting/matter') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberCurialMatter(
      env.DB, principal, url.searchParams.get('matter_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/curial-drafting/matters') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await openMemberCurialMatter(env.DB, principal, {
      requestId: body.request_id, publicSlug: body.public_slug, title: body.title,
      jurisdictionLabel: body.jurisdiction_label, autonomous: body.autonomous,
      photo: body.photo, image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/curial-drafting/drafts') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberCurialDrafts(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/curial-drafting/draft') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberCurialDraft(
      env.DB, principal, url.searchParams.get('draft_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/curial-drafting/drafts') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberCurialDraft(env.DB, principal, {
      requestId: body.request_id, matterId: body.matter_id, title: body.title,
      bodySummary: body.body_summary, representedAsIssued: body.represented_as_issued,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/curial-drafting/revisions') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberCurialRevisions(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/curial-drafting/revision') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberCurialRevision(
      env.DB, principal, url.searchParams.get('revision_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/curial-drafting/revisions') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await addMemberCurialRevision(env.DB, principal, {
      requestId: body.request_id, draftId: body.draft_id, bodySummary: body.body_summary,
      representedAsIssued: body.represented_as_issued, autonomous: body.autonomous,
      photo: body.photo, image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/curial-drafting/precedents') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberCurialPrecedents(
      env.DB, principal,
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront'),
      url.searchParams.get('q')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/curial-drafting/precedent') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberCurialPrecedent(
      env.DB, principal, url.searchParams.get('precedent_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/curial-drafting/precedents') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await publishMemberCurialPrecedent(env.DB, principal, {
      requestId: body.request_id, publicSlug: body.public_slug, title: body.title,
      issuerLabel: body.issuer_label, jurisdictionLabel: body.jurisdiction_label,
      effectiveStatus: body.effective_status, snippetSummary: body.snippet_summary,
      bindingDetermination: body.binding_determination, autonomous: body.autonomous,
      photo: body.photo, image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/curial-drafting/findings') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberCurialFindings(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/curial-drafting/finding') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberCurialFinding(
      env.DB, principal, url.searchParams.get('finding_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/curial-drafting/findings') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberCurialFinding(env.DB, principal, {
      requestId: body.request_id, draftId: body.draft_id, findingType: body.finding_type,
      findingSummary: body.finding_summary, evidenceSummary: body.evidence_summary,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/curial-drafting/resolve') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await resolveMemberCurialFinding(env.DB, principal, {
      requestId: body.request_id, findingId: body.finding_id, status: body.status,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/archive-rights/works') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberRightsWorks(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/archive-rights/work') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberRightsWork(
      env.DB, principal, url.searchParams.get('work_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/archive-rights/works') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await registerMemberRightsWork(env.DB, principal, {
      requestId: body.request_id, publicSlug: body.public_slug, title: body.title,
      workType: body.work_type, creatorLabel: body.creator_label, autonomous: body.autonomous,
      photo: body.photo, image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/archive-rights/assertions') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberRightsAssertions(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/archive-rights/assertion') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberRightsAssertion(
      env.DB, principal, url.searchParams.get('assertion_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/archive-rights/assertions') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await assertMemberRightsOwnership(env.DB, principal, {
      requestId: body.request_id, workId: body.work_id, candidateOwnerLabel: body.candidate_owner_label,
      rightType: body.right_type, basisSummary: body.basis_summary,
      legalOwnershipClaimed: body.legal_ownership_claimed, autonomous: body.autonomous,
      photo: body.photo, image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/archive-rights/evidence') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberRightsEvidence(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/archive-rights/record') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberRightsEvidence(
      env.DB, principal, url.searchParams.get('evidence_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/archive-rights/evidence') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await addMemberRightsEvidence(env.DB, principal, {
      requestId: body.request_id, assertionId: body.assertion_id, evidenceSummary: body.evidence_summary,
      sourceCitation: body.source_citation, reliabilityNote: body.reliability_note,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/archive-rights/review') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await reviewMemberRightsAssertion(env.DB, principal, {
      requestId: body.request_id, assertionId: body.assertion_id, status: body.status,
      legalOwnershipClaimed: body.legal_ownership_claimed, autonomous: body.autonomous,
      photo: body.photo, image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/archive-rights/permissions') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberRightsPermissions(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/archive-rights/permission') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberRightsPermission(
      env.DB, principal, url.searchParams.get('permission_request_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/archive-rights/permissions') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await openMemberRightsPermission(env.DB, principal, {
      requestId: body.request_id, workId: body.work_id, intendedUseSummary: body.intended_use_summary,
      territoryLabel: body.territory_label, termLabel: body.term_label, mediaLabel: body.media_label,
      audienceLabel: body.audience_label, autonomous: body.autonomous, photo: body.photo,
      image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/archive-rights/messages') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberRightsMessages(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/archive-rights/message') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberRightsMessage(
      env.DB, principal, url.searchParams.get('message_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/archive-rights/messages') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await addMemberRightsMessage(env.DB, principal, {
      requestId: body.request_id, permissionRequestId: body.permission_request_id,
      messageSummary: body.message_summary, autonomous: body.autonomous, photo: body.photo,
      image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/archive-rights/decide') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await decideMemberRightsPermission(env.DB, principal, {
      requestId: body.request_id, permissionRequestId: body.permission_request_id,
      status: body.status, autonomous: body.autonomous, photo: body.photo, image: body.image,
      file: body.file, object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/archive-rights/licenses') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberRightsLicenses(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/archive-rights/license') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberRightsLicense(
      env.DB, principal, url.searchParams.get('license_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/archive-rights/licenses') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await registerMemberRightsLicense(env.DB, principal, {
      requestId: body.request_id, workId: body.work_id, title: body.title,
      partyLabel: body.party_label, status: body.status, autonomous: body.autonomous,
      photo: body.photo, image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/archive-rights/terms') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberRightsTerms(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/archive-rights/term') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberRightsTerm(
      env.DB, principal, url.searchParams.get('term_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/archive-rights/terms') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await addMemberRightsTerm(env.DB, principal, {
      requestId: body.request_id, licenseId: body.license_id, termSummary: body.term_summary,
      restrictionClass: body.restriction_class, clauseCitation: body.clause_citation,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/archive-rights/checks') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberRightsChecks(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/archive-rights/check') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberRightsCheck(
      env.DB, principal, url.searchParams.get('use_check_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/archive-rights/checks') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await runMemberRightsCheck(env.DB, principal, {
      requestId: body.request_id, licenseId: body.license_id, proposedUseSummary: body.proposed_use_summary,
      legalGuarantee: body.legal_guarantee, autonomous: body.autonomous, photo: body.photo,
      image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/appointment-dossiers/dossiers') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberAppointmentDossiers(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/appointment-dossiers/dossier') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberAppointmentDossier(
      env.DB, principal, url.searchParams.get('dossier_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/appointment-dossiers/dossiers') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await openMemberAppointmentDossier(env.DB, principal, {
      requestId: body.request_id, opaqueReference: body.opaque_reference, purposeSummary: body.purpose_summary,
      processTypeLabel: body.process_type_label, classificationLabel: body.classification_label,
      competentAuthorityLabel: body.competent_authority_label, suitabilityScored: body.suitability_scored,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/appointment-dossiers/documents') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberAppointmentDocuments(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/appointment-dossiers/document') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberAppointmentDocument(
      env.DB, principal, url.searchParams.get('document_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/appointment-dossiers/documents') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await addMemberAppointmentDocument(env.DB, principal, {
      requestId: body.request_id, dossierId: body.dossier_id, documentClass: body.document_class,
      provenanceSummary: body.provenance_summary, status: body.status, autonomous: body.autonomous,
      photo: body.photo, image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/appointment-dossiers/grants') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberAppointmentGrants(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/appointment-dossiers/grant') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberAppointmentGrant(
      env.DB, principal, url.searchParams.get('grant_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/appointment-dossiers/grants') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await grantMemberAppointmentAccess(env.DB, principal, {
      requestId: body.request_id, dossierId: body.dossier_id, granteeSubject: body.grantee_subject,
      grantScope: body.grant_scope, autonomous: body.autonomous, photo: body.photo, image: body.image,
      file: body.file, object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/appointment-dossiers/requirement-sets') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberAppointmentRequirementSets(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/appointment-dossiers/requirement-set') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberAppointmentRequirementSet(
      env.DB, principal, url.searchParams.get('requirement_set_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/appointment-dossiers/requirement-sets') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await approveMemberAppointmentRequirementSet(env.DB, principal, {
      requestId: body.request_id, publicSlug: body.public_slug, title: body.title,
      processTypeLabel: body.process_type_label, humanApproved: body.human_approved,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/appointment-dossiers/findings') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberAppointmentFindings(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/appointment-dossiers/finding') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberAppointmentFinding(
      env.DB, principal, url.searchParams.get('finding_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/appointment-dossiers/findings') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await recordMemberAppointmentFinding(env.DB, principal, {
      requestId: body.request_id, dossierId: body.dossier_id, requirementSetId: body.requirement_set_id,
      documentClass: body.document_class, findingStatus: body.finding_status,
      evidenceSummary: body.evidence_summary, suitabilityInferred: body.suitability_inferred,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/appointment-dossiers/stages') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberAppointmentStages(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/appointment-dossiers/stage') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberAppointmentStage(
      env.DB, principal, url.searchParams.get('stage_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/appointment-dossiers/stages') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await openMemberAppointmentStage(env.DB, principal, {
      requestId: body.request_id, dossierId: body.dossier_id, stageLabel: body.stage_label,
      dueAtLabel: body.due_at_label, assigneeSubject: body.assignee_subject,
      conclusionExposed: body.conclusion_exposed, autonomous: body.autonomous, photo: body.photo,
      image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/appointment-dossiers/transitions') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberAppointmentTransitions(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/appointment-dossiers/transition') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberAppointmentTransition(
      env.DB, principal, url.searchParams.get('transition_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/appointment-dossiers/transitions') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await transitionMemberAppointmentStage(env.DB, principal, {
      requestId: body.request_id, stageId: body.stage_id, toStatus: body.to_status,
      actorSubject: body.actor_subject, reasonSummary: body.reason_summary,
      conclusionExposed: body.conclusion_exposed, autonomous: body.autonomous, photo: body.photo,
      image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/appointment-dossiers/queue') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberAppointmentQueue(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/synodal-consultation/consultations') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberSynodConsultations(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/synodal-consultation/consultation') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberSynodConsultation(
      env.DB, principal, url.searchParams.get('consultation_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/synodal-consultation/consultations') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await openMemberSynodConsultation(env.DB, principal, {
      requestId: body.request_id, publicSlug: body.public_slug, title: body.title,
      purposeSummary: body.purpose_summary, participationMode: body.participation_mode,
      faithInferred: body.faith_inferred, autonomous: body.autonomous, photo: body.photo,
      image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/synodal-consultation/grants') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberSynodGrants(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/synodal-consultation/grant') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberSynodGrant(
      env.DB, principal, url.searchParams.get('grant_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/synodal-consultation/grants') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await grantMemberSynodParticipation(env.DB, principal, {
      requestId: body.request_id, consultationId: body.consultation_id,
      participantSubject: body.participant_subject, autonomous: body.autonomous,
      photo: body.photo, image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/synodal-consultation/responses') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberSynodResponses(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/synodal-consultation/response') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberSynodResponse(
      env.DB, principal, url.searchParams.get('response_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/synodal-consultation/responses') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await submitMemberSynodResponse(env.DB, principal, {
      requestId: body.request_id, consultationId: body.consultation_id,
      participantSubject: body.participant_subject, answerSummary: body.answer_summary,
      privacyChoice: body.privacy_choice, autonomous: body.autonomous, photo: body.photo,
      image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/synodal-consultation/withdraw') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await withdrawMemberSynodResponse(env.DB, principal, {
      requestId: body.request_id, responseId: body.response_id, autonomous: body.autonomous,
      photo: body.photo, image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/synodal-consultation/materials') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberSynodMaterials(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/synodal-consultation/material') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberSynodMaterial(
      env.DB, principal, url.searchParams.get('material_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/synodal-consultation/materials') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await publishMemberSynodMaterial(env.DB, principal, {
      requestId: body.request_id, consultationId: body.consultation_id, publicSlug: body.public_slug,
      title: body.title, sourceLabel: body.source_label, languageTag: body.language_tag,
      bodySummary: body.body_summary, status: body.status, autonomous: body.autonomous,
      photo: body.photo, image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/synodal-consultation/progress') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberSynodProgress(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/synodal-consultation/progress-record') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberSynodProgress(
      env.DB, principal, url.searchParams.get('progress_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/synodal-consultation/progress') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await recordMemberSynodProgress(env.DB, principal, {
      requestId: body.request_id, materialId: body.material_id,
      participantSubject: body.participant_subject, progressPercent: body.progress_percent,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/synodal-consultation/synthesis') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberSynodSynthesis(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/synodal-consultation/synthesis-run') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberSynodSynthesis(
      env.DB, principal, url.searchParams.get('synthesis_run_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/synodal-consultation/synthesis') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberSynodSynthesis(env.DB, principal, {
      requestId: body.request_id, consultationId: body.consultation_id,
      methodSummary: body.method_summary, coverageSummary: body.coverage_summary,
      minorityThemesSummary: body.minority_themes_summary, themeLabel: body.theme_label,
      themeSummary: body.theme_summary, sourceLinkSummary: body.source_link_summary,
      aiFinalConclusion: body.ai_final_conclusion, humanApproved: body.human_approved,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/synodal-consultation/approve') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await approveMemberSynodSynthesis(env.DB, principal, {
      requestId: body.request_id, synthesisRunId: body.synthesis_run_id,
      humanApproved: body.human_approved, aiFinalConclusion: body.ai_final_conclusion,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/canon-law/sources') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberCanonSources(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/canon-law/source') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberCanonSource(
      env.DB, principal, url.searchParams.get('source_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/canon-law/sources') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await publishMemberCanonSource(env.DB, principal, {
      requestId: body.request_id, publicSlug: body.public_slug, title: body.title,
      jurisdictionLabel: body.jurisdiction_label, versionLabel: body.version_label,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/canon-law/provisions') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberCanonProvisions(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/canon-law/provision') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberCanonProvision(
      env.DB, principal, url.searchParams.get('provision_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/canon-law/provisions') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await addMemberCanonProvision(env.DB, principal, {
      requestId: body.request_id, sourceId: body.source_id, citationLabel: body.citation_label,
      topicLabel: body.topic_label, snippetSummary: body.snippet_summary, autonomous: body.autonomous,
      photo: body.photo, image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/canon-law/search') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberCanonSearchRuns(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/canon-law/search-run') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberCanonSearchRun(
      env.DB, principal, url.searchParams.get('search_run_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/canon-law/search') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await searchMemberCanonLaw(env.DB, principal, {
      requestId: body.request_id, q: body.q, jurisdictionLabel: body.jurisdiction_label,
      asOfLabel: body.as_of_label, autonomous: body.autonomous, photo: body.photo,
      image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/canon-law/jurisprudence') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberCanonJurisprudence(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/canon-law/decision') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberCanonJurisprudence(
      env.DB, principal, url.searchParams.get('jurisprudence_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/canon-law/jurisprudence') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await publishMemberCanonJurisprudence(env.DB, principal, {
      requestId: body.request_id, publicSlug: body.public_slug, tribunalLabel: body.tribunal_label,
      decisionDateLabel: body.decision_date_label, proceduralPosture: body.procedural_posture,
      stableLocator: body.stable_locator, treatmentSummary: body.treatment_summary,
      accessClass: body.access_class, autonomous: body.autonomous, photo: body.photo,
      image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/canon-law/matters') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberCanonMatters(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/canon-law/matter') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberCanonMatter(
      env.DB, principal, url.searchParams.get('matter_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/canon-law/matters') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await openMemberCanonMatter(env.DB, principal, {
      requestId: body.request_id, publicSlug: body.public_slug, title: body.title,
      documentVersionLabel: body.document_version_label, autonomous: body.autonomous,
      photo: body.photo, image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/canon-law/flags') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberCanonFlags(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/canon-law/flag') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberCanonFlag(
      env.DB, principal, url.searchParams.get('flag_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/canon-law/flags') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberCanonFlag(env.DB, principal, {
      requestId: body.request_id, matterId: body.matter_id, issueSummary: body.issue_summary,
      evidenceSummary: body.evidence_summary, isFinding: body.is_finding, autonomous: body.autonomous,
      photo: body.photo, image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/canon-law/dispose') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await disposeMemberCanonFlag(env.DB, principal, {
      requestId: body.request_id, flagId: body.flag_id, status: body.status,
      isFinding: body.is_finding, autonomous: body.autonomous, photo: body.photo,
      image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/homily-research/editions') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberHomilyEditions(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/homily-research/edition') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberHomilyEdition(
      env.DB, principal, url.searchParams.get('edition_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/homily-research/editions') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await publishMemberHomilyEdition(env.DB, principal, {
      requestId: body.request_id, publicSlug: body.public_slug, title: body.title,
      languageTag: body.language_tag, autonomous: body.autonomous, photo: body.photo,
      image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/homily-research/passages') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberHomilyScripturePassages(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/homily-research/passage') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberHomilyScripturePassage(
      env.DB, principal, url.searchParams.get('passage_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/homily-research/passages') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await addMemberHomilyScripturePassage(env.DB, principal, {
      requestId: body.request_id, editionId: body.edition_id, citationLabel: body.citation_label,
      lectionaryLabel: body.lectionary_label, verseText: body.verse_text, sourceLink: body.source_link,
      inventedOrConflated: body.invented_or_conflated, autonomous: body.autonomous, photo: body.photo,
      image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/homily-research/scripture-search') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await searchMemberHomilyScripture(
      env.DB, principal, url.searchParams.get('q'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/homily-research/works') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberHomilyWorks(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/homily-research/work') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberHomilyWork(
      env.DB, principal, url.searchParams.get('work_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/homily-research/works') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await publishMemberHomilyWork(env.DB, principal, {
      requestId: body.request_id, publicSlug: body.public_slug, authorLabel: body.author_label,
      title: body.title, editionLabel: body.edition_label, translatorLabel: body.translator_label,
      rightsClass: body.rights_class, autonomous: body.autonomous, photo: body.photo,
      image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/homily-research/patristic-passages') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberHomilyPatristicPassages(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/homily-research/patristic-passage') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberHomilyPatristicPassage(
      env.DB, principal, url.searchParams.get('patristic_passage_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/homily-research/patristic-passages') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await addMemberHomilyPatristicPassage(env.DB, principal, {
      requestId: body.request_id, workId: body.work_id, locatorLabel: body.locator_label,
      themeLabel: body.theme_label, passageSummary: body.passage_summary,
      qualificationNote: body.qualification_note, autonomous: body.autonomous, photo: body.photo,
      image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/homily-research/patristics-search') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await searchMemberHomilyPatristics(
      env.DB, principal, url.searchParams.get('q'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/homily-research/context') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberHomilyContext(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/homily-research/context-entry') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberHomilyContext(
      env.DB, principal, url.searchParams.get('context_entry_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/homily-research/context') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await reviewMemberHomilyContext(env.DB, principal, {
      requestId: body.request_id, publicSlug: body.public_slug, title: body.title,
      contextSummary: body.context_summary, sourceCitation: body.source_citation,
      limitationsSummary: body.limitations_summary, presentedAsDoctrine: body.presented_as_doctrine,
      humanReviewed: body.human_reviewed, autonomous: body.autonomous, photo: body.photo,
      image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/homily-research/packets') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberHomilyPackets(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/homily-research/packet') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberHomilyPacket(
      env.DB, principal, url.searchParams.get('packet_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/homily-research/packets') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberHomilyPacket(env.DB, principal, {
      requestId: body.request_id, publicSlug: body.public_slug, title: body.title,
      scripturePassageId: body.scripture_passage_id, patristicPassageId: body.patristic_passage_id,
      contextEntryId: body.context_entry_id, presentedAsDoctrine: body.presented_as_doctrine,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/liturgical-rubrics/norms') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberLiturgyNorms(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/liturgical-rubrics/norm') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberLiturgyNorm(
      env.DB, principal, url.searchParams.get('norm_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/liturgical-rubrics/norms') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await publishMemberLiturgyNorm(env.DB, principal, {
      requestId: body.request_id, publicSlug: body.public_slug, title: body.title,
      celebrationLabel: body.celebration_label, riteLabel: body.rite_label,
      jurisdictionLabel: body.jurisdiction_label, editionLabel: body.edition_label,
      authorityLabel: body.authority_label, effectiveStatus: body.effective_status,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/liturgical-rubrics/passages') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberLiturgyPassages(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/liturgical-rubrics/passage') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberLiturgyPassage(
      env.DB, principal, url.searchParams.get('passage_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/liturgical-rubrics/passages') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await addMemberLiturgyPassage(env.DB, principal, {
      requestId: body.request_id, normId: body.norm_id, locatorLabel: body.locator_label,
      passageSummary: body.passage_summary, limitationsSummary: body.limitations_summary,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/liturgical-rubrics/search') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await searchMemberLiturgyNorms(
      env.DB, principal, {
        celebrationLabel: url.searchParams.get('celebration_label'),
        riteLabel: url.searchParams.get('rite_label'),
        jurisdictionLabel: url.searchParams.get('jurisdiction_label')
      },
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/liturgical-rubrics/applicability') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberLiturgyRuns(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/liturgical-rubrics/run') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberLiturgyRun(
      env.DB, principal, url.searchParams.get('applicability_run_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/liturgical-rubrics/applicability') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await runMemberLiturgyApplicability(env.DB, principal, {
      requestId: body.request_id, celebrationLabel: body.celebration_label, riteLabel: body.rite_label,
      jurisdictionLabel: body.jurisdiction_label, dateLabel: body.date_label,
      silentJurisdiction: body.silent_jurisdiction, autonomous: body.autonomous, photo: body.photo,
      image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/liturgical-rubrics/confirm') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await confirmMemberLiturgyApplicability(env.DB, principal, {
      requestId: body.request_id, applicabilityRunId: body.applicability_run_id,
      humanConfirmed: body.human_confirmed, autonomous: body.autonomous, photo: body.photo,
      image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/liturgical-rubrics/plans') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberLiturgyPlans(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/liturgical-rubrics/plan') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberLiturgyPlan(
      env.DB, principal, url.searchParams.get('plan_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/liturgical-rubrics/plans') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberLiturgyPlan(env.DB, principal, {
      requestId: body.request_id, publicSlug: body.public_slug, title: body.title,
      celebrationLabel: body.celebration_label, validityGuaranteed: body.validity_guaranteed,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/liturgical-rubrics/items') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberLiturgyItems(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/liturgical-rubrics/item') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberLiturgyItem(
      env.DB, principal, url.searchParams.get('item_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/liturgical-rubrics/items') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await addMemberLiturgyItem(env.DB, principal, {
      requestId: body.request_id, planId: body.plan_id, itemSummary: body.item_summary,
      assigneeSubject: body.assignee_subject, autonomous: body.autonomous, photo: body.photo,
      image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/liturgical-rubrics/approve') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await approveMemberLiturgyPlan(env.DB, principal, {
      requestId: body.request_id, planId: body.plan_id, validityGuaranteed: body.validity_guaranteed,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/sacred-music/works') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberSacredMusicWorks(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/sacred-music/work') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberSacredMusicWork(
      env.DB, principal, url.searchParams.get('work_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/sacred-music/works') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await catalogMemberSacredMusicWork(env.DB, principal, {
      requestId: body.request_id, publicSlug: body.public_slug, title: body.title,
      composerLabel: body.composer_label, editionLabel: body.edition_label,
      rightsStatus: body.rights_status, liturgicalApproval: body.liturgical_approval,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/sacred-music/plans') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberSacredMusicPlans(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/sacred-music/plan') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberSacredMusicPlan(
      env.DB, principal, url.searchParams.get('plan_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/sacred-music/plans') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberSacredMusicPlan(env.DB, principal, {
      requestId: body.request_id, publicSlug: body.public_slug, title: body.title,
      celebrationLabel: body.celebration_label, workId: body.work_id,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/sacred-music/resources') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberSacredMusicResources(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/sacred-music/resource') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberSacredMusicResource(
      env.DB, principal, url.searchParams.get('resource_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/sacred-music/resources') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberSacredMusicResource(env.DB, principal, {
      requestId: body.request_id, planId: body.plan_id, resourceType: body.resource_type,
      rightsAuthorized: body.rights_authorized, accessibleAlternative: body.accessible_alternative,
      watermarkOrExpiryNote: body.watermark_or_expiry_note, humanReviewed: body.human_reviewed,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/sacred-music/ensembles') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberSacredMusicEnsembles(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/sacred-music/ensemble') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberSacredMusicEnsemble(
      env.DB, principal, url.searchParams.get('ensemble_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/sacred-music/ensembles') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await openMemberSacredMusicEnsemble(env.DB, principal, {
      requestId: body.request_id, publicSlug: body.public_slug, title: body.title,
      publicRoster: body.public_roster, autonomous: body.autonomous, photo: body.photo,
      image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/sacred-music/rehearsals') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberSacredMusicRehearsals(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/sacred-music/rehearsal') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberSacredMusicRehearsal(
      env.DB, principal, url.searchParams.get('rehearsal_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/sacred-music/rehearsals') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await scheduleMemberSacredMusicRehearsal(env.DB, principal, {
      requestId: body.request_id, ensembleId: body.ensemble_id, planId: body.plan_id,
      scheduleLabel: body.schedule_label, assignedPartLabel: body.assigned_part_label,
      performanceScored: body.performance_scored, autonomous: body.autonomous, photo: body.photo,
      image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/formation-journal/entries') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberJournalEntries(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/formation-journal/entry') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberJournalEntry(
      env.DB, principal, url.searchParams.get('entry_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/formation-journal/entries') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberJournalEntry(env.DB, principal, {
      requestId: body.request_id, ciphertextBlob: body.ciphertext_blob, keyEnvelope: body.key_envelope,
      plaintext: body.plaintext, autonomous: body.autonomous, photo: body.photo, image: body.image,
      file: body.file, object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/formation-journal/seal') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await sealMemberJournalEntry(env.DB, principal, {
      requestId: body.request_id, entryId: body.entry_id, plaintext: body.plaintext,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/formation-journal/reading') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberJournalReading(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/formation-journal/reading-item') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberJournalReadingItem(
      env.DB, principal, url.searchParams.get('reading_item_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/formation-journal/reading') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await addMemberJournalReadingItem(env.DB, principal, {
      requestId: body.request_id, title: body.title, sourceLabel: body.source_label,
      privateNoteSummary: body.private_note_summary, publicMetadataLeaked: body.public_metadata_leaked,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/formation-journal/progress') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberJournalProgress(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/formation-journal/progress-record') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberJournalProgress(
      env.DB, principal, url.searchParams.get('progress_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/formation-journal/progress') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await updateMemberJournalProgress(env.DB, principal, {
      requestId: body.request_id, readingItemId: body.reading_item_id,
      progressPercent: body.progress_percent, autonomous: body.autonomous, photo: body.photo,
      image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/formation-journal/goals') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberJournalGoals(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/formation-journal/goal') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberJournalGoal(
      env.DB, principal, url.searchParams.get('goal_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/formation-journal/goals') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberJournalGoal(env.DB, principal, {
      requestId: body.request_id, title: body.title, goalSummary: body.goal_summary,
      spiritualState: body.spiritual_state, punitiveStreak: body.punitive_streak,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/formation-journal/checkins') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberJournalCheckins(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/formation-journal/checkin') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberJournalCheckin(
      env.DB, principal, url.searchParams.get('checkin_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/formation-journal/checkins') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await checkinMemberJournalGoal(env.DB, principal, {
      requestId: body.request_id, goalId: body.goal_id, checkinSummary: body.checkin_summary,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/formation-journal/status') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await updateMemberJournalGoalStatus(env.DB, principal, {
      requestId: body.request_id, goalId: body.goal_id, status: body.status,
      spiritualState: body.spiritual_state, punitiveStreak: body.punitive_streak,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/evangelization/resources') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberEvangelResources(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/evangelization/resource') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberEvangelResource(
      env.DB, principal, url.searchParams.get('resource_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/evangelization/resources') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await publishMemberEvangelResource(env.DB, principal, {
      requestId: body.request_id, publicSlug: body.public_slug, title: body.title,
      audienceLabel: body.audience_label, languageLabel: body.language_label,
      accessibilityLabel: body.accessibility_label, sourceLabel: body.source_label,
      datedLabel: body.dated_label, rankingInferred: body.ranking_inferred,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/evangelization/questions') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberEvangelQuestions(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/evangelization/question') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberEvangelQuestion(
      env.DB, principal, url.searchParams.get('question_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/evangelization/questions') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await openMemberEvangelQuestion(env.DB, principal, {
      requestId: body.request_id, publicSlug: body.public_slug, questionText: body.question_text,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/evangelization/packets') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberEvangelPackets(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/evangelization/packet') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberEvangelPacket(
      env.DB, principal, url.searchParams.get('packet_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/evangelization/packets') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberEvangelPacket(env.DB, principal, {
      requestId: body.request_id, questionId: body.question_id, citedSourceLabel: body.cited_source_label,
      competingQualification: body.competing_qualification, contextualQualification: body.contextual_qualification,
      fabricatedAnswer: body.fabricated_answer, autonomous: body.autonomous, photo: body.photo,
      image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/evangelization/publish') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await publishMemberEvangelPacket(env.DB, principal, {
      requestId: body.request_id, packetId: body.packet_id, humanReviewed: body.human_reviewed,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/evangelization/contacts') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberEvangelContacts(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/evangelization/contact') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberEvangelContact(
      env.DB, principal, url.searchParams.get('contact_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/evangelization/contacts') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await registerMemberEvangelContact(env.DB, principal, {
      requestId: body.request_id, publicSlug: body.public_slug, displayName: body.display_name,
      contactChannel: body.contact_channel, verified: body.verified,
      nonemergencyWarning: body.nonemergency_warning, autonomous: body.autonomous, photo: body.photo,
      image: body.image, file: body.file, object_key: body.object_key, email: body.email,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/evangelization/referrals') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberEvangelReferrals(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/evangelization/referral') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberEvangelReferral(
      env.DB, principal, url.searchParams.get('referral_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/evangelization/referrals') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await submitMemberEvangelReferral(env.DB, principal, {
      requestId: body.request_id, contactId: body.contact_id, consentedSummary: body.consented_summary,
      consentGiven: body.consent_given, givingOrPurchaseInvolved: body.giving_or_purchase_involved,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/vocation-resources/paths') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberVocationPaths(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/vocation-resources/path') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberVocationPath(
      env.DB, principal, url.searchParams.get('path_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/vocation-resources/paths') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await publishMemberVocationPath(env.DB, principal, {
      requestId: body.request_id, publicSlug: body.public_slug, title: body.title,
      sourceLabel: body.source_label, datedLabel: body.dated_label, languageLabel: body.language_label,
      accessibilityLabel: body.accessibility_label, humanReviewed: body.human_reviewed,
      suitabilityRecommendation: body.suitability_recommendation, autonomous: body.autonomous,
      photo: body.photo, image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/vocation-resources/communities') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberVocationCommunities(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/vocation-resources/community') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberVocationCommunity(
      env.DB, principal, url.searchParams.get('community_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/vocation-resources/communities') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await registerMemberVocationCommunity(env.DB, principal, {
      requestId: body.request_id, publicSlug: body.public_slug, identityLabel: body.identity_label,
      charismLabel: body.charism_label, locationLabel: body.location_label,
      eligibilityInformation: body.eligibility_information, verificationStatus: body.verification_status,
      honestGapsLabel: body.honest_gaps_label, autonomous: body.autonomous, photo: body.photo,
      image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/vocation-resources/directors') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberVocationDirectors(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/vocation-resources/director') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberVocationDirector(
      env.DB, principal, url.searchParams.get('director_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/vocation-resources/directors') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await registerMemberVocationDirector(env.DB, principal, {
      requestId: body.request_id, communityId: body.community_id, publicSlug: body.public_slug,
      displayName: body.display_name, contactChannel: body.contact_channel, verified: body.verified,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, email: body.email, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/vocation-resources/inquiries') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberVocationInquiries(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/vocation-resources/inquiry') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberVocationInquiry(
      env.DB, principal, url.searchParams.get('inquiry_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/vocation-resources/inquiries') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await submitMemberVocationInquiry(env.DB, principal, {
      requestId: body.request_id, directorId: body.director_id, consentedSummary: body.consented_summary,
      consentGiven: body.consent_given, promiseMade: body.promise_made,
      safeguardingNote: body.safeguarding_note, autonomous: body.autonomous, photo: body.photo,
      image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/vocation-resources/acknowledge') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await acknowledgeMemberVocationInquiry(env.DB, principal, {
      requestId: body.request_id, inquiryId: body.inquiry_id, autonomous: body.autonomous,
      photo: body.photo, image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/adoration-scheduler/schedules') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberAdorationSchedules(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/adoration-scheduler/schedule') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberAdorationSchedule(
      env.DB, principal, url.searchParams.get('schedule_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/adoration-scheduler/schedules') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await openMemberAdorationSchedule(env.DB, principal, {
      requestId: body.request_id, publicSlug: body.public_slug, title: body.title,
      hourLabel: body.hour_label, timezoneLabel: body.timezone_label, capacity: body.capacity,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/adoration-scheduler/commitments') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberAdorationCommitments(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/adoration-scheduler/commitment') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberAdorationCommitment(
      env.DB, principal, url.searchParams.get('commitment_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/adoration-scheduler/commitments') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await reserveMemberAdorationHour(env.DB, principal, {
      requestId: body.request_id, scheduleId: body.schedule_id, autonomous: body.autonomous,
      photo: body.photo, image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/adoration-scheduler/preferences') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberAdorationPreferences(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/adoration-scheduler/preference') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberAdorationPreference(
      env.DB, principal, url.searchParams.get('preference_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/adoration-scheduler/preferences') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await setMemberAdorationPreference(env.DB, principal, {
      requestId: body.request_id, channelLabel: body.channel_label, timingLabel: body.timing_label,
      timezoneLabel: body.timezone_label, consentGiven: body.consent_given, optedOut: body.opted_out,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, email: body.email, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/adoration-scheduler/reminders') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberAdorationReminders(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/adoration-scheduler/reminder') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberAdorationReminder(
      env.DB, principal, url.searchParams.get('reminder_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/adoration-scheduler/reminders') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await queueMemberAdorationReminder(env.DB, principal, {
      requestId: body.request_id, commitmentId: body.commitment_id, preferenceId: body.preference_id,
      genericMessage: body.generic_message, autonomous: body.autonomous, photo: body.photo,
      image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/adoration-scheduler/substitutes') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberAdorationSubstitutes(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/adoration-scheduler/substitute') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberAdorationSubstitute(
      env.DB, principal, url.searchParams.get('substitute_request_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/adoration-scheduler/substitutes') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await requestMemberAdorationSubstitute(env.DB, principal, {
      requestId: body.request_id, commitmentId: body.commitment_id,
      publicIdentityExposed: body.public_identity_exposed, autonomous: body.autonomous,
      photo: body.photo, image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/adoration-scheduler/offers') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberAdorationOffers(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/adoration-scheduler/offer') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberAdorationOffer(
      env.DB, principal, url.searchParams.get('offer_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/adoration-scheduler/offers') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await acceptMemberAdorationSubstitute(env.DB, principal, {
      requestId: body.request_id, substituteRequestId: body.substitute_request_id,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/facilities-management/reports') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberFacilitiesReports(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/facilities-management/report') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberFacilitiesReport(
      env.DB, principal, url.searchParams.get('report_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/facilities-management/reports') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await submitMemberFacilitiesReport(env.DB, principal, {
      requestId: body.request_id, publicSlug: body.public_slug, siteLabel: body.site_label,
      assetLabel: body.asset_label, categoryLabel: body.category_label,
      descriptionText: body.description_text, urgencyLabel: body.urgency_label,
      safetyNotice: body.safety_notice, autonomous: body.autonomous, photo: body.photo,
      image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/facilities-management/work-orders') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberFacilitiesWorkOrders(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/facilities-management/work-order') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberFacilitiesWorkOrder(
      env.DB, principal, url.searchParams.get('work_order_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/facilities-management/work-orders') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await openMemberFacilitiesWorkOrder(env.DB, principal, {
      requestId: body.request_id, reportId: body.report_id, assigneeLabel: body.assignee_label,
      estimateLabel: body.estimate_label, partsLabel: body.parts_label,
      inspectionEvidence: body.inspection_evidence, authorizationApproved: body.authorization_approved,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/facilities-management/transitions') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberFacilitiesTransitions(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/facilities-management/transition') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberFacilitiesTransition(
      env.DB, principal, url.searchParams.get('transition_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/facilities-management/transitions') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await transitionMemberFacilitiesWorkOrder(env.DB, principal, {
      requestId: body.request_id, workOrderId: body.work_order_id, toStatus: body.to_status,
      noteText: body.note_text, autonomous: body.autonomous, photo: body.photo, image: body.image,
      file: body.file, object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/facilities-management/meters') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberFacilitiesMeters(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/facilities-management/meter') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberFacilitiesMeter(
      env.DB, principal, url.searchParams.get('meter_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/facilities-management/meters') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await registerMemberFacilitiesMeter(env.DB, principal, {
      requestId: body.request_id, publicSlug: body.public_slug, meterLabel: body.meter_label,
      sourceLabel: body.source_label, intervalLabel: body.interval_label,
      baselineLabel: body.baseline_label, surveillanceOrControl: body.surveillance_or_control,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/facilities-management/readings') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberFacilitiesReadings(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/facilities-management/reading') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberFacilitiesReading(
      env.DB, principal, url.searchParams.get('reading_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/facilities-management/readings') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await ingestMemberFacilitiesReading(env.DB, principal, {
      requestId: body.request_id, meterId: body.meter_id, readingValue: body.reading_value,
      qualityLabel: body.quality_label, anomalyFlagged: body.anomaly_flagged,
      humanReviewed: body.human_reviewed, autonomous: body.autonomous, photo: body.photo,
      image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/manuscript-transcription/works') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberManuscriptWorks(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/manuscript-transcription/work') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberManuscriptWork(
      env.DB, principal, url.searchParams.get('manuscript_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/manuscript-transcription/works') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await ingestMemberManuscriptWork(env.DB, principal, {
      requestId: body.request_id, publicSlug: body.public_slug, title: body.title,
      rightsLabel: body.rights_label, provenanceLabel: body.provenance_label,
      sourceAltered: body.source_altered, autonomous: body.autonomous, photo: body.photo,
      image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/manuscript-transcription/pages') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberManuscriptPages(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/manuscript-transcription/page') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberManuscriptPage(
      env.DB, principal, url.searchParams.get('page_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/manuscript-transcription/pages') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await captureMemberManuscriptPage(env.DB, principal, {
      requestId: body.request_id, manuscriptId: body.manuscript_id, pageOrder: body.page_order,
      colorLabel: body.color_label, scaleLabel: body.scale_label, imageHash: body.image_hash,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/manuscript-transcription/transcriptions') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberManuscriptTranscriptions(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/manuscript-transcription/transcription') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberManuscriptTranscription(
      env.DB, principal, url.searchParams.get('transcription_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/manuscript-transcription/transcriptions') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await recordMemberManuscriptTranscription(env.DB, principal, {
      requestId: body.request_id, pageId: body.page_id, diplomaticText: body.diplomatic_text,
      normalizedText: body.normalized_text, uncertaintyNote: body.uncertainty_note,
      machineSuggestionOnly: body.machine_suggestion_only, autonomous: body.autonomous,
      photo: body.photo, image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/manuscript-transcription/verify') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await verifyMemberManuscriptTranscription(env.DB, principal, {
      requestId: body.request_id, transcriptionId: body.transcription_id,
      humanVerified: body.human_verified, autonomous: body.autonomous, photo: body.photo,
      image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/manuscript-transcription/translations') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberManuscriptTranslations(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/manuscript-transcription/translation') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberManuscriptTranslation(
      env.DB, principal, url.searchParams.get('translation_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/manuscript-transcription/translations') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await createMemberManuscriptTranslation(env.DB, principal, {
      requestId: body.request_id, transcriptionId: body.transcription_id,
      languageLabel: body.language_label, translationText: body.translation_text,
      uncertaintyNote: body.uncertainty_note, illegibleClaim: body.illegible_claim,
      humanReviewed: body.human_reviewed, autonomous: body.autonomous, photo: body.photo,
      image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/language-preservation/resources') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberLanguageResources(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/language-preservation/resource') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberLanguageResource(
      env.DB, principal, url.searchParams.get('resource_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/language-preservation/resources') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await preserveMemberLanguageResource(env.DB, principal, {
      requestId: body.request_id, publicSlug: body.public_slug, title: body.title,
      languageCode: body.language_code, dialectLabel: body.dialect_label,
      provenanceLabel: body.provenance_label, rightsLabel: body.rights_label,
      speakerConsent: body.speaker_consent, classificationLabel: body.classification_label,
      sensitivityLabel: body.sensitivity_label, sourceAltered: body.source_altered,
      publicDefault: body.public_default, autonomous: body.autonomous, photo: body.photo,
      image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/language-preservation/publications') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberLanguagePublications(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/language-preservation/publication') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberLanguagePublication(
      env.DB, principal, url.searchParams.get('publication_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/language-preservation/publications') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await publishMemberLanguageResourceAccess(env.DB, principal, {
      requestId: body.request_id, resourceId: body.resource_id, scriptLabel: body.script_label,
      transcriptOrCaptions: body.transcript_or_captions, coverageHonestyNote: body.coverage_honesty_note,
      accessMode: body.access_mode, autonomous: body.autonomous, photo: body.photo,
      image: body.image, file: body.file, object_key: body.object_key,
      storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/language-preservation/contributions') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberLanguageContributions(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/language-preservation/contribution') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberLanguageContribution(
      env.DB, principal, url.searchParams.get('contribution_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/language-preservation/contributions') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await submitMemberLanguageContribution(env.DB, principal, {
      requestId: body.request_id, publicSlug: body.public_slug, materialSummary: body.material_summary,
      authorityLabel: body.authority_label, provenanceLabel: body.provenance_label,
      consentGiven: body.consent_given, desiredAccessLabel: body.desired_access_label,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/language-preservation/reviews') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await listMemberLanguageReviews(
      env.DB, principal, url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'GET' && url.pathname === '/api/app/language-preservation/review') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    return publicJson(await getMemberLanguageReview(
      env.DB, principal, url.searchParams.get('review_id'),
      url.searchParams.get('storefront_key') || url.searchParams.get('storefront')
    ), 200, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  if (request.method === 'POST' && url.pathname === '/api/app/language-preservation/reviews') {
    const principal = await verifyMemberRequest(env.DB, credentials(request), env);
    const body = await readJson(request, 8 * 1024);
    const result = await reviewMemberLanguageContribution(env.DB, principal, {
      requestId: body.request_id, contributionId: body.contribution_id, decision: body.decision,
      rightsReviewed: body.rights_reviewed, fluentLanguageReviewed: body.fluent_language_reviewed,
      communityReviewed: body.community_reviewed, noteText: body.note_text,
      autonomous: body.autonomous, photo: body.photo, image: body.image, file: body.file,
      object_key: body.object_key, storefrontKey: body.storefront_key || body.storefront
    });
    return publicJson(result, result.idempotent ? 200 : 201, {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'});
  }
  throw new HttpError(404, 'Not found');
}

function bearerTokenOrCookie(request) {
  const authorization = request.headers.get('Authorization') || '';
  const bearer = authorization.match(/^Bearer ([A-Za-z0-9._-]{1,16000})$/)?.[1];
  return bearer || parseSessionCookie(request.headers.get('Cookie') || '');
}

export async function handleMemberAppRequest(request, env, url) {
  if (!MEMBER_PATHS.has(url.pathname)) return null;
  try {
    return await dispatchMember(request, env, url);
  } catch (error) {
    return routeError(error);
  }
}
