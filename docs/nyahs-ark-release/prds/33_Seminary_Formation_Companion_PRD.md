# PRD 33 | Seminary Formation Companion

Primary specification • Original concept No. 33 • Version 1.0 • December 2, 2026 • Release status: `NOT_STARTED`

## 1. Product definition, scope and outcomes

**Purpose.** Give authorized seminaries a tenant-isolated companion for organizing theological studies, tracking formation assignments, and accessing approved research materials while keeping evaluative formation records under human authority and excluding confession and spiritual-direction content.

**Source authority.** The exact product authority is `App Idea(1)(1).docx → Part II — Catholic Artificial Intelligence and Specialized Applications → Principal user-facing features; part heading paragraph 244 (zero-based), table 0, row 24; cells number/title/functions 0/1/2`. This PRD preserves all three source functions as atomic requirements in §2. The shared architecture contract, PRD authoring contract, current owner directives and verified repository evidence may add safety and implementation controls but do not replace, merge or renumber those functions.

**Classification and phase.** Catholic-only Part II specialized application. Web planning may be completed now; implementation is phase-gated until the complete Part I web platform and integrated iOS/Android Part I client are validated and concepts 10–32 have passed their applicable gates. It is not a retail-storefront feature and creates no Hebrew/Jewish religious-service analogue. Direct links bypass the neutral selector at `/`; storefront choice is never religion, identity, consent or authorization.

**Audience.** seminarians, academic faculty, human-formation staff, assigned formators, librarians, seminary registrars and safeguarding/privacy administrators.

**Goals and measurable outcomes.** every assignment/resource is tied to program/version/owner; learners see accurate due/progress state; zero cross-seminary or unassigned formation-record access; no AI scores vocation, suitability, faithfulness or discipline; confession/spiritual-direction data is absent. Source coverage remains 3/3; the three feature tests plus permissions, accessibility, security, migration and regression suites must pass before release. Performance and completion targets are established from a staging baseline rather than invented; correctness, privacy and human control take priority.

**In scope.** Responsive web journeys, scoped administration, versioned APIs/events, authoritative records, human review, audit, accessibility, notifications and later native/desktop parity contracts.

**Excluded.** Autonomous ecclesiastical authority; inferred religious affiliation; a Jewish counterpart; fake providers, sources, approvals or live status; production credentials; destructive migrations; changes to `/`, the two storefront catalogs/carts, Offertory or immutable source PRDs. No navigation appears until this module is release-approved.

**Dependencies.** Shared account and organization identity, module grants, consent/audit/outbox primitives, verified Catholic navigation, private object storage where needed, notification service, and predecessor release gates. Professional, canonical, safeguarding, legal, cultural and language approvals remain human gates.

## 2. Complete source-feature traceability

| Source ID | Exact source text | Exact source locator | Disposition / priority | Observable behavior | Acceptance criterion | Surface | Service | Data | Permission | Package | Test | Status |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| SRC-33-F001 | Organize theological studies. | App Idea(1)(1).docx → Part II — Catholic Artificial Intelligence and Specialized Applications → Principal user-facing features; part heading paragraph 244 (zero-based), table 0, row 24; cells number/title/functions 0/1/2; function 1 | SOURCE_REQUIREMENT / Must | Organize a seminarian’s authorized theological curriculum, study plan, readings, deadlines, submissions and feedback. | Learner sees own current program/version/due items; faculty sees assigned course only; correction history preserved; no hidden vocation score. | studies/dashboard | Program/Curriculum + Progress/Records | formation_programs, seminary_enrollments, study_modules | tenant/learner/faculty assignment | 33-WP2 | 33-T001 | NOT_STARTED |
| SRC-33-F002 | Track formation assignments. | App Idea(1)(1).docx → Part II — Catholic Artificial Intelligence and Specialized Applications → Principal user-facing features; part heading paragraph 244 (zero-based), table 0, row 24; cells number/title/functions 0/1/2; function 2 | SOURCE_REQUIREMENT / Must | Assign and track non-sacramental formation work with acknowledgment, submission, human review, feedback and appeal/correction path. | Only assigned learner/formator access; legal transitions enforced; no confession/spiritual-direction content; AI cannot complete evaluation. | formation assignments | Formation Assignment + Privacy/Separation | formation_assignments, assignment_submissions, formation_reviews | learner/assigned formator | 33-WP3 | 33-T002 | NOT_STARTED |
| SRC-33-F003 | Access research materials. | App Idea(1)(1).docx → Part II — Catholic Artificial Intelligence and Specialized Applications → Principal user-facing features; part heading paragraph 244 (zero-based), table 0, row 24; cells number/title/functions 0/1/2; function 3 | SOURCE_REQUIREMENT / Must | Search/access licensed research materials with stable citations, rights and role-aware availability. | Authorized query returns permitted resource/citation and license status; expired/restricted item unavailable without existence leak; access audited. | research library | Research Library | research_resources | tenant/license/role scope | 33-WP4 | 33-T003 | NOT_STARTED |

