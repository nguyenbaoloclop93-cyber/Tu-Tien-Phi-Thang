# OPT material integrity and valuable-lot protection

Base: `0b93f072497bf7f91ca540ea63d983729a0085eb`.
Task: `SITE-R4-R3-OPT-MATERIAL-INTEGRITY`.

## Reproduced gameplay failure

The existing feed quote advertised two graded Hồi Xuân herbs as usable. OPT debit reduced inventory to zero but retained the two units in `trades.qualities`. The strict save reader correctly refused the resulting transaction, leaving the stored source intact; manual and AUTO feeding therefore failed for otherwise valid crafted food. This is not evidence of lost player data.

The shared OPT resource debit now uses `trades.take` after the existing all-material preflight. That owner consumes ungraded stock first, then ascending quality, and trims pill marks. Existing prices, rewards and protection flags remain. A zero quantity does not create an inventory key or NaN.

## AUTO policy

The shared OPT budget now preserves grade4/5 lots before executing and validates actual grade consumption on the isolated candidate before it can commit. Mixed ordinary and valuable stock still allows ordinary inputs. A rejected candidate cannot leak currency, partial inputs, RNG, rewards or counters.

The existing AUTO-02 minimum pill grade provides a narrow explicit opt-in: minimum4 or5 may consume exactly one currently selected grade4/5 gate pill. The item, grade and one-unit quote must match `advanceInfo`; the action must be the real nonnovice, nonminor breakthrough route. This does not authorize rare novice materials, another item, another grade, another AUTO action or two pills. Existing optional phase pills work with the same explicit selection. The ordinary manual breakthrough formulas and immutable Beta oracle are unchanged.

Registered workflows use their current effective action options; the stored global minimum and unrelated rare-pill settings do not authorize a workflow step. No new setting or persistent field was added.

## Verification

The final18-case focused harness run against the exact unmodified base produced16 failures and2 controls passing. The candidate passes all18 cases and146 related tests, including the immutable Beta cultivation oracle, real action routes, manual controls, lot/mark ordering, zero quantities, atomic failures, temporary workflow options and optional phase pills. Full regression passes777/777 with zero skips or failures. Build preflight passes1,256 references and611 assets. Changed JavaScript syntax and diff checks pass.

Save V8, DB3, OPT6, all existing IDs and the reader remain unchanged. Combined release/cache regeneration and actual IndexedDB/browser tests are integration gates; this isolated report is not a publication claim.
