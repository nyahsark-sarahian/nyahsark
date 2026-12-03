# Route, redirect, and canonical matrix

Observed 2026-12-02 with read-only requests to `https://nyahsark.com` and `https://thearkadmin.nyahsark.com`. The After column is the planned COM-05 destination. It is not implemented. No `rel=canonical` tag exists on the current homepage. Fragments are not sent to the server and were not separately exercised.

| Path | Before | Cache / notes | After, not yet built |
|---|---|---|---|
| `GET /` | 200 `text/html`, `public/index.html`, `data-page="catalog"` | Single Catholic catalog. No store choice. | 200 dual-entry page. No redirect and no inference. |
| `GET /index.html` | 307 to `/` | Cloudflare HTML handling. | Keep direct resolution without a splash loop. |
| `GET /artwork.html?id=art-001` | 307 to `/artwork?id=art-001` | Query preserved. | Same Catholic product deep link. Bypass `/`. |
| `GET /artwork` | 200 | Product page shell. | Catholic product compatibility route. |
| `GET /cart.html` | 307 to `/cart` | | Catholic cart compatibility. |
| `GET /cart` | 200 | Browser cart key `nyahsark.cart.v1`. | Catholic cart. Hebrew/Jewish cart is separate. |
| `GET /privacy`, `GET /terms` | 200 | Shared legal pages. | Remain shared. No store inference. |
| `GET /privacy.html`, `GET /terms.html` | 307 to extensionless paths | | Preserve. |
| `GET /shop` | 404 | No legacy shop route. | Do not invent one. |
| `GET /catholic`, `GET /jewish` | 404 | Proposed canonical bases. | Storefront shells in COM-05-03. |
| `GET /artisans`, `GET /offertory` | 404 | Absent in repo and live. | Do not create during No. 5 or No. 6. |
| `GET /sitemap.xml` | 404 | No sitemap file. | Separate storefront sitemaps later. |
| `GET /robots.txt` | 200 `text/plain` | Cloudflare-managed file, not in the repo. `Allow: /`. | Do not treat it as an application route. |
| `GET /nyahs-ark-logo.svg` | 200 `image/svg+xml` | Matches repo after LF normalization. No `<text>`. | Unmirrored left lockup source. |
| `GET /logo.png` | 200 `image/png` | Hash matches `public/logo.png`. | Preserved original emblem. Not the live `<img>` source. |
| `GET /api/catalog` | 200 JSON, `Cache-Control: no-store`, `total: 9` | Unscoped current Catholic catalog. | Storefront-scoped. This URL keeps Catholic meaning. |
| `HEAD /api/catalog` | 404 JSON | Worker allow-list is GET only. | Keep method failure closed. |
| `GET /api/catalog/:id` | Allowed by Worker | Not re-fetched live. | Catholic when the legacy id is Catholic. |
| `GET /catalog-media/:id/display\|thumb` | Allowed by Worker | Admin media response can be `public, max-age=300`. | Membership-scoped. No cross-store fallback. |
| `POST /api/cart/quote`, `POST /api/checkout` | Worker proxies to the catalog service | Checkout remains capability-gated. | Storefront context required. |
| `GET /api/admin/*` on the public host | 404 | Public Worker denies admin paths. | Keep denied. |
| `GET https://thearkadmin.nyahsark.com/` | 200 | Separate admin Worker. | Preserve owner login. |
| `GET https://thearkadmin.nyahsark.com/health` | 200 `{"ok":true,"service":"nyahsark-catalog"}` | HEAD was 404 because the route is GET. | Preserve. |
| `GET /auth/recovery` on the admin host | Maps to `recovery.html` in code | Not exercised live. | Preserve credential recovery. |

Cookies: the public catalog proxy strips `Set-Cookie`. The storefront cart is `localStorage`, not a cookie. No analytics script is present in `public/index.html`.

COM-05-02 changed no public path. That statement is the COM-05-02 record. COM-05-03 then changed the local files only: `public/index.html` is the static choice page, `public/catholic/index.html` is the former catalog, and `public/jewish/index.html` is an empty shell. `GET /api/catalog` is still the unscoped catalog read. These files are not deployed.
