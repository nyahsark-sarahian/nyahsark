# PRD 08 | Catholic Parish Assistance and Routing App
Version 1.0, specification status `NOT_STARTED`, December 2, 2026

## 1. Product definition, scope, goals and outcomes

**Decision:** prepare the complete primary specification now under the owner’s latest authorization to prepare all 50 PRDs. This authorizes documentation only. It does not authorize implementation, migration, provider setup, deployment, production data access or a status change.

**Source authority:** `work/source_50_concepts.json`, derived from `C:\Users\Mark Anthony Grishaj\OneDrive\Desktop\Nyahs_Ark_Complete_Logo_Package\Website and App\NyahsArk Website and App Idea.docx` with SHA-256 `584693c3198d60cab9eacfe4afaff9805e8c66f4e2b23f3b86982fb276ceb739`. Exact source title: “Catholic Parish Assistance and Routing App.” Part: “Part I — Principal Applications.” Section: “User-facing features.” Source locator: title paragraph[212], section paragraph[214], feature paragraphs[215–223], all zero-based. This PRD assigns one stable atomic requirement to each of the 9 exact source statements; no source statement is optional or merged.

**Purpose:** Provide a category-driven Catholic parish assistance intake and human routing workflow from request submission through assignment, scheduling and completion.

**Audience:** Catholic requesters, authorized delegates/caregivers, priests, deacons, extraordinary ministers of Holy Communion, parish coordinators, duty schedulers and safeguarding/privacy administrators.

**Goals and measurable outcomes:** every source feature is usable end to end by its authorized persona; authorization and tenant-isolation tests have zero known bypasses; keyboard and representative screen-reader journeys meet WCAG 2.2 AA; direct/deep links resolve without a selector loop; state changes are auditable and idempotent; notifications and external-provider failures degrade safely; migration/restore/rollback exercises succeed; operational targets are approved before release rather than invented here.

**Included:** all nine source features: service selection, ten configurable primary categories and subcategories, customized request, request-for-another authority, verified-role routing, confirmations, appointments, assignment/scheduling notifications and status tracking.

**Excluded:** automatic sacramental eligibility decisions; emergency dispatch guarantees; unverified responders; public request directories; broad health-record collection; autonomous AI triage; or reuse of confidential MyWorks data without explicit purpose/consent.

**Dependencies and phase:** Part I web after PRD 07 is LIVE_VERIFIED; responsive web first, native iOS/Android after all Part I web, desktop later. Implementation is dependency-gated on PRD 07 Catholic Marketplace Facilitator being `LIVE_VERIFIED`, PRD 05 shared commerce/dual-entry obligations remaining verified, and every earlier module in the approved 05 -> 06 -> 01 -> 02 -> 03 -> 04 -> 07 -> 08 -> 09 -> 10… sequence meeting its gate. Drafting this PRD does not bypass those gates.

**Faith/storefront boundary:** Catholic pastoral module. Direct links bypass the root selector but never create a religion profile. Shared identity may link the same account, while parish-routing grants and case data remain separate from MyWorks and other modules. The root `/` remains the neutral dual-faith selector; the complete left lockup is not mirrored, only the separately approved right emblem may mirror, and text is never mirrored. Hebrew/Yiddish content requires native review, preserves combining marks and direction, and works without JavaScript and with reduced motion.

**Current clarification:** The ten primary categories are source-required as a navigational structure, but category names and responder eligibility must be supplied and approved by authorized Catholic operational owners before release.

## 2. Atomic source-feature traceability and acceptance

Source IDs `SRC-08-F001` through `SRC-08-F009` are the exact governing atomic IDs. Module aliases `PAR-08-SF01` through `PAR-08-SF09` remain secondary implementation/test references. All are source-required P0 for this module’s eventual release. Each row binds the exact source wording and locator to behavior, acceptance, screen, versioned API, entity, permission, package and test.