Cross-cutting owner directives are additional controls, not source-function substitutions:

- `DIR-33-001` — preserve neutral dual entry, explicit no-inference, both storefronts, separate carts, immutable storefront attribution and all legacy/direct deep links; test `33-T900`; `NOT_STARTED`.
- `DIR-33-002` — direct module links bypass `/`; expose this Catholic-only module only through approved Catholic navigation and never synthesize a Hebrew/Jewish counterpart; test `33-T901`; `NOT_STARTED`.
- `DIR-33-003` — target WCAG 2.2 AA, reduced motion, keyboard/screen-reader use, reflow/zoom/forced-colors, bidi-safe reviewed language and explicit loading/empty/error/success/unauthorized states; test `33-T902`; `NOT_STARTED`.
- `DIR-33-004` — consequential output requires attributable sources, uncertainty, qualified human review and correction/withdrawal; AI or automation cannot self-authorize; test `33-T903`; `NOT_STARTED`.

## 3. Personas, tenancy, permissions and consent

| Persona/role | Allowed scope | Explicit denial |
|---|---|---|
| Public visitor | Public approved content and public help only | No drafts, private submissions, tenant data, reviewer tools or inferred profile |
| Seminarian | View own curriculum/assignments/resources and submit permitted work | No peer or confidential formator records |
| Faculty member | Manage assigned academic course/feedback | No unrelated formation-domain record |
| Assigned formator | Manage specified non-sacramental formation assignments/reviews | No spiritual-direction/confession content |
| Librarian | Curate licensed research resources and access | No formation evaluation |
| Registrar/program admin | Program, enrollment, deadlines and records policy | No silent grade/evaluation change |
| Safeguarding/privacy admin | Policy/incidents/audit | No routine learner browsing |
| Platform security operator | Infrastructure health and audited emergency access | No routine content/case browsing; emergency access is time-bound and reviewed |

Each private record has an owning `organization_id`/tenant where institutional work exists, plus owner/participant scope. Server authorization and D1/Supabase row controls where supported require both module permission and object scope. Shared login is not shared authorization. Cross-tenant identifiers return a nonenumerating denial.

Delegated grants name principal, resource, permission, issuer, purpose, start/expiry and revocation. Revocation invalidates sessions/tokens and future notifications promptly while retaining audit. Privileged review/publication requires recent authentication and MFA when the verified identity provider supports it.

Collect only data necessary for the declared workflow, version consent/policy acknowledgments, support lawful access/export/correction/deletion, and apply record holds explicitly. Storefront navigation, language, browsing, purchase history and names never populate religion. Public content is a separately approved projection; private submissions, files, reviewer notes and audit records never become public by default.

## 4. Frontend architecture

| Proposed route | Access | Screen and principal components | Required states |
|---|---|---|---|
| `/catholic/seminary` | Authorized seminarian/staff | Personal dashboard, program calendar, due items and announcements | loading; meaningful empty; recoverable error; success; nonenumerating unauthorized |
| `/catholic/seminary/studies` | Seminarian/faculty | Courses, study plan, readings, submissions and feedback | loading; meaningful empty; recoverable error; success; nonenumerating unauthorized |
| `/catholic/seminary/formation-assignments` | Seminarian/assigned formator | Non-sacramental assignments, check-ins, evidence and status | loading; meaningful empty; recoverable error; success; nonenumerating unauthorized |
| `/catholic/seminary/research` | Authorized seminary user | Licensed catalog, approved databases, citations and saved lists | loading; meaningful empty; recoverable error; success; nonenumerating unauthorized |
| `/admin/seminaries/:seminaryId/formation` | Registrar/formator | Programs, roles, assignments, review queues, retention and exports | loading; meaningful empty; recoverable error; success; nonenumerating unauthorized |

