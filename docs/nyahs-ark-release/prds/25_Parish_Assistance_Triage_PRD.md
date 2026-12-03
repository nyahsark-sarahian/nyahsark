# PRD 25 | Parish Assistance Triage

Primary specification • Original concept No. 25 • Version 1.0 • December 2, 2026 • Release status: `NOT_STARTED`

## 1. Product definition, scope and outcomes

**Purpose.** Accept a Catholic parish-assistance request, help authorized human coordinators identify an appropriate ministry, and let the requester track a referral without presenting the system as emergency dispatch or guaranteeing aid.

**Source authority.** The exact product authority is `App Idea(1)(1).docx → Part II — Catholic Artificial Intelligence and Specialized Applications → Principal user-facing features; part heading paragraph 244 (zero-based), table 0, row 16; cells number/title/functions 0/1/2`. This PRD preserves all three source functions as atomic requirements in §2. The shared architecture contract, PRD authoring contract, current owner directives and verified repository evidence may add safety and implementation controls but do not replace, merge or renumber those functions.

**Classification and phase.** Catholic-only Part II specialized application. Web planning may be completed now; implementation is phase-gated until the complete Part I web platform and integrated iOS/Android Part I client are validated and concepts 10–24 have passed their applicable gates. It is not a retail-storefront feature and creates no Hebrew/Jewish religious-service analogue. Direct links bypass the neutral selector at `/`; storefront choice is never religion, identity, consent or authorization.

**Audience.** people requesting assistance, authorized household delegates, parish triage coordinators, ministry staff/volunteers, safeguarding leads and diocesan program administrators.

**Goals and measurable outcomes.** 100% urgent-danger disclosures receive immediate configured emergency guidance and human escalation rather than automated routing; every referral has consent, accountable owner and status; zero cross-ministry/tenant disclosure; no guarantee of service when capacity is unknown. Source coverage remains 3/3; the three feature tests plus permissions, accessibility, security, migration and regression suites must pass before release. Performance and completion targets are established from a staging baseline rather than invented; correctness, privacy and human control take priority.

**In scope.** Responsive web journeys, scoped administration, versioned APIs/events, authoritative records, human review, audit, accessibility, notifications and later native/desktop parity contracts.

**Excluded.** Autonomous ecclesiastical authority; inferred religious affiliation; a Jewish counterpart; fake providers, sources, approvals or live status; production credentials; destructive migrations; changes to `/`, the two storefront catalogs/carts, Offertory or immutable source PRDs. No navigation appears until this module is release-approved.

**Dependencies.** Shared account and organization identity, module grants, consent/audit/outbox primitives, verified Catholic navigation, private object storage where needed, notification service, and predecessor release gates. Professional, canonical, safeguarding, legal, cultural and language approvals remain human gates.

## 2. Complete source-feature traceability

| Source ID | Exact source text | Exact source locator | Disposition / priority | Observable behavior | Acceptance criterion | Surface | Service | Data | Permission | Package | Test | Status |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| SRC-25-F001 | Request assistance. | App Idea(1)(1).docx → Part II — Catholic Artificial Intelligence and Specialized Applications → Principal user-facing features; part heading paragraph 244 (zero-based), table 0, row 16; cells number/title/functions 0/1/2; function 1 | SOURCE_REQUIREMENT / Must | Accept a minimum-data assistance request with nonemergency boundary, safe contact and configured risk screen. | Valid request receives receipt/tracking; urgent danger shows local emergency/human escalation; duplicate is idempotent; no aid promised. | /catholic/assistance/request | Safe Intake | assistance_requests, safe_contact_preferences | requester/delegate + triage scope | 25-WP2 | 25-T001 | NOT_STARTED |
| SRC-25-F002 | Identify appropriate ministries. | App Idea(1)(1).docx → Part II — Catholic Artificial Intelligence and Specialized Applications → Principal user-facing features; part heading paragraph 244 (zero-based), table 0, row 16; cells number/title/functions 0/1/2; function 2 | SOURCE_REQUIREMENT / Must | Present verified ministries/capacity to an authorized coordinator and support a documented human match. | Coordinator sees current scope/area/capacity and rationale; system does not autonomously finalize referral; discriminatory fields are excluded. | triage workspace | Ministry Directory + Human Triage | ministry_profiles, triage_decisions | coordinator only | 25-WP3 | 25-T002 | NOT_STARTED |
| SRC-25-F003 | Track referrals. | App Idea(1)(1).docx → Part II — Catholic Artificial Intelligence and Specialized Applications → Principal user-facing features; part heading paragraph 244 (zero-based), table 0, row 16; cells number/title/functions 0/1/2; function 3 | SOURCE_REQUIREMENT / Must | Show requester a status timeline and transfer only consented minimum fields to an accepting ministry. | Requester can approve/decline/withdraw; manifest proves what was shared; referral updates visible; unrelated ministry sees nothing. | request timeline/referral panel | Referral/Consent + Status/Communication | referrals, assistance_status_events | owner/coordinator/assigned ministry minimum | 25-WP4 | 25-T003 | NOT_STARTED |

