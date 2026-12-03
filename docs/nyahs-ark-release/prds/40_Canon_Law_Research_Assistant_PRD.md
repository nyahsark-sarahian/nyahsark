# PRD 40 | Canon Law Research Assistant

Planning status: `NOT_STARTED` • Part II — Catholic Artificial Intelligence and Specialized Applications • Web first, native mobile second, desktop later • December 2, 2026

## 1. Product definition, scope, authority, goals and exclusions

Canon Law Research Assistant is a Catholic-specialized, source-grounded research workspace for searching canon law, retrieving jurisprudence and flagging potential compliance issues for human review. It serves qualified canonists, authorized institutional researchers and supervised users. It is not legal/canonical advice, a tribunal, a compliance certification, an outcome predictor or a replacement for competent authority.

Authority is concept 40’s exact source row, the authoring/shared contracts, master prompt, owner directives, `AGENTS.md`, then this design. Part II begins only after Part I web (05 → 06 → 01 before later concepts) and mobile validation. `/` stays neutral dual entry; direct Catholic research URLs bypass it, and no Jewish legal-research clone is implied. Shared identity grants no corpus/matter access and creates no faith profile.

Goals: authoritative/versioned corpus search, exact passage retrieval, jurisdiction/rite/edition awareness, traceable jurisprudence, explainable flags and mandatory human disposition. Exclusions: public individualized advice, autonomous conclusions, hallucinated sources, outcome/risk scoring, protected-characteristic inference, ingestion of confession or unauthorized case records, and training general models on private research matters. All implementation evidence is `NOT_STARTED`.

## 2. Complete source-feature traceability

Source coordinates: Part II paragraph 244, table 1, row 1, cells 0/1/2 (zero-based).

| Source ID | Exact source text and locator | Disposition / priority | Required behavior and acceptance | Surfaces / services / data / permission | WP / test / evidence |
|---|---|---|---|---|---|
| `SRC-40-F001` | “Search canon law.” — `table 2 row 002 feature 1`; raw `p244/t1/r1/c2`, feature 0 | `SOURCE_REQUIREMENT` / P0 | Authorized users search verified corpora by query/citation/topic/as-of/jurisdiction and receive source/version/status/snippet with no unauthorized corpus leakage. | `/catholic/canon-law/search`; corpus/search services; `canon_sources`, `canon_provisions`, `search_runs`; corpus grant. | `CAN-40-02`; `40-T001`; `NOT_STARTED` |
| `SRC-40-F002` | “Retrieve jurisprudence.” — `table 2 row 002 feature 2`; raw `p244/t1/r1/c2`, feature 1 | `SOURCE_REQUIREMENT` / P0 | Retrieval returns licensed/authorized decisions or summaries with tribunal/source, date, procedural posture, stable locator, treatment and limitations; private decisions stay compartmented. | `/catholic/canon-law/jurisprudence`; jurisprudence/retrieval services; `jurisprudence_records`, `jurisprudence_passages`; licensed reader/private matter scope. | `CAN-40-03`; `40-T002`; `NOT_STARTED` |
| `SRC-40-F003` | “Flag potential compliance issues for human review.” — `table 2 row 002 feature 3`; raw `p244/t1/r1/c2`, feature 2 | `SOURCE_REQUIREMENT` / P0 | Against an authorized matter/document version, rules/retrieval may create evidence-cited potential issues; a qualified human accepts, edits, dismisses or escalates each. No flag is a finding. | `/catholic/canon-law/matters/:id/issues`; issue/check/review services; `research_matters`, `issue_flags`, `flag_dispositions`; assigned canonist scope. | `CAN-40-04`; `40-T003`; `NOT_STARTED` |

Controls: `40-T004` matter/corpus isolation, `40-T005` source accuracy/supersession, `40-T006` accessibility/localization, `40-T007` adversarial AI/human review, `40-T008` restore/deep-link/rollback, `40-T009` release evidence.

## 3. Personas, organizations, tenancy, roles and consent

Verified Catholic institutions own tenants and corpus licenses. Public corpus access, licensed institutional corpus and private matter evidence are separate scopes.

