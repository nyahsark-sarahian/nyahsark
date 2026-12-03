# PRD 15 | Catholic Cybersecurity Coach
Version 1.0, specification status `NOT_STARTED`, December 2, 2026

## 1. Product definition, scope, goals and outcomes

**Decision:** prepare the complete primary specification now under the owner’s latest authorization to prepare all 50 PRDs. This authorizes documentation only. It does not authorize implementation, migration, provider setup, deployment, production data access or a status change.

**Source authority:** `work/source_50_concepts.json`, derived from `C:\Users\Mark Anthony Grishaj\OneDrive\Desktop\Nyahs_Ark_Complete_Logo_Package\Website and App\NyahsArk Website and App Idea.docx` with SHA-256 `584693c3198d60cab9eacfe4afaff9805e8c66f4e2b23f3b86982fb276ceb739`. Exact source title: “Catholic Cybersecurity Coach.” Part: “Part II — Catholic Artificial Intelligence and Specialized Applications.” Section: “Principal user-facing features.” Source locator: table[0] row[6], number/title/functions cells[0/1/2], all zero-based. This PRD assigns one stable atomic requirement to each of the 3 exact source statements; no source statement is optional or merged.

**Purpose:** Help Catholic users and organizations identify suspicious messages, receive bounded security guidance and learn practical cybersecurity habits.

**Audience:** parishioners, clergy/religious, parish staff, volunteers, communications teams, security reviewers and education administrators.

**Goals and measurable outcomes:** every source feature is usable end to end by its authorized persona; authorization and tenant-isolation tests have zero known bypasses; keyboard and representative screen-reader journeys meet WCAG 2.2 AA; direct/deep links resolve without a selector loop; state changes are auditable and idempotent; notifications and external-provider failures degrade safely; migration/restore/rollback exercises succeed; operational targets are approved before release rather than invented here.

**Included:** identify suspicious messages, receive security guidance and learn cybersecurity practices through safe submission/redaction, deterministic checks, advisory analysis, learning modules and human escalation.

**Excluded:** guaranteeing a message safe/malicious; opening active malware/links on user devices; credential collection; incident response forensics without a separate service; public accusations; autonomous account actions; or replacing emergency/provider/law-enforcement reporting.

**Dependencies and phase:** Part II after Part I mobile and PRD 14 LIVE_VERIFIED; web first within Part II. Implementation is dependency-gated on PRD 14 Catholic Charity Navigator being `LIVE_VERIFIED`, PRD 05 shared commerce/dual-entry obligations remaining verified, and every earlier module in the approved 05 -> 06 -> 01 -> 02 -> 03 -> 04 -> 07 -> 08 -> 09 -> 10… sequence meeting its gate. Drafting this PRD does not bypass those gates.

**Faith/storefront boundary:** Catholic-context education and support. Direct links bypass the selector; analyzed content and learning history do not infer religious identity for other modules. The root `/` remains the neutral dual-faith selector; the complete left lockup is not mirrored, only the separately approved right emblem may mirror, and text is never mirrored. Hebrew/Yiddish content requires native review, preserves combining marks and direction, and works without JavaScript and with reduced motion.

**Current clarification:** Results must use calibrated language such as suspicious indicators/inconclusive, never a safety guarantee. Users must be warned not to paste passwords, one-time codes, bank details or highly sensitive pastoral content.

## 2. Atomic source-feature traceability and acceptance

Source IDs `SRC-15-F001` through `SRC-15-F003` are the exact governing atomic IDs. Module aliases `CYC-15-SF01` through `CYC-15-SF03` remain secondary implementation/test references. All are source-required P0 for this module’s eventual release. Each row binds the exact source wording and locator to behavior, acceptance, screen, versioned API, entity, permission, package and test.

