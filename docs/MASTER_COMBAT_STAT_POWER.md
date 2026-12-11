# Master V3.2 — stats, LC, battle, skills and Dao

## Scope and source contracts

This lane extends Site 0.4.25 (`689dda1468e74ea103f060f2429226551e022aa0`) using the Master V3.2 specifications. It does not merge the old Master branch over the Site and does not modify or publish Beta. The old 241-enemy rosters, 11 basic combat skills, 60 arts, eight extraordinary meridian IDs, Save 8 and database version 3 remain valid.

The complete 300-ID mapping is in `MASTER_STAT_CONSUMERS.json` and `MASTER_STAT_CONSUMERS.md`. The authored common-skill catalog is reproducible with `node scripts/master/build-skill-catalog.mjs`.

## R02: stat ledger and consumers

`site-master/stat-runtime.js` resolves explicit source rows. Rows identify the source, owner, stat, operation, scope and optional absolute expiry. Identical source/owner/stat/operation rows are counted once; conflicting duplicates are rejected. Flat bonuses are combined before summed basis-point multipliers and final multipliers. All sums must remain finite and within safe numeric bounds. The current Site actor-stat ceiling remains 10,000,000, preserving the save contract instead of enabling the source document's proposed 10^15 ceiling.

A dependency graph applies physique/body blood to HP, constitution/body flesh to defense, perception to accuracy and agility to speed. The graph is cycle-checked. Other stats are consumed at their actual decision: typed damage/defense, elemental opposition, statuses, resource pools, owner skill activation, production, cultivation, item rewards and mission rewards. Same-target contributions are summed before the effective cap. New mitigation remains bounded to 75%, CDR to 40%, cost savings to 30%, shields to 50% max HP and poison to three stacks.

The ledger is optional. Version 1 keeps its previous permanent, legacy-stat adapter. Version 2 admits the full registry and timed rows. `setMasterClock`, `withMasterClock` and `clearMasterClock` provide the scheduler's temporary evaluation clock without changing `c.lastAt`. `nextMasterModifierBoundary(c,t)` returns a **duration in milliseconds**, not an absolute timestamp. Expired rows do not contribute. Combat-only rows do not increase cultivation or production.

Stat sources are actual gear extra-stats, selected passive/talent skills, new trait progression and explicit source rows. Classic gear values are not repeated in the ledger. Owner-specific values are computed once through the shared owner adapter; profession tools do not become character combat stats.

The focused stat test directly perturbs **171 combat/effect IDs** in conditions where each effect can matter. This includes fifteen element pairs and eight status pairs. Separate coverage exercises all 300 ledger IDs, old numeric adapters, source uniqueness, derived cycles, timed expiry, owner progression, production and mission routes. It does not claim every build receives a useful benefit from every stat.

## R03: measured whole-team LC

`powerReport(c)` and `combatPower(c)` are the public measured APIs. `powerDelta(before,after)` evaluates the two complete states; `statPowerDelta` is a source probe. No component LC is added on top of whole-team LC.

The runtime simulates four deterministic 60-second DPS fixtures—single enemy, group, boss and resistant target—plus a survival fixture, using a fixed seed and the same combat code. EHP is observed raw incoming damage until defeat or the observation limit. Calibration is fixed per major realm and balance version from a fixed legacy reference character. A censored survival measurement is marked as a lower bound. Each scenario is bounded to 2,400 simulation steps and the normal action/time limits. Simulation stops before inventory rewards, quest updates and settlement side effects.

Temporary and permanent LC can be requested separately. Progression-only ledger rows are removed from the combat probe. The cache holds at most 32 complete reports and uses a stable combat-state fingerprint. Active source expiry changes the fingerprint; inactive economics, raw XP below a mastery threshold and unselected gear do not. Returned cached reports are cloned, so a caller cannot mutate the cache.

**Owner-equipment regression fixed before release:** both `prepare()` and the fingerprint retain gear instance data for the character and the active pet, puppet, spirit, artifact and formation. They include plus/refine/gems/advanced upgrade fields. Profession and inactive-owner gear do not participate. The independent owner review reproduced the old zero-delta issue and measured 42,211 → 43,264 after the fix; changing the same active claw from +40 to +41 changed the fingerprint and LC again. The focused regression also verifies a positive QUICK upgrade preview and unchanged LC after adding an unused item.

## R04: 1–20 encounters and active battle state

New battles use `masterRules=2`. Old snapshots with version 1 or no marker retain the old decision/reward behavior. The 1–20 cap is checked against the hero's entitlement when a battle starts and saved as a formation snapshot. Legacy entitlement remains grandfathered. New unlocks require the previous-size victory, chapter, realm and a measured LC recommendation; an earned unlock is never revoked after equipment changes. The recommendation is `ceil(legacy reference LC at realm × (1 + .025 × (size - 1)))`.

Hostile actors and dormant reinforcements occupy slots. Summons cannot push the live hostile side past 20 and do not receive an independent reward. Multiple hunting waves remain successive encounters with their existing once-only receipts; the release does not add a separate wave-authoring UI. The original group-loot scaling is retained. New enemies do not enter the old area's random roster: the 59 additions are exposed through the new routes, yielding 300 total enemy IDs while preserving the old 241 entries and their distribution.

