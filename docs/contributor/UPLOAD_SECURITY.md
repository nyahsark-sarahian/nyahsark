# Upload security

Local inspector version: `local-inspect-1`. Scanner version: `synthetic-scanner-0`. This is not a commercial malware verdict.

Accepted kinds are PDF, JPEG, and PNG after magic-byte detection. The declared browser type is ignored. Extensions and filenames are reduced to a basename. HTML, SVG, script, executable, macro, and archive extensions are rejected. PDF files that contain JavaScript, launch actions, embedded files, encryption, URI actions, markup, or entity declarations are rejected. JPEG APP and comment segments are removed before storage. PNG chunks other than the image-required set are dropped, CRC is checked, and huge dimensions are rejected. ZIP local headers are rejected as password-protected, decompression bombs, or unsupported archives without extracting them. OLE containers and `MZ` executables are rejected.

A byte sequence containing `SYNTHETIC-MALWARE-TEST` stays unavailable. Clear files are stored under a random `obj_` key in the private object map. D1 stores the key, hash, length, and scan result. Downloads require a short-lived audience-bound grant. Team roles are not in the grant allowlist.

Evidence is the upload section of `contribute/test/behavior.test.mjs`, which passed in the local run recorded in the completion report.
