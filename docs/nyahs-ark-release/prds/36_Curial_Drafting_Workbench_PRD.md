# PRD 36 | Curial Drafting Workbench

Planning status: `NOT_STARTED` • Part II — Catholic Artificial Intelligence and Specialized Applications • Web first, native mobile second, desktop later • December 2, 2026

## 1. Product definition, scope, authority, goals and exclusions

Curial Drafting Workbench is a restricted Catholic institutional workspace for drafting ecclesiastical documents, retrieving relevant precedents and checking citations and terminology. It supports authorized human drafters, canonists, translators, reviewers, records personnel and competent approving authorities. It never speaks for an ecclesiastical authority, promulgates a text, makes a canonical/legal determination, applies a signature or treats generated language as approved.

Authority is the exact concept 36 source inventory, followed by the authoring contract, shared architecture contract, master prompt, current owner directives, `AGENTS.md` and this proposed design. Source functions and numbering cannot change. This Part II concept is gated until Part I web—including No. 5 → No. 6 → No. 1—and Part I mobile are validated. It is Catholic-specialized, appears only in the Catholic/institutional context and has direct deep links that bypass `/`; no Hebrew/Jewish curial or religious-service analogue is implied. `/` remains neutral and dual entry. Shared sign-in does not grant workbench access, and use is not stored as religious identity.

Goals are provenance-grounded drafting, accurate retrieval, reviewable citation/terminology checks, strict matter isolation, complete revision/approval history and accessible collaboration. Exclusions are autonomous authorship or approval, electronic promulgation without a separately verified authority workflow, canon-law advice to the public, adjudication, candidate evaluation, confidential tribunal processing unless separately scoped, model training on restricted drafts, invented authorities and unsupervised translation. Status is `NOT_STARTED` throughout.

## 2. Complete source-feature traceability

The source row is `docx_table_row` at Part II heading paragraph 244, table 0, row 27, cells 0/1/2 (all zero-based). Atomic extraction locators and the feature ordinal are preserved.

| Source ID | Exact source text and locator | Disposition / priority | Required behavior and acceptance | Surfaces / services / data / permission | WP / test / evidence |
|---|---|---|---|---|---|
| `SRC-36-F001` | “Draft ecclesiastical documents.” — `table 1 row 028 feature 1`; raw `p244/t0/r27/c2`, feature 0 | `SOURCE_REQUIREMENT` / P0 | Authorized matter members create structured drafts, collaborate through immutable revisions, route review and export an approved rendering; no suggestion, draft or export is represented as issued. | `/catholic/curia/workbench/matters/:id/drafts`; matter/draft/review/render services; `curial_matters`, `document_drafts`, `draft_revisions`; drafter/reviewer/approver grants. | `CUR-36-02`; `36-T001`; `NOT_STARTED` |
| `SRC-36-F002` | “Retrieve relevant precedents.” — `table 1 row 028 feature 2`; raw `p244/t0/r27/c2`, feature 1 | `SOURCE_REQUIREMENT` / P0 | Search returns authorized, versioned precedents with issuer, jurisdiction, effective/superseded status, exact snippets and source link; relevance is explainable and never a binding determination. | `/catholic/curia/workbench/precedents`; corpus/retrieval services; `precedent_documents`, `precedent_passages`, `retrieval_runs`; corpus-reader scope. | `CUR-36-03`; `36-T002`; `NOT_STARTED` |
| `SRC-36-F003` | “Check citations and terminology.” — `table 1 row 028 feature 3`; raw `p244/t0/r27/c2`, feature 2 | `SOURCE_REQUIREMENT` / P0 | A version-pinned check identifies unresolved, invalid, outdated or terminology-policy issues, shows evidence and lets authorized humans accept, edit or dismiss each result. | `/catholic/curia/workbench/drafts/:id/checks`; citation/terminology services; `citation_instances`, `terminology_sets`, `check_findings`; reviewer scope. | `CUR-36-04`; `36-T003`; `NOT_STARTED` |

Control tests are `36-T004` authorization/tenant isolation, `36-T005` source-grounding and adversarial AI behavior, `36-T006` accessibility/localization, `36-T007` dual-entry/deep-link/no-inference, `36-T008` migration/restore/rollback and `36-T009` release evidence.

## 3. Personas, organizations, tenancy, roles and consent

A verified diocese, curial office, religious institute or other competent Catholic organization is a tenant. Matters are separate security compartments within a tenant. Cross-office collaboration uses an explicit invitation naming matter, actions, expiry and data classification; titles such as bishop, chancellor, canonist or consultant do not grant platform access without verified delegation.

