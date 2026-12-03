# PRD 16 | Persecuted Christians Toolkit
Version 1.0, specification status `NOT_STARTED`, December 2, 2026

## 1. Product definition, scope, goals and outcomes

**Decision:** prepare the complete primary specification now under the owner’s latest authorization to prepare all 50 PRDs. This authorizes documentation only. It does not authorize implementation, migration, provider setup, deployment, production data access or a status change.

**Source authority:** `work/source_50_concepts.json`, derived from `C:\Users\Mark Anthony Grishaj\OneDrive\Desktop\Nyahs_Ark_Complete_Logo_Package\Website and App\NyahsArk Website and App Idea.docx` with SHA-256 `584693c3198d60cab9eacfe4afaff9805e8c66f4e2b23f3b86982fb276ceb739`. Exact source title: “Persecuted Christians Toolkit.” Part: “Part II — Catholic Artificial Intelligence and Specialized Applications.” Section: “Principal user-facing features.” Source locator: table[0] row[7], number/title/functions cells[0/1/2], all zero-based. This PRD assigns one stable atomic requirement to each of the 3 exact source statements; no source statement is optional or merged.

**Purpose:** Provide discreet, low-metadata access to approved religious resources, communication-safety guidance and vetted support paths for Christians facing persecution.

**Audience:** Christians in high-risk contexts, trusted supporters, vetted aid/legal/pastoral organizations, safety-content reviewers and security operators.

**Goals and measurable outcomes:** every source feature is usable end to end by its authorized persona; authorization and tenant-isolation tests have zero known bypasses; keyboard and representative screen-reader journeys meet WCAG 2.2 AA; direct/deep links resolve without a selector loop; state changes are auditable and idempotent; notifications and external-provider failures degrade safely; migration/restore/rollback exercises succeed; operational targets are approved before release rather than invented here.

**Included:** access discreet religious resources, protect communications through verified guidance/tools, and locate appropriate support with offline-capable bundles, neutral presentation options and explicit safety limitations.

**Excluded:** promising anonymity or perfect secure communication; rolling custom cryptography; tracking precise location; public membership lists; covert operations; evasion of lawful authority; unverified support groups; or exposing a user’s faith through notifications/analytics.

**Dependencies and phase:** Part II after Part I mobile and PRD 15 LIVE_VERIFIED; web first within Part II, with native/offline work only after security review. Implementation is dependency-gated on PRD 15 Catholic Cybersecurity Coach being `LIVE_VERIFIED`, PRD 05 shared commerce/dual-entry obligations remaining verified, and every earlier module in the approved 05 -> 06 -> 01 -> 02 -> 03 -> 04 -> 07 -> 08 -> 09 -> 10… sequence meeting its gate. Drafting this PRD does not bypass those gates.

**Faith/storefront boundary:** Christian safety module. Access never depends on storefront selection and must not generate a shared religion profile. Its route, notifications, telemetry and local-storage behavior require a dedicated hostile-environment threat review. The root `/` remains the neutral dual-faith selector; the complete left lockup is not mirrored, only the separately approved right emblem may mirror, and text is never mirrored. Hebrew/Yiddish content requires native review, preserves combining marks and direction, and works without JavaScript and with reduced motion.

**Current clarification:** No implementation or release without region-specific expert review and adversarial testing. “Protect communications” means approved safety education and integration with independently audited tools—not a guarantee or home-grown encryption.

## 2. Atomic source-feature traceability and acceptance

Source IDs `SRC-16-F001` through `SRC-16-F003` are the exact governing atomic IDs. Module aliases `PCT-16-SF01` through `PCT-16-SF03` remain secondary implementation/test references. All are source-required P0 for this module’s eventual release. Each row binds the exact source wording and locator to behavior, acceptance, screen, versioned API, entity, permission, package and test.