**Fields and components.** seminary/program/term, course/module, learning outcome, assignment type/instructions/due date, submission/evidence, feedback, status, research query/citation/license, accommodation, assigned formator and visibility class; no confession, spiritual-direction narrative or inferred vocation score. Use semantic controls, inline and summary errors, safe save/resume, explicit destructive confirmations, status timelines, source/provenance components and accessible correction history. Client validation aids usability; server validation is authoritative.

Phone, tablet and desktop preserve task order; no hover-only action. Direct/deep links resolve without visiting `/`. The module is linked only from an approved Catholic surface after release and remains absent from Hebrew/Jewish navigation, catalog, search, feeds and recommendations. Existing “Choose another storefront,” the selector and both storefronts remain unchanged.

Every screen defines loading, empty, validation error, unavailable, success and unauthorized states. Preserve safe input after recoverable failure, reveal no sensitive data in an error, and provide human contact/retry. State labels are localization keys, not concatenated prose.

WCAG 2.2 AA is the target, not a certification claim. Test headings, landmarks, keyboard/focus, 44×44 target controls, error association, live announcements, contrast, non-color meaning, 200%/400% zoom, narrow reflow, forced colors, reduced motion and screen readers. Locale never selects faith or permission. Translated production copy requires fluent review, correct `lang`/`dir`, bidi isolation and approved Unicode fixtures; no text-bearing element is mirrored.

## 5. Backend architecture and domain workflow

| Bounded service | Responsibility | Mandatory control |
|---|---|---|
| Program/Curriculum | version programs, terms, courses and learning outcomes | server authorization; typed validation; correlation ID; consequential-write audit |
| Formation Assignment | assign, track, submit and human-review non-sacramental work | server authorization; typed validation; correlation ID; consequential-write audit |
| Research Library | permission/license-aware search, citation and access | server authorization; typed validation; correlation ID; consequential-write audit |
| Progress/Records | derive transparent progress from authoritative events and corrections | server authorization; typed validation; correlation ID; consequential-write audit |
| Notification/Calendar | due changes, reminders and calendar feeds | server authorization; typed validation; correlation ID; consequential-write audit |
| Privacy/Separation | enforce academic/formation domains and forbidden-content boundary | server authorization; typed validation; correlation ID; consequential-write audit |

**State machine.** `enrollment APPLICANT_EXTERNAL/ACTIVE/LEAVE/COMPLETED/WITHDRAWN as imported/authorized; assignment DRAFT → ASSIGNED → ACKNOWLEDGED → IN_PROGRESS → SUBMITTED → REVIEWED → COMPLETED with RETURNED/EXCUSED/CANCELED; resource ACTIVE/RESTRICTED/EXPIRED; correction is append-only`. Transitions are allowlisted, actor/tenant checked, optimistic-versioned, timestamped and audited. A client cannot set arbitrary status. Returned, corrected, canceled or withdrawn records remain explainable; formal records are not hard-deleted to hide failure.

Consequential POST operations require an idempotency key scoped to actor, tenant and operation; updates use record version/ETag. Competing decisions return `409 CONFLICT`; the successful transition and losing attempt are auditable. Outbox publication occurs in the state-change transaction where supported.

Bounded jobs handle scan/retrieval/index/notification/expiry work with retry, exponential backoff, dead-letter visibility and idempotent consumers. An outage leaves a truthful pending/failed state and human continuation path; it never fabricates success. Reconciliation compares authoritative records, outbox and deliveries.

**Human-review rule.** Seminary governance/formators, academic authorities, safeguarding, canon-law where applicable, privacy/legal and accessibility professionals approve program, roles, evaluation, retention and appeal. AI may assist search or draft study feedback but never assess vocation, faith, suitability, discipline or sacramental/internal-forum matters.

