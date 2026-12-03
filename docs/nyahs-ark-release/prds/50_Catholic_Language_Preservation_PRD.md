# PRD 50 | Catholic Language Preservation

Planning status: `NOT_STARTED` • Part II Catholic-specialized • Web → mobile → desktop • December 2, 2026

## 1. Product definition, scope, authority, goals and exclusions

A Catholic heritage-language repository to preserve religious texts/recordings, access minority-language resources and contribute historical linguistic materials under fluent/community/rights review. Authority: exact concept 50 and governing contracts/directives. Gated after Part I web/mobile and prior numeric concepts. `/` neutral; Catholic direct links bypass it; no faith inference or Jewish-language clone. Excludes extractive data collection, automatic authoritative translation, speaker/dialect ranking, voice biometrics/cloning, public release/model training without consent/community authority, and invented metadata. `NOT_STARTED`.

## 2. Complete source-feature traceability

Source Part II paragraph 244, table 1, row 11, cells 0/1/2 zero-based.

| ID | Exact source / locator | Disposition | Acceptance / mapping | WP/test/status |
|---|---|---|---|---|
| `SRC-50-F001` | “Preserve religious texts and recordings.” — `table 2 row 012 feature 1`; raw `p244/t1/r11/c2`, feature 0 | `SOURCE_REQUIREMENT` P0 | Ingest preservation master plus provenance/rights/language/dialect/speaker consent/classification/fixity and accessible derivative; no alteration/public default. `/catholic/languages/resources`; preservation service; `language_resources/media`; curator. | `LAN-50-02`; `50-T001`; `NOT_STARTED` |
| `SRC-50-F002` | “Access minority-language resources.” — `table 2 row 012 feature 2`; raw `p244/t1/r11/c2`, feature 1 | `SOURCE_REQUIREMENT` P0 | Search/browse only approved resources with exact language/script/dialect, source, rights, transcript/captions and honest coverage; restricted/community resources enforce access. | `/languages/:code`; catalog/access; `languages`, `resource_publications`; public/granted reader. | `LAN-50-03`; `50-T002`; `NOT_STARTED` |
| `SRC-50-F003` | “Contribute historical linguistic materials.” — `table 2 row 012 feature 3`; raw `p244/t1/r11/c2`, feature 2 | `SOURCE_REQUIREMENT` P0 | Contributor submits material, authority/provenance/consent/desired access; rights, fluent language and community reviewers approve/reject/request changes before preservation/publication. | `/contribute`; contribution/review; `language_contributions/reviews`; contributor/reviewer. | `LAN-50-04`; `50-T003`; `NOT_STARTED` |

`50-T004`–`009`: tenant/community rights, preservation integrity, accessibility/scripts, AI/consent/human review, restore/deep-link/rollback, release.

## 3. Personas, organizations, tenancy, roles and consent

Verified archive/church/community steward tenant; contributor; speaker/rights subject; fluent language/dialect reviewer; community/cultural authority; archivist; rights/privacy reviewer; public/granted reader; support. Grants collection/resource/action/expiry scoped. Community governance may be required even where copyright permits publication. Consent distinguishes preservation, internal access, public stream/download, transcript/translation, attribution/anonymity and model/training use (default no). Revocation effects and enduring historical/contractual records are clear. No speaker faith/ethnicity inference; sensitive locations/ritual/community-restricted materials protected.

## 4. Frontend architecture, routes, screens and states

Routes `/catholic/languages`, `/languages/:languageId`, `/resources/:id`, `/collections/:id`, `/contribute`, `/contributions/:reference`, `/review`; admin `/admin/languages/{registry,collections,rights,community,operations}`. Resource page offers original text/audio/video, accessible transcript/captions, translations explicitly labeled, provenance/rights/access/usage. States draft/uploading/scan/preservation-QC/rights-review/language-review/community-review/approved/published/restricted/withdrawn. WCAG AA keyboard/focus/44px/reflow/forced colors/reduced motion, audio controls/transcripts/captions, exact Unicode normalization/font fallback, `lang`/`dir`/bidi, no mirrored text, direct links.

## 5. Backend services, rules and state machines

`LanguageRegistryService`, `PreservationService`, `ContributionService`, `RightsConsentService`, `LanguageReviewService`, `CommunityGovernanceService`, `PublicationService`, `TranscriptionAlignmentService`, audit/outbox. Contribution `DRAFT -> SUBMITTED -> PRESERVATION_QC -> RIGHTS_REVIEW -> LANGUAGE_REVIEW -> COMMUNITY_REVIEW -> APPROVED -> PRESERVED -> PUBLISHED`, with changes/rejected/restricted/withdrawn. Masters immutable/content-addressed; derivatives versioned. AI may propose transcription/metadata/translation only when rights/consent allow, with model/source/confidence and fluent human review; no voice cloning, dialect classification of people, silent normalization or training default. Jobs fixity/derivatives/scan/review reminders/consent withdrawal/index invalidation.