Cross-cutting owner directives are additional controls, not source-function substitutions:

- `DIR-25-001` — preserve neutral dual entry, explicit no-inference, both storefronts, separate carts, immutable storefront attribution and all legacy/direct deep links; test `25-T900`; `NOT_STARTED`.
- `DIR-25-002` — direct module links bypass `/`; expose this Catholic-only module only through approved Catholic navigation and never synthesize a Hebrew/Jewish counterpart; test `25-T901`; `NOT_STARTED`.
- `DIR-25-003` — target WCAG 2.2 AA, reduced motion, keyboard/screen-reader use, reflow/zoom/forced-colors, bidi-safe reviewed language and explicit loading/empty/error/success/unauthorized states; test `25-T902`; `NOT_STARTED`.
- `DIR-25-004` — consequential output requires attributable sources, uncertainty, qualified human review and correction/withdrawal; AI or automation cannot self-authorize; test `25-T903`; `NOT_STARTED`.

## 3. Personas, tenancy, permissions and consent

| Persona/role | Allowed scope | Explicit denial |
|---|---|---|
| Public visitor | Public approved content and public help only | No drafts, private submissions, tenant data, reviewer tools or inferred profile |
| Requester | Submit/track own request and control contact consent | No other requester/ministry records |
| Authorized delegate | Act within verified purpose/time scope | No access after revocation/expiry |
| Parish triage coordinator | Review, clarify and refer within assigned parish/network | No unrelated sensitive history |
| Ministry assignee | Minimum accepted referral and task updates | No full intake unless necessary/consented |
| Safeguarding lead | Receive configured risk escalation and audit incidents | No routine browsing |
| Program administrator | Configure ministry directory/routing policy | No autonomous case decision |
| Platform security operator | Infrastructure health and audited emergency access | No routine content/case browsing; emergency access is time-bound and reviewed |

Each private record has an owning `organization_id`/tenant where institutional work exists, plus owner/participant scope. Server authorization and D1/Supabase row controls where supported require both module permission and object scope. Shared login is not shared authorization. Cross-tenant identifiers return a nonenumerating denial.

Delegated grants name principal, resource, permission, issuer, purpose, start/expiry and revocation. Revocation invalidates sessions/tokens and future notifications promptly while retaining audit. Privileged review/publication requires recent authentication and MFA when the verified identity provider supports it.

Collect only data necessary for the declared workflow, version consent/policy acknowledgments, support lawful access/export/correction/deletion, and apply record holds explicitly. Storefront navigation, language, browsing, purchase history and names never populate religion. Public content is a separately approved projection; private submissions, files, reviewer notes and audit records never become public by default.

## 4. Frontend architecture

