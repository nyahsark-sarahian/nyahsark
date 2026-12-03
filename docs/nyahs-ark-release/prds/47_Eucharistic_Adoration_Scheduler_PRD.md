# PRD 47 | Eucharistic Adoration Scheduler

Planning status: `NOT_STARTED` • Part II Catholic-specialized • Web → mobile → desktop • December 2, 2026

## 1. Product definition, scope, authority, goals and exclusions

A Catholic scheduling system for reserving adoration hours, reminders and substitute coordination. Authority: exact concept 47 plus governing authoring/shared contracts/directives. Gated after Part I web/mobile; `/` remains neutral; direct Catholic links bypass it; no faith inference or Jewish service clone. Goals are reliable coverage, privacy and accessible self-service. Excludes public attendance rosters/location tracking, worship/identity inference, coercive streaks, emergency/security dispatch, sacramental decisions and attendance-based eligibility. `NOT_STARTED`.

## 2. Complete source-feature traceability

Source Part II paragraph 244, table 1, row 8, cells 0/1/2 zero-based.

| ID | Exact source / locator | Disposition | Acceptance / mapping | WP/test/status |
|---|---|---|---|---|
| `SRC-47-F001` | “Reserve adoration hours.” — `table 2 row 009 feature 1`; raw `p244/t1/r8/c2`, feature 0 | `SOURCE_REQUIREMENT` P0 | Eligible user atomically reserves an open recurring/one-time hour, receives confirmation and can cancel under policy; concurrency never overbooks. `/catholic/adoration/schedules/:id`; reservation service; `adoration_commitments`; user/coordinator. | `ADO-47-02`; `47-T001`; `NOT_STARTED` |
| `SRC-47-F002` | “Receive reminders.” — `table 2 row 009 feature 2`; raw `p244/t1/r8/c2`, feature 1 | `SOURCE_REQUIREMENT` P0 | User chooses channel/timing/timezone and receives generic consent-aware reminders with retry/opt-out. | `/preferences`; notification service; `adoration_reminders`; owner. | `ADO-47-03`; `47-T002`; `NOT_STARTED` |
| `SRC-47-F003` | “Coordinate substitute adorers.” — `table 2 row 009 feature 3`; raw `p244/t1/r8/c2`, feature 2 | `SOURCE_REQUIREMENT` P0 | Commitment holder requests cover; eligible volunteers receive minimal offer; one accepts atomically; coordinator can resolve without public identity. | `/substitutes`; substitute service; `substitute_requests/offers`; holder/eligible substitute/coordinator. | `ADO-47-04`; `47-T003`; `NOT_STARTED` |

`47-T004`–`009`: tenant/role/privacy, concurrency/timezone, accessibility, safeguarding/human controls, restore/deep-link/rollback, release evidence.

## 3. Personas, organizations, tenancy, roles and consent

Verified parish/chapel tenants; visitor sees approved schedule availability only; adorer owns commitments/preferences; substitute sees eligible offers; coordinator manages configured chapel; safeguarding/security operator has restricted incident scope; support temporary audited access. Grants are chapel/schedule/action/expiry scoped. Contact, attendance and availability private; no public roster, faith field, donation link or cross-parish access. Minors/overnight hours follow approved guardian/two-adult/security rules. Reminder/substitute consent is channel-specific/revocable.

## 4. Frontend architecture, routes, screens and states

Routes `/catholic/adoration`, `/chapels/:slug`, `/schedules/:id`, `/my-commitments`, `/substitutes`, `/preferences`; admin `/admin/adoration/{chapels,schedules,coverage,access,operations}`. States open/full/waitlist/closed/cancelled; requested/confirmed/active/substitute-requested/covered/completed/cancelled; timezone/DST and exception dates explicit. WCAG 2.2 AA keyboard/focus/44px/reflow/forced colors/reduced motion/screen-reader calendar/list alternative/status announcements; no identity in URLs/notifications; direct links bypass `/`.

## 5. Backend services, rules and state machines

`ChapelService`, `ScheduleService`, `CommitmentService`, `SubstituteService`, `ReminderService`, `SafeguardingPolicyService`, audit/outbox. Commitment `REQUESTED -> CONFIRMED -> ACTIVE -> COMPLETED`, with substitute-requested/covered/cancelled/no-show-reviewed; substitute `OPEN -> OFFERED -> ACCEPTED -> CLOSED/CANCELLED/EXPIRED`. Atomic unique schedule occurrence+capacity slot and idempotency prevent overbooking/double accept. Recurrence defines timezone/DST/month-end/exception. No AI needed; any future suggestion cannot choose people or infer devotion. Jobs materialize occurrences, reminders/retries, offer expiry and human escalation; no emergency guarantee.

