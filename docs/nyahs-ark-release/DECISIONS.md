# Decisions

Decisions record verified repository facts and the mapping from proposed PRD paths to this codebase. They are not production approval.

## DEC-001 — Repository and stack

Verified 2026-12-02. Root `C:\Users\Mark Anthony Grishaj\Documents\Codex\2026-11-20\do-y\work\nyahsark-github`. Branch `main`, tracking `origin/main`, HEAD `653f187e9017c6dc0d46d4ead25cbfb55d23555e`, clean before this package. Remote `https://github.com/nyahsark-sarahian/nyahsark.git`. No user-owned dirty work was present to preserve.

The public site is a Cloudflare Worker in `public-worker/gallery-worker.js` with static assets in `public/`. The admin and catalog service is a separate Worker, `admin/src/entrypoint.js`, with D1 migrations in `admin/migrations/` and Supabase password login for the configured owner subject. Stripe, shipping, and tax are sandbox Workers under `payment-provider/`. npm is the package manager. Node `v24.19.0` and npm `11.17.0` were used. There is no ESLint, Prettier, or TypeScript check. `npm test` is the repository test command. There is no CI workflow in the repository.

## DEC-002 — Canonical storefront paths

`/catholic` and `/jewish` both returned HTTP 404 on the live site and do not exist in `public/`. No existing route uses those paths, so the proposed canonical bases are adopted for later packages. They are not created in COM-05-01.

`/` is the current Catholic catalog page, `public/index.html`. COM-05-03 must move that catalog experience to `/catholic` and make `/` the dual-entry page. Until that package, `/` stays the catalog. Legacy extensionless paths `/artwork`, `/cart`, `/privacy`, and `/terms` keep their current meaning.

## DEC-003 — Logo composition

The live and repository production logo is `public/nyahs-ark-logo.svg`, also copied at `admin/ui/nyahs-ark-logo.svg`. LF-normalized SHA-256 is `CA7F7B254F13769E32BD2991D03E6CEFB053B6468613766995AC9CEDE09D22E1`, matching the live SVG fetched on 2026-12-02. The repository file is the same content with CRLF line endings. `public/logo.png` SHA-256 is `364F0A4B803683ABFA41754EDF2EF0060C1109B0677957422F548342D853A114`, matching the live PNG. The SVG has `title` and `desc` accessibility text and no `<text>` element. The visible wordmark is separate HTML in `.brand-letter` spans. Designer decomposition is not required to separate a baked wordmark. Later work may mirror only the graphical emblem element. It must not transform the wordmark, choice labels, or any ancestor that contains them.

## DEC-004 — One cart today

`public/catalog.js` stores one browser cart at `nyahsark.cart.v1`. Separate server carts are COM-05-06. This package does not change the key.

## DEC-005 — No Offertory or artisans surface

The repository has no `/offertory` or `/artisans` page. Live HEAD requests for both returned 404 on 2026-12-02. There is no existing Offertory route to preserve and none may be added during No. 5 or No. 6.

## DEC-006 — Public catalog count

A read-only GET of `https://nyahsark.com/api/catalog` on 2026-12-02 returned HTTP 200, `Cache-Control: no-store`, `total: 9`, categories `Decorative art` and `Devotional art`, and `offered_for_sale: false` with null prices for every item `art-001` through `art-009`. That matches `LEGACY_BASELINE` in `admin/src/baseline.js`, including twelve legacy photo references. Draft, archived, cart, and order counts were not read. Admin credentials were not used. Those counts remain unavailable.

## DEC-007 — HTML extension redirects and robots

Cloudflare asset handling returns 307 from `/artwork.html?id=art-001` to `/artwork?id=art-001`, and from `/index.html`, `/cart.html`, `/privacy.html`, and `/terms.html` to their extensionless paths. The Worker code does not itself emit those redirects. `robots.txt` is served live and is Cloudflare-managed content; it is not in the repository. There is no sitemap and no `rel=canonical` on the homepage. `/shop` returned 404, so there is no `/shop` legacy route to remap.

## DEC-008 — Checkout and made-to-order boundaries

Quote and checkout routes exist. Public catalog items are display-only. Checkout stays disabled unless store readiness and the hosted-payment binding are both verified. Made-to-order is a seller fact on admin revisions. Checkout for made-to-order goods is still a separate sandbox gate in `docs/IMPLEMENTATION_CONTRACT.md`. No fake products or payment success are added.

## DEC-009 — Proposed copy is not approved

