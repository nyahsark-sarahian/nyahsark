# Stripe account model and webhook runbook

## Decision

Accounts v1. API version `2024-11-20.acacia`. The existing sandbox worker already speaks Checkout Sessions and PaymentIntents. Accounts v2 is not mixed into this module.

Multi-maker carts use Separate Charges and Transfers. A destination charge is rejected because it has one connected-account destination. Each suborder later has its own transfer contract. Those contracts are local mocks with `executed: false`.

`automatic_tax[enabled]=true` is set on the unsent contract. The default contract omits `automatic_tax[liability][type]`. A future `automatic_tax[liability][type]=self` shape can be constructed only with a frozen policy created through the trusted policy factory and a non-placeholder review identifier. Request fields, plain-object forgeries, false/default configuration, and placeholder reviews cannot enable it. No such counsel/tax approval exists, the production gate remains off, and no contract is sent.

Test keys may be validated by shape and are not copied onto the stored contract. Live `sk_` or `rk_` keys are rejected. The server does not receive a key on the checkout path and does not call Stripe.

## Webhook handling

1. Read the raw body with a 64 KiB cap.
2. Verify `t` and `v1` HMAC-SHA256 against the exact body and a 300-second window.
3. Parse JSON only after the signature succeeds.
4. Require `livemode: false`.
5. Insert one receipt per event id inside the same transaction as the state change.
6. A repeated event id returns the stored status and does not post again.
7. Out-of-order transfer notices are held.
8. Unknown types are stored as `ignored`.

Checkout Session, PaymentIntent, charge, transfer, reversal, refund, payment-failure, and dispute references are bound to immutable internal orders/suborders. A payment failure resolves by Checkout Session/PaymentIntent ID, and a dispute resolves by charge ID; provider metadata never selects the order. An unbound event is stored with `order_id=NULL`, and conflicting metadata can affect only the true provider-bound order. Append-only reconciliation rows check amount, currency, destination, source charge, transfer group, cumulative totals, duplicate identifiers, and ordering. Exact duplicates are idempotent; mismatches and ambiguous multi-maker allocations enter durable manual review and do not execute a provider action. A failed payout is platform/account-level evidence in this local model and cannot mutate an order.

A local order records an immutable `provider_expectations` row before payment. The row stores deterministic fixture Checkout Session, PaymentIntent, and expected charge identifiers, the order total, currency, and transfer group, with `adapter=local_mock` and `executed=0`. A signed failure whose provider ID, amount, currency, transfer group, and order ID match that expectation moves only that `pending` or `delayed` order to `failed`. It does not post a payment, reserve inventory, or record a transfer. A later paid event for that failed order is `ignored_terminal`. An unmatched failure stays `order_id=NULL` and changes no order. HTTP checkout remains blocked and does not create a live provider session. A future production adapter must replace these fixture identifiers with provider-issued IDs inside the same transaction that creates the real Checkout Session.

Handled types: `account.updated`, `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `payment_intent.payment_failed`, `charge.refunded`, `charge.dispute.created`, `transfer.created`, `transfer.reversed`, and `payout.failed`.

No webhook endpoint was registered in Stripe.