## 6. Database and storage contract

| Proposed entity | Key fields | Constraints, ownership and isolation |
|---|---|---|
| `seminaries` | id, organization_id, name, status, policy_version | verified tenant |
| `formation_programs` | id, seminary_id, title, version, term_rules, status | unique tenant/program/version |
| `seminary_enrollments` | id, seminary_id, account_id, program_id, status, valid_from/to | tenant/learner scope |
| `study_modules` | id, program_id, course_key, title, outcomes, term, version | versioned curriculum |
| `formation_assignments` | id, seminary_id, module_id nullable, assignee_id, type, instructions_ref, due_at, visibility, status, version | assigned learner/formator only |
| `assignment_submissions` | id, assignment_id, submitter_id, object_key, checksum, submitted_at, version | private immutable version |
| `formation_reviews` | id, assignment_id, reviewer_id, decision, feedback_ref, decided_at | append-only human review |
| `research_resources` | id, provider_key, title, rights/license, access_scope, citation_metadata, status | license/role enforced |
| `module_grants` | account_id, module, scoped_resource_id, permission, expires_at | scoped uniqueness; never derived from storefront choice |
| `audit_events` | actor_id, tenant_id, module, action, resource_type/id, result, correlation_id, created_at | append-only, redacted, access-controlled |
| `outbox_events` | type, version, aggregate_id, safe_payload, status, attempts, available_at | at-least-once; idempotent consumer key |
| `idempotency_keys` | scope, key, request_hash, response_reference, expires_at | unique scope/key; mismatched reuse rejected |

Use UUIDs or verified stable keys, UTC timestamps plus IANA zones for schedules, explicit enums/checks, foreign keys and indexed scope/status/chronology. Separate PII/protected content from public/search projections. Private files use encrypted object storage, opaque keys, short-lived signed access, MIME/size validation, malware quarantine, checksum and lifecycle policy.

Add versioned tables/policies only after mapping current D1/Supabase ownership. Dry-run and repeat on synthetic/sanitized fixtures; no production backfill is inferred. Backfill only verified records, quarantine ambiguity, report assigned/quarantined/unchanged counts, support the previous app during a bounded window and rehearse data-preserving rollback/roll-forward. No file under `docs/nyahs-ark-release/source/` changes.

Approve retention by data class before launch. Backups are encrypted; restore tests prove tenant/permission, file/checksum, audit and outbox consistency. Fixtures contain no production personal data.

## 7. Versioned API, integration and event contracts

| Method and path | Caller | Request/response semantics | Errors/security |
|---|---|---|---|
| GET `/api/v1/seminary/dashboard` | Seminarian/authorized staff | tenant/role-filtered due items, calendar and notices | `400/401/403/404/409/429/503`; safe request ID; no existence leak |
| GET `/api/v1/seminary/studies?term&cursor` | Seminarian/faculty | authorized modules/readings/progress | `400/401/403/404/409/429/503`; safe request ID; no existence leak |
| POST `/api/v1/seminary/assignments/:id/submissions` | Assigned seminarian | signed upload/checksum/version/idempotency | `400/401/403/404/409/429/503`; safe request ID; no existence leak |
| POST `/api/v1/seminary/assignments/:id/reviews` | Assigned formator/faculty | exact-version return/review/complete with feedback | `400/401/403/404/409/429/503`; safe request ID; no existence leak |
| GET `/api/v1/seminary/research?query&source&cursor` | Authorized user | license/role-filtered resources/citations | `400/401/403/404/409/429/503`; safe request ID; no existence leak |
| POST `/api/v1/seminary/admin/assignments` | Authorized faculty/formator | bounded assigned learner/instructions/due/visibility | `400/401/403/404/409/429/503`; safe request ID; no existence leak |

All endpoints use typed schemas, bounded input, stable ordering/cursor pagination, safe correlation IDs, CSRF protection for cookie sessions, origin rules, output encoding and object authorization. Tune separate anonymous-read, authenticated-write, upload and privileged-decision rate limits; `429` supplies safe retry guidance. Provider capabilities remain `BLOCKED` until sandbox verification.