The Hebrew and Yiddish strings in `public-worker/dual-entry-contract.mjs` are the proposed package strings. They are NFC and contain the Yiddish combining mark U+05B4. Production use is `BLOCKED` until fluent Hebrew/Yiddish reviewers and a Jewish stakeholder are recorded. No Hebrew/Jewish merchandise was present in the public catalog.

## DEC-010 — Authorization boundary

This session may change the local repository, add tests, and prepare migrations. It may not deploy, push, open a pull request, change DNS, use production credentials, run a production migration, send customer email, or take a payment, donation, refund, or payroll action.

## DEC-011 — Storefront attribution stays on the existing catalog

COM-05-02 does not add a second commerce database or a `products` replacement. The shared artwork remains `catalog_artworks`. New tables are `commerce_storefronts`, `catalog_memberships`, `catalog_membership_media`, `catalog_membership_review_queue`, `catalog_storefront_categories`, `commerce_storefront_grants`, `commerce_storefront_carts`, `commerce_storefront_cart_lines`, `commerce_storefront_quotes`, and `commerce_context_bindings`. Migration `admin/migrations/0007_storefront_attribution.sql` does not alter `catalog_artworks`, `catalog_quotes`, `catalog_orders`, or `products`.

The only storefront keys are `CATHOLIC_CHRISTIAN` (`/catholic`, id `00000000-0000-5100-8000-000000000001`) and `HEBREW_JEWISH` (`/jewish`, id `00000000-0000-5100-8000-000000000002`). Both rows are inserted as `unpublished` with a null feature flag. No table in this migration has a religion column. `/catholic` and `/jewish` are still not public routes.

## DEC-012 — Catholic backfill uses verified stable ids

The backfill in `admin/src/storefront-backfill.js` assigns only `art-001` through `art-009` from `LEGACY_BASELINE`, and only when the published revision is `legacy_public`, display-only, unpriced, titled, and has at least one photo. Those nine include the decorative records because they are part of the verified current catalog, not because of their text. An archived verified record stays Catholic with publication state `ARCHIVED`. Every other artwork is queued as `unverified`. A verified id that fails those checks is queued as `integrity` and is not assigned. Queue details store the stable id and problem codes. They do not store a faith classification.

No Hebrew/Jewish membership, category, media, cart, or quote is inserted. The Hebrew/Jewish storefront row exists so the shared registry can name the second store. Its catalog is empty until separately approved content exists. A database trigger rejects a Hebrew/Jewish membership or category whose `approval_ref` is missing or shorter than 8 characters. The Catholic audit token `legacy-catholic-baseline-v1` is not a Jewish content approval.

Membership locale `en` and direction `ltr` record the existing English catalog text. They are not inferred from a shopper. Membership media points at the existing `catalog_media_assets` rows and does not duplicate image bytes. Existing `listPublicCatalog` and `getPublicArtwork` continue to read artwork heads, so this package does not change `/` or `/api/catalog`.

## DEC-013 — Reviewer grants do not replace owner login

`commerce_storefront_grants` allows `catalog_editor` or `content_reviewer` for one storefront. `admin/src/auth.js` is unchanged and still requires the configured `SARAH_AUTH_SUB`. The login path does not consult the grant table, so this package cannot lock the owner out. A grant for one store does not authorize the other. No grant rows are seeded.

## DEC-014 — Local rollback and the boot-write boundary

`admin/src/entrypoint.js` applies migration 0007 during `ensureSchema` and, outside calibration mode, calls `backfillCatholicStorefront` after `reconcileBaseline`. Calibration mode still only runs `verifyCalibrationPublicationGuards`. The old calibration source assertion was updated to require that order. It still fails if calibration starts the backfill.

Booting this build against a bound D1 would create the new tables and Catholic memberships. This session did not deploy, start Wrangler, or apply the migration to a remote database. Tests used in-memory SQLite only.

Before any dual-entry cutover, local recovery from a nonproduction database with no real orders on the new tables is:

1. Stop booting this worker against that database and restore the previous worker build.
2. Delete only the backfill audit rows: `DELETE FROM catalog_audit_events WHERE actor='system:storefront-backfill' AND action='storefront_backfill';`
3. Drop only the new tables, in this order: `commerce_storefront_cart_lines`, `commerce_storefront_quotes`, `commerce_storefront_carts`, `commerce_context_bindings`, `commerce_storefront_grants`, `catalog_membership_media`, `catalog_membership_review_queue`, `catalog_memberships`, `catalog_storefront_categories`, `commerce_storefronts`.

