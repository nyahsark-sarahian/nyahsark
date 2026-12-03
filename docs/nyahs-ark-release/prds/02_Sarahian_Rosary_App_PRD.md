# PRD 02 | Sarahian Rosary App
Version 1.0, specification status `NOT_STARTED`, December 2, 2026

## 1. Product definition, scope, goals and outcomes

**Decision:** prepare the complete primary specification now under the owner’s latest authorization to prepare all 50 PRDs. This authorizes documentation only. It does not authorize implementation, migration, provider setup, deployment, production data access or a status change.

**Source authority:** `work/source_50_concepts.json`, derived from `C:\Users\Mark Anthony Grishaj\OneDrive\Desktop\Nyahs_Ark_Complete_Logo_Package\Website and App\NyahsArk Website and App Idea.docx` with SHA-256 `584693c3198d60cab9eacfe4afaff9805e8c66f4e2b23f3b86982fb276ceb739`. Exact source title: “Sarahian Rosary App.” Part: “Part I — Principal Applications.” Section: “User-facing features.” Source locator: title paragraph[43], section paragraph[45], feature paragraphs[46–65], all zero-based. This PRD assigns one stable atomic requirement to each of the 20 exact source statements; no source statement is optional or merged.

**Purpose:** Deliver a Catholic Rosary companion that links supported Sarahian Rosary hardware to guided prayer, coordinated prayer participation, groups, reminders, device controls and diagnostics, and approved donation or memorial journeys.

**Audience:** individual Catholic users, parish and religious-organization group coordinators, authorized prayer-session moderators, device-support staff, and module administrators.

**Goals and measurable outcomes:** every source feature is usable end to end by its authorized persona; authorization and tenant-isolation tests have zero known bypasses; keyboard and representative screen-reader journeys meet WCAG 2.2 AA; direct/deep links resolve without a selector loop; state changes are auditable and idempotent; notifications and external-provider failures degrade safely; migration/restore/rollback exercises succeed; operational targets are approved before release rather than invented here.

**Included:** account-linked Rosary registration, guided mysteries and illuminated-bead progress, supported device synchronization and controls, reminders, private and organizational groups, privacy-preserving participation counts, offline prayer, diagnostics, memorials, donations through approved Offertory interfaces, notification preferences, multilingual UI, and accessibility.

**Excluded:** unverified hardware or firmware claims; safety-critical or emergency guarantees; inferred religion or location; raw payment handling; public individual prayer histories; medical claims; and any device capability not proven against supported hardware and firmware.

**Dependencies and phase:** Part I web after PRD 01 is LIVE_VERIFIED; responsive/PWA web first, native iOS/Android only after all Part I web releases, desktop later. Implementation is dependency-gated on PRD 01 Offertory being `LIVE_VERIFIED`, PRD 05 shared commerce/dual-entry obligations remaining verified, and every earlier module in the approved 05 -> 06 -> 01 -> 02 -> 03 -> 04 -> 07 -> 08 -> 09 -> 10… sequence meeting its gate. Drafting this PRD does not bypass those gates.

**Faith/storefront boundary:** Catholic prayer module. A direct Rosary deep link bypasses the root selector without changing the account’s religion or storefront. Storefront choice is never used to infer prayer eligibility. The root `/` remains the neutral dual-faith selector; the complete left lockup is not mirrored, only the separately approved right emblem may mirror, and text is never mirrored. Hebrew/Yiddish content requires native review, preserves combining marks and direction, and works without JavaScript and with reduced motion.

**Current clarification:** Hardware-dependent behavior remains engineering-gated. A supported capability matrix must name device model, firmware, transport, browser/native support, and fallback before any device claim is released.

## 2. Atomic source-feature traceability and acceptance

Source IDs `SRC-02-F001` through `SRC-02-F020` are the exact governing atomic IDs. Module aliases `ROS-02-SF01` through `ROS-02-SF20` remain secondary implementation/test references. All are source-required P0 for this module’s eventual release. Each row binds the exact source wording and locator to behavior, acceptance, screen, versioned API, entity, permission, package and test.

