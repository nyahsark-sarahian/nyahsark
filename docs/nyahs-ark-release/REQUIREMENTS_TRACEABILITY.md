# Requirements traceability

Statuses below are evidence statuses. A guard that proves the current root is not yet dual-entry does not mark the requirement `TESTED`.

Source copies: `docs/nyahs-ark-release/source/`. Code today: `public/`, `public-worker/gallery-worker.js`, `admin/src/`, `admin/migrations/`, `payment-provider/`.

## No. 5

| ID | Status | Current code | Evidence |
|---|---|---|---|
| COM-01–COM-18 | NOT_STARTED | Public catalog is one unscoped Catholic list. Nine live items are display-only. | `ROUTE_MATRIX.md`, live catalog GET |
| COM-19–COM-23 | NOT_STARTED | One browser cart, quote/checkout routes, admin order APIs. Checkout is capability-gated. | `public/catalog.js`, `admin/src/commerce.js` |
| COM-24 | NOT_STARTED | No artisan publication bridge. | |
| COM-25 | DEPENDENCY_GATED | No. 7 Catholic marketplace is not this release. | Do not add seller endpoints. |
| COM-26 | NOT_STARTED | No separate technology-product catalog was found. | |
| COM-27 | IN_PROGRESS | Local `/` is a static two-choice page. Hebrew/Yiddish copy is `PROPOSED`, not approved. Not deployed. | `RELEASE_EVIDENCE/COM-05-03.md` |
| COM-28–COM-31 | NOT_STARTED | Admin login, revisions, images, and orders exist without storefront scope. | `docs/IMPLEMENTATION_CONTRACT.md` |
| COM-32 | NOT_STARTED | Logo has no baked wordmark. Left lockup is not yet placed on a choice page. | DEC-003 |
| COM-33 | NOT_STARTED | No inference code was found. `/` does not yet offer a choice. | Baseline test |
| COM-34 | NOT_STARTED | Extensionless deep links work and bypass nothing because `/` is the catalog. | `ROUTE_MATRIX.md` |
| COM-35–COM-38 | NOT_STARTED | Storefront, membership, media, grant, cart, quote, and order-context tables exist. Public reads are still unscoped. Search, cache, feeds, sitemaps, flag transitions, and both-store orders are not done. | `RELEASE_EVIDENCE/COM-05-02.md` |
| COM-39 | NOT_STARTED | No `/offertory` route exists locally or live. None may be added. | DEC-005 |

COM-05-01 and COM-05-02 are `TESTED` locally only. COM-05-03 is `IN_PROGRESS` for the local selector slice and is not `STAGING_VERIFIED` or `LIVE_VERIFIED`. COM-05-04 through COM-05-09 are `NOT_STARTED`. COM-05-10 is `BLOCKED` until deployment is authorized and the earlier packages are release-ready. COM-35 through COM-38 remain `NOT_STARTED` because the local schema and Catholic backfill do not complete catalog isolation, flag control, or both-store order proof.

## No. 6 and No. 1

| IDs | Status | Gate |
|---|---|---|
| IDD-01–IDD-29, IDD-06-01–IDD-06-09 | NOT_STARTED | No. 5 must be `LIVE_VERIFIED`. |
| OFF-01–OFF-41, OFF-01-01–OFF-01-10 | NOT_STARTED | No. 6 must be `LIVE_VERIFIED`. Catholic navigation to Offertory is `DEPENDENCY_GATED` until the authorized No. 1 cutover and live `OFF-T40` / `OFF-T41`. |

## Later concepts

Nos. 02, 03, 04, 07, 08, 09, and 10–50 are `NOT_STARTED`. No PRDs were drafted for them.
