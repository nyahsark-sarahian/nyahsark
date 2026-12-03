# PRD 41 | Homily Research Assistant

Planning status: `NOT_STARTED` • Part II Catholic-specialized • Web → mobile → desktop • December 2, 2026

## 1. Product definition, scope, authority, goals and exclusions

A source-grounded Catholic research workspace for Scripture, patristic writings, and historical/theological context used by authorized clergy and supervised researchers. Authority is the exact concept 41 source row, then the authoring/shared contracts, master prompt, current owner directives, `AGENTS.md`, and this design. It is gated until Part I web (05 → 06 → 01 before later concepts) and Part I mobile are validated. `/` remains a neutral dual-entry chooser; direct Catholic routes bypass it, never depend on storefront choice, create no faith profile, and imply no Jewish homily service.

Goals: verified editions, passage-level provenance, liturgical-day context, private research packets and accessible workflows. Exclusions: autonomous homily authorship/delivery, plagiarism, invented quotations, doctrinal judgment, congregation profiling, pastoral decisions, confession data, copyright evasion and general-model training on private notes. Status: `NOT_STARTED`.

## 2. Complete source-feature traceability

Source: Part II paragraph 244, table 1, row 2, cells 0/1/2 (zero-based).

| ID | Exact source text / locator | Disposition | Behavior / acceptance | Surface, service, data, permission | WP / test / status |
|---|---|---|---|---|---|
| `SRC-41-F001` | “Research Scripture.” — `table 2 row 003 feature 1`; raw `p244/t1/r2/c2`, feature 0 | `SOURCE_REQUIREMENT` P0 | Search/browse authorized Scripture editions and lectionary references with exact verse/edition/language and source links; no invented or silently conflated text. | `/catholic/homily-research/scripture`; scripture/search; `scripture_editions`, `scripture_passages`; corpus grant. | `HOM-41-02`; `41-T001`; `NOT_STARTED` |
| `SRC-41-F002` | “Locate patristic writings.” — `table 2 row 003 feature 2`; raw `p244/t1/r2/c2`, feature 1 | `SOURCE_REQUIREMENT` P0 | Retrieve licensed/public-domain patristic works by author/work/passage/theme with edition, translator, date, locator and qualification. | `/patristics`; patristic corpus/retrieval; `patristic_works`, `patristic_passages`; reader grant. | `HOM-41-03`; `41-T002`; `NOT_STARTED` |
| `SRC-41-F003` | “Access historical and theological context.” — `table 2 row 003 feature 3`; raw `p244/t1/r2/c2`, feature 2 | `SOURCE_REQUIREMENT` P0 | Human-reviewed context entries and research packets cite sources, distinguish interpretation, show limitations, and never present assistance as doctrine. | `/context`, `/packets`; context/packet/review; `context_entries`, `research_packets`; researcher/reviewer. | `HOM-41-04`; `41-T003`; `NOT_STARTED` |

Controls `41-T004`–`41-T009`: permission/rights isolation, source accuracy, accessibility/localization, AI/human review, restore/deep links/rollback, and live evidence.

## 3. Personas, organizations, tenancy, roles and consent

Tenants are verified Catholic institutions or licensed individual workspaces. Public readers see only approved corpora; clergy/researchers see own/assigned packets; theological/corpus reviewers validate context and sources; curators manage editions/rights; support has temporary audited access. Grants are corpus/workspace/action/expiry scoped and revocable. Private notes and intended congregation details are minimized; no audience religion, vulnerability, political view or confession is collected/inferred. Copyright/translation permissions are recorded separately from theological approval.

## 4. Frontend architecture, routes, screens and states

Proposed `/catholic/homily-research`, `/scripture`, `/patristics`, `/context`, `/liturgical-days/:date`, `/packets`, `/packets/:id`, and admin `/admin/homily-research/{corpus,context,rights,operations}`. Search shows exact source metadata; packet editor supports pinned quotations, notes, compare, citations and human review. States include loading/empty/restricted/superseded/rights-unavailable/provider-down/version-conflict. WCAG 2.2 AA: keyboard, focus, 44px targets, 400% reflow, forced colors, reduced motion, non-color citations, screen-reader announcements, accessible documents, exact `lang`/`dir`/bidi; no mirrored text. Direct links do not detour through `/`.

## 5. Backend services, rules and state machines

`ScriptureCorpusService`, `PatristicCorpusService`, `ContextService`, `LiturgicalReferenceService`, `RetrievalService`, `ResearchPacketService`, `RightsService`, `ReviewService`, audit/outbox. Corpus item `INGESTED -> VALIDATION -> AVAILABLE -> SUPERSEDED/WITHDRAWN`; context `DRAFT -> SOURCE_REVIEW -> THEOLOGICAL_REVIEW -> PUBLISHED`; packet `DRAFT -> REVIEW -> APPROVED -> ARCHIVED`. Retrieval is permission-filtered and passage-grounded. AI may suggest sources/outlines or summarize only with cited spans/model-policy version and human adoption; it cannot draft a final homily as approved, fabricate quotes, select doctrine, profile listeners or publish. Manual research remains available. Writes use versions/idempotency; jobs validate/index, expire rights/grants and flag source changes.

## 6. Data model, storage, isolation and lifecycle

