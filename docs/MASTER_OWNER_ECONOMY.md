# Master V3.2 — owner equipment, companions and production

## Runtime content

This implementation extends the existing Site catalogs in place. The original 112 gear IDs and 265 goods IDs are retained. There are 880 new gear records, so the complete inventory catalog has **1,257 IDs**. Each new record has a name, owner, slot, realm gate, numeric effect, requirements, recipe ID, equipment-shop source, asset ID and balance version. Quality is stored on the item instance; quality labels are not counted as additional item IDs.

| Content | Runtime count |
| --- | ---: |
| Character slots | 38 |
| New character patterns | 380: 38 slots × 10 realms |
| Pet / puppet / spirit slots | 6 each |
| Artifact / formation slots | 4 each |
| New non-character patterns | 260: 26 slots × 10 realms |
| Professions / tool slots | 8 / 24 |
| New profession patterns | 240: 24 tools × 10 realms |
| Gear upgrade operations | 16 |
| Reachable production recipes | 1,157 |
| Sects | 10 |

The first 80 pet/puppet patterns retain the IDs and owner-base basis-point values in `gear_v32.csv`. The formerly proposed records now have real production bills and an equipment-shop route. The additional 800 patterns are authored combinations of distinct slots, profession effects and realm gates. All 880 new recipes consume at least two existing materials, charge a positive fee and require 45–225 seconds before skill/tool adjustments. Profession gates still apply.

Reference files:

- `MASTER_SPEC.md`, SHA-256 `17bad3f5ba19dd5c5d06ed8eb7dd93edce4b7d40446d35d08e58d8656cb98f3c`.
- `gear_v32.csv`, SHA-256 `1812364183991ce23975c80fab4fe23385ea7f927307bcda2e0093ec33440b86`.
- Existing Site checkpoint before this change: Git `689dda1468e74ea103f060f2429226551e022aa0`, Site 0.4.25.

## Ownership and transactions

`journey.gear` remains the instance inventory. Character equipment remains in `journey.equipped`. Other loadouts are in optional `ownerEquipment.version=1`, keyed by `pet/<id>`, `puppet/<id>`, `spirit/<id>`, `artifact/<id>`, `formation/<id>` or `profession/<job>`. A UID may occur in only one active loadout. Validation checks the actual owner, slot, realm, profession and item ID. A piece in a companion or profession loadout is protected against sale, salvage and use as a fusion or inheritance donor.

`ownerGearCommand` validates a transaction ID, expected revision and current quote, applies the command to a clone, validates the result and commits once. Its bounded receipts reject collisions and replay prior results without spending again. Gear with an optional `ownerUpgrades.version=1` retains its original properties and unknown extension fields.

The 16 upgrade operations are enhance, refine, temper, socket, gem upgrade, fuse, inherit, repair, inscribe, quench, awaken, attune, soulbind, polish, engrave and resonate. The eight added operations have explicit caps and a cost curve based on `(level + 1)^1.5`. New gear also uses that curve for enhance/refine. Legacy gear keeps its established upgrade progression. Inheritance clears the transferred source progress; fusion consumes the two reviewed donors. Same-group set bonuses use only the highest achieved tier.

The existing 30-slot resonance and perfection certificate remain tied to `LEGACY_EQUIP_SLOTS`. The new 38-slot completion title is a separate cosmetic achievement. A newly added slot never revokes an old certificate.

## Companion lifecycle

Master companion development is optional `companions.master.version=1`. Existing unlock commands and old saves do not automatically receive this namespace. It is created by an explicit Master development action or equipping a new owner item. This preserves the immutable legacy battle/cultivation fixtures.

- Pets have their own trait, bloodline, purity, stars, evolution and bond. Trait definitions use the same physique catalog as the character. A newly equipped item replaces that slot's legacy numeric upgrade contribution, preventing double counting. Evolution/training expertise reduces the real progression cost and does not directly add combat growth.
- Puppets have energy and physical durability. Successful active casts consume both; zero energy or durability stops active casts. Repair consumes actual materials. Skill-provided flat plus percentage energy costs are quoted and revalidated at commit.
- Spirits have level, stars, soul, soul regeneration carry and link state. Soul is paid when the cast succeeds. One root cannot trigger a spirit twice, and the shared combo cooldown is at least eight seconds.
- Artifacts and formations pay for finite fuel. Active fuel decreases with runtime; `nextOwnerBoundary` splits the engine at exact expiry. Expired support stops its aura and active effects. Support auras sharing a stat use the highest value after Master activation. Formation setup expertise affects its setup/cast interval; energy and duration expertise affect paid fuel.
- Repeating the same owner/root quote cannot spend again. Fractional pet Qi, puppet energy and spirit soul in the new namespace use bounded carry so split ticks and a single batch agree.

