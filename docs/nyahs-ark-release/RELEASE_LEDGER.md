# Release ledger

## Owner-authorized Part I program — December 2, 2026

The owner authorized completion of the 50-PRD set and directed Cursor to begin the first nine concepts tonight. This authorizes the Part I implementation program and its planning/interface work; it does not change the evidence status of any module or bypass a production gate. Active code remains `COM-05-03`, followed by the established dependency order `05 -> 06 -> 01 -> 02 -> 03 -> 04 -> 07 -> 08 -> 09`. See `PRD_AUTHORING_CONTRACT.md`, `PRD_INDEX.md`, and `CURSOR_FIRST_NINE_EXECUTION.md`.

No commit, push, pull request, production deploy, DNS change, live migration, payment/donation/refund/payroll action, production email, credential/permission change, or unreviewed faith/language publication is authorized by this planning directive.

Active package: **COM-05-03**  
Active status: `IN_PROGRESS`  
COM-05-02 status: `TESTED`  
COM-05-01 status: `TESTED`  
No. 5 status: `IN_PROGRESS`  
No. 6 and No. 1: `NOT_STARTED`  
Do not deploy. Do not start No. 6. COM-05-02 is local only and is not staging- or production-authorized.

## Checkpoint

COM-05-03 local slice: `/` is now a static two-choice page, the previous catalog document is `public/catholic/index.html`, and `public/jewish/index.html` is an empty shell. Hebrew and Yiddish labels are marked `PROPOSED`. This is not deployed and is not `TESTED` for the whole package.

Next action: stay in COM-05-03. The next safe slice is a Catholic-scoped public catalog read that the Hebrew/Jewish shell does not call. Do not seed merchandise, do not treat the proposed copy as approved, and do not start COM-05-04 or No. 6.

## Packages

| Package | Status | Evidence | Next action |
|---|---|---|---|
| COM-05-01 | TESTED | `RELEASE_EVIDENCE/COM-05-01.md` | None. Local tests passed. Not a live release. |
| COM-05-02 | TESTED | `RELEASE_EVIDENCE/COM-05-02.md` | None. Local tests passed. Not a live release. |
| COM-05-03 | IN_PROGRESS | `RELEASE_EVIDENCE/COM-05-03.md` | Catholic-scoped public catalog read. Package is not complete. |
| COM-05-04 | NOT_STARTED | | Storefront quotes and proofs. |
| COM-05-05 | NOT_STARTED | | Stock and made-to-order capacity. |
| COM-05-06 | NOT_STARTED | One browser cart key today. | Separate carts and checkout context. |
| COM-05-07 | NOT_STARTED | | Confirmation, fulfillment, support, refunds. |
| COM-05-08 | NOT_STARTED | | Artisan bridge, No. 7 boundary, Offertory boundary. |
| COM-05-09 | NOT_STARTED | | Full regression and rollback rehearsal. |
| COM-05-10 | BLOCKED | Deployment is not authorized. | Stop before production cutover. |

## Release blockers already known

| Gate | Status | Reason |
|---|---|---|
| Hebrew/Yiddish and Jewish-stakeholder approval | BLOCKED | Proposed strings are fixtures only. |
| Real Hebrew/Jewish merchandise | BLOCKED | Public catalog has no such membership. Do not invent products. |
| Production catalog/order counts beyond the public nine | BLOCKED | Admin data was not queried. |
| Production deploy, migration, payment, email | BLOCKED | No authorization. |
| No. 6 | NOT_STARTED | Requires No. 5 `LIVE_VERIFIED`. |
| No. 1 | NOT_STARTED | Requires No. 6 `LIVE_VERIFIED`. |
| No. 7 marketplace | DEPENDENCY_GATED | Catholic marketplace stays deferred. |

## Module status

| Module | Status |
|---|---|
| 05 Dual-storefront commerce | IN_PROGRESS |
| 06 Inclusive artisan | NOT_STARTED |
| 01 Offertory | NOT_STARTED |
| 02, 03, 04, 07, 08, 09, 10–50 | NOT_STARTED |
