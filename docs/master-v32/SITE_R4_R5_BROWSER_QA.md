# Site R4 r5 — browser validation

## Result and source

**PASS: 109/109 top-level browser checks.** The suite retained all 106 R4 checks and added actual database and UI coverage for Dao loadout changes during battle, owner-equipment vital normalization, and the exact final-region boss portrait. The 17 nested migration scenarios and 11 nested checks for each dedicated NPC portrait also passed.

Execution: **10:13:29–10:15:52 on 11 December 2026, UTC+7**, corresponding to `2026-12-11T03:13:29.494Z`–`2026-12-11T03:15:52.884Z`. Cloud Chromium 156 was controlled through supported CUA with the Sites preview host. A fresh synthetic account and an independent top-level writer peer were used; no existing player namespace was read or reset.

| Identity | Verified value |
|---|---|
| Runtime SOURCE_SHA | `64e07674dd7aff8cbbb288b01a41e53bb585a85d` |
| Observed QA HEAD at start and end | `d0176c822187f9b8792f5393ec5346caf7ef4798` |
| Release | `0.4.27-site-r4-r5` |
| Direct runtime digest, 614 files | `f7a5ac19bc97657b4813092e222c3584fb6bdaa08db9d0f4bf3b00ed838d7cfc` |
| Manifest runtime digest | `17c41a839a0856d7101a7509c54dc4e734bb922ca8c81212a0df9ee53c94d039` |
| HTTP byte comparison | All 613 declared files matched exact size and SHA256. |
| Executed QA harness | `bd1d368c12f57a08743f67b1c1da13ecb0345f7e419b628fbe682c2b34e7df37` |
| Storage helper | `381cd9607ce3e3398d1a0da3aa4391f1bde529746b2751b8ffa4e2eea9c6d986` |

The complete `dist/` diff from runtime commit 64e0767 to QA commit d0176c8 is empty. The final report records the actual observed QA HEAD; exact byte equality binds that run to the runtime source. Runtime and both harness hashes stayed unchanged throughout the run. The direct digest includes `release.json`, while the manifest declares the other 613 files.

## Dao configuration during battle

All five protected operations—`slot`, `unslot`, `art`, `first` and `rule`—were tested with real IndexedDB. For each operation, its actual UI confirmation was opened outside battle. Starting a battle then invalidated that pending confirmation. Both the stale UI confirmation and a direct canonical operation through `settleSlot` rejected the change. The entire current/backup/revision envelope remained identical, no receipt was added, and the in-flight skill snapshot stayed intact.

The actual rendered rule selector was also changed during battle; its queued callback refused the transaction without writing. After canonical retreat, each of the five operations applied through a fresh UI confirmation. Each created one receipt, preserved the preceding primary as backup, kept costs/inventory/RNG unchanged and remained readable. Repeating the already-consumed confirmation performed no write.

A separate active-battle control verified that cultivation focus, the automatic-art toggle and book favorite remain usable. These permitted operations preserved the battle snapshot. The browser cases therefore test the specific five-operation guard without broadening it to unrelated Dao controls.

These are actual UI handlers and transaction paths, including a rendered select and confirmation controls. They are not represented as complete main-app click journeys for every command.

## Owner equipment at full HP and MP

The actual unequip command and the rendered equip form with native FormData completed four previously affected transactions. Each used real `settleSlot` and IndexedDB, retained the exact previous primary as backup and passed the real save reader after commit.

| Slot and operation | Full value before | Value after | New maximum |
|---|---:|---:|---:|
| Armor removed | HP 9,323 | HP 9,305 | HP 9,305 |
| Armor replaced with lower rarity | HP 9,323 | HP 9,316 | HP 9,316 |
| Spirit bead removed | MP 3,269 | MP 3,257 | MP 3,257 |
| Spirit bead replaced with lower rarity | MP 3,269 | MP 3,264 | MP 3,264 |

The resulting HP and MP equalled the lesser of their previous values and the new actual capacities. Gear records, stones, inventory and RNG stayed unchanged by these configuration actions. Each successful action incremented the owner revision once and added one owner receipt.

Replaying either captured equip form did not add a receipt or change current state. A newly dispatched command with the stale owner revision refused to write. After explicitly provisioning injured values of HP 100 and MP 100 in the synthetic fixture, equipping the higher-capacity item left both at 100; higher capacity did not heal or refill resources.