| Source feature ID | Exact source feature | Exact source locator | Priority | Behavior and acceptance | Screens, API, data, permission, package and test |
|---|---|---|---|---|---|
| SRC-02-F001 | Create an individual account. | DOCX p46 (paragraph 46, zero-based); Part I — Principal Applications; No. 2; User-facing features; source_50_concepts.json concepts[number=2].user_facing_functions[0] | P0 source-required | Authorized Rosary participant can create an individual account via `/rosary`. Success persists or derives `accounts` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/accounts/me`; permission `account:self`; ROS-02-WP02; test `ROS-02-T01` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-02-F002 | Register and connect a physical Sarahian Rosary. | DOCX p47 (paragraph 47, zero-based); Part I — Principal Applications; No. 2; User-facing features; source_50_concepts.json concepts[number=2].user_facing_functions[1] | P0 source-required | Authorized Rosary participant can register and connect a physical Sarahian Rosary via `/rosary/devices`. Success persists or derives `rosary_devices` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/rosary/devices`; permission `rosary:device:self`; ROS-02-WP02; test `ROS-02-T02` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-02-F003 | Participate in guided Rosary prayer. | DOCX p48 (paragraph 48, zero-based); Part I — Principal Applications; No. 2; User-facing features; source_50_concepts.json concepts[number=2].user_facing_functions[2] | P0 source-required | Authorized Rosary participant can participate in guided Rosary prayer via `/rosary/pray`. Success persists or derives `rosary_prayer_sessions` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/rosary/prayer-sessions`; permission `rosary:pray:self`; ROS-02-WP03; test `ROS-02-T03` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-02-F004 | Select the appropriate Rosary mysteries. | DOCX p49 (paragraph 49, zero-based); Part I — Principal Applications; No. 2; User-facing features; source_50_concepts.json concepts[number=2].user_facing_functions[3] | P0 source-required | Authorized Rosary participant can select the appropriate Rosary mysteries via `/rosary/pray`. Success persists or derives `rosary_prayer_sessions` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/rosary/prayer-sessions`; permission `rosary:pray:self`; ROS-02-WP03; test `ROS-02-T04` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-02-F005 | Follow illuminated beads during prayer. | DOCX p50 (paragraph 50, zero-based); Part I — Principal Applications; No. 2; User-facing features; source_50_concepts.json concepts[number=2].user_facing_functions[4] | P0 source-required | Authorized Rosary participant can follow illuminated beads during prayer via `/rosary/pray`. Success persists or derives `rosary_prayer_sessions` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/rosary/prayer-sessions`; permission `rosary:pray:self`; ROS-02-WP03; test `ROS-02-T05` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-02-F006 | Synchronize compatible physical Rosaries with the application. | DOCX p51 (paragraph 51, zero-based); Part I — Principal Applications; No. 2; User-facing features; source_50_concepts.json concepts[number=2].user_facing_functions[5] | P0 source-required | Authorized Rosary participant can synchronize compatible physical Rosaries with the application via `/rosary/devices`. Success persists or derives `rosary_devices` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/rosary/devices`; permission `rosary:device:self`; ROS-02-WP02; test `ROS-02-T06` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-02-F007 | Receive scheduled prayer reminders. | DOCX p52 (paragraph 52, zero-based); Part I — Principal Applications; No. 2; User-facing features; source_50_concepts.json concepts[number=2].user_facing_functions[6] | P0 source-required | Authorized Rosary participant can receive scheduled prayer reminders via `/rosary/settings`. Success persists or derives `rosary_reminders` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/rosary/preferences`; permission `rosary:preference:self`; ROS-02-WP03; test `ROS-02-T07` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-02-F008 | Participate in coordinated international prayer sessions. | DOCX p53 (paragraph 53, zero-based); Part I — Principal Applications; No. 2; User-facing features; source_50_concepts.json concepts[number=2].user_facing_functions[7] | P0 source-required | Authorized Rosary participant can participate in coordinated international prayer sessions via `/rosary/live`. Success persists or derives `rosary_coordinated_sessions` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/rosary/coordinated-sessions`; permission `rosary:session:join`; ROS-02-WP04; test `ROS-02-T08` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-02-F009 | Join parish and religious organization prayer groups. | DOCX p54 (paragraph 54, zero-based); Part I — Principal Applications; No. 2; User-facing features; source_50_concepts.json concepts[number=2].user_facing_functions[8] | P0 source-required | Authorized Rosary participant can join parish and religious organization prayer groups via `/rosary/groups`. Success persists or derives `rosary_groups` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/rosary/groups`; permission `rosary:group:scoped`; ROS-02-WP03; test `ROS-02-T09` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-02-F010 | Establish private prayer groups. | DOCX p55 (paragraph 55, zero-based); Part I — Principal Applications; No. 2; User-facing features; source_50_concepts.json concepts[number=2].user_facing_functions[9] | P0 source-required | Authorized Rosary participant can establish private prayer groups via `/rosary/groups`. Success persists or derives `rosary_groups` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/rosary/groups`; permission `rosary:group:scoped`; ROS-02-WP03; test `ROS-02-T10` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-02-F011 | View worldwide active prayer participation. | DOCX p56 (paragraph 56, zero-based); Part I — Principal Applications; No. 2; User-facing features; source_50_concepts.json concepts[number=2].user_facing_functions[10] | P0 source-required | Authorized Rosary participant can view worldwide active prayer participation via `/rosary/live`. Success persists or derives `rosary_coordinated_sessions` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/rosary/coordinated-sessions`; permission `rosary:session:join`; ROS-02-WP04; test `ROS-02-T11` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-02-F012 | Retrieve worldwide participation counts through supported crucifix interactions. | DOCX p57 (paragraph 57, zero-based); Part I — Principal Applications; No. 2; User-facing features; source_50_concepts.json concepts[number=2].user_facing_functions[11] | P0 source-required | Authorized Rosary participant can retrieve worldwide participation counts through supported crucifix interactions via `/rosary/live`. Success persists or derives `rosary_coordinated_sessions` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/rosary/coordinated-sessions`; permission `rosary:session:join`; ROS-02-WP04; test `ROS-02-T12` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-02-F013 | Control supported lighting functions. | DOCX p58 (paragraph 58, zero-based); Part I — Principal Applications; No. 2; User-facing features; source_50_concepts.json concepts[number=2].user_facing_functions[12] | P0 source-required | Authorized Rosary participant can control supported lighting functions via `/rosary/devices`. Success persists or derives `rosary_devices` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/rosary/devices`; permission `rosary:device:self`; ROS-02-WP02; test `ROS-02-T13` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-02-F014 | Monitor device connectivity and status. | DOCX p59 (paragraph 59, zero-based); Part I — Principal Applications; No. 2; User-facing features; source_50_concepts.json concepts[number=2].user_facing_functions[13] | P0 source-required | Authorized Rosary participant can monitor device connectivity and status via `/rosary/devices`. Success persists or derives `rosary_devices` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/rosary/devices`; permission `rosary:device:self`; ROS-02-WP02; test `ROS-02-T14` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-02-F015 | Receive device maintenance and diagnostic notifications. | DOCX p60 (paragraph 60, zero-based); Part I — Principal Applications; No. 2; User-facing features; source_50_concepts.json concepts[number=2].user_facing_functions[14] | P0 source-required | Authorized Rosary participant can receive device maintenance and diagnostic notifications via `/rosary/devices`. Success persists or derives `rosary_devices` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/rosary/devices`; permission `rosary:device:self`; ROS-02-WP02; test `ROS-02-T15` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-02-F016 | Manage registered Rosaries. | DOCX p61 (paragraph 61, zero-based); Part I — Principal Applications; No. 2; User-facing features; source_50_concepts.json concepts[number=2].user_facing_functions[15] | P0 source-required | Authorized Rosary participant can manage registered Rosaries via `/rosary/devices`. Success persists or derives `rosary_devices` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/rosary/devices`; permission `rosary:device:self`; ROS-02-WP02; test `ROS-02-T16` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-02-F017 | Access supported offline prayer functionality. | DOCX p62 (paragraph 62, zero-based); Part I — Principal Applications; No. 2; User-facing features; source_50_concepts.json concepts[number=2].user_facing_functions[16] | P0 source-required | Authorized Rosary participant can access supported offline prayer functionality via `/rosary/pray`. Success persists or derives `rosary_prayer_sessions` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/rosary/prayer-sessions`; permission `rosary:pray:self`; ROS-02-WP03; test `ROS-02-T17` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-02-F018 | Participate in donation and memorial programs. | DOCX p63 (paragraph 63, zero-based); Part I — Principal Applications; No. 2; User-facing features; source_50_concepts.json concepts[number=2].user_facing_functions[17] | P0 source-required | Authorized Rosary participant can participate in donation and memorial programs via `/rosary/memorials`. Success persists or derives `rosary_memorial_intents` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/rosary/memorial-intents`; permission `rosary:memorial:self`; ROS-02-WP04; test `ROS-02-T18` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-02-F019 | Manage notification preferences. | DOCX p64 (paragraph 64, zero-based); Part I — Principal Applications; No. 2; User-facing features; source_50_concepts.json concepts[number=2].user_facing_functions[18] | P0 source-required | Authorized Rosary participant can manage notification preferences via `/rosary/settings`. Success persists or derives `rosary_reminders` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/rosary/preferences`; permission `rosary:preference:self`; ROS-02-WP03; test `ROS-02-T19` (happy path, validation, denial, retry/idempotency and accessibility). |
| SRC-02-F020 | Access multilingual and accessible interfaces. | DOCX p65 (paragraph 65, zero-based); Part I — Principal Applications; No. 2; User-facing features; source_50_concepts.json concepts[number=2].user_facing_functions[19] | P0 source-required | Authorized Rosary participant can access multilingual and accessible interfaces via `/rosary/settings`. Success persists or derives `notification_preferences` and returns an auditable, accessible result; invalid, unauthorized, stale or duplicate attempts return a typed error with no partial state. | API `/api/v1/rosary/preferences`; permission `rosary:preference:self`; ROS-02-WP03; test `ROS-02-T20` (happy path, validation, denial, retry/idempotency and accessibility). |

Traceability rule: changing source wording, dropping a row, reusing an ID for a different behavior, or marking a test complete without evidence requires an explicit owner-approved revision. Enabling controls may be added with `EN-*` IDs but may not substitute for these source features.

## 3. Personas, organizations, tenancy, roles, permissions and consent

Use the shared account/organization identity contract, but issue separate module grants. One account may hold different roles in different organizations and modules; a store selection, surname, locale, prayer, donation, family, disability, support request or content choice never grants a role or establishes religion. Public, authenticated-self, delegated, organization-scoped and privileged-admin access are distinct.

| Role | Allowed | Explicitly denied |
|---|---|---|
| Public visitor | read approved module information and accessibility/help content | view prayer history, devices, groups, memorial details, or participation at individual granularity |
| Rosary participant | manage own devices, prayer sessions, reminders, memberships, preferences, and permitted memorial/donation actions | control another user’s device or view another user’s private prayer record |
| Group coordinator | manage a specifically delegated parish/private group and scheduled sessions | browse members or groups outside the delegated organization |
| Prayer moderator | operate an assigned coordinated session and publish approved aggregate status | identify individual participants from the public aggregate |
| Device support | view scoped diagnostics after user consent and record support actions | read prayer content, donation data, or unrelated account data |
| Module administrator | manage approved mysteries/content, capabilities, moderation policy and audits | change owner credentials or gain unrelated module/store permissions |

Every private row carries the applicable tenant/resource context and is authorized server-side by action, resource, organization, relationship, scope, expiry and status. Invitations and delegation are `INVITED -> ACTIVE -> REVOKED/EXPIRED`; revocation immediately blocks new reads/writes and invalidates outstanding links/tokens. Consent records include purpose, subject, controller, version, scope, granted/withdrawn time and evidence. Assisted actions record both subject and actor. Public projections are allowlists, never joins over private tables.

Preserve the existing owner-admin boundary. The current tracked admin login is not a general member identity service. DEC-015 establishes that the live admin is an email-only flow deployed from an uncommitted worktree, while tracked `main` can reintroduce an obsolete alias/hard-coded recovery behavior. Before any admin-affecting deploy, faithfully reconcile the live flow, preserve approved subjects/recovery, test owner access, and do not reset credentials or silently deploy the unmerged TOTP proposal.

## 4. Complete frontend: routes, screens, fields, states and workflows

| Route or screen | Required interface and behavior |
|---|---|
| /rosary | module landing and signed-in dashboard; next prayer, device state, reminders, groups, help |
| /rosary/pray | mystery selector, bead-by-bead guided prayer, illuminated progress, offline-safe checkpoint and resume |
| /rosary/live | coordinated session directory/join flow and coarse worldwide active-participation totals |
| /rosary/groups | parish/religious-organization memberships, private groups, invitations, schedules and privacy controls |
| /rosary/devices | register, pair, name, inspect, diagnose, update capability status and revoke a physical Rosary |
| /rosary/memorials | approved memorial program and Offertory donation handoff with explicit consent and receipt return |
| /rosary/settings | language, accessibility, reminders, notification channels, privacy and offline-data controls |
| /admin/modules/rosary | capability registry, approved prayer content, aggregate/moderation operations, support queue and audit |

**Fields and validation:** device serial or claim code, capability/firmware version, explicit pairing confirmation, selected mysteries, prayer locale, group invitation, session time zone, reminder schedule, notification channel, privacy level, memorial consent, donation handoff reference, and accessible display/audio preferences. Never collect religion as a derived field. Required fields are marked in text; validation is inline plus a summary; drafts survive recoverable failures where safe; destructive actions require clear scope and confirmation; dates show time zone; money uses currency/minor units; no control relies on color, hover, drag, animation or sound alone.

Every screen implements `loading`, `empty`, `validation_error`, `saving/queued`, `success`, `permission_denied`, `session_expired`, `stale_version/conflict`, `provider_unavailable`, `offline where supported` and `retry` states. A denial does not reveal whether an unauthorized resource exists. State-machine labels in Section 5 appear in plain language with the next valid action.

Navigation keeps the canonical module URL and query/fragment on sign-in return; direct and legacy links bypass `/`; back/refresh never silently repeats a mutation; cross-store links carry an explicit immutable storefront context only when a commerce operation requires it. A missing store context fails closed instead of using locale, referrer, account or prior store. Store switch never merges carts, drafts or module permissions.

Apply `DESIGN.md`: pink-led tokens (`#fff7fb`, `#fff0f6`, wine/rose/plum accents), Georgia/Times public typography, Arial/system utility typography, preserved `public/logo.png`, visible `#8a1d54` focus, 44px minimum targets, forced-colors support, reduced motion and no text mirroring. Public informational essentials have a no-JavaScript path; authenticated mutations show an accessible fallback/contact. Localization externalizes strings; RTL is structural, not a mirrored screenshot. Responsive web supports narrow mobile through desktop without hiding essential actions.

