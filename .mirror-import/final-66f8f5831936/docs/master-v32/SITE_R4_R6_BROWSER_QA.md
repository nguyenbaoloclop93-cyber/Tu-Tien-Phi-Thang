# Site R4 R6 — browser QA evidence

## Result and source

**PASS 111/111** on the first R6 browser execution. The candidate is **not released** by this QA result. The run used fresh synthetic identities on the local Sites preview host; no existing player account or production save was read or reset.

| Evidence | Observed value |
|---|---|
| Runtime SOURCE_SHA and observed HEAD | `89947cbe604e1f0aab9352726c6d02a99842d4a2` |
| Release | `0.4.27-site-r4-r6` |
| Started / finished UTC | `2026-12-11T03:24:30.128Z` / `2026-12-11T03:25:08.349Z` |
| Browser | Chromium 156, Linux cloud browser |
| Top-level checks |111 PASS, 0 FAIL |
| Nested DB migration scenarios |17 PASS, 0 FAIL |
| Existing dedicated NPC portrait scenarios |11 altar + 11 storyteller PASS |
| Source and harness stability |Start and end hashes identical |
| Manifest-declared files fetched and hashed in browser |616 |
| Direct runtime digest files |617 |

The raw report is [SITE_R4_R6_BROWSER_QA.json](SITE_R4_R6_BROWSER_QA.json). The structured observation, visual evidence and limitations are in [SITE_R4_R6_BROWSER_QA_OBSERVATION.json](SITE_R4_R6_BROWSER_QA_OBSERVATION.json). The 111 count retains all 109 R5 checks and adds the two R6 cases described below; nested assertions are reported separately rather than added to that top-level count.

## Twenty village descriptions, existing claims and chapter proof

The browser rendered the four existing legacy objectives and their new descriptions, then the 16 campaign titles and descriptions. It verified all 20 descriptions appear exactly once in completed history. Rendering preserves the character and unknown fields.

For main05, the real campaign panel showed **“Lâm An và lối cũ”** and its existing target `master.npc.village.guide`. The browser used the actual visit control, NPC talk control and claim control. Claiming awarded the existing 10 stones. The title and paragraph fit inside the 320px and 375px viewports.

All 20 canonical claims committed through real IndexedDB. Their combined reward was exactly 330 stones. The legacy `.04` claim did not close the chapter; the existing `master.quest.00.main.20` claim persisted the chapter-end proof. Replaying that ending left the current character unchanged. This is a current-state claim, not a claim that every outer envelope revision is unchanged.

Legacy prerequisites and the remaining campaign progress were provisioned explicitly. These tests exercise actual claim contracts, persisted data and UI copy; they do not represent a natural full-chapter playthrough or a new set of20 quest IDs.

## Miếu Cổ artwork and world UI

The area remains `master.area.village.ruins`. A locked visit was rejected without writing its stored envelope. After the existing first story claim paid 10 stones, canonical travel persisted Miếu Cổ as the current area. The actual `worldView` rendered `./assets/areas/mieu-co-v1.webp` and naturally decoded it at 1440×480 pixels.

| CSS viewport | Outer frame | Visible image box | Title and description |
|---:|---:|---:|---|
|320|281×185|279×183|Within frame |
|375|336×185|334×183|Within frame |
|768|729×210|727×208|Within frame |
|1366|1327×210|1325×208|Within frame |

The one-pixel border accounts for the two-pixel difference between the frame and image boxes. The banner uses `object-fit: cover`; 1440×480 is the image's natural size, not a fixed CSS layout requirement. The checks retain gradient shading, visible text and a minimum readable font size, with no horizontal overflow.

The area image was absent from the fresh QA cache before first demand and present after its browser load. The banner fixture explicitly sets `image.loading = eager` before decode. The before/after cache observations are real, but this does not verify native lazy loading triggered automatically by viewport position. An intentional missing-image URL hid the failed image and restored its glyph while retaining the title and description. No alternate image was silently substituted. Cached redraw restored the original image. All rendering, decode, failure and redraw operations preserved both character state and the stored envelope.

A screenshot of the 375px iframe was visually inspected after the run. **The title and three-line description are readable over the darkened temple scene, without clipping or overlap.** The surrounding world controls also retain their narrow layout. This observation is of a desktop browser iframe and does not claim a physical phone test.

