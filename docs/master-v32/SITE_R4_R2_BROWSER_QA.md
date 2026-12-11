# Site R4 r2 — actual browser validation

## Result

**PASS: 91/91 top-level checks, all 17 nested IndexedDB migration scenarios, and all 11 nested portrait checks.** The runner recorded no page errors. The complete report is `SITE_R4_R2_BROWSER_QA.json`.

Execution ran from `2026-12-11T02:11:14.133Z` to `2026-12-11T02:12:34.065Z` — 09:11:14–09:12:34 on 11 December 2026, UTC+7. It used cloud Chromium 156, the supported Sites preview host, a fresh synthetic account namespace, and a separate top-level tab for the writer-conflict test. Existing player namespaces were not read or reset.

## Immutable source and bytes

| Identity | Verified value |
|---|---|
| SOURCE_SHA at start and end | `0b93f072497bf7f91ca540ea63d983729a0085eb` |
| Release | `0.4.27-site-r4-r2` |
| Direct runtime digest, 611 files | `5a95925b767a11503717dabe1add9d18cdde25d00ff81f7441f0801887e41c18` |
| Manifest runtime digest | `b22f9665bc84926639fbb5342767ff511082be0c2af9074024b1cc47a494c19e` |
| Browser HTTP verification | All 610 declared files matched exact byte counts and SHA256 hashes. |
| QA harness hash | `72ae1ea00550c14d0b649ec62e56402f855af489290d9317846caf471a8ec49a` |
| Storage helper hash | `381cd9607ce3e3398d1a0da3aa4391f1bde529746b2751b8ffa4e2eea9c6d986` |

The direct digest includes `release.json`; its manifest declares the other 610 files. Both source snapshots matched. The QA harness itself is committed in this source. No runtime edits occurred during the run.

## New r2 checks

**Puppet recharge through actual IndexedDB.** The same provisioned existing puppet began with 100 energy. One 1,000 ms advancement and ten successive 100 ms advancements each ended at 102 energy. Offline endpoints of 1, 17, 143, 333, 499, 777, 1,000 ms also ended at 102, with the same complete companion state as uninterrupted advancement. Each slice committed a real IndexedDB transaction and was read through the save selector afterward. Ordinary recharge did not initialize an operations ledger; inventory and stones were preserved. Repeating the final elapsed time gave no further energy.

**Fractional energy persistence.** After 125 ms, the stored puppet retained 100 energy and `energyCarry=250000`. The save selector reloaded that fraction without changing the envelope. Advancement to 500 ms produced 101 energy and zero carry. Unknown fields survived. Replaying the same operation receipt did not execute its callback, change the revision, or change the envelope. SaveVersion 8, DB3 and optimizationVersion 6 remained intact.

**Dedicated altar NPC portrait.** `master.npc.altar.witness` rendered its actual campaign card and talk action with `./assets/npc/te-chung-dao-v1.webp`. The image naturally decoded to 256×256 in its 80 px card; the dedicated marker stayed separate from item markers. Successful loading hid the glyph. An intentional missing-source error hid the failed image and restored the glyph; it did not silently select a different portrait. Cached redraw restored visibility. The existing shared keeper WebP still loaded. All rendering and image lifecycle operations left both the character object and its IndexedDB envelope unchanged. The portrait check contains 11 separately recorded assertions.

**Cache partition.** The browser observed 187 eager shell paths and 422 lazy paths: 377 SVGs and 45 WebPs. The access identity endpoint was not cached. An untouched SVG entered the cache after the first demand. The cache key was `tu-tien-shell-0.4.27-site-r4-r2`.

## Regressions retained

All 88 checks from the earlier Site run remain active. They include atomic Save V8/DB3 writes and rollback, unsupported-format refusal, exact raw archives, JSON UI preview/import, active-character reload, two-document writer takeover, idempotent offline settlement, story version 1→2 archive/replay, old .04 entitlement and canonical new .20 ending, twenty-enemy combat and once-only reward, all 16 routes at 320/375/768/1366 CSS pixels, all 377 SVG decode/overlay/fallback, old NPC WebP visibility, mobile bag modal and cached image reopening, and prefix-specific simulated network failure with preserved save.

The previous c51 report and its 84 PASS / 4 FAIL harness baseline remain unchanged. This successful r2 run did not require additional harness or runtime corrections.

## Scope and limits

The responsive checks are CSS viewports in same-origin iframes, not physical Android/iOS devices. Safari and Firefox were not tested. Puppet unlocks, story prerequisites and twenty-opponent battles were provisioned fixtures; these checks validate integration and persistence, not natural progression or long-term balance. Quota failure was deliberately injected, while the transaction and rollback were real. The outage simulation closed connections only for the test prefix; physical airplane mode and service-worker upgrades across released versions remain unverified.

Within the recorded run interval, the returned console snapshot contained 18 extension metadata errors and no non-extension warning/error entries. The runner’s page-error collection was empty. This claim is limited to returned browser evidence.

This report proves local candidate behavior and exact bytes. It does not claim that the official Site was published or that protected Vercel Preview gameplay was verified. One dedicated NPC portrait does not imply that all 200 NPCs have dedicated art. Full-project completion still depends on the approved backlog and release gates.

## Evidence

- `SITE_R4_R2_BROWSER_QA.json`: complete 91-check report, including 17 migration and 11 portrait subchecks.
- `SITE_R4_R2_BROWSER_QA_OBSERVATION.json`: execution provenance, source binding, delta evidence, artifact hashes and limitations.
- `SITE_R4_BROWSER_QA.json`: unchanged c51 historical report with SHA256 `7fe46051a02ac064274736242f461d07fc81da9858cea62c63752fdc35bc8401`.
