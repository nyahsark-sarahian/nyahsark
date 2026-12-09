# Diff review

Changed on `feature/multi-vendor-marketplace-20261126`:

- `package.json`: local version `0.0.0-local` so an SBOM can be generated, plus `test:marketplace` and inclusion of the marketplace tests in `npm test`.
- `marketplace/`: schema, domain engine, local preview, tests, and styles.
- `docs/marketplace/`: decisions, registers, and evidence.

Not changed: `public/`, `admin/`, `payment-provider/`, and `package-lock.json`. The existing catalog, quote, reservation, checkout, tax, and shipping tests passed in the same run as the marketplace tests.

The marketplace database is separate. Its code does not insert or update `catalog_` tables. Checkout attempts can only be stored as `blocked_checkout_gate`. Transfers and refunds can only be stored as unsent local mocks.

## Known limitations

- The Next.js/PostgreSQL target was not started.
- The local gallery is not mounted on the storefront worker.
- Seeded published rows are fixtures. The publication API still refuses a new published listing.
- Inventory reservation is implemented and tested, and the HTTP checkout path does not call it while the checkout gate is off.
- Passwords are not stored, so Argon2id tests are not applicable. The password route returns 404.
- The base catalog admin still accepts the assurance behavior shipped at `653f187`. This branch does not change that file.
- Rate limiting is per preview process.
- A local independent security review was performed and its identified code defects were remediated and regression-covered. No formal accessibility audit, production security review, or production pentest was performed.
