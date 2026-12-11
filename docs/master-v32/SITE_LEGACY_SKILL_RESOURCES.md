# Site legacy skill resources

## Concrete defect

The Site already computes mana_cost and cooldown_reduction in trainedMasterSkill for managed loadouts. Legacy basic and Dao fallback casts still compared and debited the undiscounted fields. A character with the 30% mana reduction and three mana could not cast the four-mana slash, while a managed slash could.

## Change

Only the two legacy fallback routes now use bounded quotes for eligibility and payment. They read the actor’s existing masterStats plus live owner auras. Mana reduction caps at 30%, cooldown reduction at 40%; the existing Site positive cooldown floor is 500 ms. Zero-cost and zero-cooldown skills remain zero. With no reduction, the original values remain exact. MasterRules 2 is required, so running legacy and Master1 battles keep their prior rules.

Managed loadouts remain on trainedMasterSkill. No Site stat pipeline, catalog, acquisition source, damage coefficient, RNG, Save V8 or DB3 change is included. Existing cooldown timestamps survive bonus expiry.

## Evidence

Seven focused cases cover actual basic and Dao casts, managed nonduplication, old rulesets, live/expired owner auras, bounded prices, save roundtrips and frame-partition replay. The exact base 1e4d644 test run reproduces four failing resource cases with three existing behaviors passing. After the fix, all seven pass; the combined combat/stat/600-skill regression selection passes 32/32 with no skips.

See SITE_LEGACY_SKILL_RESOURCES.json for exact file hashes, command and log hash. This is a working-tree batch report; final commit binding and full integration evidence are recorded separately. No production target has been updated.