The outer database envelope may advance its revision when a replay goes through a transaction, so the replay assertion concerns unchanged current state and owner receipts. Stale-revision rejection is the case that requires the complete raw envelope to remain identical.

## Exact boss portrait and cache

`ascensionkeeper` rendered as **Thiên Kiếp Hóa Thân** in both the selected enemy view and an active battle created by the canonical combat API. The actual idle fight action and active battle identity remained available. The new WebP naturally decoded to 256×256. At 320 and 375 CSS-pixel viewports, the fighter frame was 64×64 and its image filled the 62×62 content box inside the retained 1 px border. Neither combat view overflowed horizontally.

For both states, successful load made the image visible and hid its swords glyph. An intentional missing-image URL hid the image and restored that same glyph while preserving the boss title. The failure did not select another portrait. Cached redraw restored visibility. Rendering and image lifecycle handling left the character and raw saved envelope unchanged. The existing `woodking` portrait also loaded through its original dedicated-art descriptor.

The exact boss WebP was declared lazy, absent from the eager shell list and absent from the fresh QA-prefix cache before its first request. Its natural render request then placed it in cache. The general cache test also verified 188 eager paths and 424 lazy paths, comprising 377 SVGs and 47 WebPs. Identity access remained uncached, and an untouched item SVG was cached after demand.

This is one new exact enemy portrait. It does not establish new dedicated artwork for all 300 enemies.

## Preserved first run and corrected measurement

`SITE_R4_R5_BROWSER_BASELINE_01.json` preserves **108 PASS / 1 FAIL** on runtime HEAD 64e0767 with harness 48a46580. The boss case stopped in its selected phase at an assertion expecting the image content itself to measure 64 px.

The live DOM diagnostic showed the correct existing layout: outer frame 64×64, `box-sizing:border-box`, 1 px border, client box 62×62 and visible image 62×62 with natural 256×256 dimensions. The QA assertion had compared two different boxes. Its correction requires the outer frame to remain 64×64 and the image to fill the inner client box, recording both dimensions at each tested width.

Natural decode, visibility, both combat states, both responsive widths, error fallback, cached redraw and first-demand caching remained required. The full 109-check rerun passed on QA-only commit d0176c8 with unchanged runtime bytes. The diagnostic does not retroactively claim that later boss phases passed in the failed baseline.

## Retained regression scope and limits

The previous 106 checks remained active: Save V8 / DB3 / OPT6 reads and transactions, rollback, raw archives, unsupported-format refusal, actual UI creation/import/reload, two-tab writer fencing, offline idempotence, story endpoint compatibility, graded resources and rare automation inputs, companion carry/deployment, reserved gear, 38-slot Dao builds, Master cultivation observations, UTC+7 mission boundaries, and full summon-slot fallback. A provisioned twenty-opponent battle and all 16 routes at 320/375/768/1366 CSS pixels passed. All 377 SVGs decoded, overlays and missing-image fallback worked, and both dedicated NPC portraits remained visible after cached redraw.

The prefix-specific simulated outage served cached modules, required online identity verification for a new navigation and retained the synthetic save. It does not verify physical airplane mode or a service-worker upgrade between published releases. Responsive widths are iframe CSS viewports, not physical devices. Safari, Firefox, natural full progression and long-term economy balance remain outside this scoped result. Quota failure is injected while the rollback transaction is real.

The caught-runner-error array was empty. The browser returned 106 warning/error entries in total; 20 fell inside this run's interval and all 20 were extension metadata errors. No non-extension warning/error was returned for that interval. This is a statement about returned console evidence, not a global page-error listener.

**This result is candidate QA, not an official Site publication or completion of the full project.** R6 source changes remain a separate candidate. Prior R1–R4 reports and the failed R5 baseline are preserved.

## Evidence

- `SITE_R4_R5_BROWSER_QA.json`: complete 109-check result and nested evidence.
- `SITE_R4_R5_BROWSER_QA_OBSERVATION.json`: provenance, immutable byte binding, console limits and artifact hashes.
- `SITE_R4_R5_BROWSER_BASELINE_01.json`: unchanged 108/1 first run.
- `SITE_R4_R5_BOSS_BOX_DIAGNOSTIC.json`: measured DOM boxes and exact QA correction.