## 6. Data model, storage, isolation and lifecycle

Additive D1/private preservation storage: `language_registry` (names/codes/scripts/dialects/community labels/approvals); `language_collections`; `language_resources/versions`; `preservation_objects/derivatives/fixity_checks`; `text_segments`, `audio_segments`, `transcripts`, `translations`; `contributors/speaker_consents` separately private; `rights_records`, `access_policies`; `language_contributions`; `rights/language/community_reviews`; `resource_publications`; audit/outbox. Fields source/provenance/date/place sensitivity, language/script/dialect uncertainty, master hash/format/duration, consent/rights versions, access/training flags. Public index only approved fields; backup replication/fixity/restore tested. Synthetic materials.

## 7. Versioned APIs, integrations, jobs and events

Typed `/api/v1`: `GET /languages`, `GET /language-resources`; authorized stream/download; contribution create/upload/submit/status; review decisions; admin registry/collections/access/rights; consent withdrawal. Cursor/version/idempotency/rate/errors `COMMUNITY_APPROVAL_REQUIRED`, `RIGHTS_BLOCKED`, `RESOURCE_RESTRICTED`, `FIXITY_FAILED`, `TRAINING_NOT_CONSENTED`. Preservation/transcription/translation providers require explicit terms and consent. Events `language.resource_preserved.v1`, `contribution_review_requested.v1`, `publication_changed.v1`, `consent_withdrawn.v1`; minimal opaque, idempotent.

## 8. Security, privacy, safeguarding, compliance and human review

Threats cultural extraction, speaker deanonymization/location leak, rights/consent bypass, voice cloning, corpus scraping, malicious media, prompt injection, silent mistranslation and master corruption. Controls least privilege, MFA/reauth export/publication/access policy, community approvals, private scanned storage/expiring streams, download controls where lawful, hashes/fixity, anti-scrape/rates, no public bulk dataset by default, redacted logs, audit/incident/takedown. Fluent and community humans validate language/dialect/transcript/translation/publication; rights/privacy humans validate consent. No general model training, religion/ethnicity profiling or commerce personalization.

## 9. Repository implementation map and compatibility decisions

Verified Workers/D1/Supabase/JS/npm; module absent. Proposed `public/languages/`, `public-worker/languages/`, `admin/src|ui/languages/`, additive migrations/tests and preservation buckets/indexes. Standard test/check/dry deploy commands; none claimed. Decide languages/communities/naming/rights/consent/preservation formats/reviewers/providers/retention and relationship to Nos.37/49.

## 10. Test strategy and acceptance evidence

Unit Unicode/normalization/bidi/access/consent/state/fixity; integration storage/media/provider/outbox/withdrawal/restore; E2E `50-T001`–`009`: corrupt/interrupted upload, wrong dialect/script, restricted/community material, revoked consent, scrape/download, voice-clone/training attempt, machine mistranslation, mixed RTL/LTR, missing transcript, wrong tenant, provider outage, restore/deep link. Manual fluent/community/accessibility review and actual evidence required.

## 11. Deployment, observability, migration, rollback and operations

Synthetic/public-domain approved staging only. CI gates fixity/rights/consent/community/auth/a11y/Unicode/restore/dry deploy. Rollout registry → preservation ingest → restricted access → contribution/review → approved public projection → community pilot → authorized production. Observe fixity/queue/provider/access/scrape without content/speaker identity. Abort corruption/consent/community/rights leak/mistranslation/restore/root regression. Rollback unpublishes/blocks access but preserves masters/reviews/audit and dual-entry root.

## 12. Native mobile, desktop, offline and future integrations

Web first; post-Part-I mobile for consented capture, playback and review with encrypted resumable upload; restricted offline default off. Desktop later for managed archival ingest. No.49 exchanges scoped transcription/translation versions; No.37 rights result; no blanket corpus access/training. `NOT_STARTED`.

## 13. Dependency-ordered work packages

`LAN-50-01` verify repo/communities/languages/rights/standards; `-02` preservation/registry (`50-T001`); `-03` accessible access/catalog (`50-T002`); `-04` contribution/review/governance (`50-T003`); `-05` security/a11y/fixity/restore/pilot (`50-T004`–`008`); `-06` authorized production (`50-T009`). Pair UI/API/schema/tests; additive/data-preserving rollback; no real material/provider/deploy without authority.

## 14. Release decision, assumptions, blockers and next action

**`NOT_STARTED`.** Assumptions: participating language communities, names/dialects, rights/consents, fluent/community reviewers, preservation standards/providers/operations. Blocked by all prior gates and absent implementation/qualified community/rights/privacy/security/accessibility/preservation/restore/release approval. Next at numeric turn: `LAN-50-01` read-only verification. Communities and qualified humans control preservation and access decisions.
