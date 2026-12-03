# PRD 49 | Historical Manuscript Transcription

Planning status: `NOT_STARTED` • Part II Catholic-specialized • Web → mobile → desktop • December 2, 2026

## 1. Product definition, scope, authority, goals and exclusions

A Catholic historical-manuscript digitization, handwriting transcription and translation workspace with human scholarly review. Authority: exact concept 49 and governing contracts/directives. Gated after Part I web/mobile and coordinated with No.37 rights. `/` neutral; direct Catholic links bypass it; no faith inference/Jewish clone. Excludes destructive imaging, autonomous authoritative transcription/translation, fabricated gaps, rights bypass, unrestricted dataset/model training and alteration of source files. `NOT_STARTED`.

## 2. Complete source-feature traceability

Source Part II paragraph 244, table 1, row 10, cells 0/1/2 zero-based.

| ID | Exact source / locator | Disposition | Acceptance / mapping | WP/test/status |
|---|---|---|---|---|
| `SRC-49-F001` | “Digitize manuscripts.” — `table 2 row 011 feature 1`; raw `p244/t1/r10/c2`, feature 0 | `SOURCE_REQUIREMENT` P0 | Authorized batch captures/imports preservation masters, derivatives, page order/color/scale/hash/rights/provenance and QC without source alteration. `/catholic/manuscripts/digitization`; ingest/QC; `manuscripts/pages/images`; operator/reviewer. | `MSS-49-02`; `49-T001`; `NOT_STARTED` |
| `SRC-49-F002` | “Transcribe historical handwriting.” — `table 2 row 011 feature 2`; raw `p244/t1/r10/c2`, feature 1 | `SOURCE_REQUIREMENT` P0 | Editor records diplomatic/normalized transcription aligned to page/region with uncertainty and human verification; machine text is only suggestion. | `/transcription`; HTR/editor/review; `transcriptions/segments`; transcriber/reviewer. | `MSS-49-03`; `49-T002`; `NOT_STARTED` |
| `SRC-49-F003` | “Translate historical documents.” — `table 2 row 011 feature 3`; raw `p244/t1/r10/c2`, feature 2 | `SOURCE_REQUIREMENT` P0 | Qualified translators create versioned translations aligned to verified source/transcription, with notes/uncertainty/review and no claim where illegible. | `/translation`; translation/review; `translations/segments`; translator/reviewer. | `MSS-49-04`; `49-T003`; `NOT_STARTED` |

`49-T004`–`009`: tenant/rights, preservation integrity, accessibility/languages, AI/human scholarship, restore/deep-link/rollback, release.

## 3. Personas, organizations, tenancy, roles and consent

Verified archive/custodian tenant; imaging operator; conservator; paleographer/transcriber; translator; scholarly/rights reviewer; public reader of approved editions; support. Grants collection/item/page/task/action/expiry scoped. Custody, ownership and reproduction rights distinct; No.37 use check required before publication/model use. Living-person/sensitive/sacred/community-restricted content classified. Contributors credited by consent; no inferred faith or public private notes.

## 4. Frontend architecture, routes, screens and states

Routes `/catholic/manuscripts`, `/collections/:id`, `/items/:id`, `/digitization/batches/:id`, `/items/:id/pages/:n`, `/transcription/:taskId`, `/translation/:taskId`, `/review`, and admin `/admin/manuscripts/{collections,rights,workflows,operations}`. Side-by-side zoom/image/region/text, page reorder/QC, uncertainty markup, version compare, comments and accessible published reading view. States received/quarantined/imaging/QC/ingested; draft/machine-suggested/human-review/verified/published/superseded. WCAG AA keyboard/focus/zoom/reflow/forced colors/reduced motion, image descriptions, transcription alternative, screen-reader editor, exact Unicode/script/bidi; direct links.

## 5. Backend services, rules and state machines

`CollectionService`, `DigitizationIngestService`, `ImageQCService`, `TranscriptionService`, `HTRAdapter`, `TranslationService`, `ScholarlyReviewService`, `RightsGateService`, audit/outbox. Asset `RECEIVED -> QUARANTINED -> IMAGED -> QC -> INGESTED -> RESTRICTED/PUBLISHABLE`; transcription/translation `DRAFT -> MACHINE_SUGGESTED(optional) -> HUMAN_REVIEW -> VERIFIED -> PUBLISHED`, with changes/superseded. Masters immutable/content-addressed; edits create derivatives/versions. AI suggestions retain model/training-policy/source region/confidence, cannot fill illegible text silently or publish. Human reviewer verifies each published unit. Jobs scan/hash/derivatives/OCR-HTR queues/index/rights expiry.