| Source feature ID | Exact source feature | Exact source locator | Priority | Behavior and acceptance | Screens, API, data, permission, package and test |
|---|---|---|---|---|---|
| SRC-08-F001 | Select the type of religious or pastoral assistance required. | DOCX p215 (paragraph 215, zero-based); Part I — Principal Applications; No. 8; User-facing features; source_50_concepts.json concepts[number=8].user_facing_functions[0] | P0 source-required | Authorized Parish assistance requester can select the type of religious or pastoral assistance required via `/parish-assistance`. Success persists or derives `parish_service_categories` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/parish-assistance/categories`; permission `parish:category:read`; PAR-08-WP03; test `PAR-08-T01` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-08-F002 | Navigate ten primary service categories and associated subcategories. | DOCX p216 (paragraph 216, zero-based); Part I — Principal Applications; No. 8; User-facing features; source_50_concepts.json concepts[number=8].user_facing_functions[1] | P0 source-required | Authorized Parish assistance requester can navigate ten primary service categories and associated subcategories via `/parish-assistance`. Success persists or derives `parish_service_categories` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/parish-assistance/categories`; permission `parish:category:read`; PAR-08-WP03; test `PAR-08-T02` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-08-F003 | Complete a customized assistance request. | DOCX p217 (paragraph 217, zero-based); Part I — Principal Applications; No. 8; User-facing features; source_50_concepts.json concepts[number=8].user_facing_functions[2] | P0 source-required | Authorized Parish assistance requester can complete a customized assistance request via `/parish-assistance/request`. Success persists or derives `parish_assistance_requests` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/parish-assistance/requests`; permission `parish:request:self_or_delegate`; PAR-08-WP02; test `PAR-08-T03` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-08-F004 | Request assistance for another individual. | DOCX p218 (paragraph 218, zero-based); Part I — Principal Applications; No. 8; User-facing features; source_50_concepts.json concepts[number=8].user_facing_functions[3] | P0 source-required | Authorized Parish assistance requester can request assistance for another individual via `/parish-assistance/request`. Success persists or derives `parish_assistance_requests` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/parish-assistance/requests`; permission `parish:request:self_or_delegate`; PAR-08-WP02; test `PAR-08-T04` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-08-F005 | Have requests routed to an appropriate priest, deacon or extraordinary minister of Holy Communion. | DOCX p219 (paragraph 219, zero-based); Part I — Principal Applications; No. 8; User-facing features; source_50_concepts.json concepts[number=8].user_facing_functions[4] | P0 source-required | Authorized Parish assistance requester can have requests routed to an appropriate priest, deacon or extraordinary minister of Holy Communion via `/admin/modules/parish-routing/queue`. Success persists or derives `parish_request_assignments` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/parish-assistance/requests/:id/assignments`; permission `parish:assign:scoped`; PAR-08-WP04; test `PAR-08-T05` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-08-F006 | Receive request confirmations. | DOCX p220 (paragraph 220, zero-based); Part I — Principal Applications; No. 8; User-facing features; source_50_concepts.json concepts[number=8].user_facing_functions[5] | P0 source-required | Authorized Parish assistance requester can receive request confirmations via `/parish-assistance/requests/:id`. Success persists or derives `parish_notification_deliveries` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/parish-assistance/requests/:id`; permission `parish:request:self_or_scoped`; PAR-08-WP03; test `PAR-08-T06` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-08-F007 | Schedule appointments. | DOCX p221 (paragraph 221, zero-based); Part I — Principal Applications; No. 8; User-facing features; source_50_concepts.json concepts[number=8].user_facing_functions[6] | P0 source-required | Authorized Parish assistance requester can schedule appointments via `/parish-assistance/appointments/:id`. Success persists or derives `parish_appointments` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/parish-assistance/requests/:id/appointments`; permission `parish:schedule:scoped`; PAR-08-WP04; test `PAR-08-T07` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-08-F008 | Receive assignment and scheduling notifications. | DOCX p222 (paragraph 222, zero-based); Part I — Principal Applications; No. 8; User-facing features; source_50_concepts.json concepts[number=8].user_facing_functions[7] | P0 source-required | Authorized Parish assistance requester can receive assignment and scheduling notifications via `/parish-assistance/requests/:id`. Success persists or derives `parish_notification_deliveries` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/parish-assistance/requests/:id`; permission `parish:request:self_or_scoped`; PAR-08-WP03; test `PAR-08-T08` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-08-F009 | Track requests from submission through completion. | DOCX p223 (paragraph 223, zero-based); Part I — Principal Applications; No. 8; User-facing features; source_50_concepts.json concepts[number=8].user_facing_functions[8] | P0 source-required | Authorized Parish assistance requester can track requests from submission through completion via `/parish-assistance/requests/:id`. Success persists or derives `parish_assistance_requests` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/parish-assistance/requests/:id`; permission `parish:request:self_or_scoped`; PAR-08-WP03; test `PAR-08-T09` (happy path, validation, denial, retry/idempotency and accessibility). |

Traceability rule: changing source wording, dropping a row, reusing an ID for a different behavior, or marking a test complete without evidence requires an explicit owner-approved revision. Enabling controls may be added with `EN-*` IDs but may not substitute for these source features.

## 3. Personas, organizations, tenancy, roles, permissions and consent

Use the shared account/organization identity contract, but issue separate module grants. One account may hold different roles in different organizations and modules; a store selection, surname, locale, prayer, donation, family, disability, support request or content choice never grants a role or establishes religion. Public, authenticated-self, delegated, organization-scoped and privileged-admin access are distinct.

| Role | Allowed | Explicitly denied |
|---|---|---|
| Requester | create and track own requests, schedule and correct contact/availability | view other cases or select an unauthorized responder |
| Authorized delegate | request for another person with verified consent/authority and minimal disclosure | gain blanket subject access |
| Verified responder | see and act only on assigned cases compatible with verified role/faculty | browse queue or reassign outside scope |
| Parish coordinator | triage and assign within one organization/service area | view another parish or override clergy decisions |
| Scheduler | manage approved appointments and notifications without full pastoral notes | read restricted case narrative |
| Safeguarding/privacy lead | review flagged cases and audited break-glass events | routine case browsing |
| Module administrator | manage category/version/routing policy and organization configuration | change owner credentials or unrelated permissions |

Every private row carries the applicable tenant/resource context and is authorized server-side by action, resource, organization, relationship, scope, expiry and status. Invitations and delegation are `INVITED -> ACTIVE -> REVOKED/EXPIRED`; revocation immediately blocks new reads/writes and invalidates outstanding links/tokens. Consent records include purpose, subject, controller, version, scope, granted/withdrawn time and evidence. Assisted actions record both subject and actor. Public projections are allowlists, never joins over private tables.

Preserve the existing owner-admin boundary. The current tracked admin login is not a general member identity service. DEC-015 establishes that the live admin is an email-only flow deployed from an uncommitted worktree, while tracked `main` can reintroduce an obsolete alias/hard-coded recovery behavior. Before any admin-affecting deploy, faithfully reconcile the live flow, preserve approved subjects/recovery, test owner access, and do not reset credentials or silently deploy the unmerged TOTP proposal.

## 4. Complete frontend: routes, screens, fields, states and workflows

| Route or screen | Required interface and behavior |
|---|---|
| /parish-assistance | accessible service-category entry and clear urgent/emergency guidance |
| /parish-assistance/request | ten-category/subcategory flow, customized fields, for-self/for-another authority, consent and review |
| /parish-assistance/requests/:id | confirmation, status, assigned organization/role, appointments, messages and corrections |
| /parish-assistance/appointments/:id | propose/confirm/reschedule/cancel within case scope |
| /parish-assistance/settings | contact, language, accessibility, privacy and notification preferences |
| /admin/modules/parish-routing/queue | scoped triage, category, coverage, urgency and assignment |
| /admin/modules/parish-routing/schedule | responder availability, appointment conflicts and notification health |
| /admin/modules/parish-routing/config | category/subcategory versions, required fields, role eligibility, service areas and escalation |

**Fields and validation:** category/subcategory version, customized answers, requester/subject relationship and authority, minimum contact, service area/location precision, availability/timezone, communication/accessibility preferences, urgency indicators, consent, assignment role/organization, appointment, safe notification copy and closure reason. Required fields are marked in text; validation is inline plus a summary; drafts survive recoverable failures where safe; destructive actions require clear scope and confirmation; dates show time zone; money uses currency/minor units; no control relies on color, hover, drag, animation or sound alone.

Every screen implements `loading`, `empty`, `validation_error`, `saving/queued`, `success`, `permission_denied`, `session_expired`, `stale_version/conflict`, `provider_unavailable`, `offline where supported` and `retry` states. A denial does not reveal whether an unauthorized resource exists. State-machine labels in Section 5 appear in plain language with the next valid action.

Navigation keeps the canonical module URL and query/fragment on sign-in return; direct and legacy links bypass `/`; back/refresh never silently repeats a mutation; cross-store links carry an explicit immutable storefront context only when a commerce operation requires it. A missing store context fails closed instead of using locale, referrer, account or prior store. Store switch never merges carts, drafts or module permissions.

Apply `DESIGN.md`: pink-led tokens (`#fff7fb`, `#fff0f6`, wine/rose/plum accents), Georgia/Times public typography, Arial/system utility typography, preserved `public/logo.png`, visible `#8a1d54` focus, 44px minimum targets, forced-colors support, reduced motion and no text mirroring. Public informational essentials have a no-JavaScript path; authenticated mutations show an accessible fallback/contact. Localization externalizes strings; RTL is structural, not a mirrored screenshot. Responsive web supports narrow mobile through desktop without hiding essential actions.