| Proposed route | Access | Screen and principal components | Required states |
|---|---|---|---|
| `/catholic/assistance` | Public | Service boundary, emergency guidance, request start and privacy | loading; meaningful empty; recoverable error; success; nonenumerating unauthorized |
| `/catholic/assistance/request` | Requester/delegate | Accessible staged intake, safe contact, consent, save/resume | loading; meaningful empty; recoverable error; success; nonenumerating unauthorized |
| `/catholic/assistance/requests/:requestId` | Owner/authorized staff | Status, clarification, referral, messages, withdrawal | loading; meaningful empty; recoverable error; success; nonenumerating unauthorized |
| `/admin/parishes/:parishId/assistance` | Scoped staff | Triage queue, ministry directory, capacity, referrals, escalation | loading; meaningful empty; recoverable error; success; nonenumerating unauthorized |

**Fields and components.** request category/free-text summary, urgency self-report, safe contact channel/time, location/service area, accessibility/language needs, household/delegate authority, consent to share named fields with selected ministry; avoid unnecessary medical, immigration, financial or pastoral details. Use semantic controls, inline and summary errors, safe save/resume, explicit destructive confirmations, status timelines, source/provenance components and accessible correction history. Client validation aids usability; server validation is authoritative.

Phone, tablet and desktop preserve task order; no hover-only action. Direct/deep links resolve without visiting `/`. The module is linked only from an approved Catholic surface after release and remains absent from Hebrew/Jewish navigation, catalog, search, feeds and recommendations. Existing “Choose another storefront,” the selector and both storefronts remain unchanged.

Every screen defines loading, empty, validation error, unavailable, success and unauthorized states. Preserve safe input after recoverable failure, reveal no sensitive data in an error, and provide human contact/retry. State labels are localization keys, not concatenated prose.

WCAG 2.2 AA is the target, not a certification claim. Test headings, landmarks, keyboard/focus, 44×44 target controls, error association, live announcements, contrast, non-color meaning, 200%/400% zoom, narrow reflow, forced colors, reduced motion and screen readers. Locale never selects faith or permission. Translated production copy requires fluent review, correct `lang`/`dir`, bidi isolation and approved Unicode fixtures; no text-bearing element is mirrored.

## 5. Backend architecture and domain workflow

| Bounded service | Responsibility | Mandatory control |
|---|---|---|
| Safe Intake | collect minimum data, disclose nonemergency limits and screen configured risk | server authorization; typed validation; correlation ID; consequential-write audit |
| Ministry Directory | maintain verified ministry scope, capacity and contact path | server authorization; typed validation; correlation ID; consequential-write audit |
| Human Triage | support coordinator categorization/clarification; no autonomous final route | server authorization; typed validation; correlation ID; consequential-write audit |
| Referral/Consent | share minimum fields only after explicit consent and acceptance | server authorization; typed validation; correlation ID; consequential-write audit |
| Status/Communication | track accountable states, neutral notices and closure feedback | server authorization; typed validation; correlation ID; consequential-write audit |

**State machine.** `DRAFT → SUBMITTED → SAFETY_SCREEN → TRIAGE → NEEDS_INFORMATION or REFERRAL_OFFERED → CONSENTED → REFERRED → ACCEPTED → IN_PROGRESS → RESOLVED → CLOSED; ESCALATED/UNABLE_TO_SERVE/WITHDRAWN branches`. Transitions are allowlisted, actor/tenant checked, optimistic-versioned, timestamped and audited. A client cannot set arbitrary status. Returned, corrected, canceled or withdrawn records remain explainable; formal records are not hard-deleted to hide failure.

Consequential POST operations require an idempotency key scoped to actor, tenant and operation; updates use record version/ETag. Competing decisions return `409 CONFLICT`; the successful transition and losing attempt are auditable. Outbox publication occurs in the state-change transaction where supported.

Bounded jobs handle scan/retrieval/index/notification/expiry work with retry, exponential backoff, dead-letter visibility and idempotent consumers. An outage leaves a truthful pending/failed state and human continuation path; it never fabricates success. Reconciliation compares authoritative records, outbox and deliveries.

