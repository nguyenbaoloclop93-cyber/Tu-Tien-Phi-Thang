# R5: owner equipment changes preserve valid HP and mana

Task: `SITE-R5-OWNER-VITALS-01`  
Base: `12a5380c4723442d62f6aeebad766c486ff0678c`  
Scope: `ownerGearCommand` candidate normalization, a focused suite and this document.

## Reproduced gameplay failure

The existing character gear and Dao UI routes call the shared `normalizeVitals` after a loadout change. The owner-equipment command/UI route did not. When a character at full HP removed or replaced an item that provided HP, current HP remained above the newly reduced maximum. The same issue affected mana items at full MP.

A concrete probe used an existing Master armor pattern, actual character creation and actual owner equip/unequip actions: the input character had HP 9,316 / 9,316 and passed `readSave`; removal lowered its maximum to 9,305 while leaving current HP at 9,316. The resulting command output failed the reader. The actual `ownerEquipmentControls` unequip dispatch consequently failed in a strict mutation writer, with zero committed writes and the stored input preserved. This was an ordinary gameplay action that could not complete, not evidence of lost persisted player data.

The acceptance follows the current source contract: `readSave` requires current HP/MP within `stats(c)` maxima; the established gear UI applies `normalizeVitals`; R4-20-02/03 require valid bounded state and a validated atomic action result. No new balance table is needed.

## Runtime change

`ownerGearCommand` now calls the existing `normalizeVitals(draft)` after its equipment operation succeeds and before it records the result/receipt and commits its draft. This covers direct callers and actual owner UI dispatch consistently. It reuses the established rule:

- Current HP becomes `min(current HP, actual new maximum HP)`.
- Current MP becomes `min(current MP, actual new maximum MP)`.

It does not heal a damaged character, refill mana when capacity rises or alter a battle snapshot. Rejection and replay paths return or throw before this normalization and keep the original state intact. Existing battle, slot, owner, protection, quote and revision checks remain in force.

The command still uses the original costs, item debits, upgrade formulas and RNG. Receipt signatures and state shapes are unchanged. Master preview/execute callers that already normalize remain compatible because the clamp is idempotent.

## Validation

The final focused suite has 12 cases. All valid fixtures pass the actual reader before the action and use real catalog patterns and command APIs. On unchanged base runtime, **5 PASS / 7 FAIL**: the four direct full-HP/MP removal/replacement cases, two actual owner UI paths and the post-transaction import all expose the failure. No invalid input is used to manufacture a result.

After the patch, the affected command passes **79/79**:

```sh
node --test --test-reporter=tap tests/site-owner-equipment-vitals.test.js tests/master-owner-economy.test.js tests/master-quick-transactions.test.js tests/sites-master-integration.test.js tests/site-dao-build-slots.test.js tests/site-gear-preset-protection.test.js
```

Coverage includes:

- Full HP and MP after both unequip and replacement with a weaker item.
- Exact preservation of all unrelated character fields, inventory, gear records, currencies, RNG and progression.
- Damaged/partially depleted vitals stay unchanged; increased capacity does not heal.
- A paid capacity upgrade retains its original quote and exact resource cost.
- Replay, stale revision, transaction collision, battle and failed item preflight preserve the full source.
- Actual owner UI unequip and equip-form dispatch commit a reader-valid result and retain the exact pre-change backup.
- Raw/envelope preview remains pure after the resulting transaction.

UI cases use a strict transaction double that validates input and output through `readSave`; they are not a claim of real IndexedDB/browser execution. Syntax checks, standalone owner-module import and `git diff --check` pass. The combined full suite, real browser, CI and release remain integration gates.

| Evidence | SHA-256 |
| --- | --- |
| `owner-equipment-vitals-baseline.tap` | `01f83ca48527a03f0c2ec025cf6115f69ea17e6dc01ac4a310b38f5b61d6743f` |
| `owner-equipment-vitals-affected.tap` | `38df479b9bd32cbdb18d8bf68b4cc95ae460330f0e2852b1ba79d856999ee619` |
| `tests/site-owner-equipment-vitals.test.js` | `a530f60746eee3817a6849fe7f6dd26151490a3808d4440f9bdb401c2c850e05` |
| `dist/game/site-master/owner-equipment.js` | `e7b68be2cbf9d1403a4f6302473ce79dcb722cb8a34068a455410a261dfd745d` |

## Compatibility and scope

Save V8, DB3, OPT6 and every catalog ID remain unchanged. There is no migration, new setting, new reward, new formula, release metadata edit or deployment action. A code rollback needs no data migration but restores the original inability to remove capacity items while HP/MP are too high. It should not remove the independent Dao 38-slot reader fix.

Only this owner-equipment state invariant is verified here. The whole R4-20-02/03 features and the 400-record backlog are not certified complete. Main, Beta, STABLE and the live Site are untouched by this component.