| Source feature ID | Exact source feature | Exact source locator | Priority | Behavior and acceptance | Screens, API, data, permission, package and test |
|---|---|---|---|---|---|
| SRC-16-F001 | Access discreet religious resources. | DOCX p244/t0/r7/c2/f0 (part heading paragraph 244; table 0, row 7, cell 2; function item 1; zero-based coordinates); Part II — Catholic Artificial Intelligence and Specialized Applications; source_50_concepts.json concepts[number=16].user_facing_functions[0] | P0 source-required | Authorized High-risk Christian resource seeker can access discreet religious resources via `/support-toolkit/resources`. Success persists or derives `pct_resources` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/support-toolkit/resources`; permission `support_toolkit:public`; PCT-16-WP03; test `PCT-16-T01` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-16-F002 | Protect communications. | DOCX p244/t0/r7/c2/f1 (part heading paragraph 244; table 0, row 7, cell 2; function item 2; zero-based coordinates); Part II — Catholic Artificial Intelligence and Specialized Applications; source_50_concepts.json concepts[number=16].user_facing_functions[1] | P0 source-required | Authorized High-risk Christian resource seeker can protect communications via `/support-toolkit/communications`. Success persists or derives `pct_communication_guides` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/support-toolkit/communication-guides`; permission `support_toolkit:public`; PCT-16-WP03; test `PCT-16-T02` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-16-F003 | Locate appropriate support. | DOCX p244/t0/r7/c2/f2 (part heading paragraph 244; table 0, row 7, cell 2; function item 3; zero-based coordinates); Part II — Catholic Artificial Intelligence and Specialized Applications; source_50_concepts.json concepts[number=16].user_facing_functions[2] | P0 source-required | Authorized High-risk Christian resource seeker can locate appropriate support via `/support-toolkit/support`. Success persists or derives `pct_support_requests` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/support-toolkit/support-requests`; permission `support_toolkit:request:create`; PCT-16-WP04; test `PCT-16-T03` (happy path, validation, denial, retry/idempotency and accessibility). |

Traceability rule: changing source wording, dropping a row, reusing an ID for a different behavior, or marking a test complete without evidence requires an explicit owner-approved revision. Enabling controls may be added with `EN-*` IDs but may not substitute for these source features.

## 3. Personas, organizations, tenancy, roles, permissions and consent

Use the shared account/organization identity contract, but issue separate module grants. One account may hold different roles in different organizations and modules; a store selection, surname, locale, prayer, donation, family, disability, support request or content choice never grants a role or establishes religion. Public, authenticated-self, delegated, organization-scoped and privileged-admin access are distinct.

| Role | Allowed | Explicitly denied |
|---|---|---|
| Anonymous visitor | access approved low-risk resources without account where safe | be profiled or enumerated |
| Authenticated user optional | save encrypted preferences/bundles and request support where safe | receive risky notifications by default |
| Trusted support contact | receive only a consented minimal request | browse users or infer location |
| Vetted partner organization | publish reviewed support availability and receive approved referrals | self-verify or see unrelated requests |
| Safety/content reviewer | approve region/language-specific resources and warnings | identify users |
| Security operator | manage threat response, keys and minimal telemetry | routine content/request access |

Every private row carries the applicable tenant/resource context and is authorized server-side by action, resource, organization, relationship, scope, expiry and status. Invitations and delegation are `INVITED -> ACTIVE -> REVOKED/EXPIRED`; revocation immediately blocks new reads/writes and invalidates outstanding links/tokens. Consent records include purpose, subject, controller, version, scope, granted/withdrawn time and evidence. Assisted actions record both subject and actor. Public projections are allowlists, never joins over private tables.

Preserve the existing owner-admin boundary. The current tracked admin login is not a general member identity service. DEC-015 establishes that the live admin is an email-only flow deployed from an uncommitted worktree, while tracked `main` can reintroduce an obsolete alias/hard-coded recovery behavior. Before any admin-affecting deploy, faithfully reconcile the live flow, preserve approved subjects/recovery, test owner access, and do not reset credentials or silently deploy the unmerged TOTP proposal.

## 4. Complete frontend: routes, screens, fields, states and workflows

| Route or screen | Required interface and behavior |
|---|---|
| /support-toolkit | neutral-entry safety screen, quick exit limitations, resource modes and no analytics |
| /support-toolkit/resources | approved discreet religious resources by language/region-risk setting |
| /support-toolkit/communications | threat-specific communication hygiene and links to audited tools |
| /support-toolkit/support | vetted support directory and minimum-data contact request |
| /support-toolkit/offline | explicit encrypted/offline bundle download, update, removal and device-risk warning |
| /support-toolkit/settings | local privacy, cover/notification, data removal and accessibility controls |
| /admin/modules/support-toolkit | partner/resource verification, safety review, incident and zero/low-metadata operations |

**Fields and validation:** language/region chosen explicitly, threat context optional and locally stored where possible, resource version, offline bundle, communication-risk checklist, vetted provider/tool, support category, safe contact method/time, consent, partner, minimum referral manifest and deletion preference. Required fields are marked in text; validation is inline plus a summary; drafts survive recoverable failures where safe; destructive actions require clear scope and confirmation; dates show time zone; money uses currency/minor units; no control relies on color, hover, drag, animation or sound alone.

Every screen implements `loading`, `empty`, `validation_error`, `saving/queued`, `success`, `permission_denied`, `session_expired`, `stale_version/conflict`, `provider_unavailable`, `offline where supported` and `retry` states. A denial does not reveal whether an unauthorized resource exists. State-machine labels in Section 5 appear in plain language with the next valid action.

Navigation keeps the canonical module URL and query/fragment on sign-in return; direct and legacy links bypass `/`; back/refresh never silently repeats a mutation; cross-store links carry an explicit immutable storefront context only when a commerce operation requires it. A missing store context fails closed instead of using locale, referrer, account or prior store. Store switch never merges carts, drafts or module permissions.

Apply `DESIGN.md`: pink-led tokens (`#fff7fb`, `#fff0f6`, wine/rose/plum accents), Georgia/Times public typography, Arial/system utility typography, preserved `public/logo.png`, visible `#8a1d54` focus, 44px minimum targets, forced-colors support, reduced motion and no text mirroring. Public informational essentials have a no-JavaScript path; authenticated mutations show an accessible fallback/contact. Localization externalizes strings; RTL is structural, not a mirrored screenshot. Responsive web supports narrow mobile through desktop without hiding essential actions.