**Human-review rule.** Parish/diocesan safeguarding, social-service, privacy and legal owners approve categories, emergency language, escalation, eligibility, consent and referral policy. Humans make consequential triage/referral decisions; the service is not 911/emergency dispatch, crisis treatment or guaranteed aid.

## 6. Database and storage contract

| Proposed entity | Key fields | Constraints, ownership and isolation |
|---|---|---|
| `assistance_requests` | id, requester_id, parish_id, category, summary_ref, urgency, status, version | private; tenant/requester scope |
| `safe_contact_preferences` | id, request_id, channel, safe_window, verified_at | encrypted; never public |
| `ministry_profiles` | id, organization_id, service_codes, area, eligibility_notes, capacity_state, verified_at, status | scoped/admin verified; no false capacity |
| `triage_decisions` | id, request_id, coordinator_id, classification, rationale, risk_state, decided_at | human decision; append history |
| `referrals` | id, request_id, ministry_id, shared_field_manifest, consent_id, status, accepted_at | minimum manifest; no implicit sharing |
| `assistance_status_events` | id, request_id, from_state, to_state, actor_id, reason_code, created_at | append-only timeline |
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
| POST `/api/v1/catholic-assistance/requests` | Requester/delegate | minimum intake/safe contact/consent version/idempotency | `400/401/403/404/409/429/503`; safe request ID; no existence leak |
| GET `/api/v1/catholic-assistance/requests/:id` | Owner/authorized staff | role-filtered timeline and next step | `400/401/403/404/409/429/503`; safe request ID; no existence leak |
| GET `/api/v1/catholic-assistance/ministries?service&area&cursor` | Triage coordinator | verified scoped directory/capacity state | `400/401/403/404/409/429/503`; safe request ID; no existence leak |
| POST `/api/v1/catholic-assistance/requests/:id/triage` | Coordinator | versioned human classification/clarification/escalation | `400/401/403/404/409/429/503`; safe request ID; no existence leak |
| POST `/api/v1/catholic-assistance/requests/:id/referrals` | Coordinator then requester consent | proposed ministry/shared-field manifest; consent before delivery | `400/401/403/404/409/429/503`; safe request ID; no existence leak |
| POST `/api/v1/catholic-assistance/referrals/:id/status` | Assigned ministry | accept/decline/update within legal transition | `400/401/403/404/409/429/503`; safe request ID; no existence leak |

All endpoints use typed schemas, bounded input, stable ordering/cursor pagination, safe correlation IDs, CSRF protection for cookie sessions, origin rules, output encoding and object authorization. Tune separate anonymous-read, authenticated-write, upload and privileged-decision rate limits; `429` supplies safe retry guidance. Provider capabilities remain `BLOCKED` until sandbox verification.

**Events.** `parish_assistance.request_submitted.v1`, `parish_assistance.risk_escalated.v1`, `parish_assistance.referral_consented.v1`, `parish_assistance.referral_status_changed.v1`. Payloads contain minimal IDs, state/version and tenant, never sensitive body text, inferred religion or unrestricted file URLs. Delivery is at least once; consumers deduplicate, tolerate out-of-order events and expose dead-letter/replay audit.

Shared identity, notification, object storage and observability are reused. No direct database coupling to commerce, Offertory, artisan employment, family or unrelated modules. Cross-module needs use minimal purpose-limited versioned contracts.

## 8. Security, privacy, safeguarding and human review

**Concept threats.** missed emergency/safeguarding risk; false guarantee; overcollection; unsafe contact; cross-ministry disclosure; malicious requester or volunteer; discriminatory triage; referral without consent; capacity staleness; small-community re-identification. Also test session theft, CSRF/XSS/injection, mass assignment, enumeration/IDOR, malicious files, webhook replay, log/analytics leakage, denial of service and compromised service identities.

Controls: least-privilege grants, tenant/object checks on every request, recent authentication/MFA for privileged decisions, submit/review/publish separation, private defaults, encrypted transport/storage, secret manager, signed expiring files, quarantine, redacted logs, dependency scanning, security headers, rate limits, anomaly alerts and time-bound audited break-glass. Incident playbooks revoke grants/tokens, stop publication/notifications, preserve evidence and notify accountable humans.