## 5. Backend services, state machines, business rules, jobs and failure handling

| Service | Responsibility |
|---|---|
| Category and form-definition service | ten versioned primary categories, subcategories, required fields and accessible content |
| Assistance request service | draft, consent, submission, status, corrections and requester/delegate scope |
| Routing/coverage service | human-reviewed category-role mapping, verified responders, service areas, availability and workload |
| Scheduling service | appointment proposals, conflicts, confirmations and time zones |
| Notification/escalation service | safe confirmations, bounded retries, duty escalation and delivery audit |

| Domain object | Allowed state model |
|---|---|
| Request | DRAFT -> SUBMITTED -> TRIAGE -> ASSIGNED -> SCHEDULED -> IN_SERVICE -> COMPLETED/CLOSED; NEEDS_INFO, ESCALATED, CANCELLED and DECLINED include reasons |
| Assignment | PROPOSED -> ACCEPTED -> ACTIVE -> COMPLETED; REJECTED/EXPIRED returns to triage |
| Appointment | PROPOSED -> CONFIRMED -> COMPLETED; RESCHEDULED/CANCELLED/NO_CONTACT |
| Delegate authority | PENDING -> VERIFIED -> ACTIVE; REVOKED/EXPIRED blocks future access |
| Notification | QUEUED -> SENT -> DELIVERED/FAILED; sensitive content never appears in channel payload |

