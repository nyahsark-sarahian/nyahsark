# PRD 44 | Spiritual Formation Journal

Planning status: `NOT_STARTED` • Part II Catholic-specialized • Web → mobile → desktop • December 2, 2026

## 1. Product definition, scope, authority, goals and exclusions

A private Catholic formation journal for encrypted reflections, spiritual-reading organization and personal goals. Authority: exact concept 44, authoring/shared contracts, master prompt, current directives, `AGENTS.md`, then this design. Gated after Part I web/mobile. `/` remains neutral; direct Catholic links bypass it; use never establishes faith or creates a Jewish clone. Goals are user-controlled confidentiality, recoverable encryption, honest reading/goal tracking and accessible self-reflection. Excludes confession/sacramental records, clerical surveillance, automated spiritual direction, diagnosis/crisis monitoring, advertising/personalization, admin reading and AI ingestion by default. `NOT_STARTED`.

## 2. Complete source-feature traceability

Source Part II paragraph 244, table 1, row 5, cells 0/1/2 zero-based.

| ID | Exact source / locator | Disposition | Acceptance / mapping | WP/test/status |
|---|---|---|---|---|
| `SRC-44-F001` | “Maintain encrypted personal reflections.” — `table 2 row 006 feature 1`; raw `p244/t1/r5/c2`, feature 0 | `SOURCE_REQUIREMENT` P0 | User creates/reads/edits/seals/exports encrypted entries; server/support cannot read plaintext; lock/recovery/revocation tested. `/catholic/formation-journal/entries`; crypto/journal; `encrypted_entries`, key envelopes; owner only. | `JRN-44-02`; `44-T001`; `NOT_STARTED` |
| `SRC-44-F002` | “Organize spiritual reading.” — `table 2 row 006 feature 2`; raw `p244/t1/r5/c2`, feature 1 | `SOURCE_REQUIREMENT` P0 | Owner maintains private reading queue/progress/notes and approved public metadata without leaking choices. | `/reading`; reading service; `reading_items`, `reading_progress`; owner. | `JRN-44-03`; `44-T002`; `NOT_STARTED` |
| `SRC-44-F003` | “Track personal formation goals.” — `table 2 row 006 feature 3`; raw `p244/t1/r5/c2`, feature 2 | `SOURCE_REQUIREMENT` P0 | Owner creates, pauses, completes and revises private goals/check-ins; no punitive streak/ranking or inferred spiritual state. | `/goals`; goal service; `formation_goals`, `goal_checkins`; owner. | `JRN-44-04`; `44-T003`; `NOT_STARTED` |

`44-T004`–`009`: cryptography/recovery, authorization/privacy, accessibility, no-inference/no-AI, restore/deep-link/rollback, release evidence.

## 3. Personas, organizations, tenancy, roles and consent

Primary persona is the account owner; optional delegated export/recovery contact has no journal-read grant unless user explicitly shares a separate artifact. Content/resource curator can manage approved reading metadata, never user reading lists/entries. Support sees account/crypto health only, with time-bound audited grants. Shared identity is separate from journal keys. Consent is explicit for notifications, encrypted backup/export and any future sharing. No institution, clergy, family or admin gains access by relationship. Users are warned not to record confession or emergency information; deletion/retention effects are clear.

## 4. Frontend architecture, routes, screens and states

Routes `/catholic/formation-journal`, `/entries`, `/entries/:id`, `/reading`, `/goals`, `/export`, `/security`, `/recovery`; admin only `/admin/formation-journal/resources` and operational crypto-health without contents. States locked/unlocking/wrong key/recovery pending/offline/conflict/saving/sealed/exporting/deletion pending. Plain-language encryption/recovery tradeoffs; no false “zero knowledge” claim until verified. WCAG 2.2 AA keyboard/focus/44px/400%/forced colors/reduced motion/readable editor/status announcements; private content hidden from page title/notifications; correct language/bidi and direct links.

## 5. Backend services, rules and state machines

`JournalCryptoService`, `EncryptedEntryService`, `ReadingService`, `GoalService`, `ExportRecoveryService`, `NotificationService`, audit. Prefer client-side authenticated encryption with per-user key hierarchy and versioned envelopes; exact design requires security review. Server receives ciphertext/minimal metadata only. Entry `DRAFT -> SEALED -> SUPERSEDED/DELETION_PENDING -> DELETED_TOMBSTONE`; goal `ACTIVE -> PAUSED -> COMPLETED/ARCHIVED`; export `REQUESTED -> REAUTH -> GENERATED -> DOWNLOADED/EXPIRED`. No content AI/search index/server analytics. Jobs expire exports, rotate envelopes, send generic reminders and enforce deletion. Conflicts preserve ciphertext versions for user resolution.

## 6. Data model, storage, isolation and lifecycle

