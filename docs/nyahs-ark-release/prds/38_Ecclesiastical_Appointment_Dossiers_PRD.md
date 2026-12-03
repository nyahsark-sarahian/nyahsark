# PRD 38 | Ecclesiastical Appointment Dossiers

Planning status: `NOT_STARTED` • Part II — Catholic Artificial Intelligence and Specialized Applications • Web first, native mobile second, desktop later • December 2, 2026

## 1. Product definition, scope, authority, goals and exclusions

Ecclesiastical Appointment Dossiers is a highly restricted Catholic institutional case-management application for organizing authorized documentation, identifying missing records and tracking review progress for ecclesiastical appointment processes. It is a secure dossier/checklist and human-review system—not a candidate-ranking, suitability, background-check, canonical-decision, ordination, employment or appointment engine.

Authority is the exact concept 38 source row, then the authoring/shared contracts, master prompt, current owner directives, `AGENTS.md` and this design. It is Part II and gated behind completed Part I web (including 05 → 06 → 01) and mobile phases. `/` remains neutral dual entry; secure dossier deep links bypass `/` after authentication and never depend on a storefront choice. The Catholic module has no implied Jewish appointment equivalent. Shared identity is allowed, but every dossier needs separate purpose-bound authorization; access does not become religious-profile data.

Goals are complete authorized files, transparent missing-item checks, timely review coordination, immutable decisions/access history and zero known disclosure. Exclusions: AI ranking or recommendation, automatic eligibility/suitability/fitness/character conclusions, face/voice/affect analysis, protected-characteristic inference, sacramental-confession content, covert investigation, unapproved third-party screening, appointment publication and final ecclesiastical decision-making. All status is `NOT_STARTED`.

## 2. Complete source-feature traceability

Source coordinates: Part II paragraph 244, table 0, row 29, cells 0/1/2 (zero-based).

| Source ID | Exact source text and locator | Disposition / priority | Required behavior and acceptance | Surfaces / services / data / permission | WP / test / evidence |
|---|---|---|---|---|---|
| `SRC-38-F001` | “Organize authorized documentation.” — `table 1 row 030 feature 1`; raw `p244/t0/r29/c2`, feature 0 | `SOURCE_REQUIREMENT` / P0 | A verified coordinator creates a purpose/classification-bound dossier, gathers only authorized document types, versions and provenance, and exposes each file solely to assigned reviewers. | `/catholic/appointments/dossiers/:id`; dossier/document/grant services; `appointment_dossiers`, `dossier_documents`, `dossier_grants`; coordinator/reviewer scopes. | `DOS-38-02`; `38-T001`; `NOT_STARTED` |
| `SRC-38-F002` | “Identify missing records.” — `table 1 row 030 feature 2`; raw `p244/t0/r29/c2`, feature 1 | `SOURCE_REQUIREMENT` / P0 | A human-approved requirement set computes present/missing/invalid/expired/waived/not-applicable items with evidence and never treats completeness as suitability. | `/catholic/appointments/dossiers/:id/checklist`; requirement/check service; `requirement_sets`, `dossier_requirements`, `requirement_findings`; assigned coordinator/reviewer. | `DOS-38-03`; `38-T002`; `NOT_STARTED` |
| `SRC-38-F003` | “Track review progress.” — `table 1 row 030 feature 3`; raw `p244/t0/r29/c2`, feature 2 | `SOURCE_REQUIREMENT` / P0 | Assigned stages show pending/in-review/returned/completed/blocked status, due dates and accountable human actors without revealing substantive conclusions to unauthorized viewers. | `/catholic/appointments/reviews`; workflow/notification/audit services; `review_stages`, `review_assignments`, `review_transitions`; stage-specific grants. | `DOS-38-04`; `38-T003`; `NOT_STARTED` |

Controls: `38-T004` compartment/tenant access, `38-T005` data minimization/safeguarding, `38-T006` accessibility, `38-T007` no-ranking/human decision, `38-T008` restore/retention/deep-link/rollback, `38-T009` production evidence.