**Domain rules:** Routing considers only explicit request category, approved role/faculty mapping, verified organization, coverage/service area, availability and workload. It does not infer religion, medical condition or suitability from demographics. Requests for another person require verified consent or lawful authority. Urgent answers show immediate local emergency guidance and human escalation; the app never promises response time. Responder verification revocation immediately blocks new assignment and flags active cases for human reassignment.

**Concurrency and idempotency:** every mutation accepts `Idempotency-Key` and/or `expected_version`; keys are scoped to actor, operation and resource and retain the canonical response. Database constraints guard illegal transitions. At-least-once events use a transactional outbox and consumer deduplication. Compare-and-swap prevents lost updates. External callbacks are signature-, timestamp- and replay-verified. Partial provider success moves to a review/reconciliation state; it never fabricates success.

**Jobs and queues:** assignment acknowledgement timeout; appointment reminders; responder-verification expiry; duty-coverage gaps; failed notification review; stale request follow-up; category-version review; retention/deletion queue. Jobs use bounded exponential retry, dead-letter queues, observable attempt IDs and human runbooks. No job expands authorization or crosses storefront/tenant boundaries. Scale by tenant/resource indexes, cursor pagination, bounded uploads, cache keys including tenant/storefront/version, aggregate rather than individual public data, and backpressure; do not add a second platform stack.

## 6. Database, storage, migration, retention and recovery

The following is a proposed additive schema to be mapped onto verified shared accounts, organizations, grants, audit, outbox and idempotency primitives. Names may change only through a recorded mapping decision; semantics and constraints may not be weakened.

| Entity | Required fields, keys and constraints |
|---|---|
| parish_service_categories / parish_service_subcategories | versioned ten-primary taxonomy, localized labels, required-field schema, responder-role rules and active dates |
| parish_assistance_requests | tenant, requester, subject opaque ref, category version, restricted answers, contact, location precision, status, version |
| request_subject_authorities | request, delegate, consent/authority type, evidence ref, reviewer, expiry, state |
| parish_responder_verifications | account, organization, role/faculty scope, service categories, evidence, expiry and status |
| parish_responder_availability | responder, timezone, intervals, exceptions and version |
| parish_request_assignments | request, responder, verification snapshot, proposed/accepted timestamps, state and reason |
| parish_appointments | request/assignment, start/end/timezone, location/contact mode, state and version |
| parish_request_messages | case-scoped sender/recipient, minimal content, attachment ref, delivery and retention |
| parish_notification_deliveries | request, template/version, channel, safe destination ref, state, provider ref and attempts |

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

**Retention and recovery:** Case content uses category- and jurisdiction-approved schedules; minimize free text and precise location; requester export/correction/deletion follows legal/pastoral obligations; appointment and audit retention are distinct. Document deletion, export, hold and incident rules before real data. Backups are encrypted, access-controlled and separately retained; restore drills verify relational rows, object hashes, grants, outbox position and search/cache invalidation. Synthetic fixtures use obviously fictitious people/organizations and never simulate production approval.

## 7. Versioned APIs, integrations, events and errors

All new contracts are under `/api/v1`; breaking changes require `/api/v2` or a compatible versioned media/event type. JSON uses stable IDs, ISO-8601 UTC timestamps, explicit locale/time zone and cursor pagination (`items`, `next_cursor`, `has_more`). Mutations require authenticated role where shown, CSRF/origin protection for browser sessions, request-size limits and idempotency/version control.