## 5. Backend services, state machines, business rules, jobs and failure handling

| Service | Responsibility |
|---|---|
| Safety resource service | signed region/language bundles, review, expiry and revocation |
| Communication-safety service | threat-model guidance and audited external-tool directory |
| Vetted support directory | partner evidence, availability, scope and revocation |
| Minimal referral service | consented encrypted handoff, receipt and rapid deletion |
| Offline bundle service | signed/encrypted package, update/revoke and local removal guidance |
| Security/incident service | minimal telemetry, canary/compromise response and emergency unpublish |

| Domain object | Allowed state model |
|---|---|
| Resource bundle | DRAFT -> EXPERT_REVIEW -> SIGNED -> AVAILABLE; REVOKED/EXPIRED |
| Partner | APPLIED -> SECURITY_REVIEW -> VETTED -> ACTIVE; SUSPENDED/REVOKED |
| Support request | LOCAL_DRAFT -> CONSENTED -> ENCRYPTED_SENT -> RECEIPT/FAILED -> DELETED where policy permits |
| Offline bundle | NOT_PRESENT -> DOWNLOADING -> VERIFIED -> ACTIVE -> STALE/REVOKED/REMOVED |
| Security incident | OPEN -> CONTAINED -> USER_GUIDANCE -> RECOVERED/CLOSED |

**Domain rules:** Default to no account, no cookies beyond essential security, no third-party analytics and no precise location. Region is user-selected and stored minimally. Quick-exit/history-clearing copy must state browser/ISP/device limits and be tested for harm. Communication guidance uses current expert-reviewed threat models; links only to vetted independently audited tools. Support requests are minimum-data, end-to-end protected only when the selected external channel actually provides it, and rapidly deleted according to published policy.

**Concurrency and idempotency:** every mutation accepts `Idempotency-Key` and/or `expected_version`; keys are scoped to actor, operation and resource and retain the canonical response. Database constraints guard illegal transitions. At-least-once events use a transactional outbox and consumer deduplication. Compare-and-swap prevents lost updates. External callbacks are signature-, timestamp- and replay-verified. Partial provider success moves to a review/reconciliation state; it never fabricates success.

