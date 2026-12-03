# PRD 43 | Sacred Music Assistant

Planning status: `NOT_STARTED` • Part II Catholic-specialized • Web → mobile → desktop • December 2, 2026

## 1. Product definition, scope, authority, goals and exclusions

A Catholic sacred-music planning workspace to organize liturgical music, generate lawful accessible rehearsal resources and coordinate choir preparation. Authority is exact concept 43 plus authoring/shared contracts, master prompt, directives and `AGENTS.md`. Gated after Part I web/mobile; `/` stays neutral; Catholic direct links bypass it; no inferred faith or Jewish music-service clone. Excludes autonomous liturgical selection/approval, copyright circumvention, unauthorized score/recording generation, voice biometrics, performer ranking, minors surveillance and guarantees of liturgical suitability. `NOT_STARTED`.

## 2. Complete source-feature traceability

Source Part II paragraph 244, table 1, row 4, cells 0/1/2 (zero-based).

| ID | Exact source / locator | Disposition | Behavior / acceptance | Surface/service/data/permission | WP/test/status |
|---|---|---|---|---|---|
| `SRC-43-F001` | “Organize liturgical music.” — `table 2 row 005 feature 1`; raw `p244/t1/r4/c2`, feature 0 | `SOURCE_REQUIREMENT` P0 | Catalog licensed works/editions/parts and build celebration plans with source, liturgical approval and rights status. | `/catholic/sacred-music/library`, `/plans`; library/plan; `music_works`, `music_plans`; librarian/planner. | `MUS-43-02`; `43-T001`; `NOT_STARTED` |
| `SRC-43-F002` | “Generate rehearsal resources.” — `table 2 row 005 feature 2`; raw `p244/t1/r4/c2`, feature 1 | `SOURCE_REQUIREMENT` P0 | Create only rights-authorized part packets, practice audio/MIDI or schedules with accessible alternatives, watermark/expiry where required, and human review. | `/rehearsal-resources`; rendering/rights; `rehearsal_resources`; director/member scope. | `MUS-43-03`; `43-T002`; `NOT_STARTED` |
| `SRC-43-F003` | “Coordinate choir preparation.” — `table 2 row 005 feature 3`; raw `p244/t1/r4/c2`, feature 2 | `SOURCE_REQUIREMENT` P0 | Schedule rehearsals, invite/confirm members, assign approved parts and track readiness/tasks without public rosters or performance scoring. | `/choirs`, `/rehearsals`; ensemble/schedule/notification; `ensembles`, `rehearsals`; director/member. | `MUS-43-04`; `43-T003`; `NOT_STARTED` |

`43-T004`–`009`: tenant/role/minor isolation, rights/licensing, accessibility, AI/human review, restore/deep links/rollback, release evidence.

## 3. Personas, organizations, tenancy, roles and consent

Verified parish/diocese/institute tenants. Roles: music director/planner, librarian/rights admin, liturgical approver, accompanist/cantor/choir member, guardian where required, support operator. Grants are ensemble/plan/work/part/action/expiry scoped. Members control contact/availability and recording/public attribution consent; minors require approved safeguarding/guardian procedures. No religion, vocal biometric, health or “ability score”; accommodations are optional/private and necessary-only.

## 4. Frontend architecture, routes, screens and states

Routes `/catholic/sacred-music`, `/library`, `/works/:id`, `/plans/:id`, `/ensembles/:id`, `/rehearsals/:id`, `/rehearsal-resources/:id`, `/my-music`, and admin `/admin/sacred-music/{rights,library,access,operations}`. Screens show edition/part/language/key/voicing, rights/expiry, celebration context, plan review, availability, tasks and accessible resources. States draft/review/rights-blocked/approved/rehearsing/completed/cancelled, upload/render pending/failed. WCAG 2.2 AA, keyboard/focus/44px/reflow/forced colors/reduced motion, captions/transcripts, notation alternative, non-audio-only instruction, screen-reader schedules, exact language/bidi and direct links.

## 5. Backend services, rules and state machines

`MusicLibraryService`, `RightsService`, `LiturgicalMusicPlanService`, `EnsembleService`, `RehearsalService`, `ResourceRenderService`, `NotificationService`, audit/outbox. Work edition `DRAFT -> RIGHTS_REVIEW -> AVAILABLE -> EXPIRED/WITHDRAWN`; plan `DRAFT -> LITURGICAL_REVIEW -> RIGHTS_CHECK -> APPROVED -> REHEARSING -> COMPLETED`; resource `QUEUED -> RENDERED -> HUMAN_REVIEW -> RELEASED -> EXPIRED/REVOKED`. AI may suggest metadata/plan alternatives or generate practice aids only within licensed inputs and human approval; no composition presented as liturgically approved, no voice cloning/biometric analysis. Idempotent renders/invites and optimistic plan versions; jobs expire resources/rights, reminders and revocations.

## 6. Data model, storage, isolation and lifecycle

