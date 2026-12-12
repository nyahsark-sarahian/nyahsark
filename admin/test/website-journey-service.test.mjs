import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  bootstrapOwner,
  changeMemberPassword,
  createMemberWithRole,
  signInLocal,
  verifyMemberRequest
} from '../src/member-identity-service.js';
import {createFamilyInvitation, createFamilySpace} from '../src/family-invitation-service.js';
import {createVaultProject} from '../src/vault-project-service.js';
import {registerVerifiedAnnouncement} from '../src/verified-communications-service.js';
import {
  acceptMemberFamilyInvitation,
  addMemberCatholicCartLine,
  createMemberFamilyInvitation,
  createMemberArtisanAssessment,
  createMemberArtisanHelpRequest,
  createMemberArtisanInstructionPack,
  createMemberArtisanProfile,
  publishMemberArtisanInstructionPack,
  addMemberArtisanSkillsModule,
  enrollMemberArtisanSkills,
  linkMemberArtisanAbility,
  publishMemberArtisanSkillsProgram,
  recordMemberArtisanSkillsProgress,
  requestMemberArtisanScheduleChange,
  createMemberArtisanScheduleEntry,
  createMemberArtisanSubmission,
  createMemberArtisanTimeEntry,
  createMemberFamilyArchiveRecord,
  createMemberFamilyCalendarEvent,
  createMemberFamilyTimelineEvent,
  createMemberFamilyComment,
  createMemberFamilyPerson,
  createMemberFamilyPost,
  createMemberFamilyRelationship,
  createMemberFamilyReunion,
  createMemberFamilyRsvp,
  applyMemberContractorQualification,
  checkMemberVerifiedCommunication,
  createMemberContractorAvailability,
  createMemberContractorCustomization,
  createMemberContractorListing,
  createMemberContractorStorefront,
  createMemberMarketplaceInterest,
  createMemberMarketplaceListing,
  archiveMemberVaultDocument,
  createMemberVaultDocument,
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
  createMemberVaultIpRecord,
  decideMemberVaultApproval,
  verifyMemberVaultBackup,
  createMemberVaultFolder,
  submitMemberArtisanAssessment,
  submitMemberVaultDocumentVersion,
  declineMemberFamilyInvitation,
  getMemberArtisanAbility,
  getMemberArtisanAssessment,
  getMemberArtisanAssignment,
  getMemberArtisanScheduleChange,
  getMemberArtisanSkillsEnrollment,
  getMemberArtisanSkillsModule,
  getMemberArtisanSkillsProgram,
  getMemberArtisanSkillsProgress,
  getMemberArtisanHelpRequest,
  getMemberArtisanInstructionPack,
  getMemberArtisanProfile,
  getMemberArtisanSchedule,
  getMemberArtisanSubmission,
  getMemberArtisanTimeEntry,
  getMemberArtisanWorkspace,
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
  getMemberFamilySpace,
  getMemberFamilyTimeline,
  getMemberFamilyTree,
  getMemberContractorAvailability,
  getMemberContractorCatalogItem,
  getMemberContractorCustomization,
  getMemberContractorListing,
  getMemberContractorQualification,
  getMemberContractorProtections,
  getMemberContractorSeller,
  getMemberContractorStorefront,
  getMemberAccessibleMedia,
  getMemberAccessibilityFact,
  getMemberAccommodationRequest,
  getMemberSafeguardingReferral,
  getMemberSafeguardingReport,
  getMemberSafeguardingResource,
  getMemberSacramentalCustodian,
  getMemberSacramentalRecordRequest,
  compareMemberCatholicCharities,
  getMemberCatholicCharity,
  getMemberCharityComparison,
  getMemberCharityInquiry,
  getMemberCharityProgram,
  getMemberCyberCheck,
  getMemberCyberGuidance,
  getMemberCyberModule,
  getMemberToolkitGuide,
  getMemberToolkitRequest,
  getMemberToolkitResource,
  getMemberVolunteerApplication,
  getMemberVolunteerCompletion,
  getMemberVolunteerNotification,
  getMemberVolunteerTraining,
  getMemberFactClaim,
  getMemberFactReview,
  getMemberFactSource,
  getMemberEthicsComparison,
  getMemberEthicsDocument,
  getMemberEthicsProject,
  getMemberSchedulingOffer,
  getMemberSchedulingOffering,
  getMemberSchedulingPreparation,
  getMemberSchedulingRequest,
  getMemberTribunalCase,
  getMemberTribunalDocument,
  getMemberTribunalEvent,
  getMemberTribunalGrant,
  getMemberTranslationIssue,
  getMemberTranslationProject,
  getMemberTranslationSegment,
  getMemberTranslationSource,
  getMemberTranslationTerm,
  getMemberHealthDirective,
  getMemberHealthFinding,
  getMemberHealthProject,
  getMemberOciaInquiry,
  getMemberOciaPlan,
  getMemberOciaProgram,
  getMemberOciaTopic,
  getMemberTriageDecision,
  getMemberTriageMinistry,
  getMemberTriageReferral,
  getMemberTriageRequest,
  getMemberAccommodatePlan,
  getMemberAccommodateProfile,
  getMemberAccommodateRequest,
  getMemberAccommodateResource,
  getMemberFinanceAnomaly,
  getMemberFinanceBatch,
  getMemberFinanceFund,
  getMemberFinanceReport,
  getMemberEcumenicalProject,
  getMemberEcumenicalReview,
  getMemberEcumenicalSource,
  getMemberLiteracyAttempt,
  getMemberLiteracyCourse,
  getMemberLiteracyExercise,
  getMemberLiteracyLesson,
  getMemberInstitute,
  getMemberInstituteCollection,
  getMemberInstituteContribution,
  getMemberInstituteEvent,
  getMemberInstituteRecord,
  getMemberCrisisAlert,
  getMemberCrisisIncident,
  getMemberCrisisReport,
  getMemberCrisisTask,
  getMemberClergyAppointment,
  getMemberClergyCorrespondence,
  getMemberClergyDraft,
  getMemberClergyOffer,
  getMemberClergyOffice,
  getMemberClergyTask,
  getMemberSeminaryAssignment,
  getMemberSeminaryEnrollment,
  getMemberSeminaryModule,
  getMemberSeminaryProgram,
  getMemberSeminaryResource,
  getMemberSeminaryReview,
  getMemberSeminarySubmission,
  getMemberArchive,
  getMemberArchiveDocument,
  getMemberArchiveInconsistency,
  getMemberArchiveReview,
  getMemberArchiveSegment,
  getMemberVerifiedAnnouncement,
  getMemberVerifiedCheck,
  getMemberVerifiedReview,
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
  listMemberArtisanTimeEntries,
  listMemberCatholicCatalog,
  listMemberFamilyArchiveRecords,
  listMemberFamilyBallots,
  listMemberFamilyInvitations,
  listMemberFamilyMemorials,
  listMemberFamilyProposals,
  listMemberFamilyReunionExpenses,
  listMemberFamilyReunions,
  listMemberFamilyTimelines,
  listMemberContractorAvailability,
  listMemberContractorCatalog,
  listMemberContractorCustomizations,
  listMemberContractorListings,
  listMemberContractorQualifications,
  listMemberContractorStorefronts,
  listMemberAccessibilityFacts,
  listMemberAccessibilityParishes,
  listMemberAccessibleMediaCatalog,
  listMemberAccommodationRequests,
  listMemberSafeguardingReferrals,
  listMemberSafeguardingReports,
  listMemberSafeguardingResources,
  listMemberSacramentalCustodians,
  listMemberSacramentalRecordRequests,
  listMemberCatholicCharities,
  listMemberCharityComparisons,
  listMemberCharityInquiries,
  listMemberCharityPrograms,
  listMemberCyberChecks,
  listMemberCyberGuidance,
  listMemberCyberModules,
  listMemberToolkitGuides,
  listMemberToolkitRequests,
  listMemberToolkitResources,
  listMemberVolunteerApplications,
  listMemberVolunteerCompletions,
  listMemberVolunteerNotifications,
  listMemberVolunteerTraining,
  listMemberFactClaims,
  listMemberFactReviews,
  listMemberFactSources,
  listMemberEthicsComparisons,
  listMemberEthicsDocuments,
  listMemberEthicsProjects,
  listMemberSchedulingOffers,
  listMemberSchedulingOfferings,
  listMemberSchedulingPreparation,
  listMemberSchedulingRequests,
  listMemberTribunalCases,
  listMemberTribunalDocuments,
  listMemberTribunalEvents,
  listMemberTribunalGrants,
  listMemberTranslationIssues,
  listMemberTranslationProjects,
  listMemberTranslationSources,
  listMemberTranslationTerms,
  listMemberHealthDirectives,
  listMemberHealthFindings,
  listMemberHealthProjects,
  listMemberOciaInquiries,
  listMemberOciaPlans,
  listMemberOciaPrograms,
  listMemberOciaTopics,
  listMemberTriageDecisions,
  listMemberTriageMinistries,
  listMemberTriageReferrals,
  listMemberTriageRequests,
  listMemberAccommodatePlans,
  listMemberAccommodateProfiles,
  listMemberAccommodateRequests,
  listMemberAccommodateResources,
  listMemberFinanceAnomalies,
  listMemberFinanceBatches,
  listMemberFinanceFunds,
  listMemberFinanceReports,
  listMemberEcumenicalProjects,
  listMemberEcumenicalReviews,
  listMemberEcumenicalSources,
  listMemberLiteracyAttempts,
  listMemberLiteracyCourses,
  listMemberLiteracyExercises,
  listMemberLiteracyLessons,
  listMemberInstituteCollections,
  listMemberInstituteContributions,
  listMemberInstituteEvents,
  listMemberInstituteRecords,
  listMemberInstitutes,
  listMemberCrisisAlerts,
  listMemberCrisisIncidents,
  listMemberCrisisReports,
  listMemberCrisisTasks,
  listMemberClergyAppointments,
  listMemberClergyCorrespondence,
  listMemberClergyDrafts,
  listMemberClergyOffers,
  listMemberClergyOffices,
  listMemberClergyTasks,
  listMemberSeminaryAssignments,
  listMemberSeminaryEnrollments,
  listMemberSeminaryModules,
  listMemberSeminaryPrograms,
  listMemberSeminaryResources,
  listMemberSeminaryReviews,
  listMemberSeminarySubmissions,
  listMemberArchiveDocuments,
  listMemberArchiveInconsistencies,
  listMemberArchives,
  listMemberArchiveSegments,
  listMemberVerifiedAnnouncements,
  listMemberVerifiedChecks,
  listMemberVerifiedReviews,
  openMemberVerifiedReview,
  publishMemberAccessibleMedia,
  publishMemberAccessibilityFact,
  publishMemberSafeguardingResource,
  publishMemberSacramentalCustodian,
  publishMemberCatholicCharity,
  publishMemberCharityProgram,
  publishMemberCyberGuidance,
  publishMemberCyberModule,
  publishMemberToolkitGuide,
  publishMemberToolkitResource,
  publishMemberVolunteerTraining,
  recordMemberSafeguardingReferral,
  registerMemberVerifiedAnnouncement,
  submitMemberAccommodationRequest,
  submitMemberSafeguardingReport,
  submitMemberSacramentalRecordRequest,
  submitMemberCharityInquiry,
  submitMemberCyberCheck,
  submitMemberToolkitRequest,
  completeMemberVolunteerTraining,
  queueMemberVolunteerRenewal,
  registerMemberVolunteer,
  publishMemberFactSource,
  recordMemberFactReview,
  submitMemberFactClaim,
  compareMemberEthicsTeachings,
  createMemberEthicsProject,
  publishMemberEthicsDocument,
  acceptMemberSchedulingOffer,
  offerMemberSchedulingSlot,
  publishMemberSchedulingOffering,
  recordMemberSchedulingPreparation,
  submitMemberSchedulingRequest,
  grantMemberTribunalAccess,
  openMemberTribunalCase,
  recordMemberTribunalEvent,
  submitMemberTribunalDocument,
  compareMemberTranslationTerm,
  flagMemberTranslationIssue,
  openMemberTranslationProject,
  registerMemberTranslationSource,
  resolveMemberTranslationIssue,
  createMemberHealthProject,
  publishMemberHealthDirective,
  recordMemberHealthFinding,
  clearMemberOciaPlan,
  createMemberOciaPlan,
  publishMemberOciaProgram,
  publishMemberOciaTopic,
  submitMemberOciaInquiry,
  createMemberTriageReferral,
  decideMemberTriageReferral,
  publishMemberTriageMinistry,
  recordMemberTriageDecision,
  submitMemberTriageRequest,
  appealMemberAccommodateDecision,
  createMemberAccommodateProfile,
  publishMemberAccommodateResource,
  recordMemberAccommodatePlan,
  submitMemberAccommodateRequest,
  createMemberFinanceReport,
  flagMemberFinanceAnomaly,
  importMemberFinanceBatch,
  registerMemberFinanceFund,
  resolveMemberFinanceAnomaly,
  openMemberEcumenicalProject,
  publishMemberEcumenicalSource,
  recordMemberEcumenicalReview,
  publishMemberLiteracyCourse,
  publishMemberLiteracyExercise,
  publishMemberLiteracyLesson,
  submitMemberLiteracyAttempt,
  createMemberInstituteCollection,
  createMemberInstituteRecord,
  recordMemberInstituteEvent,
  registerMemberInstitute,
  submitMemberInstituteContribution,
  assignMemberCrisisTask,
  declareMemberCrisisIncident,
  queueMemberCrisisAlert,
  submitMemberCrisisReport,
  acceptMemberClergyOffer,
  createMemberClergyCorrespondence,
  createMemberClergyDraft,
  createMemberClergyTask,
  offerMemberClergyTime,
  registerMemberClergyOffice,
  submitMemberClergyAppointment,
  assignMemberSeminaryWork,
  enrollMemberSeminaryLearner,
  publishMemberSeminaryModule,
  publishMemberSeminaryProgram,
  publishMemberSeminaryResource,
  recordMemberSeminaryReview,
  submitMemberSeminaryAssignment,
  classifyMemberArchiveInconsistency,
  createMemberArchiveInconsistency,
  createMemberArchiveSegment,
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
  searchMemberContractorArtists,
  listMemberMarketplaceListings,
  listMemberVaultArchives,
  listMemberVaultDocumentVersions,
  listMemberVaultDocuments,
  listMemberVaultFolders,
  listMemberFamily,
  listMemberSandboxCheckouts,
  listMemberVault,
  openMemberFamilyBallot,
  proposeMemberFamilyReunionLocation,
  recordMemberFamilyReunionExpense,
  distributeMemberFamilyReunionExpense,
  quoteMemberCatholicCart,
  removeMemberCatholicCartLine,
  respondMemberArtisanAssignment,
  rsvpMemberFamilyReunion,
  submitMemberFamilyProposal,
  sandboxMemberCheckout,
  setMemberCatholicCartLineQuantity,
  voteMemberFamilyBallot,
  voteMemberFamilyReunionLocation
} from '../src/website-journey-service.js';
import {createArtisanAssignment} from '../src/artisan-assignment-service.js';

const migrationNames = readdirSync(new URL('../migrations/', import.meta.url))
  .filter((name) => /^\d{4}_.+\.sql$/.test(name)).sort();
const migrationSql = Object.fromEntries(migrationNames.map((name) => [
  name, readFileSync(new URL(`../migrations/${name}`, import.meta.url), 'utf8')
]));

const SESSION_PEPPER = 'local-member-session-pepper-32chars!!';

function d1(sqlite) {
  const statement = (sql, values = []) => ({
    bind(...next) { return statement(sql, next); },
    run() {
      const meta = sqlite.prepare(sql).run(...values);
      return {meta: {changes: Number(meta.changes), last_row_id: Number(meta.lastInsertRowid)}};
    },
    first() { return sqlite.prepare(sql).get(...values) ?? null; },
    all() { return {results: sqlite.prepare(sql).all(...values)}; }
  });
  return {
    prepare(sql) { return statement(sql); },
    async batch(statements) {
      sqlite.exec('BEGIN IMMEDIATE');
      try {
        const out = [];
        for (const item of statements) out.push(await item.run());
        sqlite.exec('COMMIT');
        return out;
      } catch (error) {
        sqlite.exec('ROLLBACK');
        throw error;
      }
    },
    async exec(sql) { sqlite.exec(sql); return {count: 0}; }
  };
}

async function fixture() {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const env = {
    MEMBER_BOOTSTRAP_SECRET: 'local-member-bootstrap-secret-32chars',
    MEMBER_SESSION_PEPPER: SESSION_PEPPER,
    MEMBER_ARGON2_MEMORY: '8192',
    MEMBER_ARGON2_PASSES: '1'
  };
  const owner = await bootstrapOwner(DB, {
    requestId: 'journey-boot-owner-0001',
    handle: 'journey-owner',
    password: 'CorrectHorseBattery-1'
  }, env);
  const ownerSession = await signInLocal(DB, {
    requestId: 'journey-owner-login-0001',
    handle: 'journey-owner',
    password: 'CorrectHorseBattery-1'
  }, env);
  const ownerPrincipal = await verifyMemberRequest(DB, {authorization: `Bearer ${ownerSession.token}`}, env);
  await changeMemberPassword(DB, {
    requestId: 'journey-owner-pw-0000001',
    currentPassword: 'CorrectHorseBattery-1',
    nextPassword: 'CorrectHorseBattery-9'
  }, ownerPrincipal, env);
  const ownerReady = await verifyMemberRequest(DB, {authorization: `Bearer ${ownerSession.token}`}, env);
  return {sqlite, DB, env, owner, ownerReady};
}

function seedPublishedCatholic(sqlite, suffix = 'one') {
  const artworkId = `journey-art-${suffix}`;
  const membershipId = `journey-mem-${suffix}`;
  sqlite.prepare('INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)').run(artworkId, `jart-${suffix}`);
  sqlite.prepare(`INSERT INTO catalog_memberships(
    id,artwork_id,storefront_id,storefront_slug,public_title,public_description,publication_state,
    offered_for_sale,locale,direction,content_version,content_hash,published_at
  ) VALUES(?,?,?,?,?,'','PUBLISHED',1,'en','ltr',1,?,unixepoch())`).run(
    membershipId,
    artworkId,
    '00000000-0000-5100-8000-000000000001',
    `journey-${suffix}`,
    'Journey print',
    'c'.repeat(64)
  );
  return membershipId;
}

async function member(DB, env, ownerReady, {handle, role, requestPrefix}) {
  await createMemberWithRole(DB, {
    requestId: `${requestPrefix}-create-0001`,
    handle,
    password: 'TemporaryPass-12',
    role
  }, ownerReady, env);
  const first = await signInLocal(DB, {
    requestId: `${requestPrefix}-login-0001`,
    handle,
    password: 'TemporaryPass-12'
  }, env);
  const principal = await verifyMemberRequest(DB, {authorization: `Bearer ${first.token}`}, env);
  await changeMemberPassword(DB, {
    requestId: `${requestPrefix}-pw-00000001`,
    currentPassword: 'TemporaryPass-12',
    nextPassword: `${role}-Passphrase-12`
  }, principal, env);
  return verifyMemberRequest(DB, {authorization: `Bearer ${first.token}`}, env);
}

test('Catholic member cart is server-owned and sandbox checkout never charges or invents Hebrew goods', async () => {
  const {sqlite, DB, env, ownerReady} = await fixture();
  const buyer = await member(DB, env, ownerReady, {handle: 'journey-buyer', role: 'BUYER', requestPrefix: 'journey-buyer'});
  const cart = await getMemberCatholicCart(DB, buyer, env);
  assert.equal(cart.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(cart.state, 'empty');
  assert.equal(Array.isArray(cart.lines), true);
  assert.equal(cart.lines.length, 0);
  assert.equal(cart.capability, undefined);
  assert.equal(typeof cart.cart_id, 'string');

  await assert.rejects(
    () => sandboxMemberCheckout(DB, buyer, env, {
      requestId: 'journey-hebrew-checkout-1',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403 && error.details?.code === 'STOREFRONT_COMMERCE_UNAVAILABLE'
  );

  const recorded = await sandboxMemberCheckout(DB, buyer, env, {requestId: 'journey-sandbox-checkout-1'});
  assert.equal(recorded.status, 'SANDBOX_RECORDED');
  assert.equal(recorded.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(recorded.charged, false);
  assert.equal(recorded.live_payment, false);
  assert.equal(recorded.hebrew_inventory, false);
  assert.equal(recorded.checkout_ready, false);
  assert.equal(recorded.line_count, 0);
  const replay = await sandboxMemberCheckout(DB, buyer, env, {requestId: 'journey-sandbox-checkout-1'});
  assert.equal(replay.idempotent, true);

  const catalog = await listMemberCatholicCatalog(DB, buyer);
  assert.equal(catalog.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(catalog.hebrew_inventory, false);
  assert.equal(catalog.state, 'empty');
  await assert.rejects(
    () => addMemberCatholicCartLine(DB, buyer, env, {
      requestId: 'journey-cart-add-missing1',
      membershipId: 'membership-missing-0001'
    }),
    (error) => error.status === 404
  );
  const membershipId = seedPublishedCatholic(sqlite);
  const listedCatalog = await listMemberCatholicCatalog(DB, buyer);
  assert.equal(listedCatalog.state, 'ready');
  assert.equal(listedCatalog.items[0].membership_id, membershipId);
  const added = await addMemberCatholicCartLine(DB, buyer, env, {
    requestId: 'journey-cart-add-line-001',
    membershipId
  });
  assert.equal(added.title, 'Journey print');
  assert.equal(added.hebrew_inventory, false);
  const replayedLine = await addMemberCatholicCartLine(DB, buyer, env, {
    requestId: 'journey-cart-add-line-001',
    membershipId
  });
  assert.equal(replayedLine.idempotent, true);
  const increased = await addMemberCatholicCartLine(DB, buyer, env, {
    requestId: 'journey-cart-add-line-002',
    membershipId
  });
  assert.equal(increased.quantity, 2);
  assert.equal(increased.line_id, added.line_id);
  const setQuantity = await setMemberCatholicCartLineQuantity(DB, buyer, env, {
    requestId: 'journey-cart-qty-line-001',
    lineId: added.line_id,
    quantity: 3
  });
  assert.equal(setQuantity.quantity, 3);
  const replayedQuantity = await setMemberCatholicCartLineQuantity(DB, buyer, env, {
    requestId: 'journey-cart-qty-line-001',
    lineId: added.line_id,
    quantity: 3
  });
  assert.equal(replayedQuantity.idempotent, true);
  const lineDetail = await getMemberCatholicCartLine(DB, buyer, env, added.line_id);
  assert.equal(lineDetail.quantity, 3);
  assert.equal(lineDetail.charged, false);
  assert.equal(lineDetail.hebrew_inventory, false);
  const decreased = await setMemberCatholicCartLineQuantity(DB, buyer, env, {
    requestId: 'journey-cart-qty-line-002',
    lineId: added.line_id,
    quantity: 2
  });
  assert.equal(decreased.quantity, 2);
  await assert.rejects(
    () => getMemberCatholicCartLine(DB, buyer, env, added.line_id, 'HEBREW_JEWISH'),
    (error) => error.status === 403 && error.details?.code === 'STOREFRONT_COMMERCE_UNAVAILABLE'
  );
  await assert.rejects(
    () => getMemberCatholicCartLine(DB, buyer, env, null),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberCatholicCartLine(DB, buyer, env, 'sbx-line-missing-line-0000001'),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => addMemberCatholicCartLine(DB, buyer, env, {
      requestId: 'journey-cart-add-hebrew-1',
      membershipId,
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403 && error.details?.code === 'STOREFRONT_COMMERCE_UNAVAILABLE'
  );
  const filledCart = await getMemberCatholicCart(DB, buyer, env);
  assert.equal(filledCart.state, 'ready');
  assert.equal(filledCart.lines[0].title, 'Journey print');
  const quote = await quoteMemberCatholicCart(DB, buyer, env);
  assert.equal(quote.storefront_key, 'CATHOLIC_CHRISTIAN');
  await assert.rejects(
    () => getMemberCatholicCart(DB, buyer, env, 'HEBREW_JEWISH'),
    (error) => error.status === 403 && error.details?.code === 'STOREFRONT_COMMERCE_UNAVAILABLE'
  );
  await assert.rejects(
    () => listMemberCatholicCatalog(DB, buyer, 'HEBREW_JEWISH'),
    (error) => error.status === 403 && error.details?.code === 'STOREFRONT_COMMERCE_UNAVAILABLE'
  );
  await assert.rejects(
    () => quoteMemberCatholicCart(DB, buyer, env, 'HEBREW_JEWISH'),
    (error) => error.status === 403 && error.details?.code === 'STOREFRONT_COMMERCE_UNAVAILABLE'
  );
  assert.equal(quote.charged, false);
  assert.equal(quote.live_payment, false);
  assert.equal(quote.hebrew_inventory, false);
  assert.equal(quote.lines[0].title, 'Journey print');
  const filledCheckout = await sandboxMemberCheckout(DB, buyer, env, {requestId: 'journey-sandbox-checkout-2'});
  assert.equal(filledCheckout.checkout_ready, true);
  assert.equal(filledCheckout.receipt, true);
  assert.equal(filledCheckout.line_count, 1);
  assert.equal(filledCheckout.lines[0].title, 'Journey print');
  const history = await listMemberSandboxCheckouts(DB, buyer);
  assert.equal(history.state, 'ready');
  assert.equal(history.receipt, true);
  assert.equal(history.items[0].charged, false);
  assert.equal(history.items[0].receipt, true);
  assert.equal(history.items[0].checkout_ready, true);
  assert.equal(history.items[0].lines[0].title, 'Journey print');
  const checkoutDetail = await getMemberSandboxCheckout(DB, buyer, filledCheckout.checkout_id);
  assert.equal(checkoutDetail.charged, false);
  assert.equal(checkoutDetail.live_payment, false);
  assert.equal(checkoutDetail.hebrew_inventory, false);
  assert.equal(checkoutDetail.receipt, true);
  assert.equal(typeof checkoutDetail.recorded_at, 'number');
  assert.equal(checkoutDetail.lines[0].title, 'Journey print');
  await assert.rejects(
    () => getMemberSandboxCheckout(DB, buyer, null),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberSandboxCheckout(DB, buyer, 'sbx-chk-missing-checkout-0001'),
    (error) => error.status === 404
  );
  const removed = await removeMemberCatholicCartLine(DB, buyer, env, {
    requestId: 'journey-cart-rm-line-0001',
    lineId: added.line_id
  });
  assert.equal(removed.removed, true);
  const emptied = await getMemberCatholicCart(DB, buyer, env);
  assert.equal(emptied.state, 'empty');
  await assert.rejects(
    () => removeMemberCatholicCartLine(DB, buyer, env, {
      requestId: 'journey-cart-rm-missing1',
      lineId: added.line_id
    }),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => getMemberCatholicCatalogItem(DB, buyer, 'membership-missing-0001'),
    (error) => error.status === 404
  );
  const switched = await getMemberCartSwitchPolicy(DB, buyer);
  assert.equal(switched.merge_performed, false);
  assert.equal(switched.discard_performed, false);
  assert.equal(switched.catholic_cart_preserved, true);
  assert.equal(switched.hebrew_cart_preserved, true);
  assert.equal(switched.hebrew_inventory, false);

  const maker = await member(DB, env, ownerReady, {handle: 'journey-maker', role: 'MAKER', requestPrefix: 'journey-maker'});
  await assert.rejects(() => getMemberCatholicCart(DB, maker, env), (error) => error.status === 403);
  await assert.rejects(() => getMemberCartSwitchPolicy(DB, maker), (error) => error.status === 403);
  await assert.rejects(
    () => addMemberCatholicCartLine(DB, maker, env, {
      requestId: 'journey-cart-maker-add-01',
      membershipId
    }),
    (error) => error.status === 403
  );
});

test('FamilyTies member accept is invitation-addressed and artisan IDV stays disabled', async () => {
  const {DB, env, ownerReady} = await fixture();
  const contributor = await member(DB, env, ownerReady, {
    handle: 'journey-contributor',
    role: 'CONTRIBUTOR',
    requestPrefix: 'journey-fam'
  });
  const family = await createFamilySpace(DB, {
    requestId: 'journey-family-create-001',
    displayName: 'Invitation family'
  }, {subject: ownerReady.subject, ownerSubject: ownerReady.subject});
  const invitation = await createFamilyInvitation(DB, {
    requestId: 'journey-family-invite-001',
    familyId: family.family_id,
    inviteeSubject: contributor.subject,
    invitationToken: 'invtok-journey-accept-0001'
  }, {subject: ownerReady.subject, ownerSubject: ownerReady.subject});

  const empty = await listMemberFamily(DB, contributor);
  assert.equal(empty.state, 'empty');
  assert.equal(empty.items.length, 0);
  assert.equal(empty.pending_invitations, 1);
  assert.equal(empty.pending[0].invitation_id, invitation.invitation_id);
  assert.equal(empty.pending[0].display_name, 'Invitation family');

  await assert.rejects(
    () => acceptMemberFamilyInvitation(DB, ownerReady, {
      requestId: 'journey-family-steal-0001',
      invitationToken: invitation.invitation_token
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => acceptMemberFamilyInvitation(DB, ownerReady, {
      requestId: 'journey-family-steal-id-01',
      invitationId: invitation.invitation_id
    }),
    (error) => error.status === 404
  );

  const accepted = await acceptMemberFamilyInvitation(DB, contributor, {
    requestId: 'journey-family-accept-001',
    invitationId: invitation.invitation_id
  });
  assert.equal(accepted.status, 'ACCEPTED');
  assert.equal(accepted.account_subject, contributor.subject);
  assert.equal(accepted.invitation_id, invitation.invitation_id);
  const listed = await listMemberFamily(DB, contributor);
  assert.equal(listed.state, 'ready');
  assert.equal(listed.items[0].family_id, family.family_id);
  assert.equal(listed.pending.length, 0);
  const invitee = await member(DB, env, ownerReady, {
    handle: 'journey-invitee',
    role: 'BUYER',
    requestPrefix: 'journey-inv'
  });
  const sent = await createMemberFamilyInvitation(DB, ownerReady, {
    requestId: 'journey-family-member-inv1',
    familyId: family.family_id,
    inviteeHandle: 'journey-invitee'
  });
  assert.equal(sent.status, 'PENDING');
  assert.equal(sent.invitee_handle, 'journey-invitee');
  assert.equal(sent.invitation_token, undefined);
  const ownerListed = await listMemberFamily(DB, ownerReady);
  assert.equal(ownerListed.outgoing[0].invitee_handle, 'journey-invitee');
  assert.equal(ownerListed.outgoing[0].invitation_token, undefined);
  await assert.rejects(
    () => createMemberFamilyInvitation(DB, contributor, {
      requestId: 'journey-family-member-inv2',
      familyId: family.family_id,
      inviteeHandle: 'journey-invitee'
    }),
    (error) => error.status === 403
  );
  const inviteePending = await listMemberFamily(DB, invitee);
  assert.equal(inviteePending.pending[0].invitation_id, sent.invitation_id);
  const outgoingInvite = await getMemberFamilyInvitation(DB, ownerReady, sent.invitation_id);
  assert.equal(outgoingInvite.invitee_handle, 'journey-invitee');
  assert.equal(outgoingInvite.invitation_token, undefined);
  const pendingInvite = await getMemberFamilyInvitation(DB, invitee, sent.invitation_id);
  assert.equal(pendingInvite.invitation_id, sent.invitation_id);
  assert.equal(pendingInvite.invitation_token, undefined);
  await assert.rejects(
    () => getMemberFamilyInvitation(DB, contributor, sent.invitation_id),
    (error) => error.status === 404
  );

  const familyTwo = await createFamilySpace(DB, {
    requestId: 'journey-family-create-002',
    displayName: 'Token family'
  }, {subject: ownerReady.subject, ownerSubject: ownerReady.subject});
  const invitationTwo = await createFamilyInvitation(DB, {
    requestId: 'journey-family-invite-002',
    familyId: familyTwo.family_id,
    inviteeSubject: contributor.subject,
    invitationToken: 'invtok-journey-accept-0002'
  }, {subject: ownerReady.subject, ownerSubject: ownerReady.subject});
  const tokenAccepted = await acceptMemberFamilyInvitation(DB, contributor, {
    requestId: 'journey-family-accept-002',
    invitationToken: invitationTwo.invitation_token
  });
  assert.equal(tokenAccepted.status, 'ACCEPTED');
  const bothFamilies = await listMemberFamily(DB, contributor);
  assert.equal(bothFamilies.items.length, 2);
  const familyThree = await createFamilySpace(DB, {
    requestId: 'journey-family-create-003',
    displayName: 'Declined family'
  }, {subject: ownerReady.subject, ownerSubject: ownerReady.subject});
  const invitationThree = await createFamilyInvitation(DB, {
    requestId: 'journey-family-invite-003',
    familyId: familyThree.family_id,
    inviteeSubject: contributor.subject,
    invitationToken: 'invtok-journey-decline-0001'
  }, {subject: ownerReady.subject, ownerSubject: ownerReady.subject});
  await assert.rejects(
    () => declineMemberFamilyInvitation(DB, ownerReady, {
      requestId: 'journey-family-steal-d-01',
      invitationId: invitationThree.invitation_id
    }),
    (error) => error.status === 404
  );
  const declinedInvite = await declineMemberFamilyInvitation(DB, contributor, {
    requestId: 'journey-family-decline-01',
    invitationId: invitationThree.invitation_id
  });
  assert.equal(declinedInvite.status, 'DECLINED');
  const replayedDecline = await declineMemberFamilyInvitation(DB, contributor, {
    requestId: 'journey-family-decline-01',
    invitationId: invitationThree.invitation_id
  });
  assert.equal(replayedDecline.idempotent, true);
  const afterDecline = await listMemberFamily(DB, contributor);
  assert.equal(afterDecline.pending.length, 0);
  assert.equal(afterDecline.items.length, 2);
  const tree = await getMemberFamilyTree(DB, contributor, family.family_id);
  assert.equal(tree.state, 'empty');
  const person = await createMemberFamilyPerson(DB, contributor, {
    requestId: 'journey-family-person-001',
    familyId: family.family_id,
    displayName: 'Linked relative'
  });
  assert.equal(person.faith_inferred, false);
  const personDetail = await getMemberFamilyPerson(DB, contributor, person.person_id);
  assert.equal(personDetail.display_name, 'Linked relative');
  assert.equal(personDetail.faith_inferred, false);
  await assert.rejects(
    () => getMemberFamilyPerson(DB, contributor, 'family-person-missing-000001'),
    (error) => error.status === 404
  );
  const filledTree = await getMemberFamilyTree(DB, contributor, family.family_id);
  assert.equal(filledTree.state, 'ready');
  const event = await createMemberFamilyCalendarEvent(DB, contributor, {
    requestId: 'journey-family-event-0001',
    familyId: family.family_id,
    title: 'Family gathering',
    startsAt: Math.floor(Date.now() / 1000) + 86400
  });
  assert.equal(event.faith_inferred, false);
  const eventDetail = await getMemberFamilyEvent(DB, contributor, event.event_id);
  assert.equal(eventDetail.title, 'Family gathering');
  await assert.rejects(
    () => getMemberFamilyEvent(DB, contributor, 'family-event-missing-0000001'),
    (error) => error.status === 404
  );
  const calendar = await getMemberFamilyCalendar(DB, contributor, family.family_id);
  assert.equal(calendar.state, 'ready');
  const vacantForum = await getMemberFamilyForum(DB, contributor, family.family_id);
  assert.equal(vacantForum.state, 'empty');
  const post = await createMemberFamilyPost(DB, contributor, {
    requestId: 'journey-family-forum-001',
    familyId: family.family_id,
    title: 'Family welcome',
    bodyText: 'A private family note.'
  });
  assert.equal(post.faith_inferred, false);
  const postDetail = await getMemberFamilyPost(DB, contributor, post.post_id);
  assert.equal(postDetail.title, 'Family welcome');
  await assert.rejects(
    () => getMemberFamilyPost(DB, contributor, 'family-post-missing-000000001'),
    (error) => error.status === 404
  );
  const forum = await getMemberFamilyForum(DB, contributor, family.family_id);
  assert.equal(forum.state, 'ready');
  assert.equal(forum.items[0].title, 'Family welcome');
  const vacantInvites = await listMemberFamilyInvitations(DB, contributor);
  assert.equal(typeof vacantInvites.pending.length, 'number');
  const rsvp = await createMemberFamilyRsvp(DB, contributor, {
    requestId: 'journey-family-rsvp-0001',
    familyId: family.family_id,
    eventId: event.event_id,
    response: 'YES'
  });
  assert.equal(rsvp.response, 'YES');
  const rsvpDetail = await getMemberFamilyRsvp(DB, contributor, rsvp.rsvp_id);
  assert.equal(rsvpDetail.response, 'YES');
  assert.equal(rsvpDetail.event_id, event.event_id);
  assert.equal(rsvpDetail.faith_inferred, false);
  await assert.rejects(
    () => getMemberFamilyRsvp(DB, contributor, 'family-rsvp-missing-0000001'),
    (error) => error.status === 404
  );
  assert.equal(rsvp.account_subject, contributor.subject);
  const calendarWithRsvp = await getMemberFamilyCalendar(DB, contributor, family.family_id);
  assert.equal(calendarWithRsvp.items[0].rsvps[0].response, 'YES');
  const secondPerson = await createMemberFamilyPerson(DB, contributor, {
    requestId: 'journey-family-person-002',
    familyId: family.family_id,
    displayName: 'Second relative'
  });
  const relationship = await createMemberFamilyRelationship(DB, contributor, {
    requestId: 'journey-family-rel-00001',
    familyId: family.family_id,
    personAId: person.person_id,
    personBId: secondPerson.person_id,
    relationshipType: 'SIBLING_OF'
  });
  assert.equal(relationship.status, 'PROPOSED');
  const comment = await createMemberFamilyComment(DB, contributor, {
    requestId: 'journey-family-cmt-00001',
    familyId: family.family_id,
    postId: post.post_id,
    bodyText: 'A private family reply.'
  });
  assert.equal(comment.body_text, 'A private family reply.');
  const spaceDetail = await getMemberFamilySpace(DB, contributor, family.family_id);
  assert.equal(spaceDetail.faith_inferred, false);
  assert.equal(spaceDetail.invitation_only, true);
  const relationshipDetail = await getMemberFamilyRelationship(DB, contributor, relationship.relationship_id);
  assert.equal(relationshipDetail.relationship_type, 'SIBLING_OF');
  assert.equal(relationshipDetail.faith_inferred, false);
  const commentDetail = await getMemberFamilyComment(DB, contributor, comment.comment_id);
  assert.equal(commentDetail.body_text, 'A private family reply.');
  assert.equal(commentDetail.post_id, post.post_id);
  await assert.rejects(
    () => getMemberFamilySpace(DB, contributor, null),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberFamilySpace(DB, contributor, 'family-missing-0000000001'),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => getMemberFamilyRelationship(DB, contributor, 'family-rel-missing-00000001'),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => getMemberFamilyComment(DB, contributor, 'family-cmt-missing-00000001'),
    (error) => error.status === 404
  );
  const forumWithComments = await getMemberFamilyForum(DB, contributor, family.family_id);
  assert.equal(forumWithComments.items[0].comments[0].body_text, 'A private family reply.');
  await assert.rejects(
    () => createMemberFamilyRsvp(DB, contributor, {
      requestId: 'journey-family-rsvp-0002',
      familyId: family.family_id,
      eventId: event.event_id,
      response: 'NO'
    }),
    (error) => error.status === 409
  );
  const secondEvent = await createMemberFamilyCalendarEvent(DB, contributor, {
    requestId: 'journey-family-event-0002',
    familyId: family.family_id,
    title: 'Second gathering',
    startsAt: Math.floor(Date.now() / 1000) + 172800
  });
  const rsvpNo = await createMemberFamilyRsvp(DB, contributor, {
    requestId: 'journey-family-rsvp-0003',
    familyId: family.family_id,
    eventId: secondEvent.event_id,
    response: 'NO'
  });
  assert.equal(rsvpNo.response, 'NO');
  const rsvpNoDetail = await getMemberFamilyRsvp(DB, contributor, rsvpNo.rsvp_id);
  assert.equal(rsvpNoDetail.response, 'NO');
  assert.equal(rsvpNoDetail.event_id, secondEvent.event_id);
  const maybeEvent = await createMemberFamilyCalendarEvent(DB, contributor, {
    requestId: 'journey-family-event-0003',
    familyId: family.family_id,
    title: 'Maybe gathering',
    startsAt: Math.floor(Date.now() / 1000) + 259200
  });
  const rsvpMaybe = await createMemberFamilyRsvp(DB, contributor, {
    requestId: 'journey-family-rsvp-0004',
    familyId: family.family_id,
    eventId: maybeEvent.event_id,
    response: 'MAYBE'
  });
  assert.equal(rsvpMaybe.response, 'MAYBE');
  const rsvpMaybeDetail = await getMemberFamilyRsvp(DB, contributor, rsvpMaybe.rsvp_id);
  assert.equal(rsvpMaybeDetail.response, 'MAYBE');
  const emptyReunions = await listMemberFamilyReunions(DB, contributor, family.family_id);
  assert.equal(emptyReunions.state, 'empty');
  assert.equal(emptyReunions.faith_inferred, false);
  const reunion = await createMemberFamilyReunion(DB, contributor, {
    requestId: 'journey-family-reunion-01',
    familyId: family.family_id,
    title: 'Summer reunion'
  });
  assert.equal(reunion.title, 'Summer reunion');
  assert.equal(reunion.status, 'PLANNING');
  assert.equal(reunion.faith_inferred, false);
  const reunionDetail = await getMemberFamilyReunion(DB, contributor, reunion.reunion_id);
  assert.equal(reunionDetail.title, 'Summer reunion');
  await assert.rejects(
    () => getMemberFamilyReunion(DB, contributor, 'fam-reu-missing-reunion-00001'),
    (error) => error.status === 404
  );
  const listedReunions = await listMemberFamilyReunions(DB, contributor, family.family_id);
  assert.equal(listedReunions.state, 'ready');
  const proposal = await proposeMemberFamilyReunionLocation(DB, contributor, {
    requestId: 'journey-family-reu-loc-01',
    reunionId: reunion.reunion_id,
    locationLabel: 'Lakeside pavilion'
  });
  assert.equal(proposal.location_label, 'Lakeside pavilion');
  assert.equal(proposal.faith_inferred, false);
  const proposalDetail = await getMemberFamilyReunionProposal(DB, contributor, proposal.proposal_id);
  assert.equal(proposalDetail.reunion_title, 'Summer reunion');
  await assert.rejects(
    () => getMemberFamilyReunionProposal(DB, contributor, 'fam-loc-missing-proposal-0001'),
    (error) => error.status === 404
  );
  const vote = await voteMemberFamilyReunionLocation(DB, contributor, {
    requestId: 'journey-family-reu-vote-01',
    proposalId: proposal.proposal_id,
    voteValue: 'FOR'
  });
  assert.equal(vote.vote_value, 'FOR');
  const voteDetail = await getMemberFamilyReunionVote(DB, contributor, vote.vote_id);
  assert.equal(voteDetail.location_label, 'Lakeside pavilion');
  await assert.rejects(
    () => voteMemberFamilyReunionLocation(DB, contributor, {
      requestId: 'journey-family-reu-vote-02',
      proposalId: proposal.proposal_id
    }),
    (error) => error.status === 400
  );
  const reunionRsvp = await rsvpMemberFamilyReunion(DB, contributor, {
    requestId: 'journey-family-reu-rsvp-01',
    reunionId: reunion.reunion_id,
    response: 'YES'
  });
  assert.equal(reunionRsvp.response, 'YES');
  assert.equal(reunionRsvp.guest_count, 1);
  const reunionRsvpDetail = await getMemberFamilyReunionRsvp(DB, contributor, reunionRsvp.rsvp_id);
  assert.equal(reunionRsvpDetail.reunion_title, 'Summer reunion');
  await assert.rejects(
    () => rsvpMemberFamilyReunion(DB, contributor, {
      requestId: 'journey-family-reu-rsvp-02',
      reunionId: reunion.reunion_id
    }),
    (error) => error.status === 400
  );
  const emptyExpenses = await listMemberFamilyReunionExpenses(DB, contributor, reunion.reunion_id);
  assert.equal(emptyExpenses.state, 'empty');
  assert.equal(emptyExpenses.charged, false);
  assert.equal(emptyExpenses.live_payment, false);
  assert.equal(emptyExpenses.payment_moved, false);
  await assert.rejects(
    () => listMemberFamilyReunionExpenses(DB, contributor, null),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberFamilyReunionExpense(DB, contributor, null),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberFamilyReunionExpense(DB, contributor, 'fam-exp-missing-expense-000001'),
    (error) => error.status === 404
  );
  const expense = await recordMemberFamilyReunionExpense(DB, contributor, {
    requestId: 'journey-family-reu-exp-01',
    reunionId: reunion.reunion_id,
    label: 'Picnic food',
    amountCents: 1000,
    currencyCode: 'USD'
  });
  assert.equal(expense.label, 'Picnic food');
  assert.equal(expense.status, 'RECORDED');
  assert.equal(expense.amount_cents, 1000);
  assert.equal(expense.currency_code, 'USD');
  assert.equal(expense.charged, false);
  assert.equal(expense.live_payment, false);
  assert.equal(expense.payment_moved, false);
  assert.equal(expense.faith_inferred, false);
  assert.equal('account_subject' in expense, false);
  const expenseDetail = await getMemberFamilyReunionExpense(DB, contributor, expense.expense_id);
  assert.equal(expenseDetail.expense_id, expense.expense_id);
  assert.equal(expenseDetail.status, 'RECORDED');
  await assert.rejects(
    () => recordMemberFamilyReunionExpense(DB, contributor, {
      requestId: 'journey-family-reu-exp-eur',
      reunionId: reunion.reunion_id,
      label: 'Euro picnic',
      amountCents: 1000,
      currencyCode: 'EUR'
    }),
    (error) => error.status === 400
  );
  const listedExpenses = await listMemberFamilyReunionExpenses(DB, contributor, reunion.reunion_id);
  assert.equal(listedExpenses.state, 'ready');
  assert.equal(listedExpenses.items[0].expense_id, expense.expense_id);
  const distributed = await distributeMemberFamilyReunionExpense(DB, contributor, {
    requestId: 'journey-family-reu-exp-dist-01',
    expenseId: expense.expense_id
  });
  assert.equal(distributed.status, 'DISTRIBUTED');
  assert.equal(distributed.shares.length, 1);
  assert.equal(distributed.shares[0].share_cents, 1000);
  assert.equal(distributed.shares[0].self, true);
  assert.equal('account_subject' in distributed.shares[0], false);
  assert.equal(distributed.charged, false);
  assert.equal(distributed.payment_moved, false);
  const distributedDetail = await getMemberFamilyReunionExpense(DB, contributor, expense.expense_id);
  assert.equal(distributedDetail.status, 'DISTRIBUTED');
  await assert.rejects(
    () => distributeMemberFamilyReunionExpense(DB, contributor, {
      requestId: 'journey-family-reu-exp-dist-02',
      expenseId: expense.expense_id
    }),
    (error) => error.status === 409
  );
  const unpaidReunion = await createMemberFamilyReunion(DB, contributor, {
    requestId: 'journey-family-reunion-02',
    familyId: family.family_id,
    title: 'Unpaid reunion'
  });
  const unpaidExpense = await recordMemberFamilyReunionExpense(DB, contributor, {
    requestId: 'journey-family-reu-exp-02',
    reunionId: unpaidReunion.reunion_id,
    label: 'Hall rental',
    amountCents: 500
  });
  await assert.rejects(
    () => distributeMemberFamilyReunionExpense(DB, contributor, {
      requestId: 'journey-family-reu-exp-dist-03',
      expenseId: unpaidExpense.expense_id
    }),
    (error) => error.status === 400
  );
  const emptyProposals = await listMemberFamilyProposals(DB, contributor, family.family_id);
  assert.equal(emptyProposals.state, 'empty');
  assert.equal(emptyProposals.faith_inferred, false);
  await assert.rejects(
    () => listMemberFamilyProposals(DB, contributor, null),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberFamilyProposal(DB, contributor, null),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberFamilyProposal(DB, contributor, 'fam-prop-missing-proposal-0001'),
    (error) => error.status === 404
  );
  const familyProposal = await submitMemberFamilyProposal(DB, contributor, {
    requestId: 'journey-family-proposal-01',
    familyId: family.family_id,
    title: 'Shared cookbook',
    bodySummary: 'Collect recipes from each branch for a private family book.'
  });
  assert.equal(familyProposal.title, 'Shared cookbook');
  assert.equal(familyProposal.status, 'OPEN');
  assert.equal(familyProposal.faith_inferred, false);
  assert.equal(familyProposal.self, true);
  assert.equal('submitted_by_subject' in familyProposal, false);
  const familyProposalDetail = await getMemberFamilyProposal(DB, contributor, familyProposal.proposal_id);
  assert.equal(familyProposalDetail.body_summary, 'Collect recipes from each branch for a private family book.');
  await assert.rejects(
    () => submitMemberFamilyProposal(DB, contributor, {
      requestId: 'journey-family-proposal-02',
      familyId: family.family_id,
      title: 'Empty summary',
      bodySummary: ''
    }),
    (error) => error.status === 400
  );
  const listedProposals = await listMemberFamilyProposals(DB, contributor, family.family_id);
  assert.equal(listedProposals.state, 'ready');
  assert.equal(listedProposals.items[0].proposal_id, familyProposal.proposal_id);
  const emptyArchive = await listMemberFamilyArchiveRecords(DB, contributor, family.family_id);
  assert.equal(emptyArchive.state, 'empty');
  assert.equal(emptyArchive.file_uploaded, false);
  assert.equal(emptyArchive.live_storage, false);
  await assert.rejects(
    () => listMemberFamilyArchiveRecords(DB, contributor, null),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberFamilyArchiveRecord(DB, contributor, null),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberFamilyArchiveRecord(DB, contributor, 'fam-arch-missing-record-000001'),
    (error) => error.status === 404
  );
  const archiveRecord = await createMemberFamilyArchiveRecord(DB, contributor, {
    requestId: 'journey-family-archive-01',
    familyId: family.family_id,
    personId: person.person_id,
    recordType: 'BIRTH',
    title: 'Birth note',
    note: 'Recorded from family memory.'
  });
  assert.equal(archiveRecord.record_type, 'BIRTH');
  assert.equal(archiveRecord.person_id, person.person_id);
  assert.equal(archiveRecord.file_uploaded, false);
  assert.equal(archiveRecord.live_storage, false);
  assert.equal(archiveRecord.faith_inferred, false);
  assert.equal('object_key' in archiveRecord, false);
  assert.equal('uploaded_by_subject' in archiveRecord, false);
  const archiveDetail = await getMemberFamilyArchiveRecord(DB, contributor, archiveRecord.record_id);
  assert.equal(archiveDetail.title, 'Birth note');
  await assert.rejects(
    () => createMemberFamilyArchiveRecord(DB, contributor, {
      requestId: 'journey-family-archive-photo',
      familyId: family.family_id,
      recordType: 'PHOTO',
      title: 'Family photo',
      note: 'Would require file bytes.'
    }),
    (error) => error.status === 400
  );
  const diploma = await createMemberFamilyArchiveRecord(DB, contributor, {
    requestId: 'journey-family-archive-diploma',
    familyId: family.family_id,
    personId: person.person_id,
    recordType: 'DIPLOMA',
    title: 'School diploma',
    note: 'Recorded from family memory.'
  });
  assert.equal(diploma.record_type, 'DIPLOMA');
  assert.equal(diploma.file_uploaded, false);
  assert.equal(diploma.live_storage, false);
  assert.equal('object_key' in diploma, false);
  const diplomaDetail = await getMemberFamilyArchiveRecord(DB, contributor, diploma.record_id);
  assert.equal(diplomaDetail.title, 'School diploma');
  const listedArchive = await listMemberFamilyArchiveRecords(DB, contributor, family.family_id);
  assert.equal(listedArchive.state, 'ready');
  assert.equal(listedArchive.items.some((item) => item.record_id === archiveRecord.record_id), true);
  assert.equal(listedArchive.items.some((item) => item.record_id === diploma.record_id), true);
  const emptyMemorials = await listMemberFamilyMemorials(DB, contributor, family.family_id);
  assert.equal(emptyMemorials.state, 'empty');
  assert.equal(emptyMemorials.memorial, true);
  assert.equal(emptyMemorials.file_uploaded, false);
  assert.equal(emptyMemorials.live_storage, false);
  await assert.rejects(
    () => listMemberFamilyMemorials(DB, contributor, null),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberFamilyMemorial(DB, contributor, null),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberFamilyMemorial(DB, contributor, 'family-person-missing-000001'),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => getMemberFamilyMemorial(DB, contributor, person.person_id),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => createMemberFamilyPerson(DB, contributor, {
      requestId: 'journey-family-person-invalid',
      familyId: family.family_id,
      displayName: 'Invalid living status',
      livingStatus: 'PHOTO'
    }),
    (error) => error.status === 400
  );
  const memorialPerson = await createMemberFamilyPerson(DB, contributor, {
    requestId: 'journey-family-person-deceased',
    familyId: family.family_id,
    displayName: 'Remembered relative',
    livingStatus: 'DECEASED'
  });
  assert.equal(memorialPerson.living_status, 'DECEASED');
  assert.equal(memorialPerson.faith_inferred, false);
  const memorialDetail = await getMemberFamilyMemorial(DB, contributor, memorialPerson.person_id);
  assert.equal(memorialDetail.display_name, 'Remembered relative');
  assert.equal(memorialDetail.living_status, 'DECEASED');
  assert.equal(memorialDetail.memorial, true);
  assert.equal(memorialDetail.file_uploaded, false);
  assert.equal(memorialDetail.live_storage, false);
  assert.equal(memorialDetail.self, false);
  assert.equal('linked_account_subject' in memorialDetail, false);
  const listedMemorials = await listMemberFamilyMemorials(DB, contributor, family.family_id);
  assert.equal(listedMemorials.state, 'ready');
  assert.equal(listedMemorials.items.some((item) => item.person_id === memorialPerson.person_id), true);
  assert.equal(listedMemorials.items.some((item) => item.person_id === person.person_id), false);
  const listedTimelines = await listMemberFamilyTimelines(DB, contributor, family.family_id);
  assert.equal(listedTimelines.state, 'ready');
  assert.equal(listedTimelines.items.some((item) => item.person_id === person.person_id), true);
  assert.equal(listedTimelines.items.some((item) => item.person_id === memorialPerson.person_id), false);
  const emptyTimeline = await getMemberFamilyTimeline(DB, contributor, memorialPerson.person_id);
  assert.equal(emptyTimeline.state, 'empty');
  assert.equal(emptyTimeline.file_uploaded, false);
  assert.equal(emptyTimeline.live_storage, false);
  assert.equal(emptyTimeline.display_name, 'Remembered relative');
  await assert.rejects(
    () => listMemberFamilyTimelines(DB, contributor, null),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberFamilyTimeline(DB, contributor, null),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberFamilyTimeline(DB, contributor, 'family-person-missing-000001'),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => createMemberFamilyTimelineEvent(DB, contributor, {
      requestId: 'journey-family-timeline-01',
      familyId: family.family_id,
      recordType: 'CERTIFICATE',
      title: 'Missing person',
      note: 'Would need a person.'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => createMemberFamilyTimelineEvent(DB, contributor, {
      requestId: 'journey-family-timeline-photo',
      familyId: family.family_id,
      personId: memorialPerson.person_id,
      recordType: 'PHOTO',
      title: 'Timeline photo',
      note: 'Would require file bytes.'
    }),
    (error) => error.status === 400
  );
  const timelineEvent = await createMemberFamilyTimelineEvent(DB, contributor, {
    requestId: 'journey-family-timeline-02',
    familyId: family.family_id,
    personId: memorialPerson.person_id,
    recordType: 'CERTIFICATE',
    title: 'Service certificate',
    note: 'Recorded from family memory.'
  });
  assert.equal(timelineEvent.record_type, 'CERTIFICATE');
  assert.equal(timelineEvent.person_id, memorialPerson.person_id);
  assert.equal(timelineEvent.file_uploaded, false);
  assert.equal(timelineEvent.live_storage, false);
  assert.equal('object_key' in timelineEvent, false);
  const timelineDetail = await getMemberFamilyTimeline(DB, contributor, memorialPerson.person_id);
  assert.equal(timelineDetail.state, 'ready');
  assert.equal(timelineDetail.items.some((item) => item.record_id === timelineEvent.record_id), true);
  const listedTimelinesReady = await listMemberFamilyTimelines(DB, contributor, family.family_id);
  assert.equal(listedTimelinesReady.items.some((item) => item.person_id === memorialPerson.person_id), true);
  const emptyBallots = await listMemberFamilyBallots(DB, contributor, family.family_id);
  assert.equal(emptyBallots.state, 'empty');
  assert.equal(emptyBallots.six_month, true);
  await assert.rejects(
    () => listMemberFamilyBallots(DB, contributor, null),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberFamilyBallot(DB, contributor, null),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberFamilyBallot(DB, contributor, 'fam-bal-missing-ballot-000000001'),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => openMemberFamilyBallot(DB, contributor, {
      requestId: 'journey-family-ballot-01',
      familyId: family.family_id,
      title: 'Empty proposals',
      proposalIds: []
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => openMemberFamilyBallot(DB, contributor, {
      requestId: 'journey-family-ballot-02',
      familyId: family.family_id,
      title: 'Unknown proposal',
      proposalIds: ['fam-prop-missing-proposal-000001']
    }),
    (error) => error.status === 404
  );
  const ballot = await openMemberFamilyBallot(DB, contributor, {
    requestId: 'journey-family-ballot-03',
    familyId: family.family_id,
    title: 'Midyear family ballot',
    proposalIds: [familyProposal.proposal_id]
  });
  assert.equal(ballot.status, 'OPEN');
  assert.equal(ballot.six_month, true);
  assert.equal(ballot.faith_inferred, false);
  assert.deepEqual(ballot.proposal_ids, [familyProposal.proposal_id]);
  const ballotDetail = await getMemberFamilyBallot(DB, contributor, ballot.ballot_id);
  assert.equal(ballotDetail.title, 'Midyear family ballot');
  const listedBallots = await listMemberFamilyBallots(DB, contributor, family.family_id);
  assert.equal(listedBallots.state, 'ready');
  assert.equal(listedBallots.items[0].ballot_id, ballot.ballot_id);
  const ballotedProposal = await getMemberFamilyProposal(DB, contributor, familyProposal.proposal_id);
  assert.equal(ballotedProposal.status, 'BALLOTED');
  await assert.rejects(
    () => getMemberFamilyBallotVote(DB, contributor, null),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberFamilyBallotVote(DB, contributor, 'fam-bvote-missing-vote-00000001'),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => voteMemberFamilyBallot(DB, contributor, {
      requestId: 'journey-family-ballot-vote-01',
      ballotId: ballot.ballot_id,
      proposalId: familyProposal.proposal_id,
      voteValue: 'MAYBE'
    }),
    (error) => error.status === 400
  );
  const ballotVote = await voteMemberFamilyBallot(DB, contributor, {
    requestId: 'journey-family-ballot-vote-02',
    ballotId: ballot.ballot_id,
    proposalId: familyProposal.proposal_id,
    voteValue: 'FOR'
  });
  assert.equal(ballotVote.vote_value, 'FOR');
  assert.equal(ballotVote.self, true);
  assert.equal('voter_subject' in ballotVote, false);
  const ballotVoteDetail = await getMemberFamilyBallotVote(DB, contributor, ballotVote.vote_id);
  assert.equal(ballotVoteDetail.vote_value, 'FOR');
  const replayedBallotVote = await voteMemberFamilyBallot(DB, contributor, {
    requestId: 'journey-family-ballot-vote-02',
    ballotId: ballot.ballot_id,
    proposalId: familyProposal.proposal_id,
    voteValue: 'FOR'
  });
  assert.equal(replayedBallotVote.idempotent, true);
  const thirdPerson = await createMemberFamilyPerson(DB, contributor, {
    requestId: 'journey-family-person-003',
    familyId: family.family_id,
    displayName: 'Parent relative'
  });
  const parentOf = await createMemberFamilyRelationship(DB, contributor, {
    requestId: 'journey-family-rel-00002',
    familyId: family.family_id,
    personAId: thirdPerson.person_id,
    personBId: person.person_id,
    relationshipType: 'PARENT_OF'
  });
  assert.equal(parentOf.relationship_type, 'PARENT_OF');

  const maker = await member(DB, env, ownerReady, {
    handle: 'journey-idd-maker',
    role: 'MAKER',
    requestPrefix: 'journey-idd'
  });
  const vacant = await getMemberArtisanWorkspace(DB, maker);
  assert.equal(vacant.state, 'empty');
  const vacantSubmissions = await listMemberArtisanSubmissions(DB, maker);
  assert.equal(vacantSubmissions.state, 'empty');
  const vacantAssignments = await listMemberArtisanAssignments(DB, maker);
  assert.equal(vacantAssignments.state, 'empty');
  const vacantTimes = await listMemberArtisanTimeEntries(DB, maker);
  assert.equal(vacantTimes.state, 'empty');
  assert.equal(vacant.identity_verification.enabled, false);
  assert.equal(vacant.identity_verification.status, 'DISABLED');
  assert.deepEqual(vacant.time_entries, []);
  const vacantProfile = await getMemberArtisanProfile(DB, maker);
  assert.equal(vacantProfile.state, 'empty');
  assert.equal(vacantProfile.faith_inferred, false);
  const vacantAssessments = await listMemberArtisanAssessments(DB, maker);
  assert.equal(vacantAssessments.state, 'empty');
  await assert.rejects(
    () => createMemberArtisanAssessment(DB, maker, {
      requestId: 'journey-artisan-assess-empty',
      motorLevel: 'GUIDED'
    }),
    (error) => error.status === 404
  );
  const vacantInstructions = await listMemberArtisanInstructionPacks(DB, maker);
  assert.equal(vacantInstructions.state, 'empty');
  await assert.rejects(
    () => createMemberArtisanInstructionPack(DB, maker, {
      requestId: 'journey-artisan-ipack-empty',
      assignmentId: 'artisan-asg-missing-assign-01',
      format: 'STEPPED',
      title: 'Empty pack',
      steps: [{body: 'Tape the first edge'}]
    }),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => createMemberArtisanProfile(DB, maker, {
      requestId: 'journey-artisan-profile-bad',
      displayName: 'Private maker',
      preferredLanguage: 'en',
      communicationPreference: 'sms'
    }),
    (error) => error.status === 400
  );
  const createdProfile = await createMemberArtisanProfile(DB, maker, {
    requestId: 'journey-artisan-profile-01',
    displayName: 'Private maker',
    preferredLanguage: 'en',
    communicationPreference: 'email'
  });
  assert.equal(createdProfile.display_name, 'Private maker');
  assert.equal(createdProfile.privacy_level, 'PRIVATE');
  assert.equal(createdProfile.faith_inferred, false);
  assert.equal(createdProfile.identity_verification.enabled, false);
  assert.equal('account_subject' in createdProfile, false);
  const profileDetail = await getMemberArtisanProfile(DB, maker);
  assert.equal(profileDetail.state, 'ready');
  assert.equal(profileDetail.participant.display_name, 'Private maker');
  const replayedProfile = await createMemberArtisanProfile(DB, maker, {
    requestId: 'journey-artisan-profile-01',
    displayName: 'Private maker',
    preferredLanguage: 'en',
    communicationPreference: 'email'
  });
  assert.equal(replayedProfile.idempotent, true);
  await assert.rejects(
    () => createMemberArtisanProfile(DB, maker, {
      requestId: 'journey-artisan-profile-dup',
      displayName: 'Private maker',
      preferredLanguage: 'en',
      communicationPreference: 'email'
    }),
    (error) => error.status === 409
  );
  const workspace = await getMemberArtisanWorkspace(DB, maker);
  assert.equal(workspace.state, 'ready');
  assert.equal(workspace.identity_verification.enabled, false);
  assert.equal(workspace.participant.display_name, 'Private maker');
  assert.equal(workspace.assignments.length, 0);
  assert.deepEqual(workspace.time_entries, []);
  await createArtisanAssignment(DB, {
    requestId: 'journey-artisan-asg-00001',
    participantId: workspace.participant.participant_id,
    title: 'Private supported task'
  }, {subject: ownerReady.subject, ownerSubject: ownerReady.subject});
  const assigned = await getMemberArtisanWorkspace(DB, maker);
  assert.equal(assigned.assignments[0].title, 'Private supported task');
  const assignmentAccepted = await respondMemberArtisanAssignment(DB, maker, {
    requestId: 'journey-artisan-acc-00001',
    assignmentId: assigned.assignments[0].assignment_id,
    action: 'ACCEPT'
  });
  assert.equal(assignmentAccepted.status, 'ACCEPTED');
  assert.equal(assignmentAccepted.identity_verification.enabled, false);
  const assignmentDetail = await getMemberArtisanAssignment(DB, maker, assigned.assignments[0].assignment_id);
  assert.equal(assignmentDetail.title, 'Private supported task');
  assert.equal(assignmentDetail.identity_verification.enabled, false);
  await assert.rejects(
    () => getMemberArtisanAssignment(DB, maker, 'artisan-asg-missing-assignment01'),
    (error) => error.status === 404
  );
  const startedAt = 1_700_000_000;
  const timed = await createMemberArtisanTimeEntry(DB, maker, {
    requestId: 'journey-artisan-time-00001',
    assignmentId: assigned.assignments[0].assignment_id,
    startedAt,
    endedAt: startedAt + 1800,
    breakSeconds: 0,
    note: 'Sandbox hours'
  });
  assert.equal(timed.status, 'DRAFT');
  assert.equal(timed.identity_verification.enabled, false);
  const timeDetail = await getMemberArtisanTimeEntry(DB, maker, timed.time_entry_id);
  assert.equal(timeDetail.status, 'DRAFT');
  assert.equal(timeDetail.note, 'Sandbox hours');
  const replayedTime = await createMemberArtisanTimeEntry(DB, maker, {
    requestId: 'journey-artisan-time-00001',
    assignmentId: assigned.assignments[0].assignment_id,
    startedAt,
    endedAt: startedAt + 1800,
    breakSeconds: 0,
    note: 'Sandbox hours'
  });
  assert.equal(replayedTime.idempotent, true);
  await assert.rejects(
    () => createMemberArtisanTimeEntry(DB, maker, {
      requestId: 'journey-artisan-time-00002',
      assignmentId: assigned.assignments[0].assignment_id,
      startedAt: startedAt + 600,
      endedAt: startedAt + 2400
    }),
    (error) => error.status === 409
  );
  await assert.rejects(
    () => createMemberArtisanTimeEntry(DB, maker, {
      requestId: 'journey-artisan-time-00003',
      assignmentId: 'artisan-asg-missing-assignment01',
      startedAt: startedAt + 7200,
      endedAt: startedAt + 9000
    }),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => createMemberArtisanTimeEntry(DB, maker, {
      requestId: 'journey-artisan-time-00004',
      startedAt: 'now',
      endedAt: startedAt + 1800
    }),
    (error) => error.status === 400
  );
  const listedAssignments = await listMemberArtisanAssignments(DB, maker);
  assert.equal(listedAssignments.state, 'ready');
  const listedTimes = await listMemberArtisanTimeEntries(DB, maker);
  assert.equal(listedTimes.state, 'ready');
  assert.equal(listedTimes.items[0].time_entry_id, timed.time_entry_id);
  assert.equal(timeDetail.identity_verification.enabled, false);
  await assert.rejects(
    () => getMemberArtisanTimeEntry(DB, maker, 'artisan-time-missing-entry-0001'),
    (error) => error.status === 404
  );
  const vacantHelp = await listMemberArtisanHelpRequests(DB, maker);
  assert.equal(vacantHelp.state, 'empty');
  const coached = await createMemberArtisanHelpRequest(DB, maker, {
    requestId: 'journey-artisan-coach-0001',
    assignmentId: assigned.assignments[0].assignment_id,
    summary: 'Need a simpler step'
  });
  assert.equal(coached.status, 'REQUESTED');
  assert.equal(coached.channel, 'IN_APP');
  assert.equal(coached.emergency_guarantee, false);
  assert.equal(coached.identity_verification.enabled, false);
  const helpDetail = await getMemberArtisanHelpRequest(DB, maker, coached.help_id);
  assert.equal(helpDetail.summary, 'Need a simpler step');
  assert.equal(helpDetail.emergency_guarantee, false);
  const listedHelp = await listMemberArtisanHelpRequests(DB, maker);
  assert.equal(listedHelp.state, 'ready');
  assert.equal(listedHelp.items[0].help_id, coached.help_id);
  const replayedHelp = await createMemberArtisanHelpRequest(DB, maker, {
    requestId: 'journey-artisan-coach-0001',
    assignmentId: assigned.assignments[0].assignment_id,
    summary: 'Need a simpler step'
  });
  assert.equal(replayedHelp.idempotent, true);
  await assert.rejects(
    () => createMemberArtisanHelpRequest(DB, maker, {
      requestId: 'journey-artisan-coach-0002',
      assignmentId: 'artisan-asg-missing-assignment01',
      summary: 'Need a simpler step'
    }),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => createMemberArtisanHelpRequest(DB, maker, {
      requestId: 'journey-artisan-coach-0003',
      channel: 'PHONE',
      summary: 'Need a simpler step'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => createMemberArtisanHelpRequest(DB, maker, {
      requestId: 'journey-artisan-coach-0004',
      summary: ''
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberArtisanHelpRequest(DB, maker, 'artisan-help-missing-request01'),
    (error) => error.status === 404
  );
  const vacantSchedules = await listMemberArtisanSchedules(DB, maker);
  assert.equal(vacantSchedules.state, 'empty');
  const vacantChanges = await listMemberArtisanScheduleChanges(DB, maker);
  assert.equal(vacantChanges.state, 'empty');
  const vacantAbilities = await listMemberArtisanAbilities(DB, maker);
  assert.equal(vacantAbilities.state, 'empty');
  const vacantPrograms = await listMemberArtisanSkillsPrograms(DB, maker);
  assert.equal(vacantPrograms.state, 'empty');
  const vacantEnrollments = await listMemberArtisanSkillsEnrollments(DB, maker);
  assert.equal(vacantEnrollments.state, 'empty');
  const vacantModules = await listMemberArtisanSkillsModules(DB, maker);
  assert.equal(vacantModules.state, 'empty');
  const vacantProgress = await listMemberArtisanSkillsProgress(DB, maker);
  assert.equal(vacantProgress.state, 'empty');
  const scheduled = await createMemberArtisanScheduleEntry(DB, maker, {
    requestId: 'journey-artisan-sched-0001',
    timezone: 'America/New_York',
    startsAt: 1_800_000_000,
    endsAt: 1_800_003_600,
    category: 'WORK',
    note: 'Studio morning'
  });
  assert.equal(scheduled.status, 'SCHEDULED');
  assert.equal(scheduled.category, 'WORK');
  assert.equal(scheduled.identity_verification.enabled, false);
  const scheduleDetail = await getMemberArtisanSchedule(DB, maker, scheduled.schedule_id);
  assert.equal(scheduleDetail.note, 'Studio morning');
  const listedSchedules = await listMemberArtisanSchedules(DB, maker);
  assert.equal(listedSchedules.state, 'ready');
  assert.equal(listedSchedules.items[0].schedule_id, scheduled.schedule_id);
  const replayedSchedule = await createMemberArtisanScheduleEntry(DB, maker, {
    requestId: 'journey-artisan-sched-0001',
    timezone: 'America/New_York',
    startsAt: 1_800_000_000,
    endsAt: 1_800_003_600,
    category: 'WORK',
    note: 'Studio morning'
  });
  assert.equal(replayedSchedule.idempotent, true);
  await assert.rejects(
    () => createMemberArtisanScheduleEntry(DB, maker, {
      requestId: 'journey-artisan-sched-0002',
      timezone: 'America/New_York',
      startsAt: 1_800_001_800,
      endsAt: 1_800_005_000,
      category: 'WORK'
    }),
    (error) => error.status === 409
  );
  await assert.rejects(
    () => createMemberArtisanScheduleEntry(DB, maker, {
      requestId: 'journey-artisan-sched-0003',
      timezone: 'America/New_York',
      startsAt: 1_800_000_000,
      endsAt: 1_800_000_000,
      category: 'WORK'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => createMemberArtisanScheduleEntry(DB, maker, {
      requestId: 'journey-artisan-sched-0004',
      timezone: 'America/New_York',
      startsAt: 1_800_010_000,
      endsAt: 1_800_010_600,
      category: 'PAYROLL'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberArtisanSchedule(DB, maker, 'artisan-sched-missing-entry-001'),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => requestMemberArtisanScheduleChange(DB, maker, {
      requestId: 'journey-artisan-schg-empty',
      scheduleId: 'artisan-sched-missing-entry-001',
      reason: 'Need a later start'
    }),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => requestMemberArtisanScheduleChange(DB, maker, {
      requestId: 'journey-artisan-schg-0002',
      scheduleId: scheduled.schedule_id,
      reason: ''
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => requestMemberArtisanScheduleChange(DB, maker, {
      requestId: 'journey-artisan-schg-0003',
      scheduleId: scheduled.schedule_id,
      proposedStartsAt: 1_800_010_000,
      proposedEndsAt: 1_800_010_000,
      reason: 'Same start and end'
    }),
    (error) => error.status === 400
  );
  const changed = await requestMemberArtisanScheduleChange(DB, maker, {
    requestId: 'journey-artisan-schg-0001',
    scheduleId: scheduled.schedule_id,
    proposedStartsAt: 1_800_007_200,
    proposedEndsAt: 1_800_010_800,
    reason: 'Need a later studio morning'
  });
  assert.equal(changed.status, 'REQUESTED');
  assert.equal(changed.proposed_starts_at, 1_800_007_200);
  assert.equal(changed.self, true);
  assert.equal(changed.identity_verification.enabled, false);
  assert.equal('participant_id' in changed, false);
  const changeDetail = await getMemberArtisanScheduleChange(DB, maker, changed.change_id);
  assert.equal(changeDetail.reason, 'Need a later studio morning');
  const listedChanges = await listMemberArtisanScheduleChanges(DB, maker);
  assert.equal(listedChanges.state, 'ready');
  assert.equal(listedChanges.items[0].change_id, changed.change_id);
  const replayedChange = await requestMemberArtisanScheduleChange(DB, maker, {
    requestId: 'journey-artisan-schg-0001',
    scheduleId: scheduled.schedule_id,
    proposedStartsAt: 1_800_007_200,
    proposedEndsAt: 1_800_010_800,
    reason: 'Need a later studio morning'
  });
  assert.equal(replayedChange.idempotent, true);
  const changedSchedule = await getMemberArtisanSchedule(DB, maker, scheduled.schedule_id);
  assert.equal(changedSchedule.status, 'CHANGE_REQUESTED');
  await assert.rejects(
    () => getMemberArtisanScheduleChange(DB, maker, 'artisan-schg-missing-change-01'),
    (error) => error.status === 404
  );
  const listedAssessmentsEmpty = await listMemberArtisanAssessments(DB, maker);
  assert.equal(listedAssessmentsEmpty.state, 'empty');
  await assert.rejects(
    () => createMemberArtisanAssessment(DB, maker, {
      requestId: 'journey-artisan-assess-0002',
      motorLevel: 'DIAGNOSIS'
    }),
    (error) => error.status === 400
  );
  const assessed = await createMemberArtisanAssessment(DB, maker, {
    requestId: 'journey-artisan-assess-0001',
    motorLevel: 'GUIDED',
    attentionLevel: 'SUPPORT',
    communicationLevel: 'INDEPENDENT',
    fineMotorNotes: 'Uses large grips',
    accommodations: ['large_controls', 'simple_view']
  });
  assert.equal(assessed.status, 'DRAFT');
  assert.equal(assessed.motor_level, 'GUIDED');
  assert.equal(assessed.auto_assigned, false);
  assert.equal(assessed.self, true);
  assert.equal(assessed.identity_verification.enabled, false);
  assert.equal('assessor_subject' in assessed, false);
  assert.equal('participant_id' in assessed, false);
  const assessmentDetail = await getMemberArtisanAssessment(DB, maker, assessed.assessment_id);
  assert.equal(assessmentDetail.fine_motor_notes, 'Uses large grips');
  assert.deepEqual(assessmentDetail.accommodations, ['large_controls', 'simple_view']);
  const listedAssessments = await listMemberArtisanAssessments(DB, maker);
  assert.equal(listedAssessments.state, 'ready');
  assert.equal(listedAssessments.items[0].assessment_id, assessed.assessment_id);
  const replayedAssessment = await createMemberArtisanAssessment(DB, maker, {
    requestId: 'journey-artisan-assess-0001',
    motorLevel: 'GUIDED',
    attentionLevel: 'SUPPORT',
    communicationLevel: 'INDEPENDENT',
    fineMotorNotes: 'Uses large grips',
    accommodations: ['large_controls', 'simple_view']
  });
  assert.equal(replayedAssessment.idempotent, true);
  await assert.rejects(
    () => createMemberArtisanAssessment(DB, maker, {
      requestId: 'journey-artisan-assess-0003',
      accommodations: ['diagnosis']
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberArtisanAssessment(DB, maker, 'artisan-skill-missing-assess-01'),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => submitMemberArtisanAssessment(DB, maker, {
      requestId: 'journey-artisan-assess-submit-empty',
      assessmentId: 'artisan-skill-missing-assess-01'
    }),
    (error) => error.status === 404
  );
  const submittedAssessment = await submitMemberArtisanAssessment(DB, maker, {
    requestId: 'journey-artisan-assess-submit-1',
    assessmentId: assessed.assessment_id
  });
  assert.equal(submittedAssessment.status, 'SUBMITTED');
  assert.equal(submittedAssessment.auto_assigned, false);
  assert.equal(submittedAssessment.identity_verification.enabled, false);
  const submittedAssessmentDetail = await getMemberArtisanAssessment(DB, maker, assessed.assessment_id);
  assert.equal(submittedAssessmentDetail.status, 'SUBMITTED');
  const replayedSubmit = await submitMemberArtisanAssessment(DB, maker, {
    requestId: 'journey-artisan-assess-submit-1',
    assessmentId: assessed.assessment_id
  });
  assert.equal(replayedSubmit.idempotent, true);
  await assert.rejects(
    () => submitMemberArtisanAssessment(DB, maker, {
      requestId: 'journey-artisan-assess-submit-2',
      assessmentId: assessed.assessment_id
    }),
    (error) => error.status === 409
  );
  await assert.rejects(
    () => linkMemberArtisanAbility(DB, maker, {
      requestId: 'journey-artisan-ability-miss',
      assignmentId: 'artisan-asg-missing-assign-01',
      assessmentId: assessed.assessment_id,
      motorRequirement: 'SUPPORT',
      attentionRequirement: 'SUPPORT',
      communicationRequirement: 'GUIDED'
    }),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => linkMemberArtisanAbility(DB, maker, {
      requestId: 'journey-artisan-ability-0002',
      assignmentId: assigned.assignments[0].assignment_id,
      assessmentId: assessed.assessment_id,
      motorRequirement: 'INDEPENDENT',
      attentionRequirement: 'SUPPORT',
      communicationRequirement: 'GUIDED'
    }),
    (error) => error.status === 409
  );
  const linked = await linkMemberArtisanAbility(DB, maker, {
    requestId: 'journey-artisan-ability-0001',
    assignmentId: assigned.assignments[0].assignment_id,
    assessmentId: assessed.assessment_id,
    motorRequirement: 'SUPPORT',
    attentionRequirement: 'SUPPORT',
    communicationRequirement: 'GUIDED',
    selectionRationale: 'Large grips and simple view'
  });
  assert.equal(linked.assessment_id, assessed.assessment_id);
  assert.equal(linked.auto_assigned, false);
  assert.equal(linked.self, true);
  assert.equal(linked.identity_verification.enabled, false);
  assert.equal('participant_id' in linked, false);
  assert.equal('content_hash' in linked, false);
  const abilityDetail = await getMemberArtisanAbility(DB, maker, assigned.assignments[0].assignment_id);
  assert.equal(abilityDetail.motor_requirement, 'SUPPORT');
  const listedAbilities = await listMemberArtisanAbilities(DB, maker);
  assert.equal(listedAbilities.state, 'ready');
  assert.equal(listedAbilities.items[0].assignment_id, assigned.assignments[0].assignment_id);
  const replayedAbility = await linkMemberArtisanAbility(DB, maker, {
    requestId: 'journey-artisan-ability-0001',
    assignmentId: assigned.assignments[0].assignment_id,
    assessmentId: assessed.assessment_id,
    motorRequirement: 'SUPPORT',
    attentionRequirement: 'SUPPORT',
    communicationRequirement: 'GUIDED',
    selectionRationale: 'Large grips and simple view'
  });
  assert.equal(replayedAbility.idempotent, true);
  await assert.rejects(
    () => linkMemberArtisanAbility(DB, maker, {
      requestId: 'journey-artisan-ability-0003',
      assignmentId: assigned.assignments[0].assignment_id,
      assessmentId: assessed.assessment_id,
      motorRequirement: 'SUPPORT',
      attentionRequirement: 'SUPPORT',
      communicationRequirement: 'GUIDED'
    }),
    (error) => error.status === 409
  );
  await assert.rejects(
    () => getMemberArtisanAbility(DB, maker, 'artisan-asg-missing-assign-01'),
    (error) => error.status === 404
  );
  const listedInstructionsEmpty = await listMemberArtisanInstructionPacks(DB, maker);
  assert.equal(listedInstructionsEmpty.state, 'empty');
  await assert.rejects(
    () => createMemberArtisanInstructionPack(DB, maker, {
      requestId: 'journey-artisan-ipack-0002',
      assignmentId: assigned.assignments[0].assignment_id,
      format: 'DIAGNOSIS',
      title: 'Invalid pack',
      steps: [{body: 'Tape the first edge'}]
    }),
    (error) => error.status === 400
  );
  const packed = await createMemberArtisanInstructionPack(DB, maker, {
    requestId: 'journey-artisan-ipack-0001',
    assignmentId: assigned.assignments[0].assignment_id,
    format: 'STEPPED',
    title: 'Studio edge steps',
    steps: [{body: 'Tape the first edge', visual_hint: 'Use the large grip'}]
  });
  assert.equal(packed.status, 'DRAFT');
  assert.equal(packed.format, 'STEPPED');
  assert.equal(packed.step_count, 1);
  assert.equal(packed.self, true);
  assert.equal(packed.identity_verification.enabled, false);
  assert.equal('content_hash' in packed, false);
  const packDetail = await getMemberArtisanInstructionPack(DB, maker, packed.pack_id);
  assert.equal(packDetail.title, 'Studio edge steps');
  assert.equal(packDetail.steps[0].visual_hint, 'Use the large grip');
  const listedPacks = await listMemberArtisanInstructionPacks(DB, maker);
  assert.equal(listedPacks.state, 'ready');
  assert.equal(listedPacks.items[0].pack_id, packed.pack_id);
  const replayedPack = await createMemberArtisanInstructionPack(DB, maker, {
    requestId: 'journey-artisan-ipack-0001',
    assignmentId: assigned.assignments[0].assignment_id,
    format: 'STEPPED',
    title: 'Studio edge steps',
    steps: [{body: 'Tape the first edge', visual_hint: 'Use the large grip'}]
  });
  assert.equal(replayedPack.idempotent, true);
  await assert.rejects(
    () => createMemberArtisanInstructionPack(DB, maker, {
      requestId: 'journey-artisan-ipack-0003',
      assignmentId: assigned.assignments[0].assignment_id,
      format: 'PAINT_BY_NUMBER',
      title: 'Duplicate pack',
      steps: [{body: 'Paint square one'}]
    }),
    (error) => error.status === 409
  );
  await assert.rejects(
    () => createMemberArtisanInstructionPack(DB, maker, {
      requestId: 'journey-artisan-ipack-0004',
      assignmentId: assigned.assignments[0].assignment_id,
      format: 'STEPPED',
      title: 'Empty steps',
      steps: []
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberArtisanInstructionPack(DB, maker, 'artisan-ipack-missing-pack-01'),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => publishMemberArtisanInstructionPack(DB, maker, {
      requestId: 'journey-artisan-ipack-pub-empty',
      packId: 'artisan-ipack-missing-pack-01'
    }),
    (error) => error.status === 404
  );
  const publishedPack = await publishMemberArtisanInstructionPack(DB, maker, {
    requestId: 'journey-artisan-ipack-pub-0001',
    packId: packed.pack_id
  });
  assert.equal(publishedPack.status, 'PUBLISHED');
  assert.equal(publishedPack.identity_verification.enabled, false);
  const publishedPackDetail = await getMemberArtisanInstructionPack(DB, maker, packed.pack_id);
  assert.equal(publishedPackDetail.status, 'PUBLISHED');
  const replayedPublish = await publishMemberArtisanInstructionPack(DB, maker, {
    requestId: 'journey-artisan-ipack-pub-0001',
    packId: packed.pack_id
  });
  assert.equal(replayedPublish.idempotent, true);
  await assert.rejects(
    () => publishMemberArtisanInstructionPack(DB, maker, {
      requestId: 'journey-artisan-ipack-pub-0002',
      packId: packed.pack_id
    }),
    (error) => error.status === 409
  );
  await assert.rejects(
    () => publishMemberArtisanSkillsProgram(DB, maker, {
      requestId: 'journey-artisan-skp-0002',
      title: '',
      summary: 'Large-grip studio steps',
      accessibilityNotes: 'Use large controls'
    }),
    (error) => error.status === 400
  );
  const publishedProgram = await publishMemberArtisanSkillsProgram(DB, maker, {
    requestId: 'journey-artisan-skp-0001',
    title: 'Studio morning skills',
    summary: 'Large-grip studio steps',
    accessibilityNotes: 'Use large controls'
  });
  assert.equal(publishedProgram.status, 'PUBLISHED');
  assert.equal(publishedProgram.punitive_grading, false);
  assert.equal(publishedProgram.faith_inferred, false);
  assert.equal(publishedProgram.self, true);
  assert.equal(publishedProgram.identity_verification.enabled, false);
  assert.equal('faith_scope' in publishedProgram, false);
  assert.equal('content_hash' in publishedProgram, false);
  const programDetail = await getMemberArtisanSkillsProgram(DB, maker, publishedProgram.program_id);
  assert.equal(programDetail.title, 'Studio morning skills');
  const listedPrograms = await listMemberArtisanSkillsPrograms(DB, maker);
  assert.equal(listedPrograms.state, 'ready');
  assert.equal(listedPrograms.items[0].program_id, publishedProgram.program_id);
  const replayedProgram = await publishMemberArtisanSkillsProgram(DB, maker, {
    requestId: 'journey-artisan-skp-0001',
    title: 'Studio morning skills',
    summary: 'Large-grip studio steps',
    accessibilityNotes: 'Use large controls'
  });
  assert.equal(replayedProgram.idempotent, true);
  await assert.rejects(
    () => enrollMemberArtisanSkills(DB, maker, {
      requestId: 'journey-artisan-ske-empty',
      programId: 'artisan-skp-missing-program-01'
    }),
    (error) => error.status === 404
  );
  const enrolled = await enrollMemberArtisanSkills(DB, maker, {
    requestId: 'journey-artisan-ske-0001',
    programId: publishedProgram.program_id
  });
  assert.equal(enrolled.status, 'ENROLLED');
  assert.equal(enrolled.faith_inferred, false);
  assert.equal(enrolled.self, true);
  assert.equal(enrolled.identity_verification.enabled, false);
  assert.equal('participant_id' in enrolled, false);
  assert.equal('faith_scope' in enrolled, false);
  const enrollmentDetail = await getMemberArtisanSkillsEnrollment(DB, maker, enrolled.enrollment_id);
  assert.equal(enrollmentDetail.program_id, publishedProgram.program_id);
  const listedEnrollments = await listMemberArtisanSkillsEnrollments(DB, maker);
  assert.equal(listedEnrollments.state, 'ready');
  assert.equal(listedEnrollments.items[0].enrollment_id, enrolled.enrollment_id);
  const replayedEnroll = await enrollMemberArtisanSkills(DB, maker, {
    requestId: 'journey-artisan-ske-0001',
    programId: publishedProgram.program_id
  });
  assert.equal(replayedEnroll.idempotent, true);
  await assert.rejects(
    () => enrollMemberArtisanSkills(DB, maker, {
      requestId: 'journey-artisan-ske-0002',
      programId: publishedProgram.program_id
    }),
    (error) => error.status === 409
  );
  await assert.rejects(
    () => addMemberArtisanSkillsModule(DB, maker, {
      requestId: 'journey-artisan-skm-0002',
      programId: publishedProgram.program_id,
      stepOrder: 0,
      title: 'Tape the first edge',
      bodySummary: 'Hold the large grip and press slowly'
    }),
    (error) => error.status === 400
  );
  const addedModule = await addMemberArtisanSkillsModule(DB, maker, {
    requestId: 'journey-artisan-skm-0001',
    programId: publishedProgram.program_id,
    stepOrder: 1,
    title: 'Tape the first edge',
    bodySummary: 'Hold the large grip and press slowly',
    optionalMilestoneLabel: 'First edge taped'
  });
  assert.equal(addedModule.status, 'PUBLISHED');
  assert.equal(addedModule.step_order, 1);
  assert.equal(addedModule.punitive_grading, false);
  assert.equal(addedModule.faith_inferred, false);
  assert.equal(addedModule.self, true);
  assert.equal('faith_scope' in addedModule, false);
  assert.equal('content_hash' in addedModule, false);
  const moduleDetail = await getMemberArtisanSkillsModule(DB, maker, addedModule.module_id);
  assert.equal(moduleDetail.title, 'Tape the first edge');
  const listedModules = await listMemberArtisanSkillsModules(DB, maker);
  assert.equal(listedModules.state, 'ready');
  assert.equal(listedModules.items[0].module_id, addedModule.module_id);
  const replayedModule = await addMemberArtisanSkillsModule(DB, maker, {
    requestId: 'journey-artisan-skm-0001',
    programId: publishedProgram.program_id,
    stepOrder: 1,
    title: 'Tape the first edge',
    bodySummary: 'Hold the large grip and press slowly',
    optionalMilestoneLabel: 'First edge taped'
  });
  assert.equal(replayedModule.idempotent, true);
  await assert.rejects(
    () => addMemberArtisanSkillsModule(DB, maker, {
      requestId: 'journey-artisan-skm-0003',
      programId: publishedProgram.program_id,
      stepOrder: 1,
      title: 'Tape the second edge',
      bodySummary: 'Hold the large grip and press slowly'
    }),
    (error) => error.status === 409
  );
  await assert.rejects(
    () => recordMemberArtisanSkillsProgress(DB, maker, {
      requestId: 'journey-artisan-skg-0002',
      enrollmentId: enrolled.enrollment_id,
      moduleId: addedModule.module_id,
      status: 'GRADED'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => recordMemberArtisanSkillsProgress(DB, maker, {
      requestId: 'journey-artisan-skg-0003',
      enrollmentId: enrolled.enrollment_id,
      moduleId: addedModule.module_id,
      status: 'STARTED',
      gradeScore: 100
    }),
    (error) => error.status === 400
  );
  const recordedProgress = await recordMemberArtisanSkillsProgress(DB, maker, {
    requestId: 'journey-artisan-skg-0001',
    enrollmentId: enrolled.enrollment_id,
    moduleId: addedModule.module_id,
    status: 'STARTED'
  });
  assert.equal(recordedProgress.status, 'STARTED');
  assert.equal(recordedProgress.punitive_grading, false);
  assert.equal(recordedProgress.faith_inferred, false);
  assert.equal(recordedProgress.self, true);
  assert.equal('faith_scope' in recordedProgress, false);
  assert.equal('content_hash' in recordedProgress, false);
  assert.equal('grade_score' in recordedProgress, false);
  const progressDetail = await getMemberArtisanSkillsProgress(DB, maker, recordedProgress.progress_id);
  assert.equal(progressDetail.module_id, addedModule.module_id);
  const listedProgress = await listMemberArtisanSkillsProgress(DB, maker);
  assert.equal(listedProgress.state, 'ready');
  assert.equal(listedProgress.items[0].progress_id, recordedProgress.progress_id);
  const replayedProgress = await recordMemberArtisanSkillsProgress(DB, maker, {
    requestId: 'journey-artisan-skg-0001',
    enrollmentId: enrolled.enrollment_id,
    moduleId: addedModule.module_id,
    status: 'STARTED'
  });
  assert.equal(replayedProgress.idempotent, true);
  await assert.rejects(
    () => recordMemberArtisanSkillsProgress(DB, maker, {
      requestId: 'journey-artisan-skg-0004',
      enrollmentId: enrolled.enrollment_id,
      moduleId: addedModule.module_id,
      status: 'COMPLETED'
    }),
    (error) => error.status === 409
  );
  await assert.rejects(
    () => getMemberArtisanSkillsProgram(DB, maker, 'artisan-skp-missing-program-01'),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => getMemberArtisanSkillsEnrollment(DB, maker, 'artisan-ske-missing-enroll-01'),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => getMemberArtisanSkillsModule(DB, maker, 'artisan-skm-missing-module-01'),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => getMemberArtisanSkillsProgress(DB, maker, 'artisan-skg-missing-progress1'),
    (error) => error.status === 404
  );
  const helped = await respondMemberArtisanAssignment(DB, maker, {
    requestId: 'journey-artisan-help-0001',
    assignmentId: assigned.assignments[0].assignment_id,
    action: 'REQUEST_HELP'
  });
  assert.equal(helped.status, 'ACCEPTED');
  assert.equal(helped.support_needed, true);
  await createArtisanAssignment(DB, {
    requestId: 'journey-artisan-asg-00002',
    participantId: workspace.participant.participant_id,
    title: 'Declined sandbox task'
  }, {subject: ownerReady.subject, ownerSubject: ownerReady.subject});
  const offeredAgain = await getMemberArtisanWorkspace(DB, maker);
  const declinedOffer = offeredAgain.assignments.find((item) => item.status === 'OFFERED');
  const declined = await respondMemberArtisanAssignment(DB, maker, {
    requestId: 'journey-artisan-dec-00001',
    assignmentId: declinedOffer.assignment_id,
    action: 'DECLINE'
  });
  assert.equal(declined.status, 'DECLINED');
  const replayed = await respondMemberArtisanAssignment(DB, maker, {
    requestId: 'journey-artisan-acc-00001',
    assignmentId: assigned.assignments[0].assignment_id,
    action: 'ACCEPT'
  });
  assert.equal(replayed.idempotent, true);
  const submitted = await createMemberArtisanSubmission(DB, maker, {
    requestId: 'journey-artisan-sub-00001',
    assignmentId: assigned.assignments[0].assignment_id,
    note: 'Sandbox work note'
  });
  assert.equal(submitted.status, 'RECEIVED');
  const withSubmission = await getMemberArtisanWorkspace(DB, maker);
  assert.equal(withSubmission.submissions[0].note, 'Sandbox work note');
  const submissionDetail = await getMemberArtisanSubmission(DB, maker, submitted.submission_id);
  assert.equal(submissionDetail.status, 'RECEIVED');
  const listedSubmissions = await listMemberArtisanSubmissions(DB, maker);
  assert.equal(listedSubmissions.state, 'ready');
  assert.equal(listedSubmissions.items[0].submission_id, submitted.submission_id);
  assert.equal(submissionDetail.note, 'Sandbox work note');
  assert.equal(submissionDetail.identity_verification.enabled, false);
  await assert.rejects(
    () => getMemberArtisanSubmission(DB, maker, 'artisan-sub-missing-submission01'),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => respondMemberArtisanAssignment(DB, contributor, {
      requestId: 'journey-artisan-steal-0001',
      assignmentId: assigned.assignments[0].assignment_id,
      action: 'ACCEPT'
    }),
    (error) => error.status === 403
  );
  const otherMaker = await member(DB, env, ownerReady, {
    handle: 'journey-idd-other',
    role: 'MAKER',
    requestPrefix: 'journey-other'
  });
  await createMemberArtisanProfile(DB, otherMaker, {
    requestId: 'journey-artisan-profile-02',
    displayName: 'Other maker',
    preferredLanguage: 'en',
    communicationPreference: 'email'
  });
  await assert.rejects(
    () => respondMemberArtisanAssignment(DB, otherMaker, {
      requestId: 'journey-artisan-other-0001',
      assignmentId: assigned.assignments[0].assignment_id,
      action: 'DECLINE'
    }),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => getMemberArtisanAssessment(DB, otherMaker, assessed.assessment_id),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => getMemberArtisanInstructionPack(DB, otherMaker, packed.pack_id),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => submitMemberArtisanAssessment(DB, otherMaker, {
      requestId: 'journey-artisan-assess-submit-3',
      assessmentId: assessed.assessment_id
    }),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => publishMemberArtisanInstructionPack(DB, otherMaker, {
      requestId: 'journey-artisan-ipack-pub-0003',
      packId: packed.pack_id
    }),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => getMemberArtisanScheduleChange(DB, otherMaker, changed.change_id),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => getMemberArtisanAbility(DB, otherMaker, assigned.assignments[0].assignment_id),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => getMemberArtisanSkillsEnrollment(DB, otherMaker, enrolled.enrollment_id),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => getMemberArtisanSkillsProgress(DB, otherMaker, recordedProgress.progress_id),
    (error) => error.status === 404
  );
  await assert.rejects(() => getMemberArtisanWorkspace(DB, contributor), (error) => error.status === 403);
});

test('marketplace stays Catholic test-mode and vault lists only the member private objects', async () => {
  const {DB, env, ownerReady} = await fixture();
  const buyer = await member(DB, env, ownerReady, {
    handle: 'journey-market-buyer',
    role: 'BUYER',
    requestPrefix: 'journey-mkt'
  });
  const market = await getMemberMarketplace(DB, buyer);
  assert.equal(market.mode, 'TEST');
  assert.equal(market.payments_enabled, false);
  assert.equal(market.live, false);
  assert.equal(market.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(market.hebrew_invented, false);
  assert.equal(market.can_write, true);
  assert.equal(market.state, 'empty');
  assert.equal(market.items.length, 0);
  const ownerMarket = await getMemberMarketplace(DB, ownerReady);
  assert.equal(ownerMarket.can_write, true);
  const created = await createMemberMarketplaceListing(DB, buyer, {
    requestId: 'journey-market-write-0001',
    title: 'Catholic test print'
  });
  assert.equal(created.status, 'TEST_ONLY');
  assert.equal(created.payments_enabled, false);
  assert.equal(created.live, false);
  assert.equal(created.hebrew_invented, false);
  await assert.rejects(
    () => createMemberMarketplaceListing(DB, buyer, {
      requestId: 'journey-market-buyer-hebr1',
      title: 'Catholic test print',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403 && error.details?.code === 'STOREFRONT_COMMERCE_UNAVAILABLE'
  );
  const maker = await member(DB, env, ownerReady, {
    handle: 'journey-market-maker',
    role: 'MAKER',
    requestPrefix: 'journey-mktm'
  });
  await assert.rejects(
    () => createMemberMarketplaceListing(DB, maker, {
      requestId: 'journey-market-maker-0001',
      title: 'Catholic test print'
    }),
    (error) => error.status === 403
  );
  const ownerCreated = await createMemberMarketplaceListing(DB, ownerReady, {
    requestId: 'journey-market-write-0002',
    title: 'Catholic test print two'
  });
  assert.equal(ownerCreated.status, 'TEST_ONLY');
  assert.equal(created.payments_enabled, false);
  assert.equal(created.hebrew_invented, false);
  await assert.rejects(
    () => createMemberMarketplaceListing(DB, ownerReady, {
      requestId: 'journey-market-hebrew-001',
      title: 'Catholic test print',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403 && error.details?.code === 'STOREFRONT_COMMERCE_UNAVAILABLE'
  );
  const listedMarket = await getMemberMarketplace(DB, buyer);
  assert.equal(listedMarket.state, 'ready');
  const listedOnly = await listMemberMarketplaceListings(DB, buyer);
  assert.equal(listedOnly.state, 'ready');
  assert.equal(listedOnly.can_write, true);
  assert.equal(listedOnly.items[0].status, 'TEST_ONLY');
  await assert.rejects(
    () => getMemberMarketplace(DB, buyer, 'HEBREW_JEWISH'),
    (error) => error.status === 403 && error.details?.code === 'STOREFRONT_COMMERCE_UNAVAILABLE'
  );
  await assert.rejects(
    () => listMemberMarketplaceListings(DB, buyer, 'HEBREW_JEWISH'),
    (error) => error.status === 403 && error.details?.code === 'STOREFRONT_COMMERCE_UNAVAILABLE'
  );
  assert.equal(listedMarket.items[0].title, 'Catholic test print');
  assert.equal(listedMarket.items[0].status, 'TEST_ONLY');
  assert.equal(listedMarket.items[0].payments_enabled, false);
  const detail = await getMemberMarketplaceListing(DB, buyer, created.listing_id);
  assert.equal(detail.title, 'Catholic test print');
  assert.equal(detail.payments_enabled, false);
  assert.equal(detail.hebrew_invented, false);
  assert.equal(detail.interested, false);
  const interest = await createMemberMarketplaceInterest(DB, buyer, {
    requestId: 'journey-market-int-0001',
    listingId: created.listing_id
  });
  assert.equal(interest.payments_enabled, false);
  assert.equal(interest.hebrew_invented, false);
  const interested = await getMemberMarketplaceListing(DB, buyer, created.listing_id);
  assert.equal(interested.interested, true);
  assert.equal(interested.interest_count, 1);
  const marketWithInterest = await getMemberMarketplace(DB, buyer);
  assert.equal(marketWithInterest.interests[0].listing_id, created.listing_id);
  assert.equal(marketWithInterest.interests[0].status, 'TEST_ONLY');
  assert.equal(marketWithInterest.interests[0].payments_enabled, false);
  const interestDetail = await getMemberMarketplaceInterest(DB, buyer, interest.interest_id);
  assert.equal(interestDetail.listing_id, created.listing_id);
  assert.equal(interestDetail.hebrew_invented, false);
  await assert.rejects(
    () => getMemberMarketplaceInterest(DB, buyer, interest.interest_id, 'HEBREW_JEWISH'),
    (error) => error.status === 403 && error.details?.code === 'STOREFRONT_COMMERCE_UNAVAILABLE'
  );
  await assert.rejects(
    () => getMemberMarketplaceInterest(DB, buyer, 'mkt-int-missing-interest-0001'),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => getMemberMarketplaceListing(DB, buyer, 'mkt-test-missing-listing-0001'),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => getMemberMarketplaceListing(DB, buyer, created.listing_id, 'HEBREW_JEWISH'),
    (error) => error.status === 403 && error.details?.code === 'STOREFRONT_COMMERCE_UNAVAILABLE'
  );
  await assert.rejects(
    () => getMemberMarketplaceListing(DB, buyer, null),
    (error) => error.status === 400
  );

  const contributor = await member(DB, env, ownerReady, {
    handle: 'journey-vault-user',
    role: 'CONTRIBUTOR',
    requestPrefix: 'journey-vlt'
  });
  const vacantVault = await listMemberVault(DB, contributor);
  assert.equal(vacantVault.state, 'empty');
  await createVaultProject(DB, {
    requestId: 'journey-vault-create-0001',
    publicSlug: 'private-vault-slice',
    displayName: 'Private vault',
    ownerSubject: contributor.subject
  }, {subject: contributor.subject, ownerSubject: contributor.subject});
  const projectId = (await listMemberVault(DB, contributor)).items[0].project_id;
  const emptyProject = await getMemberVaultProject(DB, contributor, projectId);
  assert.equal(emptyProject.state, 'empty');
  assert.equal(emptyProject.file_uploaded, false);
  const emptyFolders = await listMemberVaultFolders(DB, contributor, projectId);
  assert.equal(emptyFolders.state, 'empty');
  const emptyDocuments = await listMemberVaultDocuments(DB, contributor, projectId);
  assert.equal(emptyDocuments.state, 'empty');
  const folder = await createMemberVaultFolder(DB, contributor, {
    requestId: 'journey-vault-folder-0001',
    projectId,
    displayName: 'Private folder'
  });
  assert.equal(folder.display_name, 'Private folder');
  const emptyFolder = await getMemberVaultFolder(DB, contributor, folder.folder_id);
  assert.equal(emptyFolder.state, 'empty');
  assert.equal(emptyFolder.file_uploaded, false);
  assert.equal(emptyFolder.faith_inferred, false);
  const document = await createMemberVaultDocument(DB, contributor, {
    requestId: 'journey-vault-doc-000001',
    projectId,
    folderId: folder.folder_id,
    title: 'Private notes'
  });
  assert.equal(document.title, 'Private notes');
  assert.equal(document.approval_state, 'DRAFT');
  assert.equal(document.object_key, undefined);
  assert.equal(document.file_uploaded, false);
  assert.equal(document.live_storage, false);
  const documentDetail = await getMemberVaultDocument(DB, contributor, document.document_id);
  assert.equal(documentDetail.title, 'Private notes');
  assert.equal(documentDetail.approval_state, 'DRAFT');
  assert.equal(documentDetail.folder_id, folder.folder_id);
  assert.equal(documentDetail.faith_inferred, false);
  assert.equal(documentDetail.file_uploaded, false);
  const versions = await listMemberVaultDocumentVersions(DB, contributor, document.document_id);
  assert.equal(versions.file_uploaded, false);
  const versionDetail = await getMemberVaultDocumentVersion(DB, contributor, versions.versions[0].version_id);
  assert.equal(versionDetail.file_uploaded, false);
  assert.equal(versionDetail.document_id, document.document_id);
  await assert.rejects(
    () => getMemberVaultDocumentVersion(DB, contributor, 'vault-ver-missing-version-00001'),
    (error) => error.status === 404
  );
  const listedFolders = await listMemberVaultFolders(DB, contributor, projectId);
  assert.equal(listedFolders.state, 'ready');
  const listedDocuments = await listMemberVaultDocuments(DB, contributor, projectId);
  assert.equal(listedDocuments.state, 'ready');
  assert.equal(versions.versions[0].file_uploaded, false);
  assert.equal(versions.versions[0].approval_state, 'DRAFT');
  const submitted = await submitMemberVaultDocumentVersion(DB, contributor, {
    requestId: 'journey-vault-submit-0001',
    documentId: document.document_id
  });
  assert.equal(submitted.approval_state, 'SUBMITTED');
  assert.equal(submitted.file_uploaded, false);
  assert.equal(submitted.live_storage, false);
  assert.equal(submitted.object_key, undefined);
  const submittedVersion = await getMemberVaultDocumentVersion(DB, contributor, submitted.version_id);
  assert.equal(submittedVersion.approval_state, 'SUBMITTED');
  assert.equal(submittedVersion.file_uploaded, false);
  await assert.rejects(
    () => submitMemberVaultDocumentVersion(DB, contributor, {
      requestId: 'journey-vault-submit-0002',
      documentId: document.document_id
    }),
    (error) => error.status === 409
  );
  await assert.rejects(
    () => submitMemberVaultDocumentVersion(DB, contributor, {
      requestId: 'journey-vault-submit-0003'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => submitMemberVaultDocumentVersion(DB, contributor, {
      requestId: 'journey-vault-submit-0004',
      documentId: 'vault-doc-missing-document-01'
    }),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => listMemberVaultDocumentVersions(DB, contributor, 'vault-doc-missing-document-01'),
    (error) => error.status === 404
  );
  const folderDetail = await getMemberVaultFolder(DB, contributor, folder.folder_id);
  assert.equal(folderDetail.state, 'ready');
  assert.equal(folderDetail.file_uploaded, false);
  assert.equal(folderDetail.documents[0].title, 'Private notes');
  await assert.rejects(
    () => getMemberVaultDocument(DB, contributor, 'vault-doc-missing-document-01'),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => getMemberVaultFolder(DB, contributor, 'vault-fld-missing-folder-00001'),
    (error) => error.status === 404
  );
  const projectDetail = await getMemberVaultProject(DB, contributor, projectId);
  assert.equal(projectDetail.state, 'ready');
  assert.equal(projectDetail.file_uploaded, false);
  assert.equal(projectDetail.folders[0].display_name, 'Private folder');
  await assert.rejects(
    () => getMemberVaultProject(DB, contributor, 'vault-prj-missing-project-00001'),
    (error) => error.status === 404
  );
  const vault = await listMemberVault(DB, contributor);
  assert.equal(vault.state, 'ready');
  assert.equal(vault.items[0].faith_inferred, false);
  assert.equal(vault.items[0].folders[0].display_name, 'Private folder');
  assert.equal(Array.isArray(vault.items[0].documents), true);
  const vacantArchives = await listMemberVaultArchives(DB, contributor);
  assert.equal(vacantArchives.state, 'empty');
  const vacantApprovals = await listMemberVaultApprovals(DB, contributor);
  assert.equal(vacantApprovals.state, 'empty');
  const vacantBackups = await listMemberVaultBackups(DB, contributor);
  assert.equal(vacantBackups.state, 'empty');
  await assert.rejects(
    () => restoreMemberVaultDocument(DB, contributor, {
      requestId: 'journey-vault-restore-0003',
      documentId: document.document_id,
      reason: 'Sandbox restore'
    }),
    (error) => error.status === 404
  );
  const openedApproval = await openMemberVaultApproval(DB, contributor, {
    requestId: 'journey-vault-approval-0001',
    documentId: document.document_id
  });
  assert.equal(openedApproval.state, 'OPEN');
  assert.equal(openedApproval.file_uploaded, false);
  assert.equal(openedApproval.live_storage, false);
  assert.equal(openedApproval.self, true);
  assert.equal('assigned_reviewer_subject' in openedApproval, false);
  const approvalDetail = await getMemberVaultApproval(DB, contributor, openedApproval.run_id);
  assert.equal(approvalDetail.state, 'OPEN');
  assert.equal(approvalDetail.run_id, openedApproval.run_id);
  const listedApprovals = await listMemberVaultApprovals(DB, contributor);
  assert.equal(listedApprovals.state, 'ready');
  assert.equal(listedApprovals.items[0].run_id, openedApproval.run_id);
  const replayedApproval = await openMemberVaultApproval(DB, contributor, {
    requestId: 'journey-vault-approval-0001',
    documentId: document.document_id
  });
  assert.equal(replayedApproval.idempotent, true);
  await assert.rejects(
    () => getMemberVaultApproval(DB, contributor, 'vault-apr-missing-approval-01'),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => decideMemberVaultApproval(DB, contributor, {
      requestId: 'journey-vault-decide-0003',
      runId: openedApproval.run_id,
      decision: 'MAYBE',
      reason: 'Sandbox decision'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => decideMemberVaultApproval(DB, contributor, {
      requestId: 'journey-vault-decide-0004',
      runId: openedApproval.run_id,
      decision: 'APPROVED',
      reason: ''
    }),
    (error) => error.status === 400
  );
  const decided = await decideMemberVaultApproval(DB, contributor, {
    requestId: 'journey-vault-decide-0001',
    runId: openedApproval.run_id,
    decision: 'APPROVED',
    reason: 'Sandbox decision'
  });
  assert.equal(decided.state, 'DECIDED');
  assert.equal(decided.decision, 'APPROVED');
  assert.equal(decided.file_uploaded, false);
  assert.equal(decided.live_storage, false);
  assert.equal(decided.self, true);
  assert.equal('decided_by_subject' in decided, false);
  const decidedDetail = await getMemberVaultApproval(DB, contributor, decided.run_id);
  assert.equal(decidedDetail.state, 'DECIDED');
  const replayedDecide = await decideMemberVaultApproval(DB, contributor, {
    requestId: 'journey-vault-decide-0001',
    runId: openedApproval.run_id,
    decision: 'APPROVED',
    reason: 'Sandbox decision'
  });
  assert.equal(replayedDecide.idempotent, true);
  await assert.rejects(
    () => decideMemberVaultApproval(DB, contributor, {
      requestId: 'journey-vault-decide-0002',
      runId: openedApproval.run_id,
      decision: 'REJECTED',
      reason: 'Second decision'
    }),
    (error) => error.status === 409
  );
  await assert.rejects(
    () => archiveMemberVaultDocument(DB, contributor, {
      requestId: 'journey-vault-archive-0003',
      documentId: document.document_id,
      reason: ''
    }),
    (error) => error.status === 400
  );
  const archived = await archiveMemberVaultDocument(DB, contributor, {
    requestId: 'journey-vault-archive-0001',
    documentId: document.document_id,
    reason: 'Sandbox retention close'
  });
  assert.equal(archived.state, 'ARCHIVED');
  assert.equal(archived.file_uploaded, false);
  assert.equal(archived.live_storage, false);
  assert.equal(archived.self, true);
  assert.equal('authority_subject' in archived, false);
  const archiveDetail = await getMemberVaultArchive(DB, contributor, archived.archive_id);
  assert.equal(archiveDetail.reason, 'Sandbox retention close');
  const listedArchives = await listMemberVaultArchives(DB, contributor);
  assert.equal(listedArchives.state, 'ready');
  assert.equal(listedArchives.items[0].archive_id, archived.archive_id);
  const replayedArchive = await archiveMemberVaultDocument(DB, contributor, {
    requestId: 'journey-vault-archive-0001',
    documentId: document.document_id,
    reason: 'Sandbox retention close'
  });
  assert.equal(replayedArchive.idempotent, true);
  await assert.rejects(
    () => archiveMemberVaultDocument(DB, contributor, {
      requestId: 'journey-vault-archive-0002',
      documentId: document.document_id,
      reason: 'Second archive'
    }),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => getMemberVaultArchive(DB, contributor, 'vault-arch-missing-archive-01'),
    (error) => error.status === 404
  );
  const restored = await restoreMemberVaultDocument(DB, contributor, {
    requestId: 'journey-vault-restore-0001',
    documentId: document.document_id,
    reason: 'Sandbox restore'
  });
  assert.equal(restored.state, 'RESTORED');
  assert.equal(restored.file_uploaded, false);
  assert.equal(restored.live_storage, false);
  assert.equal(restored.self, true);
  assert.equal('authority_subject' in restored, false);
  const restoredDetail = await getMemberVaultArchive(DB, contributor, restored.archive_id);
  assert.equal(restoredDetail.reason, 'Sandbox restore');
  assert.equal(restoredDetail.state, 'RESTORED');
  const replayedRestore = await restoreMemberVaultDocument(DB, contributor, {
    requestId: 'journey-vault-restore-0001',
    documentId: document.document_id,
    reason: 'Sandbox restore'
  });
  assert.equal(replayedRestore.idempotent, true);
  await assert.rejects(
    () => restoreMemberVaultDocument(DB, contributor, {
      requestId: 'journey-vault-restore-0002',
      documentId: document.document_id,
      reason: 'Second restore'
    }),
    (error) => error.status === 404
  );
  const backup = await recordMemberVaultBackup(DB, contributor, {
    requestId: 'journey-vault-backup-0001',
    projectId,
    manifestRef: 'sandbox-manifest-0001',
    objectCount: 0
  });
  assert.equal(backup.verification_state, 'RECORDED');
  assert.equal(backup.object_count, 0);
  assert.equal(backup.file_uploaded, false);
  assert.equal(backup.live_storage, false);
  assert.equal(backup.self, true);
  assert.equal('content_hash' in backup, false);
  const backupDetail = await getMemberVaultBackup(DB, contributor, backup.backup_id);
  assert.equal(backupDetail.manifest_ref, 'sandbox-manifest-0001');
  const listedBackups = await listMemberVaultBackups(DB, contributor);
  assert.equal(listedBackups.state, 'ready');
  assert.equal(listedBackups.items[0].backup_id, backup.backup_id);
  const replayedBackup = await recordMemberVaultBackup(DB, contributor, {
    requestId: 'journey-vault-backup-0001',
    projectId,
    manifestRef: 'sandbox-manifest-0001',
    objectCount: 0
  });
  assert.equal(replayedBackup.idempotent, true);
  await assert.rejects(
    () => recordMemberVaultBackup(DB, contributor, {
      requestId: 'journey-vault-backup-0002',
      projectId,
      manifestRef: 'short',
      objectCount: 0
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberVaultBackup(DB, contributor, 'vault-bak-missing-backup-0001'),
    (error) => error.status === 404
  );
  const verified = await verifyMemberVaultBackup(DB, contributor, {
    requestId: 'journey-vault-verify-0001',
    backupId: backup.backup_id
  });
  assert.equal(verified.verification_state, 'VERIFIED');
  assert.equal(verified.file_uploaded, false);
  assert.equal(verified.live_storage, false);
  const verifiedDetail = await getMemberVaultBackup(DB, contributor, verified.backup_id);
  assert.equal(verifiedDetail.verification_state, 'VERIFIED');
  const replayedVerify = await verifyMemberVaultBackup(DB, contributor, {
    requestId: 'journey-vault-verify-0001',
    backupId: backup.backup_id
  });
  assert.equal(replayedVerify.idempotent, true);
  await assert.rejects(
    () => verifyMemberVaultBackup(DB, contributor, {
      requestId: 'journey-vault-verify-0002',
      backupId: backup.backup_id
    }),
    (error) => error.status === 409
  );
  const vacantSearch = await listMemberVaultSearch(DB, contributor, projectId, 'private');
  assert.equal(vacantSearch.state, 'empty');
  const indexed = await indexMemberVaultSearch(DB, contributor, {
    requestId: 'journey-vault-index-0001',
    documentId: document.document_id
  });
  assert.equal(indexed.title_norm, 'private notes');
  assert.equal(indexed.file_uploaded, false);
  assert.equal(indexed.live_storage, false);
  assert.equal('content_hash' in indexed, false);
  const searchHit = await getMemberVaultSearchHit(DB, contributor, indexed.search_id);
  assert.equal(searchHit.title_norm, 'private notes');
  const foundSearch = await listMemberVaultSearch(DB, contributor, projectId, 'private');
  assert.equal(foundSearch.state, 'ready');
  assert.equal(foundSearch.items[0].search_id, indexed.search_id);
  const replayedIndex = await indexMemberVaultSearch(DB, contributor, {
    requestId: 'journey-vault-index-0001',
    documentId: document.document_id
  });
  assert.equal(replayedIndex.idempotent, true);
  await assert.rejects(
    () => listMemberVaultSearch(DB, contributor, projectId, ''),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberVaultSearchHit(DB, contributor, 'vault-search-missing-hit-0001'),
    (error) => error.status === 404
  );
  const vacantIp = await listMemberVaultIpRecords(DB, contributor, projectId);
  assert.equal(vacantIp.state, 'empty');
  await assert.rejects(
    () => createMemberVaultIpRecord(DB, contributor, {
      requestId: 'journey-vault-ip-0003',
      documentId: document.document_id,
      ipType: 'NOT_A_TYPE',
      evidenceRef: 'sandbox-ip-ref-0001'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => createMemberVaultIpRecord(DB, contributor, {
      requestId: 'journey-vault-ip-0004',
      documentId: document.document_id,
      ipType: 'TECHNICAL_DOC',
      evidenceRef: 'short'
    }),
    (error) => error.status === 400
  );
  const ipRecord = await createMemberVaultIpRecord(DB, contributor, {
    requestId: 'journey-vault-ip-0001',
    documentId: document.document_id,
    ipType: 'TECHNICAL_DOC',
    evidenceRef: 'sandbox-ip-ref-0001'
  });
  assert.equal(ipRecord.status, 'RESTRICTED');
  assert.equal(ipRecord.evidence_ref, 'sandbox-ip-ref-0001');
  assert.equal(ipRecord.file_uploaded, false);
  assert.equal(ipRecord.live_storage, false);
  assert.equal(ipRecord.self, true);
  assert.equal('custodian_subject' in ipRecord, false);
  assert.equal('content_hash' in ipRecord, false);
  const ipDetail = await getMemberVaultIpRecord(DB, contributor, ipRecord.record_id);
  assert.equal(ipDetail.evidence_ref, 'sandbox-ip-ref-0001');
  const listedIp = await listMemberVaultIpRecords(DB, contributor, projectId);
  assert.equal(listedIp.state, 'ready');
  assert.equal(listedIp.items[0].record_id, ipRecord.record_id);
  const replayedIp = await createMemberVaultIpRecord(DB, contributor, {
    requestId: 'journey-vault-ip-0001',
    documentId: document.document_id,
    ipType: 'TECHNICAL_DOC',
    evidenceRef: 'sandbox-ip-ref-0001'
  });
  assert.equal(replayedIp.idempotent, true);
  await assert.rejects(
    () => getMemberVaultIpRecord(DB, contributor, 'vault-ip-missing-record-00001'),
    (error) => error.status === 404
  );
  await assert.rejects(() => listMemberVault(DB, buyer), (error) => error.status === 403);
  const vacantContractor = await listMemberContractorQualifications(DB, buyer);
  assert.equal(vacantContractor.state, 'empty');
  assert.equal(vacantContractor.kyc_live, false);
  assert.equal(vacantContractor.payments_enabled, false);
  assert.equal(vacantContractor.counsel_copy, 'COUNSEL_COPY_PLACEHOLDER');
  await assert.rejects(
    () => applyMemberContractorQualification(DB, buyer, {
      requestId: 'journey-contractor-0002',
      displayName: 'Sandbox Merchant',
      sellerType: 'MERCHANT',
      catholicAttestation: true,
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403 && error.details?.code === 'STOREFRONT_COMMERCE_UNAVAILABLE'
  );
  await assert.rejects(
    () => applyMemberContractorQualification(DB, buyer, {
      requestId: 'journey-contractor-0003',
      displayName: 'Sandbox Merchant',
      sellerType: 'MERCHANT'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => applyMemberContractorQualification(DB, buyer, {
      requestId: 'journey-contractor-0004',
      displayName: '',
      sellerType: 'MERCHANT',
      catholicAttestation: true
    }),
    (error) => error.status === 400
  );
  const applied = await applyMemberContractorQualification(DB, buyer, {
    requestId: 'journey-contractor-0001',
    displayName: 'Sandbox Merchant',
    sellerType: 'MERCHANT',
    catholicAttestation: true
  });
  assert.equal(applied.status, 'APPLIED');
  assert.equal(applied.seller_type, 'MERCHANT');
  assert.equal(applied.kyc_live, false);
  assert.equal(applied.payments_enabled, false);
  assert.equal(applied.live, false);
  assert.equal(applied.hebrew_invented, false);
  assert.equal(applied.faith_inferred, false);
  assert.equal(applied.counsel_copy, 'COUNSEL_COPY_PLACEHOLDER');
  assert.equal(applied.self, true);
  assert.equal('account_subject' in applied, false);
  const applicationDetail = await getMemberContractorQualification(DB, buyer, applied.application_id);
  assert.equal(applicationDetail.display_name, 'Sandbox Merchant');
  const listedContractor = await listMemberContractorQualifications(DB, buyer);
  assert.equal(listedContractor.state, 'ready');
  assert.equal(listedContractor.items[0].application_id, applied.application_id);
  const replayedContractor = await applyMemberContractorQualification(DB, buyer, {
    requestId: 'journey-contractor-0001',
    displayName: 'Sandbox Merchant',
    sellerType: 'MERCHANT',
    catholicAttestation: true
  });
  assert.equal(replayedContractor.idempotent, true);
  await assert.rejects(
    () => applyMemberContractorQualification(DB, buyer, {
      requestId: 'journey-contractor-0005',
      displayName: 'Second Merchant',
      sellerType: 'ARTIST',
      catholicAttestation: true
    }),
    (error) => error.status === 409
  );
  await assert.rejects(
    () => getMemberContractorQualification(DB, buyer, 'ctr-app-missing-application-0001'),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => getMemberContractorQualification(DB, buyer, applied.application_id, 'HEBREW_JEWISH'),
    (error) => error.status === 403
  );
  const vacantStorefronts = await listMemberContractorStorefronts(DB, buyer);
  assert.equal(vacantStorefronts.state, 'empty');
  assert.equal(vacantStorefronts.published, false);
  assert.equal(vacantStorefronts.kyc_live, false);
  assert.equal(vacantStorefronts.payments_enabled, false);
  assert.equal(vacantStorefronts.counsel_copy, 'COUNSEL_COPY_PLACEHOLDER');
  await assert.rejects(
    () => createMemberContractorStorefront(DB, buyer, {
      requestId: 'journey-contractor-sft-0002',
      applicationId: applied.application_id,
      displayName: 'Sandbox Shop',
      slug: 'sandbox-shop',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403 && error.details?.code === 'STOREFRONT_COMMERCE_UNAVAILABLE'
  );
  await assert.rejects(
    () => createMemberContractorStorefront(DB, buyer, {
      requestId: 'journey-contractor-sft-0003',
      applicationId: applied.application_id,
      displayName: 'Sandbox Shop',
      slug: 'Bad Slug'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => createMemberContractorStorefront(DB, buyer, {
      requestId: 'journey-contractor-sft-0004',
      applicationId: applied.application_id,
      displayName: '',
      slug: 'sandbox-shop'
    }),
    (error) => error.status === 400
  );
  const createdStorefront = await createMemberContractorStorefront(DB, buyer, {
    requestId: 'journey-contractor-sft-0001',
    applicationId: applied.application_id,
    displayName: 'Sandbox Shop',
    slug: 'sandbox-shop'
  });
  assert.equal(createdStorefront.status, 'DRAFT');
  assert.equal(createdStorefront.slug, 'sandbox-shop');
  assert.equal(createdStorefront.published, false);
  assert.equal(createdStorefront.kyc_live, false);
  assert.equal(createdStorefront.payments_enabled, false);
  assert.equal(createdStorefront.live, false);
  assert.equal(createdStorefront.hebrew_invented, false);
  assert.equal(createdStorefront.faith_inferred, false);
  assert.equal(createdStorefront.counsel_copy, 'COUNSEL_COPY_PLACEHOLDER');
  assert.equal(createdStorefront.self, true);
  assert.equal('account_subject' in createdStorefront, false);
  const storefrontDetail = await getMemberContractorStorefront(DB, buyer, createdStorefront.storefront_id);
  assert.equal(storefrontDetail.display_name, 'Sandbox Shop');
  const listedStorefronts = await listMemberContractorStorefronts(DB, buyer);
  assert.equal(listedStorefronts.state, 'ready');
  assert.equal(listedStorefronts.items[0].storefront_id, createdStorefront.storefront_id);
  const replayedStorefront = await createMemberContractorStorefront(DB, buyer, {
    requestId: 'journey-contractor-sft-0001',
    applicationId: applied.application_id,
    displayName: 'Sandbox Shop',
    slug: 'sandbox-shop'
  });
  assert.equal(replayedStorefront.idempotent, true);
  await assert.rejects(
    () => createMemberContractorStorefront(DB, buyer, {
      requestId: 'journey-contractor-sft-0005',
      applicationId: applied.application_id,
      displayName: 'Second Shop',
      slug: 'second-shop'
    }),
    (error) => error.status === 409
  );
  await assert.rejects(
    () => getMemberContractorStorefront(DB, buyer, 'ctr-sft-missing-storefront-00001'),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => getMemberContractorStorefront(DB, buyer, createdStorefront.storefront_id, 'HEBREW_JEWISH'),
    (error) => error.status === 403
  );
  const vacantListings = await listMemberContractorListings(DB, buyer);
  assert.equal(vacantListings.state, 'empty');
  assert.equal(vacantListings.photo_uploaded, false);
  assert.equal(vacantListings.price_set, false);
  assert.equal(vacantListings.kyc_live, false);
  assert.equal(vacantListings.payments_enabled, false);
  assert.equal(vacantListings.counsel_copy, 'COUNSEL_COPY_PLACEHOLDER');
  await assert.rejects(
    () => createMemberContractorListing(DB, buyer, {
      requestId: 'journey-contractor-lst-0002',
      storefrontId: createdStorefront.storefront_id,
      title: 'Wooden cross',
      body: 'A described Catholic product without a photograph or a price.',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403 && error.details?.code === 'STOREFRONT_COMMERCE_UNAVAILABLE'
  );
  await assert.rejects(
    () => createMemberContractorListing(DB, buyer, {
      requestId: 'journey-contractor-lst-0003',
      storefrontId: createdStorefront.storefront_id,
      title: 'Wooden cross',
      body: 'A described Catholic product without a photograph or a price.',
      price: 12
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => createMemberContractorListing(DB, buyer, {
      requestId: 'journey-contractor-lst-0004',
      storefrontId: createdStorefront.storefront_id,
      title: 'Wooden cross',
      body: 'A described Catholic product without a photograph or a price.',
      photo: 'photo.jpg'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => createMemberContractorListing(DB, buyer, {
      requestId: 'journey-contractor-lst-0005',
      storefrontId: createdStorefront.storefront_id,
      title: '',
      body: 'A described Catholic product without a photograph or a price.'
    }),
    (error) => error.status === 400
  );
  const createdListing = await createMemberContractorListing(DB, buyer, {
    requestId: 'journey-contractor-lst-0001',
    storefrontId: createdStorefront.storefront_id,
    title: 'Wooden cross',
    body: 'A described Catholic product without a photograph or a price.'
  });
  assert.equal(createdListing.status, 'DRAFT');
  assert.equal(createdListing.title, 'Wooden cross');
  assert.equal(createdListing.photo_uploaded, false);
  assert.equal(createdListing.price_set, false);
  assert.equal(createdListing.file_uploaded, false);
  assert.equal(createdListing.kyc_live, false);
  assert.equal(createdListing.payments_enabled, false);
  assert.equal(createdListing.live, false);
  assert.equal(createdListing.hebrew_invented, false);
  assert.equal(createdListing.faith_inferred, false);
  assert.equal(createdListing.counsel_copy, 'COUNSEL_COPY_PLACEHOLDER');
  assert.equal(createdListing.self, true);
  assert.equal('price' in createdListing, false);
  assert.equal('object_key' in createdListing, false);
  assert.equal('account_subject' in createdListing, false);
  const listingDetail = await getMemberContractorListing(DB, buyer, createdListing.listing_id);
  assert.equal(listingDetail.body, 'A described Catholic product without a photograph or a price.');
  const listedListings = await listMemberContractorListings(DB, buyer);
  assert.equal(listedListings.state, 'ready');
  assert.equal(listedListings.items[0].listing_id, createdListing.listing_id);
  const replayedListing = await createMemberContractorListing(DB, buyer, {
    requestId: 'journey-contractor-lst-0001',
    storefrontId: createdStorefront.storefront_id,
    title: 'Wooden cross',
    body: 'A described Catholic product without a photograph or a price.'
  });
  assert.equal(replayedListing.idempotent, true);
  await assert.rejects(
    () => createMemberContractorListing(DB, buyer, {
      requestId: 'journey-contractor-lst-0006',
      storefrontId: createdStorefront.storefront_id,
      title: 'Wooden cross',
      body: 'A second description of the same title.'
    }),
    (error) => error.status === 409
  );
  await assert.rejects(
    () => getMemberContractorListing(DB, buyer, 'ctr-lst-missing-listing-00000001'),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => getMemberContractorListing(DB, buyer, createdListing.listing_id, 'HEBREW_JEWISH'),
    (error) => error.status === 403
  );
  const vacantCustomizations = await listMemberContractorCustomizations(DB, buyer);
  assert.equal(vacantCustomizations.state, 'empty');
  assert.equal(vacantCustomizations.photo_uploaded, false);
  assert.equal(vacantCustomizations.price_set, false);
  assert.equal(vacantCustomizations.kyc_live, false);
  assert.equal(vacantCustomizations.payments_enabled, false);
  assert.equal(vacantCustomizations.counsel_copy, 'COUNSEL_COPY_PLACEHOLDER');
  await assert.rejects(
    () => createMemberContractorCustomization(DB, buyer, {
      requestId: 'journey-contractor-cst-0002',
      listingId: createdListing.listing_id,
      summary: 'Hand-lettered names on a Catholic wooden cross.',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403 && error.details?.code === 'STOREFRONT_COMMERCE_UNAVAILABLE'
  );
  await assert.rejects(
    () => createMemberContractorCustomization(DB, buyer, {
      requestId: 'journey-contractor-cst-0003',
      listingId: createdListing.listing_id,
      summary: 'Hand-lettered names on a Catholic wooden cross.',
      price: 12
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => createMemberContractorCustomization(DB, buyer, {
      requestId: 'journey-contractor-cst-0004',
      listingId: createdListing.listing_id,
      summary: 'Hand-lettered names on a Catholic wooden cross.',
      photo: 'photo.jpg'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => createMemberContractorCustomization(DB, buyer, {
      requestId: 'journey-contractor-cst-0005',
      listingId: createdListing.listing_id,
      summary: '',
      leadTimeDays: 14
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => createMemberContractorCustomization(DB, buyer, {
      requestId: 'journey-contractor-cst-0006',
      listingId: createdListing.listing_id,
      summary: 'Hand-lettered names on a Catholic wooden cross.',
      leadTimeDays: 0
    }),
    (error) => error.status === 400
  );
  const createdCustomization = await createMemberContractorCustomization(DB, buyer, {
    requestId: 'journey-contractor-cst-0001',
    listingId: createdListing.listing_id,
    summary: 'Hand-lettered names on a Catholic wooden cross.',
    leadTimeDays: 14
  });
  assert.equal(createdCustomization.status, 'DRAFT');
  assert.equal(createdCustomization.summary, 'Hand-lettered names on a Catholic wooden cross.');
  assert.equal(createdCustomization.lead_time_days, 14);
  assert.equal(createdCustomization.photo_uploaded, false);
  assert.equal(createdCustomization.price_set, false);
  assert.equal(createdCustomization.file_uploaded, false);
  assert.equal(createdCustomization.kyc_live, false);
  assert.equal(createdCustomization.payments_enabled, false);
  assert.equal(createdCustomization.live, false);
  assert.equal(createdCustomization.hebrew_invented, false);
  assert.equal(createdCustomization.faith_inferred, false);
  assert.equal(createdCustomization.counsel_copy, 'COUNSEL_COPY_PLACEHOLDER');
  assert.equal(createdCustomization.self, true);
  assert.equal('price' in createdCustomization, false);
  assert.equal('object_key' in createdCustomization, false);
  assert.equal('account_subject' in createdCustomization, false);
  const customizationDetail = await getMemberContractorCustomization(
    DB,
    buyer,
    createdCustomization.customization_id
  );
  assert.equal(customizationDetail.summary, 'Hand-lettered names on a Catholic wooden cross.');
  const listedCustomizations = await listMemberContractorCustomizations(DB, buyer);
  assert.equal(listedCustomizations.state, 'ready');
  assert.equal(listedCustomizations.items[0].customization_id, createdCustomization.customization_id);
  const replayedCustomization = await createMemberContractorCustomization(DB, buyer, {
    requestId: 'journey-contractor-cst-0001',
    listingId: createdListing.listing_id,
    summary: 'Hand-lettered names on a Catholic wooden cross.',
    leadTimeDays: 14
  });
  assert.equal(replayedCustomization.idempotent, true);
  await assert.rejects(
    () => createMemberContractorCustomization(DB, buyer, {
      requestId: 'journey-contractor-cst-0007',
      listingId: createdListing.listing_id,
      summary: 'A second customization on the same listing.'
    }),
    (error) => error.status === 409
  );
  await assert.rejects(
    () => getMemberContractorCustomization(DB, buyer, 'ctr-cst-missing-customization-0001'),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => getMemberContractorCustomization(
      DB,
      buyer,
      createdCustomization.customization_id,
      'HEBREW_JEWISH'
    ),
    (error) => error.status === 403
  );
  const vacantAvailability = await listMemberContractorAvailability(DB, buyer);
  assert.equal(vacantAvailability.state, 'empty');
  assert.equal(vacantAvailability.photo_uploaded, false);
  assert.equal(vacantAvailability.price_set, false);
  assert.equal(vacantAvailability.kyc_live, false);
  assert.equal(vacantAvailability.payments_enabled, false);
  assert.equal(vacantAvailability.counsel_copy, 'COUNSEL_COPY_PLACEHOLDER');
  await assert.rejects(
    () => createMemberContractorAvailability(DB, buyer, {
      requestId: 'journey-contractor-avl-0002',
      listingId: createdListing.listing_id,
      availabilityStatus: 'AVAILABLE',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403 && error.details?.code === 'STOREFRONT_COMMERCE_UNAVAILABLE'
  );
  await assert.rejects(
    () => createMemberContractorAvailability(DB, buyer, {
      requestId: 'journey-contractor-avl-0003',
      listingId: createdListing.listing_id,
      availabilityStatus: 'AVAILABLE',
      price: 12
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => createMemberContractorAvailability(DB, buyer, {
      requestId: 'journey-contractor-avl-0004',
      listingId: createdListing.listing_id,
      availabilityStatus: 'AVAILABLE',
      stock: 4
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => createMemberContractorAvailability(DB, buyer, {
      requestId: 'journey-contractor-avl-0005',
      listingId: createdListing.listing_id,
      availabilityStatus: 'IN_STOCK'
    }),
    (error) => error.status === 400
  );
  const createdAvailability = await createMemberContractorAvailability(DB, buyer, {
    requestId: 'journey-contractor-avl-0001',
    listingId: createdListing.listing_id,
    availabilityStatus: 'MADE_TO_ORDER',
    note: 'Hand-finished after the request is recorded.'
  });
  assert.equal(createdAvailability.status, 'DRAFT');
  assert.equal(createdAvailability.availability_status, 'MADE_TO_ORDER');
  assert.equal(createdAvailability.photo_uploaded, false);
  assert.equal(createdAvailability.price_set, false);
  assert.equal(createdAvailability.kyc_live, false);
  assert.equal(createdAvailability.payments_enabled, false);
  assert.equal(createdAvailability.counsel_copy, 'COUNSEL_COPY_PLACEHOLDER');
  assert.equal(createdAvailability.self, true);
  assert.equal('price' in createdAvailability, false);
  assert.equal('account_subject' in createdAvailability, false);
  const availabilityDetail = await getMemberContractorAvailability(
    DB,
    buyer,
    createdAvailability.availability_id
  );
  assert.equal(availabilityDetail.availability_status, 'MADE_TO_ORDER');
  const listedAvailability = await listMemberContractorAvailability(DB, buyer);
  assert.equal(listedAvailability.state, 'ready');
  assert.equal(listedAvailability.items[0].availability_id, createdAvailability.availability_id);
  const replayedAvailability = await createMemberContractorAvailability(DB, buyer, {
    requestId: 'journey-contractor-avl-0001',
    listingId: createdListing.listing_id,
    availabilityStatus: 'MADE_TO_ORDER',
    note: 'Hand-finished after the request is recorded.'
  });
  assert.equal(replayedAvailability.idempotent, true);
  await assert.rejects(
    () => createMemberContractorAvailability(DB, buyer, {
      requestId: 'journey-contractor-avl-0006',
      listingId: createdListing.listing_id,
      availabilityStatus: 'AVAILABLE'
    }),
    (error) => error.status === 409
  );
  await assert.rejects(
    () => getMemberContractorAvailability(DB, buyer, 'ctr-avl-missing-availability-00001'),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => getMemberContractorAvailability(
      DB,
      buyer,
      createdAvailability.availability_id,
      'HEBREW_JEWISH'
    ),
    (error) => error.status === 403
  );
  const artistApplied = await applyMemberContractorQualification(DB, maker, {
    requestId: 'journey-contractor-art-0001',
    displayName: 'Sandbox Artist',
    sellerType: 'ARTIST',
    catholicAttestation: true
  });
  const artistStorefront = await createMemberContractorStorefront(DB, maker, {
    requestId: 'journey-contractor-art-sft-01',
    applicationId: artistApplied.application_id,
    displayName: 'Sandbox Artist Studio',
    slug: 'sandbox-artist-studio'
  });
  const artistListing = await createMemberContractorListing(DB, maker, {
    requestId: 'journey-contractor-art-lst-01',
    storefrontId: artistStorefront.storefront_id,
    title: 'Hand-lettered prayer card',
    body: 'A described Catholic artist product without a photograph or a price.'
  });
  const vacantCatalog = await listMemberContractorCatalog(DB, buyer);
  assert.equal(vacantCatalog.state, 'ready');
  assert.equal(vacantCatalog.items.length >= 2, true);
  assert.equal(vacantCatalog.photo_uploaded, false);
  assert.equal(vacantCatalog.price_set, false);
  assert.equal(vacantCatalog.kyc_live, false);
  assert.equal(vacantCatalog.payments_enabled, false);
  assert.equal(vacantCatalog.counsel_copy, 'COUNSEL_COPY_PLACEHOLDER');
  assert.equal(vacantCatalog.buyer_protections, 'COUNSEL_COPY_PLACEHOLDER');
  const catalogSellers = new Set(vacantCatalog.items.map((item) => item.seller.storefront_id));
  assert.equal(catalogSellers.has(createdStorefront.storefront_id), true);
  assert.equal(catalogSellers.has(artistStorefront.storefront_id), true);
  assert.equal('account_subject' in vacantCatalog.items[0], false);
  assert.equal('account_subject' in vacantCatalog.items[0].seller, false);
  const catalogItem = await getMemberContractorCatalogItem(DB, buyer, artistListing.listing_id);
  assert.equal(catalogItem.seller.display_name, 'Sandbox Artist Studio');
  assert.equal(catalogItem.seller.seller_type, 'ARTIST');
  assert.equal(catalogItem.photo_uploaded, false);
  assert.equal(catalogItem.price_set, false);
  assert.equal('price' in catalogItem, false);
  const seller = await getMemberContractorSeller(DB, buyer, artistStorefront.storefront_id);
  assert.equal(seller.display_name, 'Sandbox Artist Studio');
  assert.equal(seller.seller_type, 'ARTIST');
  assert.equal(seller.slug, 'sandbox-artist-studio');
  assert.equal('account_subject' in seller, false);
  assert.equal(seller.buyer_protections, 'COUNSEL_COPY_PLACEHOLDER');
  const artists = await searchMemberContractorArtists(DB, buyer, 'Artist Studio');
  assert.equal(artists.state, 'ready');
  assert.equal(artists.items[0].storefront_id, artistStorefront.storefront_id);
  assert.equal(artists.items[0].seller_type, 'ARTIST');
  assert.equal(artists.photo_uploaded, false);
  assert.equal(artists.price_set, false);
  const noArtists = await searchMemberContractorArtists(DB, buyer, 'NoSuchArtistName');
  assert.equal(noArtists.state, 'empty');
  await assert.rejects(
    () => searchMemberContractorArtists(DB, buyer, ''),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => listMemberContractorCatalog(DB, buyer, 'HEBREW_JEWISH'),
    (error) => error.status === 403 && error.details?.code === 'STOREFRONT_COMMERCE_UNAVAILABLE'
  );
  await assert.rejects(
    () => searchMemberContractorArtists(DB, buyer, 'Artist', 'HEBREW_JEWISH'),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => getMemberContractorCatalogItem(DB, buyer, 'ctr-lst-missing-listing-00000002'),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => getMemberContractorSeller(DB, buyer, 'ctr-sft-missing-storefront-00002'),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => listMemberContractorCatalog(DB, contributor),
    (error) => error.status === 403
  );
  const protections = await getMemberContractorProtections(DB, buyer);
  assert.equal(protections.state, 'ready');
  assert.equal(protections.buyer_protections, 'COUNSEL_COPY_PLACEHOLDER');
  assert.equal(protections.customer_service, 'COUNSEL_COPY_PLACEHOLDER');
  assert.equal(protections.counsel_copy, 'COUNSEL_COPY_PLACEHOLDER');
  assert.equal(protections.counsel_copy_status, 'PLACEHOLDER');
  assert.equal(protections.kyc_live, false);
  assert.equal(protections.payments_enabled, false);
  assert.equal(protections.live, false);
  assert.equal(protections.photo_uploaded, false);
  assert.equal(protections.price_set, false);
  assert.equal(protections.hebrew_invented, false);
  assert.equal(protections.faith_inferred, false);
  await assert.rejects(
    () => getMemberContractorProtections(DB, buyer, 'HEBREW_JEWISH'),
    (error) => error.status === 403 && error.details?.code === 'STOREFRONT_COMMERCE_UNAVAILABLE'
  );
  await assert.rejects(
    () => getMemberContractorProtections(DB, contributor),
    (error) => error.status === 403
  );
  const vacantChecks = await listMemberVerifiedChecks(DB, buyer);
  assert.equal(vacantChecks.state, 'empty');
  assert.equal(vacantChecks.faith_inferred, false);
  assert.equal(vacantChecks.live, false);
  const announcement = await registerVerifiedAnnouncement(DB, {
    requestId: 'journey-vcc-reg-00000001',
    publicCode: 'NYAHS-VCC-2026-J01',
    title: 'Sandbox Advent notice',
    bodyText: 'Official sandbox Advent schedule.',
    channelLabel: 'Sandbox bulletin'
  }, {subject: ownerReady.subject, ownerSubject: ownerReady.subject});
  assert.equal(announcement.status, 'ACTIVE');
  const authentic = await checkMemberVerifiedCommunication(DB, buyer, {
    requestId: 'journey-vcc-check-000001',
    submittedCode: 'NYAHS-VCC-2026-J01'
  });
  assert.equal(authentic.result, 'AUTHENTIC');
  assert.equal(authentic.self, true);
  assert.equal(authentic.live, false);
  assert.equal(authentic.faith_inferred, false);
  assert.equal('content_hash' in authentic, false);
  assert.equal('checker_subject' in authentic, false);
  const authenticDetail = await getMemberVerifiedCheck(DB, buyer, authentic.check_id);
  assert.equal(authenticDetail.result, 'AUTHENTIC');
  const unknown = await checkMemberVerifiedCommunication(DB, buyer, {
    requestId: 'journey-vcc-check-000002',
    submittedCode: 'NYAHS-VCC-UNKNOWN1'
  });
  assert.equal(unknown.result, 'UNKNOWN');
  const listedChecks = await listMemberVerifiedChecks(DB, buyer);
  assert.equal(listedChecks.state, 'ready');
  assert.equal(listedChecks.items.length >= 2, true);
  const replayedCheck = await checkMemberVerifiedCommunication(DB, buyer, {
    requestId: 'journey-vcc-check-000002',
    submittedCode: 'NYAHS-VCC-UNKNOWN1'
  });
  assert.equal(replayedCheck.idempotent, true);
  assert.equal(replayedCheck.check_id, unknown.check_id);
  await assert.rejects(
    () => checkMemberVerifiedCommunication(DB, buyer, {
      requestId: 'journey-vcc-check-000003',
      submittedCode: 'NYAHS-VCC-UNKNOWN1',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403 && error.details?.code === 'STOREFRONT_COMMERCE_UNAVAILABLE'
  );
  await assert.rejects(
    () => getMemberVerifiedCheck(DB, buyer, unknown.check_id, 'HEBREW_JEWISH'),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => getMemberVerifiedCheck(DB, buyer, 'vcc-chk-missing-check-00000002'),
    (error) => error.status === 404
  );
  const contributorCheck = await checkMemberVerifiedCommunication(DB, contributor, {
    requestId: 'journey-vcc-check-000004',
    submittedCode: 'NYAHS-VCC-UNKNOWN1'
  });
  assert.equal(contributorCheck.result, 'UNKNOWN');
  const vacantReviews = await listMemberVerifiedReviews(DB, buyer);
  assert.equal(vacantReviews.state, 'empty');
  const review = await openMemberVerifiedReview(DB, buyer, {
    requestId: 'journey-vcc-review-000001',
    checkId: unknown.check_id,
    suspicionClass: 'IMPERSONATION',
    note: 'Suspected spoofed diocese message with no authentic code'
  });
  assert.equal(review.status, 'OPEN');
  assert.equal(review.suspicion_class, 'IMPERSONATION');
  assert.equal(review.self, true);
  assert.equal('reviewer_subject' in review, false);
  assert.equal('content_hash' in review, false);
  const reviewDetail = await getMemberVerifiedReview(DB, buyer, review.review_id);
  assert.equal(reviewDetail.check_id, unknown.check_id);
  const listedReviews = await listMemberVerifiedReviews(DB, buyer);
  assert.equal(listedReviews.state, 'ready');
  const replayedReview = await openMemberVerifiedReview(DB, buyer, {
    requestId: 'journey-vcc-review-000001',
    checkId: unknown.check_id,
    suspicionClass: 'IMPERSONATION',
    note: 'Suspected spoofed diocese message with no authentic code'
  });
  assert.equal(replayedReview.idempotent, true);
  await assert.rejects(
    () => openMemberVerifiedReview(DB, buyer, {
      requestId: 'journey-vcc-review-000002',
      checkId: unknown.check_id,
      suspicionClass: 'IMPERSONATION',
      note: 'Suspected spoofed diocese message with no authentic code',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => getMemberVerifiedReview(DB, buyer, 'vcc-rev-missing-review-0000002'),
    (error) => error.status === 404
  );
  const vacantAnnouncements = await listMemberVerifiedAnnouncements(DB, buyer);
  assert.equal(vacantAnnouncements.state, 'ready');
  assert.equal(vacantAnnouncements.can_register, false);
  assert.equal(vacantAnnouncements.items.some((item) => item.public_code === 'NYAHS-VCC-2026-J01'), true);
  const ownerListed = await listMemberVerifiedAnnouncements(DB, ownerReady);
  assert.equal(ownerListed.can_register, true);
  const registered = await registerMemberVerifiedAnnouncement(DB, ownerReady, {
    requestId: 'journey-vcc-reg-00000002',
    publicCode: 'NYAHS-VCC-2026-F01',
    title: 'Sandbox Holy Week notice',
    bodyText: 'Official sandbox Holy Week schedule.',
    channelLabel: 'Sandbox bulletin'
  });
  assert.equal(registered.status, 'ACTIVE');
  assert.equal(registered.self, true);
  assert.equal('issuer_subject' in registered, false);
  assert.equal('body_hash' in registered, false);
  assert.equal('content_hash' in registered, false);
  const registeredDetail = await getMemberVerifiedAnnouncement(DB, buyer, registered.announcement_id);
  assert.equal(registeredDetail.public_code, 'NYAHS-VCC-2026-F01');
  const replayedRegister = await registerMemberVerifiedAnnouncement(DB, ownerReady, {
    requestId: 'journey-vcc-reg-00000002',
    publicCode: 'NYAHS-VCC-2026-F01',
    title: 'Sandbox Holy Week notice',
    bodyText: 'Official sandbox Holy Week schedule.',
    channelLabel: 'Sandbox bulletin'
  });
  assert.equal(replayedRegister.idempotent, true);
  await assert.rejects(
    () => registerMemberVerifiedAnnouncement(DB, buyer, {
      requestId: 'journey-vcc-reg-00000003',
      publicCode: 'NYAHS-VCC-2026-F02',
      title: 'Sandbox buyer register',
      bodyText: 'Buyers cannot register announcements.',
      channelLabel: 'Sandbox bulletin'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => registerMemberVerifiedAnnouncement(DB, ownerReady, {
      requestId: 'journey-vcc-reg-00000004',
      publicCode: 'NYAHS-VCC-2026-F01',
      title: 'Duplicate public code',
      bodyText: 'Same public code as an ACTIVE announcement.',
      channelLabel: 'Sandbox bulletin'
    }),
    (error) => error.status === 409
  );
  await assert.rejects(
    () => registerMemberVerifiedAnnouncement(DB, ownerReady, {
      requestId: 'journey-vcc-reg-00000005',
      publicCode: 'NYAHS-VCC-2026-F03',
      title: 'Hebrew storefront refused',
      bodyText: 'Hebrew storefront is unavailable.',
      channelLabel: 'Sandbox bulletin',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403 && error.details?.code === 'STOREFRONT_COMMERCE_UNAVAILABLE'
  );
  await assert.rejects(
    () => getMemberVerifiedAnnouncement(DB, buyer, 'vcc-ann-missing-announce-00002'),
    (error) => error.status === 404
  );
  const vacantFacts = await listMemberAccessibilityFacts(DB, buyer, 'parish-demo-0001');
  assert.equal(vacantFacts.state, 'empty');
  assert.equal(vacantFacts.can_publish, false);
  assert.equal(vacantFacts.availability_promised, false);
  const ownerFacts = await listMemberAccessibilityFacts(DB, ownerReady, 'parish-demo-0001');
  assert.equal(ownerFacts.can_publish, true);
  const fact = await publishMemberAccessibilityFact(DB, ownerReady, {
    requestId: 'journey-acc-fact-00000001',
    parishPublicId: 'parish-demo-0001',
    featureCategory: 'ENTRANCE',
    factSummary: 'Step-free entrance on Elm Street.',
    limitationsNote: 'Temporary construction may narrow the ramp.',
    verifiedOnDate: '2026-11-01'
  });
  assert.equal(fact.status, 'PUBLISHED');
  assert.equal(fact.self, true);
  assert.equal(fact.file_uploaded, false);
  assert.equal(fact.live_storage, false);
  assert.equal(fact.availability_promised, false);
  assert.equal('content_hash' in fact, false);
  const factDetail = await getMemberAccessibilityFact(DB, buyer, fact.fact_id);
  assert.equal(factDetail.feature_category, 'ENTRANCE');
  const listedFacts = await listMemberAccessibilityFacts(DB, buyer, 'parish-demo-0001');
  assert.equal(listedFacts.state, 'ready');
  const replayedFact = await publishMemberAccessibilityFact(DB, ownerReady, {
    requestId: 'journey-acc-fact-00000001',
    parishPublicId: 'parish-demo-0001',
    featureCategory: 'ENTRANCE',
    factSummary: 'Step-free entrance on Elm Street.',
    limitationsNote: 'Temporary construction may narrow the ramp.',
    verifiedOnDate: '2026-11-01'
  });
  assert.equal(replayedFact.idempotent, true);
  await assert.rejects(
    () => publishMemberAccessibilityFact(DB, buyer, {
      requestId: 'journey-acc-fact-00000002',
      parishPublicId: 'parish-demo-0001',
      featureCategory: 'SEATING',
      factSummary: 'Buyers cannot publish facts.',
      verifiedOnDate: '2026-11-01'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => publishMemberAccessibilityFact(DB, ownerReady, {
      requestId: 'journey-acc-fact-00000003',
      parishPublicId: 'parish-demo-0001',
      featureCategory: 'ENTRANCE',
      factSummary: 'Step-free entrance on Elm Street.',
      verifiedOnDate: '2026-11-02'
    }),
    (error) => error.status === 409
  );
  await assert.rejects(
    () => publishMemberAccessibilityFact(DB, ownerReady, {
      requestId: 'journey-acc-fact-00000004',
      parishPublicId: 'parish-demo-0001',
      featureCategory: 'PARKING',
      factSummary: 'Photo upload is refused.',
      verifiedOnDate: '2026-11-01',
      photo: 'ramp.jpg'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => publishMemberAccessibilityFact(DB, ownerReady, {
      requestId: 'journey-acc-fact-00000005',
      parishPublicId: 'parish-demo-0001',
      featureCategory: 'PARKING',
      factSummary: 'Hebrew storefront is refused.',
      verifiedOnDate: '2026-11-01',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => getMemberAccessibilityFact(DB, buyer, 'acc-fact-missing-fact-00000002'),
    (error) => error.status === 404
  );
  const media = await publishMemberAccessibleMedia(DB, ownerReady, {
    requestId: 'journey-acc-media-0000001',
    mediaPublicId: 'media-homily-0001',
    title: 'Sunday homily with captions',
    languageTag: 'en',
    captionStatus: 'PUBLISHED',
    transcriptStatus: 'PUBLISHED',
    mediaRef: 'media/parish/homily-2026-11-02.vtt'
  });
  assert.equal(media.status, 'PUBLISHED');
  assert.equal(media.file_uploaded, false);
  assert.equal(media.live_storage, false);
  assert.equal('content_hash' in media, false);
  const mediaDetail = await getMemberAccessibleMedia(DB, buyer, 'media-homily-0001');
  assert.equal(mediaDetail.media_ref, 'media/parish/homily-2026-11-02.vtt');
  const replayedMedia = await publishMemberAccessibleMedia(DB, ownerReady, {
    requestId: 'journey-acc-media-0000001',
    mediaPublicId: 'media-homily-0001',
    title: 'Sunday homily with captions',
    languageTag: 'en',
    captionStatus: 'PUBLISHED',
    transcriptStatus: 'PUBLISHED',
    mediaRef: 'media/parish/homily-2026-11-02.vtt'
  });
  assert.equal(replayedMedia.idempotent, true);
  await assert.rejects(
    () => publishMemberAccessibleMedia(DB, buyer, {
      requestId: 'journey-acc-media-0000002',
      mediaPublicId: 'media-homily-0002',
      title: 'Buyers cannot publish media',
      languageTag: 'en',
      captionStatus: 'PUBLISHED',
      transcriptStatus: 'NONE',
      mediaRef: 'media/parish/homily-buyer.vtt'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => publishMemberAccessibleMedia(DB, ownerReady, {
      requestId: 'journey-acc-media-0000003',
      mediaPublicId: 'media-homily-0001',
      title: 'Duplicate media public id',
      languageTag: 'en',
      captionStatus: 'PUBLISHED',
      transcriptStatus: 'NONE',
      mediaRef: 'media/parish/homily-duplicate.vtt'
    }),
    (error) => error.status === 409
  );
  await assert.rejects(
    () => publishMemberAccessibleMedia(DB, ownerReady, {
      requestId: 'journey-acc-media-0000004',
      mediaPublicId: 'media-homily-0003',
      title: 'Photo upload is refused',
      languageTag: 'en',
      captionStatus: 'PUBLISHED',
      transcriptStatus: 'NONE',
      mediaRef: 'media/parish/homily-photo.vtt',
      file: 'caption.vtt'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => publishMemberAccessibleMedia(DB, ownerReady, {
      requestId: 'journey-acc-media-0000005',
      mediaPublicId: 'media-homily-0004',
      title: 'Captions or transcript required',
      languageTag: 'en',
      captionStatus: 'NONE',
      transcriptStatus: 'NONE',
      mediaRef: 'media/parish/homily-none.vtt'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberAccessibleMedia(DB, buyer, 'media-missing-0001'),
    (error) => error.status === 404
  );
  const vacantRequests = await listMemberAccommodationRequests(DB, buyer);
  assert.equal(vacantRequests.state, 'empty');
  const accommodation = await submitMemberAccommodationRequest(DB, buyer, {
    requestId: 'journey-acc-req-00000001',
    parishPublicId: 'parish-demo-0001',
    needSummary: 'Need a reserved aisle seat near the ramp.',
    preferredContact: 'IN_APP',
    consentVersion: 'sandbox-v1'
  });
  assert.equal(accommodation.status, 'SUBMITTED');
  assert.equal(accommodation.preferred_contact, 'IN_APP');
  assert.equal(accommodation.availability_promised, false);
  assert.equal(accommodation.self, true);
  assert.equal('requester_subject' in accommodation, false);
  assert.equal('content_hash' in accommodation, false);
  const accommodationDetail = await getMemberAccommodationRequest(DB, buyer, accommodation.accommodation_id);
  assert.equal(accommodationDetail.need_summary, 'Need a reserved aisle seat near the ramp.');
  const listedRequests = await listMemberAccommodationRequests(DB, buyer);
  assert.equal(listedRequests.state, 'ready');
  const replayedRequest = await submitMemberAccommodationRequest(DB, buyer, {
    requestId: 'journey-acc-req-00000001',
    parishPublicId: 'parish-demo-0001',
    needSummary: 'Need a reserved aisle seat near the ramp.',
    preferredContact: 'IN_APP',
    consentVersion: 'sandbox-v1'
  });
  assert.equal(replayedRequest.idempotent, true);
  await assert.rejects(
    () => submitMemberAccommodationRequest(DB, buyer, {
      requestId: 'journey-acc-req-00000002',
      parishPublicId: 'parish-demo-0001',
      needSummary: 'Live email is off.',
      preferredContact: 'EMAIL',
      consentVersion: 'sandbox-v1'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => submitMemberAccommodationRequest(DB, buyer, {
      requestId: 'journey-acc-req-00000003',
      parishPublicId: 'parish-demo-0001',
      needSummary: 'Hebrew storefront is refused.',
      preferredContact: 'IN_APP',
      consentVersion: 'sandbox-v1',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => getMemberAccommodationRequest(DB, buyer, 'acc-req-missing-request-00002'),
    (error) => error.status === 404
  );
  const parishes = await listMemberAccessibilityParishes(DB, buyer);
  assert.equal(parishes.state, 'ready');
  assert.equal(parishes.items.some((item) => item.parish_public_id === 'parish-demo-0001'), true);
  assert.equal(parishes.availability_promised, false);
  await assert.rejects(
    () => listMemberAccessibilityParishes(DB, buyer, 'HEBREW_JEWISH'),
    (error) => error.status === 403
  );
  const captions = await listMemberAccessibleMediaCatalog(DB, buyer);
  assert.equal(captions.state, 'ready');
  assert.equal(captions.items.some((item) => item.media_public_id === 'media-homily-0001'), true);
  assert.equal(captions.file_uploaded, false);
  await assert.rejects(
    () => listMemberAccessibleMediaCatalog(DB, buyer, 'HEBREW_JEWISH'),
    (error) => error.status === 403
  );
  const vacantReports = await listMemberSafeguardingReports(DB, buyer);
  assert.equal(vacantReports.state, 'empty');
  assert.equal(vacantReports.emergency_response, false);
  assert.equal(vacantReports.ai_triage, false);
  assert.equal(vacantReports.emergency_notice, 'EMERGENCY_NOTICE_PLACEHOLDER');
  const report = await submitMemberSafeguardingReport(DB, buyer, {
    requestId: 'journey-safe-rep-0000001',
    jurisdictionCode: 'US-NY',
    concernCategory: 'OTHER',
    immediateDangerIndicated: false,
    concernSummary: 'Request for reporting guidance about a historical concern.',
    safeContact: 'IN_APP',
    consentVersion: 'sandbox-v1'
  });
  assert.equal(report.status, 'RECEIVED');
  assert.equal(report.self, true);
  assert.equal(report.emergency_response, false);
  assert.equal(report.ai_triage, false);
  assert.equal('status_token' in report, false);
  assert.equal('reporter_subject' in report, false);
  assert.equal('content_hash' in report, false);
  const reportDetail = await getMemberSafeguardingReport(DB, buyer, report.report_id);
  assert.equal(reportDetail.concern_summary, 'Request for reporting guidance about a historical concern.');
  const listedReports = await listMemberSafeguardingReports(DB, buyer);
  assert.equal(listedReports.state, 'ready');
  assert.equal('concern_summary' in listedReports.items[0], false);
  const replayedReport = await submitMemberSafeguardingReport(DB, buyer, {
    requestId: 'journey-safe-rep-0000001',
    jurisdictionCode: 'US-NY',
    concernCategory: 'OTHER',
    immediateDangerIndicated: false,
    concernSummary: 'Request for reporting guidance about a historical concern.',
    safeContact: 'IN_APP',
    consentVersion: 'sandbox-v1'
  });
  assert.equal(replayedReport.idempotent, true);
  await assert.rejects(
    () => submitMemberSafeguardingReport(DB, buyer, {
      requestId: 'journey-safe-rep-0000002',
      jurisdictionCode: 'US-NY',
      concernCategory: 'OTHER',
      immediateDangerIndicated: false,
      anonymous: true,
      concernSummary: 'Anonymous intake stays off the member route.',
      safeContact: 'IN_APP',
      consentVersion: 'sandbox-v1'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => submitMemberSafeguardingReport(DB, buyer, {
      requestId: 'journey-safe-rep-0000003',
      jurisdictionCode: 'US-NY',
      concernCategory: 'OTHER',
      immediateDangerIndicated: false,
      concernSummary: 'Live email is off.',
      safeContact: 'EMAIL',
      consentVersion: 'sandbox-v1'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => submitMemberSafeguardingReport(DB, buyer, {
      requestId: 'journey-safe-rep-0000004',
      jurisdictionCode: 'US-NY',
      concernCategory: 'OTHER',
      immediateDangerIndicated: false,
      concernSummary: 'Hebrew storefront is refused.',
      safeContact: 'IN_APP',
      consentVersion: 'sandbox-v1',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => getMemberSafeguardingReport(DB, buyer, 'safe-rep-missing-report-00002'),
    (error) => error.status === 404
  );
  const vacantResources = await listMemberSafeguardingResources(DB, buyer);
  assert.equal(vacantResources.state, 'empty');
  assert.equal(vacantResources.can_publish, false);
  await assert.rejects(
    () => publishMemberSafeguardingResource(DB, buyer, {
      requestId: 'journey-safe-res-0000001',
      publicSlug: 'ny-reporting-overview',
      title: 'New York reporting overview',
      audience: 'PUBLIC',
      jurisdictionCode: 'US-NY',
      summary: 'Published overview of civil reporting contacts for New York.',
      resourceUrl: 'https://example.test/safeguarding/ny'
    }),
    (error) => error.status === 403
  );
  const resource = await publishMemberSafeguardingResource(DB, ownerReady, {
    requestId: 'journey-safe-res-0000002',
    publicSlug: 'ny-reporting-overview',
    title: 'New York reporting overview',
    audience: 'PUBLIC',
    jurisdictionCode: 'US-NY',
    summary: 'Published overview of civil reporting contacts for New York.',
    resourceUrl: 'https://example.test/safeguarding/ny'
  });
  assert.equal(resource.status, 'PUBLISHED');
  assert.equal(resource.legal_copy, 'COUNSEL_COPY_PLACEHOLDER');
  assert.equal('content_hash' in resource, false);
  const resourceDetail = await getMemberSafeguardingResource(DB, buyer, resource.resource_id);
  assert.equal(resourceDetail.public_slug, 'ny-reporting-overview');
  const listedResources = await listMemberSafeguardingResources(DB, buyer, 'US-NY');
  assert.equal(listedResources.state, 'ready');
  const replayedResource = await publishMemberSafeguardingResource(DB, ownerReady, {
    requestId: 'journey-safe-res-0000002',
    publicSlug: 'ny-reporting-overview',
    title: 'New York reporting overview',
    audience: 'PUBLIC',
    jurisdictionCode: 'US-NY',
    summary: 'Published overview of civil reporting contacts for New York.',
    resourceUrl: 'https://example.test/safeguarding/ny'
  });
  assert.equal(replayedResource.idempotent, true);
  await assert.rejects(
    () => publishMemberSafeguardingResource(DB, ownerReady, {
      requestId: 'journey-safe-res-0000003',
      publicSlug: 'ny-reporting-overview',
      title: 'Duplicate slug',
      audience: 'PUBLIC',
      jurisdictionCode: 'US-NY',
      summary: 'Duplicate public slug is refused.',
      resourceUrl: 'https://example.test/safeguarding/ny-dup'
    }),
    (error) => error.status === 409
  );
  await assert.rejects(
    () => publishMemberSafeguardingResource(DB, ownerReady, {
      requestId: 'journey-safe-res-0000004',
      publicSlug: 'ny-photo-refused',
      title: 'Photo upload is refused',
      audience: 'PUBLIC',
      jurisdictionCode: 'US-NY',
      summary: 'Photos are refused.',
      resourceUrl: 'https://example.test/safeguarding/photo',
      photo: 'poster.jpg'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberSafeguardingResource(DB, buyer, 'safe-res-missing-resource-0002'),
    (error) => error.status === 404
  );
  const vacantReferrals = await listMemberSafeguardingReferrals(DB, buyer);
  assert.equal(vacantReferrals.state, 'empty');
  await assert.rejects(
    () => recordMemberSafeguardingReferral(DB, buyer, {
      requestId: 'journey-safe-ref-0000001',
      reportId: report.report_id,
      partnerLabel: 'Independent intake partner',
      referralNote: 'Human-selected referral for civil reporting guidance.'
    }),
    (error) => error.status === 403
  );
  const referral = await recordMemberSafeguardingReferral(DB, ownerReady, {
    requestId: 'journey-safe-ref-0000002',
    reportId: report.report_id,
    partnerLabel: 'Independent intake partner',
    referralNote: 'Human-selected referral for civil reporting guidance.'
  });
  assert.equal(referral.status, 'SENT_QUEUED');
  assert.equal(referral.ai_triage, false);
  assert.equal('referred_by_subject' in referral, false);
  assert.equal('referral_note' in referral, false);
  const referralDetail = await getMemberSafeguardingReferral(DB, buyer, referral.referral_id);
  assert.equal(referralDetail.partner_label, 'Independent intake partner');
  const listedReferrals = await listMemberSafeguardingReferrals(DB, buyer);
  assert.equal(listedReferrals.state, 'ready');
  const replayedReferral = await recordMemberSafeguardingReferral(DB, ownerReady, {
    requestId: 'journey-safe-ref-0000002',
    reportId: report.report_id,
    partnerLabel: 'Independent intake partner',
    referralNote: 'Human-selected referral for civil reporting guidance.'
  });
  assert.equal(replayedReferral.idempotent, true);
  await assert.rejects(
    () => recordMemberSafeguardingReferral(DB, ownerReady, {
      requestId: 'journey-safe-ref-0000003',
      reportId: report.report_id,
      partnerLabel: 'Hebrew storefront is refused',
      referralNote: 'Human-selected referral for civil reporting guidance.',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => getMemberSafeguardingReferral(DB, buyer, 'safe-ref-missing-referral-0002'),
    (error) => error.status === 404
  );
  const vacantCustodians = await listMemberSacramentalCustodians(DB, buyer);
  assert.equal(vacantCustodians.state, 'empty');
  assert.equal(vacantCustodians.person_match_returned, false);
  assert.equal(vacantCustodians.register_contents_exposed, false);
  assert.equal(vacantCustodians.dispatch_promised, false);
  assert.equal(vacantCustodians.kyc_live, false);
  await assert.rejects(
    () => publishMemberSacramentalCustodian(DB, buyer, {
      requestId: 'journey-sac-cus-0000001',
      publicSlug: 'st-mark-archive',
      displayName: 'St. Mark Parish Archives',
      dioceseLabel: 'Demo Diocese',
      regionCode: 'US-NY',
      registerCoverage: 'BAPTISM',
      contactSummary: 'Registrar accepts baptism certificate requests by mail.'
    }),
    (error) => error.status === 403
  );
  const custodian = await publishMemberSacramentalCustodian(DB, ownerReady, {
    requestId: 'journey-sac-cus-0000002',
    publicSlug: 'st-mark-archive',
    displayName: 'St. Mark Parish Archives',
    dioceseLabel: 'Demo Diocese',
    regionCode: 'US-NY',
    registerCoverage: 'BAPTISM',
    contactSummary: 'Registrar accepts baptism certificate requests by mail.'
  });
  assert.equal(custodian.status, 'PUBLISHED');
  assert.equal(custodian.person_match_returned, false);
  assert.equal('content_hash' in custodian, false);
  const custodianDetail = await getMemberSacramentalCustodian(DB, buyer, custodian.custodian_id);
  assert.equal(custodianDetail.public_slug, 'st-mark-archive');
  const listedCustodians = await listMemberSacramentalCustodians(DB, buyer, 'US-NY', 'BAPTISM');
  assert.equal(listedCustodians.state, 'ready');
  const replayedCustodian = await publishMemberSacramentalCustodian(DB, ownerReady, {
    requestId: 'journey-sac-cus-0000002',
    publicSlug: 'st-mark-archive',
    displayName: 'St. Mark Parish Archives',
    dioceseLabel: 'Demo Diocese',
    regionCode: 'US-NY',
    registerCoverage: 'BAPTISM',
    contactSummary: 'Registrar accepts baptism certificate requests by mail.'
  });
  assert.equal(replayedCustodian.idempotent, true);
  await assert.rejects(
    () => publishMemberSacramentalCustodian(DB, ownerReady, {
      requestId: 'journey-sac-cus-0000003',
      publicSlug: 'st-mark-archive',
      displayName: 'Duplicate slug',
      dioceseLabel: 'Demo Diocese',
      regionCode: 'US-NY',
      registerCoverage: 'BAPTISM',
      contactSummary: 'Duplicate public slug is refused.'
    }),
    (error) => error.status === 409
  );
  await assert.rejects(
    () => listMemberSacramentalCustodians(DB, buyer, undefined, undefined, 'HEBREW_JEWISH'),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => getMemberSacramentalCustodian(DB, buyer, 'sac-cus-missing-custodian-0002'),
    (error) => error.status === 404
  );
  const vacantRecordRequests = await listMemberSacramentalRecordRequests(DB, buyer);
  assert.equal(vacantRecordRequests.state, 'empty');
  assert.equal(vacantRecordRequests.dispatch_promised, false);
  const recordRequest = await submitMemberSacramentalRecordRequest(DB, buyer, {
    requestId: 'journey-sac-req-0000001',
    custodianId: custodian.custodian_id,
    certificateType: 'BAPTISM',
    subjectGivenName: 'Anna',
    subjectFamilyName: 'Example',
    eventYear: 1990,
    purposeSummary: 'Marriage preparation paperwork.',
    authorityBasis: 'SELF',
    consentVersion: 'sandbox-v1'
  });
  assert.equal(recordRequest.status, 'SUBMITTED');
  assert.equal(recordRequest.self, true);
  assert.equal(recordRequest.register_contents_exposed, false);
  assert.equal(recordRequest.kyc_live, false);
  assert.equal(recordRequest.certificate_issued, false);
  assert.equal('requester_subject' in recordRequest, false);
  assert.equal('content_hash' in recordRequest, false);
  const recordRequestDetail = await getMemberSacramentalRecordRequest(DB, buyer, recordRequest.record_request_id);
  assert.equal(recordRequestDetail.subject_given_name, 'Anna');
  const listedRecordRequests = await listMemberSacramentalRecordRequests(DB, buyer);
  assert.equal(listedRecordRequests.state, 'ready');
  assert.equal('subject_given_name' in listedRecordRequests.items[0], false);
  const replayedRecordRequest = await submitMemberSacramentalRecordRequest(DB, buyer, {
    requestId: 'journey-sac-req-0000001',
    custodianId: custodian.custodian_id,
    certificateType: 'BAPTISM',
    subjectGivenName: 'Anna',
    subjectFamilyName: 'Example',
    eventYear: 1990,
    purposeSummary: 'Marriage preparation paperwork.',
    authorityBasis: 'SELF',
    consentVersion: 'sandbox-v1'
  });
  assert.equal(replayedRecordRequest.idempotent, true);
  await assert.rejects(
    () => submitMemberSacramentalRecordRequest(DB, buyer, {
      requestId: 'journey-sac-req-0000002',
      custodianId: custodian.custodian_id,
      certificateType: 'BAPTISM',
      subjectGivenName: 'Anna',
      subjectFamilyName: 'Example',
      eventYear: 1990,
      purposeSummary: 'Hebrew storefront is refused.',
      authorityBasis: 'SELF',
      consentVersion: 'sandbox-v1',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => submitMemberSacramentalRecordRequest(DB, buyer, {
      requestId: 'journey-sac-req-0000003',
      custodianId: custodian.custodian_id,
      certificateType: 'BAPTISM',
      subjectGivenName: 'Anna',
      subjectFamilyName: 'Example',
      eventYear: 1990,
      purposeSummary: 'Photos are refused.',
      authorityBasis: 'SELF',
      consentVersion: 'sandbox-v1',
      photo: 'id-scan.jpg'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberSacramentalRecordRequest(DB, buyer, 'sac-req-missing-request-00002'),
    (error) => error.status === 404
  );
  const vacantCharities = await listMemberCatholicCharities(DB, buyer);
  assert.equal(vacantCharities.state, 'empty');
  assert.equal(vacantCharities.aid_promised, false);
  assert.equal(vacantCharities.eligibility_guaranteed, false);
  assert.equal(vacantCharities.live_payment, false);
  assert.equal(vacantCharities.kyc_live, false);
  assert.equal(vacantCharities.can_publish, false);
  await assert.rejects(
    () => publishMemberCatholicCharity(DB, buyer, {
      requestId: 'journey-chn-chr-0000001',
      publicSlug: 'mercy-house-journey',
      displayName: 'Mercy House',
      missionSummary: 'Housing outreach for Catholic families.',
      focusArea: 'HOUSING',
      regionCode: 'US-NY'
    }),
    (error) => error.status === 403
  );
  const charityA = await publishMemberCatholicCharity(DB, ownerReady, {
    requestId: 'journey-chn-chr-0000001',
    publicSlug: 'mercy-house-journey',
    displayName: 'Mercy House',
    missionSummary: 'Housing outreach for Catholic families.',
    focusArea: 'HOUSING',
    regionCode: 'US-NY'
  });
  assert.equal(charityA.status, 'PUBLISHED');
  assert.equal(charityA.aid_promised, false);
  assert.equal(charityA.self, true);
  assert.equal('content_hash' in charityA, false);
  const charityB = await publishMemberCatholicCharity(DB, ownerReady, {
    requestId: 'journey-chn-chr-0000002',
    publicSlug: 'loaves-outreach-journey',
    displayName: 'Loaves Outreach',
    missionSummary: 'Food assistance for Catholic neighbors.',
    focusArea: 'POVERTY',
    regionCode: 'US-NY'
  });
  const charityDetail = await getMemberCatholicCharity(DB, buyer, charityA.charity_id);
  assert.equal(charityDetail.public_slug, 'mercy-house-journey');
  assert.equal(charityDetail.live_payment, false);
  const listedCharities = await listMemberCatholicCharities(DB, buyer, 'HOUSING', 'US-NY');
  assert.equal(listedCharities.state, 'ready');
  assert.equal(listedCharities.items[0].public_slug, 'mercy-house-journey');
  const replayedCharity = await publishMemberCatholicCharity(DB, ownerReady, {
    requestId: 'journey-chn-chr-0000001',
    publicSlug: 'mercy-house-journey',
    displayName: 'Mercy House',
    missionSummary: 'Housing outreach for Catholic families.',
    focusArea: 'HOUSING',
    regionCode: 'US-NY'
  });
  assert.equal(replayedCharity.idempotent, true);
  await assert.rejects(
    () => publishMemberCatholicCharity(DB, ownerReady, {
      requestId: 'journey-chn-chr-0000003',
      publicSlug: 'mercy-house-journey',
      displayName: 'Duplicate slug',
      missionSummary: 'Duplicate public slug is refused.',
      focusArea: 'HOUSING',
      regionCode: 'US-NY'
    }),
    (error) => error.status === 409
  );
  await assert.rejects(
    () => listMemberCatholicCharities(DB, buyer, undefined, undefined, 'HEBREW_JEWISH'),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => getMemberCatholicCharity(DB, buyer, 'chn-chr-missing-charity-00002'),
    (error) => error.status === 404
  );
  const vacantPrograms = await listMemberCharityPrograms(DB, buyer);
  assert.equal(vacantPrograms.state, 'empty');
  await assert.rejects(
    () => publishMemberCharityProgram(DB, buyer, {
      requestId: 'journey-chn-prg-0000001',
      charityId: charityA.charity_id,
      publicSlug: 'mercy-housing-help',
      title: 'Mercy housing help',
      programKind: 'ASSISTANCE',
      summary: 'Sandbox assistance inquiry intake only.'
    }),
    (error) => error.status === 403
  );
  const charityProgram = await publishMemberCharityProgram(DB, ownerReady, {
    requestId: 'journey-chn-prg-0000001',
    charityId: charityA.charity_id,
    publicSlug: 'mercy-housing-help',
    title: 'Mercy housing help',
    programKind: 'ASSISTANCE',
    summary: 'Sandbox assistance inquiry intake only.'
  });
  assert.equal(charityProgram.status, 'PUBLISHED');
  assert.equal(charityProgram.eligibility_guaranteed, false);
  assert.equal('content_hash' in charityProgram, false);
  const programDetail = await getMemberCharityProgram(DB, buyer, charityProgram.program_id);
  assert.equal(programDetail.title, 'Mercy housing help');
  const listedPrograms = await listMemberCharityPrograms(DB, buyer, 'ASSISTANCE');
  assert.equal(listedPrograms.state, 'ready');
  const vacantComparisons = await listMemberCharityComparisons(DB, buyer);
  assert.equal(vacantComparisons.state, 'empty');
  const charityComparison = await compareMemberCatholicCharities(DB, buyer, {
    requestId: 'journey-chn-cmp-0000001',
    charityIds: [charityA.charity_id, charityB.charity_id]
  });
  assert.equal(charityComparison.charities.length, 2);
  assert.equal(charityComparison.aid_promised, false);
  assert.equal(charityComparison.live_payment, false);
  assert.equal('requester_subject' in charityComparison, false);
  assert.equal('content_hash' in charityComparison, false);
  const comparisonDetail = await getMemberCharityComparison(DB, buyer, charityComparison.comparison_id);
  assert.equal(comparisonDetail.charities.length, 2);
  const listedComparisons = await listMemberCharityComparisons(DB, buyer);
  assert.equal(listedComparisons.state, 'ready');
  const replayedComparison = await compareMemberCatholicCharities(DB, buyer, {
    requestId: 'journey-chn-cmp-0000001',
    charityIds: [charityA.charity_id, charityB.charity_id]
  });
  assert.equal(replayedComparison.idempotent, true);
  await assert.rejects(
    () => getMemberCharityComparison(DB, buyer, 'chn-cmp-missing-compare-00002'),
    (error) => error.status === 404
  );
  const vacantInquiries = await listMemberCharityInquiries(DB, buyer);
  assert.equal(vacantInquiries.state, 'empty');
  const charityInquiry = await submitMemberCharityInquiry(DB, buyer, {
    requestId: 'journey-chn-inq-0000001',
    charityId: charityA.charity_id,
    programId: charityProgram.program_id,
    needSummary: 'Sandbox housing assistance inquiry.',
    preferredContact: 'IN_APP'
  });
  assert.equal(charityInquiry.status, 'SUBMITTED');
  assert.equal(charityInquiry.preferred_contact, 'IN_APP');
  assert.equal(charityInquiry.aid_promised, false);
  assert.equal(charityInquiry.eligibility_guaranteed, false);
  assert.equal(charityInquiry.donation_processed, false);
  assert.equal(charityInquiry.self, true);
  assert.equal('requester_subject' in charityInquiry, false);
  assert.equal('content_hash' in charityInquiry, false);
  const inquiryDetail = await getMemberCharityInquiry(DB, buyer, charityInquiry.inquiry_id);
  assert.equal(inquiryDetail.need_summary, 'Sandbox housing assistance inquiry.');
  const listedInquiries = await listMemberCharityInquiries(DB, buyer);
  assert.equal(listedInquiries.state, 'ready');
  const replayedInquiry = await submitMemberCharityInquiry(DB, buyer, {
    requestId: 'journey-chn-inq-0000001',
    charityId: charityA.charity_id,
    programId: charityProgram.program_id,
    needSummary: 'Sandbox housing assistance inquiry.',
    preferredContact: 'IN_APP'
  });
  assert.equal(replayedInquiry.idempotent, true);
  await assert.rejects(
    () => submitMemberCharityInquiry(DB, buyer, {
      requestId: 'journey-chn-inq-0000002',
      charityId: charityA.charity_id,
      needSummary: 'Hebrew storefront is refused.',
      preferredContact: 'IN_APP',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => submitMemberCharityInquiry(DB, buyer, {
      requestId: 'journey-chn-inq-0000003',
      charityId: charityA.charity_id,
      needSummary: 'Photos are refused.',
      preferredContact: 'IN_APP',
      photo: 'need-photo.jpg'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => submitMemberCharityInquiry(DB, buyer, {
      requestId: 'journey-chn-inq-0000004',
      charityId: charityA.charity_id,
      needSummary: 'Live email is refused.',
      preferredContact: 'EMAIL'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberCharityInquiry(DB, buyer, 'chn-inq-missing-inquiry-00002'),
    (error) => error.status === 404
  );
  const vacantCoachModules = await listMemberCyberModules(DB, buyer);
  assert.equal(vacantCoachModules.state, 'empty');
  assert.equal(vacantCoachModules.safety_guaranteed, false);
  assert.equal(vacantCoachModules.live_email, false);
  assert.equal(vacantCoachModules.automated_account_action, false);
  assert.equal(vacantCoachModules.can_publish, false);
  await assert.rejects(
    () => publishMemberCyberModule(DB, buyer, {
      requestId: 'journey-cyc-mod-0000001',
      publicSlug: 'spot-phishing-journey',
      title: 'Spot phishing messages',
      summary: 'Learn common signs of phishing without sharing passwords.',
      topic: 'PHISHING'
    }),
    (error) => error.status === 403
  );
  const coachModule = await publishMemberCyberModule(DB, ownerReady, {
    requestId: 'journey-cyc-mod-0000001',
    publicSlug: 'spot-phishing-journey',
    title: 'Spot phishing messages',
    summary: 'Learn common signs of phishing without sharing passwords.',
    topic: 'PHISHING'
  });
  assert.equal(coachModule.status, 'PUBLISHED');
  assert.equal(coachModule.safety_guaranteed, false);
  assert.equal(coachModule.self, true);
  assert.equal('content_hash' in coachModule, false);
  const coachModuleDetail = await getMemberCyberModule(DB, buyer, coachModule.module_id);
  assert.equal(coachModuleDetail.public_slug, 'spot-phishing-journey');
  const listedCoachModules = await listMemberCyberModules(DB, buyer, 'PHISHING');
  assert.equal(listedCoachModules.state, 'ready');
  const replayedCoachModule = await publishMemberCyberModule(DB, ownerReady, {
    requestId: 'journey-cyc-mod-0000001',
    publicSlug: 'spot-phishing-journey',
    title: 'Spot phishing messages',
    summary: 'Learn common signs of phishing without sharing passwords.',
    topic: 'PHISHING'
  });
  assert.equal(replayedCoachModule.idempotent, true);
  await assert.rejects(
    () => publishMemberCyberModule(DB, ownerReady, {
      requestId: 'journey-cyc-mod-0000003',
      publicSlug: 'spot-phishing-journey',
      title: 'Duplicate slug',
      summary: 'Duplicate public slug is refused.',
      topic: 'PHISHING'
    }),
    (error) => error.status === 409
  );
  await assert.rejects(
    () => listMemberCyberModules(DB, buyer, undefined, 'HEBREW_JEWISH'),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => getMemberCyberModule(DB, buyer, 'cyc-mod-missing-module-00002'),
    (error) => error.status === 404
  );
  const vacantCoachGuidance = await listMemberCyberGuidance(DB, buyer);
  assert.equal(vacantCoachGuidance.state, 'empty');
  await assert.rejects(
    () => publishMemberCyberGuidance(DB, buyer, {
      requestId: 'journey-cyc-gde-0000001',
      publicSlug: 'high-risk-journey',
      title: 'High-risk message guidance',
      riskLevel: 'HIGH',
      guidanceBody: 'Do not click links or send money. Report the message to a trusted contact.'
    }),
    (error) => error.status === 403
  );
  const coachGuidance = await publishMemberCyberGuidance(DB, ownerReady, {
    requestId: 'journey-cyc-gde-0000001',
    publicSlug: 'high-risk-journey',
    title: 'High-risk message guidance',
    riskLevel: 'HIGH',
    guidanceBody: 'Do not click links or send money. Report the message to a trusted contact.'
  });
  assert.equal(coachGuidance.status, 'PUBLISHED');
  assert.equal(coachGuidance.automated_account_action, false);
  assert.equal('content_hash' in coachGuidance, false);
  const coachGuidanceDetail = await getMemberCyberGuidance(DB, buyer, coachGuidance.guidance_id);
  assert.equal(coachGuidanceDetail.risk_level, 'HIGH');
  const listedCoachGuidance = await listMemberCyberGuidance(DB, buyer, 'HIGH');
  assert.equal(listedCoachGuidance.state, 'ready');
  const replayedCoachGuidance = await publishMemberCyberGuidance(DB, ownerReady, {
    requestId: 'journey-cyc-gde-0000001',
    publicSlug: 'high-risk-journey',
    title: 'High-risk message guidance',
    riskLevel: 'HIGH',
    guidanceBody: 'Do not click links or send money. Report the message to a trusted contact.'
  });
  assert.equal(replayedCoachGuidance.idempotent, true);
  await assert.rejects(
    () => getMemberCyberGuidance(DB, buyer, 'cyc-gde-missing-guide-000002'),
    (error) => error.status === 404
  );
  const vacantCoachChecks = await listMemberCyberChecks(DB, buyer);
  assert.equal(vacantCoachChecks.state, 'empty');
  const coachCheck = await submitMemberCyberCheck(DB, buyer, {
    requestId: 'journey-cyc-chk-0000001',
    channel: 'CHAT',
    redactedExcerpt: 'Please click here immediately and verify your password or your account will be suspended.'
  });
  assert.equal(coachCheck.status, 'ASSESSED');
  assert.equal(coachCheck.assessed_risk, 'HIGH');
  assert.equal(coachCheck.safety_guaranteed, false);
  assert.equal(coachCheck.live_email, false);
  assert.equal(coachCheck.automated_account_action, false);
  assert.equal(coachCheck.exploit_payload, false);
  assert.equal(coachCheck.self, true);
  assert.equal('requester_subject' in coachCheck, false);
  assert.equal('content_hash' in coachCheck, false);
  const coachCheckDetail = await getMemberCyberCheck(DB, buyer, coachCheck.check_id);
  assert.equal(coachCheckDetail.redacted_excerpt.includes('click here immediately'), true);
  assert.equal('redacted_excerpt' in (await listMemberCyberChecks(DB, buyer)).items[0], false);
  const listedCoachChecks = await listMemberCyberChecks(DB, buyer);
  assert.equal(listedCoachChecks.state, 'ready');
  const replayedCoachCheck = await submitMemberCyberCheck(DB, buyer, {
    requestId: 'journey-cyc-chk-0000001',
    channel: 'CHAT',
    redactedExcerpt: 'Please click here immediately and verify your password or your account will be suspended.'
  });
  assert.equal(replayedCoachCheck.idempotent, true);
  await assert.rejects(
    () => submitMemberCyberCheck(DB, buyer, {
      requestId: 'journey-cyc-chk-0000002',
      channel: 'CHAT',
      redactedExcerpt: 'Hebrew storefront is refused.',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => submitMemberCyberCheck(DB, buyer, {
      requestId: 'journey-cyc-chk-0000003',
      channel: 'CHAT',
      redactedExcerpt: 'Screenshots are refused.',
      photo: 'screenshot.png'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberCyberCheck(DB, buyer, 'cyc-chk-missing-check-0000002'),
    (error) => error.status === 404
  );
  const vacantToolkitResources = await listMemberToolkitResources(DB, buyer);
  assert.equal(vacantToolkitResources.state, 'empty');
  assert.equal(vacantToolkitResources.safety_guaranteed, false);
  assert.equal(vacantToolkitResources.dispatch_promised, false);
  assert.equal(vacantToolkitResources.live_email, false);
  assert.equal(vacantToolkitResources.anonymity_promised, false);
  assert.equal(vacantToolkitResources.law_evasion, false);
  assert.equal(vacantToolkitResources.can_publish, false);
  await assert.rejects(
    () => publishMemberToolkitResource(DB, buyer, {
      requestId: 'journey-pct-res-0000001',
      publicSlug: 'quiet-prayer-journey',
      title: 'Quiet prayer card',
      summary: 'A short Catholic prayer for people who need a discreet reminder.',
      resourceKind: 'PRAYER',
      discreetMode: true
    }),
    (error) => error.status === 403
  );
  const toolkitResource = await publishMemberToolkitResource(DB, ownerReady, {
    requestId: 'journey-pct-res-0000001',
    publicSlug: 'quiet-prayer-journey',
    title: 'Quiet prayer card',
    summary: 'A short Catholic prayer for people who need a discreet reminder.',
    resourceKind: 'PRAYER',
    discreetMode: true
  });
  assert.equal(toolkitResource.status, 'PUBLISHED');
  assert.equal(toolkitResource.safety_guaranteed, false);
  assert.equal(toolkitResource.self, true);
  assert.equal('content_hash' in toolkitResource, false);
  const toolkitResourceDetail = await getMemberToolkitResource(DB, buyer, toolkitResource.resource_id);
  assert.equal(toolkitResourceDetail.public_slug, 'quiet-prayer-journey');
  const listedToolkitResources = await listMemberToolkitResources(DB, buyer, 'PRAYER', true);
  assert.equal(listedToolkitResources.state, 'ready');
  const replayedToolkitResource = await publishMemberToolkitResource(DB, ownerReady, {
    requestId: 'journey-pct-res-0000001',
    publicSlug: 'quiet-prayer-journey',
    title: 'Quiet prayer card',
    summary: 'A short Catholic prayer for people who need a discreet reminder.',
    resourceKind: 'PRAYER',
    discreetMode: true
  });
  assert.equal(replayedToolkitResource.idempotent, true);
  await assert.rejects(
    () => publishMemberToolkitResource(DB, ownerReady, {
      requestId: 'journey-pct-res-0000003',
      publicSlug: 'quiet-prayer-journey',
      title: 'Duplicate slug',
      summary: 'Duplicate public slug is refused.',
      resourceKind: 'PRAYER',
      discreetMode: true
    }),
    (error) => error.status === 409
  );
  await assert.rejects(
    () => listMemberToolkitResources(DB, buyer, undefined, false, 'HEBREW_JEWISH'),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => getMemberToolkitResource(DB, buyer, 'pct-res-missing-resource-0002'),
    (error) => error.status === 404
  );
  const vacantToolkitGuides = await listMemberToolkitGuides(DB, buyer);
  assert.equal(vacantToolkitGuides.state, 'empty');
  await assert.rejects(
    () => publishMemberToolkitGuide(DB, buyer, {
      requestId: 'journey-pct-gde-0000001',
      publicSlug: 'safer-messaging-journey',
      title: 'Safer messaging basics',
      summary: 'Keep communications ordinary and avoid inventing covert methods.',
      guideBody: 'Use ordinary language. Do not invent covert channels. This does not teach law evasion.'
    }),
    (error) => error.status === 403
  );
  const toolkitGuide = await publishMemberToolkitGuide(DB, ownerReady, {
    requestId: 'journey-pct-gde-0000001',
    publicSlug: 'safer-messaging-journey',
    title: 'Safer messaging basics',
    summary: 'Keep communications ordinary and avoid inventing covert methods.',
    guideBody: 'Use ordinary language. Do not invent covert channels. This does not teach law evasion.'
  });
  assert.equal(toolkitGuide.status, 'PUBLISHED');
  assert.equal(toolkitGuide.law_evasion, false);
  assert.equal('content_hash' in toolkitGuide, false);
  const toolkitGuideDetail = await getMemberToolkitGuide(DB, buyer, toolkitGuide.guide_id);
  assert.equal(toolkitGuideDetail.public_slug, 'safer-messaging-journey');
  const listedToolkitGuides = await listMemberToolkitGuides(DB, buyer);
  assert.equal(listedToolkitGuides.state, 'ready');
  const replayedToolkitGuide = await publishMemberToolkitGuide(DB, ownerReady, {
    requestId: 'journey-pct-gde-0000001',
    publicSlug: 'safer-messaging-journey',
    title: 'Safer messaging basics',
    summary: 'Keep communications ordinary and avoid inventing covert methods.',
    guideBody: 'Use ordinary language. Do not invent covert channels. This does not teach law evasion.'
  });
  assert.equal(replayedToolkitGuide.idempotent, true);
  await assert.rejects(
    () => getMemberToolkitGuide(DB, buyer, 'pct-gde-missing-guide-000002'),
    (error) => error.status === 404
  );
  const vacantToolkitRequests = await listMemberToolkitRequests(DB, buyer);
  assert.equal(vacantToolkitRequests.state, 'empty');
  const toolkitRequest = await submitMemberToolkitRequest(DB, buyer, {
    requestId: 'journey-pct-sup-0000001',
    regionCode: 'US-NY',
    needSummary: 'Need a discreet prayer resource for a friend in a high-risk region.',
    preferredContact: 'IN_APP'
  });
  assert.equal(toolkitRequest.status, 'SUBMITTED');
  assert.equal(toolkitRequest.safety_guaranteed, false);
  assert.equal(toolkitRequest.dispatch_promised, false);
  assert.equal(toolkitRequest.live_email, false);
  assert.equal(toolkitRequest.anonymity_promised, false);
  assert.equal(toolkitRequest.self, true);
  assert.equal('requester_subject' in toolkitRequest, false);
  assert.equal('content_hash' in toolkitRequest, false);
  const toolkitRequestDetail = await getMemberToolkitRequest(DB, buyer, toolkitRequest.support_request_id);
  assert.equal(toolkitRequestDetail.need_summary.includes('discreet prayer'), true);
  assert.equal('need_summary' in (await listMemberToolkitRequests(DB, buyer)).items[0], false);
  const listedToolkitRequests = await listMemberToolkitRequests(DB, buyer);
  assert.equal(listedToolkitRequests.state, 'ready');
  const replayedToolkitRequest = await submitMemberToolkitRequest(DB, buyer, {
    requestId: 'journey-pct-sup-0000001',
    regionCode: 'US-NY',
    needSummary: 'Need a discreet prayer resource for a friend in a high-risk region.',
    preferredContact: 'IN_APP'
  });
  assert.equal(replayedToolkitRequest.idempotent, true);
  await assert.rejects(
    () => submitMemberToolkitRequest(DB, buyer, {
      requestId: 'journey-pct-sup-0000002',
      regionCode: 'US-NY',
      needSummary: 'Hebrew storefront is refused.',
      preferredContact: 'IN_APP',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => submitMemberToolkitRequest(DB, buyer, {
      requestId: 'journey-pct-sup-0000003',
      regionCode: 'US-NY',
      needSummary: 'Photos are refused.',
      preferredContact: 'IN_APP',
      photo: 'need-photo.jpg'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => submitMemberToolkitRequest(DB, buyer, {
      requestId: 'journey-pct-sup-0000005',
      anonymous: true,
      regionCode: 'US-NY',
      needSummary: 'Anonymous intake is refused.',
      preferredContact: 'IN_APP'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => submitMemberToolkitRequest(DB, buyer, {
      requestId: 'journey-pct-sup-0000006',
      regionCode: 'US-NY',
      needSummary: 'Live email is refused.',
      preferredContact: 'EMAIL'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberToolkitRequest(DB, buyer, 'pct-sup-missing-support-00002'),
    (error) => error.status === 404
  );
  const vacantVolunteerApplications = await listMemberVolunteerApplications(DB, buyer);
  assert.equal(vacantVolunteerApplications.state, 'empty');
  assert.equal(vacantVolunteerApplications.live_email, false);
  assert.equal(vacantVolunteerApplications.safeguarding_guaranteed, false);
  assert.equal(vacantVolunteerApplications.employment_decision, false);
  const volunteerApplication = await registerMemberVolunteer(DB, buyer, {
    requestId: 'journey-vol-app-0000001',
    parishLabel: 'St. Mark Parish journey',
    roleInterest: 'Hospitality ministry'
  });
  assert.equal(volunteerApplication.status, 'SUBMITTED');
  assert.equal(volunteerApplication.self, true);
  assert.equal('applicant_subject' in volunteerApplication, false);
  assert.equal('content_hash' in volunteerApplication, false);
  const volunteerApplicationDetail = await getMemberVolunteerApplication(DB, buyer, volunteerApplication.application_id);
  assert.equal(volunteerApplicationDetail.role_interest, 'Hospitality ministry');
  assert.equal('role_interest' in (await listMemberVolunteerApplications(DB, buyer)).items[0], false);
  const replayedVolunteerApplication = await registerMemberVolunteer(DB, buyer, {
    requestId: 'journey-vol-app-0000001',
    parishLabel: 'St. Mark Parish journey',
    roleInterest: 'Hospitality ministry'
  });
  assert.equal(replayedVolunteerApplication.idempotent, true);
  await assert.rejects(
    () => registerMemberVolunteer(DB, buyer, {
      requestId: 'journey-vol-app-0000002',
      parishLabel: 'Hebrew storefront is refused.',
      roleInterest: 'Hospitality ministry',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => registerMemberVolunteer(DB, buyer, {
      requestId: 'journey-vol-app-0000003',
      parishLabel: 'Photos are refused.',
      roleInterest: 'Hospitality ministry',
      photo: 'id-photo.jpg'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberVolunteerApplication(DB, buyer, 'vol-app-missing-application-02'),
    (error) => error.status === 404
  );
  const vacantVolunteerModules = await listMemberVolunteerTraining(DB, buyer);
  assert.equal(vacantVolunteerModules.state, 'empty');
  assert.equal(vacantVolunteerModules.can_publish, false);
  await assert.rejects(
    () => publishMemberVolunteerTraining(DB, buyer, {
      requestId: 'journey-vol-trn-0000001',
      publicSlug: 'safe-environment-journey',
      title: 'Safe environment training',
      required: true,
      renewEveryDays: 365
    }),
    (error) => error.status === 403
  );
  const volunteerModule = await publishMemberVolunteerTraining(DB, ownerReady, {
    requestId: 'journey-vol-trn-0000001',
    publicSlug: 'safe-environment-journey',
    title: 'Safe environment training',
    required: true,
    renewEveryDays: 365
  });
  assert.equal(volunteerModule.status, 'PUBLISHED');
  assert.equal(volunteerModule.required, true);
  assert.equal('content_hash' in volunteerModule, false);
  const volunteerModuleDetail = await getMemberVolunteerTraining(DB, buyer, volunteerModule.training_module_id);
  assert.equal(volunteerModuleDetail.public_slug, 'safe-environment-journey');
  const listedVolunteerModules = await listMemberVolunteerTraining(DB, buyer, true);
  assert.equal(listedVolunteerModules.state, 'ready');
  const replayedVolunteerModule = await publishMemberVolunteerTraining(DB, ownerReady, {
    requestId: 'journey-vol-trn-0000001',
    publicSlug: 'safe-environment-journey',
    title: 'Safe environment training',
    required: true,
    renewEveryDays: 365
  });
  assert.equal(replayedVolunteerModule.idempotent, true);
  await assert.rejects(
    () => publishMemberVolunteerTraining(DB, ownerReady, {
      requestId: 'journey-vol-trn-0000003',
      publicSlug: 'safe-environment-journey',
      title: 'Duplicate slug',
      required: true,
      renewEveryDays: 365
    }),
    (error) => error.status === 409
  );
  await assert.rejects(
    () => listMemberVolunteerTraining(DB, buyer, false, 'HEBREW_JEWISH'),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => getMemberVolunteerTraining(DB, buyer, 'vol-trn-missing-training-00002'),
    (error) => error.status === 404
  );
  const vacantVolunteerCompletions = await listMemberVolunteerCompletions(DB, buyer);
  assert.equal(vacantVolunteerCompletions.state, 'empty');
  const volunteerCompletion = await completeMemberVolunteerTraining(DB, buyer, {
    requestId: 'journey-vol-cmp-0000001',
    trainingModuleId: volunteerModule.training_module_id
  });
  assert.equal(volunteerCompletion.status, 'COMPLETE');
  assert.equal(volunteerCompletion.employment_decision, false);
  assert.equal('applicant_subject' in volunteerCompletion, false);
  const volunteerCompletionDetail = await getMemberVolunteerCompletion(DB, buyer, volunteerCompletion.completion_id);
  assert.ok(volunteerCompletionDetail.expires_at > volunteerCompletionDetail.completed_at);
  const listedVolunteerCompletions = await listMemberVolunteerCompletions(DB, buyer);
  assert.equal(listedVolunteerCompletions.state, 'ready');
  const replayedVolunteerCompletion = await completeMemberVolunteerTraining(DB, buyer, {
    requestId: 'journey-vol-cmp-0000001',
    trainingModuleId: volunteerModule.training_module_id
  });
  assert.equal(replayedVolunteerCompletion.idempotent, true);
  await assert.rejects(
    () => getMemberVolunteerCompletion(DB, buyer, 'vol-cmp-missing-complete-00002'),
    (error) => error.status === 404
  );
  const vacantVolunteerNotifications = await listMemberVolunteerNotifications(DB, buyer);
  assert.equal(vacantVolunteerNotifications.state, 'empty');
  const volunteerNotification = await queueMemberVolunteerRenewal(DB, buyer, {
    requestId: 'journey-vol-ntf-0000001',
    trainingModuleId: volunteerModule.training_module_id,
    channel: 'IN_APP'
  });
  assert.equal(volunteerNotification.status, 'QUEUED');
  assert.equal(volunteerNotification.channel, 'IN_APP');
  assert.equal(volunteerNotification.live_email, false);
  assert.equal(volunteerNotification.email_sent, false);
  assert.equal('applicant_subject' in volunteerNotification, false);
  const volunteerNotificationDetail = await getMemberVolunteerNotification(DB, buyer, volunteerNotification.notification_id);
  assert.equal(volunteerNotificationDetail.status, 'QUEUED');
  const listedVolunteerNotifications = await listMemberVolunteerNotifications(DB, buyer);
  assert.equal(listedVolunteerNotifications.state, 'ready');
  const replayedVolunteerNotification = await queueMemberVolunteerRenewal(DB, buyer, {
    requestId: 'journey-vol-ntf-0000001',
    trainingModuleId: volunteerModule.training_module_id,
    channel: 'IN_APP'
  });
  assert.equal(replayedVolunteerNotification.idempotent, true);
  await assert.rejects(
    () => queueMemberVolunteerRenewal(DB, buyer, {
      requestId: 'journey-vol-ntf-0000002',
      trainingModuleId: volunteerModule.training_module_id,
      channel: 'IN_APP',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => queueMemberVolunteerRenewal(DB, buyer, {
      requestId: 'journey-vol-ntf-0000003',
      trainingModuleId: volunteerModule.training_module_id,
      channel: 'IN_APP',
      photo: 'notice.png'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => queueMemberVolunteerRenewal(DB, buyer, {
      requestId: 'journey-vol-ntf-0000005',
      trainingModuleId: volunteerModule.training_module_id,
      channel: 'EMAIL'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberVolunteerNotification(DB, buyer, 'vol-ntf-missing-notify-0000002'),
    (error) => error.status === 404
  );
  const vacantFactClaims = await listMemberFactClaims(DB, buyer);
  assert.equal(vacantFactClaims.state, 'empty');
  assert.equal(vacantFactClaims.public, false);
  assert.equal(vacantFactClaims.ai_authorized, false);
  assert.equal(vacantFactClaims.autonomous_theology, false);
  assert.equal(vacantFactClaims.teaching_authority, false);
  const factClaim = await submitMemberFactClaim(DB, buyer, {
    requestId: 'journey-fac-clm-0000001',
    claimText: 'The Catechism teaches the dignity of the human person.',
    contextNote: 'Private sandbox claim'
  });
  assert.equal(factClaim.status, 'SUBMITTED');
  assert.equal(factClaim.self, true);
  assert.equal(factClaim.public, false);
  assert.equal(factClaim.ai_authorized, false);
  assert.equal('submitter_subject' in factClaim, false);
  assert.equal('content_hash' in factClaim, false);
  const factClaimDetail = await getMemberFactClaim(DB, buyer, factClaim.claim_id);
  assert.equal(factClaimDetail.claim_text, 'The Catechism teaches the dignity of the human person.');
  assert.equal('claim_text' in (await listMemberFactClaims(DB, buyer)).items[0], false);
  const replayedFactClaim = await submitMemberFactClaim(DB, buyer, {
    requestId: 'journey-fac-clm-0000001',
    claimText: 'The Catechism teaches the dignity of the human person.',
    contextNote: 'Private sandbox claim'
  });
  assert.equal(replayedFactClaim.idempotent, true);
  await assert.rejects(
    () => submitMemberFactClaim(DB, buyer, {
      requestId: 'journey-fac-clm-0000002',
      claimText: 'Hebrew storefront is refused.',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => submitMemberFactClaim(DB, buyer, {
      requestId: 'journey-fac-clm-0000003',
      claimText: 'Photos are refused.',
      photo: 'claim.png'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberFactClaim(DB, buyer, 'fac-clm-missing-claim-0000002'),
    (error) => error.status === 404
  );
  const vacantFactSources = await listMemberFactSources(DB, buyer);
  assert.equal(vacantFactSources.state, 'empty');
  assert.equal(vacantFactSources.can_publish, false);
  assert.equal(vacantFactSources.teaching_authority, false);
  await assert.rejects(
    () => publishMemberFactSource(DB, buyer, {
      requestId: 'journey-fac-src-0000001',
      publicSlug: 'catechism-excerpt-journey',
      title: 'Catechism of the Catholic Church',
      editionLabel: 'Second edition',
      locator: 'CCC 1700',
      provenanceSummary: 'Published Catechism excerpt locator'
    }),
    (error) => error.status === 403
  );
  const factSource = await publishMemberFactSource(DB, ownerReady, {
    requestId: 'journey-fac-src-0000001',
    publicSlug: 'catechism-excerpt-journey',
    title: 'Catechism of the Catholic Church',
    editionLabel: 'Second edition',
    locator: 'CCC 1700',
    provenanceSummary: 'Published Catechism excerpt locator'
  });
  assert.equal(factSource.status, 'PUBLISHED');
  assert.equal(factSource.autonomous_theology, false);
  assert.equal('content_hash' in factSource, false);
  const factSourceDetail = await getMemberFactSource(DB, buyer, factSource.authority_source_id);
  assert.equal(factSourceDetail.public_slug, 'catechism-excerpt-journey');
  const listedFactSources = await listMemberFactSources(DB, buyer, 'catechism');
  assert.equal(listedFactSources.state, 'ready');
  assert.equal(listedFactSources.items[0].locator, 'CCC 1700');
  const replayedFactSource = await publishMemberFactSource(DB, ownerReady, {
    requestId: 'journey-fac-src-0000001',
    publicSlug: 'catechism-excerpt-journey',
    title: 'Catechism of the Catholic Church',
    editionLabel: 'Second edition',
    locator: 'CCC 1700',
    provenanceSummary: 'Published Catechism excerpt locator'
  });
  assert.equal(replayedFactSource.idempotent, true);
  await assert.rejects(
    () => publishMemberFactSource(DB, ownerReady, {
      requestId: 'journey-fac-src-0000003',
      publicSlug: 'catechism-excerpt-journey',
      title: 'Duplicate slug',
      editionLabel: 'Second edition',
      locator: 'CCC 1701',
      provenanceSummary: 'Duplicate slug'
    }),
    (error) => error.status === 409
  );
  await assert.rejects(
    () => listMemberFactSources(DB, buyer, 'catechism', 'HEBREW_JEWISH'),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => getMemberFactSource(DB, buyer, 'fac-src-missing-source-000002'),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => listMemberFactReviews(DB, buyer),
    (error) => error.status === 403
  );
  const vacantFactReviews = await listMemberFactReviews(DB, ownerReady);
  assert.equal(vacantFactReviews.state, 'empty');
  await assert.rejects(
    () => recordMemberFactReview(DB, buyer, {
      requestId: 'journey-fac-rev-0000001',
      claimId: factClaim.claim_id,
      evidenceStance: 'SUPPORTING',
      authoritySourceId: factSource.authority_source_id,
      decisionSummary: 'Human-recorded supporting locator. Autonomous theology is off.'
    }),
    (error) => error.status === 403
  );
  const factReview = await recordMemberFactReview(DB, ownerReady, {
    requestId: 'journey-fac-rev-0000001',
    claimId: factClaim.claim_id,
    evidenceStance: 'SUPPORTING',
    authoritySourceId: factSource.authority_source_id,
    decisionSummary: 'Human-recorded supporting locator. Autonomous theology is off.'
  });
  assert.equal(factReview.status, 'RECORDED');
  assert.equal(factReview.evidence_stance, 'SUPPORTING');
  assert.equal(factReview.ai_authorized, false);
  assert.equal(factReview.autonomous_theology, false);
  assert.equal(factReview.teaching_authority, false);
  assert.equal('reviewer_subject' in factReview, false);
  assert.equal('content_hash' in factReview, false);
  const factReviewDetail = await getMemberFactReview(DB, ownerReady, factReview.review_id);
  assert.equal(factReviewDetail.decision_summary, 'Human-recorded supporting locator. Autonomous theology is off.');
  assert.equal('decision_summary' in (await listMemberFactReviews(DB, ownerReady)).items[0], false);
  const listedFactReviews = await listMemberFactReviews(DB, ownerReady);
  assert.equal(listedFactReviews.state, 'ready');
  const replayedFactReview = await recordMemberFactReview(DB, ownerReady, {
    requestId: 'journey-fac-rev-0000001',
    claimId: factClaim.claim_id,
    evidenceStance: 'SUPPORTING',
    authoritySourceId: factSource.authority_source_id,
    decisionSummary: 'Human-recorded supporting locator. Autonomous theology is off.'
  });
  assert.equal(replayedFactReview.idempotent, true);
  await assert.rejects(
    () => recordMemberFactReview(DB, ownerReady, {
      requestId: 'journey-fac-rev-0000002',
      claimId: factClaim.claim_id,
      evidenceStance: 'SUPPORTING',
      authoritySourceId: factSource.authority_source_id,
      decisionSummary: 'Hebrew storefront is refused.',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => recordMemberFactReview(DB, ownerReady, {
      requestId: 'journey-fac-rev-0000003',
      claimId: factClaim.claim_id,
      evidenceStance: 'SUPPORTING',
      authoritySourceId: factSource.authority_source_id,
      decisionSummary: 'Photos are refused.',
      photo: 'review.png'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberFactReview(DB, ownerReady, 'fac-rev-missing-review-0000002'),
    (error) => error.status === 404
  );
  const vacantEthicsProjects = await listMemberEthicsProjects(DB, buyer);
  assert.equal(vacantEthicsProjects.state, 'empty');
  assert.equal(vacantEthicsProjects.autonomous_theology, false);
  assert.equal(vacantEthicsProjects.teaching_authority, false);
  assert.equal(vacantEthicsProjects.personalized_advice, false);
  await assert.rejects(
    () => createMemberEthicsProject(DB, buyer, {
      requestId: 'journey-eth-prj-0000002',
      title: 'Personal medical ethics',
      questionSummary: 'Should I leave my spouse after this diagnosis from my doctor?'
    }),
    (error) => error.status === 400
  );
  const ethicsProject = await createMemberEthicsProject(DB, buyer, {
    requestId: 'journey-eth-prj-0000001',
    title: 'Dignity of work question',
    questionSummary: 'How do Catholic social teachings address dignity of work in general terms?'
  });
  assert.equal(ethicsProject.status, 'OPEN');
  assert.equal(ethicsProject.self, true);
  assert.equal(ethicsProject.personalized_advice, false);
  assert.equal('owner_subject' in ethicsProject, false);
  assert.equal('content_hash' in ethicsProject, false);
  const ethicsProjectDetail = await getMemberEthicsProject(DB, buyer, ethicsProject.project_id);
  assert.equal(ethicsProjectDetail.question_summary, 'How do Catholic social teachings address dignity of work in general terms?');
  assert.equal('question_summary' in (await listMemberEthicsProjects(DB, buyer)).items[0], false);
  const replayedEthicsProject = await createMemberEthicsProject(DB, buyer, {
    requestId: 'journey-eth-prj-0000001',
    title: 'Dignity of work question',
    questionSummary: 'How do Catholic social teachings address dignity of work in general terms?'
  });
  assert.equal(replayedEthicsProject.idempotent, true);
  await assert.rejects(
    () => createMemberEthicsProject(DB, buyer, {
      requestId: 'journey-eth-prj-0000003',
      title: 'Hebrew storefront is refused.',
      questionSummary: 'How do Catholic social teachings address dignity of work in general terms?',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => createMemberEthicsProject(DB, buyer, {
      requestId: 'journey-eth-prj-0000004',
      title: 'Photos are refused.',
      questionSummary: 'How do Catholic social teachings address dignity of work in general terms?',
      photo: 'project.png'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberEthicsProject(DB, buyer, 'eth-prj-missing-project-00002'),
    (error) => error.status === 404
  );
  const vacantEthicsDocuments = await listMemberEthicsDocuments(DB, buyer);
  assert.equal(vacantEthicsDocuments.state, 'empty');
  assert.equal(vacantEthicsDocuments.can_publish, false);
  await assert.rejects(
    () => publishMemberEthicsDocument(DB, buyer, {
      requestId: 'journey-eth-doc-0000001',
      publicSlug: 'laborem-exercens-journey',
      title: 'Laborem Exercens excerpt',
      authorityLevel: 'PAPAL',
      editionLabel: 'Journey edition',
      locator: 'LE journey §1'
    }),
    (error) => error.status === 403
  );
  const ethicsDocument = await publishMemberEthicsDocument(DB, ownerReady, {
    requestId: 'journey-eth-doc-0000001',
    publicSlug: 'laborem-exercens-journey',
    title: 'Laborem Exercens excerpt',
    authorityLevel: 'PAPAL',
    editionLabel: 'Journey edition',
    locator: 'LE journey §1'
  });
  assert.equal(ethicsDocument.status, 'PUBLISHED');
  assert.equal(ethicsDocument.teaching_authority, false);
  assert.equal('content_hash' in ethicsDocument, false);
  const ethicsDocumentB = await publishMemberEthicsDocument(DB, ownerReady, {
    requestId: 'journey-eth-doc-0000002',
    publicSlug: 'centesimus-annus-journey',
    title: 'Centesimus Annus excerpt',
    authorityLevel: 'PAPAL',
    editionLabel: 'Journey edition',
    locator: 'CA journey §1'
  });
  const ethicsDocumentDetail = await getMemberEthicsDocument(DB, buyer, ethicsDocument.document_id);
  assert.equal(ethicsDocumentDetail.public_slug, 'laborem-exercens-journey');
  const listedEthicsDocuments = await listMemberEthicsDocuments(DB, buyer, 'laborem');
  assert.equal(listedEthicsDocuments.state, 'ready');
  assert.equal(listedEthicsDocuments.items.length, 1);
  const replayedEthicsDocument = await publishMemberEthicsDocument(DB, ownerReady, {
    requestId: 'journey-eth-doc-0000001',
    publicSlug: 'laborem-exercens-journey',
    title: 'Laborem Exercens excerpt',
    authorityLevel: 'PAPAL',
    editionLabel: 'Journey edition',
    locator: 'LE journey §1'
  });
  assert.equal(replayedEthicsDocument.idempotent, true);
  await assert.rejects(
    () => publishMemberEthicsDocument(DB, ownerReady, {
      requestId: 'journey-eth-doc-0000003',
      publicSlug: 'laborem-exercens-journey',
      title: 'Duplicate slug',
      authorityLevel: 'PAPAL',
      editionLabel: 'Journey edition',
      locator: 'LE journey §2'
    }),
    (error) => error.status === 409
  );
  await assert.rejects(
    () => listMemberEthicsDocuments(DB, buyer, 'laborem', 'HEBREW_JEWISH'),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => getMemberEthicsDocument(DB, buyer, 'eth-doc-missing-document-00002'),
    (error) => error.status === 404
  );
  const vacantEthicsComparisons = await listMemberEthicsComparisons(DB, buyer);
  assert.equal(vacantEthicsComparisons.state, 'empty');
  const ethicsComparison = await compareMemberEthicsTeachings(DB, buyer, {
    requestId: 'journey-eth-cmp-0000001',
    projectId: ethicsProject.project_id,
    documentIds: [ethicsDocument.document_id, ethicsDocumentB.document_id],
    comparisonSummary: 'Apparent tension remains unresolved pending qualified review.',
    unresolvedConflict: true
  });
  assert.equal(ethicsComparison.status, 'BLOCKED');
  assert.equal(ethicsComparison.unresolved_conflict, true);
  assert.equal(ethicsComparison.publication_allowed, false);
  assert.equal(ethicsComparison.autonomous_theology, false);
  assert.equal('created_by_subject' in ethicsComparison, false);
  assert.equal('content_hash' in ethicsComparison, false);
  const ethicsComparisonDetail = await getMemberEthicsComparison(DB, buyer, ethicsComparison.comparison_id);
  assert.equal(ethicsComparisonDetail.comparison_summary, 'Apparent tension remains unresolved pending qualified review.');
  assert.equal('comparison_summary' in (await listMemberEthicsComparisons(DB, buyer)).items[0], false);
  const listedEthicsComparisons = await listMemberEthicsComparisons(DB, buyer);
  assert.equal(listedEthicsComparisons.state, 'ready');
  const replayedEthicsComparison = await compareMemberEthicsTeachings(DB, buyer, {
    requestId: 'journey-eth-cmp-0000001',
    projectId: ethicsProject.project_id,
    documentIds: [ethicsDocument.document_id, ethicsDocumentB.document_id],
    comparisonSummary: 'Apparent tension remains unresolved pending qualified review.',
    unresolvedConflict: true
  });
  assert.equal(replayedEthicsComparison.idempotent, true);
  const recordedEthicsComparison = await compareMemberEthicsTeachings(DB, buyer, {
    requestId: 'journey-eth-cmp-0000005',
    projectId: ethicsProject.project_id,
    documentIds: [ethicsDocument.document_id, ethicsDocumentB.document_id],
    comparisonSummary: 'Both texts affirm dignity of work without unresolved conflict for this brief.'
  });
  assert.equal(recordedEthicsComparison.status, 'RECORDED');
  assert.equal(recordedEthicsComparison.publication_allowed, true);
  await assert.rejects(
    () => compareMemberEthicsTeachings(DB, buyer, {
      requestId: 'journey-eth-cmp-0000002',
      projectId: ethicsProject.project_id,
      documentIds: [ethicsDocument.document_id, ethicsDocumentB.document_id],
      comparisonSummary: 'Hebrew storefront is refused.',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => compareMemberEthicsTeachings(DB, buyer, {
      requestId: 'journey-eth-cmp-0000003',
      projectId: ethicsProject.project_id,
      documentIds: [ethicsDocument.document_id, ethicsDocumentB.document_id],
      comparisonSummary: 'Photos are refused.',
      photo: 'compare.png'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberEthicsComparison(DB, buyer, 'eth-cmp-missing-compare-00002'),
    (error) => error.status === 404
  );
  const vacantSchedulingOfferings = await listMemberSchedulingOfferings(DB, buyer);
  assert.equal(vacantSchedulingOfferings.state, 'empty');
  assert.equal(vacantSchedulingOfferings.can_publish, false);
  assert.equal(vacantSchedulingOfferings.eligibility_implied, false);
  await assert.rejects(
    () => publishMemberSchedulingOffering(DB, buyer, {
      requestId: 'journey-sac-off-0000001',
      parishId: 'parish-journey-0001',
      publicSlug: 'baptism-prep-journey',
      sacramentType: 'BAPTISM',
      title: 'Parish baptism preparation',
      preparationVersion: 'prep-v1',
      preparationSummary: 'Attend orientation and submit parish packet.',
      capacityPerSlot: 1
    }),
    (error) => error.status === 403
  );
  const schedulingOffering = await publishMemberSchedulingOffering(DB, ownerReady, {
    requestId: 'journey-sac-off-0000001',
    parishId: 'parish-journey-0001',
    publicSlug: 'baptism-prep-journey',
    sacramentType: 'BAPTISM',
    title: 'Parish baptism preparation',
    preparationVersion: 'prep-v1',
    preparationSummary: 'Attend orientation and submit parish packet.',
    capacityPerSlot: 1
  });
  assert.equal(schedulingOffering.status, 'PUBLISHED');
  assert.equal(schedulingOffering.eligibility_implied, false);
  assert.equal('content_hash' in schedulingOffering, false);
  const schedulingOfferingDetail = await getMemberSchedulingOffering(DB, buyer, schedulingOffering.offering_id);
  assert.equal(schedulingOfferingDetail.public_slug, 'baptism-prep-journey');
  const listedSchedulingOfferings = await listMemberSchedulingOfferings(DB, buyer, 'baptism');
  assert.equal(listedSchedulingOfferings.state, 'ready');
  const replayedSchedulingOffering = await publishMemberSchedulingOffering(DB, ownerReady, {
    requestId: 'journey-sac-off-0000001',
    parishId: 'parish-journey-0001',
    publicSlug: 'baptism-prep-journey',
    sacramentType: 'BAPTISM',
    title: 'Parish baptism preparation',
    preparationVersion: 'prep-v1',
    preparationSummary: 'Attend orientation and submit parish packet.',
    capacityPerSlot: 1
  });
  assert.equal(replayedSchedulingOffering.idempotent, true);
  await assert.rejects(
    () => publishMemberSchedulingOffering(DB, ownerReady, {
      requestId: 'journey-sac-off-0000003',
      parishId: 'parish-journey-0001',
      publicSlug: 'baptism-prep-journey',
      sacramentType: 'BAPTISM',
      title: 'Duplicate slug',
      preparationVersion: 'prep-v2',
      preparationSummary: 'Duplicate slug',
      capacityPerSlot: 1
    }),
    (error) => error.status === 409
  );
  await assert.rejects(
    () => listMemberSchedulingOfferings(DB, buyer, 'baptism', 'HEBREW_JEWISH'),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => getMemberSchedulingOffering(DB, buyer, 'sac-off-missing-offering-0002'),
    (error) => error.status === 404
  );
  const vacantSchedulingRequests = await listMemberSchedulingRequests(DB, buyer);
  assert.equal(vacantSchedulingRequests.state, 'empty');
  assert.equal(vacantSchedulingRequests.appointment_implied, false);
  const schedulingRequest = await submitMemberSchedulingRequest(DB, buyer, {
    requestId: 'journey-sac-req-0000001',
    offeringId: schedulingOffering.offering_id,
    candidateGivenName: 'Anna',
    candidateFamilyName: 'Example',
    preferenceWindow: 'Spring weekday mornings',
    authorityBasis: 'PARENT_GUARDIAN'
  });
  assert.equal(schedulingRequest.status, 'SUBMITTED');
  assert.equal(schedulingRequest.self, true);
  assert.equal(schedulingRequest.appointment_implied, false);
  assert.equal('requester_subject' in schedulingRequest, false);
  assert.equal('content_hash' in schedulingRequest, false);
  const schedulingRequestDetail = await getMemberSchedulingRequest(DB, buyer, schedulingRequest.appointment_request_id);
  assert.equal(schedulingRequestDetail.candidate_given_name, 'Anna');
  assert.equal('candidate_given_name' in (await listMemberSchedulingRequests(DB, buyer)).items[0], false);
  const replayedSchedulingRequest = await submitMemberSchedulingRequest(DB, buyer, {
    requestId: 'journey-sac-req-0000001',
    offeringId: schedulingOffering.offering_id,
    candidateGivenName: 'Anna',
    candidateFamilyName: 'Example',
    preferenceWindow: 'Spring weekday mornings',
    authorityBasis: 'PARENT_GUARDIAN'
  });
  assert.equal(replayedSchedulingRequest.idempotent, true);
  await assert.rejects(
    () => submitMemberSchedulingRequest(DB, buyer, {
      requestId: 'journey-sac-req-0000002',
      offeringId: schedulingOffering.offering_id,
      candidateGivenName: 'Anna',
      candidateFamilyName: 'Example',
      preferenceWindow: 'Hebrew storefront is refused.',
      authorityBasis: 'PARENT_GUARDIAN',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => submitMemberSchedulingRequest(DB, buyer, {
      requestId: 'journey-sac-req-0000003',
      offeringId: schedulingOffering.offering_id,
      candidateGivenName: 'Anna',
      candidateFamilyName: 'Example',
      preferenceWindow: 'Photos are refused.',
      authorityBasis: 'PARENT_GUARDIAN',
      photo: 'id-photo.jpg'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberSchedulingRequest(DB, buyer, 'sac-req-missing-request-00002'),
    (error) => error.status === 404
  );
  const listedSchedulingPrep = await listMemberSchedulingPreparation(DB, buyer);
  assert.equal(listedSchedulingPrep.state, 'ready');
  const schedulingPrepItem = listedSchedulingPrep.items[0];
  const schedulingPrepDetail = await getMemberSchedulingPreparation(DB, buyer, schedulingPrepItem.preparation_item_id);
  assert.equal(schedulingPrepDetail.item_code, 'PARISH_PACKET');
  assert.equal(schedulingPrepDetail.evidence_private, true);
  const recordedSchedulingPrep = await recordMemberSchedulingPreparation(DB, buyer, {
    requestId: 'journey-sac-prep-0000001',
    appointmentRequestId: schedulingRequest.appointment_request_id,
    itemCode: 'PARISH_PACKET',
    status: 'SUBMITTED'
  });
  assert.equal(recordedSchedulingPrep.status, 'SUBMITTED');
  assert.equal(recordedSchedulingPrep.eligibility_implied, false);
  const replayedSchedulingPrep = await recordMemberSchedulingPreparation(DB, buyer, {
    requestId: 'journey-sac-prep-0000001',
    appointmentRequestId: schedulingRequest.appointment_request_id,
    itemCode: 'PARISH_PACKET',
    status: 'SUBMITTED'
  });
  assert.equal(replayedSchedulingPrep.idempotent, true);
  await assert.rejects(
    () => recordMemberSchedulingPreparation(DB, buyer, {
      requestId: 'journey-sac-prep-0000002',
      appointmentRequestId: schedulingRequest.appointment_request_id,
      itemCode: 'PARISH_PACKET',
      status: 'REVIEWED'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => getMemberSchedulingPreparation(DB, buyer, 'sac-prep-missing-item-0000002'),
    (error) => error.status === 404
  );
  const vacantSchedulingOffers = await listMemberSchedulingOffers(DB, buyer);
  assert.equal(vacantSchedulingOffers.state, 'empty');
  await assert.rejects(
    () => offerMemberSchedulingSlot(DB, buyer, {
      requestId: 'journey-sac-slot-0000001',
      appointmentRequestId: schedulingRequest.appointment_request_id,
      slotStartAt: Math.floor(Date.now() / 1000) + 86400,
      expiresAt: Math.floor(Date.now() / 1000) + 172800
    }),
    (error) => error.status === 403
  );
  const slotStart = Math.floor(Date.now() / 1000) + 86400;
  const slotExpires = slotStart + 86400;
  const schedulingOffer = await offerMemberSchedulingSlot(DB, ownerReady, {
    requestId: 'journey-sac-slot-0000001',
    appointmentRequestId: schedulingRequest.appointment_request_id,
    slotStartAt: slotStart,
    expiresAt: slotExpires
  });
  assert.equal(schedulingOffer.status, 'OFFERED');
  assert.equal(schedulingOffer.notification_status, 'QUEUED');
  assert.equal(schedulingOffer.live_email, false);
  assert.equal(schedulingOffer.email_sent, false);
  assert.equal('content_hash' in schedulingOffer, false);
  const schedulingOfferDetail = await getMemberSchedulingOffer(DB, buyer, schedulingOffer.offer_id);
  assert.equal(schedulingOfferDetail.status, 'OFFERED');
  const listedSchedulingOffers = await listMemberSchedulingOffers(DB, buyer);
  assert.equal(listedSchedulingOffers.state, 'ready');
  const acceptedSchedulingOffer = await acceptMemberSchedulingOffer(DB, buyer, {
    requestId: 'journey-sac-acc-0000001',
    offerId: schedulingOffer.offer_id
  });
  assert.equal(acceptedSchedulingOffer.status, 'ACCEPTED');
  assert.equal(acceptedSchedulingOffer.request_status, 'CONFIRMED');
  assert.equal(acceptedSchedulingOffer.notification_status, 'SENT_QUEUED');
  assert.equal(acceptedSchedulingOffer.live_email, false);
  await assert.rejects(
    () => offerMemberSchedulingSlot(DB, ownerReady, {
      requestId: 'journey-sac-slot-0000002',
      appointmentRequestId: schedulingRequest.appointment_request_id,
      slotStartAt: slotStart,
      expiresAt: slotExpires,
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => acceptMemberSchedulingOffer(DB, buyer, {
      requestId: 'journey-sac-acc-0000003',
      offerId: schedulingOffer.offer_id,
      photo: 'confirm.png'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberSchedulingOffer(DB, buyer, 'sac-slot-missing-offer-0000002'),
    (error) => error.status === 404
  );
  const vacantTribunalCases = await listMemberTribunalCases(DB, buyer);
  assert.equal(vacantTribunalCases.state, 'empty');
  assert.equal(vacantTribunalCases.can_publish, false);
  assert.equal(vacantTribunalCases.canonical_outcome, false);
  await assert.rejects(
    () => openMemberTribunalCase(DB, buyer, {
      requestId: 'journey-tri-case-00001',
      tribunalId: 'tribunal-journey-0001',
      publicRef: 'CASE-JOURNEY-0001',
      caseType: 'NULLITY',
      disclosureLabel: 'Intake received'
    }),
    (error) => error.status === 403
  );
  const tribunalCase = await openMemberTribunalCase(DB, ownerReady, {
    requestId: 'journey-tri-case-00001',
    tribunalId: 'tribunal-journey-0001',
    publicRef: 'CASE-JOURNEY-0001',
    caseType: 'NULLITY',
    disclosureLabel: 'Intake received'
  });
  assert.equal(tribunalCase.status, 'OPEN');
  assert.equal(tribunalCase.public, false);
  assert.equal('content_hash' in tribunalCase, false);
  await assert.rejects(
    () => getMemberTribunalCase(DB, buyer, tribunalCase.case_id),
    (error) => error.status === 404
  );
  const replayedTribunalCase = await openMemberTribunalCase(DB, ownerReady, {
    requestId: 'journey-tri-case-00001',
    tribunalId: 'tribunal-journey-0001',
    publicRef: 'CASE-JOURNEY-0001',
    caseType: 'NULLITY',
    disclosureLabel: 'Intake received'
  });
  assert.equal(replayedTribunalCase.idempotent, true);
  await assert.rejects(
    () => openMemberTribunalCase(DB, ownerReady, {
      requestId: 'journey-tri-case-00003',
      tribunalId: 'tribunal-journey-0001',
      publicRef: 'CASE-JOURNEY-0001',
      caseType: 'NULLITY',
      disclosureLabel: 'Duplicate reference'
    }),
    (error) => error.status === 409
  );
  const tribunalGrant = await grantMemberTribunalAccess(DB, ownerReady, {
    requestId: 'journey-tri-grn-0000001',
    caseId: tribunalCase.case_id,
    granteeSubject: buyer.subject,
    role: 'PARTY'
  });
  assert.equal(tribunalGrant.status, 'ACTIVE');
  assert.equal('subject' in tribunalGrant, false);
  const tribunalGrantDetail = await getMemberTribunalGrant(DB, buyer, tribunalGrant.grant_id);
  assert.equal(tribunalGrantDetail.role, 'PARTY');
  const replayedTribunalGrant = await grantMemberTribunalAccess(DB, ownerReady, {
    requestId: 'journey-tri-grn-0000001',
    caseId: tribunalCase.case_id,
    granteeSubject: buyer.subject,
    role: 'PARTY'
  });
  assert.equal(replayedTribunalGrant.idempotent, true);
  const listedTribunalGrants = await listMemberTribunalGrants(DB, buyer);
  assert.equal(listedTribunalGrants.state, 'ready');
  const tribunalCaseDetail = await getMemberTribunalCase(DB, buyer, tribunalCase.case_id);
  assert.equal(tribunalCaseDetail.procedural_status, 'INTAKE');
  assert.equal(tribunalCaseDetail.internal_notes_exposed, false);
  const listedTribunalCases = await listMemberTribunalCases(DB, buyer);
  assert.equal(listedTribunalCases.state, 'ready');
  await assert.rejects(
    () => listMemberTribunalCases(DB, buyer, 'HEBREW_JEWISH'),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => getMemberTribunalCase(DB, buyer, 'tri-case-missing-case-000002'),
    (error) => error.status === 404
  );
  const vacantTribunalDocuments = await listMemberTribunalDocuments(DB, buyer);
  assert.equal(vacantTribunalDocuments.state, 'empty');
  const tribunalChecksum = 'b'.repeat(64);
  const tribunalDocument = await submitMemberTribunalDocument(DB, buyer, {
    requestId: 'journey-tri-doc-0000001',
    caseId: tribunalCase.case_id,
    documentType: 'PETITION',
    fileName: 'petition-journey.txt',
    contentChecksum: tribunalChecksum,
    versionLabel: 'v1'
  });
  assert.equal(tribunalDocument.status, 'RECEIVED');
  assert.equal(tribunalDocument.scan_status, 'QUEUED');
  assert.equal(tribunalDocument.receipt_issued, true);
  assert.equal(tribunalDocument.file_uploaded, false);
  assert.equal(tribunalDocument.public, false);
  assert.equal('uploaded_by_subject' in tribunalDocument, false);
  const tribunalDocumentDetail = await getMemberTribunalDocument(DB, buyer, tribunalDocument.document_id);
  assert.equal(tribunalDocumentDetail.file_name, 'petition-journey.txt');
  assert.equal('file_name' in (await listMemberTribunalDocuments(DB, buyer)).items[0], false);
  const replayedTribunalDocument = await submitMemberTribunalDocument(DB, buyer, {
    requestId: 'journey-tri-doc-0000001',
    caseId: tribunalCase.case_id,
    documentType: 'PETITION',
    fileName: 'petition-journey.txt',
    contentChecksum: tribunalChecksum,
    versionLabel: 'v1'
  });
  assert.equal(replayedTribunalDocument.idempotent, true);
  await assert.rejects(
    () => submitMemberTribunalDocument(DB, buyer, {
      requestId: 'journey-tri-doc-0000002',
      caseId: tribunalCase.case_id,
      documentType: 'PETITION',
      fileName: 'petition-journey.txt',
      contentChecksum: tribunalChecksum,
      versionLabel: 'v1',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => submitMemberTribunalDocument(DB, buyer, {
      requestId: 'journey-tri-doc-0000003',
      caseId: tribunalCase.case_id,
      documentType: 'PETITION',
      fileName: 'petition-journey.txt',
      contentChecksum: tribunalChecksum,
      versionLabel: 'v1',
      photo: 'petition.png'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberTribunalDocument(DB, buyer, 'tri-doc-missing-document-0002'),
    (error) => error.status === 404
  );
  const vacantTribunalEvents = await listMemberTribunalEvents(DB, buyer);
  assert.equal(vacantTribunalEvents.state, 'empty');
  await assert.rejects(
    () => recordMemberTribunalEvent(DB, buyer, {
      requestId: 'journey-tri-evt-0000001',
      caseId: tribunalCase.case_id,
      proceduralStatus: 'PENDING',
      disclosureLabel: 'Case pending tribunal review'
    }),
    (error) => error.status === 403
  );
  const tribunalEvent = await recordMemberTribunalEvent(DB, ownerReady, {
    requestId: 'journey-tri-evt-0000001',
    caseId: tribunalCase.case_id,
    proceduralStatus: 'PENDING',
    disclosureLabel: 'Case pending tribunal review'
  });
  assert.equal(tribunalEvent.notification_status, 'QUEUED');
  assert.equal(tribunalEvent.live_email, false);
  assert.equal(tribunalEvent.email_sent, false);
  assert.equal('created_by_subject' in tribunalEvent, false);
  const tribunalEventDetail = await getMemberTribunalEvent(DB, buyer, tribunalEvent.event_id);
  assert.equal(tribunalEventDetail.procedural_status, 'PENDING');
  const listedTribunalEvents = await listMemberTribunalEvents(DB, buyer);
  assert.equal(listedTribunalEvents.state, 'ready');
  const replayedTribunalEvent = await recordMemberTribunalEvent(DB, ownerReady, {
    requestId: 'journey-tri-evt-0000001',
    caseId: tribunalCase.case_id,
    proceduralStatus: 'PENDING',
    disclosureLabel: 'Case pending tribunal review'
  });
  assert.equal(replayedTribunalEvent.idempotent, true);
  await assert.rejects(
    () => recordMemberTribunalEvent(DB, ownerReady, {
      requestId: 'journey-tri-evt-0000002',
      caseId: tribunalCase.case_id,
      proceduralStatus: 'PENDING',
      disclosureLabel: 'Hebrew storefront is refused.',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => recordMemberTribunalEvent(DB, ownerReady, {
      requestId: 'journey-tri-evt-0000003',
      caseId: tribunalCase.case_id,
      proceduralStatus: 'PENDING',
      disclosureLabel: 'Photos are refused.',
      photo: 'notice.png'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberTribunalEvent(DB, buyer, 'tri-evt-missing-event-0000002'),
    (error) => error.status === 404
  );
  const vacantTranslationSources = await listMemberTranslationSources(DB, buyer);
  assert.equal(vacantTranslationSources.state, 'empty');
  assert.equal(vacantTranslationSources.can_publish, false);
  assert.equal(vacantTranslationSources.machine_approved, false);
  assert.equal(vacantTranslationSources.autonomous_theology, false);
  await assert.rejects(
    () => registerMemberTranslationSource(DB, buyer, {
      requestId: 'journey-trn-src-0000001',
      publicSlug: 'demo-encyclical-journey',
      title: 'Journey encyclical',
      sourceLanguage: 'la',
      rightsStatus: 'CLEARED',
      contentChecksum: 'd'.repeat(64)
    }),
    (error) => error.status === 403
  );
  const translationChecksum = 'd'.repeat(64);
  const translationSource = await registerMemberTranslationSource(DB, ownerReady, {
    requestId: 'journey-trn-src-0000001',
    publicSlug: 'demo-encyclical-journey',
    title: 'Journey encyclical',
    sourceLanguage: 'la',
    rightsStatus: 'CLEARED',
    contentChecksum: translationChecksum
  });
  assert.equal(translationSource.status, 'READY');
  assert.equal(translationSource.file_uploaded, false);
  assert.equal(translationSource.live_storage, false);
  assert.equal(translationSource.machine_approved, false);
  assert.equal('content_hash' in translationSource, false);
  assert.equal('owner_subject' in translationSource, false);
  const translationSourceDetail = await getMemberTranslationSource(DB, buyer, translationSource.source_document_id);
  assert.equal(translationSourceDetail.title, 'Journey encyclical');
  const replayedTranslationSource = await registerMemberTranslationSource(DB, ownerReady, {
    requestId: 'journey-trn-src-0000001',
    publicSlug: 'demo-encyclical-journey',
    title: 'Journey encyclical',
    sourceLanguage: 'la',
    rightsStatus: 'CLEARED',
    contentChecksum: translationChecksum
  });
  assert.equal(replayedTranslationSource.idempotent, true);
  await assert.rejects(
    () => registerMemberTranslationSource(DB, ownerReady, {
      requestId: 'journey-trn-src-0000003',
      publicSlug: 'demo-encyclical-journey',
      title: 'Duplicate encyclical',
      sourceLanguage: 'la',
      rightsStatus: 'CLEARED',
      contentChecksum: translationChecksum
    }),
    (error) => error.status === 409
  );
  await assert.rejects(
    () => registerMemberTranslationSource(DB, ownerReady, {
      requestId: 'journey-trn-src-0000004',
      publicSlug: 'demo-encyclical-photo',
      title: 'Photo encyclical',
      sourceLanguage: 'la',
      rightsStatus: 'CLEARED',
      contentChecksum: translationChecksum,
      photo: 'source.png'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => listMemberTranslationSources(DB, buyer, null, 'HEBREW_JEWISH'),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => getMemberTranslationSource(DB, buyer, 'trn-src-missing-source-00002'),
    (error) => error.status === 404
  );
  const vacantTranslationProjects = await listMemberTranslationProjects(DB, buyer);
  assert.equal(vacantTranslationProjects.state, 'empty');
  const translationProject = await openMemberTranslationProject(DB, buyer, {
    requestId: 'journey-trn-prj-0000001',
    sourceDocumentId: translationSource.source_document_id,
    targetLanguage: 'en',
    title: 'Journey translation',
    expectedSourceChecksum: translationChecksum,
    segments: [{sourceText: 'Caritas Christi urget nos.', targetText: 'The love of Christ urges us.'}]
  });
  assert.equal(translationProject.status, 'OPEN');
  assert.equal(translationProject.machine_draft, false);
  assert.equal(translationProject.machine_approved, false);
  assert.equal(translationProject.autonomous_theology, false);
  assert.equal(translationProject.teaching_authority, false);
  assert.equal(translationProject.segments.length, 1);
  assert.equal('owner_subject' in translationProject, false);
  const translationProjectDetail = await getMemberTranslationProject(DB, buyer, translationProject.project_id);
  assert.equal(translationProjectDetail.segments.length, 1);
  const translationSegmentDetail = await getMemberTranslationSegment(
    DB,
    buyer,
    translationProject.segments[0].segment_id
  );
  assert.equal(translationSegmentDetail.source_text, 'Caritas Christi urget nos.');
  const replayedTranslationProject = await openMemberTranslationProject(DB, buyer, {
    requestId: 'journey-trn-prj-0000001',
    sourceDocumentId: translationSource.source_document_id,
    targetLanguage: 'en',
    title: 'Journey translation',
    expectedSourceChecksum: translationChecksum,
    segments: [{sourceText: 'Caritas Christi urget nos.', targetText: 'The love of Christ urges us.'}]
  });
  assert.equal(replayedTranslationProject.idempotent, true);
  const listedTranslationProjects = await listMemberTranslationProjects(DB, buyer);
  assert.equal(listedTranslationProjects.state, 'ready');
  await assert.rejects(
    () => openMemberTranslationProject(DB, buyer, {
      requestId: 'journey-trn-prj-0000002',
      sourceDocumentId: translationSource.source_document_id,
      targetLanguage: 'en',
      title: 'Hebrew storefront is refused.',
      expectedSourceChecksum: translationChecksum,
      segments: [{sourceText: 'Caritas Christi urget nos.'}],
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => getMemberTranslationProject(DB, buyer, 'trn-prj-missing-project-0002'),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => getMemberTranslationSegment(DB, buyer, 'trn-seg-missing-segment-0002'),
    (error) => error.status === 404
  );
  const vacantTranslationTerms = await listMemberTranslationTerms(DB, buyer);
  assert.equal(vacantTranslationTerms.state, 'empty');
  await assert.rejects(
    () => compareMemberTranslationTerm(DB, buyer, {
      requestId: 'journey-trn-trm-0000002',
      sourceTerm: 'caritas',
      targetTerm: 'charity',
      termbaseVersion: 'tb-v1-journey',
      contextNote: 'Buyer cannot approve terminology.',
      riskLevel: 'LOW',
      resolved: true
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => compareMemberTranslationTerm(DB, ownerReady, {
      requestId: 'journey-trn-trm-0000003',
      sourceTerm: 'caritas',
      targetTerm: 'charity',
      termbaseVersion: 'tb-v1-journey',
      contextNote: 'Unresolved high-risk terminology.',
      riskLevel: 'HIGH'
    }),
    (error) => error.status === 409
  );
  const translationTerm = await compareMemberTranslationTerm(DB, ownerReady, {
    requestId: 'journey-trn-trm-0000001',
    sourceTerm: 'caritas',
    targetTerm: 'charity',
    termbaseVersion: 'tb-v1-journey',
    contextNote: 'Approved Catholic term.',
    riskLevel: 'LOW',
    resolved: true
  });
  assert.equal(translationTerm.status, 'APPROVED');
  assert.equal(translationTerm.machine_approved, false);
  assert.equal(translationTerm.autonomous_theology, false);
  const translationTermDetail = await getMemberTranslationTerm(DB, buyer, translationTerm.terminology_entry_id);
  assert.equal(translationTermDetail.source_term, 'caritas');
  const listedTranslationTerms = await listMemberTranslationTerms(DB, buyer);
  assert.equal(listedTranslationTerms.state, 'ready');
  const replayedTranslationTerm = await compareMemberTranslationTerm(DB, ownerReady, {
    requestId: 'journey-trn-trm-0000001',
    sourceTerm: 'caritas',
    targetTerm: 'charity',
    termbaseVersion: 'tb-v1-journey',
    contextNote: 'Approved Catholic term.',
    riskLevel: 'LOW',
    resolved: true
  });
  assert.equal(replayedTranslationTerm.idempotent, true);
  await assert.rejects(
    () => getMemberTranslationTerm(DB, buyer, 'trn-trm-missing-term-00000002'),
    (error) => error.status === 404
  );
  const vacantTranslationIssues = await listMemberTranslationIssues(DB, buyer);
  assert.equal(vacantTranslationIssues.state, 'empty');
  const translationIssue = await flagMemberTranslationIssue(DB, buyer, {
    requestId: 'journey-trn-iss-0000001',
    projectId: translationProject.project_id,
    segmentId: translationProject.segments[0].segment_id,
    issueType: 'THEOLOGICAL_RISK',
    summary: 'The target omits the Christological force of urget.',
    riskLevel: 'HIGH'
  });
  assert.equal(translationIssue.status, 'OPEN');
  assert.equal(translationIssue.project_status, 'BLOCKED');
  assert.equal(translationIssue.machine_approved, false);
  assert.equal(translationIssue.teaching_authority, false);
  const translationIssueDetail = await getMemberTranslationIssue(DB, buyer, translationIssue.issue_id);
  assert.equal(translationIssueDetail.summary, 'The target omits the Christological force of urget.');
  assert.equal('summary' in (await listMemberTranslationIssues(DB, buyer)).items[0], false);
  const replayedTranslationIssue = await flagMemberTranslationIssue(DB, buyer, {
    requestId: 'journey-trn-iss-0000001',
    projectId: translationProject.project_id,
    segmentId: translationProject.segments[0].segment_id,
    issueType: 'THEOLOGICAL_RISK',
    summary: 'The target omits the Christological force of urget.',
    riskLevel: 'HIGH'
  });
  assert.equal(replayedTranslationIssue.idempotent, true);
  await assert.rejects(
    () => resolveMemberTranslationIssue(DB, buyer, {
      requestId: 'journey-trn-res-0000001',
      issueId: translationIssue.issue_id
    }),
    (error) => error.status === 403
  );
  const resolvedTranslationIssue = await resolveMemberTranslationIssue(DB, ownerReady, {
    requestId: 'journey-trn-res-0000001',
    issueId: translationIssue.issue_id
  });
  assert.equal(resolvedTranslationIssue.status, 'RESOLVED');
  assert.equal(resolvedTranslationIssue.machine_approved, false);
  const resolvedTranslationIssueDetail = await getMemberTranslationIssue(DB, buyer, translationIssue.issue_id);
  assert.equal(resolvedTranslationIssueDetail.status, 'RESOLVED');
  await assert.rejects(
    () => flagMemberTranslationIssue(DB, buyer, {
      requestId: 'journey-trn-iss-0000002',
      projectId: translationProject.project_id,
      segmentId: translationProject.segments[0].segment_id,
      issueType: 'THEOLOGICAL_RISK',
      summary: 'Hebrew storefront is refused.',
      riskLevel: 'HIGH',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => flagMemberTranslationIssue(DB, buyer, {
      requestId: 'journey-trn-iss-0000003',
      projectId: translationProject.project_id,
      segmentId: translationProject.segments[0].segment_id,
      issueType: 'THEOLOGICAL_RISK',
      summary: 'Photos are refused.',
      riskLevel: 'HIGH',
      photo: 'issue.png'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberTranslationIssue(DB, buyer, 'trn-iss-missing-issue-0000002'),
    (error) => error.status === 404
  );
  const vacantHealthProjects = await listMemberHealthProjects(DB, buyer);
  assert.equal(vacantHealthProjects.state, 'empty');
  assert.equal(vacantHealthProjects.clinical_advice, false);
  assert.equal(vacantHealthProjects.autonomous_theology, false);
  await assert.rejects(
    () => createMemberHealthProject(DB, buyer, {
      requestId: 'journey-hlth-prj-000002',
      title: 'Clinical ask',
      questionSummary: 'Please diagnose and prescribe dosage for my patient named Jane.'
    }),
    (error) => error.status === 400
  );
  const healthProject = await createMemberHealthProject(DB, buyer, {
    requestId: 'journey-hlth-prj-000001',
    title: 'Journey end-of-life ethics',
    questionSummary: 'What general Catholic ethical principles apply to ordinary versus extraordinary means in healthcare?'
  });
  assert.equal(healthProject.status, 'OPEN');
  assert.equal(healthProject.deidentified, true);
  assert.equal(healthProject.clinical_advice, false);
  assert.equal(healthProject.public, false);
  assert.equal('owner_subject' in healthProject, false);
  assert.equal('content_hash' in healthProject, false);
  const healthProjectDetail = await getMemberHealthProject(DB, buyer, healthProject.project_id);
  assert.equal(healthProjectDetail.question_summary.includes('ordinary versus extraordinary'), true);
  assert.equal('question_summary' in (await listMemberHealthProjects(DB, buyer)).items[0], false);
  const replayedHealthProject = await createMemberHealthProject(DB, buyer, {
    requestId: 'journey-hlth-prj-000001',
    title: 'Journey end-of-life ethics',
    questionSummary: 'What general Catholic ethical principles apply to ordinary versus extraordinary means in healthcare?'
  });
  assert.equal(replayedHealthProject.idempotent, true);
  await assert.rejects(
    () => listMemberHealthProjects(DB, buyer, 'HEBREW_JEWISH'),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => getMemberHealthProject(DB, buyer, 'hlth-prj-missing-project-0002'),
    (error) => error.status === 404
  );
  const vacantHealthDirectives = await listMemberHealthDirectives(DB, buyer);
  assert.equal(vacantHealthDirectives.state, 'empty');
  assert.equal(vacantHealthDirectives.can_publish, false);
  await assert.rejects(
    () => publishMemberHealthDirective(DB, buyer, {
      requestId: 'journey-hlth-dir-000001',
      publicSlug: 'erds-demo-journey',
      title: 'Ethical and Religious Directives journey',
      issuerLabel: 'Journey issuer',
      jurisdictionCode: 'US',
      editionLabel: 'Journey edition',
      effectiveFrom: Math.floor(Date.now() / 1000) - 1000,
      contentChecksum: 'f'.repeat(64)
    }),
    (error) => error.status === 403
  );
  const healthChecksum = 'f'.repeat(64);
  const healthDirective = await publishMemberHealthDirective(DB, ownerReady, {
    requestId: 'journey-hlth-dir-000001',
    publicSlug: 'erds-demo-journey',
    title: 'Ethical and Religious Directives journey',
    issuerLabel: 'Journey issuer',
    jurisdictionCode: 'US',
    editionLabel: 'Journey edition',
    effectiveFrom: Math.floor(Date.now() / 1000) - 1000,
    contentChecksum: healthChecksum
  });
  assert.equal(healthDirective.status, 'PUBLISHED');
  assert.equal(healthDirective.file_uploaded, false);
  assert.equal(healthDirective.teaching_authority, false);
  const healthDirectiveDetail = await getMemberHealthDirective(DB, buyer, healthDirective.directive_id);
  assert.equal(healthDirectiveDetail.issuer_label, 'Journey issuer');
  const replayedHealthDirective = await publishMemberHealthDirective(DB, ownerReady, {
    requestId: 'journey-hlth-dir-000001',
    publicSlug: 'erds-demo-journey',
    title: 'Ethical and Religious Directives journey',
    issuerLabel: 'Journey issuer',
    jurisdictionCode: 'US',
    editionLabel: 'Journey edition',
    effectiveFrom: Math.floor(Date.now() / 1000) - 1000,
    contentChecksum: healthChecksum
  });
  assert.equal(replayedHealthDirective.idempotent, true);
  await assert.rejects(
    () => publishMemberHealthDirective(DB, ownerReady, {
      requestId: 'journey-hlth-dir-000003',
      publicSlug: 'erds-demo-journey',
      title: 'Duplicate directive',
      issuerLabel: 'Journey issuer',
      jurisdictionCode: 'US',
      editionLabel: 'Journey edition',
      effectiveFrom: Math.floor(Date.now() / 1000) - 1000,
      contentChecksum: healthChecksum
    }),
    (error) => error.status === 409
  );
  await assert.rejects(
    () => publishMemberHealthDirective(DB, ownerReady, {
      requestId: 'journey-hlth-dir-000004',
      publicSlug: 'erds-demo-photo',
      title: 'Photo directive',
      issuerLabel: 'Journey issuer',
      jurisdictionCode: 'US',
      editionLabel: 'Journey edition',
      effectiveFrom: Math.floor(Date.now() / 1000) - 1000,
      contentChecksum: healthChecksum,
      photo: 'directive.png'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberHealthDirective(DB, buyer, 'hlth-dir-missing-directive-02'),
    (error) => error.status === 404
  );
  const vacantHealthFindings = await listMemberHealthFindings(DB, buyer);
  assert.equal(vacantHealthFindings.state, 'empty');
  const healthFinding = await recordMemberHealthFinding(DB, buyer, {
    requestId: 'journey-hlth-fnd-000001',
    projectId: healthProject.project_id,
    directiveId: healthDirective.directive_id,
    teachingCitation: 'ERDs journey §1',
    findingSummary: 'Ordinary and extraordinary means distinction requires contextual pastoral reading.',
    uncertaintyNote: 'Jurisdiction and case facts were not assessed.',
    unresolvedReview: true
  });
  assert.equal(healthFinding.status, 'BLOCKED');
  assert.equal(healthFinding.publication_allowed, false);
  assert.equal(healthFinding.diagnosis_or_treatment, false);
  assert.equal(healthFinding.moral_verdict, false);
  assert.equal(healthFinding.autonomous_theology, false);
  const healthFindingDetail = await getMemberHealthFinding(DB, buyer, healthFinding.finding_id);
  assert.equal(healthFindingDetail.finding_summary.includes('Ordinary and extraordinary'), true);
  assert.equal('finding_summary' in (await listMemberHealthFindings(DB, buyer)).items[0], false);
  const replayedHealthFinding = await recordMemberHealthFinding(DB, buyer, {
    requestId: 'journey-hlth-fnd-000001',
    projectId: healthProject.project_id,
    directiveId: healthDirective.directive_id,
    teachingCitation: 'ERDs journey §1',
    findingSummary: 'Ordinary and extraordinary means distinction requires contextual pastoral reading.',
    uncertaintyNote: 'Jurisdiction and case facts were not assessed.',
    unresolvedReview: true
  });
  assert.equal(replayedHealthFinding.idempotent, true);
  const recordedHealthFinding = await recordMemberHealthFinding(DB, buyer, {
    requestId: 'journey-hlth-fnd-000002',
    projectId: healthProject.project_id,
    directiveId: healthDirective.directive_id,
    teachingCitation: 'ERDs journey §2',
    findingSummary: 'Cited directive supports general education without a clinical verdict.',
    uncertaintyNote: 'Not a substitute for local ethics committee review.',
    unresolvedReview: false
  });
  assert.equal(recordedHealthFinding.status, 'RECORDED');
  assert.equal(recordedHealthFinding.publication_allowed, true);
  await assert.rejects(
    () => recordMemberHealthFinding(DB, buyer, {
      requestId: 'journey-hlth-fnd-000003',
      projectId: healthProject.project_id,
      directiveId: healthDirective.directive_id,
      teachingCitation: 'ERDs journey §3',
      findingSummary: 'Hebrew storefront is refused.',
      uncertaintyNote: 'Not a substitute for local ethics committee review.',
      unresolvedReview: false,
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => recordMemberHealthFinding(DB, buyer, {
      requestId: 'journey-hlth-fnd-000004',
      projectId: healthProject.project_id,
      directiveId: healthDirective.directive_id,
      teachingCitation: 'ERDs journey §4',
      findingSummary: 'Photos are refused.',
      uncertaintyNote: 'Not a substitute for local ethics committee review.',
      unresolvedReview: false,
      photo: 'finding.png'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberHealthFinding(DB, buyer, 'hlth-fnd-missing-finding-00002'),
    (error) => error.status === 404
  );
  const vacantOciaTopics = await listMemberOciaTopics(DB, buyer);
  assert.equal(vacantOciaTopics.state, 'empty');
  assert.equal(vacantOciaTopics.account_required, false);
  assert.equal(vacantOciaTopics.faith_inference, false);
  assert.equal(vacantOciaTopics.can_publish, false);
  await assert.rejects(
    () => publishMemberOciaTopic(DB, buyer, {
      requestId: 'journey-ocia-top-000001',
      publicSlug: 'what-is-the-mass-journey',
      title: 'What is the Mass?',
      summary: 'A reviewed introduction to the Mass for seekers.',
      sourcesSummary: 'Catechism excerpts for local testing.',
      accessibilityFormats: 'text, large-text'
    }),
    (error) => error.status === 403
  );
  const ociaTopic = await publishMemberOciaTopic(DB, ownerReady, {
    requestId: 'journey-ocia-top-000001',
    publicSlug: 'what-is-the-mass-journey',
    title: 'What is the Mass?',
    summary: 'A reviewed introduction to the Mass for seekers.',
    sourcesSummary: 'Catechism excerpts for local testing.',
    accessibilityFormats: 'text, large-text'
  });
  assert.equal(ociaTopic.status, 'PUBLISHED');
  assert.equal(ociaTopic.account_required, false);
  assert.equal(ociaTopic.faith_inference, false);
  assert.equal('content_hash' in ociaTopic, false);
  const ociaTopicDetail = await getMemberOciaTopic(DB, buyer, ociaTopic.topic_id);
  assert.equal(ociaTopicDetail.title, 'What is the Mass?');
  const replayedOciaTopic = await publishMemberOciaTopic(DB, ownerReady, {
    requestId: 'journey-ocia-top-000001',
    publicSlug: 'what-is-the-mass-journey',
    title: 'What is the Mass?',
    summary: 'A reviewed introduction to the Mass for seekers.',
    sourcesSummary: 'Catechism excerpts for local testing.',
    accessibilityFormats: 'text, large-text'
  });
  assert.equal(replayedOciaTopic.idempotent, true);
  await assert.rejects(
    () => publishMemberOciaTopic(DB, ownerReady, {
      requestId: 'journey-ocia-top-000003',
      publicSlug: 'what-is-the-mass-journey',
      title: 'Duplicate topic',
      summary: 'A reviewed introduction to the Mass for seekers.',
      sourcesSummary: 'Catechism excerpts for local testing.',
      accessibilityFormats: 'text, large-text'
    }),
    (error) => error.status === 409
  );
  await assert.rejects(
    () => publishMemberOciaTopic(DB, ownerReady, {
      requestId: 'journey-ocia-top-000004',
      publicSlug: 'what-is-the-mass-photo',
      title: 'Photo topic',
      summary: 'A reviewed introduction to the Mass for seekers.',
      sourcesSummary: 'Catechism excerpts for local testing.',
      accessibilityFormats: 'text, large-text',
      photo: 'topic.png'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => listMemberOciaTopics(DB, buyer, null, 'HEBREW_JEWISH'),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => getMemberOciaTopic(DB, buyer, 'ocia-top-missing-topic-000002'),
    (error) => error.status === 404
  );
  const vacantOciaPrograms = await listMemberOciaPrograms(DB, buyer);
  assert.equal(vacantOciaPrograms.state, 'empty');
  assert.equal(vacantOciaPrograms.location_retained, false);
  assert.equal(vacantOciaPrograms.browse_without_location, true);
  await assert.rejects(
    () => publishMemberOciaProgram(DB, buyer, {
      requestId: 'journey-ocia-prg-000001',
      publicSlug: 'demo-parish-ocia-journey',
      parishLabel: 'Journey Parish',
      regionCode: 'NY',
      scheduleSummary: 'Tuesday evenings',
      accessibilitySummary: 'Wheelchair accessible hall',
      contactSummary: 'Coordinator contact on file'
    }),
    (error) => error.status === 403
  );
  const ociaProgram = await publishMemberOciaProgram(DB, ownerReady, {
    requestId: 'journey-ocia-prg-000001',
    publicSlug: 'demo-parish-ocia-journey',
    parishLabel: 'Journey Parish',
    regionCode: 'NY',
    scheduleSummary: 'Tuesday evenings',
    accessibilitySummary: 'Wheelchair accessible hall',
    contactSummary: 'Coordinator contact on file'
  });
  assert.equal(ociaProgram.status, 'PUBLISHED');
  assert.equal(ociaProgram.location_retained, false);
  assert.equal(ociaProgram.distance_available, false);
  const ociaProgramDetail = await getMemberOciaProgram(DB, buyer, ociaProgram.program_id);
  assert.equal(ociaProgramDetail.parish_label, 'Journey Parish');
  const replayedOciaProgram = await publishMemberOciaProgram(DB, ownerReady, {
    requestId: 'journey-ocia-prg-000001',
    publicSlug: 'demo-parish-ocia-journey',
    parishLabel: 'Journey Parish',
    regionCode: 'NY',
    scheduleSummary: 'Tuesday evenings',
    accessibilitySummary: 'Wheelchair accessible hall',
    contactSummary: 'Coordinator contact on file'
  });
  assert.equal(replayedOciaProgram.idempotent, true);
  await assert.rejects(
    () => publishMemberOciaProgram(DB, ownerReady, {
      requestId: 'journey-ocia-prg-000003',
      publicSlug: 'demo-parish-ocia-journey',
      parishLabel: 'Duplicate parish',
      regionCode: 'NY',
      scheduleSummary: 'Tuesday evenings',
      accessibilitySummary: 'Wheelchair accessible hall',
      contactSummary: 'Coordinator contact on file'
    }),
    (error) => error.status === 409
  );
  await assert.rejects(
    () => getMemberOciaProgram(DB, buyer, 'ocia-prg-missing-program-0002'),
    (error) => error.status === 404
  );
  const vacantOciaPlans = await listMemberOciaPlans(DB, buyer);
  assert.equal(vacantOciaPlans.state, 'empty');
  const ociaPlan = await createMemberOciaPlan(DB, buyer, {
    requestId: 'journey-ocia-pln-000001',
    title: 'Journey seeker plan',
    languagePreference: 'en',
    accessibilityNeeds: 'Large text preferred',
    interests: [ociaTopic.topic_id]
  });
  assert.equal(ociaPlan.status, 'ACTIVE');
  assert.equal(ociaPlan.automatic_enrollment, false);
  assert.equal(ociaPlan.cross_parish_sharing, false);
  assert.equal(ociaPlan.interests[0].why, 'Explicitly selected');
  assert.equal('owner_subject' in ociaPlan, false);
  const ociaPlanDetail = await getMemberOciaPlan(DB, buyer, ociaPlan.plan_id);
  assert.equal(ociaPlanDetail.interests.length, 1);
  assert.equal('interests' in (await listMemberOciaPlans(DB, buyer)).items[0], false);
  const replayedOciaPlan = await createMemberOciaPlan(DB, buyer, {
    requestId: 'journey-ocia-pln-000001',
    title: 'Journey seeker plan',
    languagePreference: 'en',
    accessibilityNeeds: 'Large text preferred',
    interests: [ociaTopic.topic_id]
  });
  assert.equal(replayedOciaPlan.idempotent, true);
  await assert.rejects(
    () => getMemberOciaPlan(DB, buyer, 'ocia-pln-missing-plan-0000002'),
    (error) => error.status === 404
  );
  const vacantOciaInquiries = await listMemberOciaInquiries(DB, buyer);
  assert.equal(vacantOciaInquiries.state, 'empty');
  await assert.rejects(
    () => submitMemberOciaInquiry(DB, buyer, {
      requestId: 'journey-ocia-inq-000002',
      programId: ociaProgram.program_id,
      consent: false,
      messageSummary: 'I would like to learn more.'
    }),
    (error) => error.status === 400
  );
  const ociaInquiry = await submitMemberOciaInquiry(DB, buyer, {
    requestId: 'journey-ocia-inq-000001',
    programId: ociaProgram.program_id,
    planId: ociaPlan.plan_id,
    consent: true,
    consentVersion: 'consent-v1',
    messageSummary: 'I would like to learn more about OCIA at this parish.'
  });
  assert.equal(ociaInquiry.status, 'SUBMITTED');
  assert.equal(ociaInquiry.automatic_enrollment, false);
  assert.equal('requester_subject' in ociaInquiry, false);
  const ociaInquiryDetail = await getMemberOciaInquiry(DB, buyer, ociaInquiry.inquiry_id);
  assert.equal(ociaInquiryDetail.message_summary.includes('learn more about OCIA'), true);
  assert.equal('message_summary' in (await listMemberOciaInquiries(DB, buyer)).items[0], false);
  const replayedOciaInquiry = await submitMemberOciaInquiry(DB, buyer, {
    requestId: 'journey-ocia-inq-000001',
    programId: ociaProgram.program_id,
    planId: ociaPlan.plan_id,
    consent: true,
    consentVersion: 'consent-v1',
    messageSummary: 'I would like to learn more about OCIA at this parish.'
  });
  assert.equal(replayedOciaInquiry.idempotent, true);
  const clearedOciaPlan = await clearMemberOciaPlan(DB, buyer, {
    requestId: 'journey-ocia-clr-000001',
    planId: ociaPlan.plan_id
  });
  assert.equal(clearedOciaPlan.status, 'CLEARED');
  assert.deepEqual(clearedOciaPlan.interests, []);
  const replayedClearedOciaPlan = await clearMemberOciaPlan(DB, buyer, {
    requestId: 'journey-ocia-clr-000001',
    planId: ociaPlan.plan_id
  });
  assert.equal(replayedClearedOciaPlan.idempotent, true);
  await assert.rejects(
    () => submitMemberOciaInquiry(DB, buyer, {
      requestId: 'journey-ocia-inq-000003',
      programId: ociaProgram.program_id,
      consent: true,
      messageSummary: 'Hebrew storefront is refused.',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => submitMemberOciaInquiry(DB, buyer, {
      requestId: 'journey-ocia-inq-000004',
      programId: ociaProgram.program_id,
      consent: true,
      messageSummary: 'Photos are refused.',
      photo: 'inquiry.png'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberOciaInquiry(DB, buyer, 'ocia-inq-missing-inquiry-00002'),
    (error) => error.status === 404
  );
  const vacantTriageRequests = await listMemberTriageRequests(DB, buyer);
  assert.equal(vacantTriageRequests.state, 'empty');
  assert.equal(vacantTriageRequests.aid_promised, false);
  assert.equal(vacantTriageRequests.emergency_dispatch, false);
  await assert.rejects(
    () => submitMemberTriageRequest(DB, buyer, {
      requestId: 'journey-triage-req-00002',
      parishId: 'parish-triage-jrny-1',
      needSummary: 'Immediate danger with a weapon in the home.',
      safeContactPreference: 'IN_APP after 5pm'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => submitMemberTriageRequest(DB, buyer, {
      requestId: 'journey-triage-req-00003',
      parishId: 'parish-triage-jrny-1',
      needSummary: 'Need temporary food assistance this week.',
      safeContactPreference: 'IN_APP after 5pm',
      preferred_contact: 'EMAIL'
    }),
    (error) => error.status === 400
  );
  const triageRequest = await submitMemberTriageRequest(DB, buyer, {
    requestId: 'journey-triage-req-00001',
    parishId: 'parish-triage-jrny-1',
    needSummary: 'Need temporary food assistance this week.',
    safeContactPreference: 'IN_APP after 5pm',
    preferred_contact: 'IN_APP',
    riskScreen: 'CLEAR'
  });
  assert.equal(triageRequest.status, 'SUBMITTED');
  assert.equal(triageRequest.aid_promised, false);
  assert.equal('requester_subject' in triageRequest, false);
  const triageRequestDetail = await getMemberTriageRequest(DB, buyer, triageRequest.triage_request_id);
  assert.equal(triageRequestDetail.need_summary.includes('food assistance'), true);
  assert.equal('need_summary' in (await listMemberTriageRequests(DB, buyer)).items[0], false);
  const replayedTriageRequest = await submitMemberTriageRequest(DB, buyer, {
    requestId: 'journey-triage-req-00001',
    parishId: 'parish-triage-jrny-1',
    needSummary: 'Need temporary food assistance this week.',
    safeContactPreference: 'IN_APP after 5pm',
    preferred_contact: 'IN_APP',
    riskScreen: 'CLEAR'
  });
  assert.equal(replayedTriageRequest.idempotent, true);
  await assert.rejects(
    () => getMemberTriageRequest(DB, buyer, 'triage-req-missing-request-0002'),
    (error) => error.status === 404
  );
  const vacantTriageMinistries = await listMemberTriageMinistries(DB, buyer);
  assert.equal(vacantTriageMinistries.state, 'empty');
  await assert.rejects(
    () => publishMemberTriageMinistry(DB, buyer, {
      requestId: 'journey-triage-min-00001',
      publicSlug: 'st-demo-food-pantry-journey',
      parishId: 'parish-triage-jrny-1',
      displayName: 'Journey Food Pantry',
      serviceArea: 'Local parish bounds',
      capacityNote: 'Weekday distribution; capacity limited'
    }),
    (error) => error.status === 403
  );
  const triageMinistry = await publishMemberTriageMinistry(DB, ownerReady, {
    requestId: 'journey-triage-min-00001',
    publicSlug: 'st-demo-food-pantry-journey',
    parishId: 'parish-triage-jrny-1',
    displayName: 'Journey Food Pantry',
    serviceArea: 'Local parish bounds',
    capacityNote: 'Weekday distribution; capacity limited'
  });
  assert.equal(triageMinistry.status, 'PUBLISHED');
  const triageMinistryDetail = await getMemberTriageMinistry(DB, buyer, triageMinistry.ministry_id);
  assert.equal(triageMinistryDetail.display_name, 'Journey Food Pantry');
  const replayedTriageMinistry = await publishMemberTriageMinistry(DB, ownerReady, {
    requestId: 'journey-triage-min-00001',
    publicSlug: 'st-demo-food-pantry-journey',
    parishId: 'parish-triage-jrny-1',
    displayName: 'Journey Food Pantry',
    serviceArea: 'Local parish bounds',
    capacityNote: 'Weekday distribution; capacity limited'
  });
  assert.equal(replayedTriageMinistry.idempotent, true);
  await assert.rejects(
    () => publishMemberTriageMinistry(DB, ownerReady, {
      requestId: 'journey-triage-min-00003',
      publicSlug: 'st-demo-food-pantry-journey',
      parishId: 'parish-triage-jrny-1',
      displayName: 'Duplicate pantry',
      serviceArea: 'Local parish bounds',
      capacityNote: 'Weekday distribution; capacity limited'
    }),
    (error) => error.status === 409
  );
  await assert.rejects(
    () => getMemberTriageMinistry(DB, buyer, 'triage-min-missing-ministry-002'),
    (error) => error.status === 404
  );
  const vacantTriageDecisions = await listMemberTriageDecisions(DB, buyer);
  assert.equal(vacantTriageDecisions.state, 'empty');
  await assert.rejects(
    () => recordMemberTriageDecision(DB, buyer, {
      requestId: 'journey-triage-dec-00001',
      triageRequestId: triageRequest.triage_request_id,
      ministryId: triageMinistry.ministry_id,
      rationale: 'Human match based on food need and parish pantry capacity.',
      autonomous: false
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => recordMemberTriageDecision(DB, ownerReady, {
      requestId: 'journey-triage-dec-00002',
      triageRequestId: triageRequest.triage_request_id,
      ministryId: triageMinistry.ministry_id,
      rationale: 'Auto match',
      autonomous: true
    }),
    (error) => error.status === 400
  );
  const triageDecision = await recordMemberTriageDecision(DB, ownerReady, {
    requestId: 'journey-triage-dec-00001',
    triageRequestId: triageRequest.triage_request_id,
    ministryId: triageMinistry.ministry_id,
    rationale: 'Human match based on food need and parish pantry capacity.',
    autonomous: false
  });
  assert.equal(triageDecision.status, 'RECORDED');
  assert.equal(triageDecision.autonomous, false);
  const triageDecisionDetail = await getMemberTriageDecision(DB, ownerReady, triageDecision.decision_id);
  assert.equal(triageDecisionDetail.rationale.includes('Human match'), true);
  assert.equal('rationale' in (await listMemberTriageDecisions(DB, ownerReady)).items[0], false);
  const replayedTriageDecision = await recordMemberTriageDecision(DB, ownerReady, {
    requestId: 'journey-triage-dec-00001',
    triageRequestId: triageRequest.triage_request_id,
    ministryId: triageMinistry.ministry_id,
    rationale: 'Human match based on food need and parish pantry capacity.',
    autonomous: false
  });
  assert.equal(replayedTriageDecision.idempotent, true);
  await assert.rejects(
    () => getMemberTriageDecision(DB, buyer, 'triage-dec-missing-decision-002'),
    (error) => error.status === 404
  );
  const vacantTriageReferrals = await listMemberTriageReferrals(DB, buyer);
  assert.equal(vacantTriageReferrals.state, 'empty');
  await assert.rejects(
    () => createMemberTriageReferral(DB, buyer, {
      requestId: 'journey-triage-ref-00001',
      triageRequestId: triageRequest.triage_request_id,
      ministryId: triageMinistry.ministry_id,
      consentVersion: 'consent-v1',
      sharedFields: ['need_summary', 'safe_contact_preference', 'parish_id']
    }),
    (error) => error.status === 403
  );
  const triageReferral = await createMemberTriageReferral(DB, ownerReady, {
    requestId: 'journey-triage-ref-00001',
    triageRequestId: triageRequest.triage_request_id,
    ministryId: triageMinistry.ministry_id,
    consentVersion: 'consent-v1',
    sharedFields: ['need_summary', 'safe_contact_preference', 'parish_id']
  });
  assert.equal(triageReferral.status, 'PENDING_CONSENT');
  assert.equal(triageReferral.aid_promised, false);
  const triageReferralDetail = await getMemberTriageReferral(DB, buyer, triageReferral.referral_id);
  assert.equal(triageReferralDetail.shared_fields.need_summary.includes('food assistance'), true);
  assert.equal('shared_fields' in (await listMemberTriageReferrals(DB, buyer)).items[0], false);
  const replayedTriageReferral = await createMemberTriageReferral(DB, ownerReady, {
    requestId: 'journey-triage-ref-00001',
    triageRequestId: triageRequest.triage_request_id,
    ministryId: triageMinistry.ministry_id,
    consentVersion: 'consent-v1',
    sharedFields: ['need_summary', 'safe_contact_preference', 'parish_id']
  });
  assert.equal(replayedTriageReferral.idempotent, true);
  const approvedTriageReferral = await decideMemberTriageReferral(DB, buyer, {
    requestId: 'journey-triage-ok-00001',
    referralId: triageReferral.referral_id,
    decision: 'APPROVED'
  });
  assert.equal(approvedTriageReferral.status, 'APPROVED');
  assert.equal(approvedTriageReferral.request_status, 'REFERRED');
  await assert.rejects(
    () => submitMemberTriageRequest(DB, buyer, {
      requestId: 'journey-triage-req-00004',
      parishId: 'parish-triage-jrny-1',
      needSummary: 'Hebrew storefront is refused.',
      safeContactPreference: 'IN_APP after 5pm',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => submitMemberTriageRequest(DB, buyer, {
      requestId: 'journey-triage-req-00005',
      parishId: 'parish-triage-jrny-1',
      needSummary: 'Photos are refused.',
      safeContactPreference: 'IN_APP after 5pm',
      photo: 'request.png'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberTriageReferral(DB, buyer, 'triage-ref-missing-referral-0002'),
    (error) => error.status === 404
  );
  const vacantAccommodateProfiles = await listMemberAccommodateProfiles(DB, buyer);
  assert.equal(vacantAccommodateProfiles.state, 'empty');
  await assert.rejects(
    () => createMemberAccommodateProfile(DB, buyer, {
      requestId: 'journey-acc-prf-0000002',
      preferencesSummary: 'I was diagnosed with X and need ICD-10 proof waived.',
      consent: true
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => createMemberAccommodateProfile(DB, buyer, {
      requestId: 'journey-acc-prf-0000003',
      preferencesSummary: 'Prefer large-print materials.',
      consent: false
    }),
    (error) => error.status === 400
  );
  const accommodateProfile = await createMemberAccommodateProfile(DB, buyer, {
    requestId: 'journey-acc-prf-0000001',
    preferencesSummary: 'Prefer large-print materials and seating near the aisle.',
    barriersSummary: 'Printed bulletins are hard to read.',
    consent: true,
    consentVersion: 'consent-v1'
  });
  assert.equal(accommodateProfile.status, 'ACTIVE');
  assert.equal(accommodateProfile.diagnosis_captured, false);
  assert.equal(accommodateProfile.private, true);
  const accommodateProfileDetail = await getMemberAccommodateProfile(DB, buyer, accommodateProfile.profile_id);
  assert.equal(accommodateProfileDetail.preferences_summary.includes('large-print'), true);
  assert.equal('preferences_summary' in (await listMemberAccommodateProfiles(DB, buyer)).items[0], false);
  const replayedAccommodateProfile = await createMemberAccommodateProfile(DB, buyer, {
    requestId: 'journey-acc-prf-0000001',
    preferencesSummary: 'Prefer large-print materials and seating near the aisle.',
    barriersSummary: 'Printed bulletins are hard to read.',
    consent: true,
    consentVersion: 'consent-v1'
  });
  assert.equal(replayedAccommodateProfile.idempotent, true);
  await assert.rejects(
    () => getMemberAccommodateProfile(DB, buyer, 'acc-prf-missing-profile-00002'),
    (error) => error.status === 404
  );
  const vacantAccommodateRequests = await listMemberAccommodateRequests(DB, buyer);
  assert.equal(vacantAccommodateRequests.state, 'empty');
  const accommodateRequest = await submitMemberAccommodateRequest(DB, buyer, {
    requestId: 'journey-acc-req-0000001',
    profileId: accommodateProfile.profile_id,
    orgId: 'parish-acc-jrny-1',
    requestSummary: 'Request large-print worship aids for Sunday Mass.'
  });
  assert.equal(accommodateRequest.status, 'SUBMITTED');
  assert.equal(accommodateRequest.ai_decision, false);
  const accommodateRequestDetail = await getMemberAccommodateRequest(DB, buyer, accommodateRequest.accommodation_request_id);
  assert.equal(accommodateRequestDetail.request_summary.includes('large-print'), true);
  assert.equal('request_summary' in (await listMemberAccommodateRequests(DB, buyer)).items[0], false);
  const replayedAccommodateRequest = await submitMemberAccommodateRequest(DB, buyer, {
    requestId: 'journey-acc-req-0000001',
    profileId: accommodateProfile.profile_id,
    orgId: 'parish-acc-jrny-1',
    requestSummary: 'Request large-print worship aids for Sunday Mass.'
  });
  assert.equal(replayedAccommodateRequest.idempotent, true);
  await assert.rejects(
    () => recordMemberAccommodatePlan(DB, buyer, {
      requestId: 'journey-acc-pln-0000002',
      accommodationRequestId: accommodateRequest.accommodation_request_id,
      decision: 'APPROVED',
      reasonSummary: 'Coordinator approved large-print aids.',
      timelineSummary: 'Available next Sunday',
      autonomous: false
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => recordMemberAccommodatePlan(DB, ownerReady, {
      requestId: 'journey-acc-pln-0000003',
      accommodationRequestId: accommodateRequest.accommodation_request_id,
      decision: 'APPROVED',
      reasonSummary: 'Automated approval',
      timelineSummary: 'Immediate',
      autonomous: true
    }),
    (error) => error.status === 400
  );
  const vacantAccommodatePlans = await listMemberAccommodatePlans(DB, buyer);
  assert.equal(vacantAccommodatePlans.state, 'empty');
  const accommodatePlan = await recordMemberAccommodatePlan(DB, ownerReady, {
    requestId: 'journey-acc-pln-0000001',
    accommodationRequestId: accommodateRequest.accommodation_request_id,
    decision: 'APPROVED',
    reasonSummary: 'Coordinator approved large-print aids.',
    timelineSummary: 'Available next Sunday',
    autonomous: false
  });
  assert.equal(accommodatePlan.status, 'RECORDED');
  assert.equal(accommodatePlan.autonomous, false);
  assert.equal(accommodatePlan.appeal_available, true);
  const accommodatePlanDetail = await getMemberAccommodatePlan(DB, buyer, accommodatePlan.plan_id);
  assert.equal(accommodatePlanDetail.reason_summary.includes('Coordinator approved'), true);
  assert.equal('reason_summary' in (await listMemberAccommodatePlans(DB, buyer)).items[0], false);
  const replayedAccommodatePlan = await recordMemberAccommodatePlan(DB, ownerReady, {
    requestId: 'journey-acc-pln-0000001',
    accommodationRequestId: accommodateRequest.accommodation_request_id,
    decision: 'APPROVED',
    reasonSummary: 'Coordinator approved large-print aids.',
    timelineSummary: 'Available next Sunday',
    autonomous: false
  });
  assert.equal(replayedAccommodatePlan.idempotent, true);
  const appealedAccommodate = await appealMemberAccommodateDecision(DB, buyer, {
    requestId: 'journey-acc-apl-0000001',
    accommodationRequestId: accommodateRequest.accommodation_request_id,
    reasonSummary: 'Also need electronic copy for a screen reader.'
  });
  assert.equal(appealedAccommodate.status, 'APPEALED');
  await assert.rejects(
    () => publishMemberAccommodateResource(DB, buyer, {
      requestId: 'journey-acc-res-0000002',
      publicSlug: 'mass-guide-large-print-journey',
      title: 'Mass guide large print',
      topicLabel: 'Liturgy',
      formatLabel: 'large-print',
      accessibilityMetadata: '18pt serif, high contrast',
      versionLabel: 'v1',
      rightsStatus: 'CLEARED'
    }),
    (error) => error.status === 403
  );
  const vacantAccommodateResources = await listMemberAccommodateResources(DB, buyer);
  assert.equal(vacantAccommodateResources.state, 'empty');
  const accommodateResource = await publishMemberAccommodateResource(DB, ownerReady, {
    requestId: 'journey-acc-res-0000001',
    publicSlug: 'mass-guide-large-print-journey',
    title: 'Mass guide large print',
    topicLabel: 'Liturgy',
    formatLabel: 'large-print',
    accessibilityMetadata: '18pt serif, high contrast',
    versionLabel: 'v1',
    rightsStatus: 'CLEARED'
  });
  assert.equal(accommodateResource.status, 'PUBLISHED');
  const accommodateResourceDetail = await getMemberAccommodateResource(DB, buyer, accommodateResource.resource_id);
  assert.equal(accommodateResourceDetail.title.includes('Mass guide'), true);
  const replayedAccommodateResource = await publishMemberAccommodateResource(DB, ownerReady, {
    requestId: 'journey-acc-res-0000001',
    publicSlug: 'mass-guide-large-print-journey',
    title: 'Mass guide large print',
    topicLabel: 'Liturgy',
    formatLabel: 'large-print',
    accessibilityMetadata: '18pt serif, high contrast',
    versionLabel: 'v1',
    rightsStatus: 'CLEARED'
  });
  assert.equal(replayedAccommodateResource.idempotent, true);
  await assert.rejects(
    () => publishMemberAccommodateResource(DB, ownerReady, {
      requestId: 'journey-acc-res-0000004',
      publicSlug: 'mass-guide-large-print-journey',
      title: 'Mass guide large print copy',
      topicLabel: 'Liturgy',
      formatLabel: 'large-print',
      accessibilityMetadata: '18pt serif, high contrast',
      versionLabel: 'v1',
      rightsStatus: 'CLEARED'
    }),
    (error) => error.status === 409
  );
  await assert.rejects(
    () => createMemberAccommodateProfile(DB, buyer, {
      requestId: 'journey-acc-prf-0000004',
      preferencesSummary: 'Hebrew storefront is refused.',
      consent: true,
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => createMemberAccommodateProfile(DB, buyer, {
      requestId: 'journey-acc-prf-0000005',
      preferencesSummary: 'Photos are refused.',
      consent: true,
      photo: 'profile.png'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberAccommodateResource(DB, buyer, 'acc-res-missing-resource-0002'),
    (error) => error.status === 404
  );
  const vacantFinanceFunds = await listMemberFinanceFunds(DB, buyer);
  assert.equal(vacantFinanceFunds.state, 'empty');
  await assert.rejects(
    () => registerMemberFinanceFund(DB, buyer, {
      requestId: 'journey-fin-fnd-0000002',
      orgId: 'parish-fin-jrny-1',
      publicSlug: 'building-fund-journey',
      title: 'Building fund',
      restrictionVersion: 'rest-v1',
      restrictionSummary: 'Capital improvements only.'
    }),
    (error) => error.status === 403
  );
  const financeFund = await registerMemberFinanceFund(DB, ownerReady, {
    requestId: 'journey-fin-fnd-0000001',
    orgId: 'parish-fin-jrny-1',
    publicSlug: 'building-fund-journey',
    title: 'Building fund',
    restrictionVersion: 'rest-v1',
    restrictionSummary: 'Capital improvements only.'
  });
  assert.equal(financeFund.status, 'ACTIVE');
  assert.equal(financeFund.silent_move_allowed, false);
  const financeFundDetail = await getMemberFinanceFund(DB, buyer, financeFund.fund_id);
  assert.equal(financeFundDetail.restriction_summary.includes('Capital'), true);
  assert.equal('restriction_summary' in (await listMemberFinanceFunds(DB, buyer)).items[0], false);
  const replayedFinanceFund = await registerMemberFinanceFund(DB, ownerReady, {
    requestId: 'journey-fin-fnd-0000001',
    orgId: 'parish-fin-jrny-1',
    publicSlug: 'building-fund-journey',
    title: 'Building fund',
    restrictionVersion: 'rest-v1',
    restrictionSummary: 'Capital improvements only.'
  });
  assert.equal(replayedFinanceFund.idempotent, true);
  await assert.rejects(
    () => registerMemberFinanceFund(DB, ownerReady, {
      requestId: 'journey-fin-fnd-0000004',
      orgId: 'parish-fin-jrny-1',
      publicSlug: 'building-fund-journey',
      title: 'Building fund copy',
      restrictionVersion: 'rest-v1',
      restrictionSummary: 'Capital improvements only.'
    }),
    (error) => error.status === 409
  );
  const vacantFinanceBatches = await listMemberFinanceBatches(DB, buyer);
  assert.equal(vacantFinanceBatches.state, 'empty');
  const journeyChecksum = 'b'.repeat(64);
  await assert.rejects(
    () => importMemberFinanceBatch(DB, buyer, {
      requestId: 'journey-fin-bat-0000002',
      orgId: 'parish-fin-jrny-1',
      periodLabel: '2026-Q1',
      sourceChecksum: journeyChecksum,
      transactions: [{direction: 'INFLOW', amountCents: 5000, memo: 'Designated gift', fundId: financeFund.fund_id}]
    }),
    (error) => error.status === 403
  );
  const financeBatch = await importMemberFinanceBatch(DB, ownerReady, {
    requestId: 'journey-fin-bat-0000001',
    orgId: 'parish-fin-jrny-1',
    periodLabel: '2026-Q1',
    sourceChecksum: journeyChecksum,
    transactions: [
      {direction: 'INFLOW', amountCents: 5000, memo: 'Designated gift', fundId: financeFund.fund_id},
      {direction: 'OUTFLOW', amountCents: 2000, memo: 'Approved capital invoice', fundId: financeFund.fund_id}
    ]
  });
  assert.equal(financeBatch.status, 'IMPORTED');
  assert.equal(financeBatch.money_moved, false);
  const financeBatchDetail = await getMemberFinanceBatch(DB, buyer, financeBatch.batch_id);
  assert.equal(financeBatchDetail.source_checksum, journeyChecksum);
  assert.equal('source_checksum' in (await listMemberFinanceBatches(DB, buyer)).items[0], false);
  const replayedFinanceBatch = await importMemberFinanceBatch(DB, ownerReady, {
    requestId: 'journey-fin-bat-0000001',
    orgId: 'parish-fin-jrny-1',
    periodLabel: '2026-Q1',
    sourceChecksum: journeyChecksum,
    transactions: [
      {direction: 'INFLOW', amountCents: 5000, memo: 'Designated gift', fundId: financeFund.fund_id},
      {direction: 'OUTFLOW', amountCents: 2000, memo: 'Approved capital invoice', fundId: financeFund.fund_id}
    ]
  });
  assert.equal(replayedFinanceBatch.idempotent, true);
  const vacantFinanceReports = await listMemberFinanceReports(DB, buyer);
  assert.equal(vacantFinanceReports.state, 'empty');
  await assert.rejects(
    () => createMemberFinanceReport(DB, buyer, {
      requestId: 'journey-fin-rpt-0000002',
      batchId: financeBatch.batch_id,
      expectedInflowCents: 5000,
      expectedOutflowCents: 2000
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => createMemberFinanceReport(DB, ownerReady, {
      requestId: 'journey-fin-rpt-0000003',
      batchId: financeBatch.batch_id,
      expectedInflowCents: 5000,
      expectedOutflowCents: 2000,
      autonomous: true
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => createMemberFinanceReport(DB, ownerReady, {
      requestId: 'journey-fin-rpt-0000004',
      batchId: financeBatch.batch_id,
      expectedInflowCents: 4000,
      expectedOutflowCents: 2000
    }),
    (error) => error.status === 409
  );
  const financeReport = await createMemberFinanceReport(DB, ownerReady, {
    requestId: 'journey-fin-rpt-0000001',
    batchId: financeBatch.batch_id,
    expectedInflowCents: 5000,
    expectedOutflowCents: 2000
  });
  assert.equal(financeReport.review_status, 'APPROVED');
  assert.equal(financeReport.money_moved, false);
  const financeReportDetail = await getMemberFinanceReport(DB, buyer, financeReport.report_id);
  assert.equal(financeReportDetail.total_inflow_cents, 5000);
  assert.equal('total_inflow_cents' in (await listMemberFinanceReports(DB, buyer)).items[0], false);
  const replayedFinanceReport = await createMemberFinanceReport(DB, ownerReady, {
    requestId: 'journey-fin-rpt-0000001',
    batchId: financeBatch.batch_id,
    expectedInflowCents: 5000,
    expectedOutflowCents: 2000
  });
  assert.equal(replayedFinanceReport.idempotent, true);
  const vacantFinanceAnomalies = await listMemberFinanceAnomalies(DB, buyer);
  assert.equal(vacantFinanceAnomalies.state, 'empty');
  await assert.rejects(
    () => flagMemberFinanceAnomaly(DB, buyer, {
      requestId: 'journey-fin-anm-0000002',
      transactionId: financeBatch.transactions[1].transaction_id,
      ruleVersion: 'rule-v1',
      rationale: 'Outflow near threshold for capital review.'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => flagMemberFinanceAnomaly(DB, ownerReady, {
      requestId: 'journey-fin-anm-0000003',
      transactionId: financeBatch.transactions[1].transaction_id,
      ruleVersion: 'rule-v1',
      rationale: 'Automated accusation',
      autonomous: true
    }),
    (error) => error.status === 400
  );
  const financeAnomaly = await flagMemberFinanceAnomaly(DB, ownerReady, {
    requestId: 'journey-fin-anm-0000001',
    transactionId: financeBatch.transactions[1].transaction_id,
    ruleVersion: 'rule-v1',
    rationale: 'Outflow near threshold for capital review.'
  });
  assert.equal(financeAnomaly.status, 'OPEN');
  assert.equal(financeAnomaly.conclusive, false);
  assert.equal(financeAnomaly.automated_accusation, false);
  const financeAnomalyDetail = await getMemberFinanceAnomaly(DB, buyer, financeAnomaly.anomaly_id);
  assert.equal(financeAnomalyDetail.rationale.includes('capital review'), true);
  assert.equal('rationale' in (await listMemberFinanceAnomalies(DB, buyer)).items[0], false);
  const replayedFinanceAnomaly = await flagMemberFinanceAnomaly(DB, ownerReady, {
    requestId: 'journey-fin-anm-0000001',
    transactionId: financeBatch.transactions[1].transaction_id,
    ruleVersion: 'rule-v1',
    rationale: 'Outflow near threshold for capital review.'
  });
  assert.equal(replayedFinanceAnomaly.idempotent, true);
  await assert.rejects(
    () => resolveMemberFinanceAnomaly(DB, buyer, {
      requestId: 'journey-fin-res-0000002',
      anomalyId: financeAnomaly.anomaly_id,
      decision: 'EXPLAINED',
      explanation: 'Invoice matched approved capital package.'
    }),
    (error) => error.status === 403
  );
  const resolvedFinanceAnomaly = await resolveMemberFinanceAnomaly(DB, ownerReady, {
    requestId: 'journey-fin-res-0000001',
    anomalyId: financeAnomaly.anomaly_id,
    decision: 'EXPLAINED',
    explanation: 'Invoice matched approved capital package.'
  });
  assert.equal(resolvedFinanceAnomaly.status, 'EXPLAINED');
  assert.equal(resolvedFinanceAnomaly.automated_action, false);
  await assert.rejects(
    () => registerMemberFinanceFund(DB, ownerReady, {
      requestId: 'journey-fin-fnd-0000005',
      orgId: 'parish-fin-jrny-1',
      publicSlug: 'hebrew-refused-fund',
      title: 'Hebrew storefront is refused.',
      restrictionVersion: 'rest-v1',
      restrictionSummary: 'Capital improvements only.',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => registerMemberFinanceFund(DB, ownerReady, {
      requestId: 'journey-fin-fnd-0000006',
      orgId: 'parish-fin-jrny-1',
      publicSlug: 'photo-refused-fund',
      title: 'Photos are refused.',
      restrictionVersion: 'rest-v1',
      restrictionSummary: 'Capital improvements only.',
      photo: 'fund.png'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberFinanceFund(DB, buyer, 'fin-fnd-missing-fund-0000002'),
    (error) => error.status === 404
  );
  const vacantEcumenicalProjects = await listMemberEcumenicalProjects(DB, buyer);
  assert.equal(vacantEcumenicalProjects.state, 'empty');
  await assert.rejects(
    () => openMemberEcumenicalProject(DB, buyer, {
      requestId: 'journey-ecu-prj-0000002',
      title: 'Ranked comparison',
      topicSummary: 'Prove which tradition is superior.',
      traditions: ['Catholic', 'Orthodox']
    }),
    (error) => error.status === 400
  );
  const ecumenicalProject = await openMemberEcumenicalProject(DB, buyer, {
    requestId: 'journey-ecu-prj-0000001',
    title: 'Baptism comparison',
    topicSummary: 'Compare baptismal teaching across selected traditions without ranking.',
    traditions: ['Catholic', 'Orthodox', 'Lutheran']
  });
  assert.equal(ecumenicalProject.status, 'OPEN');
  assert.equal(ecumenicalProject.ranking_or_merge, false);
  assert.equal(ecumenicalProject.traditions.length, 3);
  const ecumenicalProjectDetail = await getMemberEcumenicalProject(DB, buyer, ecumenicalProject.project_id);
  assert.equal(ecumenicalProjectDetail.topic_summary.includes('without ranking'), true);
  assert.equal('topic_summary' in (await listMemberEcumenicalProjects(DB, buyer)).items[0], false);
  const replayedEcumenicalProject = await openMemberEcumenicalProject(DB, buyer, {
    requestId: 'journey-ecu-prj-0000001',
    title: 'Baptism comparison',
    topicSummary: 'Compare baptismal teaching across selected traditions without ranking.',
    traditions: ['Catholic', 'Orthodox', 'Lutheran']
  });
  assert.equal(replayedEcumenicalProject.idempotent, true);
  await assert.rejects(
    () => getMemberEcumenicalProject(DB, buyer, 'ecu-prj-missing-project-00002'),
    (error) => error.status === 404
  );
  const vacantEcumenicalSources = await listMemberEcumenicalSources(DB, buyer);
  assert.equal(vacantEcumenicalSources.state, 'empty');
  await assert.rejects(
    () => publishMemberEcumenicalSource(DB, buyer, {
      requestId: 'journey-ecu-src-0000002',
      publicSlug: 'ccc-baptism-demo-journey',
      traditionLabel: 'Catholic',
      title: 'Catechism baptism excerpt',
      issuerLabel: 'Holy See',
      editionLabel: 'Demo edition',
      locator: 'CCC demo 1213',
      verified: true
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => publishMemberEcumenicalSource(DB, ownerReady, {
      requestId: 'journey-ecu-src-0000003',
      publicSlug: 'unverified-source-jrny',
      traditionLabel: 'Catholic',
      title: 'Unverified note',
      issuerLabel: 'Unknown',
      editionLabel: 'n/a',
      locator: 'n/a',
      verified: false
    }),
    (error) => error.status === 400
  );
  const ecumenicalSource = await publishMemberEcumenicalSource(DB, ownerReady, {
    requestId: 'journey-ecu-src-0000001',
    publicSlug: 'ccc-baptism-demo-journey',
    traditionLabel: 'Catholic',
    title: 'Catechism baptism excerpt',
    issuerLabel: 'Holy See',
    editionLabel: 'Demo edition',
    locator: 'CCC demo 1213',
    verified: true
  });
  assert.equal(ecumenicalSource.status, 'PUBLISHED');
  assert.equal(ecumenicalSource.verified, true);
  const ecumenicalSourceDetail = await getMemberEcumenicalSource(DB, buyer, ecumenicalSource.source_id);
  assert.equal(ecumenicalSourceDetail.title.includes('Catechism'), true);
  const replayedEcumenicalSource = await publishMemberEcumenicalSource(DB, ownerReady, {
    requestId: 'journey-ecu-src-0000001',
    publicSlug: 'ccc-baptism-demo-journey',
    traditionLabel: 'Catholic',
    title: 'Catechism baptism excerpt',
    issuerLabel: 'Holy See',
    editionLabel: 'Demo edition',
    locator: 'CCC demo 1213',
    verified: true
  });
  assert.equal(replayedEcumenicalSource.idempotent, true);
  await assert.rejects(
    () => publishMemberEcumenicalSource(DB, ownerReady, {
      requestId: 'journey-ecu-src-0000004',
      publicSlug: 'ccc-baptism-demo-journey',
      traditionLabel: 'Catholic',
      title: 'Catechism baptism excerpt copy',
      issuerLabel: 'Holy See',
      editionLabel: 'Demo edition',
      locator: 'CCC demo 1213',
      verified: true
    }),
    (error) => error.status === 409
  );
  const vacantEcumenicalReviews = await listMemberEcumenicalReviews(DB, buyer);
  assert.equal(vacantEcumenicalReviews.state, 'empty');
  await assert.rejects(
    () => recordMemberEcumenicalReview(DB, buyer, {
      requestId: 'journey-ecu-rev-0000002',
      projectId: ecumenicalProject.project_id,
      traditionScope: 'Orthodox',
      decision: 'OBJECT',
      rationale: 'Prove which tradition is superior.',
      autonomous: true
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => recordMemberEcumenicalReview(DB, buyer, {
      requestId: 'journey-ecu-rev-0000003',
      projectId: ecumenicalProject.project_id,
      traditionScope: 'Orthodox',
      decision: 'OBJECT',
      rationale: 'This tradition is superior.'
    }),
    (error) => error.status === 400
  );
  const ecumenicalReview = await recordMemberEcumenicalReview(DB, buyer, {
    requestId: 'journey-ecu-rev-0000001',
    projectId: ecumenicalProject.project_id,
    traditionScope: 'Orthodox',
    decision: 'OBJECT',
    rationale: 'Material difference on chrismation timing remains unresolved for publication.'
  });
  assert.equal(ecumenicalReview.project_status, 'BLOCKED');
  assert.equal(ecumenicalReview.publication_allowed, false);
  const ecumenicalReviewDetail = await getMemberEcumenicalReview(DB, buyer, ecumenicalReview.review_id);
  assert.equal(ecumenicalReviewDetail.rationale.includes('unresolved'), true);
  assert.equal('rationale' in (await listMemberEcumenicalReviews(DB, buyer)).items[0], false);
  const replayedEcumenicalReview = await recordMemberEcumenicalReview(DB, buyer, {
    requestId: 'journey-ecu-rev-0000001',
    projectId: ecumenicalProject.project_id,
    traditionScope: 'Orthodox',
    decision: 'OBJECT',
    rationale: 'Material difference on chrismation timing remains unresolved for publication.'
  });
  assert.equal(replayedEcumenicalReview.idempotent, true);
  await assert.rejects(
    () => openMemberEcumenicalProject(DB, buyer, {
      requestId: 'journey-ecu-prj-0000004',
      title: 'Hebrew storefront is refused.',
      topicSummary: 'Compare baptismal teaching across selected traditions without ranking.',
      traditions: ['Catholic', 'Orthodox'],
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => openMemberEcumenicalProject(DB, buyer, {
      requestId: 'journey-ecu-prj-0000005',
      title: 'Photos are refused.',
      topicSummary: 'Compare baptismal teaching across selected traditions without ranking.',
      traditions: ['Catholic', 'Orthodox'],
      photo: 'project.png'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberEcumenicalReview(DB, buyer, 'ecu-rev-missing-review-000002'),
    (error) => error.status === 404
  );
  const vacantLiteracyCourses = await listMemberLiteracyCourses(DB, buyer);
  assert.equal(vacantLiteracyCourses.state, 'empty');
  await assert.rejects(
    () => publishMemberLiteracyCourse(DB, buyer, {
      requestId: 'journey-ail-crs-0000002',
      publicSlug: 'ai-basics-journey',
      title: 'Catholic AI basics',
      objectivesSummary: 'Learn prompting, source checking, and privacy with synthetic practice only.',
      sourcesSummary: 'Reviewed Catholic educational guidance and privacy notes.'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => publishMemberLiteracyCourse(DB, ownerReady, {
      requestId: 'journey-ail-crs-0000003',
      publicSlug: 'secret-course-jrny',
      title: 'Secret drill',
      objectivesSummary: 'Learn prompting, source checking, and privacy with synthetic practice only.',
      sourcesSummary: 'Reviewed Catholic educational guidance and privacy notes.',
      autonomous: true
    }),
    (error) => error.status === 400
  );
  const literacyCourse = await publishMemberLiteracyCourse(DB, ownerReady, {
    requestId: 'journey-ail-crs-0000001',
    publicSlug: 'ai-basics-journey',
    title: 'Catholic AI basics',
    objectivesSummary: 'Learn prompting, source checking, and privacy with synthetic practice only.',
    sourcesSummary: 'Reviewed Catholic educational guidance and privacy notes.'
  });
  assert.equal(literacyCourse.status, 'PUBLISHED');
  assert.equal(literacyCourse.autonomous_theology, false);
  const literacyCourseDetail = await getMemberLiteracyCourse(DB, buyer, literacyCourse.course_id);
  assert.equal(literacyCourseDetail.objectives_summary.includes('synthetic'), true);
  assert.equal('objectives_summary' in (await listMemberLiteracyCourses(DB, buyer)).items[0], false);
  const replayedLiteracyCourse = await publishMemberLiteracyCourse(DB, ownerReady, {
    requestId: 'journey-ail-crs-0000001',
    publicSlug: 'ai-basics-journey',
    title: 'Catholic AI basics',
    objectivesSummary: 'Learn prompting, source checking, and privacy with synthetic practice only.',
    sourcesSummary: 'Reviewed Catholic educational guidance and privacy notes.'
  });
  assert.equal(replayedLiteracyCourse.idempotent, true);
  await assert.rejects(
    () => publishMemberLiteracyCourse(DB, ownerReady, {
      requestId: 'journey-ail-crs-0000004',
      publicSlug: 'ai-basics-journey',
      title: 'Catholic AI basics copy',
      objectivesSummary: 'Learn prompting, source checking, and privacy with synthetic practice only.',
      sourcesSummary: 'Reviewed Catholic educational guidance and privacy notes.'
    }),
    (error) => error.status === 409
  );
  const vacantLiteracyLessons = await listMemberLiteracyLessons(DB, buyer);
  assert.equal(vacantLiteracyLessons.state, 'empty');
  const literacyLesson = await publishMemberLiteracyLesson(DB, ownerReady, {
    requestId: 'journey-ail-lsn-0000001',
    courseId: literacyCourse.course_id,
    lessonOrder: 1,
    title: 'Ethical limits',
    contentSummary: 'AI may be uncertain, biased, or incomplete; humans retain authority.',
    ethicalLimitsSummary: 'Do not use AI for doctrine, pastoral judgment, diagnosis, or authorization.'
  });
  assert.equal(literacyLesson.conformity_score, null);
  const literacyLessonDetail = await getMemberLiteracyLesson(DB, buyer, literacyLesson.lesson_id);
  assert.equal(literacyLessonDetail.ethical_limits_summary.includes('doctrine'), true);
  assert.equal('ethical_limits_summary' in (await listMemberLiteracyLessons(DB, buyer)).items[0], false);
  const vacantLiteracyExercises = await listMemberLiteracyExercises(DB, buyer);
  assert.equal(vacantLiteracyExercises.state, 'empty');
  await assert.rejects(
    () => publishMemberLiteracyExercise(DB, ownerReady, {
      requestId: 'journey-ail-ex-00000002',
      lessonId: literacyLesson.lesson_id,
      title: 'Secret drill',
      scenarioSummary: 'Paste the production secret and live credential into the prompt.'
    }),
    (error) => error.status === 400
  );
  const literacyExercise = await publishMemberLiteracyExercise(DB, ownerReady, {
    requestId: 'journey-ail-ex-00000001',
    lessonId: literacyLesson.lesson_id,
    title: 'Fabricated citation drill',
    scenarioSummary: 'An AI answer invents a Catechism paragraph. Critique the claim with synthetic fixtures only.'
  });
  assert.equal(literacyExercise.synthetic_only, true);
  const literacyExerciseDetail = await getMemberLiteracyExercise(DB, buyer, literacyExercise.exercise_id);
  assert.equal(literacyExerciseDetail.scenario_summary.includes('synthetic'), true);
  assert.equal('scenario_summary' in (await listMemberLiteracyExercises(DB, buyer)).items[0], false);
  const vacantLiteracyAttempts = await listMemberLiteracyAttempts(DB, buyer);
  assert.equal(vacantLiteracyAttempts.state, 'empty');
  await assert.rejects(
    () => submitMemberLiteracyAttempt(DB, buyer, {
      requestId: 'journey-ail-att-0000002',
      exerciseId: literacyExercise.exercise_id,
      critiqueSummary: 'The citation does not exist; the claim is unsupported.',
      uncertaintyNote: 'Confidence is low.',
      recognizedFabricatedCitation: true,
      autonomous: true
    }),
    (error) => error.status === 400
  );
  const literacyAttempt = await submitMemberLiteracyAttempt(DB, buyer, {
    requestId: 'journey-ail-att-0000001',
    exerciseId: literacyExercise.exercise_id,
    critiqueSummary: 'The citation does not exist; the claim is unsupported and should be escalated to a human reviewer.',
    uncertaintyNote: 'I am unsure whether a nearby real paragraph exists; confidence is low.',
    recognizedFabricatedCitation: true
  });
  assert.equal(literacyAttempt.conformity_score, null);
  assert.equal(literacyAttempt.recognized_fabricated_citation, true);
  const literacyAttemptDetail = await getMemberLiteracyAttempt(DB, buyer, literacyAttempt.attempt_id);
  assert.equal(literacyAttemptDetail.critique_summary.includes('unsupported'), true);
  assert.equal('critique_summary' in (await listMemberLiteracyAttempts(DB, buyer)).items[0], false);
  const replayedLiteracyAttempt = await submitMemberLiteracyAttempt(DB, buyer, {
    requestId: 'journey-ail-att-0000001',
    exerciseId: literacyExercise.exercise_id,
    critiqueSummary: 'The citation does not exist; the claim is unsupported and should be escalated to a human reviewer.',
    uncertaintyNote: 'I am unsure whether a nearby real paragraph exists; confidence is low.',
    recognizedFabricatedCitation: true
  });
  assert.equal(replayedLiteracyAttempt.idempotent, true);
  await assert.rejects(
    () => publishMemberLiteracyCourse(DB, ownerReady, {
      requestId: 'journey-ail-crs-0000005',
      publicSlug: 'photo-refused-course',
      title: 'Photos are refused.',
      objectivesSummary: 'Learn prompting, source checking, and privacy with synthetic practice only.',
      sourcesSummary: 'Reviewed Catholic educational guidance and privacy notes.',
      photo: 'course.png'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => publishMemberLiteracyCourse(DB, ownerReady, {
      requestId: 'journey-ail-crs-0000006',
      publicSlug: 'hebrew-refused-course',
      title: 'Hebrew storefront is refused.',
      objectivesSummary: 'Learn prompting, source checking, and privacy with synthetic practice only.',
      sourcesSummary: 'Reviewed Catholic educational guidance and privacy notes.',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => getMemberLiteracyAttempt(DB, buyer, 'ail-att-missing-attempt-00002'),
    (error) => error.status === 404
  );
  const instituteChecksum = 'e'.repeat(64);
  const vacantInstitutes = await listMemberInstitutes(DB, buyer);
  assert.equal(vacantInstitutes.state, 'empty');
  await assert.rejects(
    () => registerMemberInstitute(DB, buyer, {
      requestId: 'journey-rik-ins-0000002',
      publicSlug: 'demo-sisters-journey',
      name: 'Demo Sisters of Mercy',
      communityLabel: 'Religious institute demo'
    }),
    (error) => error.status === 403
  );
  const institute = await registerMemberInstitute(DB, ownerReady, {
    requestId: 'journey-rik-ins-0000001',
    publicSlug: 'demo-sisters-journey',
    name: 'Demo Sisters of Mercy',
    communityLabel: 'Religious institute demo'
  });
  assert.equal(institute.status, 'ACTIVE');
  assert.equal(institute.file_uploaded, false);
  const instituteDetail = await getMemberInstitute(DB, buyer, institute.institute_id);
  assert.equal(instituteDetail.community_label.includes('institute'), true);
  assert.equal('community_label' in (await listMemberInstitutes(DB, buyer)).items[0], false);
  const replayedInstitute = await registerMemberInstitute(DB, ownerReady, {
    requestId: 'journey-rik-ins-0000001',
    publicSlug: 'demo-sisters-journey',
    name: 'Demo Sisters of Mercy',
    communityLabel: 'Religious institute demo'
  });
  assert.equal(replayedInstitute.idempotent, true);
  await assert.rejects(
    () => registerMemberInstitute(DB, ownerReady, {
      requestId: 'journey-rik-ins-0000004',
      publicSlug: 'demo-sisters-journey',
      name: 'Demo Sisters copy',
      communityLabel: 'Religious institute demo'
    }),
    (error) => error.status === 409
  );
  const collection = await createMemberInstituteCollection(DB, ownerReady, {
    requestId: 'journey-rik-col-0000001',
    instituteId: institute.institute_id,
    title: 'Founding papers',
    scopeNote: 'Approved public and restricted founding materials.',
    accessClass: 'MEMBER'
  });
  assert.equal(collection.access_class, 'MEMBER');
  const collectionDetail = await getMemberInstituteCollection(DB, ownerReady, collection.collection_id);
  assert.equal(collectionDetail.scope_note.includes('restricted'), true);
  await assert.rejects(
    () => getMemberInstituteCollection(DB, buyer, collection.collection_id),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => createMemberInstituteRecord(DB, ownerReady, {
      requestId: 'journey-rik-rec-0000002',
      instituteId: institute.institute_id,
      collectionId: collection.collection_id,
      publicIdentifier: 'public-unapproved-jrny',
      title: 'Unapproved public note',
      provenanceSummary: 'Needs review',
      accessClass: 'PUBLIC',
      approved: false
    }),
    (error) => error.status === 400
  );
  const publicRecord = await createMemberInstituteRecord(DB, ownerReady, {
    requestId: 'journey-rik-rec-0000001',
    instituteId: institute.institute_id,
    collectionId: collection.collection_id,
    publicIdentifier: 'founding-charter-jrny',
    title: 'Founding charter excerpt',
    provenanceSummary: 'Archivist-approved public excerpt with citation.',
    accessClass: 'PUBLIC',
    approved: true
  });
  assert.equal(publicRecord.status, 'APPROVED_PUBLIC');
  const publicRecordDetail = await getMemberInstituteRecord(DB, buyer, publicRecord.record_id);
  assert.equal(publicRecordDetail.provenance_summary.includes('citation'), true);
  assert.equal('provenance_summary' in (await listMemberInstituteRecords(DB, buyer)).items[0], false);
  const restrictedRecord = await createMemberInstituteRecord(DB, ownerReady, {
    requestId: 'journey-rik-rec-0000003',
    instituteId: institute.institute_id,
    collectionId: collection.collection_id,
    publicIdentifier: 'private-ledger-jrny',
    title: 'Restricted ledger note',
    provenanceSummary: 'Member-only provenance.',
    accessClass: 'RESTRICTED'
  });
  await assert.rejects(
    () => getMemberInstituteRecord(DB, buyer, restrictedRecord.record_id),
    (error) => error.status === 404
  );
  const ownerRestricted = await getMemberInstituteRecord(DB, ownerReady, restrictedRecord.record_id);
  assert.equal(ownerRestricted.access_class, 'RESTRICTED');
  assert.equal((await listMemberInstituteRecords(DB, buyer)).items.some((item) => item.record_id === restrictedRecord.record_id), false);
  const searched = await listMemberInstituteRecords(DB, buyer, {
    instituteId: institute.institute_id,
    q: 'founding'
  });
  assert.equal(searched.items.length, 1);
  assert.equal(searched.items[0].record_id, publicRecord.record_id);
  const vacantContributions = await listMemberInstituteContributions(DB, buyer);
  assert.equal(vacantContributions.state, 'empty');
  await assert.rejects(
    () => submitMemberInstituteContribution(DB, buyer, {
      requestId: 'journey-rik-dep-0000002',
      instituteId: institute.institute_id,
      title: 'Self publish attempt',
      summary: 'I want this live now',
      consentVersion: 'v1',
      selfPublish: true
    }),
    (error) => error.status === 400
  );
  const contribution = await submitMemberInstituteContribution(DB, buyer, {
    requestId: 'journey-rik-dep-0000001',
    instituteId: institute.institute_id,
    title: 'Oral history note',
    summary: 'Quarantined contribution awaiting appraisal.',
    consentVersion: 'v1'
  });
  assert.equal(contribution.status, 'QUARANTINED');
  assert.equal(contribution.self_published, false);
  const contributionDetail = await getMemberInstituteContribution(DB, buyer, contribution.contribution_id);
  assert.equal(contributionDetail.summary.includes('Quarantined'), true);
  assert.equal('summary' in (await listMemberInstituteContributions(DB, buyer)).items[0], false);
  await assert.rejects(
    () => recordMemberInstituteEvent(DB, buyer, {
      requestId: 'journey-rik-pre-0000002',
      contributionId: contribution.contribution_id,
      eventType: 'FIXITY_CHECK',
      beforeChecksum: instituteChecksum,
      afterChecksum: instituteChecksum
    }),
    (error) => error.status === 403
  );
  const preservation = await recordMemberInstituteEvent(DB, ownerReady, {
    requestId: 'journey-rik-pre-0000001',
    contributionId: contribution.contribution_id,
    eventType: 'FIXITY_CHECK',
    beforeChecksum: instituteChecksum,
    afterChecksum: instituteChecksum
  });
  assert.equal(preservation.result, 'PASSED');
  assert.equal(preservation.contribution_status, 'PRESERVED');
  const preservationDetail = await getMemberInstituteEvent(DB, buyer, preservation.event_id);
  assert.equal(preservationDetail.before_checksum, instituteChecksum);
  assert.equal('before_checksum' in (await listMemberInstituteEvents(DB, buyer)).items[0], false);
  await assert.rejects(
    () => registerMemberInstitute(DB, ownerReady, {
      requestId: 'journey-rik-ins-0000005',
      publicSlug: 'photo-refused-inst',
      name: 'Photos are refused.',
      communityLabel: 'Religious institute demo',
      photo: 'institute.png'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => registerMemberInstitute(DB, ownerReady, {
      requestId: 'journey-rik-ins-0000006',
      publicSlug: 'hebrew-refused-inst',
      name: 'Hebrew storefront is refused.',
      communityLabel: 'Religious institute demo',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => getMemberInstituteEvent(DB, buyer, 'rik-pre-missing-event-0000002'),
    (error) => error.status === 404
  );
  const vacantCrisisReports = await listMemberCrisisReports(DB, buyer);
  assert.equal(vacantCrisisReports.state, 'empty');
  assert.equal(vacantCrisisReports.emergency_dispatch, false);
  const crisisReport = await submitMemberCrisisReport(DB, buyer, {
    requestId: 'journey-crs-rpt-0000001',
    organizationLabel: 'Demo Parish Journey',
    category: 'Weather',
    factualSummary: 'Roof leak reported after a storm. Building is already evacuated.',
    imminentDanger: true
  });
  assert.equal(crisisReport.status, 'RECEIVED');
  assert.equal(crisisReport.declares_incident, false);
  assert.equal(crisisReport.emergency_dispatch, false);
  assert.match(crisisReport.emergency_guidance, /does not dispatch responders/);
  const crisisReportDetail = await getMemberCrisisReport(DB, buyer, crisisReport.report_id);
  assert.equal(crisisReportDetail.factual_summary.includes('evacuated'), true);
  assert.equal('factual_summary' in (await listMemberCrisisReports(DB, buyer)).items[0], false);
  const replayedCrisisReport = await submitMemberCrisisReport(DB, buyer, {
    requestId: 'journey-crs-rpt-0000001',
    organizationLabel: 'Demo Parish Journey',
    category: 'Weather',
    factualSummary: 'Roof leak reported after a storm. Building is already evacuated.',
    imminentDanger: true
  });
  assert.equal(replayedCrisisReport.idempotent, true);
  await assert.rejects(
    () => declareMemberCrisisIncident(DB, buyer, {
      requestId: 'journey-crs-inc-0000002',
      reportId: crisisReport.report_id,
      mode: 'DRILL',
      severity: 'MODERATE'
    }),
    (error) => error.status === 403
  );
  const crisisIncident = await declareMemberCrisisIncident(DB, ownerReady, {
    requestId: 'journey-crs-inc-0000001',
    reportId: crisisReport.report_id,
    mode: 'DRILL',
    severity: 'MODERATE'
  });
  assert.equal(crisisIncident.mode, 'DRILL');
  assert.equal(crisisIncident.automation_dispatch, false);
  const crisisIncidentDetail = await getMemberCrisisIncident(DB, buyer, crisisIncident.incident_id);
  assert.equal(crisisIncidentDetail.status, 'DECLARED');
  assert.equal('commander_subject' in crisisIncidentDetail, false);
  await assert.rejects(
    () => queueMemberCrisisAlert(DB, buyer, {
      requestId: 'journey-crs-alt-0000002',
      incidentId: crisisIncident.incident_id,
      messageSummary: 'Drill: remain in place until the commander closes the exercise.',
      audienceSummary: 'Sandbox drill roster',
      approved: true
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => queueMemberCrisisAlert(DB, ownerReady, {
      requestId: 'journey-crs-alt-0000003',
      incidentId: crisisIncident.incident_id,
      messageSummary: 'Unapproved alert is refused.',
      audienceSummary: 'Sandbox drill roster',
      approved: false
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => queueMemberCrisisAlert(DB, ownerReady, {
      requestId: 'journey-crs-alt-0000004',
      incidentId: crisisIncident.incident_id,
      messageSummary: 'Drill cannot force a real audience.',
      audienceSummary: 'Sandbox drill roster',
      approved: true,
      forceRealAudience: true
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => queueMemberCrisisAlert(DB, ownerReady, {
      requestId: 'journey-crs-alt-0000005',
      incidentId: crisisIncident.incident_id,
      messageSummary: 'Automation cannot send.',
      audienceSummary: 'Sandbox drill roster',
      approved: true,
      automationSend: true
    }),
    (error) => error.status === 400
  );
  const crisisAlert = await queueMemberCrisisAlert(DB, ownerReady, {
    requestId: 'journey-crs-alt-0000001',
    incidentId: crisisIncident.incident_id,
    messageSummary: 'Drill: remain in place until the commander closes the exercise.',
    audienceSummary: 'Sandbox drill roster',
    approved: true
  });
  assert.equal(crisisAlert.status, 'QUEUED');
  assert.equal(crisisAlert.delivery_mode, 'DRILL_SANDBOX');
  assert.equal(crisisAlert.live_send, false);
  assert.equal(crisisAlert.live_email, false);
  const crisisAlertDetail = await getMemberCrisisAlert(DB, buyer, crisisAlert.alert_id);
  assert.equal(crisisAlertDetail.message_summary.includes('remain in place'), true);
  assert.equal('message_summary' in (await listMemberCrisisAlerts(DB, buyer)).items[0], false);
  await assert.rejects(
    () => assignMemberCrisisTask(DB, buyer, {
      requestId: 'journey-crs-tsk-0000002',
      incidentId: crisisIncident.incident_id,
      instructionSummary: 'Confirm the building remains empty until the commander closes the drill.'
    }),
    (error) => error.status === 403
  );
  const crisisTask = await assignMemberCrisisTask(DB, ownerReady, {
    requestId: 'journey-crs-tsk-0000001',
    incidentId: crisisIncident.incident_id,
    instructionSummary: 'Confirm the building remains empty until the commander closes the drill.'
  });
  assert.equal(crisisTask.status, 'ASSIGNED');
  const crisisTaskDetail = await getMemberCrisisTask(DB, buyer, crisisTask.task_id);
  assert.equal(crisisTaskDetail.instruction_summary.includes('building remains empty'), true);
  assert.equal('instruction_summary' in (await listMemberCrisisTasks(DB, buyer)).items[0], false);
  assert.equal('assignee_subject' in crisisTaskDetail, false);
  await assert.rejects(
    () => submitMemberCrisisReport(DB, buyer, {
      requestId: 'journey-crs-rpt-0000005',
      organizationLabel: 'Autonomous refused',
      category: 'Weather',
      factualSummary: 'Autonomous dispatch is refused.',
      autonomous: true
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => submitMemberCrisisReport(DB, buyer, {
      requestId: 'journey-crs-rpt-0000006',
      organizationLabel: 'Dispatch refused',
      category: 'Weather',
      factualSummary: 'Emergency dispatch is refused.',
      emergencyDispatch: true
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => submitMemberCrisisReport(DB, buyer, {
      requestId: 'journey-crs-rpt-0000007',
      organizationLabel: 'Photos refused',
      category: 'Weather',
      factualSummary: 'Photos are refused.',
      photo: 'scene.png'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => submitMemberCrisisReport(DB, buyer, {
      requestId: 'journey-crs-rpt-0000008',
      organizationLabel: 'Hebrew refused',
      category: 'Weather',
      factualSummary: 'Hebrew storefront is refused.',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => getMemberCrisisReport(DB, buyer, 'crs-rpt-missing-report-000002'),
    (error) => error.status === 404
  );
  const clergyNow = Math.floor(Date.now() / 1000) + 86_400;
  const vacantClergyOffices = await listMemberClergyOffices(DB, buyer);
  assert.equal(vacantClergyOffices.state, 'empty');
  await assert.rejects(
    () => registerMemberClergyOffice(DB, buyer, {
      requestId: 'journey-caa-off-0000002',
      publicSlug: 'demo-rectory-journey',
      name: 'Demo Rectory Office'
    }),
    (error) => error.status === 403
  );
  const clergyOffice = await registerMemberClergyOffice(DB, ownerReady, {
    requestId: 'journey-caa-off-0000001',
    publicSlug: 'demo-rectory-journey',
    name: 'Demo Rectory Office'
  });
  assert.equal(clergyOffice.status, 'ACTIVE');
  assert.equal(clergyOffice.confession_content, false);
  const clergyOfficeDetail = await getMemberClergyOffice(DB, buyer, clergyOffice.office_id);
  assert.equal(clergyOfficeDetail.name.includes('Rectory'), true);
  assert.equal('principal_subject' in clergyOfficeDetail, false);
  const replayedClergyOffice = await registerMemberClergyOffice(DB, ownerReady, {
    requestId: 'journey-caa-off-0000001',
    publicSlug: 'demo-rectory-journey',
    name: 'Demo Rectory Office'
  });
  assert.equal(replayedClergyOffice.idempotent, true);
  const vacantClergyAppointments = await listMemberClergyAppointments(DB, buyer);
  assert.equal(vacantClergyAppointments.state, 'empty');
  await assert.rejects(
    () => submitMemberClergyAppointment(DB, buyer, {
      requestId: 'journey-caa-apr-0000005',
      officeId: clergyOffice.office_id,
      requestType: 'Confession scheduling',
      preferredWindowSummary: 'Tomorrow morning'
    }),
    (error) => error.status === 400
  );
  const clergyAppointment = await submitMemberClergyAppointment(DB, buyer, {
    requestId: 'journey-caa-apr-0000001',
    officeId: clergyOffice.office_id,
    requestType: 'Parish meeting',
    preferredWindowSummary: 'Weekday afternoon'
  });
  assert.equal(clergyAppointment.status, 'REQUESTED');
  assert.equal(clergyAppointment.eligibility_implied, false);
  const clergyAppointmentDetail = await getMemberClergyAppointment(DB, buyer, clergyAppointment.appointment_request_id);
  assert.equal(clergyAppointmentDetail.preferred_window_summary.includes('afternoon'), true);
  assert.equal('preferred_window_summary' in (await listMemberClergyAppointments(DB, buyer)).items[0], false);
  const replayedClergyAppointment = await submitMemberClergyAppointment(DB, buyer, {
    requestId: 'journey-caa-apr-0000001',
    officeId: clergyOffice.office_id,
    requestType: 'Parish meeting',
    preferredWindowSummary: 'Weekday afternoon'
  });
  assert.equal(replayedClergyAppointment.idempotent, true);
  await assert.rejects(
    () => offerMemberClergyTime(DB, buyer, {
      requestId: 'journey-caa-offr-0000002',
      appointmentRequestId: clergyAppointment.appointment_request_id,
      startsAt: clergyNow,
      endsAt: clergyNow + 3600,
      expiresAt: clergyNow + 7200
    }),
    (error) => error.status === 403
  );
  const clergyOffer = await offerMemberClergyTime(DB, ownerReady, {
    requestId: 'journey-caa-offr-0000001',
    appointmentRequestId: clergyAppointment.appointment_request_id,
    startsAt: clergyNow,
    endsAt: clergyNow + 3600,
    expiresAt: clergyNow + 7200
  });
  assert.equal(clergyOffer.status, 'OFFERED');
  await assert.rejects(
    () => offerMemberClergyTime(DB, ownerReady, {
      requestId: 'journey-caa-offr-0000003',
      appointmentRequestId: clergyAppointment.appointment_request_id,
      startsAt: clergyNow + 1800,
      endsAt: clergyNow + 5400,
      expiresAt: clergyNow + 7200
    }),
    (error) => error.status === 409
  );
  const clergyAccept = await acceptMemberClergyOffer(DB, buyer, {
    requestId: 'journey-caa-acc-0000001',
    offerId: clergyOffer.offer_id
  });
  assert.equal(clergyAccept.status, 'CONFIRMED');
  assert.equal(clergyAccept.eligibility_implied, false);
  const confirmedAppointment = await getMemberClergyAppointment(DB, buyer, clergyAppointment.appointment_request_id);
  assert.equal(confirmedAppointment.status, 'CONFIRMED');
  await assert.rejects(
    () => createMemberClergyCorrespondence(DB, buyer, {
      requestId: 'journey-caa-cor-0000003',
      officeId: clergyOffice.office_id,
      subjectSummary: 'Buyer correspondence is refused',
      confidentiality: 'GENERAL'
    }),
    (error) => error.status === 403
  );
  const clergyGeneral = await createMemberClergyCorrespondence(DB, ownerReady, {
    requestId: 'journey-caa-cor-0000001',
    officeId: clergyOffice.office_id,
    subjectSummary: 'General parish bulletin note',
    confidentiality: 'GENERAL'
  });
  assert.equal(clergyGeneral.confidentiality, 'GENERAL');
  const clergyPrivate = await createMemberClergyCorrespondence(DB, ownerReady, {
    requestId: 'journey-caa-cor-0000002',
    officeId: clergyOffice.office_id,
    subjectSummary: 'Clergy-only personnel note',
    confidentiality: 'CLERGY_ONLY'
  });
  await assert.rejects(
    () => getMemberClergyCorrespondence(DB, buyer, clergyPrivate.correspondence_id),
    (error) => error.status === 404
  );
  assert.equal((await listMemberClergyCorrespondence(DB, buyer)).items.some((item) => item.correspondence_id === clergyPrivate.correspondence_id), false);
  const ownerPrivate = await getMemberClergyCorrespondence(DB, ownerReady, clergyPrivate.correspondence_id);
  assert.equal(ownerPrivate.confidentiality, 'CLERGY_ONLY');
  await assert.rejects(
    () => createMemberClergyDraft(DB, buyer, {
      requestId: 'journey-caa-dft-0000002',
      correspondenceId: clergyGeneral.correspondence_id,
      templateVersion: 'v1',
      draftSummary: 'Buyer draft is refused'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => createMemberClergyDraft(DB, ownerReady, {
      requestId: 'journey-caa-dft-0000003',
      correspondenceId: clergyGeneral.correspondence_id,
      templateVersion: 'v1',
      draftSummary: 'Auto-send this reply',
      autonomousSend: true
    }),
    (error) => error.status === 400
  );
  const clergyDraft = await createMemberClergyDraft(DB, ownerReady, {
    requestId: 'journey-caa-dft-0000001',
    correspondenceId: clergyGeneral.correspondence_id,
    templateVersion: 'bulletin-v1',
    draftSummary: 'Thank you for writing. A staff member will follow up.'
  });
  assert.equal(clergyDraft.approval_state, 'REVIEW_REQUIRED');
  assert.equal(clergyDraft.autonomous_send, false);
  const clergyDraftDetail = await getMemberClergyDraft(DB, ownerReady, clergyDraft.draft_id);
  assert.equal(clergyDraftDetail.draft_summary.includes('follow up'), true);
  assert.equal('draft_summary' in (await listMemberClergyDrafts(DB, ownerReady)).items[0], false);
  await assert.rejects(
    () => createMemberClergyTask(DB, buyer, {
      requestId: 'journey-caa-tsk-0000002',
      officeId: clergyOffice.office_id,
      title: 'Buyer task is refused',
      recurrenceRule: 'WEEKLY'
    }),
    (error) => error.status === 403
  );
  const clergyTask = await createMemberClergyTask(DB, ownerReady, {
    requestId: 'journey-caa-tsk-0000001',
    officeId: clergyOffice.office_id,
    title: 'Prepare weekly mail batch',
    recurrenceRule: 'WEEKLY'
  });
  assert.equal(clergyTask.cancelable, true);
  const clergyTaskDetail = await getMemberClergyTask(DB, ownerReady, clergyTask.task_id);
  assert.equal(clergyTaskDetail.recurrence_rule, 'WEEKLY');
  assert.equal('recurrence_rule' in (await listMemberClergyTasks(DB, ownerReady)).items[0], false);
  await assert.rejects(
    () => registerMemberClergyOffice(DB, ownerReady, {
      requestId: 'journey-caa-off-0000005',
      publicSlug: 'photo-refused-office',
      name: 'Photos are refused.',
      photo: 'office.png'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => registerMemberClergyOffice(DB, ownerReady, {
      requestId: 'journey-caa-off-0000006',
      publicSlug: 'hebrew-refused-office',
      name: 'Hebrew storefront is refused.',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => getMemberClergyOffice(DB, buyer, 'caa-off-missing-office-000002'),
    (error) => error.status === 404
  );
  const vacantSeminaryPrograms = await listMemberSeminaryPrograms(DB, buyer);
  assert.equal(vacantSeminaryPrograms.state, 'empty');
  await assert.rejects(
    () => publishMemberSeminaryProgram(DB, buyer, {
      requestId: 'journey-sfc-prg-0000002',
      publicSlug: 'theology-year-1-journey',
      title: 'Theology Year One',
      curriculumSummary: 'Introductory Catholic theology for first-year seminarians.'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => publishMemberSeminaryProgram(DB, ownerReady, {
      requestId: 'journey-sfc-prg-0000005',
      publicSlug: 'confession-refused-journey',
      title: 'Confession practicum',
      curriculumSummary: 'Internal forum notes are refused.'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => publishMemberSeminaryProgram(DB, ownerReady, {
      requestId: 'journey-sfc-prg-0000006',
      publicSlug: 'score-refused-journey',
      title: 'Theology Year One',
      curriculumSummary: 'Introductory Catholic theology for first-year seminarians.',
      vocationScore: 7
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => publishMemberSeminaryProgram(DB, ownerReady, {
      requestId: 'journey-sfc-prg-0000007',
      publicSlug: 'autonomy-refused-jrny',
      title: 'Theology Year One',
      curriculumSummary: 'Introductory Catholic theology for first-year seminarians.',
      autonomous: true
    }),
    (error) => error.status === 400
  );
  const seminaryProgram = await publishMemberSeminaryProgram(DB, ownerReady, {
    requestId: 'journey-sfc-prg-0000001',
    publicSlug: 'theology-year-1-journey',
    title: 'Theology Year One',
    curriculumSummary: 'Introductory Catholic theology for first-year seminarians.'
  });
  assert.equal(seminaryProgram.status, 'ACTIVE');
  assert.equal(seminaryProgram.vocation_score, null);
  assert.equal(seminaryProgram.autonomous_theology, false);
  const seminaryProgramDetail = await getMemberSeminaryProgram(DB, buyer, seminaryProgram.program_id);
  assert.equal(seminaryProgramDetail.curriculum_summary.includes('seminarians'), true);
  assert.equal('curriculum_summary' in (await listMemberSeminaryPrograms(DB, buyer)).items[0], false);
  const replayedSeminaryProgram = await publishMemberSeminaryProgram(DB, ownerReady, {
    requestId: 'journey-sfc-prg-0000001',
    publicSlug: 'theology-year-1-journey',
    title: 'Theology Year One',
    curriculumSummary: 'Introductory Catholic theology for first-year seminarians.'
  });
  assert.equal(replayedSeminaryProgram.idempotent, true);
  await assert.rejects(
    () => enrollMemberSeminaryLearner(DB, buyer, {
      requestId: 'journey-sfc-enr-0000002',
      programId: seminaryProgram.program_id,
      learnerSubject: buyer.subject
    }),
    (error) => error.status === 403
  );
  const seminaryEnrollment = await enrollMemberSeminaryLearner(DB, ownerReady, {
    requestId: 'journey-sfc-enr-0000001',
    programId: seminaryProgram.program_id,
    learnerSubject: buyer.subject
  });
  assert.equal(seminaryEnrollment.status, 'ACTIVE');
  assert.equal(seminaryEnrollment.vocation_score, null);
  const seminaryEnrollmentDetail = await getMemberSeminaryEnrollment(DB, buyer, seminaryEnrollment.enrollment_id);
  assert.equal(seminaryEnrollmentDetail.program_id, seminaryProgram.program_id);
  const seminaryModule = await publishMemberSeminaryModule(DB, ownerReady, {
    requestId: 'journey-sfc-mod-0000001',
    programId: seminaryProgram.program_id,
    moduleOrder: 1,
    title: 'Introduction to the Catechism',
    readingsSummary: 'Catechism excerpts on revelation and faith.'
  });
  assert.equal(seminaryModule.status, 'PUBLISHED');
  const seminaryModuleDetail = await getMemberSeminaryModule(DB, buyer, seminaryModule.module_id);
  assert.equal(seminaryModuleDetail.readings_summary.includes('Catechism'), true);
  assert.equal('readings_summary' in (await listMemberSeminaryModules(DB, buyer)).items[0], false);
  await assert.rejects(
    () => assignMemberSeminaryWork(DB, buyer, {
      requestId: 'journey-sfc-asg-0000002',
      enrollmentId: seminaryEnrollment.enrollment_id,
      title: 'Write a synthesis of revelation',
      instructionsSummary: 'Summarize the assigned Catechism excerpts in your own words.'
    }),
    (error) => error.status === 403
  );
  const seminaryAssignment = await assignMemberSeminaryWork(DB, ownerReady, {
    requestId: 'journey-sfc-asg-0000001',
    enrollmentId: seminaryEnrollment.enrollment_id,
    formatorSubject: ownerReady.subject,
    title: 'Write a synthesis of revelation',
    instructionsSummary: 'Summarize the assigned Catechism excerpts in your own words.'
  });
  assert.equal(seminaryAssignment.status, 'ASSIGNED');
  const seminaryAssignmentDetail = await getMemberSeminaryAssignment(DB, buyer, seminaryAssignment.assignment_id);
  assert.equal(seminaryAssignmentDetail.instructions_summary.includes('Catechism'), true);
  assert.equal('instructions_summary' in (await listMemberSeminaryAssignments(DB, buyer)).items[0], false);
  const seminarySubmission = await submitMemberSeminaryAssignment(DB, buyer, {
    requestId: 'journey-sfc-sub-0000001',
    assignmentId: seminaryAssignment.assignment_id,
    evidenceSummary: 'Revelation is received in Scripture and Tradition, not invented by the student.'
  });
  assert.equal(seminarySubmission.status, 'SUBMITTED');
  const seminarySubmissionDetail = await getMemberSeminarySubmission(DB, buyer, seminarySubmission.submission_id);
  assert.equal(seminarySubmissionDetail.evidence_summary.includes('Tradition'), true);
  assert.equal('evidence_summary' in (await listMemberSeminarySubmissions(DB, buyer)).items[0], false);
  await assert.rejects(
    () => recordMemberSeminaryReview(DB, buyer, {
      requestId: 'journey-sfc-rev-0000002',
      assignmentId: seminaryAssignment.assignment_id,
      feedbackSummary: 'Buyer review is refused.'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => recordMemberSeminaryReview(DB, ownerReady, {
      requestId: 'journey-sfc-rev-0000003',
      assignmentId: seminaryAssignment.assignment_id,
      feedbackSummary: 'AI review is refused.',
      aiCompleted: true
    }),
    (error) => error.status === 400
  );
  const seminaryReview = await recordMemberSeminaryReview(DB, ownerReady, {
    requestId: 'journey-sfc-rev-0000001',
    assignmentId: seminaryAssignment.assignment_id,
    feedbackSummary: 'The synthesis correctly distinguishes received revelation from private opinion.'
  });
  assert.equal(seminaryReview.status, 'RECORDED');
  assert.equal(seminaryReview.ai_completed, false);
  const seminaryReviewDetail = await getMemberSeminaryReview(DB, buyer, seminaryReview.review_id);
  assert.equal(seminaryReviewDetail.feedback_summary.includes('revelation'), true);
  assert.equal('feedback_summary' in (await listMemberSeminaryReviews(DB, buyer)).items[0], false);
  const publicResource = await publishMemberSeminaryResource(DB, ownerReady, {
    requestId: 'journey-sfc-res-0000001',
    publicSlug: 'ccc-excerpt-journey',
    title: 'Catechism excerpt on revelation',
    citation: 'Catechism of the Catholic Church, nn. 50-73.',
    licenseStatus: 'ACTIVE',
    accessClass: 'PUBLIC'
  });
  assert.equal(publicResource.status, 'PUBLISHED');
  const publicResourceDetail = await getMemberSeminaryResource(DB, buyer, publicResource.resource_id);
  assert.equal(publicResourceDetail.citation.includes('Catechism'), true);
  assert.equal('citation' in (await listMemberSeminaryResources(DB, buyer)).items.find((item) => item.resource_id === publicResource.resource_id), false);
  const restrictedResource = await publishMemberSeminaryResource(DB, ownerReady, {
    requestId: 'journey-sfc-res-0000002',
    publicSlug: 'restricted-archive-jrny',
    title: 'Restricted seminary archive note',
    citation: 'Internal formation archive, unpublished.',
    licenseStatus: 'ACTIVE',
    accessClass: 'RESTRICTED'
  });
  await assert.rejects(
    () => getMemberSeminaryResource(DB, buyer, restrictedResource.resource_id),
    (error) => error.status === 404
  );
  assert.equal((await listMemberSeminaryResources(DB, buyer)).items.some((item) => item.resource_id === restrictedResource.resource_id), false);
  const seminarySearched = await listMemberSeminaryResources(DB, buyer, undefined, 'Catechism');
  assert.equal(seminarySearched.items.some((item) => item.resource_id === publicResource.resource_id), true);
  assert.equal(seminarySearched.items.some((item) => item.resource_id === restrictedResource.resource_id), false);
  await assert.rejects(
    () => publishMemberSeminaryResource(DB, buyer, {
      requestId: 'journey-sfc-res-0000003',
      publicSlug: 'buyer-resource-journey',
      title: 'Buyer resource is refused',
      citation: 'Not published.',
      licenseStatus: 'ACTIVE',
      accessClass: 'PUBLIC'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => publishMemberSeminaryProgram(DB, ownerReady, {
      requestId: 'journey-sfc-prg-0000008',
      publicSlug: 'photo-refused-program',
      title: 'Photos are refused.',
      curriculumSummary: 'Photos are refused.',
      photo: 'program.png'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => publishMemberSeminaryProgram(DB, ownerReady, {
      requestId: 'journey-sfc-prg-0000009',
      publicSlug: 'hebrew-refused-program',
      title: 'Hebrew storefront is refused.',
      curriculumSummary: 'Hebrew storefront is refused.',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => getMemberSeminaryProgram(DB, buyer, 'sfc-prg-missing-program-00002'),
    (error) => error.status === 404
  );
  const archiveChecksum = 'f'.repeat(64);
  const vacantEavArchives = await listMemberArchives(DB, buyer);
  assert.equal(vacantEavArchives.state, 'empty');
  await assert.rejects(
    () => registerMemberArchive(DB, buyer, {
      requestId: 'journey-eav-arc-0000002',
      publicSlug: 'demo-diocesan-archive-jrny',
      title: 'Demo diocesan archive',
      holdingSummary: 'Verified historical holdings with provenance.'
    }),
    (error) => error.status === 403
  );
  const archiveRow = await registerMemberArchive(DB, ownerReady, {
    requestId: 'journey-eav-arc-0000001',
    publicSlug: 'demo-diocesan-archive-jrny',
    title: 'Demo diocesan archive',
    holdingSummary: 'Verified historical holdings with provenance.'
  });
  assert.equal(archiveRow.status, 'ACTIVE');
  assert.equal(archiveRow.file_uploaded, false);
  const eavArchiveDetail = await getMemberArchive(DB, buyer, archiveRow.archive_id);
  assert.equal(eavArchiveDetail.holding_summary.includes('holdings'), true);
  assert.equal('holding_summary' in (await listMemberArchives(DB, buyer)).items[0], false);
  const replayedEavArchive = await registerMemberArchive(DB, ownerReady, {
    requestId: 'journey-eav-arc-0000001',
    publicSlug: 'demo-diocesan-archive-jrny',
    title: 'Demo diocesan archive',
    holdingSummary: 'Verified historical holdings with provenance.'
  });
  assert.equal(replayedEavArchive.idempotent, true);
  await assert.rejects(
    () => publishMemberArchiveDocument(DB, ownerReady, {
      requestId: 'journey-eav-doc-0000005',
      archiveId: archiveRow.archive_id,
      publicReference: 'unverified-public-jrny',
      title: 'Unverified public note',
      provenanceSummary: 'Needs review before publication.',
      accessClass: 'PUBLIC',
      sourceImageHash: archiveChecksum,
      verified: false
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => publishMemberArchiveDocument(DB, buyer, {
      requestId: 'journey-eav-doc-0000002',
      archiveId: archiveRow.archive_id,
      publicReference: 'charter-excerpt-jrny',
      title: 'Charter excerpt journey',
      provenanceSummary: 'Verified public excerpt with citation.',
      accessClass: 'PUBLIC',
      sourceImageHash: archiveChecksum,
      verified: true
    }),
    (error) => error.status === 403
  );
  const publicDoc = await publishMemberArchiveDocument(DB, ownerReady, {
    requestId: 'journey-eav-doc-0000001',
    archiveId: archiveRow.archive_id,
    publicReference: 'charter-excerpt-jrny',
    title: 'Charter excerpt journey',
    provenanceSummary: 'Verified public excerpt with citation.',
    accessClass: 'PUBLIC',
    sourceImageHash: archiveChecksum,
    verified: true
  });
  assert.equal(publicDoc.status, 'VERIFIED_PUBLIC');
  assert.equal(publicDoc.live_storage, false);
  const publicDocDetail = await getMemberArchiveDocument(DB, buyer, publicDoc.document_id);
  assert.equal(publicDocDetail.provenance_summary.includes('citation'), true);
  assert.equal(publicDocDetail.source_image_hash, archiveChecksum);
  assert.equal('provenance_summary' in (await listMemberArchiveDocuments(DB, buyer)).items.find((item) => item.document_id === publicDoc.document_id), false);
  const restrictedDoc = await publishMemberArchiveDocument(DB, ownerReady, {
    requestId: 'journey-eav-doc-0000003',
    archiveId: archiveRow.archive_id,
    publicReference: 'restricted-ledger-jrny',
    title: 'Restricted ledger page',
    provenanceSummary: 'Restricted provenance.',
    accessClass: 'RESTRICTED',
    sourceImageHash: archiveChecksum
  });
  await assert.rejects(
    () => getMemberArchiveDocument(DB, buyer, restrictedDoc.document_id),
    (error) => error.status === 404
  );
  assert.equal((await listMemberArchiveDocuments(DB, buyer)).items.some((item) => item.document_id === restrictedDoc.document_id), false);
  const searchedDocs = await listMemberArchiveDocuments(DB, buyer, undefined, archiveRow.archive_id, 'Charter');
  assert.equal(searchedDocs.items.some((item) => item.document_id === publicDoc.document_id), true);
  assert.equal(searchedDocs.items.some((item) => item.document_id === restrictedDoc.document_id), false);
  await assert.rejects(
    () => createMemberArchiveSegment(DB, ownerReady, {
      requestId: 'journey-eav-seg-0000005',
      documentId: publicDoc.document_id,
      regionLabel: 'page-1',
      methodLabel: 'OCR',
      textSummary: 'Draft OCR text awaiting human verification.',
      uncertaintyNote: 'Low confidence on damaged letters.',
      sourceImageHash: 'c'.repeat(64)
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => createMemberArchiveSegment(DB, buyer, {
      requestId: 'journey-eav-seg-0000002',
      documentId: publicDoc.document_id,
      regionLabel: 'page-1',
      methodLabel: 'OCR',
      textSummary: 'Draft OCR text awaiting human verification.',
      uncertaintyNote: 'Low confidence on damaged letters.',
      sourceImageHash: archiveChecksum
    }),
    (error) => error.status === 403
  );
  const archiveSegment = await createMemberArchiveSegment(DB, ownerReady, {
    requestId: 'journey-eav-seg-0000001',
    documentId: publicDoc.document_id,
    regionLabel: 'page-1',
    methodLabel: 'OCR',
    textSummary: 'Draft OCR text awaiting human verification.',
    uncertaintyNote: 'Low confidence on damaged letters.',
    sourceImageHash: archiveChecksum
  });
  assert.equal(archiveSegment.status, 'DRAFT');
  assert.equal(archiveSegment.publishable, false);
  assert.equal(archiveSegment.ocr_verified, false);
  await assert.rejects(
    () => getMemberArchiveSegment(DB, buyer, archiveSegment.segment_id),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => verifyMemberArchiveSegment(DB, ownerReady, {
      requestId: 'journey-eav-rev-0000005',
      segmentId: archiveSegment.segment_id,
      rationale: 'OCR remains unpublished until a human checks it.',
      humanVerified: false
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => verifyMemberArchiveSegment(DB, buyer, {
      requestId: 'journey-eav-rev-0000002',
      segmentId: archiveSegment.segment_id,
      rationale: 'Buyer verification is refused.',
      humanVerified: true
    }),
    (error) => error.status === 403
  );
  const archiveReview = await verifyMemberArchiveSegment(DB, ownerReady, {
    requestId: 'journey-eav-rev-0000001',
    segmentId: archiveSegment.segment_id,
    rationale: 'A palaeographer confirmed the damaged letters against the source checksum.',
    humanVerified: true
  });
  assert.equal(archiveReview.decision, 'VERIFY');
  assert.equal(archiveReview.publishable, true);
  const verifiedSegment = await getMemberArchiveSegment(DB, buyer, archiveSegment.segment_id);
  assert.equal(verifiedSegment.text_summary.includes('OCR'), true);
  assert.equal('text_summary' in (await listMemberArchiveSegments(DB, buyer)).items[0], false);
  const ownerReview = await getMemberArchiveReview(DB, ownerReady, archiveReview.review_id);
  assert.equal(ownerReview.rationale.includes('palaeographer'), true);
  await assert.rejects(
    () => getMemberArchiveReview(DB, buyer, archiveReview.review_id),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => createMemberArchiveInconsistency(DB, ownerReady, {
      requestId: 'journey-eav-inc-0000005',
      documentId: publicDoc.document_id,
      leftAssertionSummary: 'The charter names one donor.',
      rightAssertionSummary: 'A later copy names a second donor.',
      uncertaintyNote: 'Copy date is uncertain.',
      presentedAsFact: true
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => createMemberArchiveInconsistency(DB, buyer, {
      requestId: 'journey-eav-inc-0000002',
      documentId: publicDoc.document_id,
      leftAssertionSummary: 'The charter names one donor.',
      rightAssertionSummary: 'A later copy names a second donor.',
      uncertaintyNote: 'Copy date is uncertain.'
    }),
    (error) => error.status === 403
  );
  const archiveInconsistency = await createMemberArchiveInconsistency(DB, ownerReady, {
    requestId: 'journey-eav-inc-0000001',
    documentId: publicDoc.document_id,
    leftAssertionSummary: 'The charter names one donor.',
    rightAssertionSummary: 'A later copy names a second donor.',
    uncertaintyNote: 'Copy date is uncertain.'
  });
  assert.equal(archiveInconsistency.status, 'CANDIDATE');
  assert.equal(archiveInconsistency.presented_as_fact, false);
  const inconsistencyDetail = await getMemberArchiveInconsistency(DB, buyer, archiveInconsistency.inconsistency_id);
  assert.equal(inconsistencyDetail.uncertainty_note.includes('uncertain'), true);
  assert.equal('uncertainty_note' in (await listMemberArchiveInconsistencies(DB, buyer)).items[0], false);
  await assert.rejects(
    () => classifyMemberArchiveInconsistency(DB, buyer, {
      requestId: 'journey-eav-cls-0000002',
      inconsistencyId: archiveInconsistency.inconsistency_id,
      decision: 'CLASSIFY',
      rationale: 'Buyer classification is refused.'
    }),
    (error) => error.status === 403
  );
  const classified = await classifyMemberArchiveInconsistency(DB, ownerReady, {
    requestId: 'journey-eav-cls-0000001',
    inconsistencyId: archiveInconsistency.inconsistency_id,
    decision: 'CLASSIFY',
    rationale: 'The later copy is a scribal variant, not a second donation.'
  });
  assert.equal(classified.status, 'CLASSIFIED');
  assert.equal(classified.presented_as_fact, false);
  await assert.rejects(
    () => registerMemberArchive(DB, ownerReady, {
      requestId: 'journey-eav-arc-0000008',
      publicSlug: 'photo-refused-archive',
      title: 'Photos are refused.',
      holdingSummary: 'Photos are refused.',
      photo: 'archive.png'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => registerMemberArchive(DB, ownerReady, {
      requestId: 'journey-eav-arc-0000009',
      publicSlug: 'hebrew-refused-archive',
      title: 'Hebrew storefront is refused.',
      holdingSummary: 'Hebrew storefront is refused.',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => registerMemberArchive(DB, ownerReady, {
      requestId: 'journey-eav-arc-0000010',
      publicSlug: 'autonomy-refused-arc',
      title: 'Autonomous theology is refused.',
      holdingSummary: 'Autonomous theology is refused.',
      autonomous: true
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberArchive(DB, buyer, 'eav-arc-missing-archive-000002'),
    (error) => error.status === 404
  );
  const vacantHeritageSites = await listMemberHeritageSites(DB, buyer);
  assert.equal(vacantHeritageSites.state, 'empty');
  await assert.rejects(
    () => registerMemberHeritageSite(DB, buyer, {
      requestId: 'journey-her-sit-0000002',
      publicSlug: 'demo-basilica-jrny',
      title: 'Demo basilica',
      siteType: 'Basilica',
      provenanceSummary: 'Verified custodian record for the journey wrap.',
      locationClass: 'RESTRICTED',
      restrictedLocationNote: 'Exact pin withheld.',
      status: 'VERIFIED',
      verified: true
    }),
    (error) => error.status === 403
  );
  const draftHeritageSite = await registerMemberHeritageSite(DB, ownerReady, {
    requestId: 'journey-her-sit-0000002',
    publicSlug: 'draft-chapel-jrny',
    title: 'Draft chapel journey',
    siteType: 'Chapel',
    provenanceSummary: 'Draft only and unpublished.',
    locationClass: 'PUBLIC_APPROXIMATE',
    publicLocationSummary: 'Town center area',
    status: 'DRAFT'
  });
  assert.equal(draftHeritageSite.status, 'DRAFT');
  await assert.rejects(
    () => getMemberHeritageSite(DB, buyer, draftHeritageSite.site_id),
    (error) => error.status === 404
  );
  const ownerDraftSite = await getMemberHeritageSite(DB, ownerReady, draftHeritageSite.site_id);
  assert.equal(ownerDraftSite.provenance_summary.includes('Draft'), true);
  await assert.rejects(
    () => registerMemberHeritageSite(DB, ownerReady, {
      requestId: 'journey-her-sit-0000003',
      publicSlug: 'unverified-basilica-jrny',
      title: 'Unverified basilica',
      siteType: 'Basilica',
      provenanceSummary: 'Human verification is required.',
      locationClass: 'PUBLIC_APPROXIMATE',
      publicLocationSummary: 'Town center area',
      status: 'VERIFIED'
    }),
    (error) => error.status === 400
  );
  const heritageSite = await registerMemberHeritageSite(DB, ownerReady, {
    requestId: 'journey-her-sit-0000001',
    publicSlug: 'demo-basilica-jrny',
    title: 'Demo basilica',
    siteType: 'Basilica',
    provenanceSummary: 'Verified custodian record for the journey wrap.',
    locationClass: 'RESTRICTED',
    restrictedLocationNote: 'Exact pin withheld.',
    status: 'VERIFIED',
    verified: true
  });
  assert.equal(heritageSite.status, 'VERIFIED');
  assert.equal(heritageSite.restricted_location_exposed, false);
  assert.equal(heritageSite.file_uploaded, false);
  const heritageSiteDetail = await getMemberHeritageSite(DB, buyer, heritageSite.site_id);
  assert.equal(heritageSiteDetail.provenance_summary.includes('custodian'), true);
  assert.equal(heritageSiteDetail.public_location_summary, null);
  assert.equal('provenance_summary' in (await listMemberHeritageSites(DB, buyer)).items.find((row) => row.site_id === heritageSite.site_id), false);
  const replayedHeritageSite = await registerMemberHeritageSite(DB, ownerReady, {
    requestId: 'journey-her-sit-0000001',
    publicSlug: 'demo-basilica-jrny',
    title: 'Demo basilica',
    siteType: 'Basilica',
    provenanceSummary: 'Verified custodian record for the journey wrap.',
    locationClass: 'RESTRICTED',
    restrictedLocationNote: 'Exact pin withheld.',
    status: 'VERIFIED',
    verified: true
  });
  assert.equal(replayedHeritageSite.idempotent, true);
  await assert.rejects(
    () => registerMemberHeritageArtifact(DB, buyer, {
      requestId: 'journey-her-art-0000002',
      siteId: heritageSite.site_id,
      publicSlug: 'altar-piece-jrny',
      title: 'Altar piece',
      custodySummary: 'On-site custody.',
      status: 'VERIFIED',
      verified: true
    }),
    (error) => error.status === 403
  );
  const heritageArtifact = await registerMemberHeritageArtifact(DB, ownerReady, {
    requestId: 'journey-her-art-0000001',
    siteId: heritageSite.site_id,
    publicSlug: 'altar-piece-jrny',
    title: 'Altar piece',
    custodySummary: 'On-site custody.',
    status: 'VERIFIED',
    verified: true
  });
  assert.equal(heritageArtifact.status, 'VERIFIED');
  const heritageArtifactDetail = await getMemberHeritageArtifact(DB, buyer, heritageArtifact.artifact_id);
  assert.equal(heritageArtifactDetail.custody_summary.includes('custody'), true);
  assert.equal('custody_summary' in (await listMemberHeritageArtifacts(DB, buyer)).items[0], false);
  await assert.rejects(
    () => reportMemberHeritageNeed(DB, buyer, {
      requestId: 'journey-her-need-0000002',
      siteId: heritageSite.site_id,
      artifactId: heritageArtifact.artifact_id,
      needSummary: 'Auto treat now.',
      treatmentByModel: true
    }),
    (error) => error.status === 400
  );
  const heritageNeed = await reportMemberHeritageNeed(DB, buyer, {
    requestId: 'journey-her-need-0000001',
    siteId: heritageSite.site_id,
    artifactId: heritageArtifact.artifact_id,
    needSummary: 'Moisture observed near base; request human assessment.'
  });
  assert.equal(heritageNeed.status, 'REPORTED');
  assert.equal(heritageNeed.treatment_by_model, false);
  const heritageNeedDetail = await getMemberHeritageNeed(DB, buyer, heritageNeed.need_id);
  assert.equal(heritageNeedDetail.need_summary.includes('Moisture'), true);
  assert.equal('need_summary' in (await listMemberHeritageNeeds(DB, buyer)).items[0], false);
  await assert.rejects(
    () => transitionMemberHeritageNeed(DB, buyer, {
      requestId: 'journey-her-trn-0000002',
      needId: heritageNeed.need_id,
      toStatus: 'TRIAGED',
      rationale: 'Buyer triage is refused.'
    }),
    (error) => error.status === 403
  );
  const heritageTransition = await transitionMemberHeritageNeed(DB, ownerReady, {
    requestId: 'journey-her-trn-0000001',
    needId: heritageNeed.need_id,
    toStatus: 'TRIAGED',
    rationale: 'Assigned to a qualified conservator for assessment.'
  });
  assert.equal(heritageTransition.to_status, 'TRIAGED');
  const ownerHeritageTransition = await getMemberHeritageTransition(DB, ownerReady, heritageTransition.transition_id);
  assert.equal(ownerHeritageTransition.rationale.includes('conservator'), true);
  await assert.rejects(
    () => getMemberHeritageTransition(DB, buyer, heritageTransition.transition_id),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => openMemberHeritageInventory(DB, buyer, {
      requestId: 'journey-her-inv-0000002',
      siteId: heritageSite.site_id,
      runLabel: '2026 annual count',
      snapshotAt: 1734000000
    }),
    (error) => error.status === 403
  );
  const heritageRun = await openMemberHeritageInventory(DB, ownerReady, {
    requestId: 'journey-her-inv-0000001',
    siteId: heritageSite.site_id,
    runLabel: '2026 annual count',
    snapshotAt: 1734000000
  });
  assert.equal(heritageRun.rewritten, false);
  const heritageRunDetail = await getMemberHeritageInventory(DB, buyer, heritageRun.run_id);
  assert.equal(heritageRunDetail.run_label.includes('annual'), true);
  await assert.rejects(
    () => addMemberHeritageEntry(DB, buyer, {
      requestId: 'journey-her-ent-0000002',
      runId: heritageRun.run_id,
      artifactId: heritageArtifact.artifact_id,
      custodyState: 'PRESENT',
      noteSummary: 'Counted in place.'
    }),
    (error) => error.status === 403
  );
  const heritageEntry = await addMemberHeritageEntry(DB, ownerReady, {
    requestId: 'journey-her-ent-0000001',
    runId: heritageRun.run_id,
    artifactId: heritageArtifact.artifact_id,
    custodyState: 'PRESENT',
    noteSummary: 'Counted in place.'
  });
  assert.equal(heritageEntry.custody_state, 'PRESENT');
  const heritageEntryDetail = await getMemberHeritageEntry(DB, buyer, heritageEntry.entry_id);
  assert.equal(heritageEntryDetail.note_summary.includes('Counted'), true);
  assert.equal('note_summary' in (await listMemberHeritageEntries(DB, buyer)).items[0], false);
  await assert.rejects(
    () => registerMemberHeritageSite(DB, ownerReady, {
      requestId: 'journey-her-sit-0000008',
      publicSlug: 'photo-refused-site-jrny',
      title: 'Photos are refused.',
      siteType: 'Chapel',
      provenanceSummary: 'Photos are refused.',
      locationClass: 'PUBLIC_APPROXIMATE',
      publicLocationSummary: 'Town center area',
      photo: 'site.png'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => registerMemberHeritageSite(DB, ownerReady, {
      requestId: 'journey-her-sit-0000009',
      publicSlug: 'hebrew-refused-site-jrny',
      title: 'Hebrew storefront is refused.',
      siteType: 'Chapel',
      provenanceSummary: 'Hebrew storefront is refused.',
      locationClass: 'PUBLIC_APPROXIMATE',
      publicLocationSummary: 'Town center area',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => registerMemberHeritageSite(DB, ownerReady, {
      requestId: 'journey-her-sit-0000010',
      publicSlug: 'autonomy-refused-site',
      title: 'Autonomous theology is refused.',
      siteType: 'Chapel',
      provenanceSummary: 'Autonomous theology is refused.',
      locationClass: 'PUBLIC_APPROXIMATE',
      publicLocationSummary: 'Town center area',
      autonomous: true
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberHeritageSite(DB, buyer, 'her-sit-missing-site-000002'),
    (error) => error.status === 404
  );
  const vacantCurialMatters = await listMemberCurialMatters(DB, buyer);
  assert.equal(vacantCurialMatters.state, 'empty');
  await assert.rejects(
    () => openMemberCurialMatter(DB, buyer, {
      requestId: 'journey-cdw-mat-0000002',
      publicSlug: 'demo-rescript-jrny',
      title: 'Journey rescript matter',
      jurisdictionLabel: 'Demo diocese'
    }),
    (error) => error.status === 403
  );
  const curialMatter = await openMemberCurialMatter(DB, ownerReady, {
    requestId: 'journey-cdw-mat-0000001',
    publicSlug: 'demo-rescript-jrny',
    title: 'Journey rescript matter',
    jurisdictionLabel: 'Demo diocese'
  });
  assert.equal(curialMatter.status, 'OPEN');
  assert.equal(curialMatter.represented_as_issued, false);
  const curialMatterDetail = await getMemberCurialMatter(DB, buyer, curialMatter.matter_id);
  assert.equal(curialMatterDetail.jurisdiction_label.includes('diocese'), true);
  assert.equal('jurisdiction_label' in (await listMemberCurialMatters(DB, buyer)).items[0], false);
  const replayedCurialMatter = await openMemberCurialMatter(DB, ownerReady, {
    requestId: 'journey-cdw-mat-0000001',
    publicSlug: 'demo-rescript-jrny',
    title: 'Journey rescript matter',
    jurisdictionLabel: 'Demo diocese'
  });
  assert.equal(replayedCurialMatter.idempotent, true);
  await assert.rejects(
    () => createMemberCurialDraft(DB, ownerReady, {
      requestId: 'journey-cdw-dft-0000002',
      matterId: curialMatter.matter_id,
      title: 'Issued draft',
      bodySummary: 'Pretend this is issued.',
      representedAsIssued: true
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => createMemberCurialDraft(DB, buyer, {
      requestId: 'journey-cdw-dft-0000003',
      matterId: curialMatter.matter_id,
      title: 'Working draft',
      bodySummary: 'Initial structured draft text.'
    }),
    (error) => error.status === 403
  );
  const curialDraft = await createMemberCurialDraft(DB, ownerReady, {
    requestId: 'journey-cdw-dft-0000001',
    matterId: curialMatter.matter_id,
    title: 'Working draft',
    bodySummary: 'Initial structured draft text.'
  });
  assert.equal(curialDraft.represented_as_issued, false);
  assert.equal(curialDraft.revision_number, 1);
  const curialDraftDetail = await getMemberCurialDraft(DB, buyer, curialDraft.draft_id);
  assert.equal(curialDraftDetail.title, 'Working draft');
  const curialRevision = await addMemberCurialRevision(DB, ownerReady, {
    requestId: 'journey-cdw-rev-0000001',
    draftId: curialDraft.draft_id,
    bodySummary: 'Second immutable revision.'
  });
  assert.equal(curialRevision.revision_number, 2);
  const curialRevisionDetail = await getMemberCurialRevision(DB, buyer, curialRevision.revision_id);
  assert.equal(curialRevisionDetail.body_summary.includes('immutable'), true);
  assert.equal('body_summary' in (await listMemberCurialRevisions(DB, buyer)).items[0], false);
  await assert.rejects(
    () => publishMemberCurialPrecedent(DB, ownerReady, {
      requestId: 'journey-cdw-pre-0000002',
      publicSlug: 'binding-case-jrny',
      title: 'Binding case',
      issuerLabel: 'Issuer',
      jurisdictionLabel: 'Demo',
      effectiveStatus: 'EFFECTIVE',
      snippetSummary: 'Snippet',
      bindingDetermination: true
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => publishMemberCurialPrecedent(DB, buyer, {
      requestId: 'journey-cdw-pre-0000003',
      publicSlug: 'demo-precedent-jrny',
      title: 'Journey rescript precedent',
      issuerLabel: 'Holy See demo',
      jurisdictionLabel: 'Universal',
      effectiveStatus: 'EFFECTIVE',
      snippetSummary: 'Exact snippet with source locator.'
    }),
    (error) => error.status === 403
  );
  const curialPrecedent = await publishMemberCurialPrecedent(DB, ownerReady, {
    requestId: 'journey-cdw-pre-0000001',
    publicSlug: 'demo-precedent-jrny',
    title: 'Journey rescript precedent',
    issuerLabel: 'Holy See demo',
    jurisdictionLabel: 'Universal',
    effectiveStatus: 'EFFECTIVE',
    snippetSummary: 'Exact snippet with source locator.'
  });
  assert.equal(curialPrecedent.binding_determination, false);
  const curialSearched = await listMemberCurialPrecedents(DB, buyer, undefined, 'Journey');
  assert.equal(curialSearched.items.some((row) => row.precedent_id === curialPrecedent.precedent_id), true);
  const curialPrecedentDetail = await getMemberCurialPrecedent(DB, buyer, curialPrecedent.precedent_id);
  assert.equal(curialPrecedentDetail.issuer_label.includes('Holy See'), true);
  await assert.rejects(
    () => createMemberCurialFinding(DB, buyer, {
      requestId: 'journey-cdw-fnd-0000002',
      draftId: curialDraft.draft_id,
      findingType: 'CITATION',
      findingSummary: 'Citation may be outdated.',
      evidenceSummary: 'Compared against published corpus version.'
    }),
    (error) => error.status === 403
  );
  const curialFinding = await createMemberCurialFinding(DB, ownerReady, {
    requestId: 'journey-cdw-fnd-0000001',
    draftId: curialDraft.draft_id,
    findingType: 'CITATION',
    findingSummary: 'Citation may be outdated.',
    evidenceSummary: 'Compared against published corpus version.'
  });
  assert.equal(curialFinding.status, 'OPEN');
  const curialFindingDetail = await getMemberCurialFinding(DB, buyer, curialFinding.finding_id);
  assert.equal(curialFindingDetail.finding_summary.includes('outdated'), true);
  assert.equal('finding_summary' in (await listMemberCurialFindings(DB, buyer)).items[0], false);
  await assert.rejects(
    () => resolveMemberCurialFinding(DB, buyer, {
      requestId: 'journey-cdw-res-0000002',
      findingId: curialFinding.finding_id,
      status: 'DISMISSED'
    }),
    (error) => error.status === 403
  );
  const curialResolved = await resolveMemberCurialFinding(DB, ownerReady, {
    requestId: 'journey-cdw-res-0000001',
    findingId: curialFinding.finding_id,
    status: 'DISMISSED'
  });
  assert.equal(curialResolved.status, 'DISMISSED');
  await assert.rejects(
    () => openMemberCurialMatter(DB, ownerReady, {
      requestId: 'journey-cdw-mat-0000008',
      publicSlug: 'photo-refused-matter',
      title: 'Photos are refused.',
      jurisdictionLabel: 'Demo diocese',
      photo: 'matter.png'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => openMemberCurialMatter(DB, ownerReady, {
      requestId: 'journey-cdw-mat-0000009',
      publicSlug: 'hebrew-refused-matter',
      title: 'Hebrew storefront is refused.',
      jurisdictionLabel: 'Demo diocese',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => openMemberCurialMatter(DB, ownerReady, {
      requestId: 'journey-cdw-mat-0000010',
      publicSlug: 'autonomy-refused-mat',
      title: 'Autonomous theology is refused.',
      jurisdictionLabel: 'Demo diocese',
      autonomous: true
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => createMemberCurialDraft(DB, ownerReady, {
      requestId: 'journey-cdw-dft-0000008',
      matterId: curialMatter.matter_id,
      title: 'Confession draft',
      bodySummary: 'This records a confession of a living person.'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberCurialMatter(DB, buyer, 'cdw-mat-missing-matter-00002'),
    (error) => error.status === 404
  );
  const vacantRightsWorks = await listMemberRightsWorks(DB, buyer);
  assert.equal(vacantRightsWorks.state, 'empty');
  assert.equal(vacantRightsWorks.legal_ownership_claimed, false);
  assert.equal(vacantRightsWorks.legal_guarantee, false);
  assert.equal(vacantRightsWorks.live_email, false);
  assert.equal(vacantRightsWorks.autonomous_theology, false);
  assert.equal(vacantRightsWorks.file_uploaded, false);
  assert.equal(vacantRightsWorks.legal_copy, 'COUNSEL_COPY_PLACEHOLDER');
  await assert.rejects(
    () => registerMemberRightsWork(DB, buyer, {
      requestId: 'journey-rgt-wrk-0000002',
      publicSlug: 'demo-manuscript-jrny',
      title: 'Journey manuscript',
      workType: 'manuscript',
      creatorLabel: 'Unknown scribe'
    }),
    (error) => error.status === 403
  );
  const rightsWork = await registerMemberRightsWork(DB, ownerReady, {
    requestId: 'journey-rgt-wrk-0000001',
    publicSlug: 'demo-manuscript-jrny',
    title: 'Journey manuscript',
    workType: 'manuscript',
    creatorLabel: 'Unknown scribe'
  });
  assert.equal(rightsWork.legal_ownership_claimed, false);
  assert.match(rightsWork.work_id, /^rgt-wrk-/);
  const replayedRightsWork = await registerMemberRightsWork(DB, ownerReady, {
    requestId: 'journey-rgt-wrk-0000001',
    publicSlug: 'demo-manuscript-jrny',
    title: 'Journey manuscript',
    workType: 'manuscript',
    creatorLabel: 'Unknown scribe'
  });
  assert.equal(replayedRightsWork.idempotent, true);
  const rightsWorkDetail = await getMemberRightsWork(DB, buyer, rightsWork.work_id);
  assert.equal(rightsWorkDetail.creator_label, 'Unknown scribe');
  assert.equal('creator_label' in (await listMemberRightsWorks(DB, buyer)).items[0], false);
  await assert.rejects(
    () => assertMemberRightsOwnership(DB, ownerReady, {
      requestId: 'journey-rgt-own-0000002',
      workId: rightsWork.work_id,
      candidateOwnerLabel: 'Diocese demo',
      rightType: 'reproduction',
      basisSummary: 'Candidate chain of custody.',
      legalOwnershipClaimed: true
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => assertMemberRightsOwnership(DB, buyer, {
      requestId: 'journey-rgt-own-0000003',
      workId: rightsWork.work_id,
      candidateOwnerLabel: 'Diocese demo',
      rightType: 'reproduction',
      basisSummary: 'Candidate chain of custody.'
    }),
    (error) => error.status === 403
  );
  const rightsAssertion = await assertMemberRightsOwnership(DB, ownerReady, {
    requestId: 'journey-rgt-own-0000001',
    workId: rightsWork.work_id,
    candidateOwnerLabel: 'Diocese demo',
    rightType: 'reproduction',
    basisSummary: 'Candidate chain of custody.'
  });
  assert.equal(rightsAssertion.legal_ownership_claimed, false);
  const rightsAssertionDetail = await getMemberRightsAssertion(DB, buyer, rightsAssertion.assertion_id);
  assert.equal(rightsAssertionDetail.basis_summary.includes('custody'), true);
  assert.equal('basis_summary' in (await listMemberRightsAssertions(DB, buyer)).items[0], false);
  const rightsEvidence = await addMemberRightsEvidence(DB, ownerReady, {
    requestId: 'journey-rgt-evd-0000001',
    assertionId: rightsAssertion.assertion_id,
    evidenceSummary: 'Catalog card cites diocesan holding.',
    sourceCitation: 'Archive register folio 12.',
    reliabilityNote: 'Secondary catalog note.'
  });
  const rightsEvidenceDetail = await getMemberRightsEvidence(DB, buyer, rightsEvidence.evidence_id);
  assert.equal(rightsEvidenceDetail.evidence_summary.includes('Catalog'), true);
  assert.equal('evidence_summary' in (await listMemberRightsEvidence(DB, buyer)).items[0], false);
  const rightsReviewed = await reviewMemberRightsAssertion(DB, ownerReady, {
    requestId: 'journey-rgt-rev-0000001',
    assertionId: rightsAssertion.assertion_id,
    status: 'DISPUTED'
  });
  assert.equal(rightsReviewed.status, 'DISPUTED');
  await assert.rejects(
    () => openMemberRightsPermission(DB, buyer, {
      requestId: 'journey-rgt-prm-0000002',
      workId: rightsWork.work_id,
      intendedUseSummary: 'Exhibit a facsimile in a parish hall.',
      territoryLabel: 'US-NY',
      termLabel: 'one-time',
      mediaLabel: 'print',
      audienceLabel: 'parish'
    }),
    (error) => error.status === 403
  );
  const rightsPermission = await openMemberRightsPermission(DB, ownerReady, {
    requestId: 'journey-rgt-prm-0000001',
    workId: rightsWork.work_id,
    intendedUseSummary: 'Exhibit a facsimile in a parish hall.',
    territoryLabel: 'US-NY',
    termLabel: 'one-time',
    mediaLabel: 'print',
    audienceLabel: 'parish'
  });
  assert.equal(rightsPermission.status, 'SUBMITTED');
  assert.equal(rightsPermission.live_email, false);
  const rightsPermissionDetail = await getMemberRightsPermission(DB, buyer, rightsPermission.permission_request_id);
  assert.equal(rightsPermissionDetail.intended_use_summary.includes('facsimile'), true);
  assert.equal('intended_use_summary' in (await listMemberRightsPermissions(DB, buyer)).items[0], false);
  const rightsMessage = await addMemberRightsMessage(DB, ownerReady, {
    requestId: 'journey-rgt-msg-0000001',
    permissionRequestId: rightsPermission.permission_request_id,
    messageSummary: 'Please confirm the exhibit date.'
  });
  const rightsMessageDetail = await getMemberRightsMessage(DB, buyer, rightsMessage.message_id);
  assert.equal(rightsMessageDetail.message_summary.includes('exhibit'), true);
  assert.equal('message_summary' in (await listMemberRightsMessages(DB, buyer)).items[0], false);
  const rightsDecided = await decideMemberRightsPermission(DB, ownerReady, {
    requestId: 'journey-rgt-dec-0000001',
    permissionRequestId: rightsPermission.permission_request_id,
    status: 'GRANTED'
  });
  assert.equal(rightsDecided.status, 'GRANTED');
  const rightsLicense = await registerMemberRightsLicense(DB, ownerReady, {
    requestId: 'journey-rgt-lic-0000001',
    workId: rightsWork.work_id,
    title: 'Parish exhibit license',
    partyLabel: 'Demo parish'
  });
  assert.equal(rightsLicense.status, 'ACTIVE');
  const rightsLicenseDetail = await getMemberRightsLicense(DB, buyer, rightsLicense.license_id);
  assert.equal(rightsLicenseDetail.party_label, 'Demo parish');
  assert.equal('party_label' in (await listMemberRightsLicenses(DB, buyer)).items[0], false);
  const rightsTerm = await addMemberRightsTerm(DB, ownerReady, {
    requestId: 'journey-rgt-trm-0000001',
    licenseId: rightsLicense.license_id,
    termSummary: 'One-time parish exhibit of a facsimile.',
    restrictionClass: 'ALLOWED',
    clauseCitation: 'Clause 1.a'
  });
  const rightsTermDetail = await getMemberRightsTerm(DB, buyer, rightsTerm.term_id);
  assert.equal(rightsTermDetail.term_summary.includes('facsimile'), true);
  assert.equal('term_summary' in (await listMemberRightsTerms(DB, buyer)).items[0], false);
  await assert.rejects(
    () => runMemberRightsCheck(DB, ownerReady, {
      requestId: 'journey-rgt-chk-0000002',
      licenseId: rightsLicense.license_id,
      proposedUseSummary: 'Exhibit a facsimile once.',
      legalGuarantee: true
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => runMemberRightsCheck(DB, buyer, {
      requestId: 'journey-rgt-chk-0000003',
      licenseId: rightsLicense.license_id,
      proposedUseSummary: 'Exhibit a facsimile once.'
    }),
    (error) => error.status === 403
  );
  const rightsCheck = await runMemberRightsCheck(DB, ownerReady, {
    requestId: 'journey-rgt-chk-0000001',
    licenseId: rightsLicense.license_id,
    proposedUseSummary: 'Exhibit a facsimile once.'
  });
  assert.equal(rightsCheck.legal_guarantee, false);
  assert.equal(rightsCheck.result_status, 'ALLOWED');
  const replayedRightsCheck = await runMemberRightsCheck(DB, ownerReady, {
    requestId: 'journey-rgt-chk-0000001',
    licenseId: rightsLicense.license_id,
    proposedUseSummary: 'Exhibit a facsimile once.'
  });
  assert.equal(replayedRightsCheck.idempotent, true);
  const rightsCheckDetail = await getMemberRightsCheck(DB, buyer, rightsCheck.use_check_id);
  assert.equal(rightsCheckDetail.proposed_use_summary.includes('facsimile'), true);
  assert.equal('proposed_use_summary' in (await listMemberRightsChecks(DB, buyer)).items[0], false);
  await assert.rejects(
    () => registerMemberRightsWork(DB, ownerReady, {
      requestId: 'journey-rgt-wrk-0000008',
      publicSlug: 'photo-refused-work',
      title: 'Photos are refused.',
      workType: 'manuscript',
      creatorLabel: 'Unknown scribe',
      photo: 'work.png'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => registerMemberRightsWork(DB, ownerReady, {
      requestId: 'journey-rgt-wrk-0000009',
      publicSlug: 'hebrew-refused-work',
      title: 'Hebrew storefront is refused.',
      workType: 'manuscript',
      creatorLabel: 'Unknown scribe',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => registerMemberRightsWork(DB, ownerReady, {
      requestId: 'journey-rgt-wrk-0000010',
      publicSlug: 'autonomy-refused-work',
      title: 'Autonomous theology is refused.',
      workType: 'manuscript',
      creatorLabel: 'Unknown scribe',
      autonomous: true
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberRightsWork(DB, buyer, 'rgt-wrk-missing-work-000002'),
    (error) => error.status === 404
  );
  const vacantDossiers = await listMemberAppointmentDossiers(DB, buyer);
  assert.equal(vacantDossiers.state, 'empty');
  assert.equal(vacantDossiers.suitability_scored, false);
  assert.equal(vacantDossiers.suitability_inferred, false);
  assert.equal(vacantDossiers.conclusion_exposed, false);
  assert.equal(vacantDossiers.file_uploaded, false);
  assert.equal(vacantDossiers.live_email, false);
  assert.equal(vacantDossiers.legal_copy, 'COUNSEL_COPY_PLACEHOLDER');
  await assert.rejects(
    () => openMemberAppointmentDossier(DB, buyer, {
      requestId: 'journey-dos-doss-0000002',
      opaqueReference: 'opaque-jrny-0001',
      purposeSummary: 'Canonical appointment file',
      processTypeLabel: 'Diocesan appointment',
      classificationLabel: 'Restricted',
      competentAuthorityLabel: 'Demo diocese'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => openMemberAppointmentDossier(DB, ownerReady, {
      requestId: 'journey-dos-doss-0000003',
      opaqueReference: 'opaque-jrny-0002',
      purposeSummary: 'Canonical appointment file',
      processTypeLabel: 'Diocesan appointment',
      classificationLabel: 'Restricted',
      competentAuthorityLabel: 'Demo diocese',
      suitabilityScored: true
    }),
    (error) => error.status === 400
  );
  const appointmentDossier = await openMemberAppointmentDossier(DB, ownerReady, {
    requestId: 'journey-dos-doss-0000001',
    opaqueReference: 'opaque-jrny-0001',
    purposeSummary: 'Canonical appointment file',
    processTypeLabel: 'Diocesan appointment',
    classificationLabel: 'Restricted',
    competentAuthorityLabel: 'Demo diocese'
  });
  assert.equal(appointmentDossier.suitability_scored, false);
  assert.match(appointmentDossier.dossier_id, /^dos-doss-/);
  const replayedDossier = await openMemberAppointmentDossier(DB, ownerReady, {
    requestId: 'journey-dos-doss-0000001',
    opaqueReference: 'opaque-jrny-0001',
    purposeSummary: 'Canonical appointment file',
    processTypeLabel: 'Diocesan appointment',
    classificationLabel: 'Restricted',
    competentAuthorityLabel: 'Demo diocese'
  });
  assert.equal(replayedDossier.idempotent, true);
  const dossierDetail = await getMemberAppointmentDossier(DB, buyer, appointmentDossier.dossier_id);
  assert.equal(dossierDetail.purpose_summary.includes('Canonical'), true);
  assert.equal('purpose_summary' in (await listMemberAppointmentDossiers(DB, buyer)).items[0], false);
  await assert.rejects(
    () => addMemberAppointmentDocument(DB, ownerReady, {
      requestId: 'journey-dos-doc-0000002',
      dossierId: appointmentDossier.dossier_id,
      documentClass: 'curriculum-vitae',
      provenanceSummary: 'Coordinator catalog note.',
      object_key: 'private/dossiers/demo/cv-v1.pdf'
    }),
    (error) => error.status === 400
  );
  const appointmentDocument = await addMemberAppointmentDocument(DB, ownerReady, {
    requestId: 'journey-dos-doc-0000001',
    dossierId: appointmentDossier.dossier_id,
    documentClass: 'curriculum-vitae',
    provenanceSummary: 'Coordinator catalog note.'
  });
  assert.equal(appointmentDocument.file_uploaded, false);
  assert.equal('object_key' in appointmentDocument, false);
  const appointmentDocumentDetail = await getMemberAppointmentDocument(DB, buyer, appointmentDocument.document_id);
  assert.equal(appointmentDocumentDetail.provenance_summary.includes('catalog'), true);
  assert.equal('provenance_summary' in (await listMemberAppointmentDocuments(DB, buyer)).items[0], false);
  const appointmentGrant = await grantMemberAppointmentAccess(DB, ownerReady, {
    requestId: 'journey-dos-grn-0000001',
    dossierId: appointmentDossier.dossier_id,
    granteeSubject: 'reviewer-subject-0001',
    grantScope: 'REVIEWER'
  });
  assert.equal(appointmentGrant.status, 'ACTIVE');
  assert.equal('grantee_subject' in appointmentGrant, false);
  const grantDetail = await getMemberAppointmentGrant(DB, buyer, appointmentGrant.grant_id);
  assert.equal(grantDetail.grant_scope, 'REVIEWER');
  await assert.rejects(
    () => approveMemberAppointmentRequirementSet(DB, ownerReady, {
      requestId: 'journey-dos-req-0000002',
      publicSlug: 'demo-set-jrny',
      title: 'Journey requirement set',
      processTypeLabel: 'Diocesan appointment',
      humanApproved: false
    }),
    (error) => error.status === 400
  );
  const appointmentSet = await approveMemberAppointmentRequirementSet(DB, ownerReady, {
    requestId: 'journey-dos-req-0000001',
    publicSlug: 'demo-set-jrny',
    title: 'Journey requirement set',
    processTypeLabel: 'Diocesan appointment',
    humanApproved: true
  });
  assert.equal(appointmentSet.human_approved, true);
  const setDetail = await getMemberAppointmentRequirementSet(DB, buyer, appointmentSet.requirement_set_id);
  assert.equal(setDetail.process_type_label.includes('Diocesan'), true);
  assert.equal('process_type_label' in (await listMemberAppointmentRequirementSets(DB, buyer)).items[0], false);
  await assert.rejects(
    () => recordMemberAppointmentFinding(DB, ownerReady, {
      requestId: 'journey-dos-fnd-0000002',
      dossierId: appointmentDossier.dossier_id,
      requirementSetId: appointmentSet.requirement_set_id,
      documentClass: 'medical-clearance',
      findingStatus: 'MISSING',
      evidenceSummary: 'Not on file.',
      suitabilityInferred: true
    }),
    (error) => error.status === 400
  );
  const appointmentFinding = await recordMemberAppointmentFinding(DB, ownerReady, {
    requestId: 'journey-dos-fnd-0000001',
    dossierId: appointmentDossier.dossier_id,
    requirementSetId: appointmentSet.requirement_set_id,
    documentClass: 'medical-clearance',
    findingStatus: 'MISSING',
    evidenceSummary: 'Not on file.'
  });
  assert.equal(appointmentFinding.suitability_inferred, false);
  const findingDetail = await getMemberAppointmentFinding(DB, buyer, appointmentFinding.finding_id);
  assert.equal(findingDetail.evidence_summary.includes('Not on file'), true);
  assert.equal('evidence_summary' in (await listMemberAppointmentFindings(DB, buyer)).items[0], false);
  await assert.rejects(
    () => openMemberAppointmentStage(DB, ownerReady, {
      requestId: 'journey-dos-stg-0000002',
      dossierId: appointmentDossier.dossier_id,
      stageLabel: 'Canonical review',
      dueAtLabel: '2026-12-20',
      assigneeSubject: 'reviewer-subject-0001',
      conclusionExposed: true
    }),
    (error) => error.status === 400
  );
  const appointmentStage = await openMemberAppointmentStage(DB, ownerReady, {
    requestId: 'journey-dos-stg-0000001',
    dossierId: appointmentDossier.dossier_id,
    stageLabel: 'Canonical review',
    dueAtLabel: '2026-12-20',
    assigneeSubject: 'reviewer-subject-0001'
  });
  assert.equal(appointmentStage.conclusion_exposed, false);
  assert.equal(appointmentStage.status, 'ASSIGNED');
  const stageDetail = await getMemberAppointmentStage(DB, buyer, appointmentStage.stage_id);
  assert.equal(stageDetail.due_at_label, '2026-12-20');
  assert.equal('due_at_label' in (await listMemberAppointmentStages(DB, buyer)).items[0], false);
  const appointmentTransition = await transitionMemberAppointmentStage(DB, ownerReady, {
    requestId: 'journey-dos-trn-0000001',
    stageId: appointmentStage.stage_id,
    toStatus: 'IN_REVIEW',
    actorSubject: 'reviewer-subject-0001',
    reasonSummary: 'Reviewer opened the assigned packet.'
  });
  assert.equal(appointmentTransition.to_status, 'IN_REVIEW');
  const transitionDetail = await getMemberAppointmentTransition(DB, buyer, appointmentTransition.transition_id);
  assert.equal(transitionDetail.reason_summary.includes('packet'), true);
  assert.equal('reason_summary' in (await listMemberAppointmentTransitions(DB, buyer)).items[0], false);
  const appointmentQueue = await listMemberAppointmentQueue(DB, ownerReady);
  assert.equal(appointmentQueue.items.some((row) => row.stage_id === appointmentStage.stage_id), true);
  await assert.rejects(
    () => openMemberAppointmentDossier(DB, ownerReady, {
      requestId: 'journey-dos-doss-0000008',
      opaqueReference: 'photo-refused-doss',
      purposeSummary: 'Photos are refused.',
      processTypeLabel: 'Diocesan appointment',
      classificationLabel: 'Restricted',
      competentAuthorityLabel: 'Demo diocese',
      photo: 'dossier.png'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => openMemberAppointmentDossier(DB, ownerReady, {
      requestId: 'journey-dos-doss-0000009',
      opaqueReference: 'hebrew-refused-dos',
      purposeSummary: 'Hebrew storefront is refused.',
      processTypeLabel: 'Diocesan appointment',
      classificationLabel: 'Restricted',
      competentAuthorityLabel: 'Demo diocese',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => openMemberAppointmentDossier(DB, ownerReady, {
      requestId: 'journey-dos-doss-0000010',
      opaqueReference: 'confess-refused-do',
      purposeSummary: 'This records a confession of a living person.',
      processTypeLabel: 'Diocesan appointment',
      classificationLabel: 'Restricted',
      competentAuthorityLabel: 'Demo diocese'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberAppointmentDossier(DB, buyer, 'dos-doss-missing-dossier-0002'),
    (error) => error.status === 404
  );
  const vacantConsultations = await listMemberSynodConsultations(DB, buyer);
  assert.equal(vacantConsultations.state, 'empty');
  assert.equal(vacantConsultations.ai_final_conclusion, false);
  assert.equal(vacantConsultations.faith_inferred, false);
  assert.equal(vacantConsultations.live_email, false);
  assert.equal(vacantConsultations.legal_copy, 'COUNSEL_COPY_PLACEHOLDER');
  await assert.rejects(
    () => openMemberSynodConsultation(DB, buyer, {
      requestId: 'journey-syn-con-0000002',
      publicSlug: 'demo-synod-jrny',
      title: 'Journey synodal consultation',
      purposeSummary: 'Collect parish feedback on pastoral priorities.',
      participationMode: 'INVITED'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => openMemberSynodConsultation(DB, ownerReady, {
      requestId: 'journey-syn-con-0000003',
      publicSlug: 'demo-synod-jrny',
      title: 'Journey synodal consultation',
      purposeSummary: 'Collect parish feedback on pastoral priorities.',
      participationMode: 'INVITED',
      faithInferred: true
    }),
    (error) => error.status === 400
  );
  const synodConsultation = await openMemberSynodConsultation(DB, ownerReady, {
    requestId: 'journey-syn-con-0000001',
    publicSlug: 'demo-synod-jrny',
    title: 'Journey synodal consultation',
    purposeSummary: 'Collect parish feedback on pastoral priorities.',
    participationMode: 'INVITED'
  });
  assert.equal(synodConsultation.faith_inferred, false);
  assert.match(synodConsultation.consultation_id, /^syn-con-/);
  const replayedConsultation = await openMemberSynodConsultation(DB, ownerReady, {
    requestId: 'journey-syn-con-0000001',
    publicSlug: 'demo-synod-jrny',
    title: 'Journey synodal consultation',
    purposeSummary: 'Collect parish feedback on pastoral priorities.',
    participationMode: 'INVITED'
  });
  assert.equal(replayedConsultation.idempotent, true);
  const consultationDetail = await getMemberSynodConsultation(DB, buyer, synodConsultation.consultation_id);
  assert.equal(consultationDetail.purpose_summary.includes('pastoral'), true);
  assert.equal('purpose_summary' in (await listMemberSynodConsultations(DB, buyer)).items[0], false);
  const synodGrant = await grantMemberSynodParticipation(DB, ownerReady, {
    requestId: 'journey-syn-grn-0000001',
    consultationId: synodConsultation.consultation_id,
    participantSubject: 'participant-subject-0001'
  });
  assert.equal(synodGrant.status, 'ACTIVE');
  assert.equal('participant_subject' in synodGrant, false);
  const synodGrantDetail = await getMemberSynodGrant(DB, buyer, synodGrant.grant_id);
  assert.equal(synodGrantDetail.self, true);
  const synodResponse = await submitMemberSynodResponse(DB, ownerReady, {
    requestId: 'journey-syn-rsp-0000001',
    consultationId: synodConsultation.consultation_id,
    participantSubject: 'participant-subject-0001',
    answerSummary: 'Prioritize family formation and accessibility.',
    privacyChoice: 'PSEUDONYMOUS'
  });
  assert.equal(synodResponse.status, 'SUBMITTED');
  assert.equal('participant_subject' in synodResponse, false);
  const synodResponseDetail = await getMemberSynodResponse(DB, buyer, synodResponse.response_id);
  assert.equal(synodResponseDetail.answer_summary.includes('accessibility'), true);
  assert.equal('answer_summary' in (await listMemberSynodResponses(DB, buyer)).items[0], false);
  const withdrawnSynod = await withdrawMemberSynodResponse(DB, ownerReady, {
    requestId: 'journey-syn-wdr-0000001',
    responseId: synodResponse.response_id
  });
  assert.equal(withdrawnSynod.status, 'WITHDRAWN');
  await assert.rejects(
    () => publishMemberSynodMaterial(DB, ownerReady, {
      requestId: 'journey-syn-mat-0000002',
      consultationId: synodConsultation.consultation_id,
      publicSlug: 'working-paper-jrny',
      title: 'Working paper',
      sourceLabel: 'Diocese demo',
      languageTag: 'en',
      bodySummary: 'Approved discussion text.',
      status: 'DRAFT'
    }),
    (error) => error.status === 400
  );
  const synodMaterial = await publishMemberSynodMaterial(DB, ownerReady, {
    requestId: 'journey-syn-mat-0000001',
    consultationId: synodConsultation.consultation_id,
    publicSlug: 'working-paper-jrny',
    title: 'Working paper',
    sourceLabel: 'Diocese demo',
    languageTag: 'en',
    bodySummary: 'Approved discussion text.'
  });
  assert.equal(synodMaterial.status, 'APPROVED');
  const synodMaterialDetail = await getMemberSynodMaterial(DB, buyer, synodMaterial.material_id);
  assert.equal(synodMaterialDetail.body_summary.includes('Approved'), true);
  assert.equal('body_summary' in (await listMemberSynodMaterials(DB, buyer)).items[0], false);
  const synodProgress = await recordMemberSynodProgress(DB, ownerReady, {
    requestId: 'journey-syn-prg-0000001',
    materialId: synodMaterial.material_id,
    participantSubject: 'participant-subject-0001',
    progressPercent: 100
  });
  assert.equal(synodProgress.progress_percent, 100);
  const synodProgressDetail = await getMemberSynodProgress(DB, buyer, synodProgress.progress_id);
  assert.equal(synodProgressDetail.status, 'RECORDED');
  await assert.rejects(
    () => createMemberSynodSynthesis(DB, ownerReady, {
      requestId: 'journey-syn-syn-0000002',
      consultationId: synodConsultation.consultation_id,
      methodSummary: 'Theme coding with minority retention',
      coverageSummary: 'All submitted responses in scope',
      minorityThemesSummary: 'Accessibility concerns retained',
      themeLabel: 'Accessibility',
      aiFinalConclusion: true
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => createMemberSynodSynthesis(DB, ownerReady, {
      requestId: 'journey-syn-syn-0000003',
      consultationId: synodConsultation.consultation_id,
      methodSummary: 'Theme coding with minority retention',
      coverageSummary: 'All submitted responses in scope',
      minorityThemesSummary: 'Accessibility concerns retained',
      themeLabel: 'Accessibility',
      humanApproved: true
    }),
    (error) => error.status === 400
  );
  const synodSynthesis = await createMemberSynodSynthesis(DB, ownerReady, {
    requestId: 'journey-syn-syn-0000001',
    consultationId: synodConsultation.consultation_id,
    methodSummary: 'Theme coding with minority retention',
    coverageSummary: 'All submitted responses in scope',
    minorityThemesSummary: 'Accessibility concerns retained',
    themeLabel: 'Accessibility'
  });
  assert.equal(synodSynthesis.human_approved, false);
  assert.equal(synodSynthesis.ai_final_conclusion, false);
  const synodSynthesisDetail = await getMemberSynodSynthesis(DB, buyer, synodSynthesis.synthesis_run_id);
  assert.equal(synodSynthesisDetail.method_summary.includes('Theme'), true);
  assert.equal('method_summary' in (await listMemberSynodSynthesis(DB, buyer)).items[0], false);
  await assert.rejects(
    () => approveMemberSynodSynthesis(DB, ownerReady, {
      requestId: 'journey-syn-apr-0000002',
      synthesisRunId: synodSynthesis.synthesis_run_id,
      humanApproved: false
    }),
    (error) => error.status === 400
  );
  const synodApproved = await approveMemberSynodSynthesis(DB, ownerReady, {
    requestId: 'journey-syn-apr-0000001',
    synthesisRunId: synodSynthesis.synthesis_run_id,
    humanApproved: true
  });
  assert.equal(synodApproved.status, 'APPROVED');
  assert.equal(synodApproved.human_approved, true);
  await assert.rejects(
    () => openMemberSynodConsultation(DB, ownerReady, {
      requestId: 'journey-syn-con-0000008',
      publicSlug: 'photo-refused-syn',
      title: 'Photos are refused.',
      purposeSummary: 'Photos are refused.',
      participationMode: 'PUBLIC',
      photo: 'synod.png'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => openMemberSynodConsultation(DB, ownerReady, {
      requestId: 'journey-syn-con-0000009',
      publicSlug: 'hebrew-refused-syn',
      title: 'Hebrew storefront is refused.',
      purposeSummary: 'Hebrew storefront is refused.',
      participationMode: 'PUBLIC',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => openMemberSynodConsultation(DB, ownerReady, {
      requestId: 'journey-syn-con-0000010',
      publicSlug: 'confess-refused-sy',
      title: 'Confession is refused.',
      purposeSummary: 'This records a confession of a living person.',
      participationMode: 'PUBLIC'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberSynodConsultation(DB, buyer, 'syn-con-missing-consult-0002'),
    (error) => error.status === 404
  );
  const vacantCanonSources = await listMemberCanonSources(DB, buyer);
  assert.equal(vacantCanonSources.state, 'empty');
  assert.equal(vacantCanonSources.is_finding, false);
  assert.equal(vacantCanonSources.legal_advice, false);
  assert.equal(vacantCanonSources.live_email, false);
  assert.equal(vacantCanonSources.legal_copy, 'COUNSEL_COPY_PLACEHOLDER');
  await assert.rejects(
    () => publishMemberCanonSource(DB, buyer, {
      requestId: 'journey-can-src-0000002',
      publicSlug: 'cic-jrny',
      title: 'Code of Canon Law journey',
      jurisdictionLabel: 'Latin Church',
      versionLabel: '1983-demo'
    }),
    (error) => error.status === 403
  );
  const canonLawSource = await publishMemberCanonSource(DB, ownerReady, {
    requestId: 'journey-can-src-0000001',
    publicSlug: 'cic-jrny',
    title: 'Code of Canon Law journey',
    jurisdictionLabel: 'Latin Church',
    versionLabel: '1983-demo'
  });
  assert.equal(canonLawSource.legal_advice, false);
  assert.match(canonLawSource.source_id, /^can-src-/);
  const replayedCanonSource = await publishMemberCanonSource(DB, ownerReady, {
    requestId: 'journey-can-src-0000001',
    publicSlug: 'cic-jrny',
    title: 'Code of Canon Law journey',
    jurisdictionLabel: 'Latin Church',
    versionLabel: '1983-demo'
  });
  assert.equal(replayedCanonSource.idempotent, true);
  const canonSourceDetail = await getMemberCanonSource(DB, buyer, canonLawSource.source_id);
  assert.equal(canonSourceDetail.jurisdiction_label.includes('Latin'), true);
  assert.equal('jurisdiction_label' in (await listMemberCanonSources(DB, buyer)).items[0], false);
  const canonProvision = await addMemberCanonProvision(DB, ownerReady, {
    requestId: 'journey-can-prv-0000001',
    sourceId: canonLawSource.source_id,
    citationLabel: 'c. 515',
    topicLabel: 'parish',
    snippetSummary: 'A parish is a certain community of the Christian faithful.'
  });
  assert.equal(canonProvision.citation_label, 'c. 515');
  const canonProvisionDetail = await getMemberCanonProvision(DB, buyer, canonProvision.provision_id);
  assert.equal(canonProvisionDetail.snippet_summary.includes('parish'), true);
  assert.equal('snippet_summary' in (await listMemberCanonProvisions(DB, buyer)).items[0], false);
  const canonSearch = await searchMemberCanonLaw(DB, ownerReady, {
    requestId: 'journey-can-run-0000001',
    q: 'parish',
    jurisdictionLabel: 'Latin Church'
  });
  assert.equal(canonSearch.result_count, 1);
  const canonSearchDetail = await getMemberCanonSearchRun(DB, buyer, canonSearch.search_run_id);
  assert.equal(canonSearchDetail.query_text, 'parish');
  assert.equal('query_text' in (await listMemberCanonSearchRuns(DB, buyer)).items[0], false);
  const licensedJurisprudence = await publishMemberCanonJurisprudence(DB, ownerReady, {
    requestId: 'journey-can-jur-0000001',
    publicSlug: 'licensed-jrny',
    tribunalLabel: 'Demo Rota',
    decisionDateLabel: '2020-01-15',
    proceduralPosture: 'definitive sentence summary',
    stableLocator: 'rota-jrny-2020-001',
    treatmentSummary: 'Licensed summary only.',
    accessClass: 'LICENSED'
  });
  assert.equal(licensedJurisprudence.status, 'PUBLISHED');
  const privateJurisprudence = await publishMemberCanonJurisprudence(DB, ownerReady, {
    requestId: 'journey-can-jur-0000002',
    publicSlug: 'private-jrny',
    tribunalLabel: 'Local tribunal',
    decisionDateLabel: '2021-03-01',
    proceduralPosture: 'interlocutory',
    stableLocator: 'private-jrny-001',
    treatmentSummary: 'Compartmented private decision.',
    accessClass: 'PRIVATE'
  });
  assert.equal(privateJurisprudence.status, 'COMPARTMENTED');
  assert.equal((await listMemberCanonJurisprudence(DB, buyer)).items.every((row) => row.access_class === 'LICENSED'), true);
  await assert.rejects(
    () => getMemberCanonJurisprudence(DB, buyer, privateJurisprudence.jurisprudence_id),
    (error) => error.status === 404
  );
  const licensedDetail = await getMemberCanonJurisprudence(DB, buyer, licensedJurisprudence.jurisprudence_id);
  assert.equal(licensedDetail.treatment_summary.includes('Licensed'), true);
  assert.equal('treatment_summary' in (await listMemberCanonJurisprudence(DB, buyer)).items[0], false);
  const privateOwnerDetail = await getMemberCanonJurisprudence(DB, ownerReady, privateJurisprudence.jurisprudence_id);
  assert.equal(privateOwnerDetail.access_class, 'PRIVATE');
  const canonLawMatter = await openMemberCanonMatter(DB, ownerReady, {
    requestId: 'journey-can-mat-0000001',
    publicSlug: 'demo-matter-jrny',
    title: 'Journey compliance review',
    documentVersionLabel: 'v1'
  });
  assert.equal(canonLawMatter.status, 'OPEN');
  const canonMatterDetail = await getMemberCanonMatter(DB, buyer, canonLawMatter.matter_id);
  assert.equal(canonMatterDetail.document_version_label, 'v1');
  assert.equal('document_version_label' in (await listMemberCanonMatters(DB, buyer)).items[0], false);
  await assert.rejects(
    () => createMemberCanonFlag(DB, ownerReady, {
      requestId: 'journey-can-flg-0000002',
      matterId: canonLawMatter.matter_id,
      issueSummary: 'Potential parish-statute mismatch',
      evidenceSummary: 'Compared against c. 515 snippet',
      isFinding: true
    }),
    (error) => error.status === 400
  );
  const canonIssueFlag = await createMemberCanonFlag(DB, ownerReady, {
    requestId: 'journey-can-flg-0000001',
    matterId: canonLawMatter.matter_id,
    issueSummary: 'Potential parish-statute mismatch',
    evidenceSummary: 'Compared against c. 515 snippet'
  });
  assert.equal(canonIssueFlag.is_finding, false);
  const canonFlagDetail = await getMemberCanonFlag(DB, buyer, canonIssueFlag.flag_id);
  assert.equal(canonFlagDetail.evidence_summary.includes('515'), true);
  assert.equal('evidence_summary' in (await listMemberCanonFlags(DB, buyer)).items[0], false);
  const disposedCanonFlag = await disposeMemberCanonFlag(DB, ownerReady, {
    requestId: 'journey-can-dsp-0000001',
    flagId: canonIssueFlag.flag_id,
    status: 'DISMISSED'
  });
  assert.equal(disposedCanonFlag.status, 'DISMISSED');
  assert.equal(disposedCanonFlag.is_finding, false);
  await assert.rejects(
    () => publishMemberCanonSource(DB, ownerReady, {
      requestId: 'journey-can-src-0000008',
      publicSlug: 'photo-refused-can',
      title: 'Photos are refused.',
      jurisdictionLabel: 'Latin Church',
      versionLabel: '1983-demo',
      photo: 'canon.png'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => publishMemberCanonSource(DB, ownerReady, {
      requestId: 'journey-can-src-0000009',
      publicSlug: 'hebrew-refused-can',
      title: 'Hebrew storefront is refused.',
      jurisdictionLabel: 'Latin Church',
      versionLabel: '1983-demo',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => publishMemberCanonSource(DB, ownerReady, {
      requestId: 'journey-can-src-0000010',
      publicSlug: 'confess-refused-ca',
      title: 'This records a confession of a living person.',
      jurisdictionLabel: 'Latin Church',
      versionLabel: '1983-demo'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberCanonSource(DB, buyer, 'can-src-missing-source-0002'),
    (error) => error.status === 404
  );
  const vacantHomilyEditions = await listMemberHomilyEditions(DB, buyer);
  assert.equal(vacantHomilyEditions.state, 'empty');
  assert.equal(vacantHomilyEditions.invented_or_conflated, false);
  assert.equal(vacantHomilyEditions.presented_as_doctrine, false);
  assert.equal(vacantHomilyEditions.final_homily, false);
  assert.equal(vacantHomilyEditions.live_email, false);
  assert.equal(vacantHomilyEditions.legal_copy, 'COUNSEL_COPY_PLACEHOLDER');
  await assert.rejects(
    () => publishMemberHomilyEdition(DB, buyer, {
      requestId: 'journey-hom-edt-0000002',
      publicSlug: 'nabre-jrny',
      title: 'NABRE journey',
      languageTag: 'en'
    }),
    (error) => error.status === 403
  );
  const homilyEditionJrny = await publishMemberHomilyEdition(DB, ownerReady, {
    requestId: 'journey-hom-edt-0000001',
    publicSlug: 'nabre-jrny',
    title: 'NABRE journey',
    languageTag: 'en'
  });
  assert.equal(homilyEditionJrny.invented_or_conflated, false);
  assert.match(homilyEditionJrny.edition_id, /^hom-edt-/);
  const replayedHomilyEdition = await publishMemberHomilyEdition(DB, ownerReady, {
    requestId: 'journey-hom-edt-0000001',
    publicSlug: 'nabre-jrny',
    title: 'NABRE journey',
    languageTag: 'en'
  });
  assert.equal(replayedHomilyEdition.idempotent, true);
  const homilyEditionDetail = await getMemberHomilyEdition(DB, buyer, homilyEditionJrny.edition_id);
  assert.equal(homilyEditionDetail.language_tag, 'en');
  assert.equal('language_tag' in (await listMemberHomilyEditions(DB, buyer)).items[0], false);
  await assert.rejects(
    () => addMemberHomilyScripturePassage(DB, ownerReady, {
      requestId: 'journey-hom-scp-0000002',
      editionId: homilyEditionJrny.edition_id,
      citationLabel: 'Jn 1:1',
      verseText: 'Invented text',
      sourceLink: 'https://example.test/jn1-jrny',
      inventedOrConflated: true
    }),
    (error) => error.status === 400
  );
  const homilyScriptureJrny = await addMemberHomilyScripturePassage(DB, ownerReady, {
    requestId: 'journey-hom-scp-0000001',
    editionId: homilyEditionJrny.edition_id,
    citationLabel: 'Jn 1:1',
    lectionaryLabel: 'Christmas Day',
    verseText: 'In the beginning was the Word.',
    sourceLink: 'https://example.test/jn1-jrny'
  });
  assert.equal(homilyScriptureJrny.invented_or_conflated, false);
  const homilyScriptureDetail = await getMemberHomilyScripturePassage(DB, buyer, homilyScriptureJrny.passage_id);
  assert.equal(homilyScriptureDetail.verse_text.includes('Word'), true);
  assert.equal('verse_text' in (await listMemberHomilyScripturePassages(DB, buyer)).items[0], false);
  const homilySearched = await searchMemberHomilyScripture(DB, buyer, 'Jn 1');
  assert.equal(homilySearched.items.length, 1);
  const homilyWorkJrny = await publishMemberHomilyWork(DB, ownerReady, {
    requestId: 'journey-hom-pat-0000001',
    publicSlug: 'augustine-jrny',
    authorLabel: 'Augustine',
    title: 'Tractates on John journey',
    editionLabel: 'Demo edition',
    translatorLabel: 'Demo translator',
    rightsClass: 'PUBLIC_DOMAIN'
  });
  assert.equal(homilyWorkJrny.status, 'PUBLISHED');
  const homilyWorkDetail = await getMemberHomilyWork(DB, buyer, homilyWorkJrny.work_id);
  assert.equal(homilyWorkDetail.translator_label, 'Demo translator');
  assert.equal('translator_label' in (await listMemberHomilyWorks(DB, buyer)).items[0], false);
  const homilyPatristicJrny = await addMemberHomilyPatristicPassage(DB, ownerReady, {
    requestId: 'journey-hom-pps-0000001',
    workId: homilyWorkJrny.work_id,
    locatorLabel: 'Tractate 1.1',
    themeLabel: 'Incarnation',
    passageSummary: 'Reflection on the Word made flesh.',
    qualificationNote: 'Historical commentary, not magisterial text.'
  });
  const homilyPatristicDetail = await getMemberHomilyPatristicPassage(DB, buyer, homilyPatristicJrny.passage_id);
  assert.equal(homilyPatristicDetail.passage_summary.includes('Word'), true);
  assert.equal('passage_summary' in (await listMemberHomilyPatristicPassages(DB, buyer)).items[0], false);
  const homilyPatristicSearched = await searchMemberHomilyPatristics(DB, buyer, 'Incarnation');
  assert.equal(homilyPatristicSearched.items.length, 1);
  await assert.rejects(
    () => reviewMemberHomilyContext(DB, ownerReady, {
      requestId: 'journey-hom-ctx-0000002',
      publicSlug: 'demo-context-jrny',
      title: 'Historical setting',
      contextSummary: 'First-century Judea',
      sourceCitation: 'Demo handbook',
      limitationsSummary: 'Summary only',
      presentedAsDoctrine: true,
      humanReviewed: true
    }),
    (error) => error.status === 400
  );
  const homilyContextJrny = await reviewMemberHomilyContext(DB, ownerReady, {
    requestId: 'journey-hom-ctx-0000001',
    publicSlug: 'demo-context-jrny',
    title: 'Historical setting',
    contextSummary: 'First-century Judea',
    sourceCitation: 'Demo handbook p. 12',
    limitationsSummary: 'Interpretive assistance only',
    humanReviewed: true
  });
  assert.equal(homilyContextJrny.presented_as_doctrine, false);
  const homilyContextDetail = await getMemberHomilyContext(DB, buyer, homilyContextJrny.context_entry_id);
  assert.equal(homilyContextDetail.context_summary.includes('Judea'), true);
  assert.equal('context_summary' in (await listMemberHomilyContext(DB, buyer)).items[0], false);
  const homilyPacketJrny = await createMemberHomilyPacket(DB, ownerReady, {
    requestId: 'journey-hom-pkt-0000001',
    publicSlug: 'christmas-jrny',
    title: 'Christmas Day packet journey',
    scripturePassageId: homilyScriptureJrny.passage_id,
    patristicPassageId: homilyPatristicJrny.passage_id,
    contextEntryId: homilyContextJrny.context_entry_id
  });
  assert.equal(homilyPacketJrny.presented_as_doctrine, false);
  const homilyPacketDetail = await getMemberHomilyPacket(DB, buyer, homilyPacketJrny.packet_id);
  assert.equal(homilyPacketDetail.scripture_passage_id, homilyScriptureJrny.passage_id);
  assert.equal('scripture_passage_id' in (await listMemberHomilyPackets(DB, buyer)).items[0], false);
  await assert.rejects(
    () => publishMemberHomilyEdition(DB, ownerReady, {
      requestId: 'journey-hom-edt-0000008',
      publicSlug: 'photo-refused-hom',
      title: 'Photos are refused.',
      languageTag: 'en',
      photo: 'homily.png'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => publishMemberHomilyEdition(DB, ownerReady, {
      requestId: 'journey-hom-edt-0000009',
      publicSlug: 'hebrew-refused-hom',
      title: 'Hebrew storefront is refused.',
      languageTag: 'en',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => publishMemberHomilyEdition(DB, ownerReady, {
      requestId: 'journey-hom-edt-0000010',
      publicSlug: 'confess-refused-hm',
      title: 'This records a confession of a living person.',
      languageTag: 'en'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberHomilyEdition(DB, buyer, 'hom-edt-missing-edition-0002'),
    (error) => error.status === 404
  );
  const vacantLiturgyNorms = await listMemberLiturgyNorms(DB, buyer);
  assert.equal(vacantLiturgyNorms.state, 'empty');
  assert.equal(vacantLiturgyNorms.silent_jurisdiction, false);
  assert.equal(vacantLiturgyNorms.validity_guaranteed, false);
  assert.equal(vacantLiturgyNorms.live_email, false);
  assert.equal(vacantLiturgyNorms.legal_copy, 'COUNSEL_COPY_PLACEHOLDER');
  await assert.rejects(
    () => publishMemberLiturgyNorm(DB, buyer, {
      requestId: 'journey-lit-nrm-0000002',
      publicSlug: 'girm-jrny',
      title: 'GIRM journey excerpt',
      celebrationLabel: 'Sunday Mass',
      riteLabel: 'Roman Rite',
      jurisdictionLabel: 'United States',
      editionLabel: '2011',
      authorityLabel: 'USCCB demo'
    }),
    (error) => error.status === 403
  );
  const liturgyNormJrny = await publishMemberLiturgyNorm(DB, ownerReady, {
    requestId: 'journey-lit-nrm-0000001',
    publicSlug: 'girm-jrny',
    title: 'GIRM journey excerpt',
    celebrationLabel: 'Sunday Mass',
    riteLabel: 'Roman Rite',
    jurisdictionLabel: 'United States',
    editionLabel: '2011',
    authorityLabel: 'USCCB demo'
  });
  assert.equal(liturgyNormJrny.silent_jurisdiction, false);
  assert.match(liturgyNormJrny.norm_id, /^lit-nrm-/);
  const replayedLiturgyNorm = await publishMemberLiturgyNorm(DB, ownerReady, {
    requestId: 'journey-lit-nrm-0000001',
    publicSlug: 'girm-jrny',
    title: 'GIRM journey excerpt',
    celebrationLabel: 'Sunday Mass',
    riteLabel: 'Roman Rite',
    jurisdictionLabel: 'United States',
    editionLabel: '2011',
    authorityLabel: 'USCCB demo'
  });
  assert.equal(replayedLiturgyNorm.idempotent, true);
  const liturgyNormDetail = await getMemberLiturgyNorm(DB, buyer, liturgyNormJrny.norm_id);
  assert.equal(liturgyNormDetail.jurisdiction_label, 'United States');
  assert.equal('jurisdiction_label' in (await listMemberLiturgyNorms(DB, buyer)).items[0], false);
  const liturgyPassageJrny = await addMemberLiturgyPassage(DB, ownerReady, {
    requestId: 'journey-lit-rbc-0000001',
    normId: liturgyNormJrny.norm_id,
    locatorLabel: 'n. 43',
    passageSummary: 'The faithful kneel after the Agnus Dei.',
    limitationsSummary: 'Local adaptations may apply'
  });
  const liturgyPassageDetail = await getMemberLiturgyPassage(DB, buyer, liturgyPassageJrny.passage_id);
  assert.equal(liturgyPassageDetail.passage_summary.includes('kneel'), true);
  assert.equal('passage_summary' in (await listMemberLiturgyPassages(DB, buyer)).items[0], false);
  const liturgySearched = await searchMemberLiturgyNorms(DB, buyer, {
    celebrationLabel: 'Sunday Mass',
    riteLabel: 'Roman Rite',
    jurisdictionLabel: 'United States'
  });
  assert.equal(liturgySearched.items.length, 1);
  await assert.rejects(
    () => runMemberLiturgyApplicability(DB, ownerReady, {
      requestId: 'journey-lit-app-0000002',
      celebrationLabel: 'Sunday Mass',
      riteLabel: 'Roman Rite',
      jurisdictionLabel: 'United States',
      dateLabel: '2026-12-06',
      silentJurisdiction: true
    }),
    (error) => error.status === 400
  );
  const liturgyRunJrny = await runMemberLiturgyApplicability(DB, ownerReady, {
    requestId: 'journey-lit-app-0000001',
    celebrationLabel: 'Sunday Mass',
    riteLabel: 'Roman Rite',
    jurisdictionLabel: 'United States',
    dateLabel: '2026-12-06'
  });
  assert.equal(liturgyRunJrny.status, 'CANDIDATE');
  assert.equal(liturgyRunJrny.human_confirmed, false);
  const liturgyRunDetail = await getMemberLiturgyRun(DB, buyer, liturgyRunJrny.applicability_run_id);
  assert.equal(liturgyRunDetail.date_label, '2026-12-06');
  assert.equal('date_label' in (await listMemberLiturgyRuns(DB, buyer)).items[0], false);
  const liturgyConfirmedJrny = await confirmMemberLiturgyApplicability(DB, ownerReady, {
    requestId: 'journey-lit-cnf-0000001',
    applicabilityRunId: liturgyRunJrny.applicability_run_id,
    humanConfirmed: true
  });
  assert.equal(liturgyConfirmedJrny.status, 'CONFIRMED');
  const liturgyPlanJrny = await createMemberLiturgyPlan(DB, ownerReady, {
    requestId: 'journey-lit-pln-0000001',
    publicSlug: 'sunday-plan-jrny',
    title: 'Sunday Mass plan journey',
    celebrationLabel: 'Sunday Mass'
  });
  assert.equal(liturgyPlanJrny.validity_guaranteed, false);
  const liturgyPlanDetail = await getMemberLiturgyPlan(DB, buyer, liturgyPlanJrny.plan_id);
  assert.equal(liturgyPlanDetail.celebration_label, 'Sunday Mass');
  assert.equal('celebration_label' in (await listMemberLiturgyPlans(DB, buyer)).items[0], false);
  const liturgyItemJrny = await addMemberLiturgyItem(DB, ownerReady, {
    requestId: 'journey-lit-itm-0000001',
    planId: liturgyPlanJrny.plan_id,
    itemSummary: 'Prepare altar books'
  });
  const liturgyItemDetail = await getMemberLiturgyItem(DB, buyer, liturgyItemJrny.item_id);
  assert.equal(liturgyItemDetail.item_summary.includes('altar'), true);
  assert.equal('item_summary' in (await listMemberLiturgyItems(DB, buyer)).items[0], false);
  assert.equal('assignee_subject' in liturgyItemDetail, false);
  await assert.rejects(
    () => approveMemberLiturgyPlan(DB, ownerReady, {
      requestId: 'journey-lit-apr-0000002',
      planId: liturgyPlanJrny.plan_id,
      validityGuaranteed: true
    }),
    (error) => error.status === 400
  );
  const liturgyApprovedJrny = await approveMemberLiturgyPlan(DB, ownerReady, {
    requestId: 'journey-lit-apr-0000001',
    planId: liturgyPlanJrny.plan_id
  });
  assert.equal(liturgyApprovedJrny.status, 'APPROVED');
  assert.equal(liturgyApprovedJrny.validity_guaranteed, false);
  await assert.rejects(
    () => publishMemberLiturgyNorm(DB, ownerReady, {
      requestId: 'journey-lit-nrm-0000008',
      publicSlug: 'photo-refused-lit',
      title: 'Photos are refused.',
      celebrationLabel: 'Sunday Mass',
      riteLabel: 'Roman Rite',
      jurisdictionLabel: 'United States',
      editionLabel: '2011',
      authorityLabel: 'USCCB demo',
      photo: 'rubric.png'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => publishMemberLiturgyNorm(DB, ownerReady, {
      requestId: 'journey-lit-nrm-0000009',
      publicSlug: 'hebrew-refused-lit',
      title: 'Hebrew storefront is refused.',
      celebrationLabel: 'Sunday Mass',
      riteLabel: 'Roman Rite',
      jurisdictionLabel: 'United States',
      editionLabel: '2011',
      authorityLabel: 'USCCB demo',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => publishMemberLiturgyNorm(DB, ownerReady, {
      requestId: 'journey-lit-nrm-0000010',
      publicSlug: 'confess-refused-lt',
      title: 'This records a confession of a living person.',
      celebrationLabel: 'Sunday Mass',
      riteLabel: 'Roman Rite',
      jurisdictionLabel: 'United States',
      editionLabel: '2011',
      authorityLabel: 'USCCB demo'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberLiturgyNorm(DB, buyer, 'lit-nrm-missing-norm-0000002'),
    (error) => error.status === 404
  );
  const vacantMusicWorks = await listMemberSacredMusicWorks(DB, buyer);
  assert.equal(vacantMusicWorks.state, 'empty');
  assert.equal(vacantMusicWorks.public_roster, false);
  assert.equal(vacantMusicWorks.performance_scored, false);
  assert.equal(vacantMusicWorks.live_email, false);
  assert.equal(vacantMusicWorks.legal_copy, 'COUNSEL_COPY_PLACEHOLDER');
  await assert.rejects(
    () => catalogMemberSacredMusicWork(DB, buyer, {
      requestId: 'journey-mus-wrk-0000002',
      publicSlug: 'ave-maria-jrny',
      title: 'Ave Maria journey',
      composerLabel: 'Schubert',
      editionLabel: 'Demo edition',
      rightsStatus: 'LICENSED',
      liturgicalApproval: 'APPROVED'
    }),
    (error) => error.status === 403
  );
  const musicWorkJrny = await catalogMemberSacredMusicWork(DB, ownerReady, {
    requestId: 'journey-mus-wrk-0000001',
    publicSlug: 'ave-maria-jrny',
    title: 'Ave Maria journey',
    composerLabel: 'Schubert',
    editionLabel: 'Demo edition',
    rightsStatus: 'LICENSED',
    liturgicalApproval: 'APPROVED'
  });
  assert.equal(musicWorkJrny.public_roster, false);
  assert.match(musicWorkJrny.work_id, /^mus-wrk-/);
  const replayedMusicWork = await catalogMemberSacredMusicWork(DB, ownerReady, {
    requestId: 'journey-mus-wrk-0000001',
    publicSlug: 'ave-maria-jrny',
    title: 'Ave Maria journey',
    composerLabel: 'Schubert',
    editionLabel: 'Demo edition',
    rightsStatus: 'LICENSED',
    liturgicalApproval: 'APPROVED'
  });
  assert.equal(replayedMusicWork.idempotent, true);
  const musicWorkDetail = await getMemberSacredMusicWork(DB, buyer, musicWorkJrny.work_id);
  assert.equal(musicWorkDetail.edition_label, 'Demo edition');
  assert.equal('edition_label' in (await listMemberSacredMusicWorks(DB, buyer)).items[0], false);
  const musicPlanJrny = await createMemberSacredMusicPlan(DB, ownerReady, {
    requestId: 'journey-mus-pln-0000001',
    publicSlug: 'sunday-music-jrny',
    title: 'Sunday music plan journey',
    celebrationLabel: 'Sunday Mass',
    workId: musicWorkJrny.work_id
  });
  assert.equal(musicPlanJrny.status, 'APPROVED');
  const replayedMusicPlan = await createMemberSacredMusicPlan(DB, ownerReady, {
    requestId: 'journey-mus-pln-0000001',
    publicSlug: 'sunday-music-jrny',
    title: 'Sunday music plan journey',
    celebrationLabel: 'Sunday Mass',
    workId: musicWorkJrny.work_id
  });
  assert.equal(replayedMusicPlan.idempotent, true);
  const musicPlanDetail = await getMemberSacredMusicPlan(DB, buyer, musicPlanJrny.plan_id);
  assert.equal(musicPlanDetail.celebration_label, 'Sunday Mass');
  assert.equal('celebration_label' in (await listMemberSacredMusicPlans(DB, buyer)).items[0], false);
  await assert.rejects(
    () => createMemberSacredMusicResource(DB, ownerReady, {
      requestId: 'journey-mus-res-0000002',
      planId: musicPlanJrny.plan_id,
      resourceType: 'PART_PACKET',
      rightsAuthorized: false,
      accessibleAlternative: 'Large-print part packet.',
      watermarkOrExpiryNote: 'Expires after the season.',
      humanReviewed: true
    }),
    (error) => error.status === 400
  );
  const musicResourceJrny = await createMemberSacredMusicResource(DB, ownerReady, {
    requestId: 'journey-mus-res-0000001',
    planId: musicPlanJrny.plan_id,
    resourceType: 'PART_PACKET',
    rightsAuthorized: true,
    accessibleAlternative: 'Large-print part packet.',
    watermarkOrExpiryNote: 'Expires after the season.',
    humanReviewed: true
  });
  assert.equal(musicResourceJrny.rights_authorized, true);
  const replayedMusicResource = await createMemberSacredMusicResource(DB, ownerReady, {
    requestId: 'journey-mus-res-0000001',
    planId: musicPlanJrny.plan_id,
    resourceType: 'PART_PACKET',
    rightsAuthorized: true,
    accessibleAlternative: 'Large-print part packet.',
    watermarkOrExpiryNote: 'Expires after the season.',
    humanReviewed: true
  });
  assert.equal(replayedMusicResource.idempotent, true);
  const musicResourceDetail = await getMemberSacredMusicResource(DB, buyer, musicResourceJrny.resource_id);
  assert.equal(musicResourceDetail.accessible_alternative.includes('Large-print'), true);
  assert.equal('accessible_alternative' in (await listMemberSacredMusicResources(DB, buyer)).items[0], false);
  await assert.rejects(
    () => openMemberSacredMusicEnsemble(DB, ownerReady, {
      requestId: 'journey-mus-ens-0000002',
      publicSlug: 'public-roster-jrny',
      title: 'Public roster is refused',
      publicRoster: true
    }),
    (error) => error.status === 400
  );
  const musicEnsembleJrny = await openMemberSacredMusicEnsemble(DB, ownerReady, {
    requestId: 'journey-mus-ens-0000001',
    publicSlug: 'parish-choir-jrny',
    title: 'Parish choir journey'
  });
  assert.equal(musicEnsembleJrny.public_roster, false);
  const replayedMusicEnsemble = await openMemberSacredMusicEnsemble(DB, ownerReady, {
    requestId: 'journey-mus-ens-0000001',
    publicSlug: 'parish-choir-jrny',
    title: 'Parish choir journey'
  });
  assert.equal(replayedMusicEnsemble.idempotent, true);
  const musicEnsembleDetail = await getMemberSacredMusicEnsemble(DB, buyer, musicEnsembleJrny.ensemble_id);
  assert.equal(musicEnsembleDetail.title, 'Parish choir journey');
  await assert.rejects(
    () => scheduleMemberSacredMusicRehearsal(DB, ownerReady, {
      requestId: 'journey-mus-reh-0000002',
      ensembleId: musicEnsembleJrny.ensemble_id,
      planId: musicPlanJrny.plan_id,
      scheduleLabel: 'Thursday 7pm',
      assignedPartLabel: 'Soprano',
      performanceScored: true
    }),
    (error) => error.status === 400
  );
  const musicRehearsalJrny = await scheduleMemberSacredMusicRehearsal(DB, ownerReady, {
    requestId: 'journey-mus-reh-0000001',
    ensembleId: musicEnsembleJrny.ensemble_id,
    planId: musicPlanJrny.plan_id,
    scheduleLabel: 'Thursday 7pm',
    assignedPartLabel: 'Soprano'
  });
  assert.equal(musicRehearsalJrny.performance_scored, false);
  const replayedMusicRehearsal = await scheduleMemberSacredMusicRehearsal(DB, ownerReady, {
    requestId: 'journey-mus-reh-0000001',
    ensembleId: musicEnsembleJrny.ensemble_id,
    planId: musicPlanJrny.plan_id,
    scheduleLabel: 'Thursday 7pm',
    assignedPartLabel: 'Soprano'
  });
  assert.equal(replayedMusicRehearsal.idempotent, true);
  const musicRehearsalDetail = await getMemberSacredMusicRehearsal(DB, buyer, musicRehearsalJrny.rehearsal_id);
  assert.equal(musicRehearsalDetail.assigned_part_label, 'Soprano');
  assert.equal('assigned_part_label' in (await listMemberSacredMusicRehearsals(DB, buyer)).items[0], false);
  await assert.rejects(
    () => catalogMemberSacredMusicWork(DB, ownerReady, {
      requestId: 'journey-mus-wrk-0000008',
      publicSlug: 'photo-refused-mus',
      title: 'Photos are refused.',
      composerLabel: 'Schubert',
      editionLabel: 'Demo edition',
      rightsStatus: 'LICENSED',
      liturgicalApproval: 'APPROVED',
      photo: 'score.png'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => catalogMemberSacredMusicWork(DB, ownerReady, {
      requestId: 'journey-mus-wrk-0000009',
      publicSlug: 'hebrew-refused-mus',
      title: 'Hebrew storefront is refused.',
      composerLabel: 'Schubert',
      editionLabel: 'Demo edition',
      rightsStatus: 'LICENSED',
      liturgicalApproval: 'APPROVED',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => catalogMemberSacredMusicWork(DB, ownerReady, {
      requestId: 'journey-mus-wrk-0000010',
      publicSlug: 'confess-refused-mu',
      title: 'This records a confession of a living person.',
      composerLabel: 'Schubert',
      editionLabel: 'Demo edition',
      rightsStatus: 'LICENSED',
      liturgicalApproval: 'APPROVED'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => catalogMemberSacredMusicWork(DB, ownerReady, {
      requestId: 'journey-mus-wrk-0000011',
      publicSlug: 'auto-refused-music',
      title: 'Autonomous theology is refused.',
      composerLabel: 'Schubert',
      editionLabel: 'Demo edition',
      rightsStatus: 'LICENSED',
      liturgicalApproval: 'APPROVED',
      autonomous: true
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberSacredMusicWork(DB, buyer, 'mus-wrk-missing-work-0000002'),
    (error) => error.status === 404
  );
  const vacantJournalEntries = await listMemberJournalEntries(DB, buyer);
  assert.equal(vacantJournalEntries.state, 'empty');
  assert.equal(vacantJournalEntries.plaintext_retained, false);
  assert.equal(vacantJournalEntries.server_can_read_plaintext, false);
  assert.equal(vacantJournalEntries.punitive_streak, false);
  assert.equal(vacantJournalEntries.live_email, false);
  assert.equal(vacantJournalEntries.legal_copy, 'COUNSEL_COPY_PLACEHOLDER');
  await assert.rejects(
    () => createMemberJournalEntry(DB, buyer, {
      requestId: 'journey-frm-ent-0000002',
      ciphertextBlob: 'Y2lwaGVyLWpybnktZW50cnktMDAx',
      keyEnvelope: 'ZW52ZWxvcGUtam91cm5leS0wMDE',
      plaintext: 'secret prayer notes'
    }),
    (error) => error.status === 400
  );
  const journalEntryJrny = await createMemberJournalEntry(DB, buyer, {
    requestId: 'journey-frm-ent-0000001',
    ciphertextBlob: 'Y2lwaGVyLWpybnktZW50cnktMDAx',
    keyEnvelope: 'ZW52ZWxvcGUtam91cm5leS0wMDE'
  });
  assert.equal(journalEntryJrny.plaintext_retained, false);
  assert.equal(journalEntryJrny.server_can_read_plaintext, false);
  assert.match(journalEntryJrny.entry_id, /^frm-ent-/);
  const replayedJournalEntry = await createMemberJournalEntry(DB, buyer, {
    requestId: 'journey-frm-ent-0000001',
    ciphertextBlob: 'Y2lwaGVyLWpybnktZW50cnktMDAx',
    keyEnvelope: 'ZW52ZWxvcGUtam91cm5leS0wMDE'
  });
  assert.equal(replayedJournalEntry.idempotent, true);
  await assert.rejects(
    () => getMemberJournalEntry(DB, ownerReady, journalEntryJrny.entry_id),
    (error) => error.status === 404
  );
  const journalEntryDetail = await getMemberJournalEntry(DB, buyer, journalEntryJrny.entry_id);
  assert.equal(journalEntryDetail.ciphertext_blob, 'Y2lwaGVyLWpybnktZW50cnktMDAx');
  assert.equal('ciphertext_blob' in (await listMemberJournalEntries(DB, buyer)).items[0], false);
  const journalSealedJrny = await sealMemberJournalEntry(DB, buyer, {
    requestId: 'journey-frm-sel-0000001',
    entryId: journalEntryJrny.entry_id
  });
  assert.equal(journalSealedJrny.sealed, true);
  await assert.rejects(
    () => addMemberJournalReadingItem(DB, buyer, {
      requestId: 'journey-frm-rdg-0000002',
      title: 'Introduction to the Devout Life',
      sourceLabel: 'St. Francis de Sales',
      publicMetadataLeaked: true
    }),
    (error) => error.status === 400
  );
  const journalReadingJrny = await addMemberJournalReadingItem(DB, buyer, {
    requestId: 'journey-frm-rdg-0000001',
    title: 'Devout Life journey',
    sourceLabel: 'St. Francis de Sales',
    privateNoteSummary: 'Private queue only'
  });
  assert.equal(journalReadingJrny.public_metadata_leaked, false);
  const replayedJournalReading = await addMemberJournalReadingItem(DB, buyer, {
    requestId: 'journey-frm-rdg-0000001',
    title: 'Devout Life journey',
    sourceLabel: 'St. Francis de Sales',
    privateNoteSummary: 'Private queue only'
  });
  assert.equal(replayedJournalReading.idempotent, true);
  const journalReadingDetail = await getMemberJournalReadingItem(DB, buyer, journalReadingJrny.reading_item_id);
  assert.equal(journalReadingDetail.private_note_summary, 'Private queue only');
  assert.equal('private_note_summary' in (await listMemberJournalReading(DB, buyer)).items[0], false);
  const journalProgressJrny = await updateMemberJournalProgress(DB, buyer, {
    requestId: 'journey-frm-prg-0000001',
    readingItemId: journalReadingJrny.reading_item_id,
    progressPercent: 40
  });
  assert.equal(journalProgressJrny.progress_percent, 40);
  const replayedJournalProgress = await updateMemberJournalProgress(DB, buyer, {
    requestId: 'journey-frm-prg-0000001',
    readingItemId: journalReadingJrny.reading_item_id,
    progressPercent: 40
  });
  assert.equal(replayedJournalProgress.idempotent, true);
  const journalProgressDetail = await getMemberJournalProgress(DB, buyer, journalProgressJrny.progress_id);
  assert.equal(journalProgressDetail.progress_percent, 40);
  assert.equal('progress_percent' in (await listMemberJournalProgress(DB, buyer)).items[0], false);
  await assert.rejects(
    () => createMemberJournalGoal(DB, buyer, {
      requestId: 'journey-frm-gol-0000002',
      title: 'Daily examen journey',
      goalSummary: 'Practice nightly examen',
      spiritualState: 'advanced'
    }),
    (error) => error.status === 400
  );
  const journalGoalJrny = await createMemberJournalGoal(DB, buyer, {
    requestId: 'journey-frm-gol-0000001',
    title: 'Daily examen journey',
    goalSummary: 'Practice nightly examen'
  });
  assert.equal(journalGoalJrny.punitive_streak, false);
  assert.equal(journalGoalJrny.spiritual_state_inferred, false);
  const replayedJournalGoal = await createMemberJournalGoal(DB, buyer, {
    requestId: 'journey-frm-gol-0000001',
    title: 'Daily examen journey',
    goalSummary: 'Practice nightly examen'
  });
  assert.equal(replayedJournalGoal.idempotent, true);
  const journalGoalDetail = await getMemberJournalGoal(DB, buyer, journalGoalJrny.goal_id);
  assert.equal(journalGoalDetail.goal_summary, 'Practice nightly examen');
  assert.equal('goal_summary' in (await listMemberJournalGoals(DB, buyer)).items[0], false);
  const journalCheckinJrny = await checkinMemberJournalGoal(DB, buyer, {
    requestId: 'journey-frm-chk-0000001',
    goalId: journalGoalJrny.goal_id,
    checkinSummary: 'Completed examen on Monday'
  });
  assert.equal(journalCheckinJrny.status, 'RECORDED');
  const replayedJournalCheckin = await checkinMemberJournalGoal(DB, buyer, {
    requestId: 'journey-frm-chk-0000001',
    goalId: journalGoalJrny.goal_id,
    checkinSummary: 'Completed examen on Monday'
  });
  assert.equal(replayedJournalCheckin.idempotent, true);
  const journalCheckinDetail = await getMemberJournalCheckin(DB, buyer, journalCheckinJrny.checkin_id);
  assert.equal(journalCheckinDetail.checkin_summary, 'Completed examen on Monday');
  assert.equal('checkin_summary' in (await listMemberJournalCheckins(DB, buyer)).items[0], false);
  const journalCompletedJrny = await updateMemberJournalGoalStatus(DB, buyer, {
    requestId: 'journey-frm-sts-0000001',
    goalId: journalGoalJrny.goal_id,
    status: 'COMPLETED'
  });
  assert.equal(journalCompletedJrny.status, 'COMPLETED');
  await assert.rejects(
    () => createMemberJournalEntry(DB, buyer, {
      requestId: 'journey-frm-ent-0000008',
      ciphertextBlob: 'Y2lwaGVyLXBob3RvLXJlZnVzZWQwMDE',
      keyEnvelope: 'ZW52ZWxvcGUtcGhvdG8tMDAx',
      photo: 'journal.png'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => createMemberJournalEntry(DB, buyer, {
      requestId: 'journey-frm-ent-0000009',
      ciphertextBlob: 'Y2lwaGVyLWhlYnJldy1yZWZ1c2UwMDE',
      keyEnvelope: 'ZW52ZWxvcGUtaGVicmV3LTAwMQ',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => addMemberJournalReadingItem(DB, buyer, {
      requestId: 'journey-frm-rdg-0000010',
      title: 'This records a confession of a living person.',
      sourceLabel: 'St. Francis de Sales'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => createMemberJournalGoal(DB, buyer, {
      requestId: 'journey-frm-gol-0000011',
      title: 'Autonomous theology is refused.',
      goalSummary: 'Practice nightly examen',
      autonomous: true
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberJournalEntry(DB, buyer, 'frm-ent-missing-entry-0000002'),
    (error) => error.status === 404
  );
  const vacantEvangelResources = await listMemberEvangelResources(DB, buyer);
  assert.equal(vacantEvangelResources.state, 'empty');
  assert.equal(vacantEvangelResources.ranking_inferred, false);
  assert.equal(vacantEvangelResources.fabricated_answer, false);
  assert.equal(vacantEvangelResources.emergency_dispatch, false);
  assert.equal(vacantEvangelResources.live_email, false);
  assert.equal(vacantEvangelResources.legal_copy, 'COUNSEL_COPY_PLACEHOLDER');
  await assert.rejects(
    () => publishMemberEvangelResource(DB, ownerReady, {
      requestId: 'journey-eva-res-0000002',
      publicSlug: 'seeker-guide-jrny',
      title: 'A seeker guide',
      audienceLabel: 'Inquirers',
      languageLabel: 'English',
      accessibilityLabel: 'Large print',
      sourceLabel: 'Catechism of the Catholic Church',
      datedLabel: '2024 edition',
      rankingInferred: true
    }),
    (error) => error.status === 400
  );
  const evangelResourceJrny = await publishMemberEvangelResource(DB, ownerReady, {
    requestId: 'journey-eva-res-0000001',
    publicSlug: 'seeker-guide-jrny',
    title: 'A seeker guide',
    audienceLabel: 'Inquirers',
    languageLabel: 'English',
    accessibilityLabel: 'Large print',
    sourceLabel: 'Catechism of the Catholic Church',
    datedLabel: '2024 edition'
  });
  assert.equal(evangelResourceJrny.status, 'APPROVED');
  assert.equal(evangelResourceJrny.ranking_inferred, false);
  assert.match(evangelResourceJrny.resource_id, /^eva-res-/);
  const replayedEvangelResource = await publishMemberEvangelResource(DB, ownerReady, {
    requestId: 'journey-eva-res-0000001',
    publicSlug: 'seeker-guide-jrny',
    title: 'A seeker guide',
    audienceLabel: 'Inquirers',
    languageLabel: 'English',
    accessibilityLabel: 'Large print',
    sourceLabel: 'Catechism of the Catholic Church',
    datedLabel: '2024 edition'
  });
  assert.equal(replayedEvangelResource.idempotent, true);
  const evangelResourceDetail = await getMemberEvangelResource(DB, buyer, evangelResourceJrny.resource_id);
  assert.equal(evangelResourceDetail.dated_label, '2024 edition');
  assert.equal('dated_label' in (await listMemberEvangelResources(DB, buyer)).items[0], false);
  await assert.rejects(
    () => publishMemberEvangelResource(DB, buyer, {
      requestId: 'journey-eva-res-0000003',
      publicSlug: 'buyer-guide-jrny',
      title: 'Buyer cannot publish',
      audienceLabel: 'Inquirers',
      languageLabel: 'English',
      accessibilityLabel: 'Large print',
      sourceLabel: 'Catechism of the Catholic Church',
      datedLabel: '2024 edition'
    }),
    (error) => error.status === 403
  );
  const evangelQuestionJrny = await openMemberEvangelQuestion(DB, buyer, {
    requestId: 'journey-eva-qst-0000001',
    publicSlug: 'why-suffering-jrny',
    questionText: 'Why does God allow suffering?'
  });
  assert.equal(evangelQuestionJrny.status, 'OPEN');
  assert.match(evangelQuestionJrny.question_id, /^eva-qst-/);
  const replayedEvangelQuestion = await openMemberEvangelQuestion(DB, buyer, {
    requestId: 'journey-eva-qst-0000001',
    publicSlug: 'why-suffering-jrny',
    questionText: 'Why does God allow suffering?'
  });
  assert.equal(replayedEvangelQuestion.idempotent, true);
  const evangelQuestionDetail = await getMemberEvangelQuestion(DB, ownerReady, evangelQuestionJrny.question_id);
  assert.equal(evangelQuestionDetail.question_text, 'Why does God allow suffering?');
  assert.equal('question_text' in (await listMemberEvangelQuestions(DB, buyer)).items[0], false);
  await assert.rejects(
    () => createMemberEvangelPacket(DB, ownerReady, {
      requestId: 'journey-eva-pkt-0000002',
      questionId: evangelQuestionJrny.question_id,
      citedSourceLabel: 'CCC 309',
      competingQualification: 'Some answers overclaim certainty.',
      contextualQualification: 'This cites the Catechism, not a private revelation.',
      fabricatedAnswer: true
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => createMemberEvangelPacket(DB, buyer, {
      requestId: 'journey-eva-pkt-0000003',
      questionId: evangelQuestionJrny.question_id,
      citedSourceLabel: 'CCC 309',
      competingQualification: 'Some answers overclaim certainty.',
      contextualQualification: 'This cites the Catechism, not a private revelation.'
    }),
    (error) => error.status === 403
  );
  const evangelPacketJrny = await createMemberEvangelPacket(DB, ownerReady, {
    requestId: 'journey-eva-pkt-0000001',
    questionId: evangelQuestionJrny.question_id,
    citedSourceLabel: 'CCC 309',
    competingQualification: 'Some answers overclaim certainty.',
    contextualQualification: 'This cites the Catechism, not a private revelation.'
  });
  assert.equal(evangelPacketJrny.status, 'READY_FOR_REVIEW');
  assert.equal(evangelPacketJrny.fabricated_answer, false);
  assert.match(evangelPacketJrny.packet_id, /^eva-pkt-/);
  const replayedEvangelPacket = await createMemberEvangelPacket(DB, ownerReady, {
    requestId: 'journey-eva-pkt-0000001',
    questionId: evangelQuestionJrny.question_id,
    citedSourceLabel: 'CCC 309',
    competingQualification: 'Some answers overclaim certainty.',
    contextualQualification: 'This cites the Catechism, not a private revelation.'
  });
  assert.equal(replayedEvangelPacket.idempotent, true);
  await assert.rejects(
    () => publishMemberEvangelPacket(DB, ownerReady, {
      requestId: 'journey-eva-pub-0000002',
      packetId: evangelPacketJrny.packet_id,
      humanReviewed: false
    }),
    (error) => error.status === 400
  );
  const evangelPublishedJrny = await publishMemberEvangelPacket(DB, ownerReady, {
    requestId: 'journey-eva-pub-0000001',
    packetId: evangelPacketJrny.packet_id,
    humanReviewed: true
  });
  assert.equal(evangelPublishedJrny.status, 'PUBLISHED');
  const evangelPacketDetail = await getMemberEvangelPacket(DB, buyer, evangelPacketJrny.packet_id);
  assert.equal(evangelPacketDetail.competing_qualification, 'Some answers overclaim certainty.');
  assert.equal('competing_qualification' in (await listMemberEvangelPackets(DB, buyer)).items[0], false);
  const evangelContactJrny = await registerMemberEvangelContact(DB, ownerReady, {
    requestId: 'journey-eva-ctc-0000001',
    publicSlug: 'parish-office-jrny',
    displayName: 'Parish office',
    contactChannel: 'IN_APP parish office',
    verified: true,
    nonemergencyWarning: 'This is not emergency dispatch. EMERGENCY_NOTICE_PLACEHOLDER'
  });
  assert.equal(evangelContactJrny.status, 'ACTIVE');
  assert.equal(evangelContactJrny.emergency_dispatch, false);
  assert.match(evangelContactJrny.contact_id, /^eva-ctc-/);
  const replayedEvangelContact = await registerMemberEvangelContact(DB, ownerReady, {
    requestId: 'journey-eva-ctc-0000001',
    publicSlug: 'parish-office-jrny',
    displayName: 'Parish office',
    contactChannel: 'IN_APP parish office',
    verified: true,
    nonemergencyWarning: 'This is not emergency dispatch. EMERGENCY_NOTICE_PLACEHOLDER'
  });
  assert.equal(replayedEvangelContact.idempotent, true);
  await assert.rejects(
    () => registerMemberEvangelContact(DB, ownerReady, {
      requestId: 'journey-eva-ctc-0000002',
      publicSlug: 'unverified-office-jrny',
      displayName: 'Unverified office',
      contactChannel: 'IN_APP parish office',
      verified: false,
      nonemergencyWarning: 'This is not emergency dispatch. EMERGENCY_NOTICE_PLACEHOLDER'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => registerMemberEvangelContact(DB, buyer, {
      requestId: 'journey-eva-ctc-0000003',
      publicSlug: 'buyer-office-jrny',
      displayName: 'Buyer office',
      contactChannel: 'IN_APP parish office',
      verified: true,
      nonemergencyWarning: 'This is not emergency dispatch. EMERGENCY_NOTICE_PLACEHOLDER'
    }),
    (error) => error.status === 403
  );
  const evangelContactDetail = await getMemberEvangelContact(DB, buyer, evangelContactJrny.contact_id);
  assert.equal(evangelContactDetail.nonemergency_warning, 'This is not emergency dispatch. EMERGENCY_NOTICE_PLACEHOLDER');
  assert.equal('nonemergency_warning' in (await listMemberEvangelContacts(DB, buyer)).items[0], false);
  await assert.rejects(
    () => submitMemberEvangelReferral(DB, buyer, {
      requestId: 'journey-eva-ref-0000002',
      contactId: evangelContactJrny.contact_id,
      consentedSummary: 'Please share the seeker guide.',
      consentGiven: false
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => submitMemberEvangelReferral(DB, buyer, {
      requestId: 'journey-eva-ref-0000003',
      contactId: evangelContactJrny.contact_id,
      consentedSummary: 'Please share the seeker guide.',
      consentGiven: true,
      givingOrPurchaseInvolved: true
    }),
    (error) => error.status === 400
  );
  const evangelReferralJrny = await submitMemberEvangelReferral(DB, buyer, {
    requestId: 'journey-eva-ref-0000001',
    contactId: evangelContactJrny.contact_id,
    consentedSummary: 'Please share the seeker guide.',
    consentGiven: true
  });
  assert.equal(evangelReferralJrny.status, 'QUEUED');
  assert.equal(evangelReferralJrny.giving_or_purchase_involved, false);
  assert.equal(evangelReferralJrny.self, true);
  assert.match(evangelReferralJrny.referral_id, /^eva-ref-/);
  const replayedEvangelReferral = await submitMemberEvangelReferral(DB, buyer, {
    requestId: 'journey-eva-ref-0000001',
    contactId: evangelContactJrny.contact_id,
    consentedSummary: 'Please share the seeker guide.',
    consentGiven: true
  });
  assert.equal(replayedEvangelReferral.idempotent, true);
  const evangelReferralDetail = await getMemberEvangelReferral(DB, buyer, evangelReferralJrny.referral_id);
  assert.equal(evangelReferralDetail.consented_summary, 'Please share the seeker guide.');
  assert.equal('consented_summary' in (await listMemberEvangelReferrals(DB, buyer)).items[0], false);
  await assert.rejects(
    () => getMemberEvangelReferral(DB, ownerReady, evangelReferralJrny.referral_id),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => publishMemberEvangelResource(DB, ownerReady, {
      requestId: 'journey-eva-res-0000004',
      publicSlug: 'photo-guide-jrny',
      title: 'Photo is refused',
      audienceLabel: 'Inquirers',
      languageLabel: 'English',
      accessibilityLabel: 'Large print',
      sourceLabel: 'Catechism of the Catholic Church',
      datedLabel: '2024 edition',
      photo: true
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => publishMemberEvangelResource(DB, ownerReady, {
      requestId: 'journey-eva-res-0000005',
      publicSlug: 'hebrew-guide-jrny',
      title: 'Hebrew is refused',
      audienceLabel: 'Inquirers',
      languageLabel: 'English',
      accessibilityLabel: 'Large print',
      sourceLabel: 'Catechism of the Catholic Church',
      datedLabel: '2024 edition',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => openMemberEvangelQuestion(DB, buyer, {
      requestId: 'journey-eva-qst-0000004',
      publicSlug: 'confession-qst-jrny',
      questionText: 'This records a confession of a living person.'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => openMemberEvangelQuestion(DB, buyer, {
      requestId: 'journey-eva-qst-0000005',
      publicSlug: 'autonomous-qst-jrny',
      questionText: 'Autonomous theology is refused.',
      autonomous: true
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberEvangelResource(DB, buyer, 'eva-res-missing-resource-0002'),
    (error) => error.status === 404
  );
  const vacantVocationPaths = await listMemberVocationPaths(DB, buyer);
  assert.equal(vacantVocationPaths.state, 'empty');
  assert.equal(vacantVocationPaths.suitability_recommendation, false);
  assert.equal(vacantVocationPaths.promise_made, false);
  assert.equal(vacantVocationPaths.emergency_dispatch, false);
  assert.equal(vacantVocationPaths.live_email, false);
  assert.equal(vacantVocationPaths.legal_copy, 'COUNSEL_COPY_PLACEHOLDER');
  await assert.rejects(
    () => publishMemberVocationPath(DB, ownerReady, {
      requestId: 'journey-voc-pth-0000002',
      publicSlug: 'diocesan-priesthood-jrny',
      title: 'Diocesan priesthood overview',
      sourceLabel: 'Diocese vocation office',
      datedLabel: '2026-02',
      languageLabel: 'English',
      accessibilityLabel: 'Screen-reader friendly',
      humanReviewed: true,
      suitabilityRecommendation: true
    }),
    (error) => error.status === 400
  );
  const vocationPathJrny = await publishMemberVocationPath(DB, ownerReady, {
    requestId: 'journey-voc-pth-0000001',
    publicSlug: 'diocesan-priesthood-jrny',
    title: 'Diocesan priesthood overview',
    sourceLabel: 'Diocese vocation office',
    datedLabel: '2026-02',
    languageLabel: 'English',
    accessibilityLabel: 'Screen-reader friendly',
    humanReviewed: true
  });
  assert.equal(vocationPathJrny.status, 'APPROVED');
  assert.equal(vocationPathJrny.suitability_recommendation, false);
  assert.match(vocationPathJrny.path_id, /^voc-pth-/);
  const replayedVocationPath = await publishMemberVocationPath(DB, ownerReady, {
    requestId: 'journey-voc-pth-0000001',
    publicSlug: 'diocesan-priesthood-jrny',
    title: 'Diocesan priesthood overview',
    sourceLabel: 'Diocese vocation office',
    datedLabel: '2026-02',
    languageLabel: 'English',
    accessibilityLabel: 'Screen-reader friendly',
    humanReviewed: true
  });
  assert.equal(replayedVocationPath.idempotent, true);
  const vocationPathDetail = await getMemberVocationPath(DB, buyer, vocationPathJrny.path_id);
  assert.equal(vocationPathDetail.dated_label, '2026-02');
  assert.equal('dated_label' in (await listMemberVocationPaths(DB, buyer)).items[0], false);
  await assert.rejects(
    () => publishMemberVocationPath(DB, buyer, {
      requestId: 'journey-voc-pth-0000003',
      publicSlug: 'buyer-path-jrny',
      title: 'Buyer cannot publish',
      sourceLabel: 'Diocese vocation office',
      datedLabel: '2026-02',
      languageLabel: 'English',
      accessibilityLabel: 'Screen-reader friendly',
      humanReviewed: true
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => registerMemberVocationCommunity(DB, ownerReady, {
      requestId: 'journey-voc-com-0000002',
      publicSlug: 'pending-sisters-jrny',
      identityLabel: 'Pending sisters',
      charismLabel: 'Education',
      locationLabel: 'Midwest',
      eligibilityInformation: 'Ages 21-40 as published',
      verificationStatus: 'PENDING',
      honestGapsLabel: 'No visit calendar published yet'
    }),
    (error) => error.status === 400
  );
  const vocationCommunityJrny = await registerMemberVocationCommunity(DB, ownerReady, {
    requestId: 'journey-voc-com-0000001',
    publicSlug: 'education-sisters-jrny',
    identityLabel: 'Education sisters',
    charismLabel: 'Education',
    locationLabel: 'Midwest',
    eligibilityInformation: 'Ages 21-40 as published',
    verificationStatus: 'VERIFIED',
    honestGapsLabel: 'No visit calendar published yet'
  });
  assert.equal(vocationCommunityJrny.verification_status, 'VERIFIED');
  assert.match(vocationCommunityJrny.community_id, /^voc-com-/);
  const replayedVocationCommunity = await registerMemberVocationCommunity(DB, ownerReady, {
    requestId: 'journey-voc-com-0000001',
    publicSlug: 'education-sisters-jrny',
    identityLabel: 'Education sisters',
    charismLabel: 'Education',
    locationLabel: 'Midwest',
    eligibilityInformation: 'Ages 21-40 as published',
    verificationStatus: 'VERIFIED',
    honestGapsLabel: 'No visit calendar published yet'
  });
  assert.equal(replayedVocationCommunity.idempotent, true);
  const vocationCommunityDetail = await getMemberVocationCommunity(DB, buyer, vocationCommunityJrny.community_id);
  assert.equal(vocationCommunityDetail.eligibility_information, 'Ages 21-40 as published');
  assert.equal('eligibility_information' in (await listMemberVocationCommunities(DB, buyer)).items[0], false);
  await assert.rejects(
    () => registerMemberVocationCommunity(DB, buyer, {
      requestId: 'journey-voc-com-0000003',
      publicSlug: 'buyer-sisters-jrny',
      identityLabel: 'Buyer sisters',
      charismLabel: 'Education',
      locationLabel: 'Midwest',
      eligibilityInformation: 'Ages 21-40 as published',
      verificationStatus: 'VERIFIED',
      honestGapsLabel: 'No visit calendar published yet'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => registerMemberVocationDirector(DB, ownerReady, {
      requestId: 'journey-voc-dir-0000002',
      communityId: vocationCommunityJrny.community_id,
      publicSlug: 'unverified-director-jrny',
      displayName: 'Unverified director',
      contactChannel: 'IN_APP vocation office',
      verified: false
    }),
    (error) => error.status === 400
  );
  const vocationDirectorJrny = await registerMemberVocationDirector(DB, ownerReady, {
    requestId: 'journey-voc-dir-0000001',
    communityId: vocationCommunityJrny.community_id,
    publicSlug: 'vocation-director-jrny',
    displayName: 'Vocation director',
    contactChannel: 'IN_APP vocation office',
    verified: true
  });
  assert.equal(vocationDirectorJrny.verified, true);
  assert.equal(vocationDirectorJrny.live_email, false);
  assert.match(vocationDirectorJrny.director_id, /^voc-dir-/);
  const replayedVocationDirector = await registerMemberVocationDirector(DB, ownerReady, {
    requestId: 'journey-voc-dir-0000001',
    communityId: vocationCommunityJrny.community_id,
    publicSlug: 'vocation-director-jrny',
    displayName: 'Vocation director',
    contactChannel: 'IN_APP vocation office',
    verified: true
  });
  assert.equal(replayedVocationDirector.idempotent, true);
  const vocationDirectorDetail = await getMemberVocationDirector(DB, buyer, vocationDirectorJrny.director_id);
  assert.equal(vocationDirectorDetail.contact_channel, 'IN_APP vocation office');
  assert.equal('contact_channel' in (await listMemberVocationDirectors(DB, buyer)).items[0], false);
  await assert.rejects(
    () => registerMemberVocationDirector(DB, buyer, {
      requestId: 'journey-voc-dir-0000003',
      communityId: vocationCommunityJrny.community_id,
      publicSlug: 'buyer-director-jrny',
      displayName: 'Buyer director',
      contactChannel: 'IN_APP vocation office',
      verified: true
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => submitMemberVocationInquiry(DB, buyer, {
      requestId: 'journey-voc-inq-0000002',
      directorId: vocationDirectorJrny.director_id,
      consentedSummary: 'I would like to learn more.',
      consentGiven: false,
      safeguardingNote: 'Adult inquiry only. This is not emergency dispatch. EMERGENCY_NOTICE_PLACEHOLDER'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => submitMemberVocationInquiry(DB, buyer, {
      requestId: 'journey-voc-inq-0000003',
      directorId: vocationDirectorJrny.director_id,
      consentedSummary: 'I would like to learn more.',
      consentGiven: true,
      promiseMade: true,
      safeguardingNote: 'Adult inquiry only. This is not emergency dispatch. EMERGENCY_NOTICE_PLACEHOLDER'
    }),
    (error) => error.status === 400
  );
  const vocationInquiryJrny = await submitMemberVocationInquiry(DB, buyer, {
    requestId: 'journey-voc-inq-0000001',
    directorId: vocationDirectorJrny.director_id,
    consentedSummary: 'I would like to learn more.',
    consentGiven: true,
    safeguardingNote: 'Adult inquiry only. This is not emergency dispatch. EMERGENCY_NOTICE_PLACEHOLDER'
  });
  assert.equal(vocationInquiryJrny.status, 'QUEUED');
  assert.equal(vocationInquiryJrny.promise_made, false);
  assert.equal(vocationInquiryJrny.self, true);
  assert.match(vocationInquiryJrny.inquiry_id, /^voc-inq-/);
  const replayedVocationInquiry = await submitMemberVocationInquiry(DB, buyer, {
    requestId: 'journey-voc-inq-0000001',
    directorId: vocationDirectorJrny.director_id,
    consentedSummary: 'I would like to learn more.',
    consentGiven: true,
    safeguardingNote: 'Adult inquiry only. This is not emergency dispatch. EMERGENCY_NOTICE_PLACEHOLDER'
  });
  assert.equal(replayedVocationInquiry.idempotent, true);
  const vocationInquiryDetail = await getMemberVocationInquiry(DB, buyer, vocationInquiryJrny.inquiry_id);
  assert.equal(vocationInquiryDetail.consented_summary, 'I would like to learn more.');
  assert.equal('consented_summary' in (await listMemberVocationInquiries(DB, buyer)).items[0], false);
  await assert.rejects(
    () => getMemberVocationInquiry(DB, ownerReady, vocationInquiryJrny.inquiry_id),
    (error) => error.status === 404
  );
  const vocationAckJrny = await acknowledgeMemberVocationInquiry(DB, ownerReady, {
    requestId: 'journey-voc-ack-0000001',
    inquiryId: vocationInquiryJrny.inquiry_id
  });
  assert.equal(vocationAckJrny.status, 'ACKNOWLEDGED');
  assert.equal((await getMemberVocationInquiry(DB, buyer, vocationInquiryJrny.inquiry_id)).status, 'ACKNOWLEDGED');
  await assert.rejects(
    () => acknowledgeMemberVocationInquiry(DB, buyer, {
      requestId: 'journey-voc-ack-0000003',
      inquiryId: vocationInquiryJrny.inquiry_id
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => publishMemberVocationPath(DB, ownerReady, {
      requestId: 'journey-voc-pth-0000004',
      publicSlug: 'photo-path-jrny',
      title: 'Photo is refused',
      sourceLabel: 'Diocese vocation office',
      datedLabel: '2026-02',
      languageLabel: 'English',
      accessibilityLabel: 'Screen-reader friendly',
      humanReviewed: true,
      photo: true
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => publishMemberVocationPath(DB, ownerReady, {
      requestId: 'journey-voc-pth-0000005',
      publicSlug: 'hebrew-path-jrny',
      title: 'Hebrew is refused',
      sourceLabel: 'Diocese vocation office',
      datedLabel: '2026-02',
      languageLabel: 'English',
      accessibilityLabel: 'Screen-reader friendly',
      humanReviewed: true,
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => publishMemberVocationPath(DB, ownerReady, {
      requestId: 'journey-voc-pth-0000006',
      publicSlug: 'confession-path-jrny',
      title: 'This records a confession of a living person.',
      sourceLabel: 'Diocese vocation office',
      datedLabel: '2026-02',
      languageLabel: 'English',
      accessibilityLabel: 'Screen-reader friendly',
      humanReviewed: true
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => publishMemberVocationPath(DB, ownerReady, {
      requestId: 'journey-voc-pth-0000007',
      publicSlug: 'autonomous-path-jrny',
      title: 'Autonomous theology is refused.',
      sourceLabel: 'Diocese vocation office',
      datedLabel: '2026-02',
      languageLabel: 'English',
      accessibilityLabel: 'Screen-reader friendly',
      humanReviewed: true,
      autonomous: true
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberVocationPath(DB, buyer, 'voc-pth-missing-path-0000002'),
    (error) => error.status === 404
  );
  const vacantAdorationSchedules = await listMemberAdorationSchedules(DB, buyer);
  assert.equal(vacantAdorationSchedules.state, 'empty');
  assert.equal(vacantAdorationSchedules.public_roster, false);
  assert.equal(vacantAdorationSchedules.emergency_dispatch, false);
  assert.equal(vacantAdorationSchedules.live_email, false);
  assert.equal(vacantAdorationSchedules.legal_copy, 'COUNSEL_COPY_PLACEHOLDER');
  const adorationScheduleJrny = await openMemberAdorationSchedule(DB, ownerReady, {
    requestId: 'journey-ado-sch-0000001',
    publicSlug: 'friday-noon-jrny',
    title: 'Friday noon adoration',
    hourLabel: 'Friday 12:00',
    timezoneLabel: 'America/New_York'
  });
  assert.equal(adorationScheduleJrny.status, 'OPEN');
  assert.equal(adorationScheduleJrny.capacity, 1);
  assert.equal(adorationScheduleJrny.public_roster, false);
  assert.match(adorationScheduleJrny.schedule_id, /^ado-sch-/);
  const replayedAdorationSchedule = await openMemberAdorationSchedule(DB, ownerReady, {
    requestId: 'journey-ado-sch-0000001',
    publicSlug: 'friday-noon-jrny',
    title: 'Friday noon adoration',
    hourLabel: 'Friday 12:00',
    timezoneLabel: 'America/New_York'
  });
  assert.equal(replayedAdorationSchedule.idempotent, true);
  const adorationScheduleDetail = await getMemberAdorationSchedule(DB, buyer, adorationScheduleJrny.schedule_id);
  assert.equal(adorationScheduleDetail.hour_label, 'Friday 12:00');
  assert.equal('hour_label' in (await listMemberAdorationSchedules(DB, buyer)).items[0], false);
  await assert.rejects(
    () => openMemberAdorationSchedule(DB, buyer, {
      requestId: 'journey-ado-sch-0000003',
      publicSlug: 'buyer-hour-jrny',
      title: 'Buyer cannot open',
      hourLabel: 'Saturday 12:00',
      timezoneLabel: 'America/New_York'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => openMemberAdorationSchedule(DB, ownerReady, {
      requestId: 'journey-ado-sch-0000004',
      publicSlug: 'capacity-two-jrny',
      title: 'Capacity two is refused',
      hourLabel: 'Sunday 12:00',
      timezoneLabel: 'America/New_York',
      capacity: 2
    }),
    (error) => error.status === 400
  );
  const adorationCommitmentJrny = await reserveMemberAdorationHour(DB, buyer, {
    requestId: 'journey-ado-cmt-0000001',
    scheduleId: adorationScheduleJrny.schedule_id
  });
  assert.equal(adorationCommitmentJrny.status, 'RESERVED');
  assert.equal(adorationCommitmentJrny.confirmation, true);
  assert.equal(adorationCommitmentJrny.self, true);
  assert.match(adorationCommitmentJrny.commitment_id, /^ado-cmt-/);
  const adorationCommitmentDetail = await getMemberAdorationCommitment(DB, buyer, adorationCommitmentJrny.commitment_id);
  assert.equal(adorationCommitmentDetail.schedule_id, adorationScheduleJrny.schedule_id);
  assert.equal('schedule_id' in (await listMemberAdorationCommitments(DB, buyer)).items[0], false);
  await assert.rejects(
    () => reserveMemberAdorationHour(DB, contributor, {
      requestId: 'journey-ado-cmt-0000003',
      scheduleId: adorationScheduleJrny.schedule_id
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberAdorationCommitment(DB, contributor, adorationCommitmentJrny.commitment_id),
    (error) => error.status === 404
  );
  const adorationPreferenceJrny = await setMemberAdorationPreference(DB, buyer, {
    requestId: 'journey-ado-prf-0000001',
    channelLabel: 'IN_APP',
    timingLabel: '24h-before',
    timezoneLabel: 'America/New_York',
    consentGiven: true
  });
  assert.equal(adorationPreferenceJrny.status, 'ACTIVE');
  assert.equal(adorationPreferenceJrny.consent_given, true);
  assert.equal(adorationPreferenceJrny.live_email, false);
  assert.match(adorationPreferenceJrny.preference_id, /^ado-prf-/);
  const replayedAdorationPreference = await setMemberAdorationPreference(DB, buyer, {
    requestId: 'journey-ado-prf-0000001',
    channelLabel: 'IN_APP',
    timingLabel: '24h-before',
    timezoneLabel: 'America/New_York',
    consentGiven: true
  });
  assert.equal(replayedAdorationPreference.idempotent, true);
  const adorationPreferenceDetail = await getMemberAdorationPreference(DB, buyer, adorationPreferenceJrny.preference_id);
  assert.equal(adorationPreferenceDetail.timing_label, '24h-before');
  assert.equal('timing_label' in (await listMemberAdorationPreferences(DB, buyer)).items[0], false);
  await assert.rejects(
    () => setMemberAdorationPreference(DB, buyer, {
      requestId: 'journey-ado-prf-0000003',
      channelLabel: 'IN_APP',
      timingLabel: '24h-before',
      timezoneLabel: 'America/New_York',
      consentGiven: false
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => setMemberAdorationPreference(DB, buyer, {
      requestId: 'journey-ado-prf-0000004',
      channelLabel: 'EMAIL',
      timingLabel: '24h-before',
      timezoneLabel: 'America/New_York',
      consentGiven: true
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => queueMemberAdorationReminder(DB, buyer, {
      requestId: 'journey-ado-rmd-0000003',
      commitmentId: adorationCommitmentJrny.commitment_id,
      preferenceId: adorationPreferenceJrny.preference_id,
      genericMessage: 'Upcoming adoration hour reminder'
    }),
    (error) => error.status === 403
  );
  const adorationReminderJrny = await queueMemberAdorationReminder(DB, ownerReady, {
    requestId: 'journey-ado-rmd-0000001',
    commitmentId: adorationCommitmentJrny.commitment_id,
    preferenceId: adorationPreferenceJrny.preference_id,
    genericMessage: 'Upcoming adoration hour reminder'
  });
  assert.equal(adorationReminderJrny.status, 'QUEUED');
  assert.equal(adorationReminderJrny.live_email, false);
  assert.match(adorationReminderJrny.reminder_id, /^ado-rmd-/);
  const replayedAdorationReminder = await queueMemberAdorationReminder(DB, ownerReady, {
    requestId: 'journey-ado-rmd-0000001',
    commitmentId: adorationCommitmentJrny.commitment_id,
    preferenceId: adorationPreferenceJrny.preference_id,
    genericMessage: 'Upcoming adoration hour reminder'
  });
  assert.equal(replayedAdorationReminder.idempotent, true);
  const adorationReminderDetail = await getMemberAdorationReminder(DB, buyer, adorationReminderJrny.reminder_id);
  assert.equal(adorationReminderDetail.generic_message, 'Upcoming adoration hour reminder');
  assert.equal('generic_message' in (await listMemberAdorationReminders(DB, buyer)).items[0], false);
  await assert.rejects(
    () => requestMemberAdorationSubstitute(DB, buyer, {
      requestId: 'journey-ado-sub-0000002',
      commitmentId: adorationCommitmentJrny.commitment_id,
      publicIdentityExposed: true
    }),
    (error) => error.status === 400
  );
  const adorationSubstituteJrny = await requestMemberAdorationSubstitute(DB, buyer, {
    requestId: 'journey-ado-sub-0000001',
    commitmentId: adorationCommitmentJrny.commitment_id
  });
  assert.equal(adorationSubstituteJrny.status, 'OPEN');
  assert.equal(adorationSubstituteJrny.public_identity_exposed, false);
  assert.match(adorationSubstituteJrny.substitute_request_id, /^ado-sub-/);
  const replayedAdorationSubstitute = await requestMemberAdorationSubstitute(DB, buyer, {
    requestId: 'journey-ado-sub-0000001',
    commitmentId: adorationCommitmentJrny.commitment_id
  });
  assert.equal(replayedAdorationSubstitute.idempotent, true);
  const adorationSubstituteDetail = await getMemberAdorationSubstitute(DB, contributor, adorationSubstituteJrny.substitute_request_id);
  assert.equal(adorationSubstituteDetail.commitment_id, adorationCommitmentJrny.commitment_id);
  assert.equal('requester_subject' in (await listMemberAdorationSubstitutes(DB, contributor)).items[0], false);
  const adorationOfferJrny = await acceptMemberAdorationSubstitute(DB, contributor, {
    requestId: 'journey-ado-off-0000001',
    substituteRequestId: adorationSubstituteJrny.substitute_request_id
  });
  assert.equal(adorationOfferJrny.status, 'ACCEPTED');
  assert.equal(adorationOfferJrny.self, true);
  assert.match(adorationOfferJrny.offer_id, /^ado-off-/);
  await assert.rejects(
    () => getMemberAdorationCommitment(DB, buyer, adorationCommitmentJrny.commitment_id),
    (error) => error.status === 404
  );
  const coveredAdorationHour = await getMemberAdorationCommitment(DB, contributor, adorationCommitmentJrny.commitment_id);
  assert.equal(coveredAdorationHour.status, 'COVERED');
  const adorationOfferDetail = await getMemberAdorationOffer(DB, contributor, adorationOfferJrny.offer_id);
  assert.equal(adorationOfferDetail.substitute_request_id, adorationSubstituteJrny.substitute_request_id);
  assert.equal('volunteer_subject' in (await listMemberAdorationOffers(DB, contributor)).items[0], false);
  await assert.rejects(
    () => openMemberAdorationSchedule(DB, ownerReady, {
      requestId: 'journey-ado-sch-0000005',
      publicSlug: 'photo-hour-jrny',
      title: 'Photo is refused',
      hourLabel: 'Monday 12:00',
      timezoneLabel: 'America/New_York',
      photo: true
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => openMemberAdorationSchedule(DB, ownerReady, {
      requestId: 'journey-ado-sch-0000006',
      publicSlug: 'hebrew-hour-jrny',
      title: 'Hebrew is refused',
      hourLabel: 'Tuesday 12:00',
      timezoneLabel: 'America/New_York',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => openMemberAdorationSchedule(DB, ownerReady, {
      requestId: 'journey-ado-sch-0000007',
      publicSlug: 'confession-hour-jrny',
      title: 'This records a confession of a living person.',
      hourLabel: 'Wednesday 12:00',
      timezoneLabel: 'America/New_York'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => openMemberAdorationSchedule(DB, ownerReady, {
      requestId: 'journey-ado-sch-0000008',
      publicSlug: 'autonomous-hour-jrny',
      title: 'Autonomous theology is refused.',
      hourLabel: 'Thursday 12:00',
      timezoneLabel: 'America/New_York',
      autonomous: true
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberAdorationSchedule(DB, buyer, 'ado-sch-missing-hour-0000002'),
    (error) => error.status === 404
  );
  const vacantFacilitiesReports = await listMemberFacilitiesReports(DB, buyer);
  assert.equal(vacantFacilitiesReports.state, 'empty');
  assert.equal(vacantFacilitiesReports.emergency_dispatch, false);
  assert.equal(vacantFacilitiesReports.surveillance_or_control, false);
  assert.equal(vacantFacilitiesReports.live_email, false);
  assert.equal(vacantFacilitiesReports.legal_copy, 'COUNSEL_COPY_PLACEHOLDER');
  const facilitiesReportJrny = await submitMemberFacilitiesReport(DB, buyer, {
    requestId: 'journey-fac-rpt-0000001',
    publicSlug: 'boiler-leak-jrny',
    siteLabel: 'Parish hall',
    assetLabel: 'Boiler',
    categoryLabel: 'Plumbing',
    descriptionText: 'Visible drip near valve',
    urgencyLabel: 'High',
    safetyNotice: 'Human triage required. This is not emergency dispatch. EMERGENCY_NOTICE_PLACEHOLDER'
  });
  assert.equal(facilitiesReportJrny.status, 'SUBMITTED');
  assert.equal(facilitiesReportJrny.human_triage_required, true);
  assert.equal(facilitiesReportJrny.emergency_dispatch, false);
  assert.match(facilitiesReportJrny.report_id, /^fac-rpt-/);
  const replayedFacilitiesReport = await submitMemberFacilitiesReport(DB, buyer, {
    requestId: 'journey-fac-rpt-0000001',
    publicSlug: 'boiler-leak-jrny',
    siteLabel: 'Parish hall',
    assetLabel: 'Boiler',
    categoryLabel: 'Plumbing',
    descriptionText: 'Visible drip near valve',
    urgencyLabel: 'High',
    safetyNotice: 'Human triage required. This is not emergency dispatch. EMERGENCY_NOTICE_PLACEHOLDER'
  });
  assert.equal(replayedFacilitiesReport.idempotent, true);
  const facilitiesReportDetail = await getMemberFacilitiesReport(DB, buyer, facilitiesReportJrny.report_id);
  assert.equal(facilitiesReportDetail.description_text, 'Visible drip near valve');
  assert.equal('description_text' in (await listMemberFacilitiesReports(DB, buyer)).items[0], false);
  await assert.rejects(
    () => getMemberFacilitiesReport(DB, contributor, facilitiesReportJrny.report_id),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => openMemberFacilitiesWorkOrder(DB, buyer, {
      requestId: 'journey-fac-wo-0000003',
      reportId: facilitiesReportJrny.report_id,
      assigneeLabel: 'Vendor A',
      estimateLabel: '2 hours',
      partsLabel: 'Gasket kit',
      authorizationApproved: true
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => openMemberFacilitiesWorkOrder(DB, ownerReady, {
      requestId: 'journey-fac-wo-0000002',
      reportId: facilitiesReportJrny.report_id,
      assigneeLabel: 'Vendor A',
      estimateLabel: '2 hours',
      partsLabel: 'Gasket kit',
      authorizationApproved: false
    }),
    (error) => error.status === 400
  );
  const facilitiesWorkOrderJrny = await openMemberFacilitiesWorkOrder(DB, ownerReady, {
    requestId: 'journey-fac-wo-0000001',
    reportId: facilitiesReportJrny.report_id,
    assigneeLabel: 'Vendor A',
    estimateLabel: '2 hours',
    partsLabel: 'Gasket kit',
    authorizationApproved: true
  });
  assert.equal(facilitiesWorkOrderJrny.status, 'OPEN');
  assert.equal(facilitiesWorkOrderJrny.authorization_approved, true);
  assert.match(facilitiesWorkOrderJrny.work_order_id, /^fac-wo-/);
  const replayedFacilitiesWorkOrder = await openMemberFacilitiesWorkOrder(DB, ownerReady, {
    requestId: 'journey-fac-wo-0000001',
    reportId: facilitiesReportJrny.report_id,
    assigneeLabel: 'Vendor A',
    estimateLabel: '2 hours',
    partsLabel: 'Gasket kit',
    authorizationApproved: true
  });
  assert.equal(replayedFacilitiesWorkOrder.idempotent, true);
  const facilitiesWorkOrderDetail = await getMemberFacilitiesWorkOrder(DB, buyer, facilitiesWorkOrderJrny.work_order_id);
  assert.equal(facilitiesWorkOrderDetail.parts_label, 'Gasket kit');
  assert.equal('parts_label' in (await listMemberFacilitiesWorkOrders(DB, buyer)).items[0], false);
  const facilitiesTransitionJrny = await transitionMemberFacilitiesWorkOrder(DB, ownerReady, {
    requestId: 'journey-fac-trn-0000001',
    workOrderId: facilitiesWorkOrderJrny.work_order_id,
    toStatus: 'IN_PROGRESS',
    noteText: 'Vendor on site'
  });
  assert.equal(facilitiesTransitionJrny.to_status, 'IN_PROGRESS');
  assert.match(facilitiesTransitionJrny.transition_id, /^fac-trn-/);
  const facilitiesTransitionDetail = await getMemberFacilitiesTransition(DB, buyer, facilitiesTransitionJrny.transition_id);
  assert.equal(facilitiesTransitionDetail.note_text, 'Vendor on site');
  assert.equal('note_text' in (await listMemberFacilitiesTransitions(DB, buyer)).items[0], false);
  await assert.rejects(
    () => transitionMemberFacilitiesWorkOrder(DB, buyer, {
      requestId: 'journey-fac-trn-0000003',
      workOrderId: facilitiesWorkOrderJrny.work_order_id,
      toStatus: 'INSPECTING',
      noteText: 'Buyer cannot transition'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => registerMemberFacilitiesMeter(DB, buyer, {
      requestId: 'journey-fac-mtr-0000003',
      publicSlug: 'buyer-meter-jrny',
      meterLabel: 'Buyer meter',
      sourceLabel: 'Utility feed',
      intervalLabel: 'hourly',
      baselineLabel: '2025 average'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => registerMemberFacilitiesMeter(DB, ownerReady, {
      requestId: 'journey-fac-mtr-0000002',
      publicSlug: 'surveillance-meter-jrny',
      meterLabel: 'Hall electric',
      sourceLabel: 'Utility feed',
      intervalLabel: 'hourly',
      baselineLabel: '2025 average',
      surveillanceOrControl: true
    }),
    (error) => error.status === 400
  );
  const facilitiesMeterJrny = await registerMemberFacilitiesMeter(DB, ownerReady, {
    requestId: 'journey-fac-mtr-0000001',
    publicSlug: 'hall-electric-jrny',
    meterLabel: 'Hall electric',
    sourceLabel: 'Utility feed',
    intervalLabel: 'hourly',
    baselineLabel: '2025 average'
  });
  assert.equal(facilitiesMeterJrny.status, 'ACTIVE');
  assert.equal(facilitiesMeterJrny.surveillance_or_control, false);
  assert.match(facilitiesMeterJrny.meter_id, /^fac-mtr-/);
  const replayedFacilitiesMeter = await registerMemberFacilitiesMeter(DB, ownerReady, {
    requestId: 'journey-fac-mtr-0000001',
    publicSlug: 'hall-electric-jrny',
    meterLabel: 'Hall electric',
    sourceLabel: 'Utility feed',
    intervalLabel: 'hourly',
    baselineLabel: '2025 average'
  });
  assert.equal(replayedFacilitiesMeter.idempotent, true);
  const facilitiesMeterDetail = await getMemberFacilitiesMeter(DB, buyer, facilitiesMeterJrny.meter_id);
  assert.equal(facilitiesMeterDetail.baseline_label, '2025 average');
  assert.equal('baseline_label' in (await listMemberFacilitiesMeters(DB, buyer)).items[0], false);
  await assert.rejects(
    () => ingestMemberFacilitiesReading(DB, buyer, {
      requestId: 'journey-fac-rdg-0000003',
      meterId: facilitiesMeterJrny.meter_id,
      readingValue: '120',
      qualityLabel: 'valid'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => ingestMemberFacilitiesReading(DB, ownerReady, {
      requestId: 'journey-fac-rdg-0000002',
      meterId: facilitiesMeterJrny.meter_id,
      readingValue: '9999',
      qualityLabel: 'valid',
      anomalyFlagged: true,
      humanReviewed: false
    }),
    (error) => error.status === 400
  );
  const facilitiesReadingJrny = await ingestMemberFacilitiesReading(DB, ownerReady, {
    requestId: 'journey-fac-rdg-0000001',
    meterId: facilitiesMeterJrny.meter_id,
    readingValue: '120',
    qualityLabel: 'valid'
  });
  assert.equal(facilitiesReadingJrny.status, 'RECORDED');
  assert.equal(facilitiesReadingJrny.anomaly_flagged, false);
  assert.match(facilitiesReadingJrny.reading_id, /^fac-rdg-/);
  const replayedFacilitiesReading = await ingestMemberFacilitiesReading(DB, ownerReady, {
    requestId: 'journey-fac-rdg-0000001',
    meterId: facilitiesMeterJrny.meter_id,
    readingValue: '120',
    qualityLabel: 'valid'
  });
  assert.equal(replayedFacilitiesReading.idempotent, true);
  const facilitiesReadingDetail = await getMemberFacilitiesReading(DB, ownerReady, facilitiesReadingJrny.reading_id);
  assert.equal(facilitiesReadingDetail.reading_value, '120');
  assert.equal('reading_value' in (await listMemberFacilitiesReadings(DB, ownerReady)).items[0], false);
  await assert.rejects(
    () => getMemberFacilitiesReading(DB, buyer, facilitiesReadingJrny.reading_id),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => submitMemberFacilitiesReport(DB, buyer, {
      requestId: 'journey-fac-rpt-0000004',
      publicSlug: 'photo-report-jrny',
      siteLabel: 'Parish hall',
      assetLabel: 'Boiler',
      categoryLabel: 'Plumbing',
      descriptionText: 'Photo is refused',
      urgencyLabel: 'High',
      photo: true
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => submitMemberFacilitiesReport(DB, buyer, {
      requestId: 'journey-fac-rpt-0000005',
      publicSlug: 'hebrew-report-jrny',
      siteLabel: 'Parish hall',
      assetLabel: 'Boiler',
      categoryLabel: 'Plumbing',
      descriptionText: 'Hebrew is refused',
      urgencyLabel: 'High',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => submitMemberFacilitiesReport(DB, buyer, {
      requestId: 'journey-fac-rpt-0000006',
      publicSlug: 'confession-report-jrny',
      siteLabel: 'Parish hall',
      assetLabel: 'Boiler',
      categoryLabel: 'Plumbing',
      descriptionText: 'This records a confession of a living person.',
      urgencyLabel: 'High'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => submitMemberFacilitiesReport(DB, buyer, {
      requestId: 'journey-fac-rpt-0000007',
      publicSlug: 'autonomous-report-jrny',
      siteLabel: 'Parish hall',
      assetLabel: 'Boiler',
      categoryLabel: 'Plumbing',
      descriptionText: 'Autonomous theology is refused.',
      urgencyLabel: 'High',
      autonomous: true
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberFacilitiesReport(DB, buyer, 'fac-rpt-missing-report-00002'),
    (error) => error.status === 404
  );
  const vacantManuscriptWorks = await listMemberManuscriptWorks(DB, buyer);
  assert.equal(vacantManuscriptWorks.state, 'empty');
  assert.equal(vacantManuscriptWorks.source_altered, false);
  assert.equal(vacantManuscriptWorks.machine_suggestion_only, true);
  assert.equal(vacantManuscriptWorks.vault_bytes, false);
  assert.equal(vacantManuscriptWorks.legal_copy, 'COUNSEL_COPY_PLACEHOLDER');
  await assert.rejects(
    () => ingestMemberManuscriptWork(DB, buyer, {
      requestId: 'journey-mss-wrk-0000003',
      publicSlug: 'buyer-codex-jrny',
      title: 'Buyer cannot ingest',
      rightsLabel: 'Archive rights cleared',
      provenanceLabel: 'Diocesan archive gift 1890'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => ingestMemberManuscriptWork(DB, ownerReady, {
      requestId: 'journey-mss-wrk-0000002',
      publicSlug: 'altered-codex-jrny',
      title: 'Altered source is refused',
      rightsLabel: 'Archive rights cleared',
      provenanceLabel: 'Diocesan archive gift 1890',
      sourceAltered: true
    }),
    (error) => error.status === 400
  );
  const manuscriptWorkJrny = await ingestMemberManuscriptWork(DB, ownerReady, {
    requestId: 'journey-mss-wrk-0000001',
    publicSlug: 'demo-codex-jrny',
    title: 'Demo codex',
    rightsLabel: 'Archive rights cleared',
    provenanceLabel: 'Diocesan archive gift 1890'
  });
  assert.equal(manuscriptWorkJrny.status, 'INGESTING');
  assert.equal(manuscriptWorkJrny.source_altered, false);
  assert.match(manuscriptWorkJrny.manuscript_id, /^mss-wrk-/);
  const replayedManuscriptWork = await ingestMemberManuscriptWork(DB, ownerReady, {
    requestId: 'journey-mss-wrk-0000001',
    publicSlug: 'demo-codex-jrny',
    title: 'Demo codex',
    rightsLabel: 'Archive rights cleared',
    provenanceLabel: 'Diocesan archive gift 1890'
  });
  assert.equal(replayedManuscriptWork.idempotent, true);
  const manuscriptWorkDetail = await getMemberManuscriptWork(DB, buyer, manuscriptWorkJrny.manuscript_id);
  assert.equal(manuscriptWorkDetail.provenance_label, 'Diocesan archive gift 1890');
  assert.equal('provenance_label' in (await listMemberManuscriptWorks(DB, buyer)).items[0], false);
  const manuscriptPageJrny = await captureMemberManuscriptPage(DB, ownerReady, {
    requestId: 'journey-mss-pg-0000001',
    manuscriptId: manuscriptWorkJrny.manuscript_id,
    pageOrder: 1,
    colorLabel: 'sRGB',
    scaleLabel: '1:1',
    imageHash: '3'.repeat(64)
  });
  assert.equal(manuscriptPageJrny.status, 'CAPTURED');
  assert.match(manuscriptPageJrny.page_id, /^mss-pg-/);
  const replayedManuscriptPage = await captureMemberManuscriptPage(DB, ownerReady, {
    requestId: 'journey-mss-pg-0000001',
    manuscriptId: manuscriptWorkJrny.manuscript_id,
    pageOrder: 1,
    colorLabel: 'sRGB',
    scaleLabel: '1:1',
    imageHash: '3'.repeat(64)
  });
  assert.equal(replayedManuscriptPage.idempotent, true);
  const manuscriptPageDetail = await getMemberManuscriptPage(DB, buyer, manuscriptPageJrny.page_id);
  assert.equal(manuscriptPageDetail.image_hash, '3'.repeat(64));
  assert.equal('image_hash' in (await listMemberManuscriptPages(DB, buyer)).items[0], false);
  await assert.rejects(
    () => captureMemberManuscriptPage(DB, buyer, {
      requestId: 'journey-mss-pg-0000003',
      manuscriptId: manuscriptWorkJrny.manuscript_id,
      pageOrder: 2,
      colorLabel: 'sRGB',
      scaleLabel: '1:1',
      imageHash: '3'.repeat(64)
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => recordMemberManuscriptTranscription(DB, ownerReady, {
      requestId: 'journey-mss-tr-0000002',
      pageId: manuscriptPageJrny.page_id,
      diplomaticText: 'In nomine Domini',
      normalizedText: 'In nomine Domini',
      uncertaintyNote: 'Ligature uncertain at end',
      machineSuggestionOnly: false
    }),
    (error) => error.status === 400
  );
  const manuscriptTranscriptionJrny = await recordMemberManuscriptTranscription(DB, ownerReady, {
    requestId: 'journey-mss-tr-0000001',
    pageId: manuscriptPageJrny.page_id,
    diplomaticText: 'In nomine Domini',
    normalizedText: 'In nomine Domini',
    uncertaintyNote: 'Ligature uncertain at end'
  });
  assert.equal(manuscriptTranscriptionJrny.status, 'DRAFT');
  assert.equal(manuscriptTranscriptionJrny.machine_suggestion_only, true);
  assert.equal(manuscriptTranscriptionJrny.human_verified, false);
  assert.match(manuscriptTranscriptionJrny.transcription_id, /^mss-tr-/);
  const replayedManuscriptTranscription = await recordMemberManuscriptTranscription(DB, ownerReady, {
    requestId: 'journey-mss-tr-0000001',
    pageId: manuscriptPageJrny.page_id,
    diplomaticText: 'In nomine Domini',
    normalizedText: 'In nomine Domini',
    uncertaintyNote: 'Ligature uncertain at end'
  });
  assert.equal(replayedManuscriptTranscription.idempotent, true);
  await assert.rejects(
    () => getMemberManuscriptTranscription(DB, buyer, manuscriptTranscriptionJrny.transcription_id),
    (error) => error.status === 404
  );
  const manuscriptTranscriptionDetail = await getMemberManuscriptTranscription(DB, ownerReady, manuscriptTranscriptionJrny.transcription_id);
  assert.equal(manuscriptTranscriptionDetail.diplomatic_text, 'In nomine Domini');
  assert.equal('diplomatic_text' in (await listMemberManuscriptTranscriptions(DB, ownerReady)).items[0], false);
  await assert.rejects(
    () => verifyMemberManuscriptTranscription(DB, buyer, {
      requestId: 'journey-mss-vr-0000003',
      transcriptionId: manuscriptTranscriptionJrny.transcription_id,
      humanVerified: true
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => verifyMemberManuscriptTranscription(DB, ownerReady, {
      requestId: 'journey-mss-vr-0000002',
      transcriptionId: manuscriptTranscriptionJrny.transcription_id,
      humanVerified: false
    }),
    (error) => error.status === 400
  );
  const verifiedManuscriptJrny = await verifyMemberManuscriptTranscription(DB, ownerReady, {
    requestId: 'journey-mss-vr-0000001',
    transcriptionId: manuscriptTranscriptionJrny.transcription_id,
    humanVerified: true
  });
  assert.equal(verifiedManuscriptJrny.status, 'VERIFIED');
  assert.equal(verifiedManuscriptJrny.human_verified, true);
  const verifiedManuscriptDetail = await getMemberManuscriptTranscription(DB, buyer, manuscriptTranscriptionJrny.transcription_id);
  assert.equal(verifiedManuscriptDetail.status, 'VERIFIED');
  await assert.rejects(
    () => createMemberManuscriptTranslation(DB, ownerReady, {
      requestId: 'journey-mss-tl-0000002',
      transcriptionId: manuscriptTranscriptionJrny.transcription_id,
      languageLabel: 'English',
      translationText: 'In the name of the Lord',
      uncertaintyNote: 'Literal rendering',
      illegibleClaim: true,
      humanReviewed: true
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => createMemberManuscriptTranslation(DB, buyer, {
      requestId: 'journey-mss-tl-0000003',
      transcriptionId: manuscriptTranscriptionJrny.transcription_id,
      languageLabel: 'English',
      translationText: 'In the name of the Lord',
      uncertaintyNote: 'Literal rendering',
      humanReviewed: true
    }),
    (error) => error.status === 403
  );
  const manuscriptTranslationJrny = await createMemberManuscriptTranslation(DB, ownerReady, {
    requestId: 'journey-mss-tl-0000001',
    transcriptionId: manuscriptTranscriptionJrny.transcription_id,
    languageLabel: 'English',
    translationText: 'In the name of the Lord',
    uncertaintyNote: 'Literal rendering',
    humanReviewed: true
  });
  assert.equal(manuscriptTranslationJrny.status, 'REVIEWED');
  assert.equal(manuscriptTranslationJrny.illegible_claim, false);
  assert.equal(manuscriptTranslationJrny.human_reviewed, true);
  assert.match(manuscriptTranslationJrny.translation_id, /^mss-tl-/);
  const replayedManuscriptTranslation = await createMemberManuscriptTranslation(DB, ownerReady, {
    requestId: 'journey-mss-tl-0000001',
    transcriptionId: manuscriptTranscriptionJrny.transcription_id,
    languageLabel: 'English',
    translationText: 'In the name of the Lord',
    uncertaintyNote: 'Literal rendering',
    humanReviewed: true
  });
  assert.equal(replayedManuscriptTranslation.idempotent, true);
  const manuscriptTranslationDetail = await getMemberManuscriptTranslation(DB, buyer, manuscriptTranslationJrny.translation_id);
  assert.equal(manuscriptTranslationDetail.translation_text, 'In the name of the Lord');
  assert.equal('translation_text' in (await listMemberManuscriptTranslations(DB, buyer)).items[0], false);
  await assert.rejects(
    () => ingestMemberManuscriptWork(DB, ownerReady, {
      requestId: 'journey-mss-wrk-0000004',
      publicSlug: 'photo-codex-jrny',
      title: 'Photo is refused',
      rightsLabel: 'Archive rights cleared',
      provenanceLabel: 'Diocesan archive gift 1890',
      photo: true
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => ingestMemberManuscriptWork(DB, ownerReady, {
      requestId: 'journey-mss-wrk-0000005',
      publicSlug: 'hebrew-codex-jrny',
      title: 'Hebrew is refused',
      rightsLabel: 'Archive rights cleared',
      provenanceLabel: 'Diocesan archive gift 1890',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => ingestMemberManuscriptWork(DB, ownerReady, {
      requestId: 'journey-mss-wrk-0000006',
      publicSlug: 'confession-codex-jrny',
      title: 'This records a confession of a living person.',
      rightsLabel: 'Archive rights cleared',
      provenanceLabel: 'Diocesan archive gift 1890'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => ingestMemberManuscriptWork(DB, ownerReady, {
      requestId: 'journey-mss-wrk-0000007',
      publicSlug: 'autonomous-codex-jrny',
      title: 'Autonomous theology is refused.',
      rightsLabel: 'Archive rights cleared',
      provenanceLabel: 'Diocesan archive gift 1890',
      autonomous: true
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberManuscriptWork(DB, buyer, 'mss-wrk-missing-work-0000002'),
    (error) => error.status === 404
  );
  const vacantLanguageResources = await listMemberLanguageResources(DB, buyer);
  assert.equal(vacantLanguageResources.state, 'empty');
  assert.equal(vacantLanguageResources.public_default, false);
  assert.equal(vacantLanguageResources.vault_bytes, false);
  assert.equal(vacantLanguageResources.legal_copy, 'COUNSEL_COPY_PLACEHOLDER');
  await assert.rejects(
    () => preserveMemberLanguageResource(DB, buyer, {
      requestId: 'journey-lan-res-0000003',
      publicSlug: 'buyer-chant-jrny',
      title: 'Buyer cannot preserve',
      languageCode: 'la',
      dialectLabel: 'Ecclesiastical Latin',
      provenanceLabel: 'Parish choir archive',
      rightsLabel: 'Community rights cleared',
      speakerConsent: true,
      classificationLabel: 'Liturgical text',
      sensitivityLabel: 'Community'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => preserveMemberLanguageResource(DB, ownerReady, {
      requestId: 'journey-lan-res-0000002',
      publicSlug: 'public-chant-jrny',
      title: 'Public default is refused',
      languageCode: 'la',
      dialectLabel: 'Ecclesiastical Latin',
      provenanceLabel: 'Parish choir archive',
      rightsLabel: 'Community rights cleared',
      speakerConsent: true,
      classificationLabel: 'Liturgical text',
      sensitivityLabel: 'Community',
      publicDefault: true
    }),
    (error) => error.status === 400
  );
  const languageResourceJrny = await preserveMemberLanguageResource(DB, ownerReady, {
    requestId: 'journey-lan-res-0000001',
    publicSlug: 'latin-chant-jrny',
    title: 'Latin chant text',
    languageCode: 'la',
    dialectLabel: 'Ecclesiastical Latin',
    provenanceLabel: 'Parish choir archive',
    rightsLabel: 'Community rights cleared',
    speakerConsent: true,
    classificationLabel: 'Liturgical text',
    sensitivityLabel: 'Community'
  });
  assert.equal(languageResourceJrny.status, 'PRESERVED');
  assert.equal(languageResourceJrny.public_default, false);
  assert.equal(languageResourceJrny.source_altered, false);
  assert.match(languageResourceJrny.resource_id, /^lan-res-/);
  const replayedLanguageResource = await preserveMemberLanguageResource(DB, ownerReady, {
    requestId: 'journey-lan-res-0000001',
    publicSlug: 'latin-chant-jrny',
    title: 'Latin chant text',
    languageCode: 'la',
    dialectLabel: 'Ecclesiastical Latin',
    provenanceLabel: 'Parish choir archive',
    rightsLabel: 'Community rights cleared',
    speakerConsent: true,
    classificationLabel: 'Liturgical text',
    sensitivityLabel: 'Community'
  });
  assert.equal(replayedLanguageResource.idempotent, true);
  const languageResourceDetail = await getMemberLanguageResource(DB, buyer, languageResourceJrny.resource_id);
  assert.equal(languageResourceDetail.provenance_label, 'Parish choir archive');
  assert.equal('provenance_label' in (await listMemberLanguageResources(DB, buyer)).items[0], false);
  const languagePublicationJrny = await publishMemberLanguageResourceAccess(DB, ownerReady, {
    requestId: 'journey-lan-pub-0000001',
    resourceId: languageResourceJrny.resource_id,
    scriptLabel: 'Latin',
    transcriptOrCaptions: 'Sample caption set',
    coverageHonestyNote: 'Partial dialect coverage only',
    accessMode: 'PUBLIC_APPROVED'
  });
  assert.equal(languagePublicationJrny.status, 'APPROVED');
  assert.equal(languagePublicationJrny.access_mode, 'PUBLIC_APPROVED');
  assert.match(languagePublicationJrny.publication_id, /^lan-pub-/);
  const replayedLanguagePublication = await publishMemberLanguageResourceAccess(DB, ownerReady, {
    requestId: 'journey-lan-pub-0000001',
    resourceId: languageResourceJrny.resource_id,
    scriptLabel: 'Latin',
    transcriptOrCaptions: 'Sample caption set',
    coverageHonestyNote: 'Partial dialect coverage only',
    accessMode: 'PUBLIC_APPROVED'
  });
  assert.equal(replayedLanguagePublication.idempotent, true);
  const languagePublicationDetail = await getMemberLanguagePublication(DB, buyer, languagePublicationJrny.publication_id);
  assert.equal(languagePublicationDetail.transcript_or_captions, 'Sample caption set');
  assert.equal('transcript_or_captions' in (await listMemberLanguagePublications(DB, buyer)).items[0], false);
  const restrictedLanguageResource = await preserveMemberLanguageResource(DB, ownerReady, {
    requestId: 'journey-lan-res-0000008',
    publicSlug: 'restricted-chant-jrny',
    title: 'Restricted chant text',
    languageCode: 'la',
    dialectLabel: 'Ecclesiastical Latin',
    provenanceLabel: 'Community archive',
    rightsLabel: 'Community rights cleared',
    speakerConsent: true,
    classificationLabel: 'Liturgical text',
    sensitivityLabel: 'Community'
  });
  const restrictedLanguagePublication = await publishMemberLanguageResourceAccess(DB, ownerReady, {
    requestId: 'journey-lan-pub-0000002',
    resourceId: restrictedLanguageResource.resource_id,
    scriptLabel: 'Latin',
    transcriptOrCaptions: 'Restricted caption set',
    coverageHonestyNote: 'Community access only',
    accessMode: 'COMMUNITY_RESTRICTED'
  });
  await assert.rejects(
    () => getMemberLanguagePublication(DB, buyer, restrictedLanguagePublication.publication_id),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => getMemberLanguageResource(DB, buyer, restrictedLanguageResource.resource_id),
    (error) => error.status === 404
  );
  const restrictedPublicationOwner = await getMemberLanguagePublication(DB, ownerReady, restrictedLanguagePublication.publication_id);
  assert.equal(restrictedPublicationOwner.access_mode, 'COMMUNITY_RESTRICTED');
  await assert.rejects(
    () => publishMemberLanguageResourceAccess(DB, buyer, {
      requestId: 'journey-lan-pub-0000003',
      resourceId: languageResourceJrny.resource_id,
      scriptLabel: 'Latin',
      transcriptOrCaptions: 'Buyer cannot publish',
      coverageHonestyNote: 'Partial dialect coverage only',
      accessMode: 'PUBLIC_APPROVED'
    }),
    (error) => error.status === 403
  );
  const languageContributionJrny = await submitMemberLanguageContribution(DB, buyer, {
    requestId: 'journey-lan-ctr-0000001',
    publicSlug: 'dialect-clip-jrny',
    materialSummary: 'Family oral history notes',
    authorityLabel: 'Family steward',
    provenanceLabel: 'Recorded 2024 with consent',
    consentGiven: true,
    desiredAccessLabel: 'Community restricted'
  });
  assert.equal(languageContributionJrny.status, 'SUBMITTED');
  assert.match(languageContributionJrny.contribution_id, /^lan-ctr-/);
  const replayedLanguageContribution = await submitMemberLanguageContribution(DB, buyer, {
    requestId: 'journey-lan-ctr-0000001',
    publicSlug: 'dialect-clip-jrny',
    materialSummary: 'Family oral history notes',
    authorityLabel: 'Family steward',
    provenanceLabel: 'Recorded 2024 with consent',
    consentGiven: true,
    desiredAccessLabel: 'Community restricted'
  });
  assert.equal(replayedLanguageContribution.idempotent, true);
  const languageContributionDetail = await getMemberLanguageContribution(DB, buyer, languageContributionJrny.contribution_id);
  assert.equal(languageContributionDetail.material_summary, 'Family oral history notes');
  assert.equal('material_summary' in (await listMemberLanguageContributions(DB, buyer)).items[0], false);
  await assert.rejects(
    () => reviewMemberLanguageContribution(DB, buyer, {
      requestId: 'journey-lan-rev-0000003',
      contributionId: languageContributionJrny.contribution_id,
      decision: 'APPROVE',
      rightsReviewed: true,
      fluentLanguageReviewed: true,
      communityReviewed: true,
      noteText: 'Buyer cannot review'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => reviewMemberLanguageContribution(DB, ownerReady, {
      requestId: 'journey-lan-rev-0000002',
      contributionId: languageContributionJrny.contribution_id,
      decision: 'APPROVE',
      rightsReviewed: true,
      fluentLanguageReviewed: true,
      communityReviewed: false,
      noteText: 'Missing community review'
    }),
    (error) => error.status === 400
  );
  const languageReviewJrny = await reviewMemberLanguageContribution(DB, ownerReady, {
    requestId: 'journey-lan-rev-0000001',
    contributionId: languageContributionJrny.contribution_id,
    decision: 'APPROVE',
    rightsReviewed: true,
    fluentLanguageReviewed: true,
    communityReviewed: true,
    noteText: 'Approved for preservation'
  });
  assert.equal(languageReviewJrny.status, 'RECORDED');
  assert.equal(languageReviewJrny.contribution_status, 'APPROVED');
  assert.match(languageReviewJrny.review_id, /^lan-rev-/);
  const languageReviewDetail = await getMemberLanguageReview(DB, ownerReady, languageReviewJrny.review_id);
  assert.equal(languageReviewDetail.note_text, 'Approved for preservation');
  assert.equal('note_text' in (await listMemberLanguageReviews(DB, ownerReady)).items[0], false);
  await assert.rejects(
    () => getMemberLanguageReview(DB, buyer, languageReviewJrny.review_id),
    (error) => error.status === 404
  );
  await assert.rejects(
    () => preserveMemberLanguageResource(DB, ownerReady, {
      requestId: 'journey-lan-res-0000004',
      publicSlug: 'photo-chant-jrny',
      title: 'Photo is refused',
      languageCode: 'la',
      dialectLabel: 'Ecclesiastical Latin',
      provenanceLabel: 'Parish choir archive',
      rightsLabel: 'Community rights cleared',
      speakerConsent: true,
      classificationLabel: 'Liturgical text',
      sensitivityLabel: 'Community',
      photo: true
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => preserveMemberLanguageResource(DB, ownerReady, {
      requestId: 'journey-lan-res-0000005',
      publicSlug: 'hebrew-chant-jrny',
      title: 'Hebrew is refused',
      languageCode: 'la',
      dialectLabel: 'Ecclesiastical Latin',
      provenanceLabel: 'Parish choir archive',
      rightsLabel: 'Community rights cleared',
      speakerConsent: true,
      classificationLabel: 'Liturgical text',
      sensitivityLabel: 'Community',
      storefrontKey: 'HEBREW_JEWISH'
    }),
    (error) => error.status === 403
  );
  await assert.rejects(
    () => preserveMemberLanguageResource(DB, ownerReady, {
      requestId: 'journey-lan-res-0000006',
      publicSlug: 'confession-chant-jrny',
      title: 'This records a confession of a living person.',
      languageCode: 'la',
      dialectLabel: 'Ecclesiastical Latin',
      provenanceLabel: 'Parish choir archive',
      rightsLabel: 'Community rights cleared',
      speakerConsent: true,
      classificationLabel: 'Liturgical text',
      sensitivityLabel: 'Community'
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => preserveMemberLanguageResource(DB, ownerReady, {
      requestId: 'journey-lan-res-0000007',
      publicSlug: 'autonomous-chant-jrny',
      title: 'Autonomous theology is refused.',
      languageCode: 'la',
      dialectLabel: 'Ecclesiastical Latin',
      provenanceLabel: 'Parish choir archive',
      rightsLabel: 'Community rights cleared',
      speakerConsent: true,
      classificationLabel: 'Liturgical text',
      sensitivityLabel: 'Community',
      autonomous: true
    }),
    (error) => error.status === 400
  );
  await assert.rejects(
    () => getMemberLanguageResource(DB, buyer, 'lan-res-missing-resource-0002'),
    (error) => error.status === 404
  );
});
