# ADR: Local marketplace architecture

## Status

Accepted for this local build only. It is not a production cutover.

## Context

The verified application is Cloudflare Workers, D1/SQLite, static HTML/CSS/JavaScript, Supabase authentication, and test-only Stripe, tax, and shipping adapters. It is not Next.js or PostgreSQL.

The owner prefers a later Next.js App Router, TypeScript, Tailwind, PostgreSQL, and Prisma or Drizzle architecture. That preference is not permission to replace the verified storefront in this run.

## Options

1. Additive Workers/D1 marketplace that keeps the existing catalog, media, inventory, quote, reservation, payment, compliance, and audit state machines as the only live storefront writers.
2. A Next.js/PostgreSQL replacement with a data migration, parallel validation, rollback, and a later cutover.

## Decision

Option 1 is the local implementation. The marketplace lives in `marketplace/` with its own schema, server, and preview. It does not import the catalog writer and it does not issue `INSERT` or `UPDATE` statements against `catalog_` tables. The existing `public/`, `admin/`, and `payment-provider/` behavior stays in place.

Option 2 remains the preferred future target. It is not started. A cutover would need a separately authorized migration plan, a read-only comparison window, a reversible switch, and explicit acceptance that the Workers storefront is no longer the writer. This run creates no second writable catalog and no hybrid request path that could update both databases.

## Rollback

Delete the marketplace worktree and branch locally, or stop using the preview. No production route, database, or storage object was added. The existing storefront does not read marketplace tables.

## Consequences

Local gallery routes are served by a separate preview process. They are labeled synthetic and are not the published Nyah's Ark catalog. Checkout, publication, live Stripe, and outbound delivery stay off.