## 5. Backend services, state machines, business rules, jobs and failure handling

| Service | Responsibility |
|---|---|
| Rosary application service | accounts, sessions, mysteries, groups, reminders, memorial references and privacy policy |
| Device registry and command broker | ownership claims, capability negotiation, signed commands, acknowledgements, diagnostics and revocation |
| Coordinated-prayer service | session schedule, membership, presence leases and privacy-preserving aggregates |
| Notification/offline sync service | bounded retries, local checkpoint reconciliation and explicit notification preferences |
| Offertory adapter | approved donation/memorial intent handoff; no card data or payment state is invented here |

| Domain object | Allowed state model |
|---|---|
| Device | UNREGISTERED -> CLAIM_PENDING -> PAIRED -> ACTIVE; SUSPENDED, OFFLINE, REVOKED and SUPPORT_REQUIRED are explicit |
| Prayer session | DRAFT -> ACTIVE -> PAUSED -> COMPLETED; ABANDONED preserves only approved minimal history |
| Coordinated session | SCHEDULED -> OPEN -> ACTIVE -> CLOSED; CANCELLED and MODERATION_HOLD require reasons |
| Group membership | INVITED -> ACTIVE -> LEFT/REVOKED/EXPIRED |
| Device command | QUEUED -> SENT -> ACKNOWLEDGED/FAILED/EXPIRED; retries keep one idempotency key |