## 3. Personas, organizations, tenancy, roles and consent

Verified dioceses, competent ecclesiastical offices or religious institutes are tenants. A dossier is a compartment; tenant administrators cannot read contents merely because they administer infrastructure. Purpose, process type, competent authority, record schedule, requirement-set version and named access owner are mandatory.

| Role | Allowed | Explicitly denied |
|---|---|---|
| Dossier coordinator | create assigned dossier, request/validate documents, manage checklist and stage routing | deciding appointment, broad candidate search, accessing unrelated dossiers |
| Document provider/subject | secure upload and status of specifically requested items; correction/consent where applicable | other reviewers’ notes, comparative data or another subject |
| Stage reviewer | minimum documents/checklist assigned to that review stage, comments and return/complete | other stages or final decision without separate authority |
| Competent authority/secretariat | process-level progress and expressly authorized final dossier/decision record | automatic access from title alone; high-risk access requires verified delegation and reauth |
| Records/privacy officer | classification, retention/hold, access reviews and incident response | substantive judgment outside assignment |
| Platform operator | temporary break-glass technical support with dual authorization where feasible | routine content, analytics or export |

Delegations specify dossier/stage/document classes/actions/expiry and are immediately revocable. Break-glass access requires incident/ticket, two-person approval where possible, short expiry, user notification under policy and post-review. Consent is not used where a different lawful/canonical authority is required; the system records authority/purpose transparently. The subject can correct factual data and view permitted status, but the product does not promise access contrary to approved rules. Avoid health, protected characteristics, allegations and third-party data unless specifically authorized and necessary. Never collect confession content.

## 4. Frontend architecture, routes, screens and states

Proposed base `/catholic/appointments`; no public dossier routes. Direct secure links authenticate, authorize and land on the exact permitted object without revealing existence before access checks. The module is absent from retail catalog/search and Hebrew/Jewish service navigation.

| Route | Required experience |
|---|---|
| `/catholic/appointments` | assigned dossiers/tasks only, privacy notice, no tenant-wide sensitive counters |
| `/dossiers/new`, `/dossiers/:id` | purpose/authority/classification, subject reference vault, process/version, authorized team, progress and immutable activity summary |
| `/dossiers/:id/documents` | requested classes, secure upload, provenance/version, scan status, validity, replacement and restricted preview/download |
| `/dossiers/:id/checklist` | human-approved requirement set; present/missing/invalid/expired/waived/not-applicable with reason and reviewer |
| `/dossiers/:id/reviews/:stageId` | assigned document subset, checklist, notes, return/complete/block transition and due date |
| `/reviews` | personal work queue with safe opaque references; no sensitive subject detail in notifications/list previews |
| `/admin/appointments/requirement-sets`, `/access`, `/records`, `/operations` | policy versioning, scoped grants, retention/holds, access review and system health |

States include locked, denied, incomplete, upload scanning/failed, conflict, overdue, returned, blocked, sealed and archived. Sensitive fields never appear in URLs, page titles, notifications or analytics. Forms preserve drafts safely and warn before session expiry. Accessibility targets WCAG 2.2 AA: full keyboard, visible focus, 44px controls, semantic checklist/progress, non-color state, 400% reflow, forced colors, reduced motion, screen-reader announcements and accessible document alternatives/remediation. Mixed-language documents use correct metadata; no mirrored text.

## 5. Backend services, rules and state machines

Services: `AppointmentDossierService`, `DossierDocumentService`, `RequirementPolicyService`, `CompletenessCheckService`, `ReviewWorkflowService`, `DossierGrantService`, `SecureNotificationService`, `RecordsService` and `DossierAuditService`. Authorization is subject+tenant+dossier+stage+document-class+action, evaluated on every operation. Optimistic versions prevent lost updates; document uploads and transitions use idempotency.