AoE snapshots eligible live targets at cast time and distributes a `D × N^.65` budget. Each target then applies its own hit, crit and mitigation rolls. Effect roots admit at most 32 effects with depth at most four; counters, owner/root receipts, revive state and eight-second link cooldowns prevent unbounded feedback. Dead/dormant targets cannot receive an action. Skills, resource pools, owner gear and timed buffs persist through a running-save roundtrip.

The mobile enemy grid has five columns. Each native button opens a pure details dialog with the enemy's role, HP, MP, attack, defense, speed and skills. Focus is a separate explicit action. Native button semantics support tap, Enter and Space. AUTO priority remains available through a labeled form. The root lane owns the final browser/frame measurements.

## R08: common skill library and eight mechanisms

The catalog has exactly **600 skill IDs**:

| Owner family | Count |
| --- | ---: |
| Character, including 71 preserved basic/arts IDs | 120 |
| Pet | 100 |
| Spirit | 80 |
| Puppet | 40 |
| Artifact | 60 |
| Formation | 40 |
| Summon/clone | 30 |
| Enemy/boss/NPC | 100 |
| Link | 30 |

Quality, learned level, refinement, variant, inscription, awakening and evolution are state on a skill rather than extra IDs. New records have distinct owner/category/element/effect/source contracts; a test rejects duplicate contracts that differ only in name or ID. All referenced stat IDs and element IDs exist.

`dao.masterSkills.version=1` stores actual owner books, learned skill progress, bounded loadouts, a revision and at most 64 transaction receipts. Validation checks actual ownership, each catalog ID, owner compatibility, maximum level, refinement caps and loadout capacity. Nine quality tiers support level ceilings 10/20/30/40/50/60/70/80/100. Quotes expose realm, resource, peace and reservation conditions. The same quoted action is revalidated before spending. Material spending uses the existing quality-aware `take()` path. Fusion selects two real trained components deterministically, preserves both, and cannot replay a receipt.

| Mechanism | Executed behavior |
| --- | --- |
| Active | Paid cast, target snapshot, typed damage/healing/shield/cleanse, skill cooldown |
| Passive | Selected-slot source rows in the stat pipeline |
| Talent | Separate selected talent slots and durable stat effects, including once-per-battle revive |
| Trigger | Matching combat event, owner/source identity, root depth and cooldown guards |
| Sustain | Timed effect plus recurring upkeep; insufficient resources end upkeep |
| Ultimate | Accumulates a real charge pool and consumes 100 charge on cast |
| Link | Requires a living active partner; fusion source and shared cooldown of at least eight seconds |
| Domain | Timed owner aura and bounded periodic effects; expiry stays in battle state |

Summoning creates a separate bounded actor with its own stats, element, active skill, optional trigger/passive/talent, HP, resources and lifetime. Body, soul, blood, earth and artifact casts can declare a secondary stamina/mind/blood/earth/bond cost; the same cost appears in skill detail. Corresponding regeneration stats replenish the actual pool. Puppet/spirit energy costs are quoted from their real maximum resource and revalidated at successful activation. Managed owners skip the old implicit companion activation to avoid paying or casting twice.

The library UI filters by actual owner and mechanism and renders at most 18 records per page. It provides learn, train, level from XP, equip, remove, refinement, variant, awakening, evolution, inscription and fusion actions. Enemy/summon catalogs are runtime encounter sources rather than purchasable character skills.

## R14: body, root and meridian progression

Existing 18 physique IDs and 15 root/element IDs remain authoritative. The 20 channels consist of 12 primary meridians plus the original eight extraordinary meridians. Prerequisite/depth prices and the old eight-channel completion bonus are preserved.

New explicit body/root/primary-channel actions initialize `dao.masterTraits.version=1`. Body advancement records actual XP per physique. Blood-awakening expertise changes that XP; every 200 XP yields a bounded trait rank. New root and meridian stat sources use stable source IDs. Old characters without this namespace do not silently acquire a second copy of their legacy bonuses.

## Verification and boundaries

- `tests/master-stat-power.test.js`: 6 tests, including all 300 ledger records, 171 output perturbations, timed modifiers, LC purity/cache/delta, secondary owners in LC, and real Dao progression/reservations.
- `tests/master-skills-runtime.test.js`: 11 tests, including all 600 contracts, transactions, live active/passive/talent/trigger/sustain/domain/ultimate/link execution, summons, owners, 59 enemy routes, deterministic replay and pure detail/focus controls.
- `tests/sites-master-combat.test.js`: 8 tests, including all starting sizes 1–20, grandfathering, LC gate, save validation, AoE, once-only settlement and pill-category isolation.
- `tests/sites-beta-gameplay-golden.test.js`: 9 independent unchanged-system fixtures. Their expected digests remain unchanged.

These are focused lane tests. Final aggregate tests, migration/storage/browser checks, release hashes, deployment and Drive checkpointing are recorded by the root integration lane. The catalog and consumers are implemented; exhaustive balance certification over all 600 skill combinations and every possible gear build is not implied by passing a bounded fixture suite.
