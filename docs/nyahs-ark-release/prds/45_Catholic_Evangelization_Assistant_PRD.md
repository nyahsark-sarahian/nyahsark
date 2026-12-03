# PRD 45 | Catholic Evangelization Assistant

Planning status: `NOT_STARTED` • Part II Catholic-specialized • Web → mobile → desktop • December 2, 2026

## 1. Product definition, scope, authority, goals and exclusions

A Catholic resource/research/referral assistant for discovering formation resources, researching apologetics questions and locating human pastoral assistance. Authority: exact concept 45 plus governing contracts/directives. Gated after Part I web/mobile; depends on verified No. 1 pastoral-routing boundary. `/` stays neutral, direct links bypass it, and no faith inference/Jewish service clone occurs. Excludes targeted proselytization, spam, manipulation, autonomous doctrine/pastoral advice, emergency service, sacramental eligibility, guaranteed response, profiling and private-data model training. `NOT_STARTED`.

## 2. Complete source-feature traceability

Source Part II paragraph 244, table 1, row 6, cells 0/1/2 zero-based.

| ID | Exact source / locator | Disposition | Acceptance / mapping | WP/test/status |
|---|---|---|---|---|
| `SRC-45-F001` | “Discover formation resources.” — `table 2 row 007 feature 1`; raw `p244/t1/r6/c2`, feature 0 | `SOURCE_REQUIREMENT` P0 | Browse/search approved dated resources with audience/language/accessibility/source; no inferred ranking. `/catholic/evangelization/resources`; resource service; `formation_resources`; public/curator. | `EVA-45-02`; `45-T001`; `NOT_STARTED` |
| `SRC-45-F002` | “Research apologetics questions.” — `table 2 row 007 feature 2`; raw `p244/t1/r6/c2`, feature 1 | `SOURCE_REQUIREMENT` P0 | Research workspace retrieves cited authorized sources, shows competing/contextual qualifications and requires human-reviewed publication; no fabricated answer. | `/research`; retrieval/review; `research_questions`, `research_packets`; user/reviewer. | `EVA-45-03`; `45-T002`; `NOT_STARTED` |
| `SRC-45-F003` | “Locate human pastoral assistance.” — `table 2 row 007 feature 3`; raw `p244/t1/r6/c2`, feature 2 | `SOURCE_REQUIREMENT` P0 | User finds verified contacts or submits minimal consented referral; clear nonemergency warning/status; giving/purchases irrelevant. | `/pastoral-help`; directory/referral; `pastoral_contacts`, `assistance_referrals`; user/assigned human. | `EVA-45-04`; `45-T003`; `NOT_STARTED` |

`45-T004`–`009`: role/privacy, content/source accuracy, accessibility/localization, AI/human/safeguarding, restore/deep-link/rollback, release.

## 3. Personas, organizations, tenancy, roles and consent

Public visitor, account user, resource curator, theological/apologetics reviewer, verified parish/pastoral contact, referral coordinator, support operator. Organizations/contacts are verified with authority/freshness/coverage. Grants are tenant/resource/referral/action/expiry scoped. Pastoral referral uses minimal contact/category/location/availability/context and consent; no donation history, shopping, religion inference, detailed health/confession or public identity. Third-party/minor referrals require approved consent/safeguarding. Users can revoke communications and appeal content/referral handling.

## 4. Frontend architecture, routes, screens and states

Routes `/catholic/evangelization`, `/resources`, `/resources/:slug`, `/research`, `/research/:id`, `/pastoral-help`, `/referrals/:reference`, and admin `/admin/evangelization/{resources,research,contacts,referrals,operations}`. States verified/stale/unavailable, question draft/searching/source-gap/reviewed, referral submitted/triaged/assigned/acknowledged/closed/unable-to-serve. Emergency notice and alternatives; no donation prompt. WCAG 2.2 AA, keyboard/focus/44px/reflow/forced colors/reduced motion/captions/screen readers, correct language/bidi, direct deep links.

## 5. Backend services, rules and state machines

`FormationResourceService`, `ApologeticsCorpusService`, `ResearchService`, `PastoralDirectoryService`, `ReferralService`, `ConsentService`, review/audit/outbox. Resource `DRAFT -> REVIEW -> PUBLISHED -> STALE/WITHDRAWN`; research `DRAFT -> RETRIEVAL -> HUMAN_REVIEW -> COMPLETE`; referral `SUBMITTED -> TRIAGED -> ASSIGNED -> ACKNOWLEDGED -> IN_PROGRESS -> CLOSED`, with needs-information/reassigned/unable/cancelled. AI only passage-grounded suggestions with source/model version and human adoption; cannot judge a person, manufacture doctrine, promise pastoral care or route by giving/faith inference. Jobs freshness, grant expiry, minimal notifications and escalation to approved human.

