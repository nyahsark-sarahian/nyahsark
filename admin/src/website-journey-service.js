import {HttpError} from './http.js';
import {requirePermission} from './member-identity-service.js';
import {
  getOrCreateStorefrontGuestCart,
  readStorefrontCartQuoteSnapshot
} from './storefront-cart-service.js';
import {acceptFamilyInvitation, createFamilyInvitation, listFamilySpacesForSubject} from './family-invitation-service.js';
import {createFamilyPerson, createFamilyRelationship, getFamilyTree} from './family-people-service.js';
import {createFamilyCalendarEvent, createFamilyEventRsvp, listFamilyCalendarEvents} from './family-calendar-service.js';
import {createFamilyPost, createFamilyPostComment, listFamilyPosts} from './family-forum-service.js';
import {
  createFamilyReunion,
  proposeFamilyReunionLocation,
  rsvpFamilyReunion,
  voteFamilyReunionLocation
} from './family-reunion-service.js';
import {
  distributeFamilyReunionExpense,
  recordFamilyReunionExpense
} from './family-reunion-expense-service.js';
import {castFamilyBallotVote, openFamilyBallot, submitFamilyProposal} from './family-governance-service.js';
import {createFamilyArchiveRecord} from './family-archive-service.js';
import {
  createFamilyMediaItem,
  enqueueFamilyOccasionNotice,
  listFamilyMediaItems,
  listFamilyOccasionNotices
} from './family-media-service.js';
import {linkArtisanAssignmentAbility, listArtisanAssignments} from './artisan-assignment-service.js';
import {
  createArtisanSubmission,
  getArtisanQcReview,
  listArtisanQcReviews,
  reviewArtisanSubmission
} from './artisan-submission-service.js';
import {createArtisanTimeEntry} from './artisan-time-service.js';
import {createArtisanHelpRequest} from './artisan-coaching-service.js';
import {createArtisanScheduleEntry, listArtisanSchedules, requestArtisanScheduleChange} from './artisan-schedule-service.js';
import {createArtisanSkillAssessment, listArtisanSkillAssessments, submitArtisanSkillAssessment} from './artisan-skill-assessment-service.js';
import {createArtisanInstructionPack, getArtisanInstructionPack, publishArtisanInstructionPack} from './artisan-instruction-service.js';
import {createArtisanParticipantProfile} from './artisan-participant-service.js';
import {
  assignArtisanIndependentCatalog,
  createArtisanIndependentArrangement,
  listArtisanIndependentArrangements
} from './artisan-independent-selling-service.js';
import {
  addArtisanPortfolioItem,
  getArtisanBenefitsResource,
  getArtisanPortfolioItem,
  getArtisanRecognition,
  getArtisanSupportGrant,
  getArtisanSupportMessage,
  grantArtisanSupportAccess,
  revokeArtisanSupportAccess,
  listArtisanBenefitsResources,
  listArtisanPortfolioItems,
  listArtisanRecognitions,
  listArtisanSupportGrants,
  listArtisanSupportMessages,
  offerArtisanRecognition,
  publishArtisanBenefitsResource,
  sendArtisanSupportMessage,
  setArtisanPortfolioConsent,
  setArtisanRecognitionConsent
} from './artisan-support-surface-service.js';
import {
  createArtisanBenefitsReferral,
  getArtisanBenefitsReferral,
  listArtisanBenefitsReferrals
} from './artisan-benefits-service.js';
import {
  createArtisanAgreement,
  createArtisanEarningsEntry,
  getArtisanEarningsEntry,
  reviewArtisanEarnings
} from './artisan-earnings-service.js';
import {
  approveArtisanAssignmentTemplate,
  getArtisanAssignmentTemplate,
  getArtisanMaterialReservation,
  getArtisanPrivacyIncident,
  listArtisanAssignmentTemplates,
  listArtisanMaterialReservations,
  listArtisanPrivacyIncidents,
  listArtisanSettlements,
  getArtisanSettlement,
  reconcileArtisanSettlement,
  reportArtisanPrivacyIncident,
  reserveArtisanMaterial
} from './artisan-enabling-controls-service.js';
import {
  getArtisanWorkProgress,
  listArtisanWorkProgress,
  recordArtisanWorkProgress
} from './artisan-video-progress-service.js';
import {
  getArtisanApplication,
  listArtisanApplications,
  reviewArtisanApplication
} from './artisan-application-service.js';
import {
  getCartControl,
  listCartControls,
  quoteCatholicConfiguration,
  recordCartControlEvent,
  recordCartControlRecovery,
  reserveCatholicSharedStock,
  runStorefrontReconciliation,
  seedCatholicSharedSku
} from './storefront-cart-control-service.js';
import {
  accessibilityContract,
  getHealthAlert,
  getHealthStatus,
  getPrivacyPreferences,
  getRollbackSmoke,
  listHealthAlerts,
  recordHealthAlert,
  recordHealthSnapshot,
  recordRollbackSmoke,
  revokePrivacyPreferences,
  setPrivacyPreferences
} from './storefront-privacy-health-service.js';
import {
  addArtisanSkillsModule,
  enrollArtisanSkillsParticipant,
  publishArtisanSkillsProgram,
  recordArtisanSkillsModuleProgress
} from './artisan-skills-program-service.js';
import {listVaultProjectsForSubject} from './vault-project-service.js';
import {createVaultFolder, listVaultFolders} from './vault-folder-service.js';
import {createVaultDocument, submitVaultDocumentVersion} from './vault-document-service.js';
import {archiveVaultDocument, recordVaultBackupManifest, restoreVaultDocument, verifyVaultBackupManifest} from './vault-archive-service.js';
import {decideVaultApprovalRun, openVaultApprovalRun} from './vault-approval-service.js';
import {indexVaultDocumentForSearch, searchVaultDocuments} from './vault-search-service.js';
import {createVaultIpRecord} from './vault-ip-service.js';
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
  submitAccommodationRequest
} from './parish-accessibility-service.js';
import {
  listSafeguardingResources,
  publishSafeguardingResource,
  recordSafeguardingReferral,
  submitSafeguardingReport
} from './safeguarding-service.js';
import {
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
  getEngravingConstraintProfile,
  listEngravingConstraintProfiles,
  previewEngravingText,
  upsertEngravingConstraintProfile
} from './storefront-engraving-constraint-service.js';
import {
  getApparelOption,
  listApparelOptions,
  resolveApparelOptionCompatibility,
  upsertApparelOption
} from './storefront-apparel-option-service.js';
import {
  getMembershipLeadTimeEstimate,
  listMembershipLeadTimeEstimates,
  setMembershipStockPolicy
} from './storefront-stock-mto-service.js';
import {
  assignCatalogMembershipProductKind,
  getCatalogMembershipProductKind,
  listCatalogProductKinds
} from './catalog-product-kind-service.js';
import {
  getCatalogProductKindVariant,
  listCatalogProductKindVariants,
  upsertCatalogProductKindVariant
} from './catalog-product-kind-variant-service.js';
import {
  assertArtisanPublicationTarget,
  assertCatholicMarketplaceGate,
  assertOffertoryBoundary,
  getArtisanPublicationTarget,
  listArtisanPublicationTargets,
  getModuleBoundary,
  listModuleBoundaries
} from './storefront-module-boundary-service.js';
import {
  expireAbandonedStorefrontCarts,
  getCartRetentionRun,
  listCartRetentionRuns
} from './storefront-cart-retention-service.js';
import {
  assertCartSwitchPreservation,
  listCartSwitchAssertions
} from './storefront-checkout-context-service.js';
import {
  acknowledgeMtoDelayNotice,
  getMtoDelayNotice,
  listOpenMtoDelayTasks,
  recordMtoPromiseDelay
} from './storefront-mto-delay-service.js';
import {
  getStorefrontQuoteProof,
  listStorefrontQuoteProofs,
  submitStorefrontQuoteProof
} from './storefront-quote-proof-service.js';
import {
  executeStorefrontSubjectTags,
  listStorefrontSubjectTags
} from './storefront-subject-tag-service.js';
import {
  expireMtoReservation,
  getMtoMaterialCode,
  getMtoReservation,
  getMtoWorkDate,
  listMtoMaterialCodes,
  listMtoWorkDates,
  listMtoProductionQueue,
  releaseMtoReservation
} from './storefront-stock-mto-service.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const TOKEN_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{15,119}$/;
const HANDLE_PATTERN = /^[a-z][a-z0-9-]{2,47}$/;
const TITLE_UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;
const LIVING_STATUSES = new Set(['LIVING', 'DECEASED', 'UNKNOWN']);

function fail(status, message, details) {
  throw new HttpError(status, message, details);
}

function requireDatabase(database) {
  if (!database?.prepare) fail(503, 'Member journeys are temporarily unavailable');
}

function readyPrincipal(principal, permission) {
  requirePermission(principal, permission);
  if (principal.mustChangePassword) fail(403, 'Password change required', {code: 'PASSWORD_CHANGE_REQUIRED'});
  return principal;
}

function sessionPepper(env) {
  const pepper = env?.MEMBER_SESSION_PEPPER;
  if (typeof pepper !== 'string' || pepper.length < 32) fail(503, 'Member session pepper is missing');
  return pepper;
}

function requestId(value) {
  if (typeof value !== 'string' || !ID_PATTERN.test(value)) fail(400, 'Request is invalid');
  return value;
}

function familyIdValue(value) {
  if (typeof value !== 'string' || !ID_PATTERN.test(value)) fail(400, 'Family is invalid');
  return value;
}

function idValue(value, label) {
  if (typeof value !== 'string' || !ID_PATTERN.test(value)) fail(400, `${label} is invalid`);
  return value;
}

function bodyValue(value, label = 'Body', max = 2000) {
  if (typeof value !== 'string') fail(400, `${label} is invalid`);
  let text;
  try { text = value.normalize('NFKC').trim(); }
  catch { fail(400, `${label} is invalid`); }
  if (!text || Array.from(text).length > max || TITLE_UNSAFE.test(text)) fail(400, `${label} is invalid`);
  return text;
}

function titleValue(value, label = 'Title') {
  if (typeof value !== 'string') fail(400, `${label} is invalid`);
  let text;
  try { text = value.normalize('NFKC').trim().replace(/\s+/g, ' '); }
  catch { fail(400, `${label} is invalid`); }
  if (!text || Array.from(text).length > 160 || TITLE_UNSAFE.test(text)) fail(400, `${label} is invalid`);
  return text;
}

function memberActor(principal) {
  return {
    subject: principal.subject,
    ownerSubject: principal.roles.includes('OWNER_SUPERADMIN') ? principal.subject : 'not-owner'
  };
}

function rejectHebrewStorefront(value) {
  if (value == null || value === '') return;
  const normalized = String(value).trim();
  if (normalized === 'CATHOLIC_CHRISTIAN' || normalized === 'catholic-christian') return;
  fail(403, 'Hebrew/Jewish monetary commerce is unavailable', {code: 'STOREFRONT_COMMERCE_UNAVAILABLE'});
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function memberCatholicCartCapability(env, principal) {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(sessionPepper(env)),
    {name: 'HMAC', hash: 'SHA-256'},
    false,
    ['sign']
  );
  const sig = new Uint8Array(await crypto.subtle.sign(
    'HMAC',
    key,
    new TextEncoder().encode(`nyahsark.member-cart.v1:${principal.accountId}:CATHOLIC_CHRISTIAN`)
  ));
  let binary = '';
  for (const byte of sig) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function engravingPayload(row) {
  return {
    profile_id: row.profile_id,
    profile_code: row.profile_code,
    label: row.label,
    max_chars: row.max_chars,
    allowed_charset: row.allowed_charset,
    enabled: row.enabled,
    faith_scope: 'CATHOLIC',
    payment_executed: false,
    order_placed: false
  };
}

function refuseEngravingCommerce(input) {
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  if (input?.paymentExecuted === true || input?.payment_executed === true || input?.price || input?.photo || input?.file) {
    fail(400, 'Engraving checks do not take payment or photos');
  }
}

export async function listMemberEngravingProfiles(database, principal, input = {}) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  refuseEngravingCommerce(input);
  const listed = await listEngravingConstraintProfiles(database, memberActor(principal));
  const items = (listed.items || []).map(engravingPayload);
  return {state: items.length ? 'ready' : 'empty', faith_scope: 'CATHOLIC', payment_executed: false, order_placed: false, items};
}

export async function getMemberEngravingProfile(database, principal, profileCode, input = {}) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  refuseEngravingCommerce(input);
  const detail = await getEngravingConstraintProfile(database, profileCode, memberActor(principal));
  return engravingPayload(detail);
}

export async function saveMemberEngravingProfile(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  refuseEngravingCommerce(input);
  const saved = await upsertEngravingConstraintProfile(database, {
    requestId: requestId(input?.requestId),
    profileCode: input?.profileCode || input?.profile_code,
    label: input?.label,
    maxChars: input?.maxChars ?? input?.max_chars,
    allowedCharset: input?.allowedCharset || input?.allowed_charset,
    enabled: input?.enabled
  }, memberActor(principal));
  const detail = await getEngravingConstraintProfile(database, saved.profile_code, memberActor(principal));
  return {...engravingPayload(detail), idempotent: saved.idempotent};
}

export async function previewMemberEngravingText(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  refuseEngravingCommerce(input);
  const preview = await previewEngravingText(database, {
    requestId: requestId(input?.requestId),
    profileCode: input?.profileCode || input?.profile_code,
    text: input?.text
  }, memberActor(principal));
  return {
    profile_id: preview.profile_id,
    profile_code: preview.profile_code,
    status: preview.status,
    max_chars: preview.max_chars,
    allowed_charset: preview.allowed_charset,
    character_count: preview.character_count,
    faith_scope: 'CATHOLIC',
    payment_executed: false,
    order_placed: false,
    idempotent: preview.idempotent
  };
}

function apparelPayload(row) {
  return {
    option_id: row.option_id,
    option_code: row.option_code,
    size_code: row.size_code,
    color_code: row.color_code,
    label: row.label,
    enabled: row.enabled !== false,
    faith_scope: 'CATHOLIC',
    payment_executed: false,
    photo_uploaded: false,
    order_placed: false
  };
}

function refuseApparelCommerce(input) {
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  if (input?.paymentExecuted === true || input?.payment_executed === true || input?.price || input?.photo || input?.file || input?.stock) {
    fail(400, 'Apparel options do not take payment, photos, or stock');
  }
}

export async function listMemberApparelOptions(database, principal, input = {}) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  refuseApparelCommerce(input);
  const listed = await listApparelOptions(database);
  const items = (listed.items || []).map(apparelPayload);
  return {state: items.length ? 'ready' : 'empty', faith_scope: 'CATHOLIC', payment_executed: false, photo_uploaded: false, order_placed: false, items};
}

export async function getMemberApparelOption(database, principal, optionCode, input = {}) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  refuseApparelCommerce(input);
  return apparelPayload(await getApparelOption(database, optionCode, memberActor(principal)));
}

export async function saveMemberApparelOption(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  refuseApparelCommerce(input);
  const saved = await upsertApparelOption(database, {
    requestId: requestId(input?.requestId),
    optionCode: input?.optionCode || input?.option_code,
    sizeCode: input?.sizeCode || input?.size_code,
    colorCode: input?.colorCode || input?.color_code,
    label: input?.label,
    enabled: input?.enabled
  }, memberActor(principal));
  const detail = await getApparelOption(database, saved.option_code, memberActor(principal));
  return {...apparelPayload(detail), idempotent: saved.idempotent};
}

export async function checkMemberApparelOption(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  refuseApparelCommerce(input);
  const resolved = await resolveApparelOptionCompatibility(database, {
    sizeCode: input?.sizeCode || input?.size_code,
    colorCode: input?.colorCode || input?.color_code
  });
  return {...apparelPayload(resolved), available: true};
}

function leadTimePayload(row) {
  return {
    membership_id: row.membership_id,
    stock_policy: row.stock_policy,
    lead_time_days_estimate: row.lead_time_days_estimate,
    estimate_kind: row.estimate_kind || (row.stock_policy === 'MADE_TO_ORDER' ? 'MANUFACTURING_ESTIMATE' : 'NOT_APPLICABLE'),
    guaranteed: false,
    faith_scope: 'CATHOLIC',
    payment_executed: false,
    shipment_created: false
  };
}

function refuseLeadTimeCommerce(input) {
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  if (input?.paymentExecuted === true || input?.payment_executed === true || input?.price || input?.photo || input?.tracking || input?.carrier) {
    fail(400, 'Lead times do not take payment or create a shipment');
  }
}

export async function listMemberLeadTimes(database, principal, input = {}) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  refuseLeadTimeCommerce(input);
  const listed = await listMembershipLeadTimeEstimates(database);
  const items = (listed.items || []).map(leadTimePayload);
  return {state: items.length ? 'ready' : 'empty', faith_scope: 'CATHOLIC', payment_executed: false, shipment_created: false, items};
}

export async function getMemberLeadTime(database, principal, membershipId, input = {}) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  refuseLeadTimeCommerce(input);
  return leadTimePayload(await getMembershipLeadTimeEstimate(database, membershipId));
}

export async function saveMemberLeadTime(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  refuseLeadTimeCommerce(input);
  const saved = await setMembershipStockPolicy(database, {
    requestId: requestId(input?.requestId),
    membershipId: input?.membershipId || input?.membership_id,
    stockPolicy: input?.stockPolicy || input?.stock_policy,
    leadTimeDaysEstimate: input?.leadTimeDaysEstimate ?? input?.lead_time_days_estimate
  }, memberActor(principal));
  return {...leadTimePayload(saved), idempotent: saved.idempotent};
}

function productKindPayload(row) {
  return {
    membership_id: row.membership_id || null,
    kind_code: row.kind_code,
    kind_label: row.kind_label,
    supports_unique_stock: row.supports_unique_stock,
    supports_variants: row.supports_variants,
    faith_scope: 'CATHOLIC',
    payment_executed: false,
    photo_uploaded: false,
    order_placed: false
  };
}

function refuseProductKindCommerce(input) {
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  if (input?.paymentExecuted === true || input?.payment_executed === true || input?.price || input?.photo || input?.file) {
    fail(400, 'Product kinds do not take payment or photos');
  }
}

export async function listMemberProductKinds(database, principal, input = {}) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  refuseProductKindCommerce(input);
  const listed = await listCatalogProductKinds(database);
  const items = (listed.items || []).map(productKindPayload);
  return {state: items.length ? 'ready' : 'empty', faith_scope: 'CATHOLIC', payment_executed: false, photo_uploaded: false, order_placed: false, items};
}

export async function getMemberProductKind(database, principal, membershipId, input = {}) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  refuseProductKindCommerce(input);
  return productKindPayload(await getCatalogMembershipProductKind(database, membershipId));
}

export async function saveMemberProductKind(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  refuseProductKindCommerce(input);
  const saved = await assignCatalogMembershipProductKind(database, {
    requestId: requestId(input?.requestId),
    membershipId: input?.membershipId || input?.membership_id,
    kindCode: input?.kindCode || input?.kind_code
  }, memberActor(principal));
  return {...productKindPayload(saved), idempotent: saved.idempotent};
}

function variantPayload(row) {
  return {
    variant_id: row.variant_id,
    kind_code: row.kind_code,
    variant_code: row.variant_code,
    label: row.label,
    size_label: row.size_label,
    material_label: row.material_label,
    sku_descriptor: row.sku_descriptor,
    enabled: row.enabled !== false,
    faith_scope: 'CATHOLIC',
    payment_executed: false,
    photo_uploaded: false,
    order_placed: false,
    price_selected: false
  };
}

function refuseVariantCommerce(input) {
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  if (input?.paymentExecuted === true || input?.payment_executed === true || input?.price || input?.photo || input?.file) {
    fail(400, 'Kind variants do not take payment or photos');
  }
}

export async function listMemberProductKindVariants(database, principal, kindCode, input = {}) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  refuseVariantCommerce(input);
  const listed = await listCatalogProductKindVariants(database, kindCode);
  const items = (listed.items || []).map(variantPayload);
  return {
    state: items.length ? 'ready' : 'empty',
    kind_code: kindCode,
    faith_scope: 'CATHOLIC',
    payment_executed: false,
    photo_uploaded: false,
    price_selected: false,
    order_placed: false,
    items
  };
}

export async function getMemberProductKindVariant(database, principal, variantId, input = {}) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  refuseVariantCommerce(input);
  return variantPayload(await getCatalogProductKindVariant(database, variantId));
}

export async function saveMemberProductKindVariant(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  refuseVariantCommerce(input);
  const saved = await upsertCatalogProductKindVariant(database, {
    requestId: requestId(input?.requestId),
    kindCode: input?.kindCode || input?.kind_code,
    variantCode: input?.variantCode || input?.variant_code,
    label: input?.label,
    sizeLabel: input?.sizeLabel ?? input?.size_label,
    materialLabel: input?.materialLabel ?? input?.material_label,
    skuDescriptor: input?.skuDescriptor || input?.sku_descriptor,
    enabled: input?.enabled
  }, memberActor(principal));
  return {...variantPayload(saved), idempotent: saved.idempotent};
}

function boundaryPayload(row) {
  return {
    boundary_code: row.boundary_code,
    status: row.status,
    target_storefront_policy: row.target_storefront_policy,
    donor_data_allowed: row.donor_data_allowed === true,
    private_idd_allowed: row.private_idd_allowed === true,
    listing_published: false,
    faith_inferred: false
  };
}

export async function listMemberModuleBoundaries(database, principal) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  const listed = await listModuleBoundaries(database);
  const items = (listed.items || []).map(boundaryPayload);
  return {state: items.length ? 'ready' : 'empty', listing_published: false, faith_inferred: false, items};
}

export async function getMemberModuleBoundary(database, principal, boundaryCode) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  return boundaryPayload(await getModuleBoundary(database, boundaryCode));
}

export async function checkMemberOffertoryBoundary(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  if (input?.includeDonorData === true || input?.include_donor_data === true) {
    fail(409, 'Offertory donor data must not enter commerce boundaries');
  }
  const checked = await assertOffertoryBoundary(database, {
    requestId: requestId(input?.requestId),
    includeDonorData: false,
    storefrontKey: 'CATHOLIC_CHRISTIAN'
  }, memberActor(principal));
  return {
    boundary_code: checked.boundary_code,
    status: checked.status,
    donor_data_exposed: false,
    hebrew_storefront_allowed: false,
    listing_published: false,
    idempotent: checked.idempotent
  };
}

export async function checkMemberMarketplaceGate(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  const checked = await assertCatholicMarketplaceGate(database, {
    requestId: requestId(input?.requestId)
  }, memberActor(principal));
  return {
    boundary_code: checked.boundary_code,
    status: checked.status,
    executable: false,
    seller_registration_allowed: false,
    dependency_gated: checked.dependency_gated === true,
    listing_published: false,
    idempotent: checked.idempotent
  };
}

function publicationTargetPayload(row) {
  return {
    target_id: row.target_id,
    artifact_id: row.artifact_id,
    catholic_target: true,
    hebrew_target: false,
    catholic_approval_state: row.catholic_approval_state,
    hebrew_approval_state: 'NONE',
    separate_approvals_required: true,
    faith_inferred: false,
    listing_published: false,
    payment_executed: false
  };
}

export async function listMemberPublicationTargets(database, principal) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  const listed = await listArtisanPublicationTargets(database);
  const items = (listed.items || []).map(publicationTargetPayload);
  return {
    state: items.length ? 'ready' : 'empty',
    hebrew_target: false,
    faith_inferred: false,
    listing_published: false,
    items
  };
}

export async function getMemberPublicationTarget(database, principal, artifactId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  return publicationTargetPayload(await getArtisanPublicationTarget(database, artifactId));
}

export async function saveMemberPublicationTarget(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  if (input?.hebrewTarget === true || input?.hebrew_target === true) {
    fail(403, 'Hebrew/Jewish catalog targets are not created here', {code: 'STOREFRONT_COMMERCE_UNAVAILABLE'});
  }
  if (input?.inferFaithFromArtisan === true || input?.infer_faith_from_artisan === true) {
    fail(409, 'Artisan faith must not be inferred for catalog targeting');
  }
  if (input?.catholicTarget === false || input?.catholic_target === false) {
    fail(400, 'An explicit Catholic catalog target is required');
  }
  const saved = await assertArtisanPublicationTarget(database, {
    requestId: requestId(input?.requestId),
    artifactId: input?.artifactId || input?.artifact_id,
    catholicTarget: true,
    hebrewTarget: false,
    inferFaithFromArtisan: false
  }, memberActor(principal));
  return {
    ...publicationTargetPayload(saved),
    catholic_approval_state: 'PENDING',
    idempotent: saved.idempotent
  };
}

function retentionPayload(row) {
  return {
    run_id: row.run_id,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    as_of: row.as_of,
    expired_count: row.expired_count,
    other_storefront_touched: false,
    rows_deleted: false,
    carts_merged: false,
    payment_executed: false
  };
}

export async function listMemberCartRetention(database, principal, input = {}) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  const listed = await listCartRetentionRuns(database, 'CATHOLIC_CHRISTIAN');
  const items = (listed.items || []).map(retentionPayload);
  return {
    state: items.length ? 'ready' : 'empty',
    storefront_key: 'CATHOLIC_CHRISTIAN',
    other_storefront_touched: false,
    rows_deleted: false,
    carts_merged: false,
    payment_executed: false,
    items
  };
}

export async function getMemberCartRetention(database, principal, runId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  return retentionPayload(await getCartRetentionRun(database, runId));
}

export async function expireMemberCartRetention(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  if (input?.paymentExecuted === true || input?.payment_executed === true) {
    fail(400, 'Cart retention does not take payment');
  }
  const asOf = Number(input?.asOf ?? input?.as_of);
  const saved = await expireAbandonedStorefrontCarts(database, {
    requestId: requestId(input?.requestId),
    storefrontKey: 'CATHOLIC_CHRISTIAN',
    asOf
  }, memberActor(principal));
  return {
    ...retentionPayload(saved),
    idempotent: saved.idempotent
  };
}

function delayPayload(row) {
  return {
    notice_id: row.notice_id,
    reservation_id: row.reservation_id,
    previous_promise_date: row.previous_promise_date,
    new_promise_date: row.new_promise_date,
    reason_code: row.reason_code,
    staff_task_status: row.staff_task_status,
    customer_notified: false,
    money_moved: false,
    live_email_sent: false,
    faith_scope: 'CATHOLIC'
  };
}

const DELAY_REASONS = new Set(['MATERIAL_DELAY', 'CAPACITY_SHIFT', 'QUALITY_HOLD', 'CARRIER_DELAY']);

export async function listMemberMtoDelays(database, principal, input = {}) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  const listed = await listOpenMtoDelayTasks(database);
  const items = (listed.items || []).map(delayPayload);
  return {
    state: items.length ? 'ready' : 'empty',
    customer_notified: false,
    money_moved: false,
    live_email_sent: false,
    items
  };
}

export async function getMemberMtoDelay(database, principal, noticeId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  return delayPayload(await getMtoDelayNotice(database, noticeId));
}

export async function recordMemberMtoDelay(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  if (input?.customerNotified === true || input?.customer_notified === true || input?.liveEmailSent === true || input?.live_email_sent === true) {
    fail(400, 'A delay notice does not email the customer');
  }
  if (input?.moneyMoved === true || input?.money_moved === true || input?.paymentExecuted === true || input?.payment_executed === true) {
    fail(400, 'A delay notice does not move money');
  }
  const reason = input?.reasonCode || input?.reason_code;
  if (!DELAY_REASONS.has(reason)) fail(400, 'Delay reason is invalid');
  const saved = await recordMtoPromiseDelay(database, {
    requestId: requestId(input?.requestId),
    reservationId: input?.reservationId || input?.reservation_id,
    newPromiseDate: input?.newPromiseDate || input?.new_promise_date,
    reasonCode: reason
  }, memberActor(principal));
  return {...delayPayload(saved), idempotent: saved.idempotent};
}

export async function acknowledgeMemberMtoDelay(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  if (input?.customerNotified === true || input?.customer_notified === true || input?.liveEmailSent === true || input?.live_email_sent === true) {
    fail(400, 'A delay acknowledgement does not email the customer');
  }
  const noticeId = input?.noticeId || input?.notice_id;
  const saved = await acknowledgeMtoDelayNotice(database, {
    requestId: requestId(input?.requestId),
    noticeId
  }, memberActor(principal));
  const detail = await getMtoDelayNotice(database, noticeId);
  return {...delayPayload(detail), idempotent: saved.idempotent};
}

const PROOF_KINDS = new Set(['CUSTOM_ARTWORK', 'PERSONALIZED_GIFT', 'APPAREL', 'ENGRAVING', 'MEMORIAL_MARKER']);

function proofPayload(row) {
  return {
    proof_id: row.proof_id,
    membership_id: row.membership_id,
    proof_kind: row.proof_kind,
    status: row.status,
    cemetery_restriction_ack: row.cemetery_restriction_ack === true,
    checkout_allowed: false,
    price_selected: false,
    photo_uploaded: false,
    order_placed: false,
    faith_scope: 'CATHOLIC'
  };
}

function refuseProofCommerce(input) {
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  if (input?.price || input?.pricedCents != null || input?.priced_cents != null || input?.paymentExecuted === true || input?.payment_executed === true) {
    fail(400, 'Quote proofs do not set a price');
  }
  if (input?.photo || input?.file || input?.attachment || input?.attachmentObjectKey || input?.attachment_object_key) {
    fail(400, 'Quote proofs do not upload a photo');
  }
  if (input?.configuration && typeof input.configuration === 'object') {
    for (const key of Object.keys(input.configuration)) {
      if (/price|photo|file|attachment|cent/i.test(key)) fail(400, 'Quote proofs do not set a price or upload a photo');
    }
  }
}

export async function listMemberQuoteProofs(database, principal, input = {}) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  refuseProofCommerce(input);
  const listed = await listStorefrontQuoteProofs(database);
  const items = (listed.items || []).map(proofPayload);
  return {
    state: items.length ? 'ready' : 'empty',
    checkout_allowed: false,
    price_selected: false,
    photo_uploaded: false,
    order_placed: false,
    items
  };
}

export async function getMemberQuoteProof(database, principal, proofId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  return proofPayload(await getStorefrontQuoteProof(database, proofId));
}

export async function saveMemberQuoteProof(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  refuseProofCommerce(input);
  const proofKind = input?.proofKind || input?.proof_kind;
  if (!PROOF_KINDS.has(proofKind)) fail(400, 'Proof kind is invalid');
  const saved = await submitStorefrontQuoteProof(database, {
    requestId: requestId(input?.requestId),
    membershipId: input?.membershipId || input?.membership_id,
    proofKind,
    configuration: input?.configuration && typeof input.configuration === 'object' ? input.configuration : {note: 'catholic-proof'},
    personalizationText: input?.personalizationText || input?.personalization_text || null,
    cemeteryRestrictionAck: input?.cemeteryRestrictionAck === true || input?.cemetery_restriction_ack === true,
    attachmentObjectKey: null
  }, memberActor(principal));
  return {...proofPayload(saved), idempotent: saved.idempotent};
}

function queuePayload(row) {
  return {
    reservation_id: row.reservation_id,
    membership_id: row.membership_id,
    promise_date: row.promise_date,
    status: row.status,
    faith_scope: 'CATHOLIC',
    payment_executed: false,
    money_moved: false
  };
}

export async function listMemberMtoQueue(database, principal, input = {}) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  const listed = await listMtoProductionQueue(database, {});
  const items = (listed.items || []).map(queuePayload);
  return {
    state: items.length ? 'ready' : 'empty',
    payment_executed: false,
    money_moved: false,
    items
  };
}

export async function getMemberMtoQueueItem(database, principal, reservationId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  return queuePayload(await getMtoReservation(database, reservationId));
}

export async function releaseMemberMtoReservation(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  if (input?.paymentExecuted === true || input?.payment_executed === true || input?.moneyMoved === true || input?.money_moved === true) {
    fail(400, 'Releasing a reservation does not move money');
  }
  const saved = await releaseMtoReservation(database, {
    requestId: requestId(input?.requestId),
    reservationId: input?.reservationId || input?.reservation_id
  }, memberActor(principal));
  const detail = await getMtoReservation(database, saved.reservation_id);
  return {...queuePayload(detail), idempotent: saved.idempotent};
}

export async function expireMemberMtoReservation(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  if (input?.paymentExecuted === true || input?.payment_executed === true || input?.moneyMoved === true || input?.money_moved === true) {
    fail(400, 'Expiring a reservation does not move money');
  }
  const saved = await expireMtoReservation(database, {
    requestId: requestId(input?.requestId),
    reservationId: input?.reservationId || input?.reservation_id
  }, memberActor(principal));
  return {
    reservation_id: saved.reservation_id,
    status: 'EXPIRED',
    hold_released: true,
    faith_scope: 'CATHOLIC',
    payment_executed: false,
    money_moved: false,
    idempotent: saved.idempotent
  };
}

function materialPayload(row) {
  return {
    material_pool_id: row.material_pool_id,
    material_code: row.material_code,
    faith_scope: 'CATHOLIC',
    payment_executed: false,
    counts_hidden: true
  };
}

export async function listMemberMaterialCodes(database, principal, input = {}) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  const listed = await listMtoMaterialCodes(database);
  const items = (listed.items || []).map(materialPayload);
  return {
    state: items.length ? 'ready' : 'empty',
    counts_hidden: true,
    payment_executed: false,
    items
  };
}

function workDatePayload(row) {
  return {
    capacity_slot_id: row.capacity_slot_id,
    work_date: row.work_date,
    faith_scope: 'CATHOLIC',
    payment_executed: false,
    counts_hidden: true
  };
}

export async function listMemberWorkDates(database, principal, input = {}) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  const listed = await listMtoWorkDates(database);
  const items = (listed.items || []).map(workDatePayload);
  return {
    state: items.length ? 'ready' : 'empty',
    counts_hidden: true,
    payment_executed: false,
    items
  };
}

export async function getMemberWorkDate(database, principal, workDate) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  return workDatePayload(await getMtoWorkDate(database, workDate));
}

export async function getMemberMaterialCode(database, principal, materialCode) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  return materialPayload(await getMtoMaterialCode(database, materialCode));
}

function subjectTagLabels(value) {
  const raw = Array.isArray(value) ? value : typeof value === 'string' ? value.split(',') : null;
  if (!raw || raw.length > 12) fail(400, 'Subject tags are invalid');
  return raw.map((label) => (typeof label === 'string' ? label.trim() : label)).filter((label) => label !== '');
}

export async function listMemberSubjectTags(database, principal, membershipId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  rejectHebrewStorefront(storefrontKey);
  const listed = await listStorefrontSubjectTags(database, membershipId);
  return {
    membership_id: listed.membership_id,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    state: listed.tags.length ? 'ready' : 'empty',
    faith_scope: 'CATHOLIC',
    hebrew_inventory: false,
    payment_executed: false,
    tags: listed.tags
  };
}

export async function saveMemberSubjectTags(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  if (input?.paymentExecuted === true || input?.payment_executed === true) {
    fail(400, 'Subject tags do not take payment');
  }
  const membershipId = idValue(input?.membershipId || input?.membership_id, 'Membership');
  const membership = await database.prepare(
    `SELECT content_version,content_hash
     FROM catalog_memberships
     WHERE id=? AND storefront_id='00000000-0000-5100-8000-000000000001'`
  ).bind(membershipId).first();
  if (!membership) fail(404, 'Membership not found');
  const saved = await executeStorefrontSubjectTags(database, {
    storefrontKey: 'CATHOLIC_CHRISTIAN',
    membershipId,
    requestId: requestId(input?.requestId),
    expectedContentVersion: Number(membership.content_version),
    expectedContentHash: membership.content_hash,
    tags: subjectTagLabels(input?.tags)
  }, memberActor(principal));
  return {
    membership_id: saved.membership_id,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    faith_scope: 'CATHOLIC',
    hebrew_inventory: false,
    payment_executed: false,
    tags: saved.tags,
    idempotent: saved.idempotent
  };
}

export async function getMemberCatholicCart(database, principal, env, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  rejectHebrewStorefront(storefrontKey);
  const capability = await memberCatholicCartCapability(env, principal);
  const cart = await getOrCreateStorefrontGuestCart(database, 'CATHOLIC_CHRISTIAN', capability, {
    now: Math.floor(Date.now() / 1000),
    activeTtlSeconds: 86_400,
    expirationPolicyVersion: 'member-cart-fixed-v1',
    idempotencyKey: `member-cart-${principal.accountId}`
  });
  const overlay = await listSandboxCartLines(database, principal.accountId, cart.cart_id);
  const commerceLines = Array.isArray(cart.lines) ? cart.lines : [];
  const lines = overlay.length ? overlay : commerceLines;
  return {
    cart_id: cart.cart_id,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    version: cart.version,
    expires_at: cart.expires_at,
    lines,
    state: lines.length ? 'ready' : 'empty',
    charged: false,
    live_payment: false,
    hebrew_inventory: false
  };
}

async function listSandboxCartLines(database, accountId, cartId) {
  const rows = await database.prepare(
    `SELECT id,membership_id,title,quantity FROM member_sandbox_cart_lines
     WHERE account_id=? AND cart_id=?
     ORDER BY created_at,id`
  ).bind(accountId, cartId).all();
  return (rows.results || []).map((row) => ({
    line_id: row.id,
    membership_id: row.membership_id,
    title: row.title,
    quantity: Number(row.quantity),
    storefront_key: 'CATHOLIC_CHRISTIAN',
    hebrew_inventory: false
  }));
}

export async function getMemberCatholicCartLine(database, principal, env, lineId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  rejectHebrewStorefront(storefrontKey);
  const cart = await getMemberCatholicCart(database, principal, env);
  const wanted = idValue(lineId, 'Line');
  const found = (cart.lines || []).find((item) => item.line_id === wanted);
  if (!found) fail(404, 'Cart line not found');
  return {
    state: 'ready',
    charged: false,
    live_payment: false,
    hebrew_inventory: false,
    cart_id: cart.cart_id,
    ...found
  };
}

export async function addMemberCatholicCartLine(database, principal, env, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  const addRequest = requestId(input?.requestId);
  const item = await getMemberCatholicCatalogItem(database, principal, input?.membershipId);
  const cart = await getMemberCatholicCart(database, principal, env);
  const prior = await database.prepare(
    'SELECT id,membership_id,title,quantity,cart_id FROM member_sandbox_cart_lines WHERE request_id=?'
  ).bind(addRequest).first();
  if (prior) {
    return {
      line_id: prior.id,
      membership_id: prior.membership_id,
      title: prior.title,
      quantity: Number(prior.quantity),
      cart_id: prior.cart_id,
      storefront_key: 'CATHOLIC_CHRISTIAN',
      charged: false,
      live_payment: false,
      hebrew_inventory: false,
      idempotent: true
    };
  }
  const existingLine = await database.prepare(
    'SELECT id,membership_id,title,quantity,cart_id FROM member_sandbox_cart_lines WHERE account_id=? AND membership_id=?'
  ).bind(principal.accountId, item.membership_id).first();
  if (existingLine) {
    const nextQuantity = Number(existingLine.quantity) + 1;
    if (nextQuantity > 99) fail(409, 'Catholic cart line quantity cannot exceed 99');
    return setMemberCatholicCartLineQuantity(database, principal, env, {
      requestId: addRequest,
      lineId: existingLine.id,
      quantity: nextQuantity
    });
  }
  const lineId = `sbx-line-${(await sha256Hex(`${addRequest}\nline`)).slice(0, 32)}`;
  try {
    await database.prepare(
      `INSERT INTO member_sandbox_cart_lines(
        id,account_id,cart_id,membership_id,title,quantity,storefront_key,hebrew_inventory,request_id
      ) VALUES(?,?,?,?,?,1,'CATHOLIC_CHRISTIAN',0,?)`
    ).bind(lineId, principal.accountId, cart.cart_id, item.membership_id, item.public_title, addRequest).run();
  } catch (error) {
    if (String(error).includes('UNIQUE')) fail(409, 'Catalog item is already in this Catholic cart');
    throw error;
  }
  return {
    line_id: lineId,
    membership_id: item.membership_id,
    title: item.public_title,
    quantity: 1,
    cart_id: cart.cart_id,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    charged: false,
    live_payment: false,
    hebrew_inventory: false,
    idempotent: false
  };
}

export async function setMemberCatholicCartLineQuantity(database, principal, env, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  const quantityRequest = requestId(input?.requestId);
  const lineId = idValue(input?.lineId, 'Line');
  const quantity = Number(input?.quantity);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) fail(400, 'Quantity is invalid');
  const cart = await getMemberCatholicCart(database, principal, env);
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.member-sandbox-cart-quantity.v1',
    request_id: quantityRequest,
    account_id: principal.accountId,
    cart_id: cart.cart_id,
    line_id: lineId,
    quantity
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM member_sandbox_cart_quantity_commands WHERE request_id=?'
  ).bind(quantityRequest).first();
  if (prior) {
    if (prior.request_hash !== requestHash) fail(409, 'Cart quantity retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const row = await database.prepare(
    `SELECT id,membership_id,title,quantity,cart_id FROM member_sandbox_cart_lines
     WHERE id=? AND account_id=? AND cart_id=?`
  ).bind(lineId, principal.accountId, cart.cart_id).first();
  if (!row) fail(404, 'Cart line not found');
  const commandId = `sbx-qty-${(await sha256Hex(`${quantityRequest}\nqty`)).slice(0, 32)}`;
  const result = {
    line_id: row.id,
    membership_id: row.membership_id,
    title: row.title,
    quantity,
    cart_id: row.cart_id,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    charged: false,
    live_payment: false,
    hebrew_inventory: false
  };
  await database.batch([
    database.prepare(
      'UPDATE member_sandbox_cart_lines SET quantity=? WHERE id=? AND account_id=?'
    ).bind(quantity, row.id, principal.accountId),
    database.prepare(
      `INSERT INTO member_sandbox_cart_quantity_commands(
        id,line_id,account_id,request_id,request_hash,quantity,result_json
      ) VALUES(?,?,?,?,?,?,?)`
    ).bind(commandId, row.id, principal.accountId, quantityRequest, requestHash, quantity, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function removeMemberCatholicCartLine(database, principal, env, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  const cart = await getMemberCatholicCart(database, principal, env);
  const lineId = idValue(input?.lineId, 'Line');
  const row = await database.prepare(
    'SELECT id FROM member_sandbox_cart_lines WHERE id=? AND account_id=? AND cart_id=?'
  ).bind(lineId, principal.accountId, cart.cart_id).first();
  if (!row) fail(404, 'Cart line not found');
  await database.prepare(
    'DELETE FROM member_sandbox_cart_lines WHERE id=? AND account_id=?'
  ).bind(lineId, principal.accountId).run();
  return {
    line_id: lineId,
    cart_id: cart.cart_id,
    removed: true,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    hebrew_inventory: false
  };
}

export async function sandboxMemberCheckout(database, principal, env, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:checkout:sandbox');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  const idValue = requestId(input?.requestId);
  const cart = await getMemberCatholicCart(database, principal, env);
  const lines = (cart.lines || []).map((line) => ({
    line_id: line.line_id || null,
    membership_id: line.membership_id || null,
    title: line.title || line.public_title || line.artwork_id || null,
    quantity: Number(line.quantity || 1)
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.member-sandbox-checkout.v1',
    request_id: idValue,
    account_id: principal.accountId,
    cart_id: cart.cart_id,
    storefront_key: 'CATHOLIC_CHRISTIAN'
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM member_sandbox_checkouts WHERE request_id=?'
  ).bind(idValue).first();
  if (prior) {
    if (prior.request_hash !== requestHash) fail(409, 'Sandbox checkout retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const checkoutId = `sbx-chk-${(await sha256Hex(`${idValue}\ncheckout`)).slice(0, 32)}`;
  const recordedAt = Math.floor(Date.now() / 1000);
  const result = {
    checkout_id: checkoutId,
    cart_id: cart.cart_id,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    status: 'SANDBOX_RECORDED',
    receipt: true,
    charged: false,
    live_payment: false,
    hebrew_inventory: false,
    line_count: lines.length,
    checkout_ready: lines.length > 0,
    recorded_at: recordedAt,
    lines
  };
  await database.prepare(
    `INSERT INTO member_sandbox_checkouts(
      id,account_id,cart_id,storefront_key,status,charged,live_payment,hebrew_inventory,line_count,
      request_id,request_hash,result_json
    ) VALUES(?,?,?,'CATHOLIC_CHRISTIAN','SANDBOX_RECORDED',0,0,0,?,?,?,?)`
  ).bind(
    checkoutId,
    principal.accountId,
    cart.cart_id,
    cart.lines.length,
    idValue,
    requestHash,
    JSON.stringify(result)
  ).run();
  return {...result, idempotent: false};
}

export async function quoteMemberCatholicCart(database, principal, env, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:checkout:sandbox');
  rejectHebrewStorefront(storefrontKey);
  const cart = await getMemberCatholicCart(database, principal, env);
  if ((cart.lines || []).some((line) => line.membership_id && line.title)) {
    return {
      cart_id: cart.cart_id,
      storefront_key: 'CATHOLIC_CHRISTIAN',
      state: cart.lines.length ? 'ready' : 'empty',
      charged: false,
      live_payment: false,
      hebrew_inventory: false,
      lines: cart.lines
    };
  }
  if (!Number.isSafeInteger(cart.version) || cart.version < 1) {
    return {
      cart_id: cart.cart_id,
      storefront_key: 'CATHOLIC_CHRISTIAN',
      state: 'empty',
      charged: false,
      live_payment: false,
      hebrew_inventory: false,
      lines: [],
      snapshot_hash: null
    };
  }
  const capability = await memberCatholicCartCapability(env, principal);
  const snapshot = await readStorefrontCartQuoteSnapshot(
    database,
    'CATHOLIC_CHRISTIAN',
    capability,
    cart.cart_id,
    cart.version,
    {now: Math.floor(Date.now() / 1000)}
  );
  return {
    ...snapshot,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    state: (snapshot.lines || []).length ? 'ready' : 'empty',
    charged: false,
    live_payment: false,
    hebrew_inventory: false
  };
}

export async function getMemberSandboxCheckout(database, principal, checkoutId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:checkout:sandbox');
  const row = await database.prepare(
    `SELECT id,cart_id,storefront_key,status,line_count,result_json,created_at
     FROM member_sandbox_checkouts WHERE id=? AND account_id=?`
  ).bind(idValue(checkoutId, 'Checkout'), principal.accountId).first();
  if (!row) fail(404, 'Checkout not found');
  const recorded = JSON.parse(row.result_json || '{}');
  return {
    ...recorded,
    state: 'ready',
    checkout_id: row.id,
    cart_id: row.cart_id,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    status: row.status,
    receipt: true,
    charged: false,
    live_payment: false,
    hebrew_inventory: false,
    line_count: Number(row.line_count),
    recorded_at: Number(row.created_at),
    created_at: Number(row.created_at)
  };
}

export async function getMemberCatholicCatalogItem(database, principal, membershipId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT m.id,m.public_title,m.public_description,m.storefront_slug,m.publication_state,s.storefront_key
     FROM catalog_memberships m
     JOIN commerce_storefronts s ON s.id=m.storefront_id
     WHERE m.id=? AND s.storefront_key='CATHOLIC_CHRISTIAN' AND m.publication_state='PUBLISHED'`
  ).bind(idValue(membershipId, 'Membership')).first();
  if (!row) fail(404, 'Catalog item not found');
  return {
    state: 'ready',
    membership_id: row.id,
    public_title: row.public_title,
    public_description: row.public_description || '',
    storefront_slug: row.storefront_slug,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    hebrew_inventory: false
  };
}

export async function listMemberCatholicCatalog(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT m.id,m.public_title,m.storefront_slug,m.publication_state,s.storefront_key
     FROM catalog_memberships m
     JOIN commerce_storefronts s ON s.id=m.storefront_id
     WHERE s.storefront_key='CATHOLIC_CHRISTIAN' AND m.publication_state='PUBLISHED'
     ORDER BY m.public_title
     LIMIT 24`
  ).all();
  const items = (rows.results || []).map((row) => ({
    membership_id: row.id,
    public_title: row.public_title,
    storefront_slug: row.storefront_slug,
    storefront_key: 'CATHOLIC_CHRISTIAN'
  }));
  return {
    state: items.length ? 'ready' : 'empty',
    storefront_key: 'CATHOLIC_CHRISTIAN',
    hebrew_inventory: false,
    items
  };
}

export async function listMemberSandboxCheckouts(database, principal) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:checkout:sandbox');
  const rows = await database.prepare(
    `SELECT id,cart_id,storefront_key,status,line_count,result_json,created_at
     FROM member_sandbox_checkouts WHERE account_id=?
     ORDER BY created_at DESC LIMIT 20`
  ).bind(principal.accountId).all();
  const items = (rows.results || []).map((row) => {
    const recorded = JSON.parse(row.result_json || '{}');
    return {
      checkout_id: row.id,
      cart_id: row.cart_id,
      storefront_key: row.storefront_key,
      status: row.status,
      receipt: true,
      charged: false,
      live_payment: false,
      hebrew_inventory: false,
      line_count: Number(row.line_count),
      checkout_ready: recorded.checkout_ready === true,
      lines: Array.isArray(recorded.lines) ? recorded.lines : [],
      recorded_at: Number(row.created_at),
      created_at: Number(row.created_at)
    };
  });
  return {
    state: items.length ? 'ready' : 'empty',
    receipt: true,
    charged: false,
    live_payment: false,
    hebrew_inventory: false,
    items
  };
}

export async function listMemberFamily(database, principal) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const spaces = await listFamilySpacesForSubject(database, principal.subject, memberActor(principal));
  const pendingRows = await database.prepare(
    `SELECT i.id,i.family_id,i.expires_at,s.display_name
     FROM family_invitations i
     JOIN family_spaces s ON s.id=i.family_id
     WHERE i.invitee_subject=? AND i.status='PENDING'
     ORDER BY i.expires_at ASC LIMIT 20`
  ).bind(principal.subject).all();
  const pending = (pendingRows.results || []).map((row) => ({
    invitation_id: row.id,
    family_id: row.family_id,
    display_name: row.display_name,
    expires_at: Number(row.expires_at),
    invitation_only: true
  }));
  const outgoingRows = await database.prepare(
    `SELECT i.id,i.family_id,i.invitee_subject,i.expires_at,s.display_name,a.handle AS invitee_handle
     FROM family_invitations i
     JOIN family_spaces s ON s.id=i.family_id
     JOIN family_memberships m ON m.family_id=i.family_id AND m.account_subject=? AND m.role='ADMIN' AND m.status='ACTIVE'
     LEFT JOIN member_accounts a ON a.account_subject=i.invitee_subject
     WHERE i.inviter_subject=? AND i.status='PENDING'
     ORDER BY i.expires_at ASC LIMIT 20`
  ).bind(principal.subject, principal.subject).all();
  const outgoing = (outgoingRows.results || []).map((row) => ({
    invitation_id: row.id,
    family_id: row.family_id,
    display_name: row.display_name,
    invitee_handle: row.invitee_handle || null,
    expires_at: Number(row.expires_at),
    invitation_only: true,
    invitation_token: undefined
  }));
  const items = spaces.items || [];
  return {
    state: items.length ? 'ready' : 'empty',
    invitation_only: true,
    faith_inferred: false,
    pending_invitations: pending.length,
    pending,
    outgoing_invitations: outgoing.length,
    outgoing,
    items
  };
}

export async function createMemberFamilyInvitation(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const handle = typeof input?.inviteeHandle === 'string' ? input.inviteeHandle.trim().toLowerCase() : '';
  if (!HANDLE_PATTERN.test(handle) || handle.includes('--')) fail(400, 'Invitee handle is invalid');
  const invitee = await database.prepare(
    'SELECT account_subject,handle FROM member_accounts WHERE handle=?'
  ).bind(handle).first();
  if (!invitee) fail(404, 'Invitee not found');
  const created = await createFamilyInvitation(database, {
    requestId: requestId(input?.requestId),
    familyId: familyIdValue(input?.familyId),
    inviteeSubject: invitee.account_subject
  }, memberActor(principal));
  return {
    invitation_id: created.invitation_id,
    family_id: created.family_id,
    invitee_handle: invitee.handle,
    status: created.status,
    expires_at: created.expires_at,
    invitation_only: true,
    faith_inferred: false,
    idempotent: created.idempotent === true
  };
}

async function acceptAddressedFamilyInvitation(database, principal, input) {
  const invitationId = idValue(input?.invitationId, 'Invitation');
  const acceptRequest = requestId(input?.requestId);
  const nowSeconds = Math.floor(Date.now() / 1000);
  const invitation = await database.prepare(
    `SELECT id,family_id,invitee_subject,status,expires_at FROM family_invitations WHERE id=?`
  ).bind(invitationId).first();
  if (!invitation || invitation.invitee_subject !== principal.subject) fail(404, 'Family invitation not found');
  if (invitation.status === 'ACCEPTED') {
    const priorAccepted = await database.prepare(
      'SELECT request_hash,result_json FROM family_invitation_commands WHERE request_id=?'
    ).bind(acceptRequest).first();
    if (priorAccepted) return {...JSON.parse(priorAccepted.result_json), idempotent: true};
  }
  if (invitation.status !== 'PENDING') fail(409, 'Family invitation is not pending');
  if (Number(invitation.expires_at) < nowSeconds) fail(409, 'Family invitation has expired');
  const membershipHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-membership.v1',
    family_id: invitation.family_id,
    account_subject: principal.subject,
    role: 'MEMBER',
    status: 'ACTIVE'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-invitation-accept.v1',
    request_id: acceptRequest,
    invitation_id: invitation.id,
    acceptor_subject: principal.subject,
    actor: principal.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM family_invitation_commands WHERE request_id=?'
  ).bind(acceptRequest).first();
  if (prior) {
    if (prior.request_hash !== requestHash) fail(409, 'Family invitation accept retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const membershipId = `family-mem-${(await sha256Hex(`${acceptRequest}\naccept`)).slice(0, 32)}`;
  const commandId = `family-cmd-${(await sha256Hex(`${acceptRequest}\naccept`)).slice(0, 32)}`;
  const result = {
    invitation_id: invitation.id,
    family_id: invitation.family_id,
    membership_id: membershipId,
    account_subject: principal.subject,
    role: 'MEMBER',
    status: 'ACCEPTED',
    invitation_only: true
  };
  await database.batch([
    database.prepare(
      `UPDATE family_invitations SET status='ACCEPTED' WHERE id=? AND status='PENDING'`
    ).bind(invitation.id),
    database.prepare(
      `INSERT INTO family_memberships(id,family_id,account_subject,role,status,content_hash)
       VALUES(?,?,?,'MEMBER','ACTIVE',?)`
    ).bind(membershipId, invitation.family_id, principal.subject, membershipHash),
    database.prepare(
      `INSERT INTO family_invitation_commands(id,family_id,invitation_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?,?,'ACCEPT_INVITATION',?)`
    ).bind(commandId, invitation.family_id, invitation.id, acceptRequest, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function acceptMemberFamilyInvitation(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  if (input?.invitationId) return acceptAddressedFamilyInvitation(database, principal, input);
  if (typeof input?.invitationToken !== 'string' || !TOKEN_PATTERN.test(input.invitationToken)) {
    fail(400, 'Invitation token is invalid');
  }
  return acceptFamilyInvitation(database, {
    requestId: requestId(input?.requestId),
    invitationToken: input.invitationToken,
    acceptorSubject: principal.subject
  }, memberActor(principal));
}

export async function declineMemberFamilyInvitation(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const invitationId = idValue(input?.invitationId, 'Invitation');
  const declineRequest = requestId(input?.requestId);
  const invitation = await database.prepare(
    `SELECT id,family_id,invitee_subject,status FROM family_invitations WHERE id=?`
  ).bind(invitationId).first();
  if (!invitation || invitation.invitee_subject !== principal.subject) fail(404, 'Family invitation not found');
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-invitation-decline.v1',
    request_id: declineRequest,
    invitation_id: invitation.id,
    actor: principal.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM family_invitation_decline_commands WHERE request_id=?'
  ).bind(declineRequest).first();
  if (prior) {
    if (prior.request_hash !== requestHash) fail(409, 'Family invitation decline retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  if (invitation.status === 'DECLINED') fail(409, 'Family invitation is not pending');
  if (invitation.status !== 'PENDING') fail(409, 'Family invitation is not pending');
  const commandId = `family-dcmd-${(await sha256Hex(`${declineRequest}\ndecline`)).slice(0, 32)}`;
  const result = {
    invitation_id: invitation.id,
    family_id: invitation.family_id,
    account_subject: principal.subject,
    status: 'DECLINED',
    invitation_only: true
  };
  await database.batch([
    database.prepare(
      `UPDATE family_invitations SET status='DECLINED' WHERE id=? AND status='PENDING'`
    ).bind(invitation.id),
    database.prepare(
      `INSERT INTO family_invitation_decline_commands(
        id,family_id,invitation_id,request_id,request_hash,action,result_json
      ) VALUES(?,?,?,?,?,'DECLINE_INVITATION',?)`
    ).bind(commandId, invitation.family_id, invitation.id, declineRequest, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function getMemberFamilyTree(database, principal, familyId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const tree = await getFamilyTree(database, familyIdValue(familyId), memberActor(principal));
  return {
    ...tree,
    state: (tree.people || []).length ? 'ready' : 'empty'
  };
}

export async function getMemberFamilyCalendar(database, principal, familyId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const id = familyIdValue(familyId);
  const listed = await listFamilyCalendarEvents(database, id, memberActor(principal));
  const rsvps = await database.prepare(
    `SELECT id,event_id,account_subject,response FROM family_event_rsvps WHERE family_id=? ORDER BY created_at`
  ).bind(id).all();
  const byEvent = new Map();
  for (const row of rsvps.results || []) {
    const items = byEvent.get(row.event_id) || [];
    items.push({
      rsvp_id: row.id,
      account_subject: row.account_subject,
      response: row.response,
      faith_inferred: false
    });
    byEvent.set(row.event_id, items);
  }
  return {
    ...listed,
    items: (listed.items || []).map((item) => ({
      ...item,
      rsvps: byEvent.get(item.event_id) || []
    })),
    state: (listed.items || []).length ? 'ready' : 'empty'
  };
}

export async function createMemberFamilyPerson(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const livingStatus = input?.livingStatus || 'UNKNOWN';
  if (!LIVING_STATUSES.has(livingStatus)) fail(400, 'Living status is invalid');
  return createFamilyPerson(database, {
    requestId: requestId(input?.requestId),
    familyId: familyIdValue(input?.familyId),
    displayName: titleValue(input?.displayName, 'Display name'),
    livingStatus,
    privacyLevel: input?.privacyLevel || 'FAMILY_ONLY'
  }, memberActor(principal));
}

export async function createMemberFamilyCalendarEvent(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  return createFamilyCalendarEvent(database, {
    requestId: requestId(input?.requestId),
    familyId: familyIdValue(input?.familyId),
    title: titleValue(input?.title),
    startsAt: input?.startsAt,
    timezone: input?.timezone || 'America/New_York',
    scopeKind: input?.scopeKind === 'HOUSEHOLD' ? 'HOUSEHOLD' : undefined
  }, memberActor(principal));
}

export async function createMemberFamilyRsvp(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  return createFamilyEventRsvp(database, {
    requestId: requestId(input?.requestId),
    familyId: familyIdValue(input?.familyId),
    eventId: idValue(input?.eventId, 'Event'),
    response: input?.response,
    accountSubject: principal.subject
  }, memberActor(principal));
}

export async function getMemberFamilyForum(database, principal, familyId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const id = familyIdValue(familyId);
  const listed = await listFamilyPosts(database, id, memberActor(principal));
  const comments = await database.prepare(
    `SELECT id,post_id,author_subject,body_text FROM family_post_comments
     WHERE family_id=? AND moderation_state='VISIBLE' ORDER BY created_at`
  ).bind(id).all();
  const byPost = new Map();
  for (const row of comments.results || []) {
    const items = byPost.get(row.post_id) || [];
    items.push({
      comment_id: row.id,
      author_subject: row.author_subject,
      body_text: row.body_text,
      faith_inferred: false
    });
    byPost.set(row.post_id, items);
  }
  return {
    ...listed,
    items: (listed.items || []).map((item) => ({
      ...item,
      comments: byPost.get(item.post_id) || []
    })),
    state: (listed.items || []).length ? 'ready' : 'empty'
  };
}

export async function createMemberFamilyPost(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  return createFamilyPost(database, {
    requestId: requestId(input?.requestId),
    familyId: familyIdValue(input?.familyId),
    title: titleValue(input?.title),
    bodyText: bodyValue(input?.bodyText),
    postKind: input?.postKind || 'DISCUSSION'
  }, memberActor(principal));
}

export async function createMemberFamilyComment(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  return createFamilyPostComment(database, {
    requestId: requestId(input?.requestId),
    familyId: familyIdValue(input?.familyId),
    postId: idValue(input?.postId, 'Post'),
    bodyText: bodyValue(input?.bodyText, 'Comment', 1000)
  }, memberActor(principal));
}

export async function createMemberFamilyRelationship(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  return createFamilyRelationship(database, {
    requestId: requestId(input?.requestId),
    familyId: familyIdValue(input?.familyId),
    personAId: idValue(input?.personAId, 'Person A'),
    personBId: idValue(input?.personBId, 'Person B'),
    relationshipType: input?.relationshipType
  }, memberActor(principal));
}

function expensePayload(expense, reunion, shares, principalSubject) {
  return {
    state: 'ready',
    faith_inferred: false,
    charged: false,
    live_payment: false,
    payment_moved: false,
    family_id: reunion.family_id,
    family_name: reunion.family_name,
    reunion_id: reunion.reunion_id,
    reunion_title: reunion.title,
    expense_id: expense.id,
    label: expense.label,
    amount_cents: Number(expense.amount_cents),
    currency_code: expense.currency_code,
    status: expense.status,
    recorded_at: Number(expense.created_at),
    shares: (shares || []).map((row) => ({
      share_id: row.id,
      share_cents: Number(row.share_cents),
      self: row.account_subject === principalSubject,
      faith_inferred: false,
      charged: false,
      payment_moved: false
    }))
  };
}

async function reunionRecord(database, space, reunionId, principalSubject) {
  const reunion = await database.prepare(
    `SELECT id,title,status,created_at FROM family_reunions WHERE id=? AND family_id=?`
  ).bind(reunionId, space.family_id).first();
  if (!reunion) return null;
  const proposals = await database.prepare(
    `SELECT id,location_label,status,created_at FROM family_reunion_location_proposals
     WHERE reunion_id=? ORDER BY created_at`
  ).bind(reunion.id).all();
  const votes = await database.prepare(
    `SELECT id,proposal_id,vote_value,created_at FROM family_reunion_votes
     WHERE reunion_id=? ORDER BY created_at`
  ).bind(reunion.id).all();
  const rsvps = await database.prepare(
    `SELECT id,response,guest_count,created_at FROM family_reunion_rsvps
     WHERE reunion_id=? ORDER BY created_at`
  ).bind(reunion.id).all();
  const expenses = await database.prepare(
    `SELECT id,label,amount_cents,currency_code,status,created_at FROM family_reunion_expenses
     WHERE reunion_id=? ORDER BY created_at`
  ).bind(reunion.id).all();
  const shares = await database.prepare(
    `SELECT id,expense_id,account_subject,share_cents FROM family_reunion_expense_shares
     WHERE reunion_id=? ORDER BY created_at`
  ).bind(reunion.id).all();
  const voteItems = (votes.results || []).map((row) => ({
    vote_id: row.id,
    proposal_id: row.proposal_id,
    vote_value: row.vote_value,
    recorded_at: Number(row.created_at),
    faith_inferred: false
  }));
  const reunionView = {
    family_id: space.family_id,
    family_name: space.display_name,
    reunion_id: reunion.id,
    title: reunion.title
  };
  return {
    state: 'ready',
    faith_inferred: false,
    family_id: space.family_id,
    family_name: space.display_name,
    reunion_id: reunion.id,
    title: reunion.title,
    status: reunion.status,
    recorded_at: Number(reunion.created_at),
    charged: false,
    payment_moved: false,
    proposals: (proposals.results || []).map((row) => ({
      proposal_id: row.id,
      location_label: row.location_label,
      status: row.status,
      recorded_at: Number(row.created_at),
      votes: voteItems.filter((item) => item.proposal_id === row.id),
      faith_inferred: false
    })),
    rsvps: (rsvps.results || []).map((row) => ({
      rsvp_id: row.id,
      response: row.response,
      guest_count: Number(row.guest_count),
      recorded_at: Number(row.created_at),
      faith_inferred: false
    })),
    expenses: (expenses.results || []).map((row) => expensePayload(
      row,
      reunionView,
      (shares.results || []).filter((item) => item.expense_id === row.id),
      principalSubject
    ))
  };
}

export async function listMemberFamilyReunions(database, principal, familyId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const space = await getMemberFamilySpace(database, principal, familyId);
  const rows = await database.prepare(
    `SELECT id,title,status,created_at FROM family_reunions WHERE family_id=? ORDER BY created_at`
  ).bind(space.family_id).all();
  const items = [];
  for (const row of rows.results || []) {
    items.push(await reunionRecord(database, space, row.id, principal.subject));
  }
  return {
    state: items.length ? 'ready' : 'empty',
    faith_inferred: false,
    family_id: space.family_id,
    family_name: space.display_name,
    items
  };
}

export async function getMemberFamilyReunion(database, principal, reunionId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const wanted = idValue(reunionId, 'Reunion');
  const listed = await listMemberFamily(database, principal);
  for (const space of listed.items || []) {
    const found = await reunionRecord(database, space, wanted, principal.subject);
    if (found) return found;
  }
  fail(404, 'Family reunion not found');
}

export async function createMemberFamilyReunion(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const created = await createFamilyReunion(database, {
    requestId: requestId(input?.requestId),
    familyId: familyIdValue(input?.familyId),
    title: titleValue(input?.title)
  }, memberActor(principal));
  const detail = await getMemberFamilyReunion(database, principal, created.reunion_id);
  return {...detail, idempotent: created.idempotent};
}

export async function getMemberFamilyReunionProposal(database, principal, proposalId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const wanted = idValue(proposalId, 'Proposal');
  const listed = await listMemberFamily(database, principal);
  for (const space of listed.items || []) {
    const reunions = await listMemberFamilyReunions(database, principal, space.family_id);
    for (const reunion of reunions.items || []) {
      const found = (reunion.proposals || []).find((item) => item.proposal_id === wanted);
      if (!found) continue;
      return {
        state: 'ready',
        faith_inferred: false,
        family_id: space.family_id,
        family_name: space.display_name,
        reunion_id: reunion.reunion_id,
        reunion_title: reunion.title,
        ...found
      };
    }
  }
  fail(404, 'Location proposal not found');
}

export async function proposeMemberFamilyReunionLocation(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const created = await proposeFamilyReunionLocation(database, {
    requestId: requestId(input?.requestId),
    reunionId: idValue(input?.reunionId, 'Reunion'),
    locationLabel: titleValue(input?.locationLabel, 'Location label')
  }, memberActor(principal));
  const detail = await getMemberFamilyReunionProposal(database, principal, created.proposal_id);
  return {...detail, idempotent: created.idempotent};
}

export async function getMemberFamilyReunionVote(database, principal, voteId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const wanted = idValue(voteId, 'Vote');
  const listed = await listMemberFamily(database, principal);
  for (const space of listed.items || []) {
    const reunions = await listMemberFamilyReunions(database, principal, space.family_id);
    for (const reunion of reunions.items || []) {
      for (const proposal of reunion.proposals || []) {
        const found = (proposal.votes || []).find((item) => item.vote_id === wanted);
        if (!found) continue;
        return {
          state: 'ready',
          faith_inferred: false,
          family_id: space.family_id,
          family_name: space.display_name,
          reunion_id: reunion.reunion_id,
          reunion_title: reunion.title,
          location_label: proposal.location_label,
          ...found
        };
      }
    }
  }
  fail(404, 'Reunion vote not found');
}

export async function voteMemberFamilyReunionLocation(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  if (!['FOR', 'AGAINST', 'ABSTAIN'].includes(input?.voteValue)) fail(400, 'Vote is invalid');
  const created = await voteFamilyReunionLocation(database, {
    requestId: requestId(input?.requestId),
    proposalId: idValue(input?.proposalId, 'Proposal'),
    voteValue: input.voteValue
  }, memberActor(principal));
  const detail = await getMemberFamilyReunionVote(database, principal, created.vote_id);
  return {...detail, idempotent: created.idempotent};
}

export async function getMemberFamilyReunionRsvp(database, principal, rsvpId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const wanted = idValue(rsvpId, 'RSVP');
  const listed = await listMemberFamily(database, principal);
  for (const space of listed.items || []) {
    const reunions = await listMemberFamilyReunions(database, principal, space.family_id);
    for (const reunion of reunions.items || []) {
      const found = (reunion.rsvps || []).find((item) => item.rsvp_id === wanted);
      if (!found) continue;
      return {
        state: 'ready',
        faith_inferred: false,
        family_id: space.family_id,
        family_name: space.display_name,
        reunion_id: reunion.reunion_id,
        reunion_title: reunion.title,
        ...found
      };
    }
  }
  fail(404, 'Reunion RSVP not found');
}

export async function rsvpMemberFamilyReunion(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  if (!['YES', 'NO', 'MAYBE'].includes(input?.response)) fail(400, 'RSVP response is invalid');
  const created = await rsvpFamilyReunion(database, {
    requestId: requestId(input?.requestId),
    reunionId: idValue(input?.reunionId, 'Reunion'),
    response: input.response,
    guestCount: input?.guestCount ?? 1,
    accountSubject: principal.subject
  }, memberActor(principal));
  const detail = await getMemberFamilyReunionRsvp(database, principal, created.rsvp_id);
  return {...detail, idempotent: created.idempotent};
}

function usdCents(value) {
  if (!Number.isSafeInteger(value) || value < 1 || value > 100000000) fail(400, 'Amount is invalid');
  return value;
}

function usdCurrency(value) {
  if (value == null || value === '') return 'USD';
  if (value !== 'USD') fail(400, 'Currency is invalid');
  return 'USD';
}

export async function listMemberFamilyReunionExpenses(database, principal, reunionId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const reunion = await getMemberFamilyReunion(database, principal, reunionId);
  const items = reunion.expenses || [];
  return {
    state: items.length ? 'ready' : 'empty',
    faith_inferred: false,
    charged: false,
    live_payment: false,
    payment_moved: false,
    family_id: reunion.family_id,
    family_name: reunion.family_name,
    reunion_id: reunion.reunion_id,
    reunion_title: reunion.title,
    items
  };
}

export async function getMemberFamilyReunionExpense(database, principal, expenseId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const wanted = idValue(expenseId, 'Expense');
  const listed = await listMemberFamily(database, principal);
  for (const space of listed.items || []) {
    const reunions = await listMemberFamilyReunions(database, principal, space.family_id);
    for (const reunion of reunions.items || []) {
      const found = (reunion.expenses || []).find((item) => item.expense_id === wanted);
      if (!found) continue;
      return found;
    }
  }
  fail(404, 'Family reunion expense not found');
}

export async function recordMemberFamilyReunionExpense(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const created = await recordFamilyReunionExpense(database, {
    requestId: requestId(input?.requestId),
    reunionId: idValue(input?.reunionId, 'Reunion'),
    label: titleValue(input?.label, 'Expense label'),
    amountCents: usdCents(input?.amountCents),
    currencyCode: usdCurrency(input?.currencyCode)
  }, memberActor(principal));
  const detail = await getMemberFamilyReunionExpense(database, principal, created.expense_id);
  return {...detail, idempotent: created.idempotent};
}

export async function distributeMemberFamilyReunionExpense(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const created = await distributeFamilyReunionExpense(database, {
    requestId: requestId(input?.requestId),
    expenseId: idValue(input?.expenseId, 'Expense')
  }, memberActor(principal));
  const detail = await getMemberFamilyReunionExpense(database, principal, created.expense_id);
  return {...detail, idempotent: created.idempotent};
}

function familyProposalPayload(row, space, principalSubject) {
  return {
    state: 'ready',
    faith_inferred: false,
    family_id: space.family_id,
    family_name: space.display_name,
    proposal_id: row.id,
    title: row.title,
    body_summary: row.body_summary,
    status: row.status,
    recorded_at: Number(row.created_at),
    self: row.submitted_by_subject === principalSubject
  };
}

export async function listMemberFamilyProposals(database, principal, familyId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const space = await getMemberFamilySpace(database, principal, familyId);
  const rows = await database.prepare(
    `SELECT id,title,body_summary,status,submitted_by_subject,created_at
     FROM family_proposals WHERE family_id=? ORDER BY created_at`
  ).bind(space.family_id).all();
  const items = (rows.results || []).map((row) => familyProposalPayload(row, space, principal.subject));
  return {
    state: items.length ? 'ready' : 'empty',
    faith_inferred: false,
    family_id: space.family_id,
    family_name: space.display_name,
    items
  };
}

export async function getMemberFamilyProposal(database, principal, proposalId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const wanted = idValue(proposalId, 'Proposal');
  const listed = await listMemberFamily(database, principal);
  for (const space of listed.items || []) {
    const proposals = await listMemberFamilyProposals(database, principal, space.family_id);
    const found = (proposals.items || []).find((item) => item.proposal_id === wanted);
    if (!found) continue;
    return found;
  }
  fail(404, 'Family proposal not found');
}

export async function submitMemberFamilyProposal(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const created = await submitFamilyProposal(database, {
    requestId: requestId(input?.requestId),
    familyId: familyIdValue(input?.familyId),
    title: titleValue(input?.title),
    bodySummary: bodyValue(input?.bodySummary, 'Proposal summary', 800)
  }, memberActor(principal));
  const detail = await getMemberFamilyProposal(database, principal, created.proposal_id);
  return {...detail, idempotent: created.idempotent};
}

const SIX_MONTHS_SECONDS = 15552000;

function familyBallotVotePayload(row, space, principalSubject) {
  return {
    vote_id: row.id,
    ballot_id: row.ballot_id,
    proposal_id: row.proposal_id,
    vote_value: row.vote_value,
    self: row.voter_subject === principalSubject
  };
}

function familyBallotPayload(row, space, principalSubject, proposalIds, votes) {
  const opensAt = Number(row.opens_at);
  const closesAt = Number(row.closes_at);
  return {
    state: 'ready',
    faith_inferred: false,
    six_month: (closesAt - opensAt) >= (SIX_MONTHS_SECONDS - 86400)
      && (closesAt - opensAt) <= (SIX_MONTHS_SECONDS + 86400),
    family_id: space.family_id,
    family_name: space.display_name,
    ballot_id: row.id,
    title: row.title,
    opens_at: opensAt,
    closes_at: closesAt,
    status: row.status,
    proposal_ids: proposalIds,
    votes: votes.map((vote) => familyBallotVotePayload(vote, space, principalSubject))
  };
}

export async function listMemberFamilyBallots(database, principal, familyId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const space = await getMemberFamilySpace(database, principal, familyId);
  const rows = await database.prepare(
    `SELECT id,title,opens_at,closes_at,status,created_at
     FROM family_ballots WHERE family_id=? ORDER BY created_at`
  ).bind(space.family_id).all();
  const links = await database.prepare(
    `SELECT ballot_id,proposal_id FROM family_ballot_proposals WHERE family_id=? ORDER BY proposal_id`
  ).bind(space.family_id).all();
  const votes = await database.prepare(
    `SELECT v.id,v.ballot_id,v.proposal_id,v.voter_subject,v.vote_value
     FROM family_ballot_votes v
     JOIN family_ballots b ON b.id=v.ballot_id
     WHERE b.family_id=? ORDER BY v.created_at`
  ).bind(space.family_id).all();
  const proposalIdsByBallot = new Map();
  for (const row of links.results || []) {
    const items = proposalIdsByBallot.get(row.ballot_id) || [];
    items.push(row.proposal_id);
    proposalIdsByBallot.set(row.ballot_id, items);
  }
  const votesByBallot = new Map();
  for (const row of votes.results || []) {
    const items = votesByBallot.get(row.ballot_id) || [];
    items.push(row);
    votesByBallot.set(row.ballot_id, items);
  }
  const items = (rows.results || []).map((row) => familyBallotPayload(
    row,
    space,
    principal.subject,
    proposalIdsByBallot.get(row.id) || [],
    votesByBallot.get(row.id) || []
  ));
  return {
    state: items.length ? 'ready' : 'empty',
    faith_inferred: false,
    six_month: true,
    family_id: space.family_id,
    family_name: space.display_name,
    items
  };
}

export async function getMemberFamilyBallot(database, principal, ballotId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const wanted = idValue(ballotId, 'Ballot');
  const listed = await listMemberFamily(database, principal);
  for (const space of listed.items || []) {
    const ballots = await listMemberFamilyBallots(database, principal, space.family_id);
    const found = (ballots.items || []).find((item) => item.ballot_id === wanted);
    if (!found) continue;
    return found;
  }
  fail(404, 'Family ballot not found');
}

export async function getMemberFamilyBallotVote(database, principal, voteId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const wanted = idValue(voteId, 'Ballot vote');
  const listed = await listMemberFamily(database, principal);
  for (const space of listed.items || []) {
    const ballots = await listMemberFamilyBallots(database, principal, space.family_id);
    for (const ballot of ballots.items || []) {
      const found = (ballot.votes || []).find((item) => item.vote_id === wanted);
      if (!found) continue;
      return {
        state: 'ready',
        faith_inferred: false,
        family_id: space.family_id,
        family_name: space.display_name,
        ballot_title: ballot.title,
        ...found
      };
    }
  }
  fail(404, 'Family ballot vote not found');
}

export async function openMemberFamilyBallot(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const created = await openFamilyBallot(database, {
    requestId: requestId(input?.requestId),
    familyId: familyIdValue(input?.familyId),
    title: titleValue(input?.title, 'Ballot title'),
    proposalIds: Array.isArray(input?.proposalIds) ? input.proposalIds : []
  }, memberActor(principal));
  const detail = await getMemberFamilyBallot(database, principal, created.ballot_id);
  return {...detail, idempotent: created.idempotent};
}

export async function voteMemberFamilyBallot(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const created = await castFamilyBallotVote(database, {
    requestId: requestId(input?.requestId),
    ballotId: idValue(input?.ballotId, 'Ballot'),
    proposalId: idValue(input?.proposalId, 'Proposal'),
    voteValue: input?.voteValue
  }, memberActor(principal));
  const detail = await getMemberFamilyBallotVote(database, principal, created.vote_id);
  return {...detail, idempotent: created.idempotent};
}

const METADATA_RECORD_TYPES = new Set([
  'BIRTH', 'MARRIAGE', 'DEATH', 'DIPLOMA', 'CERTIFICATE', 'ACCOMPLISHMENT'
]);

function familyArchivePayload(row, space, principalSubject) {
  return {
    state: 'ready',
    faith_inferred: false,
    file_uploaded: false,
    live_storage: false,
    family_id: space.family_id,
    family_name: space.display_name,
    record_id: row.id,
    person_id: row.person_id || null,
    person_name: row.display_name || null,
    record_type: row.record_type,
    title: row.title,
    note: row.note,
    status: row.status,
    recorded_at: Number(row.created_at),
    self: row.uploaded_by_subject === principalSubject
  };
}

function familyMemorialPayload(person, space, principalSubject) {
  return {
    person_id: person.person_id,
    display_name: person.display_name,
    living_status: 'DECEASED',
    privacy_level: person.privacy_level,
    notes: person.notes || null,
    memorial: true,
    faith_inferred: false,
    file_uploaded: false,
    live_storage: false,
    family_id: space.family_id,
    family_name: space.display_name,
    self: person.linked_account_subject === principalSubject
  };
}

export async function listMemberFamilyMemorials(database, principal, familyId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const space = await getMemberFamilySpace(database, principal, familyId);
  const tree = await getMemberFamilyTree(database, principal, space.family_id);
  const items = (tree.people || [])
    .filter((person) => person.living_status === 'DECEASED')
    .map((person) => familyMemorialPayload(person, space, principal.subject));
  return {
    state: items.length ? 'ready' : 'empty',
    faith_inferred: false,
    file_uploaded: false,
    live_storage: false,
    memorial: true,
    family_id: space.family_id,
    family_name: space.display_name,
    items
  };
}

export async function getMemberFamilyMemorial(database, principal, personId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const wanted = idValue(personId, 'Memorial');
  const listed = await listMemberFamily(database, principal);
  for (const space of listed.items || []) {
    const memorials = await listMemberFamilyMemorials(database, principal, space.family_id);
    const found = (memorials.items || []).find((item) => item.person_id === wanted);
    if (!found) continue;
    return found;
  }
  fail(404, 'Family memorial not found');
}

export async function listMemberFamilyArchiveRecords(database, principal, familyId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const space = await getMemberFamilySpace(database, principal, familyId);
  const rows = await database.prepare(
    `SELECT r.id,r.person_id,r.record_type,r.title,r.note,r.uploaded_by_subject,r.status,r.created_at,p.display_name
     FROM family_archive_records r
     LEFT JOIN family_people p ON p.id=r.person_id
     WHERE r.family_id=? AND r.status='ACTIVE'
     ORDER BY r.created_at`
  ).bind(space.family_id).all();
  const items = (rows.results || []).map((row) => familyArchivePayload(row, space, principal.subject));
  return {
    state: items.length ? 'ready' : 'empty',
    faith_inferred: false,
    file_uploaded: false,
    live_storage: false,
    family_id: space.family_id,
    family_name: space.display_name,
    items
  };
}

export async function getMemberFamilyArchiveRecord(database, principal, recordId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const wanted = idValue(recordId, 'Archive record');
  const listed = await listMemberFamily(database, principal);
  for (const space of listed.items || []) {
    const records = await listMemberFamilyArchiveRecords(database, principal, space.family_id);
    const found = (records.items || []).find((item) => item.record_id === wanted);
    if (!found) continue;
    return found;
  }
  fail(404, 'Family archive record not found');
}

export async function createMemberFamilyArchiveRecord(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  if (!METADATA_RECORD_TYPES.has(input?.recordType)) fail(400, 'Record type is invalid');
  const created = await createFamilyArchiveRecord(database, {
    requestId: requestId(input?.requestId),
    familyId: familyIdValue(input?.familyId),
    personId: input?.personId || null,
    recordType: input.recordType,
    title: titleValue(input?.title),
    note: bodyValue(input?.note, 'Note', 400)
  }, memberActor(principal));
  const detail = await getMemberFamilyArchiveRecord(database, principal, created.record_id);
  return {...detail, idempotent: created.idempotent};
}

function familyTimelineItem(record) {
  return {
    record_id: record.record_id,
    record_type: record.record_type,
    title: record.title,
    note: record.note,
    recorded_at: record.recorded_at,
    file_uploaded: false,
    live_storage: false,
    self: record.self === true
  };
}

export async function listMemberFamilyTimelines(database, principal, familyId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const space = await getMemberFamilySpace(database, principal, familyId);
  const tree = await getMemberFamilyTree(database, principal, space.family_id);
  const records = await listMemberFamilyArchiveRecords(database, principal, space.family_id);
  const counts = new Map();
  for (const record of records.items || []) {
    if (!record.person_id) continue;
    counts.set(record.person_id, (counts.get(record.person_id) || 0) + 1);
  }
  const items = (tree.people || [])
    .filter((person) => counts.has(person.person_id))
    .map((person) => ({
      person_id: person.person_id,
      display_name: person.display_name,
      living_status: person.living_status,
      item_count: counts.get(person.person_id),
      faith_inferred: false,
      file_uploaded: false,
      live_storage: false
    }));
  return {
    state: items.length ? 'ready' : 'empty',
    faith_inferred: false,
    file_uploaded: false,
    live_storage: false,
    family_id: space.family_id,
    family_name: space.display_name,
    items
  };
}

export async function getMemberFamilyTimeline(database, principal, personId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const person = await getMemberFamilyPerson(database, principal, personId);
  const records = await listMemberFamilyArchiveRecords(database, principal, person.family_id);
  const items = (records.items || [])
    .filter((record) => record.person_id === person.person_id)
    .map(familyTimelineItem);
  return {
    state: items.length ? 'ready' : 'empty',
    faith_inferred: false,
    file_uploaded: false,
    live_storage: false,
    family_id: person.family_id,
    family_name: person.family_name,
    person_id: person.person_id,
    display_name: person.display_name,
    living_status: person.living_status,
    items
  };
}

function familyMediaPayload(row, space, principalSubject) {
  return {
    state: 'ready',
    faith_inferred: false,
    file_uploaded: false,
    file_bytes_stored: false,
    live_storage: false,
    family_id: space.family_id,
    family_name: space.display_name,
    media_id: row.media_id,
    person_id: row.person_id || null,
    media_kind: row.media_kind,
    listing_status: row.listing_status,
    title: row.title,
    note: row.note,
    youtube_video_id: row.youtube_video_id || null,
    embed_src: row.embed_src || null,
    recorded_at: Number(row.created_at),
    self: row.uploaded_by_subject === principalSubject
  };
}

export async function listMemberFamilyMedia(database, principal, familyId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const space = await getMemberFamilySpace(database, principal, familyId);
  const listed = await listFamilyMediaItems(database, space.family_id, memberActor(principal));
  const items = (listed.items || []).map((row) => familyMediaPayload(row, space, principal.subject));
  return {
    state: items.length ? 'ready' : 'empty',
    faith_inferred: false,
    file_uploaded: false,
    file_bytes_stored: false,
    live_storage: false,
    family_id: space.family_id,
    family_name: space.display_name,
    items
  };
}

export async function getMemberFamilyMedia(database, principal, mediaId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const wanted = idValue(mediaId, 'Family media');
  const listed = await listMemberFamily(database, principal);
  for (const space of listed.items || []) {
    const media = await listMemberFamilyMedia(database, principal, space.family_id);
    const found = (media.items || []).find((item) => item.media_id === wanted);
    if (!found) continue;
    return found;
  }
  fail(404, 'Family media not found');
}

export async function createMemberFamilyMedia(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  const created = await createFamilyMediaItem(database, {
    requestId: requestId(input?.requestId),
    familyId: familyIdValue(input?.familyId),
    personId: input?.personId || null,
    mediaKind: input?.mediaKind,
    title: titleValue(input?.title),
    note: bodyValue(input?.note, 'Note', 400),
    youtubeVideoId: input?.youtubeVideoId || input?.youtubeUrl,
    listingStatus: input?.listingStatus,
    storefrontKey: input?.storefrontKey || input?.storefront_key,
    file: input?.file,
    bytes: input?.bytes,
    liveStorage: input?.liveStorage
  }, memberActor(principal));
  const detail = await getMemberFamilyMedia(database, principal, created.media_id);
  return {...detail, idempotent: created.idempotent};
}

function familyOccasionPayload(row, space, principalSubject, personName) {
  return {
    state: 'ready',
    faith_inferred: false,
    live_email_sent: false,
    live_push_sent: false,
    family_id: space.family_id,
    family_name: space.display_name,
    notice_id: row.notice_id,
    person_id: row.person_id,
    person_name: personName || null,
    occasion_kind: row.occasion_kind,
    occurs_on: row.occurs_on,
    channel: row.channel,
    status: row.status,
    recorded_at: Number(row.created_at),
    self: row.created_by_subject === principalSubject
  };
}

export async function listMemberFamilyOccasionNotices(database, principal, familyId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const space = await getMemberFamilySpace(database, principal, familyId);
  const listed = await listFamilyOccasionNotices(database, space.family_id, memberActor(principal));
  const tree = await getMemberFamilyTree(database, principal, space.family_id);
  const names = new Map((tree.people || []).map((person) => [person.person_id, person.display_name]));
  const items = (listed.items || []).map((row) => (
    familyOccasionPayload(row, space, principal.subject, names.get(row.person_id))
  ));
  return {
    state: items.length ? 'ready' : 'empty',
    faith_inferred: false,
    live_email_sent: false,
    live_push_sent: false,
    family_id: space.family_id,
    family_name: space.display_name,
    items
  };
}

export async function getMemberFamilyOccasionNotice(database, principal, noticeId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const wanted = idValue(noticeId, 'Family occasion');
  const listed = await listMemberFamily(database, principal);
  for (const space of listed.items || []) {
    const notices = await listMemberFamilyOccasionNotices(database, principal, space.family_id);
    const found = (notices.items || []).find((item) => item.notice_id === wanted);
    if (!found) continue;
    return found;
  }
  fail(404, 'Family occasion not found');
}

export async function enqueueMemberFamilyOccasionNotice(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  const created = await enqueueFamilyOccasionNotice(database, {
    requestId: requestId(input?.requestId),
    familyId: familyIdValue(input?.familyId),
    personId: input?.personId,
    occasionKind: input?.occasionKind,
    occursOn: input?.occursOn,
    channel: input?.channel,
    liveEmailSent: input?.liveEmailSent,
    livePushSent: input?.livePushSent,
    storefrontKey: input?.storefrontKey || input?.storefront_key
  }, memberActor(principal));
  const detail = await getMemberFamilyOccasionNotice(database, principal, created.notice_id);
  return {...detail, idempotent: created.idempotent};
}

export async function createMemberFamilyTimelineEvent(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const personId = idValue(input?.personId, 'Person');
  const created = await createMemberFamilyArchiveRecord(database, principal, {
    requestId: input?.requestId,
    familyId: input?.familyId,
    personId,
    recordType: input?.recordType,
    title: input?.title,
    note: input?.note
  });
  return created;
}

export async function listMemberFamilyInvitations(database, principal) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const listed = await listMemberFamily(database, principal);
  const pending = listed.pending || [];
  const outgoing = listed.outgoing || [];
  return {
    state: pending.length || outgoing.length ? 'ready' : 'empty',
    faith_inferred: false,
    invitation_only: true,
    pending,
    outgoing
  };
}

export async function getMemberFamilyRsvp(database, principal, rsvpId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const wanted = idValue(rsvpId, 'RSVP');
  const listed = await listMemberFamily(database, principal);
  for (const space of listed.items || []) {
    const calendar = await getMemberFamilyCalendar(database, principal, space.family_id);
    for (const event of calendar.items || []) {
      const found = (event.rsvps || []).find((item) => item.rsvp_id === wanted);
      if (!found) continue;
      return {
        state: 'ready',
        faith_inferred: false,
        family_id: space.family_id,
        family_name: space.display_name,
        event_id: event.event_id,
        event_title: event.title,
        ...found
      };
    }
  }
  fail(404, 'RSVP not found');
}

export async function getMemberFamilySpace(database, principal, familyId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const wanted = familyIdValue(familyId);
  const listed = await listMemberFamily(database, principal);
  const found = (listed.items || []).find((item) => item.family_id === wanted);
  if (!found) fail(404, 'Family not found');
  return {
    state: 'ready',
    faith_inferred: false,
    invitation_only: true,
    ...found
  };
}

const FAMILY_HOUSEHOLD_CONTRACT_VERSION = 1;
const FAMILY_HOUSEHOLD_PAGE_SIZE = 100;

function householdPageOptions(options, maximum = FAMILY_HOUSEHOLD_PAGE_SIZE) {
  const rawPage = options?.page == null || options.page === '' ? 1 : options.page;
  const rawPageSize = options?.pageSize == null || options.pageSize === '' ? maximum : options.pageSize;
  const validInteger = (value) => (
    Number.isSafeInteger(value)
    || (typeof value === 'string' && /^[1-9]\d{0,5}$/.test(value))
  );
  if (!validInteger(rawPage) || !validInteger(rawPageSize)) fail(400, 'Pagination is invalid');
  const page = Number(rawPage);
  const pageSize = Number(rawPageSize);
  if (page < 1 || page > 100000 || pageSize < 1 || pageSize > maximum) fail(400, 'Pagination is invalid');
  return {page, pageSize, offset: (page - 1) * pageSize};
}

function householdPagination(page, pageSize, total) {
  const totalPages = total ? Math.ceil(total / pageSize) : 0;
  return {
    page,
    page_size: pageSize,
    total,
    total_pages: totalPages,
    has_more: page < totalPages
  };
}

async function primaryFamilyHouseholdId(familyId) {
  const digest = await sha256Hex(`nyahsark.familyties.primary-household.v1\n${familyId}`);
  return `household-${digest.slice(0, 32)}`;
}

function familyHouseholdSummary(space, householdId) {
  return {
    family_id: space.family_id,
    household_id: householdId,
    display_name: space.display_name,
    summary: 'Primary household for this family space',
    privacy_label: 'Shared only with active family members',
    household_kind: 'FAMILY_PRIMARY',
    scope_kind: 'HOUSEHOLD',
    household_contract_version: FAMILY_HOUSEHOLD_CONTRACT_VERSION,
    household_contract_available: true,
    faith_inferred: false
  };
}

async function authorizedMemberFamilyHousehold(database, principal, familyId, householdId) {
  const space = await getMemberFamilySpace(database, principal, familyId);
  const expectedHouseholdId = await primaryFamilyHouseholdId(space.family_id);
  const wantedHouseholdId = idValue(householdId, 'Household');
  if (wantedHouseholdId !== expectedHouseholdId) fail(404, 'Household not found');
  return {
    space,
    household: familyHouseholdSummary(space, expectedHouseholdId)
  };
}

export async function createMemberFamilyHouseholdCalendarEvent(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const {space, household} = await authorizedMemberFamilyHousehold(
    database,
    principal,
    input?.familyId,
    input?.householdId
  );
  const created = await createMemberFamilyCalendarEvent(database, principal, {
    requestId: input?.requestId,
    familyId: space.family_id,
    title: input?.title,
    startsAt: input?.startsAt,
    timezone: input?.timezone,
    scopeKind: 'HOUSEHOLD'
  });
  const {content_hash: _contentHash, ...event} = created;
  return {
    state: 'ready',
    ...household,
    ...event,
    rsvp_count: 0,
    privacy_visibility: 'PRIVATE',
    public: false,
    notification_sent: false,
    invitation_sent: false,
    faith_inferred: false
  };
}

export async function createMemberFamilyHouseholdMemory(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const {space, household} = await authorizedMemberFamilyHousehold(
    database,
    principal,
    input?.familyId,
    input?.householdId
  );
  const created = await createFamilyArchiveRecord(database, {
    requestId: requestId(input?.requestId),
    familyId: space.family_id,
    personId: null,
    recordType: 'ACCOMPLISHMENT',
    title: titleValue(input?.title),
    note: bodyValue(input?.note, 'Note', 400),
    scopeKind: 'HOUSEHOLD'
  }, {subject: principal.subject});
  const row = await database.prepare(
    `SELECT r.id,r.title,r.note,r.status,r.created_at
     FROM family_archive_records r
     WHERE r.id=? AND r.family_id=? AND r.uploaded_by_subject=?
       AND r.person_id IS NULL AND r.record_type='ACCOMPLISHMENT'
       AND r.object_key IS NULL AND r.status='ACTIVE'
       AND EXISTS (
         SELECT 1 FROM family_memberships m
         WHERE m.family_id=r.family_id AND m.account_subject=? AND m.status='ACTIVE'
       )`
  ).bind(created.record_id, space.family_id, principal.subject, principal.subject).first();
  if (!row) fail(404, 'Family memory not found');
  return {
    state: 'ready',
    ...household,
    record_id: row.id,
    person_id: null,
    person_name: null,
    record_type: 'ACCOMPLISHMENT',
    title: row.title,
    note: row.note,
    status: row.status,
    recorded_at: Number(row.created_at),
    self: true,
    metadata_only: true,
    privacy_visibility: 'PRIVATE',
    public: false,
    file_uploaded: false,
    live_storage: false,
    notification_sent: false,
    invitation_sent: false,
    faith_inferred: false,
    idempotent: created.idempotent === true
  };
}

export async function listMemberFamilyHouseholds(database, principal, familyId, options = {}) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const space = await getMemberFamilySpace(database, principal, familyId);
  const householdId = await primaryFamilyHouseholdId(space.family_id);
  const {page, pageSize, offset} = householdPageOptions(options, 50);
  const allItems = [familyHouseholdSummary(space, householdId)];
  const items = allItems.slice(offset, offset + pageSize);
  return {
    state: items.length ? 'ready' : 'empty',
    family_id: space.family_id,
    family_name: space.display_name,
    scope_kind: 'HOUSEHOLD',
    household_contract_version: FAMILY_HOUSEHOLD_CONTRACT_VERSION,
    household_contract_available: true,
    faith_inferred: false,
    items,
    pagination: householdPagination(page, pageSize, allItems.length)
  };
}

export async function getMemberFamilyHousehold(database, principal, familyId, householdId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const {space, household} = await authorizedMemberFamilyHousehold(
    database, principal, familyId, householdId
  );
  return {
    state: 'ready',
    ...household,
    family: {
      family_id: space.family_id,
      display_name: space.display_name,
      membership_id: space.membership_id,
      role: space.role,
      status: space.status,
      invitation_only: true,
      faith_inferred: false
    }
  };
}

export async function listMemberFamilyHouseholdCalendar(
  database, principal, familyId, householdId, options = {}
) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const {space, household} = await authorizedMemberFamilyHousehold(
    database, principal, familyId, householdId
  );
  const {page, pageSize, offset} = householdPageOptions(options);
  const totalRow = await database.prepare(
    `SELECT COUNT(*) AS total FROM family_calendar_events
     WHERE family_id=? AND status='SCHEDULED'
       AND EXISTS (
         SELECT 1 FROM family_memberships m
         WHERE m.family_id=family_calendar_events.family_id
           AND m.account_subject=? AND m.status='ACTIVE'
       )`
  ).bind(space.family_id, principal.subject).first();
  const total = Number(totalRow?.total || 0);
  const rows = await database.prepare(
    `SELECT e.id,e.title,e.starts_at,e.timezone,e.visibility,e.status,COUNT(r.id) AS rsvp_count
     FROM family_calendar_events e
     LEFT JOIN family_event_rsvps r ON r.event_id=e.id AND r.family_id=e.family_id
     WHERE e.family_id=? AND e.status='SCHEDULED'
       AND EXISTS (
         SELECT 1 FROM family_memberships m
         WHERE m.family_id=e.family_id AND m.account_subject=? AND m.status='ACTIVE'
       )
     GROUP BY e.id,e.title,e.starts_at,e.timezone,e.visibility,e.status
     ORDER BY e.starts_at ASC,e.id ASC
     LIMIT ? OFFSET ?`
  ).bind(space.family_id, principal.subject, pageSize, offset).all();
  const items = (rows.results || []).map((row) => ({
    event_id: row.id,
    title: row.title,
    starts_at: Number(row.starts_at),
    timezone: row.timezone,
    visibility: row.visibility,
    status: row.status,
    rsvp_count: Number(row.rsvp_count || 0),
    faith_inferred: false
  }));
  return {
    state: items.length ? 'ready' : 'empty',
    ...household,
    items,
    pagination: householdPagination(page, pageSize, total)
  };
}

export async function listMemberFamilyHouseholdMembers(
  database, principal, familyId, householdId, options = {}
) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const {space, household} = await authorizedMemberFamilyHousehold(
    database, principal, familyId, householdId
  );
  const {page, pageSize, offset} = householdPageOptions(options);
  const peopleTotalRow = await database.prepare(
    `SELECT COUNT(*) AS total FROM family_people
     WHERE family_id=?
       AND EXISTS (
         SELECT 1 FROM family_memberships m
         WHERE m.family_id=family_people.family_id
           AND m.account_subject=? AND m.status='ACTIVE'
       )`
  ).bind(space.family_id, principal.subject).first();
  const relationshipsTotalRow = await database.prepare(
    `SELECT COUNT(*) AS total FROM family_relationship_versions
     WHERE family_id=? AND status IN ('PROPOSED','ACCEPTED')
       AND EXISTS (
         SELECT 1 FROM family_memberships m
         WHERE m.family_id=family_relationship_versions.family_id
           AND m.account_subject=? AND m.status='ACTIVE'
       )`
  ).bind(space.family_id, principal.subject).first();
  const peopleRows = await database.prepare(
    `SELECT id,display_name,living_status,privacy_level,content_version
     FROM family_people
     WHERE family_id=?
       AND EXISTS (
         SELECT 1 FROM family_memberships m
         WHERE m.family_id=family_people.family_id
           AND m.account_subject=? AND m.status='ACTIVE'
       )
     ORDER BY display_name COLLATE NOCASE ASC,id ASC
     LIMIT ? OFFSET ?`
  ).bind(space.family_id, principal.subject, pageSize, offset).all();
  const relationshipRows = await database.prepare(
    `SELECT id,person_a_id,person_b_id,relationship_type,status
     FROM family_relationship_versions
     WHERE family_id=? AND status IN ('PROPOSED','ACCEPTED')
       AND EXISTS (
         SELECT 1 FROM family_memberships m
         WHERE m.family_id=family_relationship_versions.family_id
           AND m.account_subject=? AND m.status='ACTIVE'
       )
     ORDER BY created_at ASC,id ASC
     LIMIT ? OFFSET ?`
  ).bind(space.family_id, principal.subject, pageSize, offset).all();
  const items = (peopleRows.results || []).map((row) => ({
    person_id: row.id,
    display_name: row.display_name,
    living_status: row.living_status,
    privacy_level: row.privacy_level,
    content_version: Number(row.content_version),
    faith_inferred: false
  }));
  const relationships = (relationshipRows.results || []).map((row) => ({
    relationship_id: row.id,
    person_a_id: row.person_a_id,
    person_b_id: row.person_b_id,
    relationship_type: row.relationship_type,
    status: row.status
  }));
  const peopleTotal = Number(peopleTotalRow?.total || 0);
  const relationshipsTotal = Number(relationshipsTotalRow?.total || 0);
  return {
    state: items.length || relationships.length ? 'ready' : 'empty',
    ...household,
    items,
    relationships,
    pagination: {
      people: householdPagination(page, pageSize, peopleTotal),
      relationships: householdPagination(page, pageSize, relationshipsTotal)
    }
  };
}

export async function listMemberFamilyHouseholdMemories(
  database, principal, familyId, householdId, options = {}
) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const {space, household} = await authorizedMemberFamilyHousehold(
    database, principal, familyId, householdId
  );
  const {page, pageSize, offset} = householdPageOptions(options);
  const totalRow = await database.prepare(
    `SELECT COUNT(*) AS total FROM family_archive_records
     WHERE family_id=? AND status='ACTIVE' AND object_key IS NULL
       AND record_type IN ('BIRTH','MARRIAGE','DEATH','DIPLOMA','CERTIFICATE','ACCOMPLISHMENT')
       AND EXISTS (
         SELECT 1 FROM family_memberships m
         WHERE m.family_id=family_archive_records.family_id
           AND m.account_subject=? AND m.status='ACTIVE'
       )`
  ).bind(space.family_id, principal.subject).first();
  const total = Number(totalRow?.total || 0);
  const rows = await database.prepare(
    `SELECT r.id,r.person_id,r.record_type,r.title,r.note,r.status,r.created_at,p.display_name,
            CASE WHEN r.uploaded_by_subject=? THEN 1 ELSE 0 END AS self
     FROM family_archive_records r
     LEFT JOIN family_people p ON p.id=r.person_id AND p.family_id=r.family_id
     WHERE r.family_id=? AND r.status='ACTIVE' AND r.object_key IS NULL
       AND r.record_type IN ('BIRTH','MARRIAGE','DEATH','DIPLOMA','CERTIFICATE','ACCOMPLISHMENT')
       AND EXISTS (
         SELECT 1 FROM family_memberships m
         WHERE m.family_id=r.family_id AND m.account_subject=? AND m.status='ACTIVE'
       )
     ORDER BY r.created_at DESC,r.id ASC
     LIMIT ? OFFSET ?`
  ).bind(principal.subject, space.family_id, principal.subject, pageSize, offset).all();
  const items = (rows.results || []).map((row) => ({
    record_id: row.id,
    person_id: row.person_id || null,
    person_name: row.display_name || null,
    record_type: row.record_type,
    title: row.title,
    note: row.note,
    status: row.status,
    recorded_at: Number(row.created_at),
    self: Number(row.self) === 1,
    metadata_only: true,
    file_uploaded: false,
    live_storage: false,
    faith_inferred: false
  }));
  return {
    state: items.length ? 'ready' : 'empty',
    ...household,
    metadata_only: true,
    file_uploaded: false,
    live_storage: false,
    items,
    pagination: householdPagination(page, pageSize, total)
  };
}

export async function getMemberFamilyRelationship(database, principal, relationshipId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const wanted = idValue(relationshipId, 'Relationship');
  const listed = await listMemberFamily(database, principal);
  for (const space of listed.items || []) {
    const tree = await getMemberFamilyTree(database, principal, space.family_id);
    const found = (tree.relationships || []).find((item) => item.relationship_id === wanted);
    if (!found) continue;
    return {
      state: 'ready',
      faith_inferred: false,
      family_id: space.family_id,
      family_name: space.display_name,
      ...found
    };
  }
  fail(404, 'Relationship not found');
}

export async function getMemberFamilyComment(database, principal, commentId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const wanted = idValue(commentId, 'Comment');
  const listed = await listMemberFamily(database, principal);
  for (const space of listed.items || []) {
    const forum = await getMemberFamilyForum(database, principal, space.family_id);
    for (const post of forum.items || []) {
      const found = (post.comments || []).find((item) => item.comment_id === wanted);
      if (!found) continue;
      return {
        state: 'ready',
        faith_inferred: false,
        family_id: space.family_id,
        family_name: space.display_name,
        post_id: post.post_id,
        post_title: post.title,
        ...found
      };
    }
  }
  fail(404, 'Comment not found');
}

export async function getMemberFamilyInvitation(database, principal, invitationId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const wanted = idValue(invitationId, 'Invitation');
  const listed = await listMemberFamily(database, principal);
  const found = [...(listed.pending || []), ...(listed.outgoing || [])]
    .find((item) => item.invitation_id === wanted);
  if (!found) fail(404, 'Family invitation not found');
  return {
    state: 'ready',
    faith_inferred: false,
    invitation_only: true,
    invitation_token: undefined,
    ...found
  };
}

export async function getMemberFamilyPerson(database, principal, personId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const wanted = idValue(personId, 'Person');
  const listed = await listMemberFamily(database, principal);
  for (const space of listed.items || []) {
    const tree = await getMemberFamilyTree(database, principal, space.family_id);
    const person = (tree.people || []).find((item) => item.person_id === wanted);
    if (!person) continue;
    return {
      state: 'ready',
      faith_inferred: false,
      family_id: space.family_id,
      family_name: space.display_name,
      ...person,
      relationships: (tree.relationships || []).filter((item) => (
        item.person_a_id === wanted || item.person_b_id === wanted
      ))
    };
  }
  fail(404, 'Person not found');
}

export async function getMemberFamilyEvent(database, principal, eventId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const wanted = idValue(eventId, 'Event');
  const listed = await listMemberFamily(database, principal);
  for (const space of listed.items || []) {
    const calendar = await getMemberFamilyCalendar(database, principal, space.family_id);
    const event = (calendar.items || []).find((item) => item.event_id === wanted);
    if (!event) continue;
    return {
      state: 'ready',
      faith_inferred: false,
      family_id: space.family_id,
      family_name: space.display_name,
      ...event
    };
  }
  fail(404, 'Event not found');
}

export async function getMemberFamilyPost(database, principal, postId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:family:accept');
  const wanted = idValue(postId, 'Post');
  const listed = await listMemberFamily(database, principal);
  for (const space of listed.items || []) {
    const forum = await getMemberFamilyForum(database, principal, space.family_id);
    const post = (forum.items || []).find((item) => item.post_id === wanted);
    if (!post) continue;
    return {
      state: 'ready',
      faith_inferred: false,
      family_id: space.family_id,
      family_name: space.display_name,
      ...post
    };
  }
  fail(404, 'Post not found');
}

function switchCheckPayload(row) {
  return {
    command_id: row.command_id || null,
    from_storefront_key: row.from_storefront_key,
    to_storefront_key: row.to_storefront_key,
    other_cart_preserved: true,
    merge_performed: false,
    discard_performed: false,
    hebrew_inventory: false,
    goods_invented: false,
    payment_executed: false
  };
}

export async function listMemberCartSwitchChecks(database, principal) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  const listed = await listCartSwitchAssertions(database);
  const items = (listed.items || []).map(switchCheckPayload);
  return {
    state: items.length ? 'ready' : 'empty',
    other_cart_preserved: true,
    merge_performed: false,
    discard_performed: false,
    hebrew_inventory: false,
    goods_invented: false,
    payment_executed: false,
    items
  };
}

export async function recordMemberCartSwitchCheck(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  if (input?.mergeRequested === true || input?.merge_requested === true) {
    fail(409, 'Cart merge across storefronts is not allowed');
  }
  if (input?.discardOtherCart === true || input?.discard_other_cart === true) {
    fail(409, 'Discarding the other storefront cart is not allowed');
  }
  if (input?.paymentExecuted === true || input?.payment_executed === true) {
    fail(400, 'A cart switch check does not take payment');
  }
  const saved = await assertCartSwitchPreservation(database, {
    requestId: requestId(input?.requestId),
    fromStorefrontKey: input?.fromStorefrontKey || input?.from_storefront_key,
    toStorefrontKey: input?.toStorefrontKey || input?.to_storefront_key,
    mergeRequested: false,
    discardOtherCart: false
  }, memberActor(principal));
  return {...switchCheckPayload(saved), idempotent: saved.idempotent};
}

export async function getMemberCartSwitchPolicy(database, principal) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  return {
    state: 'ready',
    catholic_cart_preserved: true,
    hebrew_cart_preserved: true,
    merge_performed: false,
    discard_performed: false,
    hebrew_inventory: false,
    charged: false,
    notice: 'Switching storefronts preserves the other cart and never merges or discards it. Hebrew/Jewish goods are not invented here.'
  };
}

export async function listMemberCartControls(database, principal) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  return listCartControls(database, memberActor(principal));
}

export async function getMemberCartControl(database, principal, controlId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  return getCartControl(database, idValue(controlId, 'Cart control'), memberActor(principal));
}

export async function seedMemberCatholicSharedSku(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  return seedCatholicSharedSku(database, {
    requestId: requestId(input?.requestId),
    skuCode: input?.skuCode,
    onHandUnits: input?.onHandUnits,
    livePaymentExecuted: input?.livePaymentExecuted,
    liveRefundExecuted: input?.liveRefundExecuted,
    liveEmailSent: input?.liveEmailSent,
    storefrontKey: input?.storefrontKey || input?.storefront_key
  }, memberActor(principal));
}

export async function reserveMemberCatholicSharedStock(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  return reserveCatholicSharedStock(database, {
    requestId: requestId(input?.requestId),
    skuId: idValue(input?.skuId, 'SKU'),
    quantity: input?.quantity,
    livePaymentExecuted: input?.livePaymentExecuted,
    storefrontKey: input?.storefrontKey || input?.storefront_key
  }, memberActor(principal));
}

export async function quoteMemberCatholicConfiguration(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  return quoteCatholicConfiguration(database, {
    requestId: requestId(input?.requestId),
    skuId: idValue(input?.skuId, 'SKU'),
    configurationLabel: input?.configurationLabel,
    merchandiseCents: input?.merchandiseCents,
    livePaymentExecuted: input?.livePaymentExecuted,
    storefrontKey: input?.storefrontKey || input?.storefront_key
  }, memberActor(principal));
}

export async function recordMemberCartControlEvent(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  return recordCartControlEvent(database, {
    requestId: requestId(input?.requestId),
    reservationId: idValue(input?.reservationId, 'Reservation'),
    kind: input?.kind,
    providerEventKey: input?.providerEventKey,
    livePaymentExecuted: input?.livePaymentExecuted,
    storefrontKey: input?.storefrontKey || input?.storefront_key
  }, memberActor(principal));
}

export async function recordMemberCartControlRecovery(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  return recordCartControlRecovery(database, {
    requestId: requestId(input?.requestId),
    reservationId: idValue(input?.reservationId, 'Reservation'),
    kind: input?.kind,
    providerEventKey: input?.providerEventKey,
    livePaymentExecuted: input?.livePaymentExecuted,
    storefrontKey: input?.storefrontKey || input?.storefront_key
  }, memberActor(principal));
}

export async function runMemberStorefrontReconciliation(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cart:read');
  return runStorefrontReconciliation(database, {
    requestId: requestId(input?.requestId),
    storefrontKey: input?.storefrontKey || input?.storefront_key || 'CATHOLIC_CHRISTIAN',
    livePaymentExecuted: input?.livePaymentExecuted,
    liveRefundExecuted: input?.liveRefundExecuted
  }, memberActor(principal));
}

export async function getMemberPrivacyPreferences(database, principal) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:home:read');
  return getPrivacyPreferences(database, memberActor(principal));
}

export function getMemberPrivacyAccessibility(principal) {
  readyPrincipal(principal, 'app:home:read');
  return accessibilityContract();
}

export async function setMemberPrivacyPreferences(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:home:read');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  return setPrivacyPreferences(database, {
    requestId: requestId(input?.requestId),
    marketingOptIn: input?.marketingOptIn,
    directoryOptIn: input?.directoryOptIn,
    reducedMotionPref: input?.reducedMotionPref,
    lastStorefrontPreference: input?.lastStorefrontPreference,
    skipSelector: input?.skipSelector,
    religion: input?.religion,
    faith: input?.faith,
    denomination: input?.denomination,
    religiousAffiliation: input?.religiousAffiliation,
    religious_affiliation: input?.religious_affiliation,
    liveEmailSent: input?.liveEmailSent,
    photo: input?.photo,
    image: input?.image,
    file: input?.file,
    storefrontKey: input?.storefrontKey || input?.storefront_key
  }, memberActor(principal));
}

export async function revokeMemberPrivacyPreferences(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:home:read');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  return revokePrivacyPreferences(database, {
    requestId: requestId(input?.requestId),
    liveEmailSent: input?.liveEmailSent,
    skipSelector: input?.skipSelector,
    storefrontKey: input?.storefrontKey || input?.storefront_key
  }, memberActor(principal));
}

export async function getMemberOpsHealthStatus(database, principal) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:home:read');
  return getHealthStatus(database, memberActor(principal));
}

export async function recordMemberOpsHealthSnapshot(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:home:read');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  return recordHealthSnapshot(database, {
    requestId: requestId(input?.requestId),
    status: input?.status,
    summary: input?.summary,
    liveDeployExecuted: input?.liveDeployExecuted,
    liveEmailSent: input?.liveEmailSent,
    livePaymentExecuted: input?.livePaymentExecuted,
    catholicOnlyRoot: input?.catholicOnlyRoot,
    religiousProfiling: input?.religiousProfiling,
    storefrontKey: input?.storefrontKey || input?.storefront_key
  }, memberActor(principal));
}

export async function recordMemberOpsHealthAlert(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:home:read');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  return recordHealthAlert(database, {
    requestId: requestId(input?.requestId),
    kind: input?.kind,
    summary: input?.summary,
    liveEmailSent: input?.liveEmailSent,
    liveDeployExecuted: input?.liveDeployExecuted,
    religiousProfiling: input?.religiousProfiling,
    storefrontKey: input?.storefrontKey || input?.storefront_key
  }, memberActor(principal));
}

export async function listMemberOpsHealthAlerts(database, principal) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:home:read');
  return listHealthAlerts(database, memberActor(principal));
}

export async function getMemberOpsHealthAlert(database, principal, alertId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:home:read');
  return getHealthAlert(database, idValue(alertId, 'Alert'), memberActor(principal));
}

export async function recordMemberRollbackSmoke(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:home:read');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  return recordRollbackSmoke(database, {
    requestId: requestId(input?.requestId),
    summary: input?.summary,
    catholicOnlyRoot: input?.catholicOnlyRoot,
    liveDeployExecuted: input?.liveDeployExecuted,
    liveEmailSent: input?.liveEmailSent,
    storefrontKey: input?.storefrontKey || input?.storefront_key
  }, memberActor(principal));
}

export async function getMemberRollbackSmoke(database, principal) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:home:read');
  return getRollbackSmoke(database, memberActor(principal));
}

export async function getMemberArtisanProfile(database, principal) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const workspace = await getMemberArtisanWorkspace(database, principal);
  if (!workspace.participant) {
    return {
      state: 'empty',
      identity_verification: workspace.identity_verification,
      participant: null,
      faith_inferred: false
    };
  }
  return {
    state: 'ready',
    identity_verification: workspace.identity_verification,
    participant: workspace.participant,
    faith_inferred: false
  };
}

export async function createMemberArtisanProfile(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const idValueRequest = requestId(input?.requestId);
  const workspace = await getMemberArtisanWorkspace(database, principal);
  const prior = await database.prepare(
    'SELECT request_id FROM artisan_participant_commands WHERE request_id=? LIMIT 1'
  ).bind(idValueRequest).first();
  if (workspace.participant && !prior) fail(409, 'Artisan profile already exists');
  const result = await createArtisanParticipantProfile(database, {
    requestId: idValueRequest,
    displayName: input?.displayName,
    preferredLanguage: input?.preferredLanguage,
    communicationPreference: input?.communicationPreference,
    accessibilityPreferences: input?.accessibilityPreferences,
    accountSubject: principal.subject
  }, {
    subject: principal.subject,
    ownerSubject: principal.subject
  });
  return {
    ...result,
    identity_verification: {enabled: false, status: 'DISABLED'},
    faith_inferred: false
  };
}

export async function getMemberArtisanWorkspace(database, principal) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const row = await database.prepare(
    `SELECT id,display_name,preferred_language,communication_preference,privacy_level
     FROM artisan_participants WHERE account_subject=? LIMIT 1`
  ).bind(principal.subject).first();
  const identityVerification = {enabled: false, status: 'DISABLED'};
  if (!row) {
    return {
      state: 'empty',
      identity_verification: identityVerification,
      participant: null,
      assignments: [],
      submissions: [],
      time_entries: []
    };
  }
  const assignments = await listArtisanAssignments(database, row.id);
  const submissions = await database.prepare(
    `SELECT id,assignment_id,version,status,note,assisted,media_scan_state,created_at
     FROM artisan_submissions WHERE participant_id=? ORDER BY created_at DESC LIMIT 20`
  ).bind(row.id).all();
  const timeRows = await database.prepare(
    `SELECT id,assignment_id,started_at,ended_at,break_seconds,status,note
     FROM artisan_time_entries WHERE participant_id=? ORDER BY started_at DESC LIMIT 20`
  ).bind(row.id).all();
  return {
    state: 'ready',
    identity_verification: identityVerification,
    participant: {
      participant_id: row.id,
      display_name: row.display_name,
      preferred_language: row.preferred_language,
      communication_preference: row.communication_preference,
      privacy_level: row.privacy_level,
      faith_inferred: false
    },
    assignments: assignments.items || [],
    submissions: (submissions.results || []).map((item) => ({
      submission_id: item.id,
      assignment_id: item.assignment_id,
      version: Number(item.version),
      status: item.status,
      note: item.note || '',
      assisted: Number(item.assisted) === 1,
      media_scan_state: item.media_scan_state,
      created_at: Number(item.created_at)
    })),
    time_entries: (timeRows.results || []).map((item) => ({
      time_entry_id: item.id,
      assignment_id: item.assignment_id,
      started_at: Number(item.started_at),
      ended_at: item.ended_at == null ? null : Number(item.ended_at),
      break_seconds: Number(item.break_seconds || 0),
      status: item.status,
      note: item.note || ''
    }))
  };
}

function requireArtisanParticipant(workspace) {
  if (!workspace?.participant?.participant_id) fail(404, 'Artisan profile not found');
  return workspace.participant;
}

function independentArrangementPayload(row) {
  return {
    state: 'ready',
    arrangement_id: row.arrangement_id,
    classification: row.classification,
    storefront_key: row.storefront_key,
    catalog_assigned: row.catalog_assigned === true,
    label: row.label,
    status: row.status,
    live_payment_executed: false,
    employment_mixed: false,
    classification_changed: row.classification_changed === true,
    faith_inferred: false,
    identity_verification: {enabled: false, status: 'DISABLED'}
  };
}

export async function listMemberArtisanIndependentArrangements(database, principal) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const workspace = await getMemberArtisanWorkspace(database, principal);
  if (workspace.state === 'empty') {
    return {
      state: 'empty',
      live_payment_executed: false,
      employment_mixed: false,
      faith_inferred: false,
      items: []
    };
  }
  const listed = await listArtisanIndependentArrangements(
    database,
    workspace.participant.participant_id,
    memberActor(principal)
  );
  const items = (listed.items || []).map(independentArrangementPayload);
  return {
    state: items.length ? 'ready' : 'empty',
    live_payment_executed: false,
    employment_mixed: false,
    faith_inferred: false,
    items
  };
}

export async function getMemberArtisanIndependentArrangement(database, principal, arrangementId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const wanted = idValue(arrangementId, 'Independent arrangement');
  const listed = await listMemberArtisanIndependentArrangements(database, principal);
  const found = (listed.items || []).find((item) => item.arrangement_id === wanted);
  if (!found) fail(404, 'Independent arrangement not found');
  return found;
}

export async function createMemberArtisanIndependentArrangement(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  const workspace = await getMemberArtisanWorkspace(database, principal);
  const participant = requireArtisanParticipant(workspace);
  const created = await createArtisanIndependentArrangement(database, {
    requestId: requestId(input?.requestId),
    participantId: participant.participant_id,
    classification: input?.classification,
    label: titleValue(input?.label, 'Arrangement label'),
    livePaymentExecuted: input?.livePaymentExecuted,
    storefrontKey: input?.storefrontKey || input?.storefront_key
  }, memberActor(principal));
  const detail = await getMemberArtisanIndependentArrangement(database, principal, created.arrangement_id);
  return {...detail, idempotent: created.idempotent};
}

export async function assignMemberArtisanIndependentCatalog(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  const assigned = await assignArtisanIndependentCatalog(database, {
    requestId: requestId(input?.requestId),
    arrangementId: idValue(input?.arrangementId, 'Independent arrangement'),
    classification: input?.classification,
    storefrontKey: input?.storefrontKey || input?.storefront_key || 'CATHOLIC_CHRISTIAN',
    livePaymentExecuted: input?.livePaymentExecuted
  }, memberActor(principal));
  const detail = await getMemberArtisanIndependentArrangement(database, principal, assigned.arrangement_id);
  return {
    ...detail,
    classification_changed: false,
    idempotent: assigned.idempotent
  };
}

function refuseLiveEmail(input) {
  if (input?.liveEmailSent === true || input?.live_email_sent === true || input?.sendEmail === true) {
    fail(400, 'Live email stays off');
  }
}

function refuseLivePayroll(input) {
  if (input?.livePayrollExecuted === true || input?.live_payroll_executed === true) {
    fail(400, 'Live payroll stays off');
  }
}

function refuseLivePayment(input) {
  refuseLivePayroll(input);
  if (input?.livePaymentExecuted === true || input?.live_payment_executed === true || input?.payNow === true) {
    fail(400, 'Live payment stays off');
  }
}

function recognitionPayload(row) {
  return {
    state: 'ready',
    recognition_id: row.recognition_id,
    title: row.title,
    body_summary: row.body_summary,
    status: row.status,
    public_share_consent: row.public_share_consent === true,
    punitive_comparison: false,
    live_email_sent: false,
    faith_inferred: false,
    identity_verification: {enabled: false, status: 'DISABLED'}
  };
}

export async function listMemberArtisanRecognitions(database, principal, input = {}) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  const workspace = await getMemberArtisanWorkspace(database, principal);
  if (workspace.state === 'empty') {
    return {
      state: 'empty',
      punitive_comparison: false,
      live_email_sent: false,
      faith_inferred: false,
      items: []
    };
  }
  const listed = await listArtisanRecognitions(
    database,
    workspace.participant.participant_id,
    memberActor(principal),
    input
  );
  const items = (listed.items || []).map(recognitionPayload);
  return {
    state: items.length ? 'ready' : 'empty',
    punitive_comparison: false,
    live_email_sent: false,
    faith_inferred: false,
    items
  };
}

export async function getMemberArtisanRecognition(database, principal, recognitionId, input = {}) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  const wanted = idValue(recognitionId, 'Recognition');
  const detail = await getArtisanRecognition(database, wanted, memberActor(principal), input);
  return recognitionPayload(detail);
}

export async function offerMemberArtisanRecognition(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  const created = await offerArtisanRecognition(database, {
    requestId: requestId(input?.requestId),
    participantId: idValue(input?.participantId, 'Participant'),
    title: titleValue(input?.title, 'Title'),
    bodySummary: bodyValue(input?.bodySummary, 'Body', 400),
    comparisonRank: input?.comparisonRank ?? input?.comparison_rank,
    storefrontKey: input?.storefrontKey || input?.storefront_key,
    liveEmailSent: input?.liveEmailSent ?? input?.live_email_sent
  }, memberActor(principal));
  const detail = await getArtisanRecognition(database, created.recognition_id, memberActor(principal));
  return {...recognitionPayload(detail), idempotent: created.idempotent};
}

export async function setMemberArtisanRecognitionConsent(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  const updated = await setArtisanRecognitionConsent(database, {
    requestId: requestId(input?.requestId),
    recognitionId: idValue(input?.recognitionId, 'Recognition'),
    publicShareConsent: input?.publicShareConsent ?? input?.public_share_consent,
    storefrontKey: input?.storefrontKey || input?.storefront_key,
    liveEmailSent: input?.liveEmailSent ?? input?.live_email_sent
  }, memberActor(principal));
  const detail = await getMemberArtisanRecognition(database, principal, updated.recognition_id);
  return {...detail, idempotent: updated.idempotent};
}

function refuseLiveStorage(input) {
  if (input?.liveStorage === true || input?.live_storage === true || input?.fileBytes || input?.file_bytes) {
    fail(400, 'Live storage stays off');
  }
}

function portfolioPayload(row) {
  return {
    state: 'ready',
    item_id: row.item_id,
    title: row.title,
    visibility: row.visibility,
    public_consent: row.public_consent === true,
    storefront_target: row.storefront_target || null,
    file_uploaded: false,
    live_storage: false,
    live_email_sent: false,
    faith_inferred: false,
    identity_verification: {enabled: false, status: 'DISABLED'}
  };
}

export async function listMemberArtisanPortfolio(database, principal, input = {}) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  refuseLiveStorage(input);
  const workspace = await getMemberArtisanWorkspace(database, principal);
  if (workspace.state === 'empty') {
    return {
      state: 'empty',
      file_uploaded: false,
      live_storage: false,
      live_email_sent: false,
      faith_inferred: false,
      items: []
    };
  }
  const listed = await listArtisanPortfolioItems(
    database,
    workspace.participant.participant_id,
    memberActor(principal),
    input
  );
  const items = (listed.items || []).map(portfolioPayload);
  return {
    state: items.length ? 'ready' : 'empty',
    file_uploaded: false,
    live_storage: false,
    live_email_sent: false,
    faith_inferred: false,
    items
  };
}

export async function getMemberArtisanPortfolioItem(database, principal, itemId, input = {}) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  refuseLiveStorage(input);
  const detail = await getArtisanPortfolioItem(
    database,
    idValue(itemId, 'Portfolio item'),
    memberActor(principal),
    input
  );
  return portfolioPayload(detail);
}

export async function addMemberArtisanPortfolioItem(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  refuseLiveStorage(input);
  const created = await addArtisanPortfolioItem(database, {
    requestId: requestId(input?.requestId),
    participantId: idValue(input?.participantId, 'Participant'),
    title: titleValue(input?.title, 'Title'),
    objectKey: input?.objectKey || input?.object_key,
    storefrontKey: input?.storefrontKey || input?.storefront_key,
    liveEmailSent: input?.liveEmailSent ?? input?.live_email_sent,
    liveStorage: input?.liveStorage ?? input?.live_storage
  }, memberActor(principal));
  const detail = await getArtisanPortfolioItem(database, created.item_id, memberActor(principal));
  return {...portfolioPayload(detail), idempotent: created.idempotent};
}

export async function setMemberArtisanPortfolioConsent(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefrontTarget || input?.storefront_target);
  refuseLiveEmail(input);
  refuseLiveStorage(input);
  const updated = await setArtisanPortfolioConsent(database, {
    requestId: requestId(input?.requestId),
    itemId: idValue(input?.itemId, 'Portfolio item'),
    publicConsent: input?.publicConsent ?? input?.public_consent,
    storefrontTarget: input?.storefrontTarget || input?.storefront_target,
    storefrontKey: input?.storefrontKey || input?.storefront_key,
    liveEmailSent: input?.liveEmailSent ?? input?.live_email_sent,
    liveStorage: input?.liveStorage ?? input?.live_storage
  }, memberActor(principal));
  const detail = await getMemberArtisanPortfolioItem(database, principal, updated.item_id);
  return {...detail, idempotent: updated.idempotent};
}

function benefitsPayload(row) {
  return {
    state: 'ready',
    resource_id: row.resource_id,
    title: row.title,
    jurisdiction_label: row.jurisdiction_label,
    source_label: row.source_label,
    source_date_utc: row.source_date_utc,
    counselor_referral_label: row.counselor_referral_label,
    certainty_claim: false,
    live_email_sent: false,
    faith_inferred: false,
    identity_verification: {enabled: false, status: 'DISABLED'}
  };
}

export async function listMemberArtisanBenefits(database, principal, input = {}) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  const listed = await listArtisanBenefitsResources(database, memberActor(principal), input);
  const items = (listed.items || []).map(benefitsPayload);
  return {
    state: items.length ? 'ready' : 'empty',
    certainty_claim: false,
    live_email_sent: false,
    faith_inferred: false,
    items
  };
}

export async function getMemberArtisanBenefit(database, principal, resourceId, input = {}) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  const detail = await getArtisanBenefitsResource(
    database,
    idValue(resourceId, 'Benefits resource'),
    memberActor(principal),
    input
  );
  return benefitsPayload(detail);
}

export async function publishMemberArtisanBenefit(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  const created = await publishArtisanBenefitsResource(database, {
    requestId: requestId(input?.requestId),
    title: titleValue(input?.title, 'Title'),
    jurisdictionLabel: titleValue(input?.jurisdictionLabel || input?.jurisdiction_label, 'Jurisdiction'),
    sourceLabel: titleValue(input?.sourceLabel || input?.source_label, 'Source'),
    sourceDateUtc: input?.sourceDateUtc || input?.source_date_utc,
    summary: bodyValue(input?.summary, 'Summary', 800),
    counselorReferralLabel: titleValue(
      input?.counselorReferralLabel || input?.counselor_referral_label,
      'Counselor referral'
    ),
    certaintyClaim: input?.certaintyClaim ?? input?.certainty_claim,
    storefrontKey: input?.storefrontKey || input?.storefront_key,
    liveEmailSent: input?.liveEmailSent
  }, memberActor(principal));
  const detail = await getArtisanBenefitsResource(database, created.resource_id, memberActor(principal));
  return {...benefitsPayload(detail), idempotent: created.idempotent};
}

function referralPayload(row) {
  return {
    referral_id: row.referral_id,
    resource_id: row.resource_id,
    counselor_label: row.counselor_label,
    status: row.status,
    live_email_sent: false,
    eligibility_decided: false,
    faith_inferred: false,
    identity_verification: {enabled: false, status: 'DISABLED'}
  };
}

export async function listMemberArtisanBenefitsReferrals(database, principal, input = {}) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  const listed = await listArtisanBenefitsReferrals(database, memberActor(principal), input);
  const items = (listed.items || []).map(referralPayload);
  return {
    state: items.length ? 'ready' : 'empty',
    live_email_sent: false,
    eligibility_decided: false,
    faith_inferred: false,
    items
  };
}

export async function getMemberArtisanBenefitsReferral(database, principal, referralId, input = {}) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  const detail = await getArtisanBenefitsReferral(
    database,
    idValue(referralId, 'Referral'),
    memberActor(principal),
    input
  );
  return referralPayload(detail);
}

export async function createMemberArtisanBenefitsReferral(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  if (input?.eligibilityDecided === true || input?.eligibility_decided === true) {
    fail(409, 'Benefits referrals must not decide eligibility');
  }
  const workspace = await getMemberArtisanWorkspace(database, principal);
  if (!workspace.participant) fail(404, 'Participant not found');
  const actor = memberActor(principal);
  const requested = input?.participantId || input?.participant_id;
  const participantId = actor.subject === actor.ownerSubject
    ? idValue(requested || workspace.participant.participant_id, 'Participant')
    : workspace.participant.participant_id;
  if (actor.subject !== actor.ownerSubject && requested && requested !== participantId) {
    fail(403, 'Participant authorization required');
  }
  const created = await createArtisanBenefitsReferral(database, {
    requestId: requestId(input?.requestId),
    participantId,
    resourceId: input?.resourceId || input?.resource_id || null,
    counselorLabel: input?.counselorLabel || input?.counselor_label,
    eligibilityDecided: input?.eligibilityDecided ?? input?.eligibility_decided
  }, actor);
  const detail = await getArtisanBenefitsReferral(database, created.referral_id, actor);
  return {...referralPayload(detail), idempotent: created.idempotent};
}

function grantPayload(row) {
  return {
    state: 'ready',
    grant_id: row.grant_id,
    participant_id: row.participant_id,
    status: row.status,
    live_email_sent: false,
    faith_inferred: false,
    identity_verification: {enabled: false, status: 'DISABLED'}
  };
}

export async function listMemberArtisanSupportGrants(database, principal, input = {}) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  const workspace = await getMemberArtisanWorkspace(database, principal);
  if (workspace.state === 'empty') {
    return {state: 'empty', live_email_sent: false, faith_inferred: false, items: []};
  }
  const listed = await listArtisanSupportGrants(
    database,
    workspace.participant.participant_id,
    memberActor(principal),
    input
  );
  const items = (listed.items || []).map(grantPayload);
  return {
    state: items.length ? 'ready' : 'empty',
    live_email_sent: false,
    faith_inferred: false,
    items
  };
}

export async function getMemberArtisanSupportGrant(database, principal, grantId, input = {}) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  const detail = await getArtisanSupportGrant(
    database,
    idValue(grantId, 'Grant'),
    memberActor(principal),
    input
  );
  return grantPayload(detail);
}

export async function grantMemberArtisanSupportAccess(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  const created = await grantArtisanSupportAccess(database, {
    requestId: requestId(input?.requestId),
    participantId: idValue(input?.participantId, 'Participant'),
    supportSubject: input?.supportSubject || input?.support_subject,
    storefrontKey: input?.storefrontKey || input?.storefront_key,
    liveEmailSent: input?.liveEmailSent
  }, memberActor(principal));
  const detail = await getArtisanSupportGrant(database, created.grant_id, memberActor(principal));
  return {...grantPayload(detail), idempotent: created.idempotent};
}

export async function revokeMemberArtisanSupportAccess(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  const revoked = await revokeArtisanSupportAccess(database, {
    requestId: requestId(input?.requestId),
    grantId: idValue(input?.grantId || input?.grant_id, 'Grant'),
    storefrontKey: input?.storefrontKey || input?.storefront_key,
    liveEmailSent: input?.liveEmailSent
  }, memberActor(principal));
  const detail = await getArtisanSupportGrant(database, revoked.grant_id, memberActor(principal));
  return {...grantPayload(detail), idempotent: revoked.idempotent};
}

function messagePayload(row) {
  return {
    state: 'ready',
    message_id: row.message_id,
    grant_id: row.grant_id,
    body_summary: row.body_summary,
    notification_status: row.notification_status,
    live_email_sent: false,
    faith_inferred: false,
    identity_verification: {enabled: false, status: 'DISABLED'}
  };
}

export async function listMemberArtisanSupportMessages(database, principal, input = {}) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  const workspace = await getMemberArtisanWorkspace(database, principal);
  if (workspace.state === 'empty') {
    return {state: 'empty', live_email_sent: false, faith_inferred: false, items: []};
  }
  const listed = await listArtisanSupportMessages(
    database,
    workspace.participant.participant_id,
    memberActor(principal),
    input
  );
  const items = (listed.items || []).map(messagePayload);
  return {
    state: items.length ? 'ready' : 'empty',
    live_email_sent: false,
    faith_inferred: false,
    items
  };
}

export async function getMemberArtisanSupportMessage(database, principal, messageId, input = {}) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  const detail = await getArtisanSupportMessage(
    database,
    idValue(messageId, 'Message'),
    memberActor(principal),
    input
  );
  return messagePayload(detail);
}

export async function sendMemberArtisanSupportMessage(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  const created = await sendArtisanSupportMessage(database, {
    requestId: requestId(input?.requestId),
    grantId: idValue(input?.grantId, 'Grant'),
    bodySummary: bodyValue(input?.bodySummary || input?.body_summary, 'Message body', 800),
    storefrontKey: input?.storefrontKey || input?.storefront_key,
    liveEmailSent: input?.liveEmailSent
  }, memberActor(principal));
  const detail = await getArtisanSupportMessage(database, created.message_id, memberActor(principal));
  return {...messagePayload(detail), idempotent: created.idempotent};
}

function earningsReviewPayload(review) {
  const items = (review.items || []).map((item) => ({
    earnings_id: item.earnings_id,
    agreement_type: item.agreement_type,
    amount_cents: item.amount_cents,
    currency: item.currency,
    status: item.status,
    plain_status: item.plain_status,
    verified_paid: item.verified_paid === true,
    live_payroll_executed: false
  }));
  return {
    state: items.length ? 'ready' : 'empty',
    currency: review.currency || 'USD',
    estimated_minor: review.estimated_minor,
    approved_gross_minor: review.approved_gross_minor,
    verified_paid_minor: review.verified_paid_minor,
    unconfirmed_never_marked_paid: true,
    live_payroll_executed: false,
    status: review.status,
    plain_status: review.plain_status,
    faith_inferred: false,
    identity_verification: {enabled: false, status: 'DISABLED'},
    items
  };
}

export async function listMemberArtisanEarnings(database, principal, input = {}) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  refuseLivePayroll(input);
  const workspace = await getMemberArtisanWorkspace(database, principal);
  if (workspace.state === 'empty') {
    return {
      state: 'empty',
      currency: 'USD',
      estimated_minor: 0,
      approved_gross_minor: 0,
      verified_paid_minor: 0,
      unconfirmed_never_marked_paid: true,
      live_payroll_executed: false,
      status: 'EMPTY',
      faith_inferred: false,
      items: []
    };
  }
  const review = await reviewArtisanEarnings(database, {
    participantId: workspace.participant.participant_id,
    periodStart: input?.periodStart,
    periodEnd: input?.periodEnd
  }, memberActor(principal));
  return earningsReviewPayload(review);
}

export async function getMemberArtisanEarnings(database, principal, earningsId, input = {}) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  refuseLivePayroll(input);
  const detail = await getArtisanEarningsEntry(
    database,
    idValue(earningsId, 'Earnings entry'),
    memberActor(principal)
  );
  return {
    state: 'ready',
    earnings_id: detail.earnings_id,
    agreement_type: detail.agreement_type,
    amount_cents: detail.amount_cents,
    currency: detail.currency,
    status: detail.status,
    plain_status: detail.plain_status,
    verified_paid: detail.verified_paid === true,
    live_payroll_executed: false,
    faith_inferred: false,
    identity_verification: {enabled: false, status: 'DISABLED'}
  };
}

export async function createMemberArtisanAgreement(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  refuseLivePayroll(input);
  const created = await createArtisanAgreement(database, {
    requestId: requestId(input?.requestId),
    participantId: idValue(input?.participantId, 'Participant'),
    agreementType: input?.agreementType || input?.agreement_type,
    label: titleValue(input?.label, 'Agreement label'),
    currency: input?.currency || 'USD',
    rateCents: input?.rateCents ?? input?.rate_cents,
    effectiveFrom: input?.effectiveFrom ?? input?.effective_from,
    storefrontKey: input?.storefrontKey || input?.storefront_key,
    livePayrollExecuted: input?.livePayrollExecuted
  }, memberActor(principal));
  return {
    state: 'ready',
    agreement_id: created.agreement_id,
    participant_id: created.participant_id,
    agreement_type: created.agreement_type,
    label: created.label,
    currency: created.currency,
    rate_cents: created.rate_cents,
    live_payroll_executed: false,
    faith_inferred: false,
    identity_verification: {enabled: false, status: 'DISABLED'},
    idempotent: created.idempotent
  };
}

export async function createMemberArtisanEarnings(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  refuseLivePayroll(input);
  const created = await createArtisanEarningsEntry(database, {
    requestId: requestId(input?.requestId),
    participantId: idValue(input?.participantId, 'Participant'),
    agreementId: idValue(input?.agreementId, 'Agreement'),
    sourceType: input?.sourceType || input?.source_type,
    sourceId: input?.sourceId || input?.source_id,
    amountCents: input?.amountCents ?? input?.amount_cents,
    plainStatus: input?.plainStatus || input?.plain_status,
    storefrontKey: input?.storefrontKey || input?.storefront_key,
    livePayrollExecuted: input?.livePayrollExecuted
  }, memberActor(principal));
  const detail = await getArtisanEarningsEntry(database, created.earnings_id, memberActor(principal));
  return {
    state: 'ready',
    earnings_id: detail.earnings_id,
    agreement_type: detail.agreement_type,
    amount_cents: detail.amount_cents,
    currency: detail.currency,
    status: detail.status,
    plain_status: detail.plain_status,
    verified_paid: false,
    live_payroll_executed: false,
    faith_inferred: false,
    identity_verification: {enabled: false, status: 'DISABLED'},
    idempotent: created.idempotent
  };
}

function templatePayload(row) {
  return {
    state: 'ready',
    template_id: row.template_id,
    title: row.title,
    content_classification: row.content_classification,
    steps_summary: row.steps_summary,
    kit_items_summary: row.kit_items_summary,
    accommodations_summary: row.accommodations_summary,
    status: row.status,
    live_email_sent: false,
    faith_inferred: false,
    identity_verification: {enabled: false, status: 'DISABLED'}
  };
}

export async function listMemberArtisanTemplates(database, principal, input = {}) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  const listed = await listArtisanAssignmentTemplates(database, memberActor(principal), input);
  const items = (listed.items || []).map(templatePayload);
  return {state: items.length ? 'ready' : 'empty', live_email_sent: false, faith_inferred: false, items};
}

export async function getMemberArtisanTemplate(database, principal, templateId, input = {}) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  const detail = await getArtisanAssignmentTemplate(
    database,
    idValue(templateId, 'Template'),
    memberActor(principal),
    input
  );
  return templatePayload(detail);
}

export async function approveMemberArtisanTemplate(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  const created = await approveArtisanAssignmentTemplate(database, {
    requestId: requestId(input?.requestId),
    title: titleValue(input?.title, 'Title'),
    contentClassification: input?.contentClassification || input?.content_classification,
    stepsSummary: bodyValue(input?.stepsSummary || input?.steps_summary, 'Steps summary', 800),
    kitItemsSummary: bodyValue(input?.kitItemsSummary || input?.kit_items_summary, 'Kit items', 800),
    accommodationsSummary: bodyValue(
      input?.accommodationsSummary || input?.accommodations_summary,
      'Accommodations',
      800
    ),
    storefrontKey: input?.storefrontKey || input?.storefront_key,
    liveEmailSent: input?.liveEmailSent
  }, memberActor(principal));
  const detail = await getArtisanAssignmentTemplate(database, created.template_id, memberActor(principal));
  return {...templatePayload(detail), idempotent: created.idempotent};
}

function reservationPayload(row) {
  return {
    state: 'ready',
    reservation_id: row.reservation_id,
    template_id: row.template_id,
    sku_label: row.sku_label,
    quantity: row.quantity,
    status: row.status,
    live_email_sent: false,
    faith_inferred: false,
    identity_verification: {enabled: false, status: 'DISABLED'}
  };
}

export async function listMemberArtisanMaterials(database, principal, input = {}) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  if (!principal.roles.includes('OWNER_SUPERADMIN')) {
    return {state: 'empty', live_email_sent: false, faith_inferred: false, items: []};
  }
  const listed = await listArtisanMaterialReservations(database, memberActor(principal), input);
  const items = (listed.items || []).map(reservationPayload);
  return {state: items.length ? 'ready' : 'empty', live_email_sent: false, faith_inferred: false, items};
}

export async function getMemberArtisanMaterial(database, principal, reservationId, input = {}) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  const detail = await getArtisanMaterialReservation(
    database,
    idValue(reservationId, 'Reservation'),
    memberActor(principal),
    input
  );
  return reservationPayload(detail);
}

export async function reserveMemberArtisanMaterial(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  const created = await reserveArtisanMaterial(database, {
    requestId: requestId(input?.requestId),
    templateId: idValue(input?.templateId, 'Template'),
    skuLabel: titleValue(input?.skuLabel || input?.sku_label, 'SKU label'),
    quantity: input?.quantity,
    assignmentId: input?.assignmentId || input?.assignment_id,
    storefrontKey: input?.storefrontKey || input?.storefront_key,
    liveEmailSent: input?.liveEmailSent
  }, memberActor(principal));
  const detail = await getArtisanMaterialReservation(database, created.reservation_id, memberActor(principal));
  return {...reservationPayload(detail), idempotent: created.idempotent};
}

function incidentPayload(row) {
  return {
    state: 'ready',
    incident_id: row.incident_id,
    status: row.status,
    human_appeal_available: row.human_appeal_available === true,
    live_email_sent: false,
    faith_inferred: false,
    identity_verification: {enabled: false, status: 'DISABLED'}
  };
}

export async function listMemberArtisanIncidents(database, principal, input = {}) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  const listed = await listArtisanPrivacyIncidents(database, memberActor(principal), input);
  const items = (listed.items || []).map(incidentPayload);
  return {
    state: items.length ? 'ready' : 'empty',
    live_email_sent: false,
    human_appeal_available: true,
    faith_inferred: false,
    items
  };
}

export async function getMemberArtisanIncident(database, principal, incidentId, input = {}) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  const detail = await getArtisanPrivacyIncident(
    database,
    idValue(incidentId, 'Incident'),
    memberActor(principal),
    input
  );
  return incidentPayload(detail);
}

export async function reportMemberArtisanIncident(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  const workspace = await getMemberArtisanWorkspace(database, principal);
  const participantId = input?.participantId || input?.participant_id
    || workspace.participant?.participant_id;
  const created = await reportArtisanPrivacyIncident(database, {
    requestId: requestId(input?.requestId),
    participantId,
    summary: bodyValue(input?.summary, 'Summary', 800),
    storefrontKey: input?.storefrontKey || input?.storefront_key,
    liveEmailSent: input?.liveEmailSent
  }, memberActor(principal));
  const detail = await getArtisanPrivacyIncident(database, created.incident_id, memberActor(principal));
  return {...incidentPayload(detail), idempotent: created.idempotent};
}

function applicationPayload(row) {
  return {
    application_id: row.application_id,
    status: row.status,
    preferred_language: row.preferred_language,
    communication_preference: row.communication_preference,
    interests: row.interests || [],
    accommodations_note: row.accommodations_note,
    consent_version: row.consent_version,
    recorded_at: row.recorded_at,
    contact_encrypted: true,
    contact_revealed: false,
    live_email_sent: false,
    faith_inferred: false,
    identity_verification: {enabled: false, status: 'DISABLED'}
  };
}

export async function listMemberArtisanApplications(database, principal, input = {}) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  const listed = await listArtisanApplications(database, memberActor(principal), input);
  const items = (listed.items || []).map(applicationPayload);
  return {
    state: items.length ? 'ready' : 'empty',
    contact_revealed: false,
    live_email_sent: false,
    faith_inferred: false,
    items
  };
}

export async function getMemberArtisanApplication(database, principal, applicationId, input = {}) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  const detail = await getArtisanApplication(
    database,
    idValue(applicationId, 'Application'),
    memberActor(principal),
    input
  );
  return applicationPayload(detail);
}

export async function reviewMemberArtisanApplication(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  const reviewed = await reviewArtisanApplication(database, {
    requestId: requestId(input?.requestId),
    applicationId: input?.applicationId || input?.application_id,
    status: input?.status,
    note: input?.note,
    liveEmailSent: input?.liveEmailSent,
    storefrontKey: input?.storefrontKey || input?.storefront_key
  }, memberActor(principal));
  return {...applicationPayload(reviewed), idempotent: reviewed.idempotent};
}

function settlementPayload(row) {
  return {
    reconciliation_id: row.reconciliation_id,
    participant_id: row.participant_id,
    agreement_id: row.agreement_id,
    period_label: row.period_label,
    gross_cents: row.gross_cents,
    adjustment_cents: row.adjustment_cents,
    status: row.status,
    live_payment_executed: false,
    faith_inferred: false,
    identity_verification: {enabled: false, status: 'DISABLED'}
  };
}

export async function listMemberArtisanSettlements(database, principal, input = {}) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  refuseLivePayment(input);
  const listed = await listArtisanSettlements(database, memberActor(principal), input);
  const items = (listed.items || []).map(settlementPayload);
  return {
    state: items.length ? 'ready' : 'empty',
    live_payment_executed: false,
    faith_inferred: false,
    items
  };
}

export async function getMemberArtisanSettlement(database, principal, reconciliationId, input = {}) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  refuseLivePayment(input);
  const detail = await getArtisanSettlement(
    database,
    idValue(reconciliationId, 'Settlement'),
    memberActor(principal),
    input
  );
  return settlementPayload(detail);
}

export async function reconcileMemberArtisanSettlement(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  refuseLivePayment(input);
  const created = await reconcileArtisanSettlement(database, {
    requestId: requestId(input?.requestId),
    participantId: input?.participantId || input?.participant_id,
    agreementId: input?.agreementId || input?.agreement_id,
    periodLabel: input?.periodLabel || input?.period_label,
    grossCents: input?.grossCents ?? input?.gross_cents,
    adjustmentCents: input?.adjustmentCents ?? input?.adjustment_cents,
    exportDuplicateGuard: input?.exportDuplicateGuard || input?.export_duplicate_guard,
    livePaymentExecuted: input?.livePaymentExecuted,
    storefrontKey: input?.storefrontKey || input?.storefront_key
  }, memberActor(principal));
  const detail = await getArtisanSettlement(database, created.reconciliation_id, memberActor(principal));
  return {...settlementPayload(detail), idempotent: created.idempotent};
}

function progressPayload(row) {
  return {
    progress_id: row.progress_id,
    assignment_id: row.assignment_id,
    progress_percent: row.progress_percent,
    note_summary: row.note_summary,
    status: row.status,
    public_ranking: false,
    faith_inferred: false,
    file_uploaded: false,
    identity_verification: {enabled: false, status: 'DISABLED'}
  };
}

function refusePublicRanking(input) {
  if (input?.rank != null || input?.comparison_rank != null || input?.publicRanking === true || input?.public_ranking === true) {
    fail(400, 'Public ranking stays off');
  }
}

export async function listMemberArtisanProgress(database, principal, input = {}) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  refusePublicRanking(input);
  const listed = await listArtisanWorkProgress(database, memberActor(principal), input);
  const items = (listed.items || []).map(progressPayload);
  return {state: items.length ? 'ready' : 'empty', public_ranking: false, faith_inferred: false, items};
}

export async function getMemberArtisanProgress(database, principal, progressId, input = {}) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  refusePublicRanking(input);
  const detail = await getArtisanWorkProgress(
    database,
    idValue(progressId, 'Progress'),
    memberActor(principal),
    input
  );
  return progressPayload(detail);
}

export async function recordMemberArtisanProgress(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  refusePublicRanking(input);
  const workspace = await getMemberArtisanWorkspace(database, principal);
  if (!workspace.participant) fail(404, 'Assignment not found');
  const assignmentId = idValue(input?.assignmentId || input?.assignment_id, 'Assignment');
  const assignment = await database.prepare(
    'SELECT id,participant_id FROM artisan_assignments WHERE id=?'
  ).bind(assignmentId).first();
  if (!assignment || assignment.participant_id !== workspace.participant.participant_id) {
    fail(404, 'Assignment not found');
  }
  const created = await recordArtisanWorkProgress(database, {
    requestId: requestId(input?.requestId),
    assignmentId,
    progressPercent: input?.progressPercent ?? input?.progress_percent,
    noteSummary: input?.noteSummary || input?.note_summary,
    publicRanking: input?.publicRanking,
    storefrontKey: input?.storefrontKey || input?.storefront_key
  }, memberActor(principal));
  const detail = await getArtisanWorkProgress(database, created.progress_id, memberActor(principal));
  return {...progressPayload(detail), idempotent: created.idempotent};
}

export async function respondMemberArtisanAssignment(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const action = input?.action;
  if (!['ACCEPT', 'DECLINE', 'REQUEST_HELP'].includes(action)) fail(400, 'Assignment action is invalid');
  const assignmentId = idValue(input?.assignmentId, 'Assignment');
  const idValueRequest = requestId(input?.requestId);
  const workspace = await getMemberArtisanWorkspace(database, principal);
  if (!workspace.participant) fail(404, 'Assignment not found');
  const assignment = await database.prepare(
    'SELECT id,participant_id,title,summary,status,support_needed,content_version,content_hash FROM artisan_assignments WHERE id=?'
  ).bind(assignmentId).first();
  if (!assignment || assignment.participant_id !== workspace.participant.participant_id) fail(404, 'Assignment not found');
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.member-artisan-assignment-response.v1',
    request_id: idValueRequest,
    assignment_id: assignmentId,
    action,
    actor: principal.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM artisan_assignment_commands WHERE request_id=?'
  ).bind(idValueRequest).first();
  if (prior) {
    if (prior.request_hash !== requestHash) fail(409, 'Artisan assignment retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  if (assignment.status !== 'OFFERED' && action !== 'REQUEST_HELP') {
    fail(409, 'Assignment is no longer offered', {code: 'ARTISAN_ASSIGNMENT_STATE'});
  }
  const nextStatus = action === 'ACCEPT' ? 'ACCEPTED' : action === 'DECLINE' ? 'DECLINED' : assignment.status;
  const supportNeeded = action === 'REQUEST_HELP' ? 1 : Number(assignment.support_needed);
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-assignment.v1',
    participant_id: assignment.participant_id,
    title: assignment.title,
    summary: assignment.summary,
    status: nextStatus,
    support_needed: Boolean(supportNeeded),
    prior_hash: assignment.content_hash
  }));
  const commandId = `artisan-acmd-${(await sha256Hex(`${idValueRequest}\n${action}`)).slice(0, 32)}`;
  const result = {
    assignment_id: assignment.id,
    participant_id: assignment.participant_id,
    title: assignment.title,
    status: nextStatus,
    support_needed: Boolean(supportNeeded),
    identity_verification: {enabled: false, status: 'DISABLED'}
  };
  await database.batch([
    database.prepare(
      `UPDATE artisan_assignments
       SET status=?,support_needed=?,content_version=content_version+1,content_hash=?,updated_at=unixepoch()
       WHERE id=?`
    ).bind(nextStatus, supportNeeded, contentHash, assignment.id),
    database.prepare(
      `INSERT INTO artisan_assignment_commands(id,assignment_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?,?,?)`
    ).bind(commandId, assignment.id, idValueRequest, requestHash, action, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function getMemberArtisanAssignment(database, principal, assignmentId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const workspace = await getMemberArtisanWorkspace(database, principal);
  const wanted = idValue(assignmentId, 'Assignment');
  const found = (workspace.assignments || []).find((item) => item.assignment_id === wanted);
  if (!found) fail(404, 'Assignment not found');
  return {
    state: 'ready',
    identity_verification: workspace.identity_verification,
    ...found
  };
}

export async function getMemberArtisanTimeEntry(database, principal, timeEntryId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const workspace = await getMemberArtisanWorkspace(database, principal);
  const wanted = idValue(timeEntryId, 'Time entry');
  const found = (workspace.time_entries || []).find((item) => item.time_entry_id === wanted);
  if (!found) fail(404, 'Time entry not found');
  return {
    state: 'ready',
    identity_verification: workspace.identity_verification,
    ...found
  };
}

export async function getMemberArtisanSubmission(database, principal, submissionId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const workspace = await getMemberArtisanWorkspace(database, principal);
  const wanted = idValue(submissionId, 'Submission');
  const found = (workspace.submissions || []).find((item) => item.submission_id === wanted);
  if (!found) fail(404, 'Submission not found');
  return {
    state: 'ready',
    identity_verification: workspace.identity_verification,
    ...found
  };
}

export async function listMemberArtisanAssignments(database, principal) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const workspace = await getMemberArtisanWorkspace(database, principal);
  const items = workspace.assignments || [];
  return {
    state: items.length ? 'ready' : 'empty',
    identity_verification: workspace.identity_verification,
    items
  };
}

export async function listMemberArtisanTimeEntries(database, principal) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const workspace = await getMemberArtisanWorkspace(database, principal);
  const items = workspace.time_entries || [];
  return {
    state: items.length ? 'ready' : 'empty',
    identity_verification: workspace.identity_verification,
    items
  };
}

function qcPayload(row) {
  return {
    review_id: row.review_id,
    submission_id: row.submission_id,
    decision: row.decision,
    feedback: row.feedback,
    rubric_version: row.rubric_version,
    status: row.status,
    file_uploaded: false,
    faith_inferred: false,
    identity_verification: {enabled: false, status: 'DISABLED'}
  };
}

export async function listMemberArtisanReviews(database, principal, input = {}) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  const listed = await listArtisanQcReviews(database, memberActor(principal), input);
  const items = (listed.items || []).map(qcPayload);
  return {state: items.length ? 'ready' : 'empty', file_uploaded: false, faith_inferred: false, items};
}

export async function getMemberArtisanReview(database, principal, reviewId, input = {}) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  const detail = await getArtisanQcReview(
    database,
    idValue(reviewId, 'Review'),
    memberActor(principal),
    input
  );
  return qcPayload(detail);
}

export async function reviewMemberArtisanSubmission(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key);
  if (input?.photo || input?.file || input?.mediaObjectKey || input?.media_object_key) {
    fail(400, 'Photos and files stay off');
  }
  const reviewed = await reviewArtisanSubmission(database, {
    requestId: requestId(input?.requestId),
    submissionId: input?.submissionId || input?.submission_id,
    decision: input?.decision,
    feedback: input?.feedback,
    rubricVersion: input?.rubricVersion || input?.rubric_version
  }, memberActor(principal));
  const detail = await getArtisanQcReview(database, reviewed.review_id, memberActor(principal));
  return {...qcPayload(detail), idempotent: reviewed.idempotent};
}

export async function listMemberArtisanSubmissions(database, principal) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const workspace = await getMemberArtisanWorkspace(database, principal);
  const items = workspace.submissions || [];
  return {
    state: items.length ? 'ready' : 'empty',
    identity_verification: workspace.identity_verification,
    items
  };
}

export async function createMemberArtisanTimeEntry(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const workspace = await getMemberArtisanWorkspace(database, principal);
  if (!workspace.participant) fail(404, 'Participant not found');
  const assignmentId = input?.assignmentId == null || input.assignmentId === ''
    ? null
    : idValue(input.assignmentId, 'Assignment');
  if (assignmentId) {
    const assignment = (workspace.assignments || []).find((item) => item.assignment_id === assignmentId);
    if (!assignment) fail(404, 'Assignment not found');
  }
  if (!Number.isSafeInteger(input?.startedAt) || input.startedAt < 0) fail(400, 'Start time is invalid');
  const endedAt = input?.endedAt == null || input.endedAt === ''
    ? null
    : input.endedAt;
  if (endedAt != null && (!Number.isSafeInteger(endedAt) || endedAt < 0)) fail(400, 'End time is invalid');
  const result = await createArtisanTimeEntry(database, {
    requestId: requestId(input?.requestId),
    participantId: workspace.participant.participant_id,
    assignmentId,
    startedAt: input.startedAt,
    endedAt,
    breakSeconds: input?.breakSeconds,
    note: input?.note
  }, {
    subject: principal.subject,
    ownerSubject: principal.subject
  });
  return {
    ...result,
    identity_verification: {enabled: false, status: 'DISABLED'}
  };
}

function mapMemberArtisanHelp(item) {
  return {
    help_id: item.id,
    assignment_id: item.assignment_id || null,
    status: item.status,
    channel: item.channel,
    summary: item.summary || '',
    emergency_guarantee: false
  };
}

export async function listMemberArtisanHelpRequests(database, principal) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const workspace = await getMemberArtisanWorkspace(database, principal);
  const identityVerification = workspace.identity_verification;
  if (!workspace.participant) {
    return {state: 'empty', identity_verification: identityVerification, items: []};
  }
  const rows = await database.prepare(
    `SELECT id,assignment_id,status,channel,summary
     FROM artisan_help_requests WHERE participant_id=? ORDER BY created_at DESC LIMIT 20`
  ).bind(workspace.participant.participant_id).all();
  const items = (rows.results || []).map(mapMemberArtisanHelp);
  return {
    state: items.length ? 'ready' : 'empty',
    identity_verification: identityVerification,
    items
  };
}

export async function getMemberArtisanHelpRequest(database, principal, helpId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const wanted = idValue(helpId, 'Help request');
  const listed = await listMemberArtisanHelpRequests(database, principal);
  const found = (listed.items || []).find((item) => item.help_id === wanted);
  if (!found) fail(404, 'Help request not found');
  return {
    state: 'ready',
    identity_verification: listed.identity_verification,
    ...found
  };
}

export async function createMemberArtisanHelpRequest(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const workspace = await getMemberArtisanWorkspace(database, principal);
  if (!workspace.participant) fail(404, 'Participant not found');
  const assignmentId = input?.assignmentId == null || input.assignmentId === ''
    ? null
    : idValue(input.assignmentId, 'Assignment');
  if (assignmentId) {
    const assignment = (workspace.assignments || []).find((item) => item.assignment_id === assignmentId);
    if (!assignment) fail(404, 'Assignment not found');
  }
  const channel = input?.channel == null || input.channel === '' ? 'IN_APP' : input.channel;
  if (channel !== 'IN_APP') fail(400, 'Help channel is invalid');
  const result = await createArtisanHelpRequest(database, {
    requestId: requestId(input?.requestId),
    participantId: workspace.participant.participant_id,
    assignmentId,
    channel,
    summary: input?.summary
  }, {
    subject: workspace.participant.participant_id,
    ownerSubject: principal.subject
  });
  return {
    ...result,
    identity_verification: {enabled: false, status: 'DISABLED'}
  };
}

function mapMemberArtisanSchedule(item) {
  return {
    schedule_id: item.schedule_id,
    timezone: item.timezone,
    starts_at: Number(item.starts_at),
    ends_at: Number(item.ends_at),
    category: item.category,
    status: item.status,
    note: item.note || ''
  };
}

export async function listMemberArtisanSchedules(database, principal) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const workspace = await getMemberArtisanWorkspace(database, principal);
  const identityVerification = workspace.identity_verification;
  if (!workspace.participant) {
    return {state: 'empty', identity_verification: identityVerification, items: []};
  }
  const listed = await listArtisanSchedules(database, workspace.participant.participant_id);
  const items = (listed.items || []).slice(0, 20).map(mapMemberArtisanSchedule);
  return {
    state: items.length ? 'ready' : 'empty',
    identity_verification: identityVerification,
    items
  };
}

export async function getMemberArtisanSchedule(database, principal, scheduleId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const wanted = idValue(scheduleId, 'Schedule');
  const listed = await listMemberArtisanSchedules(database, principal);
  const found = (listed.items || []).find((item) => item.schedule_id === wanted);
  if (!found) fail(404, 'Schedule not found');
  return {
    state: 'ready',
    identity_verification: listed.identity_verification,
    ...found
  };
}

export async function createMemberArtisanScheduleEntry(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const workspace = await getMemberArtisanWorkspace(database, principal);
  if (!workspace.participant) fail(404, 'Participant not found');
  if (!Number.isSafeInteger(input?.startsAt) || input.startsAt < 0) fail(400, 'Start time is invalid');
  if (!Number.isSafeInteger(input?.endsAt) || input.endsAt < 0) fail(400, 'End time is invalid');
  const result = await createArtisanScheduleEntry(database, {
    requestId: requestId(input?.requestId),
    participantId: workspace.participant.participant_id,
    timezone: input?.timezone,
    startsAt: input.startsAt,
    endsAt: input.endsAt,
    category: input?.category,
    note: input?.note
  }, {
    subject: principal.subject,
    ownerSubject: principal.subject
  });
  return {
    ...result,
    identity_verification: {enabled: false, status: 'DISABLED'}
  };
}

function mapMemberArtisanScheduleChange(item) {
  return {
    change_id: item.change_id || item.id,
    schedule_id: item.schedule_id,
    status: item.status,
    proposed_starts_at: item.proposed_starts_at == null ? null : Number(item.proposed_starts_at),
    proposed_ends_at: item.proposed_ends_at == null ? null : Number(item.proposed_ends_at),
    reason: item.reason || '',
    self: true
  };
}

export async function listMemberArtisanScheduleChanges(database, principal) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const workspace = await getMemberArtisanWorkspace(database, principal);
  const identityVerification = workspace.identity_verification;
  if (!workspace.participant) {
    return {state: 'empty', identity_verification: identityVerification, items: []};
  }
  const rows = await database.prepare(
    `SELECT c.id,c.schedule_id,c.proposed_starts_at,c.proposed_ends_at,c.reason,c.status
     FROM artisan_schedule_change_requests c
     JOIN artisan_schedule_entries s ON s.id=c.schedule_id
     WHERE s.participant_id=?
     ORDER BY c.id DESC LIMIT 20`
  ).bind(workspace.participant.participant_id).all();
  const items = (rows.results || []).map((row) => mapMemberArtisanScheduleChange({
    change_id: row.id,
    schedule_id: row.schedule_id,
    proposed_starts_at: row.proposed_starts_at,
    proposed_ends_at: row.proposed_ends_at,
    reason: row.reason,
    status: row.status
  }));
  return {
    state: items.length ? 'ready' : 'empty',
    identity_verification: identityVerification,
    items
  };
}

export async function getMemberArtisanScheduleChange(database, principal, changeId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const wanted = idValue(changeId, 'Schedule change');
  const listed = await listMemberArtisanScheduleChanges(database, principal);
  const found = (listed.items || []).find((item) => item.change_id === wanted);
  if (!found) fail(404, 'Schedule change not found');
  return {
    state: 'ready',
    identity_verification: listed.identity_verification,
    ...found
  };
}

export async function requestMemberArtisanScheduleChange(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const current = await getMemberArtisanSchedule(database, principal, input?.scheduleId);
  const proposedStartsAt = input?.proposedStartsAt == null || input?.proposedStartsAt === ''
    ? null
    : Number(input.proposedStartsAt);
  const proposedEndsAt = input?.proposedEndsAt == null || input?.proposedEndsAt === ''
    ? null
    : Number(input.proposedEndsAt);
  const result = await requestArtisanScheduleChange(database, {
    requestId: requestId(input?.requestId),
    scheduleId: current.schedule_id,
    proposedStartsAt,
    proposedEndsAt,
    reason: input?.reason
  }, {
    subject: principal.subject,
    ownerSubject: principal.subject
  });
  return {
    ...mapMemberArtisanScheduleChange(result),
    identity_verification: {enabled: false, status: 'DISABLED'},
    idempotent: result.idempotent
  };
}

function mapMemberArtisanAbility(item) {
  return {
    assignment_id: item.assignment_id,
    assessment_id: item.assessment_id,
    motor_requirement: item.motor_requirement,
    attention_requirement: item.attention_requirement,
    communication_requirement: item.communication_requirement,
    selection_rationale: item.selection_rationale || '',
    auto_assigned: false,
    self: true
  };
}

export async function listMemberArtisanAbilities(database, principal) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const workspace = await getMemberArtisanWorkspace(database, principal);
  const identityVerification = workspace.identity_verification;
  const items = (workspace.assignments || [])
    .filter((item) => item.assessment_id)
    .slice(0, 20)
    .map(mapMemberArtisanAbility);
  return {
    state: items.length ? 'ready' : 'empty',
    identity_verification: identityVerification,
    items
  };
}

export async function getMemberArtisanAbility(database, principal, assignmentId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const wanted = idValue(assignmentId, 'Assignment');
  const listed = await listMemberArtisanAbilities(database, principal);
  const found = (listed.items || []).find((item) => item.assignment_id === wanted);
  if (!found) fail(404, 'Ability link not found');
  return {
    state: 'ready',
    identity_verification: listed.identity_verification,
    ...found
  };
}

export async function linkMemberArtisanAbility(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const assignment = await getMemberArtisanAssignment(database, principal, input?.assignmentId);
  const assessment = await getMemberArtisanAssessment(database, principal, input?.assessmentId);
  const result = await linkArtisanAssignmentAbility(database, {
    requestId: requestId(input?.requestId),
    assignmentId: assignment.assignment_id,
    assessmentId: assessment.assessment_id,
    motorRequirement: input?.motorRequirement,
    attentionRequirement: input?.attentionRequirement,
    communicationRequirement: input?.communicationRequirement,
    selectionRationale: input?.selectionRationale
  }, {
    subject: principal.subject,
    ownerSubject: principal.subject
  });
  return {
    ...mapMemberArtisanAbility(result),
    identity_verification: {enabled: false, status: 'DISABLED'},
    idempotent: result.idempotent
  };
}

function mapMemberArtisanSkillsProgram(item) {
  return {
    program_id: item.program_id || item.id,
    title: item.title,
    summary: item.summary,
    accessibility_notes: item.accessibility_notes,
    status: item.status,
    punitive_grading: false,
    faith_inferred: false,
    self: true
  };
}

function mapMemberArtisanSkillsEnrollment(item) {
  return {
    enrollment_id: item.enrollment_id || item.id,
    program_id: item.program_id,
    status: item.status,
    faith_inferred: false,
    self: true
  };
}

export async function listMemberArtisanSkillsPrograms(database, principal) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const workspace = await getMemberArtisanWorkspace(database, principal);
  const identityVerification = workspace.identity_verification;
  if (!workspace.participant) {
    return {state: 'empty', identity_verification: identityVerification, items: []};
  }
  const rows = await database.prepare(
    `SELECT id,title,summary,accessibility_notes,status
     FROM artisan_skills_programs
     WHERE status='PUBLISHED'
     ORDER BY created_at DESC,id DESC LIMIT 20`
  ).all();
  const items = (rows.results || []).map((row) => mapMemberArtisanSkillsProgram({
    program_id: row.id,
    title: row.title,
    summary: row.summary,
    accessibility_notes: row.accessibility_notes,
    status: row.status
  }));
  return {
    state: items.length ? 'ready' : 'empty',
    identity_verification: identityVerification,
    items
  };
}

export async function getMemberArtisanSkillsProgram(database, principal, programId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const wanted = idValue(programId, 'Skills program');
  const listed = await listMemberArtisanSkillsPrograms(database, principal);
  const found = (listed.items || []).find((item) => item.program_id === wanted);
  if (!found) fail(404, 'Skills program not found');
  return {
    state: 'ready',
    identity_verification: listed.identity_verification,
    ...found
  };
}

export async function publishMemberArtisanSkillsProgram(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const workspace = await getMemberArtisanWorkspace(database, principal);
  if (!workspace.participant) fail(404, 'Participant not found');
  const result = await publishArtisanSkillsProgram(database, {
    requestId: requestId(input?.requestId),
    title: input?.title,
    summary: input?.summary,
    accessibilityNotes: input?.accessibilityNotes
  }, {
    subject: principal.subject,
    ownerSubject: principal.subject
  });
  return {
    ...mapMemberArtisanSkillsProgram(result),
    identity_verification: {enabled: false, status: 'DISABLED'},
    idempotent: result.idempotent
  };
}

export async function listMemberArtisanSkillsEnrollments(database, principal) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const workspace = await getMemberArtisanWorkspace(database, principal);
  const identityVerification = workspace.identity_verification;
  if (!workspace.participant) {
    return {state: 'empty', identity_verification: identityVerification, items: []};
  }
  const rows = await database.prepare(
    `SELECT id,program_id,status
     FROM artisan_skills_enrollments
     WHERE participant_id=?
     ORDER BY created_at DESC,id DESC LIMIT 20`
  ).bind(workspace.participant.participant_id).all();
  const items = (rows.results || []).map((row) => mapMemberArtisanSkillsEnrollment({
    enrollment_id: row.id,
    program_id: row.program_id,
    status: row.status
  }));
  return {
    state: items.length ? 'ready' : 'empty',
    identity_verification: identityVerification,
    items
  };
}

export async function getMemberArtisanSkillsEnrollment(database, principal, enrollmentId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const wanted = idValue(enrollmentId, 'Skills enrollment');
  const listed = await listMemberArtisanSkillsEnrollments(database, principal);
  const found = (listed.items || []).find((item) => item.enrollment_id === wanted);
  if (!found) fail(404, 'Skills enrollment not found');
  return {
    state: 'ready',
    identity_verification: listed.identity_verification,
    ...found
  };
}

export async function enrollMemberArtisanSkills(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const workspace = await getMemberArtisanWorkspace(database, principal);
  if (!workspace.participant) fail(404, 'Participant not found');
  const program = await getMemberArtisanSkillsProgram(database, principal, input?.programId);
  let result;
  try {
    result = await enrollArtisanSkillsParticipant(database, {
      requestId: requestId(input?.requestId),
      programId: program.program_id,
      participantId: workspace.participant.participant_id
    }, {
      subject: principal.subject,
      ownerSubject: principal.subject
    });
  } catch (error) {
    if (error?.status) throw error;
    if (String(error).includes('UNIQUE')) fail(409, 'Participant is already enrolled');
    throw error;
  }
  return {
    ...mapMemberArtisanSkillsEnrollment(result),
    identity_verification: {enabled: false, status: 'DISABLED'},
    idempotent: result.idempotent
  };
}

function mapMemberArtisanSkillsModule(item) {
  return {
    module_id: item.module_id || item.id,
    program_id: item.program_id,
    title: item.title,
    body_summary: item.body_summary,
    step_order: Number(item.step_order),
    optional_milestone_label: item.optional_milestone_label || null,
    status: item.status,
    punitive_grading: false,
    faith_inferred: false,
    self: true
  };
}

function mapMemberArtisanSkillsProgress(item) {
  return {
    progress_id: item.progress_id || item.id,
    enrollment_id: item.enrollment_id,
    module_id: item.module_id,
    status: item.status,
    punitive_grading: false,
    faith_inferred: false,
    self: true
  };
}

export async function listMemberArtisanSkillsModules(database, principal) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const workspace = await getMemberArtisanWorkspace(database, principal);
  const identityVerification = workspace.identity_verification;
  if (!workspace.participant) {
    return {state: 'empty', identity_verification: identityVerification, items: []};
  }
  const rows = await database.prepare(
    `SELECT id,program_id,title,body_summary,step_order,optional_milestone_label,status
     FROM artisan_skills_modules
     WHERE status='PUBLISHED'
     ORDER BY program_id ASC,step_order ASC,id ASC LIMIT 20`
  ).all();
  const items = (rows.results || []).map((row) => mapMemberArtisanSkillsModule({
    module_id: row.id,
    program_id: row.program_id,
    title: row.title,
    body_summary: row.body_summary,
    step_order: row.step_order,
    optional_milestone_label: row.optional_milestone_label,
    status: row.status
  }));
  return {
    state: items.length ? 'ready' : 'empty',
    identity_verification: identityVerification,
    items
  };
}

export async function getMemberArtisanSkillsModule(database, principal, moduleId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const wanted = idValue(moduleId, 'Skills module');
  const listed = await listMemberArtisanSkillsModules(database, principal);
  const found = (listed.items || []).find((item) => item.module_id === wanted);
  if (!found) fail(404, 'Skills module not found');
  return {
    state: 'ready',
    identity_verification: listed.identity_verification,
    ...found
  };
}

export async function addMemberArtisanSkillsModule(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const program = await getMemberArtisanSkillsProgram(database, principal, input?.programId);
  let result;
  try {
    result = await addArtisanSkillsModule(database, {
      requestId: requestId(input?.requestId),
      programId: program.program_id,
      stepOrder: input?.stepOrder,
      title: input?.title,
      bodySummary: input?.bodySummary,
      optionalMilestoneLabel: input?.optionalMilestoneLabel
    }, {
      subject: principal.subject,
      ownerSubject: principal.subject
    });
  } catch (error) {
    if (error?.status) throw error;
    if (String(error).includes('UNIQUE')) fail(409, 'Module step already exists');
    throw error;
  }
  return {
    ...mapMemberArtisanSkillsModule(result),
    identity_verification: {enabled: false, status: 'DISABLED'},
    idempotent: result.idempotent
  };
}

export async function listMemberArtisanSkillsProgress(database, principal) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const workspace = await getMemberArtisanWorkspace(database, principal);
  const identityVerification = workspace.identity_verification;
  if (!workspace.participant) {
    return {state: 'empty', identity_verification: identityVerification, items: []};
  }
  const rows = await database.prepare(
    `SELECT p.id,p.enrollment_id,p.module_id,p.status
     FROM artisan_skills_module_progress p
     JOIN artisan_skills_enrollments e ON e.id=p.enrollment_id
     WHERE e.participant_id=?
     ORDER BY p.created_at DESC,p.id DESC LIMIT 20`
  ).bind(workspace.participant.participant_id).all();
  const items = (rows.results || []).map((row) => mapMemberArtisanSkillsProgress({
    progress_id: row.id,
    enrollment_id: row.enrollment_id,
    module_id: row.module_id,
    status: row.status
  }));
  return {
    state: items.length ? 'ready' : 'empty',
    identity_verification: identityVerification,
    items
  };
}

export async function getMemberArtisanSkillsProgress(database, principal, progressId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const wanted = idValue(progressId, 'Skills progress');
  const listed = await listMemberArtisanSkillsProgress(database, principal);
  const found = (listed.items || []).find((item) => item.progress_id === wanted);
  if (!found) fail(404, 'Skills progress not found');
  return {
    state: 'ready',
    identity_verification: listed.identity_verification,
    ...found
  };
}

export async function recordMemberArtisanSkillsProgress(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const enrollment = await getMemberArtisanSkillsEnrollment(database, principal, input?.enrollmentId);
  const moduleRow = await getMemberArtisanSkillsModule(database, principal, input?.moduleId);
  if (input?.gradeScore != null) fail(400, 'Punitive grading scores are not allowed');
  let result;
  try {
    result = await recordArtisanSkillsModuleProgress(database, {
      requestId: requestId(input?.requestId),
      enrollmentId: enrollment.enrollment_id,
      moduleId: moduleRow.module_id,
      status: input?.status,
      reviewNote: input?.reviewNote
    }, {
      subject: principal.subject,
      ownerSubject: principal.subject
    });
  } catch (error) {
    if (error?.status) throw error;
    if (String(error).includes('UNIQUE')) fail(409, 'Module progress already recorded');
    throw error;
  }
  return {
    ...mapMemberArtisanSkillsProgress(result),
    identity_verification: {enabled: false, status: 'DISABLED'},
    idempotent: result.idempotent
  };
}

function mapMemberArtisanAssessment(item) {
  return {
    assessment_id: item.assessment_id,
    status: item.status,
    motor_level: item.motor_level,
    attention_level: item.attention_level,
    communication_level: item.communication_level,
    fine_motor_notes: item.fine_motor_notes || '',
    accommodations: item.accommodations || [],
    auto_assigned: false,
    self: true
  };
}

export async function listMemberArtisanAssessments(database, principal) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const workspace = await getMemberArtisanWorkspace(database, principal);
  const identityVerification = workspace.identity_verification;
  if (!workspace.participant) {
    return {state: 'empty', identity_verification: identityVerification, items: []};
  }
  const listed = await listArtisanSkillAssessments(database, workspace.participant.participant_id);
  const items = (listed.items || []).slice(0, 20).map(mapMemberArtisanAssessment);
  return {
    state: items.length ? 'ready' : 'empty',
    identity_verification: identityVerification,
    items
  };
}

export async function getMemberArtisanAssessment(database, principal, assessmentId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const wanted = idValue(assessmentId, 'Assessment');
  const listed = await listMemberArtisanAssessments(database, principal);
  const found = (listed.items || []).find((item) => item.assessment_id === wanted);
  if (!found) fail(404, 'Assessment not found');
  return {
    state: 'ready',
    identity_verification: listed.identity_verification,
    ...found
  };
}

export async function createMemberArtisanAssessment(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const workspace = await getMemberArtisanWorkspace(database, principal);
  if (!workspace.participant) fail(404, 'Participant not found');
  const result = await createArtisanSkillAssessment(database, {
    requestId: requestId(input?.requestId),
    participantId: workspace.participant.participant_id,
    motorLevel: input?.motorLevel,
    attentionLevel: input?.attentionLevel,
    communicationLevel: input?.communicationLevel,
    fineMotorNotes: input?.fineMotorNotes,
    accommodations: input?.accommodations
  }, {
    subject: principal.subject,
    ownerSubject: principal.subject
  });
  return {
    ...mapMemberArtisanAssessment(result),
    identity_verification: {enabled: false, status: 'DISABLED'},
    idempotent: result.idempotent
  };
}

export async function submitMemberArtisanAssessment(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const current = await getMemberArtisanAssessment(database, principal, input?.assessmentId);
  const result = await submitArtisanSkillAssessment(database, {
    requestId: requestId(input?.requestId),
    assessmentId: current.assessment_id
  }, {
    subject: principal.subject,
    ownerSubject: principal.subject
  });
  const detail = await getMemberArtisanAssessment(database, principal, current.assessment_id);
  return {
    ...detail,
    auto_assigned: false,
    identity_verification: {enabled: false, status: 'DISABLED'},
    idempotent: result.idempotent
  };
}

function mapMemberArtisanInstructionPack(item) {
  const steps = (item.steps || []).map((step) => ({
    step_number: step.step_number,
    body: step.body,
    visual_hint: step.visual_hint || ''
  }));
  return {
    pack_id: item.pack_id,
    assignment_id: item.assignment_id,
    format: item.format,
    title: item.title,
    status: item.status,
    step_count: item.step_count ?? steps.length,
    steps,
    self: true
  };
}

export async function listMemberArtisanInstructionPacks(database, principal) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const workspace = await getMemberArtisanWorkspace(database, principal);
  const identityVerification = workspace.identity_verification;
  if (!workspace.participant) {
    return {state: 'empty', identity_verification: identityVerification, items: []};
  }
  const items = [];
  for (const assignment of (workspace.assignments || []).slice(0, 20)) {
    try {
      const pack = await getArtisanInstructionPack(database, assignment.assignment_id);
      items.push(mapMemberArtisanInstructionPack(pack));
    } catch (error) {
      if (error?.status !== 404) throw error;
    }
  }
  return {
    state: items.length ? 'ready' : 'empty',
    identity_verification: identityVerification,
    items
  };
}

export async function getMemberArtisanInstructionPack(database, principal, packId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const wanted = idValue(packId, 'Instruction pack');
  const listed = await listMemberArtisanInstructionPacks(database, principal);
  const found = (listed.items || []).find((item) => item.pack_id === wanted);
  if (!found) fail(404, 'Instruction pack not found');
  return {
    state: 'ready',
    identity_verification: listed.identity_verification,
    ...found
  };
}

export async function createMemberArtisanInstructionPack(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const workspace = await getMemberArtisanWorkspace(database, principal);
  if (!workspace.participant) fail(404, 'Participant not found');
  const assignmentId = idValue(input?.assignmentId, 'Assignment');
  const assignment = (workspace.assignments || []).find((item) => item.assignment_id === assignmentId);
  if (!assignment) fail(404, 'Assignment not found');
  const steps = Array.isArray(input?.steps)
    ? input.steps.map((step) => ({
      body: step?.body,
      visualHint: step?.visualHint ?? step?.visual_hint
    }))
    : input?.steps;
  const result = await createArtisanInstructionPack(database, {
    requestId: requestId(input?.requestId),
    assignmentId,
    format: input?.format,
    title: input?.title,
    steps
  }, {
    subject: principal.subject,
    ownerSubject: principal.subject
  });
  return {
    ...mapMemberArtisanInstructionPack(result),
    identity_verification: {enabled: false, status: 'DISABLED'},
    idempotent: result.idempotent
  };
}

export async function publishMemberArtisanInstructionPack(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const current = await getMemberArtisanInstructionPack(database, principal, input?.packId);
  const result = await publishArtisanInstructionPack(database, {
    requestId: requestId(input?.requestId),
    packId: current.pack_id
  }, {
    subject: principal.subject,
    ownerSubject: principal.subject
  });
  const detail = await getMemberArtisanInstructionPack(database, principal, current.pack_id);
  return {
    ...detail,
    identity_verification: {enabled: false, status: 'DISABLED'},
    idempotent: result.idempotent
  };
}

export async function createMemberArtisanSubmission(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:artisan:workspace');
  const workspace = await getMemberArtisanWorkspace(database, principal);
  if (!workspace.participant) fail(404, 'Assignment not found');
  const assignmentId = idValue(input?.assignmentId, 'Assignment');
  const assignment = (workspace.assignments || []).find((item) => item.assignment_id === assignmentId);
  if (!assignment) fail(404, 'Assignment not found');
  return createArtisanSubmission(database, {
    requestId: requestId(input?.requestId),
    assignmentId,
    note: input?.note,
    assisted: input?.assisted === true
  }, {
    subject: workspace.participant.participant_id,
    ownerSubject: workspace.participant.participant_id
  });
}

export async function getMemberMarketplace(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:marketplace:read');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,title,status FROM marketplace_test_listings
     WHERE storefront_key='CATHOLIC_CHRISTIAN' AND status='TEST_ONLY' AND hebrew_invented=0
     ORDER BY title LIMIT 50`
  ).all();
  const items = (rows.results || []).map((row) => ({
    listing_id: row.id,
    title: row.title,
    status: row.status,
    payments_enabled: false,
    live: false,
    hebrew_invented: false
  }));
  const interestRows = await database.prepare(
    `SELECT i.id,i.listing_id,l.title,i.status
     FROM marketplace_test_interests i
     JOIN marketplace_test_listings l ON l.id=i.listing_id
     WHERE i.account_id=? AND i.hebrew_invented=0
     ORDER BY i.created_at DESC LIMIT 50`
  ).bind(principal.accountId).all();
  const interests = (interestRows.results || []).map((row) => ({
    interest_id: row.id,
    listing_id: row.listing_id,
    title: row.title,
    status: row.status,
    payments_enabled: false,
    live: false,
    hebrew_invented: false
  }));
  return {
    state: items.length || interests.length ? 'ready' : 'empty',
    mode: 'TEST',
    payments_enabled: false,
    live: false,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    hebrew_invented: false,
    can_write: principal.roles.includes('OWNER_SUPERADMIN')
      || principal.roles.includes('REVIEWER')
      || principal.roles.includes('BUYER'),
    items,
    interests
  };
}

export async function listMemberMarketplaceListings(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:marketplace:read');
  rejectHebrewStorefront(storefrontKey);
  const market = await getMemberMarketplace(database, principal);
  const items = market.items || [];
  return {
    state: items.length ? 'ready' : 'empty',
    mode: 'TEST',
    payments_enabled: false,
    live: false,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    hebrew_invented: false,
    can_write: market.can_write,
    items
  };
}

export async function createMemberMarketplaceListing(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:marketplace:write');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  const idValue = requestId(input?.requestId);
  const title = titleValue(input?.title);
  const listingId = `mkt-test-${(await sha256Hex(`${idValue}\nlisting`)).slice(0, 32)}`;
  const prior = await database.prepare(
    'SELECT id,title FROM marketplace_test_listings WHERE id=?'
  ).bind(listingId).first();
  if (prior) {
    return {
      listing_id: prior.id,
      title: prior.title,
      storefront_key: 'CATHOLIC_CHRISTIAN',
      status: 'TEST_ONLY',
      payments_enabled: false,
      live: false,
      hebrew_invented: false,
      idempotent: true
    };
  }
  await database.prepare(
    `INSERT INTO marketplace_test_listings(
      id,storefront_key,title,status,payments_enabled,live,hebrew_invented
    ) VALUES(?,'CATHOLIC_CHRISTIAN',?,'TEST_ONLY',0,0,0)`
  ).bind(listingId, title).run();
  return {
    listing_id: listingId,
    title,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    status: 'TEST_ONLY',
    payments_enabled: false,
    live: false,
    hebrew_invented: false,
    idempotent: false
  };
}

export async function getMemberMarketplaceListing(database, principal, listingId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:marketplace:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,title,status FROM marketplace_test_listings
     WHERE id=? AND storefront_key='CATHOLIC_CHRISTIAN' AND status='TEST_ONLY' AND hebrew_invented=0`
  ).bind(idValue(listingId, 'Listing')).first();
  if (!row) fail(404, 'Listing not found');
  const interests = await database.prepare(
    `SELECT id,account_id FROM marketplace_test_interests
     WHERE listing_id=? AND storefront_key='CATHOLIC_CHRISTIAN' AND hebrew_invented=0`
  ).bind(row.id).all();
  const mine = (interests.results || []).some((item) => item.account_id === principal.accountId);
  return {
    state: 'ready',
    listing_id: row.id,
    title: row.title,
    status: row.status,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    mode: 'TEST',
    payments_enabled: false,
    live: false,
    hebrew_invented: false,
    interest_count: (interests.results || []).length,
    interested: mine
  };
}

export async function getMemberMarketplaceInterest(database, principal, interestId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:marketplace:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(interestId, 'Interest');
  const market = await getMemberMarketplace(database, principal);
  const found = (market.interests || []).find((item) => item.interest_id === wanted);
  if (!found) fail(404, 'Interest not found');
  return {
    state: 'ready',
    payments_enabled: false,
    live: false,
    hebrew_invented: false,
    ...found
  };
}

export async function createMemberMarketplaceInterest(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:marketplace:read');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  const listing = await getMemberMarketplaceListing(database, principal, input?.listingId);
  const request = requestId(input?.requestId);
  const prior = await database.prepare(
    'SELECT id,listing_id FROM marketplace_test_interests WHERE request_id=?'
  ).bind(request).first();
  if (prior) {
    return {
      interest_id: prior.id,
      listing_id: prior.listing_id,
      storefront_key: 'CATHOLIC_CHRISTIAN',
      status: 'TEST_ONLY',
      payments_enabled: false,
      live: false,
      hebrew_invented: false,
      idempotent: true
    };
  }
  const interestId = `mkt-int-${(await sha256Hex(`${request}\ninterest`)).slice(0, 32)}`;
  try {
    await database.prepare(
      `INSERT INTO marketplace_test_interests(
        id,listing_id,account_id,storefront_key,status,payments_enabled,live,hebrew_invented,request_id
      ) VALUES(?,?,?,'CATHOLIC_CHRISTIAN','TEST_ONLY',0,0,0,?)`
    ).bind(interestId, listing.listing_id, principal.accountId, request).run();
  } catch (error) {
    if (String(error).includes('UNIQUE')) fail(409, 'Test interest already recorded');
    throw error;
  }
  return {
    interest_id: interestId,
    listing_id: listing.listing_id,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    status: 'TEST_ONLY',
    payments_enabled: false,
    live: false,
    hebrew_invented: false,
    idempotent: false
  };
}

export async function listMemberVault(database, principal) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:vault:read');
  const listed = await listVaultProjectsForSubject(database, principal.subject, memberActor(principal));
  const actor = memberActor(principal);
  const items = [];
  for (const project of listed.items || []) {
    const folders = await listVaultFolders(database, project.project_id, actor);
    const documents = await database.prepare(
      `SELECT d.id,d.folder_id,d.title,d.status,d.current_version,v.approval_state,v.mime_type,v.byte_size
       FROM vault_documents d
       LEFT JOIN vault_document_versions v ON v.document_id=d.id AND v.version_number=d.current_version
       WHERE d.project_id=? AND d.status='ACTIVE'
       ORDER BY d.title LIMIT 50`
    ).bind(project.project_id).all();
    items.push({
      ...project,
      folders: folders.items || [],
      documents: (documents.results || []).map((row) => ({
        document_id: row.id,
        folder_id: row.folder_id || null,
        title: row.title,
        status: row.status,
        current_version: Number(row.current_version),
        approval_state: row.approval_state || 'DRAFT',
        mime_type: row.mime_type || 'text/plain',
        byte_size: Number(row.byte_size || 0)
      }))
    });
  }
  return {
    state: items.length ? 'ready' : 'empty',
    faith_inferred: false,
    items
  };
}

export async function getMemberVaultProject(database, principal, projectId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:vault:read');
  const listed = await listMemberVault(database, principal);
  const wanted = idValue(projectId, 'Project');
  const found = (listed.items || []).find((item) => item.project_id === wanted);
  if (!found) fail(404, 'Vault project not found');
  const documents = found.documents || [];
  const folders = found.folders || [];
  return {
    state: documents.length || folders.length ? 'ready' : 'empty',
    faith_inferred: false,
    file_uploaded: false,
    ...found
  };
}

export async function listMemberVaultFolders(database, principal, projectId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:vault:read');
  const project = await getMemberVaultProject(database, principal, projectId);
  const items = project.folders || [];
  return {
    state: items.length ? 'ready' : 'empty',
    faith_inferred: false,
    file_uploaded: false,
    project_id: project.project_id,
    project_name: project.display_name,
    items
  };
}

export async function listMemberVaultDocuments(database, principal, projectId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:vault:read');
  const project = await getMemberVaultProject(database, principal, projectId);
  const items = project.documents || [];
  return {
    state: items.length ? 'ready' : 'empty',
    faith_inferred: false,
    file_uploaded: false,
    project_id: project.project_id,
    project_name: project.display_name,
    items
  };
}

export async function getMemberVaultDocumentVersion(database, principal, versionId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:vault:read');
  const wanted = idValue(versionId, 'Version');
  const listed = await listMemberVault(database, principal);
  for (const project of listed.items || []) {
    for (const document of project.documents || []) {
      const versions = await listMemberVaultDocumentVersions(database, principal, document.document_id);
      const found = (versions.versions || []).find((item) => item.version_id === wanted);
      if (!found) continue;
      return {
        state: 'ready',
        faith_inferred: false,
        file_uploaded: false,
        project_id: project.project_id,
        project_name: project.display_name,
        document_id: document.document_id,
        title: document.title,
        ...found
      };
    }
  }
  fail(404, 'Vault document version not found');
}

export async function getMemberVaultFolder(database, principal, folderId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:vault:read');
  const listed = await listMemberVault(database, principal);
  const wanted = idValue(folderId, 'Folder');
  for (const project of listed.items || []) {
    const folder = (project.folders || []).find((item) => item.folder_id === wanted);
    if (!folder) continue;
    const documents = (project.documents || []).filter((item) => item.folder_id === wanted);
    return {
      state: documents.length ? 'ready' : 'empty',
      faith_inferred: false,
      file_uploaded: false,
      project_id: project.project_id,
      project_name: project.display_name,
      ...folder,
      documents
    };
  }
  fail(404, 'Vault folder not found');
}

export async function getMemberVaultDocument(database, principal, documentId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:vault:read');
  const listed = await listMemberVault(database, principal);
  const wanted = idValue(documentId, 'Document');
  for (const project of listed.items || []) {
    const document = (project.documents || []).find((item) => item.document_id === wanted);
    if (!document) continue;
    const folder = (project.folders || []).find((item) => item.folder_id === document.folder_id);
    return {
      state: 'ready',
      faith_inferred: false,
      file_uploaded: false,
      project_id: project.project_id,
      project_name: project.display_name,
      folder_id: document.folder_id,
      folder_name: folder?.display_name || null,
      ...document
    };
  }
  fail(404, 'Vault document not found');
}

export async function listMemberVaultDocumentVersions(database, principal, documentId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:vault:read');
  const document = await getMemberVaultDocument(database, principal, documentId);
  const rows = await database.prepare(
    `SELECT id,version_number,mime_type,byte_size,approval_state,created_at
     FROM vault_document_versions WHERE document_id=? ORDER BY version_number`
  ).bind(document.document_id).all();
  const versions = (rows.results || []).map((row) => ({
    version_id: row.id,
    version_number: Number(row.version_number),
    mime_type: row.mime_type || 'text/plain',
    byte_size: Number(row.byte_size || 0),
    approval_state: row.approval_state || 'DRAFT',
    recorded_at: Number(row.created_at),
    file_uploaded: false
  }));
  return {
    state: versions.length ? 'ready' : 'empty',
    faith_inferred: false,
    file_uploaded: false,
    document_id: document.document_id,
    title: document.title,
    versions
  };
}

export async function createMemberVaultFolder(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:vault:read');
  return createVaultFolder(database, {
    requestId: requestId(input?.requestId),
    projectId: idValue(input?.projectId, 'Project'),
    displayName: titleValue(input?.displayName, 'Folder name')
  }, memberActor(principal));
}

export async function createMemberVaultDocument(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:vault:read');
  const request = requestId(input?.requestId);
  const objectKey = `sandbox-obj-${(await sha256Hex(`${request}\nobject`)).slice(0, 24)}`;
  const created = await createVaultDocument(database, {
    requestId: request,
    projectId: idValue(input?.projectId, 'Project'),
    folderId: input?.folderId ? idValue(input.folderId, 'Folder') : null,
    title: titleValue(input?.title, 'Document title'),
    objectKey,
    mimeType: 'text/plain',
    byteSize: 1
  }, memberActor(principal));
  const {object_key: _objectKey, ...rest} = created;
  return {
    ...rest,
    faith_inferred: false,
    file_uploaded: false,
    live_storage: false
  };
}

export async function submitMemberVaultDocumentVersion(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:vault:read');
  const submitted = await submitVaultDocumentVersion(database, {
    requestId: requestId(input?.requestId),
    documentId: idValue(input?.documentId, 'Document')
  }, memberActor(principal));
  const version = await getMemberVaultDocumentVersion(database, principal, submitted.version_id);
  return {
    ...submitted,
    state: 'ready',
    faith_inferred: false,
    file_uploaded: false,
    live_storage: false,
    approval_state: version.approval_state,
    version_number: version.version_number,
    title: version.title
  };
}

function mapMemberVaultArchive(item) {
  return {
    archive_id: item.archive_id,
    document_id: item.document_id,
    project_id: item.project_id,
    state: item.state,
    reason: item.reason,
    self: true,
    faith_inferred: false,
    file_uploaded: false,
    live_storage: false
  };
}

export async function listMemberVaultArchives(database, principal) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:vault:read');
  const listed = await listMemberVault(database, principal);
  const items = [];
  for (const project of (listed.items || []).slice(0, 20)) {
    const rows = await database.prepare(
      `SELECT id,project_id,document_id,reason,state,created_at
       FROM vault_archives WHERE project_id=? ORDER BY created_at DESC,id ASC LIMIT 20`
    ).bind(project.project_id).all();
    for (const row of rows?.results ?? rows ?? []) {
      items.push(mapMemberVaultArchive({
        archive_id: row.id,
        document_id: row.document_id,
        project_id: row.project_id,
        reason: row.reason,
        state: row.state
      }));
    }
  }
  return {
    state: items.length ? 'ready' : 'empty',
    faith_inferred: false,
    file_uploaded: false,
    live_storage: false,
    items
  };
}

export async function getMemberVaultArchive(database, principal, archiveId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:vault:read');
  const wanted = idValue(archiveId, 'Archive');
  const listed = await listMemberVaultArchives(database, principal);
  const found = (listed.items || []).find((item) => item.archive_id === wanted);
  if (!found) fail(404, 'Vault archive not found');
  return {
    state: 'ready',
    ...found
  };
}

export async function archiveMemberVaultDocument(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:vault:read');
  const documentId = idValue(input?.documentId, 'Document');
  const listed = await listMemberVault(database, principal);
  const active = (listed.items || []).some((project) =>
    (project.documents || []).some((item) => item.document_id === documentId)
  );
  if (!active) {
    const archives = await listMemberVaultArchives(database, principal);
    const known = (archives.items || []).some((item) => item.document_id === documentId);
    if (!known) fail(404, 'Vault document not found');
  }
  const result = await archiveVaultDocument(database, {
    requestId: requestId(input?.requestId),
    documentId,
    reason: input?.reason
  }, memberActor(principal));
  return {
    ...mapMemberVaultArchive(result),
    idempotent: result.idempotent
  };
}

export async function restoreMemberVaultDocument(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:vault:read');
  const documentId = idValue(input?.documentId, 'Document');
  const archives = await listMemberVaultArchives(database, principal);
  const known = (archives.items || []).some((item) => item.document_id === documentId);
  if (!known) fail(404, 'Archived vault document not found');
  const result = await restoreVaultDocument(database, {
    requestId: requestId(input?.requestId),
    documentId,
    reason: input?.reason
  }, memberActor(principal));
  return {
    ...mapMemberVaultArchive(result),
    idempotent: result.idempotent
  };
}

function mapMemberVaultBackup(item) {
  return {
    backup_id: item.backup_id,
    project_id: item.project_id,
    manifest_ref: item.manifest_ref,
    object_count: Number(item.object_count || 0),
    verification_state: item.verification_state,
    self: true,
    faith_inferred: false,
    file_uploaded: false,
    live_storage: false
  };
}

export async function listMemberVaultBackups(database, principal) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:vault:read');
  const listed = await listMemberVault(database, principal);
  const items = [];
  for (const project of (listed.items || []).slice(0, 20)) {
    const rows = await database.prepare(
      `SELECT id,project_id,manifest_ref,object_count,verification_state
       FROM vault_backup_manifests WHERE project_id=? ORDER BY created_at DESC,id ASC LIMIT 20`
    ).bind(project.project_id).all();
    for (const row of rows?.results ?? rows ?? []) {
      items.push(mapMemberVaultBackup({
        backup_id: row.id,
        project_id: row.project_id,
        manifest_ref: row.manifest_ref,
        object_count: row.object_count,
        verification_state: row.verification_state
      }));
    }
  }
  return {
    state: items.length ? 'ready' : 'empty',
    faith_inferred: false,
    file_uploaded: false,
    live_storage: false,
    items
  };
}

export async function getMemberVaultBackup(database, principal, backupId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:vault:read');
  const wanted = idValue(backupId, 'Backup');
  const listed = await listMemberVaultBackups(database, principal);
  const found = (listed.items || []).find((item) => item.backup_id === wanted);
  if (!found) fail(404, 'Vault backup not found');
  return {
    state: 'ready',
    ...found
  };
}

export async function recordMemberVaultBackup(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:vault:read');
  const projectId = idValue(input?.projectId, 'Project');
  const listed = await listMemberVault(database, principal);
  const project = (listed.items || []).find((item) => item.project_id === projectId);
  if (!project) fail(404, 'Vault project not found');
  const result = await recordVaultBackupManifest(database, {
    requestId: requestId(input?.requestId),
    projectId,
    manifestRef: input?.manifestRef,
    objectCount: Number.isSafeInteger(input?.objectCount) ? input.objectCount : Number(input?.objectCount)
  }, memberActor(principal));
  return {
    ...mapMemberVaultBackup(result),
    idempotent: result.idempotent
  };
}

function mapMemberVaultApproval(item) {
  return {
    run_id: item.run_id,
    document_id: item.document_id,
    project_id: item.project_id,
    state: item.state,
    ...(item.decision ? {
      decision: item.decision,
      reason: item.reason,
      decision_id: item.decision_id
    } : {}),
    self: true,
    faith_inferred: false,
    file_uploaded: false,
    live_storage: false
  };
}

export async function listMemberVaultApprovals(database, principal) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:vault:read');
  const listed = await listMemberVault(database, principal);
  const items = [];
  for (const project of (listed.items || []).slice(0, 20)) {
    const rows = await database.prepare(
      `SELECT id,project_id,document_id,state
       FROM vault_approval_runs WHERE project_id=? ORDER BY created_at DESC,id ASC LIMIT 20`
    ).bind(project.project_id).all();
    for (const row of rows?.results ?? rows ?? []) {
      items.push(mapMemberVaultApproval({
        run_id: row.id,
        project_id: row.project_id,
        document_id: row.document_id,
        state: row.state
      }));
    }
  }
  return {
    state: items.length ? 'ready' : 'empty',
    faith_inferred: false,
    file_uploaded: false,
    live_storage: false,
    items
  };
}

export async function getMemberVaultApproval(database, principal, runId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:vault:read');
  const wanted = idValue(runId, 'Approval run');
  const listed = await listMemberVaultApprovals(database, principal);
  const found = (listed.items || []).find((item) => item.run_id === wanted);
  if (!found) fail(404, 'Vault approval run not found');
  return {
    state: 'ready',
    ...found
  };
}

export async function openMemberVaultApproval(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:vault:read');
  const document = await getMemberVaultDocument(database, principal, input?.documentId);
  const result = await openVaultApprovalRun(database, {
    requestId: requestId(input?.requestId),
    documentId: document.document_id,
    assignedReviewerSubject: principal.subject
  }, memberActor(principal));
  return {
    ...mapMemberVaultApproval(result),
    idempotent: result.idempotent
  };
}

export async function verifyMemberVaultBackup(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:vault:read');
  const backup = await getMemberVaultBackup(database, principal, input?.backupId);
  const result = await verifyVaultBackupManifest(database, {
    requestId: requestId(input?.requestId),
    backupId: backup.backup_id
  }, memberActor(principal));
  return {
    ...mapMemberVaultBackup(result),
    idempotent: result.idempotent
  };
}

export async function decideMemberVaultApproval(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:vault:read');
  const run = await getMemberVaultApproval(database, principal, input?.runId);
  const result = await decideVaultApprovalRun(database, {
    requestId: requestId(input?.requestId),
    runId: run.run_id,
    decision: input?.decision,
    reason: input?.reason
  }, memberActor(principal));
  return {
    ...mapMemberVaultApproval(result),
    idempotent: result.idempotent
  };
}

function mapMemberVaultSearch(item) {
  return {
    search_id: item.search_id,
    document_id: item.document_id,
    project_id: item.project_id,
    title_norm: item.title_norm,
    index_ref: item.index_ref,
    self: true,
    faith_inferred: false,
    file_uploaded: false,
    live_storage: false
  };
}

export async function listMemberVaultSearch(database, principal, projectId, query) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:vault:read');
  const wanted = idValue(projectId, 'Project');
  const listed = await listMemberVault(database, principal);
  const project = (listed.items || []).find((item) => item.project_id === wanted);
  if (!project) fail(404, 'Vault project not found');
  const found = await searchVaultDocuments(database, wanted, query, memberActor(principal));
  const items = (found.items || []).map((item) => mapMemberVaultSearch({
    ...item,
    project_id: wanted
  }));
  return {
    state: items.length ? 'ready' : 'empty',
    project_id: wanted,
    query: found.query,
    faith_inferred: false,
    file_uploaded: false,
    live_storage: false,
    items
  };
}

export async function getMemberVaultSearchHit(database, principal, searchId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:vault:read');
  const wanted = idValue(searchId, 'Search');
  const listed = await listMemberVault(database, principal);
  for (const project of (listed.items || []).slice(0, 20)) {
    const row = await database.prepare(
      `SELECT id,project_id,document_id,title_norm,index_ref
       FROM vault_search_documents WHERE id=? AND project_id=? AND status='ACTIVE'`
    ).bind(wanted, project.project_id).first();
    if (row) {
      return {
        state: 'ready',
        ...mapMemberVaultSearch({
          search_id: row.id,
          project_id: row.project_id,
          document_id: row.document_id,
          title_norm: row.title_norm,
          index_ref: row.index_ref
        })
      };
    }
  }
  fail(404, 'Vault search hit not found');
}

export async function indexMemberVaultSearch(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:vault:read');
  const document = await getMemberVaultDocument(database, principal, input?.documentId);
  const result = await indexVaultDocumentForSearch(database, {
    requestId: requestId(input?.requestId),
    documentId: document.document_id
  }, memberActor(principal));
  return {
    ...mapMemberVaultSearch(result),
    idempotent: result.idempotent
  };
}

function mapMemberVaultIp(item) {
  return {
    record_id: item.record_id,
    document_id: item.document_id,
    project_id: item.project_id,
    ip_type: item.ip_type,
    jurisdiction: item.jurisdiction,
    evidence_ref: item.evidence_ref,
    status: item.status,
    self: true,
    faith_inferred: false,
    file_uploaded: false,
    live_storage: false
  };
}

export async function listMemberVaultIpRecords(database, principal, projectId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:vault:read');
  const wanted = idValue(projectId, 'Project');
  const listed = await listMemberVault(database, principal);
  const project = (listed.items || []).find((item) => item.project_id === wanted);
  if (!project) fail(404, 'Vault project not found');
  const rows = await database.prepare(
    `SELECT id,project_id,document_id,ip_type,jurisdiction,status,evidence_ref
     FROM vault_ip_records WHERE project_id=? AND status IN ('ACTIVE','RESTRICTED')
     ORDER BY created_at DESC,id ASC LIMIT 20`
  ).bind(wanted).all();
  const items = [];
  for (const row of rows?.results ?? rows ?? []) {
    items.push(mapMemberVaultIp({
      record_id: row.id,
      project_id: row.project_id,
      document_id: row.document_id,
      ip_type: row.ip_type,
      jurisdiction: row.jurisdiction,
      status: row.status,
      evidence_ref: row.evidence_ref
    }));
  }
  return {
    state: items.length ? 'ready' : 'empty',
    project_id: wanted,
    faith_inferred: false,
    file_uploaded: false,
    live_storage: false,
    items
  };
}

export async function getMemberVaultIpRecord(database, principal, recordId) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:vault:read');
  const wanted = idValue(recordId, 'IP record');
  const listed = await listMemberVault(database, principal);
  for (const project of (listed.items || []).slice(0, 20)) {
    const listedIp = await listMemberVaultIpRecords(database, principal, project.project_id);
    const found = (listedIp.items || []).find((item) => item.record_id === wanted);
    if (found) {
      return {
        state: 'ready',
        ...found
      };
    }
  }
  fail(404, 'Vault IP record not found');
}

export async function createMemberVaultIpRecord(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:vault:read');
  const document = await getMemberVaultDocument(database, principal, input?.documentId);
  const result = await createVaultIpRecord(database, {
    requestId: requestId(input?.requestId),
    documentId: document.document_id,
    ipType: input?.ipType,
    evidenceRef: input?.evidenceRef,
    jurisdiction: input?.jurisdiction
  }, memberActor(principal));
  return {
    ...mapMemberVaultIp(result),
    idempotent: result.idempotent
  };
}

const CONTRACTOR_COUNSEL_PLACEHOLDER = 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.';
// Migrations 0131-0135 constrain this internal compatibility field to the
// historical sentinel. It is never projected; API responses derive the
// informational copy above so deployed databases remain write-compatible.
const CONTRACTOR_COUNSEL_STORAGE_SENTINEL = 'COUNSEL_COPY_PLACEHOLDER';
const CONTRACTOR_SELLER_TYPES = new Set(['MERCHANT', 'ARTIST']);

function requireCatholicAttestation(value) {
  if (value === true || value === 1 || value === '1') return 1;
  fail(400, 'Catholic marketplace attestation is required');
}

function sellerTypeValue(value) {
  const normalized = typeof value === 'string' ? value.trim().toUpperCase() : '';
  if (!CONTRACTOR_SELLER_TYPES.has(normalized)) fail(400, 'Seller type is invalid');
  return normalized;
}

function mapMemberContractorQualification(row) {
  return {
    application_id: row.id || row.application_id,
    display_name: row.display_name,
    seller_type: row.seller_type,
    status: row.status,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    catholic_attestation: true,
    kyc_live: false,
    payments_enabled: false,
    live: false,
    hebrew_invented: false,
    faith_inferred: false,
    counsel_copy: CONTRACTOR_COUNSEL_PLACEHOLDER,
    counsel_copy_status: 'INFORMATIONAL_ONLY',
    self: true
  };
}

export async function listMemberContractorQualifications(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:contractor:apply');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,display_name,seller_type,status
     FROM contractor_qualification_applications
     WHERE account_id=? AND storefront_key='CATHOLIC_CHRISTIAN' AND hebrew_invented=0
     ORDER BY created_at DESC,id ASC LIMIT 20`
  ).bind(principal.accountId).all();
  const items = (rows.results || []).map((row) => mapMemberContractorQualification(row));
  return {
    state: items.length ? 'ready' : 'empty',
    storefront_key: 'CATHOLIC_CHRISTIAN',
    kyc_live: false,
    payments_enabled: false,
    live: false,
    hebrew_invented: false,
    faith_inferred: false,
    counsel_copy: CONTRACTOR_COUNSEL_PLACEHOLDER,
    items
  };
}

export async function getMemberContractorQualification(database, principal, applicationId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:contractor:apply');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(applicationId, 'Application');
  const listed = await listMemberContractorQualifications(database, principal);
  const found = (listed.items || []).find((item) => item.application_id === wanted);
  if (!found) fail(404, 'Contractor application not found');
  return {
    state: 'ready',
    ...found
  };
}

export async function applyMemberContractorQualification(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:contractor:apply');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  const idValue = requestId(input?.requestId);
  const displayName = titleValue(input?.displayName || input?.display_name, 'Display name');
  const sellerType = sellerTypeValue(input?.sellerType || input?.seller_type);
  requireCatholicAttestation(input?.catholicAttestation ?? input?.catholic_attestation);
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.contractor-qualification.apply.v1',
    request_id: idValue,
    account_id: principal.accountId,
    display_name: displayName,
    seller_type: sellerType,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    catholic_attestation: 1,
    kyc_live: 0,
    payments_enabled: 0
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM contractor_qualification_commands WHERE request_id=?'
  ).bind(idValue).first();
  if (prior) {
    if (prior.request_hash !== requestHash) fail(409, 'Contractor application retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const applicationId = `ctr-app-${(await sha256Hex(`${idValue}\napply`)).slice(0, 32)}`;
  const commandId = `ctr-cmd-${(await sha256Hex(`${idValue}\ncommand`)).slice(0, 32)}`;
  const result = mapMemberContractorQualification({
    id: applicationId,
    display_name: displayName,
    seller_type: sellerType,
    status: 'APPLIED'
  });
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO contractor_qualification_applications(
          id,account_id,display_name,seller_type,storefront_key,status,catholic_attestation,
          kyc_live,payments_enabled,live,hebrew_invented,faith_inferred,counsel_placeholder,
          request_id,request_hash
        ) VALUES(?,?,?,?,'CATHOLIC_CHRISTIAN','APPLIED',1,0,0,0,0,0,'${CONTRACTOR_COUNSEL_STORAGE_SENTINEL}',?,?)`
      ).bind(
        applicationId,
        principal.accountId,
        displayName,
        sellerType,
        idValue,
        requestHash
      ),
      database.prepare(
        `INSERT INTO contractor_qualification_commands(
          id,application_id,account_id,request_id,request_hash,action,result_json
        ) VALUES(?,?,?,?,?,'APPLY',?)`
      ).bind(commandId, applicationId, principal.accountId, idValue, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (error?.status) throw error;
    if (String(error).includes('UNIQUE')) fail(409, 'Contractor application already exists');
    throw error;
  }
  return {...result, idempotent: false};
}

function slugValue(value) {
  if (typeof value !== 'string' || !HANDLE_PATTERN.test(value)) fail(400, 'Storefront slug is invalid');
  return value;
}

function mapMemberContractorStorefront(row) {
  return {
    storefront_id: row.id || row.storefront_id,
    application_id: row.application_id,
    display_name: row.display_name,
    slug: row.slug,
    status: row.status,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    published: false,
    kyc_live: false,
    payments_enabled: false,
    live: false,
    hebrew_invented: false,
    faith_inferred: false,
    counsel_copy: CONTRACTOR_COUNSEL_PLACEHOLDER,
    counsel_copy_status: 'INFORMATIONAL_ONLY',
    self: true
  };
}

export async function listMemberContractorStorefronts(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:contractor:apply');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,application_id,display_name,slug,status
     FROM contractor_qualification_storefronts
     WHERE account_id=? AND storefront_key='CATHOLIC_CHRISTIAN' AND hebrew_invented=0
     ORDER BY created_at DESC,id ASC LIMIT 20`
  ).bind(principal.accountId).all();
  const items = (rows.results || []).map((row) => mapMemberContractorStorefront(row));
  return {
    state: items.length ? 'ready' : 'empty',
    storefront_key: 'CATHOLIC_CHRISTIAN',
    kyc_live: false,
    payments_enabled: false,
    live: false,
    published: false,
    hebrew_invented: false,
    faith_inferred: false,
    counsel_copy: CONTRACTOR_COUNSEL_PLACEHOLDER,
    items
  };
}

export async function getMemberContractorStorefront(database, principal, storefrontId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:contractor:apply');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(storefrontId, 'Storefront');
  const listed = await listMemberContractorStorefronts(database, principal);
  const found = (listed.items || []).find((item) => item.storefront_id === wanted);
  if (!found) fail(404, 'Contractor storefront not found');
  return {
    state: 'ready',
    ...found
  };
}

export async function createMemberContractorStorefront(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:contractor:apply');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  const idValue = requestId(input?.requestId);
  const application = await getMemberContractorQualification(
    database,
    principal,
    input?.applicationId || input?.application_id
  );
  const displayName = titleValue(input?.displayName || input?.display_name, 'Display name');
  const slug = slugValue(input?.slug);
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.contractor-qualification.storefront.v1',
    request_id: idValue,
    account_id: principal.accountId,
    application_id: application.application_id,
    display_name: displayName,
    slug,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    kyc_live: 0,
    payments_enabled: 0
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM contractor_qualification_storefront_commands WHERE request_id=?'
  ).bind(idValue).first();
  if (prior) {
    if (prior.request_hash !== requestHash) fail(409, 'Contractor storefront retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const storefrontId = `ctr-sft-${(await sha256Hex(`${idValue}\nstorefront`)).slice(0, 32)}`;
  const commandId = `ctr-sfc-${(await sha256Hex(`${idValue}\ncommand`)).slice(0, 32)}`;
  const result = mapMemberContractorStorefront({
    id: storefrontId,
    application_id: application.application_id,
    display_name: displayName,
    slug,
    status: 'DRAFT'
  });
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO contractor_qualification_storefronts(
          id,application_id,account_id,display_name,slug,storefront_key,status,published,
          kyc_live,payments_enabled,live,hebrew_invented,faith_inferred,counsel_placeholder,
          request_id,request_hash
        ) VALUES(?,?,?,?,?,'CATHOLIC_CHRISTIAN','DRAFT',0,0,0,0,0,0,'${CONTRACTOR_COUNSEL_STORAGE_SENTINEL}',?,?)`
      ).bind(
        storefrontId,
        application.application_id,
        principal.accountId,
        displayName,
        slug,
        idValue,
        requestHash
      ),
      database.prepare(
        `INSERT INTO contractor_qualification_storefront_commands(
          id,storefront_id,account_id,request_id,request_hash,action,result_json
        ) VALUES(?,?,?,?,?,'CREATE_STOREFRONT',?)`
      ).bind(commandId, storefrontId, principal.accountId, idValue, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (error?.status) throw error;
    const message = String(error);
    if (message.includes('contractor_qualification_storefronts.slug')) fail(409, 'Storefront slug already exists');
    if (message.includes('UNIQUE')) fail(409, 'Contractor storefront already exists');
    throw error;
  }
  return {...result, idempotent: false};
}

function rejectPhotoOrPrice(input) {
  if (input == null || typeof input !== 'object') return;
  const keys = [
    'price', 'prices', 'amount', 'cents', 'currency', 'unit_price',
    'photo', 'photos', 'photograph', 'image', 'file', 'object_key', 'upload'
  ];
  for (const key of keys) {
    if (input[key] != null && input[key] !== '') fail(400, 'Photos and prices are not accepted');
  }
}

function mapMemberContractorListing(row) {
  return {
    listing_id: row.id || row.listing_id,
    storefront_id: row.storefront_id,
    title: row.title,
    body: row.body,
    status: row.status,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    published: false,
    photo_uploaded: false,
    price_set: false,
    file_uploaded: false,
    kyc_live: false,
    payments_enabled: false,
    live: false,
    hebrew_invented: false,
    faith_inferred: false,
    counsel_copy: CONTRACTOR_COUNSEL_PLACEHOLDER,
    counsel_copy_status: 'INFORMATIONAL_ONLY',
    self: true
  };
}

export async function listMemberContractorListings(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:contractor:apply');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,storefront_id,title,body,status
     FROM contractor_qualification_listings
     WHERE account_id=? AND storefront_key='CATHOLIC_CHRISTIAN' AND hebrew_invented=0
     ORDER BY created_at DESC,id ASC LIMIT 20`
  ).bind(principal.accountId).all();
  const items = (rows.results || []).map((row) => mapMemberContractorListing(row));
  return {
    state: items.length ? 'ready' : 'empty',
    storefront_key: 'CATHOLIC_CHRISTIAN',
    kyc_live: false,
    payments_enabled: false,
    live: false,
    published: false,
    photo_uploaded: false,
    price_set: false,
    hebrew_invented: false,
    faith_inferred: false,
    counsel_copy: CONTRACTOR_COUNSEL_PLACEHOLDER,
    items
  };
}

export async function getMemberContractorListing(database, principal, listingId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:contractor:apply');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(listingId, 'Listing');
  const listed = await listMemberContractorListings(database, principal);
  const found = (listed.items || []).find((item) => item.listing_id === wanted);
  if (!found) fail(404, 'Contractor listing not found');
  return {
    state: 'ready',
    ...found
  };
}

export async function createMemberContractorListing(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:contractor:apply');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  const idValue = requestId(input?.requestId);
  const storefront = await getMemberContractorStorefront(
    database,
    principal,
    input?.storefrontId || input?.storefront_id
  );
  const title = titleValue(input?.title);
  const body = bodyValue(input?.body || input?.description, 'Description');
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.contractor-qualification.listing.v1',
    request_id: idValue,
    account_id: principal.accountId,
    storefront_id: storefront.storefront_id,
    title,
    body,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    photo_uploaded: 0,
    price_set: 0,
    kyc_live: 0,
    payments_enabled: 0
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM contractor_qualification_listing_commands WHERE request_id=?'
  ).bind(idValue).first();
  if (prior) {
    if (prior.request_hash !== requestHash) fail(409, 'Contractor listing retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const listingId = `ctr-lst-${(await sha256Hex(`${idValue}\nlisting`)).slice(0, 32)}`;
  const commandId = `ctr-lsc-${(await sha256Hex(`${idValue}\ncommand`)).slice(0, 32)}`;
  const result = mapMemberContractorListing({
    id: listingId,
    storefront_id: storefront.storefront_id,
    title,
    body,
    status: 'DRAFT'
  });
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO contractor_qualification_listings(
          id,storefront_id,account_id,title,body,storefront_key,status,published,
          photo_uploaded,price_set,kyc_live,payments_enabled,live,hebrew_invented,faith_inferred,
          counsel_placeholder,request_id,request_hash
        ) VALUES(?,?,?,?,?,'CATHOLIC_CHRISTIAN','DRAFT',0,0,0,0,0,0,0,0,'${CONTRACTOR_COUNSEL_STORAGE_SENTINEL}',?,?)`
      ).bind(
        listingId,
        storefront.storefront_id,
        principal.accountId,
        title,
        body,
        idValue,
        requestHash
      ),
      database.prepare(
        `INSERT INTO contractor_qualification_listing_commands(
          id,listing_id,account_id,request_id,request_hash,action,result_json
        ) VALUES(?,?,?,?,?,'DESCRIBE_LISTING',?)`
      ).bind(commandId, listingId, principal.accountId, idValue, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (error?.status) throw error;
    if (String(error).includes('UNIQUE')) fail(409, 'Contractor listing already exists');
    throw error;
  }
  return {...result, idempotent: false};
}

function leadTimeDaysValue(value) {
  if (value == null || value === '') return null;
  const n = typeof value === 'number' ? value : Number(String(value).trim());
  if (!Number.isInteger(n) || n < 1 || n > 365) fail(400, 'Lead time is invalid');
  return n;
}

function mapMemberContractorCustomization(row) {
  return {
    customization_id: row.id || row.customization_id,
    listing_id: row.listing_id,
    summary: row.summary,
    lead_time_days: row.lead_time_days == null ? null : Number(row.lead_time_days),
    status: row.status,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    published: false,
    photo_uploaded: false,
    price_set: false,
    file_uploaded: false,
    kyc_live: false,
    payments_enabled: false,
    live: false,
    hebrew_invented: false,
    faith_inferred: false,
    counsel_copy: CONTRACTOR_COUNSEL_PLACEHOLDER,
    counsel_copy_status: 'INFORMATIONAL_ONLY',
    self: true
  };
}

export async function listMemberContractorCustomizations(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:contractor:apply');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,listing_id,summary,lead_time_days,status
     FROM contractor_qualification_customizations
     WHERE account_id=? AND storefront_key='CATHOLIC_CHRISTIAN' AND hebrew_invented=0
     ORDER BY created_at DESC,id ASC LIMIT 20`
  ).bind(principal.accountId).all();
  const items = (rows.results || []).map((row) => mapMemberContractorCustomization(row));
  return {
    state: items.length ? 'ready' : 'empty',
    storefront_key: 'CATHOLIC_CHRISTIAN',
    kyc_live: false,
    payments_enabled: false,
    live: false,
    published: false,
    photo_uploaded: false,
    price_set: false,
    hebrew_invented: false,
    faith_inferred: false,
    counsel_copy: CONTRACTOR_COUNSEL_PLACEHOLDER,
    items
  };
}

export async function getMemberContractorCustomization(database, principal, customizationId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:contractor:apply');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(customizationId, 'Customization');
  const listed = await listMemberContractorCustomizations(database, principal);
  const found = (listed.items || []).find((item) => item.customization_id === wanted);
  if (!found) fail(404, 'Contractor customization not found');
  return {
    state: 'ready',
    ...found
  };
}

export async function createMemberContractorCustomization(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:contractor:apply');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  const idValue = requestId(input?.requestId);
  const listing = await getMemberContractorListing(
    database,
    principal,
    input?.listingId || input?.listing_id
  );
  const summary = bodyValue(input?.summary || input?.body, 'Customization');
  const leadTimeDays = leadTimeDaysValue(input?.leadTimeDays ?? input?.lead_time_days);
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.contractor-qualification.customization.v1',
    request_id: idValue,
    account_id: principal.accountId,
    listing_id: listing.listing_id,
    summary,
    lead_time_days: leadTimeDays,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    photo_uploaded: 0,
    price_set: 0,
    kyc_live: 0,
    payments_enabled: 0
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM contractor_qualification_customization_commands WHERE request_id=?'
  ).bind(idValue).first();
  if (prior) {
    if (prior.request_hash !== requestHash) fail(409, 'Contractor customization retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const customizationId = `ctr-cst-${(await sha256Hex(`${idValue}\ncustom`)).slice(0, 32)}`;
  const commandId = `ctr-csc-${(await sha256Hex(`${idValue}\ncommand`)).slice(0, 32)}`;
  const result = mapMemberContractorCustomization({
    id: customizationId,
    listing_id: listing.listing_id,
    summary,
    lead_time_days: leadTimeDays,
    status: 'DRAFT'
  });
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO contractor_qualification_customizations(
          id,listing_id,account_id,summary,lead_time_days,storefront_key,status,published,
          photo_uploaded,price_set,kyc_live,payments_enabled,live,hebrew_invented,faith_inferred,
          counsel_placeholder,request_id,request_hash
        ) VALUES(?,?,?,?,?,'CATHOLIC_CHRISTIAN','DRAFT',0,0,0,0,0,0,0,0,'${CONTRACTOR_COUNSEL_STORAGE_SENTINEL}',?,?)`
      ).bind(
        customizationId,
        listing.listing_id,
        principal.accountId,
        summary,
        leadTimeDays,
        idValue,
        requestHash
      ),
      database.prepare(
        `INSERT INTO contractor_qualification_customization_commands(
          id,customization_id,account_id,request_id,request_hash,action,result_json
        ) VALUES(?,?,?,?,?,'OFFER_CUSTOMIZATION',?)`
      ).bind(commandId, customizationId, principal.accountId, idValue, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (error?.status) throw error;
    if (String(error).includes('UNIQUE')) fail(409, 'Contractor customization already exists');
    throw error;
  }
  return {...result, idempotent: false};
}

const AVAILABILITY_STATUSES = new Set(['AVAILABLE', 'UNAVAILABLE', 'MADE_TO_ORDER']);

function availabilityStatusValue(value) {
  if (typeof value !== 'string' || !AVAILABILITY_STATUSES.has(value)) fail(400, 'Availability is invalid');
  return value;
}

function optionalNoteValue(value) {
  if (value == null || value === '') return null;
  return bodyValue(value, 'Note');
}

function searchQueryValue(value) {
  if (typeof value !== 'string') fail(400, 'Search is invalid');
  let text;
  try { text = value.normalize('NFKC').trim(); }
  catch { fail(400, 'Search is invalid'); }
  if (!text || Array.from(text).length > 80 || TITLE_UNSAFE.test(text)) fail(400, 'Search is invalid');
  return text;
}

function likePattern(value) {
  return `%${value.replaceAll('\\', '\\\\').replaceAll('%', '\\%').replaceAll('_', '\\_')}%`;
}

function rejectStockOrQuantity(input) {
  if (input == null || typeof input !== 'object') return;
  for (const key of ['quantity', 'stock', 'inventory', 'on_hand', 'sku', 'units']) {
    if (input[key] != null && input[key] !== '') fail(400, 'Stock and quantities are not accepted');
  }
}

function mapMemberContractorAvailability(row) {
  return {
    availability_id: row.id || row.availability_id,
    listing_id: row.listing_id,
    availability_status: row.availability_status,
    note: row.note == null ? null : row.note,
    status: row.status,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    published: false,
    photo_uploaded: false,
    price_set: false,
    file_uploaded: false,
    kyc_live: false,
    payments_enabled: false,
    live: false,
    hebrew_invented: false,
    faith_inferred: false,
    counsel_copy: CONTRACTOR_COUNSEL_PLACEHOLDER,
    counsel_copy_status: 'INFORMATIONAL_ONLY',
    self: true
  };
}

function mapContractorCatalogItem(row) {
  return {
    listing_id: row.id || row.listing_id,
    title: row.title,
    body: row.body,
    status: row.status,
    availability_status: row.availability_status || null,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    published: false,
    photo_uploaded: false,
    price_set: false,
    file_uploaded: false,
    kyc_live: false,
    payments_enabled: false,
    live: false,
    hebrew_invented: false,
    faith_inferred: false,
    counsel_copy: CONTRACTOR_COUNSEL_PLACEHOLDER,
    counsel_copy_status: 'INFORMATIONAL_ONLY',
    buyer_protections: CONTRACTOR_COUNSEL_PLACEHOLDER,
    seller: {
      storefront_id: row.storefront_id,
      display_name: row.seller_display_name,
      seller_type: row.seller_type,
      slug: row.slug
    }
  };
}

function catalogFlags() {
  return {
    storefront_key: 'CATHOLIC_CHRISTIAN',
    published: false,
    photo_uploaded: false,
    price_set: false,
    kyc_live: false,
    payments_enabled: false,
    live: false,
    hebrew_invented: false,
    faith_inferred: false,
    counsel_copy: CONTRACTOR_COUNSEL_PLACEHOLDER,
    buyer_protections: CONTRACTOR_COUNSEL_PLACEHOLDER
  };
}

export async function listMemberContractorAvailability(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:contractor:apply');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,listing_id,availability_status,note,status
     FROM contractor_qualification_availability
     WHERE account_id=? AND storefront_key='CATHOLIC_CHRISTIAN' AND hebrew_invented=0
     ORDER BY created_at DESC,id ASC LIMIT 20`
  ).bind(principal.accountId).all();
  const items = (rows.results || []).map((row) => mapMemberContractorAvailability(row));
  return {
    state: items.length ? 'ready' : 'empty',
    ...catalogFlags(),
    items
  };
}

export async function getMemberContractorAvailability(database, principal, availabilityId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:contractor:apply');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(availabilityId, 'Availability');
  const listed = await listMemberContractorAvailability(database, principal);
  const found = (listed.items || []).find((item) => item.availability_id === wanted);
  if (!found) fail(404, 'Contractor availability not found');
  return {
    state: 'ready',
    ...found
  };
}

export async function createMemberContractorAvailability(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:contractor:apply');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectStockOrQuantity(input);
  const idValue = requestId(input?.requestId);
  const listing = await getMemberContractorListing(
    database,
    principal,
    input?.listingId || input?.listing_id
  );
  const availabilityStatus = availabilityStatusValue(
    input?.availabilityStatus || input?.availability_status
  );
  const note = optionalNoteValue(input?.note);
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.contractor-qualification.availability.v1',
    request_id: idValue,
    account_id: principal.accountId,
    listing_id: listing.listing_id,
    availability_status: availabilityStatus,
    note,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    photo_uploaded: 0,
    price_set: 0,
    kyc_live: 0,
    payments_enabled: 0
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM contractor_qualification_availability_commands WHERE request_id=?'
  ).bind(idValue).first();
  if (prior) {
    if (prior.request_hash !== requestHash) fail(409, 'Contractor availability retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const availabilityId = `ctr-avl-${(await sha256Hex(`${idValue}\navail`)).slice(0, 32)}`;
  const commandId = `ctr-avc-${(await sha256Hex(`${idValue}\ncommand`)).slice(0, 32)}`;
  const result = mapMemberContractorAvailability({
    id: availabilityId,
    listing_id: listing.listing_id,
    availability_status: availabilityStatus,
    note,
    status: 'DRAFT'
  });
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO contractor_qualification_availability(
          id,listing_id,account_id,availability_status,note,storefront_key,status,published,
          photo_uploaded,price_set,kyc_live,payments_enabled,live,hebrew_invented,faith_inferred,
          counsel_placeholder,request_id,request_hash
        ) VALUES(?,?,?,?,?,'CATHOLIC_CHRISTIAN','DRAFT',0,0,0,0,0,0,0,0,'${CONTRACTOR_COUNSEL_STORAGE_SENTINEL}',?,?)`
      ).bind(
        availabilityId,
        listing.listing_id,
        principal.accountId,
        availabilityStatus,
        note,
        idValue,
        requestHash
      ),
      database.prepare(
        `INSERT INTO contractor_qualification_availability_commands(
          id,availability_id,account_id,request_id,request_hash,action,result_json
        ) VALUES(?,?,?,?,?,'SET_AVAILABILITY',?)`
      ).bind(commandId, availabilityId, principal.accountId, idValue, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (error?.status) throw error;
    if (String(error).includes('UNIQUE')) fail(409, 'Contractor availability already exists');
    throw error;
  }
  return {...result, idempotent: false};
}

async function listContractorCatalogRows(database) {
  const rows = await database.prepare(
    `SELECT l.id,l.title,l.body,l.status,l.storefront_id,
            s.display_name AS seller_display_name,s.slug,a.seller_type,
            v.availability_status
     FROM contractor_qualification_listings l
     JOIN contractor_qualification_storefronts s ON s.id=l.storefront_id
     JOIN contractor_qualification_applications a ON a.id=s.application_id
     LEFT JOIN contractor_qualification_availability v ON v.listing_id=l.id
     WHERE l.storefront_key='CATHOLIC_CHRISTIAN' AND l.hebrew_invented=0
       AND s.hebrew_invented=0 AND a.hebrew_invented=0
     ORDER BY l.created_at DESC,l.id ASC LIMIT 50`
  ).all();
  return (rows.results || []).map((row) => mapContractorCatalogItem(row));
}

export async function listMemberContractorCatalog(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:marketplace:read');
  rejectHebrewStorefront(storefrontKey);
  const items = await listContractorCatalogRows(database);
  return {
    state: items.length ? 'ready' : 'empty',
    ...catalogFlags(),
    items
  };
}

function communityMerchandiseItem(item) {
  return {
    ...item,
    religious_community_attested: false,
    metadata_only: true,
    photo_uploaded: false,
    price_set: false,
    payments_enabled: false,
    kyc_live: false,
    hebrew_invented: false
  };
}

export async function listMemberContractorCommunityMerchandise(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:marketplace:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await listContractorCatalogRows(database))
    .filter((item) => item.seller?.seller_type === 'MERCHANT')
    .map(communityMerchandiseItem);
  return {
    state: items.length ? 'ready' : 'empty',
    religious_community_attested: false,
    metadata_only: true,
    ...catalogFlags(),
    items
  };
}

export async function getMemberContractorCommunityMerchandise(database, principal, listingId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:marketplace:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(listingId, 'Listing');
  const listed = await listMemberContractorCommunityMerchandise(database, principal);
  const found = (listed.items || []).find((item) => item.listing_id === wanted);
  if (!found) fail(404, 'Community merchandise description not found');
  return {state: 'ready', ...found};
}

export async function getMemberContractorCatalogItem(database, principal, listingId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:marketplace:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(listingId, 'Listing');
  const items = await listContractorCatalogRows(database);
  const found = items.find((item) => item.listing_id === wanted);
  if (!found) fail(404, 'Contractor catalog item not found');
  return {
    state: 'ready',
    ...found
  };
}

export async function searchMemberContractorArtists(database, principal, query, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:marketplace:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = searchQueryValue(query);
  const rows = await database.prepare(
    `SELECT s.id AS storefront_id,s.display_name,s.slug,a.seller_type
     FROM contractor_qualification_storefronts s
     JOIN contractor_qualification_applications a ON a.id=s.application_id
     WHERE a.seller_type='ARTIST' AND s.storefront_key='CATHOLIC_CHRISTIAN'
       AND s.hebrew_invented=0 AND a.hebrew_invented=0
       AND lower(s.display_name) LIKE lower(?) ESCAPE '\\'
     ORDER BY s.display_name ASC,s.id ASC LIMIT 20`
  ).bind(likePattern(wanted)).all();
  const items = (rows.results || []).map((row) => ({
    storefront_id: row.storefront_id,
    display_name: row.display_name,
    seller_type: row.seller_type,
    slug: row.slug,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    published: false,
    photo_uploaded: false,
    price_set: false,
    kyc_live: false,
    payments_enabled: false,
    live: false,
    hebrew_invented: false,
    faith_inferred: false,
    counsel_copy: CONTRACTOR_COUNSEL_PLACEHOLDER,
    buyer_protections: CONTRACTOR_COUNSEL_PLACEHOLDER
  }));
  return {
    state: items.length ? 'ready' : 'empty',
    query: wanted,
    ...catalogFlags(),
    items
  };
}

export async function getMemberContractorSeller(database, principal, storefrontId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:marketplace:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(storefrontId, 'Storefront');
  const row = await database.prepare(
    `SELECT s.id AS storefront_id,s.display_name,s.slug,a.seller_type
     FROM contractor_qualification_storefronts s
     JOIN contractor_qualification_applications a ON a.id=s.application_id
     WHERE s.id=? AND s.storefront_key='CATHOLIC_CHRISTIAN'
       AND s.hebrew_invented=0 AND a.hebrew_invented=0`
  ).bind(wanted).first();
  if (!row) fail(404, 'Contractor seller not found');
  return {
    state: 'ready',
    storefront_id: row.storefront_id,
    display_name: row.display_name,
    seller_type: row.seller_type,
    slug: row.slug,
    ...catalogFlags()
  };
}

export async function getMemberContractorProtections(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:marketplace:read');
  rejectHebrewStorefront(storefrontKey);
  return {
    state: 'ready',
    ...catalogFlags(),
    customer_service: CONTRACTOR_COUNSEL_PLACEHOLDER,
    counsel_copy_status: 'INFORMATIONAL_ONLY'
  };
}

function verifiedFlags() {
  return {
    storefront_key: 'CATHOLIC_CHRISTIAN',
    self: true,
    live: false,
    faith_inferred: false,
    hebrew_invented: false,
    faith_scope: 'CATHOLIC'
  };
}

function mapMemberVerifiedCheck(row) {
  return {
    check_id: row.check_id || row.id,
    announcement_id: row.announcement_id,
    submitted_code: row.submitted_code,
    result: row.result,
    evidence_summary: row.evidence_summary,
    ...verifiedFlags()
  };
}

function mapMemberVerifiedReview(row) {
  return {
    review_id: row.review_id || row.id,
    check_id: row.check_id,
    suspicion_class: row.suspicion_class,
    note: row.note,
    status: row.status,
    ...verifiedFlags()
  };
}

export async function listMemberVerifiedChecks(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:verified:check');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,announcement_id,submitted_code,result,evidence_summary
     FROM verification_checks
     WHERE checker_subject=?
     ORDER BY created_at DESC,id ASC LIMIT 20`
  ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberVerifiedCheck(row));
  return {
    state: items.length ? 'ready' : 'empty',
    ...verifiedFlags(),
    items
  };
}

export async function getMemberVerifiedCheck(database, principal, checkId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:verified:check');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(checkId, 'Check');
  const listed = await listMemberVerifiedChecks(database, principal);
  const found = (listed.items || []).find((item) => item.check_id === wanted);
  if (!found) fail(404, 'Verification check not found');
  return {
    state: 'ready',
    ...found
  };
}

export async function checkMemberVerifiedCommunication(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:verified:check');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  const result = await checkVerifiedCommunication(database, {
    requestId: input?.requestId,
    submittedCode: input?.submittedCode || input?.submitted_code
  }, memberActor(principal));
  return {
    ...mapMemberVerifiedCheck(result),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberVerifiedReviews(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:verified:review');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,check_id,suspicion_class,note,status
     FROM impersonation_reviews
     WHERE reviewer_subject=?
     ORDER BY created_at DESC,id ASC LIMIT 20`
  ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberVerifiedReview(row));
  return {
    state: items.length ? 'ready' : 'empty',
    ...verifiedFlags(),
    items
  };
}

export async function getMemberVerifiedReview(database, principal, reviewId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:verified:review');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(reviewId, 'Review');
  const listed = await listMemberVerifiedReviews(database, principal);
  const found = (listed.items || []).find((item) => item.review_id === wanted);
  if (!found) fail(404, 'Impersonation review not found');
  return {
    state: 'ready',
    ...found
  };
}

export async function openMemberVerifiedReview(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:verified:review');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  const check = await getMemberVerifiedCheck(
    database,
    principal,
    input?.checkId || input?.check_id
  );
  const result = await openImpersonationReview(database, {
    requestId: input?.requestId,
    checkId: check.check_id,
    suspicionClass: input?.suspicionClass || input?.suspicion_class,
    note: input?.note
  }, memberActor(principal));
  return {
    ...mapMemberVerifiedReview(result),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

function mapMemberVerifiedAnnouncement(row) {
  return {
    announcement_id: row.announcement_id || row.id,
    public_code: row.public_code,
    title: row.title,
    channel_label: row.channel_label,
    status: row.status,
    ...verifiedFlags()
  };
}

export async function listMemberVerifiedAnnouncements(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:verified:check');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,public_code,title,channel_label,status
     FROM verified_announcements
     WHERE status='ACTIVE' AND faith_scope='CATHOLIC'
     ORDER BY created_at DESC,id ASC LIMIT 20`
  ).all();
  const items = (rows.results || []).map((row) => mapMemberVerifiedAnnouncement(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_register: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...verifiedFlags(),
    items
  };
}

export async function getMemberVerifiedAnnouncement(database, principal, announcementId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:verified:check');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(announcementId, 'Announcement');
  const listed = await listMemberVerifiedAnnouncements(database, principal);
  const found = (listed.items || []).find((item) => item.announcement_id === wanted);
  if (!found) fail(404, 'Verified announcement not found');
  return {
    state: 'ready',
    ...found
  };
}

export async function registerMemberVerifiedAnnouncement(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:verified:register');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  let result;
  try {
    result = await registerVerifiedAnnouncement(database, {
      requestId: input?.requestId,
      publicCode: input?.publicCode || input?.public_code,
      title: input?.title,
      bodyText: input?.bodyText || input?.body_text,
      channelLabel: input?.channelLabel || input?.channel_label
    }, memberActor(principal));
  } catch (error) {
    if (error?.status) throw error;
    if (String(error).includes('UNIQUE')) fail(409, 'Verified announcement already exists');
    throw error;
  }
  return {
    ...mapMemberVerifiedAnnouncement(result),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

function accessibilityFlags() {
  return {
    storefront_key: 'CATHOLIC_CHRISTIAN',
    self: true,
    live: false,
    faith_inferred: false,
    hebrew_invented: false,
    faith_scope: 'CATHOLIC',
    file_uploaded: false,
    live_storage: false,
    availability_promised: false
  };
}

function mapMemberAccessibilityFact(row) {
  return {
    fact_id: row.fact_id || row.id,
    parish_public_id: row.parish_public_id,
    feature_category: row.feature_category,
    fact_summary: row.fact_summary,
    limitations_note: row.limitations_note,
    verified_on_date: row.verified_on_date,
    status: row.status,
    ...accessibilityFlags()
  };
}

function mapMemberAccessibleMedia(row) {
  return {
    media_id: row.media_id || row.id,
    media_public_id: row.media_public_id,
    title: row.title,
    language_tag: row.language_tag,
    caption_status: row.caption_status,
    transcript_status: row.transcript_status,
    media_ref: row.media_ref,
    status: row.status,
    ...accessibilityFlags()
  };
}

function mapMemberAccommodationRequest(row) {
  return {
    accommodation_id: row.accommodation_id || row.id,
    parish_public_id: row.parish_public_id,
    need_summary: row.need_summary,
    preferred_contact: row.preferred_contact,
    consent_version: row.consent_version,
    status: row.status,
    ...accessibilityFlags()
  };
}

export async function listMemberAccessibilityParishes(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:accessibility:read');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT DISTINCT parish_public_id
     FROM accessibility_facts
     WHERE status='PUBLISHED' AND faith_scope='CATHOLIC'
     ORDER BY parish_public_id ASC LIMIT 20`
  ).all();
  const items = (rows.results || []).map((row) => ({
    parish_public_id: row.parish_public_id,
    ...accessibilityFlags()
  }));
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...accessibilityFlags(),
    items
  };
}

export async function listMemberAccessibleMediaCatalog(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:accessibility:read');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,media_public_id,title,language_tag,caption_status,transcript_status,media_ref,status
     FROM accessible_media
     WHERE status='PUBLISHED' AND faith_scope='CATHOLIC'
     ORDER BY created_at DESC,id ASC LIMIT 20`
  ).all();
  const items = (rows.results || []).map((row) => mapMemberAccessibleMedia(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...accessibilityFlags(),
    items
  };
}

export async function listMemberAccessibilityFacts(database, principal, parishPublicId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:accessibility:read');
  rejectHebrewStorefront(storefrontKey);
  const parishId = idValue(parishPublicId, 'Parish');
  const listed = await listAccessibilityFactsForParish(database, parishId);
  const items = (listed.items || []).map((row) => mapMemberAccessibilityFact(row));
  return {
    state: items.length ? 'ready' : 'empty',
    parish_public_id: parishId,
    can_publish: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...accessibilityFlags(),
    items
  };
}

export async function getMemberAccessibilityFact(database, principal, factId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:accessibility:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(factId, 'Fact');
  const row = await database.prepare(
    `SELECT id,parish_public_id,feature_category,fact_summary,limitations_note,verified_on_date,status
     FROM accessibility_facts WHERE id=? AND status='PUBLISHED' AND faith_scope='CATHOLIC'`
  ).bind(wanted).first();
  if (!row) fail(404, 'Accessibility fact not found');
  return {
    state: 'ready',
    ...mapMemberAccessibilityFact(row)
  };
}

export async function publishMemberAccessibilityFact(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:accessibility:publish');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  let result;
  try {
    result = await publishAccessibilityFact(database, {
      requestId: input?.requestId,
      parishPublicId: input?.parishPublicId || input?.parish_public_id,
      featureCategory: input?.featureCategory || input?.feature_category,
      factSummary: input?.factSummary || input?.fact_summary,
      limitationsNote: input?.limitationsNote || input?.limitations_note,
      verifiedOnDate: input?.verifiedOnDate || input?.verified_on_date
    }, memberActor(principal));
  } catch (error) {
    if (error?.status) throw error;
    if (String(error).includes('UNIQUE')) fail(409, 'Parish accessibility fact already exists');
    throw error;
  }
  return {
    ...mapMemberAccessibilityFact(result),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function getMemberAccessibleMedia(database, principal, mediaPublicId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:accessibility:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(mediaPublicId, 'Media');
  const row = await getAccessibleMedia(database, wanted);
  return {
    state: 'ready',
    ...mapMemberAccessibleMedia(row)
  };
}

export async function publishMemberAccessibleMedia(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:accessibility:publish');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  let result;
  try {
    result = await publishAccessibleMedia(database, {
      requestId: input?.requestId,
      mediaPublicId: input?.mediaPublicId || input?.media_public_id,
      title: input?.title,
      languageTag: input?.languageTag || input?.language_tag,
      captionStatus: input?.captionStatus || input?.caption_status,
      transcriptStatus: input?.transcriptStatus || input?.transcript_status,
      mediaRef: input?.mediaRef || input?.media_ref
    }, memberActor(principal));
  } catch (error) {
    if (error?.status) throw error;
    if (String(error).includes('UNIQUE')) fail(409, 'Accessible media already exists');
    throw error;
  }
  return {
    ...mapMemberAccessibleMedia(result),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberAccommodationRequests(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:accessibility:request');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,parish_public_id,need_summary,preferred_contact,consent_version,status
     FROM accommodation_requests
     WHERE requester_subject=?
     ORDER BY created_at DESC,id ASC LIMIT 20`
  ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberAccommodationRequest(row));
  return {
    state: items.length ? 'ready' : 'empty',
    ...accessibilityFlags(),
    items
  };
}

export async function getMemberAccommodationRequest(database, principal, accommodationId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:accessibility:request');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(accommodationId, 'Accommodation');
  const listed = await listMemberAccommodationRequests(database, principal);
  const found = (listed.items || []).find((item) => item.accommodation_id === wanted);
  if (!found) fail(404, 'Accommodation request not found');
  return {
    state: 'ready',
    ...found
  };
}

export async function submitMemberAccommodationRequest(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:accessibility:request');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  const preferred = String(input?.preferredContact || input?.preferred_contact || 'IN_APP').trim().toUpperCase();
  if (preferred !== 'IN_APP') fail(400, 'Preferred contact must be IN_APP');
  const result = await submitAccommodationRequest(database, {
    requestId: input?.requestId,
    parishPublicId: input?.parishPublicId || input?.parish_public_id,
    needSummary: input?.needSummary || input?.need_summary,
    preferredContact: preferred,
    consentVersion: input?.consentVersion || input?.consent_version || 'sandbox-v1'
  }, memberActor(principal));
  return {
    ...mapMemberAccommodationRequest(result),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export function memberJourneyCards(principal) {
  const cards = [];
  const roles = principal?.roles || [];
  const owner = roles.includes('OWNER_SUPERADMIN');
  cards.push({href: '/app/privacy', title: 'Privacy and accessibility', permission: 'app:home:read'});
  if (owner) {
    cards.push({href: '/app/ops-health', title: 'Production health', permission: 'app:home:read'});
  }
  if (owner || roles.includes('BUYER')) {
    cards.push({href: '/app/cart', title: 'Catholic cart', permission: 'app:cart:read'});
    cards.push({href: '/app/orders', title: 'Catholic orders', permission: 'app:cart:read'});
  }
  cards.push({href: '/app/family', title: 'FamilyTies', permission: 'app:family:accept'});
  if (owner || roles.includes('MAKER')) {
    cards.push({href: '/app/artisans', title: 'Artisan workspace', permission: 'app:artisan:workspace'});
  }
  if (owner || roles.includes('BUYER') || roles.includes('MAKER')) {
    cards.push({href: '/app/contractors', title: 'Contractor qualification', permission: 'app:contractor:apply'});
  }
  if (owner || roles.includes('BUYER') || roles.includes('MAKER') || roles.includes('REVIEWER') || roles.includes('SUPPORT')) {
    cards.push({href: '/catholic/marketplace', title: 'Marketplace test mode', permission: 'app:marketplace:read'});
  }
  if (owner || roles.includes('CONTRIBUTOR') || roles.includes('SUPPORT')) {
    cards.push({href: '/app/vault', title: 'Project Vault', permission: 'app:vault:read'});
  }
  cards.push({href: '/app/verified', title: 'Verified communications', permission: 'app:verified:check'});
  cards.push({href: '/app/accessibility', title: 'Parish accessibility', permission: 'app:accessibility:read'});
  cards.push({href: '/app/safeguarding', title: 'Safeguarding portal', permission: 'app:safeguarding:read'});
  cards.push({href: '/app/sacramental-records', title: 'Sacramental records', permission: 'app:sacramental:read'});
  cards.push({href: '/app/catholic-charities', title: 'Catholic charities', permission: 'app:charity:read'});
  cards.push({href: '/app/cyber-coach', title: 'Cyber coach', permission: 'app:cyber:read'});
  cards.push({href: '/app/support-toolkit', title: 'Support toolkit', permission: 'app:toolkit:read'});
  cards.push({href: '/app/volunteer', title: 'Volunteer compliance', permission: 'app:volunteer:read'});
  cards.push({href: '/app/fact-checker', title: 'Catholic fact checker', permission: 'app:fact:read'});
  cards.push({href: '/app/ethics-research', title: 'Catholic ethics research', permission: 'app:ethics:read'});
  cards.push({href: '/app/sacramental-scheduling', title: 'Sacramental scheduling', permission: 'app:schedule:read'});
  cards.push({href: '/app/tribunal-tracker', title: 'Tribunal tracker', permission: 'app:tribunal:read'});
  cards.push({href: '/app/ecclesiastical-translation', title: 'Ecclesiastical translation', permission: 'app:translate:read'});
  cards.push({href: '/app/healthcare-ethics', title: 'Catholic healthcare ethics', permission: 'app:health:read'});
  cards.push({href: '/app/seeker-ocia', title: 'Catholic seeker and OCIA', permission: 'app:ocia:read'});
  cards.push({href: '/app/assistance-triage', title: 'Parish assistance triage', permission: 'app:triage:read'});
  cards.push({href: '/app/disability-accommodation', title: 'Disability accommodation', permission: 'app:accommodate:read'});
  cards.push({href: '/app/financial-integrity', title: 'Church financial integrity', permission: 'app:finance:read'});
  cards.push({href: '/app/ecumenical-research', title: 'Ecumenical research', permission: 'app:ecumenical:read'});
  cards.push({href: '/app/ai-literacy', title: 'Catholic AI literacy', permission: 'app:literacy:read'});
  cards.push({href: '/app/institute-knowledge', title: 'Religious institute knowledge', permission: 'app:institute:read'});
  cards.push({href: '/app/crisis-coordination', title: 'Church crisis coordination', permission: 'app:crisis:read'});
  cards.push({href: '/app/clergy-office', title: 'Clergy administrative assistant', permission: 'app:clergy:read'});
  cards.push({href: '/app/seminary-formation', title: 'Seminary formation companion', permission: 'app:seminary:read'});
  cards.push({href: '/app/archive-verification', title: 'Ecclesiastical archive verification', permission: 'app:archive:read'});
  cards.push({href: '/app/heritage-preservation', title: 'Catholic heritage preservation', permission: 'app:heritage:read'});
  cards.push({href: '/app/curial-drafting', title: 'Curial drafting workbench', permission: 'app:curia:read'});
  cards.push({href: '/app/archive-rights', title: 'Religious archive rights', permission: 'app:rights:read'});
  cards.push({href: '/app/appointment-dossiers', title: 'Ecclesiastical appointment dossiers', permission: 'app:appointments:read'});
  cards.push({href: '/app/synodal-consultation', title: 'Synodal consultation', permission: 'app:synod:read'});
  cards.push({href: '/app/canon-law', title: 'Canon law research', permission: 'app:canon:read'});
  cards.push({href: '/app/homily-research', title: 'Homily research', permission: 'app:homily:read'});
  cards.push({href: '/app/liturgical-rubrics', title: 'Liturgical rubrics', permission: 'app:liturgy:read'});
  cards.push({href: '/app/sacred-music', title: 'Sacred music', permission: 'app:music:read'});
  cards.push({href: '/app/formation-journal', title: 'Spiritual formation journal', permission: 'app:journal:read'});
  cards.push({href: '/app/evangelization', title: 'Catholic evangelization', permission: 'app:evangel:read'});
  cards.push({href: '/app/vocation-resources', title: 'Catholic vocation resources', permission: 'app:vocation:read'});
  cards.push({href: '/app/adoration-scheduler', title: 'Eucharistic adoration scheduler', permission: 'app:adoration:read'});
  cards.push({href: '/app/facilities-management', title: 'Church facilities management', permission: 'app:facilities:read'});
  cards.push({href: '/app/manuscript-transcription', title: 'Historical manuscript transcription', permission: 'app:manuscript:read'});
  cards.push({href: '/app/language-preservation', title: 'Catholic language preservation', permission: 'app:language:read'});
  return cards;
}

const SAFEGUARDING_EMERGENCY_PLACEHOLDER = 'If anyone is in immediate danger, contact local emergency services now. This service does not dispatch emergency responders.';
const SAFEGUARDING_LEGAL_PLACEHOLDER = 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.';

function safeguardingFlags() {
  return {
    storefront_key: 'CATHOLIC_CHRISTIAN',
    self: true,
    live: false,
    faith_inferred: false,
    hebrew_invented: false,
    faith_scope: 'CATHOLIC',
    file_uploaded: false,
    live_storage: false,
    emergency_response: false,
    ai_triage: false,
    emergency_notice: SAFEGUARDING_EMERGENCY_PLACEHOLDER,
    legal_copy: SAFEGUARDING_LEGAL_PLACEHOLDER,
    legal_copy_status: 'INFORMATIONAL_ONLY'
  };
}

function mapMemberSafeguardingReport(row, {includeSummary = false} = {}) {
  const mapped = {
    report_id: row.report_id || row.id,
    jurisdiction_code: row.jurisdiction_code,
    concern_category: row.concern_category,
    immediate_danger_indicated: Boolean(row.immediate_danger_indicated),
    status: row.status,
    ...safeguardingFlags()
  };
  if (includeSummary) mapped.concern_summary = row.concern_summary;
  return mapped;
}

function mapMemberSafeguardingResource(row) {
  return {
    resource_id: row.resource_id || row.id,
    public_slug: row.public_slug,
    title: row.title,
    audience: row.audience,
    jurisdiction_code: row.jurisdiction_code,
    summary: row.summary,
    resource_url: row.resource_url,
    status: row.status,
    ...safeguardingFlags()
  };
}

function mapMemberSafeguardingReferral(row) {
  return {
    referral_id: row.referral_id || row.id,
    report_id: row.report_id,
    partner_label: row.partner_label,
    status: row.status,
    ...safeguardingFlags()
  };
}

export async function listMemberSafeguardingReports(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:safeguarding:report');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,jurisdiction_code,concern_category,immediate_danger_indicated,status
     FROM safeguarding_reports
     WHERE reporter_subject=?
     ORDER BY created_at DESC,id ASC LIMIT 20`
  ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberSafeguardingReport(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    can_refer: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...safeguardingFlags(),
    items
  };
}

export async function getMemberSafeguardingReport(database, principal, reportId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:safeguarding:report');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(reportId, 'Report');
  const row = await database.prepare(
    `SELECT id,jurisdiction_code,concern_category,immediate_danger_indicated,concern_summary,status
     FROM safeguarding_reports WHERE id=? AND reporter_subject=?`
  ).bind(wanted, principal.subject).first();
  if (!row) fail(404, 'Safeguarding report not found');
  return {
    state: 'ready',
    ...mapMemberSafeguardingReport(row, {includeSummary: true})
  };
}

export async function submitMemberSafeguardingReport(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:safeguarding:report');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  if (input?.anonymous === true) fail(400, 'Anonymous intake stays off the member route');
  const safeContact = String(input?.safeContact || input?.safe_contact || 'IN_APP').trim().toUpperCase();
  if (safeContact !== 'IN_APP') fail(400, 'Safe contact must be IN_APP');
  const result = await submitSafeguardingReport(database, {
    requestId: input?.requestId,
    jurisdictionCode: input?.jurisdictionCode || input?.jurisdiction_code,
    concernCategory: input?.concernCategory || input?.concern_category,
    immediateDangerIndicated: input?.immediateDangerIndicated ?? input?.immediate_danger_indicated ?? false,
    anonymous: false,
    concernSummary: input?.concernSummary || input?.concern_summary,
    safeContact,
    consentVersion: input?.consentVersion || input?.consent_version || 'sandbox-v1'
  }, memberActor(principal));
  return {
    ...mapMemberSafeguardingReport(result, {includeSummary: true}),
    concern_summary: input?.concernSummary || input?.concern_summary,
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberSafeguardingResources(database, principal, jurisdictionCode, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:safeguarding:read');
  rejectHebrewStorefront(storefrontKey);
  const listed = await listSafeguardingResources(database, {
    jurisdictionCode: jurisdictionCode || undefined
  });
  const items = (listed.items || []).map((row) => mapMemberSafeguardingResource(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...safeguardingFlags(),
    items
  };
}

export async function getMemberSafeguardingResource(database, principal, resourceId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:safeguarding:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(resourceId, 'Resource');
  const listed = await listMemberSafeguardingResources(database, principal);
  const found = (listed.items || []).find((item) => item.resource_id === wanted);
  if (!found) fail(404, 'Safeguarding resource not found');
  return {
    state: 'ready',
    ...found
  };
}

export async function publishMemberSafeguardingResource(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:safeguarding:publish');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  let result;
  try {
    result = await publishSafeguardingResource(database, {
      requestId: input?.requestId,
      publicSlug: input?.publicSlug || input?.public_slug,
      title: input?.title,
      audience: input?.audience,
      jurisdictionCode: input?.jurisdictionCode || input?.jurisdiction_code,
      summary: input?.summary,
      resourceUrl: input?.resourceUrl || input?.resource_url
    }, memberActor(principal));
  } catch (error) {
    if (error?.status) throw error;
    if (String(error).includes('UNIQUE')) fail(409, 'Safeguarding resource already exists');
    throw error;
  }
  return {
    ...mapMemberSafeguardingResource(result),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberSafeguardingReferrals(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:safeguarding:report');
  rejectHebrewStorefront(storefrontKey);
  const owner = (principal.roles || []).includes('OWNER_SUPERADMIN');
  const rows = owner
    ? await database.prepare(
      `SELECT id,report_id,partner_label,status
       FROM safeguarding_referrals
       ORDER BY created_at DESC,id ASC LIMIT 20`
    ).all()
    : await database.prepare(
      `SELECT r.id,r.report_id,r.partner_label,r.status
       FROM safeguarding_referrals r
       JOIN safeguarding_reports p ON p.id=r.report_id
       WHERE p.reporter_subject=?
       ORDER BY r.created_at DESC,r.id ASC LIMIT 20`
    ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberSafeguardingReferral(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_refer: owner,
    ...safeguardingFlags(),
    items
  };
}

export async function getMemberSafeguardingReferral(database, principal, referralId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:safeguarding:report');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(referralId, 'Referral');
  const listed = await listMemberSafeguardingReferrals(database, principal);
  const found = (listed.items || []).find((item) => item.referral_id === wanted);
  if (!found) fail(404, 'Safeguarding referral not found');
  return {
    state: 'ready',
    ...found
  };
}

export async function recordMemberSafeguardingReferral(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:safeguarding:refer');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  const result = await recordSafeguardingReferral(database, {
    requestId: input?.requestId,
    reportId: input?.reportId || input?.report_id,
    partnerLabel: input?.partnerLabel || input?.partner_label,
    referralNote: input?.referralNote || input?.referral_note
  }, memberActor(principal));
  return {
    ...mapMemberSafeguardingReferral(result),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

const SACRAMENTAL_LEGAL_PLACEHOLDER = 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.';

function sacramentalFlags() {
  return {
    storefront_key: 'CATHOLIC_CHRISTIAN',
    self: true,
    live: false,
    faith_inferred: false,
    hebrew_invented: false,
    faith_scope: 'CATHOLIC',
    person_match_returned: false,
    register_contents_exposed: false,
    kyc_live: false,
    identity_verified: false,
    certificate_issued: false,
    live_delivery: false,
    dispatch_promised: false,
    file_uploaded: false,
    live_storage: false,
    legal_copy: SACRAMENTAL_LEGAL_PLACEHOLDER,
    legal_copy_status: 'INFORMATIONAL_ONLY'
  };
}

function mapMemberSacramentalCustodian(row) {
  return {
    custodian_id: row.custodian_id || row.id,
    public_slug: row.public_slug,
    display_name: row.display_name,
    diocese_label: row.diocese_label,
    region_code: row.region_code,
    register_coverage: row.register_coverage,
    contact_summary: row.contact_summary,
    status: row.status,
    ...sacramentalFlags()
  };
}

function mapMemberSacramentalRequest(row, {includeSubject = false} = {}) {
  const mapped = {
    record_request_id: row.record_request_id || row.id,
    custodian_id: row.custodian_id || null,
    certificate_type: row.certificate_type,
    event_year: row.event_year,
    purpose_summary: row.purpose_summary,
    authority_basis: row.authority_basis,
    consent_version: row.consent_version,
    status: row.status,
    ...sacramentalFlags()
  };
  if (includeSubject) {
    mapped.subject_given_name = row.subject_given_name;
    mapped.subject_family_name = row.subject_family_name;
  }
  return mapped;
}

export async function listMemberSacramentalCustodians(database, principal, regionCode, registerCoverage, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:sacramental:read');
  rejectHebrewStorefront(storefrontKey);
  const listed = await locateSacramentalCustodians(database, {
    regionCode: regionCode || undefined,
    registerCoverage: registerCoverage || undefined
  });
  const items = (listed.items || []).map((row) => mapMemberSacramentalCustodian(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...sacramentalFlags(),
    items
  };
}

export async function getMemberSacramentalCustodian(database, principal, custodianId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:sacramental:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(custodianId, 'Custodian');
  const listed = await listMemberSacramentalCustodians(database, principal);
  const found = (listed.items || []).find((item) => item.custodian_id === wanted);
  if (!found) fail(404, 'Sacramental custodian not found');
  return {
    state: 'ready',
    ...found
  };
}

export async function publishMemberSacramentalCustodian(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:sacramental:publish');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  let result;
  try {
    result = await publishSacramentalCustodian(database, {
      requestId: input?.requestId,
      publicSlug: input?.publicSlug || input?.public_slug,
      displayName: input?.displayName || input?.display_name,
      dioceseLabel: input?.dioceseLabel || input?.diocese_label,
      regionCode: input?.regionCode || input?.region_code,
      registerCoverage: input?.registerCoverage || input?.register_coverage,
      contactSummary: input?.contactSummary || input?.contact_summary
    }, memberActor(principal));
  } catch (error) {
    if (error?.status) throw error;
    if (String(error).includes('UNIQUE')) fail(409, 'Sacramental custodian already exists');
    throw error;
  }
  return {
    ...mapMemberSacramentalCustodian(result),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberSacramentalRecordRequests(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:sacramental:request');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,custodian_id,certificate_type,event_year,purpose_summary,authority_basis,consent_version,status
     FROM sacramental_record_requests
     WHERE requester_subject=?
     ORDER BY created_at DESC,id ASC LIMIT 20`
  ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberSacramentalRequest(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...sacramentalFlags(),
    items
  };
}

export async function getMemberSacramentalRecordRequest(database, principal, recordRequestId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:sacramental:request');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(recordRequestId, 'Record request');
  const row = await database.prepare(
    `SELECT id,custodian_id,certificate_type,subject_given_name,subject_family_name,event_year,
            purpose_summary,authority_basis,consent_version,status
     FROM sacramental_record_requests WHERE id=? AND requester_subject=?`
  ).bind(wanted, principal.subject).first();
  if (!row) fail(404, 'Sacramental record request not found');
  return {
    state: 'ready',
    ...mapMemberSacramentalRequest(row, {includeSubject: true})
  };
}

export async function submitMemberSacramentalRecordRequest(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:sacramental:request');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  const eventYear = input?.eventYear ?? input?.event_year;
  const result = await submitSacramentalRecordRequest(database, {
    requestId: input?.requestId,
    custodianId: input?.custodianId || input?.custodian_id,
    certificateType: input?.certificateType || input?.certificate_type,
    subjectGivenName: input?.subjectGivenName || input?.subject_given_name,
    subjectFamilyName: input?.subjectFamilyName || input?.subject_family_name,
    eventYear,
    purposeSummary: input?.purposeSummary || input?.purpose_summary,
    authorityBasis: input?.authorityBasis || input?.authority_basis,
    consentVersion: input?.consentVersion || input?.consent_version || 'sandbox-v1'
  }, memberActor(principal));
  return {
    ...mapMemberSacramentalRequest(result, {includeSubject: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

const CHARITY_LEGAL_PLACEHOLDER = 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.';

function charityFlags() {
  return {
    storefront_key: 'CATHOLIC_CHRISTIAN',
    self: true,
    live: false,
    faith_inferred: false,
    hebrew_invented: false,
    faith_scope: 'CATHOLIC',
    aid_promised: false,
    eligibility_guaranteed: false,
    kyc_live: false,
    payments_enabled: false,
    live_payment: false,
    donation_processed: false,
    dispatch_promised: false,
    file_uploaded: false,
    live_storage: false,
    legal_copy: CHARITY_LEGAL_PLACEHOLDER,
    legal_copy_status: 'INFORMATIONAL_ONLY'
  };
}

function mapMemberCharity(row) {
  return {
    charity_id: row.charity_id || row.id,
    public_slug: row.public_slug,
    display_name: row.display_name,
    mission_summary: row.mission_summary,
    focus_area: row.focus_area,
    region_code: row.region_code,
    status: row.status,
    ...charityFlags()
  };
}

function mapMemberCharityProgram(row) {
  return {
    program_id: row.program_id || row.id,
    charity_id: row.charity_id,
    public_slug: row.public_slug,
    title: row.title,
    program_kind: row.program_kind,
    summary: row.summary,
    status: row.status,
    ...charityFlags()
  };
}

function mapMemberCharityComparison(row) {
  const charities = Array.isArray(row.charities)
    ? row.charities.map((item) => mapMemberCharity(item))
    : [];
  return {
    comparison_id: row.comparison_id || row.id,
    charities,
    ...charityFlags()
  };
}

function mapMemberCharityInquiry(row) {
  return {
    inquiry_id: row.inquiry_id || row.id,
    charity_id: row.charity_id || null,
    program_id: row.program_id || null,
    need_summary: row.need_summary,
    preferred_contact: row.preferred_contact,
    status: row.status,
    ...charityFlags()
  };
}

export async function listMemberCatholicCharities(database, principal, focusArea, regionCode, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:charity:read');
  rejectHebrewStorefront(storefrontKey);
  const listed = await listCatholicCharities(database, {
    focusArea: focusArea || undefined,
    regionCode: regionCode || undefined
  });
  const items = (listed.items || []).map((row) => mapMemberCharity(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...charityFlags(),
    items
  };
}

export async function getMemberCatholicCharity(database, principal, charityId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:charity:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(charityId, 'Charity');
  const listed = await listMemberCatholicCharities(database, principal);
  const found = (listed.items || []).find((item) => item.charity_id === wanted);
  if (!found) fail(404, 'Catholic charity not found');
  return {
    state: 'ready',
    ...found
  };
}

export async function publishMemberCatholicCharity(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:charity:publish');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  let result;
  try {
    result = await publishCatholicCharity(database, {
      requestId: input?.requestId,
      publicSlug: input?.publicSlug || input?.public_slug,
      displayName: input?.displayName || input?.display_name,
      missionSummary: input?.missionSummary || input?.mission_summary,
      focusArea: input?.focusArea || input?.focus_area,
      regionCode: input?.regionCode || input?.region_code
    }, memberActor(principal));
  } catch (error) {
    if (error?.status) throw error;
    if (String(error).includes('UNIQUE')) fail(409, 'Catholic charity already exists');
    throw error;
  }
  return {
    ...mapMemberCharity(result),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberCharityPrograms(database, principal, programKind, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:charity:read');
  rejectHebrewStorefront(storefrontKey);
  const listed = await listCharityPrograms(database, {
    programKind: programKind || undefined
  });
  const items = (listed.items || []).map((row) => mapMemberCharityProgram(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...charityFlags(),
    items
  };
}

export async function getMemberCharityProgram(database, principal, programId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:charity:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(programId, 'Program');
  const listed = await listMemberCharityPrograms(database, principal);
  const found = (listed.items || []).find((item) => item.program_id === wanted);
  if (!found) fail(404, 'Charity program not found');
  return {
    state: 'ready',
    ...found
  };
}

export async function publishMemberCharityProgram(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:charity:publish');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  let result;
  try {
    result = await publishCharityProgram(database, {
      requestId: input?.requestId,
      charityId: input?.charityId || input?.charity_id,
      publicSlug: input?.publicSlug || input?.public_slug,
      title: input?.title,
      programKind: input?.programKind || input?.program_kind,
      summary: input?.summary
    }, memberActor(principal));
  } catch (error) {
    if (error?.status) throw error;
    if (String(error).includes('UNIQUE')) fail(409, 'Charity program already exists');
    throw error;
  }
  return {
    ...mapMemberCharityProgram(result),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberCharityComparisons(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:charity:read');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,snapshot_json
     FROM charity_comparison_snapshots
     WHERE requester_subject=?
     ORDER BY created_at DESC,id ASC LIMIT 20`
  ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => {
    let charities = [];
    try { charities = JSON.parse(row.snapshot_json); } catch { charities = []; }
    return mapMemberCharityComparison({id: row.id, charities});
  });
  return {
    state: items.length ? 'ready' : 'empty',
    ...charityFlags(),
    items
  };
}

export async function getMemberCharityComparison(database, principal, comparisonId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:charity:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(comparisonId, 'Comparison');
  const listed = await listMemberCharityComparisons(database, principal);
  const found = (listed.items || []).find((item) => item.comparison_id === wanted);
  if (!found) fail(404, 'Charity comparison not found');
  return {
    state: 'ready',
    ...found
  };
}

export async function compareMemberCatholicCharities(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:charity:read');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  const result = await compareCatholicCharities(database, {
    requestId: input?.requestId,
    charityIds: input?.charityIds || input?.charity_ids
  }, memberActor(principal));
  return {
    ...mapMemberCharityComparison(result),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberCharityInquiries(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:charity:inquire');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,charity_id,program_id,need_summary,preferred_contact,status
     FROM charity_assistance_inquiries
     WHERE requester_subject=?
     ORDER BY created_at DESC,id ASC LIMIT 20`
  ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberCharityInquiry(row));
  return {
    state: items.length ? 'ready' : 'empty',
    ...charityFlags(),
    items
  };
}

export async function getMemberCharityInquiry(database, principal, inquiryId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:charity:inquire');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(inquiryId, 'Inquiry');
  const listed = await listMemberCharityInquiries(database, principal);
  const found = (listed.items || []).find((item) => item.inquiry_id === wanted);
  if (!found) fail(404, 'Charity inquiry not found');
  return {
    state: 'ready',
    ...found
  };
}

export async function submitMemberCharityInquiry(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:charity:inquire');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  const preferred = String(input?.preferredContact || input?.preferred_contact || 'IN_APP').trim().toUpperCase();
  if (preferred !== 'IN_APP') fail(400, 'Preferred contact must be IN_APP');
  const result = await submitCharityAssistanceInquiry(database, {
    requestId: input?.requestId,
    charityId: input?.charityId || input?.charity_id,
    programId: input?.programId || input?.program_id,
    needSummary: input?.needSummary || input?.need_summary,
    preferredContact: preferred
  }, memberActor(principal));
  return {
    ...mapMemberCharityInquiry(result),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

const CYBER_LEGAL_PLACEHOLDER = 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.';
const CYBER_TOPICS = new Set(['PHISHING', 'PASSWORDS', 'DEVICES', 'PRIVACY', 'REPORTING', 'OTHER']);
const CYBER_RISKS = new Set(['LOW', 'MEDIUM', 'HIGH', 'UNKNOWN']);

function cyberFlags() {
  return {
    storefront_key: 'CATHOLIC_CHRISTIAN',
    self: true,
    live: false,
    faith_inferred: false,
    hebrew_invented: false,
    faith_scope: 'CATHOLIC',
    safety_guaranteed: false,
    automated_account_action: false,
    exploit_payload: false,
    live_email: false,
    live_payment: false,
    kyc_live: false,
    file_uploaded: false,
    live_storage: false,
    dispatch_promised: false,
    legal_copy: CYBER_LEGAL_PLACEHOLDER,
    legal_copy_status: 'INFORMATIONAL_ONLY'
  };
}

function mapMemberCyberModule(row) {
  return {
    module_id: row.module_id || row.id,
    public_slug: row.public_slug,
    title: row.title,
    summary: row.summary,
    topic: row.topic,
    status: row.status,
    ...cyberFlags()
  };
}

function mapMemberCyberGuidance(row) {
  return {
    guidance_id: row.guidance_id || row.id,
    public_slug: row.public_slug,
    title: row.title,
    risk_level: row.risk_level,
    guidance_body: row.guidance_body,
    status: row.status,
    ...cyberFlags()
  };
}

function mapMemberCyberCheck(row, {includeExcerpt = false} = {}) {
  const mapped = {
    check_id: row.check_id || row.id,
    channel: row.channel,
    assessed_risk: row.assessed_risk,
    guidance_id: row.guidance_id || null,
    guidance_title: row.guidance_title || null,
    guidance_body: row.guidance_body || null,
    status: row.status,
    ...cyberFlags()
  };
  if (includeExcerpt) mapped.redacted_excerpt = row.redacted_excerpt;
  return mapped;
}

export async function listMemberCyberModules(database, principal, topic, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cyber:read');
  rejectHebrewStorefront(storefrontKey);
  if (topic) {
    if (!CYBER_TOPICS.has(topic)) fail(400, 'Topic is invalid');
  }
  const listed = await listCyberLearningModules(database);
  const items = (listed.items || [])
    .map((row) => mapMemberCyberModule(row))
    .filter((item) => !topic || item.topic === topic);
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...cyberFlags(),
    items
  };
}

export async function getMemberCyberModule(database, principal, moduleId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cyber:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(moduleId, 'Module');
  const listed = await listMemberCyberModules(database, principal);
  const found = (listed.items || []).find((item) => item.module_id === wanted);
  if (!found) fail(404, 'Cyber learning module not found');
  return {
    state: 'ready',
    ...found
  };
}

export async function publishMemberCyberModule(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cyber:publish');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  let result;
  try {
    result = await publishCyberLearningModule(database, {
      requestId: input?.requestId,
      publicSlug: input?.publicSlug || input?.public_slug,
      title: input?.title,
      summary: input?.summary,
      topic: input?.topic
    }, memberActor(principal));
  } catch (error) {
    if (error?.status) throw error;
    if (String(error).includes('UNIQUE')) fail(409, 'Cyber learning module already exists');
    throw error;
  }
  return {
    ...mapMemberCyberModule(result),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberCyberGuidance(database, principal, riskLevel, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cyber:read');
  rejectHebrewStorefront(storefrontKey);
  if (riskLevel) {
    if (!CYBER_RISKS.has(riskLevel)) fail(400, 'Risk level is invalid');
  }
  let sql = `SELECT id,public_slug,title,risk_level,guidance_body,status
             FROM cyber_guidance_versions WHERE status='PUBLISHED'`;
  const binds = [];
  if (riskLevel) {
    sql += ' AND risk_level=?';
    binds.push(riskLevel);
  }
  sql += ' ORDER BY risk_level,title,id';
  const statement = database.prepare(sql);
  const rows = binds.length ? await statement.bind(...binds).all() : await statement.all();
  const items = (rows.results || []).map((row) => mapMemberCyberGuidance(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...cyberFlags(),
    items
  };
}

export async function getMemberCyberGuidance(database, principal, guidanceId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cyber:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(guidanceId, 'Guidance');
  const listed = await listMemberCyberGuidance(database, principal);
  const found = (listed.items || []).find((item) => item.guidance_id === wanted);
  if (!found) fail(404, 'Cyber guidance not found');
  return {
    state: 'ready',
    ...found
  };
}

export async function publishMemberCyberGuidance(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cyber:publish');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  let result;
  try {
    result = await publishCyberGuidance(database, {
      requestId: input?.requestId,
      publicSlug: input?.publicSlug || input?.public_slug,
      title: input?.title,
      riskLevel: input?.riskLevel || input?.risk_level,
      guidanceBody: input?.guidanceBody || input?.guidance_body
    }, memberActor(principal));
  } catch (error) {
    if (error?.status) throw error;
    if (String(error).includes('UNIQUE')) fail(409, 'Cyber guidance already exists');
    throw error;
  }
  return {
    ...mapMemberCyberGuidance(result),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberCyberChecks(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cyber:check');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,channel,assessed_risk,guidance_id,status
     FROM cyber_check_submissions
     WHERE requester_subject=?
     ORDER BY created_at DESC,id ASC LIMIT 20`
  ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberCyberCheck(row));
  return {
    state: items.length ? 'ready' : 'empty',
    ...cyberFlags(),
    items
  };
}

export async function getMemberCyberCheck(database, principal, checkId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cyber:check');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(checkId, 'Check');
  const row = await getCyberCheck(database, wanted, memberActor(principal));
  const excerpt = await database.prepare(
    'SELECT redacted_excerpt FROM cyber_check_submissions WHERE id=?'
  ).bind(wanted).first();
  return {
    state: 'ready',
    ...mapMemberCyberCheck({...row, redacted_excerpt: excerpt?.redacted_excerpt}, {includeExcerpt: true})
  };
}

export async function submitMemberCyberCheck(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:cyber:check');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  const result = await submitCyberCheck(database, {
    requestId: input?.requestId,
    channel: input?.channel,
    redactedExcerpt: input?.redactedExcerpt || input?.redacted_excerpt
  }, memberActor(principal));
  return {
    ...mapMemberCyberCheck(result),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

const TOOLKIT_LEGAL_PLACEHOLDER = 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.';
const TOOLKIT_RESOURCE_KINDS = new Set(['PRAYER', 'SCRIPTURE', 'SAFETY', 'CONTACT', 'OTHER']);

function toolkitFlags() {
  return {
    storefront_key: 'CATHOLIC_CHRISTIAN',
    self: true,
    live: false,
    faith_inferred: false,
    hebrew_invented: false,
    faith_scope: 'CATHOLIC',
    safety_guaranteed: false,
    anonymity_promised: false,
    dispatch_promised: false,
    law_evasion: false,
    live_email: false,
    live_payment: false,
    kyc_live: false,
    file_uploaded: false,
    live_storage: false,
    legal_copy: TOOLKIT_LEGAL_PLACEHOLDER,
    legal_copy_status: 'INFORMATIONAL_ONLY'
  };
}

function mapMemberToolkitResource(row) {
  return {
    resource_id: row.resource_id || row.id,
    public_slug: row.public_slug,
    title: row.title,
    summary: row.summary,
    resource_kind: row.resource_kind,
    discreet_mode: Boolean(row.discreet_mode),
    status: row.status,
    ...toolkitFlags()
  };
}

function mapMemberToolkitGuide(row) {
  return {
    guide_id: row.guide_id || row.id,
    public_slug: row.public_slug,
    title: row.title,
    summary: row.summary,
    guide_body: row.guide_body,
    status: row.status,
    ...toolkitFlags()
  };
}

function mapMemberToolkitRequest(row, {includeNeed = false} = {}) {
  const mapped = {
    support_request_id: row.support_request_id || row.id,
    region_code: row.region_code,
    preferred_contact: row.preferred_contact || 'IN_APP',
    status: row.status,
    ...toolkitFlags()
  };
  if (includeNeed) mapped.need_summary = row.need_summary;
  return mapped;
}

export async function listMemberToolkitResources(database, principal, resourceKind, discreetOnly, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:toolkit:read');
  rejectHebrewStorefront(storefrontKey);
  if (resourceKind && !TOOLKIT_RESOURCE_KINDS.has(resourceKind)) fail(400, 'Resource kind is invalid');
  const listed = await listPctResources(database, {discreetOnly: Boolean(discreetOnly)});
  const items = (listed.items || [])
    .map((row) => mapMemberToolkitResource(row))
    .filter((item) => !resourceKind || item.resource_kind === resourceKind);
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...toolkitFlags(),
    items
  };
}

export async function getMemberToolkitResource(database, principal, resourceId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:toolkit:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(resourceId, 'Resource');
  const listed = await listMemberToolkitResources(database, principal);
  const found = (listed.items || []).find((item) => item.resource_id === wanted);
  if (!found) fail(404, 'Support toolkit resource not found');
  return {
    state: 'ready',
    ...found
  };
}

export async function publishMemberToolkitResource(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:toolkit:publish');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  const discreet = input?.discreetMode ?? input?.discreet_mode;
  let result;
  try {
    result = await publishPctResource(database, {
      requestId: input?.requestId,
      publicSlug: input?.publicSlug || input?.public_slug,
      title: input?.title,
      summary: input?.summary,
      resourceKind: input?.resourceKind || input?.resource_kind,
      discreetMode: discreet === true || discreet === 1 || discreet === '1'
    }, memberActor(principal));
  } catch (error) {
    if (error?.status) throw error;
    if (String(error).includes('UNIQUE')) fail(409, 'Support toolkit resource already exists');
    throw error;
  }
  return {
    ...mapMemberToolkitResource(result),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberToolkitGuides(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:toolkit:read');
  rejectHebrewStorefront(storefrontKey);
  const listed = await listPctCommunicationGuides(database);
  const items = (listed.items || []).map((row) => mapMemberToolkitGuide(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...toolkitFlags(),
    items
  };
}

export async function getMemberToolkitGuide(database, principal, guideId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:toolkit:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(guideId, 'Guide');
  const listed = await listMemberToolkitGuides(database, principal);
  const found = (listed.items || []).find((item) => item.guide_id === wanted);
  if (!found) fail(404, 'Communication guide not found');
  return {
    state: 'ready',
    ...found
  };
}

export async function publishMemberToolkitGuide(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:toolkit:publish');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  let result;
  try {
    result = await publishPctCommunicationGuide(database, {
      requestId: input?.requestId,
      publicSlug: input?.publicSlug || input?.public_slug,
      title: input?.title,
      summary: input?.summary,
      guideBody: input?.guideBody || input?.guide_body
    }, memberActor(principal));
  } catch (error) {
    if (error?.status) throw error;
    if (String(error).includes('UNIQUE')) fail(409, 'Communication guide already exists');
    throw error;
  }
  return {
    ...mapMemberToolkitGuide(result),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberToolkitRequests(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:toolkit:request');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,region_code,preferred_contact,status
     FROM pct_support_requests
     WHERE requester_subject=?
     ORDER BY created_at DESC,id ASC LIMIT 20`
  ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberToolkitRequest(row));
  return {
    state: items.length ? 'ready' : 'empty',
    ...toolkitFlags(),
    items
  };
}

export async function getMemberToolkitRequest(database, principal, supportRequestId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:toolkit:request');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(supportRequestId, 'Support request');
  const row = await database.prepare(
    `SELECT id,region_code,need_summary,preferred_contact,status
     FROM pct_support_requests
     WHERE id=? AND requester_subject=?`
  ).bind(wanted, principal.subject).first();
  if (!row) fail(404, 'Support request not found');
  return {
    state: 'ready',
    ...mapMemberToolkitRequest(row, {includeNeed: true})
  };
}

export async function submitMemberToolkitRequest(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:toolkit:request');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  if (input?.anonymous === true || input?.anonymous === 1 || input?.anonymous === '1') {
    fail(400, 'Anonymous support requests are refused');
  }
  const preferred = String(input?.preferredContact || input?.preferred_contact || 'IN_APP').trim().toUpperCase();
  if (preferred !== 'IN_APP') fail(400, 'Preferred contact must be IN_APP');
  const result = await submitPctSupportRequest(database, {
    requestId: input?.requestId,
    anonymous: false,
    regionCode: input?.regionCode || input?.region_code,
    needSummary: input?.needSummary || input?.need_summary,
    preferredContact: preferred
  }, memberActor(principal));
  return {
    ...mapMemberToolkitRequest({...result, preferred_contact: preferred, need_summary: input?.needSummary || input?.need_summary}, {includeNeed: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

const VOLUNTEER_LEGAL_PLACEHOLDER = 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.';

function volunteerFlags() {
  return {
    storefront_key: 'CATHOLIC_CHRISTIAN',
    self: true,
    live: false,
    faith_inferred: false,
    hebrew_invented: false,
    faith_scope: 'CATHOLIC',
    live_email: false,
    email_sent: false,
    live_payment: false,
    kyc_live: false,
    file_uploaded: false,
    live_storage: false,
    safeguarding_guaranteed: false,
    employment_decision: false,
    background_check_adjudicated: false,
    legal_copy: VOLUNTEER_LEGAL_PLACEHOLDER,
    legal_copy_status: 'INFORMATIONAL_ONLY'
  };
}

function mapMemberVolunteerApplication(row, {includeRole = false} = {}) {
  const mapped = {
    application_id: row.application_id || row.id,
    parish_label: row.parish_label,
    status: row.status,
    ...volunteerFlags()
  };
  if (includeRole) mapped.role_interest = row.role_interest;
  return mapped;
}

function mapMemberVolunteerModule(row) {
  return {
    training_module_id: row.training_module_id || row.id,
    public_slug: row.public_slug,
    title: row.title,
    required: Boolean(row.required),
    renew_every_days: row.renew_every_days,
    status: row.status,
    ...volunteerFlags()
  };
}

function mapMemberVolunteerCompletion(row) {
  return {
    completion_id: row.completion_id || row.id,
    training_module_id: row.training_module_id,
    completed_at: row.completed_at,
    expires_at: row.expires_at,
    status: row.status,
    ...volunteerFlags()
  };
}

function mapMemberVolunteerNotification(row) {
  return {
    notification_id: row.notification_id || row.id,
    training_module_id: row.training_module_id,
    channel: row.channel || 'IN_APP',
    status: row.status,
    ...volunteerFlags()
  };
}

export async function listMemberVolunteerApplications(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:volunteer:apply');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,parish_label,status
     FROM volunteer_applications
     WHERE applicant_subject=?
     ORDER BY created_at DESC,id ASC LIMIT 20`
  ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberVolunteerApplication(row));
  return {
    state: items.length ? 'ready' : 'empty',
    ...volunteerFlags(),
    items
  };
}

export async function getMemberVolunteerApplication(database, principal, applicationId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:volunteer:apply');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(applicationId, 'Application');
  const row = await database.prepare(
    `SELECT id,parish_label,role_interest,status
     FROM volunteer_applications
     WHERE id=? AND applicant_subject=?`
  ).bind(wanted, principal.subject).first();
  if (!row) fail(404, 'Volunteer application not found');
  return {
    state: 'ready',
    ...mapMemberVolunteerApplication(row, {includeRole: true})
  };
}

export async function registerMemberVolunteer(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:volunteer:apply');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  const result = await registerVolunteer(database, {
    requestId: input?.requestId,
    parishLabel: input?.parishLabel || input?.parish_label,
    roleInterest: input?.roleInterest || input?.role_interest
  }, memberActor(principal));
  return {
    ...mapMemberVolunteerApplication(result, {includeRole: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberVolunteerTraining(database, principal, requiredOnly, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:volunteer:read');
  rejectHebrewStorefront(storefrontKey);
  const sql = requiredOnly
    ? `SELECT id AS training_module_id,public_slug,title,required,renew_every_days,status
       FROM volunteer_training_modules
       WHERE status='PUBLISHED' AND required=1
       ORDER BY title,id`
    : `SELECT id AS training_module_id,public_slug,title,required,renew_every_days,status
       FROM volunteer_training_modules
       WHERE status='PUBLISHED'
       ORDER BY required DESC,title,id`;
  const rows = await database.prepare(sql).all();
  const items = (rows.results || []).map((row) => mapMemberVolunteerModule(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...volunteerFlags(),
    items
  };
}

export async function getMemberVolunteerTraining(database, principal, trainingModuleId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:volunteer:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(trainingModuleId, 'Training module');
  const listed = await listMemberVolunteerTraining(database, principal);
  const found = (listed.items || []).find((item) => item.training_module_id === wanted);
  if (!found) fail(404, 'Volunteer training module not found');
  return {
    state: 'ready',
    ...found
  };
}

export async function publishMemberVolunteerTraining(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:volunteer:publish');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  const required = input?.required;
  const days = Number(input?.renewEveryDays ?? input?.renew_every_days);
  let result;
  try {
    result = await publishVolunteerTraining(database, {
      requestId: input?.requestId,
      publicSlug: input?.publicSlug || input?.public_slug,
      title: input?.title,
      required: required === true || required === 1 || required === '1',
      renewEveryDays: Number.isSafeInteger(days) ? days : days
    }, memberActor(principal));
  } catch (error) {
    if (error?.status) throw error;
    if (String(error).includes('UNIQUE')) fail(409, 'Volunteer training module already exists');
    throw error;
  }
  return {
    ...mapMemberVolunteerModule(result),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberVolunteerCompletions(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:volunteer:apply');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,training_module_id,completed_at,expires_at,status
     FROM volunteer_training_completions
     WHERE applicant_subject=?
     ORDER BY created_at DESC,id ASC LIMIT 20`
  ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberVolunteerCompletion(row));
  return {
    state: items.length ? 'ready' : 'empty',
    ...volunteerFlags(),
    items
  };
}

export async function getMemberVolunteerCompletion(database, principal, completionId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:volunteer:apply');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(completionId, 'Completion');
  const row = await database.prepare(
    `SELECT id,training_module_id,completed_at,expires_at,status
     FROM volunteer_training_completions
     WHERE id=? AND applicant_subject=?`
  ).bind(wanted, principal.subject).first();
  if (!row) fail(404, 'Volunteer training completion not found');
  return {
    state: 'ready',
    ...mapMemberVolunteerCompletion(row)
  };
}

export async function completeMemberVolunteerTraining(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:volunteer:apply');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  const result = await completeVolunteerTraining(database, {
    requestId: input?.requestId,
    trainingModuleId: input?.trainingModuleId || input?.training_module_id
  }, memberActor(principal));
  return {
    ...mapMemberVolunteerCompletion(result),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberVolunteerNotifications(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:volunteer:apply');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,training_module_id,channel,status
     FROM volunteer_renewal_notifications
     WHERE applicant_subject=?
     ORDER BY created_at DESC,id ASC LIMIT 20`
  ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberVolunteerNotification(row));
  return {
    state: items.length ? 'ready' : 'empty',
    ...volunteerFlags(),
    items
  };
}

export async function getMemberVolunteerNotification(database, principal, notificationId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:volunteer:apply');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(notificationId, 'Notification');
  const row = await database.prepare(
    `SELECT id,training_module_id,channel,status
     FROM volunteer_renewal_notifications
     WHERE id=? AND applicant_subject=?`
  ).bind(wanted, principal.subject).first();
  if (!row) fail(404, 'Volunteer renewal notification not found');
  return {
    state: 'ready',
    ...mapMemberVolunteerNotification(row)
  };
}

export async function queueMemberVolunteerRenewal(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:volunteer:apply');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  const channel = String(input?.channel || 'IN_APP').trim().toUpperCase();
  if (channel !== 'IN_APP') fail(400, 'Channel must be IN_APP');
  const result = await queueVolunteerRenewalNotification(database, {
    requestId: input?.requestId,
    trainingModuleId: input?.trainingModuleId || input?.training_module_id,
    channel
  }, memberActor(principal));
  return {
    ...mapMemberVolunteerNotification(result),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

const FACT_LEGAL_PLACEHOLDER = 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.';
const FACT_STANCES = new Set(['SUPPORTING', 'CONTRADICTORY', 'MIXED', 'INSUFFICIENT']);

function factFlags() {
  return {
    storefront_key: 'CATHOLIC_CHRISTIAN',
    self: true,
    live: false,
    faith_inferred: false,
    hebrew_invented: false,
    faith_scope: 'CATHOLIC',
    public: false,
    ai_authorized: false,
    autonomous_theology: false,
    teaching_authority: false,
    live_email: false,
    live_payment: false,
    kyc_live: false,
    file_uploaded: false,
    live_storage: false,
    legal_copy: FACT_LEGAL_PLACEHOLDER,
    legal_copy_status: 'INFORMATIONAL_ONLY'
  };
}

function mapMemberFactClaim(row, {includeText = false} = {}) {
  const mapped = {
    claim_id: row.claim_id || row.id,
    context_note: row.context_note || '',
    status: row.status,
    ...factFlags()
  };
  if (includeText) mapped.claim_text = row.claim_text;
  return mapped;
}

function mapMemberFactSource(row) {
  return {
    authority_source_id: row.authority_source_id || row.id,
    public_slug: row.public_slug,
    title: row.title,
    edition_label: row.edition_label,
    locator: row.locator,
    provenance_summary: row.provenance_summary,
    status: row.status,
    ...factFlags()
  };
}

function mapMemberFactReview(row, {includeDecision = false} = {}) {
  const mapped = {
    review_id: row.review_id || row.id,
    claim_id: row.claim_id,
    evidence_stance: row.evidence_stance,
    authority_source_id: row.authority_source_id || null,
    status: row.status,
    ...factFlags()
  };
  if (includeDecision) {
    mapped.decision_summary = row.decision_summary;
    mapped.uncertainty_note = row.uncertainty_note || '';
  }
  return mapped;
}

export async function listMemberFactClaims(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:fact:claim');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,context_note,status
     FROM fact_claims
     WHERE submitter_subject=?
     ORDER BY created_at DESC,id ASC LIMIT 20`
  ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberFactClaim(row));
  return {
    state: items.length ? 'ready' : 'empty',
    ...factFlags(),
    items
  };
}

export async function getMemberFactClaim(database, principal, claimId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:fact:claim');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(claimId, 'Claim');
  const row = await database.prepare(
    `SELECT id,claim_text,context_note,status
     FROM fact_claims
     WHERE id=? AND submitter_subject=?`
  ).bind(wanted, principal.subject).first();
  if (!row) fail(404, 'Fact claim not found');
  return {
    state: 'ready',
    ...mapMemberFactClaim(row, {includeText: true})
  };
}

export async function submitMemberFactClaim(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:fact:claim');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  const result = await submitFactClaim(database, {
    requestId: input?.requestId,
    claimText: input?.claimText || input?.claim_text,
    contextNote: input?.contextNote || input?.context_note
  }, memberActor(principal));
  return {
    ...mapMemberFactClaim(result, {includeText: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberFactSources(database, principal, query, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:fact:read');
  rejectHebrewStorefront(storefrontKey);
  if (query != null && query !== '') {
    if (typeof query !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9 .:-]{0,79}$/.test(query)) {
      fail(400, 'Source query is invalid');
    }
  }
  const listed = await listAuthoritySources(database, query || '');
  const items = (listed.items || []).map((row) => mapMemberFactSource(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...factFlags(),
    items
  };
}

export async function getMemberFactSource(database, principal, authoritySourceId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:fact:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(authoritySourceId, 'Authority source');
  const listed = await listMemberFactSources(database, principal);
  const found = (listed.items || []).find((item) => item.authority_source_id === wanted);
  if (!found) fail(404, 'Authority source not found');
  return {
    state: 'ready',
    ...found
  };
}

export async function publishMemberFactSource(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:fact:review');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  let result;
  try {
    result = await publishAuthoritySource(database, {
      requestId: input?.requestId,
      publicSlug: input?.publicSlug || input?.public_slug,
      title: input?.title,
      editionLabel: input?.editionLabel || input?.edition_label,
      locator: input?.locator,
      provenanceSummary: input?.provenanceSummary || input?.provenance_summary
    }, memberActor(principal));
  } catch (error) {
    if (error?.status) throw error;
    if (String(error).includes('UNIQUE')) fail(409, 'Authority source already exists');
    throw error;
  }
  return {
    ...mapMemberFactSource(result),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberFactReviews(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:fact:review');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,claim_id,evidence_stance,authority_source_id,status
     FROM fact_reviews
     WHERE reviewer_subject=?
     ORDER BY created_at DESC,id ASC LIMIT 20`
  ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberFactReview(row));
  return {
    state: items.length ? 'ready' : 'empty',
    ...factFlags(),
    items
  };
}

export async function getMemberFactReview(database, principal, reviewId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:fact:review');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(reviewId, 'Review');
  const row = await database.prepare(
    `SELECT id,claim_id,evidence_stance,authority_source_id,decision_summary,uncertainty_note,status
     FROM fact_reviews
     WHERE id=? AND reviewer_subject=?`
  ).bind(wanted, principal.subject).first();
  if (!row) fail(404, 'Fact review not found');
  return {
    state: 'ready',
    ...mapMemberFactReview(row, {includeDecision: true})
  };
}

export async function recordMemberFactReview(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:fact:review');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  const stance = input?.evidenceStance || input?.evidence_stance;
  if (stance && !FACT_STANCES.has(stance)) fail(400, 'Evidence stance is invalid');
  const result = await recordFactReview(database, {
    requestId: input?.requestId,
    claimId: input?.claimId || input?.claim_id,
    evidenceStance: stance,
    authoritySourceId: input?.authoritySourceId || input?.authority_source_id,
    decisionSummary: input?.decisionSummary || input?.decision_summary,
    uncertaintyNote: input?.uncertaintyNote || input?.uncertainty_note
  }, memberActor(principal));
  return {
    ...mapMemberFactReview(result, {includeDecision: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

const ETHICS_LEGAL_PLACEHOLDER = 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.';
const ETHICS_AUTHORITY_LEVELS = new Set(['MAGISTERIUM', 'COUNCIL', 'PAPAL', 'DICASTERY', 'CATECHISM', 'OTHER']);

function ethicsFlags() {
  return {
    storefront_key: 'CATHOLIC_CHRISTIAN',
    self: true,
    live: false,
    faith_inferred: false,
    hebrew_invented: false,
    faith_scope: 'CATHOLIC',
    autonomous_theology: false,
    teaching_authority: false,
    moral_verdict: false,
    personalized_advice: false,
    live_email: false,
    live_payment: false,
    kyc_live: false,
    file_uploaded: false,
    live_storage: false,
    legal_copy: ETHICS_LEGAL_PLACEHOLDER,
    legal_copy_status: 'INFORMATIONAL_ONLY'
  };
}

function mapMemberEthicsProject(row, {includeQuestion = false} = {}) {
  const mapped = {
    project_id: row.project_id || row.id,
    title: row.title,
    boundary_note: row.boundary_note,
    status: row.status,
    ...ethicsFlags()
  };
  if (includeQuestion) mapped.question_summary = row.question_summary;
  return mapped;
}

function mapMemberEthicsDocument(row) {
  return {
    document_id: row.document_id || row.id,
    public_slug: row.public_slug,
    title: row.title,
    authority_level: row.authority_level,
    edition_label: row.edition_label,
    locator: row.locator,
    status: row.status,
    ...ethicsFlags()
  };
}

function ethicsDocumentIds(row) {
  if (Array.isArray(row.document_ids)) return row.document_ids;
  if (typeof row.document_ids_json === 'string') {
    try {
      const parsed = JSON.parse(row.document_ids_json);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      return [];
    }
  }
  if (Array.isArray(row.documents)) {
    return row.documents.map((item) => item.document_id || item.id).filter(Boolean);
  }
  return [];
}

function mapMemberEthicsComparison(row, {includeSummary = false} = {}) {
  const unresolved = row.unresolved_conflict === true || row.unresolved_conflict === 1;
  const mapped = {
    comparison_id: row.comparison_id || row.id,
    project_id: row.project_id,
    document_ids: ethicsDocumentIds(row),
    unresolved_conflict: unresolved,
    publication_allowed: row.publication_allowed === false ? false : !unresolved,
    status: row.status,
    ...ethicsFlags()
  };
  if (includeSummary) mapped.comparison_summary = row.comparison_summary;
  return mapped;
}

export async function listMemberEthicsProjects(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:ethics:research');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,title,boundary_note,status
     FROM ethics_projects
     WHERE owner_subject=?
     ORDER BY created_at DESC,id ASC LIMIT 20`
  ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberEthicsProject(row));
  return {
    state: items.length ? 'ready' : 'empty',
    ...ethicsFlags(),
    items
  };
}

export async function getMemberEthicsProject(database, principal, projectId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:ethics:research');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(projectId, 'Project');
  const row = await database.prepare(
    `SELECT id,title,question_summary,boundary_note,status
     FROM ethics_projects
     WHERE id=? AND owner_subject=?`
  ).bind(wanted, principal.subject).first();
  if (!row) fail(404, 'Ethics project not found');
  return {
    state: 'ready',
    ...mapMemberEthicsProject(row, {includeQuestion: true})
  };
}

export async function createMemberEthicsProject(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:ethics:research');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  const result = await createEthicsProject(database, {
    requestId: input?.requestId,
    title: input?.title,
    questionSummary: input?.questionSummary || input?.question_summary,
    boundaryNote: input?.boundaryNote || input?.boundary_note
  }, memberActor(principal));
  return {
    ...mapMemberEthicsProject(result, {includeQuestion: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberEthicsDocuments(database, principal, query, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:ethics:read');
  rejectHebrewStorefront(storefrontKey);
  if (query != null && query !== '') {
    if (typeof query !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9 .:-]{0,79}$/.test(query)) {
      fail(400, 'Document query is invalid');
    }
  }
  const listed = await listMagisterialDocuments(database, query || '');
  const items = (listed.items || []).map((row) => mapMemberEthicsDocument(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...ethicsFlags(),
    items
  };
}

export async function getMemberEthicsDocument(database, principal, documentId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:ethics:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(documentId, 'Magisterial document');
  const listed = await listMemberEthicsDocuments(database, principal);
  const found = (listed.items || []).find((item) => item.document_id === wanted);
  if (!found) fail(404, 'Magisterial document not found');
  return {
    state: 'ready',
    ...found
  };
}

export async function publishMemberEthicsDocument(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:ethics:publish');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  const authorityLevel = input?.authorityLevel || input?.authority_level;
  if (authorityLevel && !ETHICS_AUTHORITY_LEVELS.has(authorityLevel)) fail(400, 'Authority level is invalid');
  let result;
  try {
    result = await publishMagisterialDocument(database, {
      requestId: input?.requestId,
      publicSlug: input?.publicSlug || input?.public_slug,
      title: input?.title,
      authorityLevel,
      editionLabel: input?.editionLabel || input?.edition_label,
      locator: input?.locator
    }, memberActor(principal));
  } catch (error) {
    if (error?.status) throw error;
    if (String(error).includes('UNIQUE')) fail(409, 'Magisterial document already exists');
    throw error;
  }
  return {
    ...mapMemberEthicsDocument(result),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberEthicsComparisons(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:ethics:research');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,project_id,document_ids_json,unresolved_conflict,status
     FROM ethics_comparisons
     WHERE created_by_subject=?
     ORDER BY created_at DESC,id ASC LIMIT 20`
  ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberEthicsComparison(row));
  return {
    state: items.length ? 'ready' : 'empty',
    ...ethicsFlags(),
    items
  };
}

export async function getMemberEthicsComparison(database, principal, comparisonId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:ethics:research');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(comparisonId, 'Comparison');
  const row = await database.prepare(
    `SELECT id,project_id,document_ids_json,comparison_summary,unresolved_conflict,status
     FROM ethics_comparisons
     WHERE id=? AND created_by_subject=?`
  ).bind(wanted, principal.subject).first();
  if (!row) fail(404, 'Ethics comparison not found');
  return {
    state: 'ready',
    ...mapMemberEthicsComparison(row, {includeSummary: true})
  };
}

export async function compareMemberEthicsTeachings(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:ethics:research');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  const result = await compareEthicsTeachings(database, {
    requestId: input?.requestId,
    projectId: input?.projectId || input?.project_id,
    documentIds: input?.documentIds || input?.document_ids,
    comparisonSummary: input?.comparisonSummary || input?.comparison_summary,
    unresolvedConflict: input?.unresolvedConflict === true || input?.unresolved_conflict === true
  }, memberActor(principal));
  return {
    ...mapMemberEthicsComparison(result, {includeSummary: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

const SCHEDULING_LEGAL_PLACEHOLDER = 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.';
const SCHEDULING_TYPES = new Set([
  'BAPTISM', 'CONFIRMATION', 'FIRST_COMMUNION', 'MARRIAGE', 'RECONCILIATION', 'ANOINTING', 'OTHER'
]);
const SCHEDULING_AUTHORITY = new Set(['SELF', 'PARENT_GUARDIAN', 'SPONSOR', 'LEGAL_REP', 'CLERGY', 'OTHER']);
const SCHEDULING_PREP = new Set(['MISSING', 'SUBMITTED', 'REVIEWED', 'WAIVED']);

function schedulingFlags() {
  return {
    storefront_key: 'CATHOLIC_CHRISTIAN',
    self: true,
    live: false,
    faith_inferred: false,
    hebrew_invented: false,
    faith_scope: 'CATHOLIC',
    appointment_implied: false,
    eligibility_implied: false,
    autonomous_theology: false,
    teaching_authority: false,
    live_email: false,
    email_sent: false,
    live_payment: false,
    kyc_live: false,
    file_uploaded: false,
    live_storage: false,
    dispatch_promised: false,
    legal_copy: SCHEDULING_LEGAL_PLACEHOLDER,
    legal_copy_status: 'INFORMATIONAL_ONLY'
  };
}

function mapMemberSchedulingOffering(row) {
  return {
    offering_id: row.offering_id || row.id,
    parish_id: row.parish_id,
    public_slug: row.public_slug,
    sacrament_type: row.sacrament_type,
    title: row.title,
    preparation_version: row.preparation_version,
    preparation_summary: row.preparation_summary,
    capacity_per_slot: row.capacity_per_slot,
    status: row.status,
    ...schedulingFlags()
  };
}

function mapMemberSchedulingRequest(row, {includeNames = false} = {}) {
  const mapped = {
    appointment_request_id: row.appointment_request_id || row.request_id || row.id,
    offering_id: row.offering_id,
    preference_window: row.preference_window,
    authority_basis: row.authority_basis,
    status: row.status,
    preparation_version: row.preparation_version || '',
    ...schedulingFlags()
  };
  if (includeNames) {
    mapped.candidate_given_name = row.candidate_given_name;
    mapped.candidate_family_name = row.candidate_family_name;
  }
  return mapped;
}

function mapMemberSchedulingPrep(row) {
  return {
    preparation_item_id: row.preparation_item_id || row.id,
    appointment_request_id: row.appointment_request_id || row.request_id,
    item_code: row.item_code,
    label: row.label,
    status: row.status,
    evidence_private: true,
    eligibility_implied: false,
    ...schedulingFlags()
  };
}

function mapMemberSchedulingOffer(row) {
  return {
    offer_id: row.offer_id || row.id,
    appointment_request_id: row.appointment_request_id || row.request_id,
    offering_id: row.offering_id,
    slot_start_at: row.slot_start_at,
    expires_at: row.expires_at,
    status: row.status,
    request_status: row.request_status || '',
    notification_status: row.notification_status,
    ...schedulingFlags()
  };
}

export async function listMemberSchedulingOfferings(database, principal, query, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:schedule:read');
  rejectHebrewStorefront(storefrontKey);
  if (query != null && query !== '') {
    if (typeof query !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9 .:-]{0,79}$/.test(query)) {
      fail(400, 'Offering query is invalid');
    }
  }
  const rows = await database.prepare(
    `SELECT id,parish_id,public_slug,sacrament_type,title,preparation_version,preparation_summary,capacity_per_slot,status
     FROM sacrament_offerings WHERE status='PUBLISHED' ORDER BY title,id`
  ).all();
  const needle = typeof query === 'string' ? query.normalize('NFKC').trim().toLowerCase() : '';
  const items = (rows.results || [])
    .filter((row) => {
      if (!needle) return true;
      return `${row.title} ${row.preparation_version} ${row.preparation_summary}`.toLowerCase().includes(needle);
    })
    .map((row) => mapMemberSchedulingOffering(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...schedulingFlags(),
    items
  };
}

export async function getMemberSchedulingOffering(database, principal, offeringId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:schedule:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(offeringId, 'Offering');
  const listed = await listMemberSchedulingOfferings(database, principal);
  const found = (listed.items || []).find((item) => item.offering_id === wanted);
  if (!found) fail(404, 'Sacrament offering not found');
  return {
    state: 'ready',
    ...found
  };
}

export async function publishMemberSchedulingOffering(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:schedule:publish');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  const sacramentType = input?.sacramentType || input?.sacrament_type;
  if (sacramentType && !SCHEDULING_TYPES.has(sacramentType)) fail(400, 'Sacrament type is invalid');
  let result;
  try {
    result = await publishSacramentOffering(database, {
      requestId: input?.requestId,
      parishId: input?.parishId || input?.parish_id,
      publicSlug: input?.publicSlug || input?.public_slug,
      sacramentType,
      title: input?.title,
      preparationVersion: input?.preparationVersion || input?.preparation_version,
      preparationSummary: input?.preparationSummary || input?.preparation_summary,
      capacityPerSlot: input?.capacityPerSlot ?? input?.capacity_per_slot
    }, memberActor(principal));
  } catch (error) {
    if (error?.status) throw error;
    if (String(error).includes('UNIQUE')) fail(409, 'Sacrament offering already exists');
    throw error;
  }
  return {
    ...mapMemberSchedulingOffering(result),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberSchedulingRequests(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:schedule:request');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,offering_id,preference_window,authority_basis,status
     FROM sacramental_appointment_requests
     WHERE requester_subject=?
     ORDER BY created_at DESC,id ASC LIMIT 20`
  ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberSchedulingRequest(row));
  return {
    state: items.length ? 'ready' : 'empty',
    ...schedulingFlags(),
    items
  };
}

export async function getMemberSchedulingRequest(database, principal, appointmentRequestId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:schedule:request');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(appointmentRequestId, 'Appointment request');
  const row = await database.prepare(
    `SELECT r.id,r.offering_id,r.candidate_given_name,r.candidate_family_name,r.preference_window,r.authority_basis,r.status,o.preparation_version
     FROM sacramental_appointment_requests r
     JOIN sacrament_offerings o ON o.id=r.offering_id
     WHERE r.id=? AND r.requester_subject=?`
  ).bind(wanted, principal.subject).first();
  if (!row) fail(404, 'Sacramental appointment request not found');
  return {
    state: 'ready',
    ...mapMemberSchedulingRequest(row, {includeNames: true})
  };
}

export async function submitMemberSchedulingRequest(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:schedule:request');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  const authorityBasis = input?.authorityBasis || input?.authority_basis;
  if (authorityBasis && !SCHEDULING_AUTHORITY.has(authorityBasis)) fail(400, 'Authority basis is invalid');
  const result = await submitSacramentalAppointmentRequest(database, {
    requestId: input?.requestId,
    offeringId: input?.offeringId || input?.offering_id,
    candidateGivenName: input?.candidateGivenName || input?.candidate_given_name,
    candidateFamilyName: input?.candidateFamilyName || input?.candidate_family_name,
    preferenceWindow: input?.preferenceWindow || input?.preference_window,
    authorityBasis
  }, memberActor(principal));
  return {
    ...mapMemberSchedulingRequest(result, {includeNames: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberSchedulingPreparation(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:schedule:request');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT i.id,i.request_id,i.item_code,i.label,i.status
     FROM sacramental_preparation_items i
     JOIN sacramental_appointment_requests r ON r.id=i.request_id
     WHERE r.requester_subject=?
     ORDER BY i.created_at DESC,i.id ASC LIMIT 20`
  ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberSchedulingPrep(row));
  return {
    state: items.length ? 'ready' : 'empty',
    ...schedulingFlags(),
    items
  };
}

export async function getMemberSchedulingPreparation(database, principal, preparationItemId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:schedule:request');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(preparationItemId, 'Preparation item');
  const row = await database.prepare(
    `SELECT i.id,i.request_id,i.item_code,i.label,i.status
     FROM sacramental_preparation_items i
     JOIN sacramental_appointment_requests r ON r.id=i.request_id
     WHERE i.id=? AND r.requester_subject=?`
  ).bind(wanted, principal.subject).first();
  if (!row) fail(404, 'Preparation item not found');
  return {
    state: 'ready',
    ...mapMemberSchedulingPrep(row)
  };
}

export async function recordMemberSchedulingPreparation(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:schedule:request');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  const status = input?.status;
  if (status && !SCHEDULING_PREP.has(status)) fail(400, 'Preparation status is invalid');
  const result = await recordPreparationItem(database, {
    requestId: input?.requestId,
    appointmentRequestId: input?.appointmentRequestId || input?.appointment_request_id,
    itemCode: input?.itemCode || input?.item_code,
    status
  }, memberActor(principal));
  return {
    ...mapMemberSchedulingPrep(result),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberSchedulingOffers(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:schedule:request');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT o.id,o.request_id,o.offering_id,o.slot_start_at,o.expires_at,o.status,o.notification_status
     FROM sacramental_appointment_offers o
     JOIN sacramental_appointment_requests r ON r.id=o.request_id
     WHERE r.requester_subject=?
     ORDER BY o.created_at DESC,o.id ASC LIMIT 20`
  ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberSchedulingOffer(row));
  return {
    state: items.length ? 'ready' : 'empty',
    ...schedulingFlags(),
    items
  };
}

export async function getMemberSchedulingOffer(database, principal, offerId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:schedule:request');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(offerId, 'Offer');
  const owner = (principal.roles || []).includes('OWNER_SUPERADMIN');
  const row = owner
    ? await database.prepare(
      `SELECT id,request_id,offering_id,slot_start_at,expires_at,status,notification_status
       FROM sacramental_appointment_offers WHERE id=?`
    ).bind(wanted).first()
    : await database.prepare(
      `SELECT o.id,o.request_id,o.offering_id,o.slot_start_at,o.expires_at,o.status,o.notification_status
       FROM sacramental_appointment_offers o
       JOIN sacramental_appointment_requests r ON r.id=o.request_id
       WHERE o.id=? AND r.requester_subject=?`
    ).bind(wanted, principal.subject).first();
  if (!row) fail(404, 'Sacramental offer not found');
  return {
    state: 'ready',
    ...mapMemberSchedulingOffer(row)
  };
}

export async function offerMemberSchedulingSlot(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:schedule:publish');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  const result = await offerSacramentalSlot(database, {
    requestId: input?.requestId,
    appointmentRequestId: input?.appointmentRequestId || input?.appointment_request_id,
    slotStartAt: input?.slotStartAt ?? input?.slot_start_at,
    expiresAt: input?.expiresAt ?? input?.expires_at
  }, memberActor(principal));
  return {
    ...mapMemberSchedulingOffer(result),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function acceptMemberSchedulingOffer(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:schedule:request');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  const result = await acceptSacramentalOffer(database, {
    requestId: input?.requestId,
    offerId: input?.offerId || input?.offer_id
  }, memberActor(principal));
  return {
    ...mapMemberSchedulingOffer(result),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

const TRIBUNAL_LEGAL_PLACEHOLDER = 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.';
const TRIBUNAL_CASE_TYPES = new Set(['NULLITY', 'DISPENSATION', 'ADMINISTRATIVE', 'OTHER']);
const TRIBUNAL_ROLES = new Set(['PARTY', 'REPRESENTATIVE', 'TRIBUNAL_STAFF', 'OBSERVER']);
const TRIBUNAL_DOC_TYPES = new Set(['PETITION', 'MANDATE', 'EVIDENCE', 'DECREE', 'CORRESPONDENCE', 'OTHER']);
const TRIBUNAL_PROCEDURAL = new Set([
  'INTAKE', 'PENDING', 'IN_PROGRESS', 'AWAITING_PARTY', 'DECIDED', 'CLOSED', 'WITHDRAWN'
]);
const TRIBUNAL_HEX64 = /^[0-9a-f]{64}$/;

function tribunalFlags() {
  return {
    storefront_key: 'CATHOLIC_CHRISTIAN',
    self: true,
    live: false,
    faith_inferred: false,
    hebrew_invented: false,
    faith_scope: 'CATHOLIC',
    public: false,
    internal_notes_exposed: false,
    canonical_outcome: false,
    autonomous_theology: false,
    teaching_authority: false,
    live_email: false,
    email_sent: false,
    live_payment: false,
    kyc_live: false,
    file_uploaded: false,
    live_storage: false,
    dispatch_promised: false,
    legal_copy: TRIBUNAL_LEGAL_PLACEHOLDER,
    legal_copy_status: 'INFORMATIONAL_ONLY'
  };
}

function mapMemberTribunalCase(row) {
  return {
    case_id: row.case_id || row.id,
    tribunal_id: row.tribunal_id,
    public_ref: row.public_ref,
    case_type: row.case_type,
    procedural_status: row.procedural_status,
    disclosure_label: row.disclosure_label,
    status: row.status,
    ...tribunalFlags()
  };
}

function mapMemberTribunalGrant(row) {
  return {
    grant_id: row.grant_id || row.id,
    case_id: row.case_id,
    role: row.role,
    status: row.status,
    ...tribunalFlags()
  };
}

function mapMemberTribunalDocument(row, {includeFile = false} = {}) {
  const mapped = {
    document_id: row.document_id || row.id,
    case_id: row.case_id,
    document_type: row.document_type,
    version_label: row.version_label,
    scan_status: row.scan_status,
    disclosure_state: row.disclosure_state,
    status: row.status,
    receipt_issued: row.receipt_issued !== false,
    ...tribunalFlags()
  };
  if (includeFile) {
    mapped.file_name = row.file_name;
    mapped.content_checksum = row.content_checksum;
  }
  return mapped;
}

function mapMemberTribunalEvent(row) {
  return {
    event_id: row.event_id || row.id,
    case_id: row.case_id,
    procedural_status: row.procedural_status,
    disclosure_label: row.disclosure_label,
    notification_status: row.notification_status,
    case_status: row.case_status || '',
    ...tribunalFlags()
  };
}

export async function listMemberTribunalCases(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:tribunal:read');
  rejectHebrewStorefront(storefrontKey);
  const owner = (principal.roles || []).includes('OWNER_SUPERADMIN');
  const rows = owner
    ? await database.prepare(
      `SELECT id,tribunal_id,public_ref,case_type,procedural_status,disclosure_label,status
       FROM tribunal_cases ORDER BY created_at DESC,id ASC LIMIT 20`
    ).all()
    : await database.prepare(
      `SELECT c.id,c.tribunal_id,c.public_ref,c.case_type,c.procedural_status,c.disclosure_label,c.status
       FROM tribunal_cases c
       JOIN tribunal_case_grants g ON g.case_id=c.id
       WHERE g.subject=? AND g.status='ACTIVE'
       ORDER BY c.created_at DESC,c.id ASC LIMIT 20`
    ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberTribunalCase(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: owner,
    ...tribunalFlags(),
    items
  };
}

export async function getMemberTribunalCase(database, principal, caseId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:tribunal:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(caseId, 'Case');
  const result = await getTribunalCaseStatus(database, wanted, memberActor(principal));
  return {
    ...mapMemberTribunalCase(result),
    internal_notes_exposed: false,
    events: (result.events || []).map((event) => mapMemberTribunalEvent({...event, case_id: wanted})),
    state: 'ready'
  };
}

export async function openMemberTribunalCase(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:tribunal:publish');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  const caseType = input?.caseType || input?.case_type;
  if (caseType && !TRIBUNAL_CASE_TYPES.has(caseType)) fail(400, 'Case type is invalid');
  let result;
  try {
    result = await openTribunalCase(database, {
      requestId: input?.requestId,
      tribunalId: input?.tribunalId || input?.tribunal_id,
      publicRef: input?.publicRef || input?.public_ref,
      caseType,
      disclosureLabel: input?.disclosureLabel || input?.disclosure_label
    }, memberActor(principal));
  } catch (error) {
    if (error?.status) throw error;
    if (String(error).includes('UNIQUE')) fail(409, 'Tribunal case already exists');
    throw error;
  }
  return {
    ...mapMemberTribunalCase(result),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberTribunalGrants(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:tribunal:read');
  rejectHebrewStorefront(storefrontKey);
  const owner = (principal.roles || []).includes('OWNER_SUPERADMIN');
  const rows = owner
    ? await database.prepare(
      `SELECT id,case_id,role,status FROM tribunal_case_grants ORDER BY created_at DESC,id ASC LIMIT 20`
    ).all()
    : await database.prepare(
      `SELECT id,case_id,role,status FROM tribunal_case_grants
       WHERE subject=? AND status='ACTIVE' ORDER BY created_at DESC,id ASC LIMIT 20`
    ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberTribunalGrant(row));
  return {
    state: items.length ? 'ready' : 'empty',
    ...tribunalFlags(),
    items
  };
}

export async function getMemberTribunalGrant(database, principal, grantId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:tribunal:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(grantId, 'Grant');
  const owner = (principal.roles || []).includes('OWNER_SUPERADMIN');
  const row = owner
    ? await database.prepare(
      `SELECT id,case_id,role,status FROM tribunal_case_grants WHERE id=?`
    ).bind(wanted).first()
    : await database.prepare(
      `SELECT id,case_id,role,status FROM tribunal_case_grants WHERE id=? AND subject=?`
    ).bind(wanted, principal.subject).first();
  if (!row) fail(404, 'Tribunal grant not found');
  return {
    state: 'ready',
    ...mapMemberTribunalGrant(row)
  };
}

export async function grantMemberTribunalAccess(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:tribunal:publish');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  const role = input?.role;
  if (role && !TRIBUNAL_ROLES.has(role)) fail(400, 'Role is invalid');
  let result;
  try {
    result = await grantTribunalCaseAccess(database, {
      requestId: input?.requestId,
      caseId: input?.caseId || input?.case_id,
      subject: input?.granteeSubject || input?.grantee_subject,
      role
    }, memberActor(principal));
  } catch (error) {
    if (error?.status) throw error;
    if (String(error).includes('UNIQUE')) fail(409, 'Tribunal grant already exists');
    throw error;
  }
  return {
    ...mapMemberTribunalGrant(result),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberTribunalDocuments(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:tribunal:submit');
  rejectHebrewStorefront(storefrontKey);
  const owner = (principal.roles || []).includes('OWNER_SUPERADMIN');
  const rows = owner
    ? await database.prepare(
      `SELECT id,case_id,document_type,version_label,scan_status,disclosure_state,status
       FROM tribunal_documents ORDER BY created_at DESC,id ASC LIMIT 20`
    ).all()
    : await database.prepare(
      `SELECT d.id,d.case_id,d.document_type,d.version_label,d.scan_status,d.disclosure_state,d.status
       FROM tribunal_documents d
       JOIN tribunal_case_grants g ON g.case_id=d.case_id
       WHERE g.subject=? AND g.status='ACTIVE'
       ORDER BY d.created_at DESC,d.id ASC LIMIT 20`
    ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberTribunalDocument(row));
  return {
    state: items.length ? 'ready' : 'empty',
    ...tribunalFlags(),
    items
  };
}

export async function getMemberTribunalDocument(database, principal, documentId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:tribunal:submit');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(documentId, 'Document');
  const owner = (principal.roles || []).includes('OWNER_SUPERADMIN');
  const row = owner
    ? await database.prepare(
      `SELECT id,case_id,document_type,file_name,content_checksum,version_label,scan_status,disclosure_state,status
       FROM tribunal_documents WHERE id=?`
    ).bind(wanted).first()
    : await database.prepare(
      `SELECT d.id,d.case_id,d.document_type,d.file_name,d.content_checksum,d.version_label,d.scan_status,d.disclosure_state,d.status
       FROM tribunal_documents d
       JOIN tribunal_case_grants g ON g.case_id=d.case_id
       WHERE d.id=? AND g.subject=? AND g.status='ACTIVE'`
    ).bind(wanted, principal.subject).first();
  if (!row) fail(404, 'Tribunal document not found');
  return {
    state: 'ready',
    ...mapMemberTribunalDocument(row, {includeFile: true})
  };
}

export async function submitMemberTribunalDocument(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:tribunal:submit');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  const documentType = input?.documentType || input?.document_type;
  if (documentType && !TRIBUNAL_DOC_TYPES.has(documentType)) fail(400, 'Document type is invalid');
  const contentChecksum = input?.contentChecksum || input?.content_checksum;
  if (contentChecksum != null && (typeof contentChecksum !== 'string' || !TRIBUNAL_HEX64.test(contentChecksum))) {
    fail(400, 'Content checksum is invalid');
  }
  const result = await submitTribunalDocument(database, {
    requestId: input?.requestId,
    caseId: input?.caseId || input?.case_id,
    documentType,
    fileName: input?.fileName || input?.file_name,
    contentChecksum,
    versionLabel: input?.versionLabel || input?.version_label
  }, memberActor(principal));
  return {
    ...mapMemberTribunalDocument(result, {includeFile: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberTribunalEvents(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:tribunal:read');
  rejectHebrewStorefront(storefrontKey);
  const owner = (principal.roles || []).includes('OWNER_SUPERADMIN');
  const rows = owner
    ? await database.prepare(
      `SELECT id,case_id,procedural_status,disclosure_label,notification_status
       FROM tribunal_status_events ORDER BY created_at DESC,id ASC LIMIT 20`
    ).all()
    : await database.prepare(
      `SELECT e.id,e.case_id,e.procedural_status,e.disclosure_label,e.notification_status
       FROM tribunal_status_events e
       JOIN tribunal_case_grants g ON g.case_id=e.case_id
       WHERE g.subject=? AND g.status='ACTIVE'
       ORDER BY e.created_at DESC,e.id ASC LIMIT 20`
    ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberTribunalEvent(row));
  return {
    state: items.length ? 'ready' : 'empty',
    ...tribunalFlags(),
    items
  };
}

export async function getMemberTribunalEvent(database, principal, eventId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:tribunal:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(eventId, 'Event');
  const owner = (principal.roles || []).includes('OWNER_SUPERADMIN');
  const row = owner
    ? await database.prepare(
      `SELECT id,case_id,procedural_status,disclosure_label,notification_status
       FROM tribunal_status_events WHERE id=?`
    ).bind(wanted).first()
    : await database.prepare(
      `SELECT e.id,e.case_id,e.procedural_status,e.disclosure_label,e.notification_status
       FROM tribunal_status_events e
       JOIN tribunal_case_grants g ON g.case_id=e.case_id
       WHERE e.id=? AND g.subject=? AND g.status='ACTIVE'`
    ).bind(wanted, principal.subject).first();
  if (!row) fail(404, 'Tribunal event not found');
  return {
    state: 'ready',
    ...mapMemberTribunalEvent(row)
  };
}

export async function recordMemberTribunalEvent(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:tribunal:publish');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  const proceduralStatus = input?.proceduralStatus || input?.procedural_status;
  if (proceduralStatus && !TRIBUNAL_PROCEDURAL.has(proceduralStatus)) fail(400, 'Procedural status is invalid');
  const result = await recordTribunalStatus(database, {
    requestId: input?.requestId,
    caseId: input?.caseId || input?.case_id,
    proceduralStatus,
    disclosureLabel: input?.disclosureLabel || input?.disclosure_label
  }, memberActor(principal));
  return {
    ...mapMemberTribunalEvent(result),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

const TRANSLATION_LEGAL_PLACEHOLDER = 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.';
const TRANSLATION_ISSUE_TYPES = new Set([
  'OMISSION', 'ADDITION', 'AMBIGUITY', 'MISTRANSLATION', 'THEOLOGICAL_RISK', 'OTHER'
]);
const TRANSLATION_RISK = new Set(['LOW', 'MEDIUM', 'HIGH']);
const TRANSLATION_LANG = /^[a-z]{2}(?:-[A-Z]{2})?$/;
const TRANSLATION_HEX64 = /^[0-9a-f]{64}$/;

function translationFlags() {
  return {
    storefront_key: 'CATHOLIC_CHRISTIAN',
    self: true,
    live: false,
    faith_inferred: false,
    hebrew_invented: false,
    faith_scope: 'CATHOLIC',
    public: false,
    autonomous_theology: false,
    teaching_authority: false,
    machine_approved: false,
    live_email: false,
    email_sent: false,
    live_payment: false,
    kyc_live: false,
    file_uploaded: false,
    live_storage: false,
    dispatch_promised: false,
    legal_copy: TRANSLATION_LEGAL_PLACEHOLDER,
    legal_copy_status: 'INFORMATIONAL_ONLY'
  };
}

function mapMemberTranslationSource(row) {
  return {
    source_document_id: row.source_document_id || row.id,
    public_slug: row.public_slug,
    title: row.title,
    source_language: row.source_language,
    rights_status: row.rights_status,
    content_checksum: row.content_checksum,
    status: row.status,
    ...translationFlags()
  };
}

function mapMemberTranslationSegment(row) {
  return {
    segment_id: row.segment_id || row.id,
    project_id: row.project_id,
    segment_order: row.segment_order,
    source_text: row.source_text,
    source_hash: row.source_hash,
    target_text: row.target_text,
    target_version: row.target_version,
    status: row.status,
    ...translationFlags()
  };
}

function mapMemberTranslationProject(row, {includeSegments = false} = {}) {
  const mapped = {
    project_id: row.project_id || row.id,
    source_document_id: row.source_document_id,
    target_language: row.target_language,
    title: row.title,
    status: row.status,
    machine_draft: Boolean(row.machine_draft),
    ...translationFlags()
  };
  if (includeSegments) mapped.segments = row.segments || [];
  return mapped;
}

function mapMemberTranslationTerm(row) {
  return {
    terminology_entry_id: row.terminology_entry_id || row.id,
    termbase_version: row.termbase_version,
    source_term: row.source_term,
    target_term: row.target_term,
    context_note: row.context_note,
    risk_level: row.risk_level,
    status: row.status,
    approval_blocked: row.approval_blocked === true,
    ...translationFlags()
  };
}

function mapMemberTranslationIssue(row, {includeSummary = false} = {}) {
  const mapped = {
    issue_id: row.issue_id || row.id,
    project_id: row.project_id,
    segment_id: row.segment_id,
    issue_type: row.issue_type,
    risk_level: row.risk_level,
    status: row.status,
    project_status: row.project_status || '',
    ...translationFlags()
  };
  if (includeSummary) mapped.summary = row.summary;
  return mapped;
}

export async function listMemberTranslationSources(database, principal, query, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:translate:read');
  rejectHebrewStorefront(storefrontKey);
  if (query != null && query !== '') {
    if (typeof query !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9 .:-]{0,79}$/.test(query)) {
      fail(400, 'Source query is invalid');
    }
  }
  const rows = await database.prepare(
    `SELECT id,public_slug,title,source_language,rights_status,content_checksum,status
     FROM translation_source_documents WHERE status='READY' ORDER BY title,id`
  ).all();
  const needle = typeof query === 'string' ? query.normalize('NFKC').trim().toLowerCase() : '';
  const items = (rows.results || [])
    .filter((row) => {
      if (!needle) return true;
      return `${row.title} ${row.public_slug}`.toLowerCase().includes(needle);
    })
    .map((row) => mapMemberTranslationSource(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...translationFlags(),
    items
  };
}

export async function getMemberTranslationSource(database, principal, sourceDocumentId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:translate:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(sourceDocumentId, 'Source document');
  const listed = await listMemberTranslationSources(database, principal);
  const found = (listed.items || []).find((item) => item.source_document_id === wanted);
  if (!found) fail(404, 'Translation source not found');
  return {state: 'ready', ...found};
}

export async function registerMemberTranslationSource(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:translate:publish');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  const sourceLanguage = input?.sourceLanguage || input?.source_language;
  if (sourceLanguage && !TRANSLATION_LANG.test(sourceLanguage)) fail(400, 'Source language is invalid');
  const contentChecksum = input?.contentChecksum || input?.content_checksum;
  if (contentChecksum != null && (typeof contentChecksum !== 'string' || !TRANSLATION_HEX64.test(contentChecksum))) {
    fail(400, 'Content checksum is invalid');
  }
  let result;
  try {
    result = await registerTranslationSource(database, {
      requestId: input?.requestId,
      publicSlug: input?.publicSlug || input?.public_slug,
      title: input?.title,
      sourceLanguage,
      rightsStatus: input?.rightsStatus || input?.rights_status,
      contentChecksum
    }, memberActor(principal));
  } catch (error) {
    if (error?.status) throw error;
    if (String(error).includes('UNIQUE')) fail(409, 'Translation source already exists');
    throw error;
  }
  return {
    ...mapMemberTranslationSource(result),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberTranslationProjects(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:translate:work');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,source_document_id,target_language,title,status,machine_draft
     FROM translation_projects WHERE owner_subject=? ORDER BY created_at DESC,id ASC LIMIT 20`
  ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberTranslationProject(row));
  return {
    state: items.length ? 'ready' : 'empty',
    ...translationFlags(),
    items
  };
}

export async function getMemberTranslationProject(database, principal, projectId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:translate:work');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(projectId, 'Project');
  const owner = (principal.roles || []).includes('OWNER_SUPERADMIN');
  const row = owner
    ? await database.prepare(
      `SELECT id,source_document_id,target_language,title,status,machine_draft
       FROM translation_projects WHERE id=?`
    ).bind(wanted).first()
    : await database.prepare(
      `SELECT id,source_document_id,target_language,title,status,machine_draft
       FROM translation_projects WHERE id=? AND owner_subject=?`
    ).bind(wanted, principal.subject).first();
  if (!row) fail(404, 'Translation project not found');
  const segments = await database.prepare(
    `SELECT id,project_id,segment_order,source_text,source_hash,target_text,target_version,status
     FROM translation_segments WHERE project_id=? ORDER BY segment_order,id`
  ).bind(wanted).all();
  return {
    state: 'ready',
    ...mapMemberTranslationProject(row, {
      includeSegments: true
    }),
    segments: (segments.results || []).map((segment) => mapMemberTranslationSegment(segment))
  };
}

export async function openMemberTranslationProject(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:translate:work');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  const targetLanguage = input?.targetLanguage || input?.target_language;
  if (targetLanguage && !TRANSLATION_LANG.test(targetLanguage)) fail(400, 'Target language is invalid');
  const rawSegments = input?.segments;
  const segments = Array.isArray(rawSegments)
    ? rawSegments.map((segment) => ({
      sourceText: segment?.sourceText || segment?.source_text,
      targetText: segment?.targetText || segment?.target_text
    }))
    : rawSegments;
  const result = await openTranslationProject(database, {
    requestId: input?.requestId,
    sourceDocumentId: input?.sourceDocumentId || input?.source_document_id,
    targetLanguage,
    title: input?.title,
    expectedSourceChecksum: input?.expectedSourceChecksum || input?.expected_source_checksum,
    machineDraft: false,
    segments
  }, memberActor(principal));
  return {
    ...mapMemberTranslationProject(result, {includeSegments: true}),
    segments: (result.segments || []).map((segment) => mapMemberTranslationSegment(segment)),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function getMemberTranslationSegment(database, principal, segmentId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:translate:work');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(segmentId, 'Segment');
  const owner = (principal.roles || []).includes('OWNER_SUPERADMIN');
  const row = owner
    ? await database.prepare(
      `SELECT s.id,s.project_id,s.segment_order,s.source_text,s.source_hash,s.target_text,s.target_version,s.status
       FROM translation_segments s WHERE s.id=?`
    ).bind(wanted).first()
    : await database.prepare(
      `SELECT s.id,s.project_id,s.segment_order,s.source_text,s.source_hash,s.target_text,s.target_version,s.status
       FROM translation_segments s
       JOIN translation_projects p ON p.id=s.project_id
       WHERE s.id=? AND p.owner_subject=?`
    ).bind(wanted, principal.subject).first();
  if (!row) fail(404, 'Translation segment not found');
  return {state: 'ready', ...mapMemberTranslationSegment(row)};
}

export async function listMemberTranslationTerms(database, principal, query, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:translate:read');
  rejectHebrewStorefront(storefrontKey);
  if (query != null && query !== '') {
    if (typeof query !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9 .:-]{0,79}$/.test(query)) {
      fail(400, 'Term query is invalid');
    }
  }
  const rows = await database.prepare(
    `SELECT id,termbase_version,source_term,target_term,context_note,risk_level,status
     FROM translation_terminology_entries WHERE status='APPROVED' ORDER BY source_term,id`
  ).all();
  const needle = typeof query === 'string' ? query.normalize('NFKC').trim().toLowerCase() : '';
  const items = (rows.results || [])
    .filter((row) => {
      if (!needle) return true;
      return `${row.source_term} ${row.target_term} ${row.context_note}`.toLowerCase().includes(needle);
    })
    .map((row) => mapMemberTranslationTerm(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...translationFlags(),
    items
  };
}

export async function getMemberTranslationTerm(database, principal, terminologyEntryId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:translate:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(terminologyEntryId, 'Terminology entry');
  const listed = await listMemberTranslationTerms(database, principal);
  const found = (listed.items || []).find((item) => item.terminology_entry_id === wanted);
  if (!found) fail(404, 'Terminology entry not found');
  return {state: 'ready', ...found};
}

export async function compareMemberTranslationTerm(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:translate:publish');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  const riskLevel = input?.riskLevel || input?.risk_level;
  if (riskLevel && !TRANSLATION_RISK.has(riskLevel)) fail(400, 'Risk level is invalid');
  let result;
  try {
    result = await compareTranslationTerminology(database, {
      requestId: input?.requestId,
      sourceTerm: input?.sourceTerm || input?.source_term,
      targetTerm: input?.targetTerm || input?.target_term,
      termbaseVersion: input?.termbaseVersion || input?.termbase_version,
      contextNote: input?.contextNote || input?.context_note,
      riskLevel,
      resolved: input?.resolved === true
    }, memberActor(principal));
  } catch (error) {
    if (error?.status) throw error;
    if (String(error).includes('UNIQUE')) fail(409, 'Terminology entry already exists');
    throw error;
  }
  return {
    ...mapMemberTranslationTerm(result),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberTranslationIssues(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:translate:work');
  rejectHebrewStorefront(storefrontKey);
  const owner = (principal.roles || []).includes('OWNER_SUPERADMIN');
  const rows = owner
    ? await database.prepare(
      `SELECT id,project_id,segment_id,issue_type,risk_level,status
       FROM translation_issues ORDER BY created_at DESC,id ASC LIMIT 20`
    ).all()
    : await database.prepare(
      `SELECT i.id,i.project_id,i.segment_id,i.issue_type,i.risk_level,i.status
       FROM translation_issues i
       JOIN translation_projects p ON p.id=i.project_id
       WHERE p.owner_subject=?
       ORDER BY i.created_at DESC,i.id ASC LIMIT 20`
    ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberTranslationIssue(row));
  return {
    state: items.length ? 'ready' : 'empty',
    ...translationFlags(),
    items
  };
}

export async function getMemberTranslationIssue(database, principal, issueId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:translate:work');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(issueId, 'Issue');
  const owner = (principal.roles || []).includes('OWNER_SUPERADMIN');
  const row = owner
    ? await database.prepare(
      `SELECT id,project_id,segment_id,issue_type,summary,risk_level,status
       FROM translation_issues WHERE id=?`
    ).bind(wanted).first()
    : await database.prepare(
      `SELECT i.id,i.project_id,i.segment_id,i.issue_type,i.summary,i.risk_level,i.status
       FROM translation_issues i
       JOIN translation_projects p ON p.id=i.project_id
       WHERE i.id=? AND p.owner_subject=?`
    ).bind(wanted, principal.subject).first();
  if (!row) fail(404, 'Translation issue not found');
  return {state: 'ready', ...mapMemberTranslationIssue(row, {includeSummary: true})};
}

export async function flagMemberTranslationIssue(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:translate:work');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  const issueType = input?.issueType || input?.issue_type;
  if (issueType && !TRANSLATION_ISSUE_TYPES.has(issueType)) fail(400, 'Issue type is invalid');
  const riskLevel = input?.riskLevel || input?.risk_level;
  if (riskLevel && !TRANSLATION_RISK.has(riskLevel)) fail(400, 'Risk level is invalid');
  const result = await flagTranslationIssue(database, {
    requestId: input?.requestId,
    projectId: input?.projectId || input?.project_id,
    segmentId: input?.segmentId || input?.segment_id,
    issueType,
    summary: input?.summary,
    riskLevel
  }, memberActor(principal));
  return {
    ...mapMemberTranslationIssue(result, {includeSummary: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function resolveMemberTranslationIssue(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:translate:publish');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  const result = await resolveTranslationIssue(database, {
    requestId: input?.requestId,
    issueId: input?.issueId || input?.issue_id,
    approveProject: false
  }, memberActor(principal));
  return {
    ...mapMemberTranslationIssue(result),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

const HEALTH_LEGAL_PLACEHOLDER = 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.';
const HEALTH_HEX64 = /^[0-9a-f]{64}$/;

function healthFlags() {
  return {
    storefront_key: 'CATHOLIC_CHRISTIAN',
    self: true,
    live: false,
    faith_inferred: false,
    hebrew_invented: false,
    faith_scope: 'CATHOLIC',
    public: false,
    autonomous_theology: false,
    teaching_authority: false,
    moral_verdict: false,
    personalized_advice: false,
    clinical_advice: false,
    diagnosis_or_treatment: false,
    live_email: false,
    email_sent: false,
    live_payment: false,
    kyc_live: false,
    file_uploaded: false,
    live_storage: false,
    dispatch_promised: false,
    legal_copy: HEALTH_LEGAL_PLACEHOLDER,
    legal_copy_status: 'INFORMATIONAL_ONLY'
  };
}

function mapMemberHealthProject(row, {includeQuestion = false} = {}) {
  const mapped = {
    project_id: row.project_id || row.id,
    title: row.title,
    boundary_note: row.boundary_note,
    status: row.status,
    deidentified: row.deidentified === true || row.deidentified === 1,
    ...healthFlags()
  };
  if (includeQuestion) mapped.question_summary = row.question_summary;
  return mapped;
}

function mapMemberHealthDirective(row) {
  return {
    directive_id: row.directive_id || row.id,
    public_slug: row.public_slug,
    title: row.title,
    issuer_label: row.issuer_label,
    jurisdiction_code: row.jurisdiction_code,
    edition_label: row.edition_label,
    effective_from: row.effective_from,
    effective_to: row.effective_to == null ? null : row.effective_to,
    content_checksum: row.content_checksum,
    status: row.status,
    applicable: row.applicable === true,
    superseded_or_inapplicable: row.superseded_or_inapplicable === true,
    ...healthFlags()
  };
}

function mapMemberHealthFinding(row, {includeSummary = false} = {}) {
  const unresolved = row.unresolved_review === true || row.unresolved_review === 1;
  const mapped = {
    finding_id: row.finding_id || row.id,
    project_id: row.project_id,
    directive_id: row.directive_id || null,
    teaching_citation: row.teaching_citation,
    uncertainty_note: row.uncertainty_note,
    unresolved_review: unresolved,
    publication_allowed: row.publication_allowed === false ? false : !unresolved,
    status: row.status,
    ...healthFlags()
  };
  if (includeSummary) mapped.finding_summary = row.finding_summary;
  return mapped;
}

export async function listMemberHealthProjects(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:health:research');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,title,boundary_note,status,deidentified
     FROM health_ethics_projects WHERE owner_subject=? ORDER BY created_at DESC,id ASC LIMIT 20`
  ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberHealthProject(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...healthFlags(),
    items
  };
}

export async function getMemberHealthProject(database, principal, projectId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:health:research');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(projectId, 'Project');
  const owner = (principal.roles || []).includes('OWNER_SUPERADMIN');
  const row = owner
    ? await database.prepare(
      `SELECT id,title,question_summary,boundary_note,status,deidentified
       FROM health_ethics_projects WHERE id=?`
    ).bind(wanted).first()
    : await database.prepare(
      `SELECT id,title,question_summary,boundary_note,status,deidentified
       FROM health_ethics_projects WHERE id=? AND owner_subject=?`
    ).bind(wanted, principal.subject).first();
  if (!row) fail(404, 'Healthcare ethics project not found');
  return {state: 'ready', ...mapMemberHealthProject(row, {includeQuestion: true})};
}

export async function createMemberHealthProject(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:health:research');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  const result = await createHealthEthicsProject(database, {
    requestId: input?.requestId,
    title: input?.title,
    questionSummary: input?.questionSummary || input?.question_summary,
    boundaryNote: input?.boundaryNote || input?.boundary_note
  }, memberActor(principal));
  return {
    ...mapMemberHealthProject(result, {includeQuestion: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberHealthDirectives(database, principal, query, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:health:read');
  rejectHebrewStorefront(storefrontKey);
  if (query != null && query !== '') {
    if (typeof query !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9 .:-]{0,79}$/.test(query)) {
      fail(400, 'Directive query is invalid');
    }
  }
  const listed = await listHealthcareDirectives(database, {});
  const needle = typeof query === 'string' ? query.normalize('NFKC').trim().toLowerCase() : '';
  const items = (listed.items || [])
    .filter((row) => {
      if (!needle) return true;
      return `${row.title} ${row.public_slug} ${row.issuer_label}`.toLowerCase().includes(needle);
    })
    .map((row) => mapMemberHealthDirective(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...healthFlags(),
    items
  };
}

export async function getMemberHealthDirective(database, principal, directiveId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:health:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(directiveId, 'Directive');
  const listed = await listMemberHealthDirectives(database, principal);
  const found = (listed.items || []).find((item) => item.directive_id === wanted);
  if (!found) fail(404, 'Healthcare directive not found');
  return {state: 'ready', ...found};
}

export async function publishMemberHealthDirective(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:health:publish');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  const contentChecksum = input?.contentChecksum || input?.content_checksum;
  if (contentChecksum != null && (typeof contentChecksum !== 'string' || !HEALTH_HEX64.test(contentChecksum))) {
    fail(400, 'Content checksum is invalid');
  }
  let result;
  try {
    result = await publishHealthcareDirective(database, {
      requestId: input?.requestId,
      publicSlug: input?.publicSlug || input?.public_slug,
      title: input?.title,
      issuerLabel: input?.issuerLabel || input?.issuer_label,
      jurisdictionCode: input?.jurisdictionCode || input?.jurisdiction_code,
      editionLabel: input?.editionLabel || input?.edition_label,
      effectiveFrom: input?.effectiveFrom || input?.effective_from,
      effectiveTo: input?.effectiveTo || input?.effective_to,
      contentChecksum
    }, memberActor(principal));
  } catch (error) {
    if (error?.status) throw error;
    if (String(error).includes('UNIQUE')) fail(409, 'Healthcare directive already exists');
    throw error;
  }
  return {
    ...mapMemberHealthDirective({...result, applicable: true, superseded_or_inapplicable: false}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberHealthFindings(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:health:research');
  rejectHebrewStorefront(storefrontKey);
  const owner = (principal.roles || []).includes('OWNER_SUPERADMIN');
  const rows = owner
    ? await database.prepare(
      `SELECT id,project_id,directive_id,teaching_citation,uncertainty_note,unresolved_review,status
       FROM health_ethics_findings ORDER BY created_at DESC,id ASC LIMIT 20`
    ).all()
    : await database.prepare(
      `SELECT f.id,f.project_id,f.directive_id,f.teaching_citation,f.uncertainty_note,f.unresolved_review,f.status
       FROM health_ethics_findings f
       JOIN health_ethics_projects p ON p.id=f.project_id
       WHERE p.owner_subject=?
       ORDER BY f.created_at DESC,f.id ASC LIMIT 20`
    ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberHealthFinding(row));
  return {
    state: items.length ? 'ready' : 'empty',
    ...healthFlags(),
    items
  };
}

export async function getMemberHealthFinding(database, principal, findingId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:health:research');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(findingId, 'Finding');
  const owner = (principal.roles || []).includes('OWNER_SUPERADMIN');
  const row = owner
    ? await database.prepare(
      `SELECT id,project_id,directive_id,teaching_citation,finding_summary,uncertainty_note,unresolved_review,status
       FROM health_ethics_findings WHERE id=?`
    ).bind(wanted).first()
    : await database.prepare(
      `SELECT f.id,f.project_id,f.directive_id,f.teaching_citation,f.finding_summary,f.uncertainty_note,f.unresolved_review,f.status
       FROM health_ethics_findings f
       JOIN health_ethics_projects p ON p.id=f.project_id
       WHERE f.id=? AND p.owner_subject=?`
    ).bind(wanted, principal.subject).first();
  if (!row) fail(404, 'Healthcare ethics finding not found');
  return {state: 'ready', ...mapMemberHealthFinding(row, {includeSummary: true})};
}

export async function recordMemberHealthFinding(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:health:research');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  const result = await recordHealthEthicsFinding(database, {
    requestId: input?.requestId,
    projectId: input?.projectId || input?.project_id,
    directiveId: input?.directiveId || input?.directive_id,
    teachingCitation: input?.teachingCitation || input?.teaching_citation,
    findingSummary: input?.findingSummary || input?.finding_summary,
    uncertaintyNote: input?.uncertaintyNote || input?.uncertainty_note,
    unresolvedReview: input?.unresolvedReview === true || input?.unresolved_review === true
  }, memberActor(principal));
  return {
    ...mapMemberHealthFinding(result, {includeSummary: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

const OCIA_LEGAL_PLACEHOLDER = 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.';
const OCIA_LANG = /^[a-z]{2}(?:-[A-Z]{2})?$/;

function ociaFlags() {
  return {
    storefront_key: 'CATHOLIC_CHRISTIAN',
    self: true,
    live: false,
    faith_inferred: false,
    hebrew_invented: false,
    faith_scope: 'CATHOLIC',
    public: false,
    account_required: false,
    faith_inference: false,
    location_retained: false,
    distance_available: false,
    automatic_enrollment: false,
    cross_parish_sharing: false,
    autonomous_theology: false,
    teaching_authority: false,
    live_email: false,
    email_sent: false,
    live_payment: false,
    kyc_live: false,
    file_uploaded: false,
    live_storage: false,
    dispatch_promised: false,
    legal_copy: OCIA_LEGAL_PLACEHOLDER,
    legal_copy_status: 'INFORMATIONAL_ONLY'
  };
}

function parseOciaInterests(row) {
  if (Array.isArray(row.interests)) return row.interests;
  if (typeof row.interests_json === 'string') {
    try {
      const parsed = JSON.parse(row.interests_json);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      return [];
    }
  }
  return [];
}

function mapMemberOciaTopic(row) {
  return {
    topic_id: row.topic_id || row.id,
    public_slug: row.public_slug,
    title: row.title,
    summary: row.summary,
    sources_summary: row.sources_summary,
    accessibility_formats: row.accessibility_formats,
    status: row.status,
    ...ociaFlags()
  };
}

function mapMemberOciaProgram(row) {
  return {
    program_id: row.program_id || row.id,
    public_slug: row.public_slug,
    parish_label: row.parish_label,
    region_code: row.region_code,
    schedule_summary: row.schedule_summary,
    accessibility_summary: row.accessibility_summary,
    contact_summary: row.contact_summary,
    verified_at: row.verified_at,
    status: row.status,
    ...ociaFlags()
  };
}

function mapMemberOciaPlan(row, {includeInterests = false} = {}) {
  const mapped = {
    plan_id: row.plan_id || row.id,
    title: row.title,
    language_preference: row.language_preference,
    accessibility_needs: row.accessibility_needs,
    status: row.status,
    ...ociaFlags()
  };
  if (includeInterests) mapped.interests = parseOciaInterests(row);
  return mapped;
}

function mapMemberOciaInquiry(row, {includeMessage = false} = {}) {
  const mapped = {
    inquiry_id: row.inquiry_id || row.id,
    plan_id: row.plan_id || null,
    program_id: row.program_id,
    consent_version: row.consent_version,
    status: row.status,
    ...ociaFlags()
  };
  if (includeMessage) mapped.message_summary = row.message_summary;
  return mapped;
}

export async function listMemberOciaTopics(database, principal, query, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:ocia:read');
  rejectHebrewStorefront(storefrontKey);
  if (query != null && query !== '') {
    if (typeof query !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9 .:-]{0,79}$/.test(query)) {
      fail(400, 'Topic query is invalid');
    }
  }
  const listed = await listFormationTopics(database);
  const needle = typeof query === 'string' ? query.normalize('NFKC').trim().toLowerCase() : '';
  const items = (listed.items || [])
    .filter((row) => {
      if (!needle) return true;
      return `${row.title} ${row.public_slug} ${row.summary}`.toLowerCase().includes(needle);
    })
    .map((row) => mapMemberOciaTopic(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...ociaFlags(),
    items
  };
}

export async function getMemberOciaTopic(database, principal, topicId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:ocia:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(topicId, 'Topic');
  const listed = await listMemberOciaTopics(database, principal);
  const found = (listed.items || []).find((item) => item.topic_id === wanted);
  if (!found) fail(404, 'Formation topic not found');
  return {state: 'ready', ...found};
}

export async function publishMemberOciaTopic(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:ocia:publish');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  let result;
  try {
    result = await publishFormationTopic(database, {
      requestId: input?.requestId,
      publicSlug: input?.publicSlug || input?.public_slug,
      title: input?.title,
      summary: input?.summary,
      sourcesSummary: input?.sourcesSummary || input?.sources_summary,
      accessibilityFormats: input?.accessibilityFormats || input?.accessibility_formats
    }, memberActor(principal));
  } catch (error) {
    if (error?.status) throw error;
    if (String(error).includes('UNIQUE')) fail(409, 'Formation topic already exists');
    throw error;
  }
  return {
    ...mapMemberOciaTopic(result),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberOciaPrograms(database, principal, query, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:ocia:read');
  rejectHebrewStorefront(storefrontKey);
  if (query != null && query !== '') {
    if (typeof query !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9 .:-]{0,79}$/.test(query)) {
      fail(400, 'Program query is invalid');
    }
  }
  const listed = await listOciaPrograms(database, {});
  const needle = typeof query === 'string' ? query.normalize('NFKC').trim().toLowerCase() : '';
  const items = (listed.items || [])
    .filter((row) => {
      if (!needle) return true;
      return `${row.parish_label} ${row.public_slug} ${row.schedule_summary}`.toLowerCase().includes(needle);
    })
    .map((row) => mapMemberOciaProgram(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    browse_without_location: true,
    ...ociaFlags(),
    items
  };
}

export async function getMemberOciaProgram(database, principal, programId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:ocia:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(programId, 'Program');
  const listed = await listMemberOciaPrograms(database, principal);
  const found = (listed.items || []).find((item) => item.program_id === wanted);
  if (!found) fail(404, 'OCIA program not found');
  return {state: 'ready', ...found};
}

export async function publishMemberOciaProgram(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:ocia:publish');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  let result;
  try {
    result = await publishOciaProgram(database, {
      requestId: input?.requestId,
      publicSlug: input?.publicSlug || input?.public_slug,
      parishLabel: input?.parishLabel || input?.parish_label,
      regionCode: input?.regionCode || input?.region_code,
      scheduleSummary: input?.scheduleSummary || input?.schedule_summary,
      accessibilitySummary: input?.accessibilitySummary || input?.accessibility_summary,
      contactSummary: input?.contactSummary || input?.contact_summary,
      verifiedAt: input?.verifiedAt || input?.verified_at
    }, memberActor(principal));
  } catch (error) {
    if (error?.status) throw error;
    if (String(error).includes('UNIQUE')) fail(409, 'OCIA program already exists');
    throw error;
  }
  return {
    ...mapMemberOciaProgram(result),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberOciaPlans(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:ocia:plan');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,title,language_preference,accessibility_needs,status
     FROM formation_plans WHERE owner_subject=? ORDER BY created_at DESC,id ASC LIMIT 20`
  ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberOciaPlan(row));
  return {
    state: items.length ? 'ready' : 'empty',
    ...ociaFlags(),
    items
  };
}

export async function getMemberOciaPlan(database, principal, planId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:ocia:plan');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(planId, 'Plan');
  const owner = (principal.roles || []).includes('OWNER_SUPERADMIN');
  const row = owner
    ? await database.prepare(
      `SELECT id,title,language_preference,accessibility_needs,interests_json,status
       FROM formation_plans WHERE id=?`
    ).bind(wanted).first()
    : await database.prepare(
      `SELECT id,title,language_preference,accessibility_needs,interests_json,status
       FROM formation_plans WHERE id=? AND owner_subject=?`
    ).bind(wanted, principal.subject).first();
  if (!row) fail(404, 'Formation plan not found');
  return {state: 'ready', ...mapMemberOciaPlan(row, {includeInterests: true})};
}

export async function createMemberOciaPlan(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:ocia:plan');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  const languagePreference = input?.languagePreference || input?.language_preference;
  if (languagePreference && !OCIA_LANG.test(languagePreference)) fail(400, 'Language preference is invalid');
  const result = await createFormationPlan(database, {
    requestId: input?.requestId,
    title: input?.title,
    languagePreference,
    accessibilityNeeds: input?.accessibilityNeeds || input?.accessibility_needs,
    interests: input?.interests
  }, memberActor(principal));
  return {
    ...mapMemberOciaPlan(result, {includeInterests: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function clearMemberOciaPlan(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:ocia:plan');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  const result = await clearFormationPlan(database, {
    requestId: input?.requestId,
    planId: input?.planId || input?.plan_id
  }, memberActor(principal));
  return {
    ...mapMemberOciaPlan(result, {includeInterests: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberOciaInquiries(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:ocia:plan');
  rejectHebrewStorefront(storefrontKey);
  const owner = (principal.roles || []).includes('OWNER_SUPERADMIN');
  const rows = owner
    ? await database.prepare(
      `SELECT id,plan_id,program_id,consent_version,status
       FROM ocia_inquiries ORDER BY created_at DESC,id ASC LIMIT 20`
    ).all()
    : await database.prepare(
      `SELECT id,plan_id,program_id,consent_version,status
       FROM ocia_inquiries WHERE requester_subject=? ORDER BY created_at DESC,id ASC LIMIT 20`
    ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberOciaInquiry(row));
  return {
    state: items.length ? 'ready' : 'empty',
    ...ociaFlags(),
    items
  };
}

export async function getMemberOciaInquiry(database, principal, inquiryId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:ocia:plan');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(inquiryId, 'Inquiry');
  const owner = (principal.roles || []).includes('OWNER_SUPERADMIN');
  const row = owner
    ? await database.prepare(
      `SELECT id,plan_id,program_id,consent_version,message_summary,status
       FROM ocia_inquiries WHERE id=?`
    ).bind(wanted).first()
    : await database.prepare(
      `SELECT id,plan_id,program_id,consent_version,message_summary,status
       FROM ocia_inquiries WHERE id=? AND requester_subject=?`
    ).bind(wanted, principal.subject).first();
  if (!row) fail(404, 'OCIA inquiry not found');
  return {state: 'ready', ...mapMemberOciaInquiry(row, {includeMessage: true})};
}

export async function submitMemberOciaInquiry(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:ocia:plan');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  const result = await submitOciaInquiry(database, {
    requestId: input?.requestId,
    programId: input?.programId || input?.program_id,
    planId: input?.planId || input?.plan_id,
    consent: input?.consent === true,
    consentVersion: input?.consentVersion || input?.consent_version,
    messageSummary: input?.messageSummary || input?.message_summary
  }, memberActor(principal));
  return {
    ...mapMemberOciaInquiry(result, {includeMessage: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

const TRIAGE_LEGAL_PLACEHOLDER = 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.';
const TRIAGE_EMERGENCY_PLACEHOLDER = 'If anyone is in immediate danger, contact local emergency services now. This service does not dispatch emergency responders.';

function triageFlags() {
  return {
    storefront_key: 'CATHOLIC_CHRISTIAN',
    self: true,
    live: false,
    faith_inferred: false,
    hebrew_invented: false,
    faith_scope: 'CATHOLIC',
    public: false,
    aid_promised: false,
    emergency_dispatch: false,
    autonomous: false,
    autonomous_theology: false,
    teaching_authority: false,
    live_email: false,
    email_sent: false,
    live_payment: false,
    kyc_live: false,
    file_uploaded: false,
    live_storage: false,
    dispatch_promised: false,
    legal_copy: TRIAGE_LEGAL_PLACEHOLDER,
    legal_copy_status: 'INFORMATIONAL_ONLY',
    emergency_notice: TRIAGE_EMERGENCY_PLACEHOLDER
  };
}

function rejectLiveEmailContact(input) {
  const channel = input?.preferred_contact || input?.preferredContact || input?.channel;
  if (channel && String(channel).toUpperCase() === 'EMAIL') fail(400, 'Live email is unavailable');
  if (input?.email) fail(400, 'Live email is unavailable');
}

function parseTriageSharedFields(row) {
  if (row.shared_fields && typeof row.shared_fields === 'object') return row.shared_fields;
  if (typeof row.shared_fields_json === 'string') {
    try {
      const parsed = JSON.parse(row.shared_fields_json);
      if (parsed && typeof parsed === 'object') return parsed;
    } catch {
      return {};
    }
  }
  return {};
}

function mapMemberTriageRequest(row, {includeNeed = false} = {}) {
  const mapped = {
    triage_request_id: row.triage_request_id || row.id,
    parish_id: row.parish_id,
    safe_contact_preference: row.safe_contact_preference,
    risk_screen: row.risk_screen,
    status: row.status,
    ...triageFlags()
  };
  if (includeNeed) mapped.need_summary = row.need_summary;
  return mapped;
}

function mapMemberTriageMinistry(row) {
  return {
    ministry_id: row.ministry_id || row.id,
    public_slug: row.public_slug,
    parish_id: row.parish_id,
    display_name: row.display_name,
    service_area: row.service_area,
    capacity_note: row.capacity_note,
    verified_at: row.verified_at,
    status: row.status,
    ...triageFlags()
  };
}

function mapMemberTriageDecision(row, {includeRationale = false} = {}) {
  const mapped = {
    decision_id: row.decision_id || row.id,
    triage_request_id: row.triage_request_id || row.request_id,
    ministry_id: row.ministry_id || null,
    autonomous: false,
    status: row.status,
    ...triageFlags()
  };
  if (includeRationale) mapped.rationale = row.rationale;
  return mapped;
}

function mapMemberTriageReferral(row, {includeShared = false} = {}) {
  const mapped = {
    referral_id: row.referral_id || row.id,
    triage_request_id: row.triage_request_id || row.request_id,
    ministry_id: row.ministry_id,
    consent_version: row.consent_version,
    status: row.status,
    request_status: row.request_status,
    ...triageFlags()
  };
  if (includeShared) mapped.shared_fields = parseTriageSharedFields(row);
  return mapped;
}

export async function listMemberTriageRequests(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:triage:read');
  rejectHebrewStorefront(storefrontKey);
  const owner = (principal.roles || []).includes('OWNER_SUPERADMIN');
  const rows = owner
    ? await database.prepare(
      `SELECT id,parish_id,safe_contact_preference,risk_screen,status
       FROM assistance_triage_requests ORDER BY created_at DESC,id ASC LIMIT 20`
    ).all()
    : await database.prepare(
      `SELECT id,parish_id,safe_contact_preference,risk_screen,status
       FROM assistance_triage_requests WHERE requester_subject=? ORDER BY created_at DESC,id ASC LIMIT 20`
    ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberTriageRequest(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...triageFlags(),
    items
  };
}

export async function getMemberTriageRequest(database, principal, requestId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:triage:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(requestId, 'Triage request');
  const owner = (principal.roles || []).includes('OWNER_SUPERADMIN');
  const row = owner
    ? await database.prepare(
      `SELECT id,parish_id,need_summary,safe_contact_preference,risk_screen,status
       FROM assistance_triage_requests WHERE id=?`
    ).bind(wanted).first()
    : await database.prepare(
      `SELECT id,parish_id,need_summary,safe_contact_preference,risk_screen,status
       FROM assistance_triage_requests WHERE id=? AND requester_subject=?`
    ).bind(wanted, principal.subject).first();
  if (!row) fail(404, 'Assistance triage request not found');
  return {state: 'ready', ...mapMemberTriageRequest(row, {includeNeed: true})};
}

export async function submitMemberTriageRequest(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:triage:request');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  const result = await submitAssistanceTriageRequest(database, {
    requestId: input?.requestId,
    parishId: input?.parishId || input?.parish_id,
    needSummary: input?.needSummary || input?.need_summary,
    safeContactPreference: input?.safeContactPreference || input?.safe_contact_preference,
    riskScreen: input?.riskScreen || input?.risk_screen
  }, memberActor(principal));
  return {
    ...mapMemberTriageRequest(result, {includeNeed: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberTriageMinistries(database, principal, query, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:triage:read');
  rejectHebrewStorefront(storefrontKey);
  if (query != null && query !== '') {
    if (typeof query !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9 .:-]{0,79}$/.test(query)) {
      fail(400, 'Ministry query is invalid');
    }
  }
  const rows = await database.prepare(
    `SELECT id,public_slug,parish_id,display_name,service_area,capacity_note,verified_at,status
     FROM ministry_profiles WHERE status='PUBLISHED' ORDER BY display_name,id LIMIT 20`
  ).all();
  const needle = typeof query === 'string' ? query.normalize('NFKC').trim().toLowerCase() : '';
  const items = (rows.results || [])
    .filter((row) => {
      if (!needle) return true;
      return `${row.display_name} ${row.public_slug} ${row.service_area}`.toLowerCase().includes(needle);
    })
    .map((row) => mapMemberTriageMinistry(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...triageFlags(),
    items
  };
}

export async function getMemberTriageMinistry(database, principal, ministryId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:triage:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(ministryId, 'Ministry');
  const listed = await listMemberTriageMinistries(database, principal);
  const found = (listed.items || []).find((item) => item.ministry_id === wanted);
  if (!found) fail(404, 'Ministry profile not found');
  return {state: 'ready', ...found};
}

export async function publishMemberTriageMinistry(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:triage:publish');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  let result;
  try {
    result = await publishMinistryProfile(database, {
      requestId: input?.requestId,
      publicSlug: input?.publicSlug || input?.public_slug,
      parishId: input?.parishId || input?.parish_id,
      displayName: input?.displayName || input?.display_name,
      serviceArea: input?.serviceArea || input?.service_area,
      capacityNote: input?.capacityNote || input?.capacity_note,
      verifiedAt: input?.verifiedAt || input?.verified_at
    }, memberActor(principal));
  } catch (error) {
    if (error?.status) throw error;
    if (String(error).includes('UNIQUE')) fail(409, 'Ministry profile already exists');
    throw error;
  }
  return {
    ...mapMemberTriageMinistry(result),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberTriageDecisions(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:triage:read');
  rejectHebrewStorefront(storefrontKey);
  const owner = (principal.roles || []).includes('OWNER_SUPERADMIN');
  const rows = owner
    ? await database.prepare(
      `SELECT id,request_id,ministry_id,status
       FROM triage_decisions ORDER BY created_at DESC,id ASC LIMIT 20`
    ).all()
    : await database.prepare(
      `SELECT d.id,d.request_id,d.ministry_id,d.status
       FROM triage_decisions d
       JOIN assistance_triage_requests r ON r.id=d.request_id
       WHERE r.requester_subject=? ORDER BY d.created_at DESC,d.id ASC LIMIT 20`
    ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberTriageDecision(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...triageFlags(),
    items
  };
}

export async function getMemberTriageDecision(database, principal, decisionId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:triage:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(decisionId, 'Decision');
  const owner = (principal.roles || []).includes('OWNER_SUPERADMIN');
  const row = owner
    ? await database.prepare(
      `SELECT id,request_id,ministry_id,rationale,status
       FROM triage_decisions WHERE id=?`
    ).bind(wanted).first()
    : await database.prepare(
      `SELECT d.id,d.request_id,d.ministry_id,d.rationale,d.status
       FROM triage_decisions d
       JOIN assistance_triage_requests r ON r.id=d.request_id
       WHERE d.id=? AND r.requester_subject=?`
    ).bind(wanted, principal.subject).first();
  if (!row) fail(404, 'Triage decision not found');
  return {state: 'ready', ...mapMemberTriageDecision(row, {includeRationale: true})};
}

export async function recordMemberTriageDecision(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:triage:publish');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  const result = await recordTriageDecision(database, {
    requestId: input?.requestId,
    triageRequestId: input?.triageRequestId || input?.triage_request_id,
    ministryId: input?.ministryId || input?.ministry_id,
    rationale: input?.rationale,
    autonomous: input?.autonomous === true
  }, memberActor(principal));
  return {
    ...mapMemberTriageDecision(result, {includeRationale: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberTriageReferrals(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:triage:read');
  rejectHebrewStorefront(storefrontKey);
  const owner = (principal.roles || []).includes('OWNER_SUPERADMIN');
  const rows = owner
    ? await database.prepare(
      `SELECT id,request_id,ministry_id,consent_version,status
       FROM assistance_triage_referrals ORDER BY created_at DESC,id ASC LIMIT 20`
    ).all()
    : await database.prepare(
      `SELECT f.id,f.request_id,f.ministry_id,f.consent_version,f.status
       FROM assistance_triage_referrals f
       JOIN assistance_triage_requests r ON r.id=f.request_id
       WHERE r.requester_subject=? ORDER BY f.created_at DESC,f.id ASC LIMIT 20`
    ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberTriageReferral(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...triageFlags(),
    items
  };
}

export async function getMemberTriageReferral(database, principal, referralId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:triage:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(referralId, 'Referral');
  const owner = (principal.roles || []).includes('OWNER_SUPERADMIN');
  const row = owner
    ? await database.prepare(
      `SELECT id,request_id,ministry_id,consent_version,shared_fields_json,status
       FROM assistance_triage_referrals WHERE id=?`
    ).bind(wanted).first()
    : await database.prepare(
      `SELECT f.id,f.request_id,f.ministry_id,f.consent_version,f.shared_fields_json,f.status
       FROM assistance_triage_referrals f
       JOIN assistance_triage_requests r ON r.id=f.request_id
       WHERE f.id=? AND r.requester_subject=?`
    ).bind(wanted, principal.subject).first();
  if (!row) fail(404, 'Assistance referral not found');
  return {state: 'ready', ...mapMemberTriageReferral(row, {includeShared: true})};
}

export async function createMemberTriageReferral(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:triage:publish');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  const result = await createAssistanceReferral(database, {
    requestId: input?.requestId,
    triageRequestId: input?.triageRequestId || input?.triage_request_id,
    ministryId: input?.ministryId || input?.ministry_id,
    consentVersion: input?.consentVersion || input?.consent_version,
    sharedFields: input?.sharedFields || input?.shared_fields
  }, memberActor(principal));
  return {
    ...mapMemberTriageReferral(result, {includeShared: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function decideMemberTriageReferral(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:triage:request');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  const result = await decideAssistanceReferral(database, {
    requestId: input?.requestId,
    referralId: input?.referralId || input?.referral_id,
    decision: input?.decision
  }, memberActor(principal));
  return {
    ...mapMemberTriageReferral(result, {includeShared: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

const ACCOMMODATE_LEGAL_PLACEHOLDER = 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.';

function accommodateFlags() {
  return {
    storefront_key: 'CATHOLIC_CHRISTIAN',
    self: true,
    live: false,
    faith_inferred: false,
    hebrew_invented: false,
    faith_scope: 'CATHOLIC',
    public: false,
    private: true,
    diagnosis_captured: false,
    diagnosis_inferred: false,
    ai_decision: false,
    autonomous: false,
    autonomous_theology: false,
    teaching_authority: false,
    live_email: false,
    email_sent: false,
    live_payment: false,
    kyc_live: false,
    file_uploaded: false,
    live_storage: false,
    dispatch_promised: false,
    legal_copy: ACCOMMODATE_LEGAL_PLACEHOLDER,
    legal_copy_status: 'INFORMATIONAL_ONLY'
  };
}

function mapMemberAccommodateProfile(row, {includeDetail = false} = {}) {
  const mapped = {
    profile_id: row.profile_id || row.id,
    consent_version: row.consent_version,
    diagnosis_captured: false,
    status: row.status,
    ...accommodateFlags()
  };
  if (includeDetail) {
    mapped.preferences_summary = row.preferences_summary;
    mapped.barriers_summary = row.barriers_summary;
  }
  return mapped;
}

function mapMemberAccommodateRequest(row, {includeSummary = false} = {}) {
  const mapped = {
    accommodation_request_id: row.accommodation_request_id || row.id,
    profile_id: row.profile_id,
    org_id: row.org_id,
    status: row.status,
    ...accommodateFlags()
  };
  if (includeSummary) mapped.request_summary = row.request_summary;
  return mapped;
}

function mapMemberAccommodatePlan(row, {includeReason = false} = {}) {
  const mapped = {
    plan_id: row.plan_id || row.id,
    accommodation_request_id: row.accommodation_request_id || row.request_id,
    decision: row.decision,
    timeline_summary: row.timeline_summary,
    autonomous: false,
    appeal_available: true,
    status: row.status,
    ...accommodateFlags()
  };
  if (includeReason) mapped.reason_summary = row.reason_summary;
  return mapped;
}

function mapMemberAccommodateResource(row) {
  return {
    resource_id: row.resource_id || row.id,
    public_slug: row.public_slug,
    title: row.title,
    topic_label: row.topic_label,
    format_label: row.format_label,
    accessibility_metadata: row.accessibility_metadata,
    version_label: row.version_label,
    rights_status: row.rights_status,
    status: row.status,
    ...accommodateFlags(),
    public: false,
    private: false
  };
}

export async function listMemberAccommodateProfiles(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:accommodate:read');
  rejectHebrewStorefront(storefrontKey);
  const owner = (principal.roles || []).includes('OWNER_SUPERADMIN');
  const rows = owner
    ? await database.prepare(
      `SELECT id,consent_version,status
       FROM disability_accessibility_profiles ORDER BY created_at DESC,id ASC LIMIT 20`
    ).all()
    : await database.prepare(
      `SELECT id,consent_version,status
       FROM disability_accessibility_profiles WHERE owner_subject=? ORDER BY created_at DESC,id ASC LIMIT 20`
    ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberAccommodateProfile(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...accommodateFlags(),
    items
  };
}

export async function getMemberAccommodateProfile(database, principal, profileId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:accommodate:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(profileId, 'Profile');
  const owner = (principal.roles || []).includes('OWNER_SUPERADMIN');
  const row = owner
    ? await database.prepare(
      `SELECT id,preferences_summary,barriers_summary,consent_version,status
       FROM disability_accessibility_profiles WHERE id=?`
    ).bind(wanted).first()
    : await database.prepare(
      `SELECT id,preferences_summary,barriers_summary,consent_version,status
       FROM disability_accessibility_profiles WHERE id=? AND owner_subject=?`
    ).bind(wanted, principal.subject).first();
  if (!row) fail(404, 'Accessibility profile not found');
  return {state: 'ready', ...mapMemberAccommodateProfile(row, {includeDetail: true})};
}

export async function createMemberAccommodateProfile(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:accommodate:request');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  const result = await createAccessibilityProfile(database, {
    requestId: input?.requestId,
    preferencesSummary: input?.preferencesSummary || input?.preferences_summary,
    barriersSummary: input?.barriersSummary || input?.barriers_summary,
    consent: input?.consent === true,
    consentVersion: input?.consentVersion || input?.consent_version
  }, memberActor(principal));
  return {
    ...mapMemberAccommodateProfile(result, {includeDetail: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberAccommodateRequests(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:accommodate:read');
  rejectHebrewStorefront(storefrontKey);
  const owner = (principal.roles || []).includes('OWNER_SUPERADMIN');
  const rows = owner
    ? await database.prepare(
      `SELECT id,profile_id,org_id,status
       FROM disability_accommodation_requests ORDER BY created_at DESC,id ASC LIMIT 20`
    ).all()
    : await database.prepare(
      `SELECT id,profile_id,org_id,status
       FROM disability_accommodation_requests WHERE owner_subject=? ORDER BY created_at DESC,id ASC LIMIT 20`
    ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberAccommodateRequest(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...accommodateFlags(),
    items
  };
}

export async function getMemberAccommodateRequest(database, principal, requestId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:accommodate:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(requestId, 'Accommodation request');
  const owner = (principal.roles || []).includes('OWNER_SUPERADMIN');
  const row = owner
    ? await database.prepare(
      `SELECT id,profile_id,org_id,request_summary,status
       FROM disability_accommodation_requests WHERE id=?`
    ).bind(wanted).first()
    : await database.prepare(
      `SELECT id,profile_id,org_id,request_summary,status
       FROM disability_accommodation_requests WHERE id=? AND owner_subject=?`
    ).bind(wanted, principal.subject).first();
  if (!row) fail(404, 'Accommodation request not found');
  return {state: 'ready', ...mapMemberAccommodateRequest(row, {includeSummary: true})};
}

export async function submitMemberAccommodateRequest(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:accommodate:request');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  const result = await submitDisabilityAccommodationRequest(database, {
    requestId: input?.requestId,
    profileId: input?.profileId || input?.profile_id,
    orgId: input?.orgId || input?.org_id,
    requestSummary: input?.requestSummary || input?.request_summary
  }, memberActor(principal));
  return {
    ...mapMemberAccommodateRequest(result, {includeSummary: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberAccommodatePlans(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:accommodate:read');
  rejectHebrewStorefront(storefrontKey);
  const owner = (principal.roles || []).includes('OWNER_SUPERADMIN');
  const rows = owner
    ? await database.prepare(
      `SELECT id,request_id,decision,timeline_summary,status
       FROM disability_accommodation_plans ORDER BY created_at DESC,id ASC LIMIT 20`
    ).all()
    : await database.prepare(
      `SELECT p.id,p.request_id,p.decision,p.timeline_summary,p.status
       FROM disability_accommodation_plans p
       JOIN disability_accommodation_requests r ON r.id=p.request_id
       WHERE r.owner_subject=? ORDER BY p.created_at DESC,p.id ASC LIMIT 20`
    ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberAccommodatePlan(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...accommodateFlags(),
    items
  };
}

export async function getMemberAccommodatePlan(database, principal, planId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:accommodate:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(planId, 'Plan');
  const owner = (principal.roles || []).includes('OWNER_SUPERADMIN');
  const row = owner
    ? await database.prepare(
      `SELECT id,request_id,decision,reason_summary,timeline_summary,status
       FROM disability_accommodation_plans WHERE id=?`
    ).bind(wanted).first()
    : await database.prepare(
      `SELECT p.id,p.request_id,p.decision,p.reason_summary,p.timeline_summary,p.status
       FROM disability_accommodation_plans p
       JOIN disability_accommodation_requests r ON r.id=p.request_id
       WHERE p.id=? AND r.owner_subject=?`
    ).bind(wanted, principal.subject).first();
  if (!row) fail(404, 'Accommodation plan not found');
  return {state: 'ready', ...mapMemberAccommodatePlan(row, {includeReason: true})};
}

export async function recordMemberAccommodatePlan(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:accommodate:publish');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  const result = await recordAccommodationPlan(database, {
    requestId: input?.requestId,
    accommodationRequestId: input?.accommodationRequestId || input?.accommodation_request_id,
    decision: input?.decision,
    reasonSummary: input?.reasonSummary || input?.reason_summary,
    timelineSummary: input?.timelineSummary || input?.timeline_summary,
    autonomous: input?.autonomous === true
  }, memberActor(principal));
  return {
    ...mapMemberAccommodatePlan(result, {includeReason: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function appealMemberAccommodateDecision(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:accommodate:request');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  const result = await appealAccommodationDecision(database, {
    requestId: input?.requestId,
    accommodationRequestId: input?.accommodationRequestId || input?.accommodation_request_id,
    reasonSummary: input?.reasonSummary || input?.reason_summary
  }, memberActor(principal));
  return {
    ...mapMemberAccommodateRequest(result, {includeSummary: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberAccommodateResources(database, principal, query, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:accommodate:read');
  rejectHebrewStorefront(storefrontKey);
  if (query != null && query !== '') {
    if (typeof query !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9 .:-]{0,79}$/.test(query)) {
      fail(400, 'Resource query is invalid');
    }
  }
  const listed = await listAdaptedResources(database, {});
  const needle = typeof query === 'string' ? query.normalize('NFKC').trim().toLowerCase() : '';
  const items = (listed.items || [])
    .filter((row) => {
      if (!needle) return true;
      return `${row.title} ${row.public_slug} ${row.format_label} ${row.topic_label}`.toLowerCase().includes(needle);
    })
    .map((row) => mapMemberAccommodateResource(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...accommodateFlags(),
    public: false,
    private: false,
    items
  };
}

export async function getMemberAccommodateResource(database, principal, resourceId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:accommodate:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(resourceId, 'Resource');
  const listed = await listMemberAccommodateResources(database, principal);
  const found = (listed.items || []).find((item) => item.resource_id === wanted);
  if (!found) fail(404, 'Adapted resource not found');
  return {state: 'ready', ...found};
}

export async function publishMemberAccommodateResource(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:accommodate:publish');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  let result;
  try {
    result = await publishAdaptedResource(database, {
      requestId: input?.requestId,
      publicSlug: input?.publicSlug || input?.public_slug,
      title: input?.title,
      topicLabel: input?.topicLabel || input?.topic_label,
      formatLabel: input?.formatLabel || input?.format_label,
      accessibilityMetadata: input?.accessibilityMetadata || input?.accessibility_metadata,
      versionLabel: input?.versionLabel || input?.version_label,
      rightsStatus: input?.rightsStatus || input?.rights_status
    }, memberActor(principal));
  } catch (error) {
    if (error?.status) throw error;
    if (String(error).includes('UNIQUE')) fail(409, 'Adapted resource already exists');
    throw error;
  }
  return {
    ...mapMemberAccommodateResource(result),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

const FINANCE_LEGAL_PLACEHOLDER = 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.';

function financeFlags() {
  return {
    storefront_key: 'CATHOLIC_CHRISTIAN',
    self: true,
    live: false,
    faith_inferred: false,
    hebrew_invented: false,
    faith_scope: 'CATHOLIC',
    public: false,
    private: true,
    money_moved: false,
    live_payment: false,
    payments_enabled: false,
    kyc_live: false,
    live_email: false,
    email_sent: false,
    file_uploaded: false,
    live_storage: false,
    autonomous: false,
    autonomous_theology: false,
    teaching_authority: false,
    automated_accusation: false,
    automated_action: false,
    silent_move_allowed: false,
    legal_copy: FINANCE_LEGAL_PLACEHOLDER,
    legal_copy_status: 'INFORMATIONAL_ONLY'
  };
}

function mapMemberFinanceBatch(row, {includeChecksum = false, includeTransactions = false} = {}) {
  const mapped = {
    batch_id: row.batch_id || row.id,
    org_id: row.org_id,
    period_label: row.period_label,
    status: row.status,
    ...financeFlags()
  };
  if (includeChecksum) mapped.source_checksum = row.source_checksum;
  if (includeTransactions) mapped.transactions = row.transactions || [];
  return mapped;
}

function mapMemberFinanceReport(row, {includeTotals = false} = {}) {
  const mapped = {
    report_id: row.report_id || row.id,
    batch_id: row.batch_id,
    org_id: row.org_id,
    review_status: row.review_status,
    ...financeFlags()
  };
  if (includeTotals) {
    mapped.total_inflow_cents = row.total_inflow_cents;
    mapped.total_outflow_cents = row.total_outflow_cents;
    mapped.variance_cents = row.variance_cents;
    mapped.source_checksum = row.source_checksum;
  }
  return mapped;
}

function mapMemberFinanceAnomaly(row, {includeRationale = false} = {}) {
  const mapped = {
    anomaly_id: row.anomaly_id || row.id,
    org_id: row.org_id,
    transaction_id: row.transaction_id,
    rule_version: row.rule_version,
    conclusive: false,
    status: row.status,
    ...financeFlags()
  };
  if (includeRationale) {
    mapped.rationale = row.rationale;
    if (row.explanation) mapped.explanation = row.explanation;
  }
  return mapped;
}

function mapMemberFinanceFund(row, {includeRestriction = false, includeActivity = false} = {}) {
  const mapped = {
    fund_id: row.fund_id || row.id,
    org_id: row.org_id,
    public_slug: row.public_slug,
    title: row.title,
    restriction_version: row.restriction_version,
    status: row.status,
    ...financeFlags()
  };
  if (includeRestriction) mapped.restriction_summary = row.restriction_summary;
  if (includeActivity) {
    mapped.activity = row.activity || [];
    mapped.balance_cents = row.balance_cents;
    mapped.mismatch_review_required = Boolean(row.mismatch_review_required);
  }
  return mapped;
}

export async function listMemberFinanceBatches(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:finance:read');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,org_id,period_label,status
     FROM financial_import_batches ORDER BY created_at DESC,id ASC LIMIT 20`
  ).all();
  const items = (rows.results || []).map((row) => mapMemberFinanceBatch(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...financeFlags(),
    items
  };
}

export async function getMemberFinanceBatch(database, principal, batchId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:finance:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(batchId, 'Batch');
  const row = await database.prepare(
    `SELECT id,org_id,period_label,source_checksum,status
     FROM financial_import_batches WHERE id=?`
  ).bind(wanted).first();
  if (!row) fail(404, 'Financial import batch not found');
  const txns = await database.prepare(
    `SELECT id AS transaction_id,direction,amount_cents,memo,fund_id
     FROM financial_transactions WHERE batch_id=? ORDER BY created_at,id`
  ).bind(wanted).all();
  return {
    state: 'ready',
    ...mapMemberFinanceBatch({...row, transactions: txns.results || []}, {
      includeChecksum: true,
      includeTransactions: true
    })
  };
}

export async function importMemberFinanceBatch(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:finance:publish');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  const transactions = Array.isArray(input?.transactions)
    ? input.transactions.map((row) => ({
      direction: row?.direction,
      amountCents: row?.amountCents ?? row?.amount_cents,
      memo: row?.memo,
      fundId: row?.fundId ?? row?.fund_id
    }))
    : input?.transactions;
  const result = await importFinancialBatch(database, {
    requestId: input?.requestId,
    orgId: input?.orgId || input?.org_id,
    periodLabel: input?.periodLabel || input?.period_label,
    sourceChecksum: input?.sourceChecksum || input?.source_checksum,
    transactions
  }, memberActor(principal));
  return {
    ...mapMemberFinanceBatch(result, {includeChecksum: true, includeTransactions: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberFinanceReports(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:finance:read');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,batch_id,org_id,review_status
     FROM financial_reports ORDER BY created_at DESC,id ASC LIMIT 20`
  ).all();
  const items = (rows.results || []).map((row) => mapMemberFinanceReport(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...financeFlags(),
    items
  };
}

export async function getMemberFinanceReport(database, principal, reportId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:finance:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(reportId, 'Report');
  const row = await database.prepare(
    `SELECT r.id,r.batch_id,r.org_id,r.total_inflow_cents,r.total_outflow_cents,r.variance_cents,r.review_status,
            b.source_checksum
     FROM financial_reports r
     JOIN financial_import_batches b ON b.id=r.batch_id
     WHERE r.id=?`
  ).bind(wanted).first();
  if (!row) fail(404, 'Financial report not found');
  return {state: 'ready', ...mapMemberFinanceReport(row, {includeTotals: true})};
}

export async function createMemberFinanceReport(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:finance:publish');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  if (input?.autonomous === true) fail(400, 'AI may not approve financial reports');
  const result = await createFinancialReport(database, {
    requestId: input?.requestId,
    batchId: input?.batchId || input?.batch_id,
    expectedInflowCents: input?.expectedInflowCents ?? input?.expected_inflow_cents,
    expectedOutflowCents: input?.expectedOutflowCents ?? input?.expected_outflow_cents
  }, memberActor(principal));
  return {
    ...mapMemberFinanceReport(result, {includeTotals: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberFinanceAnomalies(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:finance:read');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,org_id,transaction_id,rule_version,status
     FROM financial_anomaly_candidates ORDER BY created_at DESC,id ASC LIMIT 20`
  ).all();
  const items = (rows.results || []).map((row) => mapMemberFinanceAnomaly(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...financeFlags(),
    items
  };
}

export async function getMemberFinanceAnomaly(database, principal, anomalyId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:finance:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(anomalyId, 'Anomaly');
  const row = await database.prepare(
    `SELECT id,org_id,transaction_id,rule_version,rationale,status
     FROM financial_anomaly_candidates WHERE id=?`
  ).bind(wanted).first();
  if (!row) fail(404, 'Financial anomaly not found');
  return {state: 'ready', ...mapMemberFinanceAnomaly(row, {includeRationale: true})};
}

export async function flagMemberFinanceAnomaly(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:finance:publish');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  if (input?.autonomous === true) fail(400, 'AI may not accuse financial anomalies');
  const result = await flagFinancialAnomaly(database, {
    requestId: input?.requestId,
    transactionId: input?.transactionId || input?.transaction_id,
    ruleVersion: input?.ruleVersion || input?.rule_version,
    rationale: input?.rationale
  }, memberActor(principal));
  return {
    ...mapMemberFinanceAnomaly(result, {includeRationale: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function resolveMemberFinanceAnomaly(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:finance:publish');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  if (input?.autonomous === true) fail(400, 'AI may not resolve financial anomalies');
  const result = await resolveFinancialAnomaly(database, {
    requestId: input?.requestId,
    anomalyId: input?.anomalyId || input?.anomaly_id,
    decision: input?.decision,
    explanation: input?.explanation
  }, memberActor(principal));
  return {
    ...mapMemberFinanceAnomaly(result, {includeRationale: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberFinanceFunds(database, principal, query, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:finance:read');
  rejectHebrewStorefront(storefrontKey);
  if (query != null && query !== '') {
    if (typeof query !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9 .:-]{0,79}$/.test(query)) {
      fail(400, 'Fund query is invalid');
    }
  }
  const rows = await database.prepare(
    `SELECT id,org_id,public_slug,title,restriction_version,status
     FROM designated_funds WHERE status='ACTIVE' ORDER BY title,id ASC LIMIT 20`
  ).all();
  const needle = typeof query === 'string' ? query.normalize('NFKC').trim().toLowerCase() : '';
  const items = (rows.results || [])
    .filter((row) => {
      if (!needle) return true;
      return `${row.title} ${row.public_slug}`.toLowerCase().includes(needle);
    })
    .map((row) => mapMemberFinanceFund(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...financeFlags(),
    items
  };
}

export async function getMemberFinanceFund(database, principal, fundId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:finance:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(fundId, 'Fund');
  const row = await database.prepare(
    `SELECT id,org_id,public_slug,title,restriction_version,restriction_summary,status
     FROM designated_funds WHERE id=?`
  ).bind(wanted).first();
  if (!row) fail(404, 'Designated fund not found');
  const txns = await database.prepare(
    `SELECT id AS transaction_id,direction,amount_cents,memo,batch_id
     FROM financial_transactions WHERE fund_id=? ORDER BY created_at,id`
  ).bind(wanted).all();
  let inflow = 0;
  let outflow = 0;
  const activity = txns.results || [];
  for (const txn of activity) {
    if (txn.direction === 'INFLOW') inflow += txn.amount_cents;
    else outflow += txn.amount_cents;
  }
  return {
    state: 'ready',
    ...mapMemberFinanceFund({
      ...row,
      activity,
      balance_cents: inflow - outflow,
      mismatch_review_required: activity.some((txn) => !txn.batch_id)
    }, {includeRestriction: true, includeActivity: true})
  };
}

export async function registerMemberFinanceFund(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:finance:publish');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  let result;
  try {
    result = await registerDesignatedFund(database, {
      requestId: input?.requestId,
      orgId: input?.orgId || input?.org_id,
      publicSlug: input?.publicSlug || input?.public_slug,
      title: input?.title,
      restrictionVersion: input?.restrictionVersion || input?.restriction_version,
      restrictionSummary: input?.restrictionSummary || input?.restriction_summary
    }, memberActor(principal));
  } catch (error) {
    if (error?.status) throw error;
    if (String(error).includes('UNIQUE')) fail(409, 'Designated fund already exists');
    throw error;
  }
  return {
    ...mapMemberFinanceFund(result, {includeRestriction: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

const ECUMENICAL_LEGAL_PLACEHOLDER = 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.';

function ecumenicalFlags() {
  return {
    storefront_key: 'CATHOLIC_CHRISTIAN',
    self: true,
    live: false,
    faith_inferred: false,
    hebrew_invented: false,
    faith_scope: 'CATHOLIC',
    public: false,
    private: true,
    ranking_or_merge: false,
    autonomous: false,
    autonomous_theology: false,
    teaching_authority: false,
    live_email: false,
    email_sent: false,
    live_payment: false,
    kyc_live: false,
    file_uploaded: false,
    live_storage: false,
    legal_copy: ECUMENICAL_LEGAL_PLACEHOLDER,
    legal_copy_status: 'INFORMATIONAL_ONLY'
  };
}

function parseTraditions(value) {
  if (Array.isArray(value)) return value;
  if (typeof value !== 'string') return [];
  try { return JSON.parse(value); } catch { return []; }
}

function mapMemberEcumenicalProject(row, {includeSummary = false} = {}) {
  const mapped = {
    project_id: row.project_id || row.id,
    title: row.title,
    traditions: parseTraditions(row.traditions || row.traditions_json),
    status: row.status,
    ...ecumenicalFlags()
  };
  if (includeSummary) mapped.topic_summary = row.topic_summary;
  return mapped;
}

function mapMemberEcumenicalSource(row) {
  return {
    source_id: row.source_id || row.id,
    public_slug: row.public_slug,
    tradition_label: row.tradition_label,
    title: row.title,
    issuer_label: row.issuer_label,
    edition_label: row.edition_label,
    locator: row.locator,
    verified: true,
    status: row.status,
    ...ecumenicalFlags(),
    public: false,
    private: false
  };
}

function mapMemberEcumenicalReview(row, {includeRationale = false} = {}) {
  const mapped = {
    review_id: row.review_id || row.id,
    project_id: row.project_id,
    tradition_scope: row.tradition_scope,
    decision: row.decision,
    project_status: row.project_status,
    publication_allowed: row.publication_allowed ?? row.decision !== 'OBJECT',
    status: row.status || 'RECORDED',
    ...ecumenicalFlags()
  };
  if (includeRationale) mapped.rationale = row.rationale;
  return mapped;
}

export async function listMemberEcumenicalProjects(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:ecumenical:read');
  rejectHebrewStorefront(storefrontKey);
  const owner = (principal.roles || []).includes('OWNER_SUPERADMIN');
  const rows = owner
    ? await database.prepare(
      `SELECT id,title,traditions_json,status
       FROM ecumenical_projects ORDER BY created_at DESC,id ASC LIMIT 20`
    ).all()
    : await database.prepare(
      `SELECT id,title,traditions_json,status
       FROM ecumenical_projects WHERE owner_subject=? ORDER BY created_at DESC,id ASC LIMIT 20`
    ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberEcumenicalProject(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...ecumenicalFlags(),
    items
  };
}

export async function getMemberEcumenicalProject(database, principal, projectId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:ecumenical:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(projectId, 'Project');
  const owner = (principal.roles || []).includes('OWNER_SUPERADMIN');
  const row = owner
    ? await database.prepare(
      `SELECT id,title,topic_summary,traditions_json,status
       FROM ecumenical_projects WHERE id=?`
    ).bind(wanted).first()
    : await database.prepare(
      `SELECT id,title,topic_summary,traditions_json,status
       FROM ecumenical_projects WHERE id=? AND owner_subject=?`
    ).bind(wanted, principal.subject).first();
  if (!row) fail(404, 'Ecumenical project not found');
  return {state: 'ready', ...mapMemberEcumenicalProject(row, {includeSummary: true})};
}

export async function openMemberEcumenicalProject(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:ecumenical:research');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  if (input?.autonomous === true) fail(400, 'AI may not rank or merge traditions');
  const result = await openEcumenicalProject(database, {
    requestId: input?.requestId,
    title: input?.title,
    topicSummary: input?.topicSummary || input?.topic_summary,
    traditions: input?.traditions
  }, memberActor(principal));
  return {
    ...mapMemberEcumenicalProject(result, {includeSummary: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberEcumenicalSources(database, principal, query, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:ecumenical:read');
  rejectHebrewStorefront(storefrontKey);
  if (query != null && query !== '') {
    if (typeof query !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9 .:-]{0,79}$/.test(query)) {
      fail(400, 'Source query is invalid');
    }
  }
  const listed = await listEcumenicalSources(database, {q: query});
  const items = (listed.items || []).map((row) => mapMemberEcumenicalSource(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...ecumenicalFlags(),
    public: false,
    private: false,
    items
  };
}

export async function getMemberEcumenicalSource(database, principal, sourceId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:ecumenical:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(sourceId, 'Source');
  const listed = await listMemberEcumenicalSources(database, principal);
  const found = (listed.items || []).find((item) => item.source_id === wanted);
  if (!found) fail(404, 'Ecumenical source not found');
  return {state: 'ready', ...found};
}

export async function publishMemberEcumenicalSource(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:ecumenical:publish');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  let result;
  try {
    result = await publishEcumenicalSource(database, {
      requestId: input?.requestId,
      publicSlug: input?.publicSlug || input?.public_slug,
      traditionLabel: input?.traditionLabel || input?.tradition_label,
      title: input?.title,
      issuerLabel: input?.issuerLabel || input?.issuer_label,
      editionLabel: input?.editionLabel || input?.edition_label,
      locator: input?.locator,
      verified: input?.verified === true
    }, memberActor(principal));
  } catch (error) {
    if (error?.status) throw error;
    if (String(error).includes('UNIQUE')) fail(409, 'Ecumenical source already exists');
    throw error;
  }
  return {
    ...mapMemberEcumenicalSource(result),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberEcumenicalReviews(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:ecumenical:read');
  rejectHebrewStorefront(storefrontKey);
  const owner = (principal.roles || []).includes('OWNER_SUPERADMIN');
  const rows = owner
    ? await database.prepare(
      `SELECT r.id,r.project_id,r.tradition_scope,r.decision,r.status,p.status AS project_status
       FROM ecumenical_reviews r
       JOIN ecumenical_projects p ON p.id=r.project_id
       ORDER BY r.created_at DESC,r.id ASC LIMIT 20`
    ).all()
    : await database.prepare(
      `SELECT r.id,r.project_id,r.tradition_scope,r.decision,r.status,p.status AS project_status
       FROM ecumenical_reviews r
       JOIN ecumenical_projects p ON p.id=r.project_id
       WHERE r.reviewer_subject=? OR p.owner_subject=?
       ORDER BY r.created_at DESC,r.id ASC LIMIT 20`
    ).bind(principal.subject, principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberEcumenicalReview(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...ecumenicalFlags(),
    items
  };
}

export async function getMemberEcumenicalReview(database, principal, reviewId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:ecumenical:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(reviewId, 'Review');
  const owner = (principal.roles || []).includes('OWNER_SUPERADMIN');
  const row = owner
    ? await database.prepare(
      `SELECT r.id,r.project_id,r.tradition_scope,r.decision,r.rationale,r.status,p.status AS project_status
       FROM ecumenical_reviews r
       JOIN ecumenical_projects p ON p.id=r.project_id
       WHERE r.id=?`
    ).bind(wanted).first()
    : await database.prepare(
      `SELECT r.id,r.project_id,r.tradition_scope,r.decision,r.rationale,r.status,p.status AS project_status
       FROM ecumenical_reviews r
       JOIN ecumenical_projects p ON p.id=r.project_id
       WHERE r.id=? AND (r.reviewer_subject=? OR p.owner_subject=?)`
    ).bind(wanted, principal.subject, principal.subject).first();
  if (!row) fail(404, 'Ecumenical review not found');
  return {state: 'ready', ...mapMemberEcumenicalReview(row, {includeRationale: true})};
}

export async function recordMemberEcumenicalReview(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:ecumenical:research');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  if (input?.autonomous === true) fail(400, 'AI may not record ecumenical reviews');
  const result = await recordEcumenicalReview(database, {
    requestId: input?.requestId,
    projectId: input?.projectId || input?.project_id,
    traditionScope: input?.traditionScope || input?.tradition_scope,
    decision: input?.decision,
    rationale: input?.rationale
  }, memberActor(principal));
  return {
    ...mapMemberEcumenicalReview(result, {includeRationale: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

const LITERACY_LEGAL_PLACEHOLDER = 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.';

function literacyFlags() {
  return {
    storefront_key: 'CATHOLIC_CHRISTIAN',
    self: true,
    live: false,
    faith_inferred: false,
    hebrew_invented: false,
    faith_scope: 'CATHOLIC',
    public: false,
    private: true,
    synthetic_only: true,
    conformity_score: null,
    autonomous: false,
    autonomous_theology: false,
    teaching_authority: false,
    live_email: false,
    email_sent: false,
    live_payment: false,
    kyc_live: false,
    file_uploaded: false,
    live_storage: false,
    legal_copy: LITERACY_LEGAL_PLACEHOLDER,
    legal_copy_status: 'INFORMATIONAL_ONLY'
  };
}

function rejectLiteracyAutonomy(input) {
  if (input?.autonomous === true || input?.autonomous_theology === true) {
    fail(400, 'AI may not author or grade Catholic AI literacy');
  }
  if (input?.conformityScore != null || input?.conformity_score != null) {
    fail(400, 'Conformity scores are not stored');
  }
}

function mapMemberLiteracyCourse(row, {includeSummaries = false} = {}) {
  const mapped = {
    course_id: row.course_id || row.id,
    public_slug: row.public_slug,
    title: row.title,
    status: row.status,
    ...literacyFlags(),
    public: true,
    private: false
  };
  if (includeSummaries) {
    mapped.objectives_summary = row.objectives_summary;
    mapped.sources_summary = row.sources_summary;
  }
  return mapped;
}

function mapMemberLiteracyLesson(row, {includeSummaries = false} = {}) {
  const mapped = {
    lesson_id: row.lesson_id || row.id,
    course_id: row.course_id,
    lesson_order: row.lesson_order,
    title: row.title,
    status: row.status,
    ...literacyFlags(),
    public: true,
    private: false
  };
  if (includeSummaries) {
    mapped.content_summary = row.content_summary;
    mapped.ethical_limits_summary = row.ethical_limits_summary;
  }
  return mapped;
}

function mapMemberLiteracyExercise(row, {includeScenario = false} = {}) {
  const mapped = {
    exercise_id: row.exercise_id || row.id,
    lesson_id: row.lesson_id,
    title: row.title,
    synthetic_only: true,
    status: row.status,
    ...literacyFlags(),
    public: true,
    private: false
  };
  if (includeScenario) mapped.scenario_summary = row.scenario_summary;
  return mapped;
}

function mapMemberLiteracyAttempt(row, {includeCritique = false} = {}) {
  const mapped = {
    attempt_id: row.attempt_id || row.id,
    exercise_id: row.exercise_id,
    recognized_fabricated_citation: Boolean(row.recognized_fabricated_citation),
    conformity_score: null,
    private: true,
    status: row.status,
    ...literacyFlags()
  };
  if (includeCritique) {
    mapped.critique_summary = row.critique_summary;
    mapped.uncertainty_note = row.uncertainty_note;
  }
  return mapped;
}

export async function listMemberLiteracyCourses(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:literacy:read');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,public_slug,title,status
     FROM ai_literacy_courses WHERE status='PUBLISHED' ORDER BY created_at DESC,id ASC LIMIT 20`
  ).all();
  const items = (rows.results || []).map((row) => mapMemberLiteracyCourse(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...literacyFlags(),
    public: true,
    private: false,
    items
  };
}

export async function getMemberLiteracyCourse(database, principal, courseId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:literacy:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(courseId, 'Course');
  const row = await database.prepare(
    `SELECT id,public_slug,title,objectives_summary,sources_summary,status
     FROM ai_literacy_courses WHERE id=? AND status='PUBLISHED'`
  ).bind(wanted).first();
  if (!row) fail(404, 'AI literacy course not found');
  return {state: 'ready', ...mapMemberLiteracyCourse(row, {includeSummaries: true})};
}

export async function publishMemberLiteracyCourse(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:literacy:publish');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectLiteracyAutonomy(input);
  let result;
  try {
    result = await publishAiLiteracyCourse(database, {
      requestId: input?.requestId,
      publicSlug: input?.publicSlug || input?.public_slug,
      title: input?.title,
      objectivesSummary: input?.objectivesSummary || input?.objectives_summary,
      sourcesSummary: input?.sourcesSummary || input?.sources_summary
    }, memberActor(principal));
  } catch (error) {
    if (error?.status) throw error;
    if (String(error).includes('UNIQUE')) fail(409, 'AI literacy course already exists');
    throw error;
  }
  return {
    ...mapMemberLiteracyCourse(result, {includeSummaries: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberLiteracyLessons(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:literacy:read');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,course_id,lesson_order,title,status
     FROM ai_literacy_lessons WHERE status='PUBLISHED' ORDER BY course_id ASC,lesson_order ASC,id ASC LIMIT 20`
  ).all();
  const items = (rows.results || []).map((row) => mapMemberLiteracyLesson(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...literacyFlags(),
    public: true,
    private: false,
    items
  };
}

export async function getMemberLiteracyLesson(database, principal, lessonId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:literacy:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(lessonId, 'Lesson');
  const row = await database.prepare(
    `SELECT id,course_id,lesson_order,title,content_summary,ethical_limits_summary,status
     FROM ai_literacy_lessons WHERE id=? AND status='PUBLISHED'`
  ).bind(wanted).first();
  if (!row) fail(404, 'AI literacy lesson not found');
  return {state: 'ready', ...mapMemberLiteracyLesson(row, {includeSummaries: true})};
}

export async function publishMemberLiteracyLesson(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:literacy:publish');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectLiteracyAutonomy(input);
  let result;
  try {
    result = await publishAiLiteracyLesson(database, {
      requestId: input?.requestId,
      courseId: input?.courseId || input?.course_id,
      lessonOrder: input?.lessonOrder ?? input?.lesson_order,
      title: input?.title,
      contentSummary: input?.contentSummary || input?.content_summary,
      ethicalLimitsSummary: input?.ethicalLimitsSummary || input?.ethical_limits_summary
    }, memberActor(principal));
  } catch (error) {
    if (error?.status) throw error;
    if (String(error).includes('UNIQUE')) fail(409, 'AI literacy lesson already exists');
    throw error;
  }
  return {
    ...mapMemberLiteracyLesson(result, {includeSummaries: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberLiteracyExercises(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:literacy:read');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,lesson_id,title,synthetic_only,status
     FROM ai_literacy_exercises WHERE status='PUBLISHED' ORDER BY created_at DESC,id ASC LIMIT 20`
  ).all();
  const items = (rows.results || []).map((row) => mapMemberLiteracyExercise(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...literacyFlags(),
    public: true,
    private: false,
    items
  };
}

export async function getMemberLiteracyExercise(database, principal, exerciseId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:literacy:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(exerciseId, 'Exercise');
  const row = await database.prepare(
    `SELECT id,lesson_id,title,scenario_summary,synthetic_only,status
     FROM ai_literacy_exercises WHERE id=? AND status='PUBLISHED'`
  ).bind(wanted).first();
  if (!row) fail(404, 'AI literacy exercise not found');
  return {state: 'ready', ...mapMemberLiteracyExercise(row, {includeScenario: true})};
}

export async function publishMemberLiteracyExercise(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:literacy:publish');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectLiteracyAutonomy(input);
  if (input?.syntheticOnly === false || input?.synthetic_only === false) {
    fail(400, 'Exercises may use synthetic data only');
  }
  const result = await publishAiLiteracyExercise(database, {
    requestId: input?.requestId,
    lessonId: input?.lessonId || input?.lesson_id,
    title: input?.title,
    scenarioSummary: input?.scenarioSummary || input?.scenario_summary
  }, memberActor(principal));
  return {
    ...mapMemberLiteracyExercise(result, {includeScenario: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberLiteracyAttempts(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:literacy:read');
  rejectHebrewStorefront(storefrontKey);
  const owner = (principal.roles || []).includes('OWNER_SUPERADMIN');
  const rows = owner
    ? await database.prepare(
      `SELECT id,exercise_id,recognized_fabricated_citation,status
       FROM ai_literacy_attempts ORDER BY created_at DESC,id ASC LIMIT 20`
    ).all()
    : await database.prepare(
      `SELECT id,exercise_id,recognized_fabricated_citation,status
       FROM ai_literacy_attempts WHERE learner_subject=? ORDER BY created_at DESC,id ASC LIMIT 20`
    ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberLiteracyAttempt(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...literacyFlags(),
    items
  };
}

export async function getMemberLiteracyAttempt(database, principal, attemptId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:literacy:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(attemptId, 'Attempt');
  const owner = (principal.roles || []).includes('OWNER_SUPERADMIN');
  const row = owner
    ? await database.prepare(
      `SELECT id,exercise_id,critique_summary,uncertainty_note,recognized_fabricated_citation,status
       FROM ai_literacy_attempts WHERE id=?`
    ).bind(wanted).first()
    : await database.prepare(
      `SELECT id,exercise_id,critique_summary,uncertainty_note,recognized_fabricated_citation,status
       FROM ai_literacy_attempts WHERE id=? AND learner_subject=?`
    ).bind(wanted, principal.subject).first();
  if (!row) fail(404, 'AI literacy attempt not found');
  return {state: 'ready', ...mapMemberLiteracyAttempt(row, {includeCritique: true})};
}

export async function submitMemberLiteracyAttempt(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:literacy:learn');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectLiteracyAutonomy(input);
  const result = await submitAiLiteracyAttempt(database, {
    requestId: input?.requestId,
    exerciseId: input?.exerciseId || input?.exercise_id,
    critiqueSummary: input?.critiqueSummary || input?.critique_summary,
    uncertaintyNote: input?.uncertaintyNote || input?.uncertainty_note,
    recognizedFabricatedCitation: input?.recognizedFabricatedCitation ?? input?.recognized_fabricated_citation
  }, memberActor(principal));
  return {
    ...mapMemberLiteracyAttempt(result, {includeCritique: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

const INSTITUTE_LEGAL_PLACEHOLDER = 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.';

function instituteFlags() {
  return {
    storefront_key: 'CATHOLIC_CHRISTIAN',
    self: true,
    live: false,
    faith_inferred: false,
    hebrew_invented: false,
    faith_scope: 'CATHOLIC',
    public: false,
    private: true,
    file_uploaded: false,
    live_storage: false,
    self_published: false,
    autonomous: false,
    autonomous_theology: false,
    teaching_authority: false,
    live_email: false,
    email_sent: false,
    live_payment: false,
    kyc_live: false,
    legal_copy: INSTITUTE_LEGAL_PLACEHOLDER,
    legal_copy_status: 'INFORMATIONAL_ONLY'
  };
}

function rejectInstituteAutonomy(input) {
  if (input?.autonomous === true || input?.autonomous_theology === true) {
    fail(400, 'AI may not appraise or publish institute archives');
  }
  if (input?.selfPublish === true || input?.self_publish === true) {
    fail(400, 'Contributions cannot self-publish; archival appraisal is required');
  }
}

function isInstituteOwner(principal) {
  return (principal.roles || []).includes('OWNER_SUPERADMIN');
}

function mapMemberInstitute(row, {includeLabel = false} = {}) {
  const mapped = {
    institute_id: row.institute_id || row.id,
    public_slug: row.public_slug,
    name: row.name,
    status: row.status,
    ...instituteFlags(),
    public: true,
    private: false
  };
  if (includeLabel) mapped.community_label = row.community_label;
  return mapped;
}

function mapMemberInstituteCollection(row, {includeScope = false} = {}) {
  const mapped = {
    collection_id: row.collection_id || row.id,
    institute_id: row.institute_id,
    title: row.title,
    access_class: row.access_class,
    status: row.status,
    ...instituteFlags(),
    public: row.access_class === 'PUBLIC',
    private: row.access_class !== 'PUBLIC'
  };
  if (includeScope) mapped.scope_note = row.scope_note;
  return mapped;
}

function mapMemberInstituteRecord(row, {includeProvenance = false} = {}) {
  const mapped = {
    record_id: row.record_id || row.id,
    institute_id: row.institute_id,
    collection_id: row.collection_id,
    public_identifier: row.public_identifier,
    title: row.title,
    access_class: row.access_class,
    status: row.status,
    version: row.version || 1,
    ...instituteFlags(),
    public: row.access_class === 'PUBLIC' && row.status === 'APPROVED_PUBLIC',
    private: !(row.access_class === 'PUBLIC' && row.status === 'APPROVED_PUBLIC')
  };
  if (includeProvenance) mapped.provenance_summary = row.provenance_summary;
  return mapped;
}

function mapMemberInstituteContribution(row, {includeSummary = false} = {}) {
  const mapped = {
    contribution_id: row.contribution_id || row.id,
    institute_id: row.institute_id,
    title: row.title,
    consent_version: row.consent_version,
    status: row.status,
    self_published: false,
    ...instituteFlags()
  };
  if (includeSummary) mapped.summary = row.summary;
  return mapped;
}

function mapMemberInstituteEvent(row, {includeChecksums = false} = {}) {
  const mapped = {
    event_id: row.event_id || row.id,
    contribution_id: row.contribution_id,
    event_type: row.event_type,
    result: row.result,
    contribution_status: row.contribution_status,
    status: row.status || 'RECORDED',
    ...instituteFlags()
  };
  if (includeChecksums) {
    mapped.before_checksum = row.before_checksum;
    mapped.after_checksum = row.after_checksum;
  }
  return mapped;
}

export async function listMemberInstitutes(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:institute:read');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,public_slug,name,status
     FROM religious_institutes WHERE status='ACTIVE' ORDER BY created_at DESC,id ASC LIMIT 20`
  ).all();
  const items = (rows.results || []).map((row) => mapMemberInstitute(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: isInstituteOwner(principal),
    ...instituteFlags(),
    public: true,
    private: false,
    items
  };
}

export async function getMemberInstitute(database, principal, instituteId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:institute:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(instituteId, 'Institute');
  const row = await database.prepare(
    `SELECT id,public_slug,name,community_label,status
     FROM religious_institutes WHERE id=? AND status='ACTIVE'`
  ).bind(wanted).first();
  if (!row) fail(404, 'Religious institute not found');
  return {state: 'ready', ...mapMemberInstitute(row, {includeLabel: true})};
}

export async function registerMemberInstitute(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:institute:publish');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectInstituteAutonomy(input);
  let result;
  try {
    result = await registerReligiousInstitute(database, {
      requestId: input?.requestId,
      publicSlug: input?.publicSlug || input?.public_slug,
      name: input?.name,
      communityLabel: input?.communityLabel || input?.community_label
    }, memberActor(principal));
  } catch (error) {
    if (error?.status) throw error;
    if (String(error).includes('UNIQUE')) fail(409, 'Religious institute already exists');
    throw error;
  }
  return {
    ...mapMemberInstitute(result, {includeLabel: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberInstituteCollections(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:institute:read');
  rejectHebrewStorefront(storefrontKey);
  const owner = isInstituteOwner(principal);
  const rows = owner
    ? await database.prepare(
      `SELECT id,institute_id,title,access_class,status
       FROM archive_collections WHERE status='ACTIVE' ORDER BY created_at DESC,id ASC LIMIT 20`
    ).all()
    : await database.prepare(
      `SELECT id,institute_id,title,access_class,status
       FROM archive_collections WHERE status='ACTIVE' AND access_class='PUBLIC'
       ORDER BY created_at DESC,id ASC LIMIT 20`
    ).all();
  const items = (rows.results || []).map((row) => mapMemberInstituteCollection(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: owner,
    ...instituteFlags(),
    items
  };
}

export async function getMemberInstituteCollection(database, principal, collectionId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:institute:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(collectionId, 'Collection');
  const owner = isInstituteOwner(principal);
  const row = owner
    ? await database.prepare(
      `SELECT id,institute_id,title,scope_note,access_class,status
       FROM archive_collections WHERE id=? AND status='ACTIVE'`
    ).bind(wanted).first()
    : await database.prepare(
      `SELECT id,institute_id,title,scope_note,access_class,status
       FROM archive_collections WHERE id=? AND status='ACTIVE' AND access_class='PUBLIC'`
    ).bind(wanted).first();
  if (!row) fail(404, 'Archive collection not found');
  return {state: 'ready', ...mapMemberInstituteCollection(row, {includeScope: true})};
}

export async function createMemberInstituteCollection(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:institute:publish');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectInstituteAutonomy(input);
  const result = await createArchiveCollection(database, {
    requestId: input?.requestId,
    instituteId: input?.instituteId || input?.institute_id,
    title: input?.title,
    scopeNote: input?.scopeNote || input?.scope_note,
    accessClass: input?.accessClass || input?.access_class
  }, memberActor(principal));
  return {
    ...mapMemberInstituteCollection(result, {includeScope: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberInstituteRecords(database, principal, query, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:institute:read');
  rejectHebrewStorefront(storefrontKey);
  const owner = isInstituteOwner(principal);
  const instituteId = query?.instituteId || query?.institute_id;
  const q = query?.q;
  if (q != null && q !== '') {
    if (typeof instituteId !== 'string') fail(400, 'Institute is invalid');
    const listed = await searchInstituteKnowledge(database, {
      instituteId,
      q,
      authorized: owner
    });
    const items = (listed.items || []).map((row) => mapMemberInstituteRecord(row));
    return {
      state: items.length ? 'ready' : 'empty',
      can_publish: owner,
      ...instituteFlags(),
      items
    };
  }
  const rows = owner
    ? await database.prepare(
      `SELECT id,institute_id,collection_id,public_identifier,title,access_class,status,version
       FROM archive_records ORDER BY created_at DESC,id ASC LIMIT 20`
    ).all()
    : await database.prepare(
      `SELECT id,institute_id,collection_id,public_identifier,title,access_class,status,version
       FROM archive_records WHERE access_class='PUBLIC' AND status='APPROVED_PUBLIC'
       ORDER BY created_at DESC,id ASC LIMIT 20`
    ).all();
  const items = (rows.results || []).map((row) => mapMemberInstituteRecord(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: owner,
    ...instituteFlags(),
    items
  };
}

export async function getMemberInstituteRecord(database, principal, recordId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:institute:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(recordId, 'Record');
  const row = await database.prepare(
    `SELECT id,institute_id,collection_id,public_identifier,title,provenance_summary,access_class,status,version
     FROM archive_records WHERE id=?`
  ).bind(wanted).first();
  if (!row) fail(404, 'Archive record not found');
  const owner = isInstituteOwner(principal);
  if ((row.access_class !== 'PUBLIC' || row.status !== 'APPROVED_PUBLIC') && !owner) {
    fail(404, 'Archive record not found');
  }
  return {state: 'ready', ...mapMemberInstituteRecord(row, {includeProvenance: true})};
}

export async function createMemberInstituteRecord(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:institute:publish');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectInstituteAutonomy(input);
  let result;
  try {
    result = await createArchiveRecord(database, {
      requestId: input?.requestId,
      instituteId: input?.instituteId || input?.institute_id,
      collectionId: input?.collectionId || input?.collection_id,
      publicIdentifier: input?.publicIdentifier || input?.public_identifier,
      title: input?.title,
      provenanceSummary: input?.provenanceSummary || input?.provenance_summary,
      accessClass: input?.accessClass || input?.access_class,
      approved: input?.approved === true
    }, memberActor(principal));
  } catch (error) {
    if (error?.status) throw error;
    if (String(error).includes('UNIQUE')) fail(409, 'Archive record already exists');
    throw error;
  }
  return {
    ...mapMemberInstituteRecord(result, {includeProvenance: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberInstituteContributions(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:institute:read');
  rejectHebrewStorefront(storefrontKey);
  const owner = isInstituteOwner(principal);
  const rows = owner
    ? await database.prepare(
      `SELECT id,institute_id,title,consent_version,status
       FROM knowledge_contributions ORDER BY created_at DESC,id ASC LIMIT 20`
    ).all()
    : await database.prepare(
      `SELECT id,institute_id,title,consent_version,status
       FROM knowledge_contributions WHERE contributor_subject=?
       ORDER BY created_at DESC,id ASC LIMIT 20`
    ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberInstituteContribution(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: owner,
    ...instituteFlags(),
    items
  };
}

export async function getMemberInstituteContribution(database, principal, contributionId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:institute:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(contributionId, 'Contribution');
  const owner = isInstituteOwner(principal);
  const row = owner
    ? await database.prepare(
      `SELECT id,institute_id,title,summary,consent_version,status
       FROM knowledge_contributions WHERE id=?`
    ).bind(wanted).first()
    : await database.prepare(
      `SELECT id,institute_id,title,summary,consent_version,status
       FROM knowledge_contributions WHERE id=? AND contributor_subject=?`
    ).bind(wanted, principal.subject).first();
  if (!row) fail(404, 'Knowledge contribution not found');
  return {state: 'ready', ...mapMemberInstituteContribution(row, {includeSummary: true})};
}

export async function submitMemberInstituteContribution(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:institute:contribute');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectInstituteAutonomy(input);
  const result = await submitKnowledgeContribution(database, {
    requestId: input?.requestId,
    instituteId: input?.instituteId || input?.institute_id,
    title: input?.title,
    summary: input?.summary,
    consentVersion: input?.consentVersion || input?.consent_version,
    selfPublish: input?.selfPublish ?? input?.self_publish
  }, memberActor(principal));
  return {
    ...mapMemberInstituteContribution(result, {includeSummary: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberInstituteEvents(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:institute:read');
  rejectHebrewStorefront(storefrontKey);
  const owner = isInstituteOwner(principal);
  const rows = owner
    ? await database.prepare(
      `SELECT e.id,e.contribution_id,e.event_type,e.result,e.status,c.status AS contribution_status
       FROM preservation_events e
       JOIN knowledge_contributions c ON c.id=e.contribution_id
       ORDER BY e.created_at DESC,e.id ASC LIMIT 20`
    ).all()
    : await database.prepare(
      `SELECT e.id,e.contribution_id,e.event_type,e.result,e.status,c.status AS contribution_status
       FROM preservation_events e
       JOIN knowledge_contributions c ON c.id=e.contribution_id
       WHERE c.contributor_subject=?
       ORDER BY e.created_at DESC,e.id ASC LIMIT 20`
    ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberInstituteEvent(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_publish: owner,
    ...instituteFlags(),
    items
  };
}

export async function getMemberInstituteEvent(database, principal, eventId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:institute:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(eventId, 'Event');
  const owner = isInstituteOwner(principal);
  const row = owner
    ? await database.prepare(
      `SELECT e.id,e.contribution_id,e.event_type,e.before_checksum,e.after_checksum,e.result,e.status,c.status AS contribution_status
       FROM preservation_events e
       JOIN knowledge_contributions c ON c.id=e.contribution_id
       WHERE e.id=?`
    ).bind(wanted).first()
    : await database.prepare(
      `SELECT e.id,e.contribution_id,e.event_type,e.before_checksum,e.after_checksum,e.result,e.status,c.status AS contribution_status
       FROM preservation_events e
       JOIN knowledge_contributions c ON c.id=e.contribution_id
       WHERE e.id=? AND c.contributor_subject=?`
    ).bind(wanted, principal.subject).first();
  if (!row) fail(404, 'Preservation event not found');
  return {state: 'ready', ...mapMemberInstituteEvent(row, {includeChecksums: true})};
}

export async function recordMemberInstituteEvent(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:institute:publish');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectInstituteAutonomy(input);
  const result = await recordPreservationEvent(database, {
    requestId: input?.requestId,
    contributionId: input?.contributionId || input?.contribution_id,
    eventType: input?.eventType || input?.event_type,
    beforeChecksum: input?.beforeChecksum || input?.before_checksum,
    afterChecksum: input?.afterChecksum || input?.after_checksum
  }, memberActor(principal));
  return {
    ...mapMemberInstituteEvent(result, {includeChecksums: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

const CRISIS_LEGAL_PLACEHOLDER = 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.';

function crisisFlags() {
  return {
    storefront_key: 'CATHOLIC_CHRISTIAN',
    self: true,
    live: false,
    faith_inferred: false,
    hebrew_invented: false,
    faith_scope: 'CATHOLIC',
    public: false,
    private: true,
    emergency_dispatch: false,
    automation_dispatch: false,
    live_send: false,
    live_email: false,
    email_sent: false,
    declares_incident: false,
    autonomous: false,
    autonomous_theology: false,
    teaching_authority: false,
    live_payment: false,
    kyc_live: false,
    file_uploaded: false,
    live_storage: false,
    legal_copy: CRISIS_LEGAL_PLACEHOLDER,
    legal_copy_status: 'INFORMATIONAL_ONLY'
  };
}

function rejectCrisisAutonomy(input) {
  if (input?.autonomous === true || input?.autonomous_theology === true) {
    fail(400, 'AI may not dispatch or command a crisis');
  }
  if (input?.automationSend === true || input?.automation_send === true) {
    fail(400, 'Automation cannot send crisis alerts');
  }
  if (input?.emergencyDispatch === true || input?.emergency_dispatch === true) {
    fail(400, 'This system does not dispatch responders');
  }
}

function mapMemberCrisisReport(row, {includeSummary = false} = {}) {
  const mapped = {
    report_id: row.report_id || row.id,
    organization_label: row.organization_label,
    category: row.category,
    imminent_danger: Boolean(row.imminent_danger),
    emergency_guidance: row.emergency_guidance,
    declares_incident: false,
    status: row.status,
    ...crisisFlags()
  };
  if (includeSummary) mapped.factual_summary = row.factual_summary;
  return mapped;
}

function mapMemberCrisisIncident(row) {
  return {
    incident_id: row.incident_id || row.id,
    report_id: row.report_id,
    organization_label: row.organization_label,
    mode: row.mode,
    severity: row.severity,
    status: row.status,
    version: row.version || 1,
    automation_dispatch: false,
    ...crisisFlags()
  };
}

function mapMemberCrisisAlert(row, {includeMessage = false} = {}) {
  const mapped = {
    alert_id: row.alert_id || row.id,
    incident_id: row.incident_id,
    audience_summary: row.audience_summary,
    status: row.status,
    delivery_mode: row.delivery_mode,
    live_send: false,
    ...crisisFlags()
  };
  if (includeMessage) mapped.message_summary = row.message_summary;
  return mapped;
}

function mapMemberCrisisTask(row, {includeInstruction = false} = {}) {
  const mapped = {
    task_id: row.task_id || row.id,
    incident_id: row.incident_id,
    status: row.status,
    version: row.version || 1,
    capacity_fabricated: false,
    ...crisisFlags()
  };
  if (includeInstruction) mapped.instruction_summary = row.instruction_summary;
  return mapped;
}

export async function listMemberCrisisReports(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:crisis:read');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,organization_label,category,imminent_danger,emergency_guidance,status
     FROM crisis_reports ORDER BY created_at DESC,id ASC LIMIT 20`
  ).all();
  const items = (rows.results || []).map((row) => mapMemberCrisisReport(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_command: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...crisisFlags(),
    items
  };
}

export async function getMemberCrisisReport(database, principal, reportId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:crisis:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(reportId, 'Report');
  const row = await database.prepare(
    `SELECT id,organization_label,category,factual_summary,imminent_danger,emergency_guidance,status
     FROM crisis_reports WHERE id=?`
  ).bind(wanted).first();
  if (!row) fail(404, 'Crisis report not found');
  return {state: 'ready', ...mapMemberCrisisReport(row, {includeSummary: true})};
}

export async function submitMemberCrisisReport(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:crisis:report');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectCrisisAutonomy(input);
  const result = await submitCrisisReport(database, {
    requestId: input?.requestId,
    organizationLabel: input?.organizationLabel || input?.organization_label,
    category: input?.category,
    factualSummary: input?.factualSummary || input?.factual_summary,
    imminentDanger: input?.imminentDanger ?? input?.imminent_danger
  }, memberActor(principal));
  return {
    ...mapMemberCrisisReport(result, {includeSummary: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberCrisisIncidents(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:crisis:read');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,report_id,organization_label,mode,severity,status,version
     FROM crisis_incidents ORDER BY created_at DESC,id ASC LIMIT 20`
  ).all();
  const items = (rows.results || []).map((row) => mapMemberCrisisIncident(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_command: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...crisisFlags(),
    items
  };
}

export async function getMemberCrisisIncident(database, principal, incidentId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:crisis:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(incidentId, 'Incident');
  const row = await database.prepare(
    `SELECT id,report_id,organization_label,mode,severity,status,version
     FROM crisis_incidents WHERE id=?`
  ).bind(wanted).first();
  if (!row) fail(404, 'Crisis incident not found');
  return {state: 'ready', ...mapMemberCrisisIncident(row)};
}

export async function declareMemberCrisisIncident(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:crisis:command');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectCrisisAutonomy(input);
  const result = await declareCrisisIncident(database, {
    requestId: input?.requestId,
    reportId: input?.reportId || input?.report_id,
    mode: input?.mode,
    severity: input?.severity
  }, memberActor(principal));
  return {
    ...mapMemberCrisisIncident(result),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberCrisisAlerts(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:crisis:read');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,incident_id,audience_summary,status,delivery_mode
     FROM crisis_alerts ORDER BY created_at DESC,id ASC LIMIT 20`
  ).all();
  const items = (rows.results || []).map((row) => mapMemberCrisisAlert(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_command: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...crisisFlags(),
    items
  };
}

export async function getMemberCrisisAlert(database, principal, alertId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:crisis:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(alertId, 'Alert');
  const row = await database.prepare(
    `SELECT id,incident_id,message_summary,audience_summary,status,delivery_mode
     FROM crisis_alerts WHERE id=?`
  ).bind(wanted).first();
  if (!row) fail(404, 'Crisis alert not found');
  return {state: 'ready', ...mapMemberCrisisAlert(row, {includeMessage: true})};
}

export async function queueMemberCrisisAlert(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:crisis:command');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectCrisisAutonomy(input);
  const result = await queueAuthorizedCrisisAlert(database, {
    requestId: input?.requestId,
    incidentId: input?.incidentId || input?.incident_id,
    messageSummary: input?.messageSummary || input?.message_summary,
    audienceSummary: input?.audienceSummary || input?.audience_summary,
    approved: input?.approved === true,
    forceRealAudience: input?.forceRealAudience ?? input?.force_real_audience,
    automationSend: input?.automationSend ?? input?.automation_send
  }, memberActor(principal));
  return {
    ...mapMemberCrisisAlert(result, {includeMessage: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberCrisisTasks(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:crisis:read');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,incident_id,status,version
     FROM crisis_tasks ORDER BY created_at DESC,id ASC LIMIT 20`
  ).all();
  const items = (rows.results || []).map((row) => mapMemberCrisisTask(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_command: (principal.roles || []).includes('OWNER_SUPERADMIN'),
    ...crisisFlags(),
    items
  };
}

export async function getMemberCrisisTask(database, principal, taskId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:crisis:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(taskId, 'Task');
  const row = await database.prepare(
    `SELECT id,incident_id,instruction_summary,status,version
     FROM crisis_tasks WHERE id=?`
  ).bind(wanted).first();
  if (!row) fail(404, 'Crisis task not found');
  return {state: 'ready', ...mapMemberCrisisTask(row, {includeInstruction: true})};
}

export async function assignMemberCrisisTask(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:crisis:command');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectCrisisAutonomy(input);
  const result = await assignCrisisTask(database, {
    requestId: input?.requestId,
    incidentId: input?.incidentId || input?.incident_id,
    assigneeSubject: input?.assigneeSubject || input?.assignee_subject || principal.subject,
    instructionSummary: input?.instructionSummary || input?.instruction_summary
  }, memberActor(principal));
  return {
    ...mapMemberCrisisTask(result, {includeInstruction: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

const CLERGY_LEGAL_PLACEHOLDER = 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.';

function clergyFlags() {
  return {
    storefront_key: 'CATHOLIC_CHRISTIAN',
    self: true,
    live: false,
    faith_inferred: false,
    hebrew_invented: false,
    faith_scope: 'CATHOLIC',
    public: false,
    private: true,
    eligibility_implied: false,
    confession_content: false,
    emergency_dispatch: false,
    autonomous_send: false,
    autonomous: false,
    autonomous_theology: false,
    teaching_authority: false,
    live_email: false,
    email_sent: false,
    live_payment: false,
    kyc_live: false,
    file_uploaded: false,
    live_storage: false,
    legal_copy: CLERGY_LEGAL_PLACEHOLDER,
    legal_copy_status: 'INFORMATIONAL_ONLY'
  };
}

function rejectClergyAutonomy(input) {
  if (input?.autonomous === true || input?.autonomous_theology === true) {
    fail(400, 'AI may not send or decide clergy-office work');
  }
  if (input?.autonomousSend === true || input?.autonomous_send === true) {
    fail(400, 'Drafts cannot send autonomously; human approval is required');
  }
}

function clergyIsOwner(principal) {
  return (principal.roles || []).includes('OWNER_SUPERADMIN');
}

function mapMemberClergyOffice(row) {
  return {
    office_id: row.office_id || row.id,
    public_slug: row.public_slug,
    name: row.name,
    status: row.status,
    ...clergyFlags()
  };
}

function mapMemberClergyAppointment(row, {includeWindow = false} = {}) {
  const mapped = {
    appointment_request_id: row.appointment_request_id || row.id,
    office_id: row.office_id,
    request_type: row.request_type,
    status: row.status,
    version: row.version || 1,
    eligibility_implied: false,
    ...clergyFlags()
  };
  if (includeWindow) mapped.preferred_window_summary = row.preferred_window_summary;
  return mapped;
}

function mapMemberClergyOffer(row) {
  return {
    offer_id: row.offer_id || row.id,
    appointment_request_id: row.appointment_request_id || row.request_id,
    starts_at: row.starts_at,
    ends_at: row.ends_at,
    expires_at: row.expires_at,
    status: row.status === 'ACCEPTED' || row.offer_status === 'ACCEPTED' ? (row.status === 'CONFIRMED' ? 'CONFIRMED' : row.status) : row.status,
    offer_status: row.offer_status || (row.status === 'CONFIRMED' ? 'ACCEPTED' : row.status),
    eligibility_implied: false,
    ...clergyFlags()
  };
}

function mapMemberClergyCorrespondence(row) {
  return {
    correspondence_id: row.correspondence_id || row.id,
    office_id: row.office_id,
    subject_summary: row.subject_summary,
    confidentiality: row.confidentiality,
    status: row.status,
    version: row.version || 1,
    ...clergyFlags()
  };
}

function mapMemberClergyDraft(row, {includeSummary = false} = {}) {
  const mapped = {
    draft_id: row.draft_id || row.id,
    correspondence_id: row.correspondence_id || row.item_id,
    template_version: row.template_version,
    approval_state: row.approval_state,
    autonomous_send: false,
    delivery_status: row.delivery_status ?? null,
    ...clergyFlags()
  };
  if (includeSummary) mapped.draft_summary = row.draft_summary;
  return mapped;
}

function mapMemberClergyTask(row, {includeRule = false} = {}) {
  const mapped = {
    task_id: row.task_id || row.id,
    office_id: row.office_id,
    title: row.title,
    status: row.status,
    version: row.version || 1,
    cancelable: row.cancelable !== false,
    ...clergyFlags()
  };
  if (includeRule) mapped.recurrence_rule = row.recurrence_rule;
  return mapped;
}

export async function listMemberClergyOffices(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:clergy:read');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,public_slug,name,status
     FROM clergy_offices WHERE status='ACTIVE' ORDER BY created_at DESC,id ASC LIMIT 20`
  ).all();
  const items = (rows.results || []).map((row) => mapMemberClergyOffice(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_office: clergyIsOwner(principal),
    ...clergyFlags(),
    items
  };
}

export async function getMemberClergyOffice(database, principal, officeId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:clergy:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(officeId, 'Office');
  const row = await database.prepare(
    `SELECT id,public_slug,name,status FROM clergy_offices WHERE id=?`
  ).bind(wanted).first();
  if (!row) fail(404, 'Clergy office not found');
  return {state: 'ready', ...mapMemberClergyOffice(row)};
}

export async function registerMemberClergyOffice(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:clergy:office');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectClergyAutonomy(input);
  const result = await registerClergyOffice(database, {
    requestId: input?.requestId,
    publicSlug: input?.publicSlug || input?.public_slug,
    name: input?.name,
    principalSubject: principal.subject
  }, memberActor(principal));
  return {
    ...mapMemberClergyOffice(result),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberClergyAppointments(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:clergy:request');
  rejectHebrewStorefront(storefrontKey);
  const owner = clergyIsOwner(principal);
  const rows = owner
    ? await database.prepare(
      `SELECT id,office_id,request_type,status,version
       FROM clergy_appointment_requests ORDER BY created_at DESC,id ASC LIMIT 20`
    ).all()
    : await database.prepare(
      `SELECT id,office_id,request_type,status,version
       FROM clergy_appointment_requests WHERE requester_subject=?
       ORDER BY created_at DESC,id ASC LIMIT 20`
    ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberClergyAppointment(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_office: owner,
    ...clergyFlags(),
    items
  };
}

export async function getMemberClergyAppointment(database, principal, appointmentRequestId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:clergy:request');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(appointmentRequestId, 'Appointment request');
  const owner = clergyIsOwner(principal);
  const row = owner
    ? await database.prepare(
      `SELECT id,office_id,request_type,preferred_window_summary,status,version
       FROM clergy_appointment_requests WHERE id=?`
    ).bind(wanted).first()
    : await database.prepare(
      `SELECT id,office_id,request_type,preferred_window_summary,status,version
       FROM clergy_appointment_requests WHERE id=? AND requester_subject=?`
    ).bind(wanted, principal.subject).first();
  if (!row) fail(404, 'Appointment request not found');
  return {state: 'ready', ...mapMemberClergyAppointment(row, {includeWindow: true})};
}

export async function submitMemberClergyAppointment(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:clergy:request');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectClergyAutonomy(input);
  const result = await requestClergyAppointment(database, {
    requestId: input?.requestId,
    officeId: input?.officeId || input?.office_id,
    requesterSubject: principal.subject,
    requestType: input?.requestType || input?.request_type,
    preferredWindowSummary: input?.preferredWindowSummary || input?.preferred_window_summary
  }, memberActor(principal));
  return {
    ...mapMemberClergyAppointment(result, {includeWindow: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberClergyOffers(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:clergy:request');
  rejectHebrewStorefront(storefrontKey);
  const owner = clergyIsOwner(principal);
  const rows = owner
    ? await database.prepare(
      `SELECT id,request_id,starts_at,ends_at,expires_at,status
       FROM clergy_calendar_offers ORDER BY created_at DESC,id ASC LIMIT 20`
    ).all()
    : await database.prepare(
      `SELECT o.id,o.request_id,o.starts_at,o.ends_at,o.expires_at,o.status
       FROM clergy_calendar_offers o
       JOIN clergy_appointment_requests r ON r.id=o.request_id
       WHERE r.requester_subject=?
       ORDER BY o.created_at DESC,o.id ASC LIMIT 20`
    ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberClergyOffer(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_office: owner,
    ...clergyFlags(),
    items
  };
}

export async function getMemberClergyOffer(database, principal, offerId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:clergy:request');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(offerId, 'Offer');
  const owner = clergyIsOwner(principal);
  const row = owner
    ? await database.prepare(
      `SELECT id,request_id,starts_at,ends_at,expires_at,status FROM clergy_calendar_offers WHERE id=?`
    ).bind(wanted).first()
    : await database.prepare(
      `SELECT o.id,o.request_id,o.starts_at,o.ends_at,o.expires_at,o.status
       FROM clergy_calendar_offers o
       JOIN clergy_appointment_requests r ON r.id=o.request_id
       WHERE o.id=? AND r.requester_subject=?`
    ).bind(wanted, principal.subject).first();
  if (!row) fail(404, 'Calendar offer not found');
  return {state: 'ready', ...mapMemberClergyOffer(row)};
}

export async function offerMemberClergyTime(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:clergy:office');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectClergyAutonomy(input);
  const result = await offerClergyAppointmentTime(database, {
    requestId: input?.requestId,
    appointmentRequestId: input?.appointmentRequestId || input?.appointment_request_id,
    startsAt: input?.startsAt ?? input?.starts_at,
    endsAt: input?.endsAt ?? input?.ends_at,
    expiresAt: input?.expiresAt ?? input?.expires_at
  }, memberActor(principal));
  return {
    ...mapMemberClergyOffer(result),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function acceptMemberClergyOffer(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:clergy:request');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectClergyAutonomy(input);
  const result = await acceptClergyAppointmentOffer(database, {
    requestId: input?.requestId,
    offerId: input?.offerId || input?.offer_id
  }, memberActor(principal));
  return {
    offer_id: result.offer_id,
    appointment_request_id: result.appointment_request_id,
    status: result.status,
    offer_status: result.offer_status,
    eligibility_implied: false,
    ...clergyFlags(),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberClergyCorrespondence(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:clergy:read');
  rejectHebrewStorefront(storefrontKey);
  const owner = clergyIsOwner(principal);
  const allowed = owner ? ['GENERAL', 'RESTRICTED', 'CLERGY_ONLY'] : ['GENERAL'];
  const placeholders = allowed.map(() => '?').join(',');
  const rows = await database.prepare(
    `SELECT id,office_id,subject_summary,confidentiality,status,version
     FROM clergy_correspondence_items
     WHERE confidentiality IN (${placeholders})
     ORDER BY created_at DESC,id ASC LIMIT 20`
  ).bind(...allowed).all();
  const items = (rows.results || []).map((row) => mapMemberClergyCorrespondence(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_office: owner,
    ...clergyFlags(),
    items
  };
}

export async function getMemberClergyCorrespondence(database, principal, correspondenceId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:clergy:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(correspondenceId, 'Correspondence');
  const owner = clergyIsOwner(principal);
  const row = await database.prepare(
    `SELECT id,office_id,subject_summary,confidentiality,status,version
     FROM clergy_correspondence_items WHERE id=?`
  ).bind(wanted).first();
  if (!row) fail(404, 'Correspondence item not found');
  if (!owner && row.confidentiality !== 'GENERAL') fail(404, 'Correspondence item not found');
  return {state: 'ready', ...mapMemberClergyCorrespondence(row)};
}

export async function createMemberClergyCorrespondence(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:clergy:office');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectClergyAutonomy(input);
  const result = await createClergyCorrespondence(database, {
    requestId: input?.requestId,
    officeId: input?.officeId || input?.office_id,
    subjectSummary: input?.subjectSummary || input?.subject_summary,
    confidentiality: input?.confidentiality,
    assigneeSubject: input?.assigneeSubject || input?.assignee_subject
  }, memberActor(principal));
  return {
    ...mapMemberClergyCorrespondence(result),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberClergyDrafts(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:clergy:office');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,item_id,template_version,approval_state
     FROM clergy_correspondence_drafts ORDER BY created_at DESC,id ASC LIMIT 20`
  ).all();
  const items = (rows.results || []).map((row) => mapMemberClergyDraft(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_office: true,
    ...clergyFlags(),
    items
  };
}

export async function getMemberClergyDraft(database, principal, draftId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:clergy:office');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(draftId, 'Draft');
  const row = await database.prepare(
    `SELECT id,item_id,template_version,draft_summary,approval_state
     FROM clergy_correspondence_drafts WHERE id=?`
  ).bind(wanted).first();
  if (!row) fail(404, 'Correspondence draft not found');
  return {state: 'ready', ...mapMemberClergyDraft(row, {includeSummary: true})};
}

export async function createMemberClergyDraft(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:clergy:office');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectClergyAutonomy(input);
  const result = await createClergyCorrespondenceDraft(database, {
    requestId: input?.requestId,
    correspondenceId: input?.correspondenceId || input?.correspondence_id,
    templateVersion: input?.templateVersion || input?.template_version,
    draftSummary: input?.draftSummary || input?.draft_summary,
    autonomousSend: input?.autonomousSend ?? input?.autonomous_send,
    authorSubject: principal.subject
  }, memberActor(principal));
  return {
    ...mapMemberClergyDraft(result, {includeSummary: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberClergyTasks(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:clergy:office');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,office_id,title,status,version
     FROM clergy_office_tasks ORDER BY created_at DESC,id ASC LIMIT 20`
  ).all();
  const items = (rows.results || []).map((row) => mapMemberClergyTask(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_office: true,
    ...clergyFlags(),
    items
  };
}

export async function getMemberClergyTask(database, principal, taskId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:clergy:office');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(taskId, 'Task');
  const row = await database.prepare(
    `SELECT id,office_id,title,recurrence_rule,status,version
     FROM clergy_office_tasks WHERE id=?`
  ).bind(wanted).first();
  if (!row) fail(404, 'Office task not found');
  return {state: 'ready', ...mapMemberClergyTask(row, {includeRule: true})};
}

export async function createMemberClergyTask(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:clergy:office');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectClergyAutonomy(input);
  const result = await createClergyOfficeTask(database, {
    requestId: input?.requestId,
    officeId: input?.officeId || input?.office_id,
    title: input?.title,
    recurrenceRule: input?.recurrenceRule || input?.recurrence_rule,
    ownerSubject: principal.subject
  }, memberActor(principal));
  return {
    ...mapMemberClergyTask(result, {includeRule: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

const SEMINARY_LEGAL_PLACEHOLDER = 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.';

function seminaryFlags() {
  return {
    storefront_key: 'CATHOLIC_CHRISTIAN',
    self: true,
    live: false,
    faith_inferred: false,
    hebrew_invented: false,
    faith_scope: 'CATHOLIC',
    public: false,
    private: true,
    vocation_score: null,
    confession_content: false,
    ai_completed: false,
    autonomous: false,
    autonomous_theology: false,
    teaching_authority: false,
    live_email: false,
    email_sent: false,
    live_payment: false,
    kyc_live: false,
    file_uploaded: false,
    live_storage: false,
    legal_copy: SEMINARY_LEGAL_PLACEHOLDER,
    legal_copy_status: 'INFORMATIONAL_ONLY'
  };
}

function rejectSeminaryAutonomy(input) {
  if (input?.autonomous === true || input?.autonomous_theology === true) {
    fail(400, 'AI may not evaluate seminary formation');
  }
  if (input?.aiCompleted === true || input?.ai_completed === true) {
    fail(400, 'AI cannot complete formation evaluation');
  }
  if (input?.vocationScore != null || input?.vocation_score != null) {
    fail(400, 'Hidden vocation scores are not allowed');
  }
}

function seminaryIsOwner(principal) {
  return (principal.roles || []).includes('OWNER_SUPERADMIN');
}

function mapMemberSeminaryProgram(row, {includeCurriculum = false} = {}) {
  const mapped = {
    program_id: row.program_id || row.id,
    public_slug: row.public_slug,
    title: row.title,
    status: row.status,
    vocation_score: null,
    ...seminaryFlags()
  };
  if (includeCurriculum) mapped.curriculum_summary = row.curriculum_summary;
  return mapped;
}

function mapMemberSeminaryEnrollment(row) {
  return {
    enrollment_id: row.enrollment_id || row.id,
    program_id: row.program_id,
    status: row.status,
    vocation_score: null,
    ...seminaryFlags()
  };
}

function mapMemberSeminaryModule(row, {includeReadings = false} = {}) {
  const mapped = {
    module_id: row.module_id || row.id,
    program_id: row.program_id,
    module_order: row.module_order,
    title: row.title,
    due_at: row.due_at,
    status: row.status,
    ...seminaryFlags()
  };
  if (includeReadings) mapped.readings_summary = row.readings_summary;
  return mapped;
}

function mapMemberSeminaryAssignment(row, {includeInstructions = false} = {}) {
  const mapped = {
    assignment_id: row.assignment_id || row.id,
    enrollment_id: row.enrollment_id,
    title: row.title,
    status: row.status,
    ...seminaryFlags()
  };
  if (includeInstructions) mapped.instructions_summary = row.instructions_summary;
  return mapped;
}

function mapMemberSeminarySubmission(row, {includeEvidence = false} = {}) {
  const mapped = {
    submission_id: row.submission_id || row.id,
    assignment_id: row.assignment_id,
    status: row.status,
    ...seminaryFlags()
  };
  if (includeEvidence) mapped.evidence_summary = row.evidence_summary;
  return mapped;
}

function mapMemberSeminaryReview(row, {includeFeedback = false} = {}) {
  const mapped = {
    review_id: row.review_id || row.id,
    assignment_id: row.assignment_id,
    ai_completed: false,
    status: row.status,
    ...seminaryFlags()
  };
  if (includeFeedback) mapped.feedback_summary = row.feedback_summary;
  return mapped;
}

function mapMemberSeminaryResource(row, {includeCitation = false} = {}) {
  const mapped = {
    resource_id: row.resource_id || row.id,
    public_slug: row.public_slug,
    title: row.title,
    license_status: row.license_status,
    access_class: row.access_class,
    status: row.status || 'PUBLISHED',
    ...seminaryFlags()
  };
  if (includeCitation) mapped.citation = row.citation;
  return mapped;
}

function seminaryBuyerResourceVisible(row) {
  return row.access_class === 'PUBLIC' && row.license_status === 'ACTIVE' && (row.status === 'PUBLISHED' || !row.status);
}

export async function listMemberSeminaryPrograms(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:seminary:read');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,public_slug,title,status
     FROM seminary_formation_programs WHERE status='ACTIVE' ORDER BY created_at DESC,id ASC LIMIT 20`
  ).all();
  const items = (rows.results || []).map((row) => mapMemberSeminaryProgram(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_form: seminaryIsOwner(principal),
    ...seminaryFlags(),
    items
  };
}

export async function getMemberSeminaryProgram(database, principal, programId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:seminary:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(programId, 'Program');
  const row = await database.prepare(
    `SELECT id,public_slug,title,curriculum_summary,status FROM seminary_formation_programs WHERE id=?`
  ).bind(wanted).first();
  if (!row) fail(404, 'Seminary program not found');
  return {state: 'ready', ...mapMemberSeminaryProgram(row, {includeCurriculum: true})};
}

export async function publishMemberSeminaryProgram(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:seminary:form');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectSeminaryAutonomy(input);
  const result = await publishSeminaryProgram(database, {
    requestId: input?.requestId,
    publicSlug: input?.publicSlug || input?.public_slug,
    title: input?.title,
    curriculumSummary: input?.curriculumSummary || input?.curriculum_summary,
    vocationScore: input?.vocationScore ?? input?.vocation_score
  }, memberActor(principal));
  return {
    ...mapMemberSeminaryProgram(result, {includeCurriculum: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberSeminaryEnrollments(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:seminary:read');
  rejectHebrewStorefront(storefrontKey);
  const owner = seminaryIsOwner(principal);
  const rows = owner
    ? await database.prepare(
      `SELECT id,program_id,status FROM seminary_enrollments ORDER BY created_at DESC,id ASC LIMIT 20`
    ).all()
    : await database.prepare(
      `SELECT id,program_id,status FROM seminary_enrollments WHERE learner_subject=? ORDER BY created_at DESC,id ASC LIMIT 20`
    ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberSeminaryEnrollment(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_form: owner,
    ...seminaryFlags(),
    items
  };
}

export async function getMemberSeminaryEnrollment(database, principal, enrollmentId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:seminary:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(enrollmentId, 'Enrollment');
  const owner = seminaryIsOwner(principal);
  const row = owner
    ? await database.prepare(
      `SELECT id,program_id,status FROM seminary_enrollments WHERE id=?`
    ).bind(wanted).first()
    : await database.prepare(
      `SELECT id,program_id,status FROM seminary_enrollments WHERE id=? AND learner_subject=?`
    ).bind(wanted, principal.subject).first();
  if (!row) fail(404, 'Seminary enrollment not found');
  return {state: 'ready', ...mapMemberSeminaryEnrollment(row)};
}

export async function enrollMemberSeminaryLearner(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:seminary:form');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectSeminaryAutonomy(input);
  const result = await enrollSeminaryLearner(database, {
    requestId: input?.requestId,
    programId: input?.programId || input?.program_id,
    learnerSubject: input?.learnerSubject || input?.learner_subject
  }, memberActor(principal));
  return {
    ...mapMemberSeminaryEnrollment(result),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberSeminaryModules(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:seminary:read');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,program_id,module_order,title,due_at,status
     FROM seminary_study_modules WHERE status='PUBLISHED' ORDER BY module_order ASC,id ASC LIMIT 20`
  ).all();
  const items = (rows.results || []).map((row) => mapMemberSeminaryModule(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_form: seminaryIsOwner(principal),
    ...seminaryFlags(),
    items
  };
}

export async function getMemberSeminaryModule(database, principal, moduleId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:seminary:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(moduleId, 'Module');
  const row = await database.prepare(
    `SELECT id,program_id,module_order,title,readings_summary,due_at,status
     FROM seminary_study_modules WHERE id=?`
  ).bind(wanted).first();
  if (!row) fail(404, 'Study module not found');
  return {state: 'ready', ...mapMemberSeminaryModule(row, {includeReadings: true})};
}

export async function publishMemberSeminaryModule(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:seminary:form');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectSeminaryAutonomy(input);
  const result = await publishSeminaryStudyModule(database, {
    requestId: input?.requestId,
    programId: input?.programId || input?.program_id,
    moduleOrder: input?.moduleOrder ?? input?.module_order,
    title: input?.title,
    readingsSummary: input?.readingsSummary || input?.readings_summary,
    dueAt: input?.dueAt ?? input?.due_at
  }, memberActor(principal));
  return {
    ...mapMemberSeminaryModule(result, {includeReadings: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberSeminaryAssignments(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:seminary:read');
  rejectHebrewStorefront(storefrontKey);
  const owner = seminaryIsOwner(principal);
  const rows = owner
    ? await database.prepare(
      `SELECT id,enrollment_id,title,status FROM seminary_formation_assignments ORDER BY created_at DESC,id ASC LIMIT 20`
    ).all()
    : await database.prepare(
      `SELECT a.id,a.enrollment_id,a.title,a.status
       FROM seminary_formation_assignments a
       JOIN seminary_enrollments e ON e.id=a.enrollment_id
       WHERE e.learner_subject=?
       ORDER BY a.created_at DESC,a.id ASC LIMIT 20`
    ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberSeminaryAssignment(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_form: owner,
    ...seminaryFlags(),
    items
  };
}

export async function getMemberSeminaryAssignment(database, principal, assignmentId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:seminary:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(assignmentId, 'Assignment');
  const owner = seminaryIsOwner(principal);
  const row = owner
    ? await database.prepare(
      `SELECT id,enrollment_id,title,instructions_summary,status FROM seminary_formation_assignments WHERE id=?`
    ).bind(wanted).first()
    : await database.prepare(
      `SELECT a.id,a.enrollment_id,a.title,a.instructions_summary,a.status
       FROM seminary_formation_assignments a
       JOIN seminary_enrollments e ON e.id=a.enrollment_id
       WHERE a.id=? AND e.learner_subject=?`
    ).bind(wanted, principal.subject).first();
  if (!row) fail(404, 'Formation assignment not found');
  return {state: 'ready', ...mapMemberSeminaryAssignment(row, {includeInstructions: true})};
}

export async function assignMemberSeminaryWork(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:seminary:form');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectSeminaryAutonomy(input);
  const result = await assignSeminaryFormationWork(database, {
    requestId: input?.requestId,
    enrollmentId: input?.enrollmentId || input?.enrollment_id,
    formatorSubject: input?.formatorSubject || input?.formator_subject || principal.subject,
    title: input?.title,
    instructionsSummary: input?.instructionsSummary || input?.instructions_summary
  }, memberActor(principal));
  return {
    ...mapMemberSeminaryAssignment(result, {includeInstructions: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberSeminarySubmissions(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:seminary:study');
  rejectHebrewStorefront(storefrontKey);
  const owner = seminaryIsOwner(principal);
  const rows = owner
    ? await database.prepare(
      `SELECT id,assignment_id,status FROM seminary_assignment_submissions ORDER BY created_at DESC,id ASC LIMIT 20`
    ).all()
    : await database.prepare(
      `SELECT id,assignment_id,status FROM seminary_assignment_submissions WHERE learner_subject=? ORDER BY created_at DESC,id ASC LIMIT 20`
    ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberSeminarySubmission(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_form: owner,
    ...seminaryFlags(),
    items
  };
}

export async function getMemberSeminarySubmission(database, principal, submissionId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:seminary:study');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(submissionId, 'Submission');
  const owner = seminaryIsOwner(principal);
  const row = owner
    ? await database.prepare(
      `SELECT id,assignment_id,evidence_summary,status FROM seminary_assignment_submissions WHERE id=?`
    ).bind(wanted).first()
    : await database.prepare(
      `SELECT id,assignment_id,evidence_summary,status FROM seminary_assignment_submissions WHERE id=? AND learner_subject=?`
    ).bind(wanted, principal.subject).first();
  if (!row) fail(404, 'Formation submission not found');
  return {state: 'ready', ...mapMemberSeminarySubmission(row, {includeEvidence: true})};
}

export async function submitMemberSeminaryAssignment(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:seminary:study');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectSeminaryAutonomy(input);
  const result = await submitSeminaryAssignment(database, {
    requestId: input?.requestId,
    assignmentId: input?.assignmentId || input?.assignment_id,
    learnerSubject: principal.subject,
    evidenceSummary: input?.evidenceSummary || input?.evidence_summary
  }, memberActor(principal));
  return {
    ...mapMemberSeminarySubmission(result, {includeEvidence: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberSeminaryReviews(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:seminary:read');
  rejectHebrewStorefront(storefrontKey);
  const owner = seminaryIsOwner(principal);
  const rows = owner
    ? await database.prepare(
      `SELECT id,assignment_id,status FROM seminary_formation_reviews ORDER BY created_at DESC,id ASC LIMIT 20`
    ).all()
    : await database.prepare(
      `SELECT r.id,r.assignment_id,r.status
       FROM seminary_formation_reviews r
       JOIN seminary_formation_assignments a ON a.id=r.assignment_id
       JOIN seminary_enrollments e ON e.id=a.enrollment_id
       WHERE e.learner_subject=?
       ORDER BY r.created_at DESC,r.id ASC LIMIT 20`
    ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberSeminaryReview(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_form: owner,
    ...seminaryFlags(),
    items
  };
}

export async function getMemberSeminaryReview(database, principal, reviewId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:seminary:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(reviewId, 'Review');
  const owner = seminaryIsOwner(principal);
  const row = owner
    ? await database.prepare(
      `SELECT id,assignment_id,feedback_summary,status FROM seminary_formation_reviews WHERE id=?`
    ).bind(wanted).first()
    : await database.prepare(
      `SELECT r.id,r.assignment_id,r.feedback_summary,r.status
       FROM seminary_formation_reviews r
       JOIN seminary_formation_assignments a ON a.id=r.assignment_id
       JOIN seminary_enrollments e ON e.id=a.enrollment_id
       WHERE r.id=? AND e.learner_subject=?`
    ).bind(wanted, principal.subject).first();
  if (!row) fail(404, 'Formation review not found');
  return {state: 'ready', ...mapMemberSeminaryReview(row, {includeFeedback: true})};
}

export async function recordMemberSeminaryReview(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:seminary:form');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectSeminaryAutonomy(input);
  const result = await recordSeminaryFormationReview(database, {
    requestId: input?.requestId,
    assignmentId: input?.assignmentId || input?.assignment_id,
    reviewerSubject: principal.subject,
    feedbackSummary: input?.feedbackSummary || input?.feedback_summary,
    aiCompleted: input?.aiCompleted ?? input?.ai_completed
  }, memberActor(principal));
  return {
    ...mapMemberSeminaryReview(result, {includeFeedback: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberSeminaryResources(database, principal, storefrontKey, q) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:seminary:read');
  rejectHebrewStorefront(storefrontKey);
  const owner = seminaryIsOwner(principal);
  if (q) {
    const searched = await searchSeminaryResearch(database, {q, authorized: owner});
    const items = (searched.items || []).map((row) => mapMemberSeminaryResource(row, {includeCitation: true}));
    return {
      state: items.length ? 'ready' : 'empty',
      can_form: owner,
      ...seminaryFlags(),
      items
    };
  }
  const rows = owner
    ? await database.prepare(
      `SELECT id,public_slug,title,license_status,access_class,status
       FROM seminary_research_resources
       WHERE status='PUBLISHED' AND license_status='ACTIVE' AND access_class IN ('PUBLIC','AUTHORIZED')
       ORDER BY title ASC,id ASC LIMIT 20`
    ).all()
    : await database.prepare(
      `SELECT id,public_slug,title,license_status,access_class,status
       FROM seminary_research_resources
       WHERE status='PUBLISHED' AND license_status='ACTIVE' AND access_class='PUBLIC'
       ORDER BY title ASC,id ASC LIMIT 20`
    ).all();
  const items = (rows.results || []).map((row) => mapMemberSeminaryResource(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_form: owner,
    ...seminaryFlags(),
    items
  };
}

export async function getMemberSeminaryResource(database, principal, resourceId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:seminary:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(resourceId, 'Resource');
  const row = await database.prepare(
    `SELECT id,public_slug,title,citation,license_status,access_class,status
     FROM seminary_research_resources WHERE id=?`
  ).bind(wanted).first();
  if (!row) fail(404, 'Research resource not found');
  if (!seminaryIsOwner(principal) && !seminaryBuyerResourceVisible(row)) {
    fail(404, 'Research resource not found');
  }
  return {state: 'ready', ...mapMemberSeminaryResource(row, {includeCitation: true})};
}

export async function publishMemberSeminaryResource(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:seminary:form');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectSeminaryAutonomy(input);
  const result = await publishSeminaryResearchResource(database, {
    requestId: input?.requestId,
    publicSlug: input?.publicSlug || input?.public_slug,
    title: input?.title,
    citation: input?.citation,
    licenseStatus: input?.licenseStatus || input?.license_status,
    accessClass: input?.accessClass || input?.access_class
  }, memberActor(principal));
  return {
    ...mapMemberSeminaryResource(result, {includeCitation: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

const ARCHIVE_LEGAL_PLACEHOLDER = 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.';

function archiveFlags() {
  return {
    storefront_key: 'CATHOLIC_CHRISTIAN',
    self: true,
    live: false,
    faith_inferred: false,
    hebrew_invented: false,
    faith_scope: 'CATHOLIC',
    public: false,
    private: true,
    file_uploaded: false,
    live_storage: false,
    ocr_verified: false,
    autonomous: false,
    autonomous_theology: false,
    teaching_authority: false,
    live_email: false,
    email_sent: false,
    live_payment: false,
    kyc_live: false,
    presented_as_fact: false,
    legal_copy: ARCHIVE_LEGAL_PLACEHOLDER,
    legal_copy_status: 'INFORMATIONAL_ONLY'
  };
}

function rejectArchiveAutonomy(input) {
  if (input?.autonomous === true || input?.autonomous_theology === true) {
    fail(400, 'AI may not verify ecclesiastical archives');
  }
  if (input?.presentedAsFact === true || input?.presented_as_fact === true) {
    fail(400, 'Inconsistency candidates may not be presented as fact before review');
  }
}

function archiveIsOwner(principal) {
  return (principal.roles || []).includes('OWNER_SUPERADMIN');
}

function archiveDocumentVisibleToBuyer(row) {
  return row.access_class === 'PUBLIC' && row.status === 'VERIFIED_PUBLIC';
}

function mapMemberArchive(row, {includeHolding = false} = {}) {
  const mapped = {
    archive_id: row.archive_id || row.id,
    public_slug: row.public_slug,
    title: row.title,
    status: row.status,
    ...archiveFlags()
  };
  if (includeHolding) mapped.holding_summary = row.holding_summary;
  return mapped;
}

function mapMemberArchiveDocument(row, {includeProvenance = false, includeChecksum = false} = {}) {
  const mapped = {
    document_id: row.document_id || row.id,
    archive_id: row.archive_id,
    public_reference: row.public_reference,
    title: row.title,
    access_class: row.access_class,
    status: row.status,
    version: row.version,
    ...archiveFlags()
  };
  if (includeProvenance) mapped.provenance_summary = row.provenance_summary;
  if (includeChecksum) mapped.source_image_hash = row.source_image_hash;
  return mapped;
}

function mapMemberArchiveSegment(row, {includeText = false, includeChecksum = false} = {}) {
  const mapped = {
    segment_id: row.segment_id || row.id,
    document_id: row.document_id,
    region_label: row.region_label,
    method_label: row.method_label,
    status: row.status,
    version: row.version,
    publishable: row.publishable === true || row.status === 'HUMAN_VERIFIED' || row.status === 'PUBLISHED' || row.status === 'CORRECTED',
    ocr_verified: false,
    ...archiveFlags()
  };
  if (includeText) {
    mapped.text_summary = row.text_summary;
    mapped.uncertainty_note = row.uncertainty_note;
  }
  if (includeChecksum) mapped.source_image_hash = row.source_image_hash;
  return mapped;
}

function mapMemberArchiveInconsistency(row, {includeNote = false} = {}) {
  const mapped = {
    inconsistency_id: row.inconsistency_id || row.id,
    document_id: row.document_id,
    status: row.status,
    presented_as_fact: false,
    ...archiveFlags()
  };
  if (includeNote) mapped.uncertainty_note = row.uncertainty_note;
  return mapped;
}

function mapMemberArchiveReview(row, {includeRationale = false} = {}) {
  const mapped = {
    review_id: row.review_id || row.id,
    subject_type: row.subject_type,
    subject_id: row.subject_id || row.segment_id || row.inconsistency_id,
    decision: row.decision,
    status: row.status === 'HUMAN_VERIFIED' ? 'RECORDED' : (row.status || 'RECORDED'),
    ...archiveFlags()
  };
  if (row.segment_id) mapped.segment_id = row.segment_id;
  if (row.inconsistency_id) mapped.inconsistency_id = row.inconsistency_id;
  if (includeRationale) mapped.rationale = row.rationale;
  return mapped;
}

export async function listMemberArchives(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:archive:read');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,public_slug,title,status
     FROM ecclesiastical_archives WHERE status='ACTIVE' ORDER BY created_at DESC,id ASC LIMIT 20`
  ).all();
  const items = (rows.results || []).map((row) => mapMemberArchive(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_verify: archiveIsOwner(principal),
    ...archiveFlags(),
    items
  };
}

export async function getMemberArchive(database, principal, archiveId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:archive:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(archiveId, 'Archive');
  const row = await database.prepare(
    `SELECT id,public_slug,title,holding_summary,status FROM ecclesiastical_archives WHERE id=?`
  ).bind(wanted).first();
  if (!row) fail(404, 'Ecclesiastical archive not found');
  return {state: 'ready', ...mapMemberArchive(row, {includeHolding: true})};
}

export async function registerMemberArchive(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:archive:verify');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectArchiveAutonomy(input);
  const result = await registerEcclesiasticalArchive(database, {
    requestId: input?.requestId,
    publicSlug: input?.publicSlug || input?.public_slug,
    title: input?.title,
    holdingSummary: input?.holdingSummary || input?.holding_summary
  }, memberActor(principal));
  return {
    ...mapMemberArchive(result, {includeHolding: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberArchiveDocuments(database, principal, storefrontKey, archiveId, q) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:archive:read');
  rejectHebrewStorefront(storefrontKey);
  const owner = archiveIsOwner(principal);
  if (archiveId) {
    const wanted = idValue(archiveId, 'Archive');
    const searched = await searchArchiveDocuments(database, {archiveId: wanted, q: q || '', authorized: owner});
    const items = (searched.items || [])
      .filter((row) => owner || archiveDocumentVisibleToBuyer(row))
      .map((row) => mapMemberArchiveDocument(row));
    return {
      state: items.length ? 'ready' : 'empty',
      can_verify: owner,
      ...archiveFlags(),
      items
    };
  }
  const rows = owner
    ? await database.prepare(
      `SELECT id,archive_id,public_reference,title,access_class,status,version
       FROM archive_documents WHERE status IN ('VERIFIED_PUBLIC','RESTRICTED')
       ORDER BY title ASC,id ASC LIMIT 20`
    ).all()
    : await database.prepare(
      `SELECT id,archive_id,public_reference,title,access_class,status,version
       FROM archive_documents WHERE access_class='PUBLIC' AND status='VERIFIED_PUBLIC'
       ORDER BY title ASC,id ASC LIMIT 20`
    ).all();
  const items = (rows.results || []).map((row) => mapMemberArchiveDocument(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_verify: owner,
    ...archiveFlags(),
    items
  };
}

export async function getMemberArchiveDocument(database, principal, documentId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:archive:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(documentId, 'Document');
  const row = await database.prepare(
    `SELECT id,archive_id,public_reference,title,provenance_summary,access_class,status,version,source_image_hash
     FROM archive_documents WHERE id=?`
  ).bind(wanted).first();
  if (!row) fail(404, 'Archive document not found');
  if (!archiveIsOwner(principal) && !archiveDocumentVisibleToBuyer(row)) {
    fail(404, 'Archive document not found');
  }
  return {state: 'ready', ...mapMemberArchiveDocument(row, {includeProvenance: true, includeChecksum: true})};
}

export async function publishMemberArchiveDocument(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:archive:verify');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectArchiveAutonomy(input);
  const result = await publishArchiveDocument(database, {
    requestId: input?.requestId,
    archiveId: input?.archiveId || input?.archive_id,
    publicReference: input?.publicReference || input?.public_reference,
    title: input?.title,
    provenanceSummary: input?.provenanceSummary || input?.provenance_summary,
    accessClass: input?.accessClass || input?.access_class,
    sourceImageHash: input?.sourceImageHash || input?.source_image_hash,
    verified: input?.verified
  }, memberActor(principal));
  return {
    ...mapMemberArchiveDocument(result, {includeProvenance: true, includeChecksum: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberArchiveSegments(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:archive:read');
  rejectHebrewStorefront(storefrontKey);
  const owner = archiveIsOwner(principal);
  const rows = owner
    ? await database.prepare(
      `SELECT id,document_id,region_label,method_label,status,version
       FROM transcription_segments ORDER BY created_at DESC,id ASC LIMIT 20`
    ).all()
    : await database.prepare(
      `SELECT s.id,s.document_id,s.region_label,s.method_label,s.status,s.version
       FROM transcription_segments s
       JOIN archive_documents d ON d.id=s.document_id
       WHERE d.access_class='PUBLIC' AND d.status='VERIFIED_PUBLIC' AND s.status IN ('HUMAN_VERIFIED','PUBLISHED','CORRECTED')
       ORDER BY s.created_at DESC,s.id ASC LIMIT 20`
    ).all();
  const items = (rows.results || []).map((row) => mapMemberArchiveSegment(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_verify: owner,
    ...archiveFlags(),
    items
  };
}

export async function getMemberArchiveSegment(database, principal, segmentId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:archive:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(segmentId, 'Segment');
  const owner = archiveIsOwner(principal);
  const row = owner
    ? await database.prepare(
      `SELECT id,document_id,region_label,method_label,text_summary,uncertainty_note,source_image_hash,status,version
       FROM transcription_segments WHERE id=?`
    ).bind(wanted).first()
    : await database.prepare(
      `SELECT s.id,s.document_id,s.region_label,s.method_label,s.text_summary,s.uncertainty_note,s.source_image_hash,s.status,s.version
       FROM transcription_segments s
       JOIN archive_documents d ON d.id=s.document_id
       WHERE s.id=? AND d.access_class='PUBLIC' AND d.status='VERIFIED_PUBLIC' AND s.status IN ('HUMAN_VERIFIED','PUBLISHED','CORRECTED')`
    ).bind(wanted).first();
  if (!row) fail(404, 'Transcription segment not found');
  return {state: 'ready', ...mapMemberArchiveSegment(row, {includeText: true, includeChecksum: true})};
}

export async function createMemberArchiveSegment(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:archive:verify');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectArchiveAutonomy(input);
  const result = await createTranscriptionSegment(database, {
    requestId: input?.requestId,
    documentId: input?.documentId || input?.document_id,
    regionLabel: input?.regionLabel || input?.region_label,
    methodLabel: input?.methodLabel || input?.method_label,
    textSummary: input?.textSummary || input?.text_summary,
    uncertaintyNote: input?.uncertaintyNote || input?.uncertainty_note,
    sourceImageHash: input?.sourceImageHash || input?.source_image_hash
  }, memberActor(principal));
  return {
    ...mapMemberArchiveSegment(result, {includeText: true, includeChecksum: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function getMemberArchiveReview(database, principal, reviewId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:archive:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(reviewId, 'Review');
  const owner = archiveIsOwner(principal);
  const row = owner
    ? await database.prepare(
      `SELECT id,subject_type,subject_id,decision,rationale,status FROM archive_verification_reviews WHERE id=?`
    ).bind(wanted).first()
    : await database.prepare(
      `SELECT id,subject_type,subject_id,decision,rationale,status FROM archive_verification_reviews WHERE id=?`
    ).bind(wanted).first();
  if (!row) fail(404, 'Archive review not found');
  if (!owner) fail(404, 'Archive review not found');
  return {state: 'ready', ...mapMemberArchiveReview(row, {includeRationale: true})};
}

export async function verifyMemberArchiveSegment(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:archive:verify');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectArchiveAutonomy(input);
  const result = await verifyTranscriptionSegment(database, {
    requestId: input?.requestId,
    segmentId: input?.segmentId || input?.segment_id,
    reviewerSubject: principal.subject,
    rationale: input?.rationale,
    humanVerified: input?.humanVerified ?? input?.human_verified
  }, memberActor(principal));
  return {
    ...mapMemberArchiveReview(result, {includeRationale: true}),
    publishable: true,
    ocr_verified: false,
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberArchiveInconsistencies(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:archive:read');
  rejectHebrewStorefront(storefrontKey);
  const owner = archiveIsOwner(principal);
  const rows = owner
    ? await database.prepare(
      `SELECT id,document_id,status FROM archive_inconsistencies ORDER BY created_at DESC,id ASC LIMIT 20`
    ).all()
    : await database.prepare(
      `SELECT i.id,i.document_id,i.status
       FROM archive_inconsistencies i
       JOIN archive_documents d ON d.id=i.document_id
       WHERE d.access_class='PUBLIC' AND d.status='VERIFIED_PUBLIC'
       ORDER BY i.created_at DESC,i.id ASC LIMIT 20`
    ).all();
  const items = (rows.results || []).map((row) => mapMemberArchiveInconsistency(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_verify: owner,
    ...archiveFlags(),
    items
  };
}

export async function getMemberArchiveInconsistency(database, principal, inconsistencyId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:archive:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(inconsistencyId, 'Inconsistency');
  const owner = archiveIsOwner(principal);
  const row = owner
    ? await database.prepare(
      `SELECT id,document_id,uncertainty_note,presented_as_fact,status FROM archive_inconsistencies WHERE id=?`
    ).bind(wanted).first()
    : await database.prepare(
      `SELECT i.id,i.document_id,i.uncertainty_note,i.presented_as_fact,i.status
       FROM archive_inconsistencies i
       JOIN archive_documents d ON d.id=i.document_id
       WHERE i.id=? AND d.access_class='PUBLIC' AND d.status='VERIFIED_PUBLIC'`
    ).bind(wanted).first();
  if (!row) fail(404, 'Archive inconsistency not found');
  return {state: 'ready', ...mapMemberArchiveInconsistency(row, {includeNote: true})};
}

export async function createMemberArchiveInconsistency(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:archive:verify');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectArchiveAutonomy(input);
  const result = await createArchiveInconsistency(database, {
    requestId: input?.requestId,
    documentId: input?.documentId || input?.document_id,
    leftAssertionSummary: input?.leftAssertionSummary || input?.left_assertion_summary,
    rightAssertionSummary: input?.rightAssertionSummary || input?.right_assertion_summary,
    uncertaintyNote: input?.uncertaintyNote || input?.uncertainty_note,
    presentedAsFact: input?.presentedAsFact ?? input?.presented_as_fact
  }, memberActor(principal));
  return {
    ...mapMemberArchiveInconsistency(result, {includeNote: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function classifyMemberArchiveInconsistency(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:archive:verify');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectArchiveAutonomy(input);
  const result = await classifyArchiveInconsistency(database, {
    requestId: input?.requestId,
    inconsistencyId: input?.inconsistencyId || input?.inconsistency_id,
    decision: input?.decision,
    rationale: input?.rationale,
    reviewerSubject: principal.subject
  }, memberActor(principal));
  return {
    ...mapMemberArchiveReview(result, {includeRationale: true}),
    presented_as_fact: false,
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

const HERITAGE_LEGAL_PLACEHOLDER = 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.';

function heritageFlags() {
  return {
    file_uploaded: false,
    live_storage: false,
    treatment_by_model: false,
    autonomous_theology: false,
    teaching_authority: false,
    live_email: false,
    email_sent: false,
    live_payment: false,
    kyc_live: false,
    emergency_dispatch: false,
    rewritten: false,
    restricted_location_exposed: false,
    legal_copy: HERITAGE_LEGAL_PLACEHOLDER,
    legal_copy_status: 'INFORMATIONAL_ONLY'
  };
}

function rejectHeritageAutonomy(input) {
  if (input?.autonomous === true || input?.autonomous_theology === true) {
    fail(400, 'AI may not determine heritage treatment or safety');
  }
  if (input?.treatmentByModel === true || input?.treatment_by_model === true) {
    fail(400, 'Models cannot determine treatment or safety');
  }
}

function heritageIsOwner(principal) {
  return (principal.roles || []).includes('OWNER_SUPERADMIN');
}

function mapMemberHeritageSite(row, {includeProvenance = false} = {}) {
  const mapped = {
    site_id: row.site_id || row.id,
    public_slug: row.public_slug,
    title: row.title,
    site_type: row.site_type,
    location_class: row.location_class,
    public_location_summary: row.location_class === 'PUBLIC_APPROXIMATE' ? row.public_location_summary : null,
    restricted_location_exposed: false,
    status: row.status,
    ...heritageFlags()
  };
  if (includeProvenance) mapped.provenance_summary = row.provenance_summary;
  return mapped;
}

function mapMemberHeritageArtifact(row, {includeCustody = false} = {}) {
  const mapped = {
    artifact_id: row.artifact_id || row.id,
    site_id: row.site_id,
    public_slug: row.public_slug,
    title: row.title,
    status: row.status,
    ...heritageFlags()
  };
  if (includeCustody) mapped.custody_summary = row.custody_summary;
  return mapped;
}

function mapMemberHeritageNeed(row, {includeSummary = false} = {}) {
  const mapped = {
    need_id: row.need_id || row.id,
    site_id: row.site_id,
    artifact_id: row.artifact_id || null,
    status: row.status,
    treatment_by_model: false,
    ...heritageFlags()
  };
  if (includeSummary) mapped.need_summary = row.need_summary;
  return mapped;
}

function mapMemberHeritageTransition(row, {includeRationale = false} = {}) {
  const mapped = {
    transition_id: row.transition_id || row.id,
    need_id: row.need_id,
    from_status: row.from_status,
    to_status: row.to_status,
    treatment_by_model: false,
    ...heritageFlags()
  };
  if (includeRationale) mapped.rationale = row.rationale;
  return mapped;
}

function mapMemberHeritageRun(row) {
  return {
    run_id: row.run_id || row.id,
    site_id: row.site_id,
    run_label: row.run_label,
    snapshot_at: row.snapshot_at,
    status: row.status,
    rewritten: false,
    ...heritageFlags()
  };
}

function mapMemberHeritageEntry(row, {includeNote = false} = {}) {
  const mapped = {
    entry_id: row.entry_id || row.id,
    run_id: row.run_id,
    artifact_id: row.artifact_id,
    custody_state: row.custody_state,
    rewritten: false,
    ...heritageFlags()
  };
  if (includeNote) mapped.note_summary = row.note_summary;
  return mapped;
}

const CURIA_LEGAL_PLACEHOLDER = 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.';
const CURIA_FORBIDDEN = /confession|spiritual.?direction|internal.?forum/i;

function curiaFlags() {
  return {
    file_uploaded: false,
    live_storage: false,
    represented_as_issued: false,
    binding_determination: false,
    autonomous_theology: false,
    teaching_authority: false,
    live_email: false,
    email_sent: false,
    live_payment: false,
    kyc_live: false,
    emergency_dispatch: false,
    legal_copy: CURIA_LEGAL_PLACEHOLDER,
    legal_copy_status: 'INFORMATIONAL_ONLY'
  };
}

function rejectCuriaAutonomy(input) {
  if (input?.autonomous === true || input?.autonomous_theology === true) {
    fail(400, 'AI may not author or approve curial documents');
  }
  if (input?.representedAsIssued === true || input?.represented_as_issued === true) {
    fail(400, 'Drafts and exports may not be represented as issued');
  }
  if (input?.bindingDetermination === true || input?.binding_determination === true) {
    fail(400, 'Precedents are never a binding determination');
  }
  const texts = [
    input?.title, input?.bodySummary, input?.body_summary, input?.findingSummary, input?.finding_summary
  ];
  if (texts.some((value) => typeof value === 'string' && CURIA_FORBIDDEN.test(value))) {
    fail(400, 'Confession and internal-forum content is not collected');
  }
}

function curiaIsOwner(principal) {
  return (principal.roles || []).includes('OWNER_SUPERADMIN');
}

function mapMemberCurialMatter(row, {includeJurisdiction = false} = {}) {
  const mapped = {
    matter_id: row.matter_id || row.id,
    public_slug: row.public_slug,
    title: row.title,
    status: row.status,
    ...curiaFlags()
  };
  if (includeJurisdiction) mapped.jurisdiction_label = row.jurisdiction_label;
  return mapped;
}

function mapMemberCurialDraft(row, {includeBody = false} = {}) {
  const mapped = {
    draft_id: row.draft_id || row.id,
    matter_id: row.matter_id,
    title: row.title,
    status: row.status,
    revision_id: row.revision_id || null,
    revision_number: row.revision_number || null,
    represented_as_issued: false,
    ...curiaFlags()
  };
  if (includeBody && row.body_summary) mapped.body_summary = row.body_summary;
  return mapped;
}

function mapMemberCurialRevision(row, {includeBody = false} = {}) {
  const mapped = {
    revision_id: row.revision_id || row.id,
    draft_id: row.draft_id,
    revision_number: row.revision_number,
    status: row.status || 'RECORDED',
    represented_as_issued: false,
    ...curiaFlags()
  };
  if (includeBody) mapped.body_summary = row.body_summary;
  return mapped;
}

function mapMemberCurialPrecedent(row, {includeSnippet = false} = {}) {
  const mapped = {
    precedent_id: row.precedent_id || row.id,
    public_slug: row.public_slug,
    title: row.title,
    issuer_label: row.issuer_label,
    jurisdiction_label: row.jurisdiction_label,
    effective_status: row.effective_status,
    status: row.status || 'PUBLISHED',
    binding_determination: false,
    ...curiaFlags()
  };
  if (includeSnippet && row.snippet_summary) mapped.snippet_summary = row.snippet_summary;
  return mapped;
}

function mapMemberCurialFinding(row, {includeSummaries = false} = {}) {
  const mapped = {
    finding_id: row.finding_id || row.id,
    draft_id: row.draft_id,
    finding_type: row.finding_type,
    status: row.status,
    ...curiaFlags()
  };
  if (includeSummaries) {
    mapped.finding_summary = row.finding_summary;
    mapped.evidence_summary = row.evidence_summary;
  }
  return mapped;
}

export async function listMemberCurialMatters(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:curia:read');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,public_slug,title,status FROM curial_matters ORDER BY created_at DESC,id ASC LIMIT 20`
  ).all();
  const items = (rows.results || []).map((row) => mapMemberCurialMatter(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_author: curiaIsOwner(principal),
    ...curiaFlags(),
    items
  };
}

export async function getMemberCurialMatter(database, principal, matterId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:curia:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(matterId, 'Matter');
  const row = await database.prepare(
    `SELECT id,public_slug,title,jurisdiction_label,status FROM curial_matters WHERE id=?`
  ).bind(wanted).first();
  if (!row) fail(404, 'Curial matter not found');
  return {state: 'ready', ...mapMemberCurialMatter(row, {includeJurisdiction: true})};
}

export async function openMemberCurialMatter(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:curia:author');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectCuriaAutonomy(input);
  const result = await openCurialMatter(database, {
    requestId: input?.requestId,
    publicSlug: input?.publicSlug || input?.public_slug,
    title: input?.title,
    jurisdictionLabel: input?.jurisdictionLabel || input?.jurisdiction_label
  }, memberActor(principal));
  return {
    ...mapMemberCurialMatter(result, {includeJurisdiction: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberCurialDrafts(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:curia:read');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,matter_id,title,status FROM curial_document_drafts ORDER BY created_at DESC,id ASC LIMIT 20`
  ).all();
  const items = (rows.results || []).map((row) => mapMemberCurialDraft(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_author: curiaIsOwner(principal),
    ...curiaFlags(),
    items
  };
}

export async function getMemberCurialDraft(database, principal, draftId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:curia:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(draftId, 'Draft');
  const row = await database.prepare(
    `SELECT id,matter_id,title,status FROM curial_document_drafts WHERE id=?`
  ).bind(wanted).first();
  if (!row) fail(404, 'Curial draft not found');
  return {state: 'ready', ...mapMemberCurialDraft(row)};
}

export async function createMemberCurialDraft(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:curia:author');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectCuriaAutonomy(input);
  const result = await createCurialDraft(database, {
    requestId: input?.requestId,
    matterId: input?.matterId || input?.matter_id,
    title: input?.title,
    bodySummary: input?.bodySummary || input?.body_summary,
    representedAsIssued: input?.representedAsIssued ?? input?.represented_as_issued
  }, memberActor(principal));
  return {
    ...mapMemberCurialDraft(result, {includeBody: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberCurialRevisions(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:curia:read');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,draft_id,revision_number,status FROM curial_draft_revisions ORDER BY revision_number DESC,id ASC LIMIT 20`
  ).all();
  const items = (rows.results || []).map((row) => mapMemberCurialRevision(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_author: curiaIsOwner(principal),
    ...curiaFlags(),
    items
  };
}

export async function getMemberCurialRevision(database, principal, revisionId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:curia:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(revisionId, 'Revision');
  const row = await database.prepare(
    `SELECT id,draft_id,revision_number,body_summary,status FROM curial_draft_revisions WHERE id=?`
  ).bind(wanted).first();
  if (!row) fail(404, 'Curial revision not found');
  return {state: 'ready', ...mapMemberCurialRevision(row, {includeBody: true})};
}

export async function addMemberCurialRevision(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:curia:author');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectCuriaAutonomy(input);
  const result = await addCurialDraftRevision(database, {
    requestId: input?.requestId,
    draftId: input?.draftId || input?.draft_id,
    bodySummary: input?.bodySummary || input?.body_summary,
    representedAsIssued: input?.representedAsIssued ?? input?.represented_as_issued
  }, memberActor(principal));
  return {
    ...mapMemberCurialRevision(result, {includeBody: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberCurialPrecedents(database, principal, storefrontKey, q) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:curia:search');
  rejectHebrewStorefront(storefrontKey);
  const searched = await searchCurialPrecedents(database, {q: q || ''});
  const items = (searched.items || []).map((row) => mapMemberCurialPrecedent(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_author: curiaIsOwner(principal),
    ...curiaFlags(),
    items
  };
}

export async function getMemberCurialPrecedent(database, principal, precedentId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:curia:search');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(precedentId, 'Precedent');
  const row = await database.prepare(
    `SELECT id,public_slug,title,issuer_label,jurisdiction_label,effective_status,status
     FROM curial_precedent_documents WHERE id=? AND status='PUBLISHED'`
  ).bind(wanted).first();
  if (!row) fail(404, 'Curial precedent not found');
  return {state: 'ready', ...mapMemberCurialPrecedent(row)};
}

export async function publishMemberCurialPrecedent(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:curia:author');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectCuriaAutonomy(input);
  const result = await publishCurialPrecedent(database, {
    requestId: input?.requestId,
    publicSlug: input?.publicSlug || input?.public_slug,
    title: input?.title,
    issuerLabel: input?.issuerLabel || input?.issuer_label,
    jurisdictionLabel: input?.jurisdictionLabel || input?.jurisdiction_label,
    effectiveStatus: input?.effectiveStatus || input?.effective_status,
    snippetSummary: input?.snippetSummary || input?.snippet_summary,
    bindingDetermination: input?.bindingDetermination ?? input?.binding_determination
  }, memberActor(principal));
  return {
    ...mapMemberCurialPrecedent(result, {includeSnippet: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberCurialFindings(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:curia:read');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,draft_id,finding_type,status FROM curial_check_findings ORDER BY created_at DESC,id ASC LIMIT 20`
  ).all();
  const items = (rows.results || []).map((row) => mapMemberCurialFinding(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_author: curiaIsOwner(principal),
    ...curiaFlags(),
    items
  };
}

export async function getMemberCurialFinding(database, principal, findingId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:curia:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(findingId, 'Finding');
  const row = await database.prepare(
    `SELECT id,draft_id,finding_type,finding_summary,evidence_summary,status FROM curial_check_findings WHERE id=?`
  ).bind(wanted).first();
  if (!row) fail(404, 'Curial check finding not found');
  return {state: 'ready', ...mapMemberCurialFinding(row, {includeSummaries: true})};
}

export async function createMemberCurialFinding(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:curia:author');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectCuriaAutonomy(input);
  const result = await createCurialCheckFinding(database, {
    requestId: input?.requestId,
    draftId: input?.draftId || input?.draft_id,
    findingType: input?.findingType || input?.finding_type,
    findingSummary: input?.findingSummary || input?.finding_summary,
    evidenceSummary: input?.evidenceSummary || input?.evidence_summary
  }, memberActor(principal));
  return {
    ...mapMemberCurialFinding(result, {includeSummaries: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function resolveMemberCurialFinding(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:curia:author');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectCuriaAutonomy(input);
  const result = await resolveCurialCheckFinding(database, {
    requestId: input?.requestId,
    findingId: input?.findingId || input?.finding_id,
    status: input?.status
  }, memberActor(principal));
  return {
    ...mapMemberCurialFinding(result),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberHeritageSites(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:heritage:read');
  rejectHebrewStorefront(storefrontKey);
  const listed = await listHeritageSites(database, {authorized: heritageIsOwner(principal)});
  const items = (listed.items || []).map((row) => mapMemberHeritageSite(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_register: heritageIsOwner(principal),
    can_report: true,
    ...heritageFlags(),
    items
  };
}

export async function getMemberHeritageSite(database, principal, siteId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:heritage:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(siteId, 'Site');
  const row = await database.prepare(
    `SELECT id,public_slug,title,site_type,provenance_summary,location_class,public_location_summary,status
     FROM heritage_sites WHERE id=?`
  ).bind(wanted).first();
  if (!row) fail(404, 'Heritage site not found');
  if (!heritageIsOwner(principal) && row.status !== 'VERIFIED') fail(404, 'Heritage site not found');
  return {state: 'ready', ...mapMemberHeritageSite(row, {includeProvenance: true})};
}

export async function registerMemberHeritageSite(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:heritage:register');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectHeritageAutonomy(input);
  const result = await registerHeritageSite(database, {
    requestId: input?.requestId,
    publicSlug: input?.publicSlug || input?.public_slug,
    title: input?.title,
    siteType: input?.siteType || input?.site_type,
    provenanceSummary: input?.provenanceSummary || input?.provenance_summary,
    locationClass: input?.locationClass || input?.location_class,
    publicLocationSummary: input?.publicLocationSummary || input?.public_location_summary,
    restrictedLocationNote: input?.restrictedLocationNote || input?.restricted_location_note,
    status: input?.status,
    verified: input?.verified
  }, memberActor(principal));
  return {
    ...mapMemberHeritageSite(result, {includeProvenance: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberHeritageArtifacts(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:heritage:read');
  rejectHebrewStorefront(storefrontKey);
  const owner = heritageIsOwner(principal);
  const rows = owner
    ? await database.prepare(
      `SELECT id,site_id,public_slug,title,status FROM heritage_artifacts
       WHERE status IN ('DRAFT','VERIFIED') ORDER BY title ASC,id ASC LIMIT 20`
    ).all()
    : await database.prepare(
      `SELECT id,site_id,public_slug,title,status FROM heritage_artifacts
       WHERE status='VERIFIED' ORDER BY title ASC,id ASC LIMIT 20`
    ).all();
  const items = (rows.results || []).map((row) => mapMemberHeritageArtifact(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_register: owner,
    ...heritageFlags(),
    items
  };
}

export async function getMemberHeritageArtifact(database, principal, artifactId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:heritage:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(artifactId, 'Artifact');
  const row = await database.prepare(
    `SELECT id,site_id,public_slug,title,custody_summary,status FROM heritage_artifacts WHERE id=?`
  ).bind(wanted).first();
  if (!row) fail(404, 'Heritage artifact not found');
  if (!heritageIsOwner(principal) && row.status !== 'VERIFIED') fail(404, 'Heritage artifact not found');
  return {state: 'ready', ...mapMemberHeritageArtifact(row, {includeCustody: true})};
}

export async function registerMemberHeritageArtifact(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:heritage:register');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectHeritageAutonomy(input);
  const result = await registerHeritageArtifact(database, {
    requestId: input?.requestId,
    siteId: input?.siteId || input?.site_id,
    publicSlug: input?.publicSlug || input?.public_slug,
    title: input?.title,
    custodySummary: input?.custodySummary || input?.custody_summary,
    status: input?.status,
    verified: input?.verified
  }, memberActor(principal));
  return {
    ...mapMemberHeritageArtifact(result, {includeCustody: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberHeritageNeeds(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:heritage:read');
  rejectHebrewStorefront(storefrontKey);
  const owner = heritageIsOwner(principal);
  const rows = owner
    ? await database.prepare(
      `SELECT id,site_id,artifact_id,status FROM heritage_preservation_needs
       ORDER BY created_at DESC,id ASC LIMIT 20`
    ).all()
    : await database.prepare(
      `SELECT id,site_id,artifact_id,status FROM heritage_preservation_needs
       WHERE reporter_subject=? ORDER BY created_at DESC,id ASC LIMIT 20`
    ).bind(principal.subject).all();
  const items = (rows.results || []).map((row) => mapMemberHeritageNeed(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_register: owner,
    can_report: true,
    ...heritageFlags(),
    items
  };
}

export async function getMemberHeritageNeed(database, principal, needId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:heritage:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(needId, 'Need');
  const owner = heritageIsOwner(principal);
  const row = await database.prepare(
    `SELECT id,site_id,artifact_id,reporter_subject,need_summary,status FROM heritage_preservation_needs WHERE id=?`
  ).bind(wanted).first();
  if (!row) fail(404, 'Preservation need not found');
  if (!owner && row.reporter_subject !== principal.subject) fail(404, 'Preservation need not found');
  return {state: 'ready', ...mapMemberHeritageNeed(row, {includeSummary: true})};
}

export async function reportMemberHeritageNeed(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:heritage:report');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectHeritageAutonomy(input);
  const result = await reportPreservationNeed(database, {
    requestId: input?.requestId,
    siteId: input?.siteId || input?.site_id,
    artifactId: input?.artifactId || input?.artifact_id,
    reporterSubject: principal.subject,
    needSummary: input?.needSummary || input?.need_summary,
    treatmentByModel: input?.treatmentByModel ?? input?.treatment_by_model
  }, memberActor(principal));
  return {
    ...mapMemberHeritageNeed(result, {includeSummary: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function getMemberHeritageTransition(database, principal, transitionId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:heritage:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(transitionId, 'Transition');
  const owner = heritageIsOwner(principal);
  const row = await database.prepare(
    `SELECT id,need_id,from_status,to_status,rationale FROM heritage_need_transitions WHERE id=?`
  ).bind(wanted).first();
  if (!row) fail(404, 'Preservation transition not found');
  if (!owner) fail(404, 'Preservation transition not found');
  return {state: 'ready', ...mapMemberHeritageTransition(row, {includeRationale: true})};
}

export async function transitionMemberHeritageNeed(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:heritage:register');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectHeritageAutonomy(input);
  const result = await transitionPreservationNeed(database, {
    requestId: input?.requestId,
    needId: input?.needId || input?.need_id,
    toStatus: input?.toStatus || input?.to_status,
    rationale: input?.rationale,
    treatmentByModel: input?.treatmentByModel ?? input?.treatment_by_model
  }, memberActor(principal));
  return {
    ...mapMemberHeritageTransition(result, {includeRationale: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberHeritageInventories(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:heritage:read');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,site_id,run_label,snapshot_at,status FROM heritage_inventory_runs
     ORDER BY snapshot_at DESC,id ASC LIMIT 20`
  ).all();
  const items = (rows.results || []).map((row) => mapMemberHeritageRun(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_register: heritageIsOwner(principal),
    ...heritageFlags(),
    items
  };
}

export async function getMemberHeritageInventory(database, principal, runId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:heritage:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(runId, 'Inventory');
  const row = await database.prepare(
    `SELECT id,site_id,run_label,snapshot_at,status FROM heritage_inventory_runs WHERE id=?`
  ).bind(wanted).first();
  if (!row) fail(404, 'Heritage inventory not found');
  return {state: 'ready', ...mapMemberHeritageRun(row)};
}

export async function openMemberHeritageInventory(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:heritage:register');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectHeritageAutonomy(input);
  const result = await openHeritageInventoryRun(database, {
    requestId: input?.requestId,
    siteId: input?.siteId || input?.site_id,
    runLabel: input?.runLabel || input?.run_label,
    snapshotAt: input?.snapshotAt ?? input?.snapshot_at
  }, memberActor(principal));
  return {
    ...mapMemberHeritageRun(result),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function listMemberHeritageEntries(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:heritage:read');
  rejectHebrewStorefront(storefrontKey);
  const rows = await database.prepare(
    `SELECT id,run_id,artifact_id,custody_state FROM heritage_inventory_entries
     ORDER BY created_at DESC,id ASC LIMIT 20`
  ).all();
  const items = (rows.results || []).map((row) => mapMemberHeritageEntry(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_register: heritageIsOwner(principal),
    ...heritageFlags(),
    items
  };
}

export async function getMemberHeritageEntry(database, principal, entryId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:heritage:read');
  rejectHebrewStorefront(storefrontKey);
  const wanted = idValue(entryId, 'Entry');
  const row = await database.prepare(
    `SELECT id,run_id,artifact_id,custody_state,note_summary FROM heritage_inventory_entries WHERE id=?`
  ).bind(wanted).first();
  if (!row) fail(404, 'Heritage inventory entry not found');
  return {state: 'ready', ...mapMemberHeritageEntry(row, {includeNote: true})};
}

export async function addMemberHeritageEntry(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:heritage:register');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectHeritageAutonomy(input);
  const result = await addHeritageInventoryEntry(database, {
    requestId: input?.requestId,
    runId: input?.runId || input?.run_id,
    artifactId: input?.artifactId || input?.artifact_id,
    custodyState: input?.custodyState || input?.custody_state,
    noteSummary: input?.noteSummary || input?.note_summary
  }, memberActor(principal));
  return {
    ...mapMemberHeritageEntry(result, {includeNote: true}),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

const RIGHTS_LEGAL_PLACEHOLDER = 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.';

function rightsFlags() {
  return {
    file_uploaded: false,
    live_storage: false,
    legal_ownership_claimed: false,
    legal_guarantee: false,
    autonomous_theology: false,
    teaching_authority: false,
    live_email: false,
    email_sent: false,
    live_payment: false,
    kyc_live: false,
    emergency_dispatch: false,
    legal_copy: RIGHTS_LEGAL_PLACEHOLDER,
    legal_copy_status: 'INFORMATIONAL_ONLY'
  };
}

function rejectRightsAutonomy(input) {
  if (input?.autonomous === true || input?.autonomous_theology === true) {
    fail(400, 'AI may not decide archive ownership or licenses');
  }
  if (input?.legalOwnershipClaimed === true || input?.legal_ownership_claimed === true) {
    fail(400, 'Ownership assertions are never represented as legal ownership');
  }
  if (input?.legalGuarantee === true || input?.legal_guarantee === true) {
    fail(400, 'Use checks never provide a legal guarantee');
  }
}

function rightsIsOwner(principal) {
  return (principal.roles || []).includes('OWNER_SUPERADMIN');
}

function mapRightsWork(row, {includeCreator = false} = {}) {
  const mapped = {
    work_id: row.work_id || row.id,
    public_slug: row.public_slug,
    title: row.title,
    work_type: row.work_type,
    status: row.status,
    ...rightsFlags()
  };
  if (includeCreator) mapped.creator_label = row.creator_label;
  return mapped;
}

function mapRightsAssertion(row, {includeBasis = false} = {}) {
  const mapped = {
    assertion_id: row.assertion_id || row.id,
    work_id: row.work_id,
    candidate_owner_label: row.candidate_owner_label,
    right_type: row.right_type,
    status: row.status,
    legal_ownership_claimed: false,
    ...rightsFlags()
  };
  if (includeBasis) mapped.basis_summary = row.basis_summary;
  return mapped;
}

function mapRightsEvidence(row, {includeSummary = false} = {}) {
  const mapped = {
    evidence_id: row.evidence_id || row.id,
    assertion_id: row.assertion_id,
    status: row.status || 'RECORDED',
    ...rightsFlags()
  };
  if (includeSummary) {
    mapped.evidence_summary = row.evidence_summary;
    mapped.source_citation = row.source_citation;
    mapped.reliability_note = row.reliability_note;
  }
  return mapped;
}

function mapRightsPermission(row, {includeUse = false} = {}) {
  const mapped = {
    permission_request_id: row.permission_request_id || row.id,
    work_id: row.work_id,
    territory_label: row.territory_label,
    term_label: row.term_label,
    media_label: row.media_label,
    audience_label: row.audience_label,
    status: row.status,
    ...rightsFlags()
  };
  if (includeUse) mapped.intended_use_summary = row.intended_use_summary;
  return mapped;
}

function mapRightsMessage(row, {includeSummary = false} = {}) {
  const mapped = {
    message_id: row.message_id || row.id,
    permission_request_id: row.permission_request_id || row.request_id_ref,
    status: row.status || 'RECORDED',
    ...rightsFlags()
  };
  if (includeSummary) mapped.message_summary = row.message_summary;
  return mapped;
}

function mapRightsLicense(row, {includeParty = false} = {}) {
  const mapped = {
    license_id: row.license_id || row.id,
    work_id: row.work_id,
    title: row.title,
    status: row.status,
    ...rightsFlags()
  };
  if (includeParty) mapped.party_label = row.party_label;
  return mapped;
}

function mapRightsTerm(row, {includeSummary = false} = {}) {
  const mapped = {
    term_id: row.term_id || row.id,
    license_id: row.license_id,
    restriction_class: row.restriction_class,
    status: row.status || 'RECORDED',
    ...rightsFlags()
  };
  if (includeSummary) {
    mapped.term_summary = row.term_summary;
    mapped.clause_citation = row.clause_citation;
  }
  return mapped;
}

function mapRightsCheck(row, {includeSummaries = false} = {}) {
  const mapped = {
    use_check_id: row.use_check_id || row.id,
    license_id: row.license_id,
    result_status: row.result_status,
    legal_guarantee: false,
    status: row.status || 'RECORDED',
    ...rightsFlags()
  };
  if (includeSummaries) {
    mapped.proposed_use_summary = row.proposed_use_summary;
    mapped.cited_terms_summary = row.cited_terms_summary;
  }
  return mapped;
}

async function rightsList(database, sql) {
  const rows = await database.prepare(sql).all();
  return rows.results || [];
}

export async function listMemberRightsWorks(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:rights:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await rightsList(database,
    `SELECT id,public_slug,title,work_type,status FROM archive_rights_works ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapRightsWork(row));
  return {state: items.length ? 'ready' : 'empty', can_review: rightsIsOwner(principal), ...rightsFlags(), items};
}

export async function getMemberRightsWork(database, principal, workId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:rights:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,public_slug,title,work_type,creator_label,status FROM archive_rights_works WHERE id=?`
  ).bind(idValue(workId, 'Work')).first();
  if (!row) fail(404, 'Archive rights work not found');
  return {state: 'ready', ...mapRightsWork(row, {includeCreator: true})};
}

export async function registerMemberRightsWork(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:rights:review');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectRightsAutonomy(input);
  const result = await registerArchiveRightsWork(database, {
    requestId: input?.requestId,
    publicSlug: input?.publicSlug || input?.public_slug,
    title: input?.title,
    workType: input?.workType || input?.work_type,
    creatorLabel: input?.creatorLabel || input?.creator_label
  }, memberActor(principal));
  return {...mapRightsWork(result, {includeCreator: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberRightsAssertions(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:rights:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await rightsList(database,
    `SELECT id,work_id,candidate_owner_label,right_type,status FROM archive_rights_ownership_assertions ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapRightsAssertion(row));
  return {state: items.length ? 'ready' : 'empty', can_review: rightsIsOwner(principal), ...rightsFlags(), items};
}

export async function getMemberRightsAssertion(database, principal, assertionId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:rights:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,work_id,candidate_owner_label,right_type,basis_summary,status FROM archive_rights_ownership_assertions WHERE id=?`
  ).bind(idValue(assertionId, 'Assertion')).first();
  if (!row) fail(404, 'Ownership assertion not found');
  return {state: 'ready', ...mapRightsAssertion(row, {includeBasis: true})};
}

export async function assertMemberRightsOwnership(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:rights:review');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectRightsAutonomy(input);
  const result = await assertArchiveOwnership(database, {
    requestId: input?.requestId,
    workId: input?.workId || input?.work_id,
    candidateOwnerLabel: input?.candidateOwnerLabel || input?.candidate_owner_label,
    rightType: input?.rightType || input?.right_type,
    basisSummary: input?.basisSummary || input?.basis_summary,
    legalOwnershipClaimed: input?.legalOwnershipClaimed ?? input?.legal_ownership_claimed
  }, memberActor(principal));
  return {...mapRightsAssertion(result, {includeBasis: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberRightsEvidence(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:rights:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await rightsList(database,
    `SELECT id,assertion_id,status FROM archive_rights_ownership_evidence ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapRightsEvidence(row));
  return {state: items.length ? 'ready' : 'empty', can_review: rightsIsOwner(principal), ...rightsFlags(), items};
}

export async function getMemberRightsEvidence(database, principal, evidenceId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:rights:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,assertion_id,evidence_summary,source_citation,reliability_note,status FROM archive_rights_ownership_evidence WHERE id=?`
  ).bind(idValue(evidenceId, 'Evidence')).first();
  if (!row) fail(404, 'Ownership evidence not found');
  return {state: 'ready', ...mapRightsEvidence(row, {includeSummary: true})};
}

export async function addMemberRightsEvidence(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:rights:review');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectRightsAutonomy(input);
  const result = await addArchiveOwnershipEvidence(database, {
    requestId: input?.requestId,
    assertionId: input?.assertionId || input?.assertion_id,
    evidenceSummary: input?.evidenceSummary || input?.evidence_summary,
    sourceCitation: input?.sourceCitation || input?.source_citation,
    reliabilityNote: input?.reliabilityNote || input?.reliability_note
  }, memberActor(principal));
  return {...mapRightsEvidence(result, {includeSummary: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function reviewMemberRightsAssertion(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:rights:review');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectRightsAutonomy(input);
  const result = await reviewArchiveOwnershipAssertion(database, {
    requestId: input?.requestId,
    assertionId: input?.assertionId || input?.assertion_id,
    status: input?.status,
    legalOwnershipClaimed: input?.legalOwnershipClaimed ?? input?.legal_ownership_claimed
  }, memberActor(principal));
  return {...mapRightsAssertion(result), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberRightsPermissions(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:rights:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await rightsList(database,
    `SELECT id,work_id,territory_label,term_label,media_label,audience_label,status FROM archive_rights_permission_requests ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapRightsPermission(row));
  return {state: items.length ? 'ready' : 'empty', can_review: rightsIsOwner(principal), ...rightsFlags(), items};
}

export async function getMemberRightsPermission(database, principal, permissionId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:rights:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,work_id,intended_use_summary,territory_label,term_label,media_label,audience_label,status FROM archive_rights_permission_requests WHERE id=?`
  ).bind(idValue(permissionId, 'Permission')).first();
  if (!row) fail(404, 'Permission request not found');
  return {state: 'ready', ...mapRightsPermission(row, {includeUse: true})};
}

export async function openMemberRightsPermission(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:rights:review');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectRightsAutonomy(input);
  const result = await openArchivePermissionRequest(database, {
    requestId: input?.requestId,
    workId: input?.workId || input?.work_id,
    intendedUseSummary: input?.intendedUseSummary || input?.intended_use_summary,
    territoryLabel: input?.territoryLabel || input?.territory_label,
    termLabel: input?.termLabel || input?.term_label,
    mediaLabel: input?.mediaLabel || input?.media_label,
    audienceLabel: input?.audienceLabel || input?.audience_label
  }, memberActor(principal));
  return {...mapRightsPermission(result, {includeUse: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberRightsMessages(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:rights:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await rightsList(database,
    `SELECT id,request_id_ref,status FROM archive_rights_request_messages ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapRightsMessage(row));
  return {state: items.length ? 'ready' : 'empty', can_review: rightsIsOwner(principal), ...rightsFlags(), items};
}

export async function getMemberRightsMessage(database, principal, messageId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:rights:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,request_id_ref,message_summary,status FROM archive_rights_request_messages WHERE id=?`
  ).bind(idValue(messageId, 'Message')).first();
  if (!row) fail(404, 'Permission message not found');
  return {state: 'ready', ...mapRightsMessage(row, {includeSummary: true})};
}

export async function addMemberRightsMessage(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:rights:review');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectRightsAutonomy(input);
  const result = await addArchivePermissionMessage(database, {
    requestId: input?.requestId,
    permissionRequestId: input?.permissionRequestId || input?.permission_request_id,
    messageSummary: input?.messageSummary || input?.message_summary
  }, memberActor(principal));
  return {...mapRightsMessage(result, {includeSummary: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function decideMemberRightsPermission(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:rights:review');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectRightsAutonomy(input);
  const result = await decideArchivePermissionRequest(database, {
    requestId: input?.requestId,
    permissionRequestId: input?.permissionRequestId || input?.permission_request_id,
    status: input?.status
  }, memberActor(principal));
  return {...mapRightsPermission(result), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberRightsLicenses(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:rights:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await rightsList(database,
    `SELECT id,work_id,title,status FROM archive_rights_licenses ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapRightsLicense(row));
  return {state: items.length ? 'ready' : 'empty', can_review: rightsIsOwner(principal), ...rightsFlags(), items};
}

export async function getMemberRightsLicense(database, principal, licenseId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:rights:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,work_id,title,party_label,status FROM archive_rights_licenses WHERE id=?`
  ).bind(idValue(licenseId, 'License')).first();
  if (!row) fail(404, 'Archive license not found');
  return {state: 'ready', ...mapRightsLicense(row, {includeParty: true})};
}

export async function registerMemberRightsLicense(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:rights:review');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectRightsAutonomy(input);
  const result = await registerArchiveLicense(database, {
    requestId: input?.requestId,
    workId: input?.workId || input?.work_id,
    title: input?.title,
    partyLabel: input?.partyLabel || input?.party_label,
    status: input?.status
  }, memberActor(principal));
  return {...mapRightsLicense(result, {includeParty: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberRightsTerms(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:rights:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await rightsList(database,
    `SELECT id,license_id,restriction_class,status FROM archive_rights_license_terms ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapRightsTerm(row));
  return {state: items.length ? 'ready' : 'empty', can_review: rightsIsOwner(principal), ...rightsFlags(), items};
}

export async function getMemberRightsTerm(database, principal, termId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:rights:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,license_id,term_summary,restriction_class,clause_citation,status FROM archive_rights_license_terms WHERE id=?`
  ).bind(idValue(termId, 'Term')).first();
  if (!row) fail(404, 'License term not found');
  return {state: 'ready', ...mapRightsTerm(row, {includeSummary: true})};
}

export async function addMemberRightsTerm(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:rights:review');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectRightsAutonomy(input);
  const result = await addArchiveLicenseTerm(database, {
    requestId: input?.requestId,
    licenseId: input?.licenseId || input?.license_id,
    termSummary: input?.termSummary || input?.term_summary,
    restrictionClass: input?.restrictionClass || input?.restriction_class,
    clauseCitation: input?.clauseCitation || input?.clause_citation
  }, memberActor(principal));
  return {...mapRightsTerm(result, {includeSummary: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberRightsChecks(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:rights:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await rightsList(database,
    `SELECT id,license_id,result_status,status FROM archive_rights_use_checks ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapRightsCheck(row));
  return {state: items.length ? 'ready' : 'empty', can_review: rightsIsOwner(principal), ...rightsFlags(), items};
}

export async function getMemberRightsCheck(database, principal, checkId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:rights:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,license_id,proposed_use_summary,result_status,cited_terms_summary,status FROM archive_rights_use_checks WHERE id=?`
  ).bind(idValue(checkId, 'Check')).first();
  if (!row) fail(404, 'Use check not found');
  return {state: 'ready', ...mapRightsCheck(row, {includeSummaries: true})};
}

export async function runMemberRightsCheck(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:rights:review');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectRightsAutonomy(input);
  const result = await runArchiveUseCheck(database, {
    requestId: input?.requestId,
    licenseId: input?.licenseId || input?.license_id,
    proposedUseSummary: input?.proposedUseSummary || input?.proposed_use_summary,
    legalGuarantee: input?.legalGuarantee ?? input?.legal_guarantee
  }, memberActor(principal));
  return {...mapRightsCheck(result, {includeSummaries: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

const DOSSIER_FORBIDDEN = /confession|spiritual.?direction|internal.?forum/i;

function dossierFlags() {
  return {
    file_uploaded: false,
    live_storage: false,
    suitability_scored: false,
    suitability_inferred: false,
    conclusion_exposed: false,
    autonomous_theology: false,
    teaching_authority: false,
    live_email: false,
    email_sent: false,
    live_payment: false,
    kyc_live: false,
    emergency_dispatch: false,
    legal_copy: 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.',
    legal_copy_status: 'INFORMATIONAL_ONLY'
  };
}

function dossierIsOwner(principal) {
  return (principal.roles || []).includes('OWNER_SUPERADMIN');
}

function rejectDossierAutonomy(input) {
  if (input?.autonomous === true || input?.autonomous_theology === true) {
    fail(400, 'AI may not rank candidates or decide appointments');
  }
  if (input?.suitabilityScored === true || input?.suitability_scored === true) {
    fail(400, 'Dossiers never compute suitability or ranking scores');
  }
  if (input?.suitabilityInferred === true || input?.suitability_inferred === true) {
    fail(400, 'Completeness findings never infer suitability');
  }
  if (input?.conclusionExposed === true || input?.conclusion_exposed === true) {
    fail(400, 'Review stages do not expose substantive conclusions');
  }
  const texts = [
    input?.purposeSummary, input?.purpose_summary, input?.provenanceSummary, input?.provenance_summary,
    input?.evidenceSummary, input?.evidence_summary, input?.reasonSummary, input?.reason_summary,
    input?.stageLabel, input?.stage_label
  ];
  if (texts.some((value) => typeof value === 'string' && DOSSIER_FORBIDDEN.test(value))) {
    fail(400, 'Confession and internal-forum content is not collected');
  }
}

function mapDossier(row, {includePurpose = false} = {}) {
  const mapped = {
    dossier_id: row.dossier_id || row.id,
    opaque_reference: row.opaque_reference,
    process_type_label: row.process_type_label,
    classification_label: row.classification_label,
    status: row.status,
    suitability_scored: false,
    ...dossierFlags()
  };
  if (includePurpose) {
    mapped.purpose_summary = row.purpose_summary;
    mapped.competent_authority_label = row.competent_authority_label;
  }
  return mapped;
}

function mapDossierDocument(row, {includeProvenance = false} = {}) {
  const mapped = {
    document_id: row.document_id || row.id,
    dossier_id: row.dossier_id,
    document_class: row.document_class,
    status: row.status,
    file_uploaded: false,
    live_storage: false,
    ...dossierFlags()
  };
  if (includeProvenance) mapped.provenance_summary = row.provenance_summary;
  return mapped;
}

function mapDossierGrant(row) {
  return {
    grant_id: row.grant_id || row.id,
    dossier_id: row.dossier_id,
    grant_scope: row.grant_scope,
    status: row.status,
    self: true,
    ...dossierFlags()
  };
}

function mapRequirementSet(row, {includeProcess = false} = {}) {
  const mapped = {
    requirement_set_id: row.requirement_set_id || row.id,
    public_slug: row.public_slug,
    title: row.title,
    status: row.status,
    human_approved: Boolean(row.human_approved),
    ...dossierFlags()
  };
  if (includeProcess) mapped.process_type_label = row.process_type_label;
  return mapped;
}

function mapRequirementFinding(row, {includeEvidence = false} = {}) {
  const mapped = {
    finding_id: row.finding_id || row.id,
    dossier_id: row.dossier_id,
    requirement_set_id: row.requirement_set_id,
    document_class: row.document_class,
    finding_status: row.finding_status,
    suitability_inferred: false,
    status: row.status || 'RECORDED',
    ...dossierFlags()
  };
  if (includeEvidence) mapped.evidence_summary = row.evidence_summary;
  return mapped;
}

function mapReviewStage(row, {includeDue = false} = {}) {
  const mapped = {
    stage_id: row.stage_id || row.id,
    dossier_id: row.dossier_id,
    stage_label: row.stage_label,
    status: row.status,
    conclusion_exposed: false,
    ...dossierFlags()
  };
  if (includeDue) mapped.due_at_label = row.due_at_label;
  return mapped;
}

function mapReviewTransition(row, {includeReason = false} = {}) {
  const mapped = {
    transition_id: row.transition_id || row.id,
    stage_id: row.stage_id,
    dossier_id: row.dossier_id,
    from_status: row.from_status,
    to_status: row.to_status,
    conclusion_exposed: false,
    status: row.status || 'RECORDED',
    ...dossierFlags()
  };
  if (includeReason) mapped.reason_summary = row.reason_summary;
  return mapped;
}

async function dossierList(database, sql, binds = []) {
  const statement = database.prepare(sql);
  const rows = binds.length ? await statement.bind(...binds).all() : await statement.all();
  return rows.results || [];
}

export async function listMemberAppointmentDossiers(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:appointments:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await dossierList(database,
    `SELECT id,opaque_reference,process_type_label,classification_label,status FROM appt_dossiers ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapDossier(row));
  return {state: items.length ? 'ready' : 'empty', can_coordinate: dossierIsOwner(principal), ...dossierFlags(), items};
}

export async function getMemberAppointmentDossier(database, principal, dossierId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:appointments:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,opaque_reference,purpose_summary,process_type_label,classification_label,competent_authority_label,status FROM appt_dossiers WHERE id=?`
  ).bind(idValue(dossierId, 'Dossier')).first();
  if (!row) fail(404, 'Appointment dossier not found');
  return {state: 'ready', ...mapDossier(row, {includePurpose: true})};
}

export async function openMemberAppointmentDossier(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:appointments:coordinate');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectDossierAutonomy(input);
  const result = await openAppointmentDossier(database, {
    requestId: input?.requestId,
    opaqueReference: input?.opaqueReference || input?.opaque_reference,
    purposeSummary: input?.purposeSummary || input?.purpose_summary,
    processTypeLabel: input?.processTypeLabel || input?.process_type_label,
    classificationLabel: input?.classificationLabel || input?.classification_label,
    competentAuthorityLabel: input?.competentAuthorityLabel || input?.competent_authority_label,
    suitabilityScored: input?.suitabilityScored ?? input?.suitability_scored
  }, memberActor(principal));
  return {...mapDossier(result, {includePurpose: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberAppointmentDocuments(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:appointments:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await dossierList(database,
    `SELECT id,dossier_id,document_class,status FROM appt_dossier_documents ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapDossierDocument(row));
  return {state: items.length ? 'ready' : 'empty', can_coordinate: dossierIsOwner(principal), ...dossierFlags(), items};
}

export async function getMemberAppointmentDocument(database, principal, documentId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:appointments:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,dossier_id,document_class,provenance_summary,status FROM appt_dossier_documents WHERE id=?`
  ).bind(idValue(documentId, 'Document')).first();
  if (!row) fail(404, 'Dossier document not found');
  return {state: 'ready', ...mapDossierDocument(row, {includeProvenance: true})};
}

export async function addMemberAppointmentDocument(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:appointments:coordinate');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectDossierAutonomy(input);
  const documentClass = input?.documentClass || input?.document_class;
  const provenanceSummary = input?.provenanceSummary || input?.provenance_summary;
  const objectKey = `checksum-${await sha256Hex(JSON.stringify({
    document_class: documentClass,
    provenance_summary: provenanceSummary
  }))}`;
  const result = await addAppointmentDossierDocument(database, {
    requestId: input?.requestId,
    dossierId: input?.dossierId || input?.dossier_id,
    documentClass,
    provenanceSummary,
    objectKey,
    status: input?.status
  }, memberActor(principal));
  return {...mapDossierDocument(result, {includeProvenance: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberAppointmentGrants(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:appointments:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await dossierList(database,
    `SELECT id,dossier_id,grant_scope,status FROM appt_dossier_grants ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapDossierGrant(row));
  return {state: items.length ? 'ready' : 'empty', can_coordinate: dossierIsOwner(principal), ...dossierFlags(), items};
}

export async function getMemberAppointmentGrant(database, principal, grantId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:appointments:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,dossier_id,grant_scope,status FROM appt_dossier_grants WHERE id=?`
  ).bind(idValue(grantId, 'Grant')).first();
  if (!row) fail(404, 'Dossier grant not found');
  return {state: 'ready', ...mapDossierGrant(row)};
}

export async function grantMemberAppointmentAccess(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:appointments:coordinate');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectDossierAutonomy(input);
  const result = await grantAppointmentDossierAccess(database, {
    requestId: input?.requestId,
    dossierId: input?.dossierId || input?.dossier_id,
    granteeSubject: input?.granteeSubject || input?.grantee_subject,
    grantScope: input?.grantScope || input?.grant_scope
  }, memberActor(principal));
  return {...mapDossierGrant(result), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberAppointmentRequirementSets(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:appointments:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await dossierList(database,
    `SELECT id,public_slug,title,status,human_approved FROM appt_requirement_sets ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapRequirementSet(row));
  return {state: items.length ? 'ready' : 'empty', can_coordinate: dossierIsOwner(principal), ...dossierFlags(), items};
}

export async function getMemberAppointmentRequirementSet(database, principal, setId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:appointments:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,public_slug,title,process_type_label,status,human_approved FROM appt_requirement_sets WHERE id=?`
  ).bind(idValue(setId, 'Requirement set')).first();
  if (!row) fail(404, 'Requirement set not found');
  return {state: 'ready', ...mapRequirementSet(row, {includeProcess: true})};
}

export async function approveMemberAppointmentRequirementSet(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:appointments:coordinate');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectDossierAutonomy(input);
  const result = await approveAppointmentRequirementSet(database, {
    requestId: input?.requestId,
    publicSlug: input?.publicSlug || input?.public_slug,
    title: input?.title,
    processTypeLabel: input?.processTypeLabel || input?.process_type_label,
    humanApproved: input?.humanApproved ?? input?.human_approved
  }, memberActor(principal));
  return {...mapRequirementSet(result, {includeProcess: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberAppointmentFindings(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:appointments:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await dossierList(database,
    `SELECT id,dossier_id,requirement_set_id,document_class,finding_status,status FROM appt_dossier_requirements ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapRequirementFinding(row));
  return {state: items.length ? 'ready' : 'empty', can_coordinate: dossierIsOwner(principal), ...dossierFlags(), items};
}

export async function getMemberAppointmentFinding(database, principal, findingId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:appointments:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,dossier_id,requirement_set_id,document_class,finding_status,evidence_summary,status FROM appt_dossier_requirements WHERE id=?`
  ).bind(idValue(findingId, 'Finding')).first();
  if (!row) fail(404, 'Requirement finding not found');
  return {state: 'ready', ...mapRequirementFinding(row, {includeEvidence: true})};
}

export async function recordMemberAppointmentFinding(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:appointments:coordinate');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectDossierAutonomy(input);
  const result = await recordAppointmentRequirementFinding(database, {
    requestId: input?.requestId,
    dossierId: input?.dossierId || input?.dossier_id,
    requirementSetId: input?.requirementSetId || input?.requirement_set_id,
    documentClass: input?.documentClass || input?.document_class,
    findingStatus: input?.findingStatus || input?.finding_status,
    evidenceSummary: input?.evidenceSummary || input?.evidence_summary,
    suitabilityInferred: input?.suitabilityInferred ?? input?.suitability_inferred
  }, memberActor(principal));
  return {...mapRequirementFinding(result, {includeEvidence: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberAppointmentStages(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:appointments:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await dossierList(database,
    `SELECT id,dossier_id,stage_label,status FROM appt_review_stages ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapReviewStage(row));
  return {state: items.length ? 'ready' : 'empty', can_coordinate: dossierIsOwner(principal), ...dossierFlags(), items};
}

export async function getMemberAppointmentStage(database, principal, stageId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:appointments:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,dossier_id,stage_label,due_at_label,status FROM appt_review_stages WHERE id=?`
  ).bind(idValue(stageId, 'Stage')).first();
  if (!row) fail(404, 'Review stage not found');
  return {state: 'ready', ...mapReviewStage(row, {includeDue: true})};
}

export async function openMemberAppointmentStage(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:appointments:coordinate');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectDossierAutonomy(input);
  const result = await openAppointmentReviewStage(database, {
    requestId: input?.requestId,
    dossierId: input?.dossierId || input?.dossier_id,
    stageLabel: input?.stageLabel || input?.stage_label,
    dueAtLabel: input?.dueAtLabel || input?.due_at_label,
    assigneeSubject: input?.assigneeSubject || input?.assignee_subject,
    conclusionExposed: input?.conclusionExposed ?? input?.conclusion_exposed
  }, memberActor(principal));
  return {...mapReviewStage(result, {includeDue: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberAppointmentTransitions(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:appointments:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await dossierList(database,
    `SELECT id,stage_id,from_status,to_status,status FROM appt_review_transitions ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapReviewTransition(row));
  return {state: items.length ? 'ready' : 'empty', can_coordinate: dossierIsOwner(principal), ...dossierFlags(), items};
}

export async function getMemberAppointmentTransition(database, principal, transitionId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:appointments:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,stage_id,from_status,to_status,reason_summary,status FROM appt_review_transitions WHERE id=?`
  ).bind(idValue(transitionId, 'Transition')).first();
  if (!row) fail(404, 'Review transition not found');
  return {state: 'ready', ...mapReviewTransition(row, {includeReason: true})};
}

export async function transitionMemberAppointmentStage(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:appointments:coordinate');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectDossierAutonomy(input);
  const result = await transitionAppointmentReviewStage(database, {
    requestId: input?.requestId,
    stageId: input?.stageId || input?.stage_id,
    toStatus: input?.toStatus || input?.to_status,
    actorSubject: input?.actorSubject || input?.actor_subject,
    reasonSummary: input?.reasonSummary || input?.reason_summary,
    conclusionExposed: input?.conclusionExposed ?? input?.conclusion_exposed
  }, memberActor(principal));
  return {...mapReviewTransition(result, {includeReason: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberAppointmentQueue(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:appointments:track');
  rejectHebrewStorefront(storefrontKey);
  const listed = await listAppointmentReviewQueue(database, dossierIsOwner(principal)
    ? {}
    : {assigneeSubject: principal.subject});
  const items = (listed.items || []).map((row) => mapReviewStage(row, {includeDue: true}));
  return {state: items.length ? 'ready' : 'empty', can_coordinate: dossierIsOwner(principal), ...dossierFlags(), items};
}

const SYNOD_FORBIDDEN = /\bconfession\b|\bspiritual[ -]?direction\b|\binternal[ -]?forum\b/i;

function synodIsOwner(principal) {
  return (principal.roles || []).includes('OWNER_SUPERADMIN');
}

function synodFlags() {
  return {
    ai_final_conclusion: false,
    human_approved: false,
    faith_inferred: false,
    live_email: false,
    autonomous_theology: false,
    live_payment: false,
    legal_copy: 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.'
  };
}

function rejectSynodAutonomy(input) {
  if (input?.autonomous === true || input?.autonomous_theology === true) {
    fail(400, 'AI cannot author a final consultation conclusion');
  }
  if (input?.faithInferred === true || input?.faith_inferred === true) {
    fail(400, 'Faith is not inferred from consultation participation');
  }
  const texts = [
    input?.title, input?.purposeSummary, input?.purpose_summary, input?.answerSummary, input?.answer_summary,
    input?.bodySummary, input?.body_summary, input?.methodSummary, input?.method_summary,
    input?.coverageSummary, input?.coverage_summary, input?.minorityThemesSummary, input?.minority_themes_summary,
    input?.themeLabel, input?.theme_label, input?.themeSummary, input?.theme_summary
  ];
  if (texts.some((value) => typeof value === 'string' && SYNOD_FORBIDDEN.test(value))) {
    fail(400, 'Confession and internal-forum content is not collected');
  }
}

function mapSynodConsultation(row, {includePurpose = false} = {}) {
  const mapped = {
    consultation_id: row.consultation_id || row.id,
    public_slug: row.public_slug,
    title: row.title,
    participation_mode: row.participation_mode,
    status: row.status,
    faith_scope: 'CATHOLIC',
    ...synodFlags()
  };
  if (includePurpose) mapped.purpose_summary = row.purpose_summary;
  return mapped;
}

function mapSynodGrant(row) {
  return {
    grant_id: row.grant_id || row.id,
    consultation_id: row.consultation_id,
    status: row.status,
    self: true,
    ...synodFlags()
  };
}

function mapSynodResponse(row, {includeAnswer = false} = {}) {
  const mapped = {
    response_id: row.response_id || row.id,
    consultation_id: row.consultation_id,
    privacy_choice: row.privacy_choice,
    status: row.status,
    acknowledgment_code: row.acknowledgment_code,
    self: true,
    ...synodFlags()
  };
  if (includeAnswer) mapped.answer_summary = row.answer_summary;
  return mapped;
}

function mapSynodMaterial(row, {includeBody = false} = {}) {
  const mapped = {
    material_id: row.material_id || row.id,
    consultation_id: row.consultation_id,
    public_slug: row.public_slug,
    title: row.title,
    source_label: row.source_label,
    language_tag: row.language_tag,
    version_number: row.version_number,
    status: row.status,
    ...synodFlags()
  };
  if (includeBody) mapped.body_summary = row.body_summary;
  return mapped;
}

function mapSynodProgress(row) {
  return {
    progress_id: row.progress_id || row.id,
    material_id: row.material_id,
    progress_percent: row.progress_percent,
    status: row.status,
    self: true,
    ...synodFlags()
  };
}

function mapSynodSynthesis(row, {includeMethod = false} = {}) {
  const mapped = {
    synthesis_run_id: row.synthesis_run_id || row.id,
    consultation_id: row.consultation_id,
    theme_id: row.theme_id,
    theme_label: row.theme_label,
    status: row.status,
    ai_final_conclusion: false,
    ...synodFlags(),
    human_approved: Boolean(row.human_approved)
  };
  if (includeMethod) {
    mapped.method_summary = row.method_summary;
    mapped.coverage_summary = row.coverage_summary;
    mapped.minority_themes_summary = row.minority_themes_summary;
    mapped.theme_summary = row.theme_summary;
    mapped.source_link_summary = row.source_link_summary;
  }
  return mapped;
}

async function synodList(database, sql, binds = []) {
  const statement = database.prepare(sql);
  const rows = binds.length ? await statement.bind(...binds).all() : await statement.all();
  return rows.results || [];
}

export async function listMemberSynodConsultations(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:synod:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await synodList(database,
    `SELECT id,public_slug,title,participation_mode,status FROM synod_consultations ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapSynodConsultation(row));
  return {state: items.length ? 'ready' : 'empty', can_moderate: synodIsOwner(principal), ...synodFlags(), items};
}

export async function getMemberSynodConsultation(database, principal, consultationId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:synod:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,public_slug,title,purpose_summary,participation_mode,status FROM synod_consultations WHERE id=?`
  ).bind(idValue(consultationId, 'Consultation')).first();
  if (!row) fail(404, 'Synodal consultation not found');
  return {state: 'ready', ...mapSynodConsultation(row, {includePurpose: true})};
}

export async function openMemberSynodConsultation(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:synod:moderate');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectSynodAutonomy(input);
  const result = await openSynodConsultation(database, {
    requestId: input?.requestId,
    publicSlug: input?.publicSlug || input?.public_slug,
    title: input?.title,
    purposeSummary: input?.purposeSummary || input?.purpose_summary,
    participationMode: input?.participationMode || input?.participation_mode
  }, memberActor(principal));
  return {...mapSynodConsultation(result, {includePurpose: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberSynodGrants(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:synod:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await synodList(database,
    `SELECT id,consultation_id,status FROM synod_participation_grants ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapSynodGrant(row));
  return {state: items.length ? 'ready' : 'empty', can_moderate: synodIsOwner(principal), ...synodFlags(), items};
}

export async function getMemberSynodGrant(database, principal, grantId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:synod:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,consultation_id,status FROM synod_participation_grants WHERE id=?`
  ).bind(idValue(grantId, 'Grant')).first();
  if (!row) fail(404, 'Participation grant not found');
  return {state: 'ready', ...mapSynodGrant(row)};
}

export async function grantMemberSynodParticipation(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:synod:moderate');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectSynodAutonomy(input);
  const result = await grantSynodParticipation(database, {
    requestId: input?.requestId,
    consultationId: input?.consultationId || input?.consultation_id,
    participantSubject: input?.participantSubject || input?.participant_subject
  }, memberActor(principal));
  return {...mapSynodGrant(result), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberSynodResponses(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:synod:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await synodList(database,
    `SELECT id,consultation_id,privacy_choice,status,acknowledgment_code FROM synod_consultation_responses ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapSynodResponse(row));
  return {state: items.length ? 'ready' : 'empty', can_moderate: synodIsOwner(principal), ...synodFlags(), items};
}

export async function getMemberSynodResponse(database, principal, responseId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:synod:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,consultation_id,privacy_choice,status,acknowledgment_code,answer_summary FROM synod_consultation_responses WHERE id=?`
  ).bind(idValue(responseId, 'Response')).first();
  if (!row) fail(404, 'Synodal response not found');
  return {state: 'ready', ...mapSynodResponse(row, {includeAnswer: true})};
}

export async function submitMemberSynodResponse(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:synod:moderate');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectSynodAutonomy(input);
  const result = await submitSynodResponse(database, {
    requestId: input?.requestId,
    consultationId: input?.consultationId || input?.consultation_id,
    participantSubject: input?.participantSubject || input?.participant_subject,
    answerSummary: input?.answerSummary || input?.answer_summary,
    privacyChoice: input?.privacyChoice || input?.privacy_choice
  }, memberActor(principal));
  return {...mapSynodResponse(result, {includeAnswer: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function withdrawMemberSynodResponse(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:synod:moderate');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectSynodAutonomy(input);
  const result = await withdrawSynodResponse(database, {
    requestId: input?.requestId,
    responseId: input?.responseId || input?.response_id
  }, memberActor(principal));
  return {
    response_id: result.response_id,
    status: result.status,
    state: 'ready',
    idempotent: Boolean(result.idempotent),
    ...synodFlags()
  };
}

export async function listMemberSynodMaterials(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:synod:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await synodList(database,
    `SELECT id,consultation_id,public_slug,title,source_label,language_tag,version_number,status FROM synod_discussion_materials WHERE status='APPROVED' ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapSynodMaterial(row));
  return {state: items.length ? 'ready' : 'empty', can_moderate: synodIsOwner(principal), ...synodFlags(), items};
}

export async function getMemberSynodMaterial(database, principal, materialId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:synod:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,consultation_id,public_slug,title,source_label,language_tag,body_summary,version_number,status FROM synod_discussion_materials WHERE id=?`
  ).bind(idValue(materialId, 'Material')).first();
  if (!row || row.status !== 'APPROVED') fail(404, 'Approved material not found');
  return {state: 'ready', ...mapSynodMaterial(row, {includeBody: true})};
}

export async function publishMemberSynodMaterial(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:synod:moderate');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectSynodAutonomy(input);
  const result = await publishSynodMaterial(database, {
    requestId: input?.requestId,
    consultationId: input?.consultationId || input?.consultation_id,
    publicSlug: input?.publicSlug || input?.public_slug,
    title: input?.title,
    sourceLabel: input?.sourceLabel || input?.source_label,
    languageTag: input?.languageTag || input?.language_tag,
    bodySummary: input?.bodySummary || input?.body_summary,
    status: input?.status
  }, memberActor(principal));
  return {...mapSynodMaterial(result, {includeBody: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberSynodProgress(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:synod:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await synodList(database,
    `SELECT id,material_id,progress_percent,status FROM synod_material_progress ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapSynodProgress(row));
  return {state: items.length ? 'ready' : 'empty', can_moderate: synodIsOwner(principal), ...synodFlags(), items};
}

export async function getMemberSynodProgress(database, principal, progressId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:synod:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,material_id,progress_percent,status FROM synod_material_progress WHERE id=?`
  ).bind(idValue(progressId, 'Progress')).first();
  if (!row) fail(404, 'Material progress not found');
  return {state: 'ready', ...mapSynodProgress(row)};
}

export async function recordMemberSynodProgress(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:synod:moderate');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectSynodAutonomy(input);
  const result = await recordSynodMaterialProgress(database, {
    requestId: input?.requestId,
    materialId: input?.materialId || input?.material_id,
    participantSubject: input?.participantSubject || input?.participant_subject,
    progressPercent: input?.progressPercent ?? input?.progress_percent
  }, memberActor(principal));
  return {...mapSynodProgress(result), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberSynodSynthesis(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:synod:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await synodList(database,
    `SELECT r.id,r.consultation_id,r.status,r.human_approved,t.id AS theme_id,t.theme_label
     FROM synod_synthesis_runs r
     LEFT JOIN synod_synthesis_themes t ON t.synthesis_run_id=r.id
     ORDER BY r.created_at DESC,r.id ASC LIMIT 20`
  )).map((row) => mapSynodSynthesis(row));
  return {state: items.length ? 'ready' : 'empty', can_moderate: synodIsOwner(principal), ...synodFlags(), items};
}

export async function getMemberSynodSynthesis(database, principal, synthesisRunId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:synod:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT r.id,r.consultation_id,r.method_summary,r.coverage_summary,r.minority_themes_summary,r.status,r.human_approved,
            t.id AS theme_id,t.theme_label,t.theme_summary,t.source_link_summary
     FROM synod_synthesis_runs r
     LEFT JOIN synod_synthesis_themes t ON t.synthesis_run_id=r.id
     WHERE r.id=?`
  ).bind(idValue(synthesisRunId, 'Synthesis run')).first();
  if (!row) fail(404, 'Synthesis run not found');
  return {state: 'ready', ...mapSynodSynthesis(row, {includeMethod: true})};
}

export async function createMemberSynodSynthesis(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:synod:moderate');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectSynodAutonomy(input);
  const result = await createSynodSynthesis(database, {
    requestId: input?.requestId,
    consultationId: input?.consultationId || input?.consultation_id,
    methodSummary: input?.methodSummary || input?.method_summary,
    coverageSummary: input?.coverageSummary || input?.coverage_summary,
    minorityThemesSummary: input?.minorityThemesSummary || input?.minority_themes_summary,
    themeLabel: input?.themeLabel || input?.theme_label,
    themeSummary: input?.themeSummary || input?.theme_summary,
    sourceLinkSummary: input?.sourceLinkSummary || input?.source_link_summary,
    aiFinalConclusion: input?.aiFinalConclusion ?? input?.ai_final_conclusion,
    humanApproved: input?.humanApproved ?? input?.human_approved
  }, memberActor(principal));
  return {...mapSynodSynthesis(result, {includeMethod: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function approveMemberSynodSynthesis(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:synod:moderate');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectSynodAutonomy(input);
  const result = await approveSynodSynthesis(database, {
    requestId: input?.requestId,
    synthesisRunId: input?.synthesisRunId || input?.synthesis_run_id,
    humanApproved: input?.humanApproved ?? input?.human_approved,
    aiFinalConclusion: input?.aiFinalConclusion ?? input?.ai_final_conclusion
  }, memberActor(principal));
  return {
    synthesis_run_id: result.synthesis_run_id,
    status: result.status,
    ai_final_conclusion: false,
    state: 'ready',
    idempotent: Boolean(result.idempotent),
    ...synodFlags(),
    human_approved: Boolean(result.human_approved)
  };
}

const CANON_FORBIDDEN = /\bconfession\b|\bspiritual[ -]?direction\b|\binternal[ -]?forum\b/i;

function canonIsOwner(principal) {
  return (principal.roles || []).includes('OWNER_SUPERADMIN');
}

function canonFlags() {
  return {
    is_finding: false,
    legal_advice: false,
    outcome_predicted: false,
    live_email: false,
    autonomous_theology: false,
    live_payment: false,
    legal_copy: 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.'
  };
}

function rejectCanonAutonomy(input) {
  if (input?.autonomous === true || input?.autonomous_theology === true) {
    fail(400, 'AI cannot issue canonical conclusions');
  }
  if (input?.isFinding === true || input?.is_finding === true) {
    fail(400, 'Issue flags are never findings');
  }
  if (input?.outcomePredicted === true || input?.outcome_predicted === true) {
    fail(400, 'Outcomes are not predicted');
  }
  const texts = [
    input?.title, input?.snippetSummary, input?.snippet_summary, input?.queryText, input?.q,
    input?.treatmentSummary, input?.treatment_summary, input?.issueSummary, input?.issue_summary,
    input?.evidenceSummary, input?.evidence_summary, input?.citationLabel, input?.citation_label
  ];
  if (texts.some((value) => typeof value === 'string' && CANON_FORBIDDEN.test(value))) {
    fail(400, 'Confession and internal-forum content is not collected');
  }
}

function mapCanonSource(row, {includeJurisdiction = false} = {}) {
  const mapped = {
    source_id: row.source_id || row.id,
    public_slug: row.public_slug,
    title: row.title,
    version_label: row.version_label,
    status: row.status,
    faith_scope: 'CATHOLIC',
    ...canonFlags()
  };
  if (includeJurisdiction) mapped.jurisdiction_label = row.jurisdiction_label;
  return mapped;
}

function mapCanonProvision(row, {includeSnippet = false} = {}) {
  const mapped = {
    provision_id: row.provision_id || row.id,
    source_id: row.source_id,
    citation_label: row.citation_label,
    topic_label: row.topic_label,
    status: row.status,
    ...canonFlags()
  };
  if (includeSnippet) mapped.snippet_summary = row.snippet_summary;
  return mapped;
}

function mapCanonSearch(row, {includeQuery = false, includeItems = false} = {}) {
  const mapped = {
    search_run_id: row.search_run_id || row.id,
    result_count: row.result_count,
    status: row.status || 'RECORDED',
    ...canonFlags()
  };
  if (includeQuery) {
    mapped.query_text = row.query_text;
    mapped.jurisdiction_label = row.jurisdiction_label;
    mapped.as_of_label = row.as_of_label;
  }
  if (includeItems) mapped.items = (row.items || []).map((item) => mapCanonProvision(item, {includeSnippet: true}));
  return mapped;
}

function mapCanonJurisprudence(row, {includeTreatment = false} = {}) {
  const mapped = {
    jurisprudence_id: row.jurisprudence_id || row.id,
    public_slug: row.public_slug,
    tribunal_label: row.tribunal_label,
    decision_date_label: row.decision_date_label,
    procedural_posture: row.procedural_posture,
    access_class: row.access_class,
    status: row.status,
    ...canonFlags()
  };
  if (includeTreatment) {
    mapped.stable_locator = row.stable_locator;
    mapped.treatment_summary = row.treatment_summary;
  }
  return mapped;
}

function mapCanonMatter(row, {includeVersion = false} = {}) {
  const mapped = {
    matter_id: row.matter_id || row.id,
    public_slug: row.public_slug,
    title: row.title,
    status: row.status,
    ...canonFlags()
  };
  if (includeVersion) mapped.document_version_label = row.document_version_label;
  return mapped;
}

function mapCanonFlag(row, {includeEvidence = false} = {}) {
  const mapped = {
    flag_id: row.flag_id || row.id,
    matter_id: row.matter_id,
    status: row.status,
    is_finding: false,
    ...canonFlags()
  };
  if (includeEvidence) {
    mapped.issue_summary = row.issue_summary;
    mapped.evidence_summary = row.evidence_summary;
  }
  return mapped;
}

async function canonList(database, sql, binds = []) {
  const statement = database.prepare(sql);
  const rows = binds.length ? await statement.bind(...binds).all() : await statement.all();
  return rows.results || [];
}

export async function listMemberCanonSources(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:canon:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await canonList(database,
    `SELECT id,public_slug,title,version_label,status FROM canon_sources WHERE status='VERIFIED' ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapCanonSource(row));
  return {state: items.length ? 'ready' : 'empty', can_review: canonIsOwner(principal), ...canonFlags(), items};
}

export async function getMemberCanonSource(database, principal, sourceId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:canon:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,public_slug,title,jurisdiction_label,version_label,status FROM canon_sources WHERE id=?`
  ).bind(idValue(sourceId, 'Source')).first();
  if (!row || row.status !== 'VERIFIED') fail(404, 'Verified canon source not found');
  return {state: 'ready', ...mapCanonSource(row, {includeJurisdiction: true})};
}

export async function publishMemberCanonSource(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:canon:review');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectCanonAutonomy(input);
  const result = await publishCanonSource(database, {
    requestId: input?.requestId,
    publicSlug: input?.publicSlug || input?.public_slug,
    title: input?.title,
    jurisdictionLabel: input?.jurisdictionLabel || input?.jurisdiction_label,
    versionLabel: input?.versionLabel || input?.version_label
  }, memberActor(principal));
  return {...mapCanonSource(result, {includeJurisdiction: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberCanonProvisions(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:canon:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await canonList(database,
    `SELECT id,source_id,citation_label,topic_label,status FROM canon_provisions WHERE status='ACTIVE' ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapCanonProvision(row));
  return {state: items.length ? 'ready' : 'empty', can_review: canonIsOwner(principal), ...canonFlags(), items};
}

export async function getMemberCanonProvision(database, principal, provisionId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:canon:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,source_id,citation_label,topic_label,snippet_summary,status FROM canon_provisions WHERE id=?`
  ).bind(idValue(provisionId, 'Provision')).first();
  if (!row || row.status !== 'ACTIVE') fail(404, 'Canon provision not found');
  return {state: 'ready', ...mapCanonProvision(row, {includeSnippet: true})};
}

export async function addMemberCanonProvision(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:canon:review');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectCanonAutonomy(input);
  const result = await addCanonProvision(database, {
    requestId: input?.requestId,
    sourceId: input?.sourceId || input?.source_id,
    citationLabel: input?.citationLabel || input?.citation_label,
    topicLabel: input?.topicLabel || input?.topic_label,
    snippetSummary: input?.snippetSummary || input?.snippet_summary
  }, memberActor(principal));
  return {...mapCanonProvision(result, {includeSnippet: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberCanonSearchRuns(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:canon:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await canonList(database,
    `SELECT id,result_count,status FROM canon_search_runs ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapCanonSearch(row));
  return {state: items.length ? 'ready' : 'empty', can_review: canonIsOwner(principal), ...canonFlags(), items};
}

export async function getMemberCanonSearchRun(database, principal, runId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:canon:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,query_text,jurisdiction_label,as_of_label,result_count,status FROM canon_search_runs WHERE id=?`
  ).bind(idValue(runId, 'Search run')).first();
  if (!row) fail(404, 'Canon search run not found');
  return {state: 'ready', ...mapCanonSearch(row, {includeQuery: true})};
}

export async function searchMemberCanonLaw(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:canon:review');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectCanonAutonomy(input);
  const result = await searchCanonLaw(database, {
    requestId: input?.requestId,
    q: input?.q || input?.queryText || input?.query_text,
    jurisdictionLabel: input?.jurisdictionLabel || input?.jurisdiction_label,
    asOfLabel: input?.asOfLabel || input?.as_of_label
  }, memberActor(principal));
  return {...mapCanonSearch(result, {includeQuery: true, includeItems: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberCanonJurisprudence(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:canon:read');
  rejectHebrewStorefront(storefrontKey);
  const sql = canonIsOwner(principal)
    ? `SELECT id,public_slug,tribunal_label,decision_date_label,procedural_posture,access_class,status FROM canon_jurisprudence_records WHERE status IN ('PUBLISHED','COMPARTMENTED') ORDER BY created_at DESC,id ASC LIMIT 20`
    : `SELECT id,public_slug,tribunal_label,decision_date_label,procedural_posture,access_class,status FROM canon_jurisprudence_records WHERE status='PUBLISHED' ORDER BY created_at DESC,id ASC LIMIT 20`;
  const items = (await canonList(database, sql)).map((row) => mapCanonJurisprudence(row));
  return {state: items.length ? 'ready' : 'empty', can_review: canonIsOwner(principal), ...canonFlags(), items};
}

export async function getMemberCanonJurisprudence(database, principal, jurisprudenceId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:canon:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,public_slug,tribunal_label,decision_date_label,procedural_posture,stable_locator,treatment_summary,access_class,status FROM canon_jurisprudence_records WHERE id=?`
  ).bind(idValue(jurisprudenceId, 'Jurisprudence')).first();
  if (!row) fail(404, 'Canon jurisprudence not found');
  if (row.access_class === 'PRIVATE' && !canonIsOwner(principal)) fail(404, 'Canon jurisprudence not found');
  if (row.status === 'COMPARTMENTED' && !canonIsOwner(principal)) fail(404, 'Canon jurisprudence not found');
  return {state: 'ready', ...mapCanonJurisprudence(row, {includeTreatment: true})};
}

export async function publishMemberCanonJurisprudence(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:canon:review');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectCanonAutonomy(input);
  const result = await publishCanonJurisprudence(database, {
    requestId: input?.requestId,
    publicSlug: input?.publicSlug || input?.public_slug,
    tribunalLabel: input?.tribunalLabel || input?.tribunal_label,
    decisionDateLabel: input?.decisionDateLabel || input?.decision_date_label,
    proceduralPosture: input?.proceduralPosture || input?.procedural_posture,
    stableLocator: input?.stableLocator || input?.stable_locator,
    treatmentSummary: input?.treatmentSummary || input?.treatment_summary,
    accessClass: input?.accessClass || input?.access_class
  }, memberActor(principal));
  return {...mapCanonJurisprudence(result, {includeTreatment: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberCanonMatters(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:canon:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await canonList(database,
    `SELECT id,public_slug,title,status FROM canon_research_matters ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapCanonMatter(row));
  return {state: items.length ? 'ready' : 'empty', can_review: canonIsOwner(principal), ...canonFlags(), items};
}

export async function getMemberCanonMatter(database, principal, matterId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:canon:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,public_slug,title,document_version_label,status FROM canon_research_matters WHERE id=?`
  ).bind(idValue(matterId, 'Matter')).first();
  if (!row) fail(404, 'Canon research matter not found');
  return {state: 'ready', ...mapCanonMatter(row, {includeVersion: true})};
}

export async function openMemberCanonMatter(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:canon:review');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectCanonAutonomy(input);
  const result = await openCanonResearchMatter(database, {
    requestId: input?.requestId,
    publicSlug: input?.publicSlug || input?.public_slug,
    title: input?.title,
    documentVersionLabel: input?.documentVersionLabel || input?.document_version_label
  }, memberActor(principal));
  return {...mapCanonMatter(result, {includeVersion: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberCanonFlags(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:canon:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await canonList(database,
    `SELECT id,matter_id,status,is_finding FROM canon_issue_flags ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapCanonFlag(row));
  return {state: items.length ? 'ready' : 'empty', can_review: canonIsOwner(principal), ...canonFlags(), items};
}

export async function getMemberCanonFlag(database, principal, flagId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:canon:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,matter_id,issue_summary,evidence_summary,status,is_finding FROM canon_issue_flags WHERE id=?`
  ).bind(idValue(flagId, 'Flag')).first();
  if (!row) fail(404, 'Canon issue flag not found');
  return {state: 'ready', ...mapCanonFlag(row, {includeEvidence: true})};
}

export async function createMemberCanonFlag(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:canon:review');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectCanonAutonomy(input);
  const result = await createCanonIssueFlag(database, {
    requestId: input?.requestId,
    matterId: input?.matterId || input?.matter_id,
    issueSummary: input?.issueSummary || input?.issue_summary,
    evidenceSummary: input?.evidenceSummary || input?.evidence_summary,
    isFinding: input?.isFinding ?? input?.is_finding
  }, memberActor(principal));
  return {...mapCanonFlag(result, {includeEvidence: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function disposeMemberCanonFlag(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:canon:review');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectCanonAutonomy(input);
  const result = await disposeCanonIssueFlag(database, {
    requestId: input?.requestId,
    flagId: input?.flagId || input?.flag_id,
    status: input?.status,
    isFinding: input?.isFinding ?? input?.is_finding
  }, memberActor(principal));
  return {
    flag_id: result.flag_id,
    status: result.status,
    is_finding: false,
    state: 'ready',
    idempotent: Boolean(result.idempotent),
    ...canonFlags()
  };
}

const HOMILY_FORBIDDEN = /\bconfession\b|\bspiritual[ -]?direction\b|\binternal[ -]?forum\b/i;

function homilyIsOwner(principal) {
  return (principal.roles || []).includes('OWNER_SUPERADMIN');
}

function homilyFlags() {
  return {
    invented_or_conflated: false,
    presented_as_doctrine: false,
    final_homily: false,
    live_email: false,
    autonomous_theology: false,
    live_payment: false,
    legal_copy: 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.'
  };
}

function rejectHomilyAutonomy(input) {
  if (input?.autonomous === true || input?.autonomous_theology === true) {
    fail(400, 'AI cannot draft a final approved homily');
  }
  if (input?.inventedOrConflated === true || input?.invented_or_conflated === true) {
    fail(400, 'Scripture passages may not invent or silently conflate text');
  }
  if (input?.presentedAsDoctrine === true || input?.presented_as_doctrine === true) {
    fail(400, 'Context assistance may not be presented as doctrine');
  }
  const texts = [
    input?.title, input?.verseText, input?.verse_text, input?.passageSummary, input?.passage_summary,
    input?.contextSummary, input?.context_summary, input?.qualificationNote, input?.qualification_note
  ];
  if (texts.some((value) => typeof value === 'string' && HOMILY_FORBIDDEN.test(value))) {
    fail(400, 'Confession and internal-forum content is not collected');
  }
}

function mapHomilyEdition(row, {includeLanguage = false} = {}) {
  const mapped = {
    edition_id: row.edition_id || row.id,
    public_slug: row.public_slug,
    title: row.title,
    status: row.status,
    faith_scope: 'CATHOLIC',
    ...homilyFlags()
  };
  if (includeLanguage) mapped.language_tag = row.language_tag;
  return mapped;
}

function mapHomilyScripturePassage(row, {includeVerse = false} = {}) {
  const mapped = {
    passage_id: row.passage_id || row.id,
    edition_id: row.edition_id,
    citation_label: row.citation_label,
    lectionary_label: row.lectionary_label,
    status: row.status || 'ACTIVE',
    invented_or_conflated: false,
    ...homilyFlags()
  };
  if (includeVerse) {
    mapped.verse_text = row.verse_text;
    mapped.source_link = row.source_link;
  }
  return mapped;
}

function mapHomilyWork(row, {includeTranslator = false} = {}) {
  const mapped = {
    work_id: row.work_id || row.id,
    public_slug: row.public_slug,
    author_label: row.author_label,
    title: row.title,
    edition_label: row.edition_label,
    rights_class: row.rights_class,
    status: row.status,
    ...homilyFlags()
  };
  if (includeTranslator) mapped.translator_label = row.translator_label;
  return mapped;
}

function mapHomilyPatristicPassage(row, {includeSummary = false} = {}) {
  const mapped = {
    passage_id: row.passage_id || row.id,
    work_id: row.work_id,
    locator_label: row.locator_label,
    theme_label: row.theme_label,
    status: row.status || 'ACTIVE',
    ...homilyFlags()
  };
  if (includeSummary) {
    mapped.passage_summary = row.passage_summary;
    mapped.qualification_note = row.qualification_note;
  }
  return mapped;
}

function mapHomilyContext(row, {includeSummary = false} = {}) {
  const mapped = {
    context_entry_id: row.context_entry_id || row.id,
    public_slug: row.public_slug,
    title: row.title,
    status: row.status,
    presented_as_doctrine: false,
    human_reviewed: Boolean(row.human_reviewed),
    ...homilyFlags()
  };
  if (includeSummary) {
    mapped.context_summary = row.context_summary;
    mapped.source_citation = row.source_citation;
    mapped.limitations_summary = row.limitations_summary;
  }
  return mapped;
}

function mapHomilyPacket(row, {includeLinks = false} = {}) {
  const mapped = {
    packet_id: row.packet_id || row.id,
    public_slug: row.public_slug,
    title: row.title,
    status: row.status,
    presented_as_doctrine: false,
    ...homilyFlags()
  };
  if (includeLinks) {
    mapped.scripture_passage_id = row.scripture_passage_id;
    mapped.patristic_passage_id = row.patristic_passage_id;
    mapped.context_entry_id = row.context_entry_id;
  }
  return mapped;
}

async function homilyList(database, sql, binds = []) {
  const statement = database.prepare(sql);
  const rows = binds.length ? await statement.bind(...binds).all() : await statement.all();
  return rows.results || [];
}

export async function listMemberHomilyEditions(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:homily:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await homilyList(database,
    `SELECT id,public_slug,title,status FROM homily_scripture_editions WHERE status='AUTHORIZED' ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapHomilyEdition(row));
  return {state: items.length ? 'ready' : 'empty', can_review: homilyIsOwner(principal), ...homilyFlags(), items};
}

export async function getMemberHomilyEdition(database, principal, editionId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:homily:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,public_slug,title,language_tag,status FROM homily_scripture_editions WHERE id=?`
  ).bind(idValue(editionId, 'Edition')).first();
  if (!row || row.status !== 'AUTHORIZED') fail(404, 'Authorized scripture edition not found');
  return {state: 'ready', ...mapHomilyEdition(row, {includeLanguage: true})};
}

export async function publishMemberHomilyEdition(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:homily:review');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectHomilyAutonomy(input);
  const result = await publishHomilyScriptureEdition(database, {
    requestId: input?.requestId,
    publicSlug: input?.publicSlug || input?.public_slug,
    title: input?.title,
    languageTag: input?.languageTag || input?.language_tag
  }, memberActor(principal));
  return {...mapHomilyEdition(result, {includeLanguage: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberHomilyScripturePassages(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:homily:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await homilyList(database,
    `SELECT id,edition_id,citation_label,lectionary_label,status FROM homily_scripture_passages WHERE status='ACTIVE' ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapHomilyScripturePassage(row));
  return {state: items.length ? 'ready' : 'empty', can_review: homilyIsOwner(principal), ...homilyFlags(), items};
}

export async function getMemberHomilyScripturePassage(database, principal, passageId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:homily:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,edition_id,citation_label,lectionary_label,verse_text,source_link,status FROM homily_scripture_passages WHERE id=?`
  ).bind(idValue(passageId, 'Passage')).first();
  if (!row || row.status !== 'ACTIVE') fail(404, 'Scripture passage not found');
  return {state: 'ready', ...mapHomilyScripturePassage(row, {includeVerse: true})};
}

export async function addMemberHomilyScripturePassage(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:homily:review');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectHomilyAutonomy(input);
  const result = await addHomilyScripturePassage(database, {
    requestId: input?.requestId,
    editionId: input?.editionId || input?.edition_id,
    citationLabel: input?.citationLabel || input?.citation_label,
    lectionaryLabel: input?.lectionaryLabel || input?.lectionary_label,
    verseText: input?.verseText || input?.verse_text,
    sourceLink: input?.sourceLink || input?.source_link,
    inventedOrConflated: input?.inventedOrConflated ?? input?.invented_or_conflated
  }, memberActor(principal));
  return {...mapHomilyScripturePassage(result, {includeVerse: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function searchMemberHomilyScripture(database, principal, q, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:homily:read');
  rejectHebrewStorefront(storefrontKey);
  const listed = await searchHomilyScripture(database, {q});
  const items = (listed.items || []).map((row) => mapHomilyScripturePassage(row, {includeVerse: true}));
  return {state: items.length ? 'ready' : 'empty', can_review: homilyIsOwner(principal), ...homilyFlags(), items};
}

export async function listMemberHomilyWorks(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:homily:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await homilyList(database,
    `SELECT id,public_slug,author_label,title,edition_label,rights_class,status FROM homily_patristic_works WHERE status='PUBLISHED' ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapHomilyWork(row));
  return {state: items.length ? 'ready' : 'empty', can_review: homilyIsOwner(principal), ...homilyFlags(), items};
}

export async function getMemberHomilyWork(database, principal, workId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:homily:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,public_slug,author_label,title,edition_label,translator_label,rights_class,status FROM homily_patristic_works WHERE id=?`
  ).bind(idValue(workId, 'Work')).first();
  if (!row || row.status !== 'PUBLISHED') fail(404, 'Patristic work not found');
  return {state: 'ready', ...mapHomilyWork(row, {includeTranslator: true})};
}

export async function publishMemberHomilyWork(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:homily:review');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectHomilyAutonomy(input);
  const result = await publishHomilyPatristicWork(database, {
    requestId: input?.requestId,
    publicSlug: input?.publicSlug || input?.public_slug,
    authorLabel: input?.authorLabel || input?.author_label,
    title: input?.title,
    editionLabel: input?.editionLabel || input?.edition_label,
    translatorLabel: input?.translatorLabel || input?.translator_label,
    rightsClass: input?.rightsClass || input?.rights_class
  }, memberActor(principal));
  return {...mapHomilyWork(result, {includeTranslator: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberHomilyPatristicPassages(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:homily:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await homilyList(database,
    `SELECT id,work_id,locator_label,theme_label,status FROM homily_patristic_passages WHERE status='ACTIVE' ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapHomilyPatristicPassage(row));
  return {state: items.length ? 'ready' : 'empty', can_review: homilyIsOwner(principal), ...homilyFlags(), items};
}

export async function getMemberHomilyPatristicPassage(database, principal, passageId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:homily:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,work_id,locator_label,theme_label,passage_summary,qualification_note,status FROM homily_patristic_passages WHERE id=?`
  ).bind(idValue(passageId, 'Patristic passage')).first();
  if (!row || row.status !== 'ACTIVE') fail(404, 'Patristic passage not found');
  return {state: 'ready', ...mapHomilyPatristicPassage(row, {includeSummary: true})};
}

export async function addMemberHomilyPatristicPassage(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:homily:review');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectHomilyAutonomy(input);
  const result = await addHomilyPatristicPassage(database, {
    requestId: input?.requestId,
    workId: input?.workId || input?.work_id,
    locatorLabel: input?.locatorLabel || input?.locator_label,
    themeLabel: input?.themeLabel || input?.theme_label,
    passageSummary: input?.passageSummary || input?.passage_summary,
    qualificationNote: input?.qualificationNote || input?.qualification_note
  }, memberActor(principal));
  return {...mapHomilyPatristicPassage(result, {includeSummary: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function searchMemberHomilyPatristics(database, principal, q, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:homily:read');
  rejectHebrewStorefront(storefrontKey);
  const listed = await searchHomilyPatristics(database, {q});
  const items = (listed.items || []).map((row) => mapHomilyPatristicPassage(row, {includeSummary: true}));
  return {state: items.length ? 'ready' : 'empty', can_review: homilyIsOwner(principal), ...homilyFlags(), items};
}

export async function listMemberHomilyContext(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:homily:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await homilyList(database,
    `SELECT id,public_slug,title,status,human_reviewed FROM homily_context_entries WHERE status='REVIEWED' ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapHomilyContext(row));
  return {state: items.length ? 'ready' : 'empty', can_review: homilyIsOwner(principal), ...homilyFlags(), items};
}

export async function getMemberHomilyContext(database, principal, entryId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:homily:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,public_slug,title,context_summary,source_citation,limitations_summary,human_reviewed,status FROM homily_context_entries WHERE id=?`
  ).bind(idValue(entryId, 'Context entry')).first();
  if (!row || row.status !== 'REVIEWED') fail(404, 'Reviewed context entry not found');
  return {state: 'ready', ...mapHomilyContext(row, {includeSummary: true})};
}

export async function reviewMemberHomilyContext(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:homily:review');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectHomilyAutonomy(input);
  const result = await reviewHomilyContextEntry(database, {
    requestId: input?.requestId,
    publicSlug: input?.publicSlug || input?.public_slug,
    title: input?.title,
    contextSummary: input?.contextSummary || input?.context_summary,
    sourceCitation: input?.sourceCitation || input?.source_citation,
    limitationsSummary: input?.limitationsSummary || input?.limitations_summary,
    presentedAsDoctrine: input?.presentedAsDoctrine ?? input?.presented_as_doctrine,
    humanReviewed: input?.humanReviewed ?? input?.human_reviewed
  }, memberActor(principal));
  return {...mapHomilyContext(result, {includeSummary: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberHomilyPackets(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:homily:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await homilyList(database,
    `SELECT id,public_slug,title,status FROM homily_research_packets ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapHomilyPacket(row));
  return {state: items.length ? 'ready' : 'empty', can_review: homilyIsOwner(principal), ...homilyFlags(), items};
}

export async function getMemberHomilyPacket(database, principal, packetId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:homily:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,public_slug,title,scripture_passage_id,patristic_passage_id,context_entry_id,status FROM homily_research_packets WHERE id=?`
  ).bind(idValue(packetId, 'Packet')).first();
  if (!row) fail(404, 'Homily research packet not found');
  return {state: 'ready', ...mapHomilyPacket(row, {includeLinks: true})};
}

export async function createMemberHomilyPacket(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:homily:review');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectHomilyAutonomy(input);
  const result = await createHomilyResearchPacket(database, {
    requestId: input?.requestId,
    publicSlug: input?.publicSlug || input?.public_slug,
    title: input?.title,
    scripturePassageId: input?.scripturePassageId || input?.scripture_passage_id,
    patristicPassageId: input?.patristicPassageId || input?.patristic_passage_id,
    contextEntryId: input?.contextEntryId || input?.context_entry_id,
    presentedAsDoctrine: input?.presentedAsDoctrine ?? input?.presented_as_doctrine
  }, memberActor(principal));
  return {...mapHomilyPacket(result, {includeLinks: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

const LITURGY_FORBIDDEN = /\bconfession\b|\bspiritual[ -]?direction\b|\binternal[ -]?forum\b/i;

function liturgyIsOwner(principal) {
  return (principal.roles || []).includes('OWNER_SUPERADMIN');
}

function liturgyFlags() {
  return {
    silent_jurisdiction: false,
    validity_guaranteed: false,
    sacrament_validity: false,
    live_email: false,
    autonomous_theology: false,
    live_payment: false,
    legal_copy: 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.'
  };
}

function rejectLiturgyAutonomy(input) {
  if (input?.autonomous === true || input?.autonomous_theology === true) {
    fail(400, 'AI cannot decide liturgical applicability or approval');
  }
  if (input?.silentJurisdiction === true || input?.silent_jurisdiction === true) {
    fail(400, 'Jurisdiction may not be chosen silently');
  }
  if (input?.validityGuaranteed === true || input?.validity_guaranteed === true) {
    fail(400, 'Celebration plan approval is never a validity guarantee');
  }
  const texts = [
    input?.title, input?.passageSummary, input?.passage_summary, input?.itemSummary, input?.item_summary,
    input?.limitationsSummary, input?.limitations_summary, input?.celebrationLabel, input?.celebration_label
  ];
  if (texts.some((value) => typeof value === 'string' && LITURGY_FORBIDDEN.test(value))) {
    fail(400, 'Confession and internal-forum content is not collected');
  }
}

function mapLiturgyNorm(row, {includeJurisdiction = false} = {}) {
  const mapped = {
    norm_id: row.norm_id || row.id,
    public_slug: row.public_slug,
    title: row.title,
    celebration_label: row.celebration_label,
    rite_label: row.rite_label,
    edition_label: row.edition_label,
    authority_label: row.authority_label,
    effective_status: row.effective_status,
    status: row.status || 'VERIFIED',
    ...liturgyFlags()
  };
  if (includeJurisdiction) mapped.jurisdiction_label = row.jurisdiction_label;
  return mapped;
}

function mapLiturgyPassage(row, {includeSummary = false} = {}) {
  const mapped = {
    passage_id: row.passage_id || row.id,
    norm_id: row.norm_id,
    locator_label: row.locator_label,
    status: row.status || 'ACTIVE',
    ...liturgyFlags()
  };
  if (includeSummary) {
    mapped.passage_summary = row.passage_summary;
    mapped.limitations_summary = row.limitations_summary;
  }
  return mapped;
}

function mapLiturgyRun(row, {includeDate = false} = {}) {
  const mapped = {
    applicability_run_id: row.applicability_run_id || row.id,
    celebration_label: row.celebration_label,
    rite_label: row.rite_label,
    jurisdiction_label: row.jurisdiction_label,
    silent_jurisdiction: false,
    human_confirmed: Boolean(row.human_confirmed),
    status: row.status,
    ...liturgyFlags()
  };
  if (includeDate) mapped.date_label = row.date_label;
  return mapped;
}

function mapLiturgyPlan(row, {includeCelebration = false} = {}) {
  const mapped = {
    plan_id: row.plan_id || row.id,
    public_slug: row.public_slug,
    title: row.title,
    version_number: row.version_number,
    status: row.status,
    validity_guaranteed: false,
    ...liturgyFlags()
  };
  if (includeCelebration) mapped.celebration_label = row.celebration_label;
  return mapped;
}

function mapLiturgyItem(row, {includeSummary = false} = {}) {
  const mapped = {
    item_id: row.item_id || row.id,
    plan_id: row.plan_id,
    status: row.status,
    self: true,
    ...liturgyFlags()
  };
  if (includeSummary) mapped.item_summary = row.item_summary;
  return mapped;
}

async function liturgyList(database, sql, binds = []) {
  const statement = database.prepare(sql);
  const rows = binds.length ? await statement.bind(...binds).all() : await statement.all();
  return rows.results || [];
}

export async function listMemberLiturgyNorms(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:liturgy:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await liturgyList(database,
    `SELECT id,public_slug,title,celebration_label,rite_label,edition_label,authority_label,effective_status,status FROM liturgy_norms WHERE status='VERIFIED' ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapLiturgyNorm(row));
  return {state: items.length ? 'ready' : 'empty', can_review: liturgyIsOwner(principal), ...liturgyFlags(), items};
}

export async function getMemberLiturgyNorm(database, principal, normId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:liturgy:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,public_slug,title,celebration_label,rite_label,jurisdiction_label,edition_label,authority_label,effective_status,status FROM liturgy_norms WHERE id=?`
  ).bind(idValue(normId, 'Norm')).first();
  if (!row || row.status !== 'VERIFIED') fail(404, 'Verified liturgical norm not found');
  return {state: 'ready', ...mapLiturgyNorm(row, {includeJurisdiction: true})};
}

export async function publishMemberLiturgyNorm(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:liturgy:review');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectLiturgyAutonomy(input);
  const result = await publishLiturgyNorm(database, {
    requestId: input?.requestId,
    publicSlug: input?.publicSlug || input?.public_slug,
    title: input?.title,
    celebrationLabel: input?.celebrationLabel || input?.celebration_label,
    riteLabel: input?.riteLabel || input?.rite_label,
    jurisdictionLabel: input?.jurisdictionLabel || input?.jurisdiction_label,
    editionLabel: input?.editionLabel || input?.edition_label,
    authorityLabel: input?.authorityLabel || input?.authority_label,
    effectiveStatus: input?.effectiveStatus || input?.effective_status
  }, memberActor(principal));
  return {...mapLiturgyNorm(result, {includeJurisdiction: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberLiturgyPassages(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:liturgy:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await liturgyList(database,
    `SELECT id,norm_id,locator_label,status FROM liturgy_rubric_passages WHERE status='ACTIVE' ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapLiturgyPassage(row));
  return {state: items.length ? 'ready' : 'empty', can_review: liturgyIsOwner(principal), ...liturgyFlags(), items};
}

export async function getMemberLiturgyPassage(database, principal, passageId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:liturgy:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,norm_id,locator_label,passage_summary,limitations_summary,status FROM liturgy_rubric_passages WHERE id=?`
  ).bind(idValue(passageId, 'Passage')).first();
  if (!row || row.status !== 'ACTIVE') fail(404, 'Rubric passage not found');
  return {state: 'ready', ...mapLiturgyPassage(row, {includeSummary: true})};
}

export async function addMemberLiturgyPassage(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:liturgy:review');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectLiturgyAutonomy(input);
  const result = await addLiturgyRubricPassage(database, {
    requestId: input?.requestId,
    normId: input?.normId || input?.norm_id,
    locatorLabel: input?.locatorLabel || input?.locator_label,
    passageSummary: input?.passageSummary || input?.passage_summary,
    limitationsSummary: input?.limitationsSummary || input?.limitations_summary
  }, memberActor(principal));
  return {...mapLiturgyPassage(result, {includeSummary: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function searchMemberLiturgyNorms(database, principal, input, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:liturgy:read');
  rejectHebrewStorefront(storefrontKey);
  const listed = await searchLiturgyNorms(database, {
    celebrationLabel: input?.celebrationLabel || input?.celebration_label || undefined,
    riteLabel: input?.riteLabel || input?.rite_label || undefined,
    jurisdictionLabel: input?.jurisdictionLabel || input?.jurisdiction_label || undefined
  });
  const items = (listed.items || []).map((row) => mapLiturgyNorm(row, {includeJurisdiction: true}));
  return {
    state: items.length ? 'ready' : 'empty',
    can_review: liturgyIsOwner(principal),
    gaps: listed.gaps || [],
    ...liturgyFlags(),
    items
  };
}

export async function listMemberLiturgyRuns(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:liturgy:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await liturgyList(database,
    `SELECT id,celebration_label,rite_label,jurisdiction_label,human_confirmed,status FROM liturgy_applicability_runs ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapLiturgyRun(row));
  return {state: items.length ? 'ready' : 'empty', can_review: liturgyIsOwner(principal), ...liturgyFlags(), items};
}

export async function getMemberLiturgyRun(database, principal, runId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:liturgy:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,celebration_label,rite_label,jurisdiction_label,date_label,human_confirmed,status FROM liturgy_applicability_runs WHERE id=?`
  ).bind(idValue(runId, 'Applicability run')).first();
  if (!row) fail(404, 'Applicability run not found');
  return {state: 'ready', ...mapLiturgyRun(row, {includeDate: true})};
}

export async function runMemberLiturgyApplicability(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:liturgy:review');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectLiturgyAutonomy(input);
  const result = await runLiturgyApplicability(database, {
    requestId: input?.requestId,
    celebrationLabel: input?.celebrationLabel || input?.celebration_label,
    riteLabel: input?.riteLabel || input?.rite_label,
    jurisdictionLabel: input?.jurisdictionLabel || input?.jurisdiction_label,
    dateLabel: input?.dateLabel || input?.date_label,
    silentJurisdiction: input?.silentJurisdiction ?? input?.silent_jurisdiction
  }, memberActor(principal));
  return {
    ...mapLiturgyRun(result, {includeDate: true}),
    items: (result.items || []).map((row) => mapLiturgyPassage(row, {includeSummary: true})),
    state: 'ready',
    idempotent: Boolean(result.idempotent)
  };
}

export async function confirmMemberLiturgyApplicability(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:liturgy:review');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectLiturgyAutonomy(input);
  const result = await confirmLiturgyApplicability(database, {
    requestId: input?.requestId,
    applicabilityRunId: input?.applicabilityRunId || input?.applicability_run_id,
    humanConfirmed: input?.humanConfirmed ?? input?.human_confirmed
  }, memberActor(principal));
  return {...mapLiturgyRun(result), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberLiturgyPlans(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:liturgy:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await liturgyList(database,
    `SELECT id,public_slug,title,version_number,status FROM liturgy_celebration_plans ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapLiturgyPlan(row));
  return {state: items.length ? 'ready' : 'empty', can_review: liturgyIsOwner(principal), ...liturgyFlags(), items};
}

export async function getMemberLiturgyPlan(database, principal, planId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:liturgy:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,public_slug,title,celebration_label,version_number,status FROM liturgy_celebration_plans WHERE id=?`
  ).bind(idValue(planId, 'Plan')).first();
  if (!row) fail(404, 'Celebration plan not found');
  return {state: 'ready', ...mapLiturgyPlan(row, {includeCelebration: true})};
}

export async function createMemberLiturgyPlan(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:liturgy:review');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectLiturgyAutonomy(input);
  const result = await createLiturgyCelebrationPlan(database, {
    requestId: input?.requestId,
    publicSlug: input?.publicSlug || input?.public_slug,
    title: input?.title,
    celebrationLabel: input?.celebrationLabel || input?.celebration_label,
    validityGuaranteed: input?.validityGuaranteed ?? input?.validity_guaranteed
  }, memberActor(principal));
  return {...mapLiturgyPlan(result, {includeCelebration: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberLiturgyItems(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:liturgy:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await liturgyList(database,
    `SELECT id,plan_id,status FROM liturgy_plan_items ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapLiturgyItem(row));
  return {state: items.length ? 'ready' : 'empty', can_review: liturgyIsOwner(principal), ...liturgyFlags(), items};
}

export async function getMemberLiturgyItem(database, principal, itemId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:liturgy:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,plan_id,item_summary,status FROM liturgy_plan_items WHERE id=?`
  ).bind(idValue(itemId, 'Item')).first();
  if (!row) fail(404, 'Plan item not found');
  return {state: 'ready', ...mapLiturgyItem(row, {includeSummary: true})};
}

export async function addMemberLiturgyItem(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:liturgy:review');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectLiturgyAutonomy(input);
  const result = await addLiturgyPlanItem(database, {
    requestId: input?.requestId,
    planId: input?.planId || input?.plan_id,
    itemSummary: input?.itemSummary || input?.item_summary,
    assigneeSubject: input?.assigneeSubject || input?.assignee_subject
  }, memberActor(principal));
  return {...mapLiturgyItem(result, {includeSummary: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function approveMemberLiturgyPlan(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:liturgy:review');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectLiturgyAutonomy(input);
  const result = await approveLiturgyCelebrationPlan(database, {
    requestId: input?.requestId,
    planId: input?.planId || input?.plan_id,
    validityGuaranteed: input?.validityGuaranteed ?? input?.validity_guaranteed
  }, memberActor(principal));
  return {...mapLiturgyPlan(result), state: 'ready', idempotent: Boolean(result.idempotent)};
}

const MUSIC_FORBIDDEN = /\bconfession\b|\bspiritual[ -]?direction\b|\binternal[ -]?forum\b/i;

function musicIsOwner(principal) {
  return (principal.roles || []).includes('OWNER_SUPERADMIN');
}

function musicFlags() {
  return {
    public_roster: false,
    performance_scored: false,
    voice_biometrics: false,
    live_email: false,
    autonomous_theology: false,
    live_payment: false,
    legal_copy: 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.'
  };
}

function rejectMusicAutonomy(input) {
  if (input?.autonomous === true || input?.autonomous_theology === true) {
    fail(400, 'AI cannot select or approve liturgical music');
  }
  if (input?.publicRoster === true || input?.public_roster === true) {
    fail(400, 'Choir rosters are never public');
  }
  if (input?.performanceScored === true || input?.performance_scored === true) {
    fail(400, 'Choir preparation never uses performance scoring');
  }
  const texts = [
    input?.title, input?.composerLabel, input?.composer_label, input?.accessibleAlternative,
    input?.accessible_alternative, input?.scheduleLabel, input?.schedule_label
  ];
  if (texts.some((value) => typeof value === 'string' && MUSIC_FORBIDDEN.test(value))) {
    fail(400, 'Confession and internal-forum content is not collected');
  }
}

function mapMusicWork(row, {includeEdition = false} = {}) {
  const mapped = {
    work_id: row.work_id || row.id,
    public_slug: row.public_slug,
    title: row.title,
    composer_label: row.composer_label,
    rights_status: row.rights_status,
    liturgical_approval: row.liturgical_approval,
    status: row.status || 'CATALOGED',
    ...musicFlags()
  };
  if (includeEdition) mapped.edition_label = row.edition_label;
  return mapped;
}

function mapMusicPlan(row, {includeCelebration = false} = {}) {
  const mapped = {
    plan_id: row.plan_id || row.id,
    public_slug: row.public_slug,
    title: row.title,
    work_id: row.work_id,
    status: row.status,
    ...musicFlags()
  };
  if (includeCelebration) mapped.celebration_label = row.celebration_label;
  return mapped;
}

function mapMusicResource(row, {includeAlternative = false} = {}) {
  const mapped = {
    resource_id: row.resource_id || row.id,
    plan_id: row.plan_id,
    resource_type: row.resource_type,
    rights_authorized: true,
    human_reviewed: Boolean(row.human_reviewed),
    status: row.status,
    ...musicFlags()
  };
  if (includeAlternative) {
    mapped.accessible_alternative = row.accessible_alternative;
    mapped.watermark_or_expiry_note = row.watermark_or_expiry_note;
  }
  return mapped;
}

function mapMusicEnsemble(row) {
  return {
    ensemble_id: row.ensemble_id || row.id,
    public_slug: row.public_slug,
    title: row.title,
    public_roster: false,
    status: row.status,
    ...musicFlags()
  };
}

function mapMusicRehearsal(row, {includePart = false} = {}) {
  const mapped = {
    rehearsal_id: row.rehearsal_id || row.id,
    ensemble_id: row.ensemble_id,
    plan_id: row.plan_id,
    schedule_label: row.schedule_label,
    readiness_status: row.readiness_status,
    performance_scored: false,
    public_roster: false,
    status: row.status,
    ...musicFlags()
  };
  if (includePart) mapped.assigned_part_label = row.assigned_part_label;
  return mapped;
}

async function musicList(database, sql, binds = []) {
  const statement = database.prepare(sql);
  const rows = binds.length ? await statement.bind(...binds).all() : await statement.all();
  return rows.results || [];
}

export async function listMemberSacredMusicWorks(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:music:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await musicList(database,
    `SELECT id,public_slug,title,composer_label,rights_status,liturgical_approval,status FROM sacred_music_works WHERE status='CATALOGED' ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapMusicWork(row));
  return {state: items.length ? 'ready' : 'empty', can_direct: musicIsOwner(principal), ...musicFlags(), items};
}

export async function getMemberSacredMusicWork(database, principal, workId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:music:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,public_slug,title,composer_label,edition_label,rights_status,liturgical_approval,status FROM sacred_music_works WHERE id=?`
  ).bind(idValue(workId, 'Work')).first();
  if (!row || row.status !== 'CATALOGED') fail(404, 'Cataloged music work not found');
  return {state: 'ready', ...mapMusicWork(row, {includeEdition: true})};
}

export async function catalogMemberSacredMusicWork(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:music:direct');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectMusicAutonomy(input);
  const result = await catalogSacredMusicWork(database, {
    requestId: input?.requestId,
    publicSlug: input?.publicSlug || input?.public_slug,
    title: input?.title,
    composerLabel: input?.composerLabel || input?.composer_label,
    editionLabel: input?.editionLabel || input?.edition_label,
    rightsStatus: input?.rightsStatus || input?.rights_status,
    liturgicalApproval: input?.liturgicalApproval || input?.liturgical_approval
  }, memberActor(principal));
  return {...mapMusicWork(result, {includeEdition: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberSacredMusicPlans(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:music:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await musicList(database,
    `SELECT id,public_slug,title,work_id,status FROM sacred_music_plans ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapMusicPlan(row));
  return {state: items.length ? 'ready' : 'empty', can_direct: musicIsOwner(principal), ...musicFlags(), items};
}

export async function getMemberSacredMusicPlan(database, principal, planId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:music:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,public_slug,title,celebration_label,work_id,status FROM sacred_music_plans WHERE id=?`
  ).bind(idValue(planId, 'Plan')).first();
  if (!row) fail(404, 'Music plan not found');
  return {state: 'ready', ...mapMusicPlan(row, {includeCelebration: true})};
}

export async function createMemberSacredMusicPlan(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:music:direct');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectMusicAutonomy(input);
  const result = await createSacredMusicPlan(database, {
    requestId: input?.requestId,
    publicSlug: input?.publicSlug || input?.public_slug,
    title: input?.title,
    celebrationLabel: input?.celebrationLabel || input?.celebration_label,
    workId: input?.workId || input?.work_id
  }, memberActor(principal));
  return {...mapMusicPlan(result, {includeCelebration: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberSacredMusicResources(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:music:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await musicList(database,
    `SELECT id,plan_id,resource_type,human_reviewed,status FROM sacred_music_rehearsal_resources ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapMusicResource(row));
  return {state: items.length ? 'ready' : 'empty', can_direct: musicIsOwner(principal), ...musicFlags(), items};
}

export async function getMemberSacredMusicResource(database, principal, resourceId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:music:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,plan_id,resource_type,accessible_alternative,watermark_or_expiry_note,human_reviewed,status FROM sacred_music_rehearsal_resources WHERE id=?`
  ).bind(idValue(resourceId, 'Resource')).first();
  if (!row) fail(404, 'Rehearsal resource not found');
  return {state: 'ready', ...mapMusicResource(row, {includeAlternative: true})};
}

export async function createMemberSacredMusicResource(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:music:direct');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectMusicAutonomy(input);
  const result = await createSacredMusicRehearsalResource(database, {
    requestId: input?.requestId,
    planId: input?.planId || input?.plan_id,
    resourceType: input?.resourceType || input?.resource_type,
    rightsAuthorized: input?.rightsAuthorized ?? input?.rights_authorized,
    accessibleAlternative: input?.accessibleAlternative || input?.accessible_alternative,
    watermarkOrExpiryNote: input?.watermarkOrExpiryNote || input?.watermark_or_expiry_note,
    humanReviewed: input?.humanReviewed ?? input?.human_reviewed
  }, memberActor(principal));
  return {...mapMusicResource(result, {includeAlternative: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberSacredMusicEnsembles(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:music:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await musicList(database,
    `SELECT id,public_slug,title,status FROM sacred_music_ensembles WHERE status='ACTIVE' ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapMusicEnsemble(row));
  return {state: items.length ? 'ready' : 'empty', can_direct: musicIsOwner(principal), ...musicFlags(), items};
}

export async function getMemberSacredMusicEnsemble(database, principal, ensembleId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:music:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,public_slug,title,status FROM sacred_music_ensembles WHERE id=?`
  ).bind(idValue(ensembleId, 'Ensemble')).first();
  if (!row || row.status !== 'ACTIVE') fail(404, 'Sacred music ensemble not found');
  return {state: 'ready', ...mapMusicEnsemble(row)};
}

export async function openMemberSacredMusicEnsemble(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:music:direct');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectMusicAutonomy(input);
  const result = await openSacredMusicEnsemble(database, {
    requestId: input?.requestId,
    publicSlug: input?.publicSlug || input?.public_slug,
    title: input?.title,
    publicRoster: input?.publicRoster ?? input?.public_roster
  }, memberActor(principal));
  return {...mapMusicEnsemble(result), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberSacredMusicRehearsals(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:music:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await musicList(database,
    `SELECT id,ensemble_id,plan_id,schedule_label,readiness_status,status FROM sacred_music_rehearsals ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapMusicRehearsal(row));
  return {state: items.length ? 'ready' : 'empty', can_direct: musicIsOwner(principal), ...musicFlags(), items};
}

export async function getMemberSacredMusicRehearsal(database, principal, rehearsalId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:music:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,ensemble_id,plan_id,schedule_label,assigned_part_label,readiness_status,status FROM sacred_music_rehearsals WHERE id=?`
  ).bind(idValue(rehearsalId, 'Rehearsal')).first();
  if (!row) fail(404, 'Rehearsal not found');
  return {state: 'ready', ...mapMusicRehearsal(row, {includePart: true})};
}

export async function scheduleMemberSacredMusicRehearsal(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:music:direct');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectMusicAutonomy(input);
  const result = await scheduleSacredMusicRehearsal(database, {
    requestId: input?.requestId,
    ensembleId: input?.ensembleId || input?.ensemble_id,
    planId: input?.planId || input?.plan_id,
    scheduleLabel: input?.scheduleLabel || input?.schedule_label,
    assignedPartLabel: input?.assignedPartLabel || input?.assigned_part_label,
    performanceScored: input?.performanceScored ?? input?.performance_scored
  }, memberActor(principal));
  return {...mapMusicRehearsal(result, {includePart: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

const JOURNAL_FORBIDDEN = /\bconfession\b|\bspiritual[ -]?direction\b|\binternal[ -]?forum\b/i;

function journalFlags() {
  return {
    plaintext_retained: false,
    server_can_read_plaintext: false,
    public_metadata_leaked: false,
    punitive_streak: false,
    spiritual_state_inferred: false,
    live_email: false,
    autonomous_theology: false,
    live_payment: false,
    legal_copy: 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.'
  };
}

function rejectJournalAutonomy(input) {
  if (input?.autonomous === true || input?.autonomous_theology === true) {
    fail(400, 'AI cannot author spiritual direction');
  }
  if (input?.plaintext != null || input?.plainText != null || input?.cleartext != null) {
    fail(400, 'Plaintext journal content is never accepted by the server');
  }
  if (input?.publicMetadataLeaked === true || input?.public_metadata_leaked === true) {
    fail(400, 'Reading choices must not leak into public metadata');
  }
  if (input?.spiritualState != null || input?.spiritual_state != null
    || input?.inferredState != null || input?.inferred_state != null || input?.rank != null) {
    fail(400, 'Spiritual state inference is forbidden');
  }
  if (input?.punitiveStreak === true || input?.punitive_streak === true || input?.streakPenalty != null) {
    fail(400, 'Punitive streak tracking is forbidden');
  }
  const texts = [
    input?.title, input?.sourceLabel, input?.source_label, input?.privateNoteSummary,
    input?.private_note_summary, input?.goalSummary, input?.goal_summary,
    input?.checkinSummary, input?.checkin_summary
  ];
  if (texts.some((value) => typeof value === 'string' && JOURNAL_FORBIDDEN.test(value))) {
    fail(400, 'Confession and internal-forum content is not collected');
  }
}

function mapJournalEntry(row, {includeCipher = false} = {}) {
  const mapped = {
    entry_id: row.entry_id || row.id,
    sealed: Boolean(row.sealed),
    plaintext_retained: false,
    server_can_read_plaintext: false,
    status: row.status,
    self: true,
    ...journalFlags()
  };
  if (includeCipher) {
    mapped.ciphertext_blob = row.ciphertext_blob;
    mapped.key_envelope = row.key_envelope;
  }
  return mapped;
}

function mapJournalReading(row, {includeNote = false} = {}) {
  const mapped = {
    reading_item_id: row.reading_item_id || row.id,
    title: row.title,
    source_label: row.source_label,
    public_metadata_leaked: false,
    status: row.status,
    self: true,
    ...journalFlags()
  };
  if (includeNote) mapped.private_note_summary = row.private_note_summary;
  return mapped;
}

function mapJournalProgress(row, {includePercent = false} = {}) {
  const mapped = {
    progress_id: row.progress_id || row.id,
    reading_item_id: row.reading_item_id,
    reading_status: row.reading_status,
    status: row.status,
    self: true,
    ...journalFlags()
  };
  if (includePercent) mapped.progress_percent = row.progress_percent;
  return mapped;
}

function mapJournalGoal(row, {includeSummary = false} = {}) {
  const mapped = {
    goal_id: row.goal_id || row.id,
    title: row.title,
    punitive_streak: false,
    spiritual_state_inferred: false,
    status: row.status,
    self: true,
    ...journalFlags()
  };
  if (includeSummary) mapped.goal_summary = row.goal_summary;
  return mapped;
}

function mapJournalCheckin(row, {includeSummary = false} = {}) {
  const mapped = {
    checkin_id: row.checkin_id || row.id,
    goal_id: row.goal_id,
    status: row.status,
    self: true,
    ...journalFlags()
  };
  if (includeSummary) mapped.checkin_summary = row.checkin_summary;
  return mapped;
}

async function journalList(database, sql, binds = []) {
  const statement = database.prepare(sql);
  const rows = binds.length ? await statement.bind(...binds).all() : await statement.all();
  return rows.results || [];
}

export async function listMemberJournalEntries(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:journal:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await journalList(database,
    `SELECT id,sealed,status FROM formation_encrypted_entries WHERE owner_subject=? ORDER BY created_at DESC,id ASC LIMIT 20`,
    [principal.subject]
  )).map((row) => mapJournalEntry(row));
  return {state: items.length ? 'ready' : 'empty', can_write: true, ...journalFlags(), items};
}

export async function getMemberJournalEntry(database, principal, entryId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:journal:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,ciphertext_blob,key_envelope,sealed,status FROM formation_encrypted_entries WHERE id=? AND owner_subject=?`
  ).bind(idValue(entryId, 'Entry'), principal.subject).first();
  if (!row) fail(404, 'Encrypted entry not found');
  return {state: 'ready', ...mapJournalEntry(row, {includeCipher: true})};
}

export async function createMemberJournalEntry(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:journal:write');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectJournalAutonomy(input);
  const result = await createEncryptedFormationEntry(database, {
    requestId: input?.requestId,
    ciphertextBlob: input?.ciphertextBlob || input?.ciphertext_blob,
    keyEnvelope: input?.keyEnvelope || input?.key_envelope,
    plaintext: input?.plaintext,
    plainText: input?.plainText,
    cleartext: input?.cleartext
  }, memberActor(principal));
  return {...mapJournalEntry(result), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function sealMemberJournalEntry(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:journal:write');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectJournalAutonomy(input);
  const result = await sealFormationEntry(database, {
    requestId: input?.requestId,
    entryId: input?.entryId || input?.entry_id,
    plaintext: input?.plaintext
  }, memberActor(principal));
  return {...mapJournalEntry(result), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberJournalReading(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:journal:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await journalList(database,
    `SELECT id,title,source_label,status FROM formation_reading_items WHERE owner_subject=? ORDER BY created_at DESC,id ASC LIMIT 20`,
    [principal.subject]
  )).map((row) => mapJournalReading(row));
  return {state: items.length ? 'ready' : 'empty', can_write: true, ...journalFlags(), items};
}

export async function getMemberJournalReadingItem(database, principal, readingItemId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:journal:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,title,source_label,private_note_summary,status FROM formation_reading_items WHERE id=? AND owner_subject=?`
  ).bind(idValue(readingItemId, 'Reading item'), principal.subject).first();
  if (!row) fail(404, 'Reading item not found');
  return {state: 'ready', ...mapJournalReading(row, {includeNote: true})};
}

export async function addMemberJournalReadingItem(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:journal:write');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectJournalAutonomy(input);
  const result = await addFormationReadingItem(database, {
    requestId: input?.requestId,
    title: input?.title,
    sourceLabel: input?.sourceLabel || input?.source_label,
    privateNoteSummary: input?.privateNoteSummary || input?.private_note_summary,
    publicMetadataLeaked: input?.publicMetadataLeaked ?? input?.public_metadata_leaked
  }, memberActor(principal));
  return {...mapJournalReading(result), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberJournalProgress(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:journal:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await journalList(database,
    `SELECT p.id,p.reading_item_id,p.status,i.status AS reading_status
     FROM formation_reading_progress p
     JOIN formation_reading_items i ON i.id=p.reading_item_id
     WHERE i.owner_subject=? ORDER BY p.created_at DESC,p.id ASC LIMIT 20`,
    [principal.subject]
  )).map((row) => mapJournalProgress(row));
  return {state: items.length ? 'ready' : 'empty', can_write: true, ...journalFlags(), items};
}

export async function getMemberJournalProgress(database, principal, progressId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:journal:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT p.id,p.reading_item_id,p.progress_percent,p.status,i.status AS reading_status
     FROM formation_reading_progress p
     JOIN formation_reading_items i ON i.id=p.reading_item_id
     WHERE p.id=? AND i.owner_subject=?`
  ).bind(idValue(progressId, 'Progress'), principal.subject).first();
  if (!row) fail(404, 'Reading progress not found');
  return {state: 'ready', ...mapJournalProgress(row, {includePercent: true})};
}

export async function updateMemberJournalProgress(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:journal:write');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectJournalAutonomy(input);
  const result = await updateFormationReadingProgress(database, {
    requestId: input?.requestId,
    readingItemId: input?.readingItemId || input?.reading_item_id,
    progressPercent: input?.progressPercent ?? input?.progress_percent
  }, memberActor(principal));
  return {...mapJournalProgress(result, {includePercent: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberJournalGoals(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:journal:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await journalList(database,
    `SELECT id,title,status FROM formation_goals WHERE owner_subject=? ORDER BY created_at DESC,id ASC LIMIT 20`,
    [principal.subject]
  )).map((row) => mapJournalGoal(row));
  return {state: items.length ? 'ready' : 'empty', can_write: true, ...journalFlags(), items};
}

export async function getMemberJournalGoal(database, principal, goalId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:journal:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,title,goal_summary,status FROM formation_goals WHERE id=? AND owner_subject=?`
  ).bind(idValue(goalId, 'Goal'), principal.subject).first();
  if (!row) fail(404, 'Formation goal not found');
  return {state: 'ready', ...mapJournalGoal(row, {includeSummary: true})};
}

export async function createMemberJournalGoal(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:journal:write');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectJournalAutonomy(input);
  const result = await createFormationGoal(database, {
    requestId: input?.requestId,
    title: input?.title,
    goalSummary: input?.goalSummary || input?.goal_summary,
    spiritualState: input?.spiritualState || input?.spiritual_state,
    punitiveStreak: input?.punitiveStreak ?? input?.punitive_streak
  }, memberActor(principal));
  return {...mapJournalGoal(result, {includeSummary: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberJournalCheckins(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:journal:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await journalList(database,
    `SELECT c.id,c.goal_id,c.status
     FROM formation_goal_checkins c
     JOIN formation_goals g ON g.id=c.goal_id
     WHERE g.owner_subject=? ORDER BY c.created_at DESC,c.id ASC LIMIT 20`,
    [principal.subject]
  )).map((row) => mapJournalCheckin(row));
  return {state: items.length ? 'ready' : 'empty', can_write: true, ...journalFlags(), items};
}

export async function getMemberJournalCheckin(database, principal, checkinId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:journal:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT c.id,c.goal_id,c.checkin_summary,c.status
     FROM formation_goal_checkins c
     JOIN formation_goals g ON g.id=c.goal_id
     WHERE c.id=? AND g.owner_subject=?`
  ).bind(idValue(checkinId, 'Check-in'), principal.subject).first();
  if (!row) fail(404, 'Goal check-in not found');
  return {state: 'ready', ...mapJournalCheckin(row, {includeSummary: true})};
}

export async function checkinMemberJournalGoal(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:journal:write');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectJournalAutonomy(input);
  const result = await checkinFormationGoal(database, {
    requestId: input?.requestId,
    goalId: input?.goalId || input?.goal_id,
    checkinSummary: input?.checkinSummary || input?.checkin_summary
  }, memberActor(principal));
  return {...mapJournalCheckin(result), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function updateMemberJournalGoalStatus(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:journal:write');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectJournalAutonomy(input);
  const result = await pauseOrCompleteFormationGoal(database, {
    requestId: input?.requestId,
    goalId: input?.goalId || input?.goal_id,
    status: input?.status,
    spiritualState: input?.spiritualState || input?.spiritual_state,
    punitiveStreak: input?.punitiveStreak ?? input?.punitive_streak
  }, memberActor(principal));
  return {...mapJournalGoal(result), state: 'ready', idempotent: Boolean(result.idempotent)};
}

const EVANGEL_FORBIDDEN = /\bconfession\b|\bspiritual[ -]?direction\b|\binternal[ -]?forum\b/i;

function evangelIsOwner(principal) {
  return (principal.roles || []).includes('OWNER_SUPERADMIN');
}

function evangelFlags() {
  return {
    ranking_inferred: false,
    fabricated_answer: false,
    emergency_dispatch: false,
    live_email: false,
    autonomous_theology: false,
    giving_or_purchase_involved: false,
    live_payment: false,
    legal_copy: 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.'
  };
}

function rejectEvangelAutonomy(input) {
  if (input?.autonomous === true || input?.autonomous_theology === true) {
    fail(400, 'AI cannot author doctrine or pastoral advice');
  }
  if (input?.rankingInferred === true || input?.ranking_inferred === true) {
    fail(400, 'Inferred ranking is forbidden');
  }
  if (input?.fabricatedAnswer === true || input?.fabricated_answer === true) {
    fail(400, 'Fabricated answers are forbidden');
  }
  if (input?.emergencyDispatch === true || input?.emergency_dispatch === true) {
    fail(400, 'Emergency dispatch is unavailable');
  }
  const texts = [
    input?.title, input?.questionText, input?.question_text, input?.citedSourceLabel,
    input?.cited_source_label, input?.consentedSummary, input?.consented_summary,
    input?.displayName, input?.display_name
  ];
  if (texts.some((value) => typeof value === 'string' && EVANGEL_FORBIDDEN.test(value))) {
    fail(400, 'Confession and internal-forum content is not collected');
  }
}

function mapEvangelResource(row, {includeDated = false} = {}) {
  const mapped = {
    resource_id: row.resource_id || row.id,
    public_slug: row.public_slug,
    title: row.title,
    audience_label: row.audience_label,
    language_label: row.language_label,
    ranking_inferred: false,
    status: row.status,
    ...evangelFlags()
  };
  if (includeDated) {
    mapped.accessibility_label = row.accessibility_label;
    mapped.source_label = row.source_label;
    mapped.dated_label = row.dated_label;
  }
  return mapped;
}

function mapEvangelQuestion(row, {includeText = false} = {}) {
  const mapped = {
    question_id: row.question_id || row.id,
    public_slug: row.public_slug,
    status: row.status,
    ...evangelFlags()
  };
  if (includeText) mapped.question_text = row.question_text;
  return mapped;
}

function mapEvangelPacket(row, {includeQualification = false} = {}) {
  const mapped = {
    packet_id: row.packet_id || row.id,
    question_id: row.question_id,
    cited_source_label: row.cited_source_label,
    fabricated_answer: false,
    human_reviewed: Boolean(row.human_reviewed),
    status: row.status,
    ...evangelFlags()
  };
  if (includeQualification) {
    mapped.competing_qualification = row.competing_qualification;
    mapped.contextual_qualification = row.contextual_qualification;
  }
  return mapped;
}

function mapEvangelContact(row, {includeWarning = false} = {}) {
  const mapped = {
    contact_id: row.contact_id || row.id,
    public_slug: row.public_slug,
    display_name: row.display_name,
    verified: true,
    emergency_dispatch: false,
    status: row.status,
    ...evangelFlags()
  };
  if (includeWarning) {
    mapped.contact_channel = row.contact_channel;
    mapped.nonemergency_warning = row.nonemergency_warning;
  }
  return mapped;
}

function mapEvangelReferral(row, {includeSummary = false} = {}) {
  const mapped = {
    referral_id: row.referral_id || row.id,
    contact_id: row.contact_id,
    consent_given: true,
    giving_or_purchase_involved: false,
    nonemergency: true,
    status: row.status,
    self: true,
    ...evangelFlags()
  };
  if (includeSummary) mapped.consented_summary = row.consented_summary;
  return mapped;
}

async function evangelList(database, sql, binds = []) {
  const statement = database.prepare(sql);
  const rows = binds.length ? await statement.bind(...binds).all() : await statement.all();
  return rows.results || [];
}

export async function listMemberEvangelResources(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:evangel:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await evangelList(database,
    `SELECT id,public_slug,title,audience_label,language_label,status FROM evangel_formation_resources WHERE status='APPROVED' ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapEvangelResource(row));
  return {state: items.length ? 'ready' : 'empty', can_review: evangelIsOwner(principal), ...evangelFlags(), items};
}

export async function getMemberEvangelResource(database, principal, resourceId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:evangel:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,public_slug,title,audience_label,language_label,accessibility_label,source_label,dated_label,status FROM evangel_formation_resources WHERE id=?`
  ).bind(idValue(resourceId, 'Resource')).first();
  if (!row || row.status !== 'APPROVED') fail(404, 'Formation resource not found');
  return {state: 'ready', ...mapEvangelResource(row, {includeDated: true})};
}

export async function publishMemberEvangelResource(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:evangel:review');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectEvangelAutonomy(input);
  const result = await publishEvangelFormationResource(database, {
    requestId: input?.requestId,
    publicSlug: input?.publicSlug || input?.public_slug,
    title: input?.title,
    audienceLabel: input?.audienceLabel || input?.audience_label,
    languageLabel: input?.languageLabel || input?.language_label,
    accessibilityLabel: input?.accessibilityLabel || input?.accessibility_label,
    sourceLabel: input?.sourceLabel || input?.source_label,
    datedLabel: input?.datedLabel || input?.dated_label,
    rankingInferred: input?.rankingInferred ?? input?.ranking_inferred
  }, memberActor(principal));
  return {...mapEvangelResource(result, {includeDated: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberEvangelQuestions(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:evangel:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await evangelList(database,
    `SELECT id,public_slug,status FROM evangel_research_questions WHERE status!='ARCHIVED' ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapEvangelQuestion(row));
  return {state: items.length ? 'ready' : 'empty', can_review: evangelIsOwner(principal), ...evangelFlags(), items};
}

export async function getMemberEvangelQuestion(database, principal, questionId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:evangel:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,public_slug,question_text,status FROM evangel_research_questions WHERE id=?`
  ).bind(idValue(questionId, 'Question')).first();
  if (!row || row.status === 'ARCHIVED') fail(404, 'Research question not found');
  return {state: 'ready', ...mapEvangelQuestion(row, {includeText: true})};
}

export async function openMemberEvangelQuestion(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:evangel:ask');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectEvangelAutonomy(input);
  const result = await openEvangelResearchQuestion(database, {
    requestId: input?.requestId,
    publicSlug: input?.publicSlug || input?.public_slug,
    questionText: input?.questionText || input?.question_text
  }, memberActor(principal));
  return {...mapEvangelQuestion(result, {includeText: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberEvangelPackets(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:evangel:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await evangelList(database,
    `SELECT id,question_id,cited_source_label,human_reviewed,status FROM evangel_research_packets ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapEvangelPacket(row));
  return {state: items.length ? 'ready' : 'empty', can_review: evangelIsOwner(principal), ...evangelFlags(), items};
}

export async function getMemberEvangelPacket(database, principal, packetId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:evangel:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,question_id,cited_source_label,competing_qualification,contextual_qualification,human_reviewed,status FROM evangel_research_packets WHERE id=?`
  ).bind(idValue(packetId, 'Packet')).first();
  if (!row) fail(404, 'Research packet not found');
  return {state: 'ready', ...mapEvangelPacket(row, {includeQualification: true})};
}

export async function createMemberEvangelPacket(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:evangel:review');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectEvangelAutonomy(input);
  const result = await createEvangelResearchPacket(database, {
    requestId: input?.requestId,
    questionId: input?.questionId || input?.question_id,
    citedSourceLabel: input?.citedSourceLabel || input?.cited_source_label,
    competingQualification: input?.competingQualification || input?.competing_qualification,
    contextualQualification: input?.contextualQualification || input?.contextual_qualification,
    fabricatedAnswer: input?.fabricatedAnswer ?? input?.fabricated_answer
  }, memberActor(principal));
  return {...mapEvangelPacket(result, {includeQualification: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function publishMemberEvangelPacket(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:evangel:review');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectEvangelAutonomy(input);
  const result = await publishEvangelResearchPacket(database, {
    requestId: input?.requestId,
    packetId: input?.packetId || input?.packet_id,
    humanReviewed: input?.humanReviewed ?? input?.human_reviewed
  }, memberActor(principal));
  return {...mapEvangelPacket(result), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberEvangelContacts(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:evangel:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await evangelList(database,
    `SELECT id,public_slug,display_name,verified,status FROM evangel_pastoral_contacts WHERE status='ACTIVE' AND verified=1 ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapEvangelContact(row));
  return {state: items.length ? 'ready' : 'empty', can_review: evangelIsOwner(principal), ...evangelFlags(), items};
}

export async function getMemberEvangelContact(database, principal, contactId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:evangel:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,public_slug,display_name,contact_channel,verified,nonemergency_warning,status FROM evangel_pastoral_contacts WHERE id=?`
  ).bind(idValue(contactId, 'Contact')).first();
  if (!row || row.status !== 'ACTIVE' || Number(row.verified) !== 1) fail(404, 'Verified pastoral contact not found');
  return {state: 'ready', ...mapEvangelContact(row, {includeWarning: true})};
}

export async function registerMemberEvangelContact(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:evangel:review');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectEvangelAutonomy(input);
  const result = await registerEvangelPastoralContact(database, {
    requestId: input?.requestId,
    publicSlug: input?.publicSlug || input?.public_slug,
    displayName: input?.displayName || input?.display_name,
    contactChannel: input?.contactChannel || input?.contact_channel,
    verified: input?.verified,
    nonemergencyWarning: input?.nonemergencyWarning || input?.nonemergency_warning
  }, memberActor(principal));
  return {...mapEvangelContact(result, {includeWarning: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberEvangelReferrals(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:evangel:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await evangelList(database,
    `SELECT id,contact_id,status FROM evangel_assistance_referrals WHERE requester_subject=? ORDER BY created_at DESC,id ASC LIMIT 20`,
    [principal.subject]
  )).map((row) => mapEvangelReferral(row));
  return {state: items.length ? 'ready' : 'empty', can_review: evangelIsOwner(principal), ...evangelFlags(), items};
}

export async function getMemberEvangelReferral(database, principal, referralId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:evangel:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,contact_id,consented_summary,status FROM evangel_assistance_referrals WHERE id=? AND requester_subject=?`
  ).bind(idValue(referralId, 'Referral'), principal.subject).first();
  if (!row) fail(404, 'Assistance referral not found');
  return {state: 'ready', ...mapEvangelReferral(row, {includeSummary: true})};
}

export async function submitMemberEvangelReferral(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:evangel:ask');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectEvangelAutonomy(input);
  const result = await submitEvangelAssistanceReferral(database, {
    requestId: input?.requestId,
    contactId: input?.contactId || input?.contact_id,
    consentedSummary: input?.consentedSummary || input?.consented_summary,
    consentGiven: input?.consentGiven ?? input?.consent_given,
    givingOrPurchaseInvolved: input?.givingOrPurchaseInvolved ?? input?.giving_or_purchase_involved
  }, memberActor(principal));
  return {...mapEvangelReferral(result), state: 'ready', idempotent: Boolean(result.idempotent)};
}

const VOCATION_FORBIDDEN = /\bconfession\b|\bspiritual[ -]?direction\b|\binternal[ -]?forum\b/i;

function vocationIsOwner(principal) {
  return (principal.roles || []).includes('OWNER_SUPERADMIN');
}

function vocationFlags() {
  return {
    suitability_recommendation: false,
    promise_made: false,
    emergency_dispatch: false,
    live_email: false,
    autonomous_theology: false,
    live_payment: false,
    legal_copy: 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.'
  };
}

function rejectVocationAutonomy(input) {
  if (input?.autonomous === true || input?.autonomous_theology === true) {
    fail(400, 'AI cannot author doctrine or vocational advice');
  }
  if (input?.suitabilityRecommendation === true || input?.suitability_recommendation === true) {
    fail(400, 'Suitability recommendations are forbidden');
  }
  if (input?.promiseMade === true || input?.promise_made === true) {
    fail(400, 'Inquiries must not promise outcomes');
  }
  if (input?.emergencyDispatch === true || input?.emergency_dispatch === true) {
    fail(400, 'Emergency dispatch is unavailable');
  }
  const texts = [
    input?.title, input?.identityLabel, input?.identity_label, input?.consentedSummary,
    input?.consented_summary, input?.displayName, input?.display_name
  ];
  if (texts.some((value) => typeof value === 'string' && VOCATION_FORBIDDEN.test(value))) {
    fail(400, 'Confession and internal-forum content is not collected');
  }
}

function mapVocationPath(row, {includeDated = false} = {}) {
  const mapped = {
    path_id: row.path_id || row.id,
    public_slug: row.public_slug,
    title: row.title,
    source_label: row.source_label,
    language_label: row.language_label,
    human_reviewed: true,
    suitability_recommendation: false,
    status: row.status,
    ...vocationFlags()
  };
  if (includeDated) {
    mapped.dated_label = row.dated_label;
    mapped.accessibility_label = row.accessibility_label;
  }
  return mapped;
}

function mapVocationCommunity(row, {includeEligibility = false} = {}) {
  const mapped = {
    community_id: row.community_id || row.id,
    public_slug: row.public_slug,
    identity_label: row.identity_label,
    charism_label: row.charism_label,
    location_label: row.location_label,
    verification_status: row.verification_status,
    status: row.status,
    ...vocationFlags()
  };
  if (includeEligibility) {
    mapped.eligibility_information = row.eligibility_information;
    mapped.honest_gaps_label = row.honest_gaps_label;
  }
  return mapped;
}

function mapVocationDirector(row, {includeChannel = false} = {}) {
  const mapped = {
    director_id: row.director_id || row.id,
    community_id: row.community_id,
    public_slug: row.public_slug,
    display_name: row.display_name,
    verified: true,
    status: row.status,
    ...vocationFlags()
  };
  if (includeChannel) mapped.contact_channel = row.contact_channel;
  return mapped;
}

function mapVocationInquiry(row, {includeSummary = false} = {}) {
  const mapped = {
    inquiry_id: row.inquiry_id || row.id,
    director_id: row.director_id,
    consent_given: true,
    promise_made: false,
    status: row.status,
    self: true,
    ...vocationFlags()
  };
  if (includeSummary) {
    mapped.consented_summary = row.consented_summary;
    mapped.safeguarding_note = row.safeguarding_note;
  }
  return mapped;
}

async function vocationList(database, sql, binds = []) {
  const statement = database.prepare(sql);
  const rows = binds.length ? await statement.bind(...binds).all() : await statement.all();
  return rows.results || [];
}

export async function listMemberVocationPaths(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:vocation:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await vocationList(database,
    `SELECT id,public_slug,title,source_label,language_label,status FROM vocation_paths WHERE status='APPROVED' ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapVocationPath(row));
  return {state: items.length ? 'ready' : 'empty', can_review: vocationIsOwner(principal), ...vocationFlags(), items};
}

export async function getMemberVocationPath(database, principal, pathId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:vocation:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,public_slug,title,source_label,dated_label,language_label,accessibility_label,status FROM vocation_paths WHERE id=?`
  ).bind(idValue(pathId, 'Path')).first();
  if (!row || row.status !== 'APPROVED') fail(404, 'Vocation path not found');
  return {state: 'ready', ...mapVocationPath(row, {includeDated: true})};
}

export async function publishMemberVocationPath(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:vocation:review');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectVocationAutonomy(input);
  const result = await publishVocationPath(database, {
    requestId: input?.requestId,
    publicSlug: input?.publicSlug || input?.public_slug,
    title: input?.title,
    sourceLabel: input?.sourceLabel || input?.source_label,
    datedLabel: input?.datedLabel || input?.dated_label,
    languageLabel: input?.languageLabel || input?.language_label,
    accessibilityLabel: input?.accessibilityLabel || input?.accessibility_label,
    humanReviewed: input?.humanReviewed ?? input?.human_reviewed,
    suitabilityRecommendation: input?.suitabilityRecommendation ?? input?.suitability_recommendation
  }, memberActor(principal));
  return {...mapVocationPath(result, {includeDated: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberVocationCommunities(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:vocation:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await vocationList(database,
    `SELECT id,public_slug,identity_label,charism_label,location_label,verification_status,status FROM vocation_religious_communities WHERE status='ACTIVE' AND verification_status='VERIFIED' ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapVocationCommunity(row));
  return {state: items.length ? 'ready' : 'empty', can_review: vocationIsOwner(principal), ...vocationFlags(), items};
}

export async function getMemberVocationCommunity(database, principal, communityId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:vocation:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,public_slug,identity_label,charism_label,location_label,eligibility_information,verification_status,honest_gaps_label,status FROM vocation_religious_communities WHERE id=?`
  ).bind(idValue(communityId, 'Community')).first();
  if (!row || row.status !== 'ACTIVE' || row.verification_status !== 'VERIFIED') fail(404, 'Verified religious community not found');
  return {state: 'ready', ...mapVocationCommunity(row, {includeEligibility: true})};
}

export async function registerMemberVocationCommunity(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:vocation:review');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectVocationAutonomy(input);
  const result = await registerReligiousCommunity(database, {
    requestId: input?.requestId,
    publicSlug: input?.publicSlug || input?.public_slug,
    identityLabel: input?.identityLabel || input?.identity_label,
    charismLabel: input?.charismLabel || input?.charism_label,
    locationLabel: input?.locationLabel || input?.location_label,
    eligibilityInformation: input?.eligibilityInformation || input?.eligibility_information,
    verificationStatus: input?.verificationStatus || input?.verification_status,
    honestGapsLabel: input?.honestGapsLabel || input?.honest_gaps_label
  }, memberActor(principal));
  return {...mapVocationCommunity(result, {includeEligibility: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberVocationDirectors(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:vocation:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await vocationList(database,
    `SELECT id,community_id,public_slug,display_name,verified,status FROM vocation_directors WHERE status='ACTIVE' AND verified=1 ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapVocationDirector(row));
  return {state: items.length ? 'ready' : 'empty', can_review: vocationIsOwner(principal), ...vocationFlags(), items};
}

export async function getMemberVocationDirector(database, principal, directorId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:vocation:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,community_id,public_slug,display_name,contact_channel,verified,status FROM vocation_directors WHERE id=?`
  ).bind(idValue(directorId, 'Director')).first();
  if (!row || row.status !== 'ACTIVE' || Number(row.verified) !== 1) fail(404, 'Verified vocation director not found');
  return {state: 'ready', ...mapVocationDirector(row, {includeChannel: true})};
}

export async function registerMemberVocationDirector(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:vocation:review');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectVocationAutonomy(input);
  const result = await registerVocationDirector(database, {
    requestId: input?.requestId,
    communityId: input?.communityId || input?.community_id,
    publicSlug: input?.publicSlug || input?.public_slug,
    displayName: input?.displayName || input?.display_name,
    contactChannel: input?.contactChannel || input?.contact_channel,
    verified: input?.verified
  }, memberActor(principal));
  return {...mapVocationDirector(result, {includeChannel: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberVocationInquiries(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:vocation:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await vocationList(database,
    `SELECT id,director_id,status FROM vocation_inquiries WHERE inquirer_subject=? ORDER BY created_at DESC,id ASC LIMIT 20`,
    [principal.subject]
  )).map((row) => mapVocationInquiry(row));
  return {state: items.length ? 'ready' : 'empty', can_review: vocationIsOwner(principal), ...vocationFlags(), items};
}

export async function getMemberVocationInquiry(database, principal, inquiryId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:vocation:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,director_id,consented_summary,safeguarding_note,status FROM vocation_inquiries WHERE id=? AND inquirer_subject=?`
  ).bind(idValue(inquiryId, 'Inquiry'), principal.subject).first();
  if (!row) fail(404, 'Vocation inquiry not found');
  return {state: 'ready', ...mapVocationInquiry(row, {includeSummary: true})};
}

export async function submitMemberVocationInquiry(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:vocation:ask');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectVocationAutonomy(input);
  const result = await submitVocationInquiry(database, {
    requestId: input?.requestId,
    directorId: input?.directorId || input?.director_id,
    consentedSummary: input?.consentedSummary || input?.consented_summary,
    consentGiven: input?.consentGiven ?? input?.consent_given,
    promiseMade: input?.promiseMade ?? input?.promise_made,
    safeguardingNote: input?.safeguardingNote || input?.safeguarding_note
  }, memberActor(principal));
  return {...mapVocationInquiry(result), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function acknowledgeMemberVocationInquiry(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:vocation:review');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectVocationAutonomy(input);
  const result = await acknowledgeVocationInquiry(database, {
    requestId: input?.requestId,
    inquiryId: input?.inquiryId || input?.inquiry_id
  }, memberActor(principal));
  return {...mapVocationInquiry(result), state: 'ready', idempotent: Boolean(result.idempotent)};
}

const ADORATION_FORBIDDEN = /\bconfession\b|\bspiritual[ -]?direction\b|\binternal[ -]?forum\b/i;

function adorationIsOwner(principal) {
  return (principal.roles || []).includes('OWNER_SUPERADMIN');
}

function adorationFlags() {
  return {
    public_roster: false,
    emergency_dispatch: false,
    live_email: false,
    autonomous_theology: false,
    live_payment: false,
    public_identity_exposed: false,
    legal_copy: 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.'
  };
}

function rejectAdorationAutonomy(input) {
  if (input?.autonomous === true || input?.autonomous_theology === true) {
    fail(400, 'AI cannot author doctrine or devotion scoring');
  }
  if (input?.publicIdentityExposed === true || input?.public_identity_exposed === true) {
    fail(400, 'Substitute requests must not expose public identity');
  }
  if (input?.emergencyDispatch === true || input?.emergency_dispatch === true) {
    fail(400, 'Emergency dispatch is unavailable');
  }
  if (input?.publicRoster === true || input?.public_roster === true) {
    fail(400, 'Public attendance rosters are forbidden');
  }
  const texts = [input?.title, input?.genericMessage, input?.generic_message];
  if (texts.some((value) => typeof value === 'string' && ADORATION_FORBIDDEN.test(value))) {
    fail(400, 'Confession and internal-forum content is not collected');
  }
}

function mapAdorationSchedule(row, {includeHour = false} = {}) {
  const mapped = {
    schedule_id: row.schedule_id || row.id,
    public_slug: row.public_slug,
    title: row.title,
    timezone_label: row.timezone_label,
    capacity: 1,
    status: row.status,
    ...adorationFlags()
  };
  if (includeHour) mapped.hour_label = row.hour_label;
  return mapped;
}

function mapAdorationCommitment(row, {includeSchedule = false} = {}) {
  const mapped = {
    commitment_id: row.commitment_id || row.id,
    status: row.status,
    confirmation: row.status === 'RESERVED' || row.confirmation === true,
    self: true,
    ...adorationFlags()
  };
  if (includeSchedule) mapped.schedule_id = row.schedule_id;
  return mapped;
}

function mapAdorationPreference(row, {includeTiming = false} = {}) {
  const mapped = {
    preference_id: row.preference_id || row.id,
    channel_label: row.channel_label,
    timezone_label: row.timezone_label,
    consent_given: true,
    opted_out: Boolean(row.opted_out),
    status: row.status,
    self: true,
    ...adorationFlags()
  };
  if (includeTiming) mapped.timing_label = row.timing_label;
  return mapped;
}

function mapAdorationReminder(row, {includeMessage = false} = {}) {
  const mapped = {
    reminder_id: row.reminder_id || row.id,
    commitment_id: row.commitment_id,
    preference_id: row.preference_id,
    status: row.status,
    live_email: false,
    ...adorationFlags()
  };
  if (includeMessage) mapped.generic_message = row.generic_message;
  return mapped;
}

function mapAdorationSubstitute(row, {includeCommitment = false} = {}) {
  const mapped = {
    substitute_request_id: row.substitute_request_id || row.id,
    status: row.status,
    public_identity_exposed: false,
    ...adorationFlags()
  };
  if (includeCommitment) mapped.commitment_id = row.commitment_id;
  return mapped;
}

function mapAdorationOffer(row, {includeRequest = false} = {}) {
  const mapped = {
    offer_id: row.offer_id || row.id,
    status: row.status,
    self: true,
    ...adorationFlags()
  };
  if (includeRequest) {
    mapped.substitute_request_id = row.substitute_request_id || row.request_id;
    mapped.commitment_id = row.commitment_id;
  }
  return mapped;
}

async function adorationList(database, sql, binds = []) {
  const statement = database.prepare(sql);
  const rows = binds.length ? await statement.bind(...binds).all() : await statement.all();
  return rows.results || [];
}

export async function listMemberAdorationSchedules(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:adoration:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await adorationList(database,
    `SELECT id,public_slug,title,timezone_label,status FROM adoration_schedules WHERE status='OPEN' ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapAdorationSchedule(row));
  return {state: items.length ? 'ready' : 'empty', can_coordinate: adorationIsOwner(principal), ...adorationFlags(), items};
}

export async function getMemberAdorationSchedule(database, principal, scheduleId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:adoration:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,public_slug,title,hour_label,timezone_label,capacity,status FROM adoration_schedules WHERE id=?`
  ).bind(idValue(scheduleId, 'Schedule')).first();
  if (!row || row.status !== 'OPEN') fail(404, 'Open adoration schedule not found');
  return {state: 'ready', ...mapAdorationSchedule(row, {includeHour: true})};
}

export async function openMemberAdorationSchedule(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:adoration:coordinate');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectAdorationAutonomy(input);
  const result = await openAdorationSchedule(database, {
    requestId: input?.requestId,
    publicSlug: input?.publicSlug || input?.public_slug,
    title: input?.title,
    hourLabel: input?.hourLabel || input?.hour_label,
    timezoneLabel: input?.timezoneLabel || input?.timezone_label,
    capacity: input?.capacity
  }, memberActor(principal));
  return {...mapAdorationSchedule(result, {includeHour: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberAdorationCommitments(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:adoration:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await adorationList(database,
    `SELECT id,schedule_id,status FROM adoration_commitments WHERE holder_subject=? ORDER BY created_at DESC,id ASC LIMIT 20`,
    [principal.subject]
  )).map((row) => mapAdorationCommitment(row));
  return {state: items.length ? 'ready' : 'empty', can_coordinate: adorationIsOwner(principal), ...adorationFlags(), items};
}

export async function getMemberAdorationCommitment(database, principal, commitmentId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:adoration:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,schedule_id,status FROM adoration_commitments WHERE id=? AND holder_subject=?`
  ).bind(idValue(commitmentId, 'Commitment'), principal.subject).first();
  if (!row) fail(404, 'Adoration commitment not found');
  return {state: 'ready', ...mapAdorationCommitment(row, {includeSchedule: true})};
}

export async function reserveMemberAdorationHour(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:adoration:reserve');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectAdorationAutonomy(input);
  const result = await reserveAdorationHour(database, {
    requestId: input?.requestId,
    scheduleId: input?.scheduleId || input?.schedule_id
  }, memberActor(principal));
  return {...mapAdorationCommitment(result, {includeSchedule: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberAdorationPreferences(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:adoration:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await adorationList(database,
    `SELECT id,channel_label,timezone_label,opted_out,status FROM adoration_reminder_preferences WHERE owner_subject=? ORDER BY created_at DESC,id ASC LIMIT 20`,
    [principal.subject]
  )).map((row) => mapAdorationPreference(row));
  return {state: items.length ? 'ready' : 'empty', can_coordinate: adorationIsOwner(principal), ...adorationFlags(), items};
}

export async function getMemberAdorationPreference(database, principal, preferenceId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:adoration:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,channel_label,timing_label,timezone_label,opted_out,status FROM adoration_reminder_preferences WHERE id=? AND owner_subject=?`
  ).bind(idValue(preferenceId, 'Preference'), principal.subject).first();
  if (!row) fail(404, 'Reminder preference not found');
  return {state: 'ready', ...mapAdorationPreference(row, {includeTiming: true})};
}

export async function setMemberAdorationPreference(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:adoration:reserve');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact({...input, channel: input?.channelLabel || input?.channel_label});
  rejectAdorationAutonomy(input);
  const result = await setAdorationReminderPreference(database, {
    requestId: input?.requestId,
    channelLabel: input?.channelLabel || input?.channel_label,
    timingLabel: input?.timingLabel || input?.timing_label,
    timezoneLabel: input?.timezoneLabel || input?.timezone_label,
    consentGiven: input?.consentGiven ?? input?.consent_given,
    optedOut: input?.optedOut ?? input?.opted_out
  }, memberActor(principal));
  return {...mapAdorationPreference(result, {includeTiming: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberAdorationReminders(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:adoration:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await adorationList(database,
    `SELECT r.id,r.commitment_id,r.preference_id,r.status FROM adoration_reminders r
     JOIN adoration_reminder_preferences p ON p.id=r.preference_id
     WHERE p.owner_subject=? ORDER BY r.created_at DESC,r.id ASC LIMIT 20`,
    [principal.subject]
  )).map((row) => mapAdorationReminder(row));
  return {state: items.length ? 'ready' : 'empty', can_coordinate: adorationIsOwner(principal), ...adorationFlags(), items};
}

export async function getMemberAdorationReminder(database, principal, reminderId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:adoration:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT r.id,r.commitment_id,r.preference_id,r.generic_message,r.status FROM adoration_reminders r
     JOIN adoration_reminder_preferences p ON p.id=r.preference_id
     WHERE r.id=? AND p.owner_subject=?`
  ).bind(idValue(reminderId, 'Reminder'), principal.subject).first();
  if (!row) fail(404, 'Adoration reminder not found');
  return {state: 'ready', ...mapAdorationReminder(row, {includeMessage: true})};
}

export async function queueMemberAdorationReminder(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:adoration:coordinate');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectAdorationAutonomy(input);
  const result = await queueAdorationReminder(database, {
    requestId: input?.requestId,
    commitmentId: input?.commitmentId || input?.commitment_id,
    preferenceId: input?.preferenceId || input?.preference_id,
    genericMessage: input?.genericMessage || input?.generic_message
  }, memberActor(principal));
  return {...mapAdorationReminder(result), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberAdorationSubstitutes(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:adoration:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await adorationList(database,
    `SELECT id,commitment_id,status,public_identity_exposed FROM adoration_substitute_requests
     WHERE status='OPEN' OR requester_subject=? ORDER BY created_at DESC,id ASC LIMIT 20`,
    [principal.subject]
  )).map((row) => mapAdorationSubstitute(row));
  return {state: items.length ? 'ready' : 'empty', can_coordinate: adorationIsOwner(principal), ...adorationFlags(), items};
}

export async function getMemberAdorationSubstitute(database, principal, substituteRequestId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:adoration:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,commitment_id,status,public_identity_exposed FROM adoration_substitute_requests
     WHERE id=? AND (status='OPEN' OR requester_subject=?)`
  ).bind(idValue(substituteRequestId, 'Substitute request'), principal.subject).first();
  if (!row) fail(404, 'Substitute request not found');
  return {state: 'ready', ...mapAdorationSubstitute(row, {includeCommitment: true})};
}

export async function requestMemberAdorationSubstitute(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:adoration:reserve');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectAdorationAutonomy(input);
  const result = await requestAdorationSubstitute(database, {
    requestId: input?.requestId,
    commitmentId: input?.commitmentId || input?.commitment_id,
    publicIdentityExposed: input?.publicIdentityExposed ?? input?.public_identity_exposed
  }, memberActor(principal));
  return {...mapAdorationSubstitute(result, {includeCommitment: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberAdorationOffers(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:adoration:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await adorationList(database,
    `SELECT id,request_id,status FROM adoration_substitute_offers WHERE volunteer_subject=? ORDER BY created_at DESC,id ASC LIMIT 20`,
    [principal.subject]
  )).map((row) => mapAdorationOffer(row));
  return {state: items.length ? 'ready' : 'empty', can_coordinate: adorationIsOwner(principal), ...adorationFlags(), items};
}

export async function getMemberAdorationOffer(database, principal, offerId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:adoration:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,request_id,status FROM adoration_substitute_offers WHERE id=? AND volunteer_subject=?`
  ).bind(idValue(offerId, 'Offer'), principal.subject).first();
  if (!row) fail(404, 'Substitute offer not found');
  return {state: 'ready', ...mapAdorationOffer(row, {includeRequest: true})};
}

export async function acceptMemberAdorationSubstitute(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:adoration:reserve');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectAdorationAutonomy(input);
  const result = await acceptAdorationSubstitute(database, {
    requestId: input?.requestId,
    substituteRequestId: input?.substituteRequestId || input?.substitute_request_id
  }, memberActor(principal));
  return {...mapAdorationOffer(result, {includeRequest: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

const FACILITIES_FORBIDDEN = /\bconfession\b|\bspiritual[ -]?direction\b|\binternal[ -]?forum\b/i;

function facilitiesIsOwner(principal) {
  return (principal.roles || []).includes('OWNER_SUPERADMIN');
}

function facilitiesFlags() {
  return {
    emergency_dispatch: false,
    live_email: false,
    surveillance_or_control: false,
    autonomous_theology: false,
    live_payment: false,
    legal_copy: 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.'
  };
}

function rejectFacilitiesAutonomy(input) {
  if (input?.autonomous === true || input?.autonomous_theology === true) {
    fail(400, 'AI cannot author doctrine or safety decisions');
  }
  if (input?.emergencyDispatch === true || input?.emergency_dispatch === true) {
    fail(400, 'Emergency dispatch is unavailable');
  }
  if (input?.surveillanceOrControl === true || input?.surveillance_or_control === true) {
    fail(400, 'Facility meters must not enable surveillance or control');
  }
  const texts = [
    input?.descriptionText, input?.description_text, input?.siteLabel, input?.site_label,
    input?.noteText, input?.note_text, input?.meterLabel, input?.meter_label
  ];
  if (texts.some((value) => typeof value === 'string' && FACILITIES_FORBIDDEN.test(value))) {
    fail(400, 'Confession and internal-forum content is not collected');
  }
}

function mapFacilitiesReport(row, {includeDescription = false} = {}) {
  const mapped = {
    report_id: row.report_id || row.id,
    public_slug: row.public_slug,
    site_label: row.site_label,
    category_label: row.category_label,
    urgency_label: row.urgency_label,
    status: row.status,
    human_triage_required: true,
    self: true,
    ...facilitiesFlags()
  };
  if (includeDescription) {
    mapped.asset_label = row.asset_label;
    mapped.description_text = row.description_text;
    mapped.safety_notice = row.safety_notice;
  }
  return mapped;
}

function mapFacilitiesWorkOrder(row, {includeParts = false} = {}) {
  const mapped = {
    work_order_id: row.work_order_id || row.id,
    report_id: row.report_id,
    assignee_label: row.assignee_label,
    authorization_approved: true,
    status: row.status,
    ...facilitiesFlags()
  };
  if (includeParts) {
    mapped.estimate_label = row.estimate_label;
    mapped.parts_label = row.parts_label;
    mapped.inspection_evidence = row.inspection_evidence;
  }
  return mapped;
}

function mapFacilitiesTransition(row, {includeNote = false} = {}) {
  const mapped = {
    transition_id: row.transition_id || row.id,
    work_order_id: row.work_order_id,
    from_status: row.from_status,
    to_status: row.to_status,
    status: row.to_status || row.status,
    ...facilitiesFlags()
  };
  if (includeNote) mapped.note_text = row.note_text;
  return mapped;
}

function mapFacilitiesMeter(row, {includeBaseline = false} = {}) {
  const mapped = {
    meter_id: row.meter_id || row.id,
    public_slug: row.public_slug,
    meter_label: row.meter_label,
    source_label: row.source_label,
    interval_label: row.interval_label,
    surveillance_or_control: false,
    status: row.status,
    ...facilitiesFlags()
  };
  if (includeBaseline) mapped.baseline_label = row.baseline_label;
  return mapped;
}

function mapFacilitiesReading(row, {includeValue = false} = {}) {
  const mapped = {
    reading_id: row.reading_id || row.id,
    meter_id: row.meter_id,
    quality_label: row.quality_label,
    anomaly_flagged: Boolean(row.anomaly_flagged),
    human_reviewed: Boolean(row.human_reviewed),
    status: row.status,
    ...facilitiesFlags()
  };
  if (includeValue) mapped.reading_value = row.reading_value;
  return mapped;
}

async function facilitiesList(database, sql, binds = []) {
  const statement = database.prepare(sql);
  const rows = binds.length ? await statement.bind(...binds).all() : await statement.all();
  return rows.results || [];
}

export async function listMemberFacilitiesReports(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:facilities:read');
  rejectHebrewStorefront(storefrontKey);
  const sql = facilitiesIsOwner(principal)
    ? `SELECT id,public_slug,site_label,category_label,urgency_label,status FROM facilities_maintenance_reports ORDER BY created_at DESC,id ASC LIMIT 20`
    : `SELECT id,public_slug,site_label,category_label,urgency_label,status FROM facilities_maintenance_reports WHERE reporter_subject=? ORDER BY created_at DESC,id ASC LIMIT 20`;
  const items = (await facilitiesList(database, sql, facilitiesIsOwner(principal) ? [] : [principal.subject]))
    .map((row) => mapFacilitiesReport(row));
  return {state: items.length ? 'ready' : 'empty', can_coordinate: facilitiesIsOwner(principal), ...facilitiesFlags(), items};
}

export async function getMemberFacilitiesReport(database, principal, reportId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:facilities:read');
  rejectHebrewStorefront(storefrontKey);
  const row = facilitiesIsOwner(principal)
    ? await database.prepare(
      `SELECT id,public_slug,site_label,asset_label,category_label,description_text,urgency_label,safety_notice,status FROM facilities_maintenance_reports WHERE id=?`
    ).bind(idValue(reportId, 'Report')).first()
    : await database.prepare(
      `SELECT id,public_slug,site_label,asset_label,category_label,description_text,urgency_label,safety_notice,status FROM facilities_maintenance_reports WHERE id=? AND reporter_subject=?`
    ).bind(idValue(reportId, 'Report'), principal.subject).first();
  if (!row) fail(404, 'Maintenance report not found');
  return {state: 'ready', ...mapFacilitiesReport(row, {includeDescription: true})};
}

export async function submitMemberFacilitiesReport(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:facilities:report');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectFacilitiesAutonomy(input);
  const result = await submitFacilitiesMaintenanceReport(database, {
    requestId: input?.requestId,
    publicSlug: input?.publicSlug || input?.public_slug,
    siteLabel: input?.siteLabel || input?.site_label,
    assetLabel: input?.assetLabel || input?.asset_label,
    categoryLabel: input?.categoryLabel || input?.category_label,
    descriptionText: input?.descriptionText || input?.description_text,
    urgencyLabel: input?.urgencyLabel || input?.urgency_label,
    safetyNotice: input?.safetyNotice || input?.safety_notice
  }, memberActor(principal));
  return {...mapFacilitiesReport(result, {includeDescription: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberFacilitiesWorkOrders(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:facilities:read');
  rejectHebrewStorefront(storefrontKey);
  const sql = facilitiesIsOwner(principal)
    ? `SELECT id,report_id,assignee_label,status FROM facilities_work_orders ORDER BY created_at DESC,id ASC LIMIT 20`
    : `SELECT w.id,w.report_id,w.assignee_label,w.status FROM facilities_work_orders w
       JOIN facilities_maintenance_reports r ON r.id=w.report_id
       WHERE r.reporter_subject=? ORDER BY w.created_at DESC,w.id ASC LIMIT 20`;
  const items = (await facilitiesList(database, sql, facilitiesIsOwner(principal) ? [] : [principal.subject]))
    .map((row) => mapFacilitiesWorkOrder(row));
  return {state: items.length ? 'ready' : 'empty', can_coordinate: facilitiesIsOwner(principal), ...facilitiesFlags(), items};
}

export async function getMemberFacilitiesWorkOrder(database, principal, workOrderId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:facilities:read');
  rejectHebrewStorefront(storefrontKey);
  const row = facilitiesIsOwner(principal)
    ? await database.prepare(
      `SELECT id,report_id,assignee_label,estimate_label,parts_label,inspection_evidence,status FROM facilities_work_orders WHERE id=?`
    ).bind(idValue(workOrderId, 'Work order')).first()
    : await database.prepare(
      `SELECT w.id,w.report_id,w.assignee_label,w.estimate_label,w.parts_label,w.inspection_evidence,w.status
       FROM facilities_work_orders w JOIN facilities_maintenance_reports r ON r.id=w.report_id
       WHERE w.id=? AND r.reporter_subject=?`
    ).bind(idValue(workOrderId, 'Work order'), principal.subject).first();
  if (!row) fail(404, 'Work order not found');
  return {state: 'ready', ...mapFacilitiesWorkOrder(row, {includeParts: true})};
}

export async function openMemberFacilitiesWorkOrder(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:facilities:coordinate');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectFacilitiesAutonomy(input);
  const result = await openFacilitiesWorkOrder(database, {
    requestId: input?.requestId,
    reportId: input?.reportId || input?.report_id,
    assigneeLabel: input?.assigneeLabel || input?.assignee_label,
    estimateLabel: input?.estimateLabel || input?.estimate_label,
    partsLabel: input?.partsLabel || input?.parts_label,
    inspectionEvidence: input?.inspectionEvidence || input?.inspection_evidence,
    authorizationApproved: input?.authorizationApproved ?? input?.authorization_approved
  }, memberActor(principal));
  return {...mapFacilitiesWorkOrder(result, {includeParts: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberFacilitiesTransitions(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:facilities:read');
  rejectHebrewStorefront(storefrontKey);
  const sql = facilitiesIsOwner(principal)
    ? `SELECT id,work_order_id,from_status,to_status FROM facilities_work_order_transitions ORDER BY created_at DESC,id ASC LIMIT 20`
    : `SELECT t.id,t.work_order_id,t.from_status,t.to_status FROM facilities_work_order_transitions t
       JOIN facilities_work_orders w ON w.id=t.work_order_id
       JOIN facilities_maintenance_reports r ON r.id=w.report_id
       WHERE r.reporter_subject=? ORDER BY t.created_at DESC,t.id ASC LIMIT 20`;
  const items = (await facilitiesList(database, sql, facilitiesIsOwner(principal) ? [] : [principal.subject]))
    .map((row) => mapFacilitiesTransition(row));
  return {state: items.length ? 'ready' : 'empty', can_coordinate: facilitiesIsOwner(principal), ...facilitiesFlags(), items};
}

export async function getMemberFacilitiesTransition(database, principal, transitionId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:facilities:read');
  rejectHebrewStorefront(storefrontKey);
  const row = facilitiesIsOwner(principal)
    ? await database.prepare(
      `SELECT id,work_order_id,from_status,to_status,note_text FROM facilities_work_order_transitions WHERE id=?`
    ).bind(idValue(transitionId, 'Transition')).first()
    : await database.prepare(
      `SELECT t.id,t.work_order_id,t.from_status,t.to_status,t.note_text FROM facilities_work_order_transitions t
       JOIN facilities_work_orders w ON w.id=t.work_order_id
       JOIN facilities_maintenance_reports r ON r.id=w.report_id
       WHERE t.id=? AND r.reporter_subject=?`
    ).bind(idValue(transitionId, 'Transition'), principal.subject).first();
  if (!row) fail(404, 'Work order transition not found');
  return {state: 'ready', ...mapFacilitiesTransition(row, {includeNote: true})};
}

export async function transitionMemberFacilitiesWorkOrder(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:facilities:coordinate');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectFacilitiesAutonomy(input);
  const result = await transitionFacilitiesWorkOrder(database, {
    requestId: input?.requestId,
    workOrderId: input?.workOrderId || input?.work_order_id,
    toStatus: input?.toStatus || input?.to_status,
    noteText: input?.noteText || input?.note_text
  }, memberActor(principal));
  return {...mapFacilitiesTransition(result, {includeNote: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberFacilitiesMeters(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:facilities:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await facilitiesList(database,
    `SELECT id,public_slug,meter_label,source_label,interval_label,status FROM facilities_meters WHERE status='ACTIVE' ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapFacilitiesMeter(row));
  return {state: items.length ? 'ready' : 'empty', can_coordinate: facilitiesIsOwner(principal), ...facilitiesFlags(), items};
}

export async function getMemberFacilitiesMeter(database, principal, meterId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:facilities:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,public_slug,meter_label,source_label,interval_label,baseline_label,status FROM facilities_meters WHERE id=? AND status='ACTIVE'`
  ).bind(idValue(meterId, 'Meter')).first();
  if (!row) fail(404, 'Active meter not found');
  return {state: 'ready', ...mapFacilitiesMeter(row, {includeBaseline: true})};
}

export async function registerMemberFacilitiesMeter(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:facilities:coordinate');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectFacilitiesAutonomy(input);
  const result = await registerFacilitiesMeter(database, {
    requestId: input?.requestId,
    publicSlug: input?.publicSlug || input?.public_slug,
    meterLabel: input?.meterLabel || input?.meter_label,
    sourceLabel: input?.sourceLabel || input?.source_label,
    intervalLabel: input?.intervalLabel || input?.interval_label,
    baselineLabel: input?.baselineLabel || input?.baseline_label,
    surveillanceOrControl: input?.surveillanceOrControl ?? input?.surveillance_or_control
  }, memberActor(principal));
  return {...mapFacilitiesMeter(result, {includeBaseline: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberFacilitiesReadings(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:facilities:read');
  rejectHebrewStorefront(storefrontKey);
  if (!facilitiesIsOwner(principal)) {
    return {state: 'empty', can_coordinate: false, ...facilitiesFlags(), items: []};
  }
  const items = (await facilitiesList(database,
    `SELECT id,meter_id,quality_label,anomaly_flagged,human_reviewed,status FROM facilities_meter_readings ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapFacilitiesReading(row));
  return {state: items.length ? 'ready' : 'empty', can_coordinate: true, ...facilitiesFlags(), items};
}

export async function getMemberFacilitiesReading(database, principal, readingId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:facilities:read');
  rejectHebrewStorefront(storefrontKey);
  if (!facilitiesIsOwner(principal)) fail(404, 'Meter reading not found');
  const row = await database.prepare(
    `SELECT id,meter_id,reading_value,quality_label,anomaly_flagged,human_reviewed,status FROM facilities_meter_readings WHERE id=?`
  ).bind(idValue(readingId, 'Reading')).first();
  if (!row) fail(404, 'Meter reading not found');
  return {state: 'ready', ...mapFacilitiesReading(row, {includeValue: true})};
}

export async function ingestMemberFacilitiesReading(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:facilities:coordinate');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectFacilitiesAutonomy(input);
  const result = await ingestFacilitiesMeterReading(database, {
    requestId: input?.requestId,
    meterId: input?.meterId || input?.meter_id,
    readingValue: input?.readingValue || input?.reading_value,
    qualityLabel: input?.qualityLabel || input?.quality_label,
    anomalyFlagged: input?.anomalyFlagged ?? input?.anomaly_flagged,
    humanReviewed: input?.humanReviewed ?? input?.human_reviewed
  }, memberActor(principal));
  return {...mapFacilitiesReading(result, {includeValue: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

const MANUSCRIPT_FORBIDDEN = /\bconfession\b|\bspiritual[ -]?direction\b|\binternal[ -]?forum\b/i;

function manuscriptIsOwner(principal) {
  return (principal.roles || []).includes('OWNER_SUPERADMIN');
}

function manuscriptFlags() {
  return {
    source_altered: false,
    machine_suggestion_only: true,
    vault_bytes: false,
    live_email: false,
    emergency_dispatch: false,
    autonomous_theology: false,
    live_payment: false,
    legal_copy: 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.'
  };
}

function rejectManuscriptAutonomy(input) {
  if (input?.autonomous === true || input?.autonomous_theology === true) {
    fail(400, 'AI cannot author an authoritative transcription or translation');
  }
  if (input?.sourceAltered === true || input?.source_altered === true) {
    fail(400, 'Source manuscripts must not be altered');
  }
  if (input?.illegibleClaim === true || input?.illegible_claim === true) {
    fail(400, 'Translations must not claim text where the source is illegible');
  }
  const texts = [
    input?.title, input?.diplomaticText, input?.diplomatic_text, input?.normalizedText,
    input?.normalized_text, input?.translationText, input?.translation_text
  ];
  if (texts.some((value) => typeof value === 'string' && MANUSCRIPT_FORBIDDEN.test(value))) {
    fail(400, 'Confession and internal-forum content is not collected');
  }
}

function mapManuscriptWork(row, {includeProvenance = false} = {}) {
  const mapped = {
    manuscript_id: row.manuscript_id || row.id,
    public_slug: row.public_slug,
    title: row.title,
    rights_label: row.rights_label,
    status: row.status,
    ...manuscriptFlags()
  };
  if (includeProvenance) mapped.provenance_label = row.provenance_label;
  return mapped;
}

function mapManuscriptPage(row, {includeHash = false} = {}) {
  const mapped = {
    page_id: row.page_id || row.id,
    manuscript_id: row.manuscript_id,
    page_order: row.page_order,
    color_label: row.color_label,
    scale_label: row.scale_label,
    status: row.status,
    ...manuscriptFlags()
  };
  if (includeHash) mapped.image_hash = row.image_hash;
  return mapped;
}

function mapManuscriptTranscription(row, {includeText = false} = {}) {
  const mapped = {
    transcription_id: row.transcription_id || row.id,
    page_id: row.page_id,
    machine_suggestion_only: true,
    human_verified: Boolean(row.human_verified),
    status: row.status,
    ...manuscriptFlags()
  };
  if (includeText) {
    mapped.diplomatic_text = row.diplomatic_text;
    mapped.normalized_text = row.normalized_text;
    mapped.uncertainty_note = row.uncertainty_note;
  }
  return mapped;
}

function mapManuscriptTranslation(row, {includeText = false} = {}) {
  const mapped = {
    translation_id: row.translation_id || row.id,
    transcription_id: row.transcription_id,
    language_label: row.language_label,
    illegible_claim: false,
    human_reviewed: true,
    status: row.status,
    ...manuscriptFlags()
  };
  if (includeText) {
    mapped.translation_text = row.translation_text;
    mapped.uncertainty_note = row.uncertainty_note;
  }
  return mapped;
}

async function manuscriptList(database, sql, binds = []) {
  const statement = database.prepare(sql);
  const rows = binds.length ? await statement.bind(...binds).all() : await statement.all();
  return rows.results || [];
}

export async function listMemberManuscriptWorks(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:manuscript:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await manuscriptList(database,
    `SELECT id,public_slug,title,rights_label,status FROM manuscript_works WHERE status IN ('INGESTING','QC','READY') ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapManuscriptWork(row));
  return {state: items.length ? 'ready' : 'empty', can_curate: manuscriptIsOwner(principal), ...manuscriptFlags(), items};
}

export async function getMemberManuscriptWork(database, principal, manuscriptId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:manuscript:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,public_slug,title,rights_label,provenance_label,source_altered,status FROM manuscript_works WHERE id=? AND status IN ('INGESTING','QC','READY')`
  ).bind(idValue(manuscriptId, 'Manuscript')).first();
  if (!row) fail(404, 'Manuscript not found');
  return {state: 'ready', ...mapManuscriptWork(row, {includeProvenance: true})};
}

export async function ingestMemberManuscriptWork(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:manuscript:curate');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectManuscriptAutonomy(input);
  const result = await ingestManuscriptWork(database, {
    requestId: input?.requestId,
    publicSlug: input?.publicSlug || input?.public_slug,
    title: input?.title,
    rightsLabel: input?.rightsLabel || input?.rights_label,
    provenanceLabel: input?.provenanceLabel || input?.provenance_label,
    sourceAltered: input?.sourceAltered ?? input?.source_altered
  }, memberActor(principal));
  return {...mapManuscriptWork(result, {includeProvenance: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberManuscriptPages(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:manuscript:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await manuscriptList(database,
    `SELECT id,manuscript_id,page_order,color_label,scale_label,status FROM manuscript_pages WHERE status<>'QC_FAILED' ORDER BY page_order ASC,id ASC LIMIT 20`
  )).map((row) => mapManuscriptPage(row));
  return {state: items.length ? 'ready' : 'empty', can_curate: manuscriptIsOwner(principal), ...manuscriptFlags(), items};
}

export async function getMemberManuscriptPage(database, principal, pageId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:manuscript:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,manuscript_id,page_order,color_label,scale_label,image_hash,status FROM manuscript_pages WHERE id=? AND status<>'QC_FAILED'`
  ).bind(idValue(pageId, 'Page')).first();
  if (!row) fail(404, 'Manuscript page not found');
  return {state: 'ready', ...mapManuscriptPage(row, {includeHash: true})};
}

export async function captureMemberManuscriptPage(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:manuscript:curate');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectManuscriptAutonomy(input);
  const result = await captureManuscriptPage(database, {
    requestId: input?.requestId,
    manuscriptId: input?.manuscriptId || input?.manuscript_id,
    pageOrder: input?.pageOrder ?? input?.page_order,
    colorLabel: input?.colorLabel || input?.color_label,
    scaleLabel: input?.scaleLabel || input?.scale_label,
    imageHash: input?.imageHash || input?.image_hash
  }, memberActor(principal));
  return {...mapManuscriptPage(result, {includeHash: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberManuscriptTranscriptions(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:manuscript:read');
  rejectHebrewStorefront(storefrontKey);
  const sql = manuscriptIsOwner(principal)
    ? `SELECT id,page_id,human_verified,status FROM manuscript_transcriptions ORDER BY created_at DESC,id ASC LIMIT 20`
    : `SELECT id,page_id,human_verified,status FROM manuscript_transcriptions WHERE status='VERIFIED' ORDER BY created_at DESC,id ASC LIMIT 20`;
  const items = (await manuscriptList(database, sql)).map((row) => mapManuscriptTranscription(row));
  return {state: items.length ? 'ready' : 'empty', can_curate: manuscriptIsOwner(principal), ...manuscriptFlags(), items};
}

export async function getMemberManuscriptTranscription(database, principal, transcriptionId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:manuscript:read');
  rejectHebrewStorefront(storefrontKey);
  const row = manuscriptIsOwner(principal)
    ? await database.prepare(
      `SELECT id,page_id,diplomatic_text,normalized_text,uncertainty_note,human_verified,status FROM manuscript_transcriptions WHERE id=?`
    ).bind(idValue(transcriptionId, 'Transcription')).first()
    : await database.prepare(
      `SELECT id,page_id,diplomatic_text,normalized_text,uncertainty_note,human_verified,status FROM manuscript_transcriptions WHERE id=? AND status='VERIFIED'`
    ).bind(idValue(transcriptionId, 'Transcription')).first();
  if (!row) fail(404, 'Transcription not found');
  return {state: 'ready', ...mapManuscriptTranscription(row, {includeText: true})};
}

export async function recordMemberManuscriptTranscription(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:manuscript:curate');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectManuscriptAutonomy(input);
  const result = await recordManuscriptTranscription(database, {
    requestId: input?.requestId,
    pageId: input?.pageId || input?.page_id,
    diplomaticText: input?.diplomaticText || input?.diplomatic_text,
    normalizedText: input?.normalizedText || input?.normalized_text,
    uncertaintyNote: input?.uncertaintyNote || input?.uncertainty_note,
    machineSuggestionOnly: input?.machineSuggestionOnly ?? input?.machine_suggestion_only
  }, memberActor(principal));
  return {...mapManuscriptTranscription(result), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function verifyMemberManuscriptTranscription(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:manuscript:curate');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectManuscriptAutonomy(input);
  const result = await verifyManuscriptTranscription(database, {
    requestId: input?.requestId,
    transcriptionId: input?.transcriptionId || input?.transcription_id,
    humanVerified: input?.humanVerified ?? input?.human_verified
  }, memberActor(principal));
  return {...mapManuscriptTranscription(result), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberManuscriptTranslations(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:manuscript:read');
  rejectHebrewStorefront(storefrontKey);
  const items = (await manuscriptList(database,
    `SELECT id,transcription_id,language_label,human_reviewed,status FROM manuscript_translations WHERE status='REVIEWED' ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapManuscriptTranslation(row));
  return {state: items.length ? 'ready' : 'empty', can_curate: manuscriptIsOwner(principal), ...manuscriptFlags(), items};
}

export async function getMemberManuscriptTranslation(database, principal, translationId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:manuscript:read');
  rejectHebrewStorefront(storefrontKey);
  const row = await database.prepare(
    `SELECT id,transcription_id,language_label,translation_text,uncertainty_note,human_reviewed,status FROM manuscript_translations WHERE id=? AND status='REVIEWED'`
  ).bind(idValue(translationId, 'Translation')).first();
  if (!row) fail(404, 'Translation not found');
  return {state: 'ready', ...mapManuscriptTranslation(row, {includeText: true})};
}

export async function createMemberManuscriptTranslation(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:manuscript:curate');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectManuscriptAutonomy(input);
  const result = await createManuscriptTranslation(database, {
    requestId: input?.requestId,
    transcriptionId: input?.transcriptionId || input?.transcription_id,
    languageLabel: input?.languageLabel || input?.language_label,
    translationText: input?.translationText || input?.translation_text,
    uncertaintyNote: input?.uncertaintyNote || input?.uncertainty_note,
    illegibleClaim: input?.illegibleClaim ?? input?.illegible_claim,
    humanReviewed: input?.humanReviewed ?? input?.human_reviewed
  }, memberActor(principal));
  return {...mapManuscriptTranslation(result, {includeText: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

const LANGUAGE_FORBIDDEN = /\bconfession\b|\bspiritual[ -]?direction\b|\binternal[ -]?forum\b/i;

function languageIsOwner(principal) {
  return (principal.roles || []).includes('OWNER_SUPERADMIN');
}

function languageFlags() {
  return {
    source_altered: false,
    public_default: false,
    vault_bytes: false,
    live_email: false,
    emergency_dispatch: false,
    autonomous_theology: false,
    live_payment: false,
    legal_copy: 'This information is general and does not constitute legal advice. Review applicable terms and local requirements before acting.'
  };
}

function rejectLanguageAutonomy(input) {
  if (input?.autonomous === true || input?.autonomous_theology === true) {
    fail(400, 'AI cannot author an authoritative preservation, transcript, or translation');
  }
  if (input?.sourceAltered === true || input?.source_altered === true) {
    fail(400, 'Preservation masters must not alter source materials');
  }
  if (input?.publicDefault === true || input?.public_default === true) {
    fail(400, 'Preserved resources are not public by default');
  }
  const texts = [
    input?.title, input?.materialSummary, input?.material_summary, input?.transcriptOrCaptions,
    input?.transcript_or_captions, input?.noteText, input?.note_text
  ];
  if (texts.some((value) => typeof value === 'string' && LANGUAGE_FORBIDDEN.test(value))) {
    fail(400, 'Confession and internal-forum content is not collected');
  }
}

function mapLanguageResource(row, {includeProvenance = false} = {}) {
  const mapped = {
    resource_id: row.resource_id || row.id,
    public_slug: row.public_slug,
    title: row.title,
    language_code: row.language_code,
    dialect_label: row.dialect_label,
    speaker_consent: true,
    public_default: false,
    status: row.status,
    ...languageFlags()
  };
  if (includeProvenance) {
    mapped.provenance_label = row.provenance_label;
    mapped.rights_label = row.rights_label;
    mapped.classification_label = row.classification_label;
    mapped.sensitivity_label = row.sensitivity_label;
  }
  return mapped;
}

function mapLanguagePublication(row, {includeTranscript = false} = {}) {
  const mapped = {
    publication_id: row.publication_id || row.id,
    resource_id: row.resource_id,
    script_label: row.script_label,
    access_mode: row.access_mode,
    status: row.status,
    ...languageFlags()
  };
  if (includeTranscript) {
    mapped.transcript_or_captions = row.transcript_or_captions;
    mapped.coverage_honesty_note = row.coverage_honesty_note;
  }
  return mapped;
}

function mapLanguageContribution(row, {includeSummary = false} = {}) {
  const mapped = {
    contribution_id: row.contribution_id || row.id,
    public_slug: row.public_slug,
    consent_given: true,
    status: row.status,
    ...languageFlags()
  };
  if (includeSummary) {
    mapped.material_summary = row.material_summary;
    mapped.authority_label = row.authority_label;
    mapped.provenance_label = row.provenance_label;
    mapped.desired_access_label = row.desired_access_label;
  }
  return mapped;
}

function mapLanguageReview(row, {includeNote = false} = {}) {
  const mapped = {
    review_id: row.review_id || row.id,
    contribution_id: row.contribution_id,
    decision: row.decision,
    contribution_status: row.contribution_status,
    rights_reviewed: true,
    fluent_language_reviewed: true,
    community_reviewed: true,
    status: row.status,
    ...languageFlags()
  };
  if (includeNote) mapped.note_text = row.note_text;
  return mapped;
}

async function languageList(database, sql, binds = []) {
  const statement = database.prepare(sql);
  const rows = binds.length ? await statement.bind(...binds).all() : await statement.all();
  return rows.results || [];
}

export async function listMemberLanguageResources(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:language:read');
  rejectHebrewStorefront(storefrontKey);
  const sql = languageIsOwner(principal)
    ? `SELECT id,public_slug,title,language_code,dialect_label,status FROM language_resources WHERE status IN ('PRESERVED','RESTRICTED') ORDER BY created_at DESC,id ASC LIMIT 20`
    : `SELECT id,public_slug,title,language_code,dialect_label,status FROM language_resources WHERE status='PRESERVED' ORDER BY created_at DESC,id ASC LIMIT 20`;
  const items = (await languageList(database, sql)).map((row) => mapLanguageResource(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_contribute: true,
    can_curate: languageIsOwner(principal),
    ...languageFlags(),
    items
  };
}

export async function getMemberLanguageResource(database, principal, resourceId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:language:read');
  rejectHebrewStorefront(storefrontKey);
  const row = languageIsOwner(principal)
    ? await database.prepare(
      `SELECT id,public_slug,title,language_code,dialect_label,provenance_label,rights_label,classification_label,sensitivity_label,status FROM language_resources WHERE id=? AND status IN ('PRESERVED','RESTRICTED')`
    ).bind(idValue(resourceId, 'Resource')).first()
    : await database.prepare(
      `SELECT id,public_slug,title,language_code,dialect_label,provenance_label,rights_label,classification_label,sensitivity_label,status FROM language_resources WHERE id=? AND status='PRESERVED'`
    ).bind(idValue(resourceId, 'Resource')).first();
  if (!row) fail(404, 'Language resource not found');
  return {state: 'ready', ...mapLanguageResource(row, {includeProvenance: true})};
}

export async function preserveMemberLanguageResource(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:language:curate');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectLanguageAutonomy(input);
  const result = await preserveLanguageResource(database, {
    requestId: input?.requestId,
    publicSlug: input?.publicSlug || input?.public_slug,
    title: input?.title,
    languageCode: input?.languageCode || input?.language_code,
    dialectLabel: input?.dialectLabel || input?.dialect_label,
    provenanceLabel: input?.provenanceLabel || input?.provenance_label,
    rightsLabel: input?.rightsLabel || input?.rights_label,
    speakerConsent: input?.speakerConsent ?? input?.speaker_consent,
    classificationLabel: input?.classificationLabel || input?.classification_label,
    sensitivityLabel: input?.sensitivityLabel || input?.sensitivity_label,
    sourceAltered: input?.sourceAltered ?? input?.source_altered,
    publicDefault: input?.publicDefault ?? input?.public_default
  }, memberActor(principal));
  return {...mapLanguageResource(result, {includeProvenance: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberLanguagePublications(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:language:read');
  rejectHebrewStorefront(storefrontKey);
  const sql = languageIsOwner(principal)
    ? `SELECT id,resource_id,script_label,access_mode,status FROM language_resource_publications WHERE status='APPROVED' ORDER BY created_at DESC,id ASC LIMIT 20`
    : `SELECT id,resource_id,script_label,access_mode,status FROM language_resource_publications WHERE status='APPROVED' AND access_mode='PUBLIC_APPROVED' ORDER BY created_at DESC,id ASC LIMIT 20`;
  const items = (await languageList(database, sql)).map((row) => mapLanguagePublication(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_contribute: true,
    can_curate: languageIsOwner(principal),
    ...languageFlags(),
    items
  };
}

export async function getMemberLanguagePublication(database, principal, publicationId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:language:read');
  rejectHebrewStorefront(storefrontKey);
  const row = languageIsOwner(principal)
    ? await database.prepare(
      `SELECT id,resource_id,script_label,transcript_or_captions,coverage_honesty_note,access_mode,status FROM language_resource_publications WHERE id=? AND status='APPROVED'`
    ).bind(idValue(publicationId, 'Publication')).first()
    : await database.prepare(
      `SELECT id,resource_id,script_label,transcript_or_captions,coverage_honesty_note,access_mode,status FROM language_resource_publications WHERE id=? AND status='APPROVED' AND access_mode='PUBLIC_APPROVED'`
    ).bind(idValue(publicationId, 'Publication')).first();
  if (!row) fail(404, 'Language publication not found');
  return {state: 'ready', ...mapLanguagePublication(row, {includeTranscript: true})};
}

export async function publishMemberLanguageResourceAccess(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:language:curate');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectLanguageAutonomy(input);
  const result = await publishLanguageResourceAccess(database, {
    requestId: input?.requestId,
    resourceId: input?.resourceId || input?.resource_id,
    scriptLabel: input?.scriptLabel || input?.script_label,
    transcriptOrCaptions: input?.transcriptOrCaptions || input?.transcript_or_captions,
    coverageHonestyNote: input?.coverageHonestyNote || input?.coverage_honesty_note,
    accessMode: input?.accessMode || input?.access_mode
  }, memberActor(principal));
  return {...mapLanguagePublication(result, {includeTranscript: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberLanguageContributions(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:language:read');
  rejectHebrewStorefront(storefrontKey);
  const sql = languageIsOwner(principal)
    ? `SELECT id,public_slug,status FROM language_contributions ORDER BY created_at DESC,id ASC LIMIT 20`
    : `SELECT id,public_slug,status FROM language_contributions WHERE contributor_subject=? ORDER BY created_at DESC,id ASC LIMIT 20`;
  const items = (await languageList(database, sql, languageIsOwner(principal) ? [] : [principal.subject]))
    .map((row) => mapLanguageContribution(row));
  return {
    state: items.length ? 'ready' : 'empty',
    can_contribute: true,
    can_curate: languageIsOwner(principal),
    ...languageFlags(),
    items
  };
}

export async function getMemberLanguageContribution(database, principal, contributionId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:language:read');
  rejectHebrewStorefront(storefrontKey);
  const row = languageIsOwner(principal)
    ? await database.prepare(
      `SELECT id,public_slug,material_summary,authority_label,provenance_label,desired_access_label,status FROM language_contributions WHERE id=?`
    ).bind(idValue(contributionId, 'Contribution')).first()
    : await database.prepare(
      `SELECT id,public_slug,material_summary,authority_label,provenance_label,desired_access_label,status FROM language_contributions WHERE id=? AND contributor_subject=?`
    ).bind(idValue(contributionId, 'Contribution'), principal.subject).first();
  if (!row) fail(404, 'Language contribution not found');
  return {state: 'ready', ...mapLanguageContribution(row, {includeSummary: true})};
}

export async function submitMemberLanguageContribution(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:language:contribute');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectLanguageAutonomy(input);
  const result = await submitLanguageContribution(database, {
    requestId: input?.requestId,
    publicSlug: input?.publicSlug || input?.public_slug,
    materialSummary: input?.materialSummary || input?.material_summary,
    authorityLabel: input?.authorityLabel || input?.authority_label,
    provenanceLabel: input?.provenanceLabel || input?.provenance_label,
    consentGiven: input?.consentGiven ?? input?.consent_given,
    desiredAccessLabel: input?.desiredAccessLabel || input?.desired_access_label
  }, memberActor(principal));
  return {...mapLanguageContribution(result, {includeSummary: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}

export async function listMemberLanguageReviews(database, principal, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:language:read');
  rejectHebrewStorefront(storefrontKey);
  if (!languageIsOwner(principal)) {
    return {state: 'empty', can_contribute: true, can_curate: false, ...languageFlags(), items: []};
  }
  const items = (await languageList(database,
    `SELECT id,contribution_id,decision,status FROM language_contribution_reviews WHERE status='RECORDED' ORDER BY created_at DESC,id ASC LIMIT 20`
  )).map((row) => mapLanguageReview(row));
  return {state: items.length ? 'ready' : 'empty', can_contribute: true, can_curate: true, ...languageFlags(), items};
}

export async function getMemberLanguageReview(database, principal, reviewId, storefrontKey) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:language:read');
  rejectHebrewStorefront(storefrontKey);
  if (!languageIsOwner(principal)) fail(404, 'Language review not found');
  const row = await database.prepare(
    `SELECT id,contribution_id,decision,note_text,status FROM language_contribution_reviews WHERE id=? AND status='RECORDED'`
  ).bind(idValue(reviewId, 'Review')).first();
  if (!row) fail(404, 'Language review not found');
  return {state: 'ready', ...mapLanguageReview(row, {includeNote: true})};
}

export async function reviewMemberLanguageContribution(database, principal, input) {
  requireDatabase(database);
  readyPrincipal(principal, 'app:language:curate');
  rejectHebrewStorefront(input?.storefrontKey || input?.storefront_key || input?.storefront);
  rejectPhotoOrPrice(input);
  rejectLiveEmailContact(input);
  rejectLanguageAutonomy(input);
  const result = await reviewLanguageContribution(database, {
    requestId: input?.requestId,
    contributionId: input?.contributionId || input?.contribution_id,
    decision: input?.decision,
    rightsReviewed: input?.rightsReviewed ?? input?.rights_reviewed,
    fluentLanguageReviewed: input?.fluentLanguageReviewed ?? input?.fluent_language_reviewed,
    communityReviewed: input?.communityReviewed ?? input?.community_reviewed,
    noteText: input?.noteText || input?.note_text
  }, memberActor(principal));
  return {...mapLanguageReview(result, {includeNote: true}), state: 'ready', idempotent: Boolean(result.idempotent)};
}
