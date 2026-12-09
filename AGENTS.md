# Nyah's Ark agent instructions

## Current owner directive — December 3, 2026

The owner removed the Codex halt gates. Cursor builds all 50 PRDs and all 314 source functions continuously until each one is finished. A missing reviewer, a `LIVE_VERIFIED` label, a `BLOCKED` row, or a `DEPENDENCY_GATED` row is not a reason to stop the next local function. Preferred build order remains `05 -> 06 -> 01 -> 02 -> 03 -> 04 -> 07 -> 08 -> 09 -> 10–50`, and each slice stays independently testable. Do not launch conflicting agents against the same worktree.

Read `docs/nyahs-ark-release/PRD_AUTHORING_CONTRACT.md`, `docs/nyahs-ark-release/PRD_INDEX.md`, and `docs/nyahs-ark-release/CURSOR_FIRST_NINE_EXECUTION.md` before acting. Do not claim `TESTED`, `STAGING_VERIFIED`, `RELEASE_APPROVED`, or `LIVE_VERIFIED` without a recorded run. Commit, push, deploy, DNS, live migration, real payment, donation, refund, payroll, production email, or a credential change only when the current request asks for that action.

The existing catalog, commerce, admin, and provider contracts remain in force. Read `docs/IMPLEMENTATION_CONTRACT.md` and `DESIGN.md` before changing listing, checkout, media, or visual behavior. This section adds the dual-entry release contract; it does not replace those documents.

## Release control

On every session, read `docs/nyahs-ark-release/RELEASE_LEDGER.md` and resume the unfinished package named there. The governing specification copies are in `docs/nyahs-ark-release/source/`. `App Idea(1)(1).docx` stays outside the repository and is not modified.

- `/` is permanently the neutral dual-faith choice page once dual entry is cut over.
- The complete current production logo lockup stays unchanged and unmirrored. Only an extracted right-side graphical emblem may be mirrored. No wordmark or English, Hebrew, or Yiddish live text may be mirrored.
- Proposed multilingual copy requires recorded fluent-language and Jewish-stakeholder approval before production.
- Entry must work with reduced motion and without JavaScript.
- Store choice is explicit. Do not infer it.
- Catalogs, publication approval, content, taxonomy, search, caches, media, feeds, sitemaps, and reviewer scopes stay separate. Commerce infrastructure is common and storefront context is immutable.
- Carts stay separate across storefront switching, with no automatic merge or discard.
- Direct and legacy links bypass the selector.
- No. 6 uses explicit catalog targets and separate approvals.
- No. 1 Offertory remains Catholic-only.
- Build order is 05, then 06, then 01, followed by 02, 03, 04, 07, 08, 09, and 10–50. Keep building the later functions locally. A missing live gate does not pause that work.
- Every post-cutover rollback or incident retains dual entry or a static accessible two-choice page.
- Do not restore a Catholic-only root after dual-entry cutover.

Use only `NOT_STARTED`, `IN_PROGRESS`, `IMPLEMENTED`, `TESTED`, `STAGING_VERIFIED`, `RELEASE_APPROVED`, `LIVE_VERIFIED`, `BLOCKED`, and `DEPENDENCY_GATED`. Map repository paths to the PRD proposals in `docs/nyahs-ark-release/DECISIONS.md` instead of creating a second stack.

COM-05-02 is `TESTED` locally. COM-05-03 is `IN_PROGRESS` locally. Resume at the unfinished concept 05 work, then continue through the remaining concepts. Do not stop at No. 6.
