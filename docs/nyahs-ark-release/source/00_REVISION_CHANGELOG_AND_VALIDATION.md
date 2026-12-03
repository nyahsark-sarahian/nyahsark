# Nyah’s Ark 05–06–01 Dual-Faith Revision — Changelog and Validation

**Package version:** 3.0

**Prepared:** 2026-12-02

**Scope:** Development documentation only. This revision does not deploy, edit, or otherwise change the live Nyah’s Ark website or its repository.

## 1. Source inspection and provenance

The revision was made from the actual preceding release archive, not from a reconstructed prompt or the bounded conversation preview.

| Source | Size | SHA-256 | Result |
|---|---:|---|---|
| `Nyahs_Ark_Cursor_05_06_01_Release_Package.zip` | 87,893 bytes | `E50A11B01892B0B7C50FD20A73878BA6590C1A5F8EEF443C7DC973349BF1524B` | Opened, inventoried and extracted successfully |
| `App Idea(1)(1).docx` inside the source archive | 33,455 bytes | `584693C3198D60CAB9EACFE4AFAFF9805E8C66F4E2B23F3B86982FB276CEB739` | Preserved byte-for-byte in this package |

All seven original archive members were present and readable. The six original Markdown documents were revised. The original App Idea document was retained unchanged as the numbering authority. No package source was missing.

The original master prompt filename ending in `_v2.md` was intentionally superseded by `Nyahs_Ark_50_Section_Master_Development_Prompt_v3.md`; all internal references were updated and no stale v2 document remains in the revised package.

## 2. Files revised

- `00_START_HERE_CURSOR.md`: revised the master Cursor execution prompt, permanent root-page contract, release ledger, gates, evidence, migration and rollback instructions.
- `00_SHARED_ARCHITECTURE_AND_RELEASE_CONTRACT.md`: revised routing, catalogs, data ownership, shared commerce, privacy, accessibility, migration, feature-state, fallback and rollback contracts.
- `05_Catholic_Commerce_PRD.md`: expanded original concept No. 5 into the dual-storefront commerce foundation while retaining its original number, Catholic requirements and common commerce responsibilities.
- `06_Inclusive_Artisan_IDD_PRD.md`: retained original concept No. 6 and added explicit catalog targets, separate content approvals, non-inference rules and publication isolation for artisan work.
- `01_Offertory_PRD.md`: retained original concept No. 1 as Catholic-specific and added the necessary routing, privacy and no-Jewish-service boundary tests.
- `Nyahs_Ark_50_Section_Master_Development_Prompt_v3.md`: retained the complete 50-concept inventory and original numbering while applying the dual-entry/storefront rules to later work.
- `00_REVISION_CHANGELOG_AND_VALIDATION.md`: added this provenance, change, validation and limitation record.

## 3. Principal changes

### Root and brand behavior

- `/` is permanently the neutral choice page, never a default storefront.
- The complete current production logo/lockup is preserved, unchanged and unmirrored, on the Catholic/Christian side and enters left-to-right.
- The right side mirrors only a separately extracted graphical emblem and enters right-to-left. Wordmarks, English, Hebrew and Yiddish are always separate live text and are never mirrored.
- If the production asset has inseparable text, implementation must stop for a designer-approved decomposed asset; it must not mirror the whole asset or silently omit the wordmark.
- Both choices are semantic, keyboard- and screen-reader-operable links before animation completes. With JavaScript unavailable, animation failure, or reduced-motion preference, both appear immediately in their final positions.

### Proposed multilingual copy and approval gate

The package carries these proposed labels consistently:

- English: `Catholic/Christian`
- English: `Hebrew/Jewish`
- Hebrew: `עברי / יהודי`
- Yiddish: `העברעיִש / ייִדיש`

The Hebrew and Yiddish strings passed strict UTF-8 decoding, Unicode NFC normalization and hidden-directional-control checks. They remain explicitly proposed until approved by fluent Hebrew/Yiddish reviewers and a Jewish stakeholder. Before production, the implementation record must freeze the approved text, localization keys, exact code points, normalization form, reviewer and date. Any correction must update documents, fixtures, screenshots, accessible names and translations together.

### Routing and explicit selection

- Proposed canonical store bases are `/catholic` and `/jewish`; Cursor must reconcile them with the actual repository route inventory before implementation.
- Direct and legacy product, collection, cart, account, order, admin, artisan and Offertory links bypass the splash page and retain deterministic behavior.
- Store choice is explicit. The design prohibits religious inference from IP/location, locale, language, name, account, purchases, browsing history, holidays, analytics, donor data or another proxy.
- An optional last-store preference may be explicit and reversible, but it never skips or suppresses either choice at `/`.

### Catalog and commerce separation

- Catholic/Christian and Hebrew/Jewish have separate catalog membership, taxonomy, search, cache, media, editorial content, navigation, promotion, recommendation, SEO, publication approval and reviewer scope.
- Identity, inventory, payments, orders, fulfillment, support, administration and observability use common infrastructure with a mandatory immutable storefront context.
- Each storefront has a separate cart by default. Switching stores preserves the other cart, clearly explains the context change, and never merges or discards carts automatically.
- Wrong-store requests are denied across page, API, object-ID, search, cache, media, feed and sitemap paths.

### No. 6 and No. 1 boundaries