| Method and path | Authorized role | Request, response and enforcement |
|---|---|---|
| GET /api/v1/parish-assistance/categories | public | exactly ten active primary categories plus associated localized subcategories/form schema |
| POST /api/v1/parish-assistance/requests | requester/delegate | category version, customized answers, authority/consent and availability -> SUBMITTED |
| GET/PATCH /api/v1/parish-assistance/requests/:id | owner/scoped staff | status/correction with field-level redaction and expected_version |
| POST /api/v1/parish-assistance/requests/:id/assignments | coordinator | verified responder snapshot, reason and idempotency; policy mismatch denied |
| POST /api/v1/parish-assistance/assignments/:id/decision | assigned responder | accept/reject with version; rejection returns to triage |
| POST /api/v1/parish-assistance/requests/:id/appointments | requester/responder/scheduler | propose/confirm/reschedule with conflict checks |
| GET/PATCH /api/v1/parish-assistance/preferences | requester | own language/accessibility/notification controls |
| POST /api/v1/admin/parish-assistance/categories/:version/activate | authorized admin | validated ten-category configuration and rollback reference |

**Example envelope:** request `{"expected_version":3,"idempotency_key":"uuid","data":{...}}` returns `{"data":{"id":"uuid","state":"...","version":4},"request_id":"uuid"}`. Errors return `{"error":{"code":"FORBIDDEN|VALIDATION_FAILED|NOT_FOUND|CONFLICT|RATE_LIMITED|PROVIDER_UNAVAILABLE","message":"safe text","field_errors":[],"retryable":false},"request_id":"uuid"}` with appropriate 4xx/5xx status. Unauthorized and nonexistent private resources use non-enumerating semantics.

**Events:** `parish_assistance.request_submitted.v1`, `parish_assistance.request_assigned.v1`, `parish_assistance.appointment_changed.v1`, `parish_assistance.request_completed.v1`. Envelope: `event_id`, `type`, `occurred_at`, `aggregate_id`, `aggregate_version`, `tenant_id`, optional explicit `storefront_id`, minimal `data`, and `trace_id`. Consumers are idempotent; PII, secrets, free-text case content and inferred faith never enter shared events.

**Integrations:** shared identity with separate case grants; verified parish/clergy role directory; maps/geocoding with minimized precision; calendar; notification provider; optional MyWorks interoperability only through explicit consented event contracts. Provider names, data regions, retention, subprocessors, accessibility, sandbox behavior, outage modes, costs and webhook verification must be documented before selection. Public endpoints have route-specific IP/account/device abuse controls that do not block legitimate high-risk access; privileged/admin endpoints have stronger rate limits and reauthentication. Webhooks acknowledge only after durable deduplication.

## 8. Security, privacy, safeguarding, accessibility and compliance

**Module threat model:** Threats include pastoral/health disclosure, delegate impersonation, responder impersonation, location stalking, queue scraping, notification leakage and unsafe urgent-response assumptions. Apply case-scoped grants, verification snapshots/revocation, encrypted restricted fields, safe notification templates, rate limits, audited break-glass and human safeguarding escalation.

Common controls: OIDC/session security with rotation and revocation; password-established/recent authentication for privileged changes; MFA only through an owner-approved, access-safe enrollment/recovery migration; least privilege and tenant/resource checks; CSRF/origin protection; CSP and security headers; encryption in transit/at rest; managed secrets/KMS; input/output encoding; upload quarantine; dependency/SAST/secret scans; tamper-evident audit; alerting; incident containment, notification and postmortem; tested backup/restore. Never log tokens, passwords, recovery data, payment instruments or sensitive free text.

**AI and human review:** No autonomous AI routing. A later administrative suggestion engine may only rank explicitly eligible verified responders with transparent reasons; human assignment remains required and requires a separate approved AI policy.

No system may infer religion, denomination, disability, diagnosis, family relationship, capacity, protected status, eligibility or permission from name, language, locale, device, content, art, behavior, purchase, donation, prayer or storefront. Explicit voluntary information is purpose-bound, revocable and never reused as authorization or public metadata.

Accessibility release target is WCAG 2.2 AA: semantic headings/landmarks, labels/instructions/errors, keyboard and switch access, logical focus, focus restoration, 44px targets, zoom/reflow to 400%, contrast, text alternatives, captions/transcripts, no color-only meaning, pause/stop for motion, reduced-motion and forced-colors support, accessible authentication, plain language and screen-reader announcements. Test with automated tools plus manual keyboard, VoiceOver and NVDA (or approved equivalents), and representative users where risk warrants.

Legal, canonical, safeguarding, employment, tax, records, privacy, export/sanctions, accessibility and consumer obligations are jurisdiction-specific and require qualified approval; this PRD does not make a legal determination. High-impact denials, routing, identity, safety, faith-content and financial actions retain a named human owner, explanation, correction and appeal.

