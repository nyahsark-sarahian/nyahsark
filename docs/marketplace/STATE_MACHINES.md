# Payment, tax, transfer, and refund states

## Payment

- `pending` → `delayed` when a signed checkout event is not paid.
- `pending` or `delayed` → `confirmed` only when a signed event has `payment_status=paid`, USD, sandbox metadata, and the same total.
- A second paid event for a confirmed order is `ignored_terminal` and does not post another transfer.
- `pending` or `delayed` → `failed` when a signed failure matches the immutable local provider expectation recorded with the order. The expectation is unsent and uses fixture identifiers. An unbound failure is retained for manual review and mutates no order. A paid event after `failed` is `ignored_terminal` and posts no payment or transfer.
- `confirmed` → `refund_recorded` on `charge.refunded` without creating a reversal.
- `confirmed` → `disputed` on `charge.dispute.created`, with a memo exposure entry marked `memo_pending_accounting`.
- `payout.failed` and uncertain cases → `manual_review`.

## Transfer delay

The hold is called `transfer_delay`, not escrow. Before `release_at`, suborders are `scheduled` and maker available balance does not increase. After release, one `transfer_ledger` row is written per suborder with `executed=0` and `adapter=local_mock`. A `transfer.created` notice that arrives before confirmation is `held_out_of_order` and does not move balance.

Transfer amount = merchandise cents + shipping cents − commission cents. Tax stays on the platform side of the ledger. Estimated processing fees are not allocated to the maker or the platform until the fee-bearer decision is approved.

## Refund and dispute

A platform refund does not reverse a transfer by itself. `planRefund` computes an integer commission reversal with half-up division, then:

reversal = merchandise refund + shipping refund − commission reversal.

Tax is returned on the platform ledger and is not added to the maker reversal. If maker available balance is below the reversal, the plan is `manual_review`, the balance is unchanged, and a memo exposure pair is posted. Otherwise the plan is `planned`, the balance decreases, and the transfer status becomes `partially_reversed` or `reversed`. Both outcomes stay `executed=0`.

## Listing

Draft and display-only rows can be inserted. `available_to_buy` requires the eligibility trigger. Public display then derives sold out from zero quantity. The HTTP publication path rejects `published` with `inventory_publication_disabled`. Seeded published rows are local fixtures, not catalog publications.

## Tax

Tax facts are monitoring rows. Rules are versioned and currently unresolved. CSV output starts with a disclaimer and neutralizes formula characters.