**Events.** `seminary_formation.assignment_assigned.v1`, `seminary_formation.submission_received.v1`, `seminary_formation.review_recorded.v1`, `seminary_formation.resource_access_changed.v1`. Payloads contain minimal IDs, state/version and tenant, never sensitive body text, inferred religion or unrestricted file URLs. Delivery is at least once; consumers deduplicate, tolerate out-of-order events and expose dead-letter/replay audit.

Shared identity, notification, object storage and observability are reused. No direct database coupling to commerce, Offertory, artisan employment, family or unrelated modules. Cross-module needs use minimal purpose-limited versioned contracts.

## 8. Security, privacy, safeguarding and human review

**Concept threats.** cross-seminary/peer disclosure; misuse of sensitive formation evaluation; AI vocation/suitability scoring; confession/spiritual-direction capture; staff overreach; malicious file; plagiarism false positive; license breach; accommodation leak; retaliation; silent record alteration. Also test session theft, CSRF/XSS/injection, mass assignment, enumeration/IDOR, malicious files, webhook replay, log/analytics leakage, denial of service and compromised service identities.

Controls: least-privilege grants, tenant/object checks on every request, recent authentication/MFA for privileged decisions, submit/review/publish separation, private defaults, encrypted transport/storage, secret manager, signed expiring files, quarantine, redacted logs, dependency scanning, security headers, rate limits, anomaly alerts and time-bound audited break-glass. Incident playbooks revoke grants/tokens, stop publication/notifications, preserve evidence and notify accountable humans.

Maintain purpose, lawful basis/consent, retention, access/export/correction/deletion and hold rules. Analytics are minimal/pseudonymous; no religious-interest audience, cross-module profiling, small-cohort disclosure or protected-content ingestion by third-party analytics. Sensitive notifications use neutral previews.

Retrieved files, web text and prompts are untrusted. Isolate instructions from evidence; allowlist tools/corpora; cite sources; record model/prompt/corpus version when used; filter secrets/PII; show uncertainty; defend against prompt injection/exfiltration; require human approval. AI may assist retrieval/drafting but never grant permission, make sacramental/canonical/legal/clinical determinations, issue alerts/payments or publish itself.

**Required approval.** Seminary governance/formators, academic authorities, safeguarding, canon-law where applicable, privacy/legal and accessibility professionals approve program, roles, evaluation, retention and appeal. AI may assist search or draft study feedback but never assess vocation, faith, suitability, discipline or sacramental/internal-forum matters.

## 9. Repository and implementation mapping

Verified repository evidence on December 2, 2026: JavaScript ES modules/npm; Cloudflare Worker code in `public-worker/gallery-worker.js` and `public-worker/dual-entry-contract.mjs`; static UI in `public/`; admin Worker modules in `admin/src/`; admin UI in `admin/ui/`; additive SQL in `admin/migrations/`; tests in `public-worker/test/`, `admin/test/`, `admin/ui/`; Supabase browser integration in `admin/ui/supabase.js`; Wrangler configuration at root/admin examples. D1/Supabase responsibilities must be reverified before schema work.

| Concern | Reuse/current path | Proposed additive mapping, subject to reconciliation |
|---|---|---|
| Public/module UI | `public/`, shared CSS/tokens | `public/seminary-formation-companion.html` and `.js`; no new frontend stack |
| Public/API Worker | existing public Worker/router contracts | `public-worker/seminary-formation-companion.mjs` imported by existing router; no second site |
| Protected domain | `admin/src/auth.js`, `http.js`, `schema.js` | `admin/src/seminary-formation-companion.js` using §5 interfaces |
| Protected UI | current admin login/recovery and UI | additive routed seminary-formation-companion panel; preserve auth |
| Data | `admin/migrations/0001…0007` and verified bindings | next collision-free additive migration after checking concurrent work |
| Tests | current Node test patterns | `public-worker/test/seminary-formation-companion.test.mjs`, `admin/test/seminary-formation-companion.test.mjs`, UI/e2e fixtures |
| Evidence | `docs/nyahs-ark-release/` | concept 33 traceability, decisions and release evidence |