**Domain rules:** A device claim requires physical proof plus the authenticated owner. Commands are capability-checked, signed, time-bounded and replay-resistant. Presence uses expiring leases and publishes thresholded/coarsened totals only; no public map of individuals. Offline prayer checkpoints are encrypted where supported, minimize content, and merge by version without duplicating completions. Donation and memorial payment status comes only from PRD 01’s verified event, never from a client callback.

**Concurrency and idempotency:** every mutation accepts `Idempotency-Key` and/or `expected_version`; keys are scoped to actor, operation and resource and retain the canonical response. Database constraints guard illegal transitions. At-least-once events use a transactional outbox and consumer deduplication. Compare-and-swap prevents lost updates. External callbacks are signature-, timestamp- and replay-verified. Partial provider success moves to a review/reconciliation state; it never fabricates success.

**Jobs and queues:** reminder dispatch; coordinated-session open/close; expired-presence cleanup; command retry/expiry; diagnostic-threshold alerts; capability-registry refresh; consent-withdrawal cleanup; aggregate recomputation; notification dead-letter review. Jobs use bounded exponential retry, dead-letter queues, observable attempt IDs and human runbooks. No job expands authorization or crosses storefront/tenant boundaries. Scale by tenant/resource indexes, cursor pagination, bounded uploads, cache keys including tenant/storefront/version, aggregate rather than individual public data, and backpressure; do not add a second platform stack.

