# Provenance and worktree preservation

Verified on 2026-11-26 before any contributor edit.

## Baseline

- Git top-level used for this work: `C:\Users\Mark Anthony Grishaj\nyahsark-commerce-sandbox\nyahsark-contributor-qualification-20261126`
- Remote `origin`: `https://github.com/nyahsark-sarahian/nyahsark.git`
- Source commit: `653f187e9017c6dc0d46d4ead25cbfb55d23555e`
- Commit subject: `Add fail-closed checkout sandbox adapters (#5)`
- This commit is also `origin/main` and `origin/HEAD`
- New branch: `feature/contributor-qualification-portal-20261126`
- New worktree only. Nothing was pushed or merged.

`C:\Users\Mark Anthony Grishaj\nyahsark-commerce-sandbox\catalog-password-merged-20261120` has no `.git` directory. It was not used as the baseline.

## Preserved dirty worktree

Path: `C:\Users\Mark Anthony Grishaj\nyahsark-commerce-sandbox\nyahsark-listing-copilot-calibration-20261126`

- Branch: `calibration/listing-copilot-20261126`
- HEAD: the same `653f187`
- The worktree already contained uncommitted calibration and security edits. Those files were not modified, staged, or copied except for the two reviewed encryption files noted below.
- Other existing worktree: `C:\Users\Mark Anthony Grishaj\Documents\Codex\2026-11-20\do-y\work\nyahsark-github` on `main` at the same commit. It was not edited.

Pre-edit SHA-256 of the dirty calibration files is recorded in the completion report. A post-edit comparison is required before this package is treated as preservation-complete.

## What was reviewed and reused

`admin/src/sensitive-data.js` and `admin/test/sensitive-data.test.mjs` existed only as untracked files in the calibration worktree. They were read, then copied into this branch because the contributor flow needs that AES-256-GCM envelope and main did not contain it. The rest of the calibration diff, including the uncommitted AAL2 catalog-admin patch, was left in place and not copied.

Committed `admin/src/auth.js` on this branch still accepts `aal1` or `aal2` and does not require a TOTP AMR entry. The calibration worktree's uncommitted patch tightens that to AAL2 plus exactly one verified TOTP factor. This branch does not weaken that committed check and does not replace `claims.sub !== env.SARAH_AUTH_SUB`. Contributor administration enforces AAL2 separately.

## Architecture found at the commit

- Storefront Worker: `public-worker/gallery-worker.js`, assets in `public/`, D1 is not in the storefront config.
- Admin Worker: `admin/src/entrypoint.js`, D1 migrations under `admin/migrations`, private image objects, Supabase bearer checks, exact origin checks.
- Password authority is Supabase Auth. There is no application password table.
- Checkout, tax, and shipping sandbox adapters are fail-closed and were not extended.