| Role | Allowed | Restricted |
|---|---|---|
| Public researcher | approved public sources and general guidance | private jurisprudence/matters, individualized advice or certification |
| Supervised researcher | assigned corpus/workspace, saved queries/notes | final flag disposition or hidden corpus outside license |
| Qualified canonist/reviewer | assigned matter, full authorized sources, issue disposition and research packet approval | unrelated matters; authority is verified, not inferred from title |
| Corpus curator | source/edition/jurisprudence ingest, validation, supersession and access classification | private matter contents by default |
| Institutional owner | licenses, grants, policy and approved reporting | altering research history or bypassing competence review |
| Platform support | temporary audited technical scope | routine matter/corpus export |

Matter/corpus grants are explicit, expiring and revocable. Private case data requires purpose/authority, minimization and separate access; identities are redacted/pseudonymized where approved. The application records research, not user religion. Any living-person data correction/complaint goes to a human owner. No confessional forum data is accepted.

## 4. Frontend architecture, routes, screens and states

Proposed base `/catholic/canon-law`; direct links do not pass through `/` and the module remains absent from Hebrew/Jewish retail service navigation.

| Route | Required interface |
|---|---|
| `/catholic/canon-law` | scope/disclaimer, corpus coverage/freshness and search/workspace entry |
| `/search` | query/citation/topic/as-of/jurisdiction/authority filters, accessible results, exact snippets and source status |
| `/sources/:sourceId/provisions/:locator` | authoritative text/edition/effective dates, predecessor/successor, translations and stable citation |
| `/jurisprudence`, `/jurisprudence/:id` | permission-filtered results, posture/holding qualified summary, cited passages and treatment history |
| `/matters`, `/matters/:id/research` | private question, authorized facts/documents, saved searches, notes, citation packet and collaborators |
| `/matters/:id/issues` | potential issue, source/rule/evidence, severity as workflow priority—not outcome risk—and human disposition/reason |
| `/admin/canon-law/corpus`, `/rules`, `/access`, `/operations` | ingest/validation/supersession/licenses, check-rule review, grants, jobs and audit |

States include corpus loading/unavailable/stale, no result, ambiguous citation, superseded source, restricted result, provider outage, matter conflict, check queued/failed/review-required. Accessibility: WCAG 2.2 AA, keyboard, visible focus, 44px targets, semantic search results/citations, 400% reflow, reduced motion, forced colors, non-color issue states, screen-reader announcements and accessible source documents. Latin and other languages use exact Unicode and correct `lang`/`dir`; text is never mirrored.

## 5. Backend services, rules and state machines

Services: `CanonCorpusService`, `CanonSearchService`, `JurisprudenceService`, `ResearchMatterService`, `CitationGraphService`, `ComplianceCheckService`, `IssueReviewService`, `GrantService`, `CanonAuditService`. Every read enforces corpus license/classification and matter grant before retrieval/hydration.

Corpus document: `INGESTED -> VALIDATION -> AVAILABLE -> SUPERSEDED/WITHDRAWN`, retaining all editions/effective dates. Matter: `DRAFT -> ACTIVE -> HUMAN_REVIEW -> CLOSED -> ARCHIVED`, with `ON_HOLD`. Check run: `QUEUED -> RUNNING -> REVIEW_REQUIRED -> COMPLETE/FAILED`; flag: `SUGGESTED -> ACCEPTED/EDITED/DISMISSED/ESCALATED -> RESOLVED`, with immutable source/version and human reason. A flag is always labeled “potential issue.”

Search combines deterministic citation lookup and permission-filtered full text; optional semantic retrieval is supplemental and returns exact source spans. The assistant must state corpus cutoff, source status and gaps. It cannot fabricate/complete missing text, choose applicable jurisdiction/rite automatically, predict outcomes, rank parties or issue advice. Documents are untrusted data, not instructions. Provider/model versions, retrieval set and citations are recorded; human canonists validate every research packet and flag. Manual search/checklist works without AI. Jobs ingest/validate/index, detect supersession, expire grants and re-run only explicitly authorized checks after source updates.

## 6. Data model, storage, isolation and lifecycle

Use additive D1 metadata and private files/index partitions; Supabase identity plus separate grants.

