# Legacy trade AUTO honors the existing shared reserve policy

Task: **SITE-TRADE-GLOBAL-RESERVES**

Base: `b10a720726d865840d0f303a166541974ada727f`.

## Reproduced behavior and contract

A valid character could reserve its entire wallet or recipe input through the existing Phàm Giới resource configuration, a named goal fund, or the OPT reserve configuration. The canonical production planner correctly reported no available resources. The legacy Bách Nghệ AUTO loop still queued a batch and debited the protected resources, because it checked only its separate local `auto.reserve` and `auto.budget` fields.

The saved baseline fixture reserves all eight units of its selected input. Online and offline AUTO both consumed two units and two linh thạch, debited MP, increased the queue serial and created an escrow. The resulting save was valid; this is an actual policy bypass, not a rejected-save or hypothetical data-loss claim.

The governing existing acceptance is R4-15-14: reserves per currency/item/grade apply to spending, with balance equal to reserve leaving zero available. R4-17-14 protection and R4-17-17/R4-20-18 shared manual/AUTO/offline and replay contracts remain relevant. This bounded patch does not certify those entire features.

## Change

`dist/game/trades/time.js` retains its isolated draft execution. Before committing any draft field, it derives the actual net currency debit and consumed item quantities and calls the existing `resourceCostReason` owner. That owner already covers global currency/item reserves, named goal allocation, OPT absolute/percentage/item reserves and configured breakthrough protection. No reserve formula, balance, price, unlock, schema or new policy is introduced.

The local AUTO budget and reserve checks remain. Favorite, bagStars, locked, treasure and q4/q5 protection remain. Orders with positive currency income still have their consumed inputs checked. Free harvest and claim actions are not blocked merely because the wallet is reserved. An explicitly issued manual queue command retains its existing behavior, fee and once-only receipt.

Rejected attempts persist only the normal elapsed-time progress of an otherwise idle character. Tests compare the complete resulting state to an idle reference, including inventory, lots, wallet, MP, RNG, queue, serial, receipts and all other fields.

## Evidence

The final eighteen new regressions were executed on an isolated exact-base checkout and the candidate:

| Verification | Baseline | Candidate |
|---|---:|---:|
| Same eighteen focused regressions | 4 pass / 14 fail | 18 pass / 0 fail |
| Affected suites including existing protection, production and resource tests | Not rerun as a full baseline suite | 49 pass / 0 fail |

Affected command:

`node --test --test-reporter=tap tests/site-trade-global-reserves.test.js tests/r4-trade-auto-protection.test.js tests/production.test.js tests/pham-gioi-resources.test.js`

Coverage includes actual online/offline `advance`, global currency/item reserves, named funds, OPT currency/item/percentage reserves, spending exactly the unreserved surplus, plant/order/buy/fuel debits, free harvest, pause/resume, reload, repeated settlement, and the explicit manual queue control. The original R4 protection tests pass unchanged. The strict settlement test uses an in-memory validated writer; it is not an IndexedDB or browser claim.

Syntax checks, a direct import of the trade-time module graph, and `git diff --check` pass. No full project suite was run in this component; parent integration owns that gate.

## Compatibility, rollout and limits

Save V8, DB3 and OPT6 are unchanged. No optional state or migration is added; existing reserve fields are consumed by one previously inconsistent AUTO route. Formulae, costs, gameplay rates and all catalog IDs remain unchanged. The source and baseline/candidate fixtures are preserved in the component handoff.

Runtime rollback is the one-file guard revert; no save rollback is necessary for this change itself. Such a revert restores the demonstrated reserve bypass, so it should not be described as an equivalent protection state. Parent integration must regenerate release inventory/cache metadata and perform its combined QA and browser gates before any permitted release. This component does not touch the shared R6 checkout, main, Beta, STABLE or a deployed Site.
