# Master QUICK integration review

Date: 2026-12-10, Asia/Ho_Chi_Minh. Reviewer: owner/economy lane, independently reviewing root integration. Scope: P0/P1 failures in automatic scheduling, actual spending and reserves, replay protection, and cancellation. Runtime files were read only during this review.

## Result

One P1 was reproduced and reported before release: combat power measurement discarded active companion equipment. The combat/stat lane corrected the measurement and its cache fingerprint. The reviewer reran the original reproduction against that correction and confirmed that both power and the fingerprint respond to active owner equipment. No other P0/P1 was identified in the reviewed paths.

This is a focused integration review, not the full release test result. Publication remains owned by the root release lane.

## P1 found and verified after correction

`site-master/power.js` originally retained only character equipped UIDs when preparing synthetic battles. Pet, puppet, spirit, artifact, and formation equipment referenced by `ownerEquipment.loadouts` was removed from the synthetic inventory. Consequently, a real owner equipment improvement could produce zero measured power gain, and QUICK could omit it because candidate ranking requires a positive measured gain. The cache key also needed the actual active owner gear fields.

The minimal reproduction used a character at stage 40 / realm level 60, pet `bt_ex_10` at realm 9 with development explicitly initialized, and `v31.gear.beast.claw.10` at enhancement +40, equipped through `ownerGearCommand` into `pet/bt_ex_10` / `claw`.

| Observation | Before equip | After equip, original measurement | After equip, corrected measurement |
| --- | ---: | ---: | ---: |
| Pet attack | 12706 | 13510.478 | 13510.478 |
| Character attack | 5796 | 6078 | 6078 |
| Measured team power | 42211 | 42211 | 43264 |

The corrected `activePowerGearIds` includes character gear and loadouts of active combat owners. Both preparation and `combatFingerprint` use those UIDs. A further in-memory change of the equipped claw from +40 to +41 changed its fingerprint and increased measured power from 43264 to 43278. No player save or runtime file was changed by this reproduction. The combat/stat lane owns the permanent regression tests.

## Reviewed contracts

| Area | Evidence and conclusion |
| --- | --- |
| Actual spending | Preview and commit invoke the canonical action on a clone. Both compute actual stone and inventory deltas and check the remaining run budget before assigning the draft. Nonmanual modes refuse tu vi spending. |
| Reserves and protected stock | Shared resource policy, per-run stone reserve, per-item reserve, locked/starred stacks, and favorite trade materials are checked before commit. Failed quotes leave the caller state untouched. |
| Replay and stale actions | Individual receipts bind transaction IDs to action signatures. Run receipts bind IDs to group, mode, step limit, and budget. Replaying the same receipt returns the recorded result; a collision or stale revision cannot spend again. |
| Automatic timing | The engine splits settlement at `nextMasterAuto`. AUTO records its next event at event time +30 seconds and applies at the event timestamp. `settleSlot` persists credited timestamps within each per-slot transaction. Bounded offline settlement resumes from that timestamp. |
| Cancellation | The app catches `masterQuickCancel` outside its normal serialized action queue. The UI completes at most its current step, checks cancellation before the next step, yields between steps, and clears its busy flag in `finally`. Each step uses `mutate` → `settleSlot` → `editSlot`. |
| Character identity and writing | Queued actions capture the selected character ID; QUICK checks that ID again between steps. `mutate` uses the existing writer ownership and storage transaction path. Views do not write saves directly. |
| Candidate discovery | `progressionCandidates` only produces identifiers. Costs, gates, and mutations are resolved by canonical handlers inside the shared action transaction. Discovery does not roll RNG or spend resources. |

## Focused execution evidence

Command:

```sh
node --test tests/master-scheduler.test.js tests/master-quick-transactions.test.js
```

Result: **9 tests passed, 0 failed**, approximately 1.22 seconds in this environment. The suite verifies timed modifier boundaries, the same resource result across manual/quick/auto/offline modes, 65-second batch versus stepped AUTO settlement, reserves, reload without elapsed-time replay, cancellation, duplicate transaction rejection, stale revision rejection, and malformed report/receipt rejection.

The initial owner-power reproduction and corrected rerun were separate read-only Node programs. They were not counted as additional permanent test cases.

## Review boundaries

This review did not rerun the complete repository suite, deployment, browser storage matrix, responsive pages, or long-session UI performance. Those remain root release evidence. Cancellation was checked through the controller path and focused runner tests; interruption of an already synchronous candidate evaluation was not claimed. Receipt history is deliberately bounded, so replay protection beyond the retained window relies on the supplied expected revision and normal storage transaction discipline.

## Source snapshot

The review examined the working tree based on commit `689dda1468e74ea103f060f2429226551e022aa0`; the integrated release changes were not yet committed. These SHA-256 values identify the inspected contents rather than claiming that HEAD already contains them.

| Source | SHA-256 |
| --- | --- |
| `dist/game/site-master/actions.js` | `e7cb0bc438f576a5bb134a271a007721fd79485b29d6673bab25615d24cc3ad3` |
| `dist/game/site-master/progression.js` | `0e34a67c11b08b7aa295e305922a6a42a913706fae0a7a58958525f6fbac6d24` |
| `dist/game/engine.js` | `78e3d5ceb6379f55e98d4cb6ab3be9109b07b993817513a46a8f76216aedf885` |
| `dist/game/settle.js` | `42f470a366e532fc53541f87099567b5f1ddf7cf6b8f54cea3198fbf741b394d` |
| `dist/ui/master-quick-views.js` | `5b5223c74a240d80c83af3fb7b6d658f3aa249c9f9e3d484eef650e1cf14c9c0` |
| `dist/app.js` | `8ba9243697a44a0c1ad0f5af46fe305baf4575316924cf32c2475cc34d3711bc` |
| `dist/game/site-master/power.js`, corrected rerun | `f29b6816ad922fde32f997781005b1635917c3911e41c79ffef74c2e2a44cd03` |