Additive D1/private storage: `journal_accounts` (subject, crypto version, recovery policy); `key_envelopes` (wrapped key/version/device/status, never plaintext); `encrypted_entries`/versions (ciphertext, nonce/tag, minimal timestamps/language encrypted where possible); `reading_resources` public approved metadata; `reading_items/progress` encrypted payload; `formation_goals/checkins` encrypted; `journal_exports`, `notification_preferences`, `journal_audit` (security actions, no content), outbox. Owner-first indexes only on safe metadata; no full-text/vector index. Retention/deletion and encrypted backup/restore are user-visible; loss of keys may mean unrecoverable content and must be tested/disclosed. Synthetic ciphertext fixtures.

## 7. Versioned APIs, integrations, jobs and events

Typed `/api/v1`: CRUD `/formation-journal/entries` with ciphertext/version/idempotency; CRUD `/reading-items`; CRUD `/goals`; `POST /exports`; `POST /security/rotate`; `POST /recovery/start|complete`; owner reauth and object authorization. Errors `JOURNAL_LOCKED`, `CIPHERTEXT_VERSION_CONFLICT`, `RECOVERY_NOT_CONFIGURED`, `EXPORT_EXPIRED`. No plaintext API. Generic events `journal.security_changed.v1`, `journal.export_ready.v1`, `journal.recovery_started.v1` omit content/reading/goals. No third-party AI; optional reading metadata provider separately verified.

## 8. Security, privacy, safeguarding, compliance and human review

Threats: admin/provider plaintext access, XSS/key theft, weak recovery, shared-device cache, notification leak, traffic inference, lost keys and malicious export. Controls: reviewed authenticated encryption/KDF/key wrapping, CSP, secure context, reauth/MFA for key/export/recovery, device/session list/revocation, no plaintext logs/backups/telemetry, encrypted local storage only with explicit offline opt-in, generic notifications, rate limits, audit and recovery abuse alerts. Cryptography and privacy require independent review. Human review applies to crypto design/resource publication/incident handling—not private reflections, which staff must not inspect. No AI, profiling, commerce or store-routing use.

## 9. Repository implementation map and compatibility decisions

Verified Cloudflare Workers/D1/Supabase/JS/npm; relevant dual-entry/auth/http/schema/UI/migrations/tests; no journal. Proposed `public/formation-journal/`, `public-worker/formation-journal/`, `admin/src/formation-journal/` (ciphertext operations only), migrations/tests; no content admin UI. Commands `npm test`, `npm run test:storefront`, `npm run test:admin`, `npm --prefix admin run check`, `npm run deploy:dry`; none claimed. Decide crypto primitives/recovery/offline/export/deletion/resource metadata via security review.

## 10. Test strategy and acceptance evidence

Unit crypto-envelope/version/state; integration auth/D1/ciphertext/files/restore; E2E `44-T001`–`009`: server/log/database plaintext absence, wrong/revoked device, XSS defenses, recovery abuse, lost key, export expiry, concurrent ciphertext, offline/shared device, deletion, notification, direct link. Accessibility of lock/editor/reading/goals/security. Independent cryptographic review and actual commands/commit/environment required; staged ciphertext is not production proof.

## 11. Deployment, observability, migration, rollback and operations

Synthetic ciphertext and isolated staging. CI gates crypto vectors, auth/privacy/a11y/restore/dry deploy. Rollout crypto prototype review → entries → reading/goals → recovery/export → closed pilot → authorized production. Telemetry only health, ciphertext version, failures and security events; never content/title/tags. Abort any plaintext, broken recovery, key leak, failed restore or root regression. Rollback disables writes, preserves ciphertext/envelopes/audit and dual-entry root; never decrypts or destroys user data.

## 12. Native mobile, desktop, offline and future integrations

Web first. Native mobile after Part I is valuable only with audited secure enclave/keychain, encrypted local store, app lock, backup/recovery and parity; push generic. Desktop later with OS credential store. No cross-module access to reflections; optional user-created export is explicit and separate. All `NOT_STARTED`.

## 13. Dependency-ordered work packages

`JRN-44-01` verify threat/crypto/recovery/repo; `-02` reviewed crypto/entries (`44-T001`); `-03` reading (`44-T002`); `-04` goals (`44-T003`); `-05` privacy/a11y/restore/pilot (`44-T004`–`008`); `-06` authorized production (`44-T009`). Additive schema, UI/API/tests together, feature-off rollback retaining ciphertext; no real content/provider/deploy without authority.

## 14. Release decision, assumptions, blockers and next action

**`NOT_STARTED`.** Assumptions: approved cryptography/recovery/offline/deletion/resources/operations. Blockers: prior gates, no security/privacy/accessibility review or implementation/restore/release evidence. Next at numeric turn: `JRN-44-01` read-only design verification. No one should place sensitive reflections in the platform yet.