Maintain purpose, lawful basis/consent, retention, access/export/correction/deletion and hold rules. Analytics are minimal/pseudonymous; no religious-interest audience, cross-module profiling, small-cohort disclosure or protected-content ingestion by third-party analytics. Sensitive notifications use neutral previews.

Retrieved files, web text and prompts are untrusted. Isolate instructions from evidence; allowlist tools/corpora; cite sources; record model/prompt/corpus version when used; filter secrets/PII; show uncertainty; defend against prompt injection/exfiltration; require human approval. AI may assist retrieval/drafting but never grant permission, make sacramental/canonical/legal/clinical determinations, issue alerts/payments or publish itself.

**Required approval.** Parish/diocesan safeguarding, social-service, privacy and legal owners approve categories, emergency language, escalation, eligibility, consent and referral policy. Humans make consequential triage/referral decisions; the service is not 911/emergency dispatch, crisis treatment or guaranteed aid.

## 9. Repository and implementation mapping

Verified repository evidence on December 2, 2026: JavaScript ES modules/npm; Cloudflare Worker code in `public-worker/gallery-worker.js` and `public-worker/dual-entry-contract.mjs`; static UI in `public/`; admin Worker modules in `admin/src/`; admin UI in `admin/ui/`; additive SQL in `admin/migrations/`; tests in `public-worker/test/`, `admin/test/`, `admin/ui/`; Supabase browser integration in `admin/ui/supabase.js`; Wrangler configuration at root/admin examples. D1/Supabase responsibilities must be reverified before schema work.

| Concern | Reuse/current path | Proposed additive mapping, subject to reconciliation |
|---|---|---|
| Public/module UI | `public/`, shared CSS/tokens | `public/parish-assistance-triage.html` and `.js`; no new frontend stack |
| Public/API Worker | existing public Worker/router contracts | `public-worker/parish-assistance-triage.mjs` imported by existing router; no second site |
| Protected domain | `admin/src/auth.js`, `http.js`, `schema.js` | `admin/src/parish-assistance-triage.js` using §5 interfaces |
| Protected UI | current admin login/recovery and UI | additive routed parish-assistance-triage panel; preserve auth |
| Data | `admin/migrations/0001…0007` and verified bindings | next collision-free additive migration after checking concurrent work |
| Tests | current Node test patterns | `public-worker/test/parish-assistance-triage.test.mjs`, `admin/test/parish-assistance-triage.test.mjs`, UI/e2e fixtures |
| Evidence | `docs/nyahs-ark-release/` | concept 25 traceability, decisions and release evidence |

Use the root lockfile. Current commands: `npm test`, `npm run test:storefront`, `npm run test:admin`, `npm run test:payments`, `npm run deploy:dry`; inspect `admin/package.json` for admin-local commands. No root lint/typecheck script is declared, so do not claim one ran. Proposed nonsecret names: `CONCEPT_25_ENABLED`, `CONCEPT_25_PUBLIC_READ_ENABLED`, `CONCEPT_25_REVIEW_QUEUE_ENABLED`, mapped to repository conventions and existing database/auth/storage/notification bindings.

## 10. Testing and acceptance evidence

| Test area | Minimum cases and expected result |
|---|---|
| Source functions | `25-T001`–`25-T003`: each §2 criterion passes; exact source text is mapped once |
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

Responsive web is first. This Part II module waits for validated Part I web and integrated Part I iOS/Android. Then extend `/api/v1` contracts to the integrated native app with native accessibility, secure token storage, universal/app links, privacy manifests, deletion/export and notification consent. A native client may retain encrypted own draft/status summary; emergency guidance is bundled and jurisdiction-reviewed, but submission, consent, referral and current capacity require online confirmation.

**Notifications.** Safe-channel and safe-time rules are mandatory; neutral preview; requester can suppress channels immediately; risk escalation follows approved human runbook. Transactional and marketing consent remain separate; topic/channel controls, quiet hours, revocation and receipts are supported.