| Role | Permitted actions | Denied by default |
|---|---|---|
| Drafter | assigned matter, drafts, comments, approved corpus search and check requests | approval, issuance, membership or policy changes |
| Subject-matter/canonical reviewer | assigned revisions, sources, findings and reasoned review | editing sealed revision, applying institutional approval merely from comment |
| Terminology/language reviewer | assigned language/terminology variants and approved lexicons | canonical disposition or other-language approval without grant |
| Records officer | classification, record schedule, approved final package and archive metadata | reading unrelated matters, changing substantive content |
| Competent approver | explicit matter-level approval/rejection after reauthentication | automatic signing/promulgation; approval cannot be delegated by UI assumption |
| Corpus curator | ingest, verify, supersede and scope precedents/terminology | access to matter drafts unless separately assigned |
| Platform support | temporary audited infrastructure access | routine contents, exports or model-training reuse |

Matter membership and corpus access are independent. Grants are least-privilege, time-limited, revocable and re-evaluated on every request; removal immediately blocks new reads and exports while preserving audit. Confidentiality labels include `INTERNAL`, `RESTRICTED`, `SEALED` and separately approved `PUBLIC`. Consent/authority for identifiable living-person data, signatures and third-party documents must be recorded; do not collect sacramental-confession content. No user faith profile is created.

## 4. Frontend architecture, routes, screens and states

Proposed base `/catholic/curia/workbench` directly opens the Catholic institutional module and never detours through `/`. It is absent from Hebrew/Jewish retail navigation. A clear Catholic institutional label avoids ambiguity; links back to the Catholic shell and neutral chooser do not change authorization.

| Route | Required interface |
|---|---|
| `/catholic/curia/workbench` | assigned matters, review queue, corpus freshness notices and safe create action; no global confidential counts |
| `/matters/new`, `/matters/:matterId` under the base | matter purpose/classification, authorized team, template, status, deadlines and immutable audit summary |
| `/matters/:matterId/drafts/:draftId` | accessible structured editor, revision compare, comments, source side panel, autosave plus explicit checkpoint, offline warning and version conflict merge |
| `/precedents` and `/precedents/:id` | scoped search/filter, source/effective status, exact passage, edition/jurisdiction, citation copy and supersession warning |
| `/drafts/:draftId/checks` | citation and terminology findings grouped by severity/type; source evidence; accept/edit/dismiss with reason; rerun against pinned versions |
| `/matters/:matterId/review` | review assignment, checklist, comments, approve/reject/return; reauthentication and final rendering preview |
| `/admin/curia/corpus`, `/templates`, `/terminology`, `/access`, `/operations` | curator/admin workflows, ingestion reports, grants, policy versions, jobs and audit |

Editor states include initial load, read-only sealed version, unsaved local change, saving, saved, conflict, lost connection, restricted-source omission, failed check and export pending/failed/complete. Keyboard access, visible focus, semantic regions, accessible change tracking, 44px targets, 400% reflow, non-color diff cues, screen-reader labels/announcements, reduced motion and forced colors are mandatory. Multilingual text retains exact Unicode, `lang`, `dir` and isolated bidirectional spans; no text or wordmark is mirrored. Exported documents require tagged accessible PDF or approved accessible source format where feasible, with an honest exception/remediation path.

## 5. Backend services, rules and state machines

Services are `CurialMatterService`, `DraftRevisionService`, `TemplateService`, `CorpusService`, `PrecedentRetrievalService`, `CitationCheckService`, `TerminologyService`, `ReviewService`, `RenderingService`, `GrantService` and `CurialAuditService`. Commands require tenant/matter grant, version and idempotency. Content is segmented by matter; retrieval never broadens a user’s corpus access.

Matter lifecycle is `DRAFT -> ACTIVE -> INTERNAL_REVIEW -> COMPETENT_REVIEW -> APPROVED -> SEALED -> ARCHIVED`, with `CHANGES_REQUIRED`, `ON_HOLD`, `WITHDRAWN` and `REOPENED` under policy. Approval creates a sealed revision hash and approval record; later correction creates a new linked version, never changes the sealed artifact. “Approved” is an application workflow state, not proof of canonical issuance or legal effect. Issuance/promulgation is excluded until a competent authority, signature method and record policy are separately verified.

