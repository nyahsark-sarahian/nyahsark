# PRD 42 | Liturgical Rubrics Assistant

Planning status: `NOT_STARTED` • Part II Catholic-specialized • Web → mobile → desktop • December 2, 2026

## 1. Product definition, scope, authority, goals and exclusions

A source-grounded Catholic workspace to research liturgical requirements, locate applicable rubrics and prepare celebrations under authorized human liturgical/clergy review. Authority: exact concept 42 source, authoring/shared contracts, master prompt, owner directives, `AGENTS.md`, then this design. Gated after Part I web (05 → 06 → 01 before later concepts) and mobile. `/` stays neutral; Catholic direct links bypass it; no faith inference or Jewish ritual clone. Excludes autonomous liturgical decisions, sacrament validity claims, clergy replacement, invented rubrics, automatic dispensations/exceptions, public personalized advice and model training on private plans. `NOT_STARTED`.

## 2. Complete source-feature traceability

Source Part II paragraph 244, table 1, row 3, cells 0/1/2 (zero-based).

| ID | Exact source / locator | Disposition | Behavior / acceptance | Surface/service/data/permission | WP/test/status |
|---|---|---|---|---|---|
| `SRC-42-F001` | “Research liturgical requirements.” — `table 2 row 004 feature 1`; raw `p244/t1/r3/c2`, feature 0 | `SOURCE_REQUIREMENT` P0 | Search verified requirements by celebration, date, rite/usage, jurisdiction and edition; show exact authority/effective status and gaps. | `/catholic/liturgy/rubrics/search`; corpus/search; `liturgical_norms`; corpus grant. | `LIT-42-02`; `42-T001`; `NOT_STARTED` |
| `SRC-42-F002` | “Locate applicable rubrics.” — `table 2 row 004 feature 2`; raw `p244/t1/r3/c2`, feature 1 | `SOURCE_REQUIREMENT` P0 | Context selection returns candidate applicable rubrics with precedence/source/limitations for human confirmation; no silent jurisdiction choice. | `/rubrics`; applicability service; `rubric_passages`, `applicability_runs`; liturgist scope. | `LIT-42-03`; `42-T002`; `NOT_STARTED` |
| `SRC-42-F003` | “Prepare liturgical celebrations.” — `table 2 row 004 feature 3`; raw `p244/t1/r3/c2`, feature 2 | `SOURCE_REQUIREMENT` P0 | Authorized planners create versioned celebration plans/checklists, assign tasks and obtain clergy/liturgical approval; approval is not a validity guarantee. | `/celebrations/:id`; planning/review; `celebration_plans`, `plan_items`; planner/approver. | `LIT-42-04`; `42-T003`; `NOT_STARTED` |

`42-T004`–`009` cover tenant/role, source/applicability, accessibility/bidi, AI/human control, restore/deep-link/rollback and release evidence.

## 3. Personas, organizations, tenancy, roles and consent

Verified parishes/dioceses/institutes are tenants. Roles: public source reader (approved corpus only), planner/sacristan/minister (assigned plan), priest/deacon or qualified liturgist reviewer (verified scope), diocesan rubric curator, music/volunteer collaborator (only assigned tasks), operations support (temporary audit). Grants are tenant+plan+task/corpus+expiry scoped. Rite/usage/jurisdiction is explicit plan context, not inferred from person/store/location. Participant contact/availability is minimized and consented; no confession or sacramental eligibility data.

## 4. Frontend architecture, routes, screens and states

Routes: `/catholic/liturgy/rubrics`, `/search`, `/sources/:id`, `/calendar`, `/celebrations/new`, `/celebrations/:id`, `/celebrations/:id/checklist`, `/review`, and `/admin/liturgy/{corpus,calendars,policies,operations}`. UI captures celebration/type/date/timezone/place, rite/usage, jurisdiction/local directives, source edition and human approver; it shows research, comparison, tasks and unresolved conflicts. States: draft/source-selected/review/changes-required/approved/ready/completed/archived, source stale, ambiguous, offline, conflict. WCAG 2.2 AA, keyboard, focus, 44px, reflow/zoom, forced colors, reduced motion, screen readers, accessible tables/calendars and correct `lang`/`dir`; direct links bypass `/`.

## 5. Backend services, rules and state machines

`LiturgicalCorpusService`, `CalendarService`, `ApplicabilityService`, `CelebrationPlanService`, `ChecklistService`, `ReviewService`, `NotificationService`, audit/outbox. Source `INGESTED -> VALIDATED -> AVAILABLE -> SUPERSEDED`; plan `DRAFT -> CONTEXT_CONFIRMED -> REVIEW -> APPROVED -> READY -> COMPLETED -> ARCHIVED`, with changes/on-hold/cancelled. Applicability is deterministic where possible and otherwise returns candidates/unresolved with cited rules/precedence. AI may extract/compare/suggest checklist items with source spans and human confirmation; never decides applicability, exception, validity or approval. Version/idempotency/concurrency required; jobs update calendars/source versions, notify generic tasks and flag stale plans.