Additive D1/private storage: `music_works`, `music_editions`, `music_parts`, `music_files`; `music_licenses`, `license_terms`; `music_plans`, `plan_versions/items/reviews`; `ensembles`, `ensemble_memberships`, `member_preferences/consents`; `rehearsals`, `availability`, `assignments`; `rehearsal_resources`, `resource_access`; `music_audit/outbox`. Fields include tenant, composer/publisher/source, language, liturgical tags qualified, voicing/instrument/key, file hash/rights, license scope/expiry, plan context/state/version, member grant/guardian/consent. Private rosters/files isolated; public projections approved only. Retention/backup honors rights, safeguarding and revoked access. Synthetic media/members in tests.

## 7. Versioned APIs, integrations, jobs and events

Typed `/api/v1`: `GET /sacred-music/library`, CRUD `/sacred-music/plans`, `POST /plans/:id/reviews`, CRUD `/ensembles/:id/rehearsals`, `POST /rehearsals/:id/responses`, `POST /resources`, `GET /resources/:id/download`, admin licenses/imports. Bounded cursor, scope/version/idempotency/rate limits, errors `RIGHTS_REQUIRED`, `PLAN_NOT_APPROVED`, `RESOURCE_EXPIRED`, `MEMBER_SCOPE_REQUIRED`. Calendar/email/media providers require verification. Events `sacred_music.plan_approved.v1`, `rehearsal_scheduled.v1`, `resource_released.v1`, `rights_revoked.v1`, `grant_revoked.v1`; minimal opaque payloads.

## 8. Security, privacy, safeguarding, compliance and human review

Threats: rights leak, roster/minor disclosure, invitation theft, malicious media, prompt injection, unauthorized derivative/voice cloning and cross-tenant IDOR. Controls: object grants, MFA/reauth for rights/export/access, guardian/safeguarding policy, private scanned files, expiring member URLs, watermark where licensed, no public rosters, redacted notifications/logs, audit/access review and incident response. Humans approve license interpretation, library publication, liturgical plan and generated resource. Copyright, privacy and safeguarding review required; no profiling or commerce routing.

## 9. Repository implementation map and compatibility decisions

Verified stack/paths as above (`public`, `public-worker/dual-entry-contract.mjs`, admin auth/http/schema/media/UI/migrations/tests); module absent. Proposed `public/sacred-music/`, `public-worker/sacred-music/`, `admin/src/sacred-music/`, `admin/ui/sacred-music/`, migrations/tests/private bucket. Commands `npm test`, `npm run test:storefront`, `npm run test:admin`, `npm --prefix admin run check`, `npm run deploy:dry`; none claimed. Decide rights providers/formats, liturgical reviewers, minor policy, rendering, calendars and retention.

## 10. Test strategy and acceptance evidence

Unit rights/state/schedule/grants/render-gate; integration D1/files/calendar/outbox/restore; E2E `43-T001`–`009`. Cases wrong tenant/part, expired license, unapproved plan, duplicate invite/render, minor consent, revoked member, malicious file, voice-clone attempt, prompt injection, provider outage, cache/download expiry, restore and direct links. Manual keyboard/readers/zoom/forced-color/reduced-motion/caption tests. Evidence names command/commit/environment/time and rights/liturgical approval.

## 11. Deployment, observability, migration, rollback and operations

Synthetic music/members in isolated staging. CI gates migration/auth/rights/safeguarding/a11y/restore/dry deploy. Rollout library/rights → plans → ensembles/schedules → reviewed resources → pilot → authorized production. Observe health, render failures, rights expiry, invite delivery/access denials without repertoire/member content. Abort leak/rights breach/safeguarding/a11y/restore/root regression. Rollback revokes resources/disables writes while retaining records/audit and dual-entry root.

## 12. Native mobile, desktop, offline and future integrations

Web first; mobile after Part I for schedules, availability, permitted resource playback/download and generic reminders. Offline licensed files encrypted/device-bound/expiring and disabled by default. Desktop later for managed notation/rendering. No. 42 shares approved celebration context; no private roster. `NOT_STARTED`.

## 13. Dependency-ordered work packages

`MUS-43-01` verify rights/roles/repo; `-02` library/plans (`43-T001`); `-03` lawful accessible resources (`43-T002`); `-04` ensembles/rehearsals (`43-T003`); `-05` security/safeguarding/a11y/restore/staging (`43-T004`–`008`); `-06` authorized production (`43-T009`). Pair UI/API/schema/tests; additive migrations; flag/revoke rollback without deletion/root change.

## 14. Release decision, assumptions, blockers and next action

**`NOT_STARTED`.** Assumptions: repertoire/licenses/reviewers/choirs/safeguarding/render/calendar/operations. Blockers: previous gates, no implementation/rights/privacy/security/accessibility/restore/release authorization. Next at numeric turn: `MUS-43-01` read-only verification. Human music/liturgical authorities retain all consequential decisions.
