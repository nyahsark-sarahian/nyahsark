# Data flow

```mermaid
flowchart TD
  browser[Local browser] --> preview[Marketplace preview]
  preview --> db[In-memory marketplace SQLite]
  preview --> contract[Unsent Stripe test contract]
  contract --> blocked[Blocked checkout attempt]
  webhook[Signed synthetic webhook] --> verify[Raw-body signature check]
  verify --> events[Webhook receipt]
  events --> ledger[Internal ledger and mock transfer]
  catalog[Existing catalog database] -.-> preview
```

The catalog database is not a source or a destination for this preview. The dashed line is the boundary that this build does not cross.

A cart request re-reads listing price, shipping, quantity, and maker from SQLite. It partitions lines by maker, freezes a quote, and computes fixture tax from `synthetic_tax_rates` when a US state is present. Tax is not a registration or a Stripe Tax call.

Checkout stores an unsent Accounts v1 contract and a `blocked_checkout_gate` attempt. It does not reserve inventory and it does not call `fetch`. Address plaintext is encrypted before insert. The quote snapshot stores the envelope id only.

A later verified webhook can confirm a local order that was created as a fixture. Confirmation posts a balanced ledger and, only after the transfer-delay time, records one unsent transfer per suborder. The transfer amount excludes tax. The processing-fee estimate is stored separately and is not deducted.

Return URLs do not change capability. Only an `account.updated` fixture with `livemode: false` appends a capability snapshot. If the maker is no longer eligible, available listings move to display only and remain visible.