| Source feature ID | Exact source feature | Exact source locator | Priority | Behavior and acceptance | Screens, API, data, permission, package and test |
|---|---|---|---|---|---|
| SRC-15-F001 | Identify suspicious messages. | DOCX p244/t0/r6/c2/f0 (part heading paragraph 244; table 0, row 6, cell 2; function item 1; zero-based coordinates); Part II — Catholic Artificial Intelligence and Specialized Applications; source_50_concepts.json concepts[number=15].user_facing_functions[0] | P0 source-required | Authorized Cybersecurity learner/message checker can identify suspicious messages via `/cyber-coach/check`. Success persists or derives `cyber_check_submissions` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/cyber-coach/checks`; permission `cyber_coach:check:self`; CYC-15-WP03; test `CYC-15-T01` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-15-F002 | Receive security guidance. | DOCX p244/t0/r6/c2/f1 (part heading paragraph 244; table 0, row 6, cell 2; function item 2; zero-based coordinates); Part II — Catholic Artificial Intelligence and Specialized Applications; source_50_concepts.json concepts[number=15].user_facing_functions[1] | P0 source-required | Authorized Cybersecurity learner/message checker can receive security guidance via `/cyber-coach/guidance`. Success persists or derives `cyber_guidance_versions` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/cyber-coach/checks/:id`; permission `cyber_coach:guidance:read`; CYC-15-WP03; test `CYC-15-T02` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-15-F003 | Learn cybersecurity practices. | DOCX p244/t0/r6/c2/f2 (part heading paragraph 244; table 0, row 6, cell 2; function item 3; zero-based coordinates); Part II — Catholic Artificial Intelligence and Specialized Applications; source_50_concepts.json concepts[number=15].user_facing_functions[2] | P0 source-required | Authorized Cybersecurity learner/message checker can learn cybersecurity practices via `/cyber-coach/learn`. Success persists or derives `cyber_learning_modules` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/cyber-coach/learning-modules`; permission `cyber_coach:learn:self`; CYC-15-WP03; test `CYC-15-T03` (happy path, validation, denial, retry/idempotency and accessibility). |

Traceability rule: changing source wording, dropping a row, reusing an ID for a different behavior, or marking a test complete without evidence requires an explicit owner-approved revision. Enabling controls may be added with `EN-*` IDs but may not substitute for these source features.

## 3. Personas, organizations, tenancy, roles, permissions and consent

Use the shared account/organization identity contract, but issue separate module grants. One account may hold different roles in different organizations and modules; a store selection, surname, locale, prayer, donation, family, disability, support request or content choice never grants a role or establishes religion. Public, authenticated-self, delegated, organization-scoped and privileged-admin access are distinct.

| Role | Allowed | Explicitly denied |
|---|---|---|
| Public learner | read approved lessons and general guidance | see another user’s submissions/history |
| Authenticated user | submit redacted message evidence and control own history | cause automated destructive/account action |
| Parish security contact | receive a user-approved minimal escalation | browse parishioner submissions |
| Security reviewer | review escalated sanitized cases and maintain guidance | declare crime or access credentials |
| Content administrator | publish approved educational content/version | change detection outcome |
| Platform security operator | manage sandbox/provider/incident controls | routine submitted-content access |

Every private row carries the applicable tenant/resource context and is authorized server-side by action, resource, organization, relationship, scope, expiry and status. Invitations and delegation are `INVITED -> ACTIVE -> REVOKED/EXPIRED`; revocation immediately blocks new reads/writes and invalidates outstanding links/tokens. Consent records include purpose, subject, controller, version, scope, granted/withdrawn time and evidence. Assisted actions record both subject and actor. Public projections are allowlists, never joins over private tables.

Preserve the existing owner-admin boundary. The current tracked admin login is not a general member identity service. DEC-015 establishes that the live admin is an email-only flow deployed from an uncommitted worktree, while tracked `main` can reintroduce an obsolete alias/hard-coded recovery behavior. Before any admin-affecting deploy, faithfully reconcile the live flow, preserve approved subjects/recovery, test owner access, and do not reset credentials or silently deploy the unmerged TOTP proposal.

## 4. Complete frontend: routes, screens, fields, states and workflows

| Route or screen | Required interface and behavior |
|---|---|
| /cyber-coach | safe-use warning, common threats and learning path |
| /cyber-coach/check | redaction preview, text/header/screenshot upload, indicator results and next steps |
| /cyber-coach/guidance | scenario-specific approved guidance and reporting contacts |
| /cyber-coach/learn | versioned micro-lessons, quizzes and progress |
| /cyber-coach/history | optional user-controlled prior checks and deletion |
| /admin/modules/cyber-coach | guidance/content review, escalations, provider quality and false-positive audit |

**Fields and validation:** submission type, user-redacted text/headers/image, source channel, suspicious link/domain extracted in sandbox, deterministic indicators, provider/model/version, risk band, confidence/limitations, recommended steps, escalation consent, lesson/progress and feedback/false-positive report. Required fields are marked in text; validation is inline plus a summary; drafts survive recoverable failures where safe; destructive actions require clear scope and confirmation; dates show time zone; money uses currency/minor units; no control relies on color, hover, drag, animation or sound alone.

Every screen implements `loading`, `empty`, `validation_error`, `saving/queued`, `success`, `permission_denied`, `session_expired`, `stale_version/conflict`, `provider_unavailable`, `offline where supported` and `retry` states. A denial does not reveal whether an unauthorized resource exists. State-machine labels in Section 5 appear in plain language with the next valid action.

Navigation keeps the canonical module URL and query/fragment on sign-in return; direct and legacy links bypass `/`; back/refresh never silently repeats a mutation; cross-store links carry an explicit immutable storefront context only when a commerce operation requires it. A missing store context fails closed instead of using locale, referrer, account or prior store. Store switch never merges carts, drafts or module permissions.

Apply `DESIGN.md`: pink-led tokens (`#fff7fb`, `#fff0f6`, wine/rose/plum accents), Georgia/Times public typography, Arial/system utility typography, preserved `public/logo.png`, visible `#8a1d54` focus, 44px minimum targets, forced-colors support, reduced motion and no text mirroring. Public informational essentials have a no-JavaScript path; authenticated mutations show an accessible fallback/contact. Localization externalizes strings; RTL is structural, not a mirrored screenshot. Responsive web supports narrow mobile through desktop without hiding essential actions.