Desktop macOS/Windows follows the shared platform with signed update, secure credentials, accessibility APIs, deep links and the same permission model; no divergent local authority or unencrypted cache.

Future approved Catholic institutional systems use versioned adapters only after ownership, capability, legal/security review and sandbox proof. No Jewish religious-service counterpart is created. Hardware/provider/AI claims stay disabled until evidenced.

## 13. Dependency-ordered implementation work packages

| Package | Objective / proposed surfaces | Steps and prohibitions | Tests / expected result | Migration, compatibility, rollback, preserved data and evidence |
|---|---|---|---|---|
| 25-WP1 | Baseline: route/repo/data/provider inventory; decisions/traceability | Map paths/bindings/roles; capture deep-link, dual-entry, storefront/admin regression; do not change code, source PRDs, production or navigation | Missing-module contract fixtures plus existing platform green | No migration; preserve all data; record commands, hashes, decisions |
| 25-WP2 | Private security/data foundation and `admin/src/parish-assistance-triage.js` | Add collision-free schema/RLS/grants/audit/outbox/idempotency; implement first source workflow; no public projection/autonomous decision/backfill | `25-T001`, schema/permission/idempotency/migration tests | Additive migration; old app ignores tables; rollback flags off and retains records; restore evidence |
| 25-WP3 | Retrieval/processing workflow and Worker/API contracts | Implement second feature, provenance/files/jobs/events/reviewer UI; inputs untrusted; no fake provider/source success | `25-T002`, API/event/file/failure/concurrency tests | Bounded compatibility; stop workers/replay outbox; preserve originals, versions, audit |
| 25-WP4 | Human review, third workflow, approved projection and accessible UI | Implement third feature, correction, five states, direct link and Catholic-only nav behind flag; no Jewish analogue/unreviewed publication | `25-T003`, `25-T900`–`T903`, accessibility/security/deep-link regression | Rebuildable projection; disable route/publication flag; preserve records/history |
| 25-WP5 | Staging qualification and authorized release | Full suite; rehearse migration/restore/rollback; obtain approvals; authorized pipeline only | all tests/evidence and live role/deep-link smoke; no root/store/admin/Offertory regression | roll forward preferred; enforce aborts; record artifact, migration, approvals, metrics, decision |

Each package is one bounded, independently testable change. Read the ledger and confirm predecessor eligibility. Do not commit, push, open a PR, deploy, migrate production, send real messages, change credentials/permissions or use paid providers without action-specific authorization.

## 14. Release decision, blockers and owner summary

| Item | Decision |
|---|---|
| Current implementation status | `NOT_STARTED` |
| Specification status | Primary PRD authored; not implementation/test evidence |
| Source coverage | 3/3 atomic functions mapped as `SRC-25-F001`–`F003` |
| Phase gate | Part II; implementation waits for Part I web/mobile and predecessors |
| Required approvals | Parish/diocesan safeguarding, social-service, privacy and legal owners approve categories, emergency language, escalation, eligibility, consent and referral policy. Humans make consequential triage/referral decisions; the service is not 911/emergency dispatch, crisis treatment or guaranteed aid. |
| Known blockers | repository/interface reconciliation; operating policy/reviewers; provider/corpus/content rights as applicable; retention/legal/security review; staging evidence; action-specific release authority |
| Release decision | **DO NOT RELEASE.** No implementation, test, staging, approval or live evidence exists in this PRD. |
| Next safe action | Reconcile §9 with the then-current repository/ledger; confirm phase/predecessor gates; execute 25-WP1 only. |

**Owner summary.** This document defines how concept No. 25, **Parish Assistance Triage**, can be built without losing a source feature or weakening dual entry, no-inference, deep links, privacy or accessibility. It does not mean the feature exists. Begin with a read-only repository/route/data baseline; production stays unchanged until every dependency, test, professional review and action-specific release gate is satisfied.

