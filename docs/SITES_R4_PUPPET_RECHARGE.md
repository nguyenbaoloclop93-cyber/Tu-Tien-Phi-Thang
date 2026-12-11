# R4-09-12: exact puppet recharge across frames

Task: `R4-09-12-PUPPET-RECHARGE`  
Base: `c51fe5c211334f3ef6fe8a102e3bbd89ad88ff7b`  
Scope: passive energy accrual for the existing Site puppet owner.  
Date: 2026-12-11 (Asia/Saigon)

## Reproduced defect

The ordinary puppet branch used `max(1, floor(seconds * 2))` on every engine slice. A puppet with 100 energy reached 102 after one 1,000 ms call, but 110 after ten 100 ms calls. This was reproduced through actual `advance`, not only a direct helper. Rendering/settlement cadence therefore changed the energy produced. The existing opt-in eco ledger already produced 102 under both partitions.

The focused pre-fix suite had **six failures and three passing controls**. It also exposed a second manifestation: switching an older eco profile to legacy mode and back could reuse the profile's unconsumed fractional carry.

## Runtime change

`tickCompanions` now sends each puppet's recharge through one shared accumulator in `pham-gioi/companion-ledger.js`.

- Ordinary legacy puppets retain their existing rate of **2 energy per second** and cap of **1,000**.
- Existing Master puppets retain the same effective cap and regeneration formula. Neither costs, ownership, unlocks, active skill rules nor durability rules change.
- The existing optional `puppet.energyCarry` field is the authoritative remainder, in millionths of one energy. It is already accepted by the Site reader.
- An older operations profile may contain its remainder only in `chargeCarry`, in thousandths. The writer converts that value once when `energyCarry` is absent. Thereafter `chargeCarry` mirrors the authoritative remainder. Changing legacy/eco/Master routes cannot reuse two independent fractions.
- A profile's `energyReceived` increases only when that non-legacy profile is observing the newly credited whole energy. The repair does not backfill historical observations or initialize a new operations ledger.
- Reaching the cap discards excess time and remainder. Waiting at a full cap cannot bank energy for a later consumption. Energy already above a lowered effective cap is retained; recharge cannot debit it or record a negative gain.
- Zero/negative elapsed time, paused training and an inactive puppet do not recharge.

The existing `rechargeObservedPuppet` export remains as a compatible wrapper for its observed-mode contract. The engine now uses the shared accumulator directly for both ordinary and extended routes.

Save version **8**, database version **3**, optimization version **6**, puppet IDs, existing energy balances and unknown fields are preserved. Reading/import preview remains pure; a fractional field is written only during normal gameplay settlement. The existing energy bar displays the corrected stored value without a new UI flow.

## Independent golden evidence

The full source regression initially reported four failures in the historical Site 7 unchanged-system digest. The immutable Beta cultivation oracle passed. Before adapting those four checks, the same fixtures were run against the exact c51 base and the candidate, and their **entire raw character states** were compared.

The base matched every original Site 7 golden. The complete differences were:

| Fixture | Historical energy | Corrected energy | New `energyCarry` | Other raw fields |
| --- | ---: | ---: | ---: | --- |
| Twelve-hour offline boundary | 1,000 | 1,000 | 0 | Identical |
| High realm with large existing Qi | 383 | 383 | 578,000 | Identical |
| Simultaneous v0.4.9 combat | 340 | 333 | 0 | Identical |
| Vietnam midnight | 106 | 106 | 666,000 | Identical |

The simultaneous case advances 116.5 seconds from 100 energy: `100 + 2 × 116.5 = 333`. The prior seven extra energy came from per-frame minimum grants. The high-realm case advances 141.789 seconds, leaving a 0.578 energy fraction. The midnight case advances 3.333 seconds, leaving 0.666 energy.

The historical `goldens` array is unchanged. The narrow R4 adapter first asserts these exact corrected energy and carry values, then projects only those two fields back to the historical values for the original state digest. All other inventory, systems, companion and codex content remains covered by that digest. The original RNG, currency, HP, MP, progression, battle and stat assertions remain active. The separate immutable Beta cultivation fixture and test were not changed.

## Validation

| Gate | Result |
| --- | --- |
| Focused pre-fix reproduction | 9 tests: 6 failed, 3 controls passed |
| Recharge plus companion, historical golden and immutable Beta cultivation suites | **136/136 passed**, zero skips/failures |
| Full `npm test` | **754/754 passed**, zero skips/failures |
| Build | Passed; 1,253 local references and 609 packaged assets |
| Changed runtime syntax and whitespace | Passed |

Focused coverage includes actual engine partitions, offline uneven slices, serialization/reload, cap saturation and later consumption, zero/negative elapsed time, paused/inactive owners, existing eco behavior, legacy/eco switches, historical `chargeCarry` import, Master rate/cap controls and energy already above the effective cap. Existing companion transaction, repair, cost, protected-material and combat tests also pass.

Artifacts retained outside the checkout include the pre-fix log/source hashes, complete before/after golden delta, targeted/full test logs and build log. Their final commit mapping belongs to the integrated checkpoint.

## Ownership and integration

The batch changes only:

1. `dist/game/companions.js`
2. `dist/game/pham-gioi/companion-ledger.js`
3. `tests/site-puppet-recharge.test.js`
4. The explicit R4 adapter hunk in `tests/sites-beta-gameplay-golden.test.js`
5. This document

This is a verified repair of the passive recharge portion of R4-09-12. It does not certify all related puppet development, production or combat proposals. In particular, it does not replace the verified Site's existing active energy/durability prices with the different draft values in the R4 registry.

The work was performed in an isolated worktree. Root reviews and integrates its local commit, regenerates release/cache metadata, reruns integrated gates and controls Preview/publication. No push, cherry-pick, target change or deployment is part of this batch. Returning to the c51 code remains reader-compatible with this existing optional field, but reintroduces the identified frame-dependent accrual defect; a forward correction is the preferred rollback response.