**Jobs and queues:** signed resource update/revocation; partner re-verification; security advisory refresh; referral receipt/expiry; dead-drop cleanup; offline manifest update; compromise alert; restore and key-rotation drill. Jobs use bounded exponential retry, dead-letter queues, observable attempt IDs and human runbooks. No job expands authorization or crosses storefront/tenant boundaries. Scale by tenant/resource indexes, cursor pagination, bounded uploads, cache keys including tenant/storefront/version, aggregate rather than individual public data, and backpressure; do not add a second platform stack.

## 6. Database, storage, migration, retention and recovery

The following is a proposed additive schema to be mapped onto verified shared accounts, organizations, grants, audit, outbox and idempotency primitives. Names may change only through a recorded mapping decision; semantics and constraints may not be weakened.

| Entity | Required fields, keys and constraints |
|---|---|
| pct_resource_bundles | region/language/risk profile, content manifest/hash, reviewer, signature, effective/expiry and state |
| pct_resources | bundle, neutral label, religious content object, offline eligibility, safety warning and version |
| pct_communication_guides | threat scenario, approved practices/tools, source/review dates, limitations and locale |
| pct_support_partners | organization, evidence, region/service, safe channel, security review, status and expiry |
| pct_support_requests | opaque request, partner, encrypted payload ref, consent, state, expiry; no shared faith/location profile |
| pct_offline_manifests | bundle version, files/hashes/signature, revocation and minimum client version |
| pct_security_incidents | scope, detection, containment, affected versions, user guidance and review; no user list by default |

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

**Retention and recovery:** Prefer no user record. Support requests and delivery metadata use the shortest expert-approved TTL; partner verification/audit is retained; document what cannot be removed from user devices, networks or external providers. Document deletion, export, hold and incident rules before real data. Backups are encrypted, access-controlled and separately retained; restore drills verify relational rows, object hashes, grants, outbox position and search/cache invalidation. Synthetic fixtures use obviously fictitious people/organizations and never simulate production approval.

## 7. Versioned APIs, integrations, events and errors

All new contracts are under `/api/v1`; breaking changes require `/api/v2` or a compatible versioned media/event type. JSON uses stable IDs, ISO-8601 UTC timestamps, explicit locale/time zone and cursor pagination (`items`, `next_cursor`, `has_more`). Mutations require authenticated role where shown, CSRF/origin protection for browser sessions, request-size limits and idempotency/version control.

| Method and path | Authorized role | Request, response and enforcement |
|---|---|---|
| GET /api/v1/support-toolkit/resources | public | user-selected language/region, signed current manifest, no profiling cookie |
| GET /api/v1/support-toolkit/resources/:id | public | approved content, warning, expiry and offline eligibility |
| GET /api/v1/support-toolkit/communication-guides | public | expert-reviewed practices/tool links and limitations |
| GET /api/v1/support-toolkit/partners | public | vetted scope/availability using coarse region |
| POST /api/v1/support-toolkit/support-requests | public/account optional | partner, minimum encrypted payload and consent -> opaque receipt |
| GET /api/v1/support-toolkit/offline-manifest | public | signed manifest, revocations and client compatibility |
| POST /api/v1/admin/support-toolkit/resources/:id/publish | safety reviewer | expert approvals/signature and emergency rollback |
| POST /api/v1/internal/support-toolkit/partner-receipts | vetted partner | signed opaque receipt only |

**Example envelope:** request `{"expected_version":3,"idempotency_key":"uuid","data":{...}}` returns `{"data":{"id":"uuid","state":"...","version":4},"request_id":"uuid"}`. Errors return `{"error":{"code":"FORBIDDEN|VALIDATION_FAILED|NOT_FOUND|CONFLICT|RATE_LIMITED|PROVIDER_UNAVAILABLE","message":"safe text","field_errors":[],"retryable":false},"request_id":"uuid"}` with appropriate 4xx/5xx status. Unauthorized and nonexistent private resources use non-enumerating semantics.

**Events:** `support_toolkit.resource_bundle_published.v1`, `support_toolkit.resource_bundle_revoked.v1`, `support_toolkit.partner_changed.v1`, `support_toolkit.security_advisory.v1`. Envelope: `event_id`, `type`, `occurred_at`, `aggregate_id`, `aggregate_version`, `tenant_id`, optional explicit `storefront_id`, minimal `data`, and `trace_id`. Consumers are idempotent; PII, secrets, free-text case content and inferred faith never enter shared events.