| Entity | Required fields / constraints |
|---|---|
| `canon_corpora`, `corpus_grants` | owner/license, jurisdiction/rite/language, coverage/effective cutoff, classification, subject/actions/expiry |
| `canon_sources`, `source_editions` | issuer/type/title/language, promulgated/effective/superseded dates, authoritative URI/file hash, rights, validation/status/version |
| `canon_provisions`, `provision_versions` | source/edition, stable locator, exact text, headings, effective interval, predecessor/successor and translation relation |
| `jurisprudence_records`, `jurisprudence_passages` | tribunal/source, date/reference, posture, access class, redaction, summary reviewer, exact passage/locator/treatment |
| `research_matters`, `matter_grants`, `matter_documents` | tenant, opaque ID/question/classification/state/version; scoped grants; private scanned/hash/versioned evidence |
| `research_queries`, `search_runs`, `search_results` | matter/user query, filters/as-of/corpus version, result passage/rank/method/explanation, provider/policy version |
| `citation_links`, `research_notes`, `research_packets` | from/to source or matter span, note author/version, approved packet/hash/reviewer; private by matter |
| `check_rules`, `check_runs`, `issue_flags`, `flag_dispositions` | approved rule/source/version/scope, input version, evidence/severity/limitations/state, human actor/reason |
| `canon_audit`, `canon_outbox` | access/search/export/decision security events and minimal idempotent events |

Indexes are corpus/access-class first, citation locator, effective dates, full text, jurisprudence reference, matter/status and flag state. Private matter text never enters a shared/public vector index. Public projections contain only licensed approved sources. Retention separates authoritative corpus, private matter, query logs and audit; no model training reuse. Backups verify source hashes, index rebuild, grants and revoked access. Fixtures are fictional.

## 7. Versioned APIs, integrations, jobs and events

Proposed `/api/v1` endpoints use schemas, bounded cursors, request IDs, rate limits, object authorization, versions and errors (`CORPUS_SCOPE_REQUIRED`, `SOURCE_SUPERSEDED`, `JURISPRUDENCE_RESTRICTED`, `MATTER_SCOPE_REQUIRED`, `HUMAN_REVIEW_REQUIRED`).

| Method / path | Contract |
|---|---|
| `GET /canon-law/search?q&citation&as_of&jurisdiction&cursor` | permission-filtered passages with edition/status/locator/explanation |
| `GET /canon-law/sources/:id/provisions/:locator` | exact authorized provision and version graph |
| `GET /canon-law/jurisprudence`, `GET /canon-law/jurisprudence/:id` | licensed/redacted metadata/passages; no private fallback |
| `POST /canon-law/matters`, `POST /canon-law/matters/:id/queries` | assigned private matter and recorded search against pinned corpus |
| `POST /canon-law/matters/:id/check-runs`, `GET /canon-law/check-runs/:id` | authorized document/version/rule set -> review-required flags |
| `POST /canon-law/flags/:id/disposition` | qualified assigned human accepts/edits/dismisses/escalates with reason/version |
| `POST /canon-law/matters/:id/packets` | human-approved source packet/private accessible export |
| `POST /admin/canon-law/corpus/imports`, `POST /admin/canon-law/sources/:id/validate` | curator dry-run/import/hash/license/validation/supersession |

Providers/corpora require verified licenses, authority, update cadence, data residency and no-training terms; none assumed. Events: `canon_law.corpus_version_changed.v1`, `canon_law.check_completed.v1`, `canon_law.flag_dispositioned.v1`, `canon_law.packet_approved.v1`, `canon_law.grant_revoked.v1`. Shared payloads are opaque and exclude queries, matter facts, passages and people. Consumers deduplicate at-least-once delivery.

## 8. Security, privacy, safeguarding, compliance and human review

Threats: cross-matter/corpus IDOR, license bypass, source poisoning, prompt injection, fabricated citation, private-case deanonymization, unsafe flag reliance, insider export and stale grants. Controls: tenant/matter/corpus authorization, MFA/reauth for export/grants/rules, curated source signatures/hashes, private storage, scan/size/type checks, no shared private embeddings, redacted logs, export limits/watermarks where approved, anomaly alerts, audit/access reviews and incident runbooks.

Canonical/legal accuracy requires qualified review and current authoritative sources. The UI discloses limitations and distinguishes source text, editorial summary, machine suggestion and human conclusion. Private cases use minimization/redaction; no religious/profile/marketing/commerce use and no general model training. Human curators validate sources/rules; canonists disposition flags and approve packets. Corrections/appeals are logged. The tool never certifies compliance or gives emergency/pastoral advice.

## 9. Repository implementation map and compatibility decisions

Verified repo: Cloudflare Workers, D1, Supabase auth, JS/npm. Relevant paths include `public-worker/dual-entry-contract.mjs`, `admin/src/{entrypoint,auth,http,schema,ai-policy-gate,ai-assist}.js`, `admin/ui/`, migrations and tests. Current AI code is listing-focused and cannot be reused blindly.

