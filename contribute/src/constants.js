export const SYNTHETIC_LABEL = 'SYNTHETIC / NOT A REAL VERIFICATION';
export const NOTICE_VERSION = '2026-11-26-draft-not-counsel-approved';
export const RULES_VERSION = '2026-11-26-local';
export const DEMO_EMAIL = 'synthetic+local-demo@example.test';
export const SYNTHETIC_EMAIL = /^synthetic\+[a-z0-9._-]{1,40}@example\.test$/;
export const RECENT_AUTH_MS = 15 * 60 * 1000;
export const UPLOAD_LIMIT = 5 * 1024 * 1024;
export const JSON_BODY_LIMIT = 256 * 1024;
export const WEBHOOK_BODY_LIMIT = 64 * 1024;

export const PURPOSE_ASSURANCE = Object.freeze({
  applicant_access: 'email_session',
  bootstrap_password: 'aal1_password',
  bootstrap_mfa: 'aal1_password',
  bootstrap_recovery: 'aal2_totp',
  bootstrap_notice: 'aal2_totp',
  admin_access: 'aal2_totp',
  team_access: 'sandbox',
  reference_access: 'email_session'
});

export const SESSION_LIMITS = Object.freeze({
  applicant_access: {absoluteMs: 12 * 60 * 60 * 1000, idleMs: 30 * 60 * 1000, singleUse: false},
  bootstrap_password: {absoluteMs: 15 * 60 * 1000, idleMs: 5 * 60 * 1000, singleUse: true},
  bootstrap_mfa: {absoluteMs: 15 * 60 * 1000, idleMs: 5 * 60 * 1000, singleUse: true},
  bootstrap_recovery: {absoluteMs: 15 * 60 * 1000, idleMs: 5 * 60 * 1000, singleUse: true},
  bootstrap_notice: {absoluteMs: 15 * 60 * 1000, idleMs: 5 * 60 * 1000, singleUse: true},
  admin_access: {absoluteMs: 8 * 60 * 60 * 1000, idleMs: 15 * 60 * 1000, singleUse: false},
  team_access: {absoluteMs: 8 * 60 * 60 * 1000, idleMs: 30 * 60 * 1000, singleUse: false},
  reference_access: {absoluteMs: 30 * 60 * 1000, idleMs: 10 * 60 * 1000, singleUse: true}
});

export const SWITCHES = Object.freeze({
  EXECUTION_MODE: 'LOCAL_BUILD_AND_TEST_ONLY',
  ALLOW_DEPLOYMENT: false,
  ALLOW_PRODUCTION_DATABASE_WRITES: false,
  ALLOW_PRODUCTION_ACCOUNT_PROVISIONING: false,
  ALLOW_PUBLIC_REGISTRATION: false,
  ALLOW_REAL_EMAIL_OR_SMS: false,
  ALLOW_REAL_IDENTITY_OR_BIOMETRIC_CHECKS: false,
  ALLOW_REAL_BACKGROUND_CHECKS: false,
  ALLOW_REAL_APPLICANT_PII: false,
  ALLOW_REAL_PRIEST_CONTACT: false,
  ALLOW_PRODUCTIVE_WORK_ASSIGNMENT: false,
  ALLOW_AI_ROUTING: false,
  ALLOW_CATHOLIC_ONLY_ELIGIBILITY: false,
  ALLOW_NONCOMPETE_TEMPLATE: false,
  ALLOW_CHECKOUT_OR_PAYMENTS: false,
  ALLOW_GIT_PUSH: false,
  ALLOW_MERGE: false
});

export const PRODUCTIVE_STATES = Object.freeze([
  'approved', 'team_eligible', 'active', 'paused', 'suspended', 'completed'
]);

export const PROHIBITED_DECISION_BASIS = Object.freeze([
  'ai', 'ai_suggestion', 'facial_match', 'biometric', 'background',
  'resume_parse', 'unable_to_verify', 'faith', 'religion'
]);

export const ROLES = Object.freeze([
  'public_visitor', 'applicant', 'reference_verifier', 'approved_contributor',
  'team_contributor', 'team_lead', 'skills_reviewer', 'identity_compliance_reviewer',
  'legal_template_administrator', 'privacy_officer', 'project_manager', 'superadmin',
  'security_auditor', 'read_only_auditor', 'legacy_catalog_administrator'
]);