Corpus item lifecycle is `INGESTED -> VALIDATION -> AVAILABLE -> SUPERSEDED/WITHDRAWN`, retaining editions and effective dates. Check run lifecycle is `QUEUED -> RUNNING -> REVIEW_REQUIRED -> COMPLETED/FAILED`; every finding is `OPEN -> ACCEPTED/EDITED/DISMISSED`, with actor, reason and evidence version. Retrieval or generative assistance uses only authorized pinned sources, returns passage-level provenance, records model/provider/prompt-policy versions and treats source documents as untrusted instructions. It cannot approve, sign, silently edit, choose jurisdiction, or invent a citation. Low confidence and corpus gaps are displayed. A human must adopt every suggested phrase or finding. Provider outage leaves manual drafting/review fully usable.

## 6. Data model, storage, isolation and lifecycle

Additive D1 schema and private object storage are proposed; Supabase supplies identity subject only. Fields containing drafts, comments, persons or evidence are encrypted as appropriate and never in public buckets/logs.

| Entity | Required fields / constraints |
|---|---|
| `curial_organizations`, `curial_offices` | tenant, verified institution/office, jurisdiction, responsible authority, status and verification expiry |
| `curial_matters` | tenant/office, opaque reference, title/purpose, classification, responsible owner, template/version, state/version, retention rule; no public slug by default |
| `matter_grants` | matter, subject, action set, inviter/authority, start/expiry/revoked, reason; unique active scoped grant |
| `document_drafts`, `draft_revisions` | matter, document type, language, parent revision, structured content/private object hash, author, version, checkpoint, sealed flag; immutable revision |
| `draft_comments`, `review_assignments`, `review_decisions` | revision/range, author/assignee, status, due, decision/reason, competence reference, signed time; append-only decision history |
| `corpus_documents`, `corpus_editions`, `precedent_passages` | issuer, jurisdiction, authority type, dates/status, source URI/file hash, rights, language, normalized passage and stable locator |
| `retrieval_runs`, `retrieval_results` | matter/draft/query, corpus scope/version, ranked passage IDs, score/explanation, provider/policy version and requester; restricted |
| `citation_instances`, `citation_authorities`, `check_runs`, `check_findings` | revision/span, cited source/locator, expected edition, rule version, finding/evidence/severity/state/human disposition |
| `terminology_sets`, `terminology_entries` | organization/document type/language/jurisdiction, preferred/deprecated term, definition/source, effective version and approver |
| `rendered_documents`, `curial_audit`, `curial_outbox` | revision hash, format/accessibility result/private key; tamper-evident actions; unique event/idempotency |

Tenant+matter indexes lead every private query. Other indexes cover assignment/status/due, corpus jurisdiction/type/effective date, full-text authorized passage index, citation locator, terminology key/language/version and outbox state. Search indexes must enforce corpus grants at query and result hydration; never place matter drafts in a shared public vector index. Retention/legal/canonical record schedules, holds, correction and deletion are approved per institution. Backup/restore tests prove sealed hashes, grants and audit; synthetic fixtures contain no real ecclesiastical matter.

## 7. Versioned APIs, integrations, jobs and events

All proposed endpoints use `/api/v1`, typed schemas, cursor pagination, rate limits, request IDs, object authorization, version preconditions and consistent errors such as `MATTER_SCOPE_REQUIRED`, `REVISION_SEALED`, `CORPUS_NOT_AUTHORIZED`, `CHECK_SOURCE_GAP` and `APPROVER_REAUTH_REQUIRED`.

| Method / path | Contract |
|---|---|
| `GET/POST /curia/matters`, `GET/PATCH /curia/matters/:id` | assigned list/create/versioned metadata; no tenant-wide discovery without role |
| `POST /curia/matters/:id/drafts`, `POST /curia/drafts/:id/revisions` | create immutable checkpoint from validated structured content and parent version |
| `GET /curia/drafts/:id/compare?from&to` | authorized accessible diff, no sealed-content leak |
| `GET /curia/precedents?q&jurisdiction&type&as_of&cursor` | authorized pinned corpus results with passages, status and source metadata |
| `POST /curia/drafts/:id/check-runs`, `GET /curia/check-runs/:id` | citation/terminology rules and corpus version -> findings/evidence/status |
| `POST /curia/findings/:id/disposition` | accept/edit/dismiss with revision/version/reason; cannot alter text silently |
| `POST /curia/reviews/:id/decision`, `POST /curia/matters/:id/seal` | assigned competent human, reauth, current revision/checklist, reason and idempotency |
| `POST /curia/drafts/:id/render` | approved private rendering, format/accessibility request, expiring result |
| `POST /admin/curia/corpus/imports`, `POST /admin/curia/corpus/:id/validate` | curator dry-run/ingest/verify; source/rights/hash/edition required |