Do not drop `catalog_artworks`, `catalog_artwork_revisions`, `catalog_orders`, `catalog_quotes`, `catalog_payment_attempts`, `products`, or `variants`. An interrupted backfill already rolls back its own transaction. Reapply is running 0007 again and calling `backfillCatholicStorefront` again; both are idempotent. After dual-entry cutover, do not drop these tables or restore a Catholic-only root. That cutover is not this package.

## DEC-016 — Local COM-05-03 selector slice

The local public root is now the static choice page in `public/index.html`. The previous catalog document is `public/catholic/index.html`. `public/jewish/index.html` states that no approved merchandise is published and does not load the catalog script. Choice links are ordinary anchors, so they work without JavaScript. The right-hand image is the existing graphical SVG, marked as the extracted emblem and mirrored by itself. The HTML wordmark and the choice labels are not inside that mirror. Hebrew and Yiddish text on the choice page is the existing proposed copy and is marked `data-copy-approval="PROPOSED"`.

This slice does not change `admin/src/auth.js`, deploy the admin Worker, or alter credentials. DEC-015 still governs any future admin deploy. The slice is not a production cutover and does not make COM-05-03 `TESTED` or `LIVE_VERIFIED`.

Rollback of this slice, before any deploy: restore `public/index.html` from the Catholic catalog document with its home links pointed back to `/`, delete `public/catholic/`, `public/jewish/`, and `public/entry.css`, and point collection links in `artwork.html`, `cart.html`, `privacy.html`, `terms.html`, and `404.html` back to `/#`. Do not drop COM-05-02 tables as part of that page rollback.

## DEC-015 — Reconcile the live email-only admin login before any admin deploy

Verified December 2, 2026 from the live admin assets, Cloudflare deployment history, and the authorizing Codex session. The active admin Worker version is `3cf9ae9b-1ecc-4317-8d23-8c21908cba2f`, deployed November 29, 2026 after version `202fa2f1-dddd-4d6c-902e-d91364a05d63`. The active page accepts an administrator email, not the legacy `SarahDeCicco` username alias. Password recovery sends to the valid email entered in the form rather than to a hard-coded address. The public configuration contains one approved immutable subject and supports an explicit subject allowlist with the legacy subject fallback.

The change was deployed by Codex Desktop from an uncommitted local worktree after the owner approved a six-step live plan. The same session stopped before changing Sarah’s Supabase application-user email, password, UUID, or permission and before adding a second approved application user. Later local records contain no Supabase administrative user-mutation call. Cursor separately committed a TOTP/AAL2 proposal on `calibration/listing-copilot-20261126`, commit `b042e909acea3f371020bdc728bbc23b06d59ab8`; that branch was not deployed and is not the live login.

Consequences:

1. GitHub `main` is not the complete production source for admin authentication. A deploy from the current tracked file could reintroduce the obsolete alias and hard-coded recovery behavior.
2. Before any admin Worker deploy, import or faithfully reimplement the active email-only flow, preserve the current approved subject and recovery route, test owner access, and record a reviewed diff. Do not reset credentials or add/remove an approved subject as a side effect.
3. A future MFA/reauthentication change requires an access-safe enrollment and recovery migration plus owner approval; do not silently deploy the unmerged TOTP branch.
4. This decision proves a login-flow change, not a password or account-email change. Supabase Auth audit evidence would still be required to prove later external credential mutations.

## DEC-036 — Local email-only admin login and superadmin bootstrap design; quality jobs; no live cutover

Local design only. Tracked admin UI login is email-only (`type="email"`), with no `SarahDeCicco` alias and no hard-coded recovery inbox. Recovery uses the email entered in the form. `admin/src/auth.js` stays the live single-subject `SARAH_AUTH_SUB` gate and is not a cutover. `admin/src/admin-auth-design.js` is the local allowlist/AAL2/RBAC design: approved subjects come from `ADMIN_APPROVED_SUBJECTS` or `SARAH_AUTH_SUB`, privileged writes require AAL2, and Mark superadmin bootstrap uses `MEMBER_BOOTSTRAP_SECRET` plus Argon2id with managed IdP preferred. Username, password, subject, and secret are never hardcoded. Production account creation stays owner-gated. Local quality jobs cover Node 24 / npm >=10, `node --check`, secret scan, `git diff --check`, and `npm audit --audit-level=high` without production CI secrets or deploy. Not deployed.