export const PERMISSIONS = Object.freeze({
  'applicant.self': ['applicant'],
  'admin.applications.read': ['identity_compliance_reviewer', 'privacy_officer', 'superadmin', 'security_auditor', 'read_only_auditor'],
  'admin.applications.skills_read': ['skills_reviewer', 'identity_compliance_reviewer', 'superadmin'],
  'admin.identity.review': ['identity_compliance_reviewer', 'superadmin'],
  'admin.reference.review': ['identity_compliance_reviewer', 'superadmin'],
  'admin.credential.review': ['identity_compliance_reviewer', 'superadmin'],
  'admin.background.review': ['identity_compliance_reviewer', 'superadmin'],
  'admin.decision': ['identity_compliance_reviewer', 'superadmin'],
  'admin.skills.assess': ['skills_reviewer', 'superadmin'],
  'admin.template.read': ['legal_template_administrator', 'superadmin', 'read_only_auditor'],
  'admin.privacy': ['privacy_officer', 'superadmin'],
  'admin.retention': ['privacy_officer', 'superadmin'],
  'admin.projects.read': ['project_manager', 'team_lead', 'team_contributor', 'superadmin', 'read_only_auditor'],
  'admin.projects.write': ['project_manager', 'superadmin'],
  'admin.assignments.write': ['project_manager', 'superadmin'],
  'admin.audit.read': ['security_auditor', 'read_only_auditor', 'privacy_officer', 'superadmin'],
  'work.sandbox': ['team_contributor', 'team_lead', 'project_manager'],
  'reference.respond': ['reference_verifier']
});

const READ_ONLY = new Set(['security_auditor', 'read_only_auditor', 'legacy_catalog_administrator']);

export function roleHas(role, permission) {
  return (PERMISSIONS[permission] || []).includes(role);
}

export function isReadOnly(role) {
  return READ_ONLY.has(role);
}

export const ACTORS = Object.freeze({
  'draft|email_verified': ['system'],
  'email_verified|notices_presented': ['system'],
  'notices_presented|consents_recorded': ['applicant'],
  'consents_recorded|identity_pending': ['applicant', 'system'],
  'identity_pending|identity_manual_review': ['applicant', 'system'],
  'identity_pending|identity_failed': ['system'],
  'identity_failed|identity_manual_review': ['identity_compliance_reviewer', 'superadmin'],
  'identity_manual_review|identity_verified': ['identity_compliance_reviewer', 'superadmin'],
  'identity_verified|documents_pending': ['system'],
  'documents_pending|references_pending': ['applicant', 'system'],
  'references_pending|agreements_pending': ['applicant', 'system'],
  'agreements_pending|ready_to_submit': ['applicant'],
  'ready_to_submit|submitted': ['applicant'],
  'submitted|under_review': ['identity_compliance_reviewer', 'superadmin'],
  'under_review|information_requested': ['identity_compliance_reviewer', 'superadmin'],
  'under_review|interview_requested': ['identity_compliance_reviewer', 'superadmin'],
  'under_review|conditionally_approved': ['identity_compliance_reviewer', 'superadmin'],
  'under_review|rejected': ['identity_compliance_reviewer', 'superadmin'],
  'information_requested|under_review': ['applicant'],
  'interview_requested|under_review': ['identity_compliance_reviewer', 'superadmin'],
  'rejected|under_review': ['identity_compliance_reviewer', 'superadmin'],
  'rejected|retention_hold': ['privacy_officer', 'superadmin'],
  'withdrawn|retention_hold': ['privacy_officer', 'superadmin'],
  'retention_hold|deletion_eligible': ['privacy_officer', 'superadmin'],
  'deletion_eligible|deleted_or_anonymized': ['privacy_officer', 'superadmin']
});

export function actorAllowed(prior, next, role) {
  if (next === 'withdrawn') {
    return role === 'applicant' && prior !== 'withdrawn' && prior !== 'retention_hold' &&
      prior !== 'deletion_eligible' && prior !== 'deleted_or_anonymized' && !PRODUCTIVE_STATES.includes(prior);
  }
  return (ACTORS[`${prior}|${next}`] || []).includes(role);
}

export const RUBRIC = Object.freeze({
  version: '2026-11-26-deterministic',
  weights: Object.freeze({requiredSkillMatch: 1}),
  tie: 'stable_skill_id',
  exclusions: Object.freeze([
    'name', 'face', 'voice', 'address', 'postalCode', 'school', 'graduationDate',
    'parish', 'faith', 'motivation', 'religion', 'biometric', 'background', 'identifier'
  ])
});

export const SKILL_TERMS = Object.freeze({
  skill_software: ['javascript', 'database', 'sql'],
  skill_writing: ['editing', 'translation', 'transcription'],
  skill_qa_accessibility: ['accessibility', 'wcag'],
  skill_security_privacy: ['privacy', 'encryption'],
  skill_historical_research: ['archive', 'historical'],
  skill_illustration: ['illustration', 'photography']
});

export const REFERENCE_QUESTIONS = Object.freeze([
  'Can you confirm that you are an official contact for the named organization?',
  'Can you confirm only the relationship category the applicant claimed?'
]);