Use the root lockfile. Current commands: `npm test`, `npm run test:storefront`, `npm run test:admin`, `npm run test:payments`, `npm run deploy:dry`; inspect `admin/package.json` for admin-local commands. No root lint/typecheck script is declared, so do not claim one ran. Proposed nonsecret names: `CONCEPT_33_ENABLED`, `CONCEPT_33_PUBLIC_READ_ENABLED`, `CONCEPT_33_REVIEW_QUEUE_ENABLED`, mapped to repository conventions and existing database/auth/storage/notification bindings.

## 10. Testing and acceptance evidence

| Test area | Minimum cases and expected result |
|---|---|
| Source functions | `33-T001`–`33-T003`: each §2 criterion passes; exact source text is mapped once |
| State/domain | every legal/forbidden transition, stale version, duplicate idempotency key, retry and correction/withdrawal |
| Permissions | public/owner/delegate/reviewer/admin, revoked/expired grants, cross-object/tenant substitution, service-role isolation |
| API/events | schema, bounds, pagination, stable errors, rate limit, CSRF/origin, duplicate/out-of-order/dead-letter replay |
| Files/providers | MIME/size, malware/quarantine, checksum, timeout/forgery/duplicate callback and truthful unavailable state |
| Accessibility | automated plus keyboard, focus, screen reader, reduced motion, 200%/400% zoom, reflow, forced colors and touch targets |
| Privacy/security | prompt injection, corpus poisoning, XSS/SQL injection, enumeration, session theft, log redaction, export/deletion/hold, incident drill |
| Migration/recovery | empty/current/synthetic legacy data, interrupted/idempotent migration, quarantine report, compatibility, restore, rollback/reapply |
| Performance | bounded search/list/write/upload loads, queue backpressure and dependency outage; record baseline/budgets |
| Platform regression | `/` explicit equal choices; no inference; both stores, separate carts, canonical/deep links, admin login and existing `/offertory` remain intact; module absent from Jewish surfaces |

Tests start `NOT_STARTED`. Evidence records command, exit code, count, commit/artifact hash, environment and timestamp; a written test is not a passed test. Manual professional review, assistive-technology checks and production smoke are separately recorded.

## 11. Deployment and operations

Use isolated local/staging/production data, keys, buckets, queues, email endpoints and flags. CI builds one immutable candidate, runs repository/module suites, migration/policy tests, security/dependency checks and `npm run deploy:dry`. Staging uses synthetic/de-identified data and the exact artifact.

Sequence: baseline/route inventory → additive schema/policies → compatibility API → private UI → approved fixtures/content → accessibility/security/operational review → staging migration/restore/rollback rehearsal → release approval → authorized deploy → deep-link/role smoke → monitored rollout. Do not alter `/`, storefront choice, catalog membership, carts or order attribution. Add Catholic navigation atomically only with release; Jewish surfaces remain unchanged.

Observe request/error/latency, queue age/dead letters, authorization denials, transition conflicts, file scan, notification delivery and review backlog without protected payloads. Abort on cross-tenant disclosure, privilege bypass, corrupt authoritative record, false consequential status, unreviewed publication, severe accessibility blocker or staging-agreed sustained error/queue threshold.

Rollback disables module routes/flags and returns to the verified prior platform while preserving additive data. Every site fallback retains the last-known-good dual-entry build or static accessible two-choice page; never restore a Catholic-only root or overwrite newer commerce/module records. Prefer roll-forward after real records exist. Reconcile outbox, messages, files and state. Live evidence includes URL, deployment/commit IDs, migration, flags, role/deep-link smoke, accessibility checks, metrics window and owner decision.

## 12. Mobile, desktop, offline and future integrations

Responsive web is first. This Part II module waits for validated Part I web and integrated Part I iOS/Android. Then extend `/api/v1` contracts to the integrated native app with native accessibility, secure token storage, universal/app links, privacy manifests, deletion/export and notification consent. Native clients may cache encrypted assigned readings, own tasks and drafts under license; submission, feedback, formation decisions, role changes and restricted-resource access require online revalidation.