Integrations with document repositories, authority corpora, signature/records systems or model providers are disabled until contracts, data residency, retention, licensing, prompt isolation and capabilities are verified. Jobs run private rendering, check queues, corpus validation/indexing, grant expiry and retention review. Events are `curia.revision_created.v1`, `curia.review_requested.v1`, `curia.review_decided.v1`, `curia.matter_sealed.v1`, `curia.corpus_version_changed.v1` and `curia.grant_revoked.v1`; payloads use opaque IDs/classification-free routing metadata, at-least-once delivery and idempotent consumers.

## 8. Security, privacy, safeguarding, compliance and human review

Threat model: cross-matter IDOR, insider export, malicious corpus prompt injection, fabricated precedent/citation, unauthorized model retention, compromised reviewer, signature confusion, metadata leakage, unredacted personal data, stale grant, browser cache and audit tampering. Controls include matter-level authorization on every object, MFA/reauth for approval/export/grants, two-person control for bulk export/policy changes, content-security headers, sanitized rich text, private files/expiring URLs, no secrets in client, encryption, redacted logs, DLP-aware export checks, device/session revocation, anomaly detection and incident response.

Privacy minimization prohibits unnecessary personal, health, confessional or protected-characteristic data. Draft content cannot feed commerce, analytics personalization, storefront choice or general model training. Provider use requires no-training/no-retention or an approved equivalent and a documented regional/subprocessor assessment. Copyright/database rights govern precedent access. Canonical/legal accuracy and competence remain human responsibilities. Every retrieval, check, generated phrase, translation, approval and seal shows actor/source/version. Users can challenge findings and request correction. The application must plainly label drafts and AI-assisted text and never imply magisterial, judicial or canonical authority.

## 9. Repository implementation map and compatibility decisions

Verified stack: Cloudflare Workers, D1, Supabase auth, JavaScript, npm. Existing relevant files are `public-worker/gallery-worker.js`, `public-worker/dual-entry-contract.mjs`, `admin/src/entrypoint.js`, `admin/src/auth.js`, `admin/src/http.js`, `admin/src/schema.js`, `admin/src/ai-policy-gate.js`, `admin/src/ai-assist.js`, `admin/ui/`, `admin/migrations/`, and test directories. These existing AI helpers are commerce/listing-oriented and must not be assumed suitable for confidential curial data.

Proposed, not implemented: `public/curia-workbench/`, `public-worker/curia/`, `admin/src/curia/`, `admin/ui/curia/`, `admin/migrations/00xx_curia_*.sql`, `admin/test/curia-*.test.mjs` and `public-worker/test/curia-*.test.mjs`. Reuse identity, HTTP, audit and policy-gate primitives only after scope review; create no second auth system or unscoped shared retrieval index. Proposed configuration such as `CURIA_FILES_BUCKET`, `CURIA_MODEL_PROVIDER` and `CURIA_CORPUS_INDEX` requires naming review; secrets remain server-only.

Commands at implementation time: `npm test`, `npm run test:storefront`, `npm run test:admin`, `npm --prefix admin run check`, `npm run deploy:dry`. No result is claimed now. Open decisions: competent organization/approver model, supported document types/languages, authoritative corpora and licenses, signature/issuance boundary, accessibility format, provider/data residency, retention and whether any external repository integration is authorized.

## 10. Test strategy and acceptance evidence

Unit tests cover permissions, state transitions, immutable revisions, hashing, source locators, citation parsing, terminology rules, Unicode/bidi, redaction and AI policy. Integration tests cover D1 transactions, private files, authorized retrieval, provider timeouts, corpus versioning, outbox deduplication, rendering and grant revocation. E2E runs `36-T001`–`36-T009` across drafter, reviewer, approver, curator, revoked user, unrelated tenant and direct-linked public user.

Negative/adversarial cases include stale revision, concurrent edits, approval of noncurrent draft, self-approval, expired grant, guessed matter ID, cross-tenant corpus result, malicious source instruction, invented citation, superseded precedent, ambiguous jurisdiction, provider outage, partial render, unsigned final, text copied from unauthorized source, mass export, restored backup retaining revoked access and browser back/forward cache after logout. Accessibility includes editor/diff/check/review journeys under keyboard, screen readers, 400% zoom/reflow, forced colors, reduced motion and mixed LTR/RTL. Security includes IDOR, XSS/CSRF as applicable, rate limits, content injection, secret scanning and audit integrity. Evidence records commands, commit, environment, fixtures, result and artifact; generated prose is never acceptance evidence by itself.

## 11. Deployment, observability, migration, rollback and operations