- No. 6 artisan work requires an explicit target storefront, target-appropriate content review and separate approval per catalog. Store placement is not evidence of an artisan’s religion, and private/inferred-faith data is prohibited.
- No. 1 Offertory remains Catholic-specific. Any already-live verified `/offertory` deep link is preserved. No new navigation or availability claim appears during No. 5 or No. 6; the new Catholic link is enabled atomically during the authorized No. 1 production cutover, must pass live `OFF-T40`/`OFF-T41`, and only then may No. 1 be marked `LIVE_VERIFIED`.
- The revision does not create Jewish giving, synagogue, rabbinic, lifecycle, pastoral or equivalent religious services. Such work would require a separately authorized concept and qualified stakeholder process.

### Numbering and release order

- Original concept numbers 1–50 are preserved. The Hebrew/Jewish store is part of the No. 5 commerce architecture and is not concept No. 51.
- Production sequence remains exactly No. 5, then No. 6, then No. 1. Each must be fully tested, explicitly authorized, deployed and production-verified before the next begins.
- After the three priority concepts, the preserved order is 2, 3, 4, 7, 8, 9, then 10–50.
- No. 7 remains the future Catholic marketplace and is not silently redefined as a Jewish marketplace.

## 4. Migration and rollback contract added

- Additive schema introduces storefronts, catalog memberships, membership-scoped media, storefront-scoped carts/quotes/orders/events/support, catalog approvals and explicit origin/context fields.
- Legacy backfill is idempotent and assigns only records already verified as Catholic. Test, ambiguous, neutral, uncategorized or integrity-failing records go to a nonpublic review queue; nothing is automatically assigned to Hebrew/Jewish.
- Dry-run and production evidence must reconcile counts and hashes by publication state, including assigned, quarantined, unchanged and exceptional records. Interrupted and repeated runs must be safe.
- The Hebrew/Jewish store remains unpublished until it has real approved content and reviewers; fabricated inventory is prohibited.
- Initial selector activation is atomic only after both stores pass their gates. After activation, every rollback or incident fallback returns to the last-known-good dual-entry release or an accessible static two-choice page.
- Rollback preserves new transactions, orders, carts, quotes, tables and deep links. Restoring the former Catholic-only root after dual-entry cutover is prohibited, including during incidents.

## 5. Validation completed

The staged package passed the following automated and manual checks before archive creation:

- all expected revised filenames present; stale `_v2.md` master absent;
- strict UTF-8 decoding, final newline, no NUL or replacement characters, no hidden bidi controls and NFC multilingual labels;
- Markdown table widths, numbered headings, inline-code delimiter parity and trailing-whitespace checks;
- continuous requirement and matching acceptance-test coverage: `COM-01`–`COM-39` / `COM-T01`–`COM-T39`, `IDD-01`–`IDD-29` / `IDD-T01`–`IDD-T29`, and `OFF-01`–`OFF-41` / `OFF-T01`–`OFF-T41`;
- continuous implementation packages: `COM-05-01`–`COM-05-10`, `IDD-06-01`–`IDD-06-09`, and `OFF-01-01`–`OFF-01-10`;
- cross-document review for root ownership, release gates, Offertory timing, permanent two-choice fallback, verified-Catholic-only backfill, explicit carts, publication routes and scope;
- multilingual and accessibility review for exact code points, combining marks, RTL/bidi, live unmirrored text, reduced motion, no-JavaScript access, zoom, forced colors and assistive-technology evidence;
- original `App Idea(1)(1).docx` SHA-256 unchanged.

The final ZIP is also reopened and extracted after creation; its entry list and every extracted member hash must match the staged package before delivery.

## 6. Hash manifest for revised source members

These hashes identify the reviewed members before this changelog was added. The unchanged App Idea document is included.

| File | Bytes | SHA-256 |
|---|---:|---|
| `00_START_HERE_CURSOR.md` | 18,915 | `72E37529FF1E624D07B831DD6729379CCC196A413B5B1C4A7F2CC8DE01AA7327` |
| `00_SHARED_ARCHITECTURE_AND_RELEASE_CONTRACT.md` | 28,461 | `C5250BDE6F4B241DB5546CDA1AEC79F41EF5630165A04F3E784D1566C33DF8DD` |
| `05_Catholic_Commerce_PRD.md` | 54,256 | `1F6B2C1A25F09270512443ECFE8705159EA36A83B518C5F9B099D3FCE6F7BBC5` |
| `06_Inclusive_Artisan_IDD_PRD.md` | 46,551 | `60BC969989C87982ACAA1ED1EFF9015BC91EC4B0CA7D27CE15C4F1369B5CAC7D` |
| `01_Offertory_PRD.md` | 54,446 | `B5BBCF3CA879D003BE987EA8A1FABA041BEB0CB2F9B6A58C5A8309D960A9D48B` |
| `Nyahs_Ark_50_Section_Master_Development_Prompt_v3.md` | 19,643 | `FD5E04124AA68F12B8374C63CF33029441AE6C4C0C3C84D27552B3C831D201B1` |
| `App Idea(1)(1).docx` | 33,455 | `584693C3198D60CAB9EACFE4AFAFF9805E8C66F4E2B23F3B86982FB276CEB739` |

## 7. Deliberate limitations and remaining production evidence

This package does not claim to have inspected or changed the actual Nyah’s Ark code repository, deployment, production route map, DNS/CDN, provider configuration, inventory, production logo asset, analytics, legal policies or live data. Cursor must perform those evidence-gathering steps in the real project before implementation and must not invent missing values.

The proposed route bases and multilingual labels are requirements subject to repository reconciliation and recorded human approval, respectively. Real content, payments, emails, shipping, tax, permissions, reviewer roles and production smoke tests require explicit owner authorization. Nothing in this package is an authorization to deploy.
