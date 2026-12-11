# Six-profile long-run measurement results

The scheduled diagnostic completed for all six profiles at all eight required day milestones: **48 actual observations, 195,942 committed commands**. Every final save passed the strict Save V8 reader. No budget stop, resource grant, level override, enemy override or quest-counter override was used in these six runs.

The bounded measurement acceptance is PASS. This is a completed, source-bound QA measurement, not a claim that the whole game is balanced or that the schedules represent human play. The six profile schedules were authored explicitly under the approved execution scope; their definitions and limitations are in `../../../SITE_SIX_PROFILE_LONGRUN_DIAGNOSTIC.md`.

## Source and execution

- Measured QA commit: `c897a79e08dca275f8a2420a905ce5a02be75849`.
- Runtime tree: `92a30520df3b3930c78b25cfd2b2d9d02966fc47`, equal to runtime base `045fbbe1ba3240aa1231c609409875c12e568613`.
- Both sequential groups used this unchanged source, with at most two full-run processes active.
- Evidence verified on 11 December 2026 at 15:12:58 in Ho Chi Minh City.
- Runtime R20 NPC movement and R21 sect stipend were not included in this measurement. The `r20` evidence directory names the work batch, not those runtime changes.
- The three existing earned 220-main build reports are preserved separately, with hashes in `VERIFICATION.json`; they were not rerun or substituted for long-run observations.

## Final outcomes

| Profile | Build | First day with 220 main claims | Stones at day 1095 | Final stage / level | Breakthrough failures | Wrong trial choices | Commands |
|---|---|---:|---:|---|---:|---:|---:|
| cultivation | scholar | 277 | 119207 | 40 / 60 | 31 | 144 | 32645 |
| combat | swordsman | 285 | 113649 | 40 / 60 | 35 | 144 | 32655 |
| hoard | merchant | 348 | 139239 | 40 / 60 | 27 | 144 | 32675 |
| companion | scholar | 277 | 117376 | 40 / 60 | 30 | 144 | 32638 |
| balanced | swordsman | 285 | 113649 | 40 / 60 | 35 | 144 | 32655 |
| custom | merchant | 312 | 135134 | 40 / 60 | 29 | 144 | 32674 |

Every profile reached stage 40 / level 60 and claimed all 220 main quests by the final day. Wrong major-trial choices were retained as real attempts; the policy learned from committed outcomes rather than reading an answer key. All observed battles ended in wins (2,270 for hoard and 2,272 for each other profile), and no command callback was rejected in these runs. Read-only blockers were still recorded, including unopened companion systems, insufficient resources and strategy budgets.

`combat` and `balanced` have equal selected outcome metrics in this fixed matrix. They share the swordsman build, seed, common manual route and equipment allocation; the recorded action constraints allow these results to coincide. This does not establish that the strategies are equivalent in other routes. Cross-build differences likewise do not isolate a strategy effect.

## Actual wallet snapshots

Amounts are integer linh thach in the wallet, not an inventory-value estimate or earned-per-hour projection.

| Profile | Day 1 | Day 7 | Day 30 | Day 90 | Day 180 | Day 365 | Day 730 | Day 1095 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| cultivation | 251 | 1378 | 4034 | 10363 | 21468 | 39579 | 78615 | 119207 |
| combat | 239 | 1379 | 3592 | 9343 | 19506 | 35556 | 74091 | 113649 |
| hoard | 253 | 1537 | 4114 | 10842 | 21549 | 45291 | 92187 | 139239 |
| companion | 247 | 1453 | 3744 | 10025 | 20523 | 38948 | 78392 | 117376 |
| balanced | 239 | 1379 | 3592 | 9343 | 19506 | 35556 | 74091 | 113649 |
| custom | 253 | 1457 | 3934 | 10167 | 20730 | 42036 | 87906 | 135134 |

The raw JSON files also contain each milestone’s stage, level, stored milli-Qi, inventory, command/state hashes, actual elapsed times, AUTO counts and reasons. They retain the full valid final character and all 1,095 daily observations. No future milestone was interpolated from an earlier snapshot.

## Time accounting

Each profile received one two-minute daily session. The 23-hour 58-minute gap used the real normal eight-hour offline cap; the driver did not split the gap into additional logins. The manager was disabled before every long gap and its offline option remained false.

For each of the six completed runs:

| Quantity | Milliseconds | Hours |
|---|---:|---:|
| Virtual calendar time | 94,608,000,000 | 26,280 |
| Requested offline gap | 94,476,600,000 | 26,243.5 |
| Credited offline time | 31,536,000,000 | 8,760 |
| Uncredited offline time | 62,940,600,000 | 17,483.5 |
| Online sessions | 131,400,000 | 36.5 |

Calendar time equals credited offline time + uncredited offline time + online time at every milestone. Every milestone is exactly `start + day * 86400000`, after the manager is disabled. These are 1,095 virtual days, not a claim about real-time player retention. The manual supply reserve uses integer `floor(current cash / 5)`.

## Verification and boundaries

The executed verifier checked all raw file/source hashes, all 48 milestone times and cap identities, canonical fresh-origin signatures, strict final readers, daily cash-delta sums and command-count sums. It copied the six raw reports byte-for-byte. `VERIFIER_EXECUTED.mjs.txt` preserves the actual scratch verifier; `VERIFICATION.json` records hashes, commands, per-profile results and the separately preserved earned-build reports. The focused test run at the frozen commit passed 7/7, including a real budget-stop case and a modified-fixture classifier case.

The independent read-only source review is preserved in `INDEPENDENT_READ_REVIEW.json`. For an `INCOMPLETE_BUDGET` report only, `final.day` denotes completed days while `final.at` may lie within the next partial day. None of the six completed reports uses that status; this caveat remains documented for later bounded uses.

This QA uses real command owners and `settleSlot` with a strict in-memory writer. It does not certify browser UI, real IndexedDB, cross-tab writer leases, player accounts, all side quests, profession acquisition, companion acquisition, all seeds/build combinations or all 400 mechanic acceptances. No player data was opened or changed. Later runtime changes need their own scoped checks; these immutable R19 results should remain attributed to the measured tree.
