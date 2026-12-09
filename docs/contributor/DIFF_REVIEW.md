# Diff review

Reviewer: the same implementation session, in a second pass over the contributor diff. This is not an independent human review and not a third-party security assessment.

## Findings fixed before the recorded test run

- Webhook comparison used `crypto.timingSafeEqual`, which is not on the global Web Crypto object. It now uses a length-independent comparison that does not require Node's `crypto` module.
- ZIP sizes are read as little-endian. PNG lengths stay big-endian.
- An unchecked adult box was submitted as `false` and rejected as a minor path. The page now omits that field until it is checked. An explicit `false` still fails closed.
- The bare Worker export returns 503 so a deploy without a bound database does not start the demo.

## Independent audit remediation

The findings in `INDEPENDENT_SECURITY_AUDIT.md` were fixed in this same worktree after that audit. This section is the implementer's record, not a second independent review.

- Motivation is discarded unless the current versioned `faith_motivation` consent is already stored. The page also omits the field unless that box is checked.
- The default password adapter returns failure. The gate clears only after a local test double proves the same profile, subject, and password-change operation, and reports that it stored nothing and changed no remote account. A database failure rolls the local flag and session revocation back.
- Bootstrap sessions have a purpose, a 15-minute absolute lifetime, a 5-minute idle lifetime, one successful step each, and they close after notice acknowledgement. Future or stale authentication time is rejected.
- Privileged requests reload the role from `admin_role_bindings` or the current team membership. Session role strings are constrained and are not authority.
- Local system routes perform only `email_verified` and `notices_presented`, and only with the local proof.
- State changes and the idempotency record commit in one transaction.
- JSON, webhook, upload, and preview bodies are rejected from the declared size or while reading, before the rest is kept.
- Assignment writes require `admin.assignments.write`. Auditors are denied. A permitted call still grants no access.
- A missing bootstrap email and a production target both exit 2.
- Package version `0.0.0-local` allowed a nonempty CycloneDX 1.5 file. Wrangler 4.165.0 `--dry-run` exited before upload.

## Accepted residuals

- Catalog `admin/src/auth.js` on this commit still allows AAL1. The stricter uncommitted patch remains only in the preserved calibration worktree. Contributor routes do not use that weaker check.
- Sandbox deliverable text is stored in D1. It must not be used for vetting or real personal data. The team page says that.
- Rate limits are process memory. They reset on restart.
- The public information page is not linked from the storefront, by design, until a release owner approves the route.
- No commercial malware scanner was run. The CycloneDX file and the Wrangler dry-run are local build evidence, not a clearance to deploy. See the completion report for the commands and counts.

## Not weakened

Existing catalog publication guards, checkout sandbox adapters, and the single-subject admin comparison were not edited. The encryption helper's envelope shape was not replaced.