Dossier lifecycle: `DRAFT -> INTAKE -> INCOMPLETE -> READY_FOR_REVIEW -> UNDER_REVIEW -> REVIEW_COMPLETE -> DECISION_RECORDED -> SEALED -> ARCHIVED`, with `NEEDS_INFORMATION`, `RETURNED`, `ON_HOLD`, `WITHDRAWN` and `CANCELLED`. “Decision recorded” stores an externally competent human’s result and authority reference; the system does not make it. Review stages are configured as a human-approved DAG, each `PENDING -> ASSIGNED -> IN_REVIEW -> COMPLETED`, with `RETURNED`, `BLOCKED`, `SKIPPED_WITH_AUTHORITY` and reassignment revoking old access.

Completeness rules are deterministic, versioned and explainable; they detect class, validity period, signature/provenance and approved waiver but cannot infer authenticity or suitability. AI may extract candidate metadata/redaction suggestions in a quarantined layer only, with exact source spans and human confirmation. It cannot summarize allegations for decision, rank people, predict appointment, infer sensitive attributes or decide missingness from uncertain extraction. General model training and cross-dossier embeddings are prohibited. Jobs scan uploads, expire grants, notify generic task references, flag overdue stages, enforce retention review and verify sealed hashes.

## 6. Data model, storage, isolation and lifecycle

Additive D1 metadata plus private encrypted object storage; identity subject is shared, dossier permissions are not. Particularly sensitive subject/contact fields use a separate vault and no broad analytics join.

| Entity | Required fields / constraints |
|---|---|
| `appointment_organizations`, `appointment_process_types` | verified tenant/office, competent authority reference, purpose, classification/retention and status |
| `appointment_dossiers` | tenant/process, opaque reference, subject vault ID, owner, requirement-set version, state/version, classification, created/closed dates; no public slug |
| `dossier_subject_vault` | encrypted necessary identity/contact only, verification/source/correction history; separately restricted |
| `dossier_grants` | dossier/stage/document classes/actions, subject, delegating authority, start/expiry/revocation and reason |
| `dossier_documents`, `document_versions` | dossier/class, private object key/hash, issuer/source, issue/expiry, signature/provenance state, scan state, supersedes link; immutable versions |
| `requirement_sets`, `requirement_definitions` | process/jurisdiction, version/effective dates, document/rule, responsible authority and approval; immutable published version |
| `dossier_requirements`, `requirement_findings` | dossier/requirement version, present/missing/invalid/expired/waived/not-applicable, evidence document, human disposition/reason |
| `review_stages`, `review_assignments`, `review_transitions` | dossier/stage dependency/order, assigned reviewer/scope/due, status/version, actor/time/reason; append-only transitions |
| `appointment_decision_records` | dossier, competent authority reference, result code/private document, recorded by/time, scope/version; application does not compute result |
| `dossier_access_log`, `dossier_audit`, `dossier_outbox` | allowed/denied reads and exports, tamper-evident business/security events, idempotent minimal events |

Indexes are tenant+dossier first, then personal review queue/status/due, document class/expiry, requirement state and grant expiry. Search is exact authorized metadata, not tenant-wide full text. Private files require scan, encryption, expiring URLs, download audit and cache prevention. Retention is purpose/process/jurisdiction-specific with holds and sealed evidence; subject correction creates versioned amendment. Backup restore verifies encryption access, grants, hashes and audit. Only synthetic dossiers in engineering.

## 7. Versioned APIs, integrations, jobs and events

Proposed `/api/v1` endpoints use typed schemas, request IDs, rate limits, object authorization before existence disclosure, `If-Match`/version and stable errors (`DOSSIER_NOT_ACCESSIBLE`, `DOCUMENT_CLASS_FORBIDDEN`, `REQUIREMENT_VERSION_MISMATCH`, `STAGE_DEPENDENCY_BLOCKED`, `REAUTH_REQUIRED`).