## 5. Backend services, state machines, business rules, jobs and failure handling

| Service | Responsibility |
|---|---|
| Safe intake/sanitization service | redaction, quarantine, secret detection and ephemeral storage |
| Indicator service | domain/header/signature/reputation checks in a sandbox |
| Advisory analysis service | schema-constrained classification with uncertainty and no actions |
| Guidance/escalation service | approved next steps, parish/provider reporting and human review |
| Learning service | versioned modules, accessible quizzes and user-controlled progress |
| Quality service | false positives, provider drift, calibration and content review |

| Domain object | Allowed state model |
|---|---|
| Check | DRAFT -> SANITIZED -> ANALYZED -> RESULT; QUARANTINED/FAILED/DELETED |
| Result | LOW_CONCERN, SUSPICIOUS, HIGH_CONCERN or INCONCLUSIVE; never SAFE |
| Escalation | OFFERED -> CONSENTED -> SENT -> ACKNOWLEDGED/CLOSED |
| Lesson | DRAFT -> REVIEWED -> PUBLISHED -> RETIRED |
| Progress | NOT_STARTED -> IN_PROGRESS -> COMPLETED; reset/export allowed |

**Domain rules:** Secret/credential detection blocks or redacts sensitive submission. Links/attachments are never opened in the user session and are processed only in an isolated sandbox with egress controls. Deterministic indicators and provider outputs are kept separate. Guidance is selected from approved versioned playbooks, clearly says when to contact the provider/parish/security/law enforcement, and never performs account actions. Escalation requires user consent except a separately approved legal/security duty.

**Concurrency and idempotency:** every mutation accepts `Idempotency-Key` and/or `expected_version`; keys are scoped to actor, operation and resource and retain the canonical response. Database constraints guard illegal transitions. At-least-once events use a transactional outbox and consumer deduplication. Compare-and-swap prevents lost updates. External callbacks are signature-, timestamp- and replay-verified. Partial provider success moves to a review/reconciliation state; it never fabricates success.

**Jobs and queues:** sandbox analysis; reputation refresh; model calibration/drift review; guidance expiry; escalation receipt retry; learning reminders opt-in; ephemeral-content deletion; false-positive review. Jobs use bounded exponential retry, dead-letter queues, observable attempt IDs and human runbooks. No job expands authorization or crosses storefront/tenant boundaries. Scale by tenant/resource indexes, cursor pagination, bounded uploads, cache keys including tenant/storefront/version, aggregate rather than individual public data, and backpressure; do not add a second platform stack.

## 6. Database, storage, migration, retention and recovery

The following is a proposed additive schema to be mapped onto verified shared accounts, organizations, grants, audit, outbox and idempotency primitives. Names may change only through a recorded mapping decision; semantics and constraints may not be weakened.