**Integrations:** independently audited communication tools via links/deep links only; vetted support organizations; secure content distribution/signing; optional encrypted referral channels; no ad/analytics SDK. Provider names, data regions, retention, subprocessors, accessibility, sandbox behavior, outage modes, costs and webhook verification must be documented before selection. Public endpoints have route-specific IP/account/device abuse controls that do not block legitimate high-risk access; privileged/admin endpoints have stronger rate limits and reauthentication. Webhooks acknowledge only after durable deduplication.

## 8. Security, privacy, safeguarding, accessibility and compliance

**Module threat model:** Assume hostile networks, compromised/shared devices, coercion, traffic analysis, malicious partners and government/ISP observation. Minimize or eliminate server logs, avoid unique tracking, use signed offline content, compartmentalize partner/request data, provide deniable/neutral presentation only after expert user testing, protect keys, publish realistic limitations and run independent red-team review.

Common controls: OIDC/session security with rotation and revocation; password-established/recent authentication for privileged changes; MFA only through an owner-approved, access-safe enrollment/recovery migration; least privilege and tenant/resource checks; CSRF/origin protection; CSP and security headers; encryption in transit/at rest; managed secrets/KMS; input/output encoding; upload quarantine; dependency/SAST/secret scans; tamper-evident audit; alerting; incident containment, notification and postmortem; tested backup/restore. Never log tokens, passwords, recovery data, payment instruments or sensitive free text.

**AI and human review:** No AI personalization, risk scoring, face/voice analysis, location inference or automated support routing. Translation assistance, if ever used, must be reviewed by qualified humans and cannot send sensitive user content to a model.

No system may infer religion, denomination, disability, diagnosis, family relationship, capacity, protected status, eligibility or permission from name, language, locale, device, content, art, behavior, purchase, donation, prayer or storefront. Explicit voluntary information is purpose-bound, revocable and never reused as authorization or public metadata.

Accessibility release target is WCAG 2.2 AA: semantic headings/landmarks, labels/instructions/errors, keyboard and switch access, logical focus, focus restoration, 44px targets, zoom/reflow to 400%, contrast, text alternatives, captions/transcripts, no color-only meaning, pause/stop for motion, reduced-motion and forced-colors support, accessible authentication, plain language and screen-reader announcements. Test with automated tools plus manual keyboard, VoiceOver and NVDA (or approved equivalents), and representative users where risk warrants.

Legal, canonical, safeguarding, employment, tax, records, privacy, export/sanctions, accessibility and consumer obligations are jurisdiction-specific and require qualified approval; this PRD does not make a legal determination. High-impact denials, routing, identity, safety, faith-content and financial actions retain a named human owner, explanation, correction and appeal.

## 9. Repository mapping, commands, configuration and compatibility

Observed repository baseline is Git `653f187` on `main` with uncommitted release work; this PRD does not claim those changes are committed, deployed or live. Existing paths below were verified. Proposed paths are unique to this module and must be reconciled with concurrent work before implementation.

