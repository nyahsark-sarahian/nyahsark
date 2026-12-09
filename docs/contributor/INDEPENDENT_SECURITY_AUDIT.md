# Independent security and QA audit

Date: 2026-11-26

Scope: local, uncommitted contributor-qualification worktree only. No production system, vendor, deployment, push, or merge was accessed.

Independent verification reran:

- `node --test contribute/test/*.test.mjs admin/test/sensitive-data.test.mjs`: 22 passed, 0 failed.
- `git diff --check`: exit 0, with the limitation that most new files are untracked.
- High-confidence secret scan: no embedded password, private key, Stripe key, webhook secret, GitHub token, or 32-byte Base64 encryption-key material found.

The release decision remains `HOLD`. The local hard-disabled prototype prevents current production exposure, but the defects below must be fixed and regression-tested before staging or production consideration.

## High-severity blockers

### 1. Optional faith/motivation data is stored without its separate consent

- The applicant page sends a `motivation` value even when the optional `faith_motivation` consent is not checked.
- The server seals and stores that value independently of the optional consent.
- The test currently submits `faith` without that consent and verifies only encryption.

Required fix: the server must discard/omit motivation unless the separate, current, versioned optional consent is affirmatively present. The default and no-consent path must store no motivation value. Add negative and positive regression tests.

Relevant files: `contribute/src/pages.js`, `contribute/src/server.js`, `contribute/src/workflow.js`, and `contribute/test/behavior.test.mjs`.

### 2. Password change is simulated but marks the account changed

- The default password adapter returns success unconditionally.
- The route validates `nextPassword` but does not pass it or a provider transaction to the adapter.
- It nevertheless clears `must_change_password`, revokes sessions, and issues a new session.

Required fix: make the default adapter fail closed. Require a provider-backed operation result that proves the exact account operation succeeded before clearing the gate. Preserve password secrecy. If local password storage is introduced, use Argon2id (or bcrypt only when Argon2id is unsupported), a unique automatic salt, and current OWASP parameters; never SHA-256/MD5. Add adapter-failure, provider-mismatch, atomicity, and success-path tests. Do not provision a real account.

Relevant file: `contribute/src/server.js`.

### 3. Bootstrap sessions are indefinitely reusable and credential routes lack a strict one-time flow

- Bootstrap routes bypass recent-authentication checks.
- Sessions have no absolute or idle expiration.
- Bootstrap steps are not purpose-bound, single-use, or permanently closed after enrollment.

Required fix: add constrained, short-lived, purpose-bound bootstrap sessions; absolute and idle expiry; strict step ordering; single-use transitions; and permanent closure after successful enrollment. Reject future or stale `auth_time`. Add migration, rollback, expiry, replay, ordering, and closure tests.

Relevant files: `contribute/src/server.js`, `contribute/src/sessions.js`, and `contribute/migrations/0001_contributor_qualification.sql`.

### 4. RBAC trusts stale and unconstrained session role data

- Session issuance accepts arbitrary role and assurance strings.
- The schema does not constrain them or bind `profile_id` with a foreign key.
- Privileged requests trust the cached session role instead of current server-side role bindings.

Required fix: constrain session assurance/role data, bind the subject/profile, reload current role/scope from trusted server-side bindings on each privileged request, and ensure role removal immediately removes privilege. Never trust provider/client role claims. Add stale-role, removed-role, arbitrary-role, subject/profile mismatch, and least-privilege tests.

Relevant files: `contribute/src/sessions.js`, `contribute/src/server.js`, and the migration.

## Medium-severity blockers

1. The normal API cannot complete the synthetic applicant workflow. Tests manually invoke internal transitions to reach identity. Add explicit system-owned routes/operations for the allowed verified-email and notices-presented steps, with appropriate local-only proof and end-to-end API tests. Do not weaken state guards.
2. State transitions and idempotency are not transactional. Make event insertion, state compare-and-swap/update, mutation, and idempotent response recording atomic. Add concurrency/failure tests.
3. Webhook and upload paths buffer unbounded request bodies before checking size. Enforce pre-read/streaming limits. Bound the local preview request reader too. Add oversized-body tests that prove early rejection.
4. `/api/admin/assignments` lacks a specific write permission. Require the documented assignment permission; prove auditors/read-only roles are denied.
5. `readSession` can treat future `auth_time` as recent. Require a finite, nonnegative age within the allowed window.
6. Missing-email bootstrap returns a blocked result with exit code 0. Return a nonzero exit code for blocked/missing required input so automation cannot mistake it for success.
7. SBOM generation failed because the private root package has no version. Add safe local package metadata or use a correct local SBOM command and generate a nonempty validated CycloneDX artifact.
8. The Wrangler local dry-run was not executed. Run it if available without authentication or network side effects; otherwise document the exact local blocker.
9. Because the new files are untracked, supplement `git diff --check` with a check that validates all new text files and record that limitation accurately.

## Positive controls retained

- AES-256-GCM uses strict environment keys, a fresh 96-bit IV, a 128-bit tag, AAD, and key rotation.
- SHA-256 is not used for password hashing.
- Real registration, identity/background checks, productive work, vendor contact, deployment, publication, push, and merge remain structurally disabled.
- No real credential or applicant data was created.

## Required completion evidence

After fixes, rerun the focused tests, complete repository regression suite, migration/rollback tests, secret scan, SBOM, text/diff checks, and any safe local Wrangler dry-run. Update `COMPLETION_REPORT.md`, `DIFF_REVIEW.md`, release checklist, and evidence logs with only verified results. Keep the decision `HOLD` and all production switches off.

## Remediation status

Recorded by the implementation session on 2026-11-26 after the audit above. This status does not replace the findings and is not a second independent audit.

The four high-severity items and the nine medium-severity items were changed in this worktree. Fail-closed gates for registration, productive work, vendors, Catholic-only eligibility, priest contact, agreements, and the production switches were left in force. Evidence is `docs/contributor/evidence/remediation-20261126.txt` and `COMPLETION_REPORT.md`. The release decision remains HOLD.
