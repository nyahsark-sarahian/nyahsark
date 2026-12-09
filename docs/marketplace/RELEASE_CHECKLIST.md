# Release checklist

Decision: HOLD

| Gate | State |
| --- | --- |
| Focused marketplace tests | Passed, 42 of 42, exit 0 |
| Complete repository tests | Passed, 217 of 217, exit 0 |
| Initial independent audit findings | Locally remediated and regression-covered; not production approval |
| Tax-liability-self authorization | Code-local test shape only; persisted counsel/tax approval workflow not implemented |
| Pre-payment provider expectation | Local fixture expectation recorded with each local order; matching failure sets `failed`; live Checkout Session creation remains off |
| Wrangler dry-run | Passed locally; exited before upload/deploy |
| Legal and tax register | Open |
| Accounting approval of fee bearer, rounding, refunds, and disputes | Open |
| Seller agreement counsel approval | Open |
| Privacy review of future seller and buyer data | Open |
| Security review and production pentest | Open |
| Production authentication and AAL2 operations review | Open |
| Production Stripe mode, live keys, Connect accounts, and webhook endpoint | Off and not created |
| Email and SMS delivery | Off |
| Deployment | Off |
| Catalog publication | Off |
| Checkout activation | Off |
| Push and merge | Not done |

Do not treat this checklist as permission to deploy. Every unchecked human gate needs its own written approval.
