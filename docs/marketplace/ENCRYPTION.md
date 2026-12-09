# Encryption and key rotation

Shipping addresses use AES-256-GCM.

- The IV is a fresh 96-bit random value for every encryption.
- The tag length is 128 bits.
- AAD is version, algorithm, scope, record id, field name, and key id.
- Keys are 32 bytes, base64, supplied through `SENSITIVE_DATA_KEYS_JSON`.
- `SENSITIVE_DATA_KEY_ID` selects the key used for new envelopes.
- Older key ids remain in the ring so retained envelopes can be decrypted.
- Missing, malformed, wrong-length, unknown-key, tampered, and mismatched-AAD inputs fail closed.
- The preview generates a key in memory and does not write it to disk or the log.

Rotation steps for a future approved environment:

1. Add the new 32-byte key to the ring under a new id.
2. Keep the old id until every retained envelope has been re-encrypted or deleted.
3. Change `SENSITIVE_DATA_KEY_ID` to the new id.
4. Re-encrypt active envelopes and delete the old key only after a reviewed retention window.

No production key was created. Tests cover fresh IVs, tamper, wrong key, AAD mismatch, rotation, and deletion without plaintext in the table or the audit row.