**Notifications.** Due/return/feedback notices use neutral preview and learner controls; sensitive formation feedback never appears in lock screen/email body. Transactional and marketing consent remain separate; topic/channel controls, quiet hours, revocation and receipts are supported.

Desktop macOS/Windows follows the shared platform with signed update, secure credentials, accessibility APIs, deep links and the same permission model; no divergent local authority or unencrypted cache.

Future approved Catholic institutional systems use versioned adapters only after ownership, capability, legal/security review and sandbox proof. No Jewish religious-service counterpart is created. Hardware/provider/AI claims stay disabled until evidenced.

## 13. Dependency-ordered implementation work packages

| Package | Objective / proposed surfaces | Steps and prohibitions | Tests / expected result | Migration, compatibility, rollback, preserved data and evidence |
|---|---|---|---|---|
| 33-WP1 | Baseline: route/repo/data/provider inventory; decisions/traceability | Map paths/bindings/roles; capture deep-link, dual-entry, storefront/admin regression; do not change code, source PRDs, production or navigation | Missing-module contract fixtures plus existing platform green | No migration; preserve all data; record commands, hashes, decisions |
| 33-WP2 | Private security/data foundation and `admin/src/seminary-formation-companion.js` | Add collision-free schema/RLS/grants/audit/outbox/idempotency; implement first source workflow; no public projection/autonomous decision/backfill | `33-T001`, schema/permission/idempotency/migration tests | Additive migration; old app ignores tables; rollback flags off and retains records; restore evidence |
| 33-WP3 | Retrieval/processing workflow and Worker/API contracts | Implement second feature, provenance/files/jobs/events/reviewer UI; inputs untrusted; no fake provider/source success | `33-T002`, API/event/file/failure/concurrency tests | Bounded compatibility; stop workers/replay outbox; preserve originals, versions, audit |
| 33-WP4 | Human review, third workflow, approved projection and accessible UI | Implement third feature, correction, five states, direct link and Catholic-only nav behind flag; no Jewish analogue/unreviewed publication | `33-T003`, `33-T900`–`T903`, accessibility/security/deep-link regression | Rebuildable projection; disable route/publication flag; preserve records/history |
| 33-WP5 | Staging qualification and authorized release | Full suite; rehearse migration/restore/rollback; obtain approvals; authorized pipeline only | all tests/evidence and live role/deep-link smoke; no root/store/admin/Offertory regression | roll forward preferred; enforce aborts; record artifact, migration, approvals, metrics, decision |

Each package is one bounded, independently testable change. Read the ledger and confirm predecessor eligibility. Do not commit, push, open a PR, deploy, migrate production, send real messages, change credentials/permissions or use paid providers without action-specific authorization.

## 14. Release decision, blockers and owner summary

| Item | Decision |
|---|---|
| Current implementation status | `NOT_STARTED` |
| Specification status | Primary PRD authored; not implementation/test evidence |
| Source coverage | 3/3 atomic functions mapped as `SRC-33-F001`–`F003` |
| Phase gate | Part II; implementation waits for Part I web/mobile and predecessors |
| Required approvals | Seminary governance/formators, academic authorities, safeguarding, canon-law where applicable, privacy/legal and accessibility professionals approve program, roles, evaluation, retention and appeal. AI may assist search or draft study feedback but never assess vocation, faith, suitability, discipline or sacramental/internal-forum matters. |
| Known blockers | repository/interface reconciliation; operating policy/reviewers; provider/corpus/content rights as applicable; retention/legal/security review; staging evidence; action-specific release authority |
| Release decision | **DO NOT RELEASE.** No implementation, test, staging, approval or live evidence exists in this PRD. |
| Next safe action | Reconcile §9 with the then-current repository/ledger; confirm phase/predecessor gates; execute 33-WP1 only. |

**Owner summary.** This document defines how concept No. 33, **Seminary Formation Companion**, can be built without losing a source feature or weakening dual entry, no-inference, deep links, privacy or accessibility. It does not mean the feature exists. Begin with a read-only repository/route/data baseline; production stays unchanged until every dependency, test, professional review and action-specific release gate is satisfied.