## 6. Database, storage, migration, retention and recovery

The following is a proposed additive schema to be mapped onto verified shared accounts, organizations, grants, audit, outbox and idempotency primitives. Names may change only through a recorded mapping decision; semantics and constraints may not be weakened.

| Entity | Required fields, keys and constraints |
|---|---|
| rosary_devices | id, owner_account_id, claim_hash, model, firmware_version, capability_version, status, public_key, paired_at, revoked_at; unique active claim |
| rosary_device_pairings | device_id, account_id, proof_nonce_hash, transport, capability_snapshot, state, expires_at, version |
| rosary_device_commands | device_id, command_type, sanitized payload, idempotency_key, state, sent/ack/expiry timestamps; unique device+key |
| rosary_prayer_sessions | account_id, mystery_set_version, locale, state, started/completed timestamps, checkpoint_version, offline_sync_version |
| rosary_groups / rosary_group_memberships | organization/private-group owner, visibility, invitation, role, status, expiry; tenant-scoped uniqueness |
| rosary_coordinated_sessions / rosary_presence_leases | schedule, moderator, region bucket, state; opaque presence, expiry and deduplicated participation |
| rosary_reminders / notification_preferences | owner, schedule, timezone, channel, consent and quiet hours |
| rosary_device_diagnostics | device, capability-safe code, severity, observed_at, resolution; no prayer content |
| rosary_memorial_intents | owner, memorial text/privacy, consent version, offertory_intent_id, status; payment facts referenced, not copied |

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

**Retention and recovery:** Keep device ownership/audit while active plus approved legal period; minimize individual prayer detail and allow user deletion/export subject to legitimate audit; aggregate counts must not be reversible. Document deletion, export, hold and incident rules before real data. Backups are encrypted, access-controlled and separately retained; restore drills verify relational rows, object hashes, grants, outbox position and search/cache invalidation. Synthetic fixtures use obviously fictitious people/organizations and never simulate production approval.

## 7. Versioned APIs, integrations, events and errors

All new contracts are under `/api/v1`; breaking changes require `/api/v2` or a compatible versioned media/event type. JSON uses stable IDs, ISO-8601 UTC timestamps, explicit locale/time zone and cursor pagination (`items`, `next_cursor`, `has_more`). Mutations require authenticated role where shown, CSRF/origin protection for browser sessions, request-size limits and idempotency/version control.

| Method and path | Authorized role | Request, response and enforcement |
|---|---|---|
| POST /api/v1/rosary/devices/claims | participant | claim_code, proof and capability -> CLAIM_PENDING/PAIRED; 409 duplicate; rate-limited |
| GET /api/v1/rosary/devices; DELETE /api/v1/rosary/devices/:id | owner | paginated own devices; revoke invalidates commands and support access |
| POST /api/v1/rosary/devices/:id/commands | owner | capability-checked command with Idempotency-Key -> queued command |
| POST /api/v1/rosary/prayer-sessions; PATCH /api/v1/rosary/prayer-sessions/:id | participant | start/checkpoint/pause/complete with expected_version; offline-safe conflict response |
| GET/POST /api/v1/rosary/groups; POST /api/v1/rosary/groups/:id/invitations | participant/coordinator | tenant-scoped membership and invitation operations |
| GET/POST /api/v1/rosary/coordinated-sessions; PUT /api/v1/rosary/coordinated-sessions/:id/presence | participant/moderator | schedule/join and expiring opaque presence; public response is aggregate only |
| GET /api/v1/rosary/participation/aggregate | public | thresholded current count, timestamp and precision; no member identifiers |
| POST /api/v1/rosary/memorial-intents | participant | consent-bound memorial plus Offertory handoff; no direct payment fields |
| GET/PATCH /api/v1/rosary/preferences | participant | reminders, notifications, language, accessibility and privacy |

**Example envelope:** request `{"expected_version":3,"idempotency_key":"uuid","data":{...}}` returns `{"data":{"id":"uuid","state":"...","version":4},"request_id":"uuid"}`. Errors return `{"error":{"code":"FORBIDDEN|VALIDATION_FAILED|NOT_FOUND|CONFLICT|RATE_LIMITED|PROVIDER_UNAVAILABLE","message":"safe text","field_errors":[],"retryable":false},"request_id":"uuid"}` with appropriate 4xx/5xx status. Unauthorized and nonexistent private resources use non-enumerating semantics.

**Events:** `rosary.device_paired.v1`, `rosary.device_revoked.v1`, `rosary.prayer_completed.v1`, `rosary.group_membership_changed.v1`, `rosary.coordinated_session_changed.v1`, `rosary.memorial_intent_created.v1`. Envelope: `event_id`, `type`, `occurred_at`, `aggregate_id`, `aggregate_version`, `tenant_id`, optional explicit `storefront_id`, minimal `data`, and `trace_id`. Consumers are idempotent; PII, secrets, free-text case content and inferred faith never enter shared events.