Additive D1/private storage: `homily_corpora`/grants; `scripture_editions`, `scripture_passages`, `lectionary_references`; `patristic_authors`, `patristic_works`, `patristic_passages`; `context_entries`, `context_sources`, `context_reviews`; `liturgical_days`; `research_packets`, `packet_versions`, `packet_citations`, `private_notes`; `retrieval_runs/results`; `homily_audit/outbox`. Fields include stable locator, language, edition/translator, rights, source hash, effective/version status, tenant/owner/classification. Indexes are corpus/access first and stable locator/full-text second. Private notes never enter shared indexes. Retention separates enduring corpus from user packets/logs; backup restore proves hashes/grants. Synthetic notes only in tests.

## 7. Versioned APIs, integrations, jobs and events

Typed `/api/v1`: `GET /homily/scripture/search`, `GET /homily/patristics/search`, `GET /homily/context`, `GET /homily/liturgical-days/:date`, CRUD `/homily/packets`, `POST /homily/packets/:id/retrieval-runs`, `POST /homily/packets/:id/reviews`, and admin corpus/context imports. Bounded cursor, request ID, corpus/object authorization, version, rate limit and errors (`CORPUS_SCOPE_REQUIRED`, `SOURCE_SUPERSEDED`, `RIGHTS_UNAVAILABLE`, `HUMAN_REVIEW_REQUIRED`). Providers require verified licensing/no-training terms. Events `homily.corpus_changed.v1`, `homily.packet_reviewed.v1`, `homily.grant_revoked.v1` contain opaque IDs only; at-least-once/idempotent.

## 8. Security, privacy, safeguarding, compliance and human review

Threats: corpus/packet IDOR, copyright leak, source poisoning/prompt injection, fabricated quote, private-note exfiltration and stale grants. Controls: least privilege, corpus/matter authorization, MFA/reauth for export/grants, hashes/curator approval, private files/URLs, redacted logs, no private shared embeddings, rate/export limits, audit and incident response. Humans approve corpus/context/packet outputs; source text, editorial interpretation, machine suggestion and human conclusion are visibly distinct. No pastoral targeting, doctrinal certification, general AI training or commerce/storefront use.

## 9. Repository implementation map and compatibility decisions

Verified stack: Cloudflare Workers, D1, Supabase, JS/npm. Current paths include `public/`, `public-worker/dual-entry-contract.mjs`, `admin/src/{entrypoint,auth,http,schema,ai-policy-gate}.js`, `admin/ui`, migrations/tests; no module exists. Proposed: `public/homily-research/`, `public-worker/homily/`, `admin/src/homily/`, `admin/ui/homily/`, additive migrations/tests and isolated corpus binding. Commands: `npm test`, `npm run test:storefront`, `npm run test:admin`, `npm --prefix admin run check`, `npm run deploy:dry`; none claimed. Open: corpora/editions/rights, reviewers, provider, liturgical data and retention.

## 10. Test strategy and acceptance evidence

Unit: locator/edition/effective logic, permissions, citations, AI gate. Integration: D1/index/files/provider/outbox/restore. E2E `41-T001`–`41-T009`: exact/ambiguous citation, superseded source, wrong corpus/packet, invented quote attempt, prompt injection, rights removal, provider outage, concurrent packet, revoked grant, restore and deep link. Manual keyboard/NVDA/VoiceOver/400%/forced-color/reduced-motion tests. Evidence records command/commit/environment/time plus curator/theological review; passing mocks are not production.

## 11. Deployment, observability, migration, rollback and operations

Synthetic workspaces and licensed test corpus in isolated staging. CI gates schema, rights/auth/source/adversarial/a11y/restore/dry deploy. Rollout corpus → deterministic search → packets → reviewed context → optional assistant → restricted pilot → separately authorized production. Observe latency, index freshness, source gaps, unsupported suggestions, access/export without note contents. Abort on leakage, untraceable quote, rights violation, restore failure or dual-entry/deep-link regression. Rollback disables assistant/public projections while preserving corpus/packets/audit and `/` dual entry.

## 12. Native mobile, desktop, offline and future integrations

Responsive web first. Post-Part-I mobile may provide permitted search, saved sources and packet review; offline copyrighted/private packets default off and require encrypted device-bound expiry/revocation. Desktop later may support managed research. No. 42/43 may consume exact liturgical/source references through scoped APIs, never private notes. All `NOT_STARTED`.

## 13. Dependency-ordered work packages

`HOM-41-01` verify sources/rights/roles/repo/threat model; `HOM-41-02` Scripture/lectionary corpus/search (`41-T001`); `HOM-41-03` patristic corpus/retrieval (`41-T002`); `HOM-41-04` context/packets/human-reviewed assistance (`41-T003`); `HOM-41-05` security/a11y/restore/staging (`41-T004`–`008`); `HOM-41-06` authorized production (`41-T009`). Each maps actual files, pairs UI/API/schema/tests, uses additive migrations, preserves manual search, and rolls back by flags without deleting data or changing `/`.

## 14. Release decision, assumptions, blockers and next action

**`NOT_STARTED`.** Assumptions: approved corpora/rights/reviewers/provider/languages/operations. Blockers: prior gates, no implementation/licenses/qualified theological-canonical/privacy/security/accessibility approval or restore/release evidence. Next, only at numeric turn: `HOM-41-01` read-only verification. Human clergy remain responsible for homilies.