## 6. Data model, storage, isolation and lifecycle

Additive D1/private storage: `formation_resources/versions/localizations`, `apologetics_sources/passages`, `research_questions/runs/results/packets/reviews`, `pastoral_organizations/contacts/verifications/availability`, `assistance_referrals/assignments/transitions/messages`, `consents`, `evangelization_audit/outbox`. Fields include source/date/rights/language/accessibility/reviewer, corpus locator/version, referral encrypted contact/minimal context/consent/retention. Public projections separate from private referrals; no commerce joins. Restore/revocation tested; synthetic referrals.

## 7. Versioned APIs, integrations, jobs and events

Typed `/api/v1`: `GET /evangelization/resources`, `POST /research`, `POST /research/:id/retrieval-runs`, `POST /research/:id/reviews`, `GET /pastoral-contacts`, `POST /pastoral-referrals`, `GET /pastoral-referrals/:reference`, assigned transitions/messages; admin resources/contacts verification. Bounds/rate limits/version/idempotency/errors `SOURCE_GAP`, `CONTACT_UNVERIFIED`, `REFERRAL_SCOPE_REQUIRED`, `NOT_EMERGENCY_SERVICE`. Minimal events `evangelization.resource_published.v1`, `referral_submitted/assigned.v1`; no question/context/contact in shared payload. No. 1 integration is minimal consented referral only.

## 8. Security, privacy, safeguarding, compliance and human review

Threats IDOR, abusive targeting, unsafe counsel, prompt injection, contact/referral leak, fake contact, minor/urgent-risk mishandling. Controls least privilege, MFA/reauth for publish/contact/access/export, verified contacts, private encrypted referrals, generic notifications, anti-abuse without covert religious profiling, redacted logs, audit/incident/safeguarding runbooks. Humans approve resources/research packets/contact verification/referral assignment. No automated persuasion score, faith inference, diagnosis, emergency guarantee, commerce/marketing reuse or general AI training.

## 9. Repository implementation map and compatibility decisions

Verified Workers/D1/Supabase/JS/npm and existing dual-entry/auth/http/schema/AI-policy/UI/migrations/tests; module absent. Proposed `public/evangelization/`, `public-worker/evangelization/`, `admin/src|ui/evangelization/`, additive migrations/tests, isolated corpus/private referral storage. Commands standard (`npm test`, storefront/admin/check/dry deploy); none claimed. Decide corpus/reviewers/contacts/safeguarding/No.1 contract/provider/retention.

## 10. Test strategy and acceptance evidence

Unit source/freshness/state/permissions/AI gate; integration D1/files/referral/outbox/restore; E2E `45-T001`–`009`: source gap/fabrication prompt, stale resource/contact, non-donor referral, wrong user/tenant, reassignment revocation, minor/urgent path, outage, consent withdrawal, deep link. Accessibility/manual screen readers/zoom. Actual commands/commit/environment and human reviewers required.

## 11. Deployment, observability, migration, rollback and operations

Synthetic staging, isolated providers. CI gates source/auth/safeguarding/a11y/restore/dry deploy. Rollout resources → research/manual review → directory → referral sandbox → trained pilot → authorized production. Observe freshness, source gaps, referral acknowledgment/queue/access without content. Abort unsafe advice/leak/unverified contact/failed restore/root regression. Rollback disables assistant/referrals/publication, preserves data/audit and dual-entry root.

## 12. Native mobile, desktop, offline and future integrations

Web first; mobile after Part I for resources, saved research and generic referral status; private offline disabled by default. Desktop later. No. 1 receives only explicit consented referral fields and returns opaque status; no donor/pastoral history. `NOT_STARTED`.

## 13. Dependency-ordered work packages

`EVA-45-01` verify repo/sources/contacts/No.1/safeguarding; `-02` resources (`45-T001`); `-03` research (`45-T002`); `-04` contacts/referrals (`45-T003`); `-05` security/a11y/restore/pilot (`45-T004`–`008`); `-06` authorized production (`45-T009`). Pair UI/API/schema/tests; additive/data-preserving rollback; no real outreach/deploy without authority.

## 14. Release decision, assumptions, blockers and next action

**`NOT_STARTED`.** Assumptions: sources/reviewers/contacts/safeguarding/No.1/provider/operations. Blocked by prior releases and absent implementation/qualified approvals/restore/release evidence. Next at numeric turn: `EVA-45-01` read-only verification. Humans provide pastoral care and authoritative answers.