**Integrations:** supported Sarahian hardware/firmware capability adapter; web transport only where browser support is proven; native BLE/NFC later; shared identity; notification provider; PRD 01 Offertory donation interface. Provider names, data regions, retention, subprocessors, accessibility, sandbox behavior, outage modes, costs and webhook verification must be documented before selection. Public endpoints have route-specific IP/account/device abuse controls that do not block legitimate high-risk access; privileged/admin endpoints have stronger rate limits and reauthentication. Webhooks acknowledge only after durable deduplication.

## 8. Security, privacy, safeguarding, accessibility and compliance

**Module threat model:** Threats include device-claim theft, command replay, malicious firmware identity, presence stalking, group-invitation abuse, notification leakage and false payment callbacks. Use per-device keys, nonce/expiry verification, consented diagnostics, opaque identifiers, coarse aggregates, signed firmware/capability metadata and human support escalation.

Common controls: OIDC/session security with rotation and revocation; password-established/recent authentication for privileged changes; MFA only through an owner-approved, access-safe enrollment/recovery migration; least privilege and tenant/resource checks; CSRF/origin protection; CSP and security headers; encryption in transit/at rest; managed secrets/KMS; input/output encoding; upload quarantine; dependency/SAST/secret scans; tamper-evident audit; alerting; incident containment, notification and postmortem; tested backup/restore. Never log tokens, passwords, recovery data, payment instruments or sensitive free text.

**AI and human review:** No AI is required for prayer, device control or participation counts. Any later prayer-content assistant requires a separate grounded-content policy and Church-authorized human review.

No system may infer religion, denomination, disability, diagnosis, family relationship, capacity, protected status, eligibility or permission from name, language, locale, device, content, art, behavior, purchase, donation, prayer or storefront. Explicit voluntary information is purpose-bound, revocable and never reused as authorization or public metadata.

Accessibility release target is WCAG 2.2 AA: semantic headings/landmarks, labels/instructions/errors, keyboard and switch access, logical focus, focus restoration, 44px targets, zoom/reflow to 400%, contrast, text alternatives, captions/transcripts, no color-only meaning, pause/stop for motion, reduced-motion and forced-colors support, accessible authentication, plain language and screen-reader announcements. Test with automated tools plus manual keyboard, VoiceOver and NVDA (or approved equivalents), and representative users where risk warrants.

Legal, canonical, safeguarding, employment, tax, records, privacy, export/sanctions, accessibility and consumer obligations are jurisdiction-specific and require qualified approval; this PRD does not make a legal determination. High-impact denials, routing, identity, safety, faith-content and financial actions retain a named human owner, explanation, correction and appeal.

## 9. Repository mapping, commands, configuration and compatibility

Observed repository baseline is Git `653f187` on `main` with uncommitted release work; this PRD does not claim those changes are committed, deployed or live. Existing paths below were verified. Proposed paths are unique to this module and must be reconciled with concurrent work before implementation.

