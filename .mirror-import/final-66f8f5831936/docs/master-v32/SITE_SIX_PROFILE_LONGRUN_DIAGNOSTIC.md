# Scheduled natural profile diagnostic

This QA-only driver addresses the executable measurement portion of R4-15-20.
The exact contract in `evidence/R4_SEMANTIC_11_20_R3.json` asks for earned-only
measurements at days 1, 7, 30, 90, 180, 365, 730 and 1095, six profiles,
seeds/builds, and separate injected stress fixtures. It does not define the six
reference schedules. The profiles below are therefore **QA-authored**, within
the approved execution scope. They are not described as recovered original
profile definitions or a human pacing model.

## Reference profiles

The six existing OPT strategies are reused, including the canonical default
weights for `custom`. No gameplay policy or catalog is added.

| Profile | Creation build | Cultivation | Combat | Equipment | Companions | Reserve |
|---|---|---:|---:|---:|---:|---:|
| cultivation | scholar | 80 | 5 | 5 | 5 | 5 |
| combat | swordsman | 15 | 50 | 20 | 10 | 5 |
| hoard | merchant | 20 | 15 | 5 | 5 | 55 |
| companion | scholar | 15 | 10 | 10 | 60 | 5 |
| balanced | swordsman | 30 | 20 | 20 | 20 | 10 |
| custom | merchant | 20 | 20 | 20 | 20 | 20 |

Creation options come from `journeyBuilds` in the existing natural main driver.
The seed is `r19-longrun-<build>-01`, so each pair using the same build also uses
the same seed. The matrix deliberately limits runtime. It does not cross every
strategy with every build or provide a causal ranking between different builds.
All profiles start through `createCharacter` at 2026-12-11 07:00 in Ho Chi Minh
City, with the real origin's initial resources. Every profile remains on normal
difficulty. The origin classifier marks altered resource, stage or other
non-identity fields as `INJECTED_OR_MODIFIED_ORIGIN`.

## Schedule and action policy

Each virtual day has one two-minute session immediately before its exact
24-hour endpoint. The first minute has twelve five-second manual decision
slots. The second minute runs the existing manager with actual five-second
settlements. The driver turns the manager off through `configureAutomation`
before the long gap, and enables it through the same owner for the next session.
The manager's offline option is false. It does not silently simulate continuous
AUTO as part of this short-session profile.

The driver always calls `settleSlot` with `forceOffline=false`. Gaps above
15,000 ms use the real offline branch. Every daily 23-hour-58-minute gap is
therefore capped at the normal eight-hour allowance. The report records calendar
time, requested offline time, credited offline time, discarded time and online
time separately. It does not multiply a capped result by calendar days or split
a long absence into extra logins to recover otherwise unearned time. Snapshots
are taken at exactly `start + day * 86400000` after disabling the manager.

The manual route follows the first unclaimed main quest in catalog order using
its visible progress, target and unlock conditions. There is at most one manual
battle per daily session. AUTO is permitted at most two battles per day. Real
battles, loss, rest, cultivation, preparation, three-phase breakthrough receipts,
quest claims, equipment actions and trades use their existing owners. Failed
commands retain their strict in-memory writer envelope and appear in the
diagnostic. Read-only blockers are counted with their first and latest day.

Major trials learn by deterministic trial and error from committed phase
outcomes. The policy tries sorted public action IDs and remembers successful
choices in QA memory. It never reads the answer key from `ascentInfo.step[1]` or
`ASCENSION_TRIALS` to choose the correct response. Ordinary supply uses a real
shop or the first currently eligible guild in catalog order and preserves 20%
of current cash before each manual purchase. It never invents stock, items,
currency, upgrades, quest counters, enemy statistics or a new price.

AUTO uses the existing 100-stone daily budget, reserve policy and strategy
weights. The common explicit allowlist comprises cultivation mode, HP/MP
recovery, bounded hunting, ready harvest/mission/achievement/codex claims, gear
enhancement/refinement, owned companion/puppet/formation support and essential
supply. Enhancement and refinement are limited to one successful command each
per day. Supply targets one item with at most one daily purchase. Breakthroughs
are left to the actual three-phase manual controller. No companion acquisition
or profession provisioning is fabricated when these owners lack eligible stock.

## Execution and evidence boundaries

```sh
node qa/natural-profile-longrun.mjs /tmp/profile-results HEAD 1095 all 50000
```

The CLI also accepts a comma-separated profile list. Output includes a complete
report per profile, an aggregate summary and milestone progress files. A report
contains exact runtime tree and QA-file hashes before and after, initial origin
classification, daily state hashes, a rolling command/state hash, all eight
requested snapshots, final validated character, observed blockers, clock totals
and host runtime. A 50,000-command and 20-minute host-time bound applies to each
profile. A budget stop is `INCOMPLETE_BUDGET`; it does not fabricate future
snapshots or turn a partial result into completion.

`COMPLETED_DIAGNOSTIC` means the authored schedule reached its requested date
and the actual owners produced the recorded outcomes. It does not mean the
character completed every quest, escaped every bottleneck, or that the whole
game is balanced. The strict writer has no real IndexedDB, lease, browser UI or
player account. This driver cannot certify their separate release gates.

The existing three-build 220-main reports and the earned 330-side continuation
remain separate archived reachability evidence under `evidence/r19/earned-builds`.
They are not rerun, renamed as these six profiles, extended by interpolation, or
counted as long-run observations after their actual completion dates. The old
matched-production benchmark is also not substituted: its late-stage fixture
and granted stocks make it an injected benchmark, not a natural origin run.

Focused tests check the origin distinction, actual command earnings, exact
calendar/cap accounting, strict reload and a real command-budget stop. Test
success does not certify all 400 design acceptances. Current full-run outcomes
belong to the separate source-bound report produced after the QA code freeze.
