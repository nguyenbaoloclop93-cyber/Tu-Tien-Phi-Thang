# Site R4 r3 — browser validation

## Result and source

**PASS: 98/98 top-level browser checks.** The suite also completed all 17 nested IndexedDB migration scenarios and 11 nested checks for each of the Tề Chứng Đạo and Kỷ Vọng portraits. The runner recorded no page errors.

Execution: **09:28:38–09:30:32 on 11 December 2026, UTC+7**, corresponding to `2026-12-11T02:28:38.470Z`–`2026-12-11T02:30:32.519Z`. The environment was cloud Chromium 156 through supported CUA and the Sites preview host. Only fresh synthetic account scopes were used; an independent top-level tab exercised writer fencing. No existing player namespace was read or reset.

| Identity | Verified value |
|---|---|
| SOURCE_SHA at start and end | `050db89d6a1aa706c4e8124d13b5f7376e2ef5b0` |
| Release | `0.4.27-site-r4-r3` |
| Direct runtime digest, 612 files | `542c5a0ddc088731f22ee435ee1ef7990c7ce7c3eec0d52cac80548f248955b9` |
| Manifest runtime digest | `7e221ad4a15d6a709583f30d4af676f598d2f9743635921fd83d7aaeed56f289` |
| Browser HTTP comparison | All 611 declared files matched exact size and SHA256. |
| Executed QA harness | `d509f4adbb49e1e53937a837b54cd1bcbe1bb1cf1c4392babcd9cb23cb2d3b88` |
| Storage helper | `381cd9607ce3e3398d1a0da3aa4391f1bde529746b2751b8ffa4e2eea9c6d986` |

The direct digest includes `release.json`; its manifest declares the other 611 files. Runtime bytes were identical before and after the run. The executed harness differs from the source commit only in the short synthetic food-fixture name described below.

## Verified r3 changes

### Graded food and rare automatic inputs

Manual feeding committed valid inventory and quality ledgers through real IndexedDB. The mixed ordinary case consumed two grade-3 herbs, credited 50 companion Qi, charged two stones and retained its grade-5 herb. Explicit manual feeding also consumed a grade-4 lot successfully. Reading the committed save and replaying the operation receipt preserved the result without a second debit or reward.

AUTO-19 refused grade-4-only and grade-5-only food while preserving stones, RNG, inventory, quality buckets, marks and companion progress. It accepted sufficient ordinary food in a mixed stack and retained both rare grades. A denied scheduler attempt may store its reason and next-run time; successful-action counters and spending stayed at zero. Replaying the outer operation receipt performed no additional write.

AUTO-02 with the default lower minimum could not silently spend a rare gate pill. An explicit minimum grade of 4 allowed exactly the selected grade-4 or grade-5 gate pill. Direct manual breakthrough retained its existing behavior. The browser exercised canonical breakthrough and real persistence with the prerequisite trial and pity guarantee provisioned. Its four cases all passed, including receipt replay.

### Pet Qi and deployment integrity

At stages 1 and 37, online and offline advancement in one 1,000 ms interval matched ten 100 ms transactions. Pet Qi ended at 5 or 59 respectively, with `qiCarry=500000`. The complete companion state matched across partitions; player cultivation Qi and carry also matched. Every slice was committed and read from IndexedDB. Repeating the final timestamp changed no current-save state.

A stage-1 pet retained `qi=0, qiCarry=550000` after 100 ms. Import preview left the raw envelope unchanged. Import created a separate slot and archived its exact source. The copied slot advanced to 200 ms with `qi=1, qiCarry=100000`; unknown fields survived and the original slot stayed unchanged. Replaying the receipt performed no write.

The legacy UI command handlers for pet, puppet, formation and artifact deployment each rejected both switching and recall during battle: **eight rejected transactions**. Each returned the action-level guard message, not a later reader validation error. Current state, backup and revision remained identical. After retreat, the same four handlers each performed switching and recall successfully: **eight successful controls**, with no resource refill. These checks call the canonical UI handler and `settleSlot`; they verify the corresponding rendered controls and use real IndexedDB, without claiming a complete main-app click journey.

### Kỷ Vọng portrait and cache

`master.npc.village.storyteller` rendered the real village campaign card and talk action using `./assets/npc/ky-vong-v1.webp`. The image naturally decoded to 256×256 in its 80 px card. Successful load hid the glyph, an intentional image failure restored it, and cached redraw restored the portrait. The existing historian-role WebP continued to load. The character and stored envelope were unchanged through rendering and image lifecycle checks.

Tề Chứng Đạo’s existing dedicated portrait checks also passed. The cache contained 187 eager paths and 423 lazy paths: 377 SVGs and 46 WebPs. The identity endpoint stayed outside cache. A previously untouched SVG was cached after demand.

## Preserved baseline and fixture correction

The first r3 run is preserved in `SITE_R4_R3_BROWSER_BASELINE_01.json`: **97 PASS / 1 FAIL**. The failure came before food mutation: fixture names had 29 and 35 characters, exceeding the existing reader limit of 26. The original source harness hash was `c7ce8dbce7d7600dfc494ec01b8b693c3cc7f2aa200b2157c33c59a642006944`.

`SITE_R4_R3_FOOD_FIXTURE_DIAGNOSTIC.json` records a pure Node reproduction on the same source. Changing only the synthetic name to “QA food 3” or “QA food 4” made both the pre-feed and post-feed saves valid. The subsequent full browser run then committed and reloaded both scenarios successfully. No runtime contract or assertion was relaxed. Historical c51 and r2 reports remain unchanged.

## Regression scope and release limits

All prior browser checks remained active: Save V8 / DB3 transactions and rollback, unsupported-format refusal, raw archives, UI JSON preview/import, reload, two-tab writer fencing, offline idempotence, story migration and .04/.20 entitlement, twenty-enemy battles, 16 routes at 320/375/768/1366 CSS pixels, 377 SVG decodes, old NPC art, mobile modals, cached redraw and a prefix-specific simulated outage.

The responsive checks use iframe CSS viewports, not physical Android/iOS devices. Safari and Firefox were not tested. Progression prerequisites are provisioned fixtures; natural progression and long-term balance are not certified. Quota failure is injected while the transaction rollback is real. The outage does not verify physical airplane mode or service-worker upgrades between published releases.

The returned console entries within this run contained 18 extension metadata errors and no non-extension warnings or errors. The runner’s page-error collection was empty; this observation is limited to the returned evidence.

**This is a scoped candidate QA result, not a release or a declaration that all project defects are resolved.** Root separately reproduced a Master critical-cultivation record incompatibility outside these 98 cases and is repairing it in an isolated worktree. That change needs a new integrated source and its own validation before publication. Two dedicated portraits likewise do not establish dedicated art for all 200 NPCs.

## Evidence files

- `SITE_R4_R3_BROWSER_QA.json`: complete 98-check result and nested evidence.
- `SITE_R4_R3_BROWSER_QA_OBSERVATION.json`: execution provenance, byte binding, hashes and limits.
- `SITE_R4_R3_BROWSER_BASELINE_01.json`: unchanged 97/1 first run.
- `SITE_R4_R3_FOOD_FIXTURE_DIAGNOSTIC.json`: isolated proof of the invalid synthetic-name cause.