| Entity | Required fields, keys and constraints |
|---|---|
| cyber_check_submissions | requester optional, sanitized content/object ref, type, state, deletion_at and consent |
| cyber_indicators | check, indicator type/value hash, source/version, result, observed_at and expiry |
| cyber_assessments | check, deterministic summary, model/provider/version, risk band, confidence/limitations and final rule version |
| cyber_guidance_versions | scenario, approved steps/contacts, jurisdiction, reviewer, effective/expiry and locale |
| cyber_escalations | check, recipient, minimum-data manifest, consent, state and receipt |
| cyber_learning_modules / cyber_learning_progress | versioned accessible content; account, progress and optional quiz results |
| cyber_quality_cases | assessment, feedback, false-positive/negative type, reviewer and outcome |

| Shared entity | Module use |
|---|---|
| accounts / organizations / memberships | shared identity and tenant membership only; module roles remain separate |
| module_grants | module, tenant, resource/action scope, grantor, status, expiry and version; no cross-module implied grant |
| consents / notification_preferences | purpose/version/scope/withdrawal and channel/quiet-hours; notification content minimized |
| audit_events | append-only actor/action/resource/result/purpose/request ID; sensitive payload excluded |
| outbox_events / consumed_events | versioned minimal event envelope, event ID, aggregate ID/version, attempts and consumer deduplication |
| idempotency_keys | actor/operation/resource/key, request hash, canonical response and expiry |

All foreign keys include or validate tenant ownership. Use UUID/opaque IDs, UTC timestamps plus source time zone, integer minor units for money, explicit locale/direction, check constraints for enums/ranges, and composite unique keys for idempotency and version. Apply server authorization/RLS where supported; service roles never reach the browser. Private objects use non-public buckets, MIME/signature/size validation, malware quarantine, metadata stripping where appropriate, short-lived signed URLs and derivative allowlists.

**Migration:** inventory actual tables/routes/data first; add nullable or safely defaulted structures; dual-read only behind a disabled flag; backfill only deterministic mappings; write an audit row for each decision; quarantine unknowns; never infer faith, family, disability, role or storefront; compare counts/hashes; make reruns idempotent; preserve old columns until verified rollback/roll-forward. Migration numbering is assigned from the then-current repository, not frozen by this PRD.

**Retention and recovery:** Default anonymous/submission content is ephemeral; optional history requires consent and deletion controls; indicator hashes/security logs use approved short retention; learning progress is user-controlled. Document deletion, export, hold and incident rules before real data. Backups are encrypted, access-controlled and separately retained; restore drills verify relational rows, object hashes, grants, outbox position and search/cache invalidation. Synthetic fixtures use obviously fictitious people/organizations and never simulate production approval.

## 7. Versioned APIs, integrations, events and errors

All new contracts are under `/api/v1`; breaking changes require `/api/v2` or a compatible versioned media/event type. JSON uses stable IDs, ISO-8601 UTC timestamps, explicit locale/time zone and cursor pagination (`items`, `next_cursor`, `has_more`). Mutations require authenticated role where shown, CSRF/origin protection for browser sessions, request-size limits and idempotency/version control.

| Method and path | Authorized role | Request, response and enforcement |
|---|---|---|
| POST /api/v1/cyber-coach/checks | public/account | sanitized text/header/file token -> queued check; rejects detected secrets |
| GET /api/v1/cyber-coach/checks/:id | owner/token | indicator categories, uncertainty, approved guidance and deletion time |
| DELETE /api/v1/cyber-coach/checks/:id | owner/token | delete optional content subject to minimal security audit |
| POST /api/v1/cyber-coach/checks/:id/escalations | owner | explicit recipient and consent -> minimum-data escalation |
| GET /api/v1/cyber-coach/learning-modules; PATCH /api/v1/cyber-coach/progress/:id | public/account | approved lessons and own progress |
| POST /api/v1/admin/cyber-coach/guidance/:id/publish | content admin | reviewed version/effective dates |
| POST /api/v1/internal/cyber-coach/analysis-results | sandbox worker | signed schema-constrained result; no external action |

**Example envelope:** request `{"expected_version":3,"idempotency_key":"uuid","data":{...}}` returns `{"data":{"id":"uuid","state":"...","version":4},"request_id":"uuid"}`. Errors return `{"error":{"code":"FORBIDDEN|VALIDATION_FAILED|NOT_FOUND|CONFLICT|RATE_LIMITED|PROVIDER_UNAVAILABLE","message":"safe text","field_errors":[],"retryable":false},"request_id":"uuid"}` with appropriate 4xx/5xx status. Unauthorized and nonexistent private resources use non-enumerating semantics.