## 9. Repository mapping, commands, configuration and compatibility

Observed repository baseline is Git `653f187` on `main` with uncommitted release work; this PRD does not claim those changes are committed, deployed or live. Existing paths below were verified. Proposed paths are unique to this module and must be reconciled with concurrent work before implementation.

| Concern | Verified current path | Proposed module path or rule |
|---|---|---|
| Public shell/design | public/index.html, public/site.css, public/store.css, public/logo.png | public/modules/08-parish-assistance-routing/index.html, module.js and module.css; reuse DESIGN.md tokens/assets |
| Public routing/API proxy | public-worker/gallery-worker.js, public-worker/dual-entry-contract.mjs | extend verified allowlist in gallery-worker.js; add public-worker/modules/08-parish-assistance-routing.mjs only if needed; preserve selector/deep links |
| Backend/domain | admin/src/entrypoint.js plus existing admin/src services | admin/src/modules/08-parish-assistance-routing/ with service, policy, repository and event adapter; register explicitly |
| Admin UI | admin/ui/admin.html, admin/ui/admin.js, admin/ui/styles.css | admin/ui/modules/08-parish-assistance-routing/; do not create a second admin/auth stack |
| Authentication | admin/src/auth.js and admin/ui/auth/*; live divergence in DEC-015 | preserve owner flow; general module identity/grants are a separate shared service after approved design |
| Schema/migrations | admin/src/schema.js, admin/migrations/0001…0007 | admin/migrations/<next-sequential>_08_parish_assistance_routing.sql; additive and reversible/roll-forward safe |
| Tests | public-worker/test/, admin/test/, admin/ui/*.test.mjs | public-worker/test/08-parish-assistance-routing.test.mjs; admin/test/modules/08-parish-assistance-routing.test.mjs; admin/ui/modules/08-parish-assistance-routing.test.mjs |
| Evidence/docs | docs/nyahs-ark-release/RELEASE_EVIDENCE/ and ledger | RELEASE_EVIDENCE/PAR-08-*.md; update ledger only with actual evidence |

Package manager is npm with committed lockfiles. Baseline commands: `npm ci`, `npm test`, `npm run test:storefront`, `npm run test:admin`, `npm run deploy:dry`. Do not introduce another framework, database, auth provider, package manager or build system without an approved architecture decision. Keep checkout/provider code capability-gated.

Proposed configuration names: PARISH_ROUTING_MODULE_ENABLED, PARISH_ROUTING_NOTIFICATION_QUEUE, PARISH_ROUTING_GEOCODER, PARISH_ROUTING_CATEGORY_VERSION, PARISH_ROUTING_ESCALATION_POLICY_VERSION. Flags default false in every environment. Secrets are Wrangler/managed-secret bindings, never repository values or public config. Add config validation with safe startup failure. Compatibility: preserve `/`, `/catholic`, `/jewish`, current Catholic legacy catalog/product/cart links, privacy/terms, public API allowlist, separate carts/catalog/search/cache/publication and exact admin owner access.

## 10. Test strategy, source coverage and evidence

All 9 atomic tests `PAR-08-T01`–`PAR-08-T09` are `NOT_STARTED` (not executed). Section 2 is the machine-checkable coverage index: every test must cite its source ID, fixture, route/API/entity/permission, commit, command, result and evidence artifact.

| Suite ID | Required coverage | Release condition |
|---|---|---|
| PAR-08-UNIT | state transitions, validators, policies, calculations, redaction and error mapping | all deterministic branches and illegal transitions pass |
| PAR-08-AUTH | anonymous/self/delegate/tenant/admin matrices; revoked/expired grants; cross-tenant IDOR; DEC-015 owner-login regression | zero unauthorized read/write or owner lockout |
| PAR-08-API | schemas, examples, pagination, idempotency, stale versions, replay, rate limit and provider outage | versioned contract tests pass |
| PAR-08-UI | all routes/states, validation, draft recovery, direct/deep links, back/refresh and no-JS public essentials | supported responsive browsers pass |
| PAR-08-A11Y | axe or equivalent plus keyboard, focus, reflow/zoom, contrast, forced colors, reduced motion, screen readers, captions/transcripts | WCAG 2.2 AA issues resolved or formally blocked |
| PAR-08-SEC | threat cases, CSRF/CSP, upload/malware, secrets/logs, tenant/store isolation, abuse and incident runbook | security review approves |
| PAR-08-MIG | empty/known/unknown/corrupt data, interrupted/idempotent rerun, counts/hashes, rollback/reapply and restore | no loss, inference or cross-scope leakage |
| PAR-08-REG | root selector, left/right brand rules, both storefronts, separate catalogs/search/cache/carts, store switch, legacy/deep links, PRD 05/06/01 regressions | full prior release suite stays green |
| PAR-08-E2E | representative authorized source-feature journeys plus notification/provider failure and human operations | staging evidence and owner acceptance |

Use synthetic data and provider sandboxes. Hardware, identity, payment, legal, safeguarding or partner claims require real approved evidence before production. Performance/load tests set targets from measured traffic and operational needs, then prove p95 latency, queue lag, backpressure and recovery; this PRD does not invent numbers. A passing test is not deployment evidence.

## 11. Deployment, observability, rollback and release evidence

Environments are local -> test -> isolated staging -> production. The feature flag `PARISH_ROUTING_MODULE_ENABLED` stays false by default. CI runs lockfile install, lint/type/schema checks available in the repo, unit/contract/integration/UI/accessibility/security suites, migration dry run and `npm run deploy:dry`. Staging uses synthetic/provider-sandbox data and separate keys/queues/buckets/indexes.

Before cutover: dependencies are LIVE_VERIFIED; owner-admin login/recovery is reconciled to DEC-015; migrations/backups/restore and rollback are rehearsed; routes/deep links/store isolation pass; policies, translations, content, providers, operators, support and incident owners are approved; dashboards/alerts/runbooks exist; evidence records exact commit, config names (not values), migration IDs, commands/results, URLs and reviewers.

Cutover is a controlled flag enable for approved cohorts/tenants, then production smoke tests and observation. Abort for owner-access failure, authorization leak, data loss/corruption, wrong-store exposure, unsafe guidance/content, migration mismatch, provider signature/reconciliation failure, severe accessibility regression or unowned alert. Rollback disables the flag/routes/jobs, restores the prior worker build, stops new writes safely, drains/quarantines events, invalidates exact caches/indexes and restores only from a verified backup when roll-forward cannot repair; immutable audit/financial/evidence history is preserved.

Observability: request/trace IDs, safe structured logs, auth denials, state-transition failures, queue depth/age/dead letters, provider failures, notification delivery, cache/index version, migration/restore status and module-specific safety indicators. No sensitive content or inferred faith in logs/metrics. Release evidence belongs under `docs/nyahs-ark-release/RELEASE_EVIDENCE/PAR-08-*.md`; the ledger changes only after evidence exists.

This PRD authorizes no DNS, provider purchase, secret creation, migration execution, production deploy, real-user onboarding, credential change or live message/payment. Such operations need separate explicit authority and the shared release gate.

## 12. Native mobile, desktop and future integrations

**Web phase:** implement the complete responsive web workflow only in the approved sequence. An installable PWA/offline behavior is included only where a source feature or safety design explicitly requires it; offline data is minimized, encrypted where supported, revocable and conflict-tested.

**Native mobile phase:** after every Part I web module is released and verified, create shared iOS/Android clients that consume the same versioned APIs, events and permission rules. Native work may add verified push, camera/file/device capabilities and secure local storage, but cannot fork data truth, relax grants, infer store/religion or omit source features. App-store privacy disclosures, deep/universal links, accessibility, background limits, offline conflict and notification safety need separate evidence.

**Desktop phase:** macOS/Windows follows mobile and reuses the same contracts. Desktop may add managed-device/file workflows only after threat modeling; no local admin bypass or embedded secret. Future integration boundaries are those in Section 7 and remain provider-adapter interfaces behind flags. No native/desktop implementation is claimed by this document.

## 13. Dependency-ordered implementation work packages

Every package is independently testable and remains blocked until its dependencies and authorization are satisfied. Paths are proposed from the verified current repository and must be re-inventoried at package start. Prohibitions for every package: do not edit `docs/nyahs-ark-release/source/`; do not change credentials, DNS or production data; do not deploy; do not fabricate approvals/content/inventory/provider success; do not weaken selector, catalog, cart, auth or deep-link guarantees.

| Package | Objective | Exact instructions, paths, commands, expected result, compatibility and evidence |
|---|---|---|
| PAR-08-WP01 | Dependency gate and contract inventory | Verify PRD 07 Catholic Marketplace Facilitator LIVE_VERIFIED; reconcile Git/worktree/live routes, DEC-015 auth, shared identity/grants, data/providers/policies; freeze source trace and threat model. Paths: docs/nyahs-ark-release, package.json, wrangler.jsonc. Commands: npm ci; npm test. Expected: reproducible green baseline or explicit BLOCKED report. No schema/code mutation. Evidence: PAR-08-WP01.md. |
| PAR-08-WP02 | Data, authorization and core service | Add mapped shared grants plus module entities/services under public/modules/08-parish-assistance-routing/, admin/src/modules/08-parish-assistance-routing/, admin/ui/modules/08-parish-assistance-routing/ and one next-sequential additive migration; implement state/integrity/idempotency/outbox and Section 7 core APIs. Command: npm run test:admin. Expected: unit/auth/API/migration tests pass. Rollback: flag off plus tested down/roll-forward plan; preserve old data. Evidence: PAR-08-WP02.md. |
| PAR-08-WP03 | Complete responsive frontend and direct links | Implement every Section 4 route/state/field using DESIGN.md; direct/deep links bypass selector, sign-in return is stable, accessibility/localization/no-JS essentials pass. Paths: public/modules/08-parish-assistance-routing/ and admin/ui/modules/08-parish-assistance-routing/. Commands: npm run test:storefront; npm run test:admin. Expected: source-feature UI tests and manual a11y evidence. Evidence: PAR-08-WP03.md. |
| PAR-08-WP04 | Integrations, events, jobs and operations | Implement approved adapters only, signed webhooks/events, queues/dead letters, notifications, human review and failure/reconciliation states. Paths: admin/src/modules/08-parish-assistance-routing/ and provider adapters after inventory. Command: npm test. Expected: sandbox success/failure/replay/outage tests; no live provider action. Evidence: PAR-08-WP04.md. |
| PAR-08-WP05 | Migration, security, accessibility and regression gate | Run all PAR-08-T source tests plus AUTH/API/UI/A11Y/SEC/MIG/REG; exercise known/unknown/interrupted migration, restore, rollback/reapply, selector/both stores/separate carts/catalogs and every module deep link. Commands: npm test; npm run deploy:dry. Expected: zero unexplained failures and reviewed evidence; otherwise BLOCKED. Evidence: PAR-08-WP05.md. |
| PAR-08-WP06 | Authorized staging, cutover and live verification | Only after explicit owner/release approval: deploy exact reviewed commit to isolated staging, complete operator/policy/provider/content approval, production backup and abort rehearsal; then controlled production enable and smoke/monitoring. Expected: actual URL/commit/config/migration/reviewer evidence and status progression TESTED -> STAGING_VERIFIED -> RELEASE_APPROVED -> LIVE_VERIFIED. Roll back on Section 11 abort. Evidence: PAR-08-WP06.md. |

Package order is strict: PAR-08-WP01 -> WP02 -> WP03 -> WP04 -> WP05 -> WP06. A package can move only with its own evidence and ledger update. PRD 09 Nyah’s Ark — Project Vault remains dependency-gated until this module is `LIVE_VERIFIED`.

## 14. Release decision, ledger handoff, blockers and next action

| Field | Decision |
|---|---|
| Specification status | NOT_STARTED — primary PRD prepared; no implementation or test execution claimed |
| Current release ledger status | NOT_STARTED |
| Implementation release decision | NOT_STARTED / NO-GO until dependency and package gates are satisfied |
| Drafting authority | Latest owner request authorizes preparation of all 50 separate PRDs; it does not authorize implementation |
| Primary dependency | PRD 07 Catholic Marketplace Facilitator must be LIVE_VERIFIED; PRD 05 dual-entry/common-commerce obligations and prior regressions must remain verified |
| Known blockers | Current ledger still has PRD 05 work active and PRDs 06/01 and later modules not live; live/admin auth must be reconciled per DEC-015; operational owners, policies, provider/hardware/content/translation approvals and staging evidence are not established |
| Evidence available | This PRD and exact source inventory only; no module code, migration, test, staging, production or live-user evidence |
| Approvals still required | Owner package authorization; security/privacy/accessibility; domain/faith/content; legal/safeguarding where applicable; provider/operations; staging and production release |
| Next action | PAR-08-WP01 only after dependencies are met and explicitly authorized; otherwise keep NOT_STARTED |
| Next numbered concept | PRD 09 Nyah’s Ark — Project Vault remains specification-only and dependency-gated |

Assumptions: the verified current repository remains the implementation base; shared primitives will be extended rather than replaced; source_50_concepts.json remains the content authority; exact operational targets, providers and jurisdictions will be decided with evidence. Any contradiction with newer owner instruction, live-state verification or qualified review becomes a recorded decision/blocker, not a silent assumption.

Owner handoff: this file is a complete primary specification for concept 08 and preserves every exact user-facing source statement. It deliberately does not mark any feature implemented, tested, staged, approved or live. The release ledger should remain `NOT_STARTED` until authorized work produces package evidence.