| Concern | Verified current path | Proposed module path or rule |
|---|---|---|
| Public shell/design | public/index.html, public/site.css, public/store.css, public/logo.png | public/modules/02-sarahian-rosary/index.html, module.js and module.css; reuse DESIGN.md tokens/assets |
| Public routing/API proxy | public-worker/gallery-worker.js, public-worker/dual-entry-contract.mjs | extend verified allowlist in gallery-worker.js; add public-worker/modules/02-sarahian-rosary.mjs only if needed; preserve selector/deep links |
| Backend/domain | admin/src/entrypoint.js plus existing admin/src services | admin/src/modules/02-sarahian-rosary/ with service, policy, repository and event adapter; register explicitly |
| Admin UI | admin/ui/admin.html, admin/ui/admin.js, admin/ui/styles.css | admin/ui/modules/02-sarahian-rosary/; do not create a second admin/auth stack |
| Authentication | admin/src/auth.js and admin/ui/auth/*; live divergence in DEC-015 | preserve owner flow; general module identity/grants are a separate shared service after approved design |
| Schema/migrations | admin/src/schema.js, admin/migrations/0001…0007 | admin/migrations/<next-sequential>_02_sarahian_rosary.sql; additive and reversible/roll-forward safe |
| Tests | public-worker/test/, admin/test/, admin/ui/*.test.mjs | public-worker/test/02-sarahian-rosary.test.mjs; admin/test/modules/02-sarahian-rosary.test.mjs; admin/ui/modules/02-sarahian-rosary.test.mjs |
| Evidence/docs | docs/nyahs-ark-release/RELEASE_EVIDENCE/ and ledger | RELEASE_EVIDENCE/ROS-02-*.md; update ledger only with actual evidence |

Package manager is npm with committed lockfiles. Baseline commands: `npm ci`, `npm test`, `npm run test:storefront`, `npm run test:admin`, `npm run deploy:dry`. Do not introduce another framework, database, auth provider, package manager or build system without an approved architecture decision. Keep checkout/provider code capability-gated.

Proposed configuration names: SARAHIAN_ROSARY_MODULE_ENABLED, ROSARY_DEVICE_BROKER_URL, ROSARY_DEVICE_SIGNING_KEY_ID, ROSARY_PRESENCE_THRESHOLD, ROSARY_NOTIFICATION_QUEUE. Flags default false in every environment. Secrets are Wrangler/managed-secret bindings, never repository values or public config. Add config validation with safe startup failure. Compatibility: preserve `/`, `/catholic`, `/jewish`, current Catholic legacy catalog/product/cart links, privacy/terms, public API allowlist, separate carts/catalog/search/cache/publication and exact admin owner access.

## 10. Test strategy, source coverage and evidence

All 20 atomic tests `ROS-02-T01`–`ROS-02-T20` are `NOT_STARTED` (not executed). Section 2 is the machine-checkable coverage index: every test must cite its source ID, fixture, route/API/entity/permission, commit, command, result and evidence artifact.

| Suite ID | Required coverage | Release condition |
|---|---|---|
| ROS-02-UNIT | state transitions, validators, policies, calculations, redaction and error mapping | all deterministic branches and illegal transitions pass |
| ROS-02-AUTH | anonymous/self/delegate/tenant/admin matrices; revoked/expired grants; cross-tenant IDOR; DEC-015 owner-login regression | zero unauthorized read/write or owner lockout |
| ROS-02-API | schemas, examples, pagination, idempotency, stale versions, replay, rate limit and provider outage | versioned contract tests pass |
| ROS-02-UI | all routes/states, validation, draft recovery, direct/deep links, back/refresh and no-JS public essentials | supported responsive browsers pass |
| ROS-02-A11Y | axe or equivalent plus keyboard, focus, reflow/zoom, contrast, forced colors, reduced motion, screen readers, captions/transcripts | WCAG 2.2 AA issues resolved or formally blocked |
| ROS-02-SEC | threat cases, CSRF/CSP, upload/malware, secrets/logs, tenant/store isolation, abuse and incident runbook | security review approves |
| ROS-02-MIG | empty/known/unknown/corrupt data, interrupted/idempotent rerun, counts/hashes, rollback/reapply and restore | no loss, inference or cross-scope leakage |
| ROS-02-REG | root selector, left/right brand rules, both storefronts, separate catalogs/search/cache/carts, store switch, legacy/deep links, PRD 05/06/01 regressions | full prior release suite stays green |
| ROS-02-E2E | representative authorized source-feature journeys plus notification/provider failure and human operations | staging evidence and owner acceptance |

Use synthetic data and provider sandboxes. Hardware, identity, payment, legal, safeguarding or partner claims require real approved evidence before production. Performance/load tests set targets from measured traffic and operational needs, then prove p95 latency, queue lag, backpressure and recovery; this PRD does not invent numbers. A passing test is not deployment evidence.

## 11. Deployment, observability, rollback and release evidence

Environments are local -> test -> isolated staging -> production. The feature flag `SARAHIAN_ROSARY_MODULE_ENABLED` stays false by default. CI runs lockfile install, lint/type/schema checks available in the repo, unit/contract/integration/UI/accessibility/security suites, migration dry run and `npm run deploy:dry`. Staging uses synthetic/provider-sandbox data and separate keys/queues/buckets/indexes.

Before cutover: dependencies are LIVE_VERIFIED; owner-admin login/recovery is reconciled to DEC-015; migrations/backups/restore and rollback are rehearsed; routes/deep links/store isolation pass; policies, translations, content, providers, operators, support and incident owners are approved; dashboards/alerts/runbooks exist; evidence records exact commit, config names (not values), migration IDs, commands/results, URLs and reviewers.

Cutover is a controlled flag enable for approved cohorts/tenants, then production smoke tests and observation. Abort for owner-access failure, authorization leak, data loss/corruption, wrong-store exposure, unsafe guidance/content, migration mismatch, provider signature/reconciliation failure, severe accessibility regression or unowned alert. Rollback disables the flag/routes/jobs, restores the prior worker build, stops new writes safely, drains/quarantines events, invalidates exact caches/indexes and restores only from a verified backup when roll-forward cannot repair; immutable audit/financial/evidence history is preserved.

Observability: request/trace IDs, safe structured logs, auth denials, state-transition failures, queue depth/age/dead letters, provider failures, notification delivery, cache/index version, migration/restore status and module-specific safety indicators. No sensitive content or inferred faith in logs/metrics. Release evidence belongs under `docs/nyahs-ark-release/RELEASE_EVIDENCE/ROS-02-*.md`; the ledger changes only after evidence exists.

This PRD authorizes no DNS, provider purchase, secret creation, migration execution, production deploy, real-user onboarding, credential change or live message/payment. Such operations need separate explicit authority and the shared release gate.

## 12. Native mobile, desktop and future integrations

**Web phase:** implement the complete responsive web workflow only in the approved sequence. An installable PWA/offline behavior is included only where a source feature or safety design explicitly requires it; offline data is minimized, encrypted where supported, revocable and conflict-tested.

**Native mobile phase:** after every Part I web module is released and verified, create shared iOS/Android clients that consume the same versioned APIs, events and permission rules. Native work may add verified push, camera/file/device capabilities and secure local storage, but cannot fork data truth, relax grants, infer store/religion or omit source features. App-store privacy disclosures, deep/universal links, accessibility, background limits, offline conflict and notification safety need separate evidence.

**Desktop phase:** macOS/Windows follows mobile and reuses the same contracts. Desktop may add managed-device/file workflows only after threat modeling; no local admin bypass or embedded secret. Future integration boundaries are those in Section 7 and remain provider-adapter interfaces behind flags. No native/desktop implementation is claimed by this document.

## 13. Dependency-ordered implementation work packages

Every package is independently testable and remains blocked until its dependencies and authorization are satisfied. Paths are proposed from the verified current repository and must be re-inventoried at package start. Prohibitions for every package: do not edit `docs/nyahs-ark-release/source/`; do not change credentials, DNS or production data; do not deploy; do not fabricate approvals/content/inventory/provider success; do not weaken selector, catalog, cart, auth or deep-link guarantees.

| Package | Objective | Exact instructions, paths, commands, expected result, compatibility and evidence |
|---|---|---|
| ROS-02-WP01 | Dependency gate and contract inventory | Verify PRD 01 Offertory LIVE_VERIFIED; reconcile Git/worktree/live routes, DEC-015 auth, shared identity/grants, data/providers/policies; freeze source trace and threat model. Paths: docs/nyahs-ark-release, package.json, wrangler.jsonc. Commands: npm ci; npm test. Expected: reproducible green baseline or explicit BLOCKED report. No schema/code mutation. Evidence: ROS-02-WP01.md. |
| ROS-02-WP02 | Data, authorization and core service | Add mapped shared grants plus module entities/services under public/modules/02-sarahian-rosary/, admin/src/modules/02-sarahian-rosary/, admin/ui/modules/02-sarahian-rosary/ and one next-sequential additive migration; implement state/integrity/idempotency/outbox and Section 7 core APIs. Command: npm run test:admin. Expected: unit/auth/API/migration tests pass. Rollback: flag off plus tested down/roll-forward plan; preserve old data. Evidence: ROS-02-WP02.md. |
| ROS-02-WP03 | Complete responsive frontend and direct links | Implement every Section 4 route/state/field using DESIGN.md; direct/deep links bypass selector, sign-in return is stable, accessibility/localization/no-JS essentials pass. Paths: public/modules/02-sarahian-rosary/ and admin/ui/modules/02-sarahian-rosary/. Commands: npm run test:storefront; npm run test:admin. Expected: source-feature UI tests and manual a11y evidence. Evidence: ROS-02-WP03.md. |
| ROS-02-WP04 | Integrations, events, jobs and operations | Implement approved adapters only, signed webhooks/events, queues/dead letters, notifications, human review and failure/reconciliation states. Paths: admin/src/modules/02-sarahian-rosary/ and provider adapters after inventory. Command: npm test. Expected: sandbox success/failure/replay/outage tests; no live provider action. Evidence: ROS-02-WP04.md. |
| ROS-02-WP05 | Migration, security, accessibility and regression gate | Run all ROS-02-T source tests plus AUTH/API/UI/A11Y/SEC/MIG/REG; exercise known/unknown/interrupted migration, restore, rollback/reapply, selector/both stores/separate carts/catalogs and every module deep link. Commands: npm test; npm run deploy:dry. Expected: zero unexplained failures and reviewed evidence; otherwise BLOCKED. Evidence: ROS-02-WP05.md. |
| ROS-02-WP06 | Authorized staging, cutover and live verification | Only after explicit owner/release approval: deploy exact reviewed commit to isolated staging, complete operator/policy/provider/content approval, production backup and abort rehearsal; then controlled production enable and smoke/monitoring. Expected: actual URL/commit/config/migration/reviewer evidence and status progression TESTED -> STAGING_VERIFIED -> RELEASE_APPROVED -> LIVE_VERIFIED. Roll back on Section 11 abort. Evidence: ROS-02-WP06.md. |

Package order is strict: ROS-02-WP01 -> WP02 -> WP03 -> WP04 -> WP05 -> WP06. A package can move only with its own evidence and ledger update. PRD 03 Works of Mercy -MyWorks remains dependency-gated until this module is `LIVE_VERIFIED`.

## 14. Release decision, ledger handoff, blockers and next action

| Field | Decision |
|---|---|
| Specification status | NOT_STARTED — primary PRD prepared; no implementation or test execution claimed |
| Current release ledger status | NOT_STARTED |
| Implementation release decision | NOT_STARTED / NO-GO until dependency and package gates are satisfied |
| Drafting authority | Latest owner request authorizes preparation of all 50 separate PRDs; it does not authorize implementation |
| Primary dependency | PRD 01 Offertory must be LIVE_VERIFIED; PRD 05 dual-entry/common-commerce obligations and prior regressions must remain verified |
| Known blockers | Current ledger still has PRD 05 work active and PRDs 06/01 and later modules not live; live/admin auth must be reconciled per DEC-015; operational owners, policies, provider/hardware/content/translation approvals and staging evidence are not established |
| Evidence available | This PRD and exact source inventory only; no module code, migration, test, staging, production or live-user evidence |
| Approvals still required | Owner package authorization; security/privacy/accessibility; domain/faith/content; legal/safeguarding where applicable; provider/operations; staging and production release |
| Next action | ROS-02-WP01 only after dependencies are met and explicitly authorized; otherwise keep NOT_STARTED |
| Next numbered concept | PRD 03 Works of Mercy -MyWorks remains specification-only and dependency-gated |

Assumptions: the verified current repository remains the implementation base; shared primitives will be extended rather than replaced; source_50_concepts.json remains the content authority; exact operational targets, providers and jurisdictions will be decided with evidence. Any contradiction with newer owner instruction, live-state verification or qualified review becomes a recorded decision/blocker, not a silent assumption.

Owner handoff: this file is a complete primary specification for concept 02 and preserves every exact user-facing source statement. It deliberately does not mark any feature implemented, tested, staged, approved or live. The release ledger should remain `NOT_STARTED` until authorized work produces package evidence.