| Method / path | Contract |
|---|---|
| `GET/POST /appointments/dossiers`, `GET/PATCH /appointments/dossiers/:id` | assigned list/create/versioned purpose metadata; no broad discovery |
| `POST /appointments/dossiers/:id/upload-intents`, `POST /appointments/documents/:id/confirm` | exact requested class, private signed upload, hash/scan/provenance and idempotency |
| `GET /appointments/dossiers/:id/checklist`, `POST /appointments/requirements/:id/disposition` | version-pinned deterministic findings and authorized human waiver/validation |
| `GET /appointments/reviews`, `POST /appointments/reviews/:id/transitions` | own assigned stage, legal state/reason/version; reassignment revokes prior grant |
| `POST /appointments/dossiers/:id/decision-records`, `POST /appointments/dossiers/:id/seal` | competent external decision reference, reauth and immutable seal; no computed outcome |
| `POST /admin/appointments/requirement-sets`, `POST /admin/appointments/grants`, `POST /admin/appointments/records/actions` | separately authorized policy/grant/retention operations with audit |

Any HR/background-check, records repository, signature or identity provider requires separate due diligence, lawful/canonical basis, minimal fields, data residency/retention and explicit enablement; none is assumed. Events are minimal and private: `appointments.document_received.v1`, `appointments.requirement_status_changed.v1`, `appointments.review_assigned.v1`, `appointments.review_completed.v1`, `appointments.dossier_sealed.v1`, `appointments.grant_revoked.v1`. Never include subject name, document content, findings or decision in shared outbox/logs. Consumers deduplicate at-least-once delivery.

## 8. Security, privacy, safeguarding, compliance and human review

Threats: subject enumeration, cross-dossier IDOR, malicious insider, privilege inheritance, forged records, malware, download/link leakage, model exfiltration, notification disclosure, unlogged break-glass, discriminatory automation and backup restoring access. Controls: compartment authorization, deny by default, MFA/reauth, short sessions, device/session revocation, two-person grant/export/break-glass where feasible, encrypted private files, expiring URLs/no-store headers, scan/type/size controls, redacted telemetry, anomaly alerts, quarterly access review, immutable audit and incident runbooks.

Data protection and canonical/appointment processes require institution- and jurisdiction-specific qualified review. Minimize data and enforce purpose limitation; no marketing, storefront, commerce, Offertory, donor or general analytics use. The system never infers religion, health, orientation, ethnicity, age, capacity, character or fitness, and never compares candidates. Human reviewers remain accountable; requirement waivers, access, stage completion, decision record and seal all name an actor/authority. Subjects have a correction/complaint channel appropriate to policy. No confessional or sacramental forum content is permitted.

## 9. Repository implementation map and compatibility decisions

Verified stack is Cloudflare Workers/D1/Supabase/JavaScript/npm. Current relevant paths: `public-worker/dual-entry-contract.mjs`, `admin/src/{entrypoint,auth,http,schema,media}.js`, `admin/ui/`, `admin/migrations/`, test directories. No dossier implementation is verified.

Proposed placement: `public/appointments/` (authenticated shell only), `public-worker/appointments/`, `admin/src/appointments/`, `admin/ui/appointments/`, `admin/migrations/00xx_appointments_*.sql`, and scoped tests. Reuse auth/private media/audit only after access review; never put dossier files in commerce media or search. Proposed `APPOINTMENT_FILES_BUCKET`/notification bindings need naming/secret review.

Commands when authorized: `npm test`, `npm run test:storefront`, `npm run test:admin`, `npm --prefix admin run check`, `npm run deploy:dry`. Open decisions: competent tenants/processes, subject access/correction, requirement authorities, stage model, external systems, retention/holds, break-glass, notification channels and model exclusion. No command or implementation result is claimed.

## 10. Test strategy and acceptance evidence

Unit: grants, stage DAG, requirement versions/findings, hashes, transitions, redaction and AI prohibition. Integration: D1 atomicity, private files, reauth, notification minimization, event dedup, restore and revocation. E2E: `38-T001`–`38-T009` for coordinator/provider/reviewer/authority/records/support/revoked/unrelated users.