## 6. Data model, storage, isolation and lifecycle

Additive D1: `adoration_organizations/chapels/verifications`; `adoration_schedules`, `schedule_rules/exceptions/occurrences`; `adoration_commitments`, `commitment_occurrences`; `reminder_preferences/deliveries`; `substitute_requests/offers`; `coordinator_grants`; restricted safeguarding incidents; audit/outbox. Fields tenant/chapel/timezone/capacity/eligibility/policy/version, user opaque ID/contact reference, state/reason/idempotency. Public views expose availability counts only with privacy thresholds. Retention/backup/restore preserve commitments, consents and revocations; synthetic users.

## 7. Versioned APIs, integrations, jobs and events

Typed `/api/v1`: `GET /adoration/chapels|schedules/:id/occurrences`; `POST /adoration/commitments`; cancel; CRUD reminder preferences; `POST /commitments/:id/substitute-requests`; `POST /substitute-offers/:id/accept`; admin schedules/closures/grants. Version/idempotency/rate/errors `OCCURRENCE_FULL`, `COMMITMENT_CONFLICT`, `OFFER_ALREADY_CLAIMED`, `SAFEGUARDING_RESTRICTION`. Email/SMS/calendar providers verified separately. Events minimal `adoration.commitment_confirmed.v1`, `substitute_requested/covered.v1`, `schedule_changed.v1`; no public identities.

## 8. Security, privacy, safeguarding, compliance and human review

Threats IDOR, public presence inference, stalker/harassment, invitation theft, concurrency, reminder leak, coordinator abuse. Controls object grants, MFA/reauth admin/export, private rosters, generic notifications, expiring offer tokens, rate/abuse limits, safeguarding policies, redacted logs, audit/access review/incident runbooks. Humans verify chapels/schedules/eligibility/incidents; no surveillance, ranking, faith profiling, commerce/Offertory prioritization or general AI use.

## 9. Repository implementation map and compatibility decisions

Verified Workers/D1/Supabase/JS/npm and dual-entry/auth/http/schema/UI/migrations/tests; no scheduler. Proposed `public/adoration/`, `public-worker/adoration/`, `admin/src|ui/adoration/`, additive migrations/tests. Standard test/check/dry deploy commands; none claimed. Decide chapels, recurrence/capacity, safeguarding, providers, attendance/no-show and retention.

## 10. Test strategy and acceptance evidence

Unit recurrence/DST/capacity/state/consent; integration transactions/provider/outbox/restore; E2E `47-T001`–`009`: simultaneous last slot/offer, cancellation, exception, timezone/DST, revoked coordinator, wrong chapel/user, minor/overnight, notification outage/redaction, restore and deep links. Accessibility/manual; actual commit/environment/approval evidence required.

## 11. Deployment, observability, migration, rollback and operations

Synthetic isolated staging. CI gates concurrency/auth/safeguarding/a11y/restore/dry deploy. Rollout verified chapel → schedules → commitments → reminders → substitutes → pilot → authorized production. Observe availability/queue/provider failures/access denial without identities. Abort overbooking/privacy/safeguarding/restore/root regression. Rollback pauses booking/reminders, preserves commitments/audit and dual-entry root.

## 12. Native mobile, desktop, offline and future integrations

Web first; post-Part-I mobile for schedules/commitments/generic push/substitutes; offline booking prohibited because capacity must be authoritative. Desktop later for coordinators. No. 1 parish reference can be minimal/verified; no donor data. `NOT_STARTED`.

## 13. Dependency-ordered work packages

`ADO-47-01` verify repo/policies; `-02` chapel/schedule/reservation (`47-T001`); `-03` reminders (`47-T002`); `-04` substitutes (`47-T003`); `-05` security/a11y/restore/pilot (`47-T004`–`008`); `-06` authorized production (`47-T009`). Pair UI/API/schema/tests; additive/data-preserving rollback.

## 14. Release decision, assumptions, blockers and next action

**`NOT_STARTED`.** Assumptions: verified chapels/coordinators, schedule/capacity/safeguarding/providers/operations. Blocked by prior gates and missing implementation/approvals/restore/release. Next: `ADO-47-01` read-only verification.