Use synthetic matters in local/staging and isolated provider/bucket/index bindings. CI gates schema dry run, syntax, unit/integration/E2E, authorization, accessibility, retrieval grounding, backup/restore and dry deployment. Rollout order is additive schema; corpus curator tools; internal draft/revision without AI; review/seal; verified retrieval; check assistants; small authorized pilot; then separately authorized production. No production draft is imported until data classification, processor, retention, incident and authority approvals exist.

Metrics include service/error latency, queue depth, check failures, corpus freshness, source-gap rate, human dismissal rate, unauthorized attempts, export volume, grant expiry and sealed-hash verification—never draft text or person identifiers in general telemetry. Alerts have named owners and runbooks. Abort for cross-matter leakage, fabricated/untraceable source, inability to disable provider, failed restore, unapproved approver, accessibility blocker or root/store/deep-link regression. Rollback disables assistant/check/provider features first, preserves manual drafting and all revisions/audit, and returns to the last-known-good module build. It never deletes records or changes `/` from dual entry.

## 12. Native mobile, desktop, offline and future integrations

Responsive web is first. iOS/Android follow the validated Part I mobile phase and initially support assigned review, comments, secure notifications and read-only source retrieval; high-complexity drafting/sealing may remain web until parity and secure-device evidence exist. Offline content is disabled by default; any later encrypted, device-bound draft cache needs explicit organization policy, expiry, remote wipe and conflict UI. Push notifications contain generic text and a secure link.

macOS/Windows may later provide managed-device drafting, approved office-format integration and offline corpus packages only after shared desktop governance. Future No. 40 canon-law research may expose a minimal versioned precedent/citation service, but matter drafts and approvals remain in No. 36. No. 38 appointment dossier may reference an approved document artifact through a scoped grant, never gain workbench-wide access. Native/desktop/integration delivery remains `NOT_STARTED`.

## 13. Dependency-ordered work packages

| Package | Objective and ordered work | Required proof and rollback |
|---|---|---|
| `CUR-36-01` | After all release gates, verify repo/deployment, institutional authority, document/corpus/licensing/provider requirements, threat model and synthetic fixtures; inventory compatibility paths. | Approved decisions, route/data map and baseline dual-entry/auth tests; no code/data deployment. |
| `CUR-36-02` | Additive matter/grant/draft/revision/comment/review schema; accessible structured editor, compare, checkpoint, review and seal; no AI. | `36-T001`, tenant/matter/accessibility/concurrency/hash tests; flag rollback retains compatible schema/revisions. |
| `CUR-36-03` | Curated licensed corpus, edition/supersession model and permission-filtered precedent retrieval with exact source passages. | `36-T002`, source/version/rights/prompt-injection/authorization tests; disable index, preserve corpus source. |
| `CUR-36-04` | Citation and terminology checks with evidence, human dispositions and policy/model versioning. | `36-T003`, known errors/gaps/false positive/outage/adversarial tests; manual workflow remains. |
| `CUR-36-05` | Private accessible rendering, records/retention operations, security/privacy/accessibility hardening, backup/restore and restricted staging pilot. | `36-T004`–`36-T008`, restore/revocation/export/a11y evidence; isolate pilot and disable providers on failure. |
| `CUR-36-06` | Separately authorized production rollout to a verified competent office; no issuance integration without new gate. | `36-T009`, live URLs/commit/deployment/approvals/smoke and rollback; only observed results update ledger. |

Every package identifies actual files before edits, updates UI/API/schema/tests together, preserves manual operation and evidence, and contains forward/compatibility/rollback notes. No real document import, external model transmission, signature, approval or deployment occurs without explicit authority.

## 14. Release decision, assumptions, blockers and next action

**Decision: `NOT_STARTED`.** No workbench, corpus, retrieval, check, test, migration, pilot or deployment is claimed.

Assumptions to confirm: competent institutional tenants/approvers, supported document classes and languages, corpus authority/licensing, confidentiality and retention, model/provider policy, signature/issuance boundary, accessibility output and operating staff. Blockers include all preceding release gates, unverified repository fit, no approved tenant/corpus/provider, no legal/canonical/privacy/security/accessibility reviews, no backup/restore evidence and no production authorization. Required approvers include product owner, competent Catholic institutional authority, canon-law/document subject experts, records/privacy/security/accessibility and operations.

Next action, when concept 36 reaches its authorized numeric turn, is `CUR-36-01` read-only verification and decision closure. Owner summary: this PRD defines a source-grounded, human-controlled drafting workspace, but it does not establish that any ecclesiastical document can currently be drafted, approved or issued by the platform.