## 6. Data model, storage, isolation and lifecycle

Additive D1/private storage: `liturgical_corpora`, `liturgical_sources/editions`, `rubric_passages`, `liturgical_calendars/days`, `local_directives`, `celebration_plans/versions`, `plan_contexts`, `applicability_runs/results`, `plan_items/checklists`, `plan_assignments`, `plan_reviews`, `liturgical_audit/outbox`. Required fields: issuer, rite/usage/jurisdiction, language, exact locator/text, effective/superseded dates, rights/hash, tenant/plan/classification, timezone, source versions, state/version/human actor. Corpus and private plan indexes are isolated. Retention/backup preserves approved versions/audit and revoked grants; synthetic plans only.

## 7. Versioned APIs, integrations, jobs and events

Typed `/api/v1`: `GET /liturgy/rubrics/search`, `GET /liturgy/calendars/:date`, CRUD `/liturgy/celebrations`, `POST /liturgy/celebrations/:id/applicability-runs`, `POST /liturgy/celebrations/:id/items`, `POST /liturgy/reviews/:id/decision`, admin source/calendar imports. Bounded cursor, request IDs, scope/version/rate limit, errors `CONTEXT_REQUIRED`, `SOURCE_SUPERSEDED`, `APPLICABILITY_UNRESOLVED`, `APPROVER_REQUIRED`. External calendars/corpora need verification. Events `liturgy.plan_review_requested.v1`, `liturgy.plan_approved.v1`, `liturgy.source_changed.v1`, `liturgy.grant_revoked.v1`; opaque/minimal, idempotent.

## 8. Security, privacy, safeguarding, compliance and human review

Threats: cross-plan IDOR, poisoned/source-injected rubric, wrong jurisdiction, unsafe autonomous instruction, volunteer contact leak and stale approval. Controls: least privilege/object authorization, MFA/reauth for corpus/policy/approval/export, verified source hashes, private files, redacted logs/notifications, rate/export limits, audit/access review and incident response. Humans validate corpus/local directives, plan context, applicability, exceptions and approval. Clearly distinguish source, suggestion and approved plan. No person-faith inference, commerce reuse, validity guarantee or general model training.

## 9. Repository implementation map and compatibility decisions

Verified Cloudflare Workers/D1/Supabase/JS/npm; relevant `public/`, `public-worker/dual-entry-contract.mjs`, `admin/src/{entrypoint,auth,http,schema,ai-policy-gate}.js`, UI/migrations/tests; module absent. Proposed `public/liturgy/`, `public-worker/liturgy/`, `admin/src/liturgy/`, `admin/ui/liturgy/`, additive migrations/tests/isolated corpus. Commands `npm test`, `npm run test:storefront`, `npm run test:admin`, `npm --prefix admin run check`, `npm run deploy:dry`; no evidence claimed. Decide rites/jurisdictions/sources/reviewers/calendars/rights/provider.

## 10. Test strategy and acceptance evidence

Unit source/effective/precedence/context/transitions/AI-gate; integration D1/index/files/jobs/outbox/restore; E2E `42-T001`–`009`. Cases: ambiguous/wrong rite or jurisdiction, superseded edition, calendar exception, concurrent edit, stale approval, revoked reviewer, prompt injection, provider outage, cross-tenant link, restore and root/deep-link. Manual keyboard/readers/400%/forced-color/reduced-motion. Evidence includes commands/commit/environment/time and qualified reviewer.

## 11. Deployment, observability, migration, rollback and operations

Synthetic staging and isolated bindings. CI gates migration/source/auth/a11y/adversarial/restore/dry deploy. Rollout corpus/search → applicability → plans/checklists → review → restricted pilot → authorized production. Observe source freshness, unresolved runs, stale plans, access denials and queue health without plan contents. Abort leakage/wrong-source/unsafe result/failed restore/root regression. Rollback disables assistant/writes, preserves plans/audit, maintains dual-entry root.

## 12. Native mobile, desktop, offline and future integrations

Web first; native after Part I mobile for assigned tasks/checklists/generic reminders and permitted source lookup. Offline encrypted plan cache only after device-policy evidence. Desktop later. No. 43 consumes plan date/celebration ID and approved constraints only; No. 41 source references are scoped. `NOT_STARTED`.

## 13. Dependency-ordered work packages

`LIT-42-01` verify repo/sources/roles/context; `-02` corpus/search (`42-T001`); `-03` applicability/calendar (`42-T002`); `-04` plan/checklist/review (`42-T003`); `-05` security/a11y/restore/staging (`42-T004`–`008`); `-06` authorized production (`42-T009`). Each maps files, pairs UI/API/schema/tests, uses additive migrations and data-preserving flag rollback.

## 14. Release decision, assumptions, blockers and next action

**`NOT_STARTED`.** Assumptions: authoritative rubrics/calendars, supported rites/jurisdictions, qualified reviewers, rights/provider/operations. Blockers: previous gates and missing implementation/approvals/restore/release evidence. Next at numeric turn: `LIT-42-01` read-only verification. Humans remain responsible for liturgical decisions.
