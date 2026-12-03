# Cursor handoff — begin the first nine Nyah’s Ark concepts tonight

Owner directive • December 2, 2026

## Outcome required

Use the complete 50-PRD set indexed by `PRD_INDEX.md`. Begin the Part I implementation program tonight for original concepts 01 through 09. Do not replace the existing repository, discard current uncommitted work, or create a disconnected greenfield application.

## Read before acting

1. `AGENTS.md`
2. `docs/nyahs-ark-release/PRD_AUTHORING_CONTRACT.md`
3. `docs/nyahs-ark-release/PRD_INDEX.md`
4. `docs/nyahs-ark-release/source/00_SHARED_ARCHITECTURE_AND_RELEASE_CONTRACT.md`
5. `docs/nyahs-ark-release/source/Nyahs_Ark_50_Section_Master_Development_Prompt_v3.md`
6. The nine Part I PRDs, resolving Nos. 01, 05, and 06 to the governing files in `source/`
7. `docs/nyahs-ark-release/RELEASE_LEDGER.md`, `DECISIONS.md`, `REQUIREMENTS_TRACEABILITY.md`, and `ROUTE_MATRIX.md`

## Latest owner authorization and interpretation

All nine Part I concepts are authorized for the implementation program. Maintain the already established dependency order:

`05 -> 06 -> 01 -> 02 -> 03 -> 04 -> 07 -> 08 -> 09`

Start immediately with the current unfinished package `COM-05-03`. Planning, API contracts, interface compatibility, and dependency discovery may cover the remaining eight concepts, but application code must advance through small, test-backed packages so the existing working website and the current commerce changes are not destabilized. Do not interpret “begin the first nine” as permission to launch nine conflicting agents against the same worktree.

## First execution cycle

1. Re-read the dirty-worktree status and identify changes already owned by the active No. 05 work.
2. Run the narrow existing baseline tests needed to confirm the starting point. Record commands, exit codes, counts, and failures.
3. Reconcile `DEC-015` before any admin Worker change: production currently uses the uncommitted email-only allowlist flow, while GitHub `main` still contains the obsolete username alias. Preserve Sarah’s legitimate access and do not deploy, reset, or alter credentials.
4. Reconcile `COM-05-03` against the current PRD and repository. Do not silently publish proposed Hebrew/Yiddish copy or unreviewed merchandise.
5. Implement the smallest independently testable `COM-05-03` slice that does not require an unavailable approval or production credential.
6. Add or update focused regression tests before or with the implementation.
7. Run those tests and the relevant full repository suite.
8. Update the ledger honestly with files changed, tests, blockers, and exact next action.
9. Continue to the next safe slice. If a gate blocks release, continue other safe work within the authorized Part I program only when it does not pretend the gate passed.

## Prohibitions and external-action gates

Do not commit, push, open a pull request, deploy, change DNS, migrate a live database, change Sarah’s credentials or permissions, send production email, take a real payment or donation, issue a refund, make a payroll action, or publish unreviewed faith/language content without separate action-specific authorization. Do not click **Commit & Push**. Do not expose secrets or personal records in chat, tests, or logs.

## Required checkpoint

At each meaningful checkpoint record:

- active concept and work-package ID;
- files changed and why;
- tests run and exact result;
- source requirements covered;
- unresolved decisions, missing evidence, and external approvals;
- rollback or recovery path;
- exact next action.

Begin now. A specification is not implementation; report only what was actually changed and tested.