## 6. Data model, storage, isolation and lifecycle

Additive D1/private preservation storage: `manuscript_collections/items`; `digitization_batches`; `manuscript_pages`, `page_images`, `image_qc`; `text_regions`; `transcription_versions/segments/tokens`; `translation_versions/segments/notes`; `scholarly_reviews`; `rights_checks/publication_records`; grants/audit/outbox. Fields custodian ID/shelfmark, provenance/classification, page sequence, master/derivative object/hash/MIME/color/scale, source region coordinates, text/language/script/uncertainty/editor/model, version/status/reviewer. Index tenant/collection/item/page/task; public projection approved only. Preservation fixity/replication/restore tested; no real source in engineering.

## 7. Versioned APIs, integrations, jobs and events

Typed `/api/v1`: collections/items/pages; digitization upload intents/confirm/QC; task claim; transcription/translation segment version updates; review decision; publication; exports. Object/rights grants, cursor/version/idempotency/rate/errors `RIGHTS_BLOCKED`, `MASTER_IMMUTABLE`, `TASK_CONFLICT`, `HUMAN_VERIFICATION_REQUIRED`. Imaging/IIIF/OCR-HTR/translation providers require verified rights/no-training/retention. Events `manuscripts.page_ingested.v1`, `transcription_reviewed.v1`, `translation_reviewed.v1`, `publication_changed.v1`; minimal opaque.

## 8. Security, privacy, safeguarding, compliance and human review

Threats master corruption, rights leak, malicious files, prompt/source injection, fabricated text, cultural/sensitive disclosure, insider export and model reuse. Controls immutable hashes/WORM where appropriate, least privilege/MFA/reauth export/publication, private scanned storage/expiring URLs, rights gate, provenance/confidence, no silent overwrite/training, redacted logs, audit/access review/incident. Conservator approves handling/imaging; rights reviewer publication; paleographer/translator scholarly text. Privacy/copyright/cultural-patrimony/community restrictions reviewed.

## 9. Repository implementation map and compatibility decisions

Verified stack/paths; no manuscript module. Proposed `public/manuscripts/`, `public-worker/manuscripts/`, `admin/src|ui/manuscripts/`, additive migrations/tests and preservation buckets/indexes. Standard tests/check/dry deploy; none claimed. Decide collections/standards (e.g. IIIF/TEI only if approved), equipment, rights, languages/scripts, providers, preservation/retention.

## 10. Test strategy and acceptance evidence

Unit hashes/page order/regions/versions/Unicode/uncertainty/rights; integration storage/provider/outbox/restore; E2E `49-T001`–`009`: duplicate/interrupted batch, corrupt image, page reorder, immutable master, illegible text, fabricated suggestion, mixed scripts/bidi, stale task/concurrent edit, rights withdrawal, private item, provider outage, restore/deep link. Accessibility/scholarly/rights evidence required.

## 11. Deployment, observability, migration, rollback and operations

Synthetic scans isolated staging. CI gates fixity/schema/rights/auth/AI/a11y/restore/dry deploy. Rollout collection/ingest/QC → manual transcription → optional HTR → translation → rights-gated publication → pilot → production. Observe fixity, queue/QC/provider/unsupported suggestions/access without content. Abort corruption/leak/fabrication/restore/root regression. Rollback disables processing/publication, preserves masters/versions/audit/dual root.

## 12. Native mobile, desktop, offline and future integrations

Web first; mobile after Part I for approved capture/QC and review, not preservation master unless validated hardware/workflow. Desktop later for calibrated ingest/bulk editing. Nos.35/37/50 exchange scoped record/rights/language references only. `NOT_STARTED`.

## 13. Dependency-ordered work packages

`MSS-49-01` verify repo/rights/standards; `-02` digitization/QC (`49-T001`); `-03` transcription/HTR human review (`49-T002`); `-04` translation (`49-T003`); `-05` security/a11y/preservation/restore/pilot (`49-T004`–`008`); `-06` authorized production (`49-T009`). Additive paired UI/API/schema/tests, masters preserved on rollback.

## 14. Release decision, assumptions, blockers and next action

**`NOT_STARTED`.** Assumptions: collections/rights/equipment/standards/languages/scholars/providers/preservation. Blocked by prior gates and absent implementation/qualified rights/conservation/scholarly/privacy/security/accessibility/restore/release approvals. Next `MSS-49-01` read-only verification.