`ownerSupportProfile` and `ownerEquipmentValues` are owner-specific. Profession tools expose only their profession stat ledger, and do not add their affixes to character combat stats. Active companion contribution is handled through the existing companion pipeline and the shared skill runtime.

## Production and stat consumers

Profession success, quality, speed and material recovery are captured when a real batch is queued. Inputs and fees are held by the existing escrow path; a completed or failed job can be claimed once. Speed cannot reduce a recipe to zero time. Farming/gathering output is bounded, deterministic and paid in real elapsed labor. The default state with no Master modifiers retains the legacy recipe outcome stream.

The owner/economy lane consumes pill power 83 (fixed Qi only, at most +30%), detox 84 (minute-based fractional carry), owner groups 85–132 through growth/skill/runtime resources, profession groups 133–146, profession XP 148, rare gathering/appraisal 150, exploration 151, sect mission/reward bonuses 147/152, salvage/recycle 153/154, upgrade cost 155 and trade 156. Bond advancement 251 affects the actual artifact awakening cost. Combat-specific bond, shield, status and proc consumers are in the shared combat lane. The five-fixed-pills-per-level contract and all 30 pill IDs remain unchanged.

Save version remains 8 and IndexedDB remains 3. Root integration uses optimization policy 6 and rejects future optional namespace versions before any backup fallback.

## Matched economic benchmark

Reproduce with:

```sh
node scripts/master/economy-simulation.mjs
```

The complete measurements are in `MASTER_ECONOMY_SIMULATION.json`. Both runs start at stage 40 / realm level 60, with the same seed, learned recipes, profession XP 6,000, legacy tool level 9, wallet and inventory. Both allocate 15 minutes of labor per profession per day. The new run buys all 24 realm-10 tools through the actual equipment shop, paying **6,696 linh thạch**. It then uses the same enqueue, escrow, deterministic outcome and once-only claim policy. Mana potions are consumed from paid stocks and their cooldown consumes labor time. The baseline retains its unspent tool budget.

| Day | Successful outputs, baseline | Successful outputs, new tools | Output book-value increase |
| --- | ---: | ---: | ---: |
| 1 | 502 | 520 | 6.07% |
| 7 | 3,561 | 3,667 | 5.32% |
| 30 | 15,250 | 15,694 | 5.26% |
| 90 | 45,689 | 46,972 | 5.21% |

All four matched production measurements are below the 35% budget. This is an operational production benchmark at a fixed late-game state, **not a measurement of whole-game realm progression**. It does not prove a bound for all possible character builds. Its output-value metric uses catalog book value and quality; it is not a promise of immediately realizable merchant profit.

The executable spread audit checks **8,172** guild/item/quality quotes with maximum trade expertise: selling back the purchased item remains strictly below its purchase cost. All **1,157** recipes have positive processing time. These checks address zero-time loops; profitable activity requiring labor and materials remains part of the intended economy.

## Verification at lane handoff

- 31 focused tests in `tests/master-owner-economy.test.js` cover catalog meaning, all 16 upgrade operations, atomic rejection, replay, ownership, realm/profession gates, transfer loss, aura expiry, energy/soul costs, quote tampering, carry parity, source recipes, tool effects, material/quality snapshots, market spread, pill power, detox and pure UI rendering.
- Existing immutable Site7/Beta golden, production, economy and R3 package-B coverage: 37/37 pass.
- Focused owner + adventure + systems coverage before the last two added tests: 53/53 pass.
- Owner plus v0.4.9 companion/UI integration before those two added tests: 35/35 pass.

Full repository tests, browser checks, indexed storage checks, release metadata and publication are owned by the root integration lane. This lane does not publish, push or modify Beta.
