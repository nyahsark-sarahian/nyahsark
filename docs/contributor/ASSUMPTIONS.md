# Assumptions

These are reversible local design choices. They are not legal, vendor, or release approvals.

1. The contributor system is a separate Worker and SQLite/D1 schema. It is not mounted on the storefront Worker and it does not change checkout, publication, or Listing Copilot routes. The intended future path is `/contribute` on an approved host. The pages are served by the contributor Worker so a storefront deploy of this branch would not publish them.
2. Environment is encoded in the existing AES-GCM scope string as `local:table`. That reuses `admin/src/sensitive-data.js` without a second envelope format. A future production environment must use a different scope prefix and a different key ring.
3. Catalog admin authorization is left on the committed single-subject check. Sarah's subject is not promoted inside the contributor system. A compatibility role, `legacy_catalog_administrator`, has no contributor permission. Replacing the catalog check is a later reviewed cutover after the calibration worktree's uncommitted AAL2 patch is preserved and tests prove her catalog access is unchanged.
4. Local sessions are synthetic rows. The schema cannot store a session with `synthetic=0`. Production account provisioning requires a new migration and the production switch, which this code refuses.
5. Applicant registration over HTTP is closed. The local preview can create one obviously fictional mailbox, `synthetic+local-demo@example.test`, only when `LOCAL_SYNTHETIC_DEMO=yes`. Tests use other `synthetic+...@example.test` addresses through an in-process issuer, not a public route.
6. The Sarahian Rosary project row is a disabled template. Its objective is pending the project owner. No theological, artistic, engineering, budget, or acceptance requirement was invented.
7. Worker classification, active templates, approved background policy, and active productive assignment are not representable in this schema. Adding them is a reviewed migration after counsel approval, not a feature flag.
8. Supabase remains the only intended password authority. This build does not hash passwords and does not call Supabase. The bootstrap command refuses to create a remote account.
9. No live vendor, official-statute, or OWASP page was fetched in this session. Password and biometric statements that depend on those pages stay `not_run` until rechecked.