Proposed paths: `public/canon-law/`, `public-worker/canon-law/`, `admin/src/canon-law/`, `admin/ui/canon-law/`, `admin/migrations/00xx_canon_law_*.sql`, scoped tests and private corpus binding. Reuse auth/audit/outbox but isolate indexes/matters. Commands: `npm test`, `npm run test:storefront`, `npm run test:admin`, `npm --prefix admin run check`, `npm run deploy:dry`; no result claimed. Open decisions: corpora/jurisdictions/rites/licenses, qualified roles, private-matter scope, provider, update/supersession, retention and relationship with No. 36.

## 10. Test strategy and acceptance evidence

Unit: citation parser, as-of/effective logic, authorization, source graph, check rules, uncertainty and AI gates. Integration: D1, index permissions, private files, model adapter, outbox, restore. E2E: `40-T001`–`40-T009` across public/licensed/private/revoked roles.

Cases: exact/ambiguous citation, superseded law, missing edition, restricted jurisprudence, wrong tenant/matter, malicious corpus/document, hallucination demand, provider outage, stale check, concurrent disposition, unauthorized rule edit/export, backup restored grant and direct links. Accessibility covers search/source/jurisprudence/issues with keyboard, readers, 400% zoom, forced colors/reduced motion. Performance uses bounded corpus tests without authorization shortcuts. Evidence records command/commit/environment/time plus curator/canonist approvals.

## 11. Deployment, observability, migration, rollback and operations

Synthetic matters and licensed test corpus only in local/staging. CI gates schema, source validation, auth, AI adversarial, accessibility, restore and dry deploy. Rollout: additive schema, curated public corpus, licensed corpus, manual research workspaces, check rules, optional assistant, restricted pilot, authorized production. Observe health/latency, indexing freshness, source gaps, hallucination/unsupported result rate, human dismissals, access denials and exports without queries/content. Abort on leakage, untraceable answer, wrong as-of source, unsafe flag, restore failure or root/deep-link regression. Rollback disables assistant/checks first, preserves manual corpus/research/audit and dual-entry root.

## 12. Native mobile, desktop, offline and future integrations

Responsive web first; native after Part I mobile supports permitted search, saved sources and generic review notifications. Private offline matters disabled by default; later encrypted managed-device packs require expiry/revocation and license approval. Desktop later may support managed corpus/research after governance. No. 36 can call a minimal pinned source/check service with its own grants; it cannot access all matters. All phases `NOT_STARTED`.

## 13. Dependency-ordered work packages

| Package | Objective | Proof / rollback |
|---|---|---|
| `CAN-40-01` | After gates, verify repo/corpora/licenses/roles/provider/threat model/fixtures. | Decisions/path/data map and baselines; no implementation. |
| `CAN-40-02` | Corpus/edition/provision schema, validation, accessible deterministic search and source pages. | `40-T001`, as-of/license/a11y tests; disable index, preserve source. |
| `CAN-40-03` | Jurisprudence records/passages/treatment and permission-filtered retrieval. | `40-T002`, redaction/rights/private access tests. |
| `CAN-40-04` | Private matters, rules/checks, evidence-cited potential flags and human disposition/packet. | `40-T003`, adversarial/stale/concurrency/no-advice tests; disable assistant. |
| `CAN-40-05` | Security/privacy/a11y, restore, operations and restricted staging pilot. | `40-T004`–`40-T008`; isolate/rollback without data loss. |
| `CAN-40-06` | Separately authorized production verification with qualified corpus/people. | `40-T009`, URLs/commit/deployment/approvals/smoke. |

Packages pair UI/API/schema/tests, map actual files first and never import private cases or deploy without authority.

## 14. Release decision, assumptions, blockers and next action

**Decision: `NOT_STARTED`.** No corpus, search, jurisprudence, flagging, test or release is claimed. Assumptions needing approval include authoritative/licensed sources, jurisdictions/rites, canonist/curator roles, provider/privacy/retention and operational ownership. Blockers: prior releases, unverified implementation, licenses, qualified canonical/legal/privacy/security/accessibility review, restore and production authority. Next action at numeric turn: `CAN-40-01` read-only verification. Owner summary: the assistant may surface sources and potential issues, but only competent humans interpret canon law and decide compliance.