**Events:** `cyber_coach.check_completed.v1`, `cyber_coach.escalation_sent.v1`, `cyber_coach.guidance_published.v1`, `cyber_coach.lesson_completed.v1`. Envelope: `event_id`, `type`, `occurred_at`, `aggregate_id`, `aggregate_version`, `tenant_id`, optional explicit `storefront_id`, minimal `data`, and `trace_id`. Consumers are idempotent; PII, secrets, free-text case content and inferred faith never enter shared events.

**Integrations:** sandboxed malware/link/reputation providers; notification; approved reporting links; optional parish security contacts; learning content store. Provider names, data regions, retention, subprocessors, accessibility, sandbox behavior, outage modes, costs and webhook verification must be documented before selection. Public endpoints have route-specific IP/account/device abuse controls that do not block legitimate high-risk access; privileged/admin endpoints have stronger rate limits and reauthentication. Webhooks acknowledge only after durable deduplication.

## 8. Security, privacy, safeguarding, accessibility and compliance

**Module threat model:** Threats include users submitting secrets, active malware, SSRF, malicious URLs, prompt injection, model error, provider leakage, analyst abuse and retaliatory reporting. Apply client/server redaction, quarantine, isolated fetch, strict allowlists/egress, no provider training/retention where possible, ephemeral storage, calibrated language and human appeal.

Common controls: OIDC/session security with rotation and revocation; password-established/recent authentication for privileged changes; MFA only through an owner-approved, access-safe enrollment/recovery migration; least privilege and tenant/resource checks; CSRF/origin protection; CSP and security headers; encryption in transit/at rest; managed secrets/KMS; input/output encoding; upload quarantine; dependency/SAST/secret scans; tamper-evident audit; alerting; incident containment, notification and postmortem; tested backup/restore. Never log tokens, passwords, recovery data, payment instruments or sensitive free text.

**AI and human review:** AI is advisory and schema-constrained. It cannot say safe, identify a perpetrator, open links, contact others, reset accounts or make legal claims. Preserve model/version, explain indicators and uncertainty, and continuously test false positives across languages and accessibility formats.

No system may infer religion, denomination, disability, diagnosis, family relationship, capacity, protected status, eligibility or permission from name, language, locale, device, content, art, behavior, purchase, donation, prayer or storefront. Explicit voluntary information is purpose-bound, revocable and never reused as authorization or public metadata.

Accessibility release target is WCAG 2.2 AA: semantic headings/landmarks, labels/instructions/errors, keyboard and switch access, logical focus, focus restoration, 44px targets, zoom/reflow to 400%, contrast, text alternatives, captions/transcripts, no color-only meaning, pause/stop for motion, reduced-motion and forced-colors support, accessible authentication, plain language and screen-reader announcements. Test with automated tools plus manual keyboard, VoiceOver and NVDA (or approved equivalents), and representative users where risk warrants.

Legal, canonical, safeguarding, employment, tax, records, privacy, export/sanctions, accessibility and consumer obligations are jurisdiction-specific and require qualified approval; this PRD does not make a legal determination. High-impact denials, routing, identity, safety, faith-content and financial actions retain a named human owner, explanation, correction and appeal.

## 9. Repository mapping, commands, configuration and compatibility

Observed repository baseline is Git `653f187` on `main` with uncommitted release work; this PRD does not claim those changes are committed, deployed or live. Existing paths below were verified. Proposed paths are unique to this module and must be reconciled with concurrent work before implementation.