![Miếu Cổ world view in 375px QA iframe](assets/SITE_R4_R6_MIEU_CO_MOBILE_375.jpg)

Screenshot SHA256: `7126e037e83d8afffaea386c0d30869542404602cd52e6f7e0d096837a090c9b` (56468 bytes). It contains the synthetic QA world fixture only. The saved file is the exact screenshot capture, with no image editing.

## Retained regression coverage

The suite retained real IndexedDB write/backup consistency, concurrent 20-write behavior, operation receipts, stale revisions, simulated quota aborts, legacy migration archives, current/backup recovery, future-save fencing, import/export into a separate slot, and a separate top-level writer tab. It also retained actual game boot, character creation, first story claim, JSON import and reload through the application DOM.

Gameplay regression cases cover Master cultivation observations, whole/split/offline companion growth and fractional carries, deployment guards, graded food debits, rare automation policy, inactive-preset gear protection, all 38 Dao slots, battle loadout edits, owner equipment HP/MP normalization, UTC+7 mission boundaries, legacy mission adoption, full summon-slot refusal, 20-opponent combat and the canonical chapter endpoint. Fixtures are provisioned where the report says so; the result does not claim natural progression or full long-term economic balance.

The UI matrix covers 16 views at 320, 375, 768 and 1366 CSS pixels. Existing generic NPC art, both dedicated NPC portraits, selected/active boss art, modal redraw, 377 SVG image decodes, overlay badges and intentional failure fallbacks remain covered.

## PWA, HTTP bytes and bounded decode

The runtime registered cache `tu-tien-shell-0.4.27-site-r4-r6` with 190 eager entries and 425 lazy images: 377 SVGs and 48 WebPs. Identity endpoints remain excluded. Separate checks verify demand-driven image caching and a QA-prefix origin outage serving cached modules while locking a fresh navigation.

The current-UI image snapshot was adjusted before this execution to **force eager decoding** and enforce a 15000ms bound. Both images in that snapshot decoded. That check intentionally does not claim natural lazy-loading behavior. The separate first-demand cache checks and Miếu Cổ natural-load checks remain present and passed.

The browser fetched and hashed all 616 manifest-declared files against the generated manifest. The direct source digest contains 617 files because it also includes `release.json`.

| Hash binding | SHA256 |
|---|---|
| Direct runtime 617 files |`cce3cf3fe682c80ba6d22fa0f1d4f193bd8aa0d6d218796a40b0390eedf701d3`|
| Manifest runtime |`f46881d67eb991675c165f90118051dbe05b9af31d160d61ed897067250d3bca`|
| Executed browser harness |`ba7a8db4de2de0f34482b1ac663124dc3d0d6123363c1cf721e35d0cec082719`|
| Storage browser helper |`381cd9607ce3e3398d1a0da3aa4391f1bde529746b2751b8ffa4e2eea9c6d986`|
| Raw R6 report |`a542131c57232cfa7cc4f917b55eca5d788fc26fc691b339636e3d012167ccd7`|

Source was observed at `2026-12-11T03:24:30.125Z` and `2026-12-11T03:25:08.534Z`. Runtime, HEAD and both harness hashes match at both observations. The source and runtime were not edited during the execution. Prior R1–R5 raw reports match their committed bytes; their hashes are preserved in the observation file.

## Console observation and limits

The browser console query requested error/warn entries with a 500-entry limit. It returned 127 entries in total; 18 fall within this execution interval, all 18 from the browser extension's metadata handling. No non-extension entry was returned within the interval. This statement is limited to the returned logs. The raw report's empty `errors` array records caught runner exceptions and is not a global page-error listener.

The suite does not verify physical Android/iOS devices, Safari/Firefox, physical airplane mode, a service-worker upgrade across two releases, or all possible long-session paths. The outage is an intentional server-side failure scoped to this fresh QA prefix; the quota exception is deliberately injected while the actual IndexedDB transaction and rollback remain real.

This evidence binds the local candidate to SOURCE 89947cbe. It does not assert official Site publication, protected Vercel Preview gameplay, or completion of the full approved backlog. R7 changes remain in a separate checkout and require their own source binding and validation.