| Concern | Verified current path | Proposed module path or rule |
|---|---|---|
| Public shell/design | public/index.html, public/site.css, public/store.css, public/logo.png | public/modules/16-persecuted-christians-toolkit/index.html, module.js and module.css; reuse DESIGN.md tokens/assets |
| Public routing/API proxy | public-worker/gallery-worker.js, public-worker/dual-entry-contract.mjs | extend verified allowlist in gallery-worker.js; add public-worker/modules/16-persecuted-christians-toolkit.mjs only if needed; preserve selector/deep links |
| Backend/domain | admin/src/entrypoint.js plus existing admin/src services | admin/src/modules/16-persecuted-christians-toolkit/ with service, policy, repository and event adapter; register explicitly |
| Admin UI | admin/ui/admin.html, admin/ui/admin.js, admin/ui/styles.css | admin/ui/modules/16-persecuted-christians-toolkit/; do not create a second admin/auth stack |
| Authentication | admin/src/auth.js and admin/ui/auth/*; live divergence in DEC-015 | preserve owner flow; general module identity/grants are a separate shared service after approved design |
| Schema/migrations | admin/src/schema.js, admin/migrations/0001…0007 | admin/migrations/<next-sequential>_16_persecuted_christians_toolkit.sql; additive and reversible/roll-forward safe |
| Tests | public-worker/test/, admin/test/, admin/ui/*.test.mjs | public-worker/test/16-persecuted-christians-toolkit.test.mjs; admin/test/modules/16-persecuted-christians-toolkit.test.mjs; admin/ui/modules/16-persecuted-christians-toolkit.test.mjs |
| Evidence/docs | docs/nyahs-ark-release/RELEASE_EVIDENCE/ and ledger | RELEASE_EVIDENCE/PCT-16-*.md; update ledger only with actual evidence |

Package manager is npm with committed lockfiles. Baseline commands: `npm ci`, `npm test`, `npm run test:storefront`, `npm run test:admin`, `npm run deploy:dry`. Do not introduce another framework, database, auth provider, package manager or build system without an approved architecture decision. Keep checkout/provider code capability-gated.

Proposed configuration names: PERSECUTED_CHRISTIANS_TOOLKIT_ENABLED, PCT_RESOURCE_SIGNING_KEY_ID, PCT_RESOURCE_CDN, PCT_SUPPORT_REQUEST_TTL_HOURS, PCT_MINIMAL_LOGGING_MODE. Flags default false in every environment. Secrets are Wrangler/managed-secret bindings, never repository values or public config. Add config validation with safe startup failure. Compatibility: preserve `/`, `/catholic`, `/jewish`, current Catholic legacy catalog/product/cart links, privacy/terms, public API allowlist, separate carts/catalog/search/cache/publication and exact admin owner access.

## 10. Test strategy, source coverage and evidence

All 3 atomic tests `PCT-16-T01`–`PCT-16-T03` are `NOT_STARTED` (not executed). Section 2 is the machine-checkable coverage index: every test must cite its source ID, fixture, route/API/entity/permission, commit, command, result and evidence artifact.

| Suite ID | Required coverage | Release condition |
|---|---|---|
| PCT-16-UNIT | state transitions, validators, policies, calculations, redaction and error mapping | all deterministic branches and illegal transitions pass |
| PCT-16-AUTH | anonymous/self/delegate/tenant/admin matrices; revoked/expired grants; cross-tenant IDOR; DEC-015 owner-login regression | zero unauthorized read/write or owner lockout |
| PCT-16-API | schemas, examples, pagination, idempotency, stale versions, replay, rate limit and provider outage | versioned contract tests pass |
| PCT-16-UI | all routes/states, validation, draft recovery, direct/deep links, back/refresh and no-JS public essentials | supported responsive browsers pass |
| PCT-16-A11Y | axe or equivalent plus keyboard, focus, reflow/zoom, contrast, forced colors, reduced motion, screen readers, captions/transcripts | WCAG 2.2 AA issues resolved or formally blocked |
| PCT-16-SEC | threat cases, CSRF/CSP, upload/malware, secrets/logs, tenant/store isolation, abuse and incident runbook | security review approves |
| PCT-16-MIG | empty/known/unknown/corrupt data, interrupted/idempotent rerun, counts/hashes, rollback/reapply and restore | no loss, inference or cross-scope leakage |
| PCT-16-REG | root selector, left/right brand rules, both storefronts, separate catalogs/search/cache/carts, store switch, legacy/deep links, PRD 05/06/01 regressions | full prior release suite stays green |
| PCT-16-E2E | representative authorized source-feature journeys plus notification/provider failure and human operations | staging evidence and owner acceptance |

Use synthetic data and provider sandboxes. Hardware, identity, payment, legal, safeguarding or partner claims require real approved evidence before production. Performance/load tests set targets from measured traffic and operational needs, then prove p95 latency, queue lag, backpressure and recovery; this PRD does not invent numbers. A passing test is not deployment evidence.

## 11. Deployment, observability, rollback and release evidence

Environments are local -> test -> isolated staging -> production. The feature flag `PERSECUTED_CHRISTIANS_TOOLKIT_ENABLED` stays false by default. CI runs lockfile install, lint/type/schema checks available in the repo, unit/contract/integration/UI/accessibility/security suites, migration dry run and `npm run deploy:dry`. Staging uses synthetic/provider-sandbox data and separate keys/queues/buckets/indexes.

Before cutover: dependencies are LIVE_VERIFIED; owner-admin login/recovery is reconciled to DEC-015; migrations/backups/restore and rollback are rehearsed; routes/deep links/store isolation pass; policies, translations, content, providers, operators, support and incident owners are approved; dashboards/alerts/runbooks exist; evidence records exact commit, config names (not values), migration IDs, commands/results, URLs and reviewers.

Cutover is a controlled flag enable for approved cohorts/tenants, then production smoke tests and observation. Abort for owner-access failure, authorization leak, data loss/corruption, wrong-store exposure, unsafe guidance/content, migration mismatch, provider signature/reconciliation failure, severe accessibility regression or unowned alert. Rollback disables the flag/routes/jobs, restores the prior worker build, stops new writes safely, drains/quarantines events, invalidates exact caches/indexes and restores only from a verified backup when roll-forward cannot repair; immutable audit/financial/evidence history is preserved.

Observability: request/trace IDs, safe structured logs, auth denials, state-transition failures, queue depth/age/dead letters, provider failures, notification delivery, cache/index version, migration/restore status and module-specific safety indicators. No sensitive content or inferred faith in logs/metrics. Release evidence belongs under `docs/nyahs-ark-release/RELEASE_EVIDENCE/PCT-16-*.md`; the ledger changes only after evidence exists.

This PRD authorizes no DNS, provider purchase, secret creation, migration execution, production deploy, real-user onboarding, credential change or live message/payment. Such operations need separate explicit authority and the shared release gate.

## 12. Native mobile, desktop and future integrations

**Web phase:** implement the complete responsive web workflow only in the approved sequence. An installable PWA/offline behavior is included only where a source feature or safety design explicitly requires it; offline data is minimized, encrypted where supported, revocable and conflict-tested.

**Native mobile phase:** after every Part I web module is released and verified, create shared iOS/Android clients that consume the same versioned APIs, events and permission rules. Native work may add verified push, camera/file/device capabilities and secure local storage, but cannot fork data truth, relax grants, infer store/religion or omit source features. App-store privacy disclosures, deep/universal links, accessibility, background limits, offline conflict and notification safety need separate evidence.

**Desktop phase:** macOS/Windows follows mobile and reuses the same contracts. Desktop may add managed-device/file workflows only after threat modeling; no local admin bypass or embedded secret. Future integration boundaries are those in Section 7 and remain provider-adapter interfaces behind flags. No native/desktop implementation is claimed by this document.

## 13. Dependency-ordered implementation work packages

Every package is independently testable and remains blocked until its dependencies and authorization are satisfied. Paths are proposed from the verified current repository and must be re-inventoried at package start. Prohibitions for every package: do not edit `docs/nyahs-ark-release/source/`; do not change credentials, DNS or production data; do not deploy; do not fabricate approvals/content/inventory/provider success; do not weaken selector, catalog, cart, auth or deep-link guarantees.

| Package | Objective | Exact instructions, paths, commands, expected result, compatibility and evidence |
|---|---|---|
| PCT-16-WP01 | Dependency gate and contract inventory | Verify PRD 15 Catholic Cybersecurity Coach LIVE_VERIFIED; reconcile Git/worktree/live routes, DEC-015 auth, shared identity/grants, data/providers/policies; freeze source trace and threat model. Paths: docs/nyahs-ark-release, package.json, wrangler.jsonc. Commands: npm ci; npm test. Expected: reproducible green baseline or explicit BLOCKED report. No schema/code mutation. Evidence: PCT-16-WP01.md. |
| PCT-16-WP02 | Data, authorization and core service | Add mapped shared grants plus module entities/services under public/modules/16-persecuted-christians-toolkit/, admin/src/modules/16-persecuted-christians-toolkit/, admin/ui/modules/16-persecuted-christians-toolkit/ and one next-sequential additive migration; implement state/integrity/idempotency/outbox and Section 7 core APIs. Command: npm run test:admin. Expected: unit/auth/API/migration tests pass. Rollback: flag off plus tested down/roll-forward plan; preserve old data. Evidence: PCT-16-WP02.md. |
| PCT-16-WP03 | Complete responsive frontend and direct links | Implement every Section 4 route/state/field using DESIGN.md; direct/deep links bypass selector, sign-in return is stable, accessibility/localization/no-JS essentials pass. Paths: public/modules/16-persecuted-christians-toolkit/ and admin/ui/modules/16-persecuted-christians-toolkit/. Commands: npm run test:storefront; npm run test:admin. Expected: source-feature UI tests and manual a11y evidence. Evidence: PCT-16-WP03.md. |
| PCT-16-WP04 | Integrations, events, jobs and operations | Implement approved adapters only, signed webhooks/events, queues/dead letters, notifications, human review and failure/reconciliation states. Paths: admin/src/modules/16-persecuted-christians-toolkit/ and provider adapters after inventory. Command: npm test. Expected: sandbox success/failure/replay/outage tests; no live provider action. Evidence: PCT-16-WP04.md. |
| PCT-16-WP05 | Migration, security, accessibility and regression gate | Run all PCT-16-T source tests plus AUTH/API/UI/A11Y/SEC/MIG/REG; exercise known/unknown/interrupted migration, restore, rollback/reapply, selector/both stores/separate carts/catalogs and every module deep link. Commands: npm test; npm run deploy:dry. Expected: zero unexplained failures and reviewed evidence; otherwise BLOCKED. Evidence: PCT-16-WP05.md. |
| PCT-16-WP06 | Authorized staging, cutover and live verification | Only after explicit owner/release approval: deploy exact reviewed commit to isolated staging, complete operator/policy/provider/content approval, production backup and abort rehearsal; then controlled production enable and smoke/monitoring. Expected: actual URL/commit/config/migration/reviewer evidence and status progression TESTED -> STAGING_VERIFIED -> RELEASE_APPROVED -> LIVE_VERIFIED. Roll back on Section 11 abort. Evidence: PCT-16-WP06.md. |

Package order is strict: PCT-16-WP01 -> WP02 -> WP03 -> WP04 -> WP05 -> WP06. A package can move only with its own evidence and ledger update. PRD 17 Volunteer Compliance remains dependency-gated until this module is `LIVE_VERIFIED`.

## 14. Release decision, ledger handoff, blockers and next action

| Field | Decision |
|---|---|
| Specification status | NOT_STARTED — primary PRD prepared; no implementation or test execution claimed |
| Current release ledger status | NOT_STARTED |
| Implementation release decision | NOT_STARTED / NO-GO until dependency and package gates are satisfied |
| Drafting authority | Latest owner request authorizes preparation of all 50 separate PRDs; it does not authorize implementation |
| Primary dependency | PRD 15 Catholic Cybersecurity Coach must be LIVE_VERIFIED; PRD 05 dual-entry/common-commerce obligations and prior regressions must remain verified |
| Known blockers | Current ledger still has PRD 05 work active and PRDs 06/01 and later modules not live; live/admin auth must be reconciled per DEC-015; operational owners, policies, provider/hardware/content/translation approvals and staging evidence are not established |
| Evidence available | This PRD and exact source inventory only; no module code, migration, test, staging, production or live-user evidence |
| Approvals still required | Owner package authorization; security/privacy/accessibility; domain/faith/content; legal/safeguarding where applicable; provider/operations; staging and production release |
| Next action | PCT-16-WP01 only after dependencies are met and explicitly authorized; otherwise keep NOT_STARTED |
| Next numbered concept | PRD 17 Volunteer Compliance remains specification-only and dependency-gated |

Assumptions: the verified current repository remains the implementation base; shared primitives will be extended rather than replaced; source_50_concepts.json remains the content authority; exact operational targets, providers and jurisdictions will be decided with evidence. Any contradiction with newer owner instruction, live-state verification or qualified review becomes a recorded decision/blocker, not a silent assumption.

Owner handoff: this file is a complete primary specification for concept 16 and preserves every exact user-facing source statement. It deliberately does not mark any feature implemented, tested, staged, approved or live. The release ledger should remain `NOT_STARTED` until authorized work produces package evidence.