| Concern | Verified current path | Proposed module path or rule |
|---|---|---|
| Public shell/design | public/index.html, public/site.css, public/store.css, public/logo.png | public/modules/15-catholic-cybersecurity-coach/index.html, module.js and module.css; reuse DESIGN.md tokens/assets |
| Public routing/API proxy | public-worker/gallery-worker.js, public-worker/dual-entry-contract.mjs | extend verified allowlist in gallery-worker.js; add public-worker/modules/15-catholic-cybersecurity-coach.mjs only if needed; preserve selector/deep links |
| Backend/domain | admin/src/entrypoint.js plus existing admin/src services | admin/src/modules/15-catholic-cybersecurity-coach/ with service, policy, repository and event adapter; register explicitly |
| Admin UI | admin/ui/admin.html, admin/ui/admin.js, admin/ui/styles.css | admin/ui/modules/15-catholic-cybersecurity-coach/; do not create a second admin/auth stack |
| Authentication | admin/src/auth.js and admin/ui/auth/*; live divergence in DEC-015 | preserve owner flow; general module identity/grants are a separate shared service after approved design |
| Schema/migrations | admin/src/schema.js, admin/migrations/0001…0007 | admin/migrations/<next-sequential>_15_catholic_cybersecurity_coach.sql; additive and reversible/roll-forward safe |
| Tests | public-worker/test/, admin/test/, admin/ui/*.test.mjs | public-worker/test/15-catholic-cybersecurity-coach.test.mjs; admin/test/modules/15-catholic-cybersecurity-coach.test.mjs; admin/ui/modules/15-catholic-cybersecurity-coach.test.mjs |
| Evidence/docs | docs/nyahs-ark-release/RELEASE_EVIDENCE/ and ledger | RELEASE_EVIDENCE/CYC-15-*.md; update ledger only with actual evidence |

Package manager is npm with committed lockfiles. Baseline commands: `npm ci`, `npm test`, `npm run test:storefront`, `npm run test:admin`, `npm run deploy:dry`. Do not introduce another framework, database, auth provider, package manager or build system without an approved architecture decision. Keep checkout/provider code capability-gated.

Proposed configuration names: CATHOLIC_CYBER_COACH_ENABLED, CYBER_COACH_SANDBOX_QUEUE, CYBER_COACH_REPUTATION_PROVIDER, CYBER_COACH_MODEL, CYBER_COACH_AI_ENABLED, CYBER_COACH_CONTENT_TTL_HOURS. Flags default false in every environment. Secrets are Wrangler/managed-secret bindings, never repository values or public config. Add config validation with safe startup failure. Compatibility: preserve `/`, `/catholic`, `/jewish`, current Catholic legacy catalog/product/cart links, privacy/terms, public API allowlist, separate carts/catalog/search/cache/publication and exact admin owner access.

## 10. Test strategy, source coverage and evidence

All 3 atomic tests `CYC-15-T01`–`CYC-15-T03` are `NOT_STARTED` (not executed). Section 2 is the machine-checkable coverage index: every test must cite its source ID, fixture, route/API/entity/permission, commit, command, result and evidence artifact.

| Suite ID | Required coverage | Release condition |
|---|---|---|
| CYC-15-UNIT | state transitions, validators, policies, calculations, redaction and error mapping | all deterministic branches and illegal transitions pass |
| CYC-15-AUTH | anonymous/self/delegate/tenant/admin matrices; revoked/expired grants; cross-tenant IDOR; DEC-015 owner-login regression | zero unauthorized read/write or owner lockout |
| CYC-15-API | schemas, examples, pagination, idempotency, stale versions, replay, rate limit and provider outage | versioned contract tests pass |
| CYC-15-UI | all routes/states, validation, draft recovery, direct/deep links, back/refresh and no-JS public essentials | supported responsive browsers pass |
| CYC-15-A11Y | axe or equivalent plus keyboard, focus, reflow/zoom, contrast, forced colors, reduced motion, screen readers, captions/transcripts | WCAG 2.2 AA issues resolved or formally blocked |
| CYC-15-SEC | threat cases, CSRF/CSP, upload/malware, secrets/logs, tenant/store isolation, abuse and incident runbook | security review approves |
| CYC-15-MIG | empty/known/unknown/corrupt data, interrupted/idempotent rerun, counts/hashes, rollback/reapply and restore | no loss, inference or cross-scope leakage |
| CYC-15-REG | root selector, left/right brand rules, both storefronts, separate catalogs/search/cache/carts, store switch, legacy/deep links, PRD 05/06/01 regressions | full prior release suite stays green |
| CYC-15-E2E | representative authorized source-feature journeys plus notification/provider failure and human operations | staging evidence and owner acceptance |

Use synthetic data and provider sandboxes. Hardware, identity, payment, legal, safeguarding or partner claims require real approved evidence before production. Performance/load tests set targets from measured traffic and operational needs, then prove p95 latency, queue lag, backpressure and recovery; this PRD does not invent numbers. A passing test is not deployment evidence.

## 11. Deployment, observability, rollback and release evidence

Environments are local -> test -> isolated staging -> production. The feature flag `CATHOLIC_CYBER_COACH_ENABLED` stays false by default. CI runs lockfile install, lint/type/schema checks available in the repo, unit/contract/integration/UI/accessibility/security suites, migration dry run and `npm run deploy:dry`. Staging uses synthetic/provider-sandbox data and separate keys/queues/buckets/indexes.

Before cutover: dependencies are LIVE_VERIFIED; owner-admin login/recovery is reconciled to DEC-015; migrations/backups/restore and rollback are rehearsed; routes/deep links/store isolation pass; policies, translations, content, providers, operators, support and incident owners are approved; dashboards/alerts/runbooks exist; evidence records exact commit, config names (not values), migration IDs, commands/results, URLs and reviewers.

Cutover is a controlled flag enable for approved cohorts/tenants, then production smoke tests and observation. Abort for owner-access failure, authorization leak, data loss/corruption, wrong-store exposure, unsafe guidance/content, migration mismatch, provider signature/reconciliation failure, severe accessibility regression or unowned alert. Rollback disables the flag/routes/jobs, restores the prior worker build, stops new writes safely, drains/quarantines events, invalidates exact caches/indexes and restores only from a verified backup when roll-forward cannot repair; immutable audit/financial/evidence history is preserved.

Observability: request/trace IDs, safe structured logs, auth denials, state-transition failures, queue depth/age/dead letters, provider failures, notification delivery, cache/index version, migration/restore status and module-specific safety indicators. No sensitive content or inferred faith in logs/metrics. Release evidence belongs under `docs/nyahs-ark-release/RELEASE_EVIDENCE/CYC-15-*.md`; the ledger changes only after evidence exists.

This PRD authorizes no DNS, provider purchase, secret creation, migration execution, production deploy, real-user onboarding, credential change or live message/payment. Such operations need separate explicit authority and the shared release gate.

## 12. Native mobile, desktop and future integrations

**Web phase:** implement the complete responsive web workflow only in the approved sequence. An installable PWA/offline behavior is included only where a source feature or safety design explicitly requires it; offline data is minimized, encrypted where supported, revocable and conflict-tested.

**Native mobile phase:** after every Part I web module is released and verified, create shared iOS/Android clients that consume the same versioned APIs, events and permission rules. Native work may add verified push, camera/file/device capabilities and secure local storage, but cannot fork data truth, relax grants, infer store/religion or omit source features. App-store privacy disclosures, deep/universal links, accessibility, background limits, offline conflict and notification safety need separate evidence.

**Desktop phase:** macOS/Windows follows mobile and reuses the same contracts. Desktop may add managed-device/file workflows only after threat modeling; no local admin bypass or embedded secret. Future integration boundaries are those in Section 7 and remain provider-adapter interfaces behind flags. No native/desktop implementation is claimed by this document.

## 13. Dependency-ordered implementation work packages

Every package is independently testable and remains blocked until its dependencies and authorization are satisfied. Paths are proposed from the verified current repository and must be re-inventoried at package start. Prohibitions for every package: do not edit `docs/nyahs-ark-release/source/`; do not change credentials, DNS or production data; do not deploy; do not fabricate approvals/content/inventory/provider success; do not weaken selector, catalog, cart, auth or deep-link guarantees.

| Package | Objective | Exact instructions, paths, commands, expected result, compatibility and evidence |
|---|---|---|
| CYC-15-WP01 | Dependency gate and contract inventory | Verify PRD 14 Catholic Charity Navigator LIVE_VERIFIED; reconcile Git/worktree/live routes, DEC-015 auth, shared identity/grants, data/providers/policies; freeze source trace and threat model. Paths: docs/nyahs-ark-release, package.json, wrangler.jsonc. Commands: npm ci; npm test. Expected: reproducible green baseline or explicit BLOCKED report. No schema/code mutation. Evidence: CYC-15-WP01.md. |
| CYC-15-WP02 | Data, authorization and core service | Add mapped shared grants plus module entities/services under public/modules/15-catholic-cybersecurity-coach/, admin/src/modules/15-catholic-cybersecurity-coach/, admin/ui/modules/15-catholic-cybersecurity-coach/ and one next-sequential additive migration; implement state/integrity/idempotency/outbox and Section 7 core APIs. Command: npm run test:admin. Expected: unit/auth/API/migration tests pass. Rollback: flag off plus tested down/roll-forward plan; preserve old data. Evidence: CYC-15-WP02.md. |
| CYC-15-WP03 | Complete responsive frontend and direct links | Implement every Section 4 route/state/field using DESIGN.md; direct/deep links bypass selector, sign-in return is stable, accessibility/localization/no-JS essentials pass. Paths: public/modules/15-catholic-cybersecurity-coach/ and admin/ui/modules/15-catholic-cybersecurity-coach/. Commands: npm run test:storefront; npm run test:admin. Expected: source-feature UI tests and manual a11y evidence. Evidence: CYC-15-WP03.md. |
| CYC-15-WP04 | Integrations, events, jobs and operations | Implement approved adapters only, signed webhooks/events, queues/dead letters, notifications, human review and failure/reconciliation states. Paths: admin/src/modules/15-catholic-cybersecurity-coach/ and provider adapters after inventory. Command: npm test. Expected: sandbox success/failure/replay/outage tests; no live provider action. Evidence: CYC-15-WP04.md. |
| CYC-15-WP05 | Migration, security, accessibility and regression gate | Run all CYC-15-T source tests plus AUTH/API/UI/A11Y/SEC/MIG/REG; exercise known/unknown/interrupted migration, restore, rollback/reapply, selector/both stores/separate carts/catalogs and every module deep link. Commands: npm test; npm run deploy:dry. Expected: zero unexplained failures and reviewed evidence; otherwise BLOCKED. Evidence: CYC-15-WP05.md. |
| CYC-15-WP06 | Authorized staging, cutover and live verification | Only after explicit owner/release approval: deploy exact reviewed commit to isolated staging, complete operator/policy/provider/content approval, production backup and abort rehearsal; then controlled production enable and smoke/monitoring. Expected: actual URL/commit/config/migration/reviewer evidence and status progression TESTED -> STAGING_VERIFIED -> RELEASE_APPROVED -> LIVE_VERIFIED. Roll back on Section 11 abort. Evidence: CYC-15-WP06.md. |

Package order is strict: CYC-15-WP01 -> WP02 -> WP03 -> WP04 -> WP05 -> WP06. A package can move only with its own evidence and ledger update. PRD 16 Persecuted Christians Toolkit remains dependency-gated until this module is `LIVE_VERIFIED`.

## 14. Release decision, ledger handoff, blockers and next action

| Field | Decision |
|---|---|
| Specification status | NOT_STARTED — primary PRD prepared; no implementation or test execution claimed |
| Current release ledger status | NOT_STARTED |
| Implementation release decision | NOT_STARTED / NO-GO until dependency and package gates are satisfied |
| Drafting authority | Latest owner request authorizes preparation of all 50 separate PRDs; it does not authorize implementation |
| Primary dependency | PRD 14 Catholic Charity Navigator must be LIVE_VERIFIED; PRD 05 dual-entry/common-commerce obligations and prior regressions must remain verified |
| Known blockers | Current ledger still has PRD 05 work active and PRDs 06/01 and later modules not live; live/admin auth must be reconciled per DEC-015; operational owners, policies, provider/hardware/content/translation approvals and staging evidence are not established |
| Evidence available | This PRD and exact source inventory only; no module code, migration, test, staging, production or live-user evidence |
| Approvals still required | Owner package authorization; security/privacy/accessibility; domain/faith/content; legal/safeguarding where applicable; provider/operations; staging and production release |
| Next action | CYC-15-WP01 only after dependencies are met and explicitly authorized; otherwise keep NOT_STARTED |
| Next numbered concept | PRD 16 Persecuted Christians Toolkit remains specification-only and dependency-gated |

Assumptions: the verified current repository remains the implementation base; shared primitives will be extended rather than replaced; source_50_concepts.json remains the content authority; exact operational targets, providers and jurisdictions will be decided with evidence. Any contradiction with newer owner instruction, live-state verification or qualified review becomes a recorded decision/blocker, not a silent assumption.

Owner handoff: this file is a complete primary specification for concept 15 and preserves every exact user-facing source statement. It deliberately does not mark any feature implemented, tested, staged, approved or live. The release ledger should remain `NOT_STARTED` until authorized work produces package evidence.