Negative cases include guessed ID/timing enumeration, wrong stage/document class, self-grant/self-approval, expired delegation, stale requirement set, duplicate/partial upload, malware, forged provenance, concurrent transition, restored revoked grant, cached preview after logout, notification with subject data, attempted candidate ranking, prompt injection and bulk export. Accessibility tests cover secure upload, checklist, progress and review under keyboard, screen readers, 400% zoom, reflow, forced colors and reduced motion. Security/privacy review includes IDOR, XSS/CSRF, rate limits, session/device, log redaction and break-glass audit. Evidence records actual commands/commit/environment/time; no synthetic pass proves production readiness.

## 11. Deployment, observability, migration, rollback and operations

Local/staging uses fictional persons and isolated bindings. CI blocks on auth, privacy, accessibility, migration/restore, malware-path and dry-deploy failures. Rollout: additive schema, synthetic policy sets, coordinator/document flow, checklist, stage reviews, sealed records, security review, controlled competent-office pilot, separately authorized production. No real dossier enters staging.

Observe service health, queue age, overdue stages, upload scans, denied access, grant/break-glass/export actions and sealed-hash checks without content or names. Abort for any cross-dossier disclosure, missing audit, unsafe notification, unauthorized model call, failed restore/revocation or root/deep-link regression. Rollback disables writes/integrations, preserves every record/audit and returns to last-known-good; `/` and both storefronts remain intact.

## 12. Native mobile, desktop, offline and future integrations

Responsive secure web is first. Native mobile after Part I mobile may support generic task notifications, secure upload and assigned read/review on managed devices; offline is disabled by default. Any encrypted device-bound draft requires policy, expiry, remote revocation and no third-party keyboard/backup leakage. Desktop may later support managed scanning and review after desktop governance.

No. 36 may contribute a sealed authorized document reference and No. 40 a research citation packet only through explicit dossier grants; neither gains dossier access. No integrations receive outcome/candidate data by default. Mobile/desktop/integrations remain `NOT_STARTED`.

## 13. Dependency-ordered work packages

| Package | Objective | Proof / rollback |
|---|---|---|
| `DOS-38-01` | After release gates, verify repo, competent process/authority, data map, retention, threat model and synthetic fixtures. | Decisions/path map/baseline regressions; no real records or code release. |
| `DOS-38-02` | Additive dossier/subject vault/grant/document/version schema and accessible secure upload/record UI. | `38-T001`, isolation/upload/revocation/a11y; feature-off rollback retains data. |
| `DOS-38-03` | Versioned requirement sets, deterministic completeness findings and human waiver/validation. | `38-T002`, stale/invalid/expired/uncertain tests; no suitability inference. |
| `DOS-38-04` | Review-stage DAG, scoped assignments, generic notifications, decision record and seal. | `38-T003`, dependency/concurrency/reauth/audit tests; stop transitions, preserve history. |
| `DOS-38-05` | Privacy/security/a11y hardening, access reviews, backup/restore and restricted staging pilot. | `38-T004`–`38-T008`; restore/revocation/break-glass evidence; isolate pilot. |
| `DOS-38-06` | Separately authorized competent-office production verification. | `38-T009`, commit/deployment/approvals/live smoke; data-preserving rollback. |

Each package maps real files first, pairs UI/API/schema/tests and forbids production data, external checks, decisions or deployment absent explicit authority.

## 14. Release decision, assumptions, blockers and next action

**Decision: `NOT_STARTED`.** No dossier capability, test, migration, provider, pilot or deployment is claimed. Assumptions needing confirmation: competent institutions/processes, authority/grant model, required documents/stages, subject rights, retention, external providers and trained operators. Blockers include all earlier releases, no verified implementation, policy/canonical/legal/privacy/security/accessibility approvals, no restore evidence and no production authorization.

Next action at concept 38’s authorized turn is `DOS-38-01` read-only verification. Owner summary: the application may organize and track authorized appointment documentation, but people—not software—decide completeness exceptions, suitability and appointments.
