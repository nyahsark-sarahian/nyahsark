-- Contributor qualification schema. Local/provider-neutral only.
-- Productive work, counsel-approved templates, and real verification results
-- are not representable until a later reviewed migration replaces these guards.
PRAGMA foreign_keys = ON;

CREATE TABLE organizations (
  id TEXT PRIMARY KEY,
  legal_name_status TEXT NOT NULL CHECK (legal_name_status = 'unknown_pending_counsel'),
  display_label TEXT NOT NULL
);

CREATE TABLE feature_gates (
  gate_key TEXT PRIMARY KEY,
  enabled INTEGER NOT NULL CHECK (enabled = 0),
  status TEXT NOT NULL CHECK (status = 'blocked')
);

CREATE TABLE application_transition_rules (
  prior_state TEXT NOT NULL,
  next_state TEXT NOT NULL,
  PRIMARY KEY (prior_state, next_state)
);

CREATE TABLE admin_profiles (
  id TEXT PRIMARY KEY,
  provider_subject TEXT NOT NULL UNIQUE,
  display_alias TEXT NOT NULL UNIQUE,
  login_type TEXT NOT NULL CHECK (login_type = 'email'),
  email_blind_index TEXT,
  must_change_password INTEGER NOT NULL CHECK (must_change_password IN (0, 1)),
  mfa_confirmed INTEGER NOT NULL DEFAULT 0 CHECK (mfa_confirmed IN (0, 1)),
  recovery_confirmed INTEGER NOT NULL DEFAULT 0 CHECK (recovery_confirmed IN (0, 1)),
  security_notice_ack INTEGER NOT NULL DEFAULT 0 CHECK (security_notice_ack IN (0, 1)),
  status TEXT NOT NULL CHECK (status IN ('bootstrap_local', 'legacy_compatibility', 'disabled')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  CHECK (email_blind_index IS NULL OR email_blind_index NOT LIKE '%@%')
);

CREATE TABLE admin_role_bindings (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL REFERENCES admin_profiles(id),
  role TEXT NOT NULL,
  project_scope TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  UNIQUE (profile_id, role, project_scope)
);

CREATE TABLE admin_security_events (
  id TEXT PRIMARY KEY,
  profile_id TEXT,
  action TEXT NOT NULL,
  outcome TEXT NOT NULL,
  reason_code TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE superadmin_bootstrap_events (
  id TEXT PRIMARY KEY,
  profile_id TEXT REFERENCES admin_profiles(id),
  environment TEXT NOT NULL,
  outcome TEXT NOT NULL,
  created_at TEXT NOT NULL,
  handoff_ref TEXT,
  secret_material_recorded INTEGER NOT NULL DEFAULT 0 CHECK (secret_material_recorded = 0)
);

CREATE TABLE applicants (
  id TEXT PRIMARY KEY,
  provider_subject TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL CHECK (status = 'synthetic_local'),
  created_at TEXT NOT NULL
);

CREATE TABLE applicant_contacts (
  id TEXT PRIMARY KEY,
  applicant_id TEXT NOT NULL UNIQUE REFERENCES applicants(id),
  email_envelope TEXT NOT NULL,
  email_blind_index TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL,
  CHECK (email_envelope NOT LIKE '%@%')
);

CREATE TABLE applications (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL REFERENCES organizations(id),
  applicant_id TEXT NOT NULL REFERENCES applicants(id),
  version INTEGER NOT NULL DEFAULT 1 CHECK (version >= 1),
  state TEXT NOT NULL CHECK (state IN (
    'draft', 'email_verified', 'notices_presented', 'consents_recorded',
    'identity_pending', 'identity_verified', 'identity_manual_review', 'identity_failed',
    'documents_pending', 'references_pending', 'agreements_pending', 'ready_to_submit',
    'submitted', 'under_review', 'information_requested', 'interview_requested',
    'conditionally_approved', 'rejected', 'withdrawn', 'approved', 'team_eligible',
    'active', 'paused', 'suspended', 'completed', 'retention_hold',
    'deletion_eligible', 'deleted_or_anonymized'
  )),
  worker_classification TEXT NOT NULL DEFAULT 'pending_legal_review' CHECK (worker_classification = 'pending_legal_review'),
  project_interest TEXT NOT NULL DEFAULT 'sarahian_rosary',
  adult_confirmed INTEGER NOT NULL DEFAULT 0 CHECK (adult_confirmed IN (0, 1)),
  jurisdiction_code TEXT,
  motivation_envelope TEXT,
  assurance_label TEXT NOT NULL DEFAULT 'not_a_verification' CHECK (assurance_label IN ('not_a_verification', 'synthetic_not_a_verification')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  CHECK (motivation_envelope IS NULL OR motivation_envelope NOT LIKE '%@%'),
  CHECK (length(project_interest) BETWEEN 1 AND 80)
);

CREATE TABLE application_state_events (
  id TEXT PRIMARY KEY,
  application_id TEXT NOT NULL REFERENCES applications(id),
  prior_state TEXT NOT NULL,
  next_state TEXT NOT NULL,
  expected_version INTEGER NOT NULL,
  actor_type TEXT NOT NULL,
  actor_id TEXT NOT NULL,
  reason_code TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  correlation_id TEXT NOT NULL,
  rules_version TEXT NOT NULL,
  approval_evidence_id TEXT,
  idempotency_key TEXT NOT NULL,
  UNIQUE (application_id, idempotency_key),
  CHECK (length(note) <= 240)
);

CREATE TABLE application_consents (
  id TEXT PRIMARY KEY,
  application_id TEXT NOT NULL REFERENCES applications(id),
  consent_key TEXT NOT NULL,
  granted INTEGER NOT NULL CHECK (granted IN (0, 1)),
  notice_version TEXT NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE (application_id, consent_key, notice_version)
);

CREATE TABLE information_requests (
  id TEXT PRIMARY KEY,
  application_id TEXT NOT NULL REFERENCES applications(id),
  status TEXT NOT NULL CHECK (status IN ('open', 'answered')),
  prompt_code TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE appeals_and_corrections (
  id TEXT PRIMARY KEY,
  application_id TEXT NOT NULL REFERENCES applications(id),
  kind TEXT NOT NULL CHECK (kind IN ('appeal', 'correction', 'dispute')),
  status TEXT NOT NULL CHECK (status IN ('open', 'accepted_for_human_review', 'closed')),
  reason_code TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE identity_verifications (
  id TEXT PRIMARY KEY,
  application_id TEXT NOT NULL REFERENCES applications(id),
  provider TEXT NOT NULL CHECK (provider = 'mock_only'),
  policy_version TEXT NOT NULL,
  state TEXT NOT NULL CHECK (state IN ('manual_review_available', 'session_expired', 'provider_unavailable')),
  document_category TEXT,
  issuing_region TEXT,
  assurance_label TEXT NOT NULL CHECK (assurance_label = 'SYNTHETIC / NOT A REAL VERIFICATION'),
  consent_version TEXT NOT NULL,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  binding_nonce TEXT NOT NULL UNIQUE
);

CREATE TABLE identity_verification_events (
  id TEXT PRIMARY KEY,
  verification_id TEXT NOT NULL REFERENCES identity_verifications(id),
  event_type TEXT NOT NULL,
  outcome TEXT NOT NULL,
  reason_code TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE provider_webhook_events (
  id TEXT PRIMARY KEY,
  provider TEXT NOT NULL,
  provider_event_id TEXT NOT NULL,
  environment TEXT NOT NULL,
  binding_nonce TEXT,
  outcome TEXT NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE (provider, provider_event_id)
);

CREATE TABLE background_check_policies (
  id TEXT PRIMARY KEY,
  version_label TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status = 'not_approved'),
  purpose_code TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE background_check_disclosures (
  id TEXT PRIMARY KEY,
  policy_id TEXT NOT NULL REFERENCES background_check_policies(id),
  stand_alone INTEGER NOT NULL CHECK (stand_alone = 1),
  version_label TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status = 'not_approved'),
  created_at TEXT NOT NULL
);

CREATE TABLE background_check_authorizations (
  id TEXT PRIMARY KEY,
  application_id TEXT NOT NULL REFERENCES applications(id),
  policy_id TEXT NOT NULL REFERENCES background_check_policies(id),
  disclosure_id TEXT NOT NULL REFERENCES background_check_disclosures(id),
  status TEXT NOT NULL CHECK (status = 'refused_policy_not_approved'),
  created_at TEXT NOT NULL
);

CREATE TABLE background_check_requests (
  id TEXT PRIMARY KEY,
  application_id TEXT NOT NULL REFERENCES applications(id),
  policy_id TEXT NOT NULL REFERENCES background_check_policies(id),
  status TEXT NOT NULL CHECK (status = 'not_requested'),
  created_at TEXT NOT NULL
);

CREATE TABLE background_check_events (
  id TEXT PRIMARY KEY,
  request_id TEXT NOT NULL REFERENCES background_check_requests(id),
  outcome TEXT NOT NULL,
  reason_code TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE background_reports (
  id TEXT PRIMARY KEY,
  request_id TEXT NOT NULL REFERENCES background_check_requests(id),
  metadata_envelope TEXT,
  object_key TEXT,
  created_at TEXT NOT NULL,
  CHECK (metadata_envelope IS NULL OR metadata_envelope NOT LIKE '%@%'),
  CHECK (object_key IS NULL OR (object_key NOT LIKE '%/%' AND object_key NOT LIKE '%@%'))
);

CREATE TABLE background_disputes (
  id TEXT PRIMARY KEY,
  report_id TEXT NOT NULL REFERENCES background_reports(id),
  status TEXT NOT NULL CHECK (status IN ('open', 'reopened_for_human_review')),
  reason_code TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE adverse_action_cases (
  id TEXT PRIMARY KEY,
  application_id TEXT NOT NULL REFERENCES applications(id),
  status TEXT NOT NULL CHECK (status IN ('blocked', 'pre_adverse_pending', 'dispute_window', 'final_blocked')),
  individualized_reason_code TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE adverse_action_events (
  id TEXT PRIMARY KEY,
  case_id TEXT NOT NULL REFERENCES adverse_action_cases(id),
  event_type TEXT NOT NULL,
  actor_id TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE document_assets (
  id TEXT PRIMARY KEY,
  application_id TEXT NOT NULL REFERENCES applications(id),
  category TEXT NOT NULL CHECK (category IN (
    'resume', 'portfolio', 'credential_evidence', 'qualification_evidence',
    'reference_letter', 'correction', 'signed_artifact'
  )),
  object_key TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL CHECK (status IN ('quarantine', 'available', 'rejected')),
  retention_class TEXT NOT NULL,
  created_at TEXT NOT NULL,
  CHECK (object_key NOT LIKE '%/%'),
  CHECK (object_key NOT LIKE '%@%')
);

CREATE TABLE document_versions (
  id TEXT PRIMARY KEY,
  asset_id TEXT NOT NULL REFERENCES document_assets(id),
  version INTEGER NOT NULL,
  sha256 TEXT NOT NULL,
  byte_length INTEGER NOT NULL,
  detected_kind TEXT NOT NULL,
  scan_status TEXT NOT NULL,
  parser_version TEXT NOT NULL,
  metadata_stripped INTEGER NOT NULL CHECK (metadata_stripped IN (0, 1)),
  sanitized_filename TEXT NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE (asset_id, version),
  CHECK (sanitized_filename NOT LIKE '%..%'),
  CHECK (sanitized_filename NOT LIKE '%<%')
);

CREATE TABLE document_scan_events (
  id TEXT PRIMARY KEY,
  version_id TEXT NOT NULL REFERENCES document_versions(id),
  scanner_version TEXT NOT NULL,
  outcome TEXT NOT NULL,
  reason_code TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE priest_references (
  id TEXT PRIMARY KEY,
  application_id TEXT NOT NULL REFERENCES applications(id),
  kind TEXT NOT NULL CHECK (kind IN ('professional', 'community')),
  status TEXT NOT NULL CHECK (status = 'draft_unsent'),
  relationship_category TEXT NOT NULL,
  contact_envelope TEXT,
  official_source TEXT,
  created_at TEXT NOT NULL,
  CHECK (contact_envelope IS NULL OR contact_envelope NOT LIKE '%@%')
);

CREATE TABLE priest_reference_events (
  id TEXT PRIMARY KEY,
  reference_id TEXT NOT NULL REFERENCES priest_references(id),
  outcome TEXT NOT NULL CHECK (outcome IN (
    'pending', 'could_not_confirm', 'disputed', 'declined', 'waived_by_authorized_reviewer'
  )),
  reason_code TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE agreement_templates (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL CHECK (category != 'noncompete'),
  status TEXT NOT NULL CHECK (status IN ('draft_placeholder', 'counsel_review', 'withdrawn', 'superseded')),
  created_at TEXT NOT NULL
);

CREATE TABLE agreement_template_versions (
  id TEXT PRIMARY KEY,
  template_id TEXT NOT NULL REFERENCES agreement_templates(id),
  version_label TEXT NOT NULL,
  jurisdiction TEXT NOT NULL,
  classification TEXT NOT NULL,
  project_scope TEXT NOT NULL,
  content_hash TEXT NOT NULL,
  rendered_hash TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('draft_placeholder', 'counsel_review', 'withdrawn', 'superseded')),
  approver_evidence_id TEXT,
  created_at TEXT NOT NULL,
  UNIQUE (template_id, version_label)
);

CREATE TABLE signature_packets (
  id TEXT PRIMARY KEY,
  application_id TEXT NOT NULL REFERENCES applications(id),
  template_version_id TEXT NOT NULL REFERENCES agreement_template_versions(id),
  status TEXT NOT NULL CHECK (status IN ('presented', 'refused')),
  created_at TEXT NOT NULL
);

CREATE TABLE signature_events (
  id TEXT PRIMARY KEY,
  packet_id TEXT NOT NULL REFERENCES signature_packets(id),
  outcome TEXT NOT NULL CHECK (outcome = 'not_effective'),
  content_hash TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE credential_claims (
  id TEXT PRIMARY KEY,
  application_id TEXT NOT NULL REFERENCES applications(id),
  credential_type TEXT NOT NULL CHECK (credential_type IN ('degree', 'license', 'certificate', 'training')),
  issuer_label TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('self_claimed', 'evidence_present', 'unable_to_verify', 'expired', 'disputed')),
  minimized_result_envelope TEXT,
  created_at TEXT NOT NULL,
  CHECK (issuer_label LIKE '%(synthetic)%'),
  CHECK (minimized_result_envelope IS NULL OR minimized_result_envelope NOT LIKE '%@%')
);

CREATE TABLE credential_verification_requests (
  id TEXT PRIMARY KEY,
  claim_id TEXT NOT NULL REFERENCES credential_claims(id),
  channel TEXT NOT NULL CHECK (channel = 'human_review'),
  status TEXT NOT NULL CHECK (status IN ('pending', 'closed')),
  created_at TEXT NOT NULL
);

CREATE TABLE credential_verification_events (
  id TEXT PRIMARY KEY,
  request_id TEXT NOT NULL REFERENCES credential_verification_requests(id),
  outcome TEXT NOT NULL CHECK (outcome IN ('unable_to_verify', 'disputed', 'evidence_present')),
  reason_code TEXT NOT NULL,
  actor_id TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE credential_disputes (
  id TEXT PRIMARY KEY,
  claim_id TEXT NOT NULL REFERENCES credential_claims(id),
  status TEXT NOT NULL CHECK (status = 'open'),
  reason_code TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE skill_taxonomy_versions (
  id TEXT PRIMARY KEY,
  version_label TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status = 'draft_nonbinding'),
  created_at TEXT NOT NULL
);

CREATE TABLE skills (
  id TEXT PRIMARY KEY,
  taxonomy_id TEXT NOT NULL REFERENCES skill_taxonomy_versions(id),
  family TEXT NOT NULL,
  label TEXT NOT NULL
);

CREATE TABLE applicant_skill_claims (
  id TEXT PRIMARY KEY,
  application_id TEXT NOT NULL REFERENCES applications(id),
  skill_id TEXT NOT NULL REFERENCES skills(id),
  taxonomy_id TEXT NOT NULL REFERENCES skill_taxonomy_versions(id),
  proficiency TEXT NOT NULL CHECK (proficiency IN ('learning', 'working', 'advanced')),
  years_band TEXT NOT NULL CHECK (years_band IN ('unspecified', 'under_2', '2_to_5', 'over_5')),
  verification_state TEXT NOT NULL CHECK (verification_state IN (
    'self_claimed', 'evidence_present', 'unable_to_verify', 'expired', 'disputed'
  )),
  version INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);

CREATE TABLE skill_evidence_links (
  id TEXT PRIMARY KEY,
  claim_id TEXT NOT NULL REFERENCES applicant_skill_claims(id),
  asset_id TEXT NOT NULL REFERENCES document_assets(id),
  created_at TEXT NOT NULL
);

CREATE TABLE skill_assessments (
  id TEXT PRIMARY KEY,
  claim_id TEXT NOT NULL REFERENCES applicant_skill_claims(id),
  actor_id TEXT NOT NULL,
  outcome TEXT NOT NULL CHECK (outcome IN ('confirmed_by_human', 'edited', 'rejected', 'unverified_suggestion')),
  reason_code TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE routing_recommendations (
  id TEXT PRIMARY KEY,
  application_id TEXT NOT NULL REFERENCES applications(id),
  rubric_version TEXT NOT NULL,
  suggestion_json TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status = 'unverified_suggestion'),
  created_at TEXT NOT NULL,
  CHECK (suggestion_json NOT LIKE '%@%')
);

CREATE TABLE routing_decision_events (
  id TEXT PRIMARY KEY,
  recommendation_id TEXT NOT NULL REFERENCES routing_recommendations(id),
  actor_id TEXT NOT NULL,
  decision TEXT NOT NULL CHECK (decision IN ('human_shortlist', 'human_rejected_suggestion')),
  created_at TEXT NOT NULL
);

CREATE TABLE projects (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL REFERENCES organizations(id),
  name TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status = 'disabled_nonproduction_template'),
  summary TEXT NOT NULL
);

CREATE TABLE project_phases (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id),
  name TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status = 'pending_scope')
);

CREATE TABLE work_packages (
  id TEXT PRIMARY KEY,
  phase_id TEXT NOT NULL REFERENCES project_phases(id),
  objective TEXT NOT NULL,
  out_of_scope TEXT NOT NULL,
  confidentiality_class TEXT NOT NULL CHECK (confidentiality_class = 'pending'),
  version INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL CHECK (status = 'pending_scope')
);

CREATE TABLE tasks (
  id TEXT PRIMARY KEY,
  package_id TEXT NOT NULL REFERENCES work_packages(id),
  title TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status = 'pending_scope'),
  version INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE task_dependencies (
  id TEXT PRIMARY KEY,
  task_id TEXT NOT NULL REFERENCES tasks(id),
  depends_on_task_id TEXT NOT NULL REFERENCES tasks(id),
  CHECK (task_id != depends_on_task_id)
);

CREATE TABLE task_skill_requirements (
  id TEXT PRIMARY KEY,
  task_id TEXT NOT NULL REFERENCES tasks(id),
  skill_id TEXT NOT NULL REFERENCES skills(id),
  minimum_proficiency TEXT NOT NULL
);

CREATE TABLE teams (
  id TEXT PRIMARY KEY,
  package_id TEXT NOT NULL REFERENCES work_packages(id),
  name TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status = 'sandbox_nonproductive')
);

CREATE TABLE team_memberships (
  id TEXT PRIMARY KEY,
  team_id TEXT NOT NULL REFERENCES teams(id),
  provider_subject TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('team_contributor', 'team_lead')),
  status TEXT NOT NULL CHECK (status IN ('sandbox_nonproductive', 'revoked')),
  UNIQUE (team_id, provider_subject)
);

CREATE TABLE assignments (
  id TEXT PRIMARY KEY,
  task_id TEXT NOT NULL REFERENCES tasks(id),
  team_id TEXT NOT NULL REFERENCES teams(id),
  applicant_id TEXT REFERENCES applicants(id),
  status TEXT NOT NULL CHECK (status = 'blocked_pending_gates'),
  created_at TEXT NOT NULL
);

CREATE TABLE deliverables (
  id TEXT PRIMARY KEY,
  task_id TEXT NOT NULL REFERENCES tasks(id),
  team_id TEXT NOT NULL REFERENCES teams(id),
  title TEXT NOT NULL,
  impact TEXT NOT NULL CHECK (impact IN ('ordinary', 'high')),
  author_subject TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('draft', 'accepted_sandbox')),
  version INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE deliverable_versions (
  id TEXT PRIMARY KEY,
  deliverable_id TEXT NOT NULL REFERENCES deliverables(id),
  version INTEGER NOT NULL,
  body_text TEXT NOT NULL,
  author_subject TEXT NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE (deliverable_id, version),
  CHECK (length(body_text) <= 4000)
);

CREATE TABLE reviews (
  id TEXT PRIMARY KEY,
  deliverable_id TEXT NOT NULL REFERENCES deliverables(id),
  version INTEGER NOT NULL,
  reviewer_subject TEXT NOT NULL,
  decision TEXT NOT NULL CHECK (decision IN ('accept', 'reject', 'comment')),
  created_at TEXT NOT NULL,
  UNIQUE (deliverable_id, version, reviewer_subject, decision)
);

CREATE TABLE comments (
  id TEXT PRIMARY KEY,
  task_id TEXT NOT NULL REFERENCES tasks(id),
  team_id TEXT NOT NULL REFERENCES teams(id),
  author_subject TEXT NOT NULL,
  body_text TEXT NOT NULL,
  created_at TEXT NOT NULL,
  CHECK (length(body_text) <= 1000)
);

CREATE TABLE handoff_events (
  id TEXT PRIMARY KEY,
  task_id TEXT NOT NULL REFERENCES tasks(id),
  from_subject TEXT NOT NULL,
  to_subject TEXT NOT NULL,
  note_code TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE collaboration_events (
  id TEXT PRIMARY KEY,
  package_id TEXT NOT NULL REFERENCES work_packages(id),
  team_id TEXT NOT NULL,
  outcome TEXT NOT NULL,
  reason_code TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE notification_outbox (
  id TEXT PRIMARY KEY,
  recipient_ref TEXT NOT NULL,
  template_key TEXT NOT NULL,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('sink', 'suppressed')),
  created_at TEXT NOT NULL,
  CHECK (subject = 'Nyah''s Ark Contributor Application'),
  CHECK (body = 'Sign in to Nyah''s Ark Contributor Application to view a request.')
);

CREATE TABLE retention_policies (
  id TEXT PRIMARY KEY,
  record_class TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status = 'proposal_not_approved'),
  notes TEXT NOT NULL
);

CREATE TABLE legal_holds (
  id TEXT PRIMARY KEY,
  application_id TEXT NOT NULL REFERENCES applications(id),
  status TEXT NOT NULL CHECK (status IN ('active', 'released')),
  reason_code TEXT NOT NULL,
  review_due TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE privacy_requests (
  id TEXT PRIMARY KEY,
  application_id TEXT NOT NULL REFERENCES applications(id),
  kind TEXT NOT NULL CHECK (kind IN ('access', 'correction', 'export', 'deletion', 'appeal')),
  status TEXT NOT NULL CHECK (status IN ('open', 'completed', 'blocked_by_hold')),
  created_at TEXT NOT NULL
);

CREATE TABLE approval_evidence (
  id TEXT PRIMARY KEY,
  gate_key TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('missing', 'pending_counsel', 'test_fixture_not_approval')),
  evidence_reference TEXT,
  owner_label TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE audit_events (
  seq INTEGER NOT NULL UNIQUE,
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  actor_type TEXT NOT NULL,
  actor_id TEXT NOT NULL,
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id TEXT NOT NULL,
  outcome TEXT NOT NULL,
  reason_code TEXT NOT NULL,
  assurance TEXT NOT NULL,
  correlation_id TEXT NOT NULL,
  environment TEXT NOT NULL,
  prev_hash TEXT NOT NULL,
  event_hash TEXT NOT NULL,
  CHECK (length(reason_code) <= 80),
  CHECK (resource_id NOT LIKE '%@%')
);

CREATE TABLE idempotency_keys (
  id TEXT PRIMARY KEY,
  actor_key TEXT NOT NULL,
  route TEXT NOT NULL,
  idempotency_key TEXT NOT NULL,
  response_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE (actor_key, route, idempotency_key)
);

CREATE TABLE local_auth_sessions (
  id TEXT PRIMARY KEY,
  token_hash TEXT NOT NULL UNIQUE,
  actor_type TEXT NOT NULL CHECK (actor_type IN ('applicant', 'admin', 'team', 'reference')),
  subject TEXT NOT NULL,
  profile_id TEXT,
  applicant_id TEXT,
  team_id TEXT,
  role TEXT NOT NULL,
  assurance TEXT NOT NULL,
  auth_time TEXT NOT NULL,
  revoked INTEGER NOT NULL DEFAULT 0 CHECK (revoked IN (0, 1)),
  synthetic INTEGER NOT NULL CHECK (synthetic = 1),
  created_at TEXT NOT NULL
);

CREATE TABLE download_grants (
  id TEXT PRIMARY KEY,
  token_hash TEXT NOT NULL UNIQUE,
  asset_id TEXT NOT NULL REFERENCES document_assets(id),
  audience_id TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE reference_tokens (
  id TEXT PRIMARY KEY,
  token_hash TEXT NOT NULL UNIQUE,
  reference_id TEXT NOT NULL REFERENCES priest_references(id),
  expires_at TEXT NOT NULL,
  consumed INTEGER NOT NULL DEFAULT 0 CHECK (consumed IN (0, 1)),
  created_at TEXT NOT NULL
);

CREATE INDEX applications_applicant ON applications(applicant_id, created_at);
CREATE INDEX state_events_application ON application_state_events(application_id, created_at);
CREATE INDEX documents_application ON document_assets(application_id);
CREATE INDEX audit_actor ON audit_events(actor_id, seq);
CREATE INDEX sessions_subject ON local_auth_sessions(subject, revoked);

CREATE TRIGGER application_events_no_update BEFORE UPDATE ON application_state_events
BEGIN SELECT RAISE(ABORT, 'append_only'); END;
CREATE TRIGGER application_events_no_delete BEFORE DELETE ON application_state_events
BEGIN SELECT RAISE(ABORT, 'append_only'); END;

CREATE TRIGGER application_event_edge BEFORE INSERT ON application_state_events
WHEN NOT EXISTS (
  SELECT 1 FROM application_transition_rules
  WHERE prior_state = NEW.prior_state AND next_state = NEW.next_state
)
BEGIN SELECT RAISE(ABORT, 'illegal_transition'); END;

CREATE TRIGGER application_event_prior BEFORE INSERT ON application_state_events
WHEN (SELECT state FROM applications WHERE id = NEW.application_id) != NEW.prior_state
  OR (SELECT version FROM applications WHERE id = NEW.application_id) != NEW.expected_version
BEGIN SELECT RAISE(ABORT, 'state_conflict'); END;

CREATE TRIGGER application_event_productive BEFORE INSERT ON application_state_events
WHEN NEW.next_state IN ('approved', 'team_eligible', 'active', 'paused', 'suspended', 'completed')
BEGIN SELECT RAISE(ABORT, 'productive_work_gate'); END;

CREATE TRIGGER application_state_requires_event BEFORE UPDATE OF state ON applications
WHEN NEW.state != OLD.state AND NOT EXISTS (
  SELECT 1 FROM application_state_events
  WHERE application_id = NEW.id AND prior_state = OLD.state AND next_state = NEW.state AND expected_version = OLD.version
)
BEGIN SELECT RAISE(ABORT, 'state_is_event_sourced'); END;

CREATE TRIGGER classification_gate BEFORE UPDATE OF worker_classification ON applications
WHEN NEW.worker_classification != 'pending_legal_review'
BEGIN SELECT RAISE(ABORT, 'classification_not_approved'); END;

CREATE TRIGGER last_superadmin_delete BEFORE DELETE ON admin_role_bindings
WHEN OLD.role = 'superadmin' AND (
  SELECT COUNT(*) FROM admin_role_bindings WHERE role = 'superadmin' AND id != OLD.id
) = 0
BEGIN SELECT RAISE(ABORT, 'last_superadmin'); END;

CREATE TRIGGER last_superadmin_update BEFORE UPDATE OF role ON admin_role_bindings
WHEN OLD.role = 'superadmin' AND NEW.role != 'superadmin' AND (
  SELECT COUNT(*) FROM admin_role_bindings WHERE role = 'superadmin' AND id != OLD.id
) = 0
BEGIN SELECT RAISE(ABORT, 'last_superadmin'); END;

CREATE TRIGGER audit_no_update BEFORE UPDATE ON audit_events
BEGIN SELECT RAISE(ABORT, 'append_only'); END;
CREATE TRIGGER audit_no_delete BEFORE DELETE ON audit_events
BEGIN SELECT RAISE(ABORT, 'append_only'); END;
CREATE TRIGGER admin_security_no_update BEFORE UPDATE ON admin_security_events
BEGIN SELECT RAISE(ABORT, 'append_only'); END;
CREATE TRIGGER admin_security_no_delete BEFORE DELETE ON admin_security_events
BEGIN SELECT RAISE(ABORT, 'append_only'); END;
CREATE TRIGGER template_version_no_update BEFORE UPDATE ON agreement_template_versions
BEGIN SELECT RAISE(ABORT, 'immutable_version'); END;
CREATE TRIGGER template_version_no_delete BEFORE DELETE ON agreement_template_versions
BEGIN SELECT RAISE(ABORT, 'immutable_version'); END;
CREATE TRIGGER signature_events_no_update BEFORE UPDATE ON signature_events
BEGIN SELECT RAISE(ABORT, 'immutable_version'); END;
CREATE TRIGGER signature_events_no_delete BEFORE DELETE ON signature_events
BEGIN SELECT RAISE(ABORT, 'immutable_version'); END;
CREATE TRIGGER deliverable_versions_no_update BEFORE UPDATE ON deliverable_versions
BEGIN SELECT RAISE(ABORT, 'immutable_version'); END;
CREATE TRIGGER deliverable_versions_no_delete BEFORE DELETE ON deliverable_versions
BEGIN SELECT RAISE(ABORT, 'immutable_version'); END;

INSERT INTO organizations(id, legal_name_status, display_label)
VALUES ('org_pending', 'unknown_pending_counsel', 'Pending legal entity');

INSERT INTO feature_gates(gate_key, enabled, status) VALUES
('deployment', 0, 'blocked'),
('production_database_writes', 0, 'blocked'),
('production_account_provisioning', 0, 'blocked'),
('public_registration', 0, 'blocked'),
('real_email_or_sms', 0, 'blocked'),
('real_identity_or_biometric_checks', 0, 'blocked'),
('real_background_checks', 0, 'blocked'),
('real_applicant_pii', 0, 'blocked'),
('real_priest_contact', 0, 'blocked'),
('productive_work_assignment', 0, 'blocked'),
('ai_routing', 0, 'blocked'),
('catholic_only_eligibility', 0, 'blocked'),
('noncompete_template', 0, 'blocked'),
('checkout_or_payments', 0, 'blocked'),
('git_push', 0, 'blocked'),
('merge', 0, 'blocked');

INSERT INTO application_transition_rules(prior_state, next_state) VALUES
('draft', 'email_verified'),
('draft', 'withdrawn'),
('email_verified', 'notices_presented'),
('email_verified', 'withdrawn'),
('notices_presented', 'consents_recorded'),
('notices_presented', 'withdrawn'),
('consents_recorded', 'identity_pending'),
('consents_recorded', 'withdrawn'),
('identity_pending', 'identity_verified'),
('identity_pending', 'identity_manual_review'),
('identity_pending', 'identity_failed'),
('identity_pending', 'withdrawn'),
('identity_failed', 'identity_manual_review'),
('identity_failed', 'withdrawn'),
('identity_manual_review', 'identity_verified'),
('identity_manual_review', 'withdrawn'),
('identity_verified', 'documents_pending'),
('identity_verified', 'withdrawn'),
('documents_pending', 'references_pending'),
('documents_pending', 'withdrawn'),
('references_pending', 'agreements_pending'),
('references_pending', 'withdrawn'),
('agreements_pending', 'ready_to_submit'),
('agreements_pending', 'withdrawn'),
('ready_to_submit', 'submitted'),
('ready_to_submit', 'withdrawn'),
('submitted', 'under_review'),
('submitted', 'withdrawn'),
('under_review', 'information_requested'),
('under_review', 'interview_requested'),
('under_review', 'conditionally_approved'),
('under_review', 'rejected'),
('under_review', 'withdrawn'),
('information_requested', 'under_review'),
('information_requested', 'withdrawn'),
('interview_requested', 'under_review'),
('interview_requested', 'withdrawn'),
('conditionally_approved', 'approved'),
('conditionally_approved', 'withdrawn'),
('approved', 'team_eligible'),
('approved', 'withdrawn'),
('team_eligible', 'active'),
('team_eligible', 'withdrawn'),
('active', 'paused'),
('active', 'suspended'),
('active', 'completed'),
('active', 'withdrawn'),
('paused', 'active'),
('paused', 'withdrawn'),
('suspended', 'active'),
('suspended', 'withdrawn'),
('completed', 'retention_hold'),
('rejected', 'under_review'),
('rejected', 'withdrawn'),
('rejected', 'retention_hold'),
('withdrawn', 'retention_hold'),
('retention_hold', 'deletion_eligible'),
('deletion_eligible', 'deleted_or_anonymized');

INSERT INTO skill_taxonomy_versions(id, version_label, status, created_at)
VALUES ('taxver_20261126', '2026-11-26-nonbinding-seed', 'draft_nonbinding', '2026-11-26T00:00:00.000Z');

INSERT INTO skills(id, taxonomy_id, family, label) VALUES
('skill_theology_review', 'taxver_20261126', 'theological_review', 'Catholic theological and devotional review'),
('skill_historical_research', 'taxver_20261126', 'historical_research', 'Historical research and documentation'),
('skill_sculpture_cad', 'taxver_20261126', 'sculpture_cad', 'Sculpture, physical modeling, CAD, and 3D'),
('skill_metals_textiles', 'taxver_20261126', 'metals_textiles', 'Metals, wood, stone, and textiles'),
('skill_illustration', 'taxver_20261126', 'illustration', 'Illustration, design, photography, and images'),
('skill_software', 'taxver_20261126', 'software', 'Software, web, databases, and data engineering'),
('skill_av', 'taxver_20261126', 'audio_video', 'Audio and video production'),
('skill_writing', 'taxver_20261126', 'writing', 'Writing, editing, translation, and transcription'),
('skill_program_management', 'taxver_20261126', 'program_management', 'Project and program management'),
('skill_procurement', 'taxver_20261126', 'procurement', 'Procurement and manufacturing process'),
('skill_qa_accessibility', 'taxver_20261126', 'quality_accessibility', 'Quality assurance and accessibility'),
('skill_security_privacy', 'taxver_20261126', 'security_privacy', 'Information security, privacy, and compliance support'),
('skill_archival', 'taxver_20261126', 'archival', 'Archival and catalog work'),
('skill_project_specific', 'taxver_20261126', 'project_specific', 'Project-specific skill pending review');

INSERT INTO projects(id, organization_id, name, status, summary) VALUES (
  'proj_sarahian_rosary_template',
  'org_pending',
  'Sarahian Rosary',
  'disabled_nonproduction_template',
  'Nonproduction template. Theological, artistic, engineering, manufacturing, historical, sourcing, safety, budget, and acceptance requirements are pending the project owner. This row authorizes no work.'
);

INSERT INTO project_phases(id, project_id, name, status)
VALUES ('phase_pending', 'proj_sarahian_rosary_template', 'Pending project-owner phase', 'pending_scope');

INSERT INTO work_packages(id, phase_id, objective, out_of_scope, confidentiality_class, version, status) VALUES (
  'pkg_pending',
  'phase_pending',
  'Pending project-owner objective.',
  'All productive work is out of scope until legal gates and an approved scope exist.',
  'pending',
  1,
  'pending_scope'
);

INSERT INTO tasks(id, package_id, title, status, version)
VALUES ('task_pending', 'pkg_pending', 'Pending project-owner task', 'pending_scope', 1);

INSERT INTO agreement_templates(id, category, status, created_at)
VALUES ('tpl_placeholder', 'contributor_acknowledgment', 'draft_placeholder', '2026-11-26T00:00:00.000Z');

INSERT INTO agreement_template_versions(
  id, template_id, version_label, jurisdiction, classification, project_scope,
  content_hash, rendered_hash, status, approver_evidence_id, created_at
) VALUES (
  'tplver_placeholder',
  'tpl_placeholder',
  '0',
  'unspecified',
  'pending_legal_review',
  'none',
  'placeholder-not-legal-text',
  'placeholder-not-legal-text',
  'draft_placeholder',
  NULL,
  '2026-11-26T00:00:00.000Z'
);

INSERT INTO background_check_policies(id, version_label, status, purpose_code, created_at)
VALUES ('bg_policy_unapproved', '0', 'not_approved', 'not_authorized', '2026-11-26T00:00:00.000Z');

INSERT INTO background_check_disclosures(id, policy_id, stand_alone, version_label, status, created_at)
VALUES ('bg_disclosure_unapproved', 'bg_policy_unapproved', 1, '0', 'not_approved', '2026-11-26T00:00:00.000Z');

INSERT INTO retention_policies(id, record_class, status, notes) VALUES
('ret_application', 'application', 'proposal_not_approved', 'Counsel must set the retention period before real data is collected.'),
('ret_identity', 'identity_metadata', 'proposal_not_approved', 'No raw identity images are stored. Metadata retention is pending counsel.'),
('ret_background', 'background_metadata', 'proposal_not_approved', 'FCRA disposal timing is pending a decision to use a consumer-reporting provider.');

INSERT INTO approval_evidence(id, gate_key, status, evidence_reference, owner_label, created_at) VALUES
('gate_classification', 'worker_classification', 'pending_counsel', NULL, 'qualified_labor_counsel', '2026-11-26T00:00:00.000Z'),
('gate_religion', 'religious_eligibility', 'pending_counsel', NULL, 'qualified_counsel', '2026-11-26T00:00:00.000Z'),
('gate_identity', 'identity_proofing', 'pending_counsel', NULL, 'qualified_counsel', '2026-11-26T00:00:00.000Z'),
('gate_biometric', 'biometric_comparison', 'pending_counsel', NULL, 'privacy_and_counsel', '2026-11-26T00:00:00.000Z'),
('gate_background', 'background_checks', 'pending_counsel', NULL, 'qualified_counsel', '2026-11-26T00:00:00.000Z'),
('gate_agreements', 'agreement_text', 'pending_counsel', NULL, 'qualified_counsel', '2026-11-26T00:00:00.000Z'),
('gate_ai', 'automated_routing', 'pending_counsel', NULL, 'governance_owner', '2026-11-26T00:00:00.000Z');
