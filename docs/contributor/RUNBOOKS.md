# Runbooks

## Key rotation

1. Generate a new 32-byte key outside the repository and add it to the secret ring under a new id.
2. Set `SENSITIVE_DATA_ACTIVE_KEY_ID` to that id so new writes use it.
3. Re-encrypt each envelope with a fresh IV and the exact environment, table, record, and field scope.
4. Remove the retired id only after every row reads with the new id.
5. If a key is exposed, stop the affected Worker, treat every envelope under that id as compromised, notify the privacy owner, and do not log plaintext while re-encrypting.

## Retention and deletion

Applicant deletion creates a privacy request. An active legal hold blocks it. A privacy officer moves `withdrawn` or `rejected` to `retention_hold`, then `deletion_eligible`, then `deleted_or_anonymized`, and removes the contact envelope. Audit rows stay append-only. Vendor deletion is `not_run` because no vendor is connected. Backup deletion is `not_run`.

## Incident and breach

1. Contain the Worker and rotate the affected key or webhook secret.
2. Preserve audit rows. Do not copy document text into the ticket.
3. The privacy owner decides notice obligations after the legal entity and jurisdictions are known. This runbook does not invent a regulator timeline.
4. Vendor escalation does not exist until a DPA names a contact.

## Account recovery

Local recovery confirmation does not store recovery codes. A real recovery remains a Supabase Auth operation. The contributor record stores only that the port confirmed it. Lost last-superadmin recovery is blocked by the database trigger; add another superadmin before removing one, after production provisioning is authorized.

## Vendor activation

Do not set a provider switch in the environment. This build ignores attempts to enable production switches and still fails closed. Activation requires the decision-register row, a vendor DPA, and a new reviewed change that replaces the hard-disabled adapter.

## Superadmin handoff

`contribute/scripts/bootstrap-superadmin.mjs` reads `MARK_SUPERADMIN_EMAIL` from the environment, never from arguments. Without that variable, or with `TARGET_ENVIRONMENT=production`, it prints a blocked report and does not generate a password. A plaintext handoff file is not written. A memory test double covers generation. Windows DPAPI or a password-manager share is still the required delivery method before any real use, and it was not executed here.
